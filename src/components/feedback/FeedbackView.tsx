import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  MessageSquarePlus,
  Send,
  Loader2,
  CheckCircle2,
  Bookmark,
  AlertCircle,
  ListTree,
  Home,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAtlas } from '../../context/AtlasContext';
import { CONTACT_CONFIG, MACROS, DOMAINS, MACRO_THEMES } from '../../lib/constants';
import { toFa } from '../../lib/utils';
import {
  validateFieldValue,
  toEnDigits,
  checkSubmissionRateLimit,
  recordSubmissionTimestamp,
} from '../../lib/validation';
import { AtlasSelect } from '../ui/AtlasSelect';

const MAX_TEXT_LEN = 5000;

export const FeedbackView: React.FC = () => {
  const {
    items,
    preselectedFeedbackItemId,
    setPreselectedFeedbackItemId,
    setViewMode,
    showToast,
    theme,
  } = useAtlas();

  const isDark = theme === 'dark';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [type, setType] = useState('بازخورد کلی درباره اطلس و سایت');
  const [message, setMessage] = useState('');

  // Optional cascading subaxis selector (empty = general feedback)
  const [selectedMacro, setSelectedMacro] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [selectedSubaxisId, setSelectedSubaxisId] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const formLoadedAtRef = useRef<number>(Date.now());

  // Sync preselected item when opened from DetailCard, or reset to general mode when opened from Footer
  useEffect(() => {
    if (preselectedFeedbackItemId) {
      const found = items.find((x) => x.id === preselectedFeedbackItemId);
      if (found) {
        setSelectedMacro(found.macro);
        setSelectedDomain(found.domain);
        setSelectedSubaxisId(found.id);
        setType('پیشنهاد اصلاح یا تکمیل ریزمحور');
      }
    } else {
      setSelectedMacro('');
      setSelectedDomain('');
      setSelectedSubaxisId('');
      setType('بازخورد کلی درباره اطلس و سایت');
    }
    setIsSubmitted(false);
    setErrors({});
  }, [preselectedFeedbackItemId, items]);

  const availableDomains = useMemo(() => {
    if (!selectedMacro) return DOMAINS;
    return DOMAINS.filter((d) =>
      items.some((x) => x.macro === selectedMacro && x.domain === d)
    );
  }, [items, selectedMacro]);

  const availableSubaxes = useMemo(() => {
    return items.filter((x) => {
      if (selectedMacro && x.macro !== selectedMacro) return false;
      if (selectedDomain && x.domain !== selectedDomain) return false;
      return true;
    });
  }, [items, selectedMacro, selectedDomain]);

  const selectedSubaxisItem = useMemo(() => {
    if (!selectedSubaxisId) return null;
    return items.find((x) => x.id === selectedSubaxisId) || null;
  }, [items, selectedSubaxisId]);

  const handleClearSelection = () => {
    setSelectedMacro('');
    setSelectedDomain('');
    setSelectedSubaxisId('');
    setPreselectedFeedbackItemId('');
    setType('بازخورد کلی درباره اطلس و سایت');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Anti-spam: honeypot or instant bot submit (< 2.5s)
    if (honeypot.trim() !== '' || Date.now() - formLoadedAtRef.current < 2500) {
      showToast('درخواست شما ثبت نشد. لطفاً چند لحظه صبر کرده و دوباره تلاش کنید.');
      return;
    }

    const rateLimitMsg = checkSubmissionRateLimit();
    if (rateLimitMsg) {
      showToast(rateLimitMsg);
      return;
    }

    // No fields are required in FeedbackView, but validate format/bounds if filled
    const newErrors: Record<string, string> = {};

    const nameErr = validateFieldValue(name, {
      label: 'نام و نام خانوادگی',
      type: 'text',
      required: false,
      minLength: 5,
      maxLength: 150,
    });
    if (nameErr) newErrors.name = nameErr;

    const phoneErr = validateFieldValue(phone, {
      label: 'شماره تماس',
      type: 'tel',
      required: false,
    });
    if (phoneErr) newErrors.phone = phoneErr;

    const emailErr = validateFieldValue(email, {
      label: 'ایمیل',
      type: 'email',
      required: false,
      maxLength: 150,
    });
    if (emailErr) newErrors.email = emailErr;

    const msgErr = validateFieldValue(message, {
      label: 'متن نظر یا پیشنهاد',
      type: 'textarea',
      required: false,
      maxLength: MAX_TEXT_LEN,
    });
    if (msgErr) newErrors.message = msgErr;

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      showToast('لطفاً فرمت موارد واردشده را بررسی کنید.');
      return;
    }

    setIsSubmitting(true);

    const contactSummary = [toEnDigits(phone.trim()), email.trim()]
      .filter(Boolean)
      .join(' | ');

    const payload = {
      recordType: 'feedback',
      name: name.trim(),
      contact: contactSummary,
      phone: toEnDigits(phone.trim()),
      email: email.trim(),
      type,
      message: message.trim(),
      subaxisId: selectedSubaxisItem ? selectedSubaxisItem.id : '',
      subaxisTitle: selectedSubaxisItem
        ? selectedSubaxisItem.subaxis
        : 'بازخورد کلی (بدون ریزمحور خاص)',
      macro: selectedSubaxisItem ? selectedSubaxisItem.macro : selectedMacro,
      domain: selectedSubaxisItem ? selectedSubaxisItem.domain : selectedDomain,
      hp: honeypot,
      pageUrl: window.location.href,
    };

    try {
      if (CONTACT_CONFIG.googleSheetWebhookUrl) {
        await fetch(CONTACT_CONFIG.googleSheetWebhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          redirect: 'follow',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8',
          },
          body: JSON.stringify(payload),
        });
      }

      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch (_) {}

      recordSubmissionTimestamp();
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
      setIsSubmitted(true);
      showToast('نظر یا پیشنهاد شما با موفقیت ثبت شد.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Failed to submit feedback', err);
      showToast('خطا در ارتباط با سرور. لطفاً از طریق بله یا تلگرام پیام دهید.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <div className="bg-white/85 dark:bg-slate-800/85 backdrop-blur-md rounded-2xl border border-emerald-500/30 p-6 sm:p-8 text-center shadow-glass-light dark:shadow-glass-dark">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={30} />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
            پیام شما با موفقیت ثبت شد!
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
            سپاسگزاریم. دیدگاه و پیشنهاد شما در سامانه ثبت شد و توسط تیم راهی‌شو بررسی خواهد شد.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsSubmitted(false)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
            >
              <MessageSquarePlus size={15} />
              <span>ثبت نظر جدید</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('tree')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              <ListTree size={15} />
              <span>بازگشت به کاوشگر درختی</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('home')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              <Home size={15} />
              <span>صفحه خانه</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeMacroTheme =
    selectedSubaxisItem && MACRO_THEMES[selectedSubaxisItem.macro]
      ? MACRO_THEMES[selectedSubaxisItem.macro]
      : null;

  return (
    <div className="max-w-3xl mx-auto py-4 space-y-6">
      {/* Header Card */}
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-slate-700/80 p-5 sm:p-7 shadow-glass-light dark:shadow-glass-dark">
        <div className="flex items-start gap-3">
          <span className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <MessageSquarePlus size={22} />
          </span>
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              ثبت نظر و پیشنهاد
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              دیدگاه، پیشنهاد اصلاحی یا بازخورد کلی خود درباره ساختار اطلس و تجربه کاربری سایت را با ما در میان بگذارید.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Honeypot anti-bot trap (invisible to humans) */}
        <div
          aria-hidden="true"
          className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden"
        >
          <label htmlFor="fb-hp-field">Website</label>
          <input
            id="fb-hp-field"
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        {/* Optional Subaxis Scope Selector */}
        <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-slate-700/80 p-5 sm:p-7 shadow-glass-light dark:shadow-glass-dark">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Bookmark size={17} className="text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                موضوع مرتبط با پیام
              </h2>
            </div>

            {(selectedMacro || selectedDomain || selectedSubaxisId) && (
              <button
                type="button"
                onClick={handleClearSelection}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700/70 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              >
                <X size={13} />
                <span>تغییر به بازخورد کلی</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                کلان‌محور
              </label>
              <AtlasSelect
                value={selectedMacro}
                onValueChange={(val) => {
                  setSelectedMacro(val);
                  setSelectedDomain('');
                  setSelectedSubaxisId('');
                }}
                placeholder="بازخورد کلی (بدون انتخاب کلان‌محور)"
                ariaLabel="انتخاب کلان‌محور"
                options={[
                  { value: '', label: 'بازخورد کلی (بدون انتخاب کلان‌محور)' },
                  ...MACROS.map((m) => ({ value: m, label: m })),
                ]}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                حوزه تخصصی
              </label>
              <AtlasSelect
                value={selectedDomain}
                onValueChange={(val) => {
                  setSelectedDomain(val);
                  setSelectedSubaxisId('');
                }}
                placeholder="همه حوزه‌ها"
                ariaLabel="انتخاب حوزه تخصصی"
                options={[
                  { value: '', label: 'همه حوزه‌ها' },
                  ...availableDomains.map((d) => ({ value: d, label: d })),
                ]}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
              ریزمحور مرتبط
            </label>
            <AtlasSelect
              value={selectedSubaxisId}
              onValueChange={(val) => {
                setSelectedSubaxisId(val);
                if (val) {
                  const found = items.find((x) => x.id === val);
                  if (found) {
                    setSelectedMacro(found.macro);
                    setSelectedDomain(found.domain);
                  }
                }
              }}
              searchable
              searchPlaceholder="جست‌وجو در عنوان ریزمحورها..."
              placeholder="بازخورد کلی درباره کل اطلس و سایت"
              ariaLabel="انتخاب ریزمحور مرتبط"
              options={[
                { value: '', label: 'بازخورد کلی درباره کل اطلس و سایت' },
                ...availableSubaxes.map((item) => ({
                  value: item.id,
                  label: `${item.subaxis} (${item.domain})`,
                })),
              ]}
            />
          </div>

          {selectedSubaxisItem && activeMacroTheme && (
            <div
              className="mt-4 p-3.5 rounded-xl border text-xs"
              style={{
                backgroundColor: isDark ? activeMacroTheme.darkSoft : activeMacroTheme.soft,
                borderColor: isDark ? activeMacroTheme.darkBorder : activeMacroTheme.border,
              }}
            >
              <div className="font-bold text-slate-900 dark:text-white">
                {selectedSubaxisItem.subaxis}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                {selectedSubaxisItem.macro} · {selectedSubaxisItem.domain} · {selectedSubaxisItem.axis}
              </div>
            </div>
          )}
        </section>

        {/* Contact & Message Details (No required labels) */}
        <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-slate-700/80 p-5 sm:p-7 shadow-glass-light dark:shadow-glass-dark space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">
                نام و نام خانوادگی
              </label>
              <input
                type="text"
                value={name}
                maxLength={150}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((p) => ({ ...p, name: '' }));
                }}
                placeholder="نام شما"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/80 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
              />
              {errors.name && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-500">
                  <AlertCircle size={12} />
                  <span>{errors.name}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">
                شماره تماس
              </label>
              <input
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((p) => ({ ...p, phone: '' }));
                }}
                placeholder="09120000000"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/80 text-xs sm:text-sm text-left text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
              />
              {errors.phone && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-500">
                  <AlertCircle size={12} />
                  <span>{errors.phone}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">
                ایمیل
              </label>
              <input
                type="email"
                dir="ltr"
                value={email}
                maxLength={150}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                }}
                placeholder="example@domain.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/80 text-xs sm:text-sm text-left text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
              />
              {errors.email && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-500">
                  <AlertCircle size={12} />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">
              موضوع پیام
            </label>
            <AtlasSelect
              value={type}
              onValueChange={setType}
              ariaLabel="انتخاب موضوع پیام"
              options={[
                { value: 'بازخورد کلی درباره اطلس و سایت', label: 'بازخورد کلی درباره اطلس و سایت' },
                { value: 'پیشنهاد اصلاح یا تکمیل ریزمحور', label: 'پیشنهاد اصلاح یا تکمیل ریزمحور' },
                { value: 'پیشنهاد موضوع جدید', label: 'پیشنهاد موضوع یا محور جدید' },
                { value: 'گزارش خطا یا پیشنهاد بهبود رابط کاربری', label: 'گزارش خطا یا پیشنهاد بهبود رابط کاربری' },
              ]}
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">
              متن نظر یا پیشنهاد
            </label>
            <textarea
              rows={5}
              value={message}
              maxLength={MAX_TEXT_LEN}
              onChange={(e) => {
                setMessage(e.target.value);
                if (errors.message) setErrors((p) => ({ ...p, message: '' }));
              }}
              placeholder="دیدگاه، پیشنهاد اصلاحی، انتقاد یا پرسش خود را بنویسید..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/80 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
            />
            <div className="mt-1 text-left text-[10px] text-slate-400">
              {toFa(message.length)} / {toFa(MAX_TEXT_LEN)} کاراکتر
            </div>
            {errors.message && (
              <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-500">
                <AlertCircle size={12} />
                <span>{errors.message}</span>
              </p>
            )}
          </div>
        </section>

        {/* Submit Bar */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-slate-700/80 p-5 sm:p-6 shadow-glass-light dark:shadow-glass-dark flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-xs text-slate-500 dark:text-slate-400 text-center sm:text-right">
            پیام شما به‌صورت مستقیم در شیت بازخوردها ثبت و بررسی خواهد شد.
          </span>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-bold shadow-md hover:shadow-lg transition-all cursor-pointer shrink-0"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>در حال ارسال...</span>
              </>
            ) : (
              <>
                <Send size={16} />
                <span>ارسال نظر و پیشنهاد</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
