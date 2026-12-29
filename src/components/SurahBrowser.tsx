import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { SURAH_LIST, getSurahLocalizedName } from '../data/quranIndex';
import type { Language } from '../types';
import type { Translations } from '../i18n/translations';

interface SurahBrowserProps {
  t: Translations;
  language: Language;
  onOpenPage: (page: number) => void;
}

export function SurahBrowser({ t, language, onOpenPage }: SurahBrowserProps) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'Meccan' | 'Medinan'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SURAH_LIST.filter((s) => {
      if (typeFilter !== 'all' && s.revelationType !== typeFilter) return false;
      if (!q) return true;
      return (
        String(s.number) === q ||
        s.arabicName.includes(query.trim()) ||
        s.englishName.toLowerCase().includes(q) ||
        s.turkishName.toLowerCase().includes(q) ||
        s.uyghurName.includes(query.trim())
      );
    });
  }, [query, typeFilter]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#e5e7eb] dark:border-[#2a2a2a] pb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-[#141414] dark:text-[#f2f2f2]">
            {t.surahView.title}
          </h1>
          <p className="mt-1.5 text-sm text-[#6b7280] dark:text-[#a1a1aa]">
            {t.surahView.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#6d7f79] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.labels.searchSurah}
              className="w-full h-10 ps-9 pe-3 text-sm rounded-lg border border-[#e0e2e5] dark:border-[#363636] bg-white dark:bg-[#1f1f1f] text-[#141414] dark:text-[#f2f2f2] placeholder:text-[#9ca3af] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#26c485] dark:focus-visible:ring-[#55e6a5]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#eceef0] dark:bg-[#262626]">
            {(['all', 'Meccan', 'Medinan'] as const).map((filter) => {
              const active = typeFilter === filter;
              const label =
                filter === 'all'
                  ? t.labels.allSurahs
                  : filter === 'Meccan'
                    ? t.labels.meccan
                    : t.labels.medinan;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setTypeFilter(filter)}
                  className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-[#303030] text-[#26c485] dark:text-[#f2f2f2] shadow-xs'
                      : 'text-[#52525b] dark:text-[#a1a1aa] hover:text-[#141414] dark:hover:text-[#f2f2f2]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center text-sm text-[#6b7280] dark:text-[#9ca3af]">
          {t.surahView.noMatches}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((surah) => {
            const localName = getSurahLocalizedName(surah.number, language);
            const revLabel = surah.revelationType === 'Meccan' ? t.labels.meccan : t.labels.medinan;
            return (
              <button
                key={surah.number}
                type="button"
                onClick={() => onOpenPage(surah.startPage)}
                className="group flex items-center justify-between gap-4 p-4 rounded-xl border border-[#e5e7eb] dark:border-[#2a2a2a] bg-[#ffffff] dark:bg-[#1f1f1f] hover:border-[#26c485] dark:hover:border-[#55e6a5] transition-colors text-start cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-9 h-9 rounded-lg border border-[#e0e2e5] dark:border-[#2a433a] bg-[#f5f6f7] dark:bg-[#202020] flex items-center justify-center text-xs font-semibold tabular-nums text-[#128c5c] dark:text-[#55e6a5] shrink-0">
                    {surah.number}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#141414] dark:text-[#f2f2f2] group-hover:text-[#128c5c] dark:group-hover:text-[#55e6a5] truncate transition-colors">
                      {localName}
                    </div>
                    <div className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af] tabular-nums truncate">
                      {revLabel}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {surah.numberOfAyahs} {t.labels.ayahs}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {t.labels.page} {surah.startPage}
                    </div>
                  </div>
                </div>
                <span
                  dir="rtl"
                  className="font-quran text-xl text-[#1e352d] dark:text-[#e4ece8] shrink-0"
                >
                  {surah.arabicName}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
