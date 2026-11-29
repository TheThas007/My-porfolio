"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, Stars, Text } from "@react-three/drei";
import {
  CuboidCollider,
  CylinderCollider,
  Physics,
  RigidBody,
  type RapierRigidBody,
} from "@react-three/rapier";
import * as THREE from "three";
import { WORLD_CONFIG, type StopDefinition, type StopId, type Vec3 } from "@/data/world";
import type { DriveMode } from "@/lib/driveSession";
import { driveAudio } from "@/lib/driveAudio";
import type { ControlState, MouseLookState } from "./useDriveInput";
import type { HUDAction } from "./DriveHUD";
import {
  AvatarModel,
  CampusModel,
  CarModel,
  DriftTireSmoke,
  type AvatarAnimState,
  type CarAnimState,
} from "./CampusModels";
import { AmbientLife } from "./AmbientLife";
import { RoomInteriors } from "./RoomInteriors";
import { HighwayAndGate, type GateState } from "./HighwayAndGate";
import { WelcomeBillboard } from "./WelcomeBillboard";
import { ELEPHANT_CROSSING_Z, ElephantCrossing } from "./ElephantCrossing";

export type GearLabel = "R" | "N" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8";
export type SpeedLimitMode = "city50" | "unlimited300";

export interface TelemetrySnapshot {
  speedKmh: number;
  gear: GearLabel;
  rpm: number;
  drifting: boolean;
  inFuelBay: boolean;
  nearElephants: boolean;
  nearestStop: StopDefinition | null;
  inParkingZone: StopDefinition | null;
  action: HUDAction | null;
  carPosition: Vec3;
  carYaw: number;
  avatarPosition: Vec3;
  avatarYaw: number;
}

const GEAR_THRESHOLDS = [0, 42, 78, 118, 158, 198, 236, 270, 305];

function computeGearAndRpm(speedKmh: number, signedSpeed: number): { gear: GearLabel; rpm: number; gearNum: number } {
  if (signedSpeed < -0.25) {
    const revNorm = Math.min(1, speedKmh / 65);
    return { gear: "R", rpm: Math.round(1600 + revNorm * 4900), gearNum: -1 };
  }
  if (speedKmh < 1) {
    return { gear: "N", rpm: 1500, gearNum: 0 };
  }
  for (let g = 1; g <= 8; g++) {
    const lo = GEAR_THRESHOLDS[g - 1];
    const hi = GEAR_THRESHOLDS[g];
    if (speedKmh <= hi || g === 8) {
      const span = Math.max(1, hi - lo);
      const t = Math.max(0, Math.min(1, (speedKmh - lo) / span));
      const minRpm = g === 1 ? 1500 : 3200;
      const rpm = Math.round(minRpm + t * (7500 - minRpm));
      return { gear: String(g) as GearLabel, rpm, gearNum: g };
    }
  }
  return { gear: "8", rpm: 7500, gearNum: 8 };
}

interface DriveSceneProps {
  isMobile?: boolean;
  mode: DriveMode;
  speedLimitMode: SpeedLimitMode;
  fuelLevel: number;
  refueling: boolean;
  wrecked: boolean;
  gateState: GateState;
  inFuelBay: boolean;
  activeParkingStopId: string | null;
  initialCarPos: Vec3;
  initialCarYaw: number;
  initialAvatarPos: Vec3;
  initialAvatarYaw: number;
  resetSignal: number;
  getControls: () => ControlState;
  lookRef: React.MutableRefObject<MouseLookState>;
  onTelemetry: (snapshot: TelemetrySnapshot) => void;
  onFuelConsume: (deltaFuel: number) => void;
  onEnterGateCheckpoint: () => void;
  onElephantChaseChange: (chasing: boolean) => void;
  onCarWrecked: () => void;
  onEnterCity: () => void;
  onEnterStop: (stop: StopDefinition) => void;
}

function dist2D(ax: number, az: number, bx: number, bz: number): number {
  return Math.hypot(ax - bx, az - bz);
}

function normalizeAngle(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function lerpAngle(a: number, b: number, t: number): number {
  const diff = normalizeAngle(b - a);
  return a + diff * t;
}

function intersectSegmentAABB(
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  half: [number, number, number]
): number | null {
  let tmin = 0;
  let tmax = 1;
  const dirs = [p1.x - p0.x, p1.y - p0.y, p1.z - p0.z];
  const starts = [p0.x, p0.y, p0.z];

  for (let i = 0; i < 3; i++) {
    const d = dirs[i];
    const s = starts[i];
    const h = half[i];
    if (Math.abs(d) < 1e-6) {
      if (s < -h || s > h) return null;
    } else {
      let t1 = (-h - s) / d;
      let t2 = (h - s) / d;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }
  }
  return tmin;
}

interface CameraObstacle {
  stopId?: StopId;
  cx: number;
  cy: number;
  cz: number;
  yaw: number;
  half: [number, number, number];
}

function buildCameraObstacles(): CameraObstacle[] {
  const obs: CameraObstacle[] = [];

  for (const s of WORLD_CONFIG.stops) {
    obs.push({
      stopId: s.id,
      cx: s.buildingPosition[0],
      cy: s.buildingHalfExtents[1] + 0.3,
      cz: s.buildingPosition[2],
      yaw: s.buildingYaw,
      half: [
        s.buildingHalfExtents[0] + 0.5,
        s.buildingHalfExtents[1] + 0.7,
        s.buildingHalfExtents[2] + 0.5,
      ],
    });
  }

  const [gx, , gz] = WORLD_CONFIG.entranceGate.position;
  obs.push(
    { cx: gx - 5.38, cy: 3.5, cz: gz, yaw: 0, half: [1.1, 3.6, 1.7] },
    { cx: gx + 5.38, cy: 3.5, cz: gz, yaw: 0, half: [1.1, 3.6, 1.7] },
    { cx: gx, cy: 6.9, cz: gz, yaw: 0, half: [6.5, 1.25, 1.65] }
  );

  return obs;
}

function BlueHourSkyDome() {
  const skyMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          zenithColor: { value: new THREE.Color("#050c1d") },
          midColor: { value: new THREE.Color("#10244a") },
          duskViolet: { value: new THREE.Color("#33234c") },
          horizonWarm: { value: new THREE.Color("#7d4138") },
        },
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 zenithColor;
          uniform vec3 midColor;
          uniform vec3 duskViolet;
          uniform vec3 horizonWarm;
          varying vec3 vWorldPos;
          void main() {
            vec3 dir = normalize(vWorldPos);
            float h = clamp(dir.y, 0.0, 1.0);
            // Subtle GTA-6 warm coastal sunset glow toward North-West behind Thasz Home City
            float sunsetDir = smoothstep(-0.3, 0.9, -dir.z * 0.85 - dir.x * 0.45);
            vec3 horiz = mix(duskViolet, horizonWarm, sunsetDir * 0.72);
            vec3 col = mix(horiz, midColor, smoothstep(0.0, 0.22, h));
            col = mix(col, zenithColor, smoothstep(0.20, 0.76, h));
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    []
  );

  return (
    <mesh material={skyMaterial}>
      <sphereGeometry args={[280, 28, 18]} />
    </mesh>
  );
}

function BlueHourLighting({ isMobile }: { isMobile: boolean }) {
  const [gx, , gz] = WORLD_CONFIG.entranceGate.position;

  return (
    <>
      <BlueHourSkyDome />
      <Stars radius={190} depth={50} count={isMobile ? 220 : 850} factor={2.6} saturation={0.35} fade speed={0.4} />
      <color attach="background" args={["#071022"]} />
      <fog attach="fog" args={["#101f3a", isMobile ? 60 : 72, isMobile ? 220 : 270]} />

      {/* Local Procedural GTA-6 Twilight HDRI Reflections for Clearcoat Red M5 & Wet Asphalt */}
      <Environment resolution={isMobile ? 64 : 256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#6d9ce8"
          scale={[40, 20, 1]}
          position={[0, 18, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3.4}
          color="#ff9955"
          scale={[32, 8, 1]}
          position={[-10, 4, -22]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#a855f7"
          scale={[26, 8, 1]}
          position={[18, 5, -14]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.6}
          color="#5eead4"
          scale={12}
          position={[14, 7, 16]}
          target={[0, 0, 0]}
        />
      </Environment>

      <hemisphereLight args={["#7da5e3", "#241f2c", 1.15]} />

      <directionalLight
        position={[34, 30, -36]}
        intensity={1.5}
        color="#c9dcff"
        castShadow={!isMobile}
        shadow-mapSize-width={isMobile ? 512 : 2048}
        shadow-mapSize-height={isMobile ? 512 : 2048}
        shadow-camera-near={5}
        shadow-camera-far={145}
        shadow-camera-left={-56}
        shadow-camera-right={56}
        shadow-camera-top={56}
        shadow-camera-bottom={-56}
        shadow-bias={-0.0005}
      />

      <directionalLight position={[-30, 14, 32]} intensity={0.5} color="#ffd0a0" />

      {!isMobile &&
        WORLD_CONFIG.stops.map((stop) => (
          <pointLight
            key={`light-${stop.id}`}
            position={[stop.doorPosition[0], 2.7, stop.doorPosition[2]]}
            intensity={16}
            distance={17}
            decay={2}
            color="#ffaa44"
          />
        ))}

      <pointLight position={[gx - 2.6, 5.2, gz]} intensity={14} distance={15} decay={2} color="#ffba63" />
      <pointLight position={[gx + 2.6, 5.2, gz]} intensity={14} distance={15} decay={2} color="#ffba63" />
    </>
  );
}

/**
 * Hollow perimeter wall colliders for each pavilion — leaves a wide 3.2m
 * walkable doorway opening right through the front facade (+Z in local space)
 * so the avatar can walk smoothly into every glowing amber doorway portal!
 */
function PavilionHollowCollider({ stop }: { stop: StopDefinition }) {
  const [hx, hy, hz] = stop.buildingHalfExtents;
  const wallT = 0.28;
  const doorHalfW = 1.85;
  const wingW = Math.max(0.4, hx - doorHalfW);
  const wingCenterX = doorHalfW + wingW * 0.5;

  return (
    <RigidBody
      type="fixed"
      colliders={false}
      position={[stop.buildingPosition[0], hy, stop.buildingPosition[2]]}
      rotation={[0, stop.buildingYaw, 0]}
    >
      {/* Back solid wall */}
      <CuboidCollider args={[hx, hy, wallT]} position={[0, 0, -hz + wallT]} />
      {/* Left solid wall */}
      <CuboidCollider args={[wallT, hy, hz]} position={[-hx + wallT, 0, 0]} />
      {/* Right solid wall */}
      <CuboidCollider args={[wallT, hy, hz]} position={[hx - wallT, 0, 0]} />
      {/* Front-left wing wall (leaves 3.2m open doorway in center!) */}
      <CuboidCollider
        args={[wingW * 0.5, hy, wallT]}
        position={[-wingCenterX, 0, hz - wallT]}
      />
      {/* Front-right wing wall */}
      <CuboidCollider
        args={[wingW * 0.5, hy, wallT]}
        position={[wingCenterX, 0, hz - wallT]}
      />
    </RigidBody>
  );
}

function WorldColliders() {
  const { worldLimitX, worldLimitZ, entranceGate } = WORLD_CONFIG;
  const [gx, , gz] = entranceGate.position;

  return (
    <>
      <RigidBody type="fixed" colliders={false} position={[0, -0.5, 180]}>
        <CuboidCollider args={[110, 0.5, 290]} />
      </RigidBody>

      <RigidBody type="fixed" colliders={false} position={[0, 1.0, 0]}>
        <CylinderCollider args={[1.2, 10.6]} />
      </RigidBody>

      <RigidBody type="fixed" colliders={false} position={[gx - 5.38, 3.2, gz]}>
        <CuboidCollider args={[0.72, 3.2, 1.35]} />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} position={[gx + 5.38, 3.2, gz]}>
        <CuboidCollider args={[0.72, 3.2, 1.35]} />
      </RigidBody>

      {/* Hollow pavilion colliders with open walkable doorways for all 5 rooms */}
      {WORLD_CONFIG.stops.map((stop) => (
        <PavilionHollowCollider key={`collider-${stop.id}`} stop={stop} />
      ))}

      <RigidBody type="fixed" colliders={false} position={[0, 2, -46]}>
        <CuboidCollider args={[worldLimitX + 2, 3, 1]} />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} position={[0, 2, worldLimitZ]}>
        <CuboidCollider args={[worldLimitX + 2, 3, 1]} />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} position={[-worldLimitX, 2, 175]}>
        <CuboidCollider args={[1, 3, 240]} />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} position={[worldLimitX, 2, 175]}>
        <CuboidCollider args={[1, 3, 240]} />
      </RigidBody>
    </>
  );
}

function EntranceRgbSign({ position }: { position: [number, number, number] }) {
  const frontMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const backMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const topStripMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const bottomStripMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const leftLightRef = useRef<THREE.PointLight>(null);
  const rightLightRef = useRef<THREE.PointLight>(null);
  const frontTextRef = useRef<{ outlineColor: number | string } | null>(null);
  const backTextRef = useRef<{ outlineColor: number | string } | null>(null);

  const colorA = useMemo(() => new THREE.Color(), []);
  const colorB = useMemo(() => new THREE.Color(), []);
  const brightCore = useMemo(() => new THREE.Color(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const hueA = (t * 0.14) % 1;
    const hueB = (hueA + 0.32) % 1;

    // Vivid saturated RGB neon colors (boosted > 1.0 for realistic glow)
    colorA.setHSL(hueA, 1.0, 0.56);
    colorB.setHSL(hueB, 1.0, 0.56);
    // Crisp luminous white-tinted neon core so letters stay razor-sharp & readable
    brightCore.setHSL(hueA, 0.85, 0.84);

    if (frontMatRef.current) {
      frontMatRef.current.color.copy(brightCore).multiplyScalar(1.45);
    }
    if (backMatRef.current) {
      backMatRef.current.color.copy(brightCore).multiplyScalar(1.45);
    }
    if (frontTextRef.current) {
      frontTextRef.current.outlineColor = colorA.getHex();
    }
    if (backTextRef.current) {
      backTextRef.current.outlineColor = colorB.getHex();
    }
    if (topStripMatRef.current) {
      topStripMatRef.current.color.copy(colorA).multiplyScalar(1.6);
    }
    if (bottomStripMatRef.current) {
      bottomStripMatRef.current.color.copy(colorB).multiplyScalar(1.6);
    }
    if (leftLightRef.current) {
      leftLightRef.current.color.copy(colorA);
    }
    if (rightLightRef.current) {
      rightLightRef.current.color.copy(colorB);
    }
  });

  return (
    <group position={position}>
      {/* Top & bottom RGB LED accent bars framing the entrance sign inside the fascia */}
      <mesh position={[0, 0.56, 1.05]}>
        <boxGeometry args={[12.8, 0.055, 0.05]} />
        <meshBasicMaterial ref={topStripMatRef} toneMapped={false} color="#00f0ff" />
      </mesh>
      <mesh position={[0, -0.56, 1.05]}>
        <boxGeometry args={[12.8, 0.055, 0.05]} />
        <meshBasicMaterial ref={bottomStripMatRef} toneMapped={false} color="#ff00aa" />
      </mesh>

      {/* Front glowing RGB neon text — sized to fit cleanly inside the archway fascia */}
      <Text
        ref={(node) => {
          frontTextRef.current = node as unknown as { outlineColor: number | string } | null;
        }}
        position={[0, 0, 1.07]}
        fontSize={0.56}
        maxWidth={12.6}
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.055}
        outlineWidth={0.055}
        outlineBlur={0.14}
        outlineOpacity={0.95}
        outlineColor="#00f0ff"
      >
        <meshBasicMaterial ref={frontMatRef} toneMapped={false} color="#e0ffff" />
        WELCOME TO THASZ HOME CITY
      </Text>

      {/* Back glowing RGB neon text (visible when driving out) */}
      <Text
        ref={(node) => {
          backTextRef.current = node as unknown as { outlineColor: number | string } | null;
        }}
        position={[0, 0, 0.45]}
        rotation={[0, Math.PI, 0]}
        fontSize={0.56}
        maxWidth={12.4}
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.055}
        outlineWidth={0.055}
        outlineBlur={0.14}
        outlineOpacity={0.95}
        outlineColor="#ff00aa"
      >
        <meshBasicMaterial ref={backMatRef} toneMapped={false} color="#ffe0ff" />
        THASZ HOME CITY
      </Text>

      {/* Live RGB neon wash lights casting colored glow onto the archway fascia */}
      <pointLight
        ref={leftLightRef}
        position={[-4.2, 0, 2.2]}
        color="#00f0ff"
        intensity={5.5}
        distance={14}
        decay={2}
      />
      <pointLight
        ref={rightLightRef}
        position={[4.2, 0, 2.2]}
        color="#ff00aa"
        intensity={5.5}
        distance={14}
        decay={2}
      />
    </group>
  );
}

function StopSignageAndMarkers({
  activeParkingStopId,
  mode,
}: {
  activeParkingStopId: string | null;
  mode: DriveMode;
}) {
  const [gx, , gz] = WORLD_CONFIG.entranceGate.position;

  return (
    <>
      <EntranceRgbSign position={[gx, 7.7, gz]} />

      <Text
        position={[gx - 6.2, 1.85, gz + 1.75]}
        fontSize={0.34}
        color="#ffe8b8"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#1a120a"
      >
        {"< Projects"}
      </Text>
      <Text
        position={[gx + 6.2, 1.85, gz + 1.75]}
        fontSize={0.34}
        color="#ffe8b8"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#1a120a"
      >
        {"Explore >"}
      </Text>

      {WORLD_CONFIG.stops.map((stop) => {
        const isParkedHere = activeParkingStopId === stop.id;
        const signForwardOffset = stop.buildingHalfExtents[2] - 0.04;
        return (
          <group key={`markers-${stop.id}`}>
            <group
              position={[
                stop.buildingPosition[0] + Math.sin(stop.buildingYaw) * signForwardOffset,
                6.0,
                stop.buildingPosition[2] + Math.cos(stop.buildingYaw) * signForwardOffset,
              ]}
              rotation={[0, stop.buildingYaw, 0]}
            >
              <Text
                fontSize={0.76}
                color="#fff4d6"
                anchorX="center"
                anchorY="middle"
                letterSpacing={0.06}
                outlineWidth={0.028}
                outlineColor="#18130d"
              >
                {stop.label}
              </Text>
            </group>

            <group
              position={[stop.parking.center[0], 0.06, stop.parking.center[1]]}
              rotation={[-Math.PI / 2, 0, stop.parking.bayYaw]}
            >
              <mesh>
                <ringGeometry args={[2.15, 2.38, 32]} />
                <meshBasicMaterial
                  color={isParkedHere ? "#8ef2cc" : "#ffaa44"}
                  transparent
                  opacity={isParkedHere ? 0.92 : 0.4}
                />
              </mesh>
            </group>

            <mesh
              position={[stop.doorPosition[0], 0.06, stop.doorPosition[2]]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <circleGeometry args={[1.25, 24]} />
              <meshBasicMaterial
                color="#ffbe60"
                transparent
                opacity={mode === "walking" ? 0.5 : 0.22}
              />
            </mesh>
          </group>
        );
      })}
    </>
  );
}

export function DriveScene({
  isMobile = false,
  mode,
  speedLimitMode,
  fuelLevel,
  refueling,
  wrecked,
  gateState,
  inFuelBay,
  activeParkingStopId,
  initialCarPos,
  initialCarYaw,
  initialAvatarPos,
  initialAvatarYaw,
  resetSignal,
  getControls,
  lookRef,
  onTelemetry,
  onFuelConsume,
  onEnterGateCheckpoint,
  onElephantChaseChange,
  onCarWrecked,
  onEnterCity,
  onEnterStop,
}: DriveSceneProps) {
  const { camera } = useThree();
  const carBodyRef = useRef<RapierRigidBody | null>(null);
  const avatarBodyRef = useRef<RapierRigidBody | null>(null);
  const carVisualRef = useRef<THREE.Group | null>(null);
  const avatarVisualRef = useRef<THREE.Group | null>(null);

  const [cityInteriorsReady, setCityInteriorsReady] = React.useState(
    () => !isMobile || initialCarPos[2] < 120
  );
  const carSpeedRef = useRef(0);
  const carYawRef = useRef(initialCarYaw);
  const visualYawRef = useRef(initialCarYaw);
  const smoothCamYawRef = useRef(initialCarYaw);
  const smoothSteerRef = useRef(0);
  const bodyRollRef = useRef(0);
  const carPosRef = useRef<Vec3>([...initialCarPos]);
  const avatarYawRef = useRef(initialAvatarYaw);
  const avatarPosRef = useRef<Vec3>([...initialAvatarPos]);
  const listenerPosRef = useRef<Vec3>([...initialCarPos]);
  const prevModeRef = useRef<DriveMode>(mode);
  const lastTelemetryRef = useRef(0);
  const hasEnteredCityRef = useRef(initialCarPos[2] <= WORLD_CONFIG.entranceGate.triggerZ);
  const lastStepSignRef = useRef(1);
  const prevThrottleRef = useRef(false);
  const prevGearNumRef = useRef(0);
  const flameTimerRef = useRef(0);
  const driftAngleRef = useRef(0);
  const driftingNowRef = useRef(false);
  const walkingElapsedRef = useRef(0);
  const portalEnteredRef = useRef(false);
  const emptySputterPlayedRef = useRef(false);
  const fuelDrainAccumRef = useRef(0);

  const carAnimRef = useRef<CarAnimState>({
    speed: 0,
    steer: 0,
    braking: false,
    flameIntensity: 0,
    driftSlip: 0,
    driftAngle: 0,
  });
  const avatarAnimRef = useRef<AvatarAnimState>({ walking: false, walkPhase: 0 });

  const camObstacles = useMemo(() => buildCameraObstacles(), []);
  const camPosVec = useMemo(() => new THREE.Vector3(), []);
  const camTargetVec = useMemo(() => new THREE.Vector3(), []);
  const pivotVec = useMemo(() => new THREE.Vector3(), []);
  const localP0 = useMemo(() => new THREE.Vector3(), []);
  const localP1 = useMemo(() => new THREE.Vector3(), []);
  const smoothLookAt = useRef(new THREE.Vector3(initialCarPos[0], 1.4, initialCarPos[2] - 4));

  useEffect(() => {
    carSpeedRef.current = 0;
    carYawRef.current = initialCarYaw;
    visualYawRef.current = initialCarYaw;
    smoothCamYawRef.current = initialCarYaw;
    smoothSteerRef.current = 0;
    bodyRollRef.current = 0;
    carPosRef.current = [...initialCarPos];
    avatarYawRef.current = initialAvatarYaw;
    avatarPosRef.current = [...initialAvatarPos];
    hasEnteredCityRef.current = initialCarPos[2] <= WORLD_CONFIG.entranceGate.triggerZ;
    portalEnteredRef.current = false;
    walkingElapsedRef.current = 0;

    if (carBodyRef.current) {
      carBodyRef.current.setTranslation(
        { x: initialCarPos[0], y: initialCarPos[1], z: initialCarPos[2] },
        true
      );
      carBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
    }
  }, [resetSignal, initialCarPos, initialCarYaw, initialAvatarPos, initialAvatarYaw]);

  useEffect(() => {
    if (prevModeRef.current === "driving" && mode === "walking") {
      carSpeedRef.current = 0;
      walkingElapsedRef.current = 0;
      portalEnteredRef.current = false;
      // Align walking mouse-look yaw to face the pavilion door initially
      lookRef.current.yaw = initialAvatarYaw;
      lookRef.current.pitch = 0.22;
      if (carBodyRef.current) {
        carBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      }
      avatarPosRef.current = [...initialAvatarPos];
      avatarYawRef.current = initialAvatarYaw;
    } else if (prevModeRef.current === "walking" && mode === "driving") {
      lookRef.current.yaw = 0;
      lookRef.current.pitch = 0.16;
    }
    prevModeRef.current = mode;
  }, [mode, initialAvatarPos, initialAvatarYaw, lookRef]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const controls = getControls();

    // 1. Update Red BMW M5 Competition Physics (300 km/h, 8-Speed DCT, Power-Drift, Exhaust Flames & V8 Audio)
    if (carBodyRef.current) {
      let brakingNow = false;
      const steerInput = (controls.left ? 1 : 0) - (controls.right ? 1 : 0);

      if (mode === "driving") {
        const isCityMode = speedLimitMode === "city50";
        // City Cruise: 50 km/h cap (11.5 m/s physical); Sport+ Unlimited: 300 km/h (30 m/s physical)
        const MAX_FWD = isCityMode ? 11.5 : 30.0;
        const MAX_DISPLAY_KMH = isCityMode ? 50 : 300;
        const MAX_REV = -7.5;
        const ACCEL = isCityMode ? 10.5 : 19.5;
        const BRAKE_DECEL = 28.0;
        const COAST_DRAG = 4.8;
        const BASE_STEER_RATE = 1.95;

        // Progressive analog-feel steering ramp (smooth turn-in + natural self-centering)
        const steerLambda = steerInput !== 0 ? 6.2 : 8.8;
        smoothSteerRef.current +=
          (steerInput - smoothSteerRef.current) * (1 - Math.exp(-steerLambda * dt));
        if (Math.abs(smoothSteerRef.current) < 0.002 && steerInput === 0) {
          smoothSteerRef.current = 0;
        }
        const smoothSteer = smoothSteerRef.current;

        const outOfFuel = fuelLevel <= 0.01;
        if (outOfFuel && !emptySputterPlayedRef.current) {
          emptySputterPlayedRef.current = true;
          driveAudio.playFuelEmptySputter();
        } else if (!outOfFuel) {
          emptySputterPlayedRef.current = false;
        }

        let speed = carSpeedRef.current;
        const canThrottle = !outOfFuel && !refueling && !wrecked;
        const throttleNow = canThrottle && controls.forward;
        const handbrakeOrBrake = controls.brake || controls.backward;

        // Controllable Arcade Power-Drift (unlocked in Sport+ or at speed)
        const isDrifting =
          !refueling && !wrecked && handbrakeOrBrake && steerInput !== 0 && speed > 4.2;
        driftingNowRef.current = isDrifting;

        if (refueling || wrecked) {
          speed = 0;
          brakingNow = true;
          driftAngleRef.current = 0;
        } else if (isDrifting) {
          brakingNow = true;
          speed = Math.max(4.5, speed - 4.2 * dt);
          const targetDriftAngle = steerInput * 0.46;
          driftAngleRef.current += (targetDriftAngle - driftAngleRef.current) * Math.min(1, dt * 7.5);
        } else {
          driftAngleRef.current += (0 - driftAngleRef.current) * Math.min(1, dt * 8.5);

          if (controls.brake) {
            brakingNow = true;
            if (Math.abs(speed) > 4.0) {
              driveAudio.playBrakeScreech(Math.abs(speed) / 30.0);
            }
            if (Math.abs(speed) < 0.35) {
              speed = 0;
            } else {
              speed -= Math.sign(speed) * BRAKE_DECEL * dt;
            }
          } else if (throttleNow) {
            if (speed > MAX_FWD) {
              // Gently bleed speed down if user switches from 300 -> 50 km/h while moving fast
              speed = Math.max(MAX_FWD, speed - COAST_DRAG * 2.4 * dt);
            } else {
              const accelScale = 1.0 - (Math.max(0, speed) / MAX_FWD) * 0.28;
              speed = Math.min(MAX_FWD, speed + ACCEL * accelScale * dt);
            }
          } else if (controls.backward) {
            if (speed > 0.45) {
              brakingNow = true;
              if (speed > 4.0) {
                driveAudio.playBrakeScreech(speed / 30.0);
              }
              speed = Math.max(0, speed - BRAKE_DECEL * dt);
            } else if (canThrottle) {
              speed = Math.max(MAX_REV, speed - ACCEL * 0.55 * dt);
            }
          } else {
            if (Math.abs(speed) < 0.18) {
              speed = 0;
            } else {
              speed -= Math.sign(speed) * COAST_DRAG * dt;
            }
          }
        }

        // Smooth fuel consumption proportional to throttle & speed
        if (!refueling && !outOfFuel && (throttleNow || Math.abs(speed) > 0.5)) {
          const drainRate = isCityMode ? 0.52 : 1.25;
          const load = throttleNow ? 1.0 : 0.22;
          fuelDrainAccumRef.current += drainRate * load * dt;
          if (fuelDrainAccumRef.current >= 0.25) {
            onFuelConsume(fuelDrainAccumRef.current);
            fuelDrainAccumRef.current = 0;
          }
        }

        if (Math.abs(smoothSteer) > 0.004 && Math.abs(speed) > 0.15) {
          const speedFactor = Math.min(1, Math.abs(speed) / 3.4);
          const highSpeedStabilizer = 1.0 - Math.min(0.55, (Math.abs(speed) / 28.0) * 0.55);
          const driftBoost = isDrifting ? 1.38 : 1.0;
          const dirSign = speed >= 0 ? 1 : -1;
          carYawRef.current = normalizeAngle(
            carYawRef.current +
              smoothSteer * BASE_STEER_RATE * speedFactor * highSpeedStabilizer * driftBoost * dirSign * dt
          );
        }

        // Compute display speed (0–50 km/h in City mode, 0–300 km/h in Sport+ mode), gear & RPM
        const displayKmh = Math.min(
          MAX_DISPLAY_KMH,
          Math.round((Math.abs(speed) / MAX_FWD) * MAX_DISPLAY_KMH)
        );
        const { rpm, gearNum } = computeGearAndRpm(displayKmh, speed);
        const rpmNorm = (rpm - 1500) / 6000;

        // Aggressive Sport+ upshift/downshift flames & "vedikira" crackles (calm in 50 km/h City mode!)
        if (!isCityMode && !outOfFuel) {
          if (gearNum > prevGearNumRef.current && gearNum >= 2) {
            driveAudio.playTurboBlowOff();
            driveAudio.playExhaustBackfire(1);
            flameTimerRef.current = Math.max(flameTimerRef.current, 0.28);
          } else if (gearNum < prevGearNumRef.current && prevGearNumRef.current >= 2 && speed > 3.5) {
            driveAudio.playExhaustBackfire(2);
            flameTimerRef.current = Math.max(flameTimerRef.current, 0.36);
          }
          if (prevThrottleRef.current && !throttleNow && speed > 7.5) {
            driveAudio.playExhaustBackfire(3);
            flameTimerRef.current = Math.max(flameTimerRef.current, 0.48);
          }
          if (isDrifting && Math.random() < 0.045) {
            driveAudio.playExhaustBackfire(2);
            flameTimerRef.current = Math.max(flameTimerRef.current, 0.32);
          }
        }
        prevGearNumRef.current = gearNum;
        prevThrottleRef.current = throttleNow;

        flameTimerRef.current = Math.max(0, flameTimerRef.current - dt);

        const hardLaunchSmoke = !isCityMode && throttleNow && speed > 0.5 && speed < 4.5 ? 0.55 : 0;
        const hardBrakeSmoke = brakingNow && speed > 9.0 ? 0.65 : 0;
        const driftSlip = isDrifting
          ? Math.min(1, 0.55 + Math.abs(driftAngleRef.current) * 1.1)
          : Math.max(hardLaunchSmoke, hardBrakeSmoke);

        carSpeedRef.current = speed;
        carAnimRef.current.speed = speed;
        carAnimRef.current.steer = smoothSteer;
        carAnimRef.current.braking = brakingNow;
        carAnimRef.current.flameIntensity = Math.min(1, flameTimerRef.current * 3.2);
        carAnimRef.current.driftSlip = driftSlip;
        carAnimRef.current.driftAngle = driftAngleRef.current;

        // Continuous unlimited V8 engine (silent if out of fuel, calm in City 50, roaring in Sport+ 300)
        driveAudio.updateEngine(
          rpmNorm,
          throttleNow || isDrifting,
          !outOfFuel && !refueling,
          isCityMode
        );
        driveAudio.updateDriftScreech(isDrifting ? driftSlip : hardBrakeSmoke * 0.5);

        const moveYaw = carYawRef.current - driftAngleRef.current * 0.38;
        const vx = -Math.sin(moveYaw) * speed;
        const vz = -Math.cos(moveYaw) * speed;
        const curVel = carBodyRef.current.linvel();
        carBodyRef.current.setLinvel({ x: vx, y: curVel.y, z: vz }, true);
      } else {
        carSpeedRef.current = 0;
        driftingNowRef.current = false;
        driftAngleRef.current = 0;
        flameTimerRef.current = 0;
        carAnimRef.current.speed = 0;
        carAnimRef.current.steer = 0;
        carAnimRef.current.braking = false;
        carAnimRef.current.flameIntensity = 0;
        carAnimRef.current.driftSlip = 0;
        carAnimRef.current.driftAngle = 0;
        prevThrottleRef.current = false;
        driveAudio.updateEngine(0, false, false);
        driveAudio.updateDriftScreech(0);

        const curVel = carBodyRef.current.linvel();
        carBodyRef.current.setLinvel({ x: 0, y: curVel.y, z: 0 }, true);
      }

      const t = carBodyRef.current.translation();
      carPosRef.current = [t.x, t.y, t.z];

      if (!cityInteriorsReady && t.z < 120) {
        setCityInteriorsReady(true);
      }

      if (!hasEnteredCityRef.current && t.z <= WORLD_CONFIG.entranceGate.triggerZ) {
        hasEnteredCityRef.current = true;
        driveAudio.playCityWelcomeChime();
        onEnterCity();
      }

      if (carVisualRef.current) {
        visualYawRef.current = lerpAngle(
          visualYawRef.current,
          carYawRef.current,
          1 - Math.exp(-14 * dt)
        );
        const speedNormForRoll = Math.min(1, Math.abs(carSpeedRef.current) / 10.0);
        const targetRoll = -smoothSteerRef.current * speedNormForRoll * 0.048;
        bodyRollRef.current += (targetRoll - bodyRollRef.current) * (1 - Math.exp(-8.5 * dt));

        carVisualRef.current.rotation.y = visualYawRef.current;
        carVisualRef.current.rotation.z = bodyRollRef.current;
      }
    }

    // 2. Update Avatar Walking Physics, Walk Cycle, Footsteps & Portal Auto-Entry
    if (avatarBodyRef.current && mode === "walking") {
      walkingElapsedRef.current += dt;
      const WALK_SPEED = 4.6;
      const moveZ = (controls.forward ? 1 : 0) - (controls.backward ? 1 : 0);
      const moveX = (controls.right ? 1 : 0) - (controls.left ? 1 : 0);

      if (moveZ !== 0 || moveX !== 0) {
        const camForward = new THREE.Vector3();
        camera.getWorldDirection(camForward);
        camForward.y = 0;
        if (camForward.lengthSq() < 0.0001) camForward.set(0, 0, -1);
        camForward.normalize();
        const camRight = new THREE.Vector3(-camForward.z, 0, camForward.x);

        const moveDir = new THREE.Vector3()
          .addScaledVector(camForward, moveZ)
          .addScaledVector(camRight, moveX)
          .normalize();

        const curVel = avatarBodyRef.current.linvel();
        avatarBodyRef.current.setLinvel(
          { x: moveDir.x * WALK_SPEED, y: curVel.y, z: moveDir.z * WALK_SPEED },
          true
        );

        const targetYaw = Math.atan2(-moveDir.x, -moveDir.z);
        avatarYawRef.current = lerpAngle(avatarYawRef.current, targetYaw, 1 - Math.exp(-12 * dt));

        avatarAnimRef.current.walking = true;
        avatarAnimRef.current.walkPhase += dt * 9.5;
        const stepSign = Math.sin(avatarAnimRef.current.walkPhase) >= 0 ? 1 : -1;
        if (stepSign !== lastStepSignRef.current) {
          lastStepSignRef.current = stepSign;
          driveAudio.playFootstep();
        }
      } else {
        avatarAnimRef.current.walking = false;
        const curVel = avatarBodyRef.current.linvel();
        avatarBodyRef.current.setLinvel({ x: 0, y: curVel.y, z: 0 }, true);
      }

      const t = avatarBodyRef.current.translation();
      avatarPosRef.current = [t.x, t.y, t.z];

      if (avatarVisualRef.current) {
        avatarVisualRef.current.rotation.y = avatarYawRef.current;
      }

      // Glowing floor circle trigger in front of each room's giant TV
      if (!portalEnteredRef.current && walkingElapsedRef.current > 0.6) {
        for (const stop of WORLD_CONFIG.stops) {
          const dCircle = dist2D(
            t.x,
            t.z,
            stop.tvTriggerPosition[0],
            stop.tvTriggerPosition[2]
          );
          if (dCircle <= 1.35) {
            portalEnteredRef.current = true;
            onEnterStop(stop);
            break;
          }
        }
      }
    } else {
      avatarAnimRef.current.walking = false;
    }

    listenerPosRef.current = mode === "driving" ? carPosRef.current : avatarPosRef.current;
    driveAudio.tickEveningCrickets();

    // 3. Smooth Mouse-Orbit Follow Camera + Collision Avoidance
    const camLerp = 1 - Math.exp(-7.5 * dt);
    const nowSec = performance.now() / 1000;
    const idleLookSec = nowSec - lookRef.current.lastMoveTime;

    if (mode === "driving") {
      // Auto-center orbit camera gently behind the BMW M5 after 2s of driving forward without mouse input
      if (!lookRef.current.dragging && idleLookSec > 2.0 && carSpeedRef.current > 1.2) {
        lookRef.current.yaw = lerpAngle(lookRef.current.yaw, 0, 1 - Math.exp(-2.8 * dt));
        lookRef.current.pitch += (0.16 - lookRef.current.pitch) * (1 - Math.exp(-2.5 * dt));
      }

      const [cx, cy, cz] = carPosRef.current;
      smoothCamYawRef.current = lerpAngle(
        smoothCamYawRef.current,
        carYawRef.current,
        1 - Math.exp(-5.4 * dt)
      );
      const totalYaw = smoothCamYawRef.current + lookRef.current.yaw;
      const pitch = lookRef.current.pitch;
      const dist = 8.4;

      pivotVec.set(cx, cy + 1.35, cz);
      const horiz = dist * Math.cos(pitch);
      camPosVec.set(
        cx + Math.sin(totalYaw) * horiz,
        Math.max(1.8, cy + 1.85 + dist * Math.sin(pitch)),
        cz + Math.cos(totalYaw) * horiz
      );
      camTargetVec.set(
        cx - Math.sin(totalYaw) * 3.2,
        cy + 1.25,
        cz - Math.cos(totalYaw) * 3.2
      );
    } else {
      const [ax, ay, az] = avatarPosRef.current;
      const yaw = lookRef.current.yaw;
      const pitch = lookRef.current.pitch;
      const dist = 4.9;

      pivotVec.set(ax, ay + 1.35, az);
      const horiz = dist * Math.cos(pitch);
      camPosVec.set(
        ax + Math.sin(yaw) * horiz,
        Math.max(1.6, ay + 1.55 + dist * Math.sin(pitch)),
        az + Math.cos(yaw) * horiz
      );
      camTargetVec.set(
        ax - Math.sin(yaw) * 1.8,
        ay + 1.25,
        az - Math.cos(yaw) * 1.8
      );
    }

    // Detect if the walking avatar is currently INSIDE a pavilion room
    let insideStop: StopDefinition | null = null;
    if (mode === "walking") {
      const [ax, , az] = avatarPosRef.current;
      for (const s of WORLD_CONFIG.stops) {
        const dx = ax - s.buildingPosition[0];
        const dz = az - s.buildingPosition[2];
        const cos = Math.cos(-s.buildingYaw);
        const sin = Math.sin(-s.buildingYaw);
        const lx = dx * cos - dz * sin;
        const lz = dx * sin + dz * cos;
        if (Math.abs(lx) < s.buildingHalfExtents[0] + 0.2 && Math.abs(lz) < s.buildingHalfExtents[2] + 0.6) {
          insideStop = s;
          break;
        }
      }
    }

    // Camera wall-collision clamping (interior-aware so exploring inside rooms is smooth & spacious)
    if (insideStop) {
      const cos = Math.cos(-insideStop.buildingYaw);
      const sin = Math.sin(-insideStop.buildingYaw);
      const dx = camPosVec.x - insideStop.buildingPosition[0];
      const dz = camPosVec.z - insideStop.buildingPosition[2];
      let lx = dx * cos - dz * sin;
      let lz = dx * sin + dz * cos;

      const maxX = insideStop.buildingHalfExtents[0] - 0.65;
      const minZ = -insideStop.buildingHalfExtents[2] + 0.65;
      lx = Math.max(-maxX, Math.min(maxX, lx));
      lz = Math.max(minZ, lz);

      const invCos = Math.cos(insideStop.buildingYaw);
      const invSin = Math.sin(insideStop.buildingYaw);
      camPosVec.set(
        insideStop.buildingPosition[0] + (lx * invCos - lz * invSin),
        Math.min(4.25, camPosVec.y),
        insideStop.buildingPosition[2] + (lx * invSin + lz * invCos)
      );
    } else {
      let closestHit = 1.0;
      for (const obs of camObstacles) {
        const cos = Math.cos(-obs.yaw);
        const sin = Math.sin(-obs.yaw);

        const dx0 = pivotVec.x - obs.cx;
        const dz0 = pivotVec.z - obs.cz;
        localP0.set(dx0 * cos - dz0 * sin, pivotVec.y - obs.cy, dx0 * sin + dz0 * cos);

        const dx1 = camPosVec.x - obs.cx;
        const dz1 = camPosVec.z - obs.cz;
        localP1.set(dx1 * cos - dz1 * sin, camPosVec.y - obs.cy, dx1 * sin + dz1 * cos);

        const hit = intersectSegmentAABB(localP0, localP1, obs.half);
        if (hit !== null && hit < closestHit) {
          closestHit = Math.max(0.28, hit - 0.06);
        }
      }

      if (closestHit < 1.0) {
        camPosVec.lerpVectors(pivotVec, camPosVec, closestHit);
      }
    }

    camera.position.lerp(camPosVec, camLerp);
    smoothLookAt.current.lerp(camTargetVec, camLerp);
    camera.lookAt(smoothLookAt.current);

    // 4. Proximity Detection & Telemetry (~10 Hz)
    const now = state.clock.elapsedTime;
    if (now - lastTelemetryRef.current >= 0.1) {
      lastTelemetryRef.current = now;

      const [refX, , refZ] = mode === "driving" ? carPosRef.current : avatarPosRef.current;

      let nearestStop: StopDefinition | null = null;
      let nearestDist = Infinity;
      let inParkingZone: StopDefinition | null = null;

      for (const stop of WORLD_CONFIG.stops) {
        const dStop = dist2D(refX, refZ, stop.parking.center[0], stop.parking.center[1]);
        if (dStop < nearestDist) {
          nearestDist = dStop;
          nearestStop = stop;
        }
        const dCarPark = dist2D(
          carPosRef.current[0],
          carPosRef.current[2],
          stop.parking.center[0],
          stop.parking.center[1]
        );
        if (dCarPark <= stop.parking.radius) {
          inParkingZone = stop;
        }
      }

      const [cx, , cz] = carPosRef.current;
      const dFuelBay = dist2D(
        cx,
        cz,
        WORLD_CONFIG.fuelStation.bayCenter[0],
        WORLD_CONFIG.fuelStation.bayCenter[1]
      );
      const carInFuelBay = dFuelBay <= WORLD_CONFIG.fuelStation.bayRadius;

      const atGateCheckpoint =
        gateState !== "open" &&
        Math.abs(cx) < 5.8 &&
        cz >= WORLD_CONFIG.entranceGate.checkpointZMin &&
        cz <= WORLD_CONFIG.entranceGate.checkpointZMax;

      let action: HUDAction | null = null;
      const absSpeed = Math.abs(carSpeedRef.current);

      if (mode === "driving") {
        if (carInFuelBay && absSpeed < 2.4 && fuelLevel < 99 && !refueling) {
          action = {
            type: "refuel",
            label: "Refuel Car at Thasz Fuel Station",
          };
        } else if (atGateCheckpoint && absSpeed < 2.4) {
          if (gateState === "closed") {
            onEnterGateCheckpoint();
          }
          action = {
            type: "accept-drink",
            label: "Accept Welcome Drink & Enter City",
          };
        } else if (inParkingZone && absSpeed < 2.2) {
          action = {
            type: "exit-car",
            label: `Exit car at ${inParkingZone.label}`,
            stop: inParkingZone,
          };
        } else if (
          absSpeed < 2.2 &&
          !refueling &&
          !wrecked &&
          carPosRef.current[2] < WORLD_CONFIG.entranceGate.position[2] + 8
        ) {
          action = {
            type: "exit-car",
            label: "Exit car",
          };
        }
      } else {
        let nearTvStop: StopDefinition | null = null;
        let nearTvDist = Infinity;
        for (const stop of WORLD_CONFIG.stops) {
          const dTv = dist2D(
            avatarPosRef.current[0],
            avatarPosRef.current[2],
            stop.tvTriggerPosition[0],
            stop.tvTriggerPosition[2]
          );
          if (dTv <= stop.doorInteractRadius && dTv < nearTvDist) {
            nearTvDist = dTv;
            nearTvStop = stop;
          }
        }

        const dCar = dist2D(
          avatarPosRef.current[0],
          avatarPosRef.current[2],
          carPosRef.current[0],
          carPosRef.current[2]
        );

        if (nearTvStop) {
          action = {
            type: "enter-stop",
            label: `Step into circle or press E to open ${nearTvStop.label}`,
            stop: nearTvStop,
          };
        } else if (dCar <= 4.4) {
          action = {
            type: "get-in-car",
            label: "Get in car",
          };
        }
      }

      const isCity = speedLimitMode === "city50";
      const maxPhys = isCity ? 11.5 : 30.0;
      const maxKmh = isCity ? 50 : 300;
      const displayKmh = Math.min(maxKmh, Math.round((absSpeed / maxPhys) * maxKmh));
      const { gear, rpm } = computeGearAndRpm(displayKmh, carSpeedRef.current);

      const nearElephants = Math.abs(cz - ELEPHANT_CROSSING_Z) < 52 && Math.abs(cx) < 28;

      onTelemetry({
        speedKmh: displayKmh,
        gear,
        rpm,
        drifting: driftingNowRef.current,
        inFuelBay: carInFuelBay,
        nearElephants,
        nearestStop,
        inParkingZone,
        action,
        carPosition: [...carPosRef.current],
        carYaw: carYawRef.current,
        avatarPosition: [...avatarPosRef.current],
        avatarYaw: avatarYawRef.current,
      });
    }
  });

  return (
    <>
      <BlueHourLighting isMobile={isMobile} />

      <Physics gravity={[0, -9.81, 0]}>
        <WorldColliders />

        <CampusModel />

        {/* Roadside Thasz Fuel Station, Motorized City Gate & Animated Welcome Drink Attendant */}
        <HighwayAndGate
          gateState={gateState}
          inFuelBay={inFuelBay}
          refueling={refueling}
          carPosRef={carPosRef}
        />

        {/* Giant Entrance Digital LED Advertisement Billboard playing welcome-billboard.mp4 */}
        <WelcomeBillboard listenerPosRef={listenerPosRef} />

        {/* Wild Elephant Herd Crossing the Highway (Lead Tusker Charges if too close!) */}
        <ElephantCrossing
          carPosRef={carPosRef}
          wrecked={wrecked}
          onChaseChange={onElephantChaseChange}
          onCarWrecked={onCarWrecked}
        />

        {/* Walkable 3D Interior Rooms (lazy-loaded on mobile once approaching the city) */}
        {cityInteriorsReady && (
          <RoomInteriors
            highlightedStopId={
              mode === "walking" && activeParkingStopId
                ? (activeParkingStopId as StopId)
                : null
            }
          />
        )}

        <StopSignageAndMarkers
          activeParkingStopId={activeParkingStopId}
          mode={mode}
        />

        <AmbientLife listenerPosRef={listenerPosRef} />

        {/* Volumetric Rear Tire Drift Smoke Pool */}
        <DriftTireSmoke
          carPosRef={carPosRef}
          carYawRef={carYawRef}
          carAnimRef={carAnimRef}
        />

        {/* Playable Red BMW M5 Competition (Blender MCP GLB) */}
        <RigidBody
          ref={carBodyRef}
          type="dynamic"
          colliders={false}
          position={initialCarPos}
          enabledRotations={[false, false, false]}
          linearDamping={2.0}
          mass={14}
        >
          <CuboidCollider args={[0.98, 0.55, 2.12]} position={[0, 0.55, 0]} />
          <group ref={carVisualRef} rotation={[0, initialCarYaw, 0]}>
            <CarModel animRef={carAnimRef} />
          </group>
        </RigidBody>

        {/* Playable Avatar (mounted fresh in walking mode) */}
        {mode === "walking" && (
          <RigidBody
            key={`avatar-${initialAvatarPos[0].toFixed(1)}-${initialAvatarPos[2].toFixed(1)}-${resetSignal}`}
            ref={avatarBodyRef}
            type="dynamic"
            colliders={false}
            position={[initialAvatarPos[0], 0.9, initialAvatarPos[2]]}
            enabledRotations={[false, false, false]}
            linearDamping={4.0}
            mass={2}
          >
            <CylinderCollider args={[0.75, 0.34]} />
            <group
              ref={avatarVisualRef}
              position={[0, -0.75, 0]}
              rotation={[0, initialAvatarYaw, 0]}
            >
              <AvatarModel animRef={avatarAnimRef} />
            </group>
          </RigidBody>
        )}
      </Physics>
    </>
  );
}
