import { useMemo, useState } from 'react';
import { Check, CheckCircle2, Minus, Plus, Trash2, Volume2, X } from 'lucide-react';
import { getSurahLocalizedName } from '../data/quranIndex';
import type { Language, StoredMistakeRecord } from '../types';
import type { Translations } from '../i18n/translations';

interface MistakesViewProps {
  t: Translations;
  language: Language;
  mistakes: StoredMistakeRecord[];
  onOpenPage: (page: number) => void;
  onHearWord: (text: string) => void;
  onToggleResolved: (id: string) => void;
  onClearResolved: () => void;
}

export function MistakesView({
  t,
  language,
  mistakes,
  onOpenPage,
  onHearWord,
  onToggleResolved,
  onClearResolved,
}: MistakesViewProps) {
  const [filter, setFilter] = useState<'open' | 'all' | 'resolved'>('open');

  const filtered = useMemo(() => {
    return mistakes.filter((m) => {
      if (filter === 'open') return !m.resolved;
      if (filter === 'resolved') return m.resolved;
      return true;
    });
  }, [mistakes, filter]);

  const resolvedCount = mistakes.filter((m) => m.resolved).length;

  return (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#dfe4de] dark:border-[#1f332c] pb-5">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-[#14211d] dark:text-[#ebf0ed]">
            {t.mistakesView.title}
          </h1>
          <p className="mt-1 text-sm text-[#556761] dark:text-[#98aca5]">
            {t.mistakesView.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#e6ebe5] dark:bg-[#162621]">
            {(
              [
                { id: 'open', label: t.mistakesView.filterOpen },
                { id: 'all', label: t.mistakesView.filterAll },
                { id: 'resolved', label: t.mistakesView.filterResolved },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  filter === opt.id
                    ? 'bg-white dark:bg-[#233a32] text-[#0e4d3a] dark:text-[#e9f2ee] shadow-xs'
                    : 'text-[#4e6059] dark:text-[#96aaa3] hover:text-[#14211d] dark:hover:text-[#ebf0ed]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {resolvedCount > 0 && (
            <button
              type="button"
              onClick={onClearResolved}
              className="inline-flex items-center gap-1.5 text-xs text-[#647670] hover:text-[#dc2626] dark:text-[#8ea39b] dark:hover:text-[#f87171] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.actions.clearResolved}</span>
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 rounded-2xl border border-[#dfe4de] dark:border-[#1f332c] bg-[#fbfcf9] dark:bg-[#13201c] flex flex-col items-center justify-center text-center gap-3">
          <CheckCircle2 className="w-8 h-8 text-[#059669] dark:text-[#34d399]" />
          <p className="text-sm text-[#4c5e58] dark:text-[#a8bcb5]">
            {t.mistakesView.emptyOpen}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((m) => (
            <div
              key={m.id}
              className={`p-4 rounded-xl border bg-[#fbfcf9] dark:bg-[#13201c] flex flex-col justify-between gap-3 ${
                m.resolved
                  ? 'border-[#dfe4de]/70 dark:border-[#1f332c] opacity-70'
                  : 'border-[#dfe4de] dark:border-[#243931]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="text-xs text-[#5d6f69] dark:text-[#8ea39b] tabular-nums">
                  {m.status === 'wrong' && (
                    <span className="font-semibold text-[#dc2626] dark:text-[#f87171] inline-flex items-center gap-1 me-1.5">
                      <X className="w-3.5 h-3.5" /> {t.labels.wrong}
                    </span>
                  )}
                  {m.status === 'skipped' && (
                    <span className="font-semibold text-[#d97706] dark:text-[#fbbf24] inline-flex items-center gap-1 me-1.5">
                      <Minus className="w-3.5 h-3.5" /> {t.labels.skipped}
                    </span>
                  )}
                  {m.status === 'extra' && (
                    <span className="font-semibold text-[#7c3aed] dark:text-[#a78bfa] inline-flex items-center gap-1 me-1.5">
                      <Plus className="w-3.5 h-3.5" /> {t.labels.extra}
                    </span>
                  )}
                  <span>· {getSurahLocalizedName(m.surahNumber, language)}</span>
                  <span className="mx-1">·</span>
                  <span>
                    {t.labels.page} {m.page} ({t.labels.ayah} {m.ayahNumberInSurah})
                  </span>
                </div>

                {m.resolved && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#059669] dark:text-[#34d399]">
                    <Check className="w-3 h-3" /> {t.mistakesView.resolvedLabel}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-baseline gap-3" dir="rtl">
                {m.expectedText && (
                  <span className="font-quran text-2xl text-[#0e4d3a] dark:text-[#6ee7b7]">
                    {m.expectedText}
                  </span>
                )}
                {m.spokenText && (
                  <span className="font-quran text-xl text-[#dc2626] dark:text-[#fca5a5] line-through">
                    {m.spokenText}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#eaeFEA] dark:border-[#1f332c]">
                <div className="flex items-center gap-2">
                  {m.expectedText && (
                    <button
                      type="button"
                      onClick={() => onHearWord(m.expectedText)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d5dcd4] dark:border-[#284239] text-xs font-medium text-[#735920] dark:text-[#e6cb86] hover:bg-[#9a7b3b]/12 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{t.actions.hearWord}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onToggleResolved(m.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#d5dcd4] dark:border-[#284239] text-xs font-medium text-[#1c2f29] dark:text-[#d5e3dc] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{t.actions.markResolved}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenPage(m.page)}
                  className="text-xs font-semibold text-[#0e4d3a] dark:text-[#4bc29a] hover:underline cursor-pointer"
                >
                  {t.actions.openPage}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
