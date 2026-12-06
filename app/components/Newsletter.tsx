"use client";
import { useState } from "react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  // Honeypot: hidden from people, so only bots fill it. The API ignores any sign-up that has it set.
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "Something went wrong. Please try again.");
      }
      setStatus("success");
      setEmail("");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  };

  return (
    <section className="px-6 md:px-16 lg:px-28 max-w-[1440px] mx-auto w-full">
      <div
        data-reveal
        className="on-dark panel-wine-rise rounded-[28px] text-white px-6 py-14 md:py-20 text-center"
      >
        <h2 className="font-display font-normal text-3xl md:text-4xl tracking-[-0.015em]">Get first look <span className="text-white/50">at new drops</span></h2>

        {status === "success" ? (
          <p className="text-sm text-emerald-300 font-medium mt-8">You&apos;re subscribed! Watch your inbox.</p>
        ) : (
          // Phones: field above a full-width button, so the field gets the whole width.
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row sm:items-center gap-2 max-w-md mx-auto mt-8">
            <input
              type="email"
              required
              aria-label="Email address"
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full sm:flex-1 min-w-0 bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/60 px-5 h-12 rounded-2xl outline-none focus:border-white/70 transition-colors"
            />
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[9999px] w-px h-px opacity-0"
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className="press bg-white text-ink text-sm font-medium px-6 h-12 rounded-2xl hover:bg-white/85 w-full sm:w-auto shrink-0 disabled:opacity-50 cursor-pointer"
            >
              {status === "loading" ? "Sending…" : "Subscribe"}
            </button>
          </form>
        )}
        {error && <p className="text-sm text-red-300 mt-3">{error}</p>}
      </div>
    </section>
  );
}
