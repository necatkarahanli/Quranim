import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  EyeOff,
  GraduationCap,
  Languages,
  Loader2,
  Mic,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { getSurahLocalizedName, toArabicDigits } from '../data/quranIndex';
import {
  buildAyahAudioUrl,
  getAllAvailableReciters,
  getAyahAudioUrlCandidates,
  getReciterName,
} from '../data/reciters';
import { alignRecitation } from '../utils/arabicAlign';
import { fetchAndCacheAudioUrl } from '../utils/offlineDb';
import {
  playMistakeChime,
  playSuccessChime,
  speakArabicOffline,
  stopOfflineSpeech,
  triggerHapticAlert,
} from '../utils/audioFeedback';
import { isOfflineSpeechSupported, startOfflineArabicSpeech } from '../utils/speechOffline';
import { getTajweedClassName, getWordTajweedRule } from '../utils/tajweed';
import { HafizExamPanel } from './course/HafizExamPanel';
import { OttomanPlanPanel } from './course/OttomanPlanPanel';
import type {
  CourseSubTab,
  CustomReciter,
  FeedbackSettings,
  HifzPlanState,
  Language,
  QuranAyah,
  QuranPageData,
  RecitationResult,
  ReciterId,
} from '../types';
import type { Translations } from '../i18n/translations';

type CoursePhase =
  | 'idle'
  | 'teaching'
  | 'ready'
  | 'listening'
  | 'checking'
  | 'passed'
  | 'retry'
  | 'completed';

interface LearningCourseViewProps {
  t: Translations;
  language: Language;
  isOnline: boolean;
  pageData: QuranPageData | null;
  pageLoading: boolean;
  currentPage: number;
  onGoToPage: (page: number) => void;
  onOpenMushafMemorize: (page: number) => void;
  onOpenMushafRead: (page: number) => void;
  settings: FeedbackSettings;
  onUpdateSettings: (patch: Partial<FeedbackSettings>) => void;
  hifzPlan: HifzPlanState;
  onUpdateHifzPlan: (patch: Partial<HifzPlanState>) => void;
  onCompletePlanPage: (page: number) => void;
  onRecordAyahResult: (res: RecitationResult, surahLabel: string) => void;
  onHearWord: (text: string) => void;
  onRefreshOfflineStats: () => void;
  customReciters: CustomReciter[];
  onOpenReciterManager: () => void;
  initialTab?: CourseSubTab;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const r = typeof reader.result === 'string' ? reader.result : '';
      resolve(r.includes(',') ? r.split(',')[1] : r);
    };
    reader.onerror = () => reject(new Error('Audio read error'));
    reader.readAsDataURL(blob);
  });
}

function pickAudioMime(): string {
  if (typeof MediaRecorder === 'undefined') return 'audio/webm';
  for (const m of ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']) {
    if (MediaRecorder.isTypeSupported(m)) return m;
  }
  return '';
}

function getWholeWordTajweedClass(text: string, enabled: boolean): string {
  if (!enabled) return '';
  return getTajweedClassName(getWordTajweedRule(text));
}

const DEFAULT_BARS = [0.2, 0.3, 0.25, 0.35, 0.22, 0.28, 0.24, 0.2, 0.3, 0.22];

export function LearningCourseView({
  t,
  language,
  isOnline,
  pageData,
  pageLoading,
  currentPage,
  onGoToPage,
  onOpenMushafMemorize,
  onOpenMushafRead,
  settings,
  onUpdateSettings,
  hifzPlan,
  onUpdateHifzPlan,
  onCompletePlanPage,
  onRecordAyahResult,
  onHearWord,
  onRefreshOfflineStats,
  customReciters,
  onOpenReciterManager,
  initialTab = 'taklit',
}: LearningCourseViewProps) {
  const [subTab, setSubTab] = useState<CourseSubTab>(initialTab);
  const [pageInput, setPageInput] = useState(String(currentPage));

  // Taklit session state
  const [sessionActive, setSessionActive] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [phase, setPhase] = useState<CoursePhase>('idle');
  const [masteredIndices, setMasteredIndices] = useState<Set<number>>(() => new Set());
  const [repeatStep, setRepeatStep] = useState(1);
  const [hideDuringImitate, setHideDuringImitate] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [lastResult, setLastResult] = useState<RecitationResult | null>(null);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [micLevels, setMicLevels] = useState<number[]>(DEFAULT_BARS);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualText, setManualText] = useState('');

  // Shared mic state for HafizExamPanel
  const [examRecording, setExamRecording] = useState(false);
  const [examTranscribing, setExamTranscribing] = useState(false);
  const [examTranscript, setExamTranscript] = useState('');

  // Refs for safe cancellation & async orchestration
  const runIdRef = useRef(0);
  const activeRef = useRef(false);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const timerRef = useRef<number | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const offlineSpeechRef = useRef<{ stop: (silent?: boolean) => void } | null>(null);
  const offlineTextRef = useRef('');
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const customOnTranscriptRef = useRef<((text: string) => void) | null>(null);

  const ayahs = pageData?.ayahs ?? [];
  const activeAyah = ayahs[activeIndex] ?? null;
  const isRtl = t.dir === 'rtl';

  useEffect(() => {
    setPageInput(String(currentPage));
  }, [currentPage]);

  const stopAllMedia = useCallback(() => {
    runIdRef.current += 1;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    stopOfflineSpeech();
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.src = '';
      audioElRef.current = null;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    if (offlineSpeechRef.current) {
      offlineSpeechRef.current.stop(true);
      offlineSpeechRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.onstop = null;
      recorderRef.current.stop();
    }
    recorderRef.current = null;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setMicLevels(DEFAULT_BARS);
  }, []);

  // Reset course cleanly when page changes or unmounts
  useEffect(() => {
    activeRef.current = false;
    stopAllMedia();
    setSessionActive(false);
    setActiveIndex(0);
    setMasteredIndices(new Set());
    setLastResult(null);
    setLiveTranscript('');
    setPhase('idle');
    setStatusError(null);
    setExamRecording(false);
    setExamTranscribing(false);
    setExamTranscript('');
    return () => {
      activeRef.current = false;
      stopAllMedia();
    };
  }, [currentPage, stopAllMedia]);

  // Play single ayah once with Qari MP3 (cached offline) -> fallback to device Arabic speech
  const playSingleAyahOnce = useCallback(
    async (ayah: QuranAyah, runId: number): Promise<boolean> => {
      const candidates = getAyahAudioUrlCandidates(
        settings.reciterId,
        ayah.number,
        customReciters,
      );
      const url = buildAyahAudioUrl(settings.reciterId, ayah.number, undefined, customReciters);

      // First try IndexedDB cached blob or network download (auto-caches with bitrate fallback!)
      const resolvedUrl = await fetchAndCacheAudioUrl(ayah.number, candidates, settings.reciterId);
      if (runId !== runIdRef.current) return false;
      if (resolvedUrl) {
        onRefreshOfflineStats();
        const played = await new Promise<boolean>((resolve) => {
          if (runId !== runIdRef.current) return resolve(false);
          if (resolvedUrl.startsWith('blob:')) {
            objectUrlRef.current = resolvedUrl;
          }
          const audio = new Audio(resolvedUrl);
          audio.playbackRate = settings.playbackRate || 1;
          audioElRef.current = audio;

          const finish = (ok: boolean) => {
            if (resolvedUrl.startsWith('blob:') && objectUrlRef.current === resolvedUrl) {
              URL.revokeObjectURL(resolvedUrl);
              objectUrlRef.current = null;
            }
            if (audioElRef.current === audio) audioElRef.current = null;
            resolve(ok);
          };

          audio.onended = () => finish(true);
          audio.onerror = () => finish(false);
          audio.play().catch(() => finish(false));
        });
        if (played) return true;
      }

      // Direct stream fallback if online
      if (isOnline && runId === runIdRef.current) {
        const directOk = await new Promise<boolean>((resolve) => {
          const audio = new Audio(url);
          audio.playbackRate = settings.playbackRate || 1;
          audioElRef.current = audio;
          audio.onended = () => {
            if (audioElRef.current === audio) audioElRef.current = null;
            resolve(true);
          };
          audio.onerror = () => {
            if (audioElRef.current === audio) audioElRef.current = null;
            resolve(false);
          };
          audio.play().catch(() => resolve(false));
        });
        if (directOk) return true;
      }

      // Offline fallback: device Arabic speech synthesis
      return new Promise<boolean>((resolve) => {
        if (runId !== runIdRef.current) return resolve(false);
        const ok = speakArabicOffline(ayah.text, {
          rate: Math.max(0.65, (settings.playbackRate || 1) * 0.8),
          onEnd: () => resolve(true),
          onError: () => resolve(false),
        });
        if (!ok) resolve(false);
      });
    },
    [customReciters, isOnline, onRefreshOfflineStats, settings.playbackRate, settings.reciterId],
  );

  // Stop active mic cleanly and trigger evaluation
  const stopListening = useCallback(() => {
    if (offlineSpeechRef.current) {
      const handle = offlineSpeechRef.current;
      offlineSpeechRef.current = null;
      handle.stop();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
      }
      setMicLevels(DEFAULT_BARS);
      return;
    }

    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  }, []);

  const cleanupVisualizer = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setMicLevels(DEFAULT_BARS);
  }, []);

  const attachVisualizer = (stream: MediaStream) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      src.connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(buf);
        const bars: number[] = [];
        for (let i = 0; i < 10; i++) bars.push(Math.max(0.16, (buf[i * 2] ?? 0) / 255));
        setMicLevels(bars);
        rafRef.current = window.requestAnimationFrame(tick);
      };
      rafRef.current = window.requestAnimationFrame(tick);
    } catch {
      // Ignore visualizer failure
    }
  };

  // Start mic to capture user imitation (Gemini online or Web Speech live offline)
  const startMicCapture = useCallback(
    async (
      onFinalTranscript: (text: string, engine: 'gemini' | 'offline-speech') => void,
      mode: 'course' | 'exam' = 'course',
    ) => {
      setStatusError(null);
      const useOffline = !isOnline || settings.recognitionEngine === 'offline';

      if (useOffline) {
        if (!isOfflineSpeechSupported()) {
          setStatusError(t.errors.offlineSpeechUnsupported);
          if (mode === 'course') setPhase('ready');
          return;
        }
        offlineTextRef.current = '';
        if (mode === 'course') {
          setLiveTranscript('');
          setPhase('listening');
        } else {
          setExamTranscript('');
          setExamRecording(true);
        }

        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          streamRef.current = stream;
          attachVisualizer(stream);
        } catch {
          // SpeechRecognition can still open mic directly
        }

        const handle = startOfflineArabicSpeech({
          onTranscript: (txt) => {
            offlineTextRef.current = txt;
            if (mode === 'course') setLiveTranscript(txt);
            else setExamTranscript(txt);
          },
          onError: (code) => {
            cleanupVisualizer();
            setStatusError(code === 'not-allowed' ? t.errors.micDenied : t.labels.unclearSpeechHint);
            if (mode === 'course') setPhase('ready');
            else setExamRecording(false);
          },
          onEnd: () => {
            cleanupVisualizer();
            if (mode === 'exam') setExamRecording(false);
            const finalTxt = offlineTextRef.current.trim();
            if (finalTxt) {
              onFinalTranscript(finalTxt, 'offline-speech');
            } else if (mode === 'course') {
              setPhase('ready');
              setStatusError(t.labels.emptyTranscript);
            }
          },
        });

        if (!handle) {
          cleanupVisualizer();
          setStatusError(t.errors.offlineSpeechUnsupported);
          if (mode === 'course') setPhase('ready');
          else setExamRecording(false);
          return;
        }
        offlineSpeechRef.current = handle;
        return;
      }

      // Online Enhanced: MediaRecorder -> /api/recite/transcribe
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        setStatusError(t.errors.micUnsupported);
        if (mode === 'course') setPhase('ready');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        chunksRef.current = [];
        attachVisualizer(stream);

        const mime = pickAudioMime();
        const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
        recorderRef.current = rec;

        rec.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
        };

        rec.onstop = async () => {
          const usedMime = rec.mimeType || mime || 'audio/webm';
          const blobs = chunksRef.current;
          chunksRef.current = [];
          cleanupVisualizer();
          recorderRef.current = null;

          if (mode === 'exam') {
            setExamRecording(false);
            setExamTranscribing(true);
          } else {
            setPhase('checking');
          }

          if (blobs.length === 0) {
            if (mode === 'exam') setExamTranscribing(false);
            else setPhase('ready');
            setStatusError(t.errors.noSpeechDetected);
            return;
          }

          const audioBlob = new Blob(blobs, { type: usedMime });
          if (audioBlob.size < 400) {
            if (mode === 'exam') setExamTranscribing(false);
            else setPhase('ready');
            setStatusError(t.errors.noSpeechDetected);
            return;
          }

          try {
            const audioBase64 = await blobToBase64(audioBlob);
            const res = await fetch('/api/recite/transcribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                audioBase64,
                mimeType: usedMime,
                page: currentPage,
                language,
              }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(typeof data?.error === 'string' ? data.error : t.errors.transcribeFailed);
            const transcript = typeof data?.transcript === 'string' ? data.transcript.trim() : '';
            if (mode === 'exam') {
              setExamTranscript(transcript);
              setExamTranscribing(false);
            }
            if (!transcript) {
              setStatusError(t.labels.emptyTranscript);
              if (mode === 'course') setPhase('ready');
              return;
            }
            onFinalTranscript(transcript, 'gemini');
          } catch (err) {
            setStatusError(err instanceof Error ? err.message : t.errors.transcribeFailed);
            if (mode === 'exam') setExamTranscribing(false);
            else setPhase('ready');
          }
        };

        rec.start();
        if (mode === 'course') {
          setLiveTranscript('');
          setPhase('listening');
        } else {
          setExamTranscript('');
          setExamRecording(true);
        }
      } catch (err) {
        cleanupVisualizer();
        setStatusError(
          err instanceof DOMException &&
            (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')
            ? t.errors.micDenied
            : t.errors.micUnsupported,
        );
        if (mode === 'course') setPhase('ready');
        else setExamRecording(false);
      }
    },
    [
      cleanupVisualizer,
      currentPage,
      isOnline,
      language,
      settings.recognitionEngine,
      t.errors.micDenied,
      t.errors.micUnsupported,
      t.errors.noSpeechDetected,
      t.errors.offlineSpeechUnsupported,
      t.errors.transcribeFailed,
      t.labels.emptyTranscript,
      t.labels.unclearSpeechHint,
    ],
  );

  // Core Taklit Loop Orchestrator
  const teachAndListenRef = useRef<(idx: number) => void>(() => {});

  const evaluateAyahImitation = useCallback(
    (ayahIdx: number, transcript: string, engine: 'gemini' | 'offline-speech' | 'manual') => {
      if (!pageData) return;
      const target = pageData.ayahs[ayahIdx];
      if (!target) return;
      const clean = transcript.trim();
      setLiveTranscript(clean);
      if (!clean) {
        setStatusError(t.labels.emptyTranscript);
        setPhase('ready');
        return;
      }

      const aligned: RecitationResult = {
        ...alignRecitation(pageData.page, [target], clean, target.number),
        engineUsed: engine,
      };
      setLastResult(aligned);

      const surahLabel = getSurahLocalizedName(target.surahNumber, language, target.surahEnglishName);
      onRecordAyahResult(aligned, `${surahLabel} · ${t.labels.ayah} ${target.numberInSurah}`);

      const passed = aligned.accuracy >= settings.imitationPassScore;

      if (passed) {
        playSuccessChime(settings.soundAlert);
        setMasteredIndices((prev) => {
          const next = new Set(prev);
          next.add(ayahIdx);
          return next;
        });

        const nextIdx = ayahIdx + 1;
        if (nextIdx >= pageData.ayahs.length) {
          setPhase('completed');
          setSessionActive(false);
          activeRef.current = false;
          onCompletePlanPage(pageData.page);
          return;
        }

        setPhase('passed');
        if (settings.imitationAutoAdvance && activeRef.current) {
          timerRef.current = window.setTimeout(() => {
            if (!activeRef.current) return;
            setActiveIndex(nextIdx);
            setLastResult(null);
            setLiveTranscript('');
            teachAndListenRef.current(nextIdx);
          }, 1400);
        } else {
          setActiveIndex(nextIdx);
        }
      } else {
        triggerHapticAlert(settings.hapticAlert);
        playMistakeChime(settings.soundAlert);
        setPhase('retry');

        // Re-teach the EXACT same ayah automatically when hands-free is enabled
        if (settings.imitationAutoAdvance && activeRef.current) {
          timerRef.current = window.setTimeout(() => {
            if (!activeRef.current) return;
            teachAndListenRef.current(ayahIdx);
          }, 2200);
        }
      }
    },
    [
      language,
      onCompletePlanPage,
      onRecordAyahResult,
      pageData,
      settings.hapticAlert,
      settings.imitationAutoAdvance,
      settings.imitationPassScore,
      settings.soundAlert,
      t.labels.ayah,
      t.labels.emptyTranscript,
    ],
  );

  const teachAyah = useCallback(
    async (idx: number, autoOpenMicAfter: boolean) => {
      if (!pageData || !pageData.ayahs[idx]) return;
      stopAllMedia();
      const myRun = runIdRef.current;
      const target = pageData.ayahs[idx];

      setActiveIndex(idx);
      setStatusError(null);
      setPhase('teaching');

      const repeats = Math.max(1, Math.min(5, settings.ayahRepeatCount || 1));
      for (let r = 1; r <= repeats; r++) {
        if (myRun !== runIdRef.current) return;
        setRepeatStep(r);
        await playSingleAyahOnce(target, myRun);
        if (myRun !== runIdRef.current) return;
        if (r < repeats) {
          await new Promise((res) => {
            timerRef.current = window.setTimeout(res, 550);
          });
        }
      }

      if (myRun !== runIdRef.current) return;
      setPhase('ready');

      if (autoOpenMicAfter && activeRef.current) {
        timerRef.current = window.setTimeout(() => {
          if (myRun !== runIdRef.current || !activeRef.current) return;
          startMicCapture((text, eng) => evaluateAyahImitation(idx, text, eng), 'course');
        }, 350);
      }
    },
    [
      evaluateAyahImitation,
      pageData,
      playSingleAyahOnce,
      settings.ayahRepeatCount,
      startMicCapture,
      stopAllMedia,
    ],
  );

  useEffect(() => {
    teachAndListenRef.current = (idx: number) => {
      teachAyah(idx, settings.imitationAutoAdvance);
    };
  }, [settings.imitationAutoAdvance, teachAyah]);

  const handleStartCourse = () => {
    if (!pageData || pageData.ayahs.length === 0) return;
    activeRef.current = true;
    setSessionActive(true);
    setLastResult(null);
    setLiveTranscript('');
    const startIdx = phase === 'completed' ? 0 : activeIndex;
    if (phase === 'completed') setMasteredIndices(new Set());
    teachAyah(startIdx, settings.imitationAutoAdvance);
  };

  const handleStopCourse = () => {
    activeRef.current = false;
    setSessionActive(false);
    stopAllMedia();
    setPhase(masteredIndices.size === ayahs.length && ayahs.length > 0 ? 'completed' : 'idle');
  };

  const handleSelectAyahJump = (idx: number) => {
    if (idx < 0 || idx >= ayahs.length) return;
    stopAllMedia();
    setActiveIndex(idx);
    setLastResult(null);
    setLiveTranscript('');
    setStatusError(null);
    if (activeRef.current) {
      teachAyah(idx, settings.imitationAutoAdvance);
    } else {
      setPhase('idle');
    }
  };

  const handleImitateManualTap = () => {
    if (!activeAyah) return;
    stopAllMedia();
    startMicCapture((text, eng) => evaluateAyahImitation(activeIndex, text, eng), 'course');
  };

  const handlePageJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(pageInput);
    if (Number.isInteger(num) && num >= 1 && num <= 604) onGoToPage(num);
    else setPageInput(String(currentPage));
  };

  const alignmentByWordId = useMemo(() => {
    const map = new Map<string, RecitationResult['alignments'][number]>();
    if (!lastResult) return map;
    for (const a of lastResult.alignments) {
      if (a.expectedWordId) map.set(a.expectedWordId, a);
    }
    return map;
  }, [lastResult]);

  const phaseLabel =
    phase === 'teaching'
      ? t.courseView.phaseTeaching
      : phase === 'ready'
        ? t.courseView.phaseReady
        : phase === 'listening'
          ? t.courseView.phaseListening
          : phase === 'checking'
            ? t.courseView.phaseChecking
            : phase === 'passed'
              ? t.courseView.phasePassed
              : phase === 'retry'
                ? t.courseView.phaseRetry
                : phase === 'completed'
                  ? t.courseView.phaseCompleted
                  : t.courseView.phaseIdle;

  const phaseTone =
    phase === 'passed' || phase === 'completed'
      ? 'border-[#059669]/40 bg-[#059669]/10 text-[#065f46] dark:text-[#6ee7b7]'
      : phase === 'retry'
        ? 'border-[#dc2626]/40 bg-[#dc2626]/10 text-[#991b1b] dark:text-[#fca5a5]'
        : phase === 'listening'
          ? 'border-[#dc2626]/45 bg-[#dc2626]/8 text-[#991b1b] dark:text-[#fca5a5]'
          : phase === 'teaching'
            ? 'border-[#9a7b3b]/45 bg-[#9a7b3b]/10 text-[#6e551e] dark:text-[#e6cb86]'
            : 'border-[#dfe4de] dark:border-[#243931] bg-[#f4f6f3] dark:bg-[#0e1815] text-[#2d4039] dark:text-[#cbdcd6]';

  const progressPct =
    ayahs.length > 0 ? Math.round((masteredIndices.size / ayahs.length) * 100) : 0;

  return (
    <section className="space-y-4">
      {/* Studio Header + 3-Tab Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-[#dfe4de] dark:border-[#1f332c] pb-3.5">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#0e4d3a] dark:bg-[#2ea880] text-white dark:text-[#081310] flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#14211d] dark:text-[#ebf0ed]">
              {t.courseView.title}
            </h1>
            <p className="mt-1 text-sm text-[#556761] dark:text-[#98aca5]">
              {t.courseView.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#e6ebe5] dark:bg-[#162621] self-start md:self-auto">
          {(
            [
              { id: 'taklit', label: t.courseView.tabTaklit },
              { id: 'exam', label: t.courseView.tabExam },
              { id: 'plan', label: t.courseView.tabPlan },
            ] as { id: CourseSubTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                stopAllMedia();
                activeRef.current = false;
                setSessionActive(false);
                setSubTab(tab.id);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                subTab === tab.id
                  ? 'bg-white dark:bg-[#233a32] text-[#0e4d3a] dark:text-[#ebf0ed] shadow-xs'
                  : 'text-[#4e6059] dark:text-[#96aaa3]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: TAKLIT KURSU ON MEDINA MUSHAF (1405) */}
      {subTab === 'taklit' && (
        <div className="space-y-5">
          {/* Compact Page Picker + Engine Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => onGoToPage(currentPage - 1)}
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#13201c] disabled:opacity-40 cursor-pointer"
              >
                {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
              <form onSubmit={handlePageJumpSubmit} className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={1}
                  max={604}
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  className="w-16 h-10 text-center text-sm font-semibold tabular-nums rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#13201c]"
                />
                <span className="text-xs text-[#5d6f69] dark:text-[#8ea39b] tabular-nums">
                  / 604
                </span>
              </form>
              <button
                type="button"
                disabled={currentPage >= 604}
                onClick={() => onGoToPage(currentPage + 1)}
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#13201c] disabled:opacity-40 cursor-pointer"
              >
                {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center gap-3">
              {language !== 'ar' && (
                <button
                  type="button"
                  onClick={() => setShowTranslation((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                    showTranslation
                      ? 'border-[#0e4d3a] bg-[#0e4d3a]/10 text-[#0e4d3a] dark:text-[#5ad2aa]'
                      : 'border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#13201c] text-[#4e6059] dark:text-[#a6bab3]'
                  }`}
                >
                  <Languages className="w-3.5 h-3.5" />
                  <span>{showTranslation ? t.actions.hideTranslation : t.actions.showTranslation}</span>
                </button>
              )}

              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#556761] dark:text-[#98aca5]">
                {isOnline ? (
                  <>
                    <Wifi className="w-3.5 h-3.5 text-[#059669]" />
                    {t.labels.onlineEnhanced}
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-[#d97706]" />
                    {t.labels.offlineLocal}
                  </>
                )}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* MEDINA MUSHAF (1405) INTERACTIVE IMITATION SHEET */}
            <div className="lg:col-span-8 mushaf-sheet mushaf-frame rounded-2xl border border-[#d6d4c9] dark:border-[#243931] p-3.5 sm:p-6">
              {pageLoading || !pageData ? (
                <div className="min-h-[260px] flex items-center justify-center">
                  <Loader2 className="w-7 h-7 animate-spin text-[#0e4d3a]" />
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Medina Page Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d8d5c9] dark:border-[#243931] pb-3 text-xs sm:text-sm text-[#536660] dark:text-[#9bb0a8]">
                    <span className="font-medium tabular-nums">
                      {t.labels.juz} {pageData.juz} ·{' '}
                      <strong className="text-[#14211d] dark:text-[#ebf0ed]">
                        {pageData.surahs
                          .map((s) => getSurahLocalizedName(s.number, language, s.englishName))
                          .join(' · ')}
                      </strong>
                    </span>
                    <span className="tabular-nums font-medium">
                      {t.courseView.progressCount}: {masteredIndices.size} / {ayahs.length}
                    </span>
                  </div>

                  {/* Ayah Progress Bar */}
                  <div className="h-1.5 rounded-full bg-[#e4e9e3] dark:bg-[#20352e] overflow-hidden">
                    <div
                      className="h-full bg-[#0e4d3a] dark:bg-[#2ea880] transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  {/* Completed Banner */}
                  {phase === 'completed' && (
                    <div className="p-5 rounded-xl border border-[#059669]/40 bg-[#059669]/10 dark:bg-[#10b981]/15 space-y-3">
                      <div className="flex items-center gap-2.5 text-[#065f46] dark:text-[#6ee7b7]">
                        <CheckCircle2 className="w-6 h-6 shrink-0" />
                        <div>
                          <h2 className="text-base font-semibold">{t.courseView.completedTitle}</h2>
                          <p className="text-xs opacity-90">{t.courseView.completedSubtitle}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenMushafMemorize(pageData.page)}
                          className="px-4 py-2 rounded-lg bg-[#0e4d3a] dark:bg-[#2ea880] text-white dark:text-[#081310] text-xs font-semibold cursor-pointer"
                        >
                          {t.courseView.testFullPage}
                        </button>
                        {pageData.page < 604 && (
                          <button
                            type="button"
                            onClick={() => onGoToPage(pageData.page + 1)}
                            className="px-4 py-2 rounded-lg border border-[#0e4d3a]/40 text-[#0e4d3a] dark:text-[#5ad2aa] text-xs font-semibold cursor-pointer"
                          >
                            {t.courseView.nextPageCourse}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setMasteredIndices(new Set());
                            setActiveIndex(0);
                            setPhase('idle');
                            setLastResult(null);
                          }}
                          className="px-3 py-2 rounded-lg border border-[#d5dcd4] dark:border-[#284239] text-xs font-medium cursor-pointer"
                        >
                          {t.courseView.restartCourse}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Interactive Ayah-by-Ayah Medina Mushaf Script */}
                  <div className="space-y-2.5">
                    {ayahs.map((ayah, idx) => {
                      const showHeader =
                        idx === 0
                          ? ayah.numberInSurah === 1
                          : ayah.surahNumber !== ayahs[idx - 1].surahNumber;
                      const isActive = idx === activeIndex;
                      const isMastered = masteredIndices.has(idx);
                      const shouldMask =
                        isActive &&
                        hideDuringImitate &&
                        (phase === 'ready' || phase === 'listening');

                      return (
                        <div key={ayah.number}>
                          {showHeader && (
                            <div className="my-3 first:mt-0">
                              <div className="flex items-center justify-center rounded-md border-[1.5px] border-[#1c2b26] dark:border-[#9fb3ab] bg-[#f4f2ea] dark:bg-[#192b24] px-4 py-2">
                                <span
                                  dir="rtl"
                                  className="font-quran text-2xl sm:text-[26px] text-[#0e3f30] dark:text-[#e6f2ec]"
                                >
                                  {ayah.surahNameArabic}
                                </span>
                              </div>
                              {ayah.hasBismillah && (
                                <div
                                  dir="rtl"
                                  className="text-center font-quran my-1.5 text-[#0e3f30] dark:text-[#e6f2ec]"
                                  style={{ fontSize: `${Math.max(22, (settings.quranFontSize || 30) - 2)}px` }}
                                >
                                  {t.labels.bismillah}
                                </div>
                              )}
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => handleSelectAyahJump(idx)}
                            className={`w-full text-right rounded-xl px-4 py-3 border transition-all cursor-pointer ${
                              isActive
                                ? phase === 'retry'
                                  ? 'border-[#dc2626] bg-[#dc2626]/6 dark:bg-[#ef4444]/10 shadow-xs'
                                  : 'border-[#0e4d3a] dark:border-[#2ea880] bg-[#0e4d3a]/6 dark:bg-[#2ea880]/10 shadow-xs'
                                : isMastered
                                  ? 'border-[#059669]/25 bg-[#059669]/4 opacity-90'
                                  : 'border-transparent hover:border-[#d6d4c9] dark:hover:border-[#2a4239] opacity-50 hover:opacity-80'
                            }`}
                          >
                            <div
                              dir="rtl"
                              className="font-quran leading-[2.25] text-[#14211d] dark:text-[#ebf0ed]"
                              style={{ fontSize: `${Math.max(24, settings.quranFontSize || 30)}px` }}
                            >
                              {ayah.words.map((w, wi) => {
                                const al = isActive ? alignmentByWordId.get(w.id) : undefined;
                                let wordCls = 'inline rounded px-[2px]';
                                if (al?.status === 'correct') {
                                  wordCls += ' text-[#065f46] dark:text-[#6ee7b7] bg-[#059669]/12';
                                } else if (al?.status === 'wrong') {
                                  wordCls +=
                                    ' text-[#991b1b] dark:text-[#fca5a5] bg-[#dc2626]/16 underline decoration-[#dc2626] decoration-2 underline-offset-[6px]';
                                } else if (al?.status === 'skipped') {
                                  wordCls +=
                                    ' text-[#92400e] dark:text-[#fcd34d] bg-[#d97706]/16 underline decoration-[#d97706] decoration-dashed decoration-2 underline-offset-[6px]';
                                } else if (settings.tajweedColors) {
                                  wordCls += ` ${getWholeWordTajweedClass(w.text, true)}`;
                                }

                                if (shouldMask && !al) {
                                  const wEm = Math.max(
                                    1.6,
                                    Math.min(4.2, w.text.replace(/[\u064B-\u065F\u0670]/g, '').length * 0.5),
                                  );
                                  return (
                                    <span key={w.id}>
                                      <span
                                        className="inline-block h-[0.9em] mx-[2px] rounded-md bg-[#e5e3de] dark:bg-[#263832] border border-[#d6d4ce] dark:border-[#324a42] align-middle"
                                        style={{ width: `${wEm}em` }}
                                      />
                                      {wi < ayah.words.length - 1 ? ' ' : ''}
                                    </span>
                                  );
                                }

                                return (
                                  <span key={w.id}>
                                    <span className={wordCls}>{w.text}</span>
                                    {wi < ayah.words.length - 1 ? ' ' : ''}
                                  </span>
                                );
                              })}

                              <span
                                dir="ltr"
                                className={`inline-flex items-center justify-center align-middle mx-1.5 w-[1.65em] h-[1.65em] rounded-full border font-quran select-none leading-none ${
                                  isMastered
                                    ? 'border-[#059669] bg-[#059669] text-white'
                                    : 'border-[#8f7132]/70 bg-[#f4f1e6] dark:bg-[#1b2d26] text-[#59441a] dark:text-[#ecd18d]'
                                }`}
                                style={{ fontSize: '0.56em' }}
                              >
                                {isMastered ? '✓' : toArabicDigits(ayah.numberInSurah)}
                              </span>
                            </div>

                            {showTranslation && language !== 'ar' && ayah.translation && (
                              <p
                                dir={language === 'ug' ? 'rtl' : 'ltr'}
                                className={`mt-2 text-xs sm:text-sm leading-relaxed text-[#465952] dark:text-[#b1c5be] ${
                                  language === 'ug' ? 'text-right' : 'text-left'
                                }`}
                              >
                                {ayah.translation}
                              </p>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT CONTROL PANEL: TEACHER → IMITATE → VERIFY */}
            <aside className="lg:col-span-4 lg:sticky lg:top-14 space-y-3.5">
              <div className="rounded-2xl border border-[#dfe4de] dark:border-[#1f332c] bg-[#fbfcf9] dark:bg-[#13201c] p-5 space-y-4">
                {/* Active Phase Banner */}
                <div className={`p-3.5 rounded-xl border text-xs sm:text-sm font-medium leading-relaxed ${phaseTone}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span>{phaseLabel}</span>
                    {phase === 'teaching' && settings.ayahRepeatCount > 1 && (
                      <span className="tabular-nums text-xs font-semibold shrink-0">
                        {repeatStep}/{settings.ayahRepeatCount}
                      </span>
                    )}
                    {phase === 'checking' && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
                  </div>

                  {phase === 'listening' && (
                    <div className="mt-3 flex items-center justify-center gap-1 h-7">
                      {micLevels.map((lvl, idx) => (
                        <span
                          key={idx}
                          className="w-1.5 rounded-full bg-[#dc2626] dark:bg-[#f87171] transition-transform duration-100"
                          style={{
                            height: '100%',
                            transform: `scaleY(${Math.max(0.16, Math.min(1, lvl))})`,
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Primary Start / Stop Course Button */}
                {!sessionActive ? (
                  <button
                    type="button"
                    disabled={!activeAyah || pageLoading}
                    onClick={handleStartCourse}
                    className="w-full h-12 rounded-xl bg-[#0e4d3a] dark:bg-[#2ea880] hover:bg-[#12614a] text-white dark:text-[#081310] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>{t.courseView.startSession}</span>
                  </button>
                ) : phase === 'listening' ? (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={stopListening}
                      className="h-12 rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>{t.actions.stopRecording}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleStopCourse}
                      className="h-12 rounded-xl border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0f1a16] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Pause className="w-4 h-4" />
                      <span>{t.courseView.stopSession}</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleStopCourse}
                    className="w-full h-12 rounded-xl border border-[#dc2626]/45 bg-[#dc2626]/8 text-[#b91c1c] dark:text-[#fca5a5] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Pause className="w-4 h-4" />
                    <span>{t.courseView.stopSession}</span>
                  </button>
                )}

                {/* Manual Step Controls */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={!activeAyah || phase === 'listening'}
                    onClick={() => teachAyah(activeIndex, false)}
                    className="h-10 rounded-lg border border-[#9a7b3b] bg-[#9a7b3b]/10 text-[#6e551e] dark:text-[#e6cb86] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#9a7b3b]/20 cursor-pointer disabled:opacity-45"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span className="truncate">{t.courseView.replayAyah}</span>
                  </button>

                  <button
                    type="button"
                    disabled={!activeAyah || phase === 'checking' || phase === 'listening'}
                    onClick={handleImitateManualTap}
                    className="h-10 rounded-lg border border-[#0e4d3a]/40 bg-[#0e4d3a]/8 text-[#0e4d3a] dark:text-[#5ad2aa] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#0e4d3a]/15 cursor-pointer disabled:opacity-45"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span className="truncate">{t.courseView.imitateNow}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={activeIndex <= 0}
                    onClick={() => handleSelectAyahJump(activeIndex - 1)}
                    className="h-9 rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0f1a16] text-xs font-medium inline-flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    <SkipBack className="w-3.5 h-3.5" />
                    <span>{t.courseView.prevAyah}</span>
                  </button>
                  <button
                    type="button"
                    disabled={activeIndex >= ayahs.length - 1}
                    onClick={() => handleSelectAyahJump(activeIndex + 1)}
                    className="h-9 rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0f1a16] text-xs font-medium inline-flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    <span>{t.courseView.skipAyah}</span>
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>
                </div>

                {statusError && (
                  <div className="p-2.5 rounded-lg bg-[#dc2626]/10 border border-[#dc2626]/25 text-xs text-[#991b1b] dark:text-[#fca5a5] flex items-center justify-between gap-2">
                    <span>{statusError}</span>
                    <button type="button" onClick={() => setStatusError(null)} className="cursor-pointer">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Course Settings: Reciter, Speed, Repeat, Threshold, Auto Advance */}
                <div className="pt-3 border-t border-[#e5eae4] dark:border-[#1f332c] space-y-3 text-xs">
                  <div className="space-y-1.5">
                    <label htmlFor="course-reciter" className="text-[#556761] dark:text-[#98aca5] font-medium block">
                      {t.settingsSheet.reciterLabel}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <select
                        id="course-reciter"
                        value={settings.reciterId}
                        onChange={(e) => onUpdateSettings({ reciterId: e.target.value as ReciterId })}
                        className="flex-1 min-w-0 h-8 rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0f1a16] px-2 text-xs font-medium cursor-pointer"
                      >
                        {getAllAvailableReciters(customReciters).map((r) => (
                          <option key={r.id} value={r.id}>
                            {getReciterName(r.id, language, customReciters)}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={onOpenReciterManager}
                        className="h-8 px-2.5 rounded-lg bg-[#0e4d3a] dark:bg-[#2ea880] hover:bg-[#12614a] text-white dark:text-[#081310] text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>
                          {language === 'ug'
                            ? 'قوشۇش'
                            : language === 'ar'
                              ? 'إضافة'
                              : language === 'en'
                                ? 'Add'
                                : 'Ekle'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#556761] dark:text-[#98aca5] font-medium">
                      {t.settingsSheet.speedLabel}
                    </span>
                    <div className="flex items-center gap-1">
                      {[0.75, 1, 1.25].map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => onUpdateSettings({ playbackRate: spd })}
                          className={`px-2 py-1 rounded border tabular-nums font-medium cursor-pointer ${
                            settings.playbackRate === spd
                              ? 'border-[#0e4d3a] bg-[#0e4d3a] text-white dark:bg-[#2ea880] dark:text-[#081310]'
                              : 'border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0f1a16]'
                          }`}
                        >
                          {spd}×
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#556761] dark:text-[#98aca5] font-medium">
                      {t.courseView.repeatBeforeLabel}
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 5].map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => onUpdateSettings({ ayahRepeatCount: cnt })}
                          className={`px-2 py-1 rounded border tabular-nums font-medium cursor-pointer ${
                            settings.ayahRepeatCount === cnt
                              ? 'border-[#0e4d3a] bg-[#0e4d3a] text-white dark:bg-[#2ea880] dark:text-[#081310]'
                              : 'border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0f1a16]'
                          }`}
                        >
                          {cnt}×
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#556761] dark:text-[#98aca5] font-medium">
                      {t.courseView.passThresholdLabel}
                    </span>
                    <div className="flex items-center gap-1">
                      {[85, 90, 100].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => onUpdateSettings({ imitationPassScore: pct })}
                          className={`px-2 py-1 rounded border tabular-nums font-medium cursor-pointer ${
                            settings.imitationPassScore === pct
                              ? 'border-[#9a7b3b] bg-[#9a7b3b] text-white'
                              : 'border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0f1a16]'
                          }`}
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex items-start justify-between gap-3 pt-1 cursor-pointer">
                    <span>
                      <span className="block font-medium text-[#14211d] dark:text-[#ebf0ed]">
                        {t.courseView.autoAdvanceLabel}
                      </span>
                      <span className="block text-[11px] text-[#677973] dark:text-[#8ea39b]">
                        {t.courseView.autoAdvanceDesc}
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.imitationAutoAdvance}
                      onChange={(e) => onUpdateSettings({ imitationAutoAdvance: e.target.checked })}
                      className="mt-0.5 w-4 h-4 accent-[#0e4d3a] cursor-pointer shrink-0"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#14211d] dark:text-[#ebf0ed]">
                      <EyeOff className="w-3.5 h-3.5 text-[#5d6f69]" />
                      {t.courseView.hideWordsLabel}
                    </span>
                    <input
                      type="checkbox"
                      checked={hideDuringImitate}
                      onChange={(e) => setHideDuringImitate(e.target.checked)}
                      className="w-4 h-4 accent-[#0e4d3a] cursor-pointer shrink-0"
                    />
                  </label>
                </div>
              </div>

              {/* Recognized Transcript & Word Feedback Card */}
              <div className="rounded-2xl border border-[#dfe4de] dark:border-[#1f332c] bg-[#fbfcf9] dark:bg-[#13201c] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#14211d] dark:text-[#ebf0ed]">
                    {t.labels.recitedTextTitle}
                  </h3>
                  {lastResult && (
                    <span
                      className={`text-sm font-bold tabular-nums ${
                        lastResult.accuracy >= settings.imitationPassScore
                          ? 'text-[#059669]'
                          : 'text-[#dc2626]'
                      }`}
                    >
                      {lastResult.accuracy}%
                    </span>
                  )}
                </div>

                <div className="min-h-[56px] p-3 rounded-lg bg-[#f4f6f3] dark:bg-[#0e1815] border border-[#e3e8e2] dark:border-[#1e312a]">
                  {liveTranscript ? (
                    <p dir="rtl" className="font-quran text-xl text-right leading-loose">
                      {liveTranscript}
                    </p>
                  ) : (
                    <p className="text-xs text-[#697b75] dark:text-[#859b93]">
                      {t.labels.recitedPlaceholder}
                    </p>
                  )}
                </div>

                {lastResult && lastResult.mistakes.length > 0 && (
                  <div className="space-y-1.5">
                    {lastResult.mistakes.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white dark:bg-[#0f1a16] border border-[#e3e8e2] dark:border-[#21352e]"
                      >
                        <div className="flex items-baseline gap-2" dir="rtl">
                          {m.expectedText && (
                            <span className="font-quran text-lg text-[#0e4d3a] dark:text-[#6ee7b7]">
                              {m.expectedText}
                            </span>
                          )}
                          {m.spokenText && (
                            <span className="font-quran text-base text-[#dc2626] line-through">
                              {m.spokenText}
                            </span>
                          )}
                        </div>
                        {m.expectedText && (
                          <button
                            type="button"
                            onClick={() => onHearWord(m.expectedText)}
                            className="w-8 h-8 rounded-lg border border-[#d5dcd4] dark:border-[#284239] flex items-center justify-center text-[#735920] cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {lastResult && lastResult.mistakes.length === 0 && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
                    <Check className="w-4 h-4" />
                    <span>{t.courseView.passedMessage}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onOpenMushafRead(currentPage)}
                  className="w-full pt-2 border-t border-[#e5eae4] dark:border-[#1f332c] inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#0e4d3a] dark:text-[#4bc29a] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.todayView.openMedina}</span>
                </button>
              </div>

              {/* Manual Text Test Fallback */}
              <div className="rounded-2xl border border-[#dfe4de] dark:border-[#1f332c] bg-[#fbfcf9] dark:bg-[#13201c] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setManualOpen((o) => !o)}
                  className="w-full px-5 py-3 flex items-center justify-between text-xs font-semibold text-[#42544e] dark:text-[#b4c7c0] cursor-pointer"
                >
                  <span>{t.labels.manualInputTitle}</span>
                  {manualOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {manualOpen && (
                  <div className="px-5 pb-4 pt-2 border-t border-[#e5eae4] dark:border-[#1f332c] space-y-2">
                    <textarea
                      dir="rtl"
                      rows={2}
                      value={manualText}
                      onChange={(e) => setManualText(e.target.value)}
                      placeholder={t.labels.manualTextareaPlaceholder}
                      className="w-full rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0e1815] p-2 font-quran text-lg text-[#14211d] dark:text-[#ebf0ed]"
                    />
                    <button
                      type="button"
                      disabled={!manualText.trim()}
                      onClick={() => evaluateAyahImitation(activeIndex, manualText, 'manual')}
                      className="w-full h-9 rounded-lg border border-[#0e4d3a] dark:border-[#2ea880] text-[#0e4d3a] dark:text-[#5ad2aa] text-xs font-semibold cursor-pointer disabled:opacity-45"
                    >
                      {t.actions.checkText}
                    </button>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* TAB 2: HAFIZ EXAM */}
      {subTab === 'exam' && (
        <HafizExamPanel
          t={t}
          language={language}
          pageData={pageData}
          tajweedColors={settings.tajweedColors}
          onPlayAyah={(ayah) => {
            stopAllMedia();
            playSingleAyahOnce(ayah, runIdRef.current);
          }}
          isRecording={examRecording}
          isTranscribing={examTranscribing}
          liveTranscript={examTranscript}
          onStartMicForAyah={(_ayah, onRes) => {
            stopAllMedia();
            customOnTranscriptRef.current = onRes;
            startMicCapture((txt) => {
              customOnTranscriptRef.current?.(txt);
            }, 'exam');
          }}
          onStopMic={stopListening}
          onScoreRecorded={(passed) => {
            if (passed) playSuccessChime(settings.soundAlert);
            else {
              triggerHapticAlert(settings.hapticAlert);
              playMistakeChime(settings.soundAlert);
            }
          }}
        />
      )}

      {/* TAB 3: OTTOMAN HIFZ PLAN (HAM + HAS) */}
      {subTab === 'plan' && (
        <OttomanPlanPanel
          t={t}
          language={language}
          plan={hifzPlan}
          onUpdatePlan={onUpdateHifzPlan}
          onCompleteLessonPage={onCompletePlanPage}
          onOpenInTaklit={(pg) => {
            onGoToPage(pg);
            setSubTab('taklit');
          }}
          onOpenInMushaf={onOpenMushafRead}
        />
      )}
    </section>
  );
}
