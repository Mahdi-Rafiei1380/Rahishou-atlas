import React from 'react';
import { useAtlas } from '../../context/AtlasContext';

export const DayNightToggle: React.FC = () => {
  const { theme, toggleTheme } = useAtlas();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
      title={isDark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
      onClick={toggleTheme}
      dir="ltr"
      className={`group relative inline-flex items-center w-[58px] h-[30px] rounded-full p-[3px] cursor-pointer overflow-hidden border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-500 focus-visible:outline-offset-2 ${
        isDark
          ? 'bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 border-slate-700/80 shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)]'
          : 'bg-gradient-to-b from-sky-400 via-sky-300 to-cyan-200 border-sky-300/80 shadow-[inset_0_2px_5px_rgba(14,116,144,0.2)]'
      }`}
    >
      {/* Twinkling Stars (Visible in Dark Mode) */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-all duration-500 ${
          isDark ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3'
        }`}
      >
        <span className="absolute top-[6px] left-[9px] w-[2px] h-[2px] rounded-full bg-white animate-pulse" />
        <span className="absolute top-[16px] left-[14px] w-[2.5px] h-[2.5px] rounded-full bg-amber-100" />
        <span className="absolute top-[8px] left-[22px] w-[1.5px] h-[1.5px] rounded-full bg-sky-100 animate-pulse" />
        <span className="absolute bottom-[6px] left-[24px] w-[2px] h-[2px] rounded-full bg-white/80" />
        {/* Subtle shooting star */}
        <span
          className={`absolute top-[9px] left-[11px] w-[10px] h-[1px] bg-gradient-to-r from-transparent via-white to-white/90 rounded-full -rotate-25 transition-all duration-700 ${
            isDark ? 'opacity-70 translate-x-0 translate-y-0' : 'opacity-0 -translate-x-2 -translate-y-1'
          }`}
        />
      </span>

      {/* Soft Clouds (Visible in Light Mode) */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-all duration-500 ${
          isDark ? 'opacity-0 translate-y-3 translate-x-2' : 'opacity-100 translate-y-0 translate-x-0'
        }`}
      >
        <span className="absolute bottom-[3px] right-[7px] w-[14px] h-[7px] rounded-full bg-white/90 shadow-xs" />
        <span className="absolute bottom-[6px] right-[12px] w-[8px] h-[8px] rounded-full bg-white/95" />
        <span className="absolute top-[5px] right-[18px] w-[9px] h-[4.5px] rounded-full bg-white/75" />
      </span>

      {/* Sun / Moon Eclipse Knob */}
      <span
        aria-hidden="true"
        className={`relative z-10 w-[22px] h-[22px] rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isDark
            ? 'translate-x-[28px] bg-slate-100 shadow-[0_0_10px_rgba(241,245,249,0.55)]'
            : 'translate-x-0 bg-gradient-to-br from-yellow-200 via-amber-300 to-amber-500 shadow-[0_0_10px_rgba(251,191,36,0.75)]'
        }`}
      >
        {/* Eclipse Shadow Carve-out for Crescent Moon */}
        <span
          className={`absolute -top-[2px] -left-[3px] w-[18px] h-[18px] rounded-full bg-slate-900 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDark ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
          }`}
        />
      </span>
    </button>
  );
};
