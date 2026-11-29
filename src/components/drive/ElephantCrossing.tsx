"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { MODEL_PATHS, type Vec3 } from "@/data/world";
import { driveAudio } from "@/lib/driveAudio";

export const ELEPHANT_CROSSING_Z = 132.0;

interface ElephantSpec {
  id: string;
  scale: number;
  xOffset: number;
  zOffset: number;
  phase: number;
  isCharger?: boolean;
}

const HERD_SPECS: ElephantSpec[] = [
  { id: "ele-tusker", scale: 1.15, xOffset: 4.2, zOffset: -2.2, phase: 0.0, isCharger: true },
  { id: "ele-mother", scale: 0.96, xOffset: 0.0, zOffset: 0.8, phase: 1.4 },
  { id: "ele-calf", scale: 0.56, xOffset: -3.2, zOffset: 2.5, phase: 2.8 },
];

function animateElephantParts(root: THREE.Object3D, t: number, phase: number, charging: boolean) {
  const rate = charging ? 7.8 : 2.8;
  const amp = charging ? 0.50 : 0.28;
  const stride = Math.sin(t * rate + phase) * amp;

  const fl = root.getObjectByName("ele_leg_fl");
  const fr = root.getObjectByName("ele_leg_fr");
  const bl = root.getObjectByName("ele_leg_bl");
  const br = root.getObjectByName("ele_leg_br");
  const earL = root.getObjectByName("ear_l");
  const earR = root.getObjectByName("ear_r");
  const trunk = root.getObjectByName("trunk");
  const tail = root.getObjectByName("ele_tail");

  if (fl) fl.rotation.x = stride;
  if (br) br.rotation.x = stride;
  if (fr) fr.rotation.x = -stride;
  if (bl) bl.rotation.x = -stride;

  // Flare ears wide & lift trunk aggressively when charging!
  const earFlap = charging ? 0.65 + Math.sin(t * 9) * 0.15 : Math.sin(t * 2.1 + phase) * 0.22;
  if (earL) earL.rotation.y = earFlap;
  if (earR) earR.rotation.y = -earFlap;

  if (trunk) {
    trunk.rotation.x = charging ? -0.75 + Math.sin(t * 6) * 0.12 : Math.sin(t * 1.9 + phase) * 0.20;
    trunk.rotation.z = Math.sin(t * 1.3 + phase) * 0.10;
  }
  if (tail) {
    tail.rotation.z = Math.sin(t * (charging ? 8.5 : 3.6) + phase) * 0.25;
  }
}

function CalmHerdMember({
  spec,
  herdXRef,
  herdDirRef,
}: {
  spec: ElephantSpec;
  herdXRef: React.MutableRefObject<number>;
  herdDirRef: React.MutableRefObject<number>;
}) {
  const { scene } = useGLTF(MODEL_PATHS.elephant);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const groupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }, [cloned]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const dir = herdDirRef.current;
    const x = herdXRef.current + spec.xOffset * dir;
    const z = ELEPHANT_CROSSING_Z + spec.zOffset;

    if (groupRef.current) {
      groupRef.current.position.set(x, 0.04, z);
      groupRef.current.rotation.y = dir > 0 ? -Math.PI / 2 : Math.PI / 2;
      animateElephantParts(groupRef.current, t, spec.phase, false);
    }
  });

  return (
    <group ref={groupRef} scale={spec.scale}>
      <primitive object={cloned} />
    </group>
  );
}

function ChargingTusker({
  spec,
  herdXRef,
  herdDirRef,
  carPosRef,
  wrecked,
  onChaseChange,
  onCarWrecked,
}: {
  spec: ElephantSpec;
  herdXRef: React.MutableRefObject<number>;
  herdDirRef: React.MutableRefObject<number>;
  carPosRef: React.MutableRefObject<Vec3>;
  wrecked: boolean;
  onChaseChange: (chasing: boolean) => void;
  onCarWrecked: () => void;
}) {
  const { scene } = useGLTF(MODEL_PATHS.elephant);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const groupRef = useRef<THREE.Group | null>(null);

  const posRef = useRef<[number, number]>([-6.0, ELEPHANT_CROSSING_Z + spec.zOffset]);
  const yawRef = useRef(-Math.PI / 2);
  const chasingRef = useRef(false);

  useEffect(() => {
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }, [cloned]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const [cx, , cz] = carPosRef.current;
    const [ex, ez] = posRef.current;

    const distToCar = Math.hypot(cx - ex, cz - ez);
    const distToCrossing = Math.hypot(cx - herdXRef.current, cz - ELEPHANT_CROSSING_Z);

    if (wrecked) {
      if (chasingRef.current) {
        chasingRef.current = false;
        onChaseChange(false);
      }
      // Reset tusker cleanly back near the herd
      posRef.current = [herdXRef.current + spec.xOffset * herdDirRef.current, ELEPHANT_CROSSING_Z + spec.zOffset];
    } else if (!chasingRef.current && (distToCar < 15.0 || distToCrossing < 13.5)) {
      // Car got too close to the elephant herd -> Tusker gets angry & CHARGES!
      chasingRef.current = true;
      onChaseChange(true);
      driveAudio.playElephantTrumpet();
    } else if (chasingRef.current && distToCar > 30.0) {
      // Car outran the charging tusker -> calm down and return to herd
      chasingRef.current = false;
      onChaseChange(false);
    }

    if (chasingRef.current && !wrecked) {
      // Charge aggressively straight toward the Red BMW M5!
      const dx = cx - ex;
      const dz = cz - ez;
      const d = Math.hypot(dx, dz) || 1;
      const chargeSpeed = 9.2; // Fast enough to catch a hesitant driver; escapable if you accelerate!
      posRef.current = [ex + (dx / d) * chargeSpeed * dt, ez + (dz / d) * chargeSpeed * dt];
      yawRef.current = Math.atan2(-dx, -dz);

      // Elephant rams & smashes the car!
      if (d < 3.45) {
        chasingRef.current = false;
        onChaseChange(false);
        driveAudio.playCrashImpact();
        driveAudio.playElephantTrumpet();
        onCarWrecked();
      }
    } else {
      // Walk calmly back toward herd formation
      const targetX = herdXRef.current + spec.xOffset * herdDirRef.current;
      const targetZ = ELEPHANT_CROSSING_Z + spec.zOffset;
      const dx = targetX - ex;
      const dz = targetZ - ez;
      const d = Math.hypot(dx, dz);
      if (d > 0.35) {
        const step = Math.min(d, 3.0 * dt);
        posRef.current = [ex + (dx / d) * step, ez + (dz / d) * step];
        yawRef.current = Math.atan2(-dx, -dz);
      } else {
        posRef.current = [targetX, targetZ];
        yawRef.current = herdDirRef.current > 0 ? -Math.PI / 2 : Math.PI / 2;
      }
    }

    if (groupRef.current) {
      groupRef.current.position.set(posRef.current[0], 0.04, posRef.current[1]);
      groupRef.current.rotation.y = yawRef.current;
      animateElephantParts(groupRef.current, t, spec.phase, chasingRef.current);
    }
  });

  return (
    <group ref={groupRef} scale={spec.scale}>
      <primitive object={cloned} />
    </group>
  );
}

function CrossingWarningSign() {
  return (
    <group position={[7.4, 0, ELEPHANT_CROSSING_Z + 26]}>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 3.0, 10]} />
        <meshStandardMaterial color="#252c36" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[0, 2.75, 0.06]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[1.25, 1.25, 0.08]} />
        <meshStandardMaterial
          color="#facc15"
          emissive="#f59e0b"
          emissiveIntensity={0.45}
          roughness={0.35}
        />
      </mesh>
      <Text
        position={[0, 2.88, 0.12]}
        fontSize={0.21}
        color="#111827"
        anchorX="center"
        anchorY="middle"
        fontWeight={700}
      >
        ELEPHANT
      </Text>
      <Text
        position={[0, 2.60, 0.12]}
        fontSize={0.18}
        color="#111827"
        anchorX="center"
        anchorY="middle"
        fontWeight={700}
      >
        CROSSING
      </Text>
      <pointLight position={[0, 3.1, 0.8]} intensity={4} distance={8} decay={2} color="#fde047" />
    </group>
  );
}

export function ElephantCrossing({
  carPosRef,
  wrecked,
  onChaseChange,
  onCarWrecked,
}: {
  carPosRef: React.MutableRefObject<Vec3>;
  wrecked: boolean;
  onChaseChange: (chasing: boolean) => void;
  onCarWrecked: () => void;
}) {
  const herdXRef = useRef(-10.0);
  const herdDirRef = useRef(1);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    herdXRef.current += herdDirRef.current * 1.95 * dt;

    if (herdXRef.current > 24.0) {
      herdDirRef.current = -1;
    } else if (herdXRef.current < -24.0) {
      herdDirRef.current = 1;
    }
  });

  return (
    <Suspense fallback={null}>
      <CrossingWarningSign />
      {HERD_SPECS.map((spec) =>
        spec.isCharger ? (
          <ChargingTusker
            key={spec.id}
            spec={spec}
            herdXRef={herdXRef}
            herdDirRef={herdDirRef}
            carPosRef={carPosRef}
            wrecked={wrecked}
            onChaseChange={onChaseChange}
            onCarWrecked={onCarWrecked}
          />
        ) : (
          <CalmHerdMember
            key={spec.id}
            spec={spec}
            herdXRef={herdXRef}
            herdDirRef={herdDirRef}
          />
        )
      )}
    </Suspense>
  );
}

useGLTF.preload(MODEL_PATHS.elephant);
