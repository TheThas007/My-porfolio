"use client";

import { useEffect, useState } from "react";
import PerspectiveSection from "@/components/PerspectiveSection";
import ScrollReveal, { StaggerContainer, StaggerItem } from "@/components/motion/ScrollReveal";
import { Project, defaultProjects, loadProjects, loadProjectsFromFirestore } from "@/lib/db";
import { scrollToSection } from "@/lib/scroll";

const categories = ["ALL", "WEB", "AI", "ROBOTICS", "DESIGN"];

export default function ProjectsSection() {
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [projects, setProjects] = useState<Project[]>(defaultProjects);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    setProjects(loadProjects());
    loadProjectsFromFirestore().then((loaded) => {
      if (loaded && loaded.length > 0) setProjects(loaded);
    });
  }, []);

  const filtered = projects.filter(
    (p) => selectedCategory === "ALL" || p.category === selectedCategory
  );

  // If a category is selected, feature the top project of that category; otherwise use the first project
  const featured = (selectedCategory === "ALL" ? projects[0] : filtered[0]) || projects[0] || defaultProjects[0];

  // Exclude the featured project from the list below so it is NEVER duplicated
  const displayList = selectedCategory === "ALL" 
    ? projects.slice(1) 
    : filtered.filter((p) => p.id !== featured.id);

  const visibleProjects = showAll ? displayList : displayList.slice(0, 4);

  const handleLinkClick = (e: React.MouseEvent, url?: string) => {
    if (!url || url === "#contact" || url === "#" || url.startsWith("#")) {
      e.preventDefault();
      scrollToSection("#contact");
    }
  };

  const isRealDemoUrl = (url?: string) => {
    return Boolean(url && url !== "#contact" && url !== "#" && !url.startsWith("#"));
  };

  const isSpecificRepo = (url?: string) => {
    return Boolean(url && url.startsWith("https://github.com/TheThas007/") && url.length > 29);
  };

  return (
    <PerspectiveSection id="work" className="projects-section bg-[#f8f7f5] text-[#090909] py-12 sm:py-16 relative overflow-hidden">
      <div className="shell max-w-[1600px] mx-auto px-4 sm:px-6">
        {/* Featured Hero Box */}
        {featured && (
          <ScrollReveal variant="fadeUp" delay={0}>
            <div className="bg-white border border-zinc-300 rounded-xl p-6 sm:p-8 shadow-sm mb-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-4 flex flex-col justify-between h-full py-2">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#ED0712] uppercase tracking-widest mb-3">
                    <span className="w-2 h-2 bg-[#ED0712] inline-block" aria-hidden="true" />
                    <span>PROJECT ARCHIVE</span>
                  </div>
                  <h2 className="font-black text-3xl sm:text-4xl lg:text-[2.2rem] xl:text-[2.75rem] 2xl:text-5xl uppercase tracking-tighter leading-[0.9] font-mono mb-4 text-[#090909] break-words">
                    FEATURED
                    <br />
                    PROJECTS
                  </h2>
                  <p className="text-zinc-600 text-xs sm:text-sm font-sans leading-relaxed max-w-md mb-6 font-medium">
                    A selection of impactful builds across robotics, web, and intelligent systems — crafted with purpose.
                  </p>
                </div>

                <div className="flex items-center gap-4 pt-4 border-t border-zinc-200">
                  <span className="font-mono text-xs font-black text-[#ED0712] uppercase tracking-wider">
                    {String(projects.length).padStart(2, "0")} SELECTED PROJECTS ARCHIVED
                  </span>
                  <a
                    href="#contact"
                    onClick={(e) => handleLinkClick(e, "#contact")}
                    className="w-10 h-10 rounded-full border border-[#ED0712] flex items-center justify-center text-[#ED0712] hover:bg-[#ED0712] hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED0712]"
                    aria-label="Contact for project inquiries"
                  >
                    <span className="text-base font-bold" aria-hidden="true">→</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-4 flex items-center justify-center">
                <div className="w-full h-[280px] sm:h-[320px] bg-[#060606] rounded-xl overflow-hidden border border-zinc-800 relative group shadow-xl flex items-center justify-center p-3">
                  <img
                    src={featured.imageSrc}
                    alt={featured.name}
                    loading="lazy"
                    className="w-full h-full object-cover rounded-lg filter contrast-105 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col justify-between h-full py-2">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-mono font-black text-2xl text-[#ED0712]">{featured.no}</span>
                    <span className="h-[1.5px] w-8 bg-[#ED0712]" aria-hidden="true" />
                    <span className="text-[11px] font-mono font-bold text-zinc-500 uppercase ml-auto">
                      {featured.category}
                    </span>
                  </div>
                  <h3 className="font-black text-3xl sm:text-4xl uppercase tracking-tight font-mono text-[#090909] leading-tight mb-3">
                    {featured.name}
                  </h3>
                  <p className="text-zinc-600 text-xs sm:text-sm font-sans leading-relaxed mb-6">
                    {featured.desc}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-8">
                    {featured.tech.map((t) => (
                      <span
                        key={t}
                        className="text-[11px] font-mono font-bold px-3 py-1 bg-zinc-100 border border-zinc-300 text-zinc-800 rounded-md"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {isRealDemoUrl(featured.liveUrl) ? (
                    <a
                      href={featured.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-6 py-3 bg-[#ED0712] hover:bg-[#c8050e] text-white font-mono text-xs font-extrabold uppercase tracking-wider rounded-md transition-colors duration-200 flex items-center gap-2 shadow-md shadow-[#ED0712]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED0712]"
                    >
                      <span>LIVE DEMO</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <a
                      href="#contact"
                      onClick={(e) => handleLinkClick(e, "#contact")}
                      className="px-6 py-3 bg-[#ED0712] hover:bg-[#c8050e] text-white font-mono text-xs font-extrabold uppercase tracking-wider rounded-md transition-colors duration-200 flex items-center gap-2 shadow-md shadow-[#ED0712]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED0712]"
                    >
                      <span>REQUEST DEMO</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}

                  <a
                    href={featured.githubUrl || "https://github.com/TheThas007"}
                    target="_blank"
                    rel="noreferrer"
                    className="px-6 py-3 bg-white hover:bg-zinc-100 text-[#090909] border border-zinc-400 font-mono text-xs font-extrabold uppercase tracking-wider rounded-md transition-colors duration-200 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
                  >
                    <span>{isSpecificRepo(featured.githubUrl) ? "GITHUB REPO" : "GITHUB PROFILE"}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </div>
          </ScrollReveal>
        )}

        {/* Filter Bar with Accessible Tabs and Controls */}
        <ScrollReveal variant="fadeUp" delay={0.08}>
          <div className="bg-white border-y border-zinc-300 py-3.5 px-4 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-lg shadow-sm">
            <div
              role="tablist"
              aria-label="Project category filters"
              className="flex flex-wrap items-center gap-4 sm:gap-7 font-mono text-xs uppercase font-extrabold tracking-wider"
            >
              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                const count = cat === "ALL" ? projects.length : projects.filter((p) => p.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setShowAll(false);
                    }}
                    className={`relative py-1.5 px-1 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED0712] rounded ${
                      isActive ? "text-[#ED0712]" : "text-zinc-600 hover:text-black"
                    }`}
                  >
                    <span>{cat}</span>
                    <span className="ml-1.5 text-[10px] opacity-70">({count})</span>
                    {isActive && <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#ED0712]" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            <div
              role="radiogroup"
              aria-label="Project display layout"
              className="flex items-center gap-2 border-l border-zinc-300 pl-4"
            >
              <button
                type="button"
                role="radio"
                aria-checked={viewMode === "grid"}
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED0712] ${
                  viewMode === "grid" ? "bg-zinc-200 text-[#ED0712]" : "text-zinc-500 hover:text-black"
                }`}
                title="Grid View"
                aria-label="Grid View"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 4h7v7H4V4zm9 0h7v7h-7V4zm-9 9h7v7H4v-7zm9 0h7v7h-7v-7z" />
                </svg>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={viewMode === "list"}
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED0712] ${
                  viewMode === "list" ? "bg-zinc-200 text-[#ED0712]" : "text-zinc-500 hover:text-black"
                }`}
                title="List View"
                aria-label="List View"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 6h16v2H4V6zm0 5h16v2H4v-2zm0 5h16v2H4v-2z" />
                </svg>
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* Empty State */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-zinc-300 rounded-xl p-12 text-center text-zinc-500 font-mono text-sm mb-12 shadow-sm">
            No projects found under category &ldquo;{selectedCategory}&rdquo;.
          </div>
        ) : displayList.length === 0 ? (
          <div className="bg-white/60 border border-zinc-200 rounded-xl p-8 text-center text-zinc-500 font-mono text-xs mb-12">
            Showing featured {selectedCategory} build above. More project case studies in this category are being archived.
          </div>
        ) : (
          /* Project Cards Grid */
          <StaggerContainer
            className={`grid gap-6 mb-12 ${viewMode === "grid" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"}`}
          >
            {visibleProjects.map((p) => (
              <StaggerItem
                key={p.id}
                className="bg-white border border-zinc-300 rounded-xl p-5 sm:p-6 shadow-sm hover:shadow-lg transition-all duration-300 group flex flex-col sm:flex-row gap-6 items-stretch"
              >
                <div className="w-full sm:w-1/2 h-[200px] sm:h-auto min-h-[180px] bg-[#060606] rounded-lg overflow-hidden border border-zinc-200 relative shrink-0">
                  <img
                    src={p.imageSrc}
                    alt={p.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="w-full sm:w-1/2 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-xl text-[#ED0712]">{p.no}</span>
                        <span className="h-[1.5px] w-6 bg-[#ED0712]" aria-hidden="true" />
                      </div>
                      <span className="text-[11px] font-mono font-extrabold text-[#ED0712] uppercase tracking-wider">
                        {p.category}
                      </span>
                    </div>
                    <h3 className="font-black text-2xl sm:text-3xl uppercase tracking-tight font-mono text-[#090909] leading-tight mb-2">
                      {p.name}
                    </h3>
                    <p className="text-zinc-600 text-xs font-sans leading-relaxed mb-4 line-clamp-3">
                      {p.desc}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 pt-3 border-t border-zinc-100">
                    <div className="flex flex-wrap gap-1.5">
                      {p.tech.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] font-mono font-bold px-2 py-0.5 bg-zinc-100 border border-zinc-300 text-zinc-800 rounded"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      {isRealDemoUrl(p.liveUrl) ? (
                        <a
                          href={p.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2 bg-[#ED0712] hover:bg-black text-white text-[11px] font-mono font-black uppercase rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED0712]"
                        >
                          LIVE DEMO ↗
                        </a>
                      ) : (
                        <a
                          href="#contact"
                          onClick={(e) => handleLinkClick(e, "#contact")}
                          className="px-4 py-2 bg-[#ED0712] hover:bg-black text-white text-[11px] font-mono font-black uppercase rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED0712]"
                        >
                          REQUEST DEMO ↗
                        </a>
                      )}

                      <a
                        href={p.githubUrl || "https://github.com/TheThas007"}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2 border border-zinc-300 hover:bg-zinc-100 text-zinc-900 text-[11px] font-mono font-black uppercase rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
                      >
                        {isSpecificRepo(p.githubUrl) ? "GITHUB REPO ↗" : "GITHUB PROFILE ↗"}
                      </a>
                    </div>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}

        {displayList.length > 4 && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              className="px-8 py-3.5 bg-zinc-900 hover:bg-black text-white font-mono text-xs font-black uppercase tracking-widest rounded-full transition-colors duration-200 border border-zinc-800 shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED0712]"
            >
              {showAll ? "SHOW LESS" : `VIEW ALL (${displayList.length}) PROJECTS`}
            </button>
          </div>
        )}
      </div>
    </PerspectiveSection>
  );
}
