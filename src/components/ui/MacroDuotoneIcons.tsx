import React from 'react';

type DuotoneIconProps = React.SVGProps<SVGSVGElement>;

/** امنیت غذایی — جوانه و خوشه حیات */
export const MacroFoodSecurityIcon: React.FC<DuotoneIconProps> = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 20V10" />
    <path
      d="M12 14c-4.5 0-7-2.8-7-7 4.2 0 7 2.5 7 7Z"
      fill="currentColor"
      fillOpacity="0.2"
    />
    <path
      d="M12 11c4.5 0 7-2.8 7-7-4.2 0-7 2.5-7 7Z"
      fill="currentColor"
      fillOpacity="0.2"
    />
    <path d="M8 20h8" />
  </svg>
);

/** اقتصاد دیجیتال و هوش مصنوعی — تراشه شبکه عصبی */
export const MacroDigitalAIIcon: React.FC<DuotoneIconProps> = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="6" y="6" width="12" height="12" rx="3" fill="currentColor" fillOpacity="0.16" />
    <rect x="9.5" y="9.5" width="5" height="5" rx="1" fill="currentColor" fillOpacity="0.3" />
    <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
  </svg>
);

/** معدن — صخره معدنی و استخراج */
export const MacroMiningIcon: React.FC<DuotoneIconProps> = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path
      d="M4 19 8.5 9l4 4.5L16.5 7 20 19H4Z"
      fill="currentColor"
      fillOpacity="0.18"
    />
    <path d="M12.5 13.5 15 19" />
    <path d="M8.5 9 10 5.5l2.5 1.5" />
    <circle cx="17.5" cy="4.5" r="1.2" fill="currentColor" fillOpacity="0.35" />
  </svg>
);

/** صنعتی‌سازی ساختمان و فناوری‌های پیشرفته مرتبط — سازه مدولار */
export const MacroConstructionIcon: React.FC<DuotoneIconProps> = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path
      d="M4 20V7l8-4 8 4v13H4Z"
      fill="currentColor"
      fillOpacity="0.16"
    />
    <path d="M12 3v17" />
    <path d="M8 10h2M8 14h2M14 10h2M14 14h2" />
    <rect x="10" y="16" width="4" height="4" fill="currentColor" fillOpacity="0.28" />
    <path d="M2 20h20" />
  </svg>
);

/** صنایع بالادستی نفت و گاز و پتروشیمی — قطره انرژی و پالایش */
export const MacroOilGasIcon: React.FC<DuotoneIconProps> = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path
      d="M12 3.2C12 3.2 6 10.2 6 14.5a6 6 0 0 0 12 0C18 10.2 12 3.2 12 3.2Z"
      fill="currentColor"
      fillOpacity="0.2"
    />
    <path d="M9.5 15.2a2.8 2.8 0 0 0 2.8 2.6" />
    <circle cx="12" cy="14" r="1.4" fill="currentColor" fillOpacity="0.35" />
  </svg>
);

/** حمل‌ونقل ترکیبی — لجستیک و ناوگان چندوجهی */
export const MacroTransportIcon: React.FC<DuotoneIconProps> = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="3" y="6" width="11" height="9" rx="2" fill="currentColor" fillOpacity="0.18" />
    <path d="M14 9h4l3 3.5V15h-7V9Z" fill="currentColor" fillOpacity="0.12" />
    <circle cx="7.5" cy="17.5" r="2" fill="currentColor" fillOpacity="0.3" />
    <circle cx="17.5" cy="17.5" r="2" fill="currentColor" fillOpacity="0.3" />
    <path d="M9.5 17.5h6M3 20.5h18" />
  </svg>
);

/** زنجیره فولاد — کوره ذوب و شعله متالورژی */
export const MacroSteelIcon: React.FC<DuotoneIconProps> = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path
      d="M12 2.8c1.8 2.6 5.2 5.4 5.2 9.4A5.2 5.2 0 0 1 6.8 12.2c0-2.1 1.1-4.1 2.4-5.5.4 1.3 1.4 2.1 2.3 2.1 0-2.1.5-4.3.5-6Z"
      fill="currentColor"
      fillOpacity="0.22"
    />
    <path d="M5 20.5h14" />
    <rect x="7" y="17.5" width="10" height="3" rx="1" fill="currentColor" fillOpacity="0.25" />
  </svg>
);

/** سایر زمینه‌های فناوری — چرخ‌دنده نوآوری و مدار */
export const MacroOtherTechIcon: React.FC<DuotoneIconProps> = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path
      d="M12 3.5 14 5.2l2.6-.3.8 2.5 2.3 1.2-.5 2.6 1.5 2.1-1.5 2.1.5 2.6-2.3 1.2-.8 2.5-2.6-.3-2 1.7-2-1.7-2.6.3-.8-2.5-2.3-1.2.5-2.6L3.3 13l1.5-2.1-.5-2.6 2.3-1.2.8-2.5 2.6.3L12 3.5Z"
      fill="currentColor"
      fillOpacity="0.16"
    />
    <circle cx="12" cy="13" r="3" fill="currentColor" fillOpacity="0.28" />
  </svg>
);
