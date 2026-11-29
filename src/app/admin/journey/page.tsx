"use client";

import { useState, useEffect } from "react";
import { JourneyDeck, loadJourneyDecks, loadJourneyDecksFromFirestore, saveJourneyDecks } from "@/lib/db";

export default function AdminJourneyPage() {
  const [decks, setDecks] = useState<JourneyDeck[]>([]);
  const [selectedDeck, setSelectedDeck] = useState<JourneyDeck | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [newImageSrc, setNewImageSrc] = useState("");
  const [newImageCaption, setNewImageCaption] = useState("");

  useEffect(() => {
    setDecks(loadJourneyDecks());
    loadJourneyDecksFromFirestore().then((list) => {
      if (list && list.length > 0) setDecks(list);
    });
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeck) return;

    const updatedList = decks.map((d) => (d.id === selectedDeck.id ? selectedDeck : d));
    setDecks(updatedList);
    saveJourneyDecks(updatedList);
    setToastMessage(`Successfully updated "${selectedDeck.title}" images!`);
    setSelectedDeck(null);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="max-w-6xl mx-auto font-mono">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-zinc-800">
        <div>
          <span className="text-xs font-bold text-[#ED0712] uppercase tracking-widest block mb-1">
            [SYS-03] // JOURNEY GALLERIES
          </span>
          <h1 className="text-3xl font-black uppercase text-white tracking-tight">
            MY TECH JOURNEY IMAGE MANAGER
          </h1>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 mb-6 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-mono">
          ✓ {toastMessage}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {decks.map((deck) => (
          <div
            key={deck.id}
            className="bg-[#090909] border border-zinc-800 rounded-2xl p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-mono font-bold uppercase mb-4 pb-3 border-b border-zinc-800">
                <span className="text-[#ED0712]">{deck.tag}</span>
                <span className="bg-zinc-900 text-zinc-300 px-3 py-1 rounded-full text-[10px] border border-zinc-800">
                  {deck.year}
                </span>
              </div>
              <h3 className="font-mono font-black text-xl text-white uppercase mb-2">{deck.title}</h3>
              <p className="text-zinc-400 text-xs font-sans mb-6 leading-relaxed">{deck.desc}</p>
              <div className="grid grid-cols-3 gap-3 mb-6">
                {deck.images.map((img, idx) => (
                  <div
                    key={img.src + idx}
                    className="aspect-square bg-black rounded-xl overflow-hidden border border-zinc-800 relative group"
                  >
                    <img
                      src={img.src}
                      alt={img.caption}
                      className="w-full h-full object-cover"
                      onError={(e: any) => {
                        e.target.src = "/project-smart.png";
                      }}
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity p-2 flex items-end">
                      <span className="text-[9px] text-white line-clamp-2">{img.caption}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedDeck({
                  ...deck,
                  images: [...deck.images],
                });
              }}
              className="w-full py-3 bg-[#ED0712] hover:bg-[#c8050e] text-white font-black text-xs uppercase tracking-wider rounded-xl transition-colors shadow-lg shadow-[#ED0712]/20 cursor-pointer"
            >
              EDIT IMAGES & CAPTIONS FOR THIS DECK ↗
            </button>
          </div>
        ))}
      </div>

      {selectedDeck && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#090909] border border-zinc-800 p-8 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-zinc-800">
              <h2 className="text-2xl font-black uppercase text-white">
                Edit Journey Deck: {selectedDeck.title}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedDeck(null)}
                className="text-zinc-400 hover:text-white text-xl font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                  Deck Title
                </label>
                <input
                  type="text"
                  required
                  value={selectedDeck.title}
                  onChange={(e) => setSelectedDeck({ ...selectedDeck, title: e.target.value })}
                  className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={selectedDeck.desc}
                  onChange={(e) => setSelectedDeck({ ...selectedDeck, desc: e.target.value })}
                  className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase mb-2">
                  Square Slide Images ({selectedDeck.images.length})
                </label>
                <div className="space-y-3">
                  {selectedDeck.images.map((img, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-3 bg-zinc-900 border border-zinc-800 rounded-xl"
                    >
                      <div className="w-14 h-14 aspect-square bg-black rounded-lg overflow-hidden shrink-0 border border-zinc-800">
                        <img
                          src={img.src}
                          alt={img.caption}
                          className="w-full h-full object-cover"
                          onError={(e: any) => {
                            e.target.src = "/project-smart.png";
                          }}
                        />
                      </div>
                      <div className="flex-1">
                        <input
                          type="text"
                          value={img.src}
                          onChange={(e) => {
                            const updated = [...selectedDeck.images];
                            updated[idx].src = e.target.value;
                            setSelectedDeck({ ...selectedDeck, images: updated });
                          }}
                          placeholder="Image URL"
                          className="w-full text-xs bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1 text-white mb-1.5"
                        />
                        <input
                          type="text"
                          value={img.caption}
                          onChange={(e) => {
                            const updated = [...selectedDeck.images];
                            updated[idx].caption = e.target.value;
                            setSelectedDeck({ ...selectedDeck, images: updated });
                          }}
                          placeholder="Slide Caption"
                          className="w-full text-xs bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1 text-zinc-300"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDeck({
                            ...selectedDeck,
                            images: selectedDeck.images.filter((_, i) => i !== idx),
                          });
                        }}
                        className="px-2.5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs rounded-lg transition-colors cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
                <label className="block text-xs font-bold text-emerald-400 uppercase mb-2">
                  + Add New Image URL to Gallery
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                  <input
                    type="text"
                    value={newImageSrc}
                    onChange={(e) => setNewImageSrc(e.target.value)}
                    placeholder="Image URL (e.g. /project-smart.png)"
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white"
                  />
                  <input
                    type="text"
                    value={newImageCaption}
                    onChange={(e) => setNewImageCaption(e.target.value)}
                    placeholder="Slide Caption / Competition Title"
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (newImageSrc) {
                      setSelectedDeck({
                        ...selectedDeck,
                        images: [
                          ...selectedDeck.images,
                          { src: newImageSrc, caption: newImageCaption || "Milestone Image" },
                        ],
                      });
                      setNewImageSrc("");
                      setNewImageCaption("");
                    }
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase rounded-lg transition-colors cursor-pointer"
                >
                  + ADD IMAGE TO DECK
                </button>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setSelectedDeck(null)}
                  className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold uppercase rounded-xl transition-colors cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#ED0712] hover:bg-[#c8050e] text-white text-xs font-black uppercase rounded-xl transition-colors shadow-lg shadow-[#ED0712]/20 cursor-pointer"
                >
                  SAVE DECK CHANGES ↗
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

