"use client";

import React, { useState } from "react";

export function ContactFormCard({ recipientEmail }: { recipientEmail: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(`THASZ Portfolio Inquiry from ${name || "Visitor"}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
    setSubmitted(true);
  }

  return (
    <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-5">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#e60012]">
          QUICK MESSAGE
        </p>
        <h2 className="mt-1 text-2xl font-black text-[#0a0a0a]">Send a Direct Note</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Opens a pre-addressed email in your mail client directly to {recipientEmail}.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="block text-xs font-bold text-zinc-700">
              Your Name
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Rivera"
              className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-[#0a0a0a] placeholder:text-zinc-400"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="block text-xs font-bold text-zinc-700">
              Your Email
            </label>
            <input
              id="contact-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@example.com"
              className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-[#0a0a0a] placeholder:text-zinc-400"
            />
          </div>
        </div>

        <div>
          <label htmlFor="contact-message" className="block text-xs font-bold text-zinc-700">
            Project or Inquiry Details
          </label>
          <textarea
            id="contact-message"
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell me about what you're building, timeline, or collaboration idea…"
            className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-[#0a0a0a] placeholder:text-zinc-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="rounded-full bg-[#e60012] px-6 py-3 text-xs font-extrabold tracking-widest text-white transition-colors hover:bg-[#cc0010]"
          >
            SEND MESSAGE ↗
          </button>
          {submitted && (
            <span className="text-xs font-semibold text-emerald-700">
              Opened in your default mail client.
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
