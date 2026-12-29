import { JUZ_LIST, getSurahLocalizedName } from '../data/quranIndex';
import type { Language, PageProgress } from '../types';
import type { Translations } from '../i18n/translations';
import { Globe, Moon, Sun } from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../i18n/translations';

interface JuzBrowserProps {
  t: Translations;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  pageProgress: Record<number, PageProgress>;
  onOpenPage: (page: number) => void;
}

export function JuzBrowser({
  t,
  language,
  onChangeLanguage,
  theme,
  onToggleTheme,
  pageProgress,
  onOpenPage,
}: JuzBrowserProps) {
  return (
    <section className="space-y-8">
      {/* Editorial banner with generated architectural photography */}
      <div className="relative overflow-hidden rounded-xl border border-[#e5e7eb] dark:border-[#2a2a2a] bg-[#14251f] min-h-[200px] flex items-end">
        <img
          src="/src/assets/images/mushaf_sanctuary_banner_1798483823826.jpg"
          alt={t.juzView.title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0b1814]/88 via-[#0b1814]/52 to-[#0b1814]/15"
        />
        <div className="relative z-10 w-full flex flex-col sm:flex-row sm:items-end justify-between gap-4 p-6 md:p-8">
          <div className="max-w-xl">
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white [text-wrap:balance]">
              {t.juzView.title}
            </h1>
            <p className="mt-2 text-sm md:text-base text-[#dfe9e4] leading-relaxed">
              {t.juzView.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 backdrop-blur-sm border border-white/25 px-2.5 h-10 text-white">
              <Globe className="w-4 h-4" />
              <select
                aria-label="Language"
                value={language}
                onChange={(e) => onChangeLanguage(e.target.value as Language)}
                className="bg-transparent text-xs sm:text-sm font-medium focus:outline-none cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code} className="text-[#141414]">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-white/15 backdrop-blur-sm border border-white/25 text-white hover:bg-white/25 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* 30 Juz Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {JUZ_LIST.map((juz) => {
          const totalPages = juz.endPage - juz.startPage + 1;
          let practicedInJuz = 0;
          for (let p = juz.startPage; p <= juz.endPage; p++) {
            if (pageProgress[p]) practicedInJuz++;
          }
          const pct = Math.round((practicedInJuz / totalPages) * 100);
          const surahName = getSurahLocalizedName(juz.startSurah, language);

          return (
            <button
              key={juz.number}
              type="button"
              onClick={() => onOpenPage(juz.startPage)}
              className="group text-start flex flex-col justify-between p-5 rounded-xl border border-[#e5e7eb] dark:border-[#2a2a2a] bg-[#ffffff] dark:bg-[#1f1f1f] hover:border-[#26c485] dark:hover:border-[#55e6a5] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#26c485]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-[#6b7280] dark:text-[#9ca3af] tabular-nums">
                    {t.labels.juz} {juz.number}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {t.labels.page} {juz.startPage}–{juz.endPage}
                  </div>
                  <h2 className="mt-1.5 text-base font-semibold text-[#141414] dark:text-[#f2f2f2] group-hover:text-[#128c5c] dark:group-hover:text-[#55e6a5] transition-colors">
                    {surahName}
                    <span className="mx-1.5 text-[#8c9d96] font-normal tabular-nums">
                      {juz.startSurah}:{juz.startAyah}
                    </span>
                  </h2>
                </div>
                <span
                  dir="rtl"
                  className="font-quran text-xl text-[#9a7b3b] dark:text-[#d6b66f] shrink-0"
                >
                  {juz.arabicName}
                </span>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between text-xs text-[#6b7280] dark:text-[#9ca3af] mb-1.5 tabular-nums">
                  <span>
                    {practicedInJuz} / {totalPages} {t.labels.pages}
                  </span>
                  <span>{pct}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#e5e7eb] dark:bg-[#2c2c2c] overflow-hidden">
                  <div
                    className="h-full bg-[#26c485] dark:bg-[#55e6a5] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
