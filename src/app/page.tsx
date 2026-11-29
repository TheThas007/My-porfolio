"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import RoleRotator from "@/components/RoleRotator";
import StatsBar from "@/components/StatsBar";
import CustomCursor from "@/components/CustomCursor";
import AboutSection from "@/components/AboutSection";
import TechJourneySection from "@/components/TechJourneySection";
import ProjectsSection from "@/components/ProjectsSection";
import ServicesSection from "@/components/ServicesSection";
import SkillsSection from "@/components/SkillsSection";
import FreelanceBadge from "@/components/FreelanceBadge";
import PremiumCTA from "@/components/PremiumCTA";
import AnimatedHeading from "@/components/AnimatedHeading";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import { scrollToSection } from "@/lib/scroll";

export default function Home() {
  const [introActive, setIntroActive] = useState(true);

  useEffect(() => {
    const hasSeenIntro = sessionStorage.getItem("thasz_intro_seen");
    if (hasSeenIntro) {
      setIntroActive(false);
    } else {
      sessionStorage.setItem("thasz_intro_seen", "true");
      const timer = setTimeout(() => {
        setIntroActive(false);
      }, 1800);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleNavigate = (href: string) => {
    scrollToSection(href);
  };

  return (
    <main className={introActive ? "hero-intro-active" : ""}>
      <CustomCursor />
      <Navbar onNavigate={handleNavigate} />

      {/* Hero Section */}
      <section
        id="home"
        className="hero"
      >
        <div
          className="hero-red"
          aria-hidden="true"
        >
          <span className="hero-red-line line-1" />
          <span className="hero-red-line line-2" />
          <span className="hero-red-line line-3" />
          <span>THASZ</span>
        </div>

        <div className="shell hero-grid">
          <div className="hero-copy-perspective">
            <span
              className="hero-star"
              aria-hidden="true"
            >
              *
            </span>
            <AnimatedHeading
              as="h1"
              immediate
              className="hero-heading"
              lines={[
                <span key="h1">
                  <em>Hello</em> I&apos;m
                </span>,
                "Thasmilan",
              ]}
            />
            <RoleRotator />
            <p className="hero-desc">Transforming ideas into futuristic realities.</p>
            <div className="hero-actions flex items-center gap-4 sm:gap-5 mt-4">
              <PremiumCTA
                variant="primary"
                label="Contact me"
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection("#contact");
                }}
              />
              <PremiumCTA
                variant="secondary"
                label="View my work"
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection("#work");
                }}
              />
            </div>
          </div>

          <div
            className="hero-person"
            role="img"
            aria-label="Thasmilan wearing a navy suit and sunglasses"
          />

          <div className="hidden md:block absolute left-[46%] bottom-[16.5%] z-20">
            <FreelanceBadge
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("#contact");
              }}
            />
          </div>
        </div>
      </section>

      <StatsBar />
      <AboutSection />
      <TechJourneySection />
      <ProjectsSection />
      <ServicesSection />
      <SkillsSection />
      <ContactSection />
      <Footer />
    </main>
  );
}


