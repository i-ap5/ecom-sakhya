import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { getAdminSdk, subscribeToNewsletter } from "@/lib/medusa/admin";

const DATA_FILE = path.join(process.cwd(), "data", "newsletter-subscribers.json");
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 254;

// This endpoint writes to Medusa with the admin key, so it must not be scriptable.
// Best-effort limit: the counter lives in this server instance's memory, so on a
// serverless host each instance counts separately. It stops casual abuse; for a
// hard limit use a shared store (e.g. Upstash) or the host's firewall rules.
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_TRACKED_CLIENTS = 5000;
const attempts = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const entry = attempts.get(clientKey);
  if (!entry || entry.resetAt <= now) {
    if (attempts.size >= MAX_TRACKED_CLIENTS) {
      for (const [key, value] of attempts) if (value.resetAt <= now) attempts.delete(key);
      if (attempts.size >= MAX_TRACKED_CLIENTS) attempts.clear();
    }
    attempts.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}

// Browsers send Origin on cross-site POSTs; reject those so other sites can't submit this form.
function isCrossSite(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host !== request.headers.get("host");
  } catch {
    return true;
  }
}

// Local-dev fallback only: serverless hosts like Vercel have a read-only filesystem,
// so production must use Medusa (MEDUSA_ADMIN_API_KEY).
async function saveToLocalFile(email: string) {
  let subscribers: string[] = [];
  try {
    subscribers = JSON.parse(await fs.readFile(DATA_FILE, "utf-8"));
  } catch {
    subscribers = [];
  }
  if (!subscribers.includes(email)) {
    subscribers.push(email);
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(subscribers, null, 2));
  }
}

export async function POST(request: NextRequest) {
  if (isCrossSite(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);

  // Honeypot: the form has a hidden "website" field people never see. Bots fill it
  // in; pretend it worked so they don't learn to skip it.
  if (typeof body?.website === "string" && body.website !== "") {
    return NextResponse.json({ success: true });
  }

  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

  if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  try {
    const sdk = getAdminSdk();
    if (sdk) {
      await subscribeToNewsletter(sdk, email);
    } else if (process.env.NODE_ENV === "development") {
      await saveToLocalFile(email);
    } else {
      console.error("Newsletter signup failed: MEDUSA_ADMIN_API_KEY is not set");
      return NextResponse.json(
        { error: "Sign-ups are temporarily unavailable. Please try again later." },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error("Newsletter signup failed", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
