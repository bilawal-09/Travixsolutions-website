export interface InquiryFormInput {
  fullName: string;
  email: string;
  phone?: string;
  companyName?: string;
  service: string;
  budget?: string;
  description: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length >= 5 && trimmed.length <= 160 && EMAIL_REGEX.test(trimmed);
}

export function validateInquiryForm(input: InquiryFormInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.fullName || input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  } else if (input.fullName.trim().length > 120) {
    errors.fullName = 'Name must be 120 characters or fewer.';
  }

  if (!input.email || !isValidEmail(input.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (input.phone && input.phone.trim().length > 40) {
    errors.phone = 'Phone number must be 40 characters or fewer.';
  }

  if (input.companyName && input.companyName.trim().length > 120) {
    errors.companyName = 'Company name must be 120 characters or fewer.';
  }

  if (!input.service || input.service.trim().length < 2) {
    errors.service = 'Please choose the service you need.';
  }

  if (!input.description || input.description.trim().length < 10) {
    errors.description = 'Please describe your project (at least 10 characters).';
  } else if (input.description.trim().length > 2500) {
    errors.description = 'Description must be 2,500 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function sanitizeDocumentId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 96);
  if (cleaned.length >= 4 && SAFE_ID_REGEX.test(cleaned)) {
    return cleaned;
  }
  return `doc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function generateSafeId(prefix: string): string {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'id';
  const rand = Math.random().toString(36).slice(2, 10);
  return `${safePrefix}_${Date.now().toString(36)}_${rand}`;
}

export function formatWhatsAppUrl(rawPhone: string, message: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  const encoded = encodeURIComponent(message);
  if (!digits) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function detectLikelyUrdu(text: string): boolean {
  const urduScriptRegex = /[\u0600-\u06FF]/;
  if (urduScriptRegex.test(text)) return true;
  const romanUrduHints = /\b(kya|kaise|mujhe|hum|aap|chahiye|banwana|kitna|kitni|paisa|waqt|rabta|shukriya|salam|assalam)\b/i;
  return romanUrduHints.test(text);
}

export function truncatePreview(text: string, maxLen = 140): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen - 1).trimEnd()}…`;
}
