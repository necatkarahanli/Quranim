import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  Check,
  Eye,
  Languages,
  Mic,
  Minus,
  Pause,
  Play,
  Plus,
  Volume2,
  X,
} from 'lucide-react';
import { getSurahLocalizedName, toArabicDigits } from '../data/quranIndex';
import { MUTASHABIHAT_MAP } from '../data/mutashabihat';
import { getFirstLetterHint } from '../utils/arabicAlign';
import { getTajweedClassName, getWordTajweedRule } from '../utils/tajweed';
import { MadinaHtmlRenderer } from './MadinaHtmlRenderer';
import type {
  AlignmentStatus,
  HideMode,
  Language,
  PracticeMode,
  QuranAyah,
  QuranPageData,
  QuranWord,
  RecitationResult,
  StoredMistakeRecord,
  ViewMode,
  WordAlignment,
} from '../types';
import type { Translations } from '../i18n/translations';

interface MushafStageProps {
  t: Translations;
  language: Language;
  pageData: QuranPageData | null;
  loading: boolean;
  error: string | null;
  onRetryLoad: () => void;
  viewMode: ViewMode;
  practiceMode: PracticeMode;
  hideMode: HideMode;
  isDark?: boolean;
  tajweedColors: boolean;
  highlightMistakeHistory?: boolean;
  highlightSimilarPhrases?: boolean;
  savedMistakes?: StoredMistakeRecord[];
  revealedWordIds: Set<string>;
  onRevealWord: (wordId: string) => void;
  showTranslation: boolean;
  onToggleTranslation: () => void;
  fontSize: number;
  result: RecitationResult | null;
  selectedWordId: string | null;
  onSelectWord: (word: QuranWord, alignment?: WordAlignment) => void;
  focusedAyahNumber: number | null;
  onFocusAyah: (ayahGlobalNum: number | null) => void;
  playingAyahNumber: number | null;
  onTogglePlayAyah: (ayah: QuranAyah) => void;
  onSpeakWord: (text: string) => void;
  isSpeakingTts: boolean;
  immersionMode?: boolean;
}

// Authentic monochrome Medina Mushaf (1405) Surah header cartouche (matches Tarteel Screenshots 1, 3, 5, 8)
function MedinaSurahCartouche({
  arabicName,
  localName,
  surahNumber,
}: {
  arabicName: string;
  localName: string;
  surahNumber: number;
}) {
  return (
    <div className="my-2 first:mt-0 w-full select-none">
      <div className="relative flex items-center justify-center rounded-[4px] border-[1.75px] border-[#111111] dark:border-[#e5e5e5] bg-white dark:bg-[#1b1b1b] px-2 sm:px-3 py-1 overflow-hidden">
        {/* Left & Right classic calligraphic ornamental medallions */}
        <svg
          aria-hidden="true"
          viewBox="0 0 110 40"
          className="hidden sm:block w-24 h-8 text-[#111111] dark:text-[#e5e5e5] shrink-0"
          fill="none"
        >
          <path d="M2 2C20 2 34 10 42 20C34 30 20 38 2 38" stroke="currentColor" strokeWidth="1.5" />
          <ellipse cx="64" cy="20" rx="18" ry="14" stroke="currentColor" strokeWidth="1.5" />
          <path d="M6 10C18 10 26 15 30 20C26 25 18 30 6 30" stroke="currentColor" strokeWidth="1.1" />
          <path d="M12 20C16 14 22 14 26 20C22 26 16 26 12 20Z" stroke="currentColor" strokeWidth="1.1" />
          <path d="M84 6C94 12 98 20 108 20C98 20 94 28 84 34" stroke="currentColor" strokeWidth="1.4" />
        </svg>

        <div className="flex-1 flex flex-col items-center justify-center px-3 py-0.5 rounded-[12px] border border-[#111111]/60 dark:border-[#e5e5e5]/50">
          <div
            dir="rtl"
            className="font-quran text-2xl sm:text-[27px] text-[#111111] dark:text-[#f5f5f5] leading-tight"
          >
            {arabicName}
          </div>
          <div className="sr-only">
            {surahNumber} · {localName}
          </div>
        </div>

        <svg
          aria-hidden="true"
          viewBox="0 0 110 40"
          className="hidden sm:block w-24 h-8 text-[#111111] dark:text-[#e5e5e5] shrink-0 rotate-180"
          fill="none"
        >
          <path d="M2 2C20 2 34 10 42 20C34 30 20 38 2 38" stroke="currentColor" strokeWidth="1.5" />
          <ellipse cx="64" cy="20" rx="18" ry="14" stroke="currentColor" strokeWidth="1.5" />
          <path d="M6 10C18 10 26 15 30 20C26 25 18 30 6 30" stroke="currentColor" strokeWidth="1.1" />
          <path d="M12 20C16 14 22 14 26 20C22 26 16 26 12 20Z" stroke="currentColor" strokeWidth="1.1" />
          <path d="M84 6C94 12 98 20 108 20C98 20 94 28 84 34" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </div>
    </div>
  );
}

// Delicate monochrome Medina Mushaf Ayah rosette medallion (matches Tarteel Screenshots 1, 3, 5, 8)
function MedinaAyahRosette({ number }: { number: number }) {
  return (
    <span
      dir="ltr"
      aria-label={`Ayah ${number}`}
      className="relative inline-flex items-center justify-center align-middle mx-1.5 w-[1.68em] h-[1.68em] rounded-full border-[1.25px] border-[#1c1c1c]/80 dark:border-[#e5e5e5]/75 bg-white dark:bg-[#1b1b1b] text-[#111111] dark:text-[#f2f2f2] font-quran select-none leading-none shadow-[inset_0_0_0_1.5px_rgba(255,255,255,0.9),inset_0_0_0_2.2px_rgba(0,0,0,0.45)] dark:shadow-[inset_0_0_0_1.5px_rgba(27,27,27,0.95),inset_0_0_0_2.2px_rgba(255,255,255,0.4)]"
      style={{ fontSize: '0.56em' }}
    >
      {toArabicDigits(number)}
    </span>
  );
}

function getWholeWordTajweedClass(text: string, enabled: boolean): string {
  if (!enabled) return '';
  return getTajweedClassName(getWordTajweedRule(text));
}

export function MushafStage({
  t,
  language,
  pageData,
  loading,
  error,
  onRetryLoad,
  viewMode,
  practiceMode,
  hideMode,
  isDark = false,
  tajweedColors,
  highlightMistakeHistory = false,
  highlightSimilarPhrases = false,
  savedMistakes = [],
  revealedWordIds,
  onRevealWord,
  showTranslation,
  onToggleTranslation,
  fontSize,
  result,
  selectedWordId,
  onSelectWord,
  focusedAyahNumber,
  onFocusAyah,
  playingAyahNumber,
  onTogglePlayAyah,
  onSpeakWord,
  isSpeakingTts,
  immersionMode = false,
}: MushafStageProps) {
  // Per-verse on-demand translation state ("Tercüme istenilince çıksın")
  const [openedTranslationAyahs, setOpenedTranslationAyahs] = useState<Set<number>>(
    () => new Set(),
  );
  const [qmhFailed, setQmhFailed] = useState<boolean>(false);

  useEffect(() => {
    setOpenedTranslationAyahs(new Set());
  }, [pageData?.page]);

  const toggleVerseTranslation = (ayahGlobalNum: number) => {
    setOpenedTranslationAyahs((prev) => {
      const next = new Set(prev);
      if (next.has(ayahGlobalNum)) next.delete(ayahGlobalNum);
      else next.add(ayahGlobalNum);
      return next;
    });
  };

  const alignmentByWordId = useMemo(() => {
    const map = new Map<string, WordAlignment>();
    if (!result) return map;
    for (const al of result.alignments) {
      if (al.expectedWordId) map.set(al.expectedWordId, al);
    }
    return map;
  }, [result]);

  const historicalMistakeWordIds = useMemo(() => {
    const set = new Set<string>();
    if (!highlightMistakeHistory || !pageData) return set;
    for (const m of savedMistakes) {
      if (m.page === pageData.page && !m.resolved) {
        set.add(`${m.surahNumber}:${m.ayahNumberInSurah}:${m.wordIndex}`);
      }
    }
    return set;
  }, [highlightMistakeHistory, pageData, savedMistakes]);

  const extrasByAyahKey = useMemo(() => {
    const map = new Map<string, WordAlignment[]>();
    if (!result) return map;
    for (const al of result.alignments) {
      if (al.status === 'extra') {
        const key = `${al.surahNumber}:${al.ayahNumberInSurah}`;
        const list = map.get(key) ?? [];
        list.push(al);
        map.set(key, list);
      }
    }
    return map;
  }, [result]);

  const selectedDetail = useMemo(() => {
    if (!selectedWordId || !pageData) return null;
    for (const ayah of pageData.ayahs) {
      const found = ayah.words.find((w) => w.id === selectedWordId);
      if (found) {
        return {
          word: found,
          ayah,
          alignment: alignmentByWordId.get(found.id),
        };
      }
    }
    return null;
  }, [selectedWordId, pageData, alignmentByWordId]);

  const getWordClasses = (
    status: AlignmentStatus | undefined,
    isSelected: boolean,
    isConcealed: boolean,
  ): string => {
    const base =
      'inline rounded-md px-[2px] py-[1px] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55e6a5]';
    const selRing = isSelected
      ? 'ring-2 ring-[#45d896] ring-offset-1 ring-offset-white dark:ring-offset-[#1b1b1b]'
      : '';

    if (status === 'correct') {
      return `${base} ${selRing} text-[#0a7a4b] dark:text-[#55e6a5] bg-[#55e6a5]/14 dark:bg-[#55e6a5]/18`;
    }
    if (status === 'wrong') {
      return `${base} ${selRing} bg-[#ef4444]/14 dark:bg-[#ef4444]/24 text-[#b91c1c] dark:text-[#fca5a5] underline decoration-[#ef4444] decoration-2 underline-offset-[6px]`;
    }
    if (status === 'skipped') {
      return `${base} ${selRing} bg-[#eab308]/16 dark:bg-[#eab308]/20 text-[#92400e] dark:text-[#fde047] underline decoration-[#eab308] decoration-dashed decoration-2 underline-offset-[6px]`;
    }
    if (isConcealed) {
      return `${base} ${selRing} hover:opacity-85`;
    }
    return `${base} ${selRing} hover:bg-black/5 dark:hover:bg-white/8 text-[#111111] dark:text-[#f2f2f2]`;
  };

  const renderWordButton = (word: QuranWord, allowTajweed = true) => {
    const alignment = alignmentByWordId.get(word.id);
    const status = alignment?.status;
    const isSelected = selectedWordId === word.id;

    const shouldHide =
      practiceMode === 'memorize' &&
      hideMode !== 'none' &&
      !revealedWordIds.has(word.id) &&
      !status;

    const handleClick = () => {
      if (shouldHide) onRevealWord(word.id);
      onSelectWord(word, alignment);
    };

    const blockWidthEm = Math.max(1.5, Math.min(4.4, word.text.replace(/[\u064B-\u065F\u0670]/g, '').length * 0.52));
    const tajweedCls =
      !shouldHide && allowTajweed && tajweedColors && !status
        ? getWholeWordTajweedClass(word.text, true)
        : '';

    const isPastMistake =
      !shouldHide && !status && historicalMistakeWordIds.has(word.id);
    const isSimilarPhrase =
      !shouldHide &&
      !status &&
      !isPastMistake &&
      highlightSimilarPhrases &&
      Boolean(MUTASHABIHAT_MAP[`${word.surahNumber}:${word.ayahNumberInSurah}`]);

    const extraHighlightCls = isPastMistake
      ? 'bg-[#ef4444]/14 dark:bg-[#ef4444]/24 underline decoration-[#ef4444]/80 decoration-wavy underline-offset-[5px]'
      : isSimilarPhrase
        ? 'bg-[#3b82f6]/12 dark:bg-[#60a5fa]/18 underline decoration-[#3b82f6]/60 decoration-dotted underline-offset-[5px]'
        : '';

    return (
      <button
        key={word.id}
        type="button"
        onClick={handleClick}
        className={`${getWordClasses(status, isSelected, shouldHide)} ${tajweedCls} ${extraHighlightCls}`}
        title={
          shouldHide
            ? t.labels.tapHiddenHint
            : alignment?.status === 'wrong'
              ? `${t.labels.expected}: ${word.text} | ${t.labels.youSaid}: ${alignment.spokenText}`
              : t.labels.tapWordHint
        }
      >
        {shouldHide && hideMode === 'blur' ? (
          <span className="blur-[6px] select-none hover:blur-[3px]">{word.text}</span>
        ) : shouldHide && hideMode === 'blocks' ? (
          <span
            aria-label="hidden word"
            className="inline-block h-[0.95em] mx-[1px] rounded-md bg-[#efefef] dark:bg-[#2a2a2a] border border-[#e0e0e0] dark:border-[#3a3a3a] align-middle"
            style={{ width: `${blockWidthEm}em` }}
          />
        ) : shouldHide && hideMode === 'lines' ? (
          <span
            aria-label="hidden word"
            className="inline-block h-[0.9em] text-transparent select-none"
            style={{ width: `${blockWidthEm}em` }}
          >
            _
          </span>
        ) : shouldHide && hideMode === 'first-letter' ? (
          <span className="text-[#6b7280] dark:text-[#9ca3af]">
            {getFirstLetterHint(word.text)}
          </span>
        ) : (
          word.text
        )}
      </button>
    );
  };

  if (loading) {
    return (
      <div className="mushaf-sheet mushaf-frame rounded-xl border border-[#e5e7eb] dark:border-[#2a2a2a] p-6 sm:p-10 min-h-[280px] flex flex-col justify-center items-center gap-4">
        <div className="w-8 h-8 rounded-full border-2 border-[#55e6a5]/30 border-t-[#26c485] animate-spin" />
        <div className="space-y-3 w-full max-w-lg opacity-45">
          <div className="h-7 bg-[#e5e7eb] dark:bg-[#2f2f2f] rounded w-2/3 mx-auto" />
          <div className="h-6 bg-[#e5e7eb] dark:bg-[#2f2f2f] rounded w-full" />
          <div className="h-6 bg-[#e5e7eb] dark:bg-[#2f2f2f] rounded w-11/12 mx-auto" />
          <div className="h-6 bg-[#e5e7eb] dark:bg-[#2f2f2f] rounded w-full" />
        </div>
      </div>
    );
  }

  if (error || !pageData) {
    return (
      <div className="mushaf-sheet rounded-xl border border-[#e5e7eb] dark:border-[#2a2a2a] p-6 min-h-[260px] flex flex-col items-center justify-center text-center gap-4">
        <AlertCircle className="w-9 h-9 text-[#ef4444]" />
        <p className="text-sm text-[#4b5563] dark:text-[#a3a3a3] max-w-md">
          {error || t.errors.pageLoadFailed}
        </p>
        <button
          type="button"
          onClick={onRetryLoad}
          className="px-4 py-2 rounded-full bg-[#55e6a5] text-[#092117] text-sm font-semibold hover:bg-[#45d896] cursor-pointer"
        >
          {t.actions.retry}
        </button>
      </div>
    );
  }

  const surahNamesJoined = pageData.surahs
    .map((s) => getSurahLocalizedName(s.number, language, s.englishName))
    .join(' · ');

  const isLinesHiddenActive = practiceMode === 'memorize' && hideMode === 'lines';
  const pageMutashabihat = pageData.ayahs
    .map((a) => ({ ayah: a, hint: MUTASHABIHAT_MAP[`${a.surahNumber}:${a.numberInSurah}`] }))
    .filter((x) => Boolean(x.hint));

  return (
    <div
      className={`relative mushaf-sheet flex flex-col ${
        immersionMode
          ? 'w-full h-full flex-1 min-h-0 justify-center overflow-hidden rounded-none sm:rounded-[16px] border-0 sm:border sm:border-[#e5e7eb] dark:sm:border-[#262626] px-1 sm:px-4 py-1'
          : 'mushaf-frame rounded-xl border border-[#e5e7eb] dark:border-[#2a2a2a] px-3 sm:px-5 lg:px-6 pt-3 pb-4'
      }`}
    >
      <div className={immersionMode ? 'flex-1 min-h-0 flex flex-col overflow-hidden' : ''}>
        {/* Minimal Tarteel Page Header Metadata (hidden in pure full-page mode) */}
        {!immersionMode && (
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 text-[11px] sm:text-xs text-[#6b7280] dark:text-[#9ca3af] border-b border-[#f0f0f0] dark:border-[#262626]">
            <div className="font-medium tabular-nums">
              <span>{t.labels.juz} {pageData.juz}</span>
              <span className="mx-1.5 opacity-40">·</span>
              <span className="text-[#111111] dark:text-[#f2f2f2] font-semibold">
                {surahNamesJoined}
              </span>
            </div>
            <div className="flex items-center gap-1.5 tabular-nums">
              {(pageData.source === 'indexeddb' || pageData.source === 'bundled') && (
                <span className="text-[11px] font-medium text-[#149964] dark:text-[#55e6a5]">
                  {t.labels.cachedSource} ·
                </span>
              )}
              <span>{t.labels.page} {pageData.page} / 604</span>
            </div>
          </div>
        )}

        {/* Focused Verse scope indicator */}
        {focusedAyahNumber !== null && (
          <div className="mb-3 flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-[#55e6a5]/14 border border-[#55e6a5]/40 text-xs sm:text-sm">
            <span className="font-medium text-[#0c6b43] dark:text-[#55e6a5]">
              {t.labels.selectedVerseScope}:{' '}
              {pageData.ayahs.find((a) => a.number === focusedAyahNumber)?.numberInSurah ??
                focusedAyahNumber}
            </span>
            <button
              type="button"
              onClick={() => onFocusAyah(null)}
              className="font-semibold text-[#0c6b43] dark:text-[#55e6a5] hover:underline cursor-pointer"
            >
              {t.actions.fullPageScope}
            </button>
          </div>
        )}

        {/* Inline Selected Word Inspection Strip */}
        {selectedDetail && (
          <div className="mb-4 p-3 rounded-2xl border border-[#e5e7eb] dark:border-[#303030] bg-[#f7f7f8] dark:bg-[#232323] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4 min-w-0">
              <div>
                <div className="text-[11px] font-medium text-[#6b7280] dark:text-[#a0a0a0]">
                  {t.labels.expected} · {t.labels.ayah} {selectedDetail.ayah.numberInSurah}
                </div>
                <div dir="rtl" className="font-quran text-2xl text-[#141414] dark:text-[#f2f2f2] leading-relaxed">
                  {selectedDetail.word.text}
                </div>
              </div>

              {selectedDetail.alignment && (
                <div className="ps-4 border-s border-[#e5e7eb] dark:border-[#2e2e2e]">
                  <div className="text-[11px] font-medium flex items-center gap-1">
                    {selectedDetail.alignment.status === 'correct' && (
                      <span className="text-[#059669] dark:text-[#34d399] inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> {t.labels.correct}
                      </span>
                    )}
                    {selectedDetail.alignment.status === 'wrong' && (
                      <span className="text-[#dc2626] dark:text-[#f87171] inline-flex items-center gap-1">
                        <X className="w-3.5 h-3.5" /> {t.labels.wrong} — {t.labels.youSaid}:
                      </span>
                    )}
                    {selectedDetail.alignment.status === 'skipped' && (
                      <span className="text-[#d97706] dark:text-[#fbbf24] inline-flex items-center gap-1">
                        <Minus className="w-3.5 h-3.5" /> {t.labels.legendUncertain}
                      </span>
                    )}
                  </div>
                  {selectedDetail.alignment.status === 'wrong' && (
                    <div dir="rtl" className="font-quran text-2xl text-[#b91c1c] dark:text-[#fca5a5] leading-relaxed">
                      {selectedDetail.alignment.spokenText}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {practiceMode === 'memorize' &&
                hideMode !== 'none' &&
                !revealedWordIds.has(selectedDetail.word.id) && (
                  <button
                    type="button"
                    onClick={() => onRevealWord(selectedDetail.word.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#e0e2e5] dark:border-[#363636] text-xs font-medium text-[#1f1f1f] dark:text-[#e5e5e5] hover:bg-[#f1f2f4] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                )}

              <button
                type="button"
                disabled={isSpeakingTts}
                onClick={() => onSpeakWord(selectedDetail.word.text)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#55e6a5] text-[#092117] text-xs font-semibold hover:bg-[#45d896] disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{t.actions.hearWord}</span>
              </button>
            </div>
          </div>
        )}

        {/* AUTHENTIC IMAGE-FREE 15-LINE MEDINA MUSHAF (1405H) via quran-madina-html */}
        {viewMode === 'medina' && !qmhFailed && (
          <div className={`relative ${immersionMode ? 'flex-1 min-h-0 flex flex-col overflow-hidden' : ''}`}>
            <MadinaHtmlRenderer
              page={pageData.page}
              pageData={pageData}
              isDark={isDark}
              fitToContainer={immersionMode}
              tajweedColors={tajweedColors}
              highlightMistakeHistory={highlightMistakeHistory}
              highlightSimilarPhrases={highlightSimilarPhrases}
              savedMistakes={savedMistakes}
              practiceMode={practiceMode}
              hideMode={hideMode}
              revealedWordIds={revealedWordIds}
              onRevealWord={onRevealWord}
              result={result}
              selectedWordId={selectedWordId}
              onSelectWord={onSelectWord}
              focusedAyahNumber={focusedAyahNumber}
              onReadyFailed={() => setQmhFailed(true)}
            />

            {isLinesHiddenActive && (
              <div className="mt-3 flex justify-center">
                <span className="px-4 py-2 rounded-xl bg-[#1f1f1f] dark:bg-[#2b2b2b] text-white text-xs sm:text-sm font-medium shadow-lg">
                  {t.hideModes.linesActiveToast}
                </span>
              </div>
            )}

            {/* Global On-Demand Translation Block when user explicitly toggles Translation ON */}
            {showTranslation && language !== 'ar' && (
              <div className="mt-5 pt-4 border-t border-[#e5e7eb] dark:border-[#2a2a2a] space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-[#52525b] dark:text-[#a1a1aa]">
                  <span>{t.actions.showTranslation}</span>
                  <button
                    type="button"
                    onClick={onToggleTranslation}
                    className="text-[#149964] dark:text-[#55e6a5] hover:underline cursor-pointer"
                  >
                    {t.actions.hideTranslation}
                  </button>
                </div>
                <div className="space-y-2.5 max-h-[260px] overflow-y-auto quiet-scroll pe-1">
                  {pageData.ayahs.map((ayah) => (
                    <p
                      key={`tr-m-${ayah.number}`}
                      dir={language === 'ug' ? 'rtl' : 'ltr'}
                      className="text-sm leading-relaxed text-[#27272a] dark:text-[#d4d4d8]"
                    >
                      <span className="font-semibold tabular-nums text-[#149964] dark:text-[#55e6a5] me-2">
                        ({ayah.numberInSurah})
                      </span>
                      {ayah.translation || '—'}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ADAPTIVE FLOWING TEXT VIEW (or fallback if quran-madina-html cannot load) */}
        {(viewMode === 'adaptive' || (viewMode === 'medina' && qmhFailed)) && (
          <div
            className={`relative ${
              isLinesHiddenActive
                ? 'rounded-lg px-2 py-2'
                : ''
            }`}
            style={
              isLinesHiddenActive
                ? {
                    backgroundImage:
                      'repeating-linear-gradient(to bottom, transparent, transparent calc(2.45em - 1px), rgba(140, 140, 140, 0.22) calc(2.45em - 1px), rgba(140, 140, 140, 0.22) 2.45em)',
                    fontSize: `${fontSize}px`,
                  }
                : undefined
            }
          >
            <div
              dir="rtl"
              className={`font-quran leading-[2.45] text-[#111111] dark:text-[#f2f2f2] ${
                viewMode === 'medina' ? 'text-justify [text-align-last:center]' : 'text-right'
              }`}
              style={{ fontSize: `${fontSize}px` }}
            >
              {pageData.ayahs.map((ayah, idx) => {
                const showSurahHeader =
                  idx === 0
                    ? ayah.numberInSurah === 1
                    : ayah.surahNumber !== pageData.ayahs[idx - 1].surahNumber;
                const isFocused = focusedAyahNumber === null || focusedAyahNumber === ayah.number;
                const extras = extrasByAyahKey.get(`${ayah.surahNumber}:${ayah.numberInSurah}`) ?? [];

                return (
                  <span
                    key={ayah.number}
                    className={isFocused ? 'opacity-100' : 'opacity-30 transition-opacity'}
                  >
                    {showSurahHeader && (
                      <div className="block w-full" dir={t.dir}>
                        <MedinaSurahCartouche
                          arabicName={ayah.surahNameArabic}
                          localName={getSurahLocalizedName(
                            ayah.surahNumber,
                            language,
                            ayah.surahEnglishName,
                          )}
                          surahNumber={ayah.surahNumber}
                        />
                        {ayah.hasBismillah && (
                          <div
                            dir="rtl"
                            className="text-center font-quran my-1.5 leading-[1.95] text-[#111111] dark:text-[#f2f2f2]"
                            style={{ fontSize: `${Math.max(22, fontSize - 2)}px` }}
                          >
                            {t.labels.bismillah}
                          </div>
                        )}
                      </div>
                    )}

                    {ayah.words.map((w, wi) => (
                      <span key={w.id}>
                        {renderWordButton(w, true)}
                        {wi < ayah.words.length - 1 ? ' ' : ''}
                      </span>
                    ))}

                    {extras.map((ex, exIdx) => (
                      <span
                        key={`ex-${ayah.number}-${exIdx}`}
                        title={`${t.labels.legendUnclear}: ${ex.spokenText}`}
                        className="inline-flex items-baseline gap-0.5 mx-1 px-1.5 py-0 rounded bg-[#7c3aed]/14 dark:bg-[#8b5cf6]/24 text-[#5b21b6] dark:text-[#c4b5fd] line-through decoration-[#7c3aed] text-[0.76em]"
                      >
                        <Plus className="w-3 h-3 inline shrink-0" />
                        {ex.spokenText}
                      </span>
                    ))}

                    <MedinaAyahRosette number={ayah.numberInSurah} />
                  </span>
                );
              })}
            </div>

            {isLinesHiddenActive && (
              <div className="mt-4 flex justify-center">
                <span className="px-4 py-2 rounded-xl bg-[#1f1f1f] dark:bg-[#2b2b2b] text-white text-xs sm:text-sm font-medium shadow-lg">
                  {t.hideModes.linesActiveToast}
                </span>
              </div>
            )}

            {/* Global On-Demand Translation Block when user explicitly toggles Translation ON in Medina view */}
            {showTranslation && language !== 'ar' && (
              <div className="mt-5 pt-4 border-t border-[#e5e7eb] dark:border-[#2a2a2a] space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-[#52525b] dark:text-[#a1a1aa]">
                  <span>{t.actions.showTranslation}</span>
                  <button
                    type="button"
                    onClick={onToggleTranslation}
                    className="text-[#149964] dark:text-[#55e6a5] hover:underline cursor-pointer"
                  >
                    {t.actions.hideTranslation}
                  </button>
                </div>
                <div className="space-y-2.5 max-h-[260px] overflow-y-auto quiet-scroll pe-1">
                  {pageData.ayahs.map((ayah) => (
                    <p
                      key={`tr-${ayah.number}`}
                      dir={language === 'ug' ? 'rtl' : 'ltr'}
                      className="text-sm leading-relaxed text-[#27272a] dark:text-[#d4d4d8]"
                    >
                      <span className="font-semibold tabular-nums text-[#149964] dark:text-[#55e6a5] me-2">
                        ({ayah.numberInSurah})
                      </span>
                      {ayah.translation || '—'}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* VERSE-BY-VERSE VIEW (Translation is strictly ON-DEMAND per verse or globally) */}
        {viewMode === 'ayah' && (
          <div className="divide-y divide-[#e5e7eb] dark:divide-[#2c2c2c]">
            {pageData.ayahs.map((ayah, idx) => {
              const showSurahHeader =
                idx === 0
                  ? ayah.numberInSurah === 1
                  : ayah.surahNumber !== pageData.ayahs[idx - 1].surahNumber;
              const isPlaying = playingAyahNumber === ayah.number;
              const isFocused = focusedAyahNumber === ayah.number;
              const isTrVisible = showTranslation || openedTranslationAyahs.has(ayah.number);
              const extras = extrasByAyahKey.get(`${ayah.surahNumber}:${ayah.numberInSurah}`) ?? [];

              return (
                <div key={ayah.number} className="py-4 first:pt-1">
                  {showSurahHeader && (
                    <div className="mb-3">
                      <MedinaSurahCartouche
                        arabicName={ayah.surahNameArabic}
                        localName={getSurahLocalizedName(
                          ayah.surahNumber,
                          language,
                          ayah.surahEnglishName,
                        )}
                        surahNumber={ayah.surahNumber}
                      />
                      {ayah.hasBismillah && (
                        <div
                          dir="rtl"
                          className="text-center font-quran my-1.5 text-[#111111] dark:text-[#f2f2f2]"
                          style={{ fontSize: `${Math.max(22, fontSize - 4)}px` }}
                        >
                          {t.labels.bismillah}
                        </div>
                      )}
                    </div>
                  )}

                  <div
                    className={`rounded-lg p-3 transition-colors ${
                      isFocused
                        ? 'bg-[#26c485]/6 dark:bg-[#55e6a5]/10 ring-1 ring-[#26c485]/30'
                        : isPlaying
                          ? 'bg-[#9a7b3b]/8 dark:bg-[#d6b66f]/10'
                          : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                      <span className="text-xs font-semibold tabular-nums text-[#6b7280] dark:text-[#a1a1aa]">
                        {getSurahLocalizedName(ayah.surahNumber, language, ayah.surahEnglishName)} ·{' '}
                        {t.labels.ayah} {ayah.numberInSurah}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {language !== 'ar' && ayah.translation && (
                          <button
                            type="button"
                            onClick={() => toggleVerseTranslation(ayah.number)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                              isTrVisible
                                ? 'bg-[#26c485]/10 text-[#128c5c] dark:text-[#55e6a5] dark:bg-[#55e6a5]/15 dark:text-[#55e6a5]'
                                : 'text-[#6b7280] dark:text-[#a1a1aa] hover:bg-[#eceef0] dark:hover:bg-[#2b2b2b]'
                            }`}
                          >
                            <Languages className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">
                              {isTrVisible ? t.actions.hideTranslation : t.actions.showTranslation}
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onTogglePlayAyah(ayah)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                            isPlaying
                              ? 'bg-[#9a7b3b] text-white'
                              : 'text-[#4b5563] dark:text-[#a3a3a3] hover:bg-[#eceef0] dark:hover:bg-[#2b2b2b]'
                          }`}
                        >
                          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          <span className="hidden sm:inline">
                            {isPlaying ? t.actions.pauseAyah : t.actions.playAyah}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onFocusAyah(isFocused ? null : ayah.number)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                            isFocused
                              ? 'bg-[#55e6a5] dark:bg-[#55e6a5] text-[#092117] dark:text-[#092117]'
                              : 'text-[#128c5c] dark:text-[#55e6a5] hover:bg-[#26c485]/10'
                          }`}
                        >
                          <Mic className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div
                      dir="rtl"
                      className="font-quran leading-[2.25] text-right"
                      style={{ fontSize: `${fontSize}px` }}
                    >
                      {ayah.words.map((w, wi) => (
                        <span key={w.id}>
                          {renderWordButton(w, true)}
                          {wi < ayah.words.length - 1 ? ' ' : ''}
                        </span>
                      ))}
                      {extras.map((ex, exIdx) => (
                        <span
                          key={`ex-v-${ayah.number}-${exIdx}`}
                          className="inline-flex items-baseline gap-0.5 mx-1 px-1.5 py-0 rounded bg-[#7c3aed]/14 text-[#5b21b6] dark:text-[#c4b5fd] line-through text-[0.76em]"
                        >
                          <Plus className="w-3 h-3 inline" />
                          {ex.spokenText}
                        </span>
                      ))}
                      <MedinaAyahRosette number={ayah.numberInSurah} />
                    </div>

                    {isTrVisible && language !== 'ar' && ayah.translation && (
                      <p
                        dir={language === 'ug' ? 'rtl' : 'ltr'}
                        className={`mt-3 text-sm leading-relaxed text-[#4b5563] dark:text-[#c4c4c8] ${
                          language === 'ug' ? 'text-right' : 'text-left'
                        }`}
                      >
                        {ayah.translation}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* WORD-BY-WORD VIEW */}
        {viewMode === 'word' && (
          <div className="space-y-6">
            {pageData.ayahs.map((ayah, idx) => {
              const showSurahHeader =
                idx === 0
                  ? ayah.numberInSurah === 1
                  : ayah.surahNumber !== pageData.ayahs[idx - 1].surahNumber;
              return (
                <div key={ayah.number}>
                  {showSurahHeader && (
                    <div className="mb-3">
                      <MedinaSurahCartouche
                        arabicName={ayah.surahNameArabic}
                        localName={getSurahLocalizedName(
                          ayah.surahNumber,
                          language,
                          ayah.surahEnglishName,
                        )}
                        surahNumber={ayah.surahNumber}
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-[#6b7280] dark:text-[#9ca3af] mb-2">
                    <span className="font-medium tabular-nums">
                      {getSurahLocalizedName(ayah.surahNumber, language, ayah.surahEnglishName)} ·{' '}
                      {t.labels.ayah} {ayah.numberInSurah}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSpeakWord(ayah.text)}
                      disabled={isSpeakingTts}
                      className="inline-flex items-center gap-1 text-[#128c5c] dark:text-[#55e6a5] hover:underline cursor-pointer disabled:opacity-50"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{t.actions.playAyah}</span>
                    </button>
                  </div>

                  <div dir="rtl" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {ayah.words.map((word) => {
                      const al = alignmentByWordId.get(word.id);
                      const status = al?.status;
                      const isSelected = selectedWordId === word.id;
                      const shouldHide =
                        practiceMode === 'memorize' &&
                        hideMode !== 'none' &&
                        !revealedWordIds.has(word.id) &&
                        !status;

                      const borderCls =
                        status === 'correct'
                          ? 'border-[#059669] bg-[#059669]/10'
                          : status === 'wrong'
                            ? 'border-[#dc2626] bg-[#dc2626]/10'
                            : status === 'skipped'
                              ? 'border-dashed border-[#d97706] bg-[#d97706]/10'
                              : isSelected
                                ? 'border-[#26c485] bg-[#26c485]/8'
                                : 'border-[#e5e7eb] dark:border-[#2e2e2e] bg-white dark:bg-[#202020]';

                      return (
                        <button
                          key={word.id}
                          type="button"
                          onClick={() => {
                            if (shouldHide) onRevealWord(word.id);
                            onSelectWord(word, al);
                          }}
                          className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-colors cursor-pointer min-h-[82px] ${borderCls}`}
                        >
                          <span
                            className={`font-quran leading-relaxed ${
                              !shouldHide && tajweedColors && !status
                                ? getWholeWordTajweedClass(word.text, true) || 'text-[#141414] dark:text-[#f2f2f2]'
                                : 'text-[#141414] dark:text-[#f2f2f2]'
                            }`}
                            style={{ fontSize: `${Math.max(22, Math.min(34, fontSize - 2))}px` }}
                          >
                            {shouldHide && hideMode === 'blur' ? (
                              <span className="blur-[6px] select-none">{word.text}</span>
                            ) : shouldHide && (hideMode === 'blocks' || hideMode === 'lines') ? (
                              <span className="inline-block w-14 h-6 rounded bg-[#e5e3de] dark:bg-[#2e2e2e]" />
                            ) : shouldHide && hideMode === 'first-letter' ? (
                              <span className="text-[#6b7280] dark:text-[#9cb2aa]">
                                {getFirstLetterHint(word.text)}
                              </span>
                            ) : (
                              word.text
                            )}
                          </span>
                          <span className="mt-1 text-[11px] tabular-nums text-[#6b7280] dark:text-[#9ca3af]">
                            #{word.wordIndex + 1}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Mutashabihat (Similar Verses) cross-reference hints when present on this page */}
        {pageMutashabihat.length > 0 && (
          <div className="mt-6 pt-4 border-t border-[#e5e7eb] dark:border-[#2e2e2e] space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#7a6128] dark:text-[#d6b66f]">
              <BookOpenCheck className="w-3.5 h-3.5" />
              <span>{t.labels.mutashabihatTitle}</span>
            </div>
            <div className="space-y-1.5">
              {pageMutashabihat.map(({ ayah, hint }) => {
                const note =
                  language === 'ug'
                    ? hint.noteUg
                    : language === 'ar'
                      ? hint.noteAr
                      : language === 'en'
                        ? hint.noteEn
                        : hint.noteTr;
                return (
                  <div
                    key={`mut-${ayah.number}`}
                    className="text-xs text-[#6b7280] dark:text-[#a1a1aa] leading-relaxed"
                  >
                    <span className="font-semibold tabular-nums text-[#141414] dark:text-[#f2f2f2] me-1.5">
                      {ayah.surahNumber}:{ayah.numberInSurah}
                    </span>
                    {note}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Color Feedback Legend & Tajweed Key */}
      <div className="mt-4 pt-2.5 border-t border-[#ececec] dark:border-[#2a2a2a] space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#6b7280] dark:text-[#9ca3af]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#ef4444]" aria-hidden="true" />
              {t.labels.wrong}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#eab308]" aria-hidden="true" />
              {t.labels.legendUncertain}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#8b5cf6]" aria-hidden="true" />
              {t.labels.legendUnclear}
            </span>
          </div>

          <span className="tabular-nums font-semibold text-[#111111] dark:text-[#e5e5e5]">
            {pageData.page}
          </span>
        </div>

        {tajweedColors && (viewMode === 'medina' || viewMode === 'adaptive' || viewMode === 'ayah') && (
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#6b7280] dark:text-[#9ca3af]">
            <span className="font-medium">{t.labels.tajweedLegendTitle}:</span>
            <span className="text-[#0284c7] dark:text-[#38bdf8]">● {t.labels.qalqalah}</span>
            <span className="text-[#16a34a] dark:text-[#4ade80]">● {t.labels.ghunnah}</span>
            <span className="text-[#ea580c] dark:text-[#fb923c]">● {t.labels.madd}</span>
            <span className="text-[#71717a] dark:text-[#a1a1aa]">● {t.labels.silent}</span>
          </div>
        )}
      </div>
    </div>
  );
}
