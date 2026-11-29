import type { StopId, Vec3 } from "@/data/world";

export type DriveMode = "driving" | "walking";

export interface DriveSessionState {
  version: 1;
  mode: DriveMode;
  parkedStopId: StopId | null;
  carPosition: Vec3;
  carYaw: number;
  avatarPosition: Vec3;
  avatarYaw: number;
  enteredFromDrive: boolean;
  updatedAt: number;
}

const STORAGE_KEY = "portfolio-drive:session:v1";

export function loadDriveSession(): DriveSessionState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DriveSessionState>;
    if (
      parsed.version !== 1 ||
      !Array.isArray(parsed.carPosition) ||
      parsed.carPosition.length !== 3 ||
      typeof parsed.carYaw !== "number" ||
      !Array.isArray(parsed.avatarPosition) ||
      parsed.avatarPosition.length !== 3 ||
      typeof parsed.avatarYaw !== "number"
    ) {
      return null;
    }
    return {
      version: 1,
      mode: parsed.mode === "walking" ? "walking" : "driving",
      parkedStopId: parsed.parkedStopId ?? null,
      carPosition: parsed.carPosition as Vec3,
      carYaw: parsed.carYaw,
      avatarPosition: parsed.avatarPosition as Vec3,
      avatarYaw: parsed.avatarYaw,
      enteredFromDrive: Boolean(parsed.enteredFromDrive),
      updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveDriveSession(state: Omit<DriveSessionState, "version" | "updatedAt">): void {
  if (typeof window === "undefined") return;
  try {
    const payload: DriveSessionState = {
      ...state,
      version: 1,
      updatedAt: Date.now(),
    };
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function clearDriveSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
