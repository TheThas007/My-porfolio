/**
 * Phone number validation and normalization utility
 * Supports Sri Lankan formats (07XXXXXXXX, +947XXXXXXXX, etc.) and international numbers.
 */

export function normalizePhoneNumber(phone: string): string {
  if (!phone) return "";
  const cleaned = phone.replace(/[^\d+]/g, "").trim();

  // If local Sri Lanka 07XXXXXXXX format (10 digits starting with 07)
  if (/^07\d{8}$/.test(cleaned)) {
    return "+94" + cleaned.substring(1);
  }

  // If already starts with 947XXXXXXXX without +
  if (/^947\d{8}$/.test(cleaned)) {
    return "+" + cleaned;
  }

  // If starts with +
  if (cleaned.startsWith("+")) {
    return cleaned;
  }

  return cleaned;
}

export function isValidPhoneNumber(phone: string): boolean {
  if (!phone) return false;
  const cleaned = phone.replace(/[\s\-\(\)]/g, "").trim();

  // Sri Lanka local mobile: 07XXXXXXXX (10 digits)
  if (/^07[01245678]\d{7}$/.test(cleaned)) {
    return true;
  }

  // Sri Lanka international mobile: +947XXXXXXXX or 947XXXXXXXX (11-12 chars)
  if (/^(\+94|94)?7[01245678]\d{7}$/.test(cleaned)) {
    return true;
  }

  // Standard International phone: + followed by 7 to 15 digits
  if (/^\+?[1-9]\d{6,14}$/.test(cleaned)) {
    return true;
  }

  return false;
}
