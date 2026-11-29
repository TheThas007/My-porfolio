"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { MODEL_PATHS, WORLD_CONFIG, type DogPatrol, type PerchedBirdSpot, type Vec3 } from "@/data/world";
import { driveAudio } from "@/lib/driveAudio";

function CampusDog({
  patrol,
  listenerPosRef,
}: {
  patrol: DogPatrol;
  listenerPosRef: React.MutableRefObject<Vec3>;
}) {
  const { scene } = useGLTF(MODEL_PATHS.dog);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const groupRef = useRef<THREE.Group | null>(null);

  const partsRef = useRef<{
    tail: THREE.Object3D | null;
    head: THREE.Object3D | null;
    fl: THREE.Object3D | null;
    fr: THREE.Object3D | null;
    bl: THREE.Object3D | null;
    br: THREE.Object3D | null;
  }>({ tail: null, head: null, fl: null, fr: null, bl: null, br: null });

  const wpIndexRef = useRef(0);
  const posRef = useRef<[number, number]>([...patrol.waypoints[0]]);
  const yawRef = useRef(0);
  const pauseTimerRef = useRef(0);
  const gaitPhaseRef = useRef(0);

  useEffect(() => {
    const coatColor = new THREE.Color(patrol.coatColor);
    const accentColor = new THREE.Color(patrol.accentColor);
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
        if (mat.name.includes("DogCoat")) {
          mat.color.copy(coatColor);
        } else if (mat.name.includes("DogBelly")) {
          mat.color.copy(accentColor);
        }
        mesh.material = mat;
      }
    });

    partsRef.current = {
      tail: cloned.getObjectByName("DogTail") ?? null,
      head: cloned.getObjectByName("DogHead") ?? null,
      fl: cloned.getObjectByName("DogLeg_FL") ?? null,
      fr: cloned.getObjectByName("DogLeg_FR") ?? null,
      bl: cloned.getObjectByName("DogLeg_BL") ?? null,
      br: cloned.getObjectByName("DogLeg_BR") ?? null,
    };
  }, [cloned, patrol.coatColor, patrol.accentColor]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const [px, pz] = posRef.current;

    let isMoving = false;
    if (pauseTimerRef.current > 0) {
      pauseTimerRef.current -= dt;
    } else {
      const target = patrol.waypoints[wpIndexRef.current];
      const dx = target[0] - px;
      const dz = target[1] - pz;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.35) {
        wpIndexRef.current = (wpIndexRef.current + 1) % patrol.waypoints.length;
        pauseTimerRef.current = 1.6 + Math.random() * 2.2;
      } else {
        isMoving = true;
        const step = Math.min(dist, patrol.speed * dt);
        posRef.current = [px + (dx / dist) * step, pz + (dz / dist) * step];
        const targetYaw = Math.atan2(-dx, -dz);
        let diff = targetYaw - yawRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        yawRef.current += diff * Math.min(1, dt * 6);
        gaitPhaseRef.current += dt * 11.5;
      }
    }

    if (groupRef.current) {
      groupRef.current.position.set(posRef.current[0], 0.02, posRef.current[1]);
      groupRef.current.rotation.y = yawRef.current;
    }

    const { tail, head, fl, fr, bl, br } = partsRef.current;
    if (tail) {
      tail.rotation.y = Math.sin(t * (isMoving ? 10 : 6.5)) * 0.42;
    }
    if (head) {
      head.rotation.y = isMoving ? 0 : Math.sin(t * 1.4) * 0.28;
    }
    const legSwing = isMoving ? Math.sin(gaitPhaseRef.current) * 0.45 : 0;
    if (fl) fl.rotation.x = legSwing;
    if (br) br.rotation.x = legSwing;
    if (fr) fr.rotation.x = -legSwing;
    if (bl) bl.rotation.x = -legSwing;

    // Gentle spatial dog bark when visitor passes close by
    const [lx, , lz] = listenerPosRef.current;
    const dListener = Math.hypot(lx - posRef.current[0], lz - posRef.current[1]);
    if (dListener < 8.5 && Math.random() < 0.008) {
      driveAudio.playDogBark(1 - dListener / 10);
    }
  });

  return (
    <group ref={groupRef} position={[patrol.waypoints[0][0], 0.02, patrol.waypoints[0][1]]}>
      <primitive object={cloned} />
    </group>
  );
}

function CirclingBird({
  index,
  radiusX,
  radiusZ,
  altitude,
  speed,
  phaseOffset,
  listenerPosRef,
}: {
  index: number;
  radiusX: number;
  radiusZ: number;
  altitude: number;
  speed: number;
  phaseOffset: number;
  listenerPosRef: React.MutableRefObject<Vec3>;
}) {
  const { scene } = useGLTF(MODEL_PATHS.bird);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const groupRef = useRef<THREE.Group | null>(null);
  const wingsRef = useRef<{ l: THREE.Object3D | null; r: THREE.Object3D | null }>({ l: null, r: null });

  useEffect(() => {
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).castShadow = false;
      }
    });
    wingsRef.current = {
      l: cloned.getObjectByName("wing_l") ?? null,
      r: cloned.getObjectByName("wing_r") ?? null,
    };
  }, [cloned]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const angle = t * speed + phaseOffset;
    const x = Math.cos(angle) * radiusX;
    const z = Math.sin(angle) * radiusZ;
    const y = altitude + Math.sin(t * 1.3 + index) * 0.65;

    const dx = -Math.sin(angle) * radiusX;
    const dz = Math.cos(angle) * radiusZ;
    const yaw = Math.atan2(-dx, -dz);

    if (groupRef.current) {
      groupRef.current.position.set(x, y, z);
      groupRef.current.rotation.set(0, yaw, 0.18);
    }

    const flap = Math.sin(t * 11.5 + index * 1.7) * 0.68;
    if (wingsRef.current.l) wingsRef.current.l.rotation.z = flap;
    if (wingsRef.current.r) wingsRef.current.r.rotation.z = -flap;

    // Periodic gentle bird chirps when flying overhead
    if (index === 0 && Math.random() < 0.004) {
      const [lx, , lz] = listenerPosRef.current;
      const d = Math.hypot(lx - x, lz - z);
      driveAudio.playBirdChirp(Math.max(0.25, 1 - d / 40));
    }
  });

  return (
    <group ref={groupRef} scale={1.15}>
      <primitive object={cloned} />
    </group>
  );
}

function PerchedBird({ spot, index }: { spot: PerchedBirdSpot; index: number }) {
  const { scene } = useGLTF(MODEL_PATHS.bird);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const groupRef = useRef<THREE.Group | null>(null);
  const wingsRef = useRef<{ l: THREE.Object3D | null; r: THREE.Object3D | null }>({ l: null, r: null });

  useEffect(() => {
    wingsRef.current = {
      l: cloned.getObjectByName("wing_l") ?? null,
      r: cloned.getObjectByName("wing_r") ?? null,
    };
  }, [cloned]);

  useFrame((state) => {
    const t = state.clock.elapsedTime + index * 2.3;
    const cycle = t % 5.5;
    const hopping = cycle > 4.6;
    const hopY = hopping ? Math.abs(Math.sin((cycle - 4.6) * 10)) * 0.22 : 0;
    const flutter = hopping ? Math.sin(t * 28) * 0.55 : 0.08;

    if (groupRef.current) {
      groupRef.current.position.set(spot.position[0], spot.position[1] + hopY, spot.position[2]);
      groupRef.current.rotation.y = spot.yaw + Math.sin(t * 0.8) * 0.35;
    }
    if (wingsRef.current.l) wingsRef.current.l.rotation.z = flutter;
    if (wingsRef.current.r) wingsRef.current.r.rotation.z = -flutter;
  });

  return (
    <group ref={groupRef} position={spot.position} rotation={[0, spot.yaw, 0]}>
      <primitive object={cloned} />
    </group>
  );
}

const FLOCK_CONFIG = [
  { radiusX: 20, radiusZ: 14, altitude: 11.5, speed: 0.24, phaseOffset: 0.0 },
  { radiusX: 22, radiusZ: 15, altitude: 12.6, speed: 0.24, phaseOffset: 0.28 },
  { radiusX: 19, radiusZ: 13, altitude: 10.8, speed: 0.24, phaseOffset: 0.52 },
  { radiusX: 27, radiusZ: 19, altitude: 14.2, speed: -0.19, phaseOffset: 2.1 },
  { radiusX: 29, radiusZ: 20, altitude: 15.0, speed: -0.19, phaseOffset: 2.38 },
];

export function AmbientLife({
  listenerPosRef,
}: {
  listenerPosRef: React.MutableRefObject<Vec3>;
}) {
  return (
    <Suspense fallback={null}>
      {/* Animated Campus Dogs patrolling sidewalks & green plaza */}
      {WORLD_CONFIG.dogPatrols.map((patrol) => (
        <CampusDog key={patrol.id} patrol={patrol} listenerPosRef={listenerPosRef} />
      ))}

      {/* Circling Flock of Blue-Hour Birds */}
      {FLOCK_CONFIG.map((cfg, idx) => (
        <CirclingBird key={`flock-${idx}`} index={idx} {...cfg} listenerPosRef={listenerPosRef} />
      ))}

      {/* Perched Birds that hop & flutter */}
      {WORLD_CONFIG.perchedBirds.map((spot, idx) => (
        <PerchedBird key={spot.id} spot={spot} index={idx} />
      ))}
    </Suspense>
  );
}
