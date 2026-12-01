import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Layers, Compass } from 'lucide-react';
import { useAtlas } from '../../context/AtlasContext';
import { MACROS, DOMAINS, MACRO_THEMES, DOMAIN_THEMES } from '../../lib/constants';
import { GroupingLayer } from '../../types/atlas';
import { toFa } from '../../lib/utils';
import { Icon } from '../ui/Icon';

export const CategoryStrip: React.FC = () => {
  const {
    items,
    groupingLayer,
    setGroupingLayer,
    selectedMacro,
    selectedDomain,
    setSelectedMacro,
    setSelectedDomain,
    clearFilters,
    theme,
  } = useAtlas();

  const isDark = theme === 'dark';
  const isMacro = groupingLayer === 'macro';
  const list = isMacro ? MACROS : DOMAINS;
  const themes = isMacro ? MACRO_THEMES : DOMAIN_THEMES;
  const activeSelected = isMacro ? selectedMacro : selectedDomain;

  const layerItems: { id: GroupingLayer; label: string; icon: React.ReactNode }[] = [
    { id: 'macro', label: 'کلان‌محور دانشمند', icon: <Layers size={13} /> },
    { id: 'domain', label: 'حوزه تخصصی', icon: <Compass size={13} /> },
  ];

  const handleToggle = (key: string) => {
    if (isMacro) {
      setSelectedMacro(selectedMacro === key ? '' : key);
      setSelectedDomain('');
    } else {
      setSelectedDomain(selectedDomain === key ? '' : key);
      setSelectedMacro('');
    }
  };

  const hasFilter = Boolean(selectedMacro || selectedDomain);

  return (
    <section className="mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
        {/* Title & Count */}
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm sm:text-base text-slate-800 dark:text-slate-100">
            {isMacro ? 'کلان‌محورهای دانشمند' : 'حوزه‌های تخصصی'}
          </span>
          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-200/70 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300">
            {toFa(list.length)} {isMacro ? 'کلان‌محور' : 'حوزه'}
          </span>
        </div>

        {/* Layer Switcher & Reset Filter */}
        <div className="flex flex-wrap items-center gap-2">
          {hasFilter && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-200/80 dark:bg-slate-800/80 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>نمایش همه فرصت‌ها</span>
            </button>
          )}

          {/* Grouping Layer Segmented Control */}
          <div
            role="group"
            aria-label="لایه دسته‌بندی درخت"
            className="inline-flex items-center gap-1 bg-slate-200/60 dark:bg-slate-800/60 p-1 rounded-xl border border-slate-300/40 dark:border-slate-700/50"
          >
            <span className="hidden sm:inline text-[11px] font-medium text-slate-500 dark:text-slate-400 px-1.5">
              لایه درخت:
            </span>
            {layerItems.map((layer) => {
              const isSelected = groupingLayer === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setGroupingLayer(layer.id)}
                  aria-pressed={isSelected}
                  className={`relative flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                    isSelected
                      ? 'text-slate-900 dark:text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="activeLayerIndicator"
                      className="absolute inset-0 bg-white dark:bg-slate-700/90 rounded-lg shadow-xs"
                      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1">
                    {layer.icon}
                    <span>{layer.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Cards Grid with calm, staggered layer switch */}
      <AnimatePresence mode="wait">
        <motion.div
          key={groupingLayer}
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                duration: 0.32,
                ease: [0.22, 1, 0.36, 1],
                staggerChildren: 0.035,
              },
            },
            exit: {
              opacity: 0,
              y: -6,
              transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
            },
          }}
          className={`grid gap-2.5 ${
            isMacro
              ? 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-8'
              : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-9'
          }`}
        >
          {list.map((key) => {
            const t = themes[key];
            const isSelected = activeSelected === key;
            const count = items.filter((x) =>
              isMacro ? x.macro === key : x.domain === key
            ).length;

            const cardColor = isDark ? t.darkColor : t.color;
            const cardSoft = isDark ? t.darkSoft : t.soft;
            const cardBorder = isDark ? t.darkBorder : t.border;

            return (
              <motion.button
                key={key}
                type="button"
                variants={{
                  hidden: { opacity: 0, y: 10, scale: 0.97 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
                  },
                }}
                onClick={() => handleToggle(key)}
                className={`group relative flex flex-col items-center justify-between p-2.5 rounded-xl border text-center transition-colors cursor-pointer ${
                  isSelected
                    ? 'ring-2 shadow-sm -translate-y-0.5'
                    : 'bg-white/70 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
                style={{
                  borderColor: isSelected ? cardColor : cardBorder,
                  backgroundColor: isSelected ? cardSoft : undefined,
                }}
              >
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center mb-1.5 transition-transform group-hover:scale-110"
                  style={{
                    backgroundColor: cardSoft,
                    color: cardColor,
                  }}
                >
                  <Icon name={t.icon} size={16} />
                </span>

                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 line-clamp-2 min-h-[30px] leading-tight mb-1">
                  {key}
                </span>

                <span
                  className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor: isSelected ? cardColor : cardSoft,
                    color: isSelected ? '#ffffff' : cardColor,
                  }}
                >
                  {toFa(count)}
                </span>
              </motion.button>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </section>
  );
};
