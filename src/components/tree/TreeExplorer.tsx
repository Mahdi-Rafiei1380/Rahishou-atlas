import React, { useState } from 'react';
import { Search, X, PanelRightOpen, ListTree } from 'lucide-react';
import { useAtlas } from '../../context/AtlasContext';
import { TreeGroup } from './TreeGroup';
import { DetailCard } from '../detail/DetailCard';
import { CategoryStrip } from './CategoryStrip';
import { SubfilterBar } from './SubfilterBar';
import { toFa } from '../../lib/utils';
import { MACROS, DOMAINS } from '../../lib/constants';

export const TreeExplorer: React.FC = () => {
  const {
    items,
    filteredItems,
    groupingLayer,
    searchQuery,
    setSearchQuery,
    activeItem,
    selectItemById,
    isDrawerOpen,
    setIsDrawerOpen,
    theme,
  } = useAtlas();

  const [isAllExpanded, setIsAllExpanded] = useState(false);
  const [expandSignal, setExpandSignal] = useState(0);
  const [collapseSignal, setCollapseSignal] = useState(0);
  const isDark = theme === 'dark';

  const primaryKeys = groupingLayer === 'macro' ? MACROS : DOMAINS;

  // Group filtered items by primary keys that have items
  const groups = React.useMemo(() => {
    return primaryKeys
      .map((k) => ({
        key: k,
        list: filteredItems.filter((x) =>
          groupingLayer === 'macro' ? x.macro === k : x.domain === k
        ),
      }))
      .filter((g) => g.list.length > 0);
  }, [primaryKeys, filteredItems, groupingLayer]);

  const countText = `${toFa(filteredItems.length)} از ${toFa(items.length)} ریزمحور`;

  const handleSelectItem = (id: string) => {
    selectItemById(id);
    if (window.innerWidth < 1024) {
      setIsDrawerOpen(false);
    }
  };

  const handleToggleExpandAll = () => {
    if (isAllExpanded) {
      setIsAllExpanded(false);
      setCollapseSignal((n) => n + 1);
    } else {
      setIsAllExpanded(true);
      setExpandSignal((n) => n + 1);
    }
  };

  // Tree Content (rendered in sidebar on desktop or drawer on mobile)
  const treeContent = (
    <div className="flex flex-col h-full min-h-0">
      {/* Mobile drawer header */}
      <div className="lg:hidden flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800 shrink-0">
        <span className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
          <ListTree size={16} />
          درخت محورها و ریزمحورها
        </span>
        <button
          type="button"
          onClick={() => setIsDrawerOpen(false)}
          className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      {/* Search Input inside Tree */}
      <div className="relative mb-3 shrink-0">
        <span className="absolute inset-y-0 start-3 flex items-center text-slate-400 pointer-events-none">
          <Search size={15} />
        </span>
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="جست‌وجوی سریع..."
          className="w-full ps-9 pe-8 py-2 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute inset-y-0 end-2.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Meta Bar: Count & Expand all button */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3 px-1 shrink-0">
        <span className="font-semibold">{countText}</span>
        <button
          type="button"
          onClick={handleToggleExpandAll}
          className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium cursor-pointer"
        >
          {isAllExpanded ? 'بستن همه' : 'باز کردن همه'}
        </button>
      </div>

      {/* Tree list (Internally scrollable) */}
      <div className="flex-1 overflow-y-auto min-h-0 pe-1 space-y-1">
        {groups.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            موردی مطابق فیلتر یا جست‌وجوی شما پیدا نشد.
          </div>
        ) : (
          groups.map((g) => (
            <TreeGroup
              key={g.key}
              primaryKey={g.key}
              list={g.list}
              groupingLayer={groupingLayer}
              isSingleGroup={groups.length === 1}
              forceOpen={Boolean(searchQuery)}
              expandSignal={expandSignal}
              collapseSignal={collapseSignal}
              activeItemId={activeItem?.id || ''}
              onSelectItem={handleSelectItem}
              isDark={isDark}
            />
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="py-2">
      {/* Category Strip & Subfilters */}
      <div className="no-print print:hidden">
        <CategoryStrip />
        <SubfilterBar />
      </div>

      {/* Mobile Drawer Trigger Bar (< 1024px) */}
      <div className="lg:hidden mb-4 no-print print:hidden">
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          className="w-full flex items-center justify-between p-3.5 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-xs text-slate-800 dark:text-slate-100 font-bold text-sm cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <PanelRightOpen size={18} className="text-emerald-600" />
            <span>فهرست درختی محورها و جست‌وجو</span>
          </div>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
            {toFa(filteredItems.length)} ریزمحور
          </span>
        </button>
      </div>

      {/* Mobile Drawer Slide-over */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setIsDrawerOpen(false)}
          />
          {/* Slide-over panel */}
          <div className="fixed inset-y-0 start-0 w-[85%] max-w-sm bg-white dark:bg-slate-900 shadow-2xl p-4 flex flex-col z-10 border-e border-slate-200 dark:border-slate-800">
            {treeContent}
          </div>
        </div>
      )}

      {/* Main Workspace (Desktop Split View) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start print:block">
        {/* Desktop Tree Sidebar (Height strictly constrained to viewport) */}
        <aside className="hidden lg:flex lg:col-span-5 xl:col-span-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-slate-700/80 p-4 shadow-glass-light dark:shadow-glass-dark sticky top-20 h-[calc(100vh-6.5rem)] max-h-[calc(100vh-6.5rem)] flex-col overflow-hidden no-print print:hidden">
          {treeContent}
        </aside>

        {/* Main Detail Workspace */}
        <main className="lg:col-span-7 xl:col-span-8 print:w-full">
          <DetailCard />
        </main>
      </div>
    </div>
  );
};
