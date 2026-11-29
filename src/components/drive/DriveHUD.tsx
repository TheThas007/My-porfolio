"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { StopDefinition } from "@/data/world";
import type { DriveMode } from "@/lib/driveSession";
import type { ControlState } from "./useDriveInput";
import type { GearLabel, SpeedLimitMode } from "./DriveScene";
import type { GateState } from "./HighwayAndGate";

export interface HUDAction {
  type: "exit-car" | "enter-stop" | "get-in-car" | "refuel" | "accept-drink";
  label: string;
  stop?: StopDefinition;
}

interface DriveHUDProps {
  mode: DriveMode;
  speedKmh: number;
  gear: GearLabel;
  rpm: number;
  drifting: boolean;
  speedLimitMode: SpeedLimitMode;
  fuelLevel: number;
  refueling: boolean;
  nearElephants: boolean;
  elephantChasing: boolean;
  wrecked: boolean;
  gateState: GateState;
  nearestStop: StopDefinition | null;
  inParkingZone: StopDefinition | null;
  action: HUDAction | null;
  bannerText: string | null;
  muted: boolean;
  musicMuted: boolean;
  pointerLocked: boolean;
  onToggleSpeedLimit: () => void;
  onTowToFuelStation: () => void;
  onTogglePointerLock: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onHorn: () => void;
  onAction: () => void;
  onReturnHome: () => void;
  onTouchControl: (control: keyof ControlState, active: boolean) => void;
  onReleaseAll: () => void;
}

function AnalogFuelGauge({ fuelLevel, refueling }: { fuelLevel: number; refueling: boolean }) {
  const pct = Math.max(0, Math.min(100, Math.round(fuelLevel)));
  const isLow = pct <= 22 && !refueling;
  const angle = -65 + (pct / 100) * 130;

  return (
    <div
      className={`flex items-center gap-1.5 rounded-xl border px-2 py-0.5 sm:gap-2 sm:px-2.5 sm:py-1 ${
        isLow
          ? "animate-pulse border-rose-400/70 bg-rose-950/60"
          : refueling
          ? "border-teal-300/60 bg-teal-950/50"
          : "border-slate-700/80 bg-[#0a1220]/80"
      }`}
      aria-label={`Fuel ${pct}%`}
    >
      {/* Compact Analog Arc on sm+ */}
      <div className="relative hidden h-6 w-11 overflow-hidden sm:block">
        <svg viewBox="0 0 44 26" className="h-full w-full">
          <path
            d="M 5 23 A 17 17 0 0 1 39 23"
            fill="none"
            stroke="#24324a"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M 5 23 A 17 17 0 0 1 13 9"
            fill="none"
            stroke="#f43f5e"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <g transform={`translate(22 23) rotate(${angle})`}>
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="-15"
              stroke={isLow ? "#fb7185" : refueling ? "#5eead4" : "#fbbf24"}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="0" cy="0" r="2.5" fill="#f4efe6" />
          </g>
        </svg>
        <span className="absolute bottom-0 left-0 font-mono text-[8px] font-bold text-rose-400">E</span>
        <span className="absolute bottom-0 right-0 font-mono text-[8px] font-bold text-emerald-300">F</span>
      </div>

      <div className="flex flex-col leading-tight">
        <span className="font-mono text-[10px] font-bold text-slate-200">
          ⛽ {pct}%
        </span>
        <span className="hidden text-[9px] text-slate-400 sm:inline">
          {refueling ? "FILLING" : isLow ? "LOW FUEL" : "FUEL"}
        </span>
      </div>
    </div>
  );
}

function TouchHoldButton({
  label,
  sublabel,
  ariaLabel,
  onChange,
  className = "",
}: {
  label: string;
  sublabel?: string;
  ariaLabel: string;
  onChange: (active: boolean) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        onChange(true);
      }}
      onPointerUp={() => onChange(false)}
      onPointerCancel={() => onChange(false)}
      onLostPointerCapture={() => onChange(false)}
      onContextMenu={(e) => e.preventDefault()}
      className={`flex select-none touch-none flex-col items-center justify-center rounded-2xl border border-white/20 bg-[#0d182b]/80 font-bold text-[#f4efe6] shadow-lg backdrop-blur-md transition-transform active:scale-95 active:bg-amber-400/30 ${className}`}
    >
      <span className="leading-none">{label}</span>
      {sublabel && (
        <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider opacity-75">
          {sublabel}
        </span>
      )}
    </button>
  );
}

export function DriveHUD({
  mode,
  speedKmh,
  gear,
  rpm,
  drifting,
  speedLimitMode,
  fuelLevel,
  refueling,
  nearElephants,
  elephantChasing,
  wrecked,
  gateState,
  nearestStop,
  inParkingZone,
  action,
  bannerText,
  muted,
  musicMuted,
  pointerLocked,
  onToggleSpeedLimit,
  onTowToFuelStation,
  onTogglePointerLock,
  onToggleMute,
  onToggleMusic,
  onHorn,
  onAction,
  onReturnHome,
  onTouchControl,
  onReleaseAll,
}: DriveHUDProps) {
  const [isLandscapeFullscreen, setIsLandscapeFullscreen] = useState(false);
  const [rotateHint, setRotateHint] = useState(false);

  useEffect(() => {
    const onFsChange = () => {
      setIsLandscapeFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const handleToggleLandscape = useCallback(async () => {
    try {
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (mode: string) => Promise<void>;
        unlock?: () => void;
      };

      if (document.fullscreenElement) {
        await document.exitFullscreen();
        orientation?.unlock?.();
        setIsLandscapeFullscreen(false);
        return;
      }

      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      if (orientation?.lock) {
        await orientation.lock("landscape");
      } else {
        setRotateHint(true);
        window.setTimeout(() => setRotateHint(false), 3200);
      }
      setIsLandscapeFullscreen(true);
    } catch {
      // iOS Safari or desktop browsers that disallow orientation.lock
      setRotateHint(true);
      window.setTimeout(() => setRotateHint(false), 3200);
    }
  }, []);

  const rpmPct = Math.max(0, Math.min(100, ((rpm - 1500) / 6000) * 100));
  const isCityMode = speedLimitMode === "city50";
  const outOfFuel = fuelLevel <= 0.01 && !refueling;
  const lowFuelAlert = mode === "driving" && fuelLevel <= 22 && fuelLevel > 0.01 && !refueling;

  const actionIcon =
    action?.type === "exit-car"
      ? "🚶"
      : action?.type === "get-in-car"
      ? "🚗"
      : action?.type === "refuel"
      ? "⛽"
      : action?.type === "accept-drink"
      ? "🍹"
      : "🚪";

  return (
    <>
      {/* Subtle GTA-6 Cinematic Blue-Hour Vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            "radial-gradient(ellipse 78% 74% at 50% 50%, transparent 58%, rgba(4, 10, 22, 0.52) 100%)",
        }}
        aria-hidden="true"
      />

      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between px-2.5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4">
        {/* TOP BAR — Single compact row on mobile, full HUD on desktop */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          {/* Left: Vehicle / Mode Telemetry */}
          <div className="pointer-events-auto flex items-center gap-1.5 rounded-2xl border border-rose-400/30 bg-[#0b1322]/88 px-2 py-1 text-xs shadow-lg backdrop-blur-md sm:gap-2.5 sm:px-3.5 sm:py-2 sm:text-sm">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold sm:gap-1.5 sm:px-2.5 sm:text-xs ${
                mode === "driving"
                  ? "bg-rose-500/20 text-rose-200"
                  : "bg-amber-400/20 text-amber-200"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2 ${
                  mode === "driving" ? "bg-rose-400" : "bg-amber-300"
                }`}
                aria-hidden="true"
              />
              <span className="sm:hidden">{mode === "driving" ? "M5" : "Walk"}</span>
              <span className="hidden sm:inline">
                {mode === "driving" ? "Red BMW M5" : "Walking"}
              </span>
            </span>

            {mode === "driving" && (
              <>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-md border border-rose-400/50 bg-rose-500/25 font-mono text-[10px] font-extrabold text-rose-100 sm:h-6 sm:w-6 sm:text-xs">
                    {gear}
                  </span>
                  <span className="min-w-[3.1rem] font-mono text-xs font-bold text-[#f4efe6] sm:min-w-[4.4rem] sm:text-sm">
                    {speedKmh}{" "}
                    <span className="text-[9px] font-normal text-slate-400 sm:text-[10px]">
                      km/h
                    </span>
                  </span>
                  <div className="hidden w-16 flex-col gap-0.5 lg:flex" aria-label={`RPM ${rpm}`}>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full transition-all duration-75 ${
                          rpmPct > 84
                            ? "bg-rose-500"
                            : rpmPct > 55
                            ? "bg-amber-400"
                            : "bg-emerald-400"
                        }`}
                        style={{ width: `${rpmPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-[9px] text-slate-400">{rpm} RPM</span>
                  </div>
                </div>

                {/* Analog + Digital Fuel Gauge */}
                <AnalogFuelGauge fuelLevel={fuelLevel} refueling={refueling} />

                {/* Speed Limiter Toggle (desktop top bar; mobile uses thumb pill above pedals) */}
                <button
                  type="button"
                  onClick={onToggleSpeedLimit}
                  title="Press L to toggle speed limiter"
                  className={`hidden rounded-xl border px-2.5 py-1.5 font-mono text-[11px] font-bold transition-colors sm:inline-flex ${
                    isCityMode
                      ? "border-teal-300/50 bg-teal-500/20 text-teal-200 hover:bg-teal-500/30"
                      : "border-rose-400/70 bg-rose-600/30 text-rose-100 hover:bg-rose-600/45"
                  }`}
                >
                  {isCityMode ? "🚦 50 KM/H CITY (L)" : "🔥 300 KM/H SPORT+ (L)"}
                </button>

                {drifting && (
                  <span className="hidden animate-pulse rounded-md bg-amber-400/25 px-2 py-0.5 font-mono text-[11px] font-extrabold tracking-wider text-amber-300 ring-1 ring-amber-300/60 sm:inline">
                    DRIFT
                  </span>
                )}
              </>
            )}

            {mode === "walking" && nearestStop && (
              <span className="text-[11px] text-slate-300 sm:text-xs">
                Near: <strong className="text-amber-200">{nearestStop.label}</strong>
              </span>
            )}
          </div>

          {/* Right: Compact Utility Buttons */}
          <div className="pointer-events-auto flex items-center gap-1 sm:gap-2">
            {/* Mobile Landscape / Fullscreen Toggle */}
            <button
              type="button"
              onClick={handleToggleLandscape}
              aria-label="Toggle Landscape Fullscreen"
              title="Play in Landscape Fullscreen"
              className={`inline-flex items-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-bold shadow-lg backdrop-blur-md transition-colors lg:hidden ${
                isLandscapeFullscreen
                  ? "border-emerald-300/60 bg-emerald-500/25 text-emerald-100"
                  : "border-sky-300/40 bg-[#0b1322]/88 text-sky-200 hover:bg-sky-500/20"
              }`}
            >
              <span aria-hidden="true">📱</span>
              <span className="hidden xs:inline sm:inline">
                {isLandscapeFullscreen ? "Exit FS" : "Landscape"}
              </span>
            </button>

            {/* Desktop Mouse Free-Look */}
            <button
              type="button"
              onClick={onTogglePointerLock}
              aria-pressed={pointerLocked}
              className={`hidden rounded-xl border px-3 py-2 text-xs font-semibold shadow-lg backdrop-blur-md transition-colors md:inline-flex sm:text-sm ${
                pointerLocked
                  ? "border-sky-300/60 bg-sky-500/25 text-sky-100"
                  : "border-amber-200/25 bg-[#0b1322]/85 text-slate-200 hover:border-amber-300/50 hover:text-amber-200"
              }`}
            >
              {pointerLocked ? "🖱️ Free-Look (ESC)" : "🖱️ Free-Look"}
            </button>

            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={musicMuted ? "Turn background music on" : "Cut background music"}
              aria-pressed={!musicMuted}
              title={musicMuted ? "Turn background song on" : "Cut background song"}
              className={`rounded-xl border px-2 py-1.5 text-xs font-semibold shadow-lg backdrop-blur-md transition-colors sm:px-3 sm:py-2 sm:text-sm ${
                musicMuted
                  ? "border-slate-600/60 bg-[#0b1322]/85 text-slate-400 hover:border-amber-300/40 hover:text-slate-200"
                  : "border-emerald-300/45 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900/60"
              }`}
            >
              <span className="sm:hidden">{musicMuted ? "🎵✕" : "🎵"}</span>
              <span className="hidden sm:inline">{musicMuted ? "🎵 Music Off" : "🎵 Music On"}</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
              aria-pressed={!muted}
              className="rounded-xl border border-amber-200/25 bg-[#0b1322]/88 px-2 py-1.5 text-xs font-semibold text-slate-200 shadow-lg backdrop-blur-md transition-colors hover:border-amber-300/50 hover:text-amber-200 sm:px-3 sm:py-2 sm:text-sm"
            >
              <span className="sm:hidden">{muted ? "🔇" : "🔊"}</span>
              <span className="hidden sm:inline">{muted ? "🔇 Sound Off" : "🔊 Sound On"}</span>
            </button>

            {mode === "driving" && (
              <button
                type="button"
                onClick={onHorn}
                aria-label="Honk car horn"
                className="hidden rounded-xl border border-amber-200/25 bg-[#0b1322]/85 px-3 py-2 text-xs font-semibold text-amber-200 shadow-lg backdrop-blur-md transition-colors hover:border-amber-300/50 hover:bg-amber-400/15 sm:inline-flex sm:text-sm"
              >
                📯 Horn
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onReleaseAll();
                onReturnHome();
              }}
              aria-label="Return to Home"
              className="rounded-xl border border-amber-200/25 bg-[#0b1322]/88 px-2.5 py-1.5 text-xs font-semibold text-slate-200 shadow-lg backdrop-blur-md transition-colors hover:border-amber-300/50 hover:text-amber-200 sm:px-3.5 sm:py-2 sm:text-sm"
            >
              <span className="sm:hidden">🏠</span>
              <span className="hidden sm:inline">Return to Home</span>
            </button>
          </div>
        </div>

        {/* UPPER-CENTER ALERTS (Kept compact & above the car so road view stays clear!) */}
        <div className="mt-1.5 mb-auto flex flex-col items-center gap-1.5 px-2 sm:mt-3 sm:gap-2.5">
          {rotateHint && (
            <div className="rounded-full border border-sky-400/60 bg-[#0b1c32]/92 px-4 py-1.5 text-center text-[11px] font-bold text-sky-100 shadow-xl backdrop-blur-md sm:text-xs">
              🔄 Rotate your phone sideways for full Landscape driving mode!
            </div>
          )}

          {lowFuelAlert && (
            <div className="max-w-md rounded-full border border-rose-400/50 bg-[#1e0b14]/88 px-3.5 py-1.5 text-center text-[11px] font-semibold text-rose-200 shadow-xl backdrop-blur-md sm:px-4 sm:py-2 sm:text-sm">
              ⛽ LOW FUEL ({Math.round(fuelLevel)}%) — Refuel at <strong>Thasz Fuel Station</strong> ahead!
            </div>
          )}

          {nearElephants && !elephantChasing && !wrecked && mode === "driving" && (
            <div className="rounded-full border border-yellow-400/60 bg-[#231b08]/92 px-3.5 py-1.5 text-center text-[11px] font-bold text-yellow-200 shadow-xl backdrop-blur-md sm:px-4 sm:py-2 sm:text-sm">
              🐘 Wild Elephant Herd Crossing Ahead — Keep Distance!
            </div>
          )}

          {elephantChasing && !wrecked && (
            <div className="animate-bounce rounded-full border-2 border-rose-500 bg-rose-950/95 px-4 py-2 text-center text-xs font-extrabold tracking-wide text-rose-100 shadow-2xl shadow-rose-950/80 backdrop-blur-md sm:px-5 sm:py-2.5 sm:text-base">
              ⚠️ ELEPHANT CHARGING! HIT THE GAS &amp; ESCAPE!
            </div>
          )}

          {wrecked && (
            <div className="pointer-events-auto mt-6 flex flex-col items-center gap-2.5 rounded-3xl border-2 border-rose-500/80 bg-[#1a050b]/95 px-6 py-5 text-center shadow-2xl backdrop-blur-xl sm:px-8 sm:py-6">
              <p className="text-2xl font-black tracking-[0.16em] text-rose-400 sm:text-4xl">
                CAR WRECKED!
              </p>
              <p className="text-xs text-slate-200 sm:text-sm">
                The charging tusker smashed your Red BMW M5 Competition!
              </p>
              <p className="text-[11px] text-slate-400">
                Restarting from the beginning on the highway…
              </p>
              <button
                type="button"
                onClick={onReturnHome}
                className="mt-1 rounded-xl bg-rose-500 px-5 py-2 text-xs font-bold text-white shadow-lg hover:bg-rose-400 sm:text-sm"
              >
                Restart Now
              </button>
            </div>
          )}

          {refueling && (
            <div className="rounded-2xl border border-teal-300/60 bg-[#082026]/95 px-5 py-2.5 text-center shadow-2xl backdrop-blur-md sm:px-6 sm:py-3">
              <p className="text-xs font-bold text-teal-200 sm:text-sm">
                ⛽ Refueling BMW M5… {Math.round(fuelLevel)}%
              </p>
              <div className="mt-1.5 h-2 w-48 overflow-hidden rounded-full bg-slate-800 sm:w-56">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-teal-300 transition-all duration-100"
                  style={{ width: `${Math.min(100, fuelLevel)}%` }}
                />
              </div>
            </div>
          )}

          {outOfFuel && (
            <div className="pointer-events-auto mt-4 flex flex-col items-center gap-2.5 rounded-2xl border border-rose-400/60 bg-[#1a0b12]/95 px-5 py-3.5 text-center shadow-2xl backdrop-blur-md sm:px-6 sm:py-4">
              <p className="text-sm font-bold text-rose-200 sm:text-base">⛽ Fuel Tank Empty!</p>
              <p className="text-xs text-slate-300">
                Tow back to Thasz Fuel Station to fill up.
              </p>
              <button
                type="button"
                onClick={onTowToFuelStation}
                className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-[#0b1322] shadow-lg hover:bg-amber-300 sm:px-5 sm:py-2.5 sm:text-sm"
              >
                ⛽ Tow to Thasz Fuel Station
              </button>
            </div>
          )}

          {gateState === "serving" && (
            <div className="max-w-md rounded-2xl border border-amber-300/50 bg-[#0b172c]/92 px-4 py-2.5 text-center shadow-2xl backdrop-blur-md sm:px-6 sm:py-3.5">
              <p className="text-xs font-bold text-amber-200 sm:text-base">
                🍹 Welcome to Thasz Home City! Enjoy your chilled Welcome Drink.
              </p>
              <p className="mt-0.5 text-[11px] text-slate-300 sm:text-xs">
                Tap <strong>Accept Welcome Drink</strong> below (or press <strong>E</strong>) to open the gate.
              </p>
            </div>
          )}

          {bannerText && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 rounded-full border border-emerald-300/50 bg-[#0b1a28]/92 px-4 py-1.5 text-xs font-semibold tracking-wide text-emerald-200 shadow-2xl backdrop-blur-md sm:px-5 sm:py-2 sm:text-sm"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-300" aria-hidden="true" />
              <span>{bannerText}</span>
            </div>
          )}

          {mode === "driving" && inParkingZone && speedKmh > 18 && (
            <div className="rounded-full border border-amber-300/40 bg-[#0b1322]/85 px-3.5 py-1 text-[11px] font-medium text-amber-200 backdrop-blur-md sm:text-xs">
              Slow down to park at {inParkingZone.label}
            </div>
          )}
        </div>

        {/* BOTTOM CONTROLS — Ergonomic Driving & Walking Gamepad Layout */}
        <div className="flex flex-col gap-2 sm:gap-3">
          {/* Primary Contextual Action Button (Exit Car / Get in Car / Refuel / Drink / Enter Room) */}
          {action && !refueling && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => {
                  onReleaseAll();
                  onAction();
                }}
                className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border-2 border-amber-200/80 bg-gradient-to-r from-amber-400 to-amber-300 px-5 py-2.5 text-xs font-black text-[#0b1322] shadow-2xl shadow-amber-950/60 transition-transform active:scale-95 sm:px-6 sm:py-3 sm:text-base"
              >
                <span className="text-base sm:text-lg" aria-hidden="true">
                  {actionIcon}
                </span>
                <span>{action.label}</span>
                <span className="hidden rounded-md bg-[#0b1322]/15 px-2 py-0.5 font-mono text-xs font-bold sm:inline">
                  E
                </span>
              </button>
            </div>
          )}

          {/* DRIVING CONTROLS */}
          {mode === "driving" ? (
            <div className="flex items-end justify-between gap-2 sm:gap-3">
              {/* Left Thumb: Clean Left / Right Steering Pads */}
              <div className="pointer-events-auto flex items-center gap-2">
                <TouchHoldButton
                  label="◀"
                  sublabel="Left"
                  ariaLabel="Steer left"
                  onChange={(active) => onTouchControl("left", active)}
                  className="h-14 w-16 text-lg sm:h-16 sm:w-20 sm:text-xl"
                />
                <TouchHoldButton
                  label="▶"
                  sublabel="Right"
                  ariaLabel="Steer right"
                  onChange={(active) => onTouchControl("right", active)}
                  className="h-14 w-16 text-lg sm:h-16 sm:w-20 sm:text-xl"
                />
              </div>

              {/* Desktop Keyboard Legend */}
              <div className="hidden rounded-xl border border-slate-700/70 bg-[#0b1322]/80 px-3.5 py-2 text-xs text-slate-300 backdrop-blur-md md:block">
                <span className="font-mono text-amber-200">↑/W</span> drive ·{" "}
                <span className="font-mono text-amber-200">L</span> 50/300 km/h ·{" "}
                <span className="font-mono text-amber-200">↓/Space + ←/→</span> drift ·{" "}
                <span className="font-mono text-amber-200">Drag Mouse</span> look ·{" "}
                <span className="font-mono text-amber-200">E</span> interact
              </div>

              {/* Right Thumb: Mobile Speed Mode + Horn pills above Brake & Tall Gas Pedals */}
              <div className="pointer-events-auto flex flex-col items-end gap-1.5">
                <div className="flex items-center gap-1.5 sm:hidden">
                  <button
                    type="button"
                    onClick={onToggleSpeedLimit}
                    aria-label="Toggle 50 km/h City or 300 km/h Unlimited Sport+ mode"
                    className={`inline-flex h-9 items-center gap-1 rounded-full border px-3 font-mono text-[11px] font-extrabold shadow-lg backdrop-blur-md active:scale-95 ${
                      isCityMode
                        ? "border-teal-300/60 bg-teal-950/85 text-teal-200"
                        : "border-rose-400/80 bg-rose-600/90 text-white shadow-rose-950/60"
                    }`}
                  >
                    {isCityMode ? "🚦 50 → 300" : "🔥 300 MAX"}
                  </button>
                  <button
                    type="button"
                    onClick={onHorn}
                    aria-label="Honk car horn"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-amber-300/40 bg-[#0b1322]/85 text-sm text-amber-200 shadow-lg backdrop-blur-md active:scale-90"
                  >
                    📯
                  </button>
                </div>

                <div className="flex items-end gap-2">
                  <TouchHoldButton
                    label="BRAKE"
                    sublabel="Rev / Drift"
                    ariaLabel="Brake or reverse"
                    onChange={(active) => onTouchControl("backward", active)}
                    className="h-14 w-[4.25rem] border-rose-400/40 bg-rose-950/60 text-xs text-rose-100 sm:h-16 sm:w-20 sm:text-sm"
                  />
                  <TouchHoldButton
                    label="GAS ▲"
                    sublabel="Drive"
                    ariaLabel="Accelerate"
                    onChange={(active) => onTouchControl("forward", active)}
                    className="h-16 w-[4.5rem] border-emerald-300/50 bg-emerald-600/35 text-xs text-emerald-100 sm:h-[4.5rem] sm:w-22 sm:text-sm"
                  />
                </div>
              </div>
            </div>
          ) : (
            /* WALKING CONTROLS — Full 4-Way D-Pad on Left + Interact / Look Hint on Right */
            <div className="flex items-end justify-between gap-2 sm:gap-3">
              {/* Left Thumb: 4-Way Walking D-Pad */}
              <div className="pointer-events-auto grid grid-cols-3 gap-1.5">
                <div />
                <TouchHoldButton
                  label="▲"
                  ariaLabel="Walk forward"
                  onChange={(active) => onTouchControl("forward", active)}
                  className="h-12 w-12 border-emerald-300/45 bg-emerald-600/30 text-base text-emerald-100 sm:h-13 sm:w-13"
                />
                <div />
                <TouchHoldButton
                  label="◀"
                  ariaLabel="Walk left"
                  onChange={(active) => onTouchControl("left", active)}
                  className="h-12 w-12 text-base sm:h-13 sm:w-13"
                />
                <TouchHoldButton
                  label="▼"
                  ariaLabel="Walk backward"
                  onChange={(active) => onTouchControl("backward", active)}
                  className="h-12 w-12 border-rose-300/35 bg-rose-950/45 text-base sm:h-13 sm:w-13"
                />
                <TouchHoldButton
                  label="▶"
                  ariaLabel="Walk right"
                  onChange={(active) => onTouchControl("right", active)}
                  className="h-12 w-12 text-base sm:h-13 sm:w-13"
                />
              </div>

              {/* Desktop Keyboard Legend */}
              <div className="hidden rounded-xl border border-slate-700/70 bg-[#0b1322]/80 px-3.5 py-2 text-xs text-slate-300 backdrop-blur-md md:block">
                <span className="font-mono text-amber-200">WASD / Arrows</span> walk ·{" "}
                <span className="font-mono text-amber-200">Drag Mouse</span> 360° look ·{" "}
                Walk inside any pavilion &amp; step into the glowing TV circle
              </div>

              {/* Right Thumb: Walking Action / Look Helper */}
              <div className="pointer-events-auto flex flex-col items-end gap-2">
                {action ? (
                  <button
                    type="button"
                    onClick={() => {
                      onReleaseAll();
                      onAction();
                    }}
                    className="flex h-16 min-w-[6.5rem] flex-col items-center justify-center rounded-2xl border-2 border-amber-300/70 bg-amber-400/90 px-4 text-xs font-black text-[#0b1322] shadow-xl active:scale-95 sm:h-18 sm:px-5 sm:text-sm"
                  >
                    <span className="text-lg leading-none" aria-hidden="true">
                      {actionIcon}
                    </span>
                    <span className="mt-1 leading-tight">
                      {action.type === "get-in-car" ? "Get in Car" : "Enter"}
                    </span>
                  </button>
                ) : (
                  <div className="rounded-xl border border-white/15 bg-[#0b1322]/75 px-3 py-2 text-right text-[10px] font-medium text-slate-300 backdrop-blur-md">
                    <div>👆 Drag screen</div>
                    <div className="text-amber-200">to look 360°</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
