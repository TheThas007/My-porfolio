export type StopId = "projects" | "about" | "services" | "skills" | "contact";

export type Vec3 = [number, number, number];

export interface ParkingBounds {
  /** Center of the generous parking detection zone in world (X, Z) */
  center: [number, number];
  /** Generous detection radius in meters */
  radius: number;
  /** Ideal yaw (radians around Y) for visual bay markings */
  bayYaw: number;
}

export interface StopDefinition {
  id: StopId;
  label: string;
  shortDescription: string;
  route: `/${StopId}`;
  accentColor: string;
  /** Building world position (X, Y, Z) */
  buildingPosition: Vec3;
  /** Building rotation around Y in radians (0 faces +Z) */
  buildingYaw: number;
  /** Solid collider half-extents [hx, hy, hz] for building footprint */
  buildingHalfExtents: Vec3;
  /** Parking bay marker position & generous detection zone */
  parking: ParkingBounds;
  /** Clear walkable pedestrian spot beside the parked car */
  avatarExitPosition: Vec3;
  /** Door marker position in world space (wide open walkable entrance) */
  doorPosition: Vec3;
  /** Glowing floor circle trigger directly in front of the giant interior TV */
  tvTriggerPosition: Vec3;
  /** Generous distance from tvTriggerPosition to show "[E] Open <Stop>" */
  doorInteractRadius: number;
  /** Named Blender anchor IDs */
  anchors: {
    parkingAnchor: string;
    doorMarker: string;
    avatarSpawn: string;
  };
}

export interface DogPatrol {
  id: string;
  name: string;
  coatColor: string;
  accentColor: string;
  waypoints: [number, number][];
  speed: number;
}

export interface PerchedBirdSpot {
  id: string;
  position: Vec3;
  yaw: number;
}

export interface WorldConfig {
  /** Road loop ellipse radii (centerline) */
  roadRx: number;
  roadRz: number;
  roadWidth: number;
  /** Playable boundary clamp radius */
  worldLimitX: number;
  worldLimitZ: number;
  /** External approach road + grand "WELCOME TO THASZ HOME CITY" entrance gate */
  entranceGate: {
    position: Vec3;
    yaw: number;
    triggerZ: number;
    openingWidth: number;
    openingHeight: number;
    /** Checkpoint zone in front of the closed gate where the Gate Attendant greets you */
    checkpointZMin: number;
    checkpointZMax: number;
    attendantHome: Vec3;
  };
  /** Roadside Thasz Fuel Station along the right side of the approach highway */
  fuelStation: {
    position: Vec3;
    bayCenter: [number, number];
    bayRadius: number;
    towSpawn: Vec3;
  };
  /** Giant Digital LED Advertisement Billboard along right shoulder before entrance gate */
  welcomeBillboard: {
    position: Vec3;
    yaw: number;
    audioRadius: number;
    videoPath: string;
  };
  /** Initial car spawn far out on the scenic approach highway (~340m before the gate) */
  homeCarSpawn: {
    position: Vec3;
    yaw: number;
  };
  stops: StopDefinition[];
  dogPatrols: DogPatrol[];
  perchedBirds: PerchedBirdSpot[];
}

/**
 * Single typed source of truth for Portfolio Drive — Thasz Home City.
 *
 * Coordinate convention (Three.js / glTF Y-up):
 *   +X = East (right), +Y = Up, +Z = South (approach road), -Z = North (into the city)
 *   Yaw = 0 faces -Z (straight north through the entrance gate).
 */
export const WORLD_CONFIG: WorldConfig = {
  roadRx: 24,
  roadRz: 16,
  roadWidth: 6.4,
  worldLimitX: 48,
  worldLimitZ: 392,
  entranceGate: {
    position: [0.0, 0, 24.5],
    yaw: 0,
    triggerZ: 23.2,
    openingWidth: 9.4,
    openingHeight: 5.8,
    checkpointZMin: 26.0,
    checkpointZMax: 36.5,
    attendantHome: [-5.8, 0, 27.6],
  },
  fuelStation: {
    position: [13.5, 0, 210.0],
    bayCenter: [8.8, 210.0],
    bayRadius: 6.4,
    towSpawn: [8.5, 0.45, 213.0],
  },
  welcomeBillboard: {
    position: [11.6, 0, 56.0],
    // Angled clearly toward the oncoming Red BMW M5 driving North (-Z)
    yaw: -0.36,
    audioRadius: 48,
    videoPath: "/videos/portfolio-drive/welcome-billboard.mp4",
  },
  homeCarSpawn: {
    position: [0.0, 0.45, 365.0],
    // Facing straight North (-Z) along the scenic highway toward Thasz Fuel Station & Thasz Home City
    yaw: 0,
  },
  stops: [
    {
      id: "projects",
      label: "Projects",
      shortDescription: "Robotics & Arduino lab + coding workstations showcasing featured work.",
      route: "/projects",
      accentColor: "#ffaa44",
      buildingPosition: [-35.2, 0, -5.8],
      buildingYaw: Math.PI / 2 - 0.18,
      buildingHalfExtents: [5.8, 2.5, 4.2],
      parking: {
        center: [-26.8, -4.5],
        radius: 6.8,
        bayYaw: Math.PI / 2 - 0.18,
      },
      avatarExitPosition: [-29.4, 0, -4.8],
      doorPosition: [-31.0, 0, -5.0],
      // Local (0, 0, -1.35) rotated by buildingYaw around buildingPosition
      tvTriggerPosition: [-36.53, 0, -6.04],
      doorInteractRadius: 3.4,
      anchors: {
        parkingAnchor: "park_projects",
        doorMarker: "door_projects",
        avatarSpawn: "exit_projects",
      },
    },
    {
      id: "about",
      label: "About",
      shortDescription: "Warm timber & glass lounge sharing my journey and engineering principles.",
      route: "/about",
      accentColor: "#78cfa2",
      buildingPosition: [-10.8, 0, -26.8],
      buildingYaw: 0.22,
      buildingHalfExtents: [5.8, 2.5, 4.2],
      parking: {
        center: [-9.2, -19.2],
        radius: 6.8,
        bayYaw: 0.22,
      },
      avatarExitPosition: [-9.6, 0, -21.2],
      doorPosition: [-9.9, 0, -22.7],
      tvTriggerPosition: [-11.09, 0, -28.12],
      doorInteractRadius: 3.4,
      anchors: {
        parkingAnchor: "park_about",
        doorMarker: "door_about",
        avatarSpawn: "exit_about",
      },
    },
    {
      id: "services",
      label: "Services",
      shortDescription: "Glass conference studio outlining web, 3D, and prototyping services.",
      route: "/services",
      accentColor: "#f4a261",
      buildingPosition: [13.0, 0, -26.2],
      buildingYaw: -0.28,
      buildingHalfExtents: [5.8, 2.5, 4.2],
      parking: {
        center: [10.8, -18.5],
        radius: 6.8,
        bayYaw: -0.28,
      },
      avatarExitPosition: [11.4, 0, -20.6],
      doorPosition: [11.8, 0, -22.1],
      tvTriggerPosition: [13.37, 0, -27.50],
      doorInteractRadius: 3.4,
      anchors: {
        parkingAnchor: "park_services",
        doorMarker: "door_services",
        avatarSpawn: "exit_services",
      },
    },
    {
      id: "skills",
      label: "Skills",
      shortDescription: "Illuminated tech-stack workshop detailing technical stack and tools.",
      route: "/skills",
      accentColor: "#7cc6fe",
      buildingPosition: [35.2, 0, -3.7],
      buildingYaw: -Math.PI / 2 + 0.14,
      buildingHalfExtents: [5.8, 2.5, 4.2],
      parking: {
        center: [26.8, -2.8],
        radius: 6.8,
        bayYaw: -Math.PI / 2 + 0.14,
      },
      avatarExitPosition: [29.4, 0, -3.0],
      doorPosition: [31.0, 0, -3.1],
      tvTriggerPosition: [36.54, 0, -3.89],
      doorInteractRadius: 3.4,
      anchors: {
        parkingAnchor: "park_skills",
        doorMarker: "door_skills",
        avatarSpawn: "exit_skills",
      },
    },
    {
      id: "contact",
      label: "Contact",
      shortDescription: "Lakeside reception lounge with direct email and verified links.",
      route: "/contact",
      accentColor: "#c49bff",
      buildingPosition: [24.0, 0, 20.0],
      buildingYaw: -Math.PI + 0.65,
      buildingHalfExtents: [5.8, 2.5, 4.2],
      parking: {
        center: [17.4, 14.5],
        radius: 6.8,
        bayYaw: -Math.PI + 0.65,
      },
      avatarExitPosition: [19.8, 0, 15.8],
      doorPosition: [21.4, 0, 16.6],
      tvTriggerPosition: [24.82, 0, 21.07],
      doorInteractRadius: 3.4,
      anchors: {
        parkingAnchor: "park_contact",
        doorMarker: "door_contact",
        avatarSpawn: "exit_contact",
      },
    },
  ],
  dogPatrols: [
    {
      id: "dog-golden",
      name: "Sunny",
      coatColor: "#d69c56",
      accentColor: "#f3d8a8",
      // Central green plaza — safely inside the inner curb, clear of the road
      waypoints: [
        [-6.5, 4.5],
        [1.5, 6.2],
        [7.2, 1.8],
        [2.0, -4.8],
        [-5.8, -2.2],
      ],
      speed: 1.55,
    },
    {
      id: "dog-spotted",
      name: "Pepper",
      coatColor: "#ebe5d8",
      accentColor: "#3b322c",
      // Sidewalk promenade near Projects & About
      waypoints: [
        [-22.0, -14.5],
        [-17.2, -18.8],
        [-14.5, -16.8],
        [-19.5, -12.6],
      ],
      speed: 1.35,
    },
    {
      id: "dog-corgi",
      name: "Milo",
      coatColor: "#c77d42",
      accentColor: "#f6eee0",
      // Entry garden sidewalk on the right of the approach road
      waypoints: [
        [6.8, 28.0],
        [6.8, 33.5],
        [9.2, 33.5],
        [9.2, 28.0],
      ],
      speed: 1.25,
    },
  ],
  perchedBirds: [
    { id: "bird-perch-1", position: [-4.6, 1.05, 29.0], yaw: 0.9 },
    { id: "bird-perch-2", position: [-29.0, 4.9, -9.8], yaw: 1.4 },
    { id: "bird-perch-3", position: [17.0, 4.9, -22.2], yaw: -0.7 },
  ],
};

export const STOP_BY_ID: Record<StopId, StopDefinition> = WORLD_CONFIG.stops.reduce(
  (acc, stop) => {
    acc[stop.id] = stop;
    return acc;
  },
  {} as Record<StopId, StopDefinition>
);

export const MODEL_PATHS = {
  campus: "/models/portfolio-drive/campus_environment.glb",
  car: "/models/portfolio-drive/bmw_m5_competition.glb",
  avatar: "/models/portfolio-drive/avatar_character.glb",
  dog: "/models/portfolio-drive/dog.glb",
  bird: "/models/portfolio-drive/bird.glb",
  fuelStation: "/models/portfolio-drive/fuel_station.glb",
  gateAttendant: "/models/portfolio-drive/gate_attendant.glb",
  welcomeBillboard: "/models/portfolio-drive/welcome_billboard.glb",
  elephant: "/models/portfolio-drive/elephant.glb",
  interiors: {
    projects: "/models/portfolio-drive/projects_interior.glb",
    about: "/models/portfolio-drive/about_interior.glb",
    services: "/models/portfolio-drive/services_interior.glb",
    skills: "/models/portfolio-drive/skills_interior.glb",
    contact: "/models/portfolio-drive/contact_interior.glb",
  },
} as const;
