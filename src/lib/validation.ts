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
  // Iranian mobile: 09xxxxxxxxx or +989xxxxxxxxx or 00989xxxxxxxxx
  if (/^(?:\+?98|0098|0)?9\d{9}$/.test(normalized)) return true;
  // Iranian landline or international phone: 8 to 15 digits (optional leading +)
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

  return null;
}
