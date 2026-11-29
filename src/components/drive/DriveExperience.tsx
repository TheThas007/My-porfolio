"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { WORLD_CONFIG, type StopDefinition, type Vec3 } from "@/data/world";
import {
  clearDriveSession,
  loadDriveSession,
  saveDriveSession,
  type DriveMode,
} from "@/lib/driveSession";
import { driveAudio } from "@/lib/driveAudio";
import { DriveHUD, type HUDAction } from "./DriveHUD";
import {
  DriveScene,
  type GearLabel,
  type SpeedLimitMode,
  type TelemetrySnapshot,
} from "./DriveScene";
import type { GateState } from "./HighwayAndGate";
import { useDriveInput } from "./useDriveInput";

const subscribe = () => () => {};

let cachedWebGLSupport: boolean | null = null;
function getWebGLSnapshot(): "supported" | "unsupported" {
  if (cachedWebGLSupport === null) {
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");
      cachedWebGLSupport = Boolean(gl);
    } catch {
      cachedWebGLSupport = false;
    }
  }
  return cachedWebGLSupport ? "supported" : "unsupported";
}

function getWebGLServerSnapshot(): "loading" {
  return "loading";
}

function ThaszLoadingOverlay() {
  return (
    <div
      className="absolute inset-0 z-30 flex flex-col items-center justify-between bg-gradient-to-b from-[#081326] via-[#0e1f3d] to-[#071021] px-4 py-10 text-center"
      role="status"
      aria-live="polite"
    >
      <div />

      <div className="flex max-w-lg flex-col items-center">
        <h1 className="text-3xl font-extrabold tracking-[0.14em] text-[#ffe1a0] drop-shadow-[0_0_24px_rgba(255,170,68,0.45)] sm:text-5xl">
          THASZ HOME CITY
        </h1>
        <p className="mt-2 text-sm italic tracking-wide text-slate-200/90 sm:text-base">
          3D Portfolio Drive Experience · Toronto Red BMW M5 Competition
        </p>

        <div className="mt-8 w-72 overflow-hidden rounded-full border border-amber-200/30 bg-[#0b162c] p-1 shadow-inner sm:w-80">
          <div className="h-2.5 w-3/4 animate-pulse rounded-full bg-gradient-to-r from-[#c8102e] via-[#ffaa44] to-[#4ce8d2]" />
        </div>

        <p className="mt-3 text-xs text-slate-300">
          Spawning Coastal Highway, Thasz Fuel Station, Gate Host &amp; 5 3D Rooms…
        </p>
      </div>

      <div className="flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span className="rounded-lg border border-slate-700/70 bg-[#0b1529]/80 px-3 py-1.5">
          Controls: ↑/W Drive • L Speed Mode (50/300 km/h) • Drag Mouse Look • E Interact
        </span>
        <span className="rounded-lg border border-slate-700/70 bg-[#0b1529]/80 px-3 py-1.5">
          WebGL ACES Filmic
        </span>
      </div>
    </div>
  );
}

function DriveCanvasSession() {
  const router = useRouter();
  const canvasContainerRef = useRef<HTMLDivElement | null>(null);
  const [initialSession] = useState(() => loadDriveSession());
  const isResumingInCity = Boolean(
    initialSession && initialSession.carPosition[2] <= WORLD_CONFIG.entranceGate.triggerZ
  );

  const [sceneMounted, setSceneMounted] = useState(false);
  const [isMobile] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.innerWidth < 768 || navigator.maxTouchPoints > 0;
  });
  const [mode, setMode] = useState<DriveMode>(initialSession?.mode ?? "driving");
  const [resetSignal, setResetSignal] = useState(0);
  const [muted, setMuted] = useState(false);
  const [bannerText, setBannerText] = useState<string | null>(null);

  // Speed Limiter: defaults to 50 KM/H CITY CRUISE on spawn
  const [speedLimitMode, setSpeedLimitMode] = useState<SpeedLimitMode>("city50");

  // Fuel System: starts at 18% low fuel on the highway, 100% if resuming inside the city
  const [fuelLevel, setFuelLevel] = useState<number>(isResumingInCity ? 100 : 18);
  const [refueling, setRefueling] = useState(false);

  // Entrance Gate State: starts CLOSED when spawning on the highway
  const [gateState, setGateState] = useState<GateState>(
    isResumingInCity ? "open" : "closed"
  );

  const [spawnCarPos, setSpawnCarPos] = useState<Vec3>(
    initialSession?.carPosition ?? [...WORLD_CONFIG.homeCarSpawn.position]
  );
  const [spawnCarYaw, setSpawnCarYaw] = useState<number>(
    initialSession?.carYaw ?? WORLD_CONFIG.homeCarSpawn.yaw
  );
  const [spawnAvatarPos, setSpawnAvatarPos] = useState<Vec3>(
    initialSession?.avatarPosition ?? [...WORLD_CONFIG.stops[0].avatarExitPosition]
  );
  const [spawnAvatarYaw, setSpawnAvatarYaw] = useState<number>(
    initialSession?.avatarYaw ?? 0
  );

  const [speedKmh, setSpeedKmh] = useState(0);
  const [gear, setGear] = useState<GearLabel>("N");
  const [rpm, setRpm] = useState(1500);
  const [drifting, setDrifting] = useState(false);
  const [inFuelBay, setInFuelBay] = useState(false);
  const [nearElephants, setNearElephants] = useState(false);
  const [elephantChasing, setElephantChasing] = useState(false);
  const [wrecked, setWrecked] = useState(false);
  const [nearestStop, setNearestStop] = useState<StopDefinition | null>(
    WORLD_CONFIG.stops[0]
  );
  const [inParkingZone, setInParkingZone] = useState<StopDefinition | null>(null);
  const [action, setAction] = useState<HUDAction | null>(null);
  const [musicMuted, setMusicMuted] = useState(false);

  const bannerTimerRef = useRef<number | null>(null);
  const refuelIntervalRef = useRef<number | null>(null);
  const wreckTimerRef = useRef<number | null>(null);
  const navigatingRef = useRef(false);

  const latestTelemetryRef = useRef<TelemetrySnapshot>({
    speedKmh: 0,
    gear: "N",
    rpm: 1500,
    drifting: false,
    inFuelBay: false,
    nearElephants: false,
    nearestStop: WORLD_CONFIG.stops[0],
    inParkingZone: null,
    action: null,
    carPosition: spawnCarPos,
    carYaw: spawnCarYaw,
    avatarPosition: spawnAvatarPos,
    avatarYaw: spawnAvatarYaw,
  });

  const showBanner = useCallback((text: string, ms = 3800) => {
    setBannerText(text);
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
    }
    bannerTimerRef.current = window.setTimeout(() => {
      setBannerText(null);
    }, ms);
  }, []);

  useEffect(() => {
    driveAudio.setSuspended(false);
    navigatingRef.current = false;
    return () => {
      driveAudio.setSuspended(true);
      if (document.pointerLockElement) {
        document.exitPointerLock?.();
      }
      if (bannerTimerRef.current !== null) window.clearTimeout(bannerTimerRef.current);
      if (refuelIntervalRef.current !== null) window.clearInterval(refuelIntervalRef.current);
      if (wreckTimerRef.current !== null) window.clearTimeout(wreckTimerRef.current);
    };
  }, []);

  const handleToggleMute = useCallback(() => {
    driveAudio.unlock();
    setMuted((prev) => {
      const next = !prev;
      driveAudio.setMuted(next);
      return next;
    });
  }, []);

  const handleToggleMusic = useCallback(() => {
    driveAudio.unlock();
    setMusicMuted((prev) => {
      const next = !prev;
      driveAudio.setMusicMuted(next);
      return next;
    });
  }, []);

  const handleToggleSpeedLimit = useCallback(() => {
    driveAudio.unlock();
    setSpeedLimitMode((prev) => {
      const next: SpeedLimitMode = prev === "city50" ? "unlimited300" : "city50";
      showBanner(
        next === "city50"
          ? "🚦 Speed Limiter ON — 50 km/h City Cruise"
          : "🔥 Sport+ Unleashed — 300 km/h Unlimited Mode!",
        2600
      );
      return next;
    });
  }, [showBanner]);

  const handleHorn = useCallback(() => {
    driveAudio.playHorn();
  }, []);

  const handleFuelConsume = useCallback((deltaFuel: number) => {
    setFuelLevel((prev) => Math.max(0, prev - deltaFuel));
  }, []);

  const startRefueling = useCallback(() => {
    if (refueling) return;
    setRefueling(true);
    driveAudio.playFuelNozzleClick();

    const startTime = performance.now();
    const durationMs = 3000;
    const startFuel = fuelLevel;

    if (refuelIntervalRef.current !== null) {
      window.clearInterval(refuelIntervalRef.current);
    }

    refuelIntervalRef.current = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const nextFuel = startFuel + (100 - startFuel) * t;
      setFuelLevel(nextFuel);

      if (t < 0.95) {
        driveAudio.playFuelFlowPulse();
      } else {
        if (refuelIntervalRef.current !== null) {
          window.clearInterval(refuelIntervalRef.current);
          refuelIntervalRef.current = null;
        }
        setFuelLevel(100);
        setRefueling(false);
        driveAudio.playFuelNozzleClick();
        showBanner("⛽ Tank 100% FULL! Drive ahead to Thasz Home City Gate.", 4000);
      }
    }, 180);
  }, [refueling, fuelLevel, showBanner]);

  const handleTowToFuelStation = useCallback(() => {
    setMode("driving");
    setFuelLevel(12);
    setSpawnCarPos([...WORLD_CONFIG.fuelStation.towSpawn]);
    setSpawnCarYaw(0);
    setResetSignal((n) => n + 1);
    showBanner("Towed to Thasz Fuel Station — Pull into the bay & press E to refuel!", 4200);
  }, [showBanner]);

  const handleEnterGateCheckpoint = useCallback(() => {
    setGateState((prev) => (prev === "closed" ? "serving" : prev));
  }, []);

  const handleAcceptWelcomeDrink = useCallback(() => {
    driveAudio.playWelcomeDrinkClink();
    driveAudio.playGateOpenMotor();
    setGateState("open");
    showBanner("🍹 Gate Open — Welcome to Thasz Home City!", 4400);
  }, [showBanner]);

  const handleEnterCity = useCallback(() => {
    showBanner("Entering: Thasz Home City", 3400);
  }, [showBanner]);

  const handleEnterStop = useCallback(
    (stop: StopDefinition) => {
      if (navigatingRef.current) return;
      navigatingRef.current = true;
      const current = latestTelemetryRef.current;

      if (document.pointerLockElement) {
        document.exitPointerLock?.();
      }
      driveAudio.playDoorChime();

      const returnPos: Vec3 = [...stop.avatarExitPosition];
      const dx = stop.doorPosition[0] - returnPos[0];
      const dz = stop.doorPosition[2] - returnPos[2];
      const faceDoorYaw = Math.atan2(-dx, -dz);

      saveDriveSession({
        mode: "walking",
        parkedStopId: stop.id,
        carPosition: current.carPosition,
        carYaw: current.carYaw,
        avatarPosition: returnPos,
        avatarYaw: faceDoorYaw,
        enteredFromDrive: true,
      });

      router.push(stop.route);
    },
    [router]
  );

  const handleAction = useCallback(() => {
    const current = latestTelemetryRef.current;
    const currentAction = current.action;
    if (!currentAction) return;

    if (currentAction.type === "refuel") {
      startRefueling();
    } else if (currentAction.type === "accept-drink") {
      handleAcceptWelcomeDrink();
    } else if (currentAction.type === "exit-car" && currentAction.stop) {
      const stop = currentAction.stop;
      const exitPos: Vec3 = [...stop.avatarExitPosition];
      const dx = stop.doorPosition[0] - exitPos[0];
      const dz = stop.doorPosition[2] - exitPos[2];
      const faceDoorYaw = Math.atan2(-dx, -dz);

      driveAudio.playCarDoor(true);

      setSpawnCarPos(current.carPosition);
      setSpawnCarYaw(current.carYaw);
      setSpawnAvatarPos(exitPos);
      setSpawnAvatarYaw(faceDoorYaw);
      setMode("walking");

      saveDriveSession({
        mode: "walking",
        parkedStopId: stop.id,
        carPosition: current.carPosition,
        carYaw: current.carYaw,
        avatarPosition: exitPos,
        avatarYaw: faceDoorYaw,
        enteredFromDrive: false,
      });
    } else if (currentAction.type === "get-in-car") {
      driveAudio.playCarDoor(false);
      driveAudio.playEngineStart();

      setSpawnCarPos(current.carPosition);
      setSpawnCarYaw(current.carYaw);
      setMode("driving");

      saveDriveSession({
        mode: "driving",
        parkedStopId: null,
        carPosition: current.carPosition,
        carYaw: current.carYaw,
        avatarPosition: current.avatarPosition,
        avatarYaw: current.avatarYaw,
        enteredFromDrive: false,
      });
    } else if (currentAction.type === "enter-stop" && currentAction.stop) {
      handleEnterStop(currentAction.stop);
    }
  }, [startRefueling, handleAcceptWelcomeDrink, handleEnterStop]);

  const {
    getControls,
    setTouchControl,
    releaseAll,
    lookRef,
    pointerLocked,
    togglePointerLock,
  } = useDriveInput(handleAction, handleHorn, handleToggleSpeedLimit, canvasContainerRef);

  const handleTelemetry = useCallback((snapshot: TelemetrySnapshot) => {
    latestTelemetryRef.current = snapshot;
    setSpeedKmh(snapshot.speedKmh);
    setGear(snapshot.gear);
    setRpm(snapshot.rpm);
    setDrifting(snapshot.drifting);
    setInFuelBay(snapshot.inFuelBay);
    setNearElephants(snapshot.nearElephants);
    setNearestStop(snapshot.nearestStop);
    setInParkingZone(snapshot.inParkingZone);
    setAction((prev) => {
      if (
        prev?.type === snapshot.action?.type &&
        prev?.label === snapshot.action?.label &&
        prev?.stop?.id === snapshot.action?.stop?.id
      ) {
        return prev;
      }
      return snapshot.action;
    });
  }, []);

  const handleReturnHome = useCallback(() => {
    clearDriveSession();
    navigatingRef.current = false;
    if (wreckTimerRef.current !== null) {
      window.clearTimeout(wreckTimerRef.current);
      wreckTimerRef.current = null;
    }
    setMode("driving");
    setBannerText(null);
    setSpeedLimitMode("city50");
    setFuelLevel(18);
    setRefueling(false);
    setWrecked(false);
    setElephantChasing(false);
    setGateState("closed");
    lookRef.current.yaw = 0;
    lookRef.current.pitch = 0.16;
    setSpawnCarPos([...WORLD_CONFIG.homeCarSpawn.position]);
    setSpawnCarYaw(WORLD_CONFIG.homeCarSpawn.yaw);
    setSpawnAvatarPos([...WORLD_CONFIG.stops[0].avatarExitPosition]);
    setSpawnAvatarYaw(0);
    setResetSignal((n) => n + 1);
  }, [lookRef]);

  const handleCarWrecked = useCallback(() => {
    setWrecked(true);
    setElephantChasing(false);
    if (wreckTimerRef.current !== null) {
      window.clearTimeout(wreckTimerRef.current);
    }
    wreckTimerRef.current = window.setTimeout(() => {
      handleReturnHome();
    }, 3000);
  }, [handleReturnHome]);

  // If the user refreshes the browser while in /drive, return to Home (/)
  // (Client-side navigation from the navbar sets __allowDriveEntry so clicking 3D DRIVE never redirects)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const win = window as Window & { __allowDriveEntry?: boolean };
    if (win.__allowDriveEntry) {
      return;
    }
    const navEntries = performance.getEntriesByType(
      "navigation"
    ) as PerformanceNavigationTiming[];
    if (navEntries[0]?.type === "reload") {
      clearDriveSession();
      router.replace("/");
    }
  }, [router]);

  return (
    <div
      className="relative w-full overflow-hidden bg-[#0a1529] touch-none select-none"
      style={{ height: "100dvh" }}
    >
      {!sceneMounted && <ThaszLoadingOverlay />}

      <div
        ref={canvasContainerRef}
        className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing touch-none"
        onContextMenu={(e) => e.preventDefault()}
      >
        <Canvas
          shadows={!isMobile}
          dpr={isMobile ? [1, 1] : [1, 1.5]}
          camera={{ fov: isMobile ? 56 : 50, near: 0.2, far: isMobile ? 260 : 360, position: [0, 4.2, 373] }}
          onCreated={() => setSceneMounted(true)}
          gl={{
            antialias: !isMobile,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.18,
          }}
          style={{ width: "100%", height: "100%", display: "block" }}
        >
          <DriveScene
            isMobile={isMobile}
            mode={mode}
            speedLimitMode={speedLimitMode}
            fuelLevel={fuelLevel}
            refueling={refueling}
            wrecked={wrecked}
            gateState={gateState}
            inFuelBay={inFuelBay}
            activeParkingStopId={inParkingZone?.id ?? null}
            initialCarPos={spawnCarPos}
            initialCarYaw={spawnCarYaw}
            initialAvatarPos={spawnAvatarPos}
            initialAvatarYaw={spawnAvatarYaw}
            resetSignal={resetSignal}
            getControls={getControls}
            lookRef={lookRef}
            onTelemetry={handleTelemetry}
            onFuelConsume={handleFuelConsume}
            onEnterGateCheckpoint={handleEnterGateCheckpoint}
            onElephantChaseChange={setElephantChasing}
            onCarWrecked={handleCarWrecked}
            onEnterCity={handleEnterCity}
            onEnterStop={handleEnterStop}
          />
        </Canvas>
      </div>

      <DriveHUD
        mode={mode}
        speedKmh={speedKmh}
        gear={gear}
        rpm={rpm}
        drifting={drifting}
        speedLimitMode={speedLimitMode}
        fuelLevel={fuelLevel}
        refueling={refueling}
        nearElephants={nearElephants}
        elephantChasing={elephantChasing}
        wrecked={wrecked}
        gateState={gateState}
        nearestStop={nearestStop}
        inParkingZone={inParkingZone}
        action={action}
        bannerText={bannerText}
        muted={muted}
        musicMuted={musicMuted}
        pointerLocked={pointerLocked}
        onToggleSpeedLimit={handleToggleSpeedLimit}
        onTowToFuelStation={handleTowToFuelStation}
        onTogglePointerLock={togglePointerLock}
        onToggleMute={handleToggleMute}
        onToggleMusic={handleToggleMusic}
        onHorn={handleHorn}
        onAction={handleAction}
        onReturnHome={handleReturnHome}
        onTouchControl={setTouchControl}
        onReleaseAll={releaseAll}
      />
    </div>
  );
}

export function DriveExperience() {
  const webglStatus = useSyncExternalStore(
    subscribe,
    getWebGLSnapshot,
    getWebGLServerSnapshot
  );

  if (webglStatus === "loading") {
    return (
      <div
        className="relative w-full flex-1 bg-[#0a1529]"
        style={{ height: "calc(100dvh - 53px)" }}
      >
        <ThaszLoadingOverlay />
      </div>
    );
  }

  if (webglStatus === "unsupported") {
    return (
      <div className="mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <div className="rounded-3xl border border-amber-300/25 bg-[#121d31] p-8 shadow-xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
            WebGL Fallback Mode
          </p>
          <h1 className="mt-2 text-2xl font-bold text-[#f4efe6]">
            3D Drive is unavailable on this browser
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Your device or browser does not currently expose WebGL hardware acceleration.
            You can explore every pavilion of Thasz Home City directly below.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {WORLD_CONFIG.stops.map((stop) => (
              <Link
                key={stop.id}
                href={stop.route}
                className="flex items-center justify-between rounded-xl border border-slate-700 bg-[#0d1627] px-4 py-3 text-left text-sm font-semibold text-[#f4efe6] hover:border-amber-300/40 hover:text-amber-200"
              >
                <span>{stop.label}</span>
                <span aria-hidden="true">→</span>
              </Link>
            ))}
          </div>

          <div className="mt-6">
            <Link
              href="/"
              className="text-sm font-medium text-[#9fd9c3] hover:text-[#bcebd9]"
            >
              ← Return to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <DriveCanvasSession />;
}
