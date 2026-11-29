"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import {
  Bot,
  X,
  Send,
  Globe,
  RotateCcw,
  RefreshCw,
  Sparkles,
  MessageSquare,
  MessageCircle,
  User,
  Check,
  Languages,
  Code,
  Palette,
  Video,
  Share2,
  Cpu,
  Monitor,
  ChevronRight,
  ChevronLeft,
  AlertCircle,
  Phone,
  Mail,
  Building,
  MapPin,
  Clock,
  PenLine,
  CheckSquare,
  Square,
  Loader2,
  Copy,
  CheckCircle,
  ShieldCheck,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import TypingIndicator from "./TypingIndicator";
import { TRANSLATIONS } from "@/lib/ask-thasz/translations";
import { SERVICE_QUESTIONS } from "@/lib/ask-thasz/conversation-config";
import { isValidPhoneNumber } from "@/lib/ask-thasz/phone";
import { submitEnquiry } from "@/lib/ask-thasz/enquiry-api";
import { generateIdempotencyKey } from "@/lib/ask-thasz/reference-id";

type SupportedLanguage = "en" | "ta" | "si";
type StepType = "language" | "service" | "questions" | "contact" | "review" | "success";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text?: string;
  timestamp: Date;
  step?: StepType;
}

const SESSION_KEY = "ask_thasz_session_v1";

const SERVICE_ICONS: Record<string, any> = {
  web_app_development: Code,
  graphic_design: Palette,
  video_editing: Video,
  social_media_marketing: Share2,
  ai_automation: Bot,
  robotics_innovation: Cpu,
  pc_custom_setup: Monitor,
  other: Sparkles,
};

export default function AskThaszWidget() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState<SupportedLanguage>("en");
  const [step, setStep] = useState<StepType>("language");
  const [selectedService, setSelectedService] = useState<string | undefined>(undefined);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [contact, setContact] = useState<Record<string, any>>({});
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState("");

  // Greeting bubble state for launcher
  const [showGreeting, setShowGreeting] = useState(false);
  const [showPulsePing, setShowPulsePing] = useState(true);

  // References
  const launcherRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prevOpenRef = useRef(false);

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  // Mount effect
  useEffect(() => {
    setMounted(true);
    setIdempotencyKey(generateIdempotencyKey());
  }, []);

  // Restore saved session from sessionStorage
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Date.now() - parsed.updatedAt < 7200000) {
          if (parsed.language) setLanguage(parsed.language);
          if (parsed.answers) setAnswers(parsed.answers);
          if (parsed.contact) setContact(parsed.contact);
          if (parsed.service) setSelectedService(parsed.service);
        }
      }
    } catch (err) {
      console.warn("Failed to restore Ask Thasz session:", err);
    }
  }, []);

  // Save session helper
  const saveSession = useCallback(
    (lang: SupportedLanguage, srv?: string, ans?: Record<string, any>, ctc?: Record<string, any>) => {
      try {
        const payload = {
          version: 1,
          language: lang,
          currentStepIndex: currentQuestionIndex,
          service: srv,
          answers: ans || answers,
          contact: ctc || contact,
          updatedAt: Date.now(),
        };
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload));
      } catch (err) {
        console.warn("Failed to save Ask Thasz session:", err);
      }
    },
    [answers, contact, currentQuestionIndex]
  );

  // Auto show greeting bubble on first visit with auto-dismiss
  useEffect(() => {
    if (!sessionStorage.getItem("ask_thasz_greeting_shown") && !isOpen) {
      const timer = setTimeout(() => {
        setShowGreeting(true);
        sessionStorage.setItem("ask_thasz_greeting_shown", "true");
      }, 2200);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Auto-dismiss greeting after 6s or upon user scrolling so it never obscures form controls
  useEffect(() => {
    if (!showGreeting) return;
    const timer = setTimeout(() => setShowGreeting(false), 6000);
    const onScroll = () => setShowGreeting(false);
    window.addEventListener("scroll", onScroll, { passive: true, once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [showGreeting]);

  // Turn off ping after a few seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowPulsePing(false), 6000);
    return () => clearTimeout(timer);
  }, []);

  // Welcome message when chat first opens
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: "msg_welcome",
          sender: "bot",
          text: t.languageStepTitle,
          timestamp: new Date(),
          step: "language",
        },
      ]);
    }
  }, [isOpen, messages.length, t.languageStepTitle]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, step, isOpen]);

  // Keyboard navigation & body scroll containment
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("chat-open");
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          e.preventDefault();
          setIsOpen(false);
        } else if (e.key === "Tab" && dialogRef.current) {
          const focusableEls = dialogRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );
          if (focusableEls.length > 0) {
            const firstEl = focusableEls[0];
            const lastEl = focusableEls[focusableEls.length - 1];
            if (e.shiftKey && document.activeElement === firstEl) {
              e.preventDefault();
              lastEl.focus();
            } else if (!e.shiftKey && document.activeElement === lastEl) {
              e.preventDefault();
              firstEl.focus();
            }
          }
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    } else {
      document.body.classList.remove("chat-open");
      if (prevOpenRef.current) {
        launcherRef.current?.focus();
      }
    }
    prevOpenRef.current = isOpen;
  }, [isOpen]);

  if (!mounted) return null;
  if (pathname?.startsWith("/admin")) return null;

  // Restart conversation
  const handleRestart = () => {
    setStep("language");
    setSelectedService(undefined);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setContact({});
    setSubmitError(null);
    setReferenceId(null);
    setMessages([
      {
        id: "msg_restart_" + Date.now(),
        sender: "bot",
        text: t.languageStepTitle,
        timestamp: new Date(),
        step: "language",
      },
    ]);
    sessionStorage.removeItem(SESSION_KEY);
  };

  // Step 1: Language selection handler
  const handleSelectLanguage = (lang: SupportedLanguage) => {
    setLanguage(lang);
    saveSession(lang, selectedService, answers, contact);
    const nextT = TRANSLATIONS[lang];
    const langLabel = lang === "ta" ? "தமிழ்" : lang === "si" ? "සිංහල" : "English";
    setMessages((prev) => [
      ...prev,
      {
        id: "msg_lang_user_" + Date.now(),
        sender: "user",
        text: langLabel,
        timestamp: new Date(),
      },
      {
        id: "msg_service_bot_" + Date.now(),
        sender: "bot",
        text: nextT.serviceStepTitle,
        timestamp: new Date(),
        step: "service",
      },
    ]);
    setStep("service");
  };

  // Step 2: Service selection handler
  const handleSelectService = (serviceKey: string) => {
    setSelectedService(serviceKey);
    setCurrentQuestionIndex(0);
    saveSession(language, serviceKey, answers, contact);
    const serviceName = (t.services as any)[serviceKey]?.name || serviceKey;
    setMessages((prev) => [
      ...prev,
      {
        id: "msg_service_user_" + Date.now(),
        sender: "user",
        text: serviceName,
        timestamp: new Date(),
      },
    ]);

    const serviceQuestions = (SERVICE_QUESTIONS as any)[serviceKey] || [];
    if (serviceQuestions.length > 0) {
      setStep("questions");
    } else {
      setStep("contact");
    }
  };

  // Step 3: Question answer handler
  const handleAnswerQuestion = (val: any) => {
    if (!selectedService) return;
    const questions = (SERVICE_QUESTIONS as any)[selectedService] || [];
    const currentQ = questions[currentQuestionIndex];
    if (!currentQ) return;

    const nextAnswers = { ...answers, [currentQ.id]: val };
    setAnswers(nextAnswers);
    saveSession(language, selectedService, nextAnswers, contact);

    let displayVal = "";
    if (Array.isArray(val)) {
      displayVal = val.join(", ");
    } else if (typeof val === "boolean") {
      displayVal = val ? "Yes" : "No";
    } else {
      displayVal = String(val ?? "");
    }

    setMessages((prev) => [
      ...prev,
      {
        id: "msg_q_user_" + Date.now(),
        sender: "user",
        text: displayVal,
        timestamp: new Date(),
      },
    ]);

    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      setStep("contact");
    }
  };

  // Step 4: Contact submit handler
  const handleSubmitContact = (contactData: any) => {
    setContact(contactData);
    saveSession(language, selectedService, answers, contactData);
    setMessages((prev) => [
      ...prev,
      {
        id: "msg_contact_user_" + Date.now(),
        sender: "user",
        text: `${contactData.fullName} (${contactData.phone}, ${contactData.email})`,
        timestamp: new Date(),
      },
      {
        id: "msg_review_bot_" + Date.now(),
        sender: "bot",
        text: t.reviewSubtitle,
        timestamp: new Date(),
        step: "review",
      },
    ]);
    setStep("review");
  };

  // Step 5: Final Submission handler
  const handleFinalSubmit = async () => {
    if (!selectedService) return;
    setIsSubmitting(true);
    setSubmitError(null);

    const srvLabel = (t.services as any)[selectedService]?.name || selectedService;

    const res = await submitEnquiry({
      language,
      service: selectedService,
      serviceLabel: srvLabel,
      answers,
      contact: contact as any,
      consent: {
        accepted: true,
        acceptedAt: new Date().toISOString(),
        policyVersion: "1.0",
      },
      source: {
        page: typeof document !== "undefined" ? document.title : "Home",
        path: pathname || "/",
        referrer: typeof document !== "undefined" ? document.referrer : null,
      },
      metadata: {
        userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "Browser",
        idempotencyKey,
      },
    });

    setIsSubmitting(false);

    if (res.success && res.referenceId) {
      setReferenceId(res.referenceId);
      setStep("success");
      setMessages((prev) => [
        ...prev,
        {
          id: "msg_success_bot_" + Date.now(),
          sender: "bot",
          text: `${t.submissionSuccessTitle} (Ref ID: ${res.referenceId})`,
          timestamp: new Date(),
          step: "success",
        },
      ]);
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      setSubmitError("Submission failed. Please try again.");
    }
  };

  // Custom chat message sent via bottom composer
  const handleSendCustomMessage = (text: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: "msg_custom_user_" + Date.now(),
        sender: "user",
        text,
        timestamp: new Date(),
      },
      {
        id: "msg_custom_bot_" + Date.now(),
        sender: "bot",
        text: "Got it! I’ll include this detail in your enquiry.",
        timestamp: new Date(),
      },
    ]);
  };

  // Render current interactive step component inside chat flow
  let activeStepComponent = null;

  if (step === "language") {
    activeStepComponent = (
      <LanguageSelectorStep currentLanguage={language} onSelect={handleSelectLanguage} t={t} />
    );
  } else if (step === "service") {
    activeStepComponent = (
      <ServiceSelectorStep
        language={language}
        selected={selectedService}
        onSelect={handleSelectService}
        t={t}
      />
    );
  } else if (step === "questions" && selectedService) {
    const questions = (SERVICE_QUESTIONS as any)[selectedService] || [];
    const question = questions[currentQuestionIndex];
    if (question) {
      activeStepComponent = (
        <QuestionStep
          key={question.id}
          question={question}
          language={language}
          initialValue={answers[question.id]}
          onAnswer={handleAnswerQuestion}
          onBack={() => {
            if (currentQuestionIndex > 0) {
              setCurrentQuestionIndex((prev) => prev - 1);
            } else {
              setStep("service");
            }
          }}
          onSkip={() => handleAnswerQuestion("N/A")}
          isFirst={currentQuestionIndex === 0}
          t={t}
        />
      );
    }
  } else if (step === "contact") {
    activeStepComponent = (
      <ContactDetailsStep
        language={language}
        initialData={contact}
        onSubmit={handleSubmitContact}
        onBack={() => {
          if (selectedService) {
            const questions = (SERVICE_QUESTIONS as any)[selectedService] || [];
            if (questions.length > 0) {
              setStep("questions");
              setCurrentQuestionIndex(questions.length - 1);
              return;
            }
          }
          setStep("service");
        }}
        t={t}
      />
    );
  } else if (step === "review" && selectedService) {
    activeStepComponent = (
      <ReviewStep
        language={language}
        service={selectedService}
        answers={answers}
        contact={contact}
        onEditProject={() => {
          setStep("questions");
          setCurrentQuestionIndex(0);
        }}
        onEditContact={() => setStep("contact")}
        onSubmit={handleFinalSubmit}
        isSubmitting={isSubmitting}
        submitError={submitError}
        t={t}
      />
    );
  } else if (step === "success" && referenceId && selectedService) {
    const srvLabel = (t.services as any)[selectedService]?.name || selectedService;
    activeStepComponent = (
      <SuccessStep
        language={language}
        referenceId={referenceId}
        customerName={contact.fullName || "Customer"}
        serviceLabel={srvLabel}
        onStartNew={handleRestart}
        onClose={() => setIsOpen(false)}
        t={t}
      />
    );
  }

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <div className="fixed z-[10001] right-3.5 sm:right-6 bottom-[calc(88px+env(safe-area-inset-bottom))] md:bottom-6 flex items-center gap-2.5 sm:gap-3 pointer-events-auto">
          <AnimatePresence>
            {showGreeting && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.25 }}
                onClick={() => setIsOpen(true)}
                className="hidden sm:flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#0e0e12]/95 border border-[#ED0712]/40 text-white shadow-2xl backdrop-blur-xl cursor-pointer hover:border-[#ED0712] transition-all group max-w-[260px]"
              >
                <Bot className="w-4 h-4 text-[#ED0712] shrink-0 animate-pulse" />
                <p className="text-xs font-sans font-medium text-zinc-100 leading-snug">
                  {t.greetingBubble}
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowGreeting(false);
                  }}
                  aria-label="Dismiss greeting"
                  className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors ml-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            ref={launcherRef}
            type="button"
            onClick={() => setIsOpen(true)}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.94 }}
            className="relative group flex items-center gap-2 p-2.5 sm:px-4 sm:py-3 rounded-full bg-[#0a0a0d]/90 backdrop-blur-2xl border border-white/20 shadow-2xl transition-all cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED0712]"
            style={{
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.8), 0 0 20px rgba(237, 7, 18, 0.25)",
            }}
            aria-label={t.launcherTooltip}
            title={t.launcherTooltip}
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-[#ED0712]/20 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
            {showPulsePing && (
              <span className="absolute inset-0 rounded-full bg-[#ED0712]/30 animate-ping pointer-events-none" />
            )}

            <div className="relative z-10 flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-[#1c1c22] to-[#0d0d10] border border-white/15 shadow-inner">
              <Bot className="w-4 h-4 text-[#ED0712]" />
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#09090b]" />
            </div>

            <span className="relative z-10 hidden md:inline-block pr-1 font-mono text-xs font-bold text-white uppercase tracking-wider">
              Ask Thasz
            </span>
            <MessageSquare className="relative z-10 hidden sm:inline-block w-4 h-4 text-zinc-300 group-hover:text-white transition-colors" />
          </motion.button>
        </div>
      )}

      {/* Main Interactive Assistant Modal */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop on mobile */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[10000] md:hidden"
              aria-hidden="true"
            />

            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label="Ask Thasz Digital Assistant"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              className="fixed z-[10001] flex flex-col bg-[#09090d]/95 backdrop-blur-2xl border border-white/15 shadow-2xl rounded-t-3xl md:rounded-3xl overflow-hidden font-sans w-full md:w-[420px] bottom-0 right-0 md:bottom-6 md:right-6 h-[88dvh] md:h-[min(700px,calc(100dvh-48px))] max-h-[88dvh] md:max-h-[700px]"
              style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
            >
              <div className="absolute inset-0 rounded-t-3xl md:rounded-3xl pointer-events-none shadow-[inset_0_0_30px_rgba(237,7,18,0.12)] border border-[#ED0712]/20" />

              {/* Chat Header */}
              <AskThaszHeader
                language={language}
                onLanguageChange={(lang) => {
                  setLanguage(lang);
                  saveSession(lang, selectedService, answers, contact);
                }}
                onRestart={handleRestart}
                onClose={() => setIsOpen(false)}
                t={t}
              />

              {/* Chat Message Scroll Container */}
              <div
                className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3 font-sans custom-scrollbar min-h-0"
                tabIndex={0}
                aria-label="Chat messages history"
              >
                {messages.map((m) => {
                  const isBot = m.sender === "bot";
                  return (
                    <div
                      key={m.id}
                      className={`flex items-start gap-2.5 max-w-[88%] ${
                        isBot ? "self-start" : "self-end flex-row-reverse"
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 text-xs shadow-md ${
                          isBot
                            ? "bg-[#1c1c20] text-[#ED0712] border border-white/10"
                            : "bg-[#ED0712] text-white"
                        }`}
                      >
                        {isBot ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                      </div>
                      <div className="flex flex-col">
                        {m.text && (
                          <div
                            className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed font-sans shadow-md ${
                              isBot
                                ? "bg-[#16161a] border border-white/10 text-zinc-100 rounded-tl-xs"
                                : "bg-[#ED0712] text-white rounded-tr-xs font-medium"
                            }`}
                          >
                            {m.text}
                          </div>
                        )}
                        <span
                          className={`text-[9px] font-mono text-zinc-500 mt-1 px-1 ${
                            isBot ? "text-left" : "text-right"
                          }`}
                        >
                          {new Date(m.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {/* Inline interactive step */}
                {activeStepComponent && <div className="w-full my-1">{activeStepComponent}</div>}

                <div ref={messagesEndRef} />
              </div>

              {/* Chat Footer Composer */}
              {step !== "success" && (
                <AskThaszComposer
                  language={language}
                  onSend={handleSendCustomMessage}
                  placeholder={t.additionalMessagePlaceholder || "Type a message..."}
                  privacyNotice={t.privacyNotice}
                />
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

// ----------------------------------------------------
// Subcomponent 1: Header
// ----------------------------------------------------
function AskThaszHeader({
  language,
  onLanguageChange,
  onRestart,
  onClose,
  t,
}: {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onRestart: () => void;
  onClose: () => void;
  t: any;
}) {
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  return (
    <header className="relative flex items-center justify-between px-4 py-3 bg-[#0d0d0f]/90 border-b border-white/10 backdrop-blur-xl shrink-0 rounded-t-3xl z-20 select-none">
      <div className="flex items-center gap-3">
        <div className="relative flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-br from-[#1c1c20] to-[#09090b] border border-white/15 shadow-md group">
          <Bot className="w-5 h-5 text-[#ED0712] animate-pulse" />
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#09090b]" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <h3 className="font-bold text-sm text-white tracking-tight leading-none font-sans">
              {t.assistantTitle}
            </h3>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#ED0712]/15 text-[#ED0712] border border-[#ED0712]/30 font-bold uppercase">
              AI
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 font-mono mt-0.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-ping" />
            {t.assistantSubtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1">
        {/* Language selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowLangMenu(!showLangMenu)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-zinc-200 transition-colors cursor-pointer"
            title="Change Language"
            aria-label="Change Language"
          >
            <Globe className="w-3.5 h-3.5 text-[#ED0712]" />
            <span className="uppercase font-bold">{language}</span>
          </button>
          {showLangMenu && (
            <div className="absolute right-0 mt-2 w-32 bg-[#121214] border border-white/15 rounded-xl shadow-2xl overflow-hidden z-30 py-1 font-sans">
              <button
                type="button"
                onClick={() => {
                  onLanguageChange("en");
                  setShowLangMenu(false);
                }}
                className={`w-full text-left px-3 py-2 text-xs font-medium flex items-center justify-between cursor-pointer ${
                  language === "en" ? "bg-[#ED0712]/20 text-white font-bold" : "text-zinc-300 hover:bg-white/5"
                }`}
              >
                <span>English</span>
                <span className="text-[10px] font-mono text-zinc-500">EN</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onLanguageChange("ta");
                  setShowLangMenu(false);
                }}
                className={`w-full text-left px-3 py-2 text-xs font-medium flex items-center justify-between cursor-pointer ${
                  language === "ta" ? "bg-[#ED0712]/20 text-white font-bold" : "text-zinc-300 hover:bg-white/5"
                }`}
              >
                <span>தமிழ்</span>
                <span className="text-[10px] font-mono text-zinc-500">TA</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onLanguageChange("si");
                  setShowLangMenu(false);
                }}
                className={`w-full text-left px-3 py-2 text-xs font-medium flex items-center justify-between cursor-pointer ${
                  language === "si" ? "bg-[#ED0712]/20 text-white font-bold" : "text-zinc-300 hover:bg-white/5"
                }`}
              >
                <span>සිංහල</span>
                <span className="text-[10px] font-mono text-zinc-500">SI</span>
              </button>
            </div>
          )}
        </div>

        {/* Restart button */}
        <button
          type="button"
          onClick={() => setShowRestartConfirm(true)}
          className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          title={t.restartBtn}
          aria-label={t.restartBtn}
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-xl text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          title={t.closeBtn}
          aria-label={t.closeBtn}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {showRestartConfirm && (
        <div className="absolute inset-0 bg-[#09090b]/95 backdrop-blur-md rounded-t-3xl flex flex-col justify-center items-center p-4 text-center z-40 border-b border-white/10 animate-fadeIn">
          <p className="text-xs text-zinc-200 font-sans mb-3 px-2 leading-relaxed">
            {t.restartConfirm}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowRestartConfirm(false)}
              className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-mono font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setShowRestartConfirm(false);
                onRestart();
              }}
              className="px-3 py-1.5 rounded-xl bg-[#ED0712] hover:bg-[#c8050e] text-white text-xs font-mono font-bold cursor-pointer shadow-lg shadow-[#ED0712]/20"
            >
              {t.restartBtn}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

// ----------------------------------------------------
// Subcomponent 2: Language Selector Step
// ----------------------------------------------------
function LanguageSelectorStep({
  currentLanguage,
  onSelect,
  t,
}: {
  currentLanguage: SupportedLanguage;
  onSelect: (lang: SupportedLanguage) => void;
  t: any;
}) {
  return (
    <div className="bg-[#121216] border border-white/10 rounded-2xl p-4 shadow-xl flex flex-col gap-3 font-sans my-2 animate-fadeIn">
      <div className="flex items-start gap-2.5">
        <div className="p-2 rounded-xl bg-[#ED0712]/15 text-[#ED0712] border border-[#ED0712]/30 shrink-0">
          <Languages className="w-4 h-4" />
        </div>
        <p className="text-xs text-zinc-200 leading-relaxed font-medium">
          {t.languageStepTitle}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-1">
        {[
          { code: "en" as const, label: "English", nativeName: "English" },
          { code: "ta" as const, label: "Tamil", nativeName: "தமிழ்" },
          { code: "si" as const, label: "Sinhala", nativeName: "සිංහල" },
        ].map((s) => {
          const isSelected = currentLanguage === s.code;
          return (
            <button
              key={s.code}
              type="button"
              onClick={() => onSelect(s.code)}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center cursor-pointer ${
                isSelected
                  ? "bg-[#ED0712] border-[#ED0712] text-white shadow-lg shadow-[#ED0712]/20 font-bold scale-[1.02]"
                  : "bg-[#1a1a20] border-white/10 text-zinc-300 hover:bg-white/10 hover:border-white/20"
              }`}
            >
              <span className="text-sm font-semibold leading-tight">{s.nativeName}</span>
              <span className="text-[10px] opacity-80 uppercase mt-0.5 font-mono">{s.label}</span>
              {isSelected && <Check className="w-3.5 h-3.5 mt-1 text-white" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ----------------------------------------------------
// Subcomponent 3: Service Selector Step
// ----------------------------------------------------
function ServiceSelectorStep({
  language,
  selected,
  onSelect,
  t,
}: {
  language: SupportedLanguage;
  selected?: string;
  onSelect: (srv: string) => void;
  t: any;
}) {
  const [active, setActive] = useState(selected);

  const services = [
    "web_app_development",
    "graphic_design",
    "video_editing",
    "social_media_marketing",
    "ai_automation",
    "robotics_innovation",
    "pc_custom_setup",
    "other",
  ];

  return (
    <div className="bg-[#121216] border border-white/10 rounded-2xl p-4 shadow-xl flex flex-col gap-3 font-sans my-2 animate-fadeIn">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-[#ED0712]" />
        <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wide">
          {t.serviceStepTitle}
        </h4>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[320px] overflow-y-auto pr-1 custom-scrollbar">
        {services.map((key) => {
          const srv = (t.services as any)[key];
          const Icon = SERVICE_ICONS[key] || Sparkles;
          const isSelected = active === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActive(key)}
              className={`p-3 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                isSelected
                  ? "bg-[#ED0712]/20 border-[#ED0712] text-white shadow-lg shadow-[#ED0712]/15 ring-1 ring-[#ED0712]"
                  : "bg-[#18181e] border-white/10 text-zinc-300 hover:bg-white/10 hover:border-white/20"
              }`}
            >
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  isSelected ? "bg-[#ED0712] text-white" : "bg-white/5 text-zinc-400"
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <h5 className="text-xs font-bold text-white truncate">{srv?.name || key}</h5>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#ED0712] shrink-0" />}
                </div>
                <p className="text-[11px] text-zinc-400 leading-snug mt-0.5 line-clamp-2">
                  {srv?.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="pt-2 border-t border-white/10 flex justify-end">
        <button
          type="button"
          onClick={() => active && onSelect(active)}
          disabled={!active}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
            active
              ? "bg-[#ED0712] hover:bg-[#c8050e] text-white shadow-lg shadow-[#ED0712]/25"
              : "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-white/5"
          }`}
        >
          <span>{t.nextBtn}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// Subcomponent 4: Question Step
// ----------------------------------------------------
function QuestionStep({
  question,
  language,
  initialValue,
  onAnswer,
  onBack,
  onSkip,
  isFirst,
  t,
}: {
  question: any;
  language: SupportedLanguage;
  initialValue: any;
  onAnswer: (val: any) => void;
  onBack: () => void;
  onSkip?: () => void;
  isFirst?: boolean;
  t: any;
}) {
  const [val, setVal] = useState(
    initialValue ?? (question.type === "multi_choice" ? [] : "")
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setVal(initialValue ?? (question.type === "multi_choice" ? [] : ""));
    setError(null);
  }, [question.id, initialValue]);

  const qText = question.question[language] || question.question.en;
  const subtitle = question.subtitle ? question.subtitle[language] || question.subtitle.en : null;
  const placeholder = question.placeholder
    ? question.placeholder[language] || question.placeholder.en
    : "";

  const handleNext = () => {
    setError(null);
    if (question.required) {
      if (
        val === null ||
        val === undefined ||
        (typeof val === "string" && !val.trim()) ||
        (Array.isArray(val) && val.length === 0)
      ) {
        setError(t.requiredFieldError);
        return;
      }
    }
    if (question.type === "url" && typeof val === "string" && val.trim()) {
      if (
        !/^(https?:\/\/)?([\w\-]+\.)+[\w\-]+(\/[\w\-./?%&=]*)?$/i.test(val.trim())
      ) {
        setError(t.invalidUrlError);
        return;
      }
    }
    onAnswer(val);
  };

  return (
    <div className="bg-[#121216] border border-white/10 rounded-2xl p-4 shadow-xl flex flex-col gap-3 font-sans my-2 animate-fadeIn">
      <div>
        <h4 className="text-sm font-bold text-white leading-snug">{qText}</h4>
        {subtitle && <p className="text-xs text-zinc-400 mt-1">{subtitle}</p>}
      </div>

      <div className="py-1">
        {(question.type === "single_choice" || question.type === "budget_range") &&
          question.options && (
            <div className="flex flex-col gap-2 max-h-[260px] overflow-y-auto pr-1 custom-scrollbar">
              {question.options.map((opt: any) => {
                const isSelected = val === opt.value;
                const optLabel = opt.label[language] || opt.label.en;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setVal(opt.value);
                      setError(null);
                    }}
                    className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#ED0712]/20 border-[#ED0712] text-white shadow-md font-bold"
                        : "bg-[#18181e] border-white/10 text-zinc-300 hover:bg-white/10"
                    }`}
                  >
                    <span className="text-xs leading-tight">{optLabel}</span>
                    {isSelected && <Check className="w-4 h-4 text-[#ED0712] shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

        {question.type === "multi_choice" && question.options && (
          <div className="flex flex-col gap-2 max-h-[260px] overflow-y-auto pr-1 custom-scrollbar">
            {question.options.map((opt: any) => {
              const arr = Array.isArray(val) ? val : [];
              const isSelected = arr.includes(opt.value);
              const optLabel = opt.label[language] || opt.label.en;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    const next = isSelected
                      ? arr.filter((x: string) => x !== opt.value)
                      : [...arr, opt.value];
                    setVal(next);
                    setError(null);
                  }}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#ED0712]/20 border-[#ED0712] text-white font-bold"
                      : "bg-[#18181e] border-white/10 text-zinc-300 hover:bg-white/10"
                  }`}
                >
                  <span className="text-xs leading-tight">{optLabel}</span>
                  <div
                    className={`w-4 h-4 rounded border flex items-center justify-center ${
                      isSelected ? "bg-[#ED0712] border-[#ED0712] text-white" : "border-white/30"
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 text-white" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {(question.type === "text" || question.type === "url") && (
          <input
            type={question.type === "url" ? "url" : "text"}
            value={val || ""}
            onChange={(e) => {
              setVal(e.target.value);
              setError(null);
            }}
            placeholder={placeholder || (question.type === "url" ? "https://..." : "Type here...")}
            className="w-full bg-[#18181e] border border-white/15 focus:border-[#ED0712] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none transition-all font-sans"
          />
        )}

        {question.type === "long_text" && (
          <textarea
            rows={3}
            value={val || ""}
            onChange={(e) => {
              setVal(e.target.value);
              setError(null);
            }}
            placeholder={placeholder || "Write your response here..."}
            className="w-full bg-[#18181e] border border-white/15 focus:border-[#ED0712] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none transition-all font-sans resize-none"
          />
        )}

        {question.type === "yes_no" && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setVal(true);
                setError(null);
              }}
              className={`p-3 rounded-xl border text-center font-bold text-xs transition-all cursor-pointer ${
                val === true
                  ? "bg-[#ED0712] border-[#ED0712] text-white shadow-md"
                  : "bg-[#18181e] border-white/10 text-zinc-300 hover:bg-white/10"
              }`}
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => {
                setVal(false);
                setError(null);
              }}
              className={`p-3 rounded-xl border text-center font-bold text-xs transition-all cursor-pointer ${
                val === false
                  ? "bg-[#ED0712] border-[#ED0712] text-white shadow-md"
                  : "bg-[#18181e] border-white/10 text-zinc-300 hover:bg-white/10"
              }`}
            >
              No
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-1.5 text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-xl">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="pt-2 border-t border-white/10 flex items-center justify-between">
        {isFirst ? (
          <div />
        ) : (
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-mono font-bold text-zinc-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{t.backBtn}</span>
          </button>
        )}

        <div className="flex items-center gap-2">
          {!question.required && onSkip && (
            <button
              type="button"
              onClick={onSkip}
              className="px-3 py-2 rounded-xl text-xs font-mono text-zinc-400 hover:text-white transition-all cursor-pointer"
            >
              {t.skipBtn}
            </button>
          )}

          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ED0712] hover:bg-[#c8050e] text-white text-xs font-mono font-bold uppercase transition-all shadow-lg shadow-[#ED0712]/20 cursor-pointer"
          >
            <span>{t.nextBtn}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// Subcomponent 5: Contact Details Step
// ----------------------------------------------------
function ContactDetailsStep({
  language,
  initialData,
  onSubmit,
  onBack,
  t,
}: {
  language: SupportedLanguage;
  initialData: any;
  onSubmit: (data: any) => void;
  onBack: () => void;
  t: any;
}) {
  const [data, setData] = useState({
    fullName: initialData?.fullName || "",
    phone: initialData?.phone || "",
    email: initialData?.email || "",
    companyName: initialData?.companyName || "",
    location: initialData?.location || "",
    preferredContact: initialData?.preferredContact || "whatsapp",
    bestContactTime: initialData?.bestContactTime || "",
    additionalMessage: initialData?.additionalMessage || "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!data.fullName || data.fullName.trim().length < 2) {
      newErrors.fullName = t.requiredFieldError;
    }
    if (!data.phone || !isValidPhoneNumber(data.phone)) {
      newErrors.phone = t.invalidPhoneError;
    }
    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      newErrors.email = t.invalidEmailError;
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      onSubmit({
        fullName: data.fullName.trim(),
        phone: data.phone.trim(),
        email: data.email.trim().toLowerCase(),
        companyName: data.companyName?.trim() || null,
        location: data.location?.trim() || null,
        preferredContact: data.preferredContact || "whatsapp",
        bestContactTime: data.bestContactTime?.trim() || null,
        additionalMessage: data.additionalMessage?.trim() || null,
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#121216] border border-white/10 rounded-2xl p-4 shadow-xl flex flex-col gap-3 font-sans my-2 animate-fadeIn"
    >
      <div>
        <h4 className="text-sm font-bold text-white">{t.contactHeader}</h4>
        <p className="text-xs text-zinc-400 mt-0.5">{t.contactSubtitle}</p>
      </div>

      <div className="flex flex-col gap-3 max-h-[340px] overflow-y-auto pr-1 custom-scrollbar">
        {/* Full Name */}
        <div>
          <label className="text-[11px] font-mono text-zinc-300 mb-1 flex items-center gap-1">
            <User className="w-3 h-3 text-[#ED0712]" />
            {t.fullNameLabel}
          </label>
          <input
            type="text"
            value={data.fullName || ""}
            onChange={(e) => setData({ ...data, fullName: e.target.value })}
            placeholder={t.fullNamePlaceholder}
            className="w-full bg-[#18181e] border border-white/15 focus:border-[#ED0712] rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none font-sans"
          />
          {errors.fullName && <p className="text-[10px] text-red-400 mt-1">{errors.fullName}</p>}
        </div>

        {/* Phone */}
        <div>
          <label className="text-[11px] font-mono text-zinc-300 mb-1 flex items-center gap-1">
            <Phone className="w-3 h-3 text-[#ED0712]" />
            {t.phoneLabel}
          </label>
          <input
            type="tel"
            value={data.phone || ""}
            onChange={(e) => setData({ ...data, phone: e.target.value })}
            placeholder={t.phonePlaceholder}
            className="w-full bg-[#18181e] border border-white/15 focus:border-[#ED0712] rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none font-sans"
          />
          {errors.phone && <p className="text-[10px] text-red-400 mt-1">{errors.phone}</p>}
        </div>

        {/* Email */}
        <div>
          <label className="text-[11px] font-mono text-zinc-300 mb-1 flex items-center gap-1">
            <Mail className="w-3 h-3 text-[#ED0712]" />
            {t.emailLabel}
          </label>
          <input
            type="email"
            value={data.email || ""}
            onChange={(e) => setData({ ...data, email: e.target.value })}
            placeholder={t.emailPlaceholder}
            className="w-full bg-[#18181e] border border-white/15 focus:border-[#ED0712] rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none font-sans"
          />
          {errors.email && <p className="text-[10px] text-red-400 mt-1">{errors.email}</p>}
        </div>

        {/* Preferred Contact Method */}
        <div>
          <label className="text-[11px] font-mono text-zinc-300 block mb-1">
            {t.preferredContactLabel}
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: "whatsapp", label: t.contactMethods.whatsapp },
              { id: "phone", label: t.contactMethods.phone },
              { id: "email", label: t.contactMethods.email },
            ].map((m) => {
              const isSelected = data.preferredContact === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setData({ ...data, preferredContact: m.id })}
                  className={`py-2 px-2 rounded-xl text-[11px] font-medium border text-center transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#ED0712]/20 border-[#ED0712] text-white font-bold"
                      : "bg-[#18181e] border-white/10 text-zinc-300 hover:bg-white/10"
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Company Name */}
        <div>
          <label className="text-[11px] font-mono text-zinc-400 mb-1 flex items-center gap-1">
            <Building className="w-3 h-3" />
            {t.companyLabel}
          </label>
          <input
            type="text"
            value={data.companyName || ""}
            onChange={(e) => setData({ ...data, companyName: e.target.value })}
            placeholder={t.companyPlaceholder}
            className="w-full bg-[#18181e] border border-white/10 focus:border-[#ED0712] rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none font-sans"
          />
        </div>

        {/* Location */}
        <div>
          <label className="text-[11px] font-mono text-zinc-400 mb-1 flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {t.locationLabel}
          </label>
          <input
            type="text"
            value={data.location || ""}
            onChange={(e) => setData({ ...data, location: e.target.value })}
            placeholder={t.locationPlaceholder}
            className="w-full bg-[#18181e] border border-white/10 focus:border-[#ED0712] rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none font-sans"
          />
        </div>

        {/* Best Contact Time */}
        <div>
          <label className="text-[11px] font-mono text-zinc-400 mb-1 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {t.bestTimeLabel}
          </label>
          <input
            type="text"
            value={data.bestContactTime || ""}
            onChange={(e) => setData({ ...data, bestContactTime: e.target.value })}
            placeholder={t.bestTimePlaceholder}
            className="w-full bg-[#18181e] border border-white/10 focus:border-[#ED0712] rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none font-sans"
          />
        </div>

        {/* Additional Message */}
        <div>
          <label className="text-[11px] font-mono text-zinc-400 mb-1 flex items-center gap-1">
            <MessageSquare className="w-3 h-3" />
            {t.additionalMessageLabel}
          </label>
          <textarea
            rows={2}
            value={data.additionalMessage || ""}
            onChange={(e) => setData({ ...data, additionalMessage: e.target.value })}
            placeholder={t.additionalMessagePlaceholder}
            className="w-full bg-[#18181e] border border-white/10 focus:border-[#ED0712] rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none font-sans resize-none"
          />
        </div>
      </div>

      <div className="pt-2 border-t border-white/10 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-mono font-bold text-zinc-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>{t.backBtn}</span>
        </button>

        <button
          type="submit"
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ED0712] hover:bg-[#c8050e] text-white text-xs font-mono font-bold uppercase transition-all shadow-lg shadow-[#ED0712]/20 cursor-pointer"
        >
          <span>{t.nextBtn}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}

// ----------------------------------------------------
// Subcomponent 6: Review Step
// ----------------------------------------------------
function ReviewStep({
  language,
  service,
  answers,
  contact,
  onEditProject,
  onEditContact,
  onSubmit,
  isSubmitting,
  submitError,
  t,
}: {
  language: SupportedLanguage;
  service: string;
  answers: Record<string, any>;
  contact: any;
  onEditProject: () => void;
  onEditContact: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  submitError: string | null;
  t: any;
}) {
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);

  const questions = (SERVICE_QUESTIONS as any)[service] || [];
  const srvName = (t.services as any)[service]?.name || service;

  return (
    <div className="bg-[#121216] border border-white/10 rounded-2xl p-4 shadow-xl flex flex-col gap-3 font-sans my-2 animate-fadeIn">
      <div>
        <h4 className="text-sm font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#ED0712]" />
          {t.reviewTitle}
        </h4>
        <p className="text-xs text-zinc-400 mt-0.5">{t.reviewSubtitle}</p>
      </div>

      <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar text-xs">
        {/* Project Details Box */}
        <div className="bg-[#18181e] border border-white/10 rounded-xl p-3">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
            <span className="font-mono text-[11px] text-[#ED0712] font-bold uppercase">
              {srvName}
            </span>
            <button
              type="button"
              onClick={onEditProject}
              className="text-[11px] font-mono text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <PenLine className="w-3 h-3" />
              <span>{t.editDetailsBtn}</span>
            </button>
          </div>

          <div className="flex flex-col gap-1.5 text-zinc-300">
            {Object.entries(answers).map(([key, value]) => {
              const q = questions.find((item: any) => item.id === key);
              const qLabel = q ? q.question[language] || q.question.en : key;
              let valStr = "";
              if (Array.isArray(value)) {
                valStr = value.join(", ");
              } else if (typeof value === "boolean") {
                valStr = value ? "Yes" : "No";
              } else {
                valStr = String(value ?? "N/A");
              }
              return (
                <div key={key} className="flex flex-col">
                  <span className="text-[10px] text-zinc-400 font-mono">{qLabel}</span>
                  <span className="text-white font-medium">{valStr}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Contact Details Box */}
        <div className="bg-[#18181e] border border-white/10 rounded-xl p-3">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
            <span className="font-mono text-[11px] text-zinc-400 font-bold uppercase">
              {t.contactHeader}
            </span>
            <button
              type="button"
              onClick={onEditContact}
              className="text-[11px] font-mono text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <PenLine className="w-3 h-3" />
              <span>{t.editContactBtn}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 text-zinc-300">
            <div>
              <span className="text-[10px] text-zinc-400 font-mono block">Name</span>
              <span className="text-white font-semibold">{contact.fullName}</span>
            </div>
            <div>
              <span className="text-[10px] text-zinc-400 font-mono block">Phone</span>
              <span className="text-white font-semibold">{contact.phone}</span>
            </div>
            <div>
              <span className="text-[10px] text-zinc-400 font-mono block">Email</span>
              <span className="text-white truncate block">{contact.email}</span>
            </div>
            <div>
              <span className="text-[10px] text-zinc-400 font-mono block">Preferred Contact</span>
              <span className="text-[#ED0712] font-mono uppercase text-[10px] font-bold">
                {contact.preferredContact}
              </span>
            </div>
          </div>
        </div>

        {/* Consent agreement */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => {
              setConsent(!consent);
              setConsentError(null);
            }}
            className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
              consent
                ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-200"
                : "bg-[#18181e] border-white/15 text-zinc-300 hover:border-white/30"
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {consent ? (
                <CheckSquare className="w-4 h-4 text-emerald-400" />
              ) : (
                <Square className="w-4 h-4 text-zinc-400" />
              )}
            </div>
            <span className="text-xs leading-relaxed">{t.consentLabel}</span>
          </button>
          {consentError && (
            <p className="text-[11px] text-red-400 mt-1 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {consentError}
            </p>
          )}
        </div>

        {submitError && (
          <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-white/10 flex justify-end">
        <button
          type="button"
          onClick={() => {
            if (consent) {
              setConsentError(null);
              onSubmit();
            } else {
              setConsentError(t.consentRequiredError);
            }
          }}
          disabled={isSubmitting}
          className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-mono font-bold uppercase transition-all shadow-lg cursor-pointer ${
            isSubmitting
              ? "bg-zinc-800 text-zinc-400 cursor-not-allowed border border-white/10"
              : "bg-[#ED0712] hover:bg-[#c8050e] text-white shadow-[#ED0712]/25"
          }`}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Submitting...</span>
            </>
          ) : (
            <span>{t.confirmSubmitBtn}</span>
          )}
        </button>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// Subcomponent 7: Success Step
// ----------------------------------------------------
function SuccessStep({
  language,
  referenceId,
  customerName,
  serviceLabel,
  onStartNew,
  onClose,
  t,
}: {
  language: SupportedLanguage;
  referenceId: string;
  customerName: string;
  serviceLabel: string;
  onStartNew: () => void;
  onClose: () => void;
  t: any;
}) {
  const [copied, setCopied] = useState(false);

  const text = encodeURIComponent(
    `Hi Thasz, I just submitted an enquiry for ${serviceLabel} on your website. My Reference ID is ${referenceId}.`
  );
  const whatsappUrl = `https://wa.me/94764847081?text=${text}`;

  return (
    <div className="bg-[#121216] border border-emerald-500/30 rounded-2xl p-5 shadow-2xl flex flex-col items-center text-center gap-4 font-sans my-2 animate-fadeIn">
      <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
        <CheckCircle className="w-7 h-7" />
      </div>

      <div>
        <h4 className="text-base font-bold text-white">{t.submissionSuccessTitle}</h4>
        <p className="text-xs text-zinc-300 mt-1 leading-relaxed max-w-xs">
          {t.submissionSuccessSubtitle}
        </p>
      </div>

      {/* Reference ID card */}
      <div className="w-full bg-[#18181e] border border-white/15 rounded-xl p-3 flex items-center justify-between">
        <div className="text-left">
          <span className="text-[10px] font-mono text-zinc-400 block uppercase">
            {t.referenceIdLabel}
          </span>
          <span className="font-mono text-sm font-black text-[#ED0712] tracking-wider">
            {referenceId}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard.writeText(referenceId);
            setCopied(true);
            toast.success(t.refCopiedToast);
            setTimeout(() => setCopied(false), 2500);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-mono text-white transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-zinc-300" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>

      {/* WhatsApp Direct Action */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold uppercase transition-all shadow-lg shadow-[#25D366]/20 font-mono"
      >
        <MessageCircle className="w-4 h-4 fill-white" />
        <span>{t.whatsappContactBtn}</span>
      </a>

      {/* Secondary Controls */}
      <div className="w-full pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono">
        <button
          type="button"
          onClick={onStartNew}
          className="flex items-center gap-1 text-zinc-400 hover:text-white transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t.startNewEnquiryBtn}</span>
        </button>

        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-1 text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          <span>{t.closeChatBtn}</span>
        </button>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// Subcomponent 8: Bottom Composer
// ----------------------------------------------------
function AskThaszComposer({
  language,
  onSend,
  placeholder,
  privacyNotice,
}: {
  language: SupportedLanguage;
  onSend: (msg: string) => void;
  placeholder: string;
  privacyNotice: string;
}) {
  const [msg, setMsg] = useState("");

  const handleSend = () => {
    if (msg.trim()) {
      onSend(msg.trim());
      setMsg("");
    }
  };

  return (
    <footer className="px-4 py-3 bg-[#0d0d0f]/95 border-t border-white/10 backdrop-blur-xl shrink-0 rounded-b-3xl z-10 flex flex-col gap-2">
      <div className="relative flex items-end gap-2">
        <textarea
          rows={1}
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder={placeholder || "Type a message..."}
          className="flex-1 bg-[#16161a] border border-white/15 focus:border-[#ED0712] rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none resize-none min-h-[42px] max-h-[100px] transition-all font-sans leading-relaxed"
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={!msg.trim()}
          className={`h-[42px] w-[42px] rounded-2xl flex items-center justify-center shrink-0 transition-all cursor-pointer ${
            msg.trim()
              ? "bg-[#ED0712] hover:bg-[#c8050e] text-white shadow-lg shadow-[#ED0712]/25"
              : "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-white/5"
          }`}
          aria-label="Send message"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center justify-center gap-1.5 text-[10px] text-zinc-500 font-sans text-center">
        <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
        <span>{privacyNotice}</span>
      </div>
    </footer>
  );
}
