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
import type {
  AlignmentStatus,
  HideMode,
  Language,
  PracticeMode,
  QuranAyah,
  QuranPageData,
  QuranWord,
  RecitationResult,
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
  tajweedColors: boolean;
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
}

// Calligraphic ornate Medina Mushaf (1405) Surah header cartouche (matches Screenshots 1, 3, 8)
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
    <div className="my-2.5 first:mt-0 w-full select-none">
      <div className="relative flex items-center justify-center rounded-md border-[1.5px] border-[#1c2b26] dark:border-[#9fb3ab] bg-[#f4f2ea] dark:bg-[#192b24] px-3 py-1.5 overflow-hidden">
        {/* Left & Right subtle geometric arabesque side ornaments */}
        <svg
          aria-hidden="true"
          viewBox="0 0 80 40"
          className="hidden sm:block w-16 h-8 text-[#1c2b26]/70 dark:text-[#b9ccc4]/60 shrink-0"
          fill="none"
        >
          <path d="M0 20C14 4 26 4 40 20C26 36 14 36 0 20Z" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="20" cy="20" r="5" stroke="currentColor" strokeWidth="1.1" />
          <path d="M40 20C54 4 66 4 78 20C66 36 54 36 40 20Z" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="59" cy="20" r="3" fill="currentColor" opacity="0.35" />
        </svg>

        <div className="flex-1 flex flex-col items-center justify-center px-3">
          <div
            dir="rtl"
            className="font-quran text-2xl sm:text-[28px] text-[#0e3f30] dark:text-[#e6f2ec] leading-tight"
          >
            {arabicName}
          </div>
          <div className="text-[11px] text-[#5d6f69] dark:text-[#9cb1a9] tabular-nums">
            {surahNumber} · {localName}
          </div>
        </div>

        <svg
          aria-hidden="true"
          viewBox="0 0 80 40"
          className="hidden sm:block w-16 h-8 text-[#1c2b26]/70 dark:text-[#b9ccc4]/60 shrink-0 rotate-180"
          fill="none"
        >
          <path d="M0 20C14 4 26 4 40 20C26 36 14 36 0 20Z" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="20" cy="20" r="5" stroke="currentColor" strokeWidth="1.1" />
          <path d="M40 20C54 4 66 4 78 20C66 36 54 36 40 20Z" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="59" cy="20" r="3" fill="currentColor" opacity="0.35" />
        </svg>
      </div>
    </div>
  );
}

// Ornate Ayah rosette medallion (matches Medina Mushaf 1405 circle markers)
function MedinaAyahRosette({ number }: { number: number }) {
  return (
    <span
      dir="ltr"
      aria-label={`Ayah ${number}`}
      className="inline-flex items-center justify-center align-middle mx-1.5 w-[1.6em] h-[1.6em] rounded-full border border-[#8f7132]/70 dark:border-[#d6b66f]/65 bg-[#f4f1e6] dark:bg-[#1b2d26] text-[#59441a] dark:text-[#ecd18d] font-quran select-none leading-none"
      style={{ fontSize: '0.58em' }}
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
  tajweedColors,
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
}: MushafStageProps) {
  // Per-verse on-demand translation state ("Tercüme istenilince çıksın")
  const [openedTranslationAyahs, setOpenedTranslationAyahs] = useState<Set<number>>(
    () => new Set(),
  );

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
      'inline rounded-md px-[2px] py-[1px] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e4d3a]';
    const selRing = isSelected
      ? 'ring-2 ring-[#0e4d3a] dark:ring-[#2ea880] ring-offset-1 ring-offset-[#fbfcf9] dark:ring-offset-[#13201c]'
      : '';

    if (status === 'correct') {
      return `${base} ${selRing} text-[#065f46] dark:text-[#6ee7b7] bg-[#059669]/12 dark:bg-[#10b981]/20`;
    }
    if (status === 'wrong') {
      return `${base} ${selRing} bg-[#dc2626]/14 dark:bg-[#ef4444]/24 text-[#991b1b] dark:text-[#fca5a5] underline decoration-[#dc2626] decoration-2 underline-offset-[6px]`;
    }
    if (status === 'skipped') {
      return `${base} ${selRing} bg-[#d97706]/14 dark:bg-[#f59e0b]/20 text-[#92400e] dark:text-[#fcd34d] underline decoration-[#d97706] decoration-dashed decoration-2 underline-offset-[6px]`;
    }
    if (isConcealed) {
      return `${base} ${selRing} hover:opacity-85`;
    }
    return `${base} ${selRing} hover:bg-[#0e4d3a]/8 dark:hover:bg-[#2ea880]/14 text-[#14211d] dark:text-[#ecf2ef]`;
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

    return (
      <button
        key={word.id}
        type="button"
        onClick={handleClick}
        className={`${getWordClasses(status, isSelected, shouldHide)} ${tajweedCls}`}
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
            className="inline-block h-[0.95em] mx-[1px] rounded-md bg-[#e5e3de] dark:bg-[#263832] border border-[#d6d4ce] dark:border-[#324a42] align-middle"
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
          <span className="text-[#5c6f68] dark:text-[#9cb2aa]">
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
      <div className="mushaf-sheet mushaf-frame rounded-xl border border-[#dfe4de] dark:border-[#1f332c] p-6 sm:p-10 min-h-[280px] flex flex-col justify-center items-center gap-4">
        <div className="w-8 h-8 rounded-full border-2 border-[#0e4d3a]/25 border-t-[#0e4d3a] dark:border-t-[#2ea880] animate-spin" />
        <div className="space-y-3 w-full max-w-lg opacity-40">
          <div className="h-7 bg-[#cfd7ce] dark:bg-[#233831] rounded w-2/3 mx-auto" />
          <div className="h-6 bg-[#cfd7ce] dark:bg-[#233831] rounded w-full" />
          <div className="h-6 bg-[#cfd7ce] dark:bg-[#233831] rounded w-11/12 mx-auto" />
          <div className="h-6 bg-[#cfd7ce] dark:bg-[#233831] rounded w-full" />
        </div>
      </div>
    );
  }

  if (error || !pageData) {
    return (
      <div className="mushaf-sheet rounded-xl border border-[#dfe4de] dark:border-[#1f332c] p-6 min-h-[260px] flex flex-col items-center justify-center text-center gap-4">
        <AlertCircle className="w-9 h-9 text-[#dc2626] dark:text-[#f87171]" />
        <p className="text-sm text-[#42544e] dark:text-[#b2c5be] max-w-md">
          {error || t.errors.pageLoadFailed}
        </p>
        <button
          type="button"
          onClick={onRetryLoad}
          className="px-4 py-2 rounded-lg bg-[#0e4d3a] dark:bg-[#2ea880] text-white dark:text-[#081310] text-sm font-medium hover:bg-[#12614a] cursor-pointer"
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
    <div className="relative mushaf-sheet mushaf-frame rounded-2xl border border-[#d6d4c9] dark:border-[#243931] p-3.5 sm:p-5 lg:p-6 flex flex-col">
      <div>
        {/* Medina Mushaf Page Header Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d8d5c9] dark:border-[#243931] pb-2 mb-3 text-xs sm:text-sm text-[#536660] dark:text-[#9bb0a8]">
          <div className="font-medium tabular-nums">
            <span>
              {t.labels.juz} {pageData.juz}
            </span>
            <span className="mx-2 opacity-50">·</span>
            <span className="text-[#14211d] dark:text-[#e6efe9] font-semibold">
              {surahNamesJoined}
            </span>
          </div>
          <div className="flex items-center gap-2 tabular-nums">
            {(pageData.source === 'indexeddb' || pageData.source === 'bundled') && (
              <span className="text-[11px] font-medium text-[#059669] dark:text-[#4bc29a]">
                {t.labels.cachedSource} ·
              </span>
            )}
            <span>
              {t.labels.page} {pageData.page} / 604
            </span>
          </div>
        </div>

        {/* Focused Verse scope indicator */}
        {focusedAyahNumber !== null && (
          <div className="mb-4 flex items-center justify-between gap-3 px-3.5 py-2 rounded-lg bg-[#0e4d3a]/8 dark:bg-[#2ea880]/15 border border-[#0e4d3a]/20 text-xs sm:text-sm">
            <span className="font-medium text-[#0e4d3a] dark:text-[#66d9b3]">
              {t.labels.selectedVerseScope}:{' '}
              {pageData.ayahs.find((a) => a.number === focusedAyahNumber)?.numberInSurah ??
                focusedAyahNumber}
            </span>
            <button
              type="button"
              onClick={() => onFocusAyah(null)}
              className="font-semibold text-[#0e4d3a] dark:text-[#66d9b3] hover:underline cursor-pointer"
            >
              {t.actions.fullPageScope}
            </button>
          </div>
        )}

        {/* Inline Selected Word Inspection Strip */}
        {selectedDetail && (
          <div className="mb-5 p-3.5 rounded-lg border border-[#d6ddd5] dark:border-[#2a4239] bg-white/95 dark:bg-[#0f1b17] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 min-w-0">
              <div>
                <div className="text-[11px] font-medium text-[#5d6f69] dark:text-[#8ea39b]">
                  {t.labels.expected} · {t.labels.ayah} {selectedDetail.ayah.numberInSurah}
                </div>
                <div dir="rtl" className="font-quran text-2xl text-[#14211d] dark:text-[#ebf0ed] leading-relaxed">
                  {selectedDetail.word.text}
                </div>
              </div>

              {selectedDetail.alignment && (
                <div className="ps-4 border-s border-[#dfe4de] dark:border-[#233831]">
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
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#d5dcd4] dark:border-[#284239] text-xs font-medium text-[#1c2f29] dark:text-[#e1ebe6] hover:bg-[#edf1ec] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                )}

              <button
                type="button"
                disabled={isSpeakingTts}
                onClick={() => onSpeakWord(selectedDetail.word.text)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0e4d3a] dark:bg-[#2ea880] text-white dark:text-[#081310] text-xs font-medium hover:bg-[#12614a] disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{t.actions.hearWord}</span>
              </button>
            </div>
          </div>
        )}

        {/* MEDINA MUSHAF (1405) & ADAPTIVE TEXT VIEWS */}
        {(viewMode === 'medina' || viewMode === 'adaptive') && (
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
                      'repeating-linear-gradient(to bottom, transparent, transparent calc(2.45em - 1px), rgba(154, 123, 59, 0.22) calc(2.45em - 1px), rgba(154, 123, 59, 0.22) 2.45em)',
                    fontSize: `${fontSize}px`,
                  }
                : undefined
            }
          >
            <div
              dir="rtl"
              className={`font-quran leading-[2.45] text-[#14211d] dark:text-[#ebf0ed] ${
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
                            className="text-center font-quran my-2 leading-[1.95] text-[#0e3f30] dark:text-[#e6f2ec]"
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
                <span className="px-3.5 py-1.5 rounded-lg bg-[#14211d] dark:bg-[#ebf0ed] text-white dark:text-[#0c1412] text-xs font-medium">
                  {t.hideModes.linesActiveToast}
                </span>
              </div>
            )}

            {/* Global On-Demand Translation Block when user explicitly toggles Translation ON in Medina view */}
            {showTranslation && language !== 'ar' && (
              <div className="mt-6 pt-5 border-t border-[#d8d5c9] dark:border-[#243931] space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-[#556761] dark:text-[#9cb1a9]">
                  <span>{t.actions.showTranslation}</span>
                  <button
                    type="button"
                    onClick={onToggleTranslation}
                    className="text-[#0e4d3a] dark:text-[#4bc29a] hover:underline cursor-pointer"
                  >
                    {t.actions.hideTranslation}
                  </button>
                </div>
                <div className="space-y-2.5 max-h-[260px] overflow-y-auto quiet-scroll pe-1">
                  {pageData.ayahs.map((ayah) => (
                    <p
                      key={`tr-${ayah.number}`}
                      dir={language === 'ug' ? 'rtl' : 'ltr'}
                      className="text-sm leading-relaxed text-[#3a4d46] dark:text-[#b6c9c2]"
                    >
                      <span className="font-semibold tabular-nums text-[#8a6b28] dark:text-[#d6b66f] me-2">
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
          <div className="divide-y divide-[#e3e8e2] dark:divide-[#20342d]">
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
                          className="text-center font-quran my-1.5 text-[#0e3f30] dark:text-[#e6f2ec]"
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
                        ? 'bg-[#0e4d3a]/6 dark:bg-[#2ea880]/10 ring-1 ring-[#0e4d3a]/30'
                        : isPlaying
                          ? 'bg-[#9a7b3b]/8 dark:bg-[#d6b66f]/10'
                          : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                      <span className="text-xs font-semibold tabular-nums text-[#5a6d66] dark:text-[#96aaa3]">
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
                                ? 'bg-[#0e4d3a]/10 text-[#0e4d3a] dark:bg-[#2ea880]/15 dark:text-[#5ad2aa]'
                                : 'text-[#556761] dark:text-[#98aca5] hover:bg-[#e8ede7] dark:hover:bg-[#1e312a]'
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
                              : 'text-[#42544e] dark:text-[#a6bab3] hover:bg-[#e8ede7] dark:hover:bg-[#1e312a]'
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
                              ? 'bg-[#0e4d3a] dark:bg-[#2ea880] text-white dark:text-[#081310]'
                              : 'text-[#0e4d3a] dark:text-[#4bc29a] hover:bg-[#0e4d3a]/10'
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
                        className={`mt-3 text-sm leading-relaxed text-[#465952] dark:text-[#b1c5be] ${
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

                  <div className="flex items-center justify-between text-xs text-[#5d6f69] dark:text-[#8ea39b] mb-2">
                    <span className="font-medium tabular-nums">
                      {getSurahLocalizedName(ayah.surahNumber, language, ayah.surahEnglishName)} ·{' '}
                      {t.labels.ayah} {ayah.numberInSurah}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSpeakWord(ayah.text)}
                      disabled={isSpeakingTts}
                      className="inline-flex items-center gap-1 text-[#0e4d3a] dark:text-[#4bc29a] hover:underline cursor-pointer disabled:opacity-50"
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
                                ? 'border-[#0e4d3a] bg-[#0e4d3a]/8'
                                : 'border-[#dfe4de] dark:border-[#22362f] bg-white dark:bg-[#101c18]';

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
                                ? getWholeWordTajweedClass(word.text, true) || 'text-[#14211d] dark:text-[#ebf0ed]'
                                : 'text-[#14211d] dark:text-[#ebf0ed]'
                            }`}
                            style={{ fontSize: `${Math.max(22, Math.min(34, fontSize - 2))}px` }}
                          >
                            {shouldHide && hideMode === 'blur' ? (
                              <span className="blur-[6px] select-none">{word.text}</span>
                            ) : shouldHide && (hideMode === 'blocks' || hideMode === 'lines') ? (
                              <span className="inline-block w-14 h-6 rounded bg-[#e5e3de] dark:bg-[#263832]" />
                            ) : shouldHide && hideMode === 'first-letter' ? (
                              <span className="text-[#5c6f68] dark:text-[#9cb2aa]">
                                {getFirstLetterHint(word.text)}
                              </span>
                            ) : (
                              word.text
                            )}
                          </span>
                          <span className="mt-1 text-[11px] tabular-nums text-[#677973] dark:text-[#8ea39b]">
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
          <div className="mt-6 pt-4 border-t border-[#e4e2d8] dark:border-[#243931] space-y-2">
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
                    className="text-xs text-[#556761] dark:text-[#9cb1a9] leading-relaxed"
                  >
                    <span className="font-semibold tabular-nums text-[#14211d] dark:text-[#e6efe9] me-1.5">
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

      {/* Bottom Color Feedback Legend & Tajweed Key (matches Screenshot 10) */}
      <div className="mt-4 pt-3 border-t border-[#d8d5c9] dark:border-[#243931] space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#556761] dark:text-[#98aca5]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#dc2626]" aria-hidden="true" />
              {t.labels.wrong}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#d97706]" aria-hidden="true" />
              {t.labels.legendUncertain}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#7c3aed]" aria-hidden="true" />
              {t.labels.legendUnclear}
            </span>
          </div>

          <span className="tabular-nums font-semibold text-[#8f7132] dark:text-[#d6b66f]">
            {pageData.page}
          </span>
        </div>

        {tajweedColors && (viewMode === 'medina' || viewMode === 'adaptive' || viewMode === 'ayah') && (
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#647670] dark:text-[#8ea39b]">
            <span className="font-medium">{t.labels.tajweedLegendTitle}:</span>
            <span className="text-[#0284c7] dark:text-[#38bdf8]">● {t.labels.qalqalah}</span>
            <span className="text-[#15803d] dark:text-[#4ade80]">● {t.labels.ghunnah}</span>
            <span className="text-[#c2410c] dark:text-[#fb923c]">● {t.labels.madd}</span>
            <span className="text-[#78716c] dark:text-[#9cb1a9]">● {t.labels.silent}</span>
          </div>
        )}
      </div>
    </div>
  );
}
