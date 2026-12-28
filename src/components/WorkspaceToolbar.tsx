import { useState, useEffect, type FormEvent } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Globe,
  GraduationCap,
  Languages,
  Minus,
  Moon,
  Plus,
  Settings,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { Language, ViewMode } from '../types';
import { LANGUAGE_OPTIONS, type Translations } from '../i18n/translations';

interface WorkspaceToolbarProps {
  t: Translations;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  page: number;
  onGoToPage: (page: number) => void;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  showTranslation: boolean;
  onToggleTranslation: () => void;
  fontSize: number;
  onChangeFontSize: (size: number) => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  isOnline: boolean;
  onOpenSettings: () => void;
  onOpenCourse: () => void;
}

export function WorkspaceToolbar({
  t,
  language,
  onChangeLanguage,
  theme,
  onToggleTheme,
  page,
  onGoToPage,
  viewMode,
  onChangeViewMode,
  showTranslation,
  onToggleTranslation,
  fontSize,
  onChangeFontSize,
  isBookmarked,
  onToggleBookmark,
  isOnline,
  onOpenSettings,
  onOpenCourse,
}: WorkspaceToolbarProps) {
  const [pageInput, setPageInput] = useState(String(page));
  const isRtl = t.dir === 'rtl';

  useEffect(() => {
    setPageInput(String(page));
  }, [page]);

  const handlePageSubmit = (e: FormEvent) => {
    e.preventDefault();
    const num = Number(pageInput);
    if (Number.isInteger(num) && num >= 1 && num <= 604) {
      onGoToPage(num);
    } else {
      setPageInput(String(page));
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dfe4de] dark:border-[#1f332c] pb-2 mb-2.5">
      {/* Page navigation & jump */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => page > 1 && onGoToPage(page - 1)}
          disabled={page <= 1}
          aria-label={t.actions.prevPage}
          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#13201c] text-xs sm:text-sm font-medium text-[#1c2f29] dark:text-[#e1ebe6] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] disabled:opacity-40 cursor-pointer h-9 whitespace-nowrap shrink-0"
        >
          {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          <span className="hidden sm:inline">{t.actions.prevPage}</span>
        </button>

        <form onSubmit={handlePageSubmit} className="flex items-center gap-1">
          <label htmlFor="page-jump-input" className="sr-only">
            {t.labels.page}
          </label>
          <input
            id="page-jump-input"
            type="number"
            min={1}
            max={604}
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            className="w-14 h-9 text-center text-sm font-semibold tabular-nums rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#13201c] text-[#14211d] dark:text-[#ebf0ed] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e4d3a]"
          />
          <span className="text-xs text-[#5d6f69] dark:text-[#8ea39b] tabular-nums whitespace-nowrap">
            / 604
          </span>
        </form>

        <button
          type="button"
          onClick={() => page < 604 && onGoToPage(page + 1)}
          disabled={page >= 604}
          aria-label={t.actions.nextPage}
          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#13201c] text-xs sm:text-sm font-medium text-[#1c2f29] dark:text-[#e1ebe6] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] disabled:opacity-40 cursor-pointer h-9 whitespace-nowrap shrink-0"
        >
          <span className="hidden sm:inline">{t.actions.nextPage}</span>
          {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>

      {/* View Mode Segmented Switch */}
      <div
        role="tablist"
        aria-label={t.actions.layoutMenu}
        className="flex items-center gap-1 p-1 rounded-lg bg-[#e6ebe5] dark:bg-[#162621] overflow-x-auto max-w-full"
      >
        {(
          [
            { id: 'medina', label: '1405' },
            { id: 'adaptive', label: t.views.adaptive.split(' ')[0] },
            { id: 'ayah', label: t.views.ayah.split(' ')[0] },
            { id: 'word', label: t.views.word.split(' ')[0] },
          ] as { id: ViewMode; label: string }[]
        ).map((tab) => {
          const active = viewMode === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onChangeViewMode(tab.id)}
              className={`px-2.5 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                active
                  ? 'bg-white dark:bg-[#233a32] text-[#0e4d3a] dark:text-[#e9f2ee] shadow-xs'
                  : 'text-[#4e6059] dark:text-[#96aaa3] hover:text-[#14211d] dark:hover:text-[#ebf0ed]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Right utility tools */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenCourse}
          className="inline-flex items-center gap-1.5 px-2.5 h-9 rounded-lg border border-[#9a7b3b]/65 bg-[#9a7b3b]/10 text-[#6e551e] dark:text-[#e6cb86] hover:bg-[#9a7b3b]/18 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <GraduationCap className="w-4 h-4 shrink-0" />
          <span className="hidden xl:inline">{t.actions.startCourse}</span>
        </button>

        {language !== 'ar' && (
          <button
            type="button"
            onClick={onToggleTranslation}
            className={`inline-flex items-center gap-1.5 px-2.5 h-9 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              showTranslation
                ? 'border-[#0e4d3a] dark:border-[#2ea880] bg-[#0e4d3a]/10 dark:bg-[#2ea880]/15 text-[#0e4d3a] dark:text-[#5ad2aa]'
                : 'border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#13201c] text-[#42544e] dark:text-[#a6bab3] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29]'
            }`}
          >
            <Languages className="w-4 h-4 shrink-0" />
            <span className="hidden xl:inline">
              {showTranslation ? t.actions.hideTranslation : t.actions.showTranslation}
            </span>
          </button>
        )}

        <div className="inline-flex items-center rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#13201c] overflow-hidden">
          <button
            type="button"
            onClick={() => onChangeFontSize(Math.max(22, fontSize - 2))}
            aria-label="Decrease Arabic font size"
            className="w-8 h-9 flex items-center justify-center text-[#364943] dark:text-[#bdd0c8] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="px-1 text-xs font-medium tabular-nums text-[#556761] dark:text-[#8ea39b]">
            {fontSize}
          </span>
          <button
            type="button"
            onClick={() => onChangeFontSize(Math.min(46, fontSize + 2))}
            aria-label="Increase Arabic font size"
            className="w-8 h-9 flex items-center justify-center text-[#364943] dark:text-[#bdd0c8] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleBookmark}
          aria-label={isBookmarked ? t.actions.bookmarked : t.actions.bookmark}
          className={`w-9 h-9 inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer shrink-0 ${
            isBookmarked
              ? 'border-[#9a7b3b] bg-[#9a7b3b]/12 text-[#826425] dark:text-[#d6b66f]'
              : 'border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#13201c] text-[#42544e] dark:text-[#a6bab3] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29]'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
        </button>

        <div className="inline-flex items-center gap-1 rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#13201c] px-2 h-9">
          <Globe className="w-3.5 h-3.5 text-[#556761] dark:text-[#8ea39b] shrink-0" />
          <select
            aria-label="Language"
            value={language}
            onChange={(e) => onChangeLanguage(e.target.value as Language)}
            className="bg-transparent text-xs font-medium text-[#14211d] dark:text-[#ebf0ed] focus:outline-none cursor-pointer"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option
                key={opt.code}
                value={opt.code}
                className="bg-white dark:bg-[#13201c] text-[#14211d] dark:text-[#ebf0ed]"
              >
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          title={t.actions.settings}
          aria-label={t.actions.settings}
          className="inline-flex items-center gap-1 px-2 h-9 rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#13201c] text-xs font-medium text-[#1c2f29] dark:text-[#d8e6df] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] cursor-pointer shrink-0"
        >
          {isOnline ? (
            <Wifi className="w-3.5 h-3.5 text-[#059669]" />
          ) : (
            <WifiOff className="w-3.5 h-3.5 text-[#d97706]" />
          )}
          <Settings className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#13201c] text-[#42544e] dark:text-[#d8e6df] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] cursor-pointer shrink-0"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
