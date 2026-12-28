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
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#dfe4de] dark:border-[#1f332c] pb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-[#14211d] dark:text-[#ebf0ed]">
            {t.surahView.title}
          </h1>
          <p className="mt-1.5 text-sm text-[#556761] dark:text-[#98aca5]">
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
              className="w-full h-10 ps-9 pe-3 text-sm rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#13201c] text-[#14211d] dark:text-[#ebf0ed] placeholder:text-[#7c8e87] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e4d3a] dark:focus-visible:ring-[#2ea880]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#e6ebe5] dark:bg-[#162621]">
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
                      ? 'bg-white dark:bg-[#233a32] text-[#0e4d3a] dark:text-[#e9f2ee] shadow-xs'
                      : 'text-[#4e6059] dark:text-[#96aaa3] hover:text-[#14211d] dark:hover:text-[#ebf0ed]'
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
        <div className="py-16 text-center text-sm text-[#5d6f69] dark:text-[#8ea39b]">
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
                className="group flex items-center justify-between gap-4 p-4 rounded-xl border border-[#dfe4de] dark:border-[#1f332c] bg-[#fbfcf9] dark:bg-[#13201c] hover:border-[#0e4d3a] dark:hover:border-[#2ea880] transition-colors text-start cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-9 h-9 rounded-lg border border-[#d5dcd4] dark:border-[#2a433a] bg-[#f4f6f3] dark:bg-[#0f1a16] flex items-center justify-center text-xs font-semibold tabular-nums text-[#0e4d3a] dark:text-[#4bc29a] shrink-0">
                    {surah.number}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#14211d] dark:text-[#ebf0ed] group-hover:text-[#0e4d3a] dark:group-hover:text-[#4bc29a] truncate transition-colors">
                      {localName}
                    </div>
                    <div className="mt-0.5 text-xs text-[#5d6f69] dark:text-[#8ea39b] tabular-nums truncate">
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
