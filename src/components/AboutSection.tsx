"use client";

import { useEffect, useState } from "react";
import AnimatedHeading from "@/components/AnimatedHeading";
import AnimatedEyebrow from "@/components/AnimatedEyebrow";
import PerspectiveSection from "@/components/PerspectiveSection";
import ScrollReveal, { StaggerContainer, StaggerItem } from "@/components/motion/ScrollReveal";
import { Settings, defaultSettings, loadSettings, loadSettingsFromFirestore } from "@/lib/db";
import { scrollToSection } from "@/lib/scroll";

export interface MilestoneItem {
  no: string;
  year: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  tags: string[];
  achievement: string;
  icon: string;
}

const milestonesData: MilestoneItem[] = [
  {
    no: "01",
    year: "2018 - 2020",
    title: "Early Curiosity & Electronics",
    shortDesc: "Fascinated by how things work, taking apart circuits and building hardware.",
    fullDesc: "Started with basic circuit design, soldering, and understanding microcontroller architecture. Experimented with logic gates and simple robotics, sparking an obsession with technology.",
    tags: ["Hardware Circuits", "Logic Gates", "Microcontrollers"],
    achievement: "Built first autonomous obstacle-avoiding robotic circuit.",
    icon: "▣",
  },
  {
    no: "02",
    year: "2020 - 2022",
    title: "Code & Security Foundations",
    shortDesc: "Writing first lines of code and exploring cybersecurity fundamentals.",
    fullDesc: "Diving into Python and JavaScript programming while exploring ethical hacking principles. Learning how network protocols operate and how to secure software systems from vulnerability.",
    tags: ["Python", "Web Architecture", "Ethical Hacking"],
    achievement: "Developed automated network scanner & security audit scripts.",
    icon: "</>",
  },
  {
    no: "03",
    year: "2022 - 2024",
    title: "Software & Hardware Synergy",
    shortDesc: "Connecting physical IoT hardware with responsive web dashboards.",
    fullDesc: "Bridging the gap between microcontrollers (ESP32 / Arduino) and modern web stacks (React, Node.js). Engineered real-time WebSocket telemetry systems for physical environment controls.",
    tags: ["Full-Stack Dev", "IoT WebSockets", "C++ & JavaScript"],
    achievement: "Engineered real-time Smart Home IoT telemetry control hub.",
    icon: "⚙",
  },
  {
    no: "04",
    year: "2024 - Present",
    title: "Scalable Systems & AI Innovation",
    shortDesc: "Creating modern digital products, AI tools, and high-impact web apps.",
    fullDesc: "Architecting production-ready web applications, integrating AI agents, and crafting motion-rich user experiences. Delivering end-to-end solutions for digital growth and automation.",
    tags: ["Next.js 15", "AI Integration", "High-Performance Systems"],
    achievement: "Deployed multiple commercial web platforms & automated systems.",
    icon: "▤",
  },
];

const pillarsData = [
  { code: "01", title: "Curiosity-Driven", desc: "Constantly exploring new tech stacks, AI tools, and hardware advancements.", icon: "🧠" },
  { code: "02", title: "Hardware-Software Sync", desc: "Connecting physical microcontrollers with cloud dashboards and web apps.", icon: "⚡" },
  { code: "03", title: "Security Mindset", desc: "Applying ethical hacking insights to build secure, robust software.", icon: "🛡️" },
  { code: "04", title: "Futuristic Aesthetic", desc: "Crafting bold visual identities with smooth high-performance motion UI.", icon: "🎨" },
];

function ArrowIcon() {
  return (
    <svg
      className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M7 17L17 7M17 7H7M17 7V17"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function AboutSection() {
  const [selectedMilestone, setSelectedMilestone] = useState("01");
  const [settings, setSettings] = useState<Settings>(defaultSettings);

  useEffect(() => {
    setSettings(loadSettings());
    loadSettingsFromFirestore().then(setSettings);
  }, []);

  const activeMilestone = milestonesData.find((m) => m.no === selectedMilestone) || milestonesData[0];

  return (
    <PerspectiveSection id="about" className="about-section section-pad bg-[#dedede] relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(#090909_0.75px,transparent_0.75px)] [background-size:24px_24px]" />
      <div className="shell relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-14">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <ScrollReveal variant="fadeUp" delay={0}>
              <AnimatedEyebrow text="ABOUT ME / MY STORY & EVOLUTION" showLine />
              <AnimatedHeading
                as="h2"
                className="section-title small about-title mt-2 mb-4"
                lines={[
                  "TURNING CURIOSITY INTO CODE",
                  <>
                    AND IDEAS INTO <em className="text-[#ED0712]">MEANINGFUL</em>
                  </>,
                  <>
                    <em className="text-[#ED0712]">DIGITAL</em> EXPERIENCES.
                  </>,
                ]}
              />
              <p className="intro text-[#2c2c2c] text-sm sm:text-base leading-relaxed font-medium mb-6">
                I&apos;m <strong className="text-[#090909]">Thasmilan</strong>, a software developer, ethical hacker, and tech enthusiast driven by relentless curiosity. I combine software engineering, physical hardware, artificial intelligence, and futuristic design to create meaningful digital systems.
              </p>
            </ScrollReveal>

            <ScrollReveal variant="fadeUp" delay={0.12}>
              <h3 className="text-xs font-mono font-bold text-[#090909] uppercase tracking-widest mb-3 flex items-center gap-2">
                <span>[PILLARS-04] // CORE PHILOSOPHY</span>
                <span className="h-[1px] flex-1 bg-[#ED0712] opacity-50" />
              </h3>
              <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pillarsData.map((p) => (
                  <StaggerItem key={p.code}>
                    <div className="p-4 bg-white/80 backdrop-blur-md rounded-xl border border-black/10 shadow-sm hover:border-[#ED0712] transition-colors h-full">
                      <div className="flex items-center gap-2.5 mb-1">
                        <span className="text-xl">{p.icon}</span>
                        <h4 className="font-mono font-bold text-xs uppercase tracking-wider text-[#090909]">
                          {p.title}
                        </h4>
                      </div>
                      <p className="text-[11px] font-sans text-zinc-700 leading-snug">{p.desc}</p>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </ScrollReveal>

            <div className="mt-2">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-mono font-bold text-[#090909] uppercase tracking-widest flex items-center gap-2">
                  <span>ORIGIN STORY / 04 MILESTONES</span>
                </h3>
                <span className="text-[10px] font-mono text-[#ED0712] font-bold">CLICK MILESTONE TO EXPLORE</span>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {milestonesData.map((m) => {
                  const isActive = selectedMilestone === m.no;
                  return (
                    <button
                      key={m.no}
                      type="button"
                      onClick={() => setSelectedMilestone(m.no)}
                      className={`px-3.5 py-2 text-xs font-mono font-bold uppercase rounded-xl transition-all duration-300 flex items-center gap-2 border ${
                        isActive
                          ? "bg-[#090909] text-white border-[#090909] shadow-md"
                          : "bg-white/70 text-zinc-800 border-black/10 hover:border-[#ED0712] hover:bg-white"
                      }`}
                    >
                      <span className={isActive ? "text-[#ED0712]" : "text-zinc-500"}>{m.no}</span>
                      <span>{m.title.split(" ")[0]}</span>
                    </button>
                  );
                })}
              </div>

              <div className="bg-white p-6 rounded-2xl border border-black/15 shadow-md animate-fadeIn relative overflow-hidden">
                <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-zinc-200">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-black text-2xl text-[#ED0712]">
                      {activeMilestone.no}
                    </span>
                    <div>
                      <h4 className="font-mono font-bold text-base uppercase text-[#090909]">
                        {activeMilestone.title}
                      </h4>
                      <span className="text-[10px] font-mono font-bold text-zinc-500">
                        PERIOD: {activeMilestone.year}
                      </span>
                    </div>
                  </div>
                  <span className="text-2xl text-[#ED0712]" aria-hidden="true">
                    {activeMilestone.icon}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-sans text-zinc-700 leading-relaxed mb-4">
                  {activeMilestone.fullDesc}
                </p>
                <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-200 mb-4">
                  <span className="text-[10px] font-mono font-bold text-[#ED0712] uppercase tracking-wider block mb-0.5">
                    ★ KEY MILESTONE HIGHLIGHT
                  </span>
                  <p className="text-xs font-mono font-bold text-zinc-900">
                    {activeMilestone.achievement}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeMilestone.tags.map((t) => (
                    <span
                      key={t}
                      className="text-[10px] font-mono font-bold px-2.5 py-1 bg-zinc-100 border border-zinc-300 text-zinc-800 rounded-md"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between h-full gap-6">
            <div className="about-visual min-h-[560px] sm:min-h-[600px] flex-1 bg-[#090909] rounded-2xl overflow-hidden border border-black/20 shadow-2xl relative group">
              <div className="about-red absolute top-0 right-0 bottom-0 w-[44%] bg-[#ED0712] border-l border-white/20" />
              <div
                className="about-person absolute inset-0 z-10 bg-center bg-bottom bg-contain bg-no-repeat filter contrast-105 saturate-105 transition-transform duration-700 group-hover:scale-[1.02]"
                style={{ backgroundImage: `url('${settings?.aboutPersonImage || "/about-person.png"}')` }}
              />
              <div className="hidden md:flex about-frame-overlay absolute inset-0 z-20 pointer-events-none p-4 flex-col justify-between">
                <div className="flex items-center justify-between text-white text-[10px] font-mono font-bold uppercase tracking-widest">
                  <span className="bg-black/70 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                    + THASMILAN / BIO 01
                  </span>
                  <span className="bg-[#ED0712] text-white px-2.5 py-1 rounded-full">
                    SRI LANKA 🇱🇰
                  </span>
                </div>
                <div className="flex items-end justify-between">
                  <div className="bg-black/80 backdrop-blur-md p-3.5 rounded-xl border border-white/10 text-white max-w-[220px]">
                    <span className="text-[10px] font-mono text-[#ED0712] font-bold block uppercase mb-1">
                      [SYS-01] // CURRENT STATUS
                    </span>
                    <p className="text-xs font-mono font-bold leading-tight">
                      SOFTWARE • ETHICAL HACKER • INNOVATOR
                    </p>
                  </div>
                  <div className="hidden sm:flex orbit w-20 h-20 rounded-full border border-white/80 items-center justify-center text-[7px] font-mono font-bold text-white text-center uppercase tracking-widest bg-black/40 backdrop-blur-sm animate-slow-spin shrink-0">
                    SOFTWARE • CREATIVE •
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#090909] text-white p-6 rounded-2xl border border-zinc-800 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#ED0712] uppercase tracking-widest block mb-0.5">
                  [COLLABORATE-01]
                </span>
                <h4 className="text-base font-black font-mono uppercase tracking-tight">
                  Want to Build Together?
                </h4>
              </div>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection("#contact");
                }}
                className="w-full sm:w-auto group px-5 py-2.5 bg-[#ED0712] hover:bg-white hover:text-[#090909] text-white text-xs font-mono font-bold uppercase tracking-wider rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shrink-0"
              >
                <span>GET IN TOUCH</span>
                <ArrowIcon />
              </a>
            </div>
          </div>
        </div>
      </div>
    </PerspectiveSection>
  );
}

