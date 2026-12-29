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
  SlidersHorizontal,
  Square,
  Volume2,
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
  const [courseOptionsOpen, setCourseOptionsOpen] = useState(false);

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
  const activeIndexRef = useRef(0);
  const liveAdvanceGuardRef = useRef<string | null>(null);
  const liveAdvanceTimerRef = useRef<number | null>(null);
  const evaluateAyahRef = useRef<
    (ayahIdx: number, transcript: string, engine: 'gemini' | 'offline-speech' | 'manual') => void
  >(() => {});

  const ayahs = pageData?.ayahs ?? [];
  const activeAyah = ayahs[activeIndex] ?? null;
  const isRtl = t.dir === 'rtl';

  useEffect(() => {
    setPageInput(String(currentPage));
  }, [currentPage]);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  const stopAllMedia = useCallback(() => {
    runIdRef.current += 1;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (liveAdvanceTimerRef.current !== null) {
      window.clearTimeout(liveAdvanceTimerRef.current);
      liveAdvanceTimerRef.current = null;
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

  // Start mic to capture user imitation (prefers live on-device Arabic speech for instant square-box progress + auto-advance!)
  const startMicCapture = useCallback(
    async (
      onFinalTranscript: (text: string, engine: 'gemini' | 'offline-speech') => void,
      mode: 'course' | 'exam' = 'course',
    ) => {
      setStatusError(null);
      const speechSupported = isOfflineSpeechSupported();
      const useOffline =
        (mode === 'course' && speechSupported) ||
        !isOnline ||
        settings.recognitionEngine === 'offline';

      if (useOffline) {
        if (!speechSupported) {
          setStatusError(t.errors.offlineSpeechUnsupported);
          if (mode === 'course') setPhase('ready');
          return;
        }
        offlineTextRef.current = '';
        liveAdvanceGuardRef.current = null;
        if (mode === 'course') {
          setLiveTranscript('');
          setLastResult(null);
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
            if (mode !== 'course') {
              setExamTranscript(txt);
              return;
            }
            setLiveTranscript(txt);

            // Real-time word-by-word box evaluation AS the user speaks!
            if (pageData) {
              const targetIdx = activeIndexRef.current;
              const targetAyah = pageData.ayahs[targetIdx];
              if (targetAyah && txt.trim()) {
                const liveAligned: RecitationResult = {
                  ...alignRecitation(pageData.page, [targetAyah], txt.trim(), targetAyah.number),
                  engineUsed: 'offline-speech',
                };
                setLastResult(liveAligned);

                // Instant auto-advance the moment the ayah is read accurately!
                const allCorrect =
                  liveAligned.totalExpected > 0 &&
                  liveAligned.correctCount >= liveAligned.totalExpected;
                const meetsScore = liveAligned.accuracy >= settings.imitationPassScore;
                const guardKey = `${pageData.page}:${targetIdx}`;

                if (
                  (allCorrect || meetsScore) &&
                  liveAdvanceGuardRef.current !== guardKey
                ) {
                  liveAdvanceGuardRef.current = guardKey;
                  const finalSnapshot = txt.trim();
                  if (liveAdvanceTimerRef.current !== null) {
                    window.clearTimeout(liveAdvanceTimerRef.current);
                  }
                  liveAdvanceTimerRef.current = window.setTimeout(() => {
                    liveAdvanceTimerRef.current = null;
                    if (offlineSpeechRef.current) {
                      const activeHandle = offlineSpeechRef.current;
                      offlineSpeechRef.current = null;
                      activeHandle.stop(true);
                    }
                    cleanupVisualizer();
                    evaluateAyahRef.current(targetIdx, finalSnapshot, 'offline-speech');
                  }, 380);
                }
              }
            }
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
            if (mode === 'course' && liveAdvanceGuardRef.current === `${pageData?.page}:${activeIndexRef.current}`) {
              return;
            }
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
      pageData,
      settings.imitationPassScore,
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
        if (settings.imitationAutoAdvance) {
          timerRef.current = window.setTimeout(() => {
            setActiveIndex(nextIdx);
            setLastResult(null);
            setLiveTranscript('');
            liveAdvanceGuardRef.current = null;
            if (activeRef.current) {
              teachAndListenRef.current(nextIdx);
            } else {
              setPhase('ready');
            }
          }, 700);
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
    evaluateAyahRef.current = evaluateAyahImitation;
  }, [evaluateAyahImitation]);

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
            : 'border-[#e5e7eb] dark:border-[#2e2e2e] bg-[#f5f6f7] dark:bg-[#1e1e1e] text-[#374151] dark:text-[#d4d4d8]';

  const progressPct =
    ayahs.length > 0 ? Math.round((masteredIndices.size / ayahs.length) * 100) : 0;

  // Find the next active word index while user is reciting so we highlight it with a mint box
  const activeWordIdx = useMemo(() => {
    if (!activeAyah) return 0;
    if (!lastResult) return 0;
    let lastMatched = -1;
    activeAyah.words.forEach((w, idx) => {
      const al = alignmentByWordId.get(w.id);
      if (al && al.status !== 'pending') lastMatched = idx;
    });
    return Math.min(activeAyah.words.length - 1, lastMatched + 1);
  }, [activeAyah, alignmentByWordId, lastResult]);

  const showSurahHeaderOnActive =
    Boolean(activeAyah) &&
    (activeIndex === 0
      ? activeAyah!.numberInSurah === 1
      : activeAyah!.surahNumber !== ayahs[activeIndex - 1]?.surahNumber);

  const shouldMaskActive =
    hideDuringImitate && (phase === 'ready' || phase === 'listening');

  const isTaklit = subTab === 'taklit';

  return (
    <section
      className={
        isTaklit
          ? 'h-[calc(100dvh-124px)] min-h-[440px] flex flex-col gap-2 overflow-hidden'
          : 'space-y-4'
      }
    >
      {/* Ultra-compact Single-Line Header + 3-Tab Switcher */}
      <div className="shrink-0 flex items-center justify-between gap-2 pb-1.5 border-b border-[#e5e7eb] dark:border-[#2a2a2a]">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#55e6a5] text-[#092117] flex items-center justify-center shrink-0">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#eceef0] dark:bg-[#262626]">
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
                  setCourseOptionsOpen(false);
                  setSubTab(tab.id);
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  subTab === tab.id
                    ? 'bg-white dark:bg-[#323232] text-[#128c5c] dark:text-[#55e6a5] shadow-xs'
                    : 'text-[#52525b] dark:text-[#a1a1aa]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {isTaklit && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => onGoToPage(currentPage - 1)}
              className="w-7 h-7 inline-flex items-center justify-center rounded-md border border-[#e0e2e5] dark:border-[#363636] bg-white dark:bg-[#1f1f1f] disabled:opacity-35 cursor-pointer"
            >
              {isRtl ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
            </button>
            <form onSubmit={handlePageJumpSubmit} className="flex items-center">
              <input
                type="number"
                min={1}
                max={604}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                aria-label={t.labels.page}
                className="w-11 h-7 text-center text-[11.5px] font-semibold tabular-nums rounded-md border border-[#e0e2e5] dark:border-[#363636] bg-white dark:bg-[#1f1f1f]"
              />
            </form>
            <button
              type="button"
              disabled={currentPage >= 604}
              onClick={() => onGoToPage(currentPage + 1)}
              className="w-7 h-7 inline-flex items-center justify-center rounded-md border border-[#e0e2e5] dark:border-[#363636] bg-white dark:bg-[#1f1f1f] disabled:opacity-35 cursor-pointer"
            >
              {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
            {language !== 'ar' && (
              <button
                type="button"
                onClick={() => setShowTranslation((v) => !v)}
                aria-label={showTranslation ? t.actions.hideTranslation : t.actions.showTranslation}
                className={`w-7 h-7 inline-flex items-center justify-center rounded-md border cursor-pointer ${
                  showTranslation
                    ? 'border-[#26c485] bg-[#55e6a5]/20 text-[#0b6944] dark:text-[#55e6a5]'
                    : 'border-[#e0e2e5] dark:border-[#363636] bg-white dark:bg-[#1f1f1f] text-[#52525b] dark:text-[#a1a1aa]'
                }`}
              >
                <Languages className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setCourseOptionsOpen((o) => !o)}
              aria-label={t.actions.settings}
              className={`w-7 h-7 inline-flex items-center justify-center rounded-md border cursor-pointer ${
                courseOptionsOpen
                  ? 'border-[#26c485] bg-[#55e6a5]/20 text-[#0b6944] dark:text-[#55e6a5]'
                  : 'border-[#e0e2e5] dark:border-[#363636] bg-white dark:bg-[#1f1f1f] text-[#52525b] dark:text-[#a1a1aa]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* TAB 1: SINGLE-SCREEN TAKLIT STUDIO WITH WORD-BY-WORD SQUARE BOXES */}
      {isTaklit && (
        <div className="relative flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
          {/* Thin Progress Strip + Compact Ayah Jump Numbers */}
          <div className="shrink-0 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[#52525b] dark:text-[#a1a1aa] px-0.5">
              <span className="truncate font-medium">
                {pageData
                  ? `${t.labels.juz} ${pageData.juz} · ${pageData.surahs
                      .map((s) => getSurahLocalizedName(s.number, language, s.englishName))
                      .slice(0, 2)
                      .join(' · ')}`
                  : ''}
              </span>
              <span className="tabular-nums font-semibold shrink-0">
                {masteredIndices.size} / {ayahs.length}
              </span>
            </div>
            <div className="h-1 rounded-full bg-[#e5e7eb] dark:bg-[#2c2c2c] overflow-hidden">
              <div
                className="h-full bg-[#26c485] dark:bg-[#55e6a5] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Horizontal 1-tap ayah index strip */}
            {ayahs.length > 0 && (
              <div className="flex items-center gap-1 overflow-x-auto quiet-scroll pb-0.5" dir="rtl">
                {ayahs.map((a, idx) => {
                  const isAct = idx === activeIndex;
                  const isMas = masteredIndices.has(idx);
                  return (
                    <button
                      key={a.number}
                      type="button"
                      onClick={() => handleSelectAyahJump(idx)}
                      className={`h-6 min-w-[26px] px-1.5 rounded-md border text-[11px] font-semibold tabular-nums shrink-0 transition-colors cursor-pointer ${
                        isAct
                          ? 'border-[#26c485] bg-[#55e6a5] text-[#06291b]'
                          : isMas
                            ? 'border-[#16a34a]/45 bg-[#55e6a5]/20 text-[#065f46] dark:text-[#6ee7b7]'
                            : 'border-[#e4e4e7] dark:border-[#323232] bg-white dark:bg-[#1f1f1f] text-[#52525b] dark:text-[#a1a1aa]'
                      }`}
                    >
                      {isMas && !isAct ? '✓' : toArabicDigits(a.numberInSurah)}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* CENTER STAGE: Single-Screen Medina Mushaf Card with Word-by-Word Square Boxes */}
          <div className="flex-1 min-h-0 mushaf-sheet mushaf-frame rounded-2xl border border-[#e5e7eb] dark:border-[#2e2e2e] px-3 sm:px-5 py-2.5 flex flex-col justify-between overflow-hidden">
            {pageLoading || !pageData || !activeAyah ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 className="w-7 h-7 animate-spin text-[#128c5c] dark:text-[#55e6a5]" />
              </div>
            ) : phase === 'completed' ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 p-4">
                <CheckCircle2 className="w-10 h-10 text-[#16a34a] dark:text-[#55e6a5]" />
                <div>
                  <h2 className="text-lg font-semibold text-[#111111] dark:text-[#f2f2f2]">
                    {t.courseView.completedTitle}
                  </h2>
                  <p className="text-xs text-[#6b7280] dark:text-[#a1a1aa] mt-0.5">
                    {t.courseView.completedSubtitle}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenMushafMemorize(pageData.page)}
                    className="h-9 px-4 rounded-lg bg-[#55e6a5] text-[#092117] text-xs font-semibold cursor-pointer"
                  >
                    {t.courseView.testFullPage}
                  </button>
                  {pageData.page < 604 && (
                    <button
                      type="button"
                      onClick={() => onGoToPage(pageData.page + 1)}
                      className="h-9 px-4 rounded-lg border border-[#26c485] text-[#128c5c] dark:text-[#55e6a5] text-xs font-semibold cursor-pointer"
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
                      setLiveTranscript('');
                    }}
                    className="h-9 px-3 rounded-lg border border-[#e0e2e5] dark:border-[#363636] text-xs font-medium cursor-pointer"
                  >
                    {t.courseView.restartCourse}
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Top Status Pill inside Ayah Card */}
                <div className="shrink-0 flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full border text-[10.5px] font-semibold inline-flex items-center gap-1.5 ${phaseTone}`}
                  >
                    {phase === 'listening' && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444] animate-pulse" />
                    )}
                    {phase === 'checking' && <Loader2 className="w-3 h-3 animate-spin" />}
                    <span className="truncate">{phaseLabel}</span>
                    {phase === 'teaching' && settings.ayahRepeatCount > 1 && (
                      <span className="tabular-nums">
                        {repeatStep}/{settings.ayahRepeatCount}
                      </span>
                    )}
                  </span>

                  <div className="flex items-center gap-2 text-[11px] font-semibold tabular-nums">
                    {lastResult && (
                      <span
                        className={
                          lastResult.accuracy >= settings.imitationPassScore
                            ? 'text-[#16a34a] dark:text-[#55e6a5]'
                            : 'text-[#dc2626] dark:text-[#f87171]'
                        }
                      >
                        %{lastResult.accuracy}
                      </span>
                    )}
                    <span className="text-[#6b7280] dark:text-[#a1a1aa]">
                      {getSurahLocalizedName(activeAyah.surahNumber, language, activeAyah.surahEnglishName)} ·{' '}
                      {activeAyah.numberInSurah}
                    </span>
                  </div>
                </div>

                {/* Optional Surah Banner + Word-by-Word Square Boxes Stage */}
                <div className="flex-1 min-h-0 flex flex-col items-center justify-center overflow-y-auto quiet-scroll py-1.5 gap-2">
                  {showSurahHeaderOnActive && (
                    <div className="w-full max-w-[520px] shrink-0 text-center space-y-0.5">
                      <div className="rounded-md border border-[#1f1f1f]/70 dark:border-[#9fb3ab]/60 bg-[#f5f6f7] dark:bg-[#262626] px-3 py-0.5 inline-block">
                        <span dir="rtl" className="font-quran text-lg sm:text-xl text-[#111111] dark:text-[#f2f2f2]">
                          {activeAyah.surahNameArabic}
                        </span>
                      </div>
                      {activeAyah.hasBismillah && (
                        <div dir="rtl" className="font-quran text-lg sm:text-xl text-[#111111] dark:text-[#f2f2f2]">
                          {t.labels.bismillah}
                        </div>
                      )}
                    </div>
                  )}

                  {/* WORD-BY-WORD SQUARE PROGRESS BOXES ("kare kare") */}
                  <div
                    dir="rtl"
                    className="w-full flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-1"
                  >
                    {activeAyah.words.map((w, wi) => {
                      const al = alignmentByWordId.get(w.id);
                      const isCurrentTarget =
                        !al && wi === activeWordIdx && (phase === 'listening' || phase === 'ready' || phase === 'teaching');

                      let boxCls =
                        'border-[#d4d4d8] dark:border-[#3f3f46] bg-[#fafafa] dark:bg-[#222222] text-[#141414] dark:text-[#f2f2f2]';

                      if (al?.status === 'correct') {
                        boxCls =
                          'border-[#16a34a] bg-[#55e6a5]/28 text-[#065f46] dark:text-[#6ee7b7] shadow-xs';
                      } else if (al?.status === 'wrong') {
                        boxCls =
                          'border-[#ef4444] bg-[#ef4444]/18 text-[#991b1b] dark:text-[#fca5a5]';
                      } else if (al?.status === 'skipped') {
                        boxCls =
                          'border-[#eab308] border-dashed bg-[#eab308]/16 text-[#92400e] dark:text-[#fcd34d]';
                      } else if (isCurrentTarget) {
                        boxCls =
                          'border-[#26c485] bg-[#55e6a5]/14 ring-2 ring-[#55e6a5]/45 text-[#111111] dark:text-[#f5f5f5] scale-[1.03]';
                      }

                      const dynamicFont =
                        activeAyah.words.length > 26
                          ? 19
                          : activeAyah.words.length > 16
                            ? 22
                            : Math.min(32, Math.max(24, settings.quranFontSize || 28));

                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => onHearWord(w.text)}
                          title={w.text}
                          className={`inline-flex items-center justify-center rounded-lg border-[1.5px] px-2 sm:px-2.5 py-0.5 sm:py-1 transition-all duration-150 cursor-pointer font-quran leading-[1.65] ${boxCls}`}
                          style={{ fontSize: `${dynamicFont}px` }}
                        >
                          {shouldMaskActive && !al ? (
                            <span
                              className="inline-block h-[0.75em] rounded bg-[#d4d4d8]/80 dark:bg-[#3f3f46]"
                              style={{
                                width: `${Math.max(
                                  1.2,
                                  Math.min(3.2, w.text.replace(/[\u064B-\u065F\u0670]/g, '').length * 0.45),
                                )}em`,
                              }}
                            />
                          ) : (
                            <span
                              className={
                                !al && settings.tajweedColors
                                  ? getWholeWordTajweedClass(w.text, true)
                                  : undefined
                              }
                            >
                              {w.text}
                            </span>
                          )}
                        </button>
                      );
                    })}

                    <span
                      dir="ltr"
                      className={`inline-flex items-center justify-center w-7 h-7 rounded-full border font-quran select-none text-xs ${
                        masteredIndices.has(activeIndex)
                          ? 'border-[#16a34a] bg-[#16a34a] text-white'
                          : 'border-[#8f7132]/75 bg-[#f5f6f7] dark:bg-[#262626] text-[#59441a] dark:text-[#ecd18d]'
                      }`}
                    >
                      {masteredIndices.has(activeIndex) ? '✓' : toArabicDigits(activeAyah.numberInSurah)}
                    </span>
                  </div>

                  {showTranslation && language !== 'ar' && activeAyah.translation && (
                    <p
                      dir={language === 'ug' ? 'rtl' : 'ltr'}
                      className="text-[11px] sm:text-xs text-center leading-snug text-[#4b5563] dark:text-[#c4c4c8] max-w-[600px] line-clamp-2 px-2"
                    >
                      {activeAyah.translation}
                    </p>
                  )}
                </div>

                {/* Tiny Bottom Live Strip + Mini Color Legend inside Card */}
                <div className="shrink-0 space-y-1 pt-1 border-t border-[#e5e7eb]/70 dark:border-[#2a2a2a]/80">
                  {phase === 'listening' ? (
                    <div className="flex items-center justify-between gap-2 h-6">
                      <div className="flex items-center gap-0.5 h-4 shrink-0">
                        {micLevels.slice(0, 8).map((lvl, idx) => (
                          <span
                            key={idx}
                            className="w-1 rounded-full bg-[#ef4444] transition-transform duration-75"
                            style={{
                              height: '100%',
                              transform: `scaleY(${Math.max(0.2, Math.min(1, lvl))})`,
                            }}
                          />
                        ))}
                      </div>
                      <p dir="rtl" className="font-quran text-sm truncate text-[#374151] dark:text-[#d4d4d8]">
                        {liveTranscript || '...'}
                      </p>
                    </div>
                  ) : statusError ? (
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#dc2626] dark:text-[#f87171]">
                      <span className="truncate">{statusError}</span>
                      <button type="button" onClick={() => setStatusError(null)} className="cursor-pointer shrink-0">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : liveTranscript ? (
                    <p dir="rtl" className="font-quran text-sm text-center truncate text-[#52525b] dark:text-[#a1a1aa]">
                      {liveTranscript}
                    </p>
                  ) : null}

                  <div className="flex items-center justify-center gap-3 text-[9.5px] font-medium text-[#6b7280] dark:text-[#9ca3af] select-none">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-[3px] border border-[#16a34a] bg-[#55e6a5]/30" />
                      {t.labels.correct}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-[3px] border border-[#26c485] bg-[#55e6a5]/14" />
                      {t.labels.ayah}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-[3px] border border-[#ef4444] bg-[#ef4444]/20" />
                      {t.labels.wrong}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-[3px] border border-dashed border-[#eab308] bg-[#eab308]/18" />
                      {t.labels.skipped}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* COMPACT BOTTOM CONTROL DOCK — Small neat buttons right under the ayah (ZERO scrolling!) */}
          <div className="shrink-0 flex items-center justify-between gap-1.5 px-1">
            <button
              type="button"
              disabled={activeIndex <= 0}
              onClick={() => handleSelectAyahJump(activeIndex - 1)}
              aria-label={t.courseView.prevAyah}
              className="h-9 w-9 rounded-full border border-[#e0e2e5] dark:border-[#363636] bg-white/90 dark:bg-[#1f1f1f]/90 inline-flex items-center justify-center disabled:opacity-35 cursor-pointer shrink-0"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              type="button"
              disabled={!activeAyah || phase === 'listening'}
              onClick={() => teachAyah(activeIndex, false)}
              className="h-9 px-2.5 sm:px-3 rounded-full border border-[#9a7b3b]/60 bg-[#9a7b3b]/10 text-[#6e551e] dark:text-[#e6cb86] text-[11px] font-semibold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate max-w-[74px] sm:max-w-none">{t.courseView.replayAyah}</span>
            </button>

            {!sessionActive ? (
              <button
                type="button"
                disabled={!activeAyah || pageLoading}
                onClick={handleStartCourse}
                className="h-9 px-3 sm:px-4 rounded-full bg-[#55e6a5] hover:bg-[#1eb076] text-[#092117] text-[11.5px] font-bold inline-flex items-center gap-1 disabled:opacity-45 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                <span>{t.courseView.startSession}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopCourse}
                className="h-9 px-3 sm:px-4 rounded-full border border-[#dc2626]/50 bg-[#dc2626]/12 text-[#b91c1c] dark:text-[#fca5a5] text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Pause className="w-3.5 h-3.5 shrink-0" />
                <span>{t.courseView.stopSession}</span>
              </button>
            )}

            <button
              type="button"
              disabled={!activeAyah || phase === 'checking'}
              onClick={phase === 'listening' ? stopListening : handleImitateManualTap}
              aria-label={phase === 'listening' ? t.actions.stopRecording : t.courseView.imitateNow}
              className={`h-9 w-9 rounded-full inline-flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                phase === 'listening'
                  ? 'bg-[#ef4444] text-white animate-pulse'
                  : 'bg-[#111111] dark:bg-[#f2f2f2] text-white dark:text-[#111111]'
              }`}
            >
              {phase === 'listening' ? (
                <Square className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setHideDuringImitate((v) => !v)}
              aria-label={t.courseView.hideWordsLabel}
              className={`h-9 w-9 rounded-full border inline-flex items-center justify-center cursor-pointer shrink-0 ${
                hideDuringImitate
                  ? 'border-[#26c485] bg-[#55e6a5]/25 text-[#065f46] dark:text-[#55e6a5]'
                  : 'border-[#e0e2e5] dark:border-[#363636] bg-white/90 dark:bg-[#1f1f1f]/90 text-[#52525b] dark:text-[#a1a1aa]'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              disabled={activeIndex >= ayahs.length - 1}
              onClick={() => handleSelectAyahJump(activeIndex + 1)}
              aria-label={t.courseView.skipAyah}
              className="h-9 w-9 rounded-full border border-[#e0e2e5] dark:border-[#363636] bg-white/90 dark:bg-[#1f1f1f]/90 inline-flex items-center justify-center disabled:opacity-35 cursor-pointer shrink-0"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          {/* Slide-over Course Options Sheet (Reciter, Speed, Repeat, Threshold, Auto-Advance, Manual Check) */}
          {courseOptionsOpen && (
            <div className="absolute inset-x-0 bottom-11 z-30 rounded-2xl border border-[#e5e7eb] dark:border-[#323232] bg-white/98 dark:bg-[#1e1e1e]/98 backdrop-blur-md shadow-xl p-4 space-y-3 text-xs max-h-[75%] overflow-y-auto quiet-scroll">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-[#141414] dark:text-[#f2f2f2]">
                  {t.actions.settings}
                </span>
                <button
                  type="button"
                  onClick={() => setCourseOptionsOpen(false)}
                  className="w-7 h-7 rounded-full inline-flex items-center justify-center hover:bg-black/6 dark:hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <select
                  aria-label={t.settingsSheet.reciterLabel}
                  value={settings.reciterId}
                  onChange={(e) => onUpdateSettings({ reciterId: e.target.value as ReciterId })}
                  className="flex-1 min-w-0 h-8 rounded-lg border border-[#e0e2e5] dark:border-[#363636] bg-white dark:bg-[#242424] px-2 text-xs font-medium cursor-pointer"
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
                  className="h-8 px-2.5 rounded-lg bg-[#55e6a5] text-[#092117] text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6b7280] dark:text-[#a1a1aa]">{t.settingsSheet.speedLabel}</span>
                  <div className="flex gap-1">
                    {[0.75, 1, 1.25].map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => onUpdateSettings({ playbackRate: spd })}
                        className={`px-1.5 py-0.5 rounded border tabular-nums cursor-pointer ${
                          settings.playbackRate === spd
                            ? 'border-[#26c485] bg-[#55e6a5] text-[#092117] font-semibold'
                            : 'border-[#e0e2e5] dark:border-[#363636]'
                        }`}
                      >
                        {spd}×
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6b7280] dark:text-[#a1a1aa]">{t.courseView.repeatBeforeLabel}</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 5].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => onUpdateSettings({ ayahRepeatCount: cnt })}
                        className={`px-1.5 py-0.5 rounded border tabular-nums cursor-pointer ${
                          settings.ayahRepeatCount === cnt
                            ? 'border-[#26c485] bg-[#55e6a5] text-[#092117] font-semibold'
                            : 'border-[#e0e2e5] dark:border-[#363636]'
                        }`}
                      >
                        {cnt}×
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6b7280] dark:text-[#a1a1aa]">{t.courseView.passThresholdLabel}</span>
                  <div className="flex gap-1">
                    {[85, 90, 100].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => onUpdateSettings({ imitationPassScore: pct })}
                        className={`px-1.5 py-0.5 rounded border tabular-nums cursor-pointer ${
                          settings.imitationPassScore === pct
                            ? 'border-[#9a7b3b] bg-[#9a7b3b] text-white font-semibold'
                            : 'border-[#e0e2e5] dark:border-[#363636]'
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="font-medium text-[#141414] dark:text-[#f2f2f2]">
                  {t.courseView.autoAdvanceLabel}
                </span>
                <input
                  type="checkbox"
                  checked={settings.imitationAutoAdvance}
                  onChange={(e) => onUpdateSettings({ imitationAutoAdvance: e.target.checked })}
                  className="w-4 h-4 accent-[#26c485] cursor-pointer"
                />
              </label>

              <div className="pt-2 border-t border-[#e5e7eb] dark:border-[#2a2a2a] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setManualOpen((o) => !o)}
                  className="inline-flex items-center gap-1 text-[#4b5563] dark:text-[#c4c4c8] font-medium cursor-pointer"
                >
                  <span>{t.labels.manualInputTitle}</span>
                  {manualOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenMushafRead(currentPage)}
                  className="inline-flex items-center gap-1 text-[#128c5c] dark:text-[#55e6a5] font-medium cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t.todayView.openMedina}</span>
                </button>
              </div>

              {manualOpen && (
                <div className="space-y-1.5">
                  <textarea
                    dir="rtl"
                    rows={2}
                    value={manualText}
                    onChange={(e) => setManualText(e.target.value)}
                    placeholder={t.labels.manualTextareaPlaceholder}
                    className="w-full rounded-lg border border-[#e0e2e5] dark:border-[#363636] bg-white dark:bg-[#242424] p-2 font-quran text-base"
                  />
                  <button
                    type="button"
                    disabled={!manualText.trim()}
                    onClick={() => {
                      evaluateAyahImitation(activeIndex, manualText, 'manual');
                      setCourseOptionsOpen(false);
                    }}
                    className="w-full h-8 rounded-lg bg-[#55e6a5] text-[#092117] text-xs font-semibold cursor-pointer disabled:opacity-45"
                  >
                    {t.actions.checkText}
                  </button>
                </div>
              )}
            </div>
          )}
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
