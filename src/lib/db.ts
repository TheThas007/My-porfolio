import { db } from "./firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

export interface Settings {
  email: string;
  phone: string;
  whatsappNumber: string;
  location: string;
  instagramUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  heroHeadingLine1: string;
  heroHeadingLine2: string;
  heroPersonImage: string;
  aboutBio: string;
  aboutPersonImage: string;
  aboutStatus: string;
  statsProjects: number;
  statsClients: number;
  statsHours: number;
}

export interface Project {
  id: string;
  no: string;
  name: string;
  category: string;
  desc: string;
  tech: string[];
  imageSrc: string;
  liveUrl: string;
  githubUrl: string;
  order: number;
}

export interface Service {
  id: string;
  no: string;
  title: string;
  desc: string;
  deliverables: string[];
  tech: string[];
  deliveryTime: string;
  order: number;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  level: number;
  icon: string;
  order: number;
}

export interface JourneyDeck {
  id: string;
  tag: string;
  year: string;
  title: string;
  desc: string;
  images: { src: string; caption: string }[];
}

export const defaultSettings: Settings = {
  email: "thasmilan0@gmail.com",
  phone: "+94 76 484 7081",
  whatsappNumber: "94764847081",
  location: "Sri Lanka / Remote",
  instagramUrl: "https://www.instagram.com/the.thasz/",
  githubUrl: "https://github.com/TheThas007",
  linkedinUrl: "https://www.linkedin.com/in/selvananthan-thasmilan-41455b352/",
  heroHeadingLine1: "Hello I'm",
  heroHeadingLine2: "Thasmilan",
  heroPersonImage: "/hero-person.png",
  aboutBio: "Passionate Full-Stack Developer, AI Researcher & Hardware Specialist based in Sri Lanka.",
  aboutPersonImage: "/about-person.png",
  aboutStatus: "AVAILABLE FOR NEW PROJECTS",
  statsProjects: 8,
  statsClients: 12,
  statsHours: 1500,
};

export const defaultProjects: Project[] = [
  {
    id: "p1",
    no: "01",
    name: "SMART VOICE LEARNING BOX",
    category: "AI",
    desc: "AI-enabled voice learning assistant with interactive lessons, IoT integration, and real-time feedback.",
    tech: ["ARDUINO", "C++", "IOT"],
    imageSrc: "/project-smart.png",
    liveUrl: "#contact",
    githubUrl: "https://github.com/TheThas007",
    order: 1,
  },
  {
    id: "p2",
    no: "02",
    name: "CITIZEN QR REGISTRY",
    category: "WEB",
    desc: "Secure citizen registry system with QR verification and real-time data management.",
    tech: ["REACT", "NODE.JS", "MONGODB"],
    imageSrc: "/project-aevo.png",
    liveUrl: "#contact",
    githubUrl: "https://github.com/TheThas007",
    order: 2,
  },
  {
    id: "p3",
    no: "03",
    name: "STREETMOBILE.LK",
    category: "WEB",
    desc: "E-commerce platform for automotive parts with inventory and order management.",
    tech: ["NEXT.JS", "TAILWIND", "STRIPE"],
    imageSrc: "/project-mobile.png",
    liveUrl: "#contact",
    githubUrl: "https://github.com/TheThas007",
    order: 3,
  },
  {
    id: "p4",
    no: "04",
    name: "AUTOMATIC AUDIO SYSTEM",
    category: "ROBOTICS",
    desc: "Smart audio system with auto source switching and volume control.",
    tech: ["ARDUINO", "C++", "DSP"],
    imageSrc: "/project-smart.png",
    liveUrl: "#contact",
    githubUrl: "https://github.com/TheThas007",
    order: 4,
  },
  {
    id: "p5",
    no: "05",
    name: "NIXON BOXING ACADEMY",
    category: "DESIGN",
    desc: "Professional website for a boxing academy with programs and booking system.",
    tech: ["FIGMA", "WEBFLOW", "GSAP"],
    imageSrc: "/project-ark.png",
    liveUrl: "#contact",
    githubUrl: "https://github.com/TheThas007",
    order: 5,
  },
];

export const defaultServices: Service[] = [
  {
    id: "s1",
    no: "01",
    title: "FULL-STACK WEB DEVELOPMENT",
    desc: "Bespoke, high-performance web applications built using Next.js 15, React, TypeScript, and Tailwind CSS.",
    deliverables: [
      "Custom Next.js App Architecture",
      "Responsive & Mobile First UI",
      "SEO & Performance Optimization",
      "API & Database Integration",
    ],
    tech: ["NEXT.JS 15", "TAILWIND", "TYPESCRIPT", "REST/GRAPHQL"],
    deliveryTime: "1 - 3 WEEKS",
    order: 1,
  },
  {
    id: "s2",
    no: "02",
    title: "AI VOICE & AUTOMATION SYSTEMS",
    desc: "Intelligent voice assistants, custom AI workflows, and machine learning model integrations for software & hardware.",
    deliverables: [
      "Voice Recognition & Processing",
      "Custom AI Workflows",
      "Real-Time Feedback Loops",
      "API Endpoint Integration",
    ],
    tech: ["PYTHON", "AI VOICE", "TENSORFLOW", "FASTAPI"],
    deliveryTime: "2 - 4 WEEKS",
    order: 2,
  },
];

export const defaultSkills: Skill[] = [
  { id: "sk1", name: "Next.js 15 / React", category: "Frontend", level: 95, icon: "⚡", order: 1 },
  { id: "sk2", name: "TypeScript & JavaScript", category: "Frontend", level: 92, icon: "📘", order: 2 },
  { id: "sk3", name: "Tailwind CSS & Vanilla CSS", category: "Frontend", level: 98, icon: "🎨", order: 3 },
  { id: "sk4", name: "Embedded C++ & Arduino", category: "AI & Robotics", level: 88, icon: "🤖", order: 4 },
  { id: "sk5", name: "Node.js & MongoDB", category: "Backend", level: 90, icon: "⚙️", order: 5 },
  { id: "sk6", name: "GSAP 3D & Lenis Smooth Scroll", category: "Design & Tools", level: 94, icon: "🌀", order: 6 },
];

export const defaultJourneyDecks: JourneyDeck[] = [
  {
    id: "deck1",
    tag: "[DECK-01] // COMPETITIONS & BUILDS",
    year: "2021 - 2023",
    title: "ROBOTICS & HARDWARE COMPETITIONS",
    desc: "Hands-on engineering journey: Building intelligent robotics units, smart audio systems, IoT microcontrollers, and competing in tech challenges.",
    images: [
      { src: "/project-smart.png", caption: "Smart Voice Learning Assistant Box" },
      { src: "/hero-person.png", caption: "Robotics & Hardware Systems Prototype" },
      { src: "/project-aevo.png", caption: "IoT Sensor & Data Node Setup" },
    ],
  },
  {
    id: "deck2",
    tag: "[DECK-02] // SOFTWARE & PLATFORMS",
    year: "2024 - PRESENT",
    title: "FULL-STACK & CREATIVE PROJECT MILESTONES",
    desc: "Architecting high-scale web platforms, citizen QR registries, e-commerce architectures, and 3D spatial user interfaces for global clients.",
    images: [
      { src: "/project-mobile.png", caption: "StreetMobile E-Commerce Platform" },
      { src: "/project-aevo.png", caption: "Citizen QR Verification Registry" },
      { src: "/project-ark.png", caption: "Ark House 3D Architecture Gallery" },
    ],
  },
];

export function loadProjects(): Project[] {
  try {
    const e = localStorage.getItem("thasz_db_projects");
    return e ? JSON.parse(e) : defaultProjects;
  } catch {
    return defaultProjects;
  }
}

function getLocalUpdatedAt(key: string): number {
  try {
    return Number(localStorage.getItem(`${key}_updatedAt`) || "0");
  } catch {
    return 0;
  }
}

function setLocalUpdatedAt(key: string, ts: number): void {
  try {
    localStorage.setItem(`${key}_updatedAt`, String(ts));
  } catch {
    // ignore storage errors
  }
}

export async function loadProjectsFromFirestore(): Promise<Project[]> {
  try {
    const e = await getDoc(doc(db, "portfolio_data", "projects"));
    if (e.exists()) {
      const data = e.data();
      const remoteUpdatedAt = typeof data.updatedAt === "number" ? data.updatedAt : 0;
      const localUpdatedAt = getLocalUpdatedAt("thasz_db_projects");
      if (localUpdatedAt > remoteUpdatedAt && localStorage.getItem("thasz_db_projects")) {
        return loadProjects();
      }
      const list = data.list || [];
      localStorage.setItem("thasz_db_projects", JSON.stringify(list));
      if (remoteUpdatedAt > 0) setLocalUpdatedAt("thasz_db_projects", remoteUpdatedAt);
      return list;
    }
  } catch (err: any) {
    if (process.env.NODE_ENV === "development" && err?.code !== "permission-denied") { console.info("Firestore load projects notice:", err?.message || err); }
  }
  return loadProjects();
}

export function loadSettings(): Settings {
  try {
    const e = localStorage.getItem("thasz_db_settings");
    return e ? { ...defaultSettings, ...JSON.parse(e) } : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

export async function loadSettingsFromFirestore(): Promise<Settings> {
  try {
    const e = await getDoc(doc(db, "portfolio_data", "settings"));
    if (e.exists()) {
      const data = { ...defaultSettings, ...e.data() };
      localStorage.setItem("thasz_db_settings", JSON.stringify(data));
      return data;
    }
  } catch (err: any) {
    if (process.env.NODE_ENV === "development" && err?.code !== "permission-denied") { console.info("Firestore load settings notice:", err?.message || err); }
  }
  return loadSettings();
}

export function loadJourneyDecks(): JourneyDeck[] {
  try {
    const e = localStorage.getItem("thasz_db_journey");
    return e ? JSON.parse(e) : defaultJourneyDecks;
  } catch {
    return defaultJourneyDecks;
  }
}

export async function loadJourneyDecksFromFirestore(): Promise<JourneyDeck[]> {
  try {
    const e = await getDoc(doc(db, "portfolio_data", "journey"));
    if (e.exists()) {
      const list = e.data().list || [];
      localStorage.setItem("thasz_db_journey", JSON.stringify(list));
      return list;
    }
  } catch (err: any) {
    if (process.env.NODE_ENV === "development" && err?.code !== "permission-denied") { console.info("Firestore load journey notice:", err?.message || err); }
  }
  return loadJourneyDecks();
}

export function loadServices(): Service[] {
  try {
    const e = localStorage.getItem("thasz_db_services");
    return e ? JSON.parse(e) : defaultServices;
  } catch {
    return defaultServices;
  }
}

export async function loadServicesFromFirestore(): Promise<Service[]> {
  try {
    const e = await getDoc(doc(db, "portfolio_data", "services"));
    if (e.exists()) {
      const list = e.data().list || [];
      localStorage.setItem("thasz_db_services", JSON.stringify(list));
      return list;
    }
  } catch (err: any) {
    if (process.env.NODE_ENV === "development" && err?.code !== "permission-denied") {
      console.info("Firestore load services notice:", err?.message || err);
    }
  }
  return loadServices();
}

export function loadSkills(): Skill[] {
  try {
    const e = localStorage.getItem("thasz_db_skills");
    return e ? JSON.parse(e) : defaultSkills;
  } catch {
    return defaultSkills;
  }
}

export async function loadSkillsFromFirestore(): Promise<Skill[]> {
  try {
    const e = await getDoc(doc(db, "portfolio_data", "skills"));
    if (e.exists()) {
      const list = e.data().list || [];
      localStorage.setItem("thasz_db_skills", JSON.stringify(list));
      return list;
    }
  } catch (err: any) {
    if (process.env.NODE_ENV === "development" && err?.code !== "permission-denied") {
      console.info("Firestore load skills notice:", err?.message || err);
    }
  }
  return loadSkills();
}

export function saveJourneyDecks(list: JourneyDeck[]) {
  localStorage.setItem("thasz_db_journey", JSON.stringify(list));
  try {
    setDoc(doc(db, "portfolio_data", "journey"), { list }, { merge: true }).catch((err) => {
      console.warn("Firestore sync background notice:", err);
    });
  } catch (err: any) {
    console.warn("Firestore save bypass:", err);
  }
}

export async function saveProjects(list: Project[]): Promise<{ synced: boolean; error?: string }> {
  const now = Date.now();
  localStorage.setItem("thasz_db_projects", JSON.stringify(list));
  setLocalUpdatedAt("thasz_db_projects", now);
  try {
    await setDoc(doc(db, "portfolio_data", "projects"), { list, updatedAt: now }, { merge: true });
    return { synced: true };
  } catch (err: any) {
    const msg = err?.code || err?.message || "Firestore write failed";
    console.warn("Firestore save projects error:", msg);
    return { synced: false, error: msg };
  }
}

export function saveServices(list: Service[]) {
  localStorage.setItem("thasz_db_services", JSON.stringify(list));
  try {
    setDoc(doc(db, "portfolio_data", "services"), { list }, { merge: true }).catch((err) => {
      console.warn("Firestore sync background notice:", err);
    });
  } catch (err: any) {
    console.warn("Firestore save bypass:", err);
  }
}

export function saveSettings(settings: Settings) {
  localStorage.setItem("thasz_db_settings", JSON.stringify(settings));
  try {
    setDoc(doc(db, "portfolio_data", "settings"), settings, { merge: true }).catch((err) => {
      console.warn("Firestore sync background notice:", err);
    });
  } catch (err: any) {
    console.warn("Firestore save bypass:", err);
  }
}

export function saveSkills(list: Skill[]) {
  localStorage.setItem("thasz_db_skills", JSON.stringify(list));
  try {
    setDoc(doc(db, "portfolio_data", "skills"), { list }, { merge: true }).catch((err) => {
      console.warn("Firestore sync background notice:", err);
    });
  } catch (err: any) {
    console.warn("Firestore save bypass:", err);
  }
}
