/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { TopBar } from './components/TopBar';
import { WorkspaceToolbar } from './components/WorkspaceToolbar';
import { MushafStage } from './components/MushafStage';
import { RecitationDeck } from './components/RecitationDeck';
import { JuzBrowser } from './components/JuzBrowser';
import { SurahBrowser } from './components/SurahBrowser';
import { ProgressView } from './components/ProgressView';
import { TodayView } from './components/TodayView';
import { MistakesView } from './components/MistakesView';
import { SettingsModal } from './components/SettingsModal';
import { ReciterManagerModal } from './components/ReciterManagerModal';
import { LearningCourseView } from './components/LearningCourseView';
import { TRANSLATIONS } from './i18n/translations';
import { JUZ_LIST, getJuzForPage, getSurahLocalizedName } from './data/quranIndex';
import { getBundledPage } from './data/bundledPages';
import { getAyahAudioUrlCandidates } from './data/reciters';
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
  const [indexSubTab, setIndexSubTab] = useState<'juz' | 'surahs'>('juz');
  const [currentPage, setCurrentPage] = useState<number>(() => loadUserState().lastPage);
  // Default to Medina Mushaf (1405) with Translation strictly OFF until requested!
  const [viewMode, setViewMode] = useState<ViewMode>('medina');
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('read');
  const [hideMode, setHideMode] = useState<HideMode>('blocks');
  const [revealedWordIds, setRevealedWordIds] = useState<Set<string>>(() => new Set());
  const [showTranslation, setShowTranslation] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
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

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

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

  // Offline-first Quran page loader: IndexedDB -> Network (+auto-save) -> Bundled seed fallback
  useEffect(() => {
    let cancelled = false;
    setPageError(null);

    (async () => {
      const cached = await getCachedPageOffline(currentPage, language);
      const bundled = getBundledPage(currentPage, language);

      // Show cached or bundled immediately for zero-latency experience!
      if (!cancelled && cached) {
        setPageData(cached);
        setPageLoading(false);
      } else if (!cancelled && bundled) {
        setPageData(bundled);
        setPageLoading(false);
      } else if (!cancelled) {
        setPageLoading(true);
      }

      // If offline, stop here (we already showed cached/bundled if available)
      if (!isOnline) {
        if (!cancelled && !cached && !bundled) {
          setPageData(null);
          setPageError(t.errors.pageOfflineMissing);
          setPageLoading(false);
        }
        return;
      }

      // If online, fetch fresh full data (with translation in active language!) and save to IndexedDB
      const needFresh =
        !cached ||
        cached.lang !== language ||
        (language !== 'ar' && !cached.translationEdition);

      if (!needFresh && reloadNonce === 0) return;

      try {
        const res = await fetch(`/api/quran/page/${currentPage}?lang=${language}`);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(typeof data?.error === 'string' ? data.error : t.errors.pageLoadFailed);
        }
        const loaded: QuranPageData = { ...(data as QuranPageData), source: 'online' };
        await savePageOffline(loaded);
        if (!cancelled) {
          setPageData(loaded);
          setPageLoading(false);
          refreshOfflineStats();
        }
      } catch (err) {
        if (!cancelled && !cached && !bundled) {
          setPageError(err instanceof Error ? err.message : t.errors.pageLoadFailed);
          setPageLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [currentPage, language, isOnline, reloadNonce, refreshOfflineStats, t.errors.pageLoadFailed, t.errors.pageOfflineMissing]);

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
      setActiveSection('mushaf');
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
    setUserState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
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
  }, [applyTranscriptCheck, cleanupMicResources, t.labels.emptyTranscript]);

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

  // Batch Offline Downloader (Pages + Optional Audio)
  const downloadPageRange = useCallback(
    async (pages: number[], label: string, includeAudio: boolean) => {
      if (!isOnline) return;
      cancelDownloadRef.current = false;
      setDownloadProgress({ active: true, label, current: 0, total: pages.length });

      for (let i = 0; i < pages.length; i++) {
        if (cancelDownloadRef.current) break;
        const pg = pages[i];
        try {
          const res = await fetch(`/api/quran/page/${pg}?lang=${language}`);
          if (res.ok) {
            const data = (await res.json()) as QuranPageData;
            await savePageOffline({ ...data, source: 'indexeddb' });
            if (includeAudio && Array.isArray(data.ayahs)) {
              for (const ayah of data.ayahs) {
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

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6f3] dark:bg-[#0c1412] text-[#14211d] dark:text-[#ebf0ed]">
      <TopBar
        t={t}
        activeSection={activeSection}
        practiceMode={practiceMode}
        onSelectSection={setActiveSection}
        onStartMemorize={handleStartMemorizeFromHeader}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-2.5 sm:px-4 md:px-6 pt-2 pb-[64px]">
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
          <>
            <WorkspaceToolbar
              t={t}
              language={language}
              onChangeLanguage={handleChangeLanguage}
              theme={theme}
              onToggleTheme={handleToggleTheme}
              page={currentPage}
              onGoToPage={handleGoToPage}
              viewMode={viewMode}
              onChangeViewMode={setViewMode}
              showTranslation={showTranslation}
              onToggleTranslation={() => setShowTranslation((v) => !v)}
              fontSize={fontSize}
              onChangeFontSize={(sz) => handleUpdateSettings({ quranFontSize: sz })}
              isBookmarked={userState.bookmarks.includes(currentPage)}
              onToggleBookmark={handleToggleBookmark}
              isOnline={isOnline}
              onOpenSettings={() => setSettingsOpen(true)}
              onOpenCourse={() => handleOpenCoursePage(currentPage)}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8">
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
                  tajweedColors={settings.tajweedColors}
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
                />
              </div>

              <div className="lg:col-span-4 lg:sticky lg:top-14">
                <RecitationDeck
                  t={t}
                  pageData={pageData}
                  practiceMode={practiceMode}
                  onChangePracticeMode={setPracticeMode}
                  hideMode={hideMode}
                  onChangeHideMode={setHideMode}
                  onRevealAll={handleRevealAll}
                  onHideAll={handleHideAll}
                  onHintNextWord={handleHintNextWord}
                  isOnline={isOnline}
                  recognitionEngine={settings.recognitionEngine}
                  isRecording={isRecording}
                  isTranscribing={isTranscribing}
                  recordingSeconds={recordingSeconds}
                  micLevels={micLevels}
                  onStartRecording={handleStartRecording}
                  onStopRecording={handleStopRecording}
                  liveTranscript={liveTranscript}
                  result={result}
                  onClearResult={handleClearResult}
                  onCheckManualText={(text) => applyTranscriptCheck(text, 'manual')}
                  onSelectMistake={handleSelectMistake}
                  onVoiceCorrectAll={handleVoiceCorrectAll}
                  onVoiceCorrectWord={handleVoiceCorrectWord}
                  isGeneratingTts={isGeneratingTts}
                  isPlayingTts={isPlayingTts}
                  onStopTts={stopTtsAudio}
                  ttsSpokenText={ttsSpokenText}
                  coachTip={coachTip}
                  isLoadingTip={isLoadingTip}
                  onRequestTip={handleRequestTip}
                  isPlayingPageAudio={isPlayingPageAudio}
                  onTogglePageAudio={handleTogglePageAudio}
                  playingAyahIndex={playingAyahIndex}
                  actionError={actionError}
                  onDismissError={() => setActionError(null)}
                />
              </div>
            </div>
          </>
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
            <div className="flex items-center justify-between gap-4 border-b border-[#dfe4de] dark:border-[#1f332c] pb-4">
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#e6ebe5] dark:bg-[#162621]">
                <button
                  type="button"
                  onClick={() => setIndexSubTab('juz')}
                  className={`px-4 py-2 rounded-md text-sm font-medium cursor-pointer ${
                    indexSubTab === 'juz'
                      ? 'bg-white dark:bg-[#233a32] text-[#0e4d3a] dark:text-[#ebf0ed] shadow-xs'
                      : 'text-[#4e6059] dark:text-[#96aaa3]'
                  }`}
                >
                  {t.juzView.tabJuz}
                </button>
                <button
                  type="button"
                  onClick={() => setIndexSubTab('surahs')}
                  className={`px-4 py-2 rounded-md text-sm font-medium cursor-pointer ${
                    indexSubTab === 'surahs'
                      ? 'bg-white dark:bg-[#233a32] text-[#0e4d3a] dark:text-[#ebf0ed] shadow-xs'
                      : 'text-[#4e6059] dark:text-[#96aaa3]'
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

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        t={t}
        language={language}
        onChangeLanguage={handleChangeLanguage}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        isOnline={isOnline}
        currentPage={currentPage}
        currentJuz={currentJuz}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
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
