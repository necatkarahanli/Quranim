import {
  AlertTriangle,
  BarChart3,
  Bookmark,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  Library,
  Menu,
  Search,
  Settings,
} from 'lucide-react';
import type { AppSection, PracticeMode } from '../types';
import type { Translations } from '../i18n/translations';

interface TopBarProps {
  t: Translations;
  activeSection: AppSection;
  practiceMode: PracticeMode;
  currentPage: number;
  currentJuz: number;
  currentSurahLabel: string;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onSelectSection: (section: AppSection) => void;
  onStartMemorize: () => void;
  onOpenSettings: () => void;
}

export function TopBar({
  t,
  activeSection,
  practiceMode: _practiceMode,
  currentPage,
  currentJuz,
  currentSurahLabel,
  isBookmarked,
  onToggleBookmark,
  onSelectSection,
  onStartMemorize: _onStartMemorize,
  onOpenSettings,
}: TopBarProps) {
  const navItems: { id: AppSection; label: string; icon: typeof BookOpen }[] = [
    { id: 'today', label: t.nav.today, icon: CalendarCheck },
    { id: 'mushaf', label: t.nav.mushaf, icon: BookOpen },
    { id: 'course', label: t.nav.course, icon: GraduationCap },
    { id: 'mistakes', label: t.nav.mistakes, icon: AlertTriangle },
    { id: 'index', label: t.nav.index, icon: Library },
    { id: 'progress', label: t.nav.progress, icon: BarChart3 },
  ];

  return (
    <>
      {/* Iconic Tarteel-style compact top bar: [Menu] [Surah / Sayfa X | Cüz Y | Bookmark] [Search] [Settings] */}
      <header className="sticky top-0 z-30 bg-[#f4f5f6]/95 dark:bg-[#161616]/95 backdrop-blur-md border-b border-[#e5e7eb] dark:border-[#2a2a2a]">
        <div className="mx-auto flex h-[50px] max-w-[1440px] items-center justify-between gap-2 px-2.5 sm:px-4">
          {/* Left: Menu (opens Index/Juz drawer view) */}
          <button
            type="button"
            onClick={() => onSelectSection(activeSection === 'index' ? 'mushaf' : 'index')}
            aria-label={t.nav.index}
            className="w-10 h-10 inline-flex items-center justify-center rounded-full text-[#141414] dark:text-[#f2f2f2] hover:bg-black/6 dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          >
            <Menu className="w-[22px] h-[22px]" />
          </button>

          {/* Center: Tarteel Surah/Page/Juz capsule card with integrated bookmark icon */}
          <div className="flex-1 min-w-0 max-w-[420px] flex items-center justify-between gap-2 rounded-xl border border-[#e0e2e5] dark:border-[#303030] bg-[#eceef0] dark:bg-[#232323] px-3 h-[38px]">
            <button
              type="button"
              onClick={() => onSelectSection('index')}
              className="flex-1 min-w-0 text-start cursor-pointer"
            >
              <div className="text-[13px] font-semibold leading-tight text-[#111111] dark:text-[#f5f5f5] truncate">
                {activeSection === 'mushaf' || activeSection === 'course'
                  ? currentSurahLabel || t.brand
                  : t.brand}
              </div>
              <div className="text-[10.5px] leading-tight text-[#52525b] dark:text-[#a1a1aa] tabular-nums truncate">
                {t.labels.page} {currentPage} | {t.labels.juz} {currentJuz}
              </div>
            </button>
            <button
              type="button"
              onClick={onToggleBookmark}
              aria-label={isBookmarked ? t.actions.bookmarked : t.actions.bookmark}
              className={`w-7 h-7 inline-flex items-center justify-center rounded-md transition-colors shrink-0 cursor-pointer ${
                isBookmarked
                  ? 'text-[#26c485] dark:text-[#55e6a5]'
                  : 'text-[#8e8e93] dark:text-[#78787d] hover:text-[#111111] dark:hover:text-white'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Right: Search (Index) & Settings icons */}
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectSection('index')}
              aria-label={t.juzView.tabSurahs}
              title={t.juzView.tabSurahs}
              className="w-10 h-10 inline-flex items-center justify-center rounded-full text-[#141414] dark:text-[#f2f2f2] hover:bg-black/6 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-[21px] h-[21px]" />
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={t.actions.settings}
              title={t.actions.settings}
              className="w-10 h-10 inline-flex items-center justify-center rounded-full text-[#141414] dark:text-[#f2f2f2] hover:bg-black/6 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <Settings className="w-[21px] h-[21px]" />
            </button>
          </div>
        </div>
      </header>

      {/* Slim Tarteel-style bottom navigation bar */}
      <nav
        aria-label="Primary bottom navigation"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-[#e5e7eb] dark:border-[#2a2a2a] bg-[#ffffff]/96 dark:bg-[#161616]/96 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto max-w-[920px] flex items-stretch justify-around px-1 sm:px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`relative flex-1 min-w-0 py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer focus-visible:outline-none ${
                  isActive
                    ? 'text-[#149964] dark:text-[#55e6a5] font-semibold'
                    : 'text-[#6b7280] dark:text-[#9ca3af] hover:text-[#111111] dark:hover:text-[#f5f5f5]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-4 sm:inset-x-7 h-[2px] rounded-b-full bg-[#26c485] dark:bg-[#55e6a5]"
                  />
                )}
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="text-[10px] sm:text-[11px] leading-tight truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
