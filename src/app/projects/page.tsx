import type { Metadata } from "next";
import Link from "next/link";
import ProjectsSection from "@/components/ProjectsSection";
import Footer from "@/components/Footer";
import { DriveReturnBar } from "@/components/DriveReturnBar";

export const metadata: Metadata = {
  title: "Projects",
  description: "Featured web, AI, robotics, and design projects by Selvananthan Thasmilan (THASZ).",
};

export default function ProjectsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8f7f5] text-[#090909]">
      <div className="mx-auto w-full max-w-[1600px] px-4 pt-6 sm:px-6">
        <div className="mb-3 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#090909] shadow-sm transition hover:border-[#ED0712] hover:text-[#ED0712]"
          >
            ← Back to THASZ. Home
          </Link>
        </div>
        <DriveReturnBar currentStopId="projects" />
      </div>

      <main className="flex-1">
        <ProjectsSection />
      </main>

      <Footer />
    </div>
  );
}
