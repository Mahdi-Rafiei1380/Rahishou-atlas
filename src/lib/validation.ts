/**
 * Converts Persian (۰-۹) and Arabic-Indic (٠-٩) digits to ASCII English digits (0-9).
 */
export function toEnDigits(input: string): string {
  return String(input ?? '')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

/**
 * Validates Iranian mobile numbers (09xxxxxxxxx / +989xxxxxxxxx) or standard phone numbers (8-15 digits).
 */
export function isValidPhone(input: string): boolean {
  const normalized = toEnDigits(input).replace(/[\s\-().]/g, '');
  if (!normalized) return false;
  if (/^(?:\+?98|0098|0)?9\d{9}$/.test(normalized)) return true;
  return /^\+?\d{8,15}$/.test(normalized);
}

/**
 * Validates standard email address syntax.
 */
export function isValidEmail(input: string): boolean {
  const trimmed = toEnDigits(input).trim();
  if (!trimmed) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

/**
 * Detects obvious spam/gibberish patterns (excessive repeated characters or URL flooding).
 */
export function isSuspiciousText(input: string): string | null {
  const text = (input || '').trim();
  if (!text) return null;

  // Same character repeated 10+ times consecutively (e.g. "aaaaaaaaaa" or "۱۱۱۱۱۱۱۱۱۱")
  if (/(.)\1{9,}/u.test(text)) {
    return 'لطفاً از تکرار غیرعادی حروف خودداری کنید.';
  }

  // Excessive URL flooding (more than 5 links in a single field)
  const urlMatches = text.match(/https?:\/\/|www\./gi);
  if (urlMatches && urlMatches.length > 5) {
    return 'تعداد لینک‌های واردشده بیش از حد مجاز است.';
  }

  return null;
}

export interface FieldValidationRule {
  label: string;
  type: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
}

/**
 * Validates a single field value against its rule. Returns an error message or null if valid.
 */
export function validateFieldValue(rawValue: string, rule: FieldValidationRule): string | null {
  const value = (rawValue || '').trim();

  if (!value) {
    if (rule.required) {
      return `تکمیل فیلد «${rule.label}» الزامی است.`;
    }
    return null;
  }

  if (rule.type === 'tel' && !isValidPhone(value)) {
    return 'لطفاً یک شماره تماس معتبر وارد کنید (مثلاً ۰۹۱۲۳۴۵۶۷۸۹).';
  }

  if (rule.type === 'email' && !isValidEmail(value)) {
    return 'فرمت ایمیل واردشده معتبر نیست.';
  }

  if (rule.minLength && value.length < rule.minLength) {
    return `«${rule.label}» باید حداقل ${rule.minLength.toLocaleString('fa-IR')} کاراکتر باشد.`;
  }

  if (rule.maxLength && value.length > rule.maxLength) {
    return `«${rule.label}» نمی‌تواند بیشتر از ${rule.maxLength.toLocaleString('fa-IR')} کاراکتر باشد.`;
  }

  if (rule.type === 'text' || rule.type === 'textarea') {
    const suspicious = isSuspiciousText(value);
    if (suspicious) return suspicious;
  }

  return null;
}

const RATE_LIMIT_KEY = 'rahishou_submit_timestamps_v1';
const COOLDOWN_MS = 30 * 1000; // 30 seconds between submissions
const MAX_PER_HOUR = 6;

/**
 * Checks client-side cooldown & hourly rate limit to prevent accidental double-clicks or spam bursts.
 * Returns remaining seconds message or null if allowed.
 */
export function checkSubmissionRateLimit(): string | null {
  try {
    const now = Date.now();
    const raw = localStorage.getItem(RATE_LIMIT_KEY);
    const list: number[] = raw ? JSON.parse(raw) : [];
    const recent = list.filter((ts) => now - ts < 60 * 60 * 1000);

    if (recent.length > 0) {
      const last = recent[recent.length - 1];
      const diff = now - last;
      if (diff < COOLDOWN_MS) {
        const waitSec = Math.ceil((COOLDOWN_MS - diff) / 1000);
        return `لطفاً ${waitSec.toLocaleString('fa-IR')} ثانیه پیش از ارسال مجدد صبر کنید.`;
      }
    }

    if (recent.length >= MAX_PER_HOUR) {
      return 'تعداد ارسال‌های شما در یک ساعت گذشته به سقف مجاز رسیده است. لطفاً کمی بعد دوباره تلاش کنید.';
    }
  } catch (_) {}
  return null;
}

export function recordSubmissionTimestamp(): void {
  try {
    const now = Date.now();
    const raw = localStorage.getItem(RATE_LIMIT_KEY);
    const list: number[] = raw ? JSON.parse(raw) : [];
    const recent = list.filter((ts) => now - ts < 60 * 60 * 1000);
    recent.push(now);
    localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(recent));
  } catch (_) {}
}
