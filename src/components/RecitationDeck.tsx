import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Lightbulb,
  Loader2,
  MessageSquareText,
  Mic,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type {
  HideMode,
  MistakeItem,
  PracticeMode,
  QuranPageData,
  RecitationResult,
  RecognitionEngine,
} from '../types';
import type { Translations } from '../i18n/translations';

interface RecitationDeckProps {
  t: Translations;
  pageData: QuranPageData | null;
  practiceMode: PracticeMode;
  onChangePracticeMode: (mode: PracticeMode) => void;
  hideMode: HideMode;
  onChangeHideMode: (mode: HideMode) => void;
  onRevealAll: () => void;
  onHideAll: () => void;
  onHintNextWord: () => void;
  isOnline: boolean;
  recognitionEngine: RecognitionEngine;
  // Recording
  isRecording: boolean;
  isTranscribing: boolean;
  recordingSeconds: number;
  micLevels: number[];
  onStartRecording: () => void;
  onStopRecording: () => void;
  // Results
  liveTranscript: string;
  result: RecitationResult | null;
  onClearResult: () => void;
  onCheckManualText: (text: string) => void;
  // Mistakes & Voice Correction
  onSelectMistake: (mistake: MistakeItem) => void;
  onVoiceCorrectAll: () => void;
  onVoiceCorrectWord: (text: string) => void;
  isGeneratingTts: boolean;
  isPlayingTts: boolean;
  onStopTts: () => void;
  ttsSpokenText: string;
  // Coach Tip
  coachTip: string;
  isLoadingTip: boolean;
  onRequestTip: () => void;
  // Reference Audio
  isPlayingPageAudio: boolean;
  onTogglePageAudio: () => void;
  playingAyahIndex: number | null;
  // Errors
  actionError: string | null;
  onDismissError: () => void;
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function RecitationDeck({
  t,
  pageData,
  practiceMode,
  onChangePracticeMode,
  hideMode,
  onChangeHideMode,
  onRevealAll,
  onHideAll,
  onHintNextWord,
  isOnline,
  recognitionEngine,
  isRecording,
  isTranscribing,
  recordingSeconds,
  micLevels,
  onStartRecording,
  onStopRecording,
  liveTranscript,
  result,
  onClearResult,
  onCheckManualText,
  onSelectMistake,
  onVoiceCorrectAll,
  onVoiceCorrectWord,
  isGeneratingTts,
  isPlayingTts,
  onStopTts,
  ttsSpokenText,
  coachTip,
  isLoadingTip,
  onRequestTip,
  isPlayingPageAudio,
  onTogglePageAudio,
  playingAyahIndex,
  actionError,
  onDismissError,
}: RecitationDeckProps) {
  const [manualOpen, setManualOpen] = useState(false);
  const [manualText, setManualText] = useState('');

  const effectiveOfflineMode = !isOnline || recognitionEngine === 'offline';

  const handleManualSubmit = () => {
    if (!manualText.trim()) return;
    onCheckManualText(manualText.trim());
  };

  const hasAudio = Boolean(pageData && pageData.ayahs.length > 0);

  return (
    <aside className="space-y-4">
      <div className="rounded-2xl border border-[#dfe4de] dark:border-[#1f332c] bg-[#fbfcf9] dark:bg-[#13201c] p-5 space-y-4">
        {/* Engine Status Strip */}
        <div className="flex items-center justify-between text-xs text-[#556761] dark:text-[#98aca5]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            {effectiveOfflineMode ? (
              <>
                <WifiOff className="w-3.5 h-3.5 text-[#d97706]" />
                {t.labels.offlineLocal}
              </>
            ) : (
              <>
                <Wifi className="w-3.5 h-3.5 text-[#059669]" />
                {t.labels.onlineEnhanced}
              </>
            )}
          </span>
          {result?.engineUsed && (
            <span className="text-[11px] opacity-80">
              {result.engineUsed === 'gemini'
                ? 'Gemini'
                : result.engineUsed === 'offline-speech'
                  ? 'Live'
                  : 'Text'}
            </span>
          )}
        </div>

        {/* Practice Mode Segmented Control */}
        <div
          role="tablist"
          aria-label="Practice mode"
          className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#e6ebe5] dark:bg-[#162621]"
        >
          <button
            role="tab"
            type="button"
            aria-selected={practiceMode === 'read'}
            onClick={() => onChangePracticeMode('read')}
            className={`py-2 px-3 rounded-md text-sm font-medium transition-colors cursor-pointer ${
              practiceMode === 'read'
                ? 'bg-white dark:bg-[#233a32] text-[#0e4d3a] dark:text-[#ebf0ed] shadow-xs'
                : 'text-[#4e6059] dark:text-[#96aaa3]'
            }`}
          >
            {t.actions.read}
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={practiceMode === 'memorize'}
            onClick={() => onChangePracticeMode('memorize')}
            className={`py-2 px-3 rounded-md text-sm font-medium transition-colors cursor-pointer ${
              practiceMode === 'memorize'
                ? 'bg-[#0e4d3a] dark:bg-[#2ea880] text-white dark:text-[#081310] shadow-xs'
                : 'text-[#4e6059] dark:text-[#96aaa3]'
            }`}
          >
            {t.actions.memorize}
          </button>
        </div>

        {/* Concealment Options (matches Screenshots 1, 5, 7, 10) */}
        {practiceMode === 'memorize' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[#556761] dark:text-[#98aca5]">
              <span className="font-medium">{t.hideModes.label}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onRevealAll}
                  className="inline-flex items-center gap-1 hover:text-[#0e4d3a] dark:hover:text-[#4bc29a] cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onHideAll}
                  className="inline-flex items-center gap-1 hover:text-[#0e4d3a] dark:hover:text-[#4bc29a] cursor-pointer"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1 p-1 rounded-lg bg-[#edf1ec] dark:bg-[#0f1a16]">
              {(
                [
                  { id: 'none', label: t.hideModes.none },
                  { id: 'blur', label: t.hideModes.blur },
                  { id: 'blocks', label: t.hideModes.blocks },
                  { id: 'lines', label: t.hideModes.lines },
                  { id: 'first-letter', label: t.hideModes.firstLetter },
                ] as { id: HideMode; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeHideMode(opt.id)}
                  className={`py-1.5 px-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer truncate ${
                    hideMode === opt.id
                      ? 'bg-white dark:bg-[#223830] text-[#0e4d3a] dark:text-[#e9f2ee] shadow-xs'
                      : 'text-[#556761] dark:text-[#8ea39b]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Primary Recitation Button */}
        <div className="space-y-2.5">
          {!isRecording ? (
            <button
              type="button"
              disabled={!pageData || isTranscribing}
              onClick={onStartRecording}
              className="w-full h-12 rounded-xl bg-[#0e4d3a] dark:bg-[#2ea880] hover:bg-[#12614a] dark:hover:bg-[#3cc094] text-white dark:text-[#081310] font-semibold text-sm inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isTranscribing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t.actions.analyzing}</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  <span>{t.actions.startRecording}</span>
                </>
              )}
            </button>
          ) : (
            <div className="rounded-xl border border-[#dc2626]/40 bg-[#dc2626]/8 dark:bg-[#ef4444]/12 p-3.5 space-y-3">
              <div className="flex items-center justify-between text-xs font-medium text-[#b91c1c] dark:text-[#fca5a5]">
                <span className="inline-flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#dc2626] animate-pulse" />
                  <span>{t.labels.listeningMic}</span>
                </span>
                <span className="tabular-nums font-semibold">{formatTimer(recordingSeconds)}</span>
              </div>

              <div className="flex items-center justify-center gap-1 h-8" aria-hidden="true">
                {micLevels.map((lvl, idx) => (
                  <span
                    key={idx}
                    className="w-1.5 rounded-full bg-[#dc2626] dark:bg-[#f87171] transition-transform duration-100 origin-center"
                    style={{
                      height: '100%',
                      transform: `scaleY(${Math.max(0.14, Math.min(1, lvl))})`,
                    }}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={onStopRecording}
                className="w-full h-11 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>{t.actions.stopRecording}</span>
              </button>
            </div>
          )}

          {/* Compact Action Row inspired by Screenshot 10: Voice Correction + Hint + Reset */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={(!result && !isPlayingTts) || isGeneratingTts}
              onClick={isPlayingTts ? onStopTts : onVoiceCorrectAll}
              className={`flex-1 h-11 rounded-xl border text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-45 ${
                isPlayingTts
                  ? 'border-[#9a7b3b] bg-[#9a7b3b] text-white'
                  : 'border-[#9a7b3b] dark:border-[#c9a85d] bg-[#9a7b3b]/10 dark:bg-[#c9a85d]/14 text-[#735920] dark:text-[#e6cb86] hover:bg-[#9a7b3b]/20'
              }`}
            >
              {isGeneratingTts ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isPlayingTts ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
              <span className="truncate">
                {isPlayingTts ? t.actions.stopVoice : t.actions.voiceCorrection}
              </span>
            </button>

            {practiceMode === 'memorize' && hideMode !== 'none' && (
              <button
                type="button"
                onClick={onHintNextWord}
                title={t.actions.hintNextWord}
                className="h-11 px-3 rounded-xl border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0f1a16] text-xs font-semibold text-[#1c2f29] dark:text-[#e1ebe6] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Lightbulb className="w-4 h-4 text-[#9a7b3b]" />
                <span>{t.actions.hintNextWord}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClearResult}
              title={t.actions.reset}
              aria-label={t.actions.reset}
              className="w-11 h-11 rounded-xl border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0f1a16] text-[#556761] dark:text-[#9cb1a9] hover:text-[#14211d] dark:hover:text-white inline-flex items-center justify-center cursor-pointer shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {isPlayingTts && ttsSpokenText && (
            <div className="px-3 py-2 rounded-lg bg-[#9a7b3b]/10 dark:bg-[#c9a85d]/12 text-xs text-[#69501c] dark:text-[#e7cf91] leading-relaxed">
              <div className="font-medium mb-1">{t.labels.voiceSpeaking}</div>
              <div dir="rtl" className="font-quran text-base text-right leading-loose">
                {ttsSpokenText}
              </div>
            </div>
          )}

          {actionError && (
            <div
              role="alert"
              className="flex items-start justify-between gap-2 p-3 rounded-lg bg-[#dc2626]/10 dark:bg-[#ef4444]/15 border border-[#dc2626]/25 text-xs text-[#991b1b] dark:text-[#fca5a5]"
            >
              <span>{actionError}</span>
              <button
                type="button"
                onClick={onDismissError}
                aria-label="Dismiss error"
                className="shrink-0 hover:opacity-75 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Reference Audio Player (Alafasy — cached offline automatically!) */}
        {hasAudio && (
          <div className="pt-3 border-t border-[#e5eae4] dark:border-[#1f332c] flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#52655e] dark:text-[#9cb1a9] truncate">
              {t.labels.referenceAudio}
            </span>
            <button
              type="button"
              onClick={onTogglePageAudio}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#101c18] text-xs font-medium text-[#1c2f29] dark:text-[#e1ebe6] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] cursor-pointer shrink-0 whitespace-nowrap"
            >
              {isPlayingPageAudio ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>
                {isPlayingPageAudio
                  ? `${t.actions.pauseAyah}${playingAyahIndex !== null ? ` (${playingAyahIndex + 1})` : ''}`
                  : t.actions.playAyah}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Live Recognized Transcript Panel ("Okuduklarınız") */}
      <div className="rounded-2xl border border-[#dfe4de] dark:border-[#1f332c] bg-[#fbfcf9] dark:bg-[#13201c] p-5 space-y-2.5">
        <h3 className="text-sm font-semibold text-[#14211d] dark:text-[#ebf0ed]">
          {t.labels.recitedTextTitle}
        </h3>

        <div className="min-h-[68px] p-3 rounded-lg bg-[#f4f6f3] dark:bg-[#0e1815] border border-[#e3e8e2] dark:border-[#1e312a]">
          {isTranscribing ? (
            <p className="text-xs text-[#5d6f69] dark:text-[#8ea39b]">{t.actions.analyzing}</p>
          ) : liveTranscript ? (
            <p dir="rtl" className="font-quran text-xl text-right leading-[2] text-[#14211d] dark:text-[#ebf0ed]">
              {liveTranscript}
            </p>
          ) : (
            <p className="text-xs text-[#697b75] dark:text-[#859b93] leading-relaxed">
              {isRecording ? t.labels.recordingHint : t.labels.recitedPlaceholder}
            </p>
          )}
        </div>
      </div>

      {/* Color-Coded Summary & Mistake Log */}
      {result && (
        <div className="rounded-2xl border border-[#dfe4de] dark:border-[#1f332c] bg-[#fbfcf9] dark:bg-[#13201c] p-5 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#14211d] dark:text-[#ebf0ed]">
              {t.labels.mistakesTitle}
            </h3>
            <span
              className={`text-lg font-bold tabular-nums ${
                result.accuracy >= 90
                  ? 'text-[#059669] dark:text-[#34d399]'
                  : result.accuracy >= 70
                    ? 'text-[#d97706] dark:text-[#fbbf24]'
                    : 'text-[#dc2626] dark:text-[#f87171]'
              }`}
            >
              {result.accuracy}%
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 py-2.5 border-y border-[#e5eae4] dark:border-[#1f332c] text-center">
            <div>
              <div className="text-sm font-semibold tabular-nums text-[#059669] dark:text-[#34d399]">
                {result.correctCount}
              </div>
              <div className="text-[11px] text-[#586b64] dark:text-[#96aaa3] inline-flex items-center gap-0.5 justify-center">
                <Check className="w-3 h-3 text-[#059669]" />
                {t.labels.correct}
              </div>
            </div>
            <div>
              <div className="text-sm font-semibold tabular-nums text-[#dc2626] dark:text-[#f87171]">
                {result.wrongCount}
              </div>
              <div className="text-[11px] text-[#586b64] dark:text-[#96aaa3] inline-flex items-center gap-0.5 justify-center">
                <X className="w-3 h-3 text-[#dc2626]" />
                {t.labels.wrong}
              </div>
            </div>
            <div>
              <div className="text-sm font-semibold tabular-nums text-[#d97706] dark:text-[#fbbf24]">
                {result.skippedCount}
              </div>
              <div className="text-[11px] text-[#586b64] dark:text-[#96aaa3] inline-flex items-center gap-0.5 justify-center">
                <Minus className="w-3 h-3 text-[#d97706]" />
                {t.labels.skipped}
              </div>
            </div>
            <div>
              <div className="text-sm font-semibold tabular-nums text-[#7c3aed] dark:text-[#a78bfa]">
                {result.extraCount}
              </div>
              <div className="text-[11px] text-[#586b64] dark:text-[#96aaa3] inline-flex items-center gap-0.5 justify-center">
                <Plus className="w-3 h-3 text-[#7c3aed]" />
                {t.labels.extra}
              </div>
            </div>
          </div>

          {result.mistakes.length === 0 ? (
            <p className="text-xs font-medium text-[#059669] dark:text-[#34d399] py-1">
              {t.labels.noMistakes}
            </p>
          ) : (
            <div className="space-y-2 max-h-[240px] overflow-y-auto quiet-scroll pe-1">
              {result.mistakes.map((m) => (
                <div
                  key={m.id}
                  onClick={() => onSelectMistake(m)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectMistake(m);
                    }
                  }}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-[#e3e8e2] dark:border-[#21352e] bg-white dark:bg-[#0f1a16] hover:border-[#0e4d3a]/50 cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] tabular-nums">
                      {m.status === 'wrong' && (
                        <span className="font-semibold text-[#dc2626] dark:text-[#f87171] inline-flex items-center gap-0.5">
                          <X className="w-3 h-3" /> {t.labels.wrong}
                        </span>
                      )}
                      {m.status === 'skipped' && (
                        <span className="font-semibold text-[#d97706] dark:text-[#fbbf24] inline-flex items-center gap-0.5">
                          <Minus className="w-3 h-3" /> {t.labels.legendUncertain}
                        </span>
                      )}
                      {m.status === 'extra' && (
                        <span className="font-semibold text-[#7c3aed] dark:text-[#a78bfa] inline-flex items-center gap-0.5">
                          <Plus className="w-3 h-3" /> {t.labels.extra}
                        </span>
                      )}
                      <span className="text-[#7c8e87]">·</span>
                      <span className="text-[#5d6f69] dark:text-[#8ea39b]">
                        {t.labels.ayah} {m.ayahNumberInSurah}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-baseline gap-2" dir="rtl">
                      {m.expectedText && (
                        <span className="font-quran text-lg text-[#0e4d3a] dark:text-[#6ee7b7]">
                          {m.expectedText}
                        </span>
                      )}
                      {m.spokenText && (
                        <span
                          className={`font-quran text-base line-through ${
                            m.status === 'extra'
                              ? 'text-[#7c3aed] dark:text-[#c4b5fd]'
                              : 'text-[#dc2626] dark:text-[#fca5a5]'
                          }`}
                        >
                          {m.spokenText}
                        </span>
                      )}
                    </div>
                  </div>

                  {m.expectedText && (
                    <button
                      type="button"
                      disabled={isGeneratingTts}
                      onClick={(e) => {
                        e.stopPropagation();
                        onVoiceCorrectWord(m.expectedText);
                      }}
                      title={t.actions.hearWord}
                      aria-label={t.actions.hearWord}
                      className="w-9 h-9 rounded-lg border border-[#d5dcd4] dark:border-[#284239] flex items-center justify-center text-[#735920] dark:text-[#e6cb86] hover:bg-[#9a7b3b]/15 shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {result.mistakes.length > 0 && isOnline && (
            <div className="pt-2 border-t border-[#e5eae4] dark:border-[#1f332c]">
              {coachTip ? (
                <div className="p-3 rounded-lg bg-[#f4f6f3] dark:bg-[#0e1815] text-xs leading-relaxed text-[#2c3f39] dark:text-[#cbdcd6]">
                  <div className="font-semibold text-[#0e4d3a] dark:text-[#4bc29a] mb-1">
                    {t.labels.coachTipTitle}
                  </div>
                  <p>{coachTip}</p>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isLoadingTip}
                  onClick={onRequestTip}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0e4d3a] dark:text-[#4bc29a] hover:underline cursor-pointer disabled:opacity-50"
                >
                  {isLoadingTip ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <MessageSquareText className="w-3.5 h-3.5" />
                  )}
                  <span>{t.actions.getTip}</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Collapsible Manual Arabic Text Test Drawer */}
      <div className="rounded-2xl border border-[#dfe4de] dark:border-[#1f332c] bg-[#fbfcf9] dark:bg-[#13201c] overflow-hidden">
        <button
          type="button"
          onClick={() => setManualOpen((o) => !o)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-xs font-semibold text-[#42544e] dark:text-[#b4c7c0] hover:bg-[#f2f5f1] dark:hover:bg-[#182823] cursor-pointer"
        >
          <span>{t.labels.manualInputTitle}</span>
          {manualOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {manualOpen && (
          <div className="px-5 pb-4 space-y-2.5 border-t border-[#e5eae4] dark:border-[#1f332c] pt-3">
            <p className="text-xs text-[#5d6f69] dark:text-[#8ea39b] leading-relaxed">
              {t.labels.manualInputHint}
            </p>
            <textarea
              dir="rtl"
              rows={3}
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder={t.labels.manualTextareaPlaceholder}
              className="w-full rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0e1815] p-2.5 font-quran text-lg text-[#14211d] dark:text-[#ebf0ed] placeholder:font-sans placeholder:text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e4d3a]"
            />
            <button
              type="button"
              disabled={!pageData || !manualText.trim()}
              onClick={handleManualSubmit}
              className="w-full h-10 rounded-lg border border-[#0e4d3a] dark:border-[#2ea880] text-[#0e4d3a] dark:text-[#5ad2aa] text-xs font-semibold hover:bg-[#0e4d3a]/8 cursor-pointer disabled:opacity-45"
            >
              {t.actions.checkText}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
