"use client";

import { useState } from "react";

export function CopyEmailCard({
  email,
  isPlaceholder,
  responseTime,
}: {
  email: string;
  isPlaceholder: boolean;
  responseTime: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      const input = document.createElement("input");
      input.value = email;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  }

  return (
    <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#e60012]">
          DIRECT EMAIL
        </span>
        {isPlaceholder && (
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
            Editable placeholder
          </span>
        )}
      </div>

      <p className="mt-3 break-all font-mono text-xl font-black text-[#0a0a0a] sm:text-2xl">
        {email}
      </p>
      <p className="mt-2 text-sm text-zinc-600">{responseTime}</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-full bg-[#e60012] px-5 py-2.5 text-xs font-extrabold tracking-widest text-white transition-colors hover:bg-[#cc0010]"
        >
          <span>{copied ? "COPIED TO CLIPBOARD!" : "COPY EMAIL ADDRESS"}</span>
        </button>

        <a
          href={`mailto:${email}`}
          className="inline-flex items-center gap-2 rounded-full bg-[#0a0a0a] px-5 py-2.5 text-xs font-extrabold tracking-widest text-white transition-colors hover:bg-zinc-800"
        >
          <span>OPEN MAIL APP ↗</span>
        </a>
      </div>
    </div>
  );
}
