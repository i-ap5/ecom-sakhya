// Same-origin proxy to the Medusa backend for everything tied to a shopper: login,
// account, orders, cart and checkout.
//
// Why it exists: the login token used to sit in localStorage, where any injected
// script could read it. Here the token is kept in an httpOnly cookie instead; the
// browser never sees it, and this route attaches it to each request it forwards.
import { NextRequest, NextResponse } from "next/server";
import { clientIp, createRateLimiter, isCrossSite } from "@/lib/rate-limit";

const SESSION_COOKIE = "lw_session";
const MAX_BODY_BYTES = 100 * 1024;
const UPSTREAM_TIMEOUT_MS = 20_000;
const DEFAULT_SESSION_SECONDS = 24 * 60 * 60;
const MAX_SESSION_SECONDS = 30 * 24 * 60 * 60;

// Only the store routes the storefront actually uses can be reached through here.
const ALLOWED_PATHS = [
  /^auth\/customer\/emailpass(\/register)?$/,
  /^auth\/token\/refresh$/,
  /^store\/customers(\/.+)?$/,
  /^store\/orders(\/.+)?$/,
  /^store\/carts(\/.+)?$/,
  /^store\/shipping-options(\/.+)?$/,
  /^store\/payment-collections(\/.+)?$/,
  /^store\/payment-providers$/,
];

// Slows down password guessing: login and register attempts per IP.
const isAuthRateLimited = createRateLimiter(10, 10 * 60 * 1000);

function error(message: string, status: number) {
  return NextResponse.json({ message }, { status, headers: { "Cache-Control": "no-store" } });
}

// Cookie lifetime follows the token's own expiry so the two run out together.
function sessionSeconds(token: string): number {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    const remaining = Math.floor(Number(payload.exp) - Date.now() / 1000);
    if (Number.isFinite(remaining) && remaining > 0) return Math.min(remaining, MAX_SESSION_SECONDS);
  } catch {
    // not a readable JWT: fall through to the default
  }
  return DEFAULT_SESSION_SECONDS;
}

function setSession(response: NextResponse, token: string) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: sessionSeconds(token),
  });
}

function clearSession(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

async function handle(request: NextRequest, context: RouteContext<"/api/medusa/[...path]">) {
  const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL?.replace(/\/+$/, "");
  const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY;
  if (!backendUrl || !publishableKey) return error("Store backend is not configured", 500);

  const { path: segments } = await context.params;
  if (segments.some((s) => s === "." || s === ".." || s.includes("/") || s.includes("\\"))) {
    return error("Not found", 404);
  }
  const path = segments.join("/");
  const method = request.method;

  // The session cookie rides along automatically, so refuse writes started by other sites.
  if (method !== "GET" && isCrossSite(request)) return error("Forbidden", 403);

  // Logout: only the server can remove an httpOnly cookie.
  if (path === "auth/session" && method === "DELETE") {
    const response = NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
    clearSession(response);
    return response;
  }

  if (!ALLOWED_PATHS.some((pattern) => pattern.test(path))) return error("Not found", 404);

  const isAuthCall = path.startsWith("auth/");
  if (isAuthCall && isAuthRateLimited(clientIp(request))) {
    return error("Too many attempts. Please try again in a few minutes.", 429);
  }

  let body: ArrayBuffer | undefined;
  if (method !== "GET") {
    body = await request.arrayBuffer();
    if (body.byteLength > MAX_BODY_BYTES) return error("Request too large", 413);
  }

  const sessionToken = request.cookies.get(SESSION_COOKIE)?.value;
  const headers = new Headers({ accept: "application/json", "x-publishable-api-key": publishableKey });
  const contentType = request.headers.get("content-type");
  if (contentType && body?.byteLength) headers.set("content-type", contentType);
  const locale = request.headers.get("x-medusa-locale");
  if (locale) headers.set("x-medusa-locale", locale);
  // The login comes from the cookie only; an Authorization header sent by the page is ignored.
  if (sessionToken) headers.set("authorization", `Bearer ${sessionToken}`);

  let upstream: Response;
  try {
    upstream = await fetch(`${backendUrl}/${segments.map(encodeURIComponent).join("/")}${request.nextUrl.search}`, {
      method,
      headers,
      body: body?.byteLength ? body : undefined,
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch (cause) {
    console.error(`Medusa proxy: ${method} ${path} failed`, cause);
    return error("The store is not responding. Please try again.", 502);
  }

  let text = await upstream.text();
  let newToken: string | undefined;

  // Login/register answer with { token }. Keep it in the cookie and hand the page a
  // placeholder, so the real token never reaches browser JavaScript.
  if (isAuthCall && upstream.ok) {
    try {
      const data = JSON.parse(text);
      if (typeof data?.token === "string" && data.token) {
        newToken = data.token;
        text = JSON.stringify({ ...data, token: "cookie" });
      }
    } catch {
      // not JSON: pass through unchanged
    }
  }

  const response = new NextResponse(upstream.status === 204 ? null : text, {
    status: upstream.status,
    headers: {
      "content-type": upstream.headers.get("content-type") ?? "application/json",
      "Cache-Control": "no-store",
    },
  });
  if (newToken) setSession(response, newToken);
  // An expired or revoked login: drop the cookie so the page shows as signed out.
  else if (upstream.status === 401 && sessionToken) clearSession(response);
  return response;
}

export { handle as GET, handle as POST, handle as DELETE };
