import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Lightbulb,
  Send,
  Loader2,
  CheckCircle2,
  RotateCcw,
  Bookmark,
  AlertCircle,
  ListTree,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAtlas } from '../../context/AtlasContext';
import rawSchema from '../../data/idea-form-schema.json';
import { IdeaFormSchema, IdeaFormField } from '../../types/atlas';
import { CONTACT_CONFIG, MACROS, DOMAINS, MACRO_THEMES } from '../../lib/constants';
import { toFa } from '../../lib/utils';
import {
  validateFieldValue,
  toEnDigits,
  checkSubmissionRateLimit,
  recordSubmissionTimestamp,
} from '../../lib/validation';
import { AtlasSelect } from '../ui/AtlasSelect';

const schema = rawSchema as IdeaFormSchema;
const DRAFT_STORAGE_KEY = 'rahishou_idea_draft_v1';
const CUSTOM_AXIS_VALUE = '__CUSTOM__';

export const IdeaSubmitView: React.FC = () => {
  const {
    items,
    preselectedIdeaItemId,
    setPreselectedIdeaItemId,
    setViewMode,
    showToast,
    theme,
  } = useAtlas();

  const isDark = theme === 'dark';

  // Form field values keyed by field.id
  const [values, setValues] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.values === 'object') return parsed.values;
      }
    } catch (_) {}
    return {};
  });

  // Cascading Atlas selection state (optional)
  const [selectedMacro, setSelectedMacro] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.selectedMacro === 'string') return parsed.selectedMacro;
      }
    } catch (_) {}
    return '';
  });

  const [selectedDomain, setSelectedDomain] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.selectedDomain === 'string') return parsed.selectedDomain;
      }
    } catch (_) {}
    return '';
  });

  const [selectedSubaxisId, setSelectedSubaxisId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.selectedSubaxisId === 'string') return parsed.selectedSubaxisId;
      }
    } catch (_) {}
    return '';
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const formLoadedAtRef = useRef<number>(Date.now());
  const [submittedSummary, setSubmittedSummary] = useState<{
    ideaTitle: string;
    teamName: string;
    subaxisLabel: string;
  } | null>(null);

  // Apply preselected item if user jumped from DetailCard
  useEffect(() => {
    if (!preselectedIdeaItemId) return;
    const found = items.find((x) => x.id === preselectedIdeaItemId);
    if (found) {
      setSelectedMacro(found.macro);
      setSelectedDomain(found.domain);
      setSelectedSubaxisId(found.id);
    }
  }, [preselectedIdeaItemId, items]);

  // Persist draft in localStorage
  useEffect(() => {
    if (submittedSummary) return;
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          values,
          selectedMacro,
          selectedDomain,
          selectedSubaxisId,
        })
      );
    } catch (_) {}
  }, [values, selectedMacro, selectedDomain, selectedSubaxisId, submittedSummary]);

  const isCustomAxis =
    selectedMacro === CUSTOM_AXIS_VALUE || selectedSubaxisId === CUSTOM_AXIS_VALUE;

  // Filtered options for cascading dropdowns
  const availableDomains = useMemo(() => {
    if (!selectedMacro || selectedMacro === CUSTOM_AXIS_VALUE) return DOMAINS;
    return DOMAINS.filter((d) =>
      items.some((x) => x.macro === selectedMacro && x.domain === d)
    );
  }, [items, selectedMacro]);

  const availableSubaxes = useMemo(() => {
    return items.filter((x) => {
      if (selectedMacro && selectedMacro !== CUSTOM_AXIS_VALUE && x.macro !== selectedMacro) {
        return false;
      }
      if (selectedDomain && x.domain !== selectedDomain) return false;
      return true;
    });
  }, [items, selectedMacro, selectedDomain]);

  const selectedSubaxisItem = useMemo(() => {
    if (!selectedSubaxisId || selectedSubaxisId === CUSTOM_AXIS_VALUE) return null;
    return items.find((x) => x.id === selectedSubaxisId) || null;
  }, [items, selectedSubaxisId]);

  const handleMacroChange = (val: string) => {
    setSelectedMacro(val);
    setPreselectedIdeaItemId('');
    if (val === CUSTOM_AXIS_VALUE) {
      setSelectedSubaxisId(CUSTOM_AXIS_VALUE);
      return;
    }
    setSelectedDomain('');
    setSelectedSubaxisId('');
  };

  const handleDomainChange = (val: string) => {
    setSelectedDomain(val);
    setPreselectedIdeaItemId('');
    if (selectedSubaxisId !== CUSTOM_AXIS_VALUE) {
      setSelectedSubaxisId('');
    }
  };

  const handleSubaxisChange = (val: string) => {
    setSelectedSubaxisId(val);
    setPreselectedIdeaItemId('');
    if (val && val !== CUSTOM_AXIS_VALUE) {
      const item = items.find((x) => x.id === val);
      if (item) {
        setSelectedMacro(item.macro);
        setSelectedDomain(item.domain);
      }
    }
  };

  const handleFieldChange = (id: string, val: string) => {
    setValues((prev) => ({ ...prev, [id]: val }));
    if (errors[id]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  // Compute completion progress across required fields
  const allFields = useMemo(
    () => schema.sections.flatMap((s) => s.fields),
    []
  );
  const requiredFields = useMemo(
    () => allFields.filter((f) => f.required),
    [allFields]
  );

  const filledRequiredCount = useMemo(() => {
    return requiredFields.filter((f) => !validateFieldValue(values[f.id] || '', f)).length;
  }, [requiredFields, values]);

  const totalRequiredCount = requiredFields.length;
  const progressPct = totalRequiredCount
    ? Math.round((filledRequiredCount / totalRequiredCount) * 100)
    : 100;

  const handleResetForm = () => {
    setValues({});
    setSelectedMacro('');
    setSelectedDomain('');
    setSelectedSubaxisId('');
    setPreselectedIdeaItemId('');
    setErrors({});
    setSubmittedSummary(null);
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch (_) {}
    showToast('فرم پاک‌سازی شد.');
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

    const newErrors: Record<string, string> = {};
    allFields.forEach((f) => {
      const errMsg = validateFieldValue(values[f.id] || '', f);
      if (errMsg) {
        newErrors[f.id] = errMsg;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      showToast('لطفاً خطاهای مشخص‌شده در فرم را برطرف کنید.');
      const firstErrorKey = Object.keys(newErrors)[0];
      const el = document.getElementById(`idea-field-${firstErrorKey}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setIsSubmitting(true);

    const payload = {
      recordType: 'idea',
      submittedAt: new Date().toISOString(),
      applicantName: (values.applicantName || '').trim(),
      teamName: (values.teamName || '').trim(),
      contactPhone: toEnDigits((values.contactPhone || '').trim()),
      contactEmail: (values.contactEmail || '').trim(),
      ideaTitle: (values.ideaTitle || '').trim(),
      macro: isCustomAxis
        ? 'خارج از ریزمحورهای فعلی'
        : selectedSubaxisItem?.macro || selectedMacro || '',
      domain: selectedSubaxisItem?.domain || selectedDomain || '',
      axis: selectedSubaxisItem?.axis || '',
      subaxisId: isCustomAxis ? 'CUSTOM' : selectedSubaxisItem?.id || '',
      subaxisTitle: isCustomAxis
        ? 'ایده جدید خارج از ریزمحورهای فعلی'
        : selectedSubaxisItem?.subaxis || '',
      problemAndNeed: (values.problemAndNeed || '').trim(),
      proposedSolution: (values.proposedSolution || '').trim(),
      similarExamples: (values.similarExamples || '').trim(),
      competitiveAdvantage: (values.competitiveAdvantage || '').trim(),
      marketAndCustomers: (values.marketAndCustomers || '').trim(),
      revenueModel: (values.revenueModel || '').trim(),
      facilitiesAndInfra: (values.facilitiesAndInfra || '').trim(),
      licensesAndStandards: (values.licensesAndStandards || '').trim(),
      currentStage: (values.currentStage || '').trim(),
      teamExpertise: (values.teamExpertise || '').trim(),
      expectedOutcome: (values.expectedOutcome || '').trim(),
      additionalNotes: (values.additionalNotes || '').trim(),
      hp: honeypot,
      pageUrl: window.location.href,
    };

    const webhookUrl =
      CONTACT_CONFIG.googleSheetIdeasWebhookUrl || CONTACT_CONFIG.googleSheetWebhookUrl;

    try {
      if (webhookUrl) {
        await fetch(webhookUrl, {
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
          particleCount: 65,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (_) {}

      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch (_) {}

      recordSubmissionTimestamp();
      setSubmittedSummary({
        ideaTitle: payload.ideaTitle,
        teamName: payload.teamName,
        subaxisLabel: payload.subaxisTitle || 'ثبت عمومی (بدون انتخاب ریزمحور)',
      });
      setValues({});
      setSelectedMacro('');
      setSelectedDomain('');
      setSelectedSubaxisId('');
      setPreselectedIdeaItemId('');
      showToast('ایده فناورانه شما با موفقیت ثبت و ارسال شد.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Failed to submit idea', err);
      showToast('خطا در ارسال فرم. لطفاً اتصال اینترنت را بررسی کنید.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedSummary) {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <div className="bg-white/85 dark:bg-slate-800/85 backdrop-blur-md rounded-2xl border border-emerald-500/30 p-6 sm:p-8 text-center shadow-glass-light dark:shadow-glass-dark">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={30} />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
            ایده شما با موفقیت ثبت شد!
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
            طرح <strong className="text-slate-900 dark:text-white">«{submittedSummary.ideaTitle}»</strong> برای تیم{' '}
            <strong className="text-slate-900 dark:text-white">{submittedSummary.teamName}</strong> در محور{' '}
            <strong className="text-emerald-600 dark:text-emerald-400">{submittedSummary.subaxisLabel}</strong>{' '}
            در سامانه دریافت ایده ثبت گردید و در کمیته تخصصی بررسی خواهد شد.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setSubmittedSummary(null)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
            >
              <Sparkles size={15} />
              <span>ثبت ایده جدید</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('tree')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              <ListTree size={15} />
              <span>بازگشت به کاوشگر درختی</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const renderField = (field: IdeaFormField) => {
    const val = values[field.id] || '';
    const err = errors[field.id];
    const colClass = field.colSpan === 2 ? 'sm:col-span-2' : '';

    return (
      <div key={field.id} id={`idea-field-${field.id}`} className={colClass}>
        <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">
          {field.label}
          {field.required && <span className="text-rose-500 ms-1">*</span>}
        </label>

        {field.helper && (
          <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mb-2 leading-relaxed">
            {field.helper}
          </p>
        )}

        {field.type === 'textarea' ? (
          <div>
            <textarea
              rows={field.rows || 3}
              value={val}
              maxLength={field.maxLength}
              onChange={(e) => handleFieldChange(field.id, e.target.value)}
              placeholder={field.placeholder}
              className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-900/60 border text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 transition-all ${
                err
                  ? 'border-rose-400 focus:ring-rose-500/30'
                  : 'border-slate-200 dark:border-slate-700/80 focus:ring-emerald-500/30'
              }`}
            />
            {field.maxLength && (
              <div className="mt-1 text-left text-[10px] text-slate-400">
                {toFa(val.length)} / {toFa(field.maxLength)} کاراکتر
              </div>
            )}
          </div>
        ) : field.type === 'radio-cards' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {(field.options || []).map((opt) => {
              const isSelected = val === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleFieldChange(field.id, opt)}
                  aria-pressed={isSelected}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold text-right transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-slate-50/90 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:border-emerald-500/40'
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                      isSelected ? 'border-white bg-white' : 'border-slate-400 dark:border-slate-500'
                    }`}
                  >
                    {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <input
            type={field.type}
            value={val}
            maxLength={field.maxLength}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            dir={field.type === 'tel' || field.type === 'email' ? 'ltr' : 'rtl'}
            className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-900/60 border text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 transition-all ${
              field.type === 'tel' || field.type === 'email' ? 'text-left' : 'text-right'
            } ${
              err
                ? 'border-rose-400 focus:ring-rose-500/30'
                : 'border-slate-200 dark:border-slate-700/80 focus:ring-emerald-500/30'
            }`}
          />
        )}

        {err && (
          <p className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-rose-500">
            <AlertCircle size={12} />
            <span>{err}</span>
          </p>
        )}
      </div>
    );
  };

  const activeMacroTheme =
    selectedSubaxisItem && MACRO_THEMES[selectedSubaxisItem.macro]
      ? MACRO_THEMES[selectedSubaxisItem.macro]
      : null;

  return (
    <div className="max-w-4xl mx-auto py-4 space-y-6">
      {/* Intro & Progress Header Card */}
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-slate-700/80 p-5 sm:p-7 shadow-glass-light dark:shadow-glass-dark">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Lightbulb size={22} />
            </span>
            <div>
              <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {schema.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {schema.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetForm}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-700/70 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>پاک کردن فرم</span>
          </button>
        </div>

        {/* Completion Progress Bar */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
            <span>پیشرفت تکمیل بخش‌های الزامی (پیش‌نویس خودکار ذخیره می‌شود)</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              {toFa(filledRequiredCount)} از {toFa(totalRequiredCount)} ({toFa(progressPct)}٪)
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-200/70 dark:bg-slate-700/60 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Honeypot anti-bot trap (invisible to humans) */}
        <div
          aria-hidden="true"
          className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden"
        >
          <label htmlFor="idea-hp-field">Website</label>
          <input
            id="idea-hp-field"
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        {/* Atlas Cascading Subaxis Selector (Optional, no ID code shown) */}
        <section
          id="idea-field-subaxis"
          className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-slate-700/80 p-5 sm:p-7 shadow-glass-light dark:shadow-glass-dark"
        >
          <div className="flex items-center gap-2 mb-1">
            <Bookmark size={17} className="text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              انتخاب ریزمحور مرتبط از اطلس راهی‌شو (اختیاری)
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            در صورت تمایل، ایده خود را به یکی از {toFa(items.length)} ریزمحور اطلس متصل کنید یا گزینه ایده جدید را انتخاب نمایید.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-3.5">
            {/* Macro Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                ۱. کلان‌محور
              </label>
              <AtlasSelect
                value={selectedMacro}
                onValueChange={handleMacroChange}
                placeholder="همه کلان‌محورها (یا انتخاب کنید...)"
                ariaLabel="انتخاب کلان‌محور"
                options={[
                  { value: '', label: 'همه کلان‌محورها' },
                  ...MACROS.map((m) => ({ value: m, label: m })),
                  {
                    value: CUSTOM_AXIS_VALUE,
                    label: 'سایر / ایده جدید خارج از ریزمحورهای فعلی',
                  },
                ]}
              />
            </div>

            {/* Domain Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                ۲. حوزه تخصصی
              </label>
              <AtlasSelect
                value={selectedDomain}
                onValueChange={handleDomainChange}
                disabled={selectedMacro === CUSTOM_AXIS_VALUE}
                placeholder={
                  selectedMacro === CUSTOM_AXIS_VALUE
                    ? 'ایده آزاد (نیاز به انتخاب حوزه نیست)'
                    : 'همه حوزه‌های مرتبط'
                }
                ariaLabel="انتخاب حوزه تخصصی"
                options={[
                  {
                    value: '',
                    label:
                      selectedMacro === CUSTOM_AXIS_VALUE
                        ? 'ایده آزاد (نیاز به انتخاب حوزه نیست)'
                        : 'همه حوزه‌های مرتبط',
                  },
                  ...availableDomains.map((d) => ({ value: d, label: d })),
                ]}
              />
            </div>
          </div>

          {/* Subaxis Selector (Searchable, no ID code displayed) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
              ۳. عنوان ریزمحور منتخب
            </label>
            <AtlasSelect
              value={selectedSubaxisId}
              onValueChange={handleSubaxisChange}
              searchable
              searchPlaceholder="جست‌وجو در عنوان ریزمحورها..."
              placeholder="انتخاب ریزمحور (اختیاری)..."
              ariaLabel="انتخاب عنوان ریزمحور منتخب"
              options={[
                { value: '', label: 'بدون انتخاب ریزمحور (اختیاری)' },
                {
                  value: CUSTOM_AXIS_VALUE,
                  label: '★ پیشنهاد ایده جدید خارج از ریزمحورهای فعلی',
                },
                ...availableSubaxes.map((item) => ({
                  value: item.id,
                  label: `${item.subaxis} (${item.domain})`,
                })),
              ]}
            />
          </div>

          {/* Selected Subaxis Summary Card (No ID code displayed) */}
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

        {/* Dynamic JSON-Schema Sections */}
        {schema.sections.map((section) => (
          <section
            key={section.id}
            className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-slate-700/80 p-5 sm:p-7 shadow-glass-light dark:shadow-glass-dark"
          >
            <div className="mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {section.title}
              </h2>
              {section.description && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {section.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {section.fields.map((field) => renderField(field))}
            </div>
          </section>
        ))}

        {/* Footer Note & Submit Button */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-slate-700/80 p-5 sm:p-6 shadow-glass-light dark:shadow-glass-dark flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed text-center sm:text-right">
            {schema.footerNote}
          </p>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-bold shadow-md hover:shadow-lg transition-all cursor-pointer shrink-0"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>در حال ثبت و ارسال...</span>
              </>
            ) : (
              <>
                <Send size={16} />
                <span>ثبت نهایی ایده</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
