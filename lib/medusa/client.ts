import Medusa from "@medusajs/js-sdk";

const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL;
const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY;

if (!backendUrl || !publishableKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_MEDUSA_BACKEND_URL or NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY env vars"
  );
}

const baseUrl = backendUrl.replace(/\/+$/, "");
// Neither client keeps a login token in the browser. "nostore" also keeps the SDK
// from reaching for localStorage, which doesn't exist during server rendering.
const auth = { type: "jwt", jwtTokenStorageMethod: "nostore" } as const;

// Public catalogue data (products, categories, regions): talks to Medusa directly,
// from the server or the browser, and never carries a login.
export const sdk = new Medusa({ baseUrl, publishableKey, auth });

// Anything tied to a shopper (login, account, orders, cart, checkout). In the browser
// this goes through our own /api/medusa proxy, which keeps the login token in an
// httpOnly cookie that page scripts cannot read and attaches it to each request.
export const accountSdk = new Medusa({
  baseUrl: typeof window === "undefined" ? baseUrl : `${window.location.origin}/api/medusa`,
  publishableKey,
  auth,
});

// Logins used to be kept in localStorage; remove any token left over from then.
if (typeof window !== "undefined") {
  try {
    window.localStorage.removeItem("medusa_auth_token");
  } catch {
    // storage unavailable (private mode / blocked): nothing to clean up
  }
}
