export interface ProjectItem {
  slug: string;
  title: string;
  tagline: string;
  year: string;
  status: string;
  role: string;
  summary: string;
  challenge: string;
  solution: string;
  impact: string[];
  stack: string[];
  accentColor: string;
  /** Verified live URL (optional) */
  liveUrl?: string;
  /** Verified repository URL (optional) */
  repoUrl?: string;
  screenshotPlaceholderLabel: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  summary: string;
  deliverables: string[];
  idealFor: string;
}

export interface SkillGroup {
  category: string;
  description: string;
  items: {
    name: string;
    level: "Core" | "Proficient" | "Working";
  }[];
}

export interface ProfileData {
  brandName: string;
  ownerName: string;
  roleTitle: string;
  location: string;
  shortBio: string;
  aboutStory: string[];
  principles: { title: string; detail: string }[];
  availabilityNote: string;
  contact: {
    email: string;
    isPlaceholderEmail: boolean;
    responseTime: string;
    verifiedLinks: { label: string; href: string }[];
  };
}

/**
 * Connected Real Portfolio Data — Selvanantham Thasmilan
 * Synced from https://github.com/TheThas007/My-porfolio.git
 */
export const PROFILE: ProfileData = {
  brandName: "Thasmilan · Portfolio Drive",
  ownerName: "Selvanantham Thasmilan",
  roleTitle: "Software Developer · Arduino & IoT · Web & App · Ethical Hacking",
  location: "Sri Lanka",
  shortBio:
    "Passionate developer and technology enthusiast crafting innovative solutions through code, circuits, and creativity. Drive through Thasz Home City in 3D or explore every section directly.",
  aboutStory: [
    "I am a passionate developer and technology enthusiast with a deep interest in both hardware and software. My journey into the world of tech began with blinking LEDs on an Arduino board, which sparked a curiosity that has since grown into a full-fledged passion for creating innovative solutions.",
    "From building custom electronic projects to exploring the realm of ethical hacking, I am constantly seeking to expand my knowledge and skills. I believe in the power of technology to solve real-world problems and am dedicated to building secure, efficient, and user-friendly applications.",
    "Portfolio Drive (Thasz Home City) brings my work together into both a fast, accessible Next.js portfolio and an interactive 3D blue-hour campus built with Three.js, React Three Fiber, Rapier physics, and Blender 5.",
  ],
  principles: [
    {
      title: "Code Meets Circuits",
      detail:
        "Combining embedded Arduino/IoT hardware with responsive web and mobile interfaces to solve practical real-world problems.",
    },
    {
      title: "Security-Minded Craft",
      detail:
        "Applying ethical hacking and cybersecurity awareness to design resilient, trustworthy applications from the ground up.",
    },
    {
      title: "Accessible & Memorable UX",
      detail:
        "Every interactive 3D pavilion maps to a clean, fast web route usable on phones, keyboards, and any browser.",
    },
  ],
  availabilityNote:
    "Open to software development projects, Arduino/IoT prototypes, web & mobile builds, and creative tech collaborations.",
  contact: {
    email: "thasmilan007@gmail.com",
    isPlaceholderEmail: false,
    responseTime: "Based in Sri Lanka · Feel free to reach out via email or WhatsApp.",
    verifiedLinks: [
      { label: "GitHub (@TheThas007)", href: "https://github.com/TheThas007" },
      { label: "Portfolio Repo", href: "https://github.com/TheThas007/My-porfolio" },
      {
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/selvananthan-thasmilan-41455b352",
      },
      { label: "Instagram (@the_thas_007)", href: "https://www.instagram.com/the_thas_007" },
      { label: "YouTube (@vtxchanel)", href: "https://www.youtube.com/@vtxchanel" },
      { label: "WhatsApp", href: "https://wa.me/94764847081" },
    ],
  },
};

export const PROJECTS: ProjectItem[] = [
  {
    slug: "smart-voice-learning-box",
    title: "Smart Voice Learning Box",
    tagline: "Hands-free Arduino & voice-assisted learning hardware companion for interactive study.",
    year: "2025",
    status: "Hardware & Software Build",
    role: "Creator · Arduino & Full-Stack Developer",
    summary:
      "An interactive voice-driven learning device combining embedded microcontrollers, audio feedback, and a companion web interface to make guided lessons and Q&A drills accessible without a screen-heavy workflow.",
    challenge:
      "Delivering responsive, low-friction voice study sessions on affordable embedded hardware while keeping lesson management simple for learners and educators.",
    solution:
      "Paired a microcontroller-driven voice capture & playback module with a clean web dashboard for structuring lessons, audio prompts, and interactive feedback.",
    impact: [
      "Hands-free, screen-optional daily study workflow.",
      "Bridges Arduino/IoT electronics with modern web companion tooling.",
      "Modular lesson architecture ready for multilingual content.",
    ],
    stack: ["Arduino", "C++", "IoT", "TypeScript", "Next.js", "Web Audio"],
    accentColor: "#68b893",
    repoUrl: "https://github.com/TheThas007",
    screenshotPlaceholderLabel: "Smart Voice Learning Box — Arduino hardware & companion UI",
  },
  {
    slug: "citizen-qr-registry",
    title: "Citizen QR Registry",
    tagline: "Fast QR-based identity lookup and verification portal for streamlined public services.",
    year: "2025",
    status: "Full-Stack Web Application",
    role: "Full-Stack Developer",
    summary:
      "A structured civic registration and QR verification workflow built to reduce paper bottlenecks, validate citizen records cleanly, and keep scan-to-verify flows fast on everyday mobile devices.",
    challenge:
      "Eliminating slow manual verification and ensuring secure, reliable record lookups on low-bandwidth mobile connections.",
    solution:
      "Engineered a mobile-first QR generation and scanning portal with clean validation states, structured SQL storage, and clear separation between public verification and admin tools.",
    impact: [
      "Mobile-first QR scanner with instant visual verification status.",
      "Clean, auditable separation of public and administrative routes.",
      "Security-conscious data handling and validation.",
    ],
    stack: ["Next.js", "TypeScript", "REST APIs", "SQL / MySQL", "Tailwind CSS"],
    accentColor: "#f59e0b",
    repoUrl: "https://github.com/TheThas007",
    screenshotPlaceholderLabel: "Citizen QR Registry — Mobile QR scanner & verification dashboard",
  },
  {
    slug: "streetmobile-lk",
    title: "StreetMobile.lk",
    tagline: "Modern mobile-first storefront and device discovery platform tailored for Sri Lanka.",
    year: "2024",
    status: "Web Platform",
    role: "Lead Web Developer",
    summary:
      "A responsive e-commerce and mobile device catalog experience built for Sri Lankan shoppers—focused on quick model comparisons, clear specifications, and effortless smartphone browsing.",
    challenge:
      "Making a dense catalog of smartphones and accessories fast to filter, compare, and inquire about on everyday mobile devices.",
    solution:
      "Built a structured catalog UI with instant category filtering, crisp product comparison cards, and direct inquiry flows.",
    impact: [
      "Mobile-first responsive storefront with fast spec comparisons.",
      "SEO-friendly category and device detail architecture.",
      "Streamlined customer inquiry conversion.",
    ],
    stack: ["React", "Next.js", "JavaScript", "Tailwind CSS", "Firebase"],
    accentColor: "#38bdf8",
    repoUrl: "https://github.com/TheThas007",
    screenshotPlaceholderLabel: "StreetMobile.lk — Storefront & smartphone comparison platform",
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: "arduino-iot",
    title: "Arduino & IoT Development",
    summary:
      "Building innovative hardware solutions with Arduino microcontrollers, sensors, robotics, and web-connected companion dashboards.",
    deliverables: [
      "Custom Arduino / C++ firmware & sensor integration",
      "IoT telemetry & web/mobile companion interfaces",
      "Rapid working hardware prototypes for demos & education",
    ],
    idealFor: "Inventors, students, educators, and hardware-startup prototypes.",
  },
  {
    id: "web-apps",
    title: "Web Development & Interactive 3D",
    summary:
      "Creating responsive, dynamic web applications with React, Next.js, Node.js, and playable Three.js / Blender 3D experiences.",
    deliverables: [
      "Modern full-stack web apps with clean responsive UI",
      "Interactive 3D showcases with accessible fallbacks",
      "REST APIs, Firebase / SQL integration, and deployment",
    ],
    idealFor: "Businesses, personal brands, and startups launching modern web products.",
  },
  {
    id: "app-dev",
    title: "Cross-Platform App Development",
    summary:
      "Developing clean, reliable cross-platform mobile applications for iOS and Android using Flutter and Firebase.",
    deliverables: [
      "Flutter mobile apps with smooth responsive layouts",
      "Authentication, cloud sync, and REST API integration",
      "Store-ready builds and clear documentation",
    ],
    idealFor: "Businesses and founders shipping mobile-first experiences.",
  },
  {
    id: "cybersecurity",
    title: "Ethical Hacking & Security Audits",
    summary:
      "Applying cybersecurity and penetration-testing principles to identify vulnerabilities and strengthen web application security.",
    deliverables: [
      "Application security review & OWASP best-practice checks",
      "Auth, input validation, and API hardening recommendations",
      "Clear remediation guidance for developers",
    ],
    idealFor: "Teams wanting safer, more resilient web and IoT software.",
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: "Programming Languages",
    description: "Core languages across software, web, mobile, and embedded electronics.",
    items: [
      { name: "Python", level: "Core" },
      { name: "JavaScript / TypeScript", level: "Core" },
      { name: "C++ (Arduino / Embedded)", level: "Core" },
      { name: "Java", level: "Proficient" },
      { name: "HTML5 / CSS3", level: "Core" },
      { name: "SQL", level: "Proficient" },
    ],
  },
  {
    category: "Frameworks & Libraries",
    description: "Modern web, mobile, 3D, and hardware ecosystems.",
    items: [
      { name: "React & Next.js", level: "Core" },
      { name: "Node.js", level: "Core" },
      { name: "Flutter", level: "Proficient" },
      { name: "Arduino", level: "Core" },
      { name: "Firebase", level: "Proficient" },
      { name: "Three.js / R3F & Tailwind CSS", level: "Proficient" },
    ],
  },
  {
    category: "Tools, Systems & Security",
    description: "Development tooling, Linux workflows, IoT, and cybersecurity.",
    items: [
      { name: "Git, GitHub & VS Code", level: "Core" },
      { name: "Linux & Docker", level: "Proficient" },
      { name: "Figma & Blender 5", level: "Proficient" },
      { name: "IoT & REST APIs", level: "Core" },
      { name: "MySQL & System Design", level: "Proficient" },
      { name: "Cybersecurity & Penetration Testing", level: "Proficient" },
    ],
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
