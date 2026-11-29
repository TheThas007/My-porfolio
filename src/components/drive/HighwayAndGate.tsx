"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, useGLTF } from "@react-three/drei";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { MODEL_PATHS, WORLD_CONFIG, type Vec3 } from "@/data/world";

export type GateState = "closed" | "serving" | "open";

function FuelStationModel({ inFuelBay, refueling }: { inFuelBay: boolean; refueling: boolean }) {
  const { scene } = useGLTF(MODEL_PATHS.fuelStation);
  const cloned = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }, [cloned]);

  const [fx, fy, fz] = WORLD_CONFIG.fuelStation.position;
  const [bx, bz] = WORLD_CONFIG.fuelStation.bayCenter;

  return (
    <group>
      <group position={[fx, fy, fz]}>
        <primitive object={cloned} />

        {/* Glowing Canopy Signage facing approaching highway (+Z and -X) */}
        <Text
          position={[-2.2, 5.02, 6.86]}
          fontSize={0.62}
          color="#ffe3a3"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.08}
          outlineWidth={0.025}
          outlineColor="#141923"
        >
          THASZ FUEL STATION
        </Text>
        <Text
          position={[-6.9, 5.02, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          fontSize={0.68}
          color="#8ef2cc"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.1}
          outlineWidth={0.025}
          outlineColor="#0d1822"
        >
          FUEL • 24/7
        </Text>

        {/* Illuminated canopy warm-amber & teal lighting */}
        <pointLight position={[-3.2, 4.2, 0]} intensity={24} distance={24} decay={2} color="#ffbf6b" />
        <pointLight position={[-4.5, 4.2, 4.5]} intensity={14} distance={18} decay={2} color="#4ce8d2" />
      </group>

      {/* Glowing Fuel Bay Ground Ring */}
      <group position={[bx, 0.08, bz]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh>
          <ringGeometry args={[2.4, 2.68, 36]} />
          <meshBasicMaterial
            color={refueling ? "#4ce8d2" : inFuelBay ? "#8ef2cc" : "#ffaa44"}
            transparent
            opacity={inFuelBay || refueling ? 0.95 : 0.6}
          />
        </mesh>
      </group>

      {/* Solid Rapier collider for the convenience store & pump island (keeps fuel bay clear) */}
      <RigidBody type="fixed" colliders={false} position={[fx + 4.8, 2.0, fz]}>
        <CuboidCollider args={[2.5, 2.1, 6.4]} />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} position={[fx - 1.2, 1.4, fz - 3.2]}>
        <CuboidCollider args={[0.7, 1.5, 1.7]} />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} position={[fx - 1.2, 1.4, fz + 3.2]}>
        <CuboidCollider args={[0.7, 1.5, 1.7]} />
      </RigidBody>
    </group>
  );
}

function MotorizedGateLeaves({ gateState }: { gateState: GateState }) {
  const leftRef = useRef<THREE.Group | null>(null);
  const rightRef = useRef<THREE.Group | null>(null);
  const openAmountRef = useRef(gateState === "open" ? 1 : 0);

  const [gx, , gz] = WORLD_CONFIG.entranceGate.position;
  const isOpen = gateState === "open";

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const target = isOpen ? 1 : 0;
    openAmountRef.current += (target - openAmountRef.current) * Math.min(1, dt * 2.2);
    const slide = openAmountRef.current * 4.35;

    if (leftRef.current) leftRef.current.position.x = -2.32 - slide;
    if (rightRef.current) rightRef.current.position.x = 2.32 + slide;
  });

  const statusColor = isOpen ? "#38ef9d" : "#ffaa44";

  return (
    <group position={[gx, 0, gz]}>
      {/* Left sliding timber-and-steel security gate leaf */}
      <group ref={leftRef} position={[-2.32, 0, 0]}>
        <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.55, 2.1, 0.16]} />
          <meshStandardMaterial color="#1f242b" roughness={0.5} metalness={0.45} />
        </mesh>
        {[-1.6, -0.8, 0, 0.8, 1.6].map((sx) => (
          <mesh key={`gl-${sx}`} position={[sx, 1.15, 0.09]} castShadow>
            <boxGeometry args={[0.26, 1.85, 0.06]} />
            <meshStandardMaterial color="#8f5429" roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[0, 2.22, 0]}>
          <boxGeometry args={[4.55, 0.08, 0.18]} />
          <meshBasicMaterial color={statusColor} />
        </mesh>
      </group>

      {/* Right sliding timber-and-steel security gate leaf */}
      <group ref={rightRef} position={[2.32, 0, 0]}>
        <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.55, 2.1, 0.16]} />
          <meshStandardMaterial color="#1f242b" roughness={0.5} metalness={0.45} />
        </mesh>
        {[-1.6, -0.8, 0, 0.8, 1.6].map((sx) => (
          <mesh key={`gr-${sx}`} position={[sx, 1.15, 0.09]} castShadow>
            <boxGeometry args={[0.26, 1.85, 0.06]} />
            <meshStandardMaterial color="#8f5429" roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[0, 2.22, 0]}>
          <boxGeometry args={[4.55, 0.08, 0.18]} />
          <meshBasicMaterial color={statusColor} />
        </mesh>
      </group>

      {/* Status beacon lights on both gate pillars */}
      <pointLight position={[-4.5, 2.6, 1.4]} intensity={8} distance={10} decay={2} color={statusColor} />
      <pointLight position={[4.5, 2.6, 1.4]} intensity={8} distance={10} decay={2} color={statusColor} />

      {/* Solid Rapier barrier ONLY while gate is closed/serving */}
      {!isOpen && (
        <RigidBody type="fixed" colliders={false} position={[0, 1.4, 0]}>
          <CuboidCollider args={[4.7, 1.4, 0.35]} />
        </RigidBody>
      )}
    </group>
  );
}

function updateAttendantLimbs(root: THREE.Object3D, walking: boolean, waving: boolean, t: number) {
  const legL = root.getObjectByName("att_leg_l");
  const legR = root.getObjectByName("att_leg_r");
  const armL = root.getObjectByName("att_arm_l");

  const stride = walking ? Math.sin(t * 9) * 0.45 : 0;
  if (legL) legL.rotation.x = stride;
  if (legR) legR.rotation.x = -stride;

  if (armL) {
    if (waving) {
      armL.rotation.z = -2.35 + Math.sin(t * 8.5) * 0.35;
      armL.rotation.x = 0.2;
    } else {
      armL.rotation.z += (0 - armL.rotation.z) * 0.15;
      armL.rotation.x = -stride * 0.6;
    }
  }
}

function GateAttendantNPC({
  gateState,
  carPosRef,
}: {
  gateState: GateState;
  carPosRef: React.MutableRefObject<Vec3>;
}) {
  const { scene } = useGLTF(MODEL_PATHS.gateAttendant);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const groupRef = useRef<THREE.Group | null>(null);
  const posRef = useRef<[number, number]>([
    WORLD_CONFIG.entranceGate.attendantHome[0],
    WORLD_CONFIG.entranceGate.attendantHome[2],
  ]);
  const yawRef = useRef(0.6);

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
    const [homeX, , homeZ] = WORLD_CONFIG.entranceGate.attendantHome;
    const [cx, , cz] = carPosRef.current;

    // Walk right up to the driver's side window when serving welcome drink
    const targetX = gateState === "serving" ? Math.max(-5.2, cx - 1.95) : homeX;
    const targetZ = gateState === "serving" ? Math.max(26.2, Math.min(35.0, cz + 0.25)) : homeZ;

    const dx = targetX - posRef.current[0];
    const dz = targetZ - posRef.current[1];
    const dist = Math.hypot(dx, dz);
    const walking = dist > 0.22;

    if (walking) {
      const step = Math.min(dist, 2.4 * dt);
      posRef.current = [
        posRef.current[0] + (dx / dist) * step,
        posRef.current[1] + (dz / dist) * step,
      ];
      const desiredYaw = Math.atan2(-dx, -dz);
      yawRef.current += (desiredYaw - yawRef.current) * Math.min(1, dt * 8);
    } else if (gateState === "serving") {
      // Face the driver's window cleanly
      const fdx = cx - posRef.current[0];
      const fdz = cz - posRef.current[1];
      const desiredYaw = Math.atan2(-fdx, -fdz);
      yawRef.current += (desiredYaw - yawRef.current) * Math.min(1, dt * 8);
    }

    if (groupRef.current) {
      groupRef.current.position.set(posRef.current[0], 0.04, posRef.current[1]);
      groupRef.current.rotation.y = yawRef.current;
      updateAttendantLimbs(groupRef.current, walking, gateState !== "closed" && !walking, t);
    }
  });

  return (
    <group
      ref={groupRef}
      position={WORLD_CONFIG.entranceGate.attendantHome}
    >
      <primitive object={cloned} />
      {/* Subtle warm glow on the chilled welcome drink */}
      <pointLight position={[0.3, 1.15, -0.35]} intensity={3.2} distance={5} decay={2} color="#6df7dc" />
    </group>
  );
}

export function HighwayAndGate({
  gateState,
  inFuelBay,
  refueling,
  carPosRef,
}: {
  gateState: GateState;
  inFuelBay: boolean;
  refueling: boolean;
  carPosRef: React.MutableRefObject<Vec3>;
}) {
  return (
    <Suspense fallback={null}>
      {/* Roadside Thasz Fuel Station */}
      <FuelStationModel inFuelBay={inFuelBay} refueling={refueling} />

      {/* Motorized Sliding Entrance Gate */}
      <MotorizedGateLeaves gateState={gateState} />

      {/* Friendly Gate Attendant NPC with Chilled Welcome Drink */}
      <GateAttendantNPC gateState={gateState} carPosRef={carPosRef} />

      {/* Strategic warm highway streetlamp pools for wet-look GTA-6 blue-hour reflections */}
      {[340, 284, 228, 164, 108, 56].map((hz) => (
        <pointLight
          key={`hwylight-${hz}`}
          position={[0, 6.4, hz]}
          intensity={18}
          distance={34}
          decay={2}
          color="#ffba63"
        />
      ))}
    </Suspense>
  );
}

useGLTF.preload(MODEL_PATHS.fuelStation);
useGLTF.preload(MODEL_PATHS.gateAttendant);
