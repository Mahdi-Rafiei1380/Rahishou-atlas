export interface AtlasItem {
  id: string;
  domain: string;
  axis: string;
  subaxis: string;
  description: string;
  products: string;
  industry: string;
  outcome: string;
  macro: string;
}

export type ViewMode = 'home' | 'tree' | 'matrix';
export type GroupingLayer = 'macro' | 'domain';
export type ThemeMode = 'light' | 'dark';

export interface CategoryTheme {
  name: string;
  color: string;
  rgb: string;
  soft: string;
  border: string;
  ink: string;
  darkColor: string;
  darkSoft: string;
  darkBorder: string;
  darkInk: string;
  icon: string;
}

export interface FeedbackFormData {
  name: string;
  contact: string;
  type: string;
  message: string;
  subaxisId?: string;
  subaxisTitle?: string;
  macro?: string;
  domain?: string;
  pageUrl?: string;
}

export interface SearchMatchItem extends AtlasItem {
  matchScore?: number;
}
