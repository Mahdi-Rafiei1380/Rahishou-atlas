import React from 'react';
import { useAtlas } from '../../context/AtlasContext';
import { toFa } from '../../lib/utils';
import { MACROS, DOMAINS } from '../../lib/constants';

export const QuickStats: React.FC = () => {
  const { items } = useAtlas();

  const totalAxes = React.useMemo(() => {
    return new Set(items.map((x) => x.axis)).size;
  }, [items]);

  const stats = [
    { label: 'کلان‌محور دانشمند', value: toFa(MACROS.length) },
    { label: 'حوزه تخصصی', value: toFa(DOMAINS.length) },
    { label: 'محور اصلی', value: toFa(totalAxes) },
    { label: 'ریزمحور فناورانه', value: toFa(items.length) },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto my-8">
      {stats.map((s, idx) => (
        <div
          key={idx}
          className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-md rounded-2xl p-4 text-center border border-slate-200/80 dark:border-slate-700/60 shadow-glass-light dark:shadow-glass-dark transition-transform hover:-translate-y-0.5"
        >
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mb-1">
            {s.value}
          </div>
          <div className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
            {s.label}
          </div>
        </div>
      ))}
    </div>
  );
};
