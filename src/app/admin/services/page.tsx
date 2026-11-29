"use client";

import { useState, useEffect } from "react";
import { Service, loadServices, loadServicesFromFirestore, saveServices } from "@/lib/db";

export default function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Service>>({
    no: "03",
    title: "",
    desc: "",
    deliveryTime: "1 - 2 WEEKS",
  });
  const [deliverablesInput, setDeliverablesInput] = useState("Custom Setup, Performance Audit, Live Support");
  const [techInput, setTechInput] = useState("NEXT.JS, TAILWIND, TYPESCRIPT");

  useEffect(() => {
    setServices(loadServices());
    loadServicesFromFirestore().then((list) => {
      if (list && list.length > 0) setServices(list);
    });
  }, []);

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this service offering?")) {
      const updated = services.filter((s) => s.id !== id);
      setServices(updated);
      saveServices(updated);
      setToastMessage("Service deleted.");
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const deliverablesArray = deliverablesInput
      .split(",")
      .map((d) => d.trim())
      .filter((d) => d.length > 0);
    const techArray = techInput
      .split(",")
      .map((t) => t.trim().toUpperCase())
      .filter((t) => t.length > 0);

    const serviceToSave: Service = {
      id: formData.id || "s_" + Date.now(),
      no: formData.no || "01",
      title: formData.title || "NEW SERVICE",
      desc: formData.desc || "",
      deliverables: deliverablesArray,
      tech: techArray,
      deliveryTime: formData.deliveryTime || "1 - 2 WEEKS",
      order: formData.order || services.length + 1,
    };

    let updatedList: Service[] = [];
    if (isCreating) {
      updatedList = [...services, serviceToSave];
      setToastMessage("Successfully added new Service offering!");
    } else {
      updatedList = services.map((s) => (s.id === serviceToSave.id ? serviceToSave : s));
      setToastMessage(`Successfully updated "${serviceToSave.title}"!`);
    }

    setServices(updatedList);
    saveServices(updatedList);
    setSelectedService(null);
    setIsCreating(false);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="max-w-6xl mx-auto font-mono">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-zinc-800">
        <div>
          <span className="text-xs font-bold text-[#ED0712] uppercase tracking-widest block mb-1">
            [SYS-05] // SERVICES MANAGER
          </span>
          <h1 className="text-3xl font-black uppercase text-white">
            SERVICES MANAGEMENT
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            const nextNo = `0${services.length + 1}`;
            setSelectedService(null);
            setIsCreating(true);
            setFormData({
              id: "s_" + Date.now(),
              no: nextNo,
              title: "",
              desc: "",
              deliveryTime: "1 - 2 WEEKS",
              order: services.length + 1,
            });
            setDeliverablesInput("Custom Web Setup, SEO Audit, API Integration");
            setTechInput("NEXT.JS, TAILWIND, TYPESCRIPT");
          }}
          className="px-5 py-3 bg-[#ED0712] hover:bg-[#c8050e] text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all duration-200 shadow-lg shadow-[#ED0712]/25 shrink-0 cursor-pointer"
        >
          + ADD NEW SERVICE
        </button>
      </div>

      {toastMessage && (
        <div className="p-4 mb-6 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-mono">
          ✓ {toastMessage}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {services.map((item) => (
          <div
            key={item.id}
            className="bg-[#090909] border border-zinc-800 p-6 rounded-2xl flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xl font-black text-[#ED0712]">{item.no}</span>
                <span className="text-xs font-bold text-zinc-300 bg-zinc-900 px-3 py-1 rounded border border-zinc-800">
                  {item.deliveryTime}
                </span>
              </div>
              <h3 className="text-xl font-black text-white uppercase mb-2">{item.title}</h3>
              <p className="text-xs text-zinc-400 font-sans leading-relaxed mb-4">{item.desc}</p>
              <div className="pt-3 border-t border-zinc-900 mb-4">
                <span className="text-[10px] font-bold text-zinc-500 block mb-2">
                  // DELIVERABLES
                </span>
                <ul className="space-y-1">
                  {item.deliverables.map((deliv, idx) => (
                    <li key={idx} className="text-xs text-zinc-300 flex items-center gap-2">
                      <span className="text-[#ED0712]">✓</span> {deliv}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-zinc-900">
              <button
                type="button"
                onClick={() => {
                  setSelectedService(item);
                  setIsCreating(false);
                  setFormData(item);
                  setDeliverablesInput(item.deliverables.join(", "));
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
        ))}
      </div>

      {(selectedService || isCreating) && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#090909] border border-zinc-800 p-8 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-zinc-800">
              <h2 className="text-2xl font-black uppercase text-white">
                {isCreating ? "Create New Service" : `Edit Service: ${formData.title}`}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSelectedService(null);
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
                    Service Number (e.g. 01)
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
                    Delivery Time (e.g. 1 - 3 WEEKS)
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.deliveryTime || ""}
                    onChange={(e) => setFormData({ ...formData, deliveryTime: e.target.value })}
                    className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                  Service Title
                </label>
                <input
                  type="text"
                  required
                  value={formData.title || ""}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. FULL-STACK WEB DEVELOPMENT"
                  className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                  Service Description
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
                  Deliverables List (Comma-separated)
                </label>
                <textarea
                  rows={2}
                  value={deliverablesInput}
                  onChange={(e) => setDeliverablesInput(e.target.value)}
                  placeholder="Custom Next.js App, Responsive UI, API Integration"
                  className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                  Tech Stack Badges (Comma-separated)
                </label>
                <input
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  placeholder="NEXT.JS, TAILWIND, TYPESCRIPT"
                  className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedService(null);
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
                  SAVE SERVICE ↗
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

