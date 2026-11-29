"use client";

import { useState, useEffect } from "react";
import { Skill, loadSkills, loadSkillsFromFirestore, saveSkills } from "@/lib/db";

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Skill>>({
    name: "",
    category: "Frontend",
    level: 90,
    icon: "⚡",
  });

  useEffect(() => {
    setSkills(loadSkills());
    loadSkillsFromFirestore().then((list) => {
      if (list && list.length > 0) setSkills(list);
    });
  }, []);

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this skill item?")) {
      const updated = skills.filter((s) => s.id !== id);
      setSkills(updated);
      saveSkills(updated);
      setToastMessage("Skill deleted.");
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const skillToSave: Skill = {
      id: formData.id || "sk_" + Date.now(),
      name: formData.name || "NEW SKILL",
      category: formData.category || "Frontend",
      level: Number(formData.level) || 85,
      icon: formData.icon || "⚡",
      order: formData.order || skills.length + 1,
    };

    let updatedList: Skill[] = [];
    if (isCreating) {
      updatedList = [...skills, skillToSave];
      setToastMessage("Successfully added new Skill!");
    } else {
      updatedList = skills.map((s) => (s.id === skillToSave.id ? skillToSave : s));
      setToastMessage(`Successfully updated "${skillToSave.name}"!`);
    }

    setSkills(updatedList);
    saveSkills(updatedList);
    setSelectedSkill(null);
    setIsCreating(false);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="max-w-6xl mx-auto font-mono">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-zinc-800">
        <div>
          <span className="text-xs font-bold text-[#ED0712] uppercase tracking-widest block mb-1">
            [SYS-06] // SKILLS MANAGER
          </span>
          <h1 className="text-3xl font-black uppercase text-white">
            SKILLS & TECH STACK
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedSkill(null);
            setIsCreating(true);
            setFormData({
              id: "sk_" + Date.now(),
              name: "",
              category: "Frontend",
              level: 90,
              icon: "⚡",
              order: skills.length + 1,
            });
          }}
          className="px-5 py-3 bg-[#ED0712] hover:bg-[#c8050e] text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all duration-200 shadow-lg shadow-[#ED0712]/25 shrink-0 cursor-pointer"
        >
          + ADD NEW SKILL
        </button>
      </div>

      {toastMessage && (
        <div className="p-4 mb-6 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-mono">
          ✓ {toastMessage}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
        {skills.map((item) => (
          <div
            key={item.id}
            className="bg-[#090909] border border-zinc-800 p-5 rounded-2xl flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl">{item.icon}</span>
                <span className="text-xs font-mono font-bold text-[#ED0712] bg-[#ED0712]/10 px-2.5 py-1 rounded">
                  {item.level}%
                </span>
              </div>
              <h3 className="text-base font-black text-white uppercase mb-1">{item.name}</h3>
              <span className="text-[10px] text-zinc-500 block uppercase mb-3">{item.category}</span>
              <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800 mb-4">
                <div
                  className="h-full bg-[#ED0712] rounded-full transition-all duration-500"
                  style={{ width: `${item.level}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-900">
              <button
                type="button"
                onClick={() => {
                  setSelectedSkill(item);
                  setIsCreating(false);
                  setFormData(item);
                }}
                className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-white text-xs rounded transition-colors cursor-pointer"
              >
                EDIT
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs rounded transition-colors cursor-pointer"
              >
                DELETE
              </button>
            </div>
          </div>
        ))}
      </div>

      {(selectedSkill || isCreating) && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#090909] border border-zinc-800 p-8 rounded-2xl max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-zinc-800">
              <h2 className="text-2xl font-black uppercase text-white">
                {isCreating ? "Add New Skill" : `Edit Skill: ${formData.name}`}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSelectedSkill(null);
                  setIsCreating(false);
                }}
                className="text-zinc-400 hover:text-white text-xl font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                  Skill Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name || ""}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Next.js 15 / React"
                  className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                    Icon Emoji / Symbol
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.icon || ""}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    placeholder="⚡"
                    className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category || "Frontend"}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
                  >
                    <option value="Frontend">Frontend</option>
                    <option value="Backend">Backend</option>
                    <option value="AI & Robotics">AI & Robotics</option>
                    <option value="Design & Tools">Design & Tools</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-zinc-400 uppercase">
                    Proficiency Level (%)
                  </label>
                  <span className="text-xs font-bold text-[#ED0712]">{formData.level}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={formData.level || 90}
                  onChange={(e) => setFormData({ ...formData, level: Number(e.target.value) })}
                  className="w-full accent-[#ED0712] bg-zinc-900 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSkill(null);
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
                  SAVE SKILL ↗
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

