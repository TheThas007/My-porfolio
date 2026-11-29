"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { driveAudio } from "@/lib/driveAudio";

export interface ControlState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  brake: boolean;
}

export interface MouseLookState {
  yaw: number;
  pitch: number;
  lastMoveTime: number;
  dragging: boolean;
}

const EMPTY_CONTROLS: ControlState = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  brake: false,
};

export function useDriveInput(
  onInteract: () => void,
  onHorn: () => void,
  onToggleLimiter: () => void,
  canvasContainerRef: React.RefObject<HTMLDivElement | null>
) {
  const keysRef = useRef<ControlState>({ ...EMPTY_CONTROLS });
  const touchRef = useRef<ControlState>({ ...EMPTY_CONTROLS });
  const onInteractRef = useRef(onInteract);
  const onHornRef = useRef(onHorn);
  const onToggleLimiterRef = useRef(onToggleLimiter);

  const lookRef = useRef<MouseLookState>({
    yaw: 0,
    pitch: 0.16,
    lastMoveTime: 0,
    dragging: false,
  });

  const [pointerLocked, setPointerLocked] = useState(false);

  useEffect(() => {
    onInteractRef.current = onInteract;
  }, [onInteract]);

  useEffect(() => {
    onHornRef.current = onHorn;
  }, [onHorn]);

  useEffect(() => {
    onToggleLimiterRef.current = onToggleLimiter;
  }, [onToggleLimiter]);

  const releaseAll = useCallback(() => {
    keysRef.current = { ...EMPTY_CONTROLS };
    touchRef.current = { ...EMPTY_CONTROLS };
    lookRef.current.dragging = false;
  }, []);

  const togglePointerLock = useCallback(() => {
    const el = canvasContainerRef.current;
    if (!el || typeof document === "undefined") return;
    driveAudio.unlock();
    if (document.pointerLockElement === el) {
      document.exitPointerLock?.();
    } else {
      el.requestPointerLock?.();
    }
  }, [canvasContainerRef]);

  useEffect(() => {
    const mapKey = (code: string, key: string): keyof ControlState | null => {
      switch (code) {
        case "KeyW":
        case "ArrowUp":
          return "forward";
        case "KeyS":
        case "ArrowDown":
          return "backward";
        case "KeyA":
        case "ArrowLeft":
          return "left";
        case "KeyD":
        case "ArrowRight":
          return "right";
        case "Space":
          return "brake";
        default:
          break;
      }
      const lower = key.toLowerCase();
      if (lower === "w") return "forward";
      if (lower === "s") return "backward";
      if (lower === "a") return "left";
      if (lower === "d") return "right";
      return null;
    };

    // Capture-phase keydown so canvas focus or HUD button focus NEVER swallows E / H / WASD
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }

      driveAudio.unlock();

      if ((e.code === "KeyE" || e.key.toLowerCase() === "e") && !e.repeat) {
        e.preventDefault();
        onInteractRef.current();
        return;
      }

      if ((e.code === "KeyH" || e.key.toLowerCase() === "h") && !e.repeat) {
        e.preventDefault();
        onHornRef.current();
        return;
      }

      if ((e.code === "KeyL" || e.key.toLowerCase() === "l") && !e.repeat) {
        e.preventDefault();
        onToggleLimiterRef.current();
        return;
      }

      const mapped = mapKey(e.code, e.key);
      if (mapped) {
        if (e.code === "Space" || e.code.startsWith("Arrow")) {
          e.preventDefault();
        }
        keysRef.current[mapped] = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const mapped = mapKey(e.code, e.key);
      if (mapped) {
        keysRef.current[mapped] = false;
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      driveAudio.unlock();
      const container = canvasContainerRef.current;
      if (!container) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest("button, a")) return;
      if (container.contains(target) && (e.button === 0 || e.button === 2)) {
        lookRef.current.dragging = true;
      }
    };

    const handleMouseUp = () => {
      lookRef.current.dragging = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      const locked =
        typeof document !== "undefined" &&
        document.pointerLockElement === canvasContainerRef.current;

      if (!lookRef.current.dragging && !locked) return;

      const sensitivity = 0.0042;
      lookRef.current.yaw -= e.movementX * sensitivity;
      lookRef.current.pitch = Math.max(
        -0.18,
        Math.min(0.75, lookRef.current.pitch + e.movementY * sensitivity)
      );
      lookRef.current.lastMoveTime = performance.now() / 1000;
    };

    const handlePointerLockChange = () => {
      setPointerLocked(document.pointerLockElement === canvasContainerRef.current);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        releaseAll();
        driveAudio.setSuspended(true);
      } else {
        driveAudio.setSuspended(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    window.addEventListener("keyup", handleKeyUp, { capture: true });
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("pointerlockchange", handlePointerLockChange);
    window.addEventListener("blur", releaseAll);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
      window.removeEventListener("keyup", handleKeyUp, { capture: true });
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("pointerlockchange", handlePointerLockChange);
      window.removeEventListener("blur", releaseAll);
      document.removeEventListener("visibilitychange", handleVisibility);
      releaseAll();
    };
  }, [releaseAll, canvasContainerRef]);

  const setTouchControl = useCallback((control: keyof ControlState, active: boolean) => {
    if (active) {
      driveAudio.unlock();
    }
    touchRef.current[control] = active;
  }, []);

  const getControls = useCallback((): ControlState => {
    const k = keysRef.current;
    const t = touchRef.current;
    return {
      forward: k.forward || t.forward,
      backward: k.backward || t.backward,
      left: k.left || t.left,
      right: k.right || t.right,
      brake: k.brake || t.brake,
    };
  }, []);

  return {
    getControls,
    setTouchControl,
    releaseAll,
    lookRef,
    pointerLocked,
    togglePointerLock,
  };
}
