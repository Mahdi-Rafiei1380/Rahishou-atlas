import React from 'react';
import { motion } from 'framer-motion';
import { Home, ListTree, Lightbulb } from 'lucide-react';
import { useAtlas } from '../../context/AtlasContext';
import { ViewMode } from '../../types/atlas';
import { DayNightToggle } from './DayNightToggle';
import shorouLogo from '../../assets/shorou-logo.png';

export const Header: React.FC = () => {
  const {
    viewMode,
    setViewMode,
  } = useAtlas();

  const navItems: { id: ViewMode; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'خانه', icon: <Home size={14} /> },
    { id: 'tree', label: 'کاوشگر درختی', icon: <ListTree size={14} /> },
    { id: 'submit', label: 'ثبت ایده', icon: <Lightbulb size={14} /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/75 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 shadow-xs transition-colors duration-300 no-print print:hidden">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 min-h-16 py-2 flex flex-wrap items-center justify-between gap-2.5">
        {/* Brand */}
        <button
          type="button"
          onClick={() => setViewMode('home')}
          className="flex items-center gap-3 text-slate-800 dark:text-slate-100 hover:opacity-90 transition-opacity cursor-pointer group"
          title="بازگشت به صفحه خانه"
        >
          <span className="inline-flex items-center justify-center rounded-xl transition-transform group-hover:scale-105 dark:bg-white/95 dark:px-2 dark:py-0.5 dark:shadow-xs">
            <img
              src={shorouLogo}
              alt="لوگوی شتابدهنده شروع"
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </span>
          <span className="font-bold text-sm sm:text-lg tracking-tight whitespace-nowrap">
            درخت فرصت‌های فناورانه
          </span>
        </button>

        {/* Navigation Controls & Theme Toggle (Fixed across all views) */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Main View Segmented Control */}
          <nav
            aria-label="نمای صفحه"
            className="inline-flex items-center flex-wrap bg-slate-200/60 dark:bg-slate-800/60 p-1 rounded-xl border border-slate-300/40 dark:border-slate-700/50"
          >
            {navItems.map((item) => {
              const isActive = viewMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setViewMode(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-sm font-medium rounded-lg cursor-pointer transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-slate-900 dark:text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTabIndicator"
                      className="absolute inset-0 bg-white dark:bg-slate-700/90 rounded-lg shadow-xs"
                      transition={{ type: 'spring', bounce: 0.18, duration: 0.35 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Interactive Day/Night Toggle */}
          <DayNightToggle />
        </div>
      </div>
    </header>
  );
};
