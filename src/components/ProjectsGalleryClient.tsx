"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProjectItem } from "@/data/portfolio";

type FilterCategory = "all" | "arduino" | "web" | "app" | "hacking";

const FILTERS: { id: FilterCategory; label: string }[] = [
  { id: "all", label: "ALL WORK" },
  { id: "arduino", label: "ARDUINO & IOT" },
  { id: "web", label: "WEB" },
  { id: "app", label: "APP" },
  { id: "hacking", label: "SECURITY" },
];

function matchesFilter(project: ProjectItem, filter: FilterCategory): boolean {
  if (filter === "all") return true;
  const hay = `${project.title} ${project.tagline} ${project.summary} ${project.stack.join(" ")}`.toLowerCase();
  if (filter === "arduino") return hay.includes("arduino") || hay.includes("iot") || hay.includes("hardware");
  if (filter === "web") return hay.includes("next.js") || hay.includes("react") || hay.includes("web");
  if (filter === "app") return hay.includes("mobile") || hay.includes("flutter") || hay.includes("app");
  if (filter === "hacking") return hay.includes("security") || hay.includes("qr") || hay.includes("verification");
  return true;
}

export function ProjectsGalleryClient({ projects }: { projects: ProjectItem[] }) {
  const [filter, setFilter] = useState<FilterCategory>("all");
  const filtered = projects.filter((p) => matchesFilter(p, filter));

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full border px-4 py-2 text-xs font-extrabold tracking-widest transition-all ${
                active
                  ? "border-[#e60012] bg-[#e60012] text-white shadow-md"
                  : "border-zinc-300 bg-white text-zinc-700 hover:border-[#0a0a0a] hover:text-[#0a0a0a]"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-10 text-center text-sm text-zinc-500">
          No projects found in this category yet.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {filtered.map((project) => (
            <article
              key={project.slug}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-[#e60012] hover:shadow-lg"
            >
              <div>
                <div className="mb-4 flex h-32 flex-col items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-center">
                  <span
                    className="mb-2 inline-block h-2 w-12 rounded-full bg-[#e60012]"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-zinc-600">
                    {project.screenshotPlaceholderLabel}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="text-[#e60012]">{project.status}</span>
                  <span className="font-mono text-zinc-500">{project.year}</span>
                </div>

                <h2 className="mt-2 text-xl font-black text-[#0a0a0a]">
                  {project.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  {project.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-800"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-center gap-2 border-t border-zinc-100 pt-4">
                <Link
                  href={`/projects/${project.slug}`}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0a0a0a] px-4 py-2.5 text-xs font-extrabold tracking-wider text-white transition-colors hover:bg-[#e60012]"
                >
                  <span>CASE STUDY ↗</span>
                </Link>
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-zinc-300 px-3 py-2.5 text-xs font-bold text-zinc-700 hover:border-[#0a0a0a] hover:text-[#0a0a0a]"
                  >
                    GitHub ↗
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
