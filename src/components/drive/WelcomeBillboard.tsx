"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { MODEL_PATHS, WORLD_CONFIG, type Vec3 } from "@/data/world";
import { driveAudio } from "@/lib/driveAudio";

const TRIGGER_PLAY_DIST = 58.0;
const RESET_PAUSE_DIST = 74.0;

function BillboardMesh({
  listenerPosRef,
}: {
  listenerPosRef: React.MutableRefObject<Vec3>;
}) {
  const { scene } = useGLTF(MODEL_PATHS.welcomeBillboard);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const screenMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoTexRef = useRef<THREE.VideoTexture | null>(null);
  const isNearActiveRef = useRef(false);

  useEffect(() => {
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }, [cloned]);

  useEffect(() => {
    const video = document.createElement("video");
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.autoplay = false;
    video.playsInline = true;
    video.preload = "metadata";
    video.crossOrigin = "anonymous";
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.src = WORLD_CONFIG.welcomeBillboard.videoPath;
    videoRef.current = video;

    const tex = new THREE.VideoTexture(video);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    videoTexRef.current = tex;

    if (screenMatRef.current) {
      screenMatRef.current.map = tex;
      screenMatRef.current.color.set("#ffffff");
      screenMatRef.current.needsUpdate = true;
    }

    // Show crisp opening poster frame while paused far away
    const handleLoadedMeta = () => {
      try {
        video.currentTime = 0.08;
      } catch {
        // Ignore seek error before ready
      }
    };
    const handleSeeked = () => {
      tex.needsUpdate = true;
    };

    video.addEventListener("loadedmetadata", handleLoadedMeta);
    video.addEventListener("seeked", handleSeeked);
    video.load();

    const handleVisibility = () => {
      if (document.hidden) {
        video.muted = true;
        video.pause();
      } else if (isNearActiveRef.current) {
        void video.play().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      video.removeEventListener("loadedmetadata", handleLoadedMeta);
      video.removeEventListener("seeked", handleSeeked);
      video.pause();
      video.removeAttribute("src");
      video.load();
      videoRef.current = null;
      videoTexRef.current = null;
      driveAudio.setEngineDucking(1.0);
      tex.dispose();
    };
  }, []);

  useFrame(() => {
    const video = videoRef.current;
    const tex = videoTexRef.current;
    if (!video || !tex) return;

    const [bx, , bz] = WORLD_CONFIG.welcomeBillboard.position;
    const [lx, , lz] = listenerPosRef.current;
    const dist = Math.hypot(lx - bx, lz - bz);

    // Only play while the car is IN FRONT of the billboard approaching it (lz >= bz - 3).
    // The moment the car drives PAST the billboard (lz < bz - 3), stop & mute immediately!
    const inFrontZone = lz >= bz - 3.0 && dist <= TRIGGER_PLAY_DIST;
    const passedOrFar = lz < bz - 3.0 || dist >= RESET_PAUSE_DIST;

    if (!isNearActiveRef.current && inFrontZone && !document.hidden) {
      isNearActiveRef.current = true;
      try {
        video.currentTime = 0;
      } catch {
        // Ignore
      }
      void video.play().catch(() => {});
    } else if (isNearActiveRef.current && passedOrFar) {
      isNearActiveRef.current = false;
      video.pause();
      video.muted = true;
      video.volume = 0;
      try {
        video.currentTime = 0.08;
      } catch {
        // Ignore
      }
      driveAudio.setEngineDucking(1.0);
    }

    if (isNearActiveRef.current) {
      if (video.readyState >= video.HAVE_CURRENT_DATA) {
        tex.needsUpdate = true;
      }
      const radius = WORLD_CONFIG.welcomeBillboard.audioRadius;
      const canPlayAudio = driveAudio.isUnlocked() && !driveAudio.isMuted() && !document.hidden;

      if (canPlayAudio && dist < radius) {
        const proximity = Math.max(0, Math.min(1, 1 - dist / radius));
        const vol = Math.min(0.95, proximity * 1.15);
        if (video.paused) {
          void video.play().catch(() => {});
        }
        video.muted = vol < 0.02;
        video.volume = vol;
        driveAudio.setEngineDucking(1.0 - proximity * 0.65);
      } else {
        video.muted = true;
        video.volume = 0;
        driveAudio.setEngineDucking(1.0);
      }
    }
  });

  const { position, yaw } = WORLD_CONFIG.welcomeBillboard;

  return (
    <group position={position} rotation={[0, yaw, 0]}>
      <primitive object={cloned} />

      {/* Live 16:9 OLED VideoTexture Screen */}
      <mesh position={[0, 6.6, 0.28]}>
        <planeGeometry args={[9.55, 5.38]} />
        <meshBasicMaterial ref={screenMatRef} color="#12223d" toneMapped={false} />
      </mesh>

      <pointLight position={[0, 6.2, 3.0]} intensity={20} distance={26} decay={2} color="#ffcf87" />

      <RigidBody type="fixed" colliders={false} position={[0, 2.5, 0]}>
        <CuboidCollider args={[1.4, 2.5, 1.0]} />
      </RigidBody>
    </group>
  );
}

export function WelcomeBillboard({
  listenerPosRef,
}: {
  listenerPosRef: React.MutableRefObject<Vec3>;
}) {
  return (
    <Suspense fallback={null}>
      <BillboardMesh listenerPosRef={listenerPosRef} />
    </Suspense>
  );
}

useGLTF.preload(MODEL_PATHS.welcomeBillboard);
