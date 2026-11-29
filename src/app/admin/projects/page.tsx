"use client";

import { useState, useEffect } from "react";
import { Project, loadProjects, loadProjectsFromFirestore, saveProjects } from "@/lib/db";

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Project>>({
    no: "07",
    name: "",
    category: "WEB",
    desc: "",
    tech: ["REACT", "TAILWIND"],
    imageSrc: "/project-smart.png",
    liveUrl: "#contact",
    githubUrl: "https://github.com/TheThas007",
  });
  const [techInput, setTechInput] = useState("REACT, NEXT.JS, TAILWIND");

  useEffect(() => {
    setProjects(loadProjects());
    loadProjectsFromFirestore().then((list) => {
      if (list && list.length > 0) setProjects(list);
    });
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this project?")) {
      const updated = projects.filter((p) => p.id !== id);
      setProjects(updated);
      const res = await saveProjects(updated);
      setToastMessage(
        res.synced
          ? "Project deleted & synced to Firebase!"
          : `Project deleted locally (Firebase sync: ${res.error})`
      );
      setTimeout(() => setToastMessage(null), 4000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const techArray = techInput
      .split(",")
      .map((t) => t.trim().toUpperCase())
      .filter((t) => t.length > 0);

    const projectToSave: Project = {
      id: formData.id || "p_" + Date.now(),
      no: formData.no || "01",
      name: formData.name || "UNNAMED PROJECT",
      category: formData.category || "WEB",
      desc: formData.desc || "",
      tech: techArray,
      imageSrc: formData.imageSrc || "/project-smart.png",
      liveUrl: formData.liveUrl || "#contact",
      githubUrl: formData.githubUrl || "https://github.com/TheThas007",
      order: formData.order || projects.length + 1,
    };

    let updatedList: Project[] = [];
    if (isCreating) {
      updatedList = [...projects, projectToSave];
    } else {
      updatedList = projects.map((p) => (p.id === projectToSave.id ? projectToSave : p));
    }

    setProjects(updatedList);
    setSelectedProject(null);
    setIsCreating(false);

    const res = await saveProjects(updatedList);
    if (isCreating) {
      setToastMessage(
        res.synced
          ? "Added & synced new Project to Firebase!"
          : `Added locally (Firebase sync: ${res.error})`
      );
    } else {
      setToastMessage(
        res.synced
          ? `Updated & synced "${projectToSave.name}" to Firebase!`
          : `Updated "${projectToSave.name}" locally (Firebase sync: ${res.error})`
      );
    }
    setTimeout(() => setToastMessage(null), 4500);
  };

  return (
    <div className="max-w-6xl mx-auto font-mono">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-zinc-800">
        <div>
          <span className="text-xs font-bold text-[#ED0712] uppercase tracking-widest block mb-1">
            [SYS-02] // CONTENT MANAGER
          </span>
          <h1 className="text-3xl font-black uppercase text-white tracking-tight">
            PROJECTS MANAGEMENT
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            const nextNo = `0${projects.length + 1}`;
            setSelectedProject(null);
            setIsCreating(true);
            setFormData({
              id: "p_" + Date.now(),
              no: nextNo,
              name: "",
              category: "WEB",
              desc: "",
              tech: ["REACT", "NEXT.JS"],
              imageSrc: "/project-smart.png",
              liveUrl: "#contact",
              githubUrl: "https://github.com/TheThas007",
              order: projects.length + 1,
            });
            setTechInput("REACT, NEXT.JS, TAILWIND");
          }}
          className="px-5 py-3 bg-[#ED0712] hover:bg-[#c8050e] text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all duration-200 shadow-lg shadow-[#ED0712]/25 shrink-0 cursor-pointer"
        >
          + ADD NEW PROJECT
        </button>
      </div>

      {toastMessage && (
        <div className="p-4 mb-6 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-mono">
          ✓ {toastMessage}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {projects.map((item) => (
          <div
            key={item.id}
            className="bg-[#090909] border border-zinc-800 rounded-2xl p-6 flex flex-col justify-between group hover:border-zinc-700 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-black text-xl text-[#ED0712]">{item.no}</span>
                  <span className="h-[1.5px] w-6 bg-[#ED0712]" />
                  <span className="text-xs font-extrabold text-white uppercase">{item.name}</span>
                </div>
                <span className="text-[10px] font-mono text-[#ED0712] border border-[#ED0712]/30 px-2 py-0.5 rounded uppercase">
                  {item.category}
                </span>
              </div>

              <div className="w-full h-44 bg-black rounded-xl overflow-hidden border border-zinc-800 relative mb-4">
                <img
                  src={item.imageSrc}
                  alt={item.name}
                  className="w-full h-full object-cover"
                  onError={(e: any) => {
                    e.target.src = "/project-smart.png";
                  }}
                />
              </div>

              <p className="text-zinc-400 text-xs font-sans leading-relaxed mb-4 line-clamp-2">
                {item.desc}
              </p>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {item.tech.map((t) => (
                  <span
                    key={t}
                    className="text-[10px] font-mono px-2 py-0.5 bg-zinc-900 border border-zinc-800 text-zinc-300 rounded"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-zinc-900">
              <div className="flex items-center gap-2">
                <a
                  href={item.liveUrl || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-[#ED0712] font-bold hover:underline"
                >
                  LIVE DEMO ↗
                </a>
                <span className="text-zinc-600">•</span>
                <a
                  href={item.githubUrl || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-zinc-400 hover:text-white"
                >
                  GITHUB ↗
                </a>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProject(item);
                    setIsCreating(false);
                    setFormData(item);
                    setTechInput(item.tech.join(", "));
                  }}
                  className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white text-xs rounded-lg transition-colors cursor-pointer"
                >
                  EDIT
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs rounded-lg transition-colors cursor-pointer"
                >
                  DELETE
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {(selectedProject || isCreating) && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#090909] border border-zinc-800 p-8 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-zinc-800">
              <h2 className="text-2xl font-black uppercase text-white">
                {isCreating ? "Create New Project" : `Edit Project: ${formData.name}`}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSelectedProject(null);
                  setIsCreating(false);
                }}
                className="text-zinc-400 hover:text-white text-xl font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                    Project Number (e.g. 01)
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.no || ""}
                    onChange={(e) => setFormData({ ...formData, no: e.target.value })}
                    className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category || "WEB"}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
                  >
                    <option value="WEB">WEB</option>
                    <option value="AI">AI</option>
                    <option value="ROBOTICS">ROBOTICS</option>
                    <option value="DESIGN">DESIGN</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                  Project Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name || ""}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. SMART VOICE LEARNING BOX"
                  className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                  Image URL (With Live Preview)
                </label>
                <input
                  type="text"
                  required
                  value={formData.imageSrc || ""}
                  onChange={(e) => setFormData({ ...formData, imageSrc: e.target.value })}
                  placeholder="/project-smart.png or https://domain.com/image.jpg"
                  className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white mb-2"
                />
                {formData.imageSrc && (
                  <div className="w-full h-36 bg-black rounded-xl overflow-hidden border border-zinc-800 relative">
                    <img
                      src={formData.imageSrc}
                      alt="Live Preview"
                      className="w-full h-full object-cover"
                      onError={(e: any) => {
                        e.target.src = "/project-smart.png";
                      }}
                    />
                    <span className="absolute bottom-2 left-2 text-[9px] font-mono bg-black/80 text-emerald-400 px-2 py-0.5 rounded">
                      ✓ Live URL Preview Active
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                  Project Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.desc || ""}
                  onChange={(e) => setFormData({ ...formData, desc: e.target.value })}
                  className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                  Tech Badges (Comma-separated)
                </label>
                <input
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  placeholder="REACT, NODE.JS, MONGODB"
                  className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                    Live Demo Link URL
                  </label>
                  <input
                    type="text"
                    value={formData.liveUrl || ""}
                    onChange={(e) => setFormData({ ...formData, liveUrl: e.target.value })}
                    placeholder="#contact or https://demo.com"
                    className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                    GitHub Link URL
                  </label>
                  <input
                    type="text"
                    value={formData.githubUrl || ""}
                    onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                    placeholder="https://github.com/TheThas007"
                    className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProject(null);
                    setIsCreating(false);
                  }}
                  className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold uppercase rounded-xl transition-colors cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#ED0712] hover:bg-[#c8050e] text-white text-xs font-black uppercase rounded-xl transition-colors shadow-lg shadow-[#ED0712]/20 cursor-pointer"
                >
                  SAVE CHANGES ↗
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

