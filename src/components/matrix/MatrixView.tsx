import React from 'react';
import { useAtlas } from '../../context/AtlasContext';
import { MACROS, DOMAINS, MACRO_THEMES } from '../../lib/constants';
import { toFa } from '../../lib/utils';
import { Icon } from '../ui/Icon';

export const MatrixView: React.FC = () => {
  const { items, jumpToMacro, jumpToMatrixCell, theme } = useAtlas();
  const isDark = theme === 'dark';

  const totalItems = items.length;
  const maxMacroCount = Math.max(
    ...MACROS.map((m) => items.filter((x) => x.macro === m).length),
    1
  );

  return (
    <div className="py-4 space-y-8">
      {/* 1. Macro Distribution Bars */}
      <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-slate-700/80 p-5 sm:p-7 shadow-glass-light dark:shadow-glass-dark">
        <div className="mb-6">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            توزیع فرصت‌های فناورانه بر اساس کلان‌محورهای دانشمند
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            برای ورود مستقیم به درخت فرصت‌های هر کلان‌محور، روی نوار آن کلیک کنید.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {MACROS.map((macro) => {
            const count = items.filter((x) => x.macro === macro).length;
            const pct = Math.round((count / totalItems) * 100);
            const fillWidth = Math.round((count / maxMacroCount) * 100);
            const t = MACRO_THEMES[macro];
            const color = isDark ? t.darkColor : t.color;
            const soft = isDark ? t.darkSoft : t.soft;

            return (
              <button
                key={macro}
                type="button"
                onClick={() => jumpToMacro(macro)}
                className="group p-3 rounded-xl bg-slate-50/80 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/80 text-right hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
                      style={{ backgroundColor: soft, color }}
                    >
                      <Icon name={t.icon} size={12} />
                    </span>
                    <span className="truncate">{macro}</span>
                  </span>
                  <span className="shrink-0 text-slate-500 font-normal ps-2">
                    {toFa(count)} مورد ({toFa(pct)}٪)
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-slate-200/80 dark:bg-slate-700/60 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500 group-hover:brightness-110"
                    style={{
                      width: `${fillWidth}%`,
                      backgroundColor: color,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Cross-matching Matrix Table */}
      <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-slate-700/80 p-5 sm:p-7 shadow-glass-light dark:shadow-glass-dark">
        <div className="mb-6">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            ماتریس تطبیق کلان‌محورهای دانشمند × حوزه‌های تخصصی
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            روی هر عدد کلیک کنید تا دقیقاً همان تقاطع در کاوشگر درختی فیلتر و باز شود.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-700/80">
          <table className="w-full text-xs text-right border-collapse min-w-[750px]">
            <thead>
              <tr className="bg-slate-100/90 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-700">
                <th className="p-3 font-bold text-slate-800 dark:text-slate-200 sticky start-0 bg-slate-100 dark:bg-slate-900 z-10 w-44">
                  کلان‌محور \ حوزه تخصصی
                </th>
                {DOMAINS.map((domain) => (
                  <th
                    key={domain}
                    className="p-2 font-semibold text-slate-600 dark:text-slate-400 text-center"
                    title={domain}
                  >
                    <div className="truncate max-w-[85px] mx-auto">{domain}</div>
                  </th>
                ))}
                <th className="p-3 font-bold text-slate-800 dark:text-slate-200 text-center w-16">
                  مجموع
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {MACROS.map((macro) => {
                const rowItems = items.filter((x) => x.macro === macro);
                const t = MACRO_THEMES[macro];
                const color = isDark ? t.darkColor : t.color;

                return (
                  <tr
                    key={macro}
                    className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="p-3 font-semibold text-slate-900 dark:text-slate-100 sticky start-0 bg-white/95 dark:bg-slate-900/95 z-10">
                      <button
                        type="button"
                        onClick={() => jumpToMacro(macro)}
                        className="text-right hover:underline truncate max-w-[170px] block cursor-pointer"
                        style={{ color }}
                      >
                        {macro}
                      </button>
                    </td>

                    {DOMAINS.map((domain) => {
                      const count = rowItems.filter((x) => x.domain === domain).length;

                      return (
                        <td key={domain} className="p-2 text-center">
                          {count > 0 ? (
                            <button
                              type="button"
                              onClick={() => jumpToMatrixCell(macro, domain)}
                              className="w-7 h-7 rounded-lg text-xs font-bold inline-flex items-center justify-center transition-all hover:scale-110 cursor-pointer"
                              style={{
                                backgroundColor: isDark
                                  ? 'rgba(74, 222, 128, 0.15)'
                                  : 'rgba(46, 111, 64, 0.1)',
                                color,
                              }}
                              title={`${macro} × ${domain}: ${toFa(count)} مورد`}
                            >
                              {toFa(count)}
                            </button>
                          ) : (
                            <span className="text-slate-300 dark:text-slate-700">·</span>
                          )}
                        </td>
                      );
                    })}

                    <td className="p-3 text-center font-bold text-slate-900 dark:text-white">
                      {toFa(rowItems.length)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 dark:bg-slate-900/80 font-bold border-t border-slate-200 dark:border-slate-700">
                <td className="p-3 sticky start-0 bg-slate-50 dark:bg-slate-900 z-10">
                  مجموع
                </td>
                {DOMAINS.map((domain) => {
                  const domainCount = items.filter((x) => x.domain === domain).length;
                  return (
                    <td key={domain} className="p-2 text-center text-emerald-600 dark:text-emerald-400">
                      {toFa(domainCount)}
                    </td>
                  );
                })}
                <td className="p-3 text-center text-emerald-600 dark:text-emerald-400 font-extrabold">
                  {toFa(totalItems)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
};
