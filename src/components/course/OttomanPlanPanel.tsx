import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  Check,
  CheckCircle2,
  GraduationCap,
  RotateCcw,
} from 'lucide-react';
import { JUZ_LIST, getSurahLocalizedName } from '../../data/quranIndex';
import { getTodayKey } from '../../utils/storage';
import type { HifzPlanState, Language } from '../../types';
import type { Translations } from '../../i18n/translations';

interface OttomanPlanPanelProps {
  t: Translations;
  language: Language;
  plan: HifzPlanState;
  onUpdatePlan: (patch: Partial<HifzPlanState>) => void;
  onCompleteLessonPage: (page: number) => void;
  onOpenInTaklit: (page: number) => void;
  onOpenInMushaf: (page: number) => void;
}

export function OttomanPlanPanel({
  t,
  language,
  plan,
  onUpdatePlan,
  onCompleteLessonPage,
  onOpenInTaklit,
  onOpenInMushaf,
}: OttomanPlanPanelProps) {
  const [selectedJuzNum, setSelectedJuzNum] = useState(plan.currentJuz);

  useEffect(() => {
    setSelectedJuzNum(plan.currentJuz);
  }, [plan.currentJuz]);

  const juzMeta = JUZ_LIST.find((j) => j.number === selectedJuzNum) ?? JUZ_LIST[28];

  const orderedPages = useMemo(() => {
    const pages: number[] = [];
    for (let p = juzMeta.startPage; p <= juzMeta.endPage; p++) {
      pages.push(p);
    }
    return plan.system === 'ottoman' ? pages.reverse() : pages;
  }, [juzMeta.startPage, juzMeta.endPage, plan.system]);

  const completedSet = useMemo(() => new Set(plan.completedPages), [plan.completedPages]);

  const nextLessonPage = orderedPages.find((p) => !completedSet.has(p)) ?? orderedPages[0];
  const hasPagesInJuz = orderedPages.filter((p) => completedSet.has(p)).slice(-4);
  const distantPages = plan.completedPages
    .filter((p) => p < juzMeta.startPage || p > juzMeta.endPage)
    .slice(0, 4);

  const juzCompletedCount = orderedPages.filter((p) => completedSet.has(p)).length;
  const juzPct = Math.round((juzCompletedCount / Math.max(1, orderedPages.length)) * 100);
  const isTodayLogged = plan.lastCompletedDate === getTodayKey();
  const surahLabel = getSurahLocalizedName(juzMeta.startSurah, language);

  return (
    <div className="space-y-6">
      {/* Header & System Switcher */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-[#e5e7eb] dark:border-[#2a2a2a] bg-[#ffffff] dark:bg-[#1f1f1f] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-[#141414] dark:text-[#f2f2f2]">
              {t.courseView.planTitle}
            </h2>
            <p className="mt-1 text-sm text-[#6b7280] dark:text-[#a1a1aa]">
              {t.courseView.planSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onUpdatePlan({ system: 'ottoman' })}
              className={`p-3.5 rounded-xl border text-start transition-colors cursor-pointer ${
                plan.system === 'ottoman'
                  ? 'border-[#26c485] dark:border-[#55e6a5] bg-[#26c485]/6 dark:bg-[#55e6a5]/12'
                  : 'border-[#e5e7eb] dark:border-[#2e2e2e] bg-white dark:bg-[#202020]'
              }`}
            >
              <div className="text-sm font-semibold text-[#141414] dark:text-[#f2f2f2]">
                {t.courseView.systemOttoman}
              </div>
              <div className="mt-1 text-xs text-[#6b7280] dark:text-[#9ca3af] leading-relaxed">
                {t.courseView.systemOttomanDesc}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onUpdatePlan({ system: 'linear' })}
              className={`p-3.5 rounded-xl border text-start transition-colors cursor-pointer ${
                plan.system === 'linear'
                  ? 'border-[#26c485] dark:border-[#55e6a5] bg-[#26c485]/6 dark:bg-[#55e6a5]/12'
                  : 'border-[#e5e7eb] dark:border-[#2e2e2e] bg-white dark:bg-[#202020]'
              }`}
            >
              <div className="text-sm font-semibold text-[#141414] dark:text-[#f2f2f2]">
                {t.courseView.systemLinear}
              </div>
              <div className="mt-1 text-xs text-[#6b7280] dark:text-[#9ca3af] leading-relaxed">
                {t.courseView.systemLinearDesc}
              </div>
            </button>
          </div>

          {/* Active Juz selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#e5e7eb] dark:border-[#2a2a2a]">
            <label htmlFor="plan-juz-select" className="text-xs font-semibold text-[#6b7280] dark:text-[#a1a1aa]">
              {t.courseView.juzSelector}
            </label>
            <select
              id="plan-juz-select"
              value={selectedJuzNum}
              onChange={(e) => {
                const j = Number(e.target.value);
                setSelectedJuzNum(j);
                onUpdatePlan({ currentJuz: j });
              }}
              className="h-10 rounded-lg border border-[#e0e2e5] dark:border-[#363636] bg-white dark:bg-[#202020] px-3 text-sm font-medium text-[#141414] dark:text-[#f2f2f2] cursor-pointer"
            >
              {JUZ_LIST.map((j) => (
                <option key={j.number} value={j.number}>
                  {t.labels.juz} {j.number} ({j.startPage}–{j.endPage})
                </option>
              ))}
            </select>
          </div>

          {/* Page Grid for this Juz */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[#6b7280] dark:text-[#9ca3af] tabular-nums">
              <span>
                {t.labels.juz} {juzMeta.number} · {surahLabel}
              </span>
              <span>
                {juzCompletedCount} / {orderedPages.length} ({juzPct}%)
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-[#e5e7eb] dark:bg-[#2c2c2c] overflow-hidden">
              <div
                className="h-full bg-[#26c485] dark:bg-[#55e6a5] transition-all duration-300"
                style={{ width: `${juzPct}%` }}
              />
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-7 gap-2 pt-2">
              {orderedPages.map((pg) => {
                const done = completedSet.has(pg);
                const isNext = pg === nextLessonPage;
                return (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => onOpenInTaklit(pg)}
                    className={`h-11 rounded-lg border text-xs font-semibold tabular-nums flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                      done
                        ? 'border-[#059669]/40 bg-[#059669]/12 text-[#065f46] dark:text-[#6ee7b7]'
                        : isNext
                          ? 'border-[#26c485] dark:border-[#55e6a5] bg-[#55e6a5] dark:bg-[#55e6a5] text-[#092117] dark:text-[#092117]'
                          : 'border-[#e5e7eb] dark:border-[#2e2e2e] bg-white dark:bg-[#202020] text-[#141414] dark:text-[#f2f2f2] hover:border-[#26c485]/50'
                    }`}
                  >
                    <span>{pg}</span>
                    {done && <Check className="w-3 h-3 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Today's Ham + Has + Distant Review Column */}
        <div className="lg:col-span-5 space-y-4">
          {/* Ders Ham Card */}
          <div className="rounded-2xl border border-[#26c485]/30 dark:border-[#55e6a5]/30 bg-[#ffffff] dark:bg-[#1f1f1f] p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-[#128c5c] dark:text-[#55e6a5]">
                  {t.courseView.lessonHam}
                </div>
                <div className="mt-1 text-2xl font-semibold tabular-nums text-[#141414] dark:text-[#f2f2f2]">
                  {t.labels.page} {nextLessonPage}
                </div>
              </div>
              <CalendarCheck className="w-5 h-5 text-[#9a7b3b]" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onOpenInTaklit(nextLessonPage)}
                className="h-11 rounded-xl bg-[#55e6a5] dark:bg-[#55e6a5] text-[#092117] dark:text-[#092117] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#1eb076] cursor-pointer"
              >
                <GraduationCap className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.courseView.openInTaklit}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenInMushaf(nextLessonPage)}
                className="h-11 rounded-xl border border-[#e0e2e5] dark:border-[#363636] bg-white dark:bg-[#202020] text-xs sm:text-sm font-medium text-[#141414] dark:text-[#f2f2f2] inline-flex items-center justify-center gap-1.5 hover:bg-[#f1f2f4] dark:hover:bg-[#2b2b2b] cursor-pointer"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.actions.openPage}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onCompleteLessonPage(nextLessonPage)}
              className="w-full h-10 rounded-lg border border-[#9a7b3b]/60 bg-[#9a7b3b]/10 text-[#6e551e] dark:text-[#e6cb86] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#9a7b3b]/20 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isTodayLogged && completedSet.has(nextLessonPage)
                  ? t.courseView.completedToday
                  : t.courseView.completeLesson}
              </span>
            </button>
          </div>

          {/* Ders Has (Same Juz Revision) */}
          <div className="rounded-2xl border border-[#e5e7eb] dark:border-[#2a2a2a] bg-[#ffffff] dark:bg-[#1f1f1f] p-5 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-[#6b7280] dark:text-[#a1a1aa]">
              <span>{t.courseView.lessonHas}</span>
              <span className="tabular-nums">
                {t.courseView.completedTotal}: {plan.completedPages.length}
              </span>
            </div>
            {hasPagesInJuz.length === 0 ? (
              <p className="text-xs text-[#6b7280] dark:text-[#9ca3af]">—</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {hasPagesInJuz.map((pg) => (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => onOpenInMushaf(pg)}
                    className="px-3 py-1.5 rounded-lg border border-[#e5e7eb] dark:border-[#2e2e2e] bg-white dark:bg-[#202020] text-xs font-semibold tabular-nums hover:border-[#26c485] cursor-pointer"
                  >
                    {t.labels.page} {pg}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Distant Review */}
          <div className="rounded-2xl border border-[#e5e7eb] dark:border-[#2a2a2a] bg-[#ffffff] dark:bg-[#1f1f1f] p-5 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-[#6b7280] dark:text-[#a1a1aa]">
              <span>{t.courseView.distantReview}</span>
              <RotateCcw className="w-3.5 h-3.5" />
            </div>
            {distantPages.length === 0 ? (
              <div className="flex flex-wrap gap-2">
                {[1, 562, 604].map((pg) => (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => onOpenInTaklit(pg)}
                    className="px-3 py-1.5 rounded-lg border border-[#e5e7eb] dark:border-[#2e2e2e] bg-white dark:bg-[#202020] text-xs font-medium tabular-nums hover:border-[#9a7b3b] cursor-pointer"
                  >
                    {t.labels.page} {pg}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {distantPages.map((pg) => (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => onOpenInTaklit(pg)}
                    className="px-3 py-1.5 rounded-lg border border-[#e5e7eb] dark:border-[#2e2e2e] bg-white dark:bg-[#202020] text-xs font-medium tabular-nums hover:border-[#9a7b3b] cursor-pointer"
                  >
                    {t.labels.page} {pg}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
