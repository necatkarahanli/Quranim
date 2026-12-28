// Wrapper around the browser Web Speech API (SpeechRecognition / webkitSpeechRecognition)
// Enables live Arabic word-by-word listening directly on device when offline or when selected.

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

export function isOfflineSpeechSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startOfflineArabicSpeech(handlers: {
  onTranscript: (fullTranscript: string, isFinalChunk: boolean) => void;
  onError: (code: string) => void;
  onEnd: () => void;
}): { stop: (silent?: boolean) => void } | null {
  if (!isOfflineSpeechSupported()) return null;

  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) return null;

  const rec = new Ctor();
  rec.lang = 'ar-SA';
  rec.continuous = true;
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  let finalizedText = '';
  let hasEnded = false;
  let suppressEnd = false;

  const finishOnce = () => {
    if (hasEnded) return;
    hasEnded = true;
    if (!suppressEnd) {
      handlers.onEnd();
    }
  };

  rec.onresult = (event) => {
    let interim = '';
    let gotFinal = false;
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i];
      const text = res[0]?.transcript ?? '';
      if (res.isFinal) {
        finalizedText = `${finalizedText} ${text}`.trim();
        gotFinal = true;
      } else {
        interim = `${interim} ${text}`.trim();
      }
    }
    const combined = `${finalizedText} ${interim}`.trim();
    handlers.onTranscript(combined, gotFinal);
  };

  rec.onerror = (ev) => {
    const code = ev?.error ?? 'unknown';
    if (code === 'no-speech') return; // Wait silently for speaker
    handlers.onError(code);
  };

  rec.onend = () => {
    finishOnce();
  };

  rec.start();

  return {
    stop: (silent = false) => {
      if (silent) suppressEnd = true;
      try {
        rec.stop();
      } catch {
        // Ignore stop race
      }
      // Guarantee onEnd fires promptly even if browser delays or drops SpeechRecognition.onend
      window.setTimeout(finishOnce, 180);
    },
  };
}
