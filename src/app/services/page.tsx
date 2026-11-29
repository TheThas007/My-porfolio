import type { Metadata } from "next";
import Link from "next/link";
import ServicesSection from "@/components/ServicesSection";
import Footer from "@/components/Footer";
import { DriveReturnBar } from "@/components/DriveReturnBar";

export const metadata: Metadata = {
  title: "Services",
  description: "Web & App Development, AI Automation, Design, Video, Marketing, and Robotics services by THASZ.",
};

export default function ServicesPage() {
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
        <DriveReturnBar currentStopId="services" />
      </div>

      <main className="flex-1">
        <ServicesSection />
      </main>

      <Footer />
    </div>
  );
}
