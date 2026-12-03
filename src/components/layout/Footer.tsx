import React from 'react';
import { MessageSquarePlus } from 'lucide-react';
import { useAtlas } from '../../context/AtlasContext';
import { CONTACT_CONFIG } from '../../lib/constants';

export const Footer: React.FC = () => {
  const { openFeedbackPage } = useAtlas();

  return (
    <footer className="mt-auto border-t border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md py-5 transition-colors no-print print:hidden">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Brand & Subtitle */}
        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            درخت فرصت‌های فناورانه (راهی‌شو)
          </span>
          <span className="text-slate-400 dark:text-slate-600">·</span>
          <span>ارتباط با ما و ثبت نظر و پیشنهاد</span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Bale */}
          <a
            href={CONTACT_CONFIG.baleUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="پیام‌رسان بله"
            className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-500/10 dark:hover:bg-emerald-400/20 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center transition-all cursor-pointer"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3a9 9 0 0 0-7.75 13.56L3 21l4.6-1.21A9 9 0 1 0 12 3Z" />
              <path d="m8.8 12.2 2.2 2.2 4.4-4.6" />
            </svg>
          </a>

          {/* Telegram */}
          <a
            href={CONTACT_CONFIG.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="کانال یا پشتیبانی تلگرام"
            className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-sky-500/10 dark:hover:bg-sky-400/20 text-slate-600 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center transition-all cursor-pointer"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m21.5 4.5-3.2 15.2c-.24 1.07-.88 1.33-1.78.83l-4.92-3.63-2.37 2.28c-.26.26-.48.48-.99.48l.35-5.01 9.12-8.24c.4-.35-.09-.55-.62-.2L5.82 13.28l-4.86-1.52c-1.06-.33-1.08-1.06.22-1.57L20.17 2.87c.88-.32 1.65.21 1.33 1.63Z" />
            </svg>
          </a>

          {/* Open Feedback Page (General Mode) */}
          <button
            type="button"
            onClick={() => openFeedbackPage(null)}
            title="ثبت نظر و پیشنهاد"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <MessageSquarePlus size={14} />
            <span>ثبت نظر و پیشنهاد</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
