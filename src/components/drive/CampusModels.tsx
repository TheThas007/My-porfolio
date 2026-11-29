"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { MODEL_PATHS, type Vec3 } from "@/data/world";

class ModelErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function configureShadows(scene: THREE.Object3D, cast: boolean, receive: boolean) {
  scene.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
    }
  });
}

function CampusGLB() {
  const { scene } = useGLTF(MODEL_PATHS.campus);
  const cloned = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    configureShadows(cloned, true, true);
  }, [cloned]);

  return <primitive object={cloned} />;
}

export interface CarAnimState {
  speed: number;
  steer: number;
  braking: boolean;
  flameIntensity: number;
  driftSlip: number;
  driftAngle: number;
}

function updateCarParts(
  root: THREE.Object3D,
  wheelSpin: number,
  steerAngle: number,
  braking: boolean
) {
  const fl = root.getObjectByName("wheel_fl");
  const fr = root.getObjectByName("wheel_fr");
  const rl = root.getObjectByName("wheel_rl");
  const rr = root.getObjectByName("wheel_rr");

  if (fl) {
    fl.rotation.order = "YXZ";
    fl.rotation.y = steerAngle;
    fl.rotation.x = wheelSpin;
  }
  if (fr) {
    fr.rotation.order = "YXZ";
    fr.rotation.y = steerAngle;
    fr.rotation.x = wheelSpin;
  }
  if (rl) rl.rotation.x = wheelSpin;
  if (rr) rr.rotation.x = wheelSpin;

  const targetEmissive = braking ? 8.5 : 2.8;
  for (const name of ["taillight_l", "taillight_r"]) {
    const obj = root.getObjectByName(name) as THREE.Mesh | undefined;
    if (obj?.material) {
      const mat = obj.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity += (targetEmissive - mat.emissiveIntensity) * 0.28;
    }
  }
}

const QUAD_EXHAUST_OFFSETS: [number, number, number][] = [
  [-0.66, 0.25, 2.30],
  [-0.52, 0.25, 2.30],
  [0.52, 0.25, 2.30],
  [0.66, 0.25, 2.30],
];

function CarGLB({ animRef }: { animRef: React.MutableRefObject<CarAnimState> }) {
  const { scene } = useGLTF(MODEL_PATHS.car);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const carGroupRef = useRef<THREE.Group | null>(null);
  const brakeGlowRef = useRef<THREE.PointLight | null>(null);
  const flameGroupRef = useRef<THREE.Group | null>(null);
  const flameLightRef = useRef<THREE.PointLight | null>(null);
  const wheelSpinRef = useRef(0);

  useEffect(() => {
    configureShadows(cloned, true, true);
  }, [cloned]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const { speed, steer, braking, flameIntensity, driftAngle } = animRef.current;

    wheelSpinRef.current -= (speed * dt) / 0.34;
    if (carGroupRef.current) {
      // Visual drift body slip angle + counter-steer wheel feedback
      carGroupRef.current.rotation.y += (driftAngle - carGroupRef.current.rotation.y) * 0.22;
      const counterSteer = steer * 0.40 - driftAngle * 0.45;
      updateCarParts(carGroupRef.current, wheelSpinRef.current, counterSteer, braking);
    }

    if (brakeGlowRef.current) {
      const targetIntensity = braking ? 5.5 : 1.8;
      brakeGlowRef.current.intensity += (targetIntensity - brakeGlowRef.current.intensity) * 0.28;
    }

    // Quad Exhaust Backfire Flames (blue-orange flicker + warm asphalt flash)
    const flicker = 0.72 + Math.sin(state.clock.elapsedTime * 68) * 0.28;
    const f = Math.max(0, Math.min(1, flameIntensity));
    if (flameGroupRef.current) {
      flameGroupRef.current.visible = f > 0.04;
      const lenScale = (0.4 + f * 1.35) * flicker;
      const radScale = (0.55 + f * 0.65) * flicker;
      flameGroupRef.current.scale.set(radScale, radScale, lenScale);
    }
    if (flameLightRef.current) {
      flameLightRef.current.intensity = f > 0.04 ? f * 14.0 * flicker : 0;
    }
  });

  return (
    <group ref={carGroupRef}>
      <primitive object={cloned} />

      {/* Crisp LED headlight beams + subtle asphalt light cones (front is -Z) */}
      <pointLight position={[0, 0.72, -2.55]} intensity={6.5} distance={16} decay={2} color="#eef5ff" />
      <mesh position={[-0.66, 0.28, -4.1]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.95, 4.0, 14, 1, true]} />
        <meshBasicMaterial
          color="#dcecff"
          transparent
          opacity={0.09}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0.66, 0.28, -4.1]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.95, 4.0, 14, 1, true]} />
        <meshBasicMaterial
          color="#dcecff"
          transparent
          opacity={0.09}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Dynamic red L-taillight ground glow behind BMW M5 (+Z) */}
      <pointLight
        ref={brakeGlowRef}
        position={[0, 0.62, 2.55]}
        intensity={1.8}
        distance={7.5}
        decay={2}
        color="#ff261b"
      />

      {/* Quad Exhaust Backfire Flames (inner blue core + outer orange-gold cone) */}
      <group ref={flameGroupRef} visible={false}>
        {QUAD_EXHAUST_OFFSETS.map(([ex, ey, ez], i) => (
          <group key={`flame-${i}`} position={[ex, ey, ez]}>
            {/* Outer warm orange flame */}
            <mesh position={[0, 0, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.095, 0.72, 10]} />
              <meshBasicMaterial
                color="#ff7a18"
                transparent
                opacity={0.86}
                depthWrite={false}
              />
            </mesh>
            {/* Inner hot blue-white afterburner core */}
            <mesh position={[0, 0, 0.20]} rotation={[Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.052, 0.42, 8]} />
              <meshBasicMaterial
                color="#78d4ff"
                transparent
                opacity={0.95}
                depthWrite={false}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Warm orange asphalt/diffuser flash during exhaust backfires */}
      <pointLight
        ref={flameLightRef}
        position={[0, 0.35, 2.75]}
        intensity={0}
        distance={9}
        decay={2}
        color="#ff8c28"
      />
    </group>
  );
}

/**
 * World-space volumetric Tire Smoke particle pool (zero GC allocations per frame).
 * Emits thick, billowing white-gray smoke from rear tires during drifts & hard launches.
 */
const SMOKE_POOL_SIZE = 44;

interface SmokeParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  maxAge: number;
  size: number;
}

export function DriftTireSmoke({
  carPosRef,
  carYawRef,
  carAnimRef,
}: {
  carPosRef: React.MutableRefObject<Vec3>;
  carYawRef: React.MutableRefObject<number>;
  carAnimRef: React.MutableRefObject<CarAnimState>;
}) {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const particlesRef = useRef<SmokeParticle[]>(
    Array.from({ length: SMOKE_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: -20,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      age: 0,
      maxAge: 1,
      size: 0.3,
    }))
  );
  const spawnAccumRef = useRef(0);
  const nextIdxRef = useRef(0);

  const smokeGeo = useMemo(() => new THREE.IcosahedronGeometry(0.45, 1), []);
  const smokeMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#e6ebf2",
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      }),
    []
  );

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const { driftSlip, driftAngle } = carAnimRef.current;

    if (driftSlip > 0.12) {
      spawnAccumRef.current += dt * (14 + driftSlip * 34);
      const [cx, cy, cz] = carPosRef.current;
      const yaw = carYawRef.current + driftAngle;
      const sin = Math.sin(yaw);
      const cos = Math.cos(yaw);

      while (spawnAccumRef.current >= 1) {
        spawnAccumRef.current -= 1;
        // Emit alternately from rear-left and rear-right tires
        const side = nextIdxRef.current % 2 === 0 ? -0.88 : 0.88;
        const localZ = 1.28; // Rear axle (+Z in car local space)
        const wx = cx + side * cos + localZ * sin;
        const wz = cz - side * sin + localZ * cos;

        const p = particlesRef.current[nextIdxRef.current];
        p.active = true;
        p.x = wx + (Math.random() - 0.5) * 0.25;
        p.y = Math.max(0.18, cy - 0.12);
        p.z = wz + (Math.random() - 0.5) * 0.25;
        p.vx = sin * (1.2 + Math.random() * 1.4) + (Math.random() - 0.5) * 1.0;
        p.vy = 0.65 + Math.random() * 0.75;
        p.vz = cos * (1.2 + Math.random() * 1.4) + (Math.random() - 0.5) * 1.0;
        p.age = 0;
        p.maxAge = 0.75 + Math.random() * 0.55;
        p.size = 0.55 + driftSlip * 0.55;

        nextIdxRef.current = (nextIdxRef.current + 1) % SMOKE_POOL_SIZE;
      }
    }

    for (let i = 0; i < SMOKE_POOL_SIZE; i++) {
      const p = particlesRef.current[i];
      const mesh = meshRefs.current[i];
      if (!mesh) continue;

      if (!p.active) {
        mesh.visible = false;
        continue;
      }

      p.age += dt;
      if (p.age >= p.maxAge) {
        p.active = false;
        mesh.visible = false;
        continue;
      }

      const life = p.age / p.maxAge;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vx *= 0.96;
      p.vz *= 0.96;

      mesh.visible = true;
      mesh.position.set(p.x, p.y, p.z);
      const scale = p.size * (0.65 + life * 2.4) * (1 - life * 0.22);
      mesh.scale.setScalar(scale);
    }
  });

  return (
    <group>
      {Array.from({ length: SMOKE_POOL_SIZE }).map((_, i) => (
        <mesh
          key={`smoke-${i}`}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          geometry={smokeGeo}
          material={smokeMat}
          visible={false}
        />
      ))}
    </group>
  );
}

export interface AvatarAnimState {
  walking: boolean;
  walkPhase: number;
}

function AvatarGLB({ animRef }: { animRef: React.MutableRefObject<AvatarAnimState> }) {
  const { scene } = useGLTF(MODEL_PATHS.avatar);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const rootRef = useRef<THREE.Group | null>(null);

  const limbsRef = useRef<{
    legL: THREE.Object3D | null;
    legR: THREE.Object3D | null;
    armL: THREE.Object3D | null;
    armR: THREE.Object3D | null;
  }>({ legL: null, legR: null, armL: null, armR: null });

  useEffect(() => {
    configureShadows(cloned, true, true);
    limbsRef.current = {
      legL: cloned.getObjectByName("leg_l") ?? null,
      legR: cloned.getObjectByName("leg_r") ?? null,
      armL: cloned.getObjectByName("arm_l") ?? null,
      armR: cloned.getObjectByName("arm_r") ?? null,
    };
  }, [cloned]);

  useFrame(() => {
    const { walking, walkPhase } = animRef.current;
    const { legL, legR, armL, armR } = limbsRef.current;

    const swing = walking ? Math.sin(walkPhase) * 0.52 : 0;
    const armSwing = walking ? Math.sin(walkPhase) * 0.38 : 0;
    const bob = walking ? Math.abs(Math.sin(walkPhase)) * 0.055 : 0;

    if (legL) legL.rotation.x += (swing - legL.rotation.x) * 0.25;
    if (legR) legR.rotation.x += (-swing - legR.rotation.x) * 0.25;
    if (armL) armL.rotation.x += (-armSwing - armL.rotation.x) * 0.25;
    if (armR) armR.rotation.x += (armSwing - armR.rotation.x) * 0.25;
    if (rootRef.current) {
      rootRef.current.position.y += (bob - rootRef.current.position.y) * 0.25;
    }
  });

  return (
    <group ref={rootRef}>
      <primitive object={cloned} />
    </group>
  );
}

export function CampusModel() {
  return (
    <ModelErrorBoundary fallback={null}>
      <Suspense fallback={null}>
        <CampusGLB />
      </Suspense>
    </ModelErrorBoundary>
  );
}

export function CarModel({ animRef }: { animRef: React.MutableRefObject<CarAnimState> }) {
  return (
    <ModelErrorBoundary fallback={null}>
      <Suspense fallback={null}>
        <CarGLB animRef={animRef} />
      </Suspense>
    </ModelErrorBoundary>
  );
}

export function AvatarModel({ animRef }: { animRef: React.MutableRefObject<AvatarAnimState> }) {
  return (
    <ModelErrorBoundary fallback={null}>
      <Suspense fallback={null}>
        <AvatarGLB animRef={animRef} />
      </Suspense>
    </ModelErrorBoundary>
  );
}

useGLTF.preload(MODEL_PATHS.campus);
useGLTF.preload(MODEL_PATHS.car);
useGLTF.preload(MODEL_PATHS.avatar);
useGLTF.preload(MODEL_PATHS.dog);
useGLTF.preload(MODEL_PATHS.bird);
