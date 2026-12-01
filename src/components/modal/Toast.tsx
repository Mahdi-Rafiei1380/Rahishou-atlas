import React from 'react';
import { useAtlas } from '../../context/AtlasContext';

export const Toast: React.FC = () => {
  const { toastMessage } = useAtlas();

  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-6 start-1/2 -translate-x-1/2 z-50 bg-slate-900/95 dark:bg-slate-100/95 text-white dark:text-slate-900 px-4 py-2.5 rounded-xl shadow-2xl text-xs sm:text-sm font-semibold border border-white/10 dark:border-slate-800/20 backdrop-blur-md animate-fade-in pointer-events-none">
      {toastMessage}
    </div>
  );
};
