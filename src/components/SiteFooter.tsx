import Link from "next/link";
import { PROFILE } from "@/data/portfolio";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-zinc-900 bg-[#0a0a0a] py-8 text-sm text-zinc-400">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[#e60012] text-xs font-black text-white">
            T
          </span>
          <div>
            <p className="font-bold text-white">THASZ. — {PROFILE.ownerName}</p>
            <p className="text-xs text-zinc-500">
              © 2026 {PROFILE.ownerName} · Transforming ideas into futuristic realities.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-4 text-xs font-bold tracking-wider">
          <Link href="/" className="hover:text-white">HOME</Link>
          <Link href="/drive" className="text-[#e60012] hover:text-red-400">DRIVE 3D</Link>
          <Link href="/projects" className="hover:text-white">WORK</Link>
          <Link href="/services" className="hover:text-white">SERVICES</Link>
          <Link href="/about" className="hover:text-white">ABOUT</Link>
          <Link href="/skills" className="hover:text-white">SKILLS</Link>
          <Link href="/contact" className="hover:text-white">CONTACT</Link>
        </div>
      </div>
    </footer>
  );
}
