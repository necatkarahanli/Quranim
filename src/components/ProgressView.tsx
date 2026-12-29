import { ArrowUpRight, Bookmark } from 'lucide-react';
import { getJuzForPage } from '../data/quranIndex';
import { getTodayKey } from '../utils/storage';
import type { Language, UserState } from '../types';
import type { Translations } from '../i18n/translations';

interface ProgressViewProps {
  t: Translations;
  language: Language;
  userState: UserState;
  onOpenPage: (page: number) => void;
  onChangeDailyGoal: (goal: number) => void;
}

export function ProgressView({
  t,
  language,
  userState,
  onOpenPage,
  onChangeDailyGoal,
}: ProgressViewProps) {
  const progressEntries = Object.values(userState.pageProgress);
  const practicedCount = progressEntries.length;
  const masteredCount = progressEntries.filter((p) => p.bestAccuracy >= 90).length;
  const averageAccuracy =
    practicedCount > 0
      ? Math.round(
          progressEntries.reduce((sum, p) => sum + p.bestAccuracy, 0) / practicedCount,
        )
      : 0;

  const heatmapDays = Array.from({ length: 28 }).map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (27 - idx));
    const key = getTodayKey(d);
    const count = userState.dailyCounts[key] ?? 0;
    return { key, count, label: `${d.getDate()}/${d.getMonth() + 1}` };
  });

  const formatDate = (ts: number) => {
    try {
      const locale =
        language === 'tr' ? 'tr-TR' : language === 'ar' ? 'ar' : language === 'ug' ? 'ug-CN' : 'en-US';
      return new Intl.DateTimeFormat(locale, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(ts));
    } catch {
      return new Date(ts).toLocaleDateString();
    }
  };

  return (
    <section className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#e5e7eb] dark:border-[#2a2a2a] pb-6">
        <div className="flex items-center gap-4">
          <img
            src="/src/assets/images/quranim_app_icon_1798490029648.jpg"
            alt={t.brand}
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-xl object-cover border border-[#9a7b3b]/35 shrink-0 shadow-xs"
          />
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-[#141414] dark:text-[#f2f2f2]">
              {t.progressView.title}
            </h1>
            <p className="mt-1 text-sm text-[#6b7280] dark:text-[#a1a1aa]">
              {t.progressView.subtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenPage(userState.lastPage)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#55e6a5] dark:bg-[#55e6a5] text-[#092117] dark:text-[#092117] text-sm font-medium hover:bg-[#1eb076] dark:hover:bg-[#6df0b5] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <span>{t.progressView.continueReading}</span>
          <span className="tabular-nums opacity-90">({userState.lastPage})</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* Summary Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-[#e5e7eb] dark:border-[#2a2a2a] bg-[#ffffff] dark:bg-[#1f1f1f]">
          <div className="text-xs font-medium text-[#6b7280] dark:text-[#9ca3af]">
            {t.progressView.practicedPages}
          </div>
          <div className="mt-2 text-3xl font-semibold tabular-nums text-[#141414] dark:text-[#f2f2f2]">
            {practicedCount}
            <span className="text-base font-normal text-[#9ca3af] ms-1.5">/ 604</span>
          </div>
        </div>

        <div className="p-5 rounded-xl border border-[#e5e7eb] dark:border-[#2a2a2a] bg-[#ffffff] dark:bg-[#1f1f1f]">
          <div className="text-xs font-medium text-[#6b7280] dark:text-[#9ca3af]">
            {t.progressView.masteredPages}
          </div>
          <div className="mt-2 text-3xl font-semibold tabular-nums text-[#059669] dark:text-[#34d399]">
            {masteredCount}
          </div>
        </div>

        <div className="p-5 rounded-xl border border-[#e5e7eb] dark:border-[#2a2a2a] bg-[#ffffff] dark:bg-[#1f1f1f]">
          <div className="text-xs font-medium text-[#6b7280] dark:text-[#9ca3af]">
            {t.progressView.averageAccuracy}
          </div>
          <div className="mt-2 text-3xl font-semibold tabular-nums text-[#141414] dark:text-[#f2f2f2]">
            {practicedCount > 0 ? `${averageAccuracy}%` : '—'}
          </div>
        </div>

        <div className="p-5 rounded-xl border border-[#e5e7eb] dark:border-[#2a2a2a] bg-[#ffffff] dark:bg-[#1f1f1f] flex flex-col justify-between">
          <div className="text-xs font-medium text-[#6b7280] dark:text-[#9ca3af]">
            {t.progressView.dailyGoalLabel}
          </div>
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => onChangeDailyGoal(Math.max(1, userState.settings.dailyGoalPages - 1))}
              className="w-8 h-8 rounded-lg border border-[#e0e2e5] dark:border-[#363636] text-sm font-semibold hover:bg-[#f1f2f4] dark:hover:bg-[#2b2b2b] cursor-pointer"
            >
              −
            </button>
            <span className="text-2xl font-semibold tabular-nums text-[#141414] dark:text-[#f2f2f2]">
              {userState.settings.dailyGoalPages}
            </span>
            <button
              type="button"
              onClick={() => onChangeDailyGoal(Math.min(10, userState.settings.dailyGoalPages + 1))}
              className="w-8 h-8 rounded-lg border border-[#e0e2e5] dark:border-[#363636] text-sm font-semibold hover:bg-[#f1f2f4] dark:hover:bg-[#2b2b2b] cursor-pointer"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* 28-Day Activity Heatmap (Tarteel-style streak visualization) */}
      <div className="p-5 sm:p-6 rounded-xl border border-[#e5e7eb] dark:border-[#2a2a2a] bg-[#ffffff] dark:bg-[#1f1f1f] space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#141414] dark:text-[#f2f2f2]">
              {t.progressView.heatmapTitle}
            </h2>
            <p className="text-xs text-[#6b7280] dark:text-[#9ca3af] mt-0.5">
              {t.progressView.heatmapSubtitle}
            </p>
          </div>
          <span className="text-xs font-semibold tabular-nums text-[#128c5c] dark:text-[#55e6a5]">
            {t.progressView.hifzPlanPages}: {userState.hifzPlan.completedPages.length} / 604
          </span>
        </div>

        <div className="grid grid-cols-14 sm:grid-cols-28 gap-1.5">
          {heatmapDays.map((day) => {
            const tone =
              day.count === 0
                ? 'bg-[#e7ece6] dark:bg-[#1b2c26]'
                : day.count === 1
                  ? 'bg-[#26c485]/30 dark:bg-[#55e6a5]/30'
                  : day.count <= 3
                    ? 'bg-[#26c485]/65 dark:bg-[#55e6a5]/65'
                    : 'bg-[#26c485] dark:bg-[#55e6a5]';
            return (
              <div
                key={day.key}
                title={`${day.label}: ${day.count}`}
                className={`aspect-square rounded-sm ${tone}`}
              />
            );
          })}
        </div>
      </div>

      {/* Bookmarks */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-[#141414] dark:text-[#f2f2f2]">
          {t.progressView.bookmarksTitle}
        </h2>
        {userState.bookmarks.length === 0 ? (
          <p className="text-sm text-[#6b7280] dark:text-[#9ca3af]">
            {t.progressView.noBookmarks}
          </p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {[...userState.bookmarks]
              .sort((a, b) => a - b)
              .map((pg) => {
                const juz = getJuzForPage(pg);
                return (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => onOpenPage(pg)}
                    className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-lg border border-[#e5e7eb] dark:border-[#2a2a2a] bg-[#ffffff] dark:bg-[#1f1f1f] hover:border-[#9a7b3b] transition-colors cursor-pointer"
                  >
                    <Bookmark className="w-4 h-4 text-[#9a7b3b] fill-current shrink-0" />
                    <span className="text-sm font-semibold tabular-nums text-[#141414] dark:text-[#f2f2f2]">
                      {t.labels.page} {pg}
                    </span>
                    <span className="text-xs text-[#6b7280] dark:text-[#9ca3af] tabular-nums">
                      · {t.labels.juz} {juz.number}
                    </span>
                  </button>
                );
              })}
          </div>
        )}
      </div>

      {/* Recent Recitation History Table */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-[#141414] dark:text-[#f2f2f2]">
          {t.progressView.recentHistory}
        </h2>

        {userState.history.length === 0 ? (
          <div className="p-8 rounded-xl border border-[#e5e7eb] dark:border-[#2a2a2a] bg-[#ffffff] dark:bg-[#1f1f1f] text-center text-sm text-[#6b7280] dark:text-[#9ca3af]">
            {t.progressView.noHistory}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#e5e7eb] dark:border-[#2a2a2a] bg-[#ffffff] dark:bg-[#1f1f1f]">
            <table className="w-full text-sm text-start border-collapse">
              <thead>
                <tr className="border-b border-[#e5e7eb] dark:border-[#2a2a2a] text-xs font-medium text-[#6b7280] dark:text-[#9ca3af]">
                  <th className="py-3 px-4 text-start font-medium">{t.progressView.dateCol}</th>
                  <th className="py-3 px-4 text-start font-medium">{t.progressView.pageCol}</th>
                  <th className="py-3 px-4 text-start font-medium">{t.progressView.accuracyCol}</th>
                  <th className="py-3 px-4 text-start font-medium">{t.progressView.mistakesCol}</th>
                  <th className="py-3 px-4 text-end font-medium">{t.progressView.actionCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eaeee9] dark:divide-[#1a2b25]">
                {userState.history.map((item) => {
                  const mistakes = item.wrongCount + item.skippedCount + item.extraCount;
                  const accColor =
                    item.accuracy >= 90
                      ? 'text-[#059669] dark:text-[#34d399]'
                      : item.accuracy >= 70
                        ? 'text-[#b45309] dark:text-[#fbbf24]'
                        : 'text-[#dc2626] dark:text-[#f87171]';
                  return (
                    <tr key={item.id} className="hover:bg-[#f5f6f7]/70 dark:hover:bg-[#192b25]/60">
                      <td className="py-3 px-4 text-xs text-[#6b7280] dark:text-[#9ca3af] whitespace-nowrap tabular-nums">
                        {formatDate(item.timestamp)}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#141414] dark:text-[#f2f2f2] whitespace-nowrap">
                        <span className="tabular-nums">{t.labels.page} {item.page}</span>
                        {item.surahLabel && (
                          <span className="ms-2 text-xs font-normal text-[#6b7280] dark:text-[#9ca3af]">
                            · {item.surahLabel}
                          </span>
                        )}
                      </td>
                      <td className={`py-3 px-4 font-semibold tabular-nums whitespace-nowrap ${accColor}`}>
                        {item.accuracy}%
                      </td>
                      <td className="py-3 px-4 text-xs tabular-nums text-[#4c5e58] dark:text-[#a1a1aa] whitespace-nowrap">
                        {mistakes === 0 ? '0' : `${item.wrongCount}✗ · ${item.skippedCount}— · ${item.extraCount}+`}
                      </td>
                      <td className="py-3 px-4 text-end whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onOpenPage(item.page)}
                          className="text-xs font-semibold text-[#128c5c] dark:text-[#55e6a5] hover:underline cursor-pointer"
                        >
                          {t.actions.openPage}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
