"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "HOME" },
  { href: "/projects", label: "WORK" },
  { href: "/services", label: "SERVICES" },
  { href: "/about", label: "ABOUT" },
  { href: "/skills", label: "SKILLS" },
  { href: "/contact", label: "CONTACT" },
] as const;

export function SiteHeader({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname();
  const isDrive = pathname === "/drive";

  // Dark sleek bar inside the 3D /drive view; iconic floating white THASZ. pill on all portfolio pages
  if (isDrive || compact) {
    return (
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0a0a]/95 py-2 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 text-sm font-black tracking-tight text-white">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[#e60012] text-xs font-black text-white">
              T
            </span>
            <span>THASZ.</span>
          </Link>

          <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-1 sm:gap-2">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-2.5 py-1 text-xs font-bold tracking-wider text-zinc-200 transition-colors hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-4 z-40 px-4">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 rounded-full border border-zinc-200/90 bg-white/95 px-5 py-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-md">
        <Link href="/" className="flex items-center gap-2 text-base font-black tracking-tight text-[#0a0a0a]">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#0a0a0a] text-xs font-black text-[#e60012]">
            T
          </span>
          <span>THASZ.</span>
        </Link>

        <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-1 sm:gap-2">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative px-2.5 py-1 text-[11px] font-extrabold tracking-widest transition-colors sm:text-xs ${
                  isActive
                    ? "text-[#0a0a0a]"
                    : "text-zinc-600 hover:text-[#e60012]"
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-2.5 right-2.5 h-0.5 rounded-full bg-[#e60012]"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/drive"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#e60012] px-4 py-2 text-xs font-extrabold tracking-wider text-white shadow-[0_6px_18px_rgba(230,0,18,0.35)] transition-transform hover:scale-[1.03] hover:bg-[#cc0010]"
        >
          <span>🚗 DRIVE 3D</span>
        </Link>
      </div>
    </header>
  );
}
