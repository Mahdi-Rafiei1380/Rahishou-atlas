import React, { useState } from 'react';
import { X, Send, Bookmark, MessageSquarePlus, Loader2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAtlas } from '../../context/AtlasContext';
import { CONTACT_CONFIG } from '../../lib/constants';

export const FeedbackModal: React.FC = () => {
  const {
    isFeedbackModalOpen,
    closeFeedbackModal,
    feedbackItem,
    showToast,
  } = useAtlas();

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [type, setType] = useState('پیشنهاد درباره ریزمحور');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isFeedbackModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setIsSubmitting(true);

    const payload = {
      recordType: 'feedback',
      name: name.trim(),
      contact: contact.trim(),
      type,
      message: message.trim(),
      subaxisId: feedbackItem ? feedbackItem.id : '',
      subaxisTitle: feedbackItem ? feedbackItem.subaxis : '',
      macro: feedbackItem ? feedbackItem.macro : '',
      domain: feedbackItem ? feedbackItem.domain : '',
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

      // Celebrate success with confetti
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch (_) {}

      showToast('پیام شما با موفقیت در سامانه ثبت شد و بررسی خواهد شد.');
      setName('');
      setContact('');
      setMessage('');
      closeFeedbackModal();
    } catch (err) {
      console.error('Failed to submit feedback to Google Sheets', err);
      showToast('خطا در ارتباط با سرور. لطفاً از طریق بله یا تلگرام پیام دهید.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
        onClick={closeFeedbackModal}
        aria-hidden="true"
      />

      {/* Modal Dialog Card */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedbackModalTitle"
        className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 overflow-hidden z-10"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <MessageSquarePlus size={20} />
            <h2
              id="feedbackModalTitle"
              className="text-base font-bold text-slate-900 dark:text-white"
            >
              ثبت نظر و پیشنهاد
            </h2>
          </div>
          <button
            type="button"
            onClick={closeFeedbackModal}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Context Banner (if triggered for a specific subaxis) */}
        {feedbackItem && (
          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-emerald-500/10 dark:bg-emerald-400/15 border border-emerald-500/20 text-xs text-emerald-800 dark:text-emerald-200 mb-4">
            <Bookmark size={15} className="shrink-0 mt-0.5 text-emerald-600" />
            <div>
              <span>پیشنهاد درباره: </span>
              <strong>{feedbackItem.subaxis}</strong>
              <span className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80 block mt-0.5">
                ({feedbackItem.macro} · {feedbackItem.domain})
              </span>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                نام (اختیاری)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="نام و نام خانوادگی"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                ایمیل یا شماره تماس (اختیاری)
              </label>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="برای دریافت پاسخ"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              موضوع پیام
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
            >
              <option value="پیشنهاد درباره ریزمحور">پیشنهاد اصلاح یا تکمیل ریزمحور</option>
              <option value="پیشنهاد موضوع جدید">پیشنهاد فرصت فناورانه جدید</option>
              <option value="نظر و پیام عمومی">نظر، انتقاد یا پیام عمومی</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              متن نظر یا پیشنهاد <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="دیدگاه، پیشنهاد اصلاحی یا ایده نوآورانه خود را بنویسید..."
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>

          {/* Footer & Submit */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-[11px] text-slate-400 text-center sm:text-right">
              پیام شما مستقیماً در شیت ارزیابی ثبت خواهد شد.
            </span>
            <button
              type="submit"
              disabled={isSubmitting || !message.trim()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>در حال ارسال...</span>
                </>
              ) : (
                <>
                  <Send size={14} />
                  <span>ارسال پیام</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
