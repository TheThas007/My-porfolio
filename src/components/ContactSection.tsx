"use client";

import { useState, useEffect } from "react";
import { submitEnquiry } from "@/lib/ask-thasz/enquiry-api";
import {
  Mail,
  Copy,
  Check,
  ArrowUpRight,
  MapPin,
  Globe,
  Clock,
  Monitor,
  Cpu,
  Sparkles,
  Film,
  Settings,
  MoreHorizontal,
  ChevronDown,
} from "lucide-react";

const servicesList = [
  { name: "Web & App", icon: Monitor },
  { name: "AI & Automation", icon: Cpu },
  { name: "Branding & Design", icon: Sparkles },
  { name: "Video Editing", icon: Film },
  { name: "Social Media", icon: Globe },
  { name: "Robotics & IoT", icon: Settings },
  { name: "PC Building", icon: Monitor },
  { name: "Other", icon: MoreHorizontal },
];

const budgetRanges = ["< $500", "$500 - $1,500", "$1,500 - $5,000", "$5,000+"];

function WhatsAppIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2zm5.83 14.07c-.24.68-1.2 1.25-1.72 1.31-.47.05-1.07.08-3.41-.85-2.58-1.03-4.22-3.66-4.35-3.83-.13-.17-1.03-1.37-1.03-2.62 0-1.25.65-1.86.88-2.11.23-.25.5-.31.67-.31.17 0 .34 0 .49.01.16.01.37-.06.58.44.22.51.74 1.8.8 1.93.07.13.11.28.02.45-.09.18-.14.28-.27.44-.13.15-.28.34-.4.46-.13.13-.27.27-.12.52.16.26.69 1.14 1.48 1.84 1.02.91 1.88 1.19 2.14 1.32.27.13.42.11.58-.07.16-.18.68-.79.86-1.06.18-.27.36-.23.6-.14.24.09 1.54.73 1.8.86.26.13.44.2.5.31.07.11.07.65-.17 1.33z" />
    </svg>
  );
}

export default function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [selectedServices, setSelectedServices] = useState<string[]>(["Web & App"]);

  useEffect(() => {
    const handleServiceSelect = (e: Event) => {
      const customEvent = e as CustomEvent<{ service: string }>;
      if (customEvent.detail?.service) {
        setSelectedServices([customEvent.detail.service]);
      }
    };
    window.addEventListener("thasz-select-service", handleServiceSelect);
    return () => window.removeEventListener("thasz-select-service", handleServiceSelect);
  }, []);
  const [form, setForm] = useState({
    name: "",
    email: "",
    budget: "",
    project: "",
  });
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    project?: string;
  }>({});

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("thasmilan0@gmail.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const toggleService = (name: string) => {
    setSelectedServices((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]
    );
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: typeof errors = {};
    if (!form.name.trim()) {
      newErrors.name = "Please enter your name";
    }
    if (!form.email.trim()) {
      newErrors.email = "Please enter your email";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!form.project.trim()) {
      newErrors.project = "Please describe your project";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    const servicesText =
      selectedServices.length > 0 ? selectedServices.join(", ") : "Not specified";
    const budgetText = form.budget ? form.budget : "Not specified";

    const messageText = `Hello Thasmilan! 👋\n\nI have an inquiry from your portfolio:\n\n👤 Name: ${form.name.trim()}\n✉️ Email: ${form.email.trim()}\n🛠 Services: ${servicesText}\n💰 Budget: ${budgetText}\n\n📝 Project Details:\n${form.project.trim()}`;

    // Record enquiry in Admin Panel in real time
    submitEnquiry({
      language: "en",
      service: selectedServices[0] || "General Inquiry",
      serviceLabel: servicesText,
      answers: { budget: budgetText, projectDetails: form.project.trim() },
      contact: {
        fullName: form.name.trim(),
        email: form.email.trim(),
        phone: "",
        preferredContact: "whatsapp",
      },
      consent: {
        accepted: true,
        acceptedAt: new Date().toISOString(),
        policyVersion: "1.0",
      },
      source: {
        page: "Direct Contact Form",
        path: "#contact",
      },
      metadata: {
        userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
        idempotencyKey: "contact_" + Date.now(),
      },
    }).catch(() => {});

    const whatsappUrl = `https://wa.me/94764847081?text=${encodeURIComponent(messageText)}`;
    try {
      const opened = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      if (!opened) {
        window.location.href = whatsappUrl;
      }
    } catch {
      window.location.href = whatsappUrl;
    }
  };

  return (
    <section
      id="contact"
      className="bg-[#F7F7F5] py-16 sm:py-20 lg:py-24 px-4 sm:px-6 relative text-[#090909]"
      aria-label="Contact Section"
    >
      <div className="max-w-[1240px] mx-auto">
        {/* SECTION HEADER */}
        <div className="mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 mb-2 sm:mb-2.5">
            <span
              className="w-4 sm:w-5 h-[2px] bg-[#F20920] rounded-full inline-block"
              aria-hidden="true"
            />
            <span className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-widest text-[#F20920]">
              GET IN TOUCH
            </span>
          </div>

          <h2
            className="font-extrabold tracking-tight text-[#090909] leading-[1.12]"
            style={{ fontSize: "clamp(2rem, 3.8vw, 3.25rem)" }}
          >
            Have an idea? <span className="text-[#F20920]">Let&apos;s build it.</span>
          </h2>

          <p className="text-zinc-500 text-sm sm:text-base font-normal mt-2.5 max-w-2xl">
            Websites, apps &amp; automation crafted for your business.
          </p>
        </div>

        {/* TWO COLUMNS CARDS CONTAINER */}
        <div className="flex flex-col lg:flex-row gap-7 lg:gap-8 items-stretch">
          {/* LEFT CONTACT CARD (order-2 on mobile, order-1 on desktop) */}
          <div
            className="w-full lg:w-[44%] order-2 lg:order-1 rounded-[24px] p-6 sm:p-8 lg:p-10 text-white flex flex-col justify-between border border-zinc-800/80 shadow-xl relative overflow-hidden"
            style={{
              background:
                "radial-gradient(circle at 100% 0%, rgba(242, 9, 32, 0.28) 0%, rgba(242, 9, 32, 0.08) 35%, transparent 65%), #0c0c0e",
            }}
          >
            <div>
              {/* Green Availability Badge */}
              <div className="inline-flex items-center gap-2 mb-6 sm:mb-7">
                <span
                  className="w-2.5 h-2.5 rounded-full bg-[#10b981]"
                  aria-hidden="true"
                />
                <span className="text-xs sm:text-sm font-medium text-zinc-300">
                  Available for projects
                </span>
              </div>

              {/* Large White Heading */}
              <h3 className="text-2xl sm:text-3xl lg:text-[2rem] font-bold text-white leading-[1.2] tracking-tight mb-3">
                Great work starts
                <br className="hidden sm:inline" /> with a conversation.
              </h3>

              {/* Muted Description */}
              <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed mb-6 sm:mb-8 font-normal">
                Share your idea, and let&apos;s discuss how we can turn it into a
                real solution for your business.
              </p>

              {/* Email Row with working copy button */}
              <div className="bg-[#17171a] border border-zinc-800 rounded-2xl p-4 sm:p-4.5 flex items-center justify-between gap-3 mb-4 sm:mb-5">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center text-zinc-400 shrink-0"
                    aria-hidden="true"
                  >
                    <Mail className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-bold block leading-tight">
                      EMAIL ME
                    </span>
                    <a
                      href="mailto:thasmilan0@gmail.com"
                      className="text-xs sm:text-sm md:text-[15px] font-semibold text-white hover:text-[#F20920] transition-colors break-all leading-normal"
                    >
                      thasmilan0@gmail.com
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="shrink-0 p-2 sm:p-2.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors duration-150 flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F20920]"
                  title="Copy email address"
                  aria-label="Copy email address"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-[11px] font-mono text-emerald-400 font-bold hidden sm:inline">
                        Copied
                      </span>
                    </>
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Full-width red Chat on WhatsApp button */}
              <a
                href="https://wa.me/94764847081"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] sm:min-h-[52px] px-5 sm:px-6 py-3.5 bg-[#F20920] hover:bg-[#d6071b] text-white font-semibold text-sm sm:text-base rounded-xl sm:rounded-2xl flex items-center justify-between transition-colors duration-150 shadow-md shadow-[#F20920]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#F20920]"
              >
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <WhatsAppIcon className="w-5 h-5" />
                  <span>Chat on WhatsApp</span>
                </div>
                <ArrowUpRight className="w-5 h-5 shrink-0" />
              </a>
            </div>

            {/* Subtle Divider and 3 Metadata items */}
            <div className="border-t border-zinc-800/80 pt-6 mt-6 sm:mt-8 flex flex-col gap-3.5">
              <div className="flex items-center gap-3 text-xs sm:text-sm text-zinc-300">
                <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
                <span>Based in Sri Lanka</span>
              </div>
              <div className="flex items-center gap-3 text-xs sm:text-sm text-zinc-300">
                <Globe className="w-4 h-4 text-zinc-400 shrink-0" />
                <span>Working worldwide</span>
              </div>
              <div className="flex items-center gap-3 text-xs sm:text-sm text-zinc-300">
                <Clock className="w-4 h-4 text-zinc-400 shrink-0" />
                <span>Typically replies within 2–4 hours</span>
              </div>
            </div>
          </div>

          {/* RIGHT FORM CARD (order-1 on mobile, order-2 on desktop) */}
          <div className="w-full lg:w-[56%] order-1 lg:order-2 bg-white border border-zinc-200/90 rounded-[24px] p-6 sm:p-8 lg:p-10 shadow-[0_4px_24px_rgba(0,0,0,0.04)] flex flex-col justify-between">
            <form onSubmit={handleSubmit} noValidate className="flex flex-col h-full justify-between">
              <div>
                {/* Form Heading & Subtitle */}
                <h3 className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight mb-1">
                  Tell me about your project
                </h3>
                <p className="text-zinc-500 text-xs sm:text-sm mb-6 font-normal">
                  A few details are all we need to get started.
                </p>

                {/* Service Selection Chips */}
                <div className="mb-6">
                  <span id="services-group-label" className="text-xs font-semibold text-zinc-700 mb-2.5 block">
                    Services needed
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5" role="group" aria-labelledby="services-group-label">
                    {servicesList.map((service) => {
                      const isSelected = selectedServices.includes(service.name);
                      const IconComp = service.icon;
                      return (
                        <button
                          key={service.name}
                          type="button"
                          role="checkbox"
                          aria-checked={isSelected}
                          aria-label={`${service.name} service`}
                          onClick={() => toggleService(service.name)}
                          className={`h-11 sm:h-12 px-3 sm:px-3.5 rounded-xl border text-xs sm:text-[13px] font-medium transition-colors duration-150 flex items-center gap-2 cursor-pointer text-left select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F20920] ${isSelected
                              ? "bg-[#fef2f2] border-[#F20920] text-[#F20920] shadow-sm font-semibold"
                              : "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50"
                            }`}
                        >
                          {isSelected ? (
                            <span
                              className="w-4 h-4 rounded-full bg-[#F20920] flex items-center justify-center text-white shrink-0"
                              aria-hidden="true"
                            >
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          ) : (
                            <IconComp
                              className="w-4 h-4 text-zinc-500 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate">{service.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Inputs: Name & Email side-by-side on desktop */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="text-xs font-semibold text-zinc-700 mb-1.5 block"
                    >
                      Name <span className="text-[#F20920]">*</span>
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      aria-required="true"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "contact-name-error" : undefined}
                      value={form.name}
                      onChange={handleInputChange}
                      placeholder="Your name"
                      className={`w-full h-11 sm:h-12 px-3.5 sm:px-4 rounded-xl border bg-[#fafafa] text-zinc-900 text-base sm:text-sm placeholder:text-zinc-400 focus:outline-none focus:border-[#F20920] focus:ring-1 focus:ring-[#F20920] transition-colors ${errors.name ? "border-red-500 bg-red-50/20" : "border-zinc-200"
                        }`}
                    />
                    {errors.name && (
                      <p id="contact-name-error" role="alert" className="text-[11px] text-[#F20920] mt-1 font-medium">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="text-xs font-semibold text-zinc-700 mb-1.5 block"
                    >
                      Email <span className="text-[#F20920]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      aria-required="true"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "contact-email-error" : undefined}
                      value={form.email}
                      onChange={handleInputChange}
                      placeholder="your@email.com"
                      className={`w-full h-11 sm:h-12 px-3.5 sm:px-4 rounded-xl border bg-[#fafafa] text-zinc-900 text-base sm:text-sm placeholder:text-zinc-400 focus:outline-none focus:border-[#F20920] focus:ring-1 focus:ring-[#F20920] transition-colors ${errors.email ? "border-red-500 bg-red-50/20" : "border-zinc-200"
                        }`}
                    />
                    {errors.email && (
                      <p id="contact-email-error" role="alert" className="text-[11px] text-[#F20920] mt-1 font-medium">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* Project Budget Dropdown */}
                <div className="mb-4">
                  <label
                    htmlFor="contact-budget"
                    className="text-xs font-semibold text-zinc-700 mb-1.5 block"
                  >
                    Project budget (optional)
                  </label>
                  <div className="relative">
                    <select
                      id="contact-budget"
                      name="budget"
                      value={form.budget}
                      onChange={handleInputChange}
                      className="w-full h-11 sm:h-12 px-3.5 sm:px-4 pr-10 rounded-xl border border-zinc-200 bg-[#fafafa] text-zinc-900 text-base sm:text-sm focus:outline-none focus:border-[#F20920] focus:ring-1 focus:ring-[#F20920] transition-colors appearance-none cursor-pointer"
                    >
                      <option value="">Select a budget range</option>
                      {budgetRanges.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {/* Your Project Textarea */}
                <div className="mb-6">
                  <label
                    htmlFor="contact-project"
                    className="text-xs font-semibold text-zinc-700 mb-1.5 block"
                  >
                    Your project <span className="text-[#F20920]">*</span>
                  </label>
                  <textarea
                    id="contact-project"
                    name="project"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(errors.project)}
                    aria-describedby={errors.project ? "contact-project-error" : undefined}
                    rows={4}
                    value={form.project}
                    onChange={handleInputChange}
                    placeholder="What would you like to create?"
                    className={`w-full p-3.5 sm:p-4 rounded-xl border bg-[#fafafa] text-zinc-900 text-base sm:text-sm placeholder:text-zinc-400 focus:outline-none focus:border-[#F20920] focus:ring-1 focus:ring-[#F20920] transition-colors resize-y min-h-[96px] ${errors.project ? "border-red-500 bg-red-50/20" : "border-zinc-200"
                      }`}
                  />
                  {errors.project && (
                    <p id="contact-project-error" role="alert" className="text-[11px] text-[#F20920] mt-1 font-medium">
                      {errors.project}
                    </p>
                  )}
                </div>
              </div>

              {/* Submit Button & Helper text */}
              <div>
                <button
                  type="submit"
                  className="w-full min-h-[48px] sm:min-h-[52px] px-6 py-3.5 bg-[#F20920] hover:bg-[#d6071b] text-white font-semibold text-sm sm:text-base rounded-xl sm:rounded-2xl flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer shadow-md shadow-[#F20920]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#F20920]"
                >
                  <span>Continue on WhatsApp</span>
                  <ArrowUpRight className="w-5 h-5 shrink-0" />
                </button>
                <p className="text-center text-xs text-zinc-400 mt-2.5 font-normal">
                  Your message opens in WhatsApp for you to send.
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
