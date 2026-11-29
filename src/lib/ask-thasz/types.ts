export type SupportedLanguage = "en" | "ta" | "si";

export type ServiceType =
  | "web_app_development"
  | "graphic_design"
  | "video_editing"
  | "social_media_marketing"
  | "ai_automation"
  | "robotics_innovation"
  | "pc_custom_setup"
  | "other";

export type QuestionType =
  | "single_choice"
  | "multi_choice"
  | "text"
  | "long_text"
  | "number"
  | "budget_range"
  | "date"
  | "urgent";

export interface QuestionOption {
  value: string;
  label: Record<SupportedLanguage, string>;
}

export interface ConversationQuestion {
  id: string;
  serviceId: ServiceType;
  type: QuestionType;
  required: boolean;
  question: Record<SupportedLanguage, string>;
  options?: QuestionOption[];
  placeholder?: Record<SupportedLanguage, string>;
}

export interface PreferredContactMethod {
  method: "whatsapp" | "phone" | "email";
}

export interface ContactDetails {
  fullName: string;
  phone: string;
  normalizedPhone: string;
  email: string;
  normalizedEmail: string;
  companyName?: string | null;
  location?: string | null;
  preferredMethod: "whatsapp" | "phone" | "email";
  bestTimeToContact?: string | null;
  additionalNotes?: string | null;
}

export interface EnquiryPayload {
  referenceId: string;
  language: SupportedLanguage;
  service: ServiceType;
  answers: Record<string, any>;
  contact: ContactDetails;
  createdAt: string;
}

