import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { AtlasItem, ViewMode, GroupingLayer, ThemeMode } from '../types/atlas';
import rawAtlasData from '../data/atlas-data.json';
import { initSearchIndex, searchAtlasItems } from '../lib/search';

interface AtlasContextType {
  items: AtlasItem[];
  filteredItems: AtlasItem[];
  activeItem: AtlasItem | null;
  viewMode: ViewMode;
  groupingLayer: GroupingLayer;
  theme: ThemeMode;
  selectedMacro: string;
  selectedDomain: string;
  searchQuery: string;
  isDrawerOpen: boolean;
  preselectedFeedbackItemId: string;
  preselectedIdeaItemId: string;
  toastMessage: string | null;

  // Actions
  setViewMode: (mode: ViewMode) => void;
  setGroupingLayer: (layer: GroupingLayer) => void;
  toggleTheme: () => void;
  setSelectedMacro: (macro: string) => void;
  setSelectedDomain: (domain: string) => void;
  setSearchQuery: (q: string) => void;
  setActiveItem: (item: AtlasItem | null) => void;
  selectItemById: (id: string) => void;
  setIsDrawerOpen: (open: boolean) => void;
  openFeedbackPage: (item?: AtlasItem | null) => void;
  setPreselectedFeedbackItemId: (id: string) => void;
  openIdeaSubmission: (item?: AtlasItem | null) => void;
  setPreselectedIdeaItemId: (id: string) => void;
  showToast: (message: string) => void;
  clearFilters: () => void;
  jumpToMacro: (macro: string) => void;
  jumpToDomain: (domain: string) => void;
  jumpToMatrixCell: (macro: string, domain: string) => void;
}

const AtlasContext = createContext<AtlasContextType | undefined>(undefined);

const THEME_STORAGE_KEY = 'rahishou_atlas_theme';

export const AtlasProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const items = useMemo<AtlasItem[]>(() => rawAtlasData as AtlasItem[], []);

  // Initialize MiniSearch Index once
  useEffect(() => {
    initSearchIndex(items);
  }, [items]);

  const [viewMode, setViewModeState] = useState<ViewMode>('home');
  const [groupingLayer, setGroupingLayer] = useState<GroupingLayer>('macro');
  const [selectedMacro, setSelectedMacro] = useState<string>('');
  const [selectedDomain, setSelectedDomain] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeItemId, setActiveItemId] = useState<string>('');
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [preselectedFeedbackItemId, setPreselectedFeedbackItemId] = useState<string>('');
  const [preselectedIdeaItemId, setPreselectedIdeaItemId] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Theme setup with localStorage & system preference
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (_) {}
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (_) {}
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // Filter items
  const filteredItems = useMemo(() => {
    let result = items;
    if (searchQuery.trim()) {
      result = searchAtlasItems(searchQuery, result);
    }
    if (selectedMacro) {
      result = result.filter((x) => x.macro === selectedMacro);
    }
    if (selectedDomain) {
      result = result.filter((x) => x.domain === selectedDomain);
    }
    return result;
  }, [items, searchQuery, selectedMacro, selectedDomain]);

  // Active item resolution
  const activeItem = useMemo(() => {
    if (!activeItemId) {
      return filteredItems[0] || items[0] || null;
    }
    return items.find((x) => x.id === activeItemId) || filteredItems[0] || items[0] || null;
  }, [activeItemId, filteredItems, items]);

  // Deep linking: read from URL on mount
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlView = params.get('view');
      const urlId = params.get('id');

      if (urlView === 'submit') {
        setViewModeState('submit');
        if (urlId) {
          const found = items.find((x) => x.id.toUpperCase() === urlId.toUpperCase());
          if (found) setPreselectedIdeaItemId(found.id);
        }
        return;
      }

      if (urlView === 'feedback') {
        setViewModeState('feedback');
        if (urlId) {
          const found = items.find((x) => x.id.toUpperCase() === urlId.toUpperCase());
          if (found) setPreselectedFeedbackItemId(found.id);
        }
        return;
      }

      if (urlView === 'matrix') {
        setViewModeState('home');
        return;
      }

      if (urlId) {
        const found = items.find((x) => x.id.toUpperCase() === urlId.toUpperCase());
        if (found) {
          setActiveItemId(found.id);
          setViewModeState('tree');
          return;
        }
      }
      const hash = window.location.hash || '';
      const match = hash.match(/(?:^#id=|^#)([A-Za-z]{2}-\d{2})/i);
      if (match) {
        const found = items.find((x) => x.id.toUpperCase() === match[1].toUpperCase());
        if (found) {
          setActiveItemId(found.id);
          setViewModeState('tree');
        }
      }
    } catch (_) {}
  }, [items]);

  // Sync URL when view changes
  const setViewMode = useCallback(
    (mode: ViewMode) => {
      setViewModeState(mode);
      try {
        const url = new URL(window.location.href);
        url.hash = '';
        if (mode === 'home') {
          url.searchParams.delete('id');
          url.searchParams.delete('view');
          window.history.pushState({ view: mode }, '', url.toString());
        } else if (mode === 'matrix') {
          url.searchParams.delete('id');
          url.searchParams.set('view', 'matrix');
          window.history.pushState({ view: mode }, '', url.toString());
        } else if (mode === 'submit' || mode === 'feedback') {
          url.searchParams.delete('id');
          url.searchParams.set('view', mode);
          window.history.pushState({ view: mode }, '', url.toString());
        } else if (mode === 'tree') {
          url.searchParams.delete('view');
          if (activeItemId) url.searchParams.set('id', activeItemId);
          window.history.pushState({ view: 'tree', id: activeItemId }, '', url.toString());
        }
      } catch (_) {}
    },
    [activeItemId]
  );

  const selectItemById = useCallback((id: string) => {
    setActiveItemId(id);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('view');
      url.searchParams.set('id', id);
      window.history.pushState({ view: 'tree', id }, '', url.toString());
    } catch (_) {}
  }, []);

  const clearFilters = useCallback(() => {
    setSelectedMacro('');
    setSelectedDomain('');
    setSearchQuery('');
  }, []);

  const jumpToMacro = useCallback(
    (macro: string) => {
      setSelectedMacro(macro);
      setSelectedDomain('');
      setGroupingLayer('macro');
      setViewMode('tree');
      const first = items.find((x) => x.macro === macro);
      if (first) {
        selectItemById(first.id);
      }
    },
    [items, selectItemById, setViewMode]
  );

  const jumpToDomain = useCallback(
    (domain: string) => {
      setSelectedDomain(domain);
      setSelectedMacro('');
      setGroupingLayer('domain');
      setViewMode('tree');
      const first = items.find((x) => x.domain === domain);
      if (first) {
        selectItemById(first.id);
      }
    },
    [items, selectItemById, setViewMode]
  );

  const jumpToMatrixCell = useCallback(
    (macro: string, domain: string) => {
      setSelectedMacro(macro);
      setSelectedDomain(domain);
      setGroupingLayer('macro');
      setViewMode('tree');
      const match = items.find((x) => x.macro === macro && x.domain === domain);
      if (match) {
        selectItemById(match.id);
      }
    },
    [items, selectItemById, setViewMode]
  );

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  }, []);

  const openFeedbackPage = useCallback(
    (item?: AtlasItem | null) => {
      setPreselectedFeedbackItemId(item?.id || '');
      setViewMode('feedback');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setViewMode]
  );

  const openIdeaSubmission = useCallback(
    (item?: AtlasItem | null) => {
      setPreselectedIdeaItemId(item?.id || '');
      setViewMode('submit');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setViewMode]
  );

  return (
    <AtlasContext.Provider
      value={{
        items,
        filteredItems,
        activeItem,
        viewMode,
        groupingLayer,
        theme,
        selectedMacro,
        selectedDomain,
        searchQuery,
        isDrawerOpen,
        preselectedFeedbackItemId,
        preselectedIdeaItemId,
        toastMessage,
        setViewMode,
        setGroupingLayer,
        toggleTheme,
        setSelectedMacro,
        setSelectedDomain,
        setSearchQuery,
        setActiveItem: (item) => (item ? selectItemById(item.id) : null),
        selectItemById,
        setIsDrawerOpen,
        openFeedbackPage,
        setPreselectedFeedbackItemId,
        openIdeaSubmission,
        setPreselectedIdeaItemId,
        showToast,
        clearFilters,
        jumpToMacro,
        jumpToDomain,
        jumpToMatrixCell,
      }}
    >
      {children}
    </AtlasContext.Provider>
  );
};

export const useAtlas = () => {
  const context = useContext(AtlasContext);
  if (!context) {
    throw new Error('useAtlas must be used within an AtlasProvider');
  }
  return context;
};
