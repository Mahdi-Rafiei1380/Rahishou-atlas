import React from 'react';
import { Search, ArrowLeft, ListTree, LayoutGrid, Lightbulb } from 'lucide-react';
import { useAtlas } from '../../context/AtlasContext';
import { MACROS, DOMAINS } from '../../lib/constants';
import { toFa } from '../../lib/utils';

export const HomeHero: React.FC = () => {
  const { items, searchQuery, setSearchQuery, setViewMode, openIdeaSubmission } = useAtlas();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setViewMode('tree');
  };

  return (
    <div className="text-center max-w-3xl mx-auto py-8 sm:py-12">
      {/* Kicker */}
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 dark:bg-emerald-400/15 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-semibold mb-4">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>اطلس تعاملی راهی‌شو — ساختار کلان‌محورهای دانشمند</span>
      </div>

      {/* Main Heading */}
      <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-snug mb-4">
        کاوشگر هوشمند فرصت‌های فناورانه و صنعتی
      </h1>

      {/* Lead Text */}
      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto mb-8">
        نقشه جامع مسئله‌های واقعی صنعت و فرصت‌های توسعه محصول در قالب {toFa(MACROS.length)} کلان‌محور دانشمند و {toFa(DOMAINS.length)} حوزه تخصصی؛ برای انتخاب دقیق ایده، شناخت مشتریان بالقوه و تعریف خروجی‌های قابل سنجش در دوره رشد.
      </p>

      {/* Search Bar Form */}
      <form onSubmit={handleSearchSubmit} className="max-w-xl mx-auto mb-6">
        <div className="relative flex items-center bg-white/90 dark:bg-slate-800/90 rounded-2xl shadow-elevated dark:shadow-elevated-dark border border-slate-200/90 dark:border-slate-700/80 p-1.5 focus-within:ring-2 focus-within:ring-emerald-500/40 transition-all">
          <span className="ps-3 text-slate-400">
            <Search size={19} />
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`جست‌وجوی سریع در میان ${toFa(items.length)} ریزمحور و فرصت فناورانه...`}
            className="w-full bg-transparent px-3 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden"
          />
          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shrink-0"
          >
            <span>جست‌وجو</span>
            <ArrowLeft size={14} />
          </button>
        </div>
      </form>

      {/* CTA Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setViewMode('tree')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
        >
          <ListTree size={16} />
          <span>ورود به کاوشگر درختی</span>
        </button>
        <button
          type="button"
          onClick={() => setViewMode('matrix')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-bold border border-slate-200/90 dark:border-slate-700/80 shadow-xs transition-all cursor-pointer"
        >
          <LayoutGrid size={16} />
          <span>مشاهده ماتریس تطبیق کلان‌محورها</span>
        </button>
        <button
          type="button"
          onClick={() => openIdeaSubmission(null)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 text-sm font-bold border border-amber-500/30 shadow-xs transition-all cursor-pointer"
        >
          <Lightbulb size={16} />
          <span>ثبت ایده فناورانه</span>
        </button>
      </div>
    </div>
  );
};
