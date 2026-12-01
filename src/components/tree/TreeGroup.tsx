import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { AtlasItem, GroupingLayer } from '../../types/atlas';
import { MACRO_THEMES, DOMAIN_THEMES } from '../../lib/constants';
import { toFa } from '../../lib/utils';
import { Icon } from '../ui/Icon';

interface TreeGroupProps {
  primaryKey: string;
  list: AtlasItem[];
  groupingLayer: GroupingLayer;
  isSingleGroup: boolean;
  forceOpen: boolean;
  expandSignal: number;
  collapseSignal: number;
  activeItemId: string;
  onSelectItem: (id: string) => void;
  isDark: boolean;
}

export const TreeGroup: React.FC<TreeGroupProps> = ({
  primaryKey,
  list,
  groupingLayer,
  isSingleGroup,
  forceOpen,
  expandSignal,
  collapseSignal,
  activeItemId,
  onSelectItem,
  isDark,
}) => {
  const hasActiveItem = list.some((x) => x.id === activeItemId);
  const [isOpen, setIsOpen] = useState<boolean>(isSingleGroup || hasActiveItem);
  const [openSubgroups, setOpenSubgroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    list.forEach((item) => {
      const secKey = groupingLayer === 'macro' ? item.domain : item.axis;
      if (item.id === activeItemId) {
        initial[secKey] = true;
      }
    });
    return initial;
  });

  // Auto-open group & subgroup when activeItemId moves into this group
  useEffect(() => {
    if (hasActiveItem) {
      setIsOpen(true);
      const active = list.find((x) => x.id === activeItemId);
      if (active) {
        const secKey = groupingLayer === 'macro' ? active.domain : active.axis;
        setOpenSubgroups((prev) => ({ ...prev, [secKey]: true }));
      }
    }
  }, [activeItemId, hasActiveItem, list, groupingLayer]);

  // Open if only one group remains after filtering
  useEffect(() => {
    if (isSingleGroup) {
      setIsOpen(true);
    }
  }, [isSingleGroup]);

  // Respond to "Expand All" button
  useEffect(() => {
    if (expandSignal > 0) {
      setIsOpen(true);
      const allOpen: Record<string, boolean> = {};
      list.forEach((item) => {
        const secKey = groupingLayer === 'macro' ? item.domain : item.axis;
        allOpen[secKey] = true;
      });
      setOpenSubgroups(allOpen);
    }
  }, [expandSignal, list, groupingLayer]);

  // Respond to "Collapse All" button
  useEffect(() => {
    if (collapseSignal > 0) {
      setIsOpen(false);
      setOpenSubgroups({});
    }
  }, [collapseSignal]);

  const isExpanded = forceOpen || isOpen;
  const isMacro = groupingLayer === 'macro';
  const theme = isMacro
    ? MACRO_THEMES[primaryKey] || MACRO_THEMES['امنیت غذایی']
    : DOMAIN_THEMES[primaryKey] || DOMAIN_THEMES['شیمی و مواد'];

  const color = isDark ? theme.darkColor : theme.color;
  const soft = isDark ? theme.darkSoft : theme.soft;
  const border = isDark ? theme.darkBorder : theme.border;

  // Secondary grouping keys
  const secondaryMap = React.useMemo(() => {
    const map = new Map<string, AtlasItem[]>();
    list.forEach((item) => {
      const secKey = isMacro ? item.domain : item.axis;
      if (!map.has(secKey)) map.set(secKey, []);
      map.get(secKey)!.push(item);
    });
    return map;
  }, [list, isMacro]);

  const toggleSubgroup = (secKey: string) => {
    setOpenSubgroups((prev) => ({
      ...prev,
      [secKey]: !prev[secKey],
    }));
  };

  return (
    <div
      className="mb-2 rounded-xl border overflow-hidden transition-colors"
      style={{
        borderColor: border,
        backgroundColor: isDark ? 'rgba(15, 23, 42, 0.5)' : 'rgba(255, 255, 255, 0.7)',
      }}
    >
      {/* Group Header Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isExpanded}
        className="w-full flex items-center justify-between p-3 text-right cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: soft, color }}
          >
            <Icon name={theme.icon} size={15} />
          </span>
          <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 truncate">
            {primaryKey}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className="px-2 py-0.5 rounded-full text-[11px] font-semibold"
            style={{ backgroundColor: soft, color }}
          >
            {toFa(list.length)}
          </span>
          <ChevronDown
            size={16}
            className={`text-slate-400 transition-transform duration-300 ${
              isExpanded ? 'rotate-180' : ''
            }`}
          />
        </div>
      </button>

      {/* Accordion Expansion Body */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-2.5 pb-2.5 pt-1 space-y-1.5 border-t border-slate-100 dark:border-slate-800/60">
              {Array.from(secondaryMap.entries()).map(([secKey, leaves]) => {
                const isOnlySub = secondaryMap.size === 1;
                const isSubOpen =
                  forceOpen || isOnlySub || Boolean(openSubgroups[secKey]);

                return (
                  <div
                    key={secKey}
                    className="rounded-lg bg-slate-100/60 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/40 overflow-hidden"
                  >
                    {/* Subgroup Toggle */}
                    <button
                      type="button"
                      onClick={() => toggleSubgroup(secKey)}
                      aria-expanded={isSubOpen}
                      className="w-full flex items-center justify-between px-2.5 py-2 text-right text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer transition-colors"
                    >
                      <span className="truncate">{secKey}</span>
                      <div className="flex items-center gap-1.5 shrink-0 ps-2">
                        <span className="text-[10px] text-slate-500 font-normal">
                          {toFa(leaves.length)} مورد
                        </span>
                        <ChevronDown
                          size={13}
                          className={`text-slate-400 transition-transform duration-300 ${
                            isSubOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                    </button>

                    {/* Subgroup Leaves */}
                    <AnimatePresence initial={false}>
                      {isSubOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="ps-2 pe-1 pb-1.5 space-y-1">
                            {leaves.map((leaf) => {
                              const isSelected = leaf.id === activeItemId;
                              return (
                                <button
                                  key={leaf.id}
                                  type="button"
                                  onClick={() => onSelectItem(leaf.id)}
                                  className={`w-full text-right flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                                    isSelected
                                      ? 'bg-emerald-600 text-white font-bold shadow-xs'
                                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-700/60'
                                  }`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                      isSelected
                                        ? 'bg-white'
                                        : 'bg-slate-400 dark:bg-slate-600'
                                    }`}
                                  />
                                  <span className="truncate">{leaf.subaxis}</span>
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
