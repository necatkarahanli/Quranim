import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  Library,
  Settings,
} from 'lucide-react';
import type { AppSection, PracticeMode } from '../types';
import type { Translations } from '../i18n/translations';

interface TopBarProps {
  t: Translations;
  activeSection: AppSection;
  practiceMode: PracticeMode;
  onSelectSection: (section: AppSection) => void;
  onStartMemorize: () => void;
  onOpenSettings: () => void;
}

export function TopBar({
  t,
  activeSection,
  practiceMode,
  onSelectSection,
  onStartMemorize,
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
      {/* Compact single-row top bar — brand icon + wordmark + Ezberden + Settings */}
      <header className="sticky top-0 z-30 border-b border-[#dfe4de] dark:border-[#1f332c] bg-[#f4f6f3]/95 dark:bg-[#0c1412]/95 backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-[1440px] items-center justify-between gap-3 px-3 sm:px-4 md:px-6">
          <button
            type="button"
            onClick={() => onSelectSection('mushaf')}
            className="inline-flex items-center gap-2 text-start hover:opacity-85 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e4d3a] rounded-lg"
          >
            <img
              src="/src/assets/images/quranim_app_icon_1798490029648.jpg"
              alt={t.brand}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover border border-[#9a7b3b]/40 shadow-xs shrink-0"
            />
            <span
              className={`text-lg font-semibold tracking-tight text-[#0e4d3a] dark:text-[#e9f2ee] ${
                t.dir === 'rtl' ? '' : 'font-display'
              }`}
            >
              {t.brand}
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onStartMemorize}
              className={`px-3.5 h-8 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#0e4d3a] ${
                activeSection === 'mushaf' && practiceMode === 'memorize'
                  ? 'bg-[#09382a] dark:bg-[#2ea880] text-white dark:text-[#081310]'
                  : 'bg-[#0e4d3a] dark:bg-[#2ea880] text-white dark:text-[#081310] hover:bg-[#12614a] dark:hover:bg-[#3cc094]'
              }`}
            >
              {t.actions.memorize}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={t.actions.settings}
              title={t.actions.settings}
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#13201c] text-[#1c2f29] dark:text-[#d8e6df] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] cursor-pointer shrink-0"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Slim bottom docked navigation bar */}
      <nav
        aria-label="Primary bottom navigation"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-[#dfe4de] dark:border-[#1f332c] bg-[#f7f8f5]/95 dark:bg-[#0d1714]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(14,77,58,0.06)]"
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
                className={`relative flex-1 min-w-0 py-1.5 sm:py-2 px-1 flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0e4d3a] ${
                  isActive
                    ? 'text-[#0e4d3a] dark:text-[#4bc29a] font-semibold'
                    : 'text-[#556761] dark:text-[#90a59d] hover:text-[#14211d] dark:hover:text-[#ebf0ed]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-3 sm:inset-x-6 h-[2px] rounded-b-full bg-[#0e4d3a] dark:bg-[#2ea880]"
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
