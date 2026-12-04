import React from 'react';
import { useAtlas } from '../../context/AtlasContext';
import '../../styles/day-night-toggle.css';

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
      className={`dn-toggle ${isDark ? 'is-night' : 'is-day'}`}
    >
      <span className="dn-pill">
        <span className="dn-layer dn-sky-night" />

        {/* Stars: sparkles + tiny dots */}
        <svg className="dn-layer dn-stars" viewBox="0 0 530 243" aria-hidden="true">
          <g transform="translate(70 70) scale(7)">
            <g className="dn-star" style={{ '--i': 0, '--t': '3.2s' } as React.CSSProperties}>
              <path d="M0 -1 Q0.12 -0.12 1 0 Q0.12 0.12 0 1 Q-0.12 0.12 -1 0 Q-0.12 -0.12 0 -1Z" />
            </g>
          </g>
          <g transform="translate(160 92) scale(5)">
            <g className="dn-star" style={{ '--i': 1, '--t': '2.6s' } as React.CSSProperties}>
              <path d="M0 -1 Q0.12 -0.12 1 0 Q0.12 0.12 0 1 Q-0.12 0.12 -1 0 Q-0.12 -0.12 0 -1Z" />
            </g>
          </g>
          <g transform="translate(232 72) scale(6)">
            <g className="dn-star" style={{ '--i': 2, '--t': '3.8s' } as React.CSSProperties}>
              <path d="M0 -1 Q0.12 -0.12 1 0 Q0.12 0.12 0 1 Q-0.12 0.12 -1 0 Q-0.12 -0.12 0 -1Z" />
            </g>
          </g>
          <g transform="translate(250 160) scale(8)">
            <g className="dn-star" style={{ '--i': 3, '--t': '3.1s' } as React.CSSProperties}>
              <path d="M0 -1 Q0.12 -0.12 1 0 Q0.12 0.12 0 1 Q-0.12 0.12 -1 0 Q-0.12 -0.12 0 -1Z" />
            </g>
          </g>
          <g transform="translate(120 175) scale(5)">
            <g className="dn-star" style={{ '--i': 4, '--t': '2.9s' } as React.CSSProperties}>
              <path d="M0 -1 Q0.12 -0.12 1 0 Q0.12 0.12 0 1 Q-0.12 0.12 -1 0 Q-0.12 -0.12 0 -1Z" />
            </g>
          </g>
          <g transform="translate(48 130)">
            <g className="dn-star" style={{ '--i': 5, '--t': '2.2s' } as React.CSSProperties}>
              <circle r="2.4" />
            </g>
          </g>
          <g transform="translate(110 40)">
            <g className="dn-star" style={{ '--i': 6, '--t': '2.7s' } as React.CSSProperties}>
              <circle r="1.8" />
            </g>
          </g>
          <g transform="translate(200 130)">
            <g className="dn-star" style={{ '--i': 7, '--t': '3.4s' } as React.CSSProperties}>
              <circle r="2.2" />
            </g>
          </g>
          <g transform="translate(296 108)">
            <g className="dn-star" style={{ '--i': 8, '--t': '2.4s' } as React.CSSProperties}>
              <circle r="1.6" />
            </g>
          </g>
          <g transform="translate(180 205)">
            <g className="dn-star" style={{ '--i': 9, '--t': '3s' } as React.CSSProperties}>
              <circle r="1.8" />
            </g>
          </g>
          <g transform="translate(82 205)">
            <g className="dn-star" style={{ '--i': 10, '--t': '2.5s' } as React.CSSProperties}>
              <circle r="1.6" />
            </g>
          </g>
          <g transform="translate(288 45)">
            <g className="dn-star" style={{ '--i': 11, '--t': '3.6s' } as React.CSSProperties}>
              <circle r="1.4" />
            </g>
          </g>
        </svg>

        <span className="dn-shooting" />

        <span className="dn-knob-track">
          <span className="dn-halo" />
          <span className="dn-knob">
            <span className="dn-sun" />
            <span className="dn-moon">
              <span className="dn-crater dn-c1" />
              <span className="dn-crater dn-c2" />
              <span className="dn-crater dn-c3" />
            </span>
          </span>
        </span>

        {/* Clouds: three layers */}
        <svg className="dn-cloud dn-cloud-1" viewBox="0 0 530 243" aria-hidden="true">
          <g fill="var(--cloud-1)">
            <circle cx="230" cy="232" r="42" />
            <circle cx="310" cy="205" r="48" />
            <circle cx="388" cy="172" r="54" />
            <circle cx="462" cy="110" r="70" />
            <circle cx="528" cy="48" r="72" />
            <circle cx="480" cy="262" r="100" />
            <circle cx="540" cy="150" r="60" />
          </g>
        </svg>
        <svg className="dn-cloud dn-cloud-2" viewBox="0 0 530 243" aria-hidden="true">
          <g fill="var(--cloud-2)">
            <circle cx="180" cy="248" r="40" />
            <circle cx="262" cy="228" r="44" />
            <circle cx="345" cy="212" r="46" />
            <circle cx="428" cy="180" r="54" />
            <circle cx="505" cy="118" r="66" />
            <circle cx="548" cy="62" r="58" />
            <circle cx="500" cy="252" r="90" />
          </g>
        </svg>
        <svg className="dn-cloud dn-cloud-3" viewBox="0 0 530 243" aria-hidden="true">
          <g fill="var(--cloud-3)">
            <circle cx="118" cy="268" r="42" />
            <circle cx="200" cy="254" r="42" />
            <circle cx="285" cy="246" r="44" />
            <circle cx="370" cy="238" r="46" />
            <circle cx="452" cy="208" r="52" />
            <circle cx="530" cy="150" r="66" />
            <circle cx="510" cy="262" r="85" />
          </g>
        </svg>
      </span>
    </button>
  );
};
