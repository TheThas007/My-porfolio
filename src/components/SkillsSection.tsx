"use client";

import AnimatedHeading from "@/components/AnimatedHeading";
import AnimatedEyebrow from "@/components/AnimatedEyebrow";
import SkillRow from "@/components/SkillRow";
import TechStackMarquee from "@/components/TechStackMarquee";

export const devSkills = [
  { no: "01", code: "</>", name: "HTML5 & CSS3", value: 92 },
  { no: "02", code: "JS", name: "JavaScript / React / Next.js", value: 82, featured: true },
  { no: "03", code: "PY", name: "Python Programming", value: 60 },
  { no: "04", code: "SQL", name: "MySQL Database", value: 78 },
  { no: "05", code: "XL", name: "Excel Data Analysis", value: 90 },
];

export const creativeSkills = [
  { no: "06", code: "CA", name: "Canva Design", value: 95 },
  { no: "07", code: "PS", name: "Adobe Photoshop", value: 85 },
  { no: "08", code: "PR", name: "Adobe Premiere Pro", value: 82, featured: true },
  { no: "09", code: "TL", name: "Teamwork & Leadership", value: 95 },
  { no: "10", code: "PR+", name: "Public Relations & Communication", value: 88 },
];

export default function SkillsSection() {
  return (
    <section id="skills" className="skills-section section-pad bg-[#dedede] overflow-hidden" aria-label="Skills and technical capabilities">
      <div className="shell">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <AnimatedEyebrow text="SKILLS / TOOLS & TECHNOLOGIES" />
            <AnimatedHeading
              as="h2"
              className="section-title small about-title mt-2 mb-0"
              lines={[
                "MY",
                <em key="em" className="text-[#ED0712]">
                  SKILLS.*
                </em>,
              ]}
            />
          </div>
          <div className="flex flex-col gap-2 max-w-md">
            <p className="text-zinc-700 font-semibold text-xs sm:text-sm leading-relaxed">
              Tools, technologies, and creative capabilities I combine to build meaningful digital experiences and scalable smart systems.
            </p>
            <div className="flex items-center gap-4 text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest pt-2 border-t border-zinc-400/50">
              <span>[SKL-10] // CAPABILITIES</span>
              <span>•</span>
              <span>EST. 2025</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Column 1 */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b-2 border-[#ED0712]">
              <h3 className="font-black text-lg sm:text-xl uppercase tracking-wider text-[#090909] font-mono">
                01 // DEVELOPMENT & DATA
              </h3>
              <span className="text-xs font-mono font-bold text-[#ED0712] uppercase">
                05 ITEMS
              </span>
            </div>
            <div className="flex flex-col gap-3">
              {devSkills.map((s) => (
                <SkillRow
                  key={s.name}
                  no={s.no}
                  code={s.code}
                  name={s.name}
                  value={s.value}
                  featured={s.featured}
                />
              ))}
            </div>
          </div>

          {/* Column 2 */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b-2 border-[#ED0712]">
              <h3 className="font-black text-lg sm:text-xl uppercase tracking-wider text-[#090909] font-mono">
                02 // CREATIVE & PROFESSIONAL
              </h3>
              <span className="text-xs font-mono font-bold text-[#ED0712] uppercase">
                05 ITEMS
              </span>
            </div>
            <div className="flex flex-col gap-3">
              {creativeSkills.map((s) => (
                <SkillRow
                  key={s.name}
                  no={s.no}
                  code={s.code}
                  name={s.name}
                  value={s.value}
                  featured={s.featured}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <TechStackMarquee />
    </section>
  );
}

