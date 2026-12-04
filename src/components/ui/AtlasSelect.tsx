import React from 'react';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectList,
  SelectInput,
  SelectEmpty,
  SelectItem,
  SelectItemText,
  SelectItemIndicator,
} from '@ui-sdk/react/select';
import { ChevronDown, Check, Search } from 'lucide-react';

export interface AtlasSelectOption {
  value: string;
  label: string;
}

interface AtlasSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: AtlasSelectOption[];
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  disabled?: boolean;
  hasError?: boolean;
  ariaLabel?: string;
}

export const AtlasSelect: React.FC<AtlasSelectProps> = ({
  value,
  onValueChange,
  options,
  placeholder = 'انتخاب کنید...',
  searchable = false,
  searchPlaceholder = 'جست‌وجو در گزینه‌ها...',
  disabled = false,
  hasError = false,
  ariaLabel,
}) => {
  const selectItems = React.useMemo(
    () => options.map((opt) => ({ value: opt.value, label: opt.label })),
    [options]
  );

  return (
    <Select
      value={value}
      onValueChange={(val) => onValueChange(val ?? '')}
      items={selectItems}
      disabled={disabled}
    >
      <SelectTrigger
        aria-label={ariaLabel || placeholder}
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-900/60 border text-xs sm:text-sm text-right transition-all cursor-pointer focus:outline-hidden focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed ${
          hasError
            ? 'border-rose-400 focus:ring-rose-500/30'
            : 'border-slate-200 dark:border-slate-700/80 focus:ring-emerald-500/30 hover:border-slate-300 dark:hover:border-slate-600'
        }`}
      >
        <SelectValue
          placeholder={placeholder}
          className="truncate text-slate-900 dark:text-white data-[placeholder]:text-slate-400"
        />
        <ChevronDown
          size={16}
          className="text-slate-400 shrink-0 transition-transform duration-200"
        />
      </SelectTrigger>

      <SelectContent
        sideOffset={6}
        align="start"
        className="z-50 w-[var(--trigger-width)] min-w-[240px] max-w-[92vw] rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden text-right"
      >
        {searchable && (
          <div className="p-2 border-b border-slate-100 dark:border-slate-800 relative">
            <Search
              size={14}
              className="absolute start-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <SelectInput
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              className="w-full ps-8 pe-3 py-1.5 rounded-lg bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/60 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
        )}

        <SelectList className="max-h-64 overflow-y-auto p-1.5 space-y-0.5">
          {options.map((opt) => (
            <SelectItem
              key={opt.value}
              value={opt.value}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm text-slate-700 dark:text-slate-200 cursor-pointer select-none outline-hidden transition-colors data-[highlighted]:bg-emerald-500/10 data-[highlighted]:text-emerald-700 dark:data-[highlighted]:text-emerald-300 data-[selected]:font-bold data-[selected]:text-emerald-700 dark:data-[selected]:text-emerald-400"
            >
              <SelectItemText className="truncate">{opt.label}</SelectItemText>
              <SelectItemIndicator className="text-emerald-600 dark:text-emerald-400 shrink-0">
                <Check size={14} />
              </SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectList>

        <SelectEmpty className="p-4 text-center text-xs text-slate-400">
          موردی یافت نشد.
        </SelectEmpty>
      </SelectContent>
    </Select>
  );
};
