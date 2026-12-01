import React from 'react';
import { useAtlas } from '../../context/AtlasContext';
import { MACRO_THEMES, DOMAIN_THEMES } from '../../lib/constants';

export const AmbientBackground: React.FC = () => {
  const { activeItem, groupingLayer, theme } = useAtlas();

  const activeTheme = React.useMemo(() => {
    if (!activeItem) return MACRO_THEMES['امنیت غذایی'];
    return groupingLayer === 'macro'
      ? MACRO_THEMES[activeItem.macro] || MACRO_THEMES['امنیت غذایی']
      : DOMAIN_THEMES[activeItem.domain] || DOMAIN_THEMES['شیمی و مواد'];
  }, [activeItem, groupingLayer]);

  const rgb = activeTheme.rgb;
  const isDark = theme === 'dark';

  return (
    <div
      className="fixed inset-0 pointer-events-none -z-10 overflow-hidden transition-colors duration-700 no-print print:hidden"
      aria-hidden="true"
      style={{
        background: isDark
          ? `radial-gradient(35% 35% at 85% 15%, rgba(${rgb}, 0.18) 0%, transparent 70%),
             radial-gradient(30% 30% at 15% 80%, rgba(56, 189, 248, 0.08) 0%, transparent 70%),
             linear-gradient(135deg, rgba(${rgb}, 0.08) 0%, #090d16 50%, #0b1120 100%)`
          : `radial-gradient(40% 40% at 85% 15%, rgba(${rgb}, 0.12) 0%, transparent 70%),
             radial-gradient(35% 35% at 15% 85%, rgba(56, 189, 248, 0.09) 0%, transparent 70%),
             linear-gradient(135deg, rgba(${rgb}, 0.06) 0%, #f8fafc 45%, #e2e8f0 100%)`,
      }}
    />
  );
};
