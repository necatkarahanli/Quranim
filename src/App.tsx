/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Mic,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { TopBar } from './components/TopBar';
import { MushafStage } from './components/MushafStage';
import { JuzBrowser } from './components/JuzBrowser';
import { SurahBrowser } from './components/SurahBrowser';
import { ProgressView } from './components/ProgressView';
import { TodayView } from './components/TodayView';
import { MistakesView } from './components/MistakesView';
import { SettingsModal } from './components/SettingsModal';
import { MushafLayoutSheet } from './components/MushafLayoutSheet';
import { ReciterManagerModal } from './components/ReciterManagerModal';
import { LearningCourseView } from './components/LearningCourseView';
import { TRANSLATIONS } from './i18n/translations';
import { JUZ_LIST, getJuzForPage, getSurahLocalizedName } from './data/quranIndex';
import { getBundledPage } from './data/bundledPages';
import { getAyahAudioUrlCandidates } from './data/reciters';
import {
  attachTranslationsToPage,
  fetchTranslationOnline,
  loadLocalQuranPage,
} from './utils/localQuranDb';
import { alignRecitation } from './utils/arabicAlign';
import {
  clearOfflineVault,
  fetchAndCacheAudioUrl,
  getCachedPageOffline,
  getOfflineStats,
  saveAudioBlobOffline,
  savePageOffline,
} from './utils/offlineDb';
import {
  playMistakeChime,
  playStartEndCue,
  speakArabicOffline,
  stopOfflineSpeech,
  triggerHapticAlert,
} from './utils/audioFeedback';
import { isOfflineSpeechSupported, startOfflineArabicSpeech } from './utils/speechOffline';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  getTodayKey,
  loadUserState,
  recordRecitationInState,
  saveUserState,
} from './utils/storage';
import type {
  AppSection,
  CustomReciter,
  FeedbackSettings,
  HideMode,
  HifzPlanState,
  Language,
  MistakeItem,
  PracticeMode,
  QuranAyah,
  QuranPageData,
  QuranWord,
  RecitationResult,
  ThemePreference,
  UserState,
  ViewMode,
} from './types';

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      resolve(result.includes(',') ? result.split(',')[1] : result);
    };
    reader.onerror = () => reject(new Error('Failed to read audio blob.'));
    reader.readAsDataURL(blob);
  });
}

function pickSupportedAudioMime(): string {
  if (typeof MediaRecorder === 'undefined') return 'audio/webm';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return '';
}

const DEFAULT_MIC_BARS = [0.18, 0.25, 0.22, 0.3, 0.2, 0.28, 0.24, 0.19, 0.26, 0.2, 0.23, 0.17];

export default function App() {
  const isOnline = useOnlineStatus();
  const [userState, setUserState] = useState<UserState>(() => loadUserState());
  const [activeSection, setActiveSection] = useState<AppSection>('mushaf');
  const [returnSection, setReturnSection] = useState<AppSection>('today');
  const [indexSubTab, setIndexSubTab] = useState<'juz' | 'surahs'>('juz');
  const [currentPage, setCurrentPage] = useState<number>(() => loadUserState().lastPage);
  // Default to Medina Mushaf (1405) with Translation strictly OFF until requested!
  const [viewMode, setViewMode] = useState<ViewMode>('medina');
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('read');
  const [hideMode, setHideMode] = useState<HideMode>('blocks');
  const [revealedWordIds, setRevealedWordIds] = useState<Set<string>>(() => new Set());
  const [showTranslation, setShowTranslation] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [layoutSheetOpen, setLayoutSheetOpen] = useState<boolean>(false);
  const [reciterManagerOpen, setReciterManagerOpen] = useState<boolean>(false);

  // Offline storage stats & batch downloader
  const [offlineStats, setOfflineStats] = useState<{
    cachedUniquePages: number;
    cachedAudioCount: number;
    reciterAudioCounts: Record<string, number>;
  }>({ cachedUniquePages: 0, cachedAudioCount: 0, reciterAudioCounts: {} });
  const [downloadProgress, setDownloadProgress] = useState({
    active: false,
    label: '',
    current: 0,
    total: 0,
  });
  const cancelDownloadRef = useRef<boolean>(false);

  // Quran page fetch state
  const [pageData, setPageData] = useState<QuranPageData | null>(null);
  const [pageLoading, setPageLoading] = useState<boolean>(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  // Recitation / alignment state
  const [focusedAyahNumber, setFocusedAyahNumber] = useState<number | null>(null);
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [result, setResult] = useState<RecitationResult | null>(null);
  const [coachTip, setCoachTip] = useState<string>('');
  const [isLoadingTip, setIsLoadingTip] = useState<boolean>(false);

  // Recording state
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [micLevels, setMicLevels] = useState<number[]>(DEFAULT_MIC_BARS);

  // TTS correction audio state
  const [isGeneratingTts, setIsGeneratingTts] = useState<boolean>(false);
  const [isPlayingTts, setIsPlayingTts] = useState<boolean>(false);
  const [ttsSpokenText, setTtsSpokenText] = useState<string>('');

  // Reference ayah audio (Alafasy / cached MP3 / offline speech fallback)
  const [playingAyahNumber, setPlayingAyahNumber] = useState<number | null>(null);
  const [isPlayingPageAudio, setIsPlayingPageAudio] = useState<boolean>(false);
  const [playingAyahIndex, setPlayingAyahIndex] = useState<number | null>(null);

  const [actionError, setActionError] = useState<string | null>(null);

  // Refs for media resources
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const offlineSpeechRef = useRef<{ stop: (silent?: boolean) => void } | null>(null);
  const offlineTranscriptRef = useRef<string>('');
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);
  const refAudioRef = useRef<HTMLAudioElement | null>(null);
  const refObjectUrlRef = useRef<string | null>(null);
  const pageQueueActiveRef = useRef<boolean>(false);

  const language = userState.language;
  const theme = userState.theme;
  const settings = userState.settings;
  const fontSize = settings.quranFontSize || 30;
  const t = TRANSLATIONS[language];

  const refreshOfflineStats = useCallback(() => {
    getOfflineStats().then(setOfflineStats).catch(() => {});
  }, []);

  useEffect(() => {
    refreshOfflineStats();
  }, [refreshOfflineStats]);

  // Pre-seed bundled pages (1, 562, 604) into IndexedDB on first mount so offline stats reflect them immediately
  useEffect(() => {
    (async () => {
      for (const pg of [1, 562, 604]) {
        const existing = await getCachedPageOffline(pg, 'tr');
        if (!existing) {
          const seeded = getBundledPage(pg, language);
          if (seeded) await savePageOffline(seeded);
        }
      }
      refreshOfflineStats();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync HTML dir, lang, and dark mode class
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = t.dir;
  }, [language, t.dir]);

  const themePreference: ThemePreference = userState.themePreference ?? 'auto';

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const apply = () => {
      const resolvedDark =
        themePreference === 'dark' || (themePreference === 'auto' && Boolean(mq?.matches));
      document.documentElement.classList.toggle('dark', resolvedDark);
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', resolvedDark ? '#161616' : '#f5f5f7');
      }
      setUserState((prev) =>
        prev.theme === (resolvedDark ? 'dark' : 'light')
          ? prev
          : { ...prev, theme: resolvedDark ? 'dark' : 'light' },
      );
    };
    apply();
    if (themePreference === 'auto' && mq) {
      mq.addEventListener?.('change', apply);
      return () => mq.removeEventListener?.('change', apply);
    }
  }, [themePreference]);

  useEffect(() => {
    const fontFamilyMap: Record<string, string> = {
      scheherazade: '"Scheherazade New", "Amiri Quran", serif',
      'amiri-quran': '"Amiri Quran", "Scheherazade New", serif',
      amiri: '"Amiri", "Scheherazade New", serif',
      'noto-naskh': '"Noto Naskh Arabic", "Scheherazade New", serif',
    };
    const chosen = fontFamilyMap[settings.quranFont || 'scheherazade'] || fontFamilyMap.scheherazade;
    document.documentElement.style.setProperty('--active-quran-font', chosen);
  }, [settings.quranFont]);

  useEffect(() => {
    saveUserState(userState);
  }, [userState]);

  const stopTtsAudio = useCallback(() => {
    stopOfflineSpeech();
    if (ttsAudioRef.current) {
      ttsAudioRef.current.pause();
      ttsAudioRef.current.src = '';
      ttsAudioRef.current = null;
    }
    setIsPlayingTts(false);
    setTtsSpokenText('');
  }, []);

  const stopRefAudio = useCallback(() => {
    pageQueueActiveRef.current = false;
    stopOfflineSpeech();
    if (refAudioRef.current) {
      refAudioRef.current.pause();
      refAudioRef.current.src = '';
      refAudioRef.current = null;
    }
    if (refObjectUrlRef.current) {
      URL.revokeObjectURL(refObjectUrlRef.current);
      refObjectUrlRef.current = null;
    }
    setPlayingAyahNumber(null);
    setIsPlayingPageAudio(false);
    setPlayingAyahIndex(null);
  }, []);

  const cleanupMicResources = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((tr) => tr.stop());
      mediaStreamRef.current = null;
    }
    setMicLevels(DEFAULT_MIC_BARS);
  }, []);

  useEffect(() => {
    return () => {
      cleanupMicResources();
      stopTtsAudio();
      stopRefAudio();
    };
  }, [cleanupMicResources, stopTtsAudio, stopRefAudio]);

  // Zero-backend Offline-first Quran page loader:
  // IndexedDB -> Bundled Local 604-Page Medina JSON (0ms, zero server!) -> Optional online translation enrichment
  useEffect(() => {
    let cancelled = false;
    setPageError(null);

    (async () => {
      const cached = await getCachedPageOffline(currentPage, language);
      const localFull = cached ? null : await loadLocalQuranPage(currentPage, language);
      const initial = cached ?? localFull ?? getBundledPage(currentPage, language);

      if (!cancelled && initial) {
        setPageData(initial);
        setPageLoading(false);
      } else if (!cancelled) {
        setPageLoading(true);
      }

      // If we didn't have it in IndexedDB yet, save the local page immediately so offline vault stays updated
      const basePage = cached ?? localFull;
      if (!cached && localFull) {
        savePageOffline(localFull).catch(() => {});
      }

      if (!basePage) {
        if (!cancelled) {
          setPageData(null);
          setPageError(t.errors.pageOfflineMissing);
          setPageLoading(false);
        }
        return;
      }

      // Only connect online when user explicitly has internet and wants translations for non-Arabic UI
      const needTranslation =
        isOnline &&
        language !== 'ar' &&
        (basePage.lang !== language || !basePage.translationEdition || reloadNonce > 0);

      if (!needTranslation) return;

      const translation = await fetchTranslationOnline(currentPage, language);
      if (!translation || cancelled) return;

      const enriched: QuranPageData = {
        ...attachTranslationsToPage(basePage, translation, language),
        source: 'indexeddb',
      };
      await savePageOffline(enriched).catch(() => {});
      if (!cancelled) {
        setPageData(enriched);
        refreshOfflineStats();
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [currentPage, language, isOnline, reloadNonce, refreshOfflineStats, t.errors.pageOfflineMissing]);

  const handleGoToPage = useCallback(
    (page: number, startMemorize = false) => {
      const clamped = Math.max(1, Math.min(604, Math.floor(page)));
      stopTtsAudio();
      stopRefAudio();
      if (offlineSpeechRef.current) {
        offlineSpeechRef.current.stop(true);
        offlineSpeechRef.current = null;
      }
      if (isRecording && mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
      }
      setCurrentPage(clamped);
      setActiveSection((prev) => {
        if (prev !== 'mushaf') setReturnSection(prev);
        return 'mushaf';
      });
      if (startMemorize) {
        setPracticeMode('memorize');
        if (hideMode === 'none') setHideMode('blocks');
      }
      setFocusedAyahNumber(null);
      setSelectedWordId(null);
      setLiveTranscript('');
      setResult(null);
      setCoachTip('');
      setRevealedWordIds(new Set());
      setActionError(null);
      setUserState((prev) => ({ ...prev, lastPage: clamped }));
    },
    [hideMode, isRecording, stopRefAudio, stopTtsAudio],
  );

  const handleUpdateSettings = useCallback((patch: Partial<FeedbackSettings>) => {
    setUserState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const handleChangeLanguage = useCallback((lang: Language) => {
    setUserState((prev) => ({ ...prev, language: lang }));
  }, []);

  const handleToggleTheme = useCallback(() => {
    setUserState((prev) => {
      const nextTheme = prev.theme === 'dark' ? 'light' : 'dark';
      return {
        ...prev,
        theme: nextTheme,
        themePreference: nextTheme,
      };
    });
  }, []);

  const handleChangeThemePreference = useCallback((pref: ThemePreference) => {
    const mqDark =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches);
    const resolvedTheme =
      pref === 'dark' ? 'dark' : pref === 'light' ? 'light' : mqDark ? 'dark' : 'light';
    setUserState((prev) => ({
      ...prev,
      themePreference: pref,
      theme: resolvedTheme,
    }));
  }, []);

  const handleClearAllRecitationHistory = useCallback(() => {
    setResult(null);
    setLiveTranscript('');
    setCoachTip('');
    setSelectedWordId(null);
    setUserState((prev) => ({
      ...prev,
      pageProgress: {},
      history: [],
      savedMistakes: [],
      dailyCounts: {},
    }));
  }, []);

  const handleToggleBookmark = useCallback(() => {
    setUserState((prev) => {
      const exists = prev.bookmarks.includes(currentPage);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((p) => p !== currentPage)
          : [...prev.bookmarks, currentPage],
      };
    });
  }, [currentPage]);

  const handleStartMemorizeFromHeader = useCallback(() => {
    setActiveSection('mushaf');
    setPracticeMode('memorize');
    if (hideMode === 'none') setHideMode('blocks');
  }, [hideMode]);

  const handleRevealWord = useCallback((wordId: string) => {
    setRevealedWordIds((prev) => {
      const next = new Set(prev);
      next.add(wordId);
      return next;
    });
  }, []);

  const handleRevealAll = useCallback(() => {
    if (!pageData) return;
    const allIds = new Set<string>();
    for (const ayah of pageData.ayahs) {
      for (const w of ayah.words) allIds.add(w.id);
    }
    setRevealedWordIds(allIds);
  }, [pageData]);

  const handleHideAll = useCallback(() => {
    setRevealedWordIds(new Set());
    if (hideMode === 'none') setHideMode('blocks');
  }, [hideMode]);

  // Reveals the next concealed word one at a time ("İpucu" button from Screenshot 10)
  const handleHintNextWord = useCallback(() => {
    if (!pageData) return;
    for (const ayah of pageData.ayahs) {
      for (const w of ayah.words) {
        if (!revealedWordIds.has(w.id)) {
          setRevealedWordIds((prev) => {
            const next = new Set(prev);
            next.add(w.id);
            return next;
          });
          setSelectedWordId(w.id);
          return;
        }
      }
    }
  }, [pageData, revealedWordIds]);

  // Play Voice Correction (Online Gemini 3.8 TTS -> Seamless Offline Arabic SpeechSynthesis fallback!)
  const playTtsCorrection = useCallback(
    async (payload: {
      mode: 'summary' | 'word';
      targetText?: string;
      mistakes?: MistakeItem[];
    }) => {
      stopTtsAudio();
      stopRefAudio();
      setActionError(null);

      const fallbackOfflineText =
        payload.mode === 'word'
          ? payload.targetText ?? ''
          : (payload.mistakes ?? [])
              .filter((m) => m.status !== 'extra' && m.expectedText)
              .slice(0, 8)
              .map((m) => m.expectedText)
              .join(' ... ');

      const runOfflineFallback = () => {
        if (!fallbackOfflineText) return;
        setTtsSpokenText(fallbackOfflineText);
        setIsPlayingTts(true);
        const started = speakArabicOffline(fallbackOfflineText, {
          rate: 0.78,
          onEnd: () => {
            setIsPlayingTts(false);
            setTtsSpokenText('');
          },
          onError: () => {
            setIsPlayingTts(false);
            setTtsSpokenText('');
            setActionError(t.errors.ttsFailed);
          },
        });
        if (!started) {
          setIsPlayingTts(false);
          setTtsSpokenText('');
          setActionError(t.errors.ttsFailed);
        }
      };

      if (!isOnline) {
        runOfflineFallback();
        return;
      }

      setIsGeneratingTts(true);
      try {
        const res = await fetch('/api/recite/tts-correct', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: payload.mode,
            language,
            targetText: payload.targetText,
            mistakes: payload.mistakes?.map((m) => ({
              status: m.status,
              expectedText: m.expectedText,
              spokenText: m.spokenText,
            })),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.audioBase64) {
          throw new Error(typeof data?.error === 'string' ? data.error : t.errors.ttsFailed);
        }

        const mime = typeof data.mimeType === 'string' ? data.mimeType : 'audio/wav';
        const audio = new Audio(`data:${mime};base64,${data.audioBase64}`);
        ttsAudioRef.current = audio;
        setTtsSpokenText(typeof data.spokenText === 'string' ? data.spokenText : '');
        setIsPlayingTts(true);

        audio.onended = () => {
          setIsPlayingTts(false);
          setTtsSpokenText('');
          ttsAudioRef.current = null;
        };
        audio.onerror = () => {
          setIsPlayingTts(false);
          setTtsSpokenText('');
          ttsAudioRef.current = null;
          runOfflineFallback();
        };

        await audio.play();
      } catch {
        // Fallback seamlessly to local Arabic speech synthesis if online TTS fails
        runOfflineFallback();
      } finally {
        setIsGeneratingTts(false);
      }
    },
    [isOnline, language, stopRefAudio, stopTtsAudio, t.errors.ttsFailed],
  );

  // Align recognized text, fire haptic/chime feedback, save to localStorage, and optionally auto-correct!
  const applyTranscriptCheck = useCallback(
    (transcriptText: string, engineUsed: 'gemini' | 'offline-speech' | 'manual') => {
      if (!pageData) return;
      const clean = transcriptText.trim();
      setLiveTranscript(clean);
      if (!clean) {
        setActionError(t.labels.emptyTranscript);
        return;
      }

      const aligned: RecitationResult = {
        ...alignRecitation(pageData.page, pageData.ayahs, clean, focusedAyahNumber),
        engineUsed,
      };
      setResult(aligned);
      setCoachTip('');

      if (aligned.mistakes.length > 0) {
        triggerHapticAlert(settings.hapticAlert);
        playMistakeChime(settings.soundAlert);

        const firstMistakeWithWord = aligned.mistakes.find((m) => m.expectedText);
        if (firstMistakeWithWord) {
          const targetWord = pageData.ayahs
            .flatMap((a) => a.words)
            .find(
              (w) =>
                w.surahNumber === firstMistakeWithWord.surahNumber &&
                w.ayahNumberInSurah === firstMistakeWithWord.ayahNumberInSurah &&
                w.wordIndex === firstMistakeWithWord.wordIndex,
            );
          if (targetWord) setSelectedWordId(targetWord.id);
        }

        if (settings.autoVoiceCorrect) {
          playTtsCorrection({ mode: 'summary', mistakes: aligned.mistakes });
        }
      }

      const surahLabel = pageData.surahs
        .map((s) => getSurahLocalizedName(s.number, language, s.englishName))
        .slice(0, 2)
        .join(', ');

      setUserState((prev) => recordRecitationInState(prev, aligned, surahLabel));
    },
    [
      focusedAyahNumber,
      language,
      pageData,
      playTtsCorrection,
      settings.autoVoiceCorrect,
      settings.hapticAlert,
      settings.soundAlert,
      t.labels.emptyTranscript,
    ],
  );

  // Start Dual-Mode Recitation Listening (Gemini Online OR Web Speech Live Offline!)
  const handleStartRecording = useCallback(async () => {
    if (!pageData) return;
    setActionError(null);
    stopTtsAudio();
    stopRefAudio();
    playStartEndCue(settings.startEndSound, 'start');

    const useOfflineSpeech = !isOnline || settings.recognitionEngine === 'offline';

    if (useOfflineSpeech) {
      if (!isOfflineSpeechSupported()) {
        setActionError(t.errors.offlineSpeechUnsupported);
        return;
      }

      offlineTranscriptRef.current = '';
      setLiveTranscript('');

      // Live mic level meter using getUserMedia if permitted
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const audioCtx = new AudioContextClass();
        audioCtxRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        const dataArr = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(dataArr);
          const bars: number[] = [];
          for (let i = 0; i < 12; i++) bars.push(Math.max(0.14, (dataArr[i * 2] ?? 0) / 255));
          setMicLevels(bars);
          rafRef.current = window.requestAnimationFrame(tick);
        };
        rafRef.current = window.requestAnimationFrame(tick);
      } catch {
        // Ignore visualizer failure if mic already held by SpeechRecognition
      }

      const handle = startOfflineArabicSpeech({
        onTranscript: (text) => {
          offlineTranscriptRef.current = text;
          setLiveTranscript(text);
        },
        onError: (code) => {
          if (code === 'not-allowed') {
            setActionError(t.errors.micDenied);
          } else {
            setActionError(t.labels.unclearSpeechHint);
          }
          cleanupMicResources();
          setIsRecording(false);
        },
        onEnd: () => {
          cleanupMicResources();
          setIsRecording(false);
          if (offlineTranscriptRef.current.trim()) {
            applyTranscriptCheck(offlineTranscriptRef.current, 'offline-speech');
          }
        },
      });

      if (!handle) {
        cleanupMicResources();
        setActionError(t.errors.offlineSpeechUnsupported);
        return;
      }

      offlineSpeechRef.current = handle;
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = window.setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
      return;
    }

    // Online Enhanced Mode: MediaRecorder -> Server Gemini 3.5 Transcribe
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setActionError(t.errors.micUnsupported);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];

      try {
        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const audioCtx = new AudioContextClass();
        audioCtxRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        const dataArr = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(dataArr);
          const bars: number[] = [];
          for (let i = 0; i < 12; i++) bars.push(Math.max(0.14, (dataArr[i * 2] ?? 0) / 255));
          setMicLevels(bars);
          rafRef.current = window.requestAnimationFrame(tick);
        };
        rafRef.current = window.requestAnimationFrame(tick);
      } catch {
        // Ignore visualizer failure
      }

      const preferredMime = pickSupportedAudioMime();
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        const mimeType = recorder.mimeType || preferredMime || 'audio/webm';
        const chunks = audioChunksRef.current;
        audioChunksRef.current = [];
        cleanupMicResources();
        setIsRecording(false);

        if (chunks.length === 0) {
          setActionError(t.errors.noSpeechDetected);
          return;
        }
        const audioBlob = new Blob(chunks, { type: mimeType });
        if (audioBlob.size < 400) {
          setActionError(t.errors.noSpeechDetected);
          return;
        }

        setIsTranscribing(true);
        setActionError(null);
        try {
          const audioBase64 = await blobToBase64(audioBlob);
          const res = await fetch('/api/recite/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64,
              mimeType,
              page: pageData.page,
              language,
            }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(typeof data?.error === 'string' ? data.error : t.errors.transcribeFailed);
          }

          const transcript = typeof data?.transcript === 'string' ? data.transcript.trim() : '';
          if (!transcript) {
            setLiveTranscript('');
            setActionError(t.labels.emptyTranscript);
          } else {
            applyTranscriptCheck(transcript, 'gemini');
          }
        } catch (err) {
          setActionError(err instanceof Error ? err.message : t.errors.transcribeFailed);
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = window.setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
    } catch (err) {
      cleanupMicResources();
      setIsRecording(false);
      if (
        err instanceof DOMException &&
        (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')
      ) {
        setActionError(t.errors.micDenied);
      } else {
        setActionError(t.errors.micUnsupported);
      }
    }
  }, [
    applyTranscriptCheck,
    cleanupMicResources,
    isOnline,
    language,
    pageData,
    settings.recognitionEngine,
    stopRefAudio,
    stopTtsAudio,
    t.errors.micDenied,
    t.errors.micUnsupported,
    t.errors.noSpeechDetected,
    t.errors.offlineSpeechUnsupported,
    t.errors.transcribeFailed,
    t.labels.emptyTranscript,
    t.labels.unclearSpeechHint,
  ]);

  const handleStopRecording = useCallback(() => {
    playStartEndCue(settings.startEndSound, 'end');
    if (offlineSpeechRef.current) {
      offlineSpeechRef.current.stop(true);
      offlineSpeechRef.current = null;
      cleanupMicResources();
      setIsRecording(false);
      if (offlineTranscriptRef.current.trim()) {
        applyTranscriptCheck(offlineTranscriptRef.current, 'offline-speech');
      } else {
        setActionError(t.labels.emptyTranscript);
      }
      return;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  }, [applyTranscriptCheck, cleanupMicResources, settings.startEndSound, t.labels.emptyTranscript]);

  // Offline-aware Reference Audio Playback (IndexedDB Blob -> Network+Cache with bitrate fallback -> Device Speech Fallback!)
  const playAyahAudioByIndex = useCallback(
    async (index: number, continuous: boolean, repeatStep = 1) => {
      if (!pageData) return;
      const ayah = pageData.ayahs[index];
      if (!ayah) {
        stopRefAudio();
        return;
      }

      stopTtsAudio();
      if (refAudioRef.current) {
        refAudioRef.current.pause();
        refAudioRef.current = null;
      }
      if (refObjectUrlRef.current) {
        URL.revokeObjectURL(refObjectUrlRef.current);
        refObjectUrlRef.current = null;
      }

      setPlayingAyahNumber(ayah.number);
      setPlayingAyahIndex(index);
      setIsPlayingPageAudio(continuous);
      pageQueueActiveRef.current = continuous;

      const maxRepeats = Math.max(1, Math.min(5, settings.ayahRepeatCount || 1));
      const candidates = getAyahAudioUrlCandidates(
        settings.reciterId,
        ayah.number,
        userState.customReciters,
      );
      const resolvedUrl = await fetchAndCacheAudioUrl(ayah.number, candidates, settings.reciterId);

      if (!resolvedUrl) {
        // Offline & uncached: speak ayah using browser Arabic speechSynthesis so listening STILL works offline!
        setActionError(t.errors.audioOfflineMissing);
        speakArabicOffline(ayah.text, {
          rate: Math.max(0.65, (settings.playbackRate || 1) * 0.82),
          onEnd: () => {
            if (continuous && pageQueueActiveRef.current && repeatStep < maxRepeats) {
              playAyahAudioByIndex(index, true, repeatStep + 1);
            } else if (continuous && pageQueueActiveRef.current && index + 1 < pageData.ayahs.length) {
              playAyahAudioByIndex(index + 1, true, 1);
            } else {
              stopRefAudio();
            }
          },
          onError: () => stopRefAudio(),
        });
        return;
      }

      if (resolvedUrl.startsWith('blob:')) {
        refObjectUrlRef.current = resolvedUrl;
      }
      refreshOfflineStats();

      const audio = new Audio(resolvedUrl);
      audio.playbackRate = settings.playbackRate || 1;
      refAudioRef.current = audio;

      audio.onended = () => {
        if (repeatStep < maxRepeats && (pageQueueActiveRef.current || !continuous)) {
          if (continuous && !pageQueueActiveRef.current) {
            stopRefAudio();
            return;
          }
          playAyahAudioByIndex(index, continuous, repeatStep + 1);
        } else if (pageQueueActiveRef.current && index + 1 < pageData.ayahs.length) {
          playAyahAudioByIndex(index + 1, true, 1);
        } else {
          stopRefAudio();
        }
      };
      audio.onerror = () => {
        stopRefAudio();
        setActionError(t.errors.audioPlayFailed);
      };
      audio.play().catch(() => {
        stopRefAudio();
        setActionError(t.errors.audioPlayFailed);
      });
    },
    [
      pageData,
      refreshOfflineStats,
      settings.ayahRepeatCount,
      settings.playbackRate,
      settings.reciterId,
      stopRefAudio,
      stopTtsAudio,
      t.errors.audioOfflineMissing,
      t.errors.audioPlayFailed,
      userState.customReciters,
    ],
  );

  const handleTogglePlayAyah = useCallback(
    (ayah: QuranAyah) => {
      if (!pageData) return;
      if (playingAyahNumber === ayah.number) {
        stopRefAudio();
        return;
      }
      const idx = pageData.ayahs.findIndex((a) => a.number === ayah.number);
      if (idx >= 0) playAyahAudioByIndex(idx, false);
    },
    [pageData, playAyahAudioByIndex, playingAyahNumber, stopRefAudio],
  );

  const handleTogglePageAudio = useCallback(() => {
    if (!pageData) return;
    if (isPlayingPageAudio) stopRefAudio();
    else playAyahAudioByIndex(0, true);
  }, [isPlayingPageAudio, pageData, playAyahAudioByIndex, stopRefAudio]);

  // Zero-backend Batch Offline Downloader (Local 604-page text + optional online translation & audio MP3)
  const downloadPageRange = useCallback(
    async (pages: number[], label: string, includeAudio: boolean) => {
      if (includeAudio && !isOnline) return;
      cancelDownloadRef.current = false;
      setDownloadProgress({ active: true, label, current: 0, total: pages.length });

      for (let i = 0; i < pages.length; i++) {
        if (cancelDownloadRef.current) break;
        const pg = pages[i];
        try {
          const base = await loadLocalQuranPage(pg, language);
          if (base) {
            let finalPage: QuranPageData = { ...base, source: 'indexeddb' };
            if (isOnline && language !== 'ar') {
              const tr = await fetchTranslationOnline(pg, language);
              if (tr) {
                finalPage = {
                  ...attachTranslationsToPage(base, tr, language),
                  source: 'indexeddb',
                };
              }
            }
            await savePageOffline(finalPage);
            if (includeAudio && isOnline && Array.isArray(finalPage.ayahs)) {
              for (const ayah of finalPage.ayahs) {
                if (cancelDownloadRef.current) break;
                const candidates = getAyahAudioUrlCandidates(
                  settings.reciterId,
                  ayah.number,
                  userState.customReciters,
                );
                for (const audioUrl of candidates) {
                  try {
                    const ar = await fetch(audioUrl);
                    if (ar.ok) {
                      const blob = await ar.blob();
                      if (blob.size > 500) {
                        await saveAudioBlobOffline(ayah.number, blob, settings.reciterId);
                        break;
                      }
                    }
                  } catch {
                    // Try next bitrate candidate
                  }
                }
              }
            }
          }
        } catch {
          // Continue remaining pages
        }
        setDownloadProgress({ active: true, label, current: i + 1, total: pages.length });
      }

      setDownloadProgress({ active: false, label: '', current: 0, total: 0 });
      refreshOfflineStats();
    },
    [isOnline, language, refreshOfflineStats, settings.reciterId, userState.customReciters],
  );

  const handleDownloadCurrentPage = () =>
    downloadPageRange([currentPage], `${t.labels.page} ${currentPage}`, true);

  const handleDownloadCurrentJuz = () => {
    const juz = getJuzForPage(currentPage);
    const pages = Array.from(
      { length: juz.endPage - juz.startPage + 1 },
      (_, i) => juz.startPage + i,
    );
    downloadPageRange(pages, `${t.labels.juz} ${juz.number}`, true);
  };

  const handleDownloadJuz30 = () => {
    const juz30 = JUZ_LIST[29];
    const pages = Array.from(
      { length: juz30.endPage - juz30.startPage + 1 },
      (_, i) => juz30.startPage + i,
    );
    downloadPageRange(pages, `${t.labels.juz} 30`, true);
  };

  const handleDownloadAllText = () => {
    const pages = Array.from({ length: 604 }, (_, i) => i + 1);
    downloadPageRange(pages, t.actions.downloadAllText, false);
  };

  const handleCancelDownload = () => {
    cancelDownloadRef.current = true;
  };

  const handleClearOfflineCache = async () => {
    await clearOfflineVault();
    refreshOfflineStats();
  };

  const handleVoiceCorrectAll = useCallback(() => {
    if (!result) return;
    playTtsCorrection({ mode: 'summary', mistakes: result.mistakes });
  }, [playTtsCorrection, result]);

  const handleVoiceCorrectWord = useCallback(
    (text: string) => {
      playTtsCorrection({ mode: 'word', targetText: text });
    },
    [playTtsCorrection],
  );

  const handleRequestTip = useCallback(async () => {
    if (!result || result.mistakes.length === 0 || !isOnline) return;
    setIsLoadingTip(true);
    setActionError(null);
    try {
      const res = await fetch('/api/recite/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          mistakes: result.mistakes.slice(0, 8),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(typeof data?.error === 'string' ? data.error : t.errors.transcribeFailed);
      setCoachTip(typeof data?.tip === 'string' ? data.tip : '');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : t.errors.transcribeFailed);
    } finally {
      setIsLoadingTip(false);
    }
  }, [isOnline, language, result, t.errors.transcribeFailed]);

  const handleSelectWord = useCallback((word: QuranWord) => {
    setSelectedWordId(word.id);
  }, []);

  const handleSelectMistake = useCallback(
    (mistake: MistakeItem) => {
      if (!pageData) return;
      const targetWord = pageData.ayahs
        .flatMap((a) => a.words)
        .find(
          (w) =>
            w.surahNumber === mistake.surahNumber &&
            w.ayahNumberInSurah === mistake.ayahNumberInSurah &&
            w.wordIndex === mistake.wordIndex,
        );
      if (targetWord) setSelectedWordId(targetWord.id);
    },
    [pageData],
  );

  const handleClearResult = useCallback(() => {
    stopTtsAudio();
    setResult(null);
    setLiveTranscript('');
    setCoachTip('');
    setSelectedWordId(null);
    setActionError(null);
  }, [stopTtsAudio]);

  const handleToggleMistakeResolved = useCallback((id: string) => {
    setUserState((prev) => ({
      ...prev,
      savedMistakes: prev.savedMistakes.map((m) =>
        m.id === id ? { ...m, resolved: !m.resolved } : m,
      ),
    }));
  }, []);

  const handleClearResolvedMistakes = useCallback(() => {
    setUserState((prev) => ({
      ...prev,
      savedMistakes: prev.savedMistakes.filter((m) => !m.resolved),
    }));
  }, []);

  const handleUpdateHifzPlan = useCallback((patch: Partial<HifzPlanState>) => {
    setUserState((prev) => ({
      ...prev,
      hifzPlan: { ...prev.hifzPlan, ...patch },
    }));
  }, []);

  const handleCompletePlanPage = useCallback((page: number) => {
    setUserState((prev) => {
      const nextPages = prev.hifzPlan.completedPages.includes(page)
        ? prev.hifzPlan.completedPages
        : [...prev.hifzPlan.completedPages, page];
      return {
        ...prev,
        hifzPlan: {
          ...prev.hifzPlan,
          completedPages: nextPages,
          lastCompletedDate: getTodayKey(),
        },
      };
    });
  }, []);

  const handleOpenCoursePage = useCallback((pg: number) => {
    const clamped = Math.max(1, Math.min(604, Math.floor(pg)));
    setCurrentPage(clamped);
    setUserState((prev) => ({ ...prev, lastPage: clamped }));
    setActiveSection('course');
  }, []);

  const handleAddCustomReciter = useCallback((reciter: CustomReciter) => {
    setUserState((prev) => {
      if (prev.customReciters.some((r) => r.id === reciter.id)) return prev;
      return {
        ...prev,
        customReciters: [...prev.customReciters, reciter].slice(0, 40),
      };
    });
  }, []);

  const handleRemoveCustomReciter = useCallback((id: string) => {
    setUserState((prev) => {
      const nextCustom = prev.customReciters.filter((r) => r.id !== id);
      const nextReciterId = prev.settings.reciterId === id ? 'ar.alafasy' : prev.settings.reciterId;
      return {
        ...prev,
        customReciters: nextCustom,
        settings: { ...prev.settings, reciterId: nextReciterId },
      };
    });
  }, []);

  const currentJuz = getJuzForPage(currentPage).number;
  const currentSurahLabel = pageData?.surahs?.length
    ? pageData.surahs
        .map((s) => getSurahLocalizedName(s.number, language, s.englishName))
        .slice(0, 2)
        .join(' · ')
    : t.brand;

  const handleSelectSection = useCallback(
    (next: AppSection) => {
      if (next === 'mushaf' && activeSection !== 'mushaf') {
        setReturnSection(activeSection);
      }
      setActiveSection(next);
    },
    [activeSection],
  );

  const handleExitMushaf = useCallback(() => {
    stopTtsAudio();
    stopRefAudio();
    if (offlineSpeechRef.current) {
      offlineSpeechRef.current.stop(true);
      offlineSpeechRef.current = null;
    }
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
    setActiveSection(returnSection === 'mushaf' ? 'today' : returnSection);
  }, [isRecording, returnSection, stopRefAudio, stopTtsAudio]);

  const isMushafFullScreen = activeSection === 'mushaf';

  const modeReadLabel =
    language === 'ug'
      ? 'ئوقۇش'
      : language === 'ar'
        ? 'قراءة'
        : language === 'en'
          ? 'Read'
          : 'Okuma';
  const modeMemorizeLabel =
    language === 'ug'
      ? 'يادلاش'
      : language === 'ar'
        ? 'حفظ'
        : language === 'en'
          ? 'Memorize'
          : 'Ezber';
  const backLabel =
    language === 'ug'
      ? 'قايتىش'
      : language === 'ar'
        ? 'رجوع'
        : language === 'en'
          ? 'Back'
          : 'Geri';

  return (
    <div
      className={`flex flex-col ${
        isMushafFullScreen
          ? 'h-[100dvh] overflow-hidden bg-[#ffffff] dark:bg-[#141414] text-[#111111] dark:text-[#f2f2f2]'
          : 'min-h-[100dvh] bg-[#f5f6f7] dark:bg-[#161616] text-[#141414] dark:text-[#f2f2f2]'
      }`}
    >
      {!isMushafFullScreen && (
        <TopBar
          t={t}
          activeSection={activeSection}
          practiceMode={practiceMode}
          currentPage={currentPage}
          currentJuz={currentJuz}
          currentSurahLabel={currentSurahLabel}
          isBookmarked={userState.bookmarks.includes(currentPage)}
          onToggleBookmark={handleToggleBookmark}
          onSelectSection={handleSelectSection}
          onStartMemorize={handleStartMemorizeFromHeader}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {/* Pure Mushaf overlay: ONLY tiny back arrow + subtle page number + arrows (no app name, no settings) */}
      {isMushafFullScreen && (
        <header className="shrink-0 z-30 pt-[env(safe-area-inset-top)] px-2 sm:px-3">
          <div className="mx-auto flex h-[34px] max-w-[780px] items-center justify-between">
            <button
              type="button"
              onClick={handleExitMushaf}
              aria-label={backLabel}
              className="h-7 px-2 rounded-full inline-flex items-center gap-0.5 text-[11px] font-medium text-[#52525b]/75 dark:text-[#a1a1aa]/75 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
            </button>

            <div className="text-[10.5px] font-medium text-[#71717a]/75 dark:text-[#a1a1aa]/70 tabular-nums select-none">
              {currentJuz} · {currentPage}
            </div>

            <div className="flex items-center gap-0 shrink-0">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => handleGoToPage(currentPage - 1)}
                aria-label={t.actions.prevPage}
                className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[#71717a]/70 dark:text-[#a1a1aa]/70 hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-20 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={currentPage >= 604}
                onClick={() => handleGoToPage(currentPage + 1)}
                aria-label={t.actions.nextPage}
                className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[#71717a]/70 dark:text-[#a1a1aa]/70 hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-20 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </header>
      )}

      <main
        className={`flex-1 w-full mx-auto ${
          isMushafFullScreen
            ? 'min-h-0 max-w-[780px] px-0 sm:px-2 pb-[82px] flex flex-col overflow-hidden'
            : 'max-w-[1440px] px-2 sm:px-4 md:px-6 pt-2 pb-[84px]'
        }`}
      >
        {activeSection === 'today' && (
          <TodayView
            t={t}
            language={language}
            userState={userState}
            isOnline={isOnline}
            offlineStats={offlineStats}
            onOpenPage={handleGoToPage}
            onOpenCourse={handleOpenCoursePage}
            onOpenMistakes={() => setActiveSection('mistakes')}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}

        {activeSection === 'course' && (
          <LearningCourseView
            t={t}
            language={language}
            isOnline={isOnline}
            pageData={pageData}
            pageLoading={pageLoading}
            currentPage={currentPage}
            onGoToPage={(pg) => {
              const clamped = Math.max(1, Math.min(604, Math.floor(pg)));
              setCurrentPage(clamped);
              setUserState((prev) => ({ ...prev, lastPage: clamped }));
            }}
            onOpenMushafMemorize={(pg) => handleGoToPage(pg, true)}
            onOpenMushafRead={(pg) => handleGoToPage(pg, false)}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            hifzPlan={userState.hifzPlan}
            onUpdateHifzPlan={handleUpdateHifzPlan}
            onCompletePlanPage={handleCompletePlanPage}
            onRecordAyahResult={(res, surahLabel) => {
              setUserState((prev) => recordRecitationInState(prev, res, surahLabel));
            }}
            onHearWord={handleVoiceCorrectWord}
            onRefreshOfflineStats={refreshOfflineStats}
            customReciters={userState.customReciters}
            onOpenReciterManager={() => setReciterManagerOpen(true)}
          />
        )}

        {activeSection === 'mushaf' && (
          <MushafStage
            t={t}
            language={language}
            pageData={pageData}
            loading={pageLoading}
            error={pageError}
            onRetryLoad={() => setReloadNonce((n) => n + 1)}
            viewMode={viewMode}
            practiceMode={practiceMode}
            hideMode={hideMode}
            isDark={theme === 'dark'}
            tajweedColors={settings.tajweedColors}
            highlightMistakeHistory={settings.highlightMistakeHistory}
            highlightSimilarPhrases={settings.highlightSimilarPhrases}
            savedMistakes={userState.savedMistakes}
            revealedWordIds={revealedWordIds}
            onRevealWord={handleRevealWord}
            showTranslation={showTranslation}
            onToggleTranslation={() => setShowTranslation((v) => !v)}
            fontSize={fontSize}
            result={result}
            selectedWordId={selectedWordId}
            onSelectWord={handleSelectWord}
            focusedAyahNumber={focusedAyahNumber}
            onFocusAyah={setFocusedAyahNumber}
            playingAyahNumber={playingAyahNumber}
            onTogglePlayAyah={handleTogglePlayAyah}
            onSpeakWord={handleVoiceCorrectWord}
            isSpeakingTts={isGeneratingTts || isPlayingTts}
            immersionMode
          />
        )}

        {activeSection === 'mistakes' && (
          <MistakesView
            t={t}
            language={language}
            mistakes={userState.savedMistakes}
            onOpenPage={handleGoToPage}
            onHearWord={handleVoiceCorrectWord}
            onToggleResolved={handleToggleMistakeResolved}
            onClearResolved={handleClearResolvedMistakes}
          />
        )}

        {activeSection === 'index' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-[#e5e7eb] dark:border-[#2a2a2a] pb-4">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#eceef0] dark:bg-[#232323]">
                <button
                  type="button"
                  onClick={() => setIndexSubTab('juz')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
                    indexSubTab === 'juz'
                      ? 'bg-white dark:bg-[#323232] text-[#111111] dark:text-[#f5f5f5] shadow-xs'
                      : 'text-[#6b7280] dark:text-[#a1a1aa]'
                  }`}
                >
                  {t.juzView.tabJuz}
                </button>
                <button
                  type="button"
                  onClick={() => setIndexSubTab('surahs')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
                    indexSubTab === 'surahs'
                      ? 'bg-white dark:bg-[#323232] text-[#111111] dark:text-[#f5f5f5] shadow-xs'
                      : 'text-[#6b7280] dark:text-[#a1a1aa]'
                  }`}
                >
                  {t.juzView.tabSurahs}
                </button>
              </div>
            </div>

            {indexSubTab === 'juz' ? (
              <JuzBrowser
                t={t}
                language={language}
                onChangeLanguage={handleChangeLanguage}
                theme={theme}
                onToggleTheme={handleToggleTheme}
                pageProgress={userState.pageProgress}
                onOpenPage={handleGoToPage}
              />
            ) : (
              <SurahBrowser
                t={t}
                language={language}
                onOpenPage={handleGoToPage}
              />
            )}
          </div>
        )}

        {activeSection === 'progress' && (
          <ProgressView
            t={t}
            language={language}
            userState={userState}
            onOpenPage={handleGoToPage}
            onChangeDailyGoal={(dailyGoalPages) => handleUpdateSettings({ dailyGoalPages })}
          />
        )}
      </main>

      {/* Minimal Pure Mushaf Bottom Bar: Translucent [Okuma/Ezber] + [Mic] + Tiny Color Legend Strip */}
      {isMushafFullScreen && (
        <div className="fixed bottom-0 inset-x-0 z-30 pointer-events-none px-3 pb-[max(6px,env(safe-area-inset-bottom))] pt-1">
          <div className="mx-auto max-w-[740px] flex flex-col gap-1.5">
            {/* Compact transient status strip only when recording, error, or result is active */}
            {(isRecording || isTranscribing || actionError || result) && (
              <div className="pointer-events-auto rounded-2xl border border-[#e5e7eb]/70 dark:border-[#303030]/70 bg-[#ffffff]/85 dark:bg-[#1e1e1e]/85 backdrop-blur-md shadow-md px-3 py-2 flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  {isRecording && (
                    <div className="flex items-center gap-2 text-xs text-[#111111] dark:text-[#f5f5f5]">
                      <span className="w-2 h-2 rounded-full bg-[#ef4444] animate-pulse shrink-0" />
                      <span className="tabular-nums font-semibold shrink-0">
                        {Math.floor(recordingSeconds / 60)}:{String(recordingSeconds % 60).padStart(2, '0')}
                      </span>
                      <span
                        dir="rtl"
                        className="font-quran text-base truncate text-[#374151] dark:text-[#d4d4d8]"
                      >
                        {liveTranscript || '...'}
                      </span>
                    </div>
                  )}

                  {!isRecording && isTranscribing && (
                    <div className="flex items-center gap-2 text-xs font-medium text-[#149964] dark:text-[#55e6a5]">
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                      <span>{t.actions.analyzing}</span>
                    </div>
                  )}

                  {!isRecording && !isTranscribing && actionError && (
                    <div className="text-xs font-medium text-[#dc2626] dark:text-[#f87171] truncate">
                      {actionError}
                    </div>
                  )}

                  {!isRecording && !isTranscribing && !actionError && result && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold tabular-nums text-[#149964] dark:text-[#55e6a5]">
                        %{result.accuracy}
                      </span>
                      {result.mistakes.length > 0 ? (
                        <span className="text-[#dc2626] dark:text-[#f87171] font-medium">
                          {result.mistakes.length} {t.nav.mistakes}
                        </span>
                      ) : (
                        <span className="text-[#149964] dark:text-[#55e6a5] font-medium">
                          {t.labels.correct}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {!isRecording && !isTranscribing && result && result.mistakes.length > 0 && (
                    <button
                      type="button"
                      disabled={isGeneratingTts}
                      onClick={isPlayingTts ? stopTtsAudio : handleVoiceCorrectAll}
                      className="h-7 px-2.5 rounded-full bg-[#55e6a5]/90 text-[#092117] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>{isPlayingTts ? t.actions.stopVoice : t.actions.voiceCorrection}</span>
                    </button>
                  )}
                  {!isRecording && !isTranscribing && (actionError || result) && (
                    <button
                      type="button"
                      onClick={() => {
                        setActionError(null);
                        handleClearResult();
                      }}
                      aria-label={t.actions.close}
                      className="w-6 h-6 rounded-full inline-flex items-center justify-center text-[#6b7280] hover:bg-black/6 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Translucent Pure Controls: [Okuma | Ezber]  ...  [Mic FAB] */}
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div
                role="tablist"
                aria-label="Page mode"
                className="pointer-events-auto h-10 p-0.5 rounded-full bg-[#ffffff]/55 dark:bg-[#1a1a1a]/55 border border-black/10 dark:border-white/15 inline-flex items-center gap-0.5 backdrop-blur-md shadow-xs"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={practiceMode === 'read'}
                  onClick={() => {
                    setPracticeMode('read');
                    setRevealedWordIds(new Set());
                  }}
                  className={`h-8.5 px-4 rounded-full text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    practiceMode === 'read'
                      ? 'bg-[#111111]/80 dark:bg-[#f2f2f2]/85 text-white dark:text-[#111111]'
                      : 'text-[#374151]/85 dark:text-[#d4d4d8]/85 hover:text-[#111111] dark:hover:text-white'
                  }`}
                >
                  {modeReadLabel}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={practiceMode === 'memorize'}
                  onClick={() => {
                    setPracticeMode('memorize');
                    if (hideMode === 'none') setHideMode('lines');
                    setRevealedWordIds(new Set());
                  }}
                  className={`h-8.5 px-4 rounded-full text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    practiceMode === 'memorize'
                      ? 'bg-[#111111]/80 dark:bg-[#f2f2f2]/85 text-white dark:text-[#111111]'
                      : 'text-[#374151]/85 dark:text-[#d4d4d8]/85 hover:text-[#111111] dark:hover:text-white'
                  }`}
                >
                  {modeMemorizeLabel}
                </button>
              </div>

              <button
                type="button"
                disabled={!pageData || isTranscribing}
                onClick={isRecording ? handleStopRecording : handleStartRecording}
                aria-label={isRecording ? t.actions.stopRecording : t.actions.startRecording}
                title={isRecording ? t.actions.stopRecording : t.actions.startRecording}
                className={`pointer-events-auto w-12 h-12 rounded-full flex items-center justify-center transition-all active:scale-95 disabled:opacity-50 cursor-pointer shrink-0 backdrop-blur-md border ${
                  isRecording
                    ? 'bg-[#ef4444]/85 border-[#ef4444]/50 text-white shadow-lg animate-pulse'
                    : 'bg-[#55e6a5]/70 hover:bg-[#55e6a5]/88 border-[#26c485]/45 text-[#06291b] shadow-md'
                }`}
              >
                {isTranscribing ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : isRecording ? (
                  <Square className="w-4.5 h-4.5 fill-current" />
                ) : (
                  <Mic className="w-5.5 h-5.5 stroke-[2.2]" />
                )}
              </button>
            </div>

            {/* Ultra-compact Color Legend Strip at very bottom of Mushaf */}
            <div className="flex items-center justify-center gap-3 px-2 py-0.5 text-[9.5px] font-medium text-[#52525b]/80 dark:text-[#a1a1aa]/80 select-none">
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <span className="w-2.5 h-[3px] rounded-full bg-[#16a34a]" />
                {t.labels.correct}
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <span className="w-2.5 h-[3px] rounded-full bg-[#ef4444]" />
                {t.labels.wrong}
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <span className="w-2.5 h-[3px] rounded-full bg-[#eab308]" />
                {t.labels.skipped}
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <span className="w-2.5 h-[3px] rounded-full bg-[#7c3aed]" />
                {t.labels.legendUnclear}
              </span>
            </div>
          </div>
        </div>
      )}

      <MushafLayoutSheet
        open={layoutSheetOpen}
        onClose={() => setLayoutSheetOpen(false)}
        t={t}
        language={language}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        fontSize={fontSize}
        onChangeFontSize={(sz) => handleUpdateSettings({ quranFontSize: sz })}
        tajweedColors={settings.tajweedColors}
        onToggleTajweed={() =>
          handleUpdateSettings({ tajweedColors: !settings.tajweedColors })
        }
        showTranslation={showTranslation}
        onToggleTranslation={() => setShowTranslation((v) => !v)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        t={t}
        language={language}
        onChangeLanguage={handleChangeLanguage}
        theme={theme}
        themePreference={themePreference}
        onChangeThemePreference={handleChangeThemePreference}
        isOnline={isOnline}
        currentPage={currentPage}
        currentJuz={currentJuz}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        hideMode={hideMode}
        onChangeHideMode={(mode) => {
          setHideMode(mode);
          setPracticeMode(mode === 'none' ? 'read' : 'memorize');
          setRevealedWordIds(new Set());
        }}
        showTranslation={showTranslation}
        onToggleTranslation={() => setShowTranslation((v) => !v)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        offlineStats={offlineStats}
        customReciters={userState.customReciters}
        onOpenReciterManager={() => setReciterManagerOpen(true)}
        downloadProgress={downloadProgress}
        onDownloadCurrentPage={handleDownloadCurrentPage}
        onDownloadCurrentJuz={handleDownloadCurrentJuz}
        onDownloadJuz30={handleDownloadJuz30}
        onDownloadAllText={handleDownloadAllText}
        onCancelDownload={handleCancelDownload}
        onClearOfflineCache={handleClearOfflineCache}
        onClearAllRecitationHistory={handleClearAllRecitationHistory}
      />

      <ReciterManagerModal
        open={reciterManagerOpen}
        onClose={() => setReciterManagerOpen(false)}
        language={language}
        isOnline={isOnline}
        activeReciterId={settings.reciterId}
        customReciters={userState.customReciters}
        reciterAudioCounts={offlineStats.reciterAudioCounts}
        currentPageAyahNumbers={pageData?.ayahs.map((a) => a.number) ?? []}
        currentPage={currentPage}
        onSelectReciter={(id) => handleUpdateSettings({ reciterId: id })}
        onAddCustomReciter={handleAddCustomReciter}
        onRemoveCustomReciter={handleRemoveCustomReciter}
        onRefreshOfflineStats={refreshOfflineStats}
      />
    </div>
  );
}
