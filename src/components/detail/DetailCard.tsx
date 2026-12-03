import React from 'react';
import { motion } from 'framer-motion';
import {
  MessageSquarePlus,
  Lightbulb,
  Link as LinkIcon,
  Copy,
  Printer,
  Factory,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import { useAtlas } from '../../context/AtlasContext';
import { MACRO_THEMES, DOMAIN_THEMES } from '../../lib/constants';
import { copyToClipboard } from '../../lib/utils';

export const DetailCard: React.FC = () => {
  const {
    activeItem,
    filteredItems,
    selectItemById,
    openFeedbackModal,
    openIdeaSubmission,
    showToast,
    jumpToMacro,
    theme,
  } = useAtlas();

  const isDark = theme === 'dark';

  if (!activeItem) {
    return (
      <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-md rounded-2xl p-8 text-center border border-slate-200 dark:border-slate-700 text-slate-500">
        ریزمحوری مطابق فیلتر فعلی برای نمایش وجود ندارد.
      </div>
    );
  }

  const mt = MACRO_THEMES[activeItem.macro] || MACRO_THEMES['امنیت غذایی'];
  const dt = DOMAIN_THEMES[activeItem.domain] || DOMAIN_THEMES['شیمی و مواد'];

  const macroColor = isDark ? mt.darkColor : mt.color;
  const macroSoft = isDark ? mt.darkSoft : mt.soft;
  const macroBorder = isDark ? mt.darkBorder : mt.border;

  const domainColor = isDark ? dt.darkColor : dt.color;

  const productsList = (activeItem.products || '')
    .split('؛')
    .map((p) => p.trim())
    .filter(Boolean);

  // Prev / Next item in current filtered list
  const currentIndex = filteredItems.findIndex((x) => x.id === activeItem.id);
  const prevItem = currentIndex > 0 ? filteredItems[currentIndex - 1] : null;
  const nextItem =
    currentIndex >= 0 && currentIndex < filteredItems.length - 1
      ? filteredItems[currentIndex + 1]
      : null;

  // Actions
  const handleCopyLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('id', activeItem.id);
    const ok = await copyToClipboard(url.toString());
    if (ok) showToast('لینک مستقیم این ریزمحور کپی شد.');
  };

  const handleCopySpec = async () => {
    const spec = `شناسه: ${activeItem.id}
عنوان ریزمحور: ${activeItem.subaxis}
کلان‌محور دانشمند: ${activeItem.macro}
حوزه تخصصی: ${activeItem.domain}
محور اصلی: ${activeItem.axis}
شرح مسئله: ${activeItem.description}
نمونه محصولات: ${activeItem.products}
صنایع هدف: ${activeItem.industry}
خروجی رشد: ${activeItem.outcome}`;

    const ok = await copyToClipboard(spec);
    if (ok) showToast('مشخصات کامل این ریزمحور کپی شد.');
  };

  const handlePrint = () => {
    const prevTitle = document.title;
    document.title = `${activeItem.subaxis} — درخت فرصت‌های فناورانه راهی‌شو`;
    const restoreTitle = () => {
      document.title = prevTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };
    window.addEventListener('afterprint', restoreTitle);
    window.print();
    setTimeout(restoreTitle, 1000);
  };

  return (
    <motion.article
      key={activeItem.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-slate-700/80 shadow-glass-light dark:shadow-glass-dark p-5 sm:p-7 transition-colors detail-card-print"
    >
      {/* Top Bar: Macro badge + Action icons */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        {/* Macro Pill button */}
        <button
          type="button"
          onClick={() => jumpToMacro(activeItem.macro)}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border transition-transform hover:scale-105 cursor-pointer"
          style={{
            backgroundColor: macroSoft,
            borderColor: macroBorder,
            color: macroColor,
          }}
          title="فیلتر بر اساس این کلان‌محور دانشمند"
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: macroColor }}
          />
          <span>کلان‌محور دانشمند: {activeItem.macro}</span>
        </button>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 no-print print:hidden">
          <button
            type="button"
            onClick={() => openIdeaSubmission(activeItem)}
            title="ثبت ایده برای این ریزمحور"
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Lightbulb size={14} />
            <span className="hidden sm:inline">ثبت ایده</span>
          </button>
          <button
            type="button"
            onClick={() => openFeedbackModal(activeItem)}
            title="ثبت نظر یا پیشنهاد اصلاحی برای این ریزمحور"
            className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700/80 hover:bg-emerald-500/10 dark:hover:bg-emerald-400/20 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 border border-slate-200 dark:border-slate-600/60 flex items-center justify-center transition-colors cursor-pointer"
          >
            <MessageSquarePlus size={15} />
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            title="کپی لینک مستقیم"
            className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700/80 hover:bg-sky-500/10 dark:hover:bg-sky-400/20 text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 border border-slate-200 dark:border-slate-600/60 flex items-center justify-center transition-colors cursor-pointer"
          >
            <LinkIcon size={15} />
          </button>
          <button
            type="button"
            onClick={handleCopySpec}
            title="کپی مشخصات کامل محور"
            className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700/80 hover:bg-amber-500/10 dark:hover:bg-amber-400/20 text-slate-600 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 border border-slate-200 dark:border-slate-600/60 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Copy size={15} />
          </button>
          <button
            type="button"
            onClick={handlePrint}
            title="چاپ یا ذخیره PDF"
            className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700/80 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600/60 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Printer size={15} />
          </button>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-2">
        <span
          className="font-semibold flex items-center gap-1"
          style={{ color: domainColor }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full inline-block"
            style={{ backgroundColor: domainColor }}
          />
          {activeItem.domain}
        </span>
        <span>‹</span>
        <span>{activeItem.axis}</span>
      </div>

      {/* Main Title (Subaxis) */}
      <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-tight mb-6">
        {activeItem.subaxis}
      </h2>

      {/* Section 1: Description */}
      <div className="mb-6">
        <h3 className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">
          <span className="w-1 h-3.5 rounded-full bg-emerald-500" />
          شرح مسئله، دامنه و حدود ایده‌پردازی
        </h3>
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed text-justify bg-slate-50/70 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80">
          {activeItem.description}
        </p>
      </div>

      {/* Section 2: Products */}
      <div className="mb-6">
        <h3 className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mb-2.5">
          <span className="w-1 h-3.5 rounded-full bg-emerald-500" />
          نمونه محصولات قابل تعریف
        </h3>
        <div className="flex flex-wrap gap-2 mb-2">
          {productsList.map((prod, idx) => (
            <span
              key={idx}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-700/60 text-slate-800 dark:text-slate-200 text-xs font-semibold border border-slate-200/80 dark:border-slate-600/50"
            >
              {prod}
            </span>
          ))}
        </div>
        <p className="text-[11px] text-slate-400 dark:text-slate-500">
          مثال‌ها صرفاً برای ایده‌پردازی هستند و تیم می‌تواند محصول یا خدمت متفاوتی در همین دامنه پیشنهاد دهد.
        </p>
      </div>

      {/* Section 3: Industry & Outcome Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-6">
        {/* Industry */}
        <div className="bg-slate-50/80 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80">
          <h4 className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
            <Factory size={16} className="text-emerald-600 dark:text-emerald-400" />
            صنایع و مشتریان بالقوه
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-normal">
            {activeItem.industry}
          </p>
        </div>

        {/* Outcome */}
        <div className="bg-slate-50/80 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80">
          <h4 className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
            <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400" />
            خروجی قابل سنجش در دوره رشد
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-normal">
            {activeItem.outcome}
          </p>
        </div>
      </div>

      {/* Section 4: Alignment Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-100/60 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800 text-xs mb-6">
        <div>
          <span className="text-[11px] text-slate-400 block mb-0.5">کلان‌محور دانشمند:</span>
          <span className="font-bold text-slate-800 dark:text-slate-200">{activeItem.macro}</span>
        </div>
        <div>
          <span className="text-[11px] text-slate-400 block mb-0.5">حوزه تخصصی:</span>
          <span className="font-bold text-slate-800 dark:text-slate-200">{activeItem.domain}</span>
        </div>
        <div>
          <span className="text-[11px] text-slate-400 block mb-0.5">محور اصلی:</span>
          <span className="font-bold text-slate-800 dark:text-slate-200">{activeItem.axis}</span>
        </div>
      </div>

      {/* Prev / Next Leaf Navigation & Footer Note */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-[11px] text-slate-400 leading-normal max-w-sm text-center sm:text-right print:max-w-none print:text-slate-600">
          صنایع نام‌برده صرفاً بازارهای بالقوه هستند و ارزیابی فنی و سطح حمایت در کمیته تخصصی انجام می‌شود.
        </p>

        <div className="flex items-center gap-2 shrink-0 no-print print:hidden">
          {prevItem && (
            <button
              type="button"
              onClick={() => selectItemById(prevItem.id)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer transition-colors"
              title={prevItem.subaxis}
            >
              <ChevronRight size={15} />
              <span>ریزمحور قبلی</span>
            </button>
          )}

          {nextItem && (
            <button
              type="button"
              onClick={() => selectItemById(nextItem.id)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer transition-colors"
              title={nextItem.subaxis}
            >
              <span>ریزمحور بعدی</span>
              <ChevronLeft size={15} />
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
};
