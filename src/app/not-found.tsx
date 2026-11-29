import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "404 — Page Not Found | THASZ",
  description: "The requested page could not be found.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#060606] text-white flex flex-col items-center justify-center p-6 text-center font-mono relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#ED0712]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="relative z-10 max-w-md mx-auto">
        <span className="text-xs font-bold text-[#ED0712] uppercase tracking-widest px-3 py-1 bg-[#ED0712]/10 border border-[#ED0712]/30 rounded-full inline-block mb-4">
          [ERROR 404] // PAGE NOT FOUND
        </span>
        <h1 className="text-6xl sm:text-8xl font-black text-white tracking-tighter mb-4">
          4<span className="text-[#ED0712]">0</span>4
        </h1>
        <p className="text-zinc-400 text-sm font-sans mb-8">
          The requested system route does not exist or has been relocated within the THASZ network.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-6 py-3 bg-[#ED0712] hover:bg-white text-white hover:text-[#090909] font-mono text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-300 shadow-lg shadow-[#ED0712]/20"
        >
          ← Return to Portfolio
        </Link>
      </div>
    </div>
  );
}

