import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProjectBySlug, PROJECTS } from "@/data/portfolio";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { DriveReturnBar } from "@/components/DriveReturnBar";

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return { title: "Project Not Found" };
  }
  return {
    title: project.title,
    description: project.tagline,
  };
}

async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <article className="space-y-8 rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-10">
      <header className="space-y-4 border-b border-black/10 pb-6">
        <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500">
          <span className="rounded-full bg-[#e60012] px-3 py-1 font-bold uppercase tracking-wider text-white">
            {project.status}
          </span>
          <span className="font-mono font-semibold text-[#0a0a0a]">{project.year}</span>
          <span>·</span>
          <span className="font-medium text-neutral-700">{project.role}</span>
        </div>

        <h1 className="text-3xl font-black uppercase tracking-tight text-[#0a0a0a] sm:text-5xl">
          {project.title}
        </h1>
        <p className="text-lg text-neutral-600">{project.tagline}</p>

        <div className="flex flex-wrap gap-2 pt-1">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-black/10 bg-neutral-100 px-3 py-1 text-xs font-semibold text-[#0a0a0a]"
            >
              {tech}
            </span>
          ))}
        </div>
      </header>

      <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-[#e60012]/35 bg-neutral-50 p-8 text-center">
        <p className="text-sm font-bold uppercase tracking-wider text-[#e60012]">
          {project.screenshotPlaceholderLabel}
        </p>
        <p className="mt-2 max-w-md text-xs text-neutral-500">
          Drop real project screenshots into{" "}
          <code className="rounded bg-black/5 px-1.5 py-0.5 text-[#0a0a0a]">public/images/</code>{" "}
          and wire them in{" "}
          <code className="rounded bg-black/5 px-1.5 py-0.5 text-[#0a0a0a]">
            src/data/portfolio.ts
          </code>
          .
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-black uppercase tracking-tight text-[#0a0a0a]">Overview</h2>
        <p className="leading-relaxed text-neutral-700">{project.summary}</p>
      </section>

      <div className="grid gap-6 sm:grid-cols-2">
        <section className="rounded-2xl border border-black/10 bg-neutral-50 p-5">
          <h2 className="text-base font-black uppercase tracking-tight text-[#e60012]">
            Challenge
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-700">
            {project.challenge}
          </p>
        </section>
        <section className="rounded-2xl border border-black/10 bg-neutral-50 p-5">
          <h2 className="text-base font-black uppercase tracking-tight text-[#0a0a0a]">
            Approach &amp; Solution
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-700">
            {project.solution}
          </p>
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-black uppercase tracking-tight text-[#0a0a0a]">
          Highlights &amp; Outcomes
        </h2>
        <ul className="space-y-2 text-sm text-neutral-700">
          {project.impact.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span
                className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#e60012]"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <footer className="border-t border-black/10 pt-6">
        {project.liveUrl || project.repoUrl ? (
          <div className="flex flex-wrap gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[#e60012] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#c80010]"
              >
                Visit Live Site ↗
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-black/15 bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0a0a0a] transition hover:border-[#0a0a0a] hover:bg-neutral-50"
              >
                View Repository ↗
              </a>
            )}
          </div>
        ) : (
          <p className="text-xs text-neutral-500">
            Verified live demo and repository links are not yet configured for this project. Add{" "}
            <code className="rounded bg-black/5 px-1.5 py-0.5 text-[#0a0a0a]">liveUrl</code> or{" "}
            <code className="rounded bg-black/5 px-1.5 py-0.5 text-[#0a0a0a]">repoUrl</code> in{" "}
            <code className="rounded bg-black/5 px-1.5 py-0.5 text-[#0a0a0a]">
              src/data/portfolio.ts
            </code>{" "}
            when ready.
          </p>
        )}
      </footer>
    </article>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <SiteHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-16 pt-24 sm:px-6 sm:pt-28">
        <DriveReturnBar currentStopId="projects" />

        <div className="mb-6">
          <Link
            href="/projects"
            className="text-xs font-bold uppercase tracking-wider text-[#e60012] transition hover:text-[#0a0a0a]"
          >
            ← Back to all work
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="rounded-3xl border border-black/10 bg-neutral-50 p-10 text-sm text-neutral-500">
              Loading case study…
            </div>
          }
        >
          <ProjectDetailContent params={params} />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}
