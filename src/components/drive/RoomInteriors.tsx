"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { MODEL_PATHS, WORLD_CONFIG, type StopDefinition, type StopId } from "@/data/world";
import {
  defaultProjects,
  defaultServices,
  defaultSettings,
  defaultSkills,
  loadProjects,
  loadProjectsFromFirestore,
  loadServices,
  loadServicesFromFirestore,
  loadSettings,
  loadSettingsFromFirestore,
  loadSkills,
  loadSkillsFromFirestore,
  type Settings,
} from "@/lib/db";

function buildTvContent(
  projectNames: string[],
  serviceTitles: string[],
  skillLabels: string[],
  settings: Settings
): Record<
  StopId,
  {
    heading: string;
    subtitle: string;
    prompt: string;
  }
> {
  return {
    projects: {
      heading: `FEATURED PROJECTS (${projectNames.length})`,
      subtitle: projectNames.slice(0, 4).join("  •  "),
      prompt: "WANT TO VIEW PROJECTS? WALK INTO THE CIRCLE IN FRONT OF THE TV TO VIEW ALL!",
    },
    about: {
      heading: `${settings.heroHeadingLine1} ${settings.heroHeadingLine2}`.trim() || "SELVANANTHAN THASMILAN (THASZ)",
      subtitle: settings.aboutStatus || "Full-Stack Developer  •  AI Researcher  •  Hardware & Robotics Specialist",
      prompt: "WANT TO LEARN ABOUT ME? WALK INTO THE CIRCLE IN FRONT OF THE TV!",
    },
    services: {
      heading: `SERVICES OFFERED (${serviceTitles.length})`,
      subtitle: serviceTitles.slice(0, 4).join("  •  "),
      prompt: "WANT TO VIEW SERVICES? WALK INTO THE CIRCLE IN FRONT OF THE TV!",
    },
    skills: {
      heading: `SKILLS & TOOLS (${skillLabels.length})`,
      subtitle: skillLabels.slice(0, 7).join(" • "),
      prompt: "WANT TO VIEW SKILLS? WALK INTO THE CIRCLE IN FRONT OF THE TV!",
    },
    contact: {
      heading: "GET IN TOUCH — THASZ.",
      subtitle: `${settings.email}  •  ${settings.phone}  •  ${settings.location}`,
      prompt: "WANT TO CONTACT ME? WALK INTO THE CIRCLE IN FRONT OF THE TV!",
    },
  };
}

function InteriorRoom({
  stop,
  highlighted,
  tv,
}: {
  stop: StopDefinition;
  highlighted: boolean;
  tv: { heading: string; subtitle: string; prompt: string };
}) {
  const path = MODEL_PATHS.interiors[stop.id];
  const { scene } = useGLTF(path);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const outerRingRef = useRef<THREE.Mesh | null>(null);
  const innerRingRef = useRef<THREE.Mesh | null>(null);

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
    const pulse = 1.0 + Math.sin(t * 3.4) * 0.045;
    if (outerRingRef.current) {
      outerRingRef.current.scale.set(pulse, pulse, 1);
    }
    if (innerRingRef.current) {
      const innerPulse = 1.0 + Math.sin(t * 3.4 + 1.1) * 0.06;
      innerRingRef.current.scale.set(innerPulse, innerPulse, 1);
    }
  });

  return (
    <group
      position={[
        stop.buildingPosition[0],
        stop.buildingPosition[1] + 0.06,
        stop.buildingPosition[2],
      ]}
      rotation={[0, stop.buildingYaw, 0]}
    >
      {/* Blender-exported themed 3D interior room (lifted +0.06m to eliminate floor Z-fighting) */}
      <primitive object={cloned} />

      {/* Warm recessed architectural interior spotlighting */}
      <pointLight position={[0, 4.1, 0.2]} intensity={20} distance={15} decay={2} color="#ffcf8c" />
      <pointLight position={[0, 3.2, -2.0]} intensity={14} distance={11} decay={2} color="#ffb95c" />

      {/* Giant Wall-Mounted Presentation LED TV Content (facing +Z toward visitor) */}
      <group position={[0, 2.45, -3.68]}>
        <Text
          position={[0, 0.72, 0]}
          fontSize={0.34}
          color="#ffe3a3"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.08}
        >
          {tv.heading}
        </Text>
        <Text
          position={[0, 0.22, 0]}
          fontSize={0.16}
          color="#cfe3ff"
          anchorX="center"
          anchorY="middle"
          maxWidth={4.1}
          textAlign="center"
        >
          {tv.subtitle}
        </Text>
        <Text
          position={[0, -0.45, 0]}
          fontSize={0.145}
          color="#ffba59"
          anchorX="center"
          anchorY="middle"
          maxWidth={4.0}
          textAlign="center"
          lineHeight={1.35}
        >
          {tv.prompt}
        </Text>
      </group>

      {/* Glowing Concentric Warm-Amber Floor Trigger Circle directly in front of the TV */}
      <group position={[0, 0.11, -1.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh ref={outerRingRef}>
          <ringGeometry args={[1.22, 1.40, 40]} />
          <meshBasicMaterial
            color={highlighted ? "#8ef2cc" : "#ffaa44"}
            transparent
            opacity={highlighted ? 0.95 : 0.85}
          />
        </mesh>
        <mesh ref={innerRingRef}>
          <ringGeometry args={[0.85, 0.96, 36]} />
          <meshBasicMaterial
            color={highlighted ? "#c7ffe9" : "#ffd27d"}
            transparent
            opacity={0.78}
          />
        </mesh>
        <mesh>
          <circleGeometry args={[0.84, 32]} />
          <meshBasicMaterial
            color={highlighted ? "#7bc4a8" : "#ffaa44"}
            transparent
            opacity={highlighted ? 0.34 : 0.20}
          />
        </mesh>
      </group>

      {/* Crisp floor label inside the glowing circle */}
      <Text
        position={[0, 0.13, -1.35]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.22}
        color={highlighted ? "#e8fff6" : "#fff1cf"}
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.08}
      >
        {`OPEN ${stop.label.toUpperCase()}`}
      </Text>
    </group>
  );
}

export function RoomInteriors({
  highlightedStopId,
}: {
  highlightedStopId: StopId | null;
}) {
  const [projectNames, setProjectNames] = useState<string[]>(() => {
    const local = typeof window !== "undefined" ? loadProjects() : defaultProjects;
    return (local.length > 0 ? local : defaultProjects).map((p) => p.name);
  });
  const [serviceTitles, setServiceTitles] = useState<string[]>(() => {
    const local = typeof window !== "undefined" ? loadServices() : defaultServices;
    return (local.length > 0 ? local : defaultServices).map((s) => s.title);
  });
  const [skillLabels, setSkillLabels] = useState<string[]>(() => {
    const local = typeof window !== "undefined" ? loadSkills() : defaultSkills;
    return (local.length > 0 ? local : defaultSkills).map((s) => `${s.name} (${s.level}%)`);
  });
  const [settings, setSettings] = useState<Settings>(() =>
    typeof window !== "undefined" ? loadSettings() : defaultSettings
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      loadProjectsFromFirestore().catch(() => null),
      loadServicesFromFirestore().catch(() => null),
      loadSkillsFromFirestore().catch(() => null),
      loadSettingsFromFirestore().catch(() => null),
    ]).then(([projects, services, skills, remoteSettings]) => {
      if (!active) return;
      if (projects && projects.length > 0) setProjectNames(projects.map((p) => p.name));
      if (services && services.length > 0) setServiceTitles(services.map((s) => s.title));
      if (skills && skills.length > 0) setSkillLabels(skills.map((s) => `${s.name} (${s.level}%)`));
      if (remoteSettings) setSettings(remoteSettings);
    });
    return () => {
      active = false;
    };
  }, []);

  const tvContent = useMemo(
    () => buildTvContent(projectNames, serviceTitles, skillLabels, settings),
    [projectNames, serviceTitles, skillLabels, settings]
  );

  return (
    <Suspense fallback={null}>
      {WORLD_CONFIG.stops.map((stop) => (
        <InteriorRoom
          key={`interior-${stop.id}`}
          stop={stop}
          highlighted={highlightedStopId === stop.id}
          tv={tvContent[stop.id]}
        />
      ))}
    </Suspense>
  );
}

useGLTF.preload(MODEL_PATHS.interiors.projects);
useGLTF.preload(MODEL_PATHS.interiors.about);
useGLTF.preload(MODEL_PATHS.interiors.services);
useGLTF.preload(MODEL_PATHS.interiors.skills);
useGLTF.preload(MODEL_PATHS.interiors.contact);
