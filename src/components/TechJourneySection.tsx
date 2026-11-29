"use client";

import { useEffect, useState } from "react";
import { Play, Pause } from "lucide-react";
import AnimatedHeading from "@/components/AnimatedHeading";
import AnimatedEyebrow from "@/components/AnimatedEyebrow";
import PerspectiveSection from "@/components/PerspectiveSection";
import ScrollReveal, { StaggerContainer, StaggerItem } from "@/components/motion/ScrollReveal";
import { JourneyDeck, defaultJourneyDecks, loadJourneyDecks, loadJourneyDecksFromFirestore } from "@/lib/db";
import { scrollToSection } from "@/lib/scroll";

export default function TechJourneySection() {
  const [deck1Index, setDeck1Index] = useState(0);
  const [deck2Index, setDeck2Index] = useState(0);
  const [decks, setDecks] = useState<JourneyDeck[]>(defaultJourneyDecks);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setDecks(loadJourneyDecks());
    loadJourneyDecksFromFirestore().then(setDecks);
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsPaused(true);
    }
  }, []);

  const deck1 = decks[0] || defaultJourneyDecks[0];
  const deck2 = decks[1] || defaultJourneyDecks[1];

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      if (deck1?.images?.length) {
        setDeck1Index((prev) => (prev + 1) % deck1.images.length);
      }
      if (deck2?.images?.length) {
        setDeck2Index((prev) => (prev + 1) % deck2.images.length);
      }
    }, 3500);
    return () => clearInterval(interval);
  }, [isPaused, deck1, deck2]);

  return (
    <PerspectiveSection id="journey" className="tech-journey-section section-pad bg-black text-white relative overflow-hidden">
      <div className="shell max-w-[1600px] mx-auto px-4 sm:px-6 relative z-10">
        <ScrollReveal variant="fadeUp" delay={0}>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14 border-b border-zinc-900 pb-10">
            <div>
              <AnimatedEyebrow text="04.5 / LIFE & PROJECT JOURNEY" showLine />
              <AnimatedHeading
                as="h2"
                className="section-title giant text-white mt-2 mb-0"
                lines={[
                  "MY TECH",
                  <em key="em" className="text-[#ED0712]">
                    JOURNEY.*
                  </em>,
                ]}
              />
            </div>
            <div className="max-w-md">
              <p className="text-zinc-400 text-sm leading-relaxed font-sans mb-3">
                A visual timeline of my life journey in technology — showcasing competition builds, robotics hardware, hackathons, and production web systems.
              </p>
              <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest">
                <button
                  type="button"
                  onClick={() => setIsPaused((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-[#ED0712] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED0712] transition-colors cursor-pointer"
                  aria-label={isPaused ? "Resume auto-sliding journey galleries" : "Pause auto-sliding journey galleries"}
                >
                  {isPaused ? (
                    <>
                      <Play className="w-3 h-3 text-[#ED0712]" aria-hidden="true" />
                      <span>RESUME AUTO-SLIDE</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3 h-3 text-[#ED0712]" aria-hidden="true" />
                      <span>PAUSE AUTO-SLIDE</span>
                    </>
                  )}
                </button>
                <span>•</span>
                <span>SQUARE FRAMES</span>
              </div>
            </div>
          </div>
        </ScrollReveal>

        <StaggerContainer className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-16" as="div">
          {/* Deck 1 */}
          <StaggerItem className="bg-[#050505] border border-zinc-900 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden flex flex-col justify-between group">
            <div>
              <div className="flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider mb-5 pb-3 border-b border-zinc-900">
                <span className="text-[#ED0712]">{deck1.tag}</span>
                <span className="bg-zinc-900 text-zinc-300 px-3 py-1 rounded-full text-[10px] border border-zinc-800">
                  {deck1.year}
                </span>
              </div>

              <div
                className="w-full aspect-square max-w-[440px] mx-auto bg-black rounded-xl overflow-hidden relative border border-zinc-800 mb-6 shadow-2xl group/img"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
              >
                {deck1.images.map((img, idx) => (
                  <div
                    key={img.src + idx}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out will-change-[opacity] ${
                      idx === deck1Index ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                    }`}
                  >
                    <img
                      src={img.src}
                      alt={img.caption}
                      className="w-full h-full object-cover filter contrast-105"
                    />
                  </div>
                ))}

                {/* Stable gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent z-15 pointer-events-none" />

                {/* Stable, non-blinking caption & counter */}
                <div className="absolute bottom-4 left-4 right-4 z-20 pointer-events-none">
                  <span className="text-[10px] font-mono font-bold text-[#ED0712] uppercase tracking-widest block mb-0.5">
                    [SLIDE 0{deck1Index + 1} OF 0{deck1.images.length}]
                  </span>
                  <p className="text-xs font-mono font-bold text-white uppercase tracking-wider bg-black/75 backdrop-blur-md px-3 py-1.5 rounded border border-white/10 inline-block transition-opacity duration-300">
                    {deck1.images[deck1Index]?.caption}
                  </p>
                </div>

                <div className="absolute top-4 right-4 z-30 flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                  {deck1.images.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setDeck1Index(i)}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        i === deck1Index ? "w-5 bg-[#ED0712]" : "w-1.5 bg-white/40 hover:bg-white"
                      }`}
                      aria-label={`Go to slide ${i + 1}`}
                    />
                  ))}
                </div>
              </div>

              <h3 className="font-mono font-black text-2xl sm:text-3xl text-white uppercase tracking-tight mb-2">
                {deck1.title}
              </h3>
              <p className="text-zinc-400 text-xs sm:text-sm font-sans leading-relaxed mb-2">
                {deck1.desc}
              </p>
            </div>
          </StaggerItem>

          {/* Deck 2 */}
          <StaggerItem className="bg-[#050505] border border-zinc-900 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden flex flex-col justify-between group">
            <div>
              <div className="flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider mb-5 pb-3 border-b border-zinc-900">
                <span className="text-[#ED0712]">{deck2.tag}</span>
                <span className="bg-zinc-900 text-zinc-300 px-3 py-1 rounded-full text-[10px] border border-zinc-800">
                  {deck2.year}
                </span>
              </div>

              <div
                className="w-full aspect-square max-w-[440px] mx-auto bg-black rounded-xl overflow-hidden relative border border-zinc-800 mb-6 shadow-2xl group/img"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
              >
                {deck2.images.map((img, idx) => (
                  <div
                    key={img.src + idx}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out will-change-[opacity] ${
                      idx === deck2Index ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                    }`}
                  >
                    <img
                      src={img.src}
                      alt={img.caption}
                      className="w-full h-full object-cover filter contrast-105"
                    />
                  </div>
                ))}

                {/* Stable gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent z-15 pointer-events-none" />

                {/* Stable, non-blinking caption & counter */}
                <div className="absolute bottom-4 left-4 right-4 z-20 pointer-events-none">
                  <span className="text-[10px] font-mono font-bold text-[#ED0712] uppercase tracking-widest block mb-0.5">
                    [SLIDE 0{deck2Index + 1} OF 0{deck2.images.length}]
                  </span>
                  <p className="text-xs font-mono font-bold text-white uppercase tracking-wider bg-black/75 backdrop-blur-md px-3 py-1.5 rounded border border-white/10 inline-block transition-opacity duration-300">
                    {deck2.images[deck2Index]?.caption}
                  </p>
                </div>

                <div className="absolute top-4 right-4 z-30 flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                  {deck2.images.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setDeck2Index(i)}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        i === deck2Index ? "w-5 bg-[#ED0712]" : "w-1.5 bg-white/40 hover:bg-white"
                      }`}
                      aria-label={`Go to slide ${i + 1}`}
                    />
                  ))}
                </div>
              </div>

              <h3 className="font-mono font-black text-2xl sm:text-3xl text-white uppercase tracking-tight mb-2">
                {deck2.title}
              </h3>
              <p className="text-zinc-400 text-xs sm:text-sm font-sans leading-relaxed mb-2">
                {deck2.desc}
              </p>
            </div>
          </StaggerItem>
        </StaggerContainer>

        <div className="bg-[#050505] border border-zinc-900 rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-[#ED0712] text-white flex items-center justify-center font-mono font-bold text-base">
              ⚡
            </span>
            <div>
              <h4 className="font-mono font-black text-white text-base uppercase">
                LIFE & TECH EVOLUTION SHOWCASE
              </h4>
              <p className="text-zinc-400 text-xs font-sans">
                From competitive robotics & hackathons to enterprise software engineering.
              </p>
            </div>
          </div>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("#contact");
            }}
            className="px-6 py-3 bg-[#ED0712] hover:bg-[#c8050e] text-white font-mono text-xs font-black uppercase tracking-wider rounded-lg transition-colors duration-200 shrink-0"
          >
            COLLABORATE WITH ME ↗
          </a>
        </div>
      </div>
    </PerspectiveSection>
  );
}

