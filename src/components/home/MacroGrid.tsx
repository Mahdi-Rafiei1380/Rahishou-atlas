import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';
import { useAtlas } from '../../context/AtlasContext';
import { MACROS, MACRO_THEMES } from '../../lib/constants';
import { toFa } from '../../lib/utils';
import { Icon } from '../ui/Icon';

export const MacroGrid: React.FC = () => {
  const { items, jumpToMacro, theme } = useAtlas();
  const isDark = theme === 'dark';

  return (
    <div className="my-10">
      <div className="text-center sm:text-right mb-6">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          دسترسی مستقیم به کلان‌محورهای دانشمند
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          روی هر کلان‌محور کلیک کنید تا مستقیماً وارد شاخه مربوطه در کاوشگر درختی شوید.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {MACROS.map((macro, idx) => {
          const t = MACRO_THEMES[macro];
          const count = items.filter((x) => x.macro === macro).length;
          const cardColor = isDark ? t.darkColor : t.color;
          const cardSoft = isDark ? t.darkSoft : t.soft;
          const cardBorder = isDark ? t.darkBorder : t.border;

          return (
            <motion.button
              key={macro}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04, duration: 0.35 }}
              onClick={() => jumpToMacro(macro)}
              className="group relative flex flex-col justify-between p-4 rounded-2xl text-right cursor-pointer border transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 overflow-hidden"
              style={{
                backgroundColor: isDark ? 'rgba(15, 23, 42, 0.75)' : 'rgba(255, 255, 255, 0.85)',
                borderColor: cardBorder,
              }}
            >
              {/* Corner soft accent background wash */}
              <div
                className="absolute top-0 right-0 w-24 h-24 rounded-bl-full pointer-events-none opacity-20 dark:opacity-30 group-hover:scale-125 transition-transform duration-500"
                style={{ backgroundColor: cardColor }}
              />

              <div className="flex items-start justify-between gap-3 mb-3">
                <span
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110"
                  style={{
                    backgroundColor: cardSoft,
                    color: cardColor,
                  }}
                >
                  <Icon name={t.icon} size={20} />
                </span>
                <span
                  className="px-2 py-0.5 text-xs font-semibold rounded-full border"
                  style={{
                    backgroundColor: cardSoft,
                    borderColor: cardBorder,
                    color: cardColor,
                  }}
                >
                  {toFa(count)} ریزمحور
                </span>
              </div>

              <div>
                <h3 className="font-bold text-sm sm:text-base text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2 min-h-[44px]">
                  {macro}
                </h3>
              </div>

              <div className="mt-4 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                <span>ورود به شاخه</span>
                <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
