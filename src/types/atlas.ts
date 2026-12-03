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

export type ViewMode = 'home' | 'tree' | 'matrix' | 'submit' | 'feedback';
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

export type IdeaFieldType = 'text' | 'tel' | 'email' | 'textarea' | 'radio-cards';

export interface IdeaFormField {
  id: string;
  label: string;
  placeholder?: string;
  helper?: string;
  type: IdeaFieldType;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  rows?: number;
  colSpan?: 1 | 2;
  options?: string[];
}

export interface IdeaFormSection {
  id: string;
  title: string;
  description?: string;
  fields: IdeaFormField[];
}

export interface IdeaFormSchema {
  title: string;
  subtitle: string;
  footerNote: string;
  sections: IdeaFormSection[];
}

export interface AtlasLiveStats {
  ideasCount: number;
  feedbackCount: number;
  byMacro: Record<string, number>;
  byDomain: Record<string, number>;
  updatedAt: string;
}
