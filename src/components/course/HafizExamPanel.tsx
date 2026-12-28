import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Eye,
  Loader2,
  Mic,
  Shuffle,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { alignRecitation } from '../../utils/arabicAlign';
import { getSurahLocalizedName, toArabicDigits } from '../../data/quranIndex';
import { getTajweedClassName, getWordTajweedRule } from '../../utils/tajweed';
import type {
  Language,
  QuranAyah,
  QuranPageData,
  RecitationResult,
} from '../../types';
import type { Translations } from '../../i18n/translations';

interface HafizExamPanelProps {
  t: Translations;
  language: Language;
  pageData: QuranPageData | null;
  tajweedColors: boolean;
  onPlayAyah: (ayah: QuranAyah) => void;
  isRecording: boolean;
  isTranscribing: boolean;
  liveTranscript: string;
  onStartMicForAyah: (ayah: QuranAyah, onResult: (transcript: string) => void) => void;
  onStopMic: () => void;
  onScoreRecorded: (passed: boolean) => void;
}

function getWholeWordTajweedClass(text: string, enabled: boolean): string {
  if (!enabled) return '';
  return getTajweedClassName(getWordTajweedRule(text));
}

export function HafizExamPanel({
  t,
  language,
  pageData,
  tajweedColors,
  onPlayAyah,
  isRecording,
  isTranscribing,
  liveTranscript,
  onStartMicForAyah,
  onStopMic,
  onScoreRecorded,
}: HafizExamPanelProps) {
  const [questionAyah, setQuestionAyah] = useState<QuranAyah | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [examResult, setExamResult] = useState<RecitationResult | null>(null);
  const [manualText, setManualText] = useState('');
  const [passedCount, setPassedCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  const pickRandomAyah = useCallback(() => {
    if (!pageData || pageData.ayahs.length === 0) return;
    const pool = pageData.ayahs;
    let next = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && questionAyah && next.number === questionAyah.number) {
      next = pool[(pool.indexOf(next) + 1) % pool.length];
    }
    setQuestionAyah(next);
    setRevealed(false);
    setExamResult(null);
    setManualText('');
  }, [pageData, questionAyah]);

  useEffect(() => {
    if (pageData && pageData.ayahs.length > 0) {
      const stillOnPage = questionAyah && pageData.ayahs.some((a) => a.number === questionAyah.number);
      if (!stillOnPage) {
        const next = pageData.ayahs[Math.floor(Math.random() * pageData.ayahs.length)];
        setQuestionAyah(next);
        setRevealed(false);
        setExamResult(null);
        setManualText('');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageData?.page]);

  const evaluateTranscript = useCallback(
    (text: string) => {
      if (!questionAyah || !pageData || !text.trim()) return;
      const res = alignRecitation(pageData.page, [questionAyah], text.trim(), null);
      setExamResult(res);
      setRevealed(true);
      const passed = res.accuracy >= 85;
      setTotalCount((c) => c + 1);
      if (passed) setPassedCount((c) => c + 1);
      onScoreRecorded(passed);
    },
    [onScoreRecorded, pageData, questionAyah],
  );

  if (!pageData || !questionAyah) {
    return (
      <div className="rounded-2xl border border-[#dfe4de] dark:border-[#1f332c] bg-[#fbfcf9] dark:bg-[#13201c] p-10 text-center text-sm text-[#5d6f69]">
        <Loader2 className="w-6 h-6 mx-auto mb-3 animate-spin text-[#0e4d3a]" />
        {t.actions.analyzing}
      </div>
    );
  }

  const cueCount = Math.min(3, Math.max(2, Math.floor(questionAyah.words.length / 3)));
  const surahName = getSurahLocalizedName(
    questionAyah.surahNumber,
    language,
    questionAyah.surahEnglishName,
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Medina Mushaf Exam Card */}
      <div className="lg:col-span-8 mushaf-sheet mushaf-frame rounded-2xl border border-[#d6d4c9] dark:border-[#243931] p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d8d5c9] dark:border-[#243931] pb-3 text-xs sm:text-sm text-[#536660] dark:text-[#9bb0a8]">
          <span className="font-semibold text-[#14211d] dark:text-[#ebf0ed]">
            {surahName} · {t.labels.ayah} {questionAyah.numberInSurah}
          </span>
          <span className="tabular-nums">
            {t.labels.page} {pageData.page} · {t.labels.juz} {pageData.juz}
          </span>
        </div>

        <div dir="rtl" className="font-quran text-[28px] sm:text-[32px] leading-[2.3] text-right text-[#14211d] dark:text-[#ebf0ed]">
          {questionAyah.words.map((w, idx) => {
            const isCue = idx < cueCount;
            const alignment = examResult?.alignments.find((a) => a.expectedWordId === w.id);
            const showWord = isCue || revealed;
            const blockW = Math.max(1.8, Math.min(4.2, w.text.replace(/[\u064B-\u065F\u0670]/g, '').length * 0.5));

            let toneCls = '';
            if (alignment?.status === 'correct') {
              toneCls = 'text-[#065f46] dark:text-[#6ee7b7] bg-[#059669]/12 rounded px-1';
            } else if (alignment?.status === 'wrong') {
              toneCls = 'text-[#991b1b] dark:text-[#fca5a5] bg-[#dc2626]/14 underline decoration-[#dc2626] rounded px-1';
            } else if (alignment?.status === 'skipped') {
              toneCls = 'text-[#92400e] dark:text-[#fcd34d] bg-[#d97706]/14 underline decoration-dashed rounded px-1';
            } else if (isCue) {
              toneCls = 'text-[#0e4d3a] dark:text-[#5ad2aa]';
            } else if (showWord && tajweedColors) {
              toneCls = getWholeWordTajweedClass(w.text, true);
            }

            return (
              <span key={w.id}>
                <span className={`inline px-[2px] ${toneCls}`}>
                  {showWord ? (
                    w.text
                  ) : (
                    <span
                      aria-label="hidden exam word"
                      className="inline-block h-[0.92em] rounded-md bg-[#e5e3de] dark:bg-[#263832] border border-[#d6d4ce] dark:border-[#324a42] align-middle"
                      style={{ width: `${blockW}em` }}
                    />
                  )}
                </span>
                {idx < questionAyah.words.length - 1 ? ' ' : ''}
              </span>
            );
          })}
          <span
            dir="ltr"
            className="inline-flex items-center justify-center align-middle mx-1.5 w-[1.6em] h-[1.6em] rounded-full border border-[#8f7132]/70 bg-[#f4f1e6] dark:bg-[#1b2d26] text-[#59441a] dark:text-[#ecd18d] font-quran"
            style={{ fontSize: '0.58em' }}
          >
            {toArabicDigits(questionAyah.numberInSurah)}
          </span>
        </div>

        <p className="text-xs text-[#5d6f69] dark:text-[#8ea39b]">
          {t.courseView.examHint}
        </p>

        {examResult && (
          <div className="p-4 rounded-xl border border-[#dfe4de] dark:border-[#243931] bg-white/90 dark:bg-[#0f1b17] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold">
              {examResult.accuracy >= 85 ? (
                <span className="inline-flex items-center gap-1.5 text-[#059669] dark:text-[#34d399]">
                  <Check className="w-4 h-4" /> {t.courseView.passedMessage}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[#dc2626] dark:text-[#f87171]">
                  <X className="w-4 h-4" /> {t.courseView.retryMessage}
                </span>
              )}
            </div>
            <span className="text-lg font-bold tabular-nums text-[#14211d] dark:text-[#ebf0ed]">
              {examResult.accuracy}%
            </span>
          </div>
        )}
      </div>

      {/* Controls */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="rounded-2xl border border-[#dfe4de] dark:border-[#1f332c] bg-[#fbfcf9] dark:bg-[#13201c] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#14211d] dark:text-[#ebf0ed]">
              {t.courseView.examTitle}
            </h2>
            <span className="text-sm font-bold tabular-nums text-[#0e4d3a] dark:text-[#4bc29a]">
              {t.courseView.examScore}: {passedCount} / {totalCount}
            </span>
          </div>
          <p className="text-xs text-[#5d6f69] dark:text-[#8ea39b] leading-relaxed">
            {t.courseView.examSubtitle}
          </p>

          <button
            type="button"
            onClick={() => onPlayAyah(questionAyah)}
            className="w-full h-11 rounded-xl border border-[#9a7b3b] bg-[#9a7b3b]/10 text-[#6e551e] dark:text-[#e6cb86] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#9a7b3b]/20 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>{t.courseView.playCue}</span>
          </button>

          {!isRecording ? (
            <button
              type="button"
              disabled={isTranscribing}
              onClick={() => onStartMicForAyah(questionAyah, evaluateTranscript)}
              className="w-full h-12 rounded-xl bg-[#0e4d3a] dark:bg-[#2ea880] text-white dark:text-[#081310] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#12614a] cursor-pointer disabled:opacity-50"
            >
              {isTranscribing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t.actions.analyzing}</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  <span>{t.courseView.checkAnswer}</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onStopMic}
              className="w-full h-12 rounded-xl bg-[#dc2626] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#b91c1c] cursor-pointer"
            >
              <Square className="w-4 h-4 fill-current" />
              <span>{t.actions.stopRecording}</span>
            </button>
          )}

          {liveTranscript && (
            <div dir="rtl" className="p-2.5 rounded-lg bg-[#f4f6f3] dark:bg-[#0e1815] font-quran text-lg text-right leading-loose">
              {liveTranscript}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRevealed((r) => !r)}
              className="h-10 rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0f1a16] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{t.courseView.revealAnswer}</span>
            </button>
            <button
              type="button"
              onClick={pickRandomAyah}
              className="h-10 rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0f1a16] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>{t.courseView.newQuestion}</span>
            </button>
          </div>

          <div className="pt-3 border-t border-[#e5eae4] dark:border-[#1f332c] space-y-2">
            <textarea
              dir="rtl"
              rows={2}
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder={t.labels.manualTextareaPlaceholder}
              className="w-full rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0e1815] p-2 font-quran text-base text-[#14211d] dark:text-[#ebf0ed] placeholder:font-sans placeholder:text-xs"
            />
            <button
              type="button"
              disabled={!manualText.trim()}
              onClick={() => evaluateTranscript(manualText)}
              className="w-full h-9 rounded-lg border border-[#0e4d3a] dark:border-[#2ea880] text-[#0e4d3a] dark:text-[#5ad2aa] text-xs font-semibold hover:bg-[#0e4d3a]/8 cursor-pointer disabled:opacity-45"
            >
              {t.actions.checkText}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
