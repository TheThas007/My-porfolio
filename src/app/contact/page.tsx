import type { Metadata } from "next";
import Link from "next/link";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import { DriveReturnBar } from "@/components/DriveReturnBar";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Selvananthan Thasmilan (THASZ) for web, AI, robotics, and creative projects.",
};

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#090909]">
      <div className="mx-auto w-full max-w-[1600px] px-4 pt-6 sm:px-6">
        <div className="mb-3 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#090909] shadow-sm transition hover:border-[#ED0712] hover:text-[#ED0712]"
          >
            ← Back to THASZ. Home
          </Link>
        </div>
        <DriveReturnBar currentStopId="contact" />
      </div>

      <main className="flex-1">
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
}
