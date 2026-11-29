"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { STOP_BY_ID, type StopId } from "@/data/world";
import { loadDriveSession } from "@/lib/driveSession";

const subscribe = () => () => {};

function getClientSnapshot(): string {
  const session = loadDriveSession();
  if (!session?.enteredFromDrive) return "";
  return session.parkedStopId ?? "home";
}

function getServerSnapshot(): string {
  return "";
}

export function DriveReturnBar({ currentStopId }: { currentStopId: StopId }) {
  const parkedKey = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const hasParkedCar = parkedKey !== "";
  const stopLabel =
    hasParkedCar && parkedKey in STOP_BY_ID
      ? STOP_BY_ID[parkedKey as StopId].label
      : STOP_BY_ID[currentStopId].label;

  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 px-5 py-3.5 text-sm shadow-sm">
      {hasParkedCar ? (
        <>
          <div className="flex items-center gap-2.5 text-zinc-800">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full bg-[#e60012]"
              aria-hidden="true"
            />
            <span>
              Your Red BMW M5 Competition is parked at{" "}
              <strong className="text-[#0a0a0a]">{stopLabel}</strong>.
            </span>
          </div>
          <Link
            href="/drive?resume=1"
            onClick={() => {
              (window as Window & { __allowDriveEntry?: boolean }).__allowDriveEntry = true;
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#e60012] px-4 py-2 text-xs font-extrabold tracking-wider text-white transition-colors hover:bg-[#cc0010]"
          >
            <span>BACK TO PARKED CAR ↗</span>
          </Link>
        </>
      ) : (
        <>
          <div className="text-zinc-600">
            Viewing <strong className="text-[#0a0a0a]">{STOP_BY_ID[currentStopId].label}</strong> directly.
            Want to drive your Red BMW M5 into Thasz Home City?
          </div>
          <Link
            href="/drive"
            onClick={() => {
              (window as Window & { __allowDriveEntry?: boolean }).__allowDriveEntry = true;
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#0a0a0a] px-4 py-2 text-xs font-extrabold tracking-wider text-white transition-colors hover:bg-[#e60012]"
          >
            <span>🚗 DRIVE THE PORTFOLIO ↗</span>
          </Link>
        </>
      )}
    </div>
  );
}
