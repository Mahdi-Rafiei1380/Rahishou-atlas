import React from 'react';
import { motion } from 'framer-motion';
import { useAtlas } from '../../context/AtlasContext';
import { DOMAIN_THEMES, MACRO_THEMES, DOMAINS, MACROS } from '../../lib/constants';
import { toFa } from '../../lib/utils';

export const SubfilterBar: React.FC = () => {
  const {
    items,
    groupingLayer,
    selectedMacro,
    selectedDomain,
    setSelectedMacro,
    setSelectedDomain,
    theme,
  } = useAtlas();

  const isDark = theme === 'dark';

  const isMacroLayer = groupingLayer === 'macro' && Boolean(selectedMacro);
  const isDomainLayer = groupingLayer === 'domain' && Boolean(selectedDomain);

  if (!isMacroLayer && !isDomainLayer) return null;

  const matchingItems = isMacroLayer
    ? items.filter((x) => x.macro === selectedMacro)
    : items.filter((x) => x.domain === selectedDomain);

  const options = isMacroLayer
    ? DOMAINS.filter((d) => matchingItems.some((x) => x.domain === d))
    : MACROS.filter((m) => matchingItems.some((x) => x.macro === m));

  if (options.length <= 1) return null;

  const activeValue = isMacroLayer ? selectedDomain : selectedMacro;
  const setActiveValue = isMacroLayer ? setSelectedDomain : setSelectedMacro;
  const themes = isMacroLayer ? DOMAIN_THEMES : MACRO_THEMES;
  const labelText = isMacroLayer ? 'فیلتر حوزه تخصصی:' : 'فیلتر کلان‌محور دانشمند:';
  const allLabelText = isMacroLayer ? 'همه حوزه‌ها' : 'همه کلان‌محورها';

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-center gap-2 overflow-x-auto py-2.5 mb-5 no-scrollbar"
    >
      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
        {labelText}
      </span>

      <button
        type="button"
        onClick={() => setActiveValue('')}
        className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
          !activeValue
            ? 'bg-emerald-600 text-white shadow-xs'
            : 'bg-slate-200/70 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
        }`}
      >
        {allLabelText} ({toFa(matchingItems.length)})
      </button>

      {options.map((opt) => {
        const isSelected = activeValue === opt;
        const count = matchingItems.filter((x) =>
          isMacroLayer ? x.domain === opt : x.macro === opt
        ).length;
        const t = themes[opt];
        const color = t ? (isDark ? t.darkColor : t.color) : '#2E6F40';

        return (
          <button
            key={opt}
            type="button"
            onClick={() => setActiveValue(isSelected ? '' : opt)}
            className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
              isSelected
                ? 'text-white shadow-xs'
                : 'bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700'
            }`}
            style={{
              backgroundColor: isSelected ? color : undefined,
              borderColor: isSelected ? color : undefined,
            }}
          >
            {opt} ({toFa(count)})
          </button>
        );
      })}
    </motion.div>
  );
};
