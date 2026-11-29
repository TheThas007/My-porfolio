"use client";

import Link from "next/link";

export default function AdminDashboardPage() {
  return (
    <div className="max-w-6xl mx-auto font-mono">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-zinc-800">
        <div>
          <span className="text-xs font-bold text-[#ED0712] uppercase tracking-widest block mb-1">
            [SYS-01] // OVERVIEW DASHBOARD
          </span>
          <h1 className="text-3xl sm:text-4xl font-black uppercase text-white tracking-tight">
            PORTFOLIO CONTROL CENTER
          </h1>
        </div>
        <Link
          href="/"
          target="_blank"
          className="px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white text-xs font-bold uppercase rounded-xl transition-colors inline-flex items-center gap-2 shrink-0"
        >
          <span>VIEW LIVE WEBSITE</span>
          <span>↗</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <div className="bg-[#090909] border border-zinc-800 p-6 rounded-2xl">
          <span className="text-xs text-zinc-500 uppercase block mb-1">
            FEATURED PROJECTS
          </span>
          <span className="text-3xl font-black text-white">06</span>
          <span className="text-[10px] text-emerald-400 block mt-2">
            ● LIVE ON WEBSITE
          </span>
        </div>
        <div className="bg-[#090909] border border-zinc-800 p-6 rounded-2xl">
          <span className="text-xs text-zinc-500 uppercase block mb-1">
            ACTIVE SERVICES
          </span>
          <span className="text-3xl font-black text-white">04</span>
          <span className="text-[10px] text-emerald-400 block mt-2">
            ● AVAILABLE FOR BOOKING
          </span>
        </div>
        <div className="bg-[#090909] border border-zinc-800 p-6 rounded-2xl">
          <span className="text-xs text-zinc-500 uppercase block mb-1">
            TECH STACK SKILLS
          </span>
          <span className="text-3xl font-black text-white">16+</span>
          <span className="text-[10px] text-zinc-400 block mt-2">
            UPDATED REAL-TIME
          </span>
        </div>
        <div className="bg-[#090909] border border-zinc-800 p-6 rounded-2xl">
          <span className="text-xs text-zinc-500 uppercase block mb-1">
            WHATSAPP INQUIRIES
          </span>
          <span className="text-3xl font-black text-[#ED0712]">+94 76 484 7081</span>
          <span className="text-[10px] text-emerald-400 block mt-2">
            ● DIRECT FORWARDING ACTIVE
          </span>
        </div>
      </div>

      <h2 className="text-xl font-black uppercase text-white mb-4">
        Content Management Quick Action Tiles
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link
          href="/admin/projects"
          className="bg-[#090909] border border-zinc-800 hover:border-[#ED0712] p-6 rounded-2xl transition-all duration-300 group hover:-translate-y-1"
        >
          <div className="text-3xl mb-3">🚀</div>
          <h3 className="text-lg font-black uppercase text-white group-hover:text-[#ED0712] transition-colors mb-2">
            Manage Projects ↗
          </h3>
          <p className="text-xs text-zinc-400 font-sans leading-relaxed">
            Add new projects, update live demo links, upload image URLs with live thumbnails, and reorder grid cards.
          </p>
        </Link>

        <Link
          href="/admin/journey"
          className="bg-[#090909] border border-zinc-800 hover:border-[#ED0712] p-6 rounded-2xl transition-all duration-300 group hover:-translate-y-1"
        >
          <div className="text-3xl mb-3">🖼️</div>
          <h3 className="text-lg font-black uppercase text-white group-hover:text-[#ED0712] transition-colors mb-2">
            MY TECH JOURNEY Images ↗
          </h3>
          <p className="text-xs text-zinc-400 font-sans leading-relaxed">
            Update competition photos, robotics hardware builds, hackathons, and square slide captions.
          </p>
        </Link>

        <Link
          href="/admin/services"
          className="bg-[#090909] border border-zinc-800 hover:border-[#ED0712] p-6 rounded-2xl transition-all duration-300 group hover:-translate-y-1"
        >
          <div className="text-3xl mb-3">🛠️</div>
          <h3 className="text-lg font-black uppercase text-white group-hover:text-[#ED0712] transition-colors mb-2">
            Manage Services ↗
          </h3>
          <p className="text-xs text-zinc-400 font-sans leading-relaxed">
            Edit service offerings, deliverables lists, tech badges, and estimated delivery timelines.
          </p>
        </Link>

        <Link
          href="/admin/skills"
          className="bg-[#090909] border border-zinc-800 hover:border-[#ED0712] p-6 rounded-2xl transition-all duration-300 group hover:-translate-y-1"
        >
          <div className="text-3xl mb-3">⚡</div>
          <h3 className="text-lg font-black uppercase text-white group-hover:text-[#ED0712] transition-colors mb-2">
            Skills & Stack ↗
          </h3>
          <p className="text-xs text-zinc-400 font-sans leading-relaxed">
            Update skill proficiency percentages, add new tech stack items, and organize categories.
          </p>
        </Link>

        <Link
          href="/admin/settings"
          className="bg-[#090909] border border-zinc-800 hover:border-[#ED0712] p-6 rounded-2xl transition-all duration-300 group hover:-translate-y-1 lg:col-span-2"
        >
          <div className="text-3xl mb-3">⚙️</div>
          <h3 className="text-lg font-black uppercase text-white group-hover:text-[#ED0712] transition-colors mb-2">
            Contact Details & Social Links Settings ↗
          </h3>
          <p className="text-xs text-zinc-400 font-sans leading-relaxed">
            Update Email (thasmilan0@gmail.com), Phone (+94 76 484 7081), WhatsApp URL, Instagram, GitHub (@TheThas007), LinkedIn, and Hero Headlines.
          </p>
        </Link>
      </div>
    </div>
  );
}

