"use client";

import { useState } from "react";
import AnimatedHeading from "@/components/AnimatedHeading";
import AnimatedEyebrow from "@/components/AnimatedEyebrow";
import PerspectiveSection from "@/components/PerspectiveSection";
import ScrollReveal, { StaggerContainer, StaggerItem } from "@/components/motion/ScrollReveal";
import { scrollToSection } from "@/lib/scroll";
import { getContactServiceOption } from "@/lib/services-map";

export const allServicesData = [
  {
    id: "web-dev",
    no: "01",
    title: "Web & App Development",
    category: "Dev & Tech",
    categoryLabel: "Full-Stack Web Engineering",
    shortDesc: "High-performance websites, modern web apps, and bespoke platforms.",
    fullDesc: "Specializing in responsive, interactive, and SEO-optimized web products using Next.js 15, React, TypeScript, and modern headless CMS solutions. Clean architecture built for speed.",
    deliverables: ["Full-Stack Next.js 15 Web Applications", "Interactive 3D UI & Spatial Layouts", "REST / GraphQL API Endpoints & Auth", "Database Design & Headless CMS Setup"],
    tools: ["Next.js 15", "React 19", "TypeScript", "Tailwind CSS", "Node.js"],
    timeline: "2 - 4 Weeks Delivery",
    icon: "</>",
    popular: true,
  },
  {
    id: "ai-automation",
    no: "02",
    title: "AI Tools & Automation",
    category: "Dev & Tech",
    categoryLabel: "AI & Workflow Automation",
    shortDesc: "Automate repetitive workflows and unlock efficiency with intelligent AI tools.",
    fullDesc: "Integrating cutting-edge AI models, automated webhooks, custom data processing scripts, and intelligent chatbots to save hours of manual work.",
    deliverables: ["Custom AI Assistants & Chatbots", "Automated Web Scraping & Data Pipelines", "Zapier / n8n Workflow Automations", "OpenAI & LLM API Integrations"],
    tools: ["Python", "OpenAI API", "LangChain", "n8n", "Zapier"],
    timeline: "1 - 2 Weeks Delivery",
    icon: "⚡",
    popular: true,
  },
  {
    id: "graphic-design",
    no: "03",
    title: "Graphic Design & Branding",
    category: "Creative",
    categoryLabel: "Visual Identity & Design",
    shortDesc: "Bold visuals, high-converting social assets, and premium brand identities.",
    fullDesc: "Crafting distinctive visual identities, logos, marketing banners, and user-centric UI mockups that captivate audiences and establish brand credibility.",
    deliverables: ["Brand Identity & Logo Systems", "UI/UX Figma Prototypes", "Social Media Banner Suites", "Marketing & Print Collateral"],
    tools: ["Figma", "Adobe Photoshop", "Illustrator", "Canva Pro"],
    timeline: "1 - 2 Weeks Delivery",
    icon: "◇",
  },
  {
    id: "video-editing",
    no: "04",
    title: "Video Editing & Motion",
    category: "Creative",
    categoryLabel: "Video & Motion Storytelling",
    shortDesc: "Cinematic video edits, dynamic reels, and motion graphics that convert.",
    fullDesc: "Transforming raw footage into high-retention social reels, promotional videos, cinematic cuts, color grading, sound design, and motion graphic overlays.",
    deliverables: ["High-Retention Reels & Shorts", "Cinematic Brand Promos & Teasers", "Color Grading & Sound Engineering", "Dynamic Captions & Motion Graphics"],
    tools: ["Adobe Premiere Pro", "After Effects", "DaVinci Resolve"],
    timeline: "3 - 5 Days Delivery",
    icon: "▣",
  },
  {
    id: "social-media",
    no: "05",
    title: "Social Media Marketing",
    category: "Creative",
    categoryLabel: "Digital Growth & Campaigns",
    shortDesc: "Strategy, content planning, and paid campaigns that build visibility.",
    fullDesc: "Strategic social media management, content creation, audience engagement tactics, and targeted ad campaigns engineered for measurable digital growth.",
    deliverables: ["Content Calendar & Strategy Blueprint", "Targeted Meta & Google Ad Campaigns", "Audience Analytics & Performance Reports", "Compelling Ad Copywriting"],
    tools: ["Meta Business Suite", "Google Ads", "Analytics Tools"],
    timeline: "Monthly Growth Retainer",
    icon: "◖",
  },
  {
    id: "robotics-hardware",
    no: "06",
    title: "Robotics & Smart Systems",
    category: "Hardware",
    categoryLabel: "IoT & Hardware Engineering",
    shortDesc: "Smart hardware solutions, microcontrollers, and IoT telemetry controls.",
    fullDesc: "Designing custom embedded circuits, ESP32/Arduino microcontroller firmware, sensor networks, and real-time wireless web control panels.",
    deliverables: ["Custom ESP32 / Arduino Firmware (C++)", "Wireless Sensor Telemetry & MQTT", "Real-Time Web Controller Dashboards", "Embedded PCB Circuit Layouts"],
    tools: ["ESP32", "Arduino C++", "MQTT", "EasyEDA", "WebSockets"],
    timeline: "2 - 4 Weeks Delivery",
    icon: "⌁",
    popular: true,
  },
  {
    id: "pc-building",
    no: "07",
    title: "PC Building & Custom Setup",
    category: "Hardware",
    categoryLabel: "Custom Hardware & Workstations",
    shortDesc: "High-performance PC builds tailored for editing, gaming, and AI tasks.",
    fullDesc: "Custom workstation planning, component selection, precision assembly, thermal testing, cable management, and OS/driver optimization.",
    deliverables: ["Custom Parts Selection & Compatibility Check", "Precision Assembly & Cable Management", "Stress Testing & Thermal Optimization", "Clean OS, Driver & Software Setup"],
    tools: ["Intel / AMD CPUs", "NVIDIA RTX GPUs", "Liquid Cooling"],
    timeline: "2 - 4 Days Delivery",
    icon: "▤",
  },
  {
    id: "robotic-projects",
    no: "08",
    title: "End-to-End Robotic Projects",
    category: "Hardware",
    categoryLabel: "Robotics Prototyping",
    shortDesc: "Complete robotic prototypes from initial concept to real-world execution.",
    fullDesc: "Designing physical robotic chassis, motor driver integration, wireless controller pairing, telemetry sensors, and embedded software for working prototypes.",
    deliverables: ["3D Chassis CAD & Prototyping", "Motor Driver & Power Management", "Wireless Handheld / Web Controller", "Complete Hardware & Software Assembly"],
    tools: ["Raspberry Pi", "ROS", "Python", "3D Printing"],
    timeline: "3 - 6 Weeks Delivery",
    icon: "⊙",
  },
];

const categoryTabs = ["ALL SERVICES", "Dev & Tech", "Creative", "Hardware"];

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

export default function ServicesSection() {
  const [selectedCategory, setSelectedCategory] = useState("ALL SERVICES");
  const [expandedId, setExpandedId] = useState<string | null>("web-dev");

  const filteredServices = allServicesData.filter(
    (s) => selectedCategory === "ALL SERVICES" || s.category === selectedCategory
  );

  const handleBookService = (e: React.MouseEvent, serviceIdOrTitle: string) => {
    e.preventDefault();
    const mapped = getContactServiceOption(serviceIdOrTitle);
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("thasz-select-service", { detail: { service: mapped } })
      );
    }
    scrollToSection("#contact");
  };

  return (
    <PerspectiveSection id="services" className="services-section section-pad bg-[#faf8f3] relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-30 bg-[radial-gradient(#090909_0.75px,transparent_0.75px)] [background-size:20px_20px]" />
      <div className="shell relative z-10">
        <ScrollReveal variant="fadeUp" delay={0}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
            <div className="lg:col-span-8">
              <AnimatedEyebrow text="SERVICES / 08 EXPERTISE AREAS" showLine />
              <AnimatedHeading
                as="h2"
                className="section-title giant services-title mt-2 mb-0"
                lines={[
                  "WHAT I",
                  <em key="em" className="text-[#ED0712]">
                    DO.*
                  </em>,
                ]}
              />
              <p className="services-desc text-zinc-700 text-sm sm:text-base max-w-xl font-medium mt-3 leading-relaxed">
                Combining creative technology, software engineering, and smart hardware solutions — engineered with precision to turn vision into reality.
              </p>
            </div>

            <div className="lg:col-span-4">
              <div className="service-portrait-frame relative w-full h-[180px] sm:h-[200px] border border-black bg-black rounded-2xl overflow-hidden shadow-xl group">
                <div className="service-portrait-art w-full h-full bg-[#ED0712] bg-[url('/service-portrait.png')] bg-cover bg-center filter contrast-105 saturate-105 transition-transform duration-700 group-hover:scale-105" />
                <div className="portrait-grid-overlay absolute inset-0 pointer-events-none p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-white text-[10px] font-mono font-bold uppercase tracking-wider">
                    <span className="bg-black/60 backdrop-blur-md px-2.5 py-1 rounded border border-white/20">
                      + SPECIFICATION
                    </span>
                    <span className="border border-white/40 px-2 py-0.5 rounded text-[#ED0712] font-black bg-white">
                      EST. 2025
                    </span>
                  </div>
                  <div className="bg-black/80 backdrop-blur-md p-2.5 rounded-xl border border-white/10 text-white flex items-center justify-between">
                    <span className="text-[10px] font-mono text-zinc-300 font-bold uppercase">
                      [SRV-08] // READY TO EXECUTE
                    </span>
                    <span className="text-[9px] font-mono text-emerald-400 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      ONLINE
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Categories Bar */}
        <div
          role="tablist"
          aria-label="Service categories"
          className="flex flex-wrap items-center gap-2 mb-8 bg-white/80 backdrop-blur-md p-2 rounded-2xl border border-zinc-200 shadow-sm"
        >
          {categoryTabs.map((cat) => {
            const isActive = selectedCategory === cat;
            const count =
              cat === "ALL SERVICES"
                ? allServicesData.length
                : allServicesData.filter((s) => s.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-xs font-mono uppercase font-bold rounded-xl transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED0712] ${
                  isActive
                    ? "bg-[#ED0712] text-white shadow-md shadow-[#ED0712]/20"
                    : "text-zinc-700 hover:text-black hover:bg-zinc-100"
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`ml-2 text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                    isActive ? "bg-white text-[#ED0712]" : "bg-zinc-200 text-zinc-600"
                  }`}
                >
                  0{count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Services List */}
        <StaggerContainer className="flex flex-col gap-4 mb-12">
          {filteredServices.map((service, idx) => {
            const isExpanded = expandedId === service.id;
            const isDark = idx % 3 === 1;
            const isRed = idx % 3 === 2;

            return (
              <StaggerItem
                key={service.id}
                className={`group rounded-2xl border transition-all duration-300 overflow-hidden shadow-sm hover:shadow-lg ${
                  isExpanded
                    ? "ring-2 ring-[#ED0712] border-[#ED0712] bg-white text-[#090909]"
                    : isRed
                    ? "bg-[#ED0712] text-white border-[#ED0712] hover:border-[#090909]"
                    : isDark
                    ? "bg-[#090909] text-white border-zinc-800 hover:border-[#ED0712]"
                    : "bg-white text-[#090909] border-zinc-300 hover:border-[#ED0712]"
                }`}
              >
                <div
                  onClick={() => setExpandedId(isExpanded ? null : service.id)}
                  className="p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-5">
                    <span
                      className={`font-mono font-black text-3xl sm:text-4xl ${
                        isExpanded ? "text-[#ED0712]" : isRed ? "text-white" : "text-[#ED0712]"
                      }`}
                    >
                      {service.no}
                    </span>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                            isExpanded || (!isRed && !isDark) ? "text-zinc-500" : "text-white/80"
                          }`}
                        >
                          {service.categoryLabel}
                        </span>
                        {service.popular && (
                          <span className="text-[9px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 bg-[#ED0712] text-white rounded-full">
                            POPULAR
                          </span>
                        )}
                      </div>
                      <h3 className="font-black text-xl sm:text-2xl lg:text-3xl uppercase tracking-tight font-mono">
                        {service.title}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 self-end md:self-center">
                    <span className="text-2xl sm:text-3xl font-mono" aria-hidden="true">
                      {service.icon}
                    </span>
                    <button
                      type="button"
                      id={`service-btn-${service.id}`}
                      aria-expanded={isExpanded}
                      aria-controls={`service-panel-${service.id}`}
                      aria-label={`${isExpanded ? "Collapse" : "Expand"} ${service.title} details`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedId(isExpanded ? null : service.id);
                      }}
                      className={`w-10 h-10 rounded-full border flex items-center justify-center text-sm font-black transition-transform duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED0712] ${
                        isExpanded ? "rotate-180 bg-[#ED0712] text-white border-[#ED0712]" : ""
                      } ${
                        isRed && !isExpanded
                          ? "border-white/40 text-white group-hover:bg-white group-hover:text-[#ED0712]"
                          : isDark && !isExpanded
                          ? "border-zinc-700 text-white group-hover:border-[#ED0712] group-hover:bg-[#ED0712]"
                          : !isExpanded
                          ? "border-zinc-300 text-black group-hover:border-[#ED0712] group-hover:bg-[#ED0712] group-hover:text-white"
                          : ""
                      }`}
                    >
                      <span aria-hidden="true">↓</span>
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div
                    id={`service-panel-${service.id}`}
                    role="region"
                    aria-labelledby={`service-btn-${service.id}`}
                    className="px-6 pb-7 pt-2 border-t border-zinc-200 bg-zinc-50/80 animate-fadeIn text-[#090909]"
                  >
                    <p className="text-sm font-sans text-zinc-700 mb-6 leading-relaxed max-w-3xl">
                      {service.fullDesc}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                      <div className="md:col-span-2">
                        <h4 className="text-xs font-mono font-bold text-[#ED0712] uppercase tracking-widest mb-3">
                          KEY DELIVERABLES & FEATURES
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {service.deliverables.map((d) => (
                            <div key={d} className="flex items-center gap-2 text-xs font-medium text-zinc-800">
                              <span className="text-[#ED0712] font-mono font-bold">✓</span>
                              <span>{d}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-widest mb-3">
                          TOOLS & EST. TIMELINE
                        </h4>
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {service.tools.map((tool) => (
                            <span
                              key={tool}
                              className="text-[11px] font-mono px-2.5 py-1 bg-white border border-zinc-300 rounded-md font-bold text-zinc-800"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                        <div className="text-xs font-mono font-bold text-emerald-700 bg-emerald-100/80 px-3 py-1.5 rounded-lg inline-block">
                          ⚡ {service.timeline}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-zinc-200 flex items-center justify-between">
                      <span className="text-xs font-mono text-zinc-500">
                        NEED CUSTOM SCOPE? LET&apos;S TALK.
                      </span>
                      <a
                        href="#contact"
                        onClick={(e) => handleBookService(e, service.id || service.title)}
                        aria-label={`Book ${service.title} service`}
                        className="px-6 py-2.5 bg-[#ED0712] hover:bg-[#090909] text-white text-xs font-mono font-bold uppercase tracking-wider rounded-xl transition-colors duration-200 flex items-center gap-2"
                      >
                        <span>BOOK THIS SERVICE</span>
                        <ArrowIcon />
                      </a>
                    </div>
                  </div>
                )}
              </StaggerItem>
            );
          })}
        </StaggerContainer>

        {/* 4-Step Execution Blueprint */}
        <div className="bg-[#090909] text-white p-8 rounded-2xl border border-zinc-800 shadow-xl">
          <div className="text-center mb-6">
            <span className="text-xs font-mono font-bold text-[#ED0712] uppercase tracking-widest block mb-1">
              [WORKFLOW-04] // HOW I DELIVER
            </span>
            <h3 className="text-xl sm:text-2xl font-black uppercase font-mono tracking-tight">
              4-Step Execution Blueprint
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ["01", "Inquiry & Discovery", "Understanding requirements, target goals, and scope blueprint."],
              ["02", "Architecture & Wireframes", "Designing layout systems, hardware schematics, and interactive prototypes."],
              ["03", "Development & Build", "Writing clean code, programming microcontrollers, and performing thermal/stress tests."],
              ["04", "Launch & Support", "Deploying high-speed production builds with continuous maintenance and optimization."],
            ].map(([num, title, desc]) => (
              <div key={num} className="p-5 bg-zinc-900/80 border border-zinc-800 rounded-xl flex flex-col justify-between">
                <div>
                  <span className="text-2xl font-black font-mono text-[#ED0712] block mb-2">{num}</span>
                  <h4 className="font-mono font-bold text-sm text-white uppercase tracking-wider mb-1">{title}</h4>
                  <p className="text-xs font-sans text-zinc-400 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PerspectiveSection>
  );
}

