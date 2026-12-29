import { useState, useEffect, type FormEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Languages,
  Moon,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { Language, ViewMode } from '../types';
import type { Translations } from '../i18n/translations';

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
  onOpenLayoutSheet: () => void;
}

export function WorkspaceToolbar({
  t,
  language,
  theme,
  onToggleTheme,
  page,
  onGoToPage,
  viewMode,
  showTranslation,
  onToggleTranslation,
  isOnline,
  onOpenCourse,
  onOpenLayoutSheet,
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
    <div className="flex items-center justify-between gap-2 pb-2 mb-1.5">
      {/* Compact Page Navigation */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => page > 1 && onGoToPage(page - 1)}
          disabled={page <= 1}
          aria-label={t.actions.prevPage}
          className="w-8 h-8 inline-flex items-center justify-center rounded-full border border-[#e5e7eb] dark:border-[#303030] bg-[#f5f6f7] dark:bg-[#232323] text-[#141414] dark:text-[#f2f2f2] hover:bg-[#e9eaec] dark:hover:bg-[#2f2f2f] disabled:opacity-35 cursor-pointer shrink-0"
        >
          {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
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
            className="w-12 h-8 text-center text-xs font-semibold tabular-nums rounded-lg border border-[#e5e7eb] dark:border-[#303030] bg-[#f5f6f7] dark:bg-[#232323] text-[#141414] dark:text-[#f2f2f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55e6a5]"
          />
          <span className="text-[11px] text-[#6b7280] dark:text-[#9ca3af] tabular-nums whitespace-nowrap">
            / 604
          </span>
        </form>

        <button
          type="button"
          onClick={() => page < 604 && onGoToPage(page + 1)}
          disabled={page >= 604}
          aria-label={t.actions.nextPage}
          className="w-8 h-8 inline-flex items-center justify-center rounded-full border border-[#e5e7eb] dark:border-[#303030] bg-[#f5f6f7] dark:bg-[#232323] text-[#141414] dark:text-[#f2f2f2] hover:bg-[#e9eaec] dark:hover:bg-[#2f2f2f] disabled:opacity-35 cursor-pointer shrink-0"
        >
          {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>

      {/* Right minimal Tarteel controls */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenLayoutSheet}
          className="h-8 px-2.5 rounded-full border border-[#e5e7eb] dark:border-[#303030] bg-[#f5f6f7] dark:bg-[#232323] text-xs font-medium text-[#141414] dark:text-[#f2f2f2] hover:bg-[#e9eaec] dark:hover:bg-[#2f2f2f] cursor-pointer whitespace-nowrap"
        >
          {viewMode === 'medina'
            ? '1405'
            : viewMode === 'adaptive'
              ? t.views.adaptive.split(' ')[0]
              : viewMode === 'ayah'
                ? t.views.ayah.split(' ')[0]
                : t.views.word.split(' ')[0]}
        </button>

        {language !== 'ar' && (
          <button
            type="button"
            onClick={onToggleTranslation}
            aria-label={showTranslation ? t.actions.hideTranslation : t.actions.showTranslation}
            title={showTranslation ? t.actions.hideTranslation : t.actions.showTranslation}
            className={`h-8 px-2.5 rounded-full border text-xs font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              showTranslation
                ? 'border-[#55e6a5] bg-[#55e6a5]/20 text-[#0c6b43] dark:text-[#55e6a5]'
                : 'border-[#e5e7eb] dark:border-[#303030] bg-[#f5f6f7] dark:bg-[#232323] text-[#4b5563] dark:text-[#c7c7c7]'
            }`}
          >
            <Languages className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">
              {language === 'ug' ? 'تەرجىمە' : language === 'en' ? 'Meaning' : 'Meâl'}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenCourse}
          className="h-8 px-2.5 rounded-full border border-[#e5e7eb] dark:border-[#303030] bg-[#f5f6f7] dark:bg-[#232323] text-xs font-medium text-[#141414] dark:text-[#f2f2f2] inline-flex items-center gap-1 hover:bg-[#e9eaec] dark:hover:bg-[#2f2f2f] cursor-pointer whitespace-nowrap"
        >
          <GraduationCap className="w-3.5 h-3.5 text-[#149964] dark:text-[#55e6a5] shrink-0" />
          <span className="hidden sm:inline">{t.nav.course}</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          className="w-8 h-8 rounded-full border border-[#e5e7eb] dark:border-[#303030] bg-[#f5f6f7] dark:bg-[#232323] text-[#374151] dark:text-[#e5e5e5] inline-flex items-center justify-center cursor-pointer shrink-0"
        >
          {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-[#fbbf24]" /> : <Moon className="w-3.5 h-3.5" />}
        </button>

        <span
          title={isOnline ? t.labels.onlineEnhanced : t.labels.offlineLocal}
          className="w-6 h-8 inline-flex items-center justify-center shrink-0"
        >
          {isOnline ? (
            <Wifi className="w-3.5 h-3.5 text-[#26c485] dark:text-[#55e6a5]" />
          ) : (
            <WifiOff className="w-3.5 h-3.5 text-[#f59e0b]" />
          )}
        </span>
      </div>
    </div>
  );
}
