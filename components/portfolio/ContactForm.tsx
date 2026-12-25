"use client";

import { useId, useState } from "react";

/**
 * Sends a message to the portfolio's owner. Colours come from the CSS variables
 * PortfolioSite sets.
 */
export function ContactForm({
  portfolioId,
  name,
}: {
  portfolioId?: string;
  name: string;
}) {
  const id = useId();
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const firstName = name.split(/\s+/)[0] || "me";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!portfolioId) return;

    setStatus("sending");
    setError(null);

    try {
      const response = await fetch(`/api/portfolio/${portfolioId}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          Object.fromEntries(new FormData(event.currentTarget))
        ),
      });

      if (response.ok) {
        setStatus("sent");
        return;
      }
      const body = await response.json().catch(() => null);
      setError(
        response.status === 429
          ? "You've sent several messages already. Try again in an hour."
          : response.status === 400 && body?.error
            ? body.error
            : "Your message wasn't sent. Try again in a few minutes."
      );
    } catch {
      setError("Your message wasn't sent. Check your connection and try again.");
    }
    setStatus("idle");
  };

  if (status === "sent") {
    return (
      <p role="status" className="text-lg leading-relaxed">
        Message sent. {firstName} can reply to you by email.
      </p>
    );
  }

  const field =
    "mt-1.5 block w-full rounded-md border border-[#8a94a3] bg-white px-3.5 py-2.5 text-base text-[#1b2330] focus:border-[var(--accent-ink)] focus:outline-2 focus:outline-[var(--accent-ink)]";

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-5">
      <p className="leading-relaxed">
        This goes to {firstName}&apos;s email, and they can reply to you there.
      </p>
      <div>
        <label htmlFor={`${id}-name`} className="font-semibold">
          Your name
        </label>
        <input
          id={`${id}-name`}
          name="name"
          autoComplete="name"
          maxLength={100}
          required
          className={field}
        />
      </div>
      <div>
        <label htmlFor={`${id}-email`} className="font-semibold">
          Your email
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          required
          className={field}
        />
      </div>
      <div>
        <label htmlFor={`${id}-message`} className="font-semibold">
          Message
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={5}
          maxLength={5000}
          required
          className={field}
        />
      </div>
      {error && (
        <p role="alert" className="font-semibold text-[#b42318]">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded-md bg-[var(--accent)] px-5 py-2.5 font-semibold text-[var(--on-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ink)] disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
