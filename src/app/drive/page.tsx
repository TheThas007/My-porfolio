import type { Metadata } from "next";
import { Suspense } from "react";
import { DriveExperience } from "@/components/drive/DriveExperience";

export const metadata: Metadata = {
  title: "Drive the Portfolio — Thasz Home City",
  description:
    "Drive the Toronto Red BMW M5 Competition around Thasz Home City, refuel at Thasz Fuel Station, walk into all 5 3D pavilions, and explore the portfolio.",
};

export default function DrivePage() {
  return (
    <main className="h-dvh w-screen overflow-hidden bg-[#0a1529] touch-none select-none">
      <Suspense
        fallback={
          <div className="flex h-dvh w-screen items-center justify-center bg-[#0a1529] text-sm text-slate-300">
            Preparing Portfolio Drive…
          </div>
        }
      >
        <DriveExperience />
      </Suspense>
    </main>
  );
}
