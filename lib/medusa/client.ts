import Medusa from "@medusajs/js-sdk";

const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL;
const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY;

if (!backendUrl || !publishableKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_MEDUSA_BACKEND_URL or NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY env vars"
  );
}

export const sdk = new Medusa({
  baseUrl: backendUrl.replace(/\/+$/, ""),
  publishableKey,
  auth: {
    type: "jwt",
    // The SDK throws if asked for localStorage outside the browser. Server-side
    // rendering only reads public catalogue data, so it runs without a token.
    jwtTokenStorageMethod: typeof window === "undefined" ? "nostore" : "local",
  },
});
