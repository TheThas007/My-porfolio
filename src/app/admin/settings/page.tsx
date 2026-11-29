"use client";

import { useState, useEffect } from "react";
import { Settings, loadSettings, loadSettingsFromFirestore, saveSettings } from "@/lib/db";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>(loadSettings());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setSettings(loadSettings());
    loadSettingsFromFirestore().then((loaded) => {
      if (loaded) setSettings(loaded);
    });
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettings(settings);
    setToastMessage("Site Settings, Hero/About Images & Contact Info updated successfully!");
    setTimeout(() => setToastMessage(null), 3500);
  };

  return (
    <div className="max-w-4xl mx-auto font-mono">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-zinc-800">
        <div>
          <span className="text-xs font-bold text-[#ED0712] uppercase tracking-widest block mb-1">
            [SYS-04] // GLOBAL CONFIGURATION
          </span>
          <h1 className="text-3xl font-black uppercase text-white tracking-tight">
            SITE SETTINGS & PORTRAIT IMAGES
          </h1>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 mb-6 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-mono">
          ✓ {toastMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-8">
        <div className="bg-[#090909] border border-zinc-800 rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-black uppercase text-white mb-6 pb-3 border-b border-zinc-800 flex items-center justify-between">
            <span>Hero & About Portrait Images</span>
            <span className="text-xs text-[#ED0712]">LIVE URL PREVIEWS ACTIVE</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">
                Hero Section Portrait Image URL
              </label>
              <input
                type="text"
                required
                value={settings.heroPersonImage || "/hero-person.png"}
                onChange={(e) => setSettings({ ...settings, heroPersonImage: e.target.value })}
                placeholder="/hero-person.png or https://domain.com/hero.png"
                className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white mb-3"
              />
              <div className="w-full h-52 bg-black rounded-xl overflow-hidden border border-zinc-800 relative">
                <img
                  src={settings.heroPersonImage || "/hero-person.png"}
                  alt="Hero Person Preview"
                  className="w-full h-full object-contain bg-bottom"
                  onError={(e: any) => {
                    e.target.src = "/hero-person.png";
                  }}
                />
                <span className="absolute bottom-2 left-2 text-[9px] font-mono bg-black/80 text-emerald-400 px-2 py-0.5 rounded">
                  ✓ Hero Image Live Preview
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">
                About Section Portrait Image URL
              </label>
              <input
                type="text"
                required
                value={settings.aboutPersonImage || "/about-person.png"}
                onChange={(e) => setSettings({ ...settings, aboutPersonImage: e.target.value })}
                placeholder="/about-person.png or https://domain.com/about.png"
                className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white mb-3"
              />
              <div className="w-full h-52 bg-black rounded-xl overflow-hidden border border-zinc-800 relative">
                <img
                  src={settings.aboutPersonImage || "/about-person.png"}
                  alt="About Person Preview"
                  className="w-full h-full object-contain bg-bottom"
                  onError={(e: any) => {
                    e.target.src = "/about-person.png";
                  }}
                />
                <span className="absolute bottom-2 left-2 text-[9px] font-mono bg-black/80 text-emerald-400 px-2 py-0.5 rounded">
                  ✓ About Image Live Preview
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#090909] border border-zinc-800 rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-black uppercase text-white mb-6 pb-3 border-b border-zinc-800 flex items-center justify-between">
            <span>Contact Details & Social Profiles</span>
            <span className="text-xs text-[#ED0712]">DIRECT WHATSAPP FORWARDING ACTIVE</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">
                Direct Email Address
              </label>
              <input
                type="email"
                required
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">
                Phone Number (Display)
              </label>
              <input
                type="text"
                required
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">
                WhatsApp Raw Number (e.g. 94764847081)
              </label>
              <input
                type="text"
                required
                value={settings.whatsappNumber}
                onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">
                Location Text
              </label>
              <input
                type="text"
                required
                value={settings.location}
                onChange={(e) => setSettings({ ...settings, location: e.target.value })}
                className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">
                Instagram Profile URL
              </label>
              <input
                type="url"
                required
                value={settings.instagramUrl}
                onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
                className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">
                GitHub Profile URL
              </label>
              <input
                type="url"
                required
                value={settings.githubUrl}
                onChange={(e) => setSettings({ ...settings, githubUrl: e.target.value })}
                className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">
                LinkedIn Profile URL
              </label>
              <input
                type="url"
                required
                value={settings.linkedinUrl}
                onChange={(e) => setSettings({ ...settings, linkedinUrl: e.target.value })}
                className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
              />
            </div>
          </div>
        </div>

        <div className="bg-[#090909] border border-zinc-800 rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-black uppercase text-white mb-6 pb-3 border-b border-zinc-800">
            About Bio & Live Status
          </h2>

          <div className="flex flex-col gap-5">
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">
                Live Status Text
              </label>
              <input
                type="text"
                required
                value={settings.aboutStatus}
                onChange={(e) => setSettings({ ...settings, aboutStatus: e.target.value })}
                className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1.5">
                About Bio Text
              </label>
              <textarea
                rows={4}
                required
                value={settings.aboutBio}
                onChange={(e) => setSettings({ ...settings, aboutBio: e.target.value })}
                className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-8 py-4 bg-[#ED0712] hover:bg-[#c8050e] text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all duration-200 shadow-xl shadow-[#ED0712]/25 cursor-pointer"
          >
            SAVE GLOBAL SETTINGS ↗
          </button>
        </div>
      </form>
    </div>
  );
}

