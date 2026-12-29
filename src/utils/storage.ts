import type {
  CustomReciter,
  FeedbackSettings,
  HifzPlanState,
  Language,
  QuranFontId,
  RecitationResult,
  ReciterId,
  StoredMistakeRecord,
  ThemePreference,
  UserState,
} from '../types';
import { isValidReciterId } from '../data/reciters';

const STORAGE_KEY = 'hafiz_nur_state_v2';
const LEGACY_KEY = 'hafiz_nur_state_v1';

export const DEFAULT_SETTINGS: FeedbackSettings = {
  tajweedColors: true,
  highlightMistakeHistory: false,
  highlightSimilarPhrases: false,
  hapticAlert: true,
  soundAlert: true,
  startEndSound: true,
  connectionErrorAlert: true,
  examStrictMode: false,
  autoVoiceCorrect: false,
  recognitionEngine: 'auto',
  dailyGoalPages: 2,
  reminderEnabled: false,
  reminderTime: '06:30',
  tafsirEnabled: false,
  reciterId: 'ar.alafasy',
  playbackRate: 1,
  ayahRepeatCount: 1,
  imitationPassScore: 90,
  imitationAutoAdvance: true,
  quranFont: 'scheherazade',
  quranFontSize: 30,
};

export const DEFAULT_HIFZ_PLAN: HifzPlanState = {
  system: 'ottoman',
  currentJuz: 29,
  completedPages: [],
  lastCompletedDate: null,
};

const DEFAULT_STATE: UserState = {
  language: 'tr',
  theme: 'light',
  themePreference: 'auto',
  lastPage: 562, // Opens on Surah Al-Mulk (Page 562) matching authentic Medina Mushaf reference
  bookmarks: [1, 562, 604],
  pageProgress: {},
  history: [],
  savedMistakes: [],
  dailyCounts: {},
  settings: { ...DEFAULT_SETTINGS },
  hifzPlan: { ...DEFAULT_HIFZ_PLAN },
  customReciters: [],
};

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeStreakDays(dailyCounts: Record<string, number>): number {
  let streak = 0;
  const cursor = new Date();
  // If user hasn't practiced today yet, allow streak starting from yesterday
  const todayKey = getTodayKey(cursor);
  if (!dailyCounts[todayKey]) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (dailyCounts[getTodayKey(cursor)] && dailyCounts[getTodayKey(cursor)] > 0) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function loadUserState(): UserState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<UserState>;
    const validLang: Language =
      parsed.language === 'tr' || parsed.language === 'ug' || parsed.language === 'ar' || parsed.language === 'en'
        ? parsed.language
        : DEFAULT_STATE.language;
    const validTheme = parsed.theme === 'dark' ? 'dark' : 'light';
    const validThemePreference: ThemePreference =
      parsed.themePreference === 'light' || parsed.themePreference === 'dark' || parsed.themePreference === 'auto'
        ? parsed.themePreference
        : 'auto';
    const validPage =
      typeof parsed.lastPage === 'number' && parsed.lastPage >= 1 && parsed.lastPage <= 604
        ? Math.floor(parsed.lastPage)
        : DEFAULT_STATE.lastPage;

    const validReciter: ReciterId = isValidReciterId(parsed.settings?.reciterId)
      ? parsed.settings.reciterId
      : DEFAULT_SETTINGS.reciterId;

    const mergedSettings: FeedbackSettings = {
      tajweedColors:
        typeof parsed.settings?.tajweedColors === 'boolean'
          ? parsed.settings.tajweedColors
          : DEFAULT_SETTINGS.tajweedColors,
      highlightMistakeHistory:
        typeof parsed.settings?.highlightMistakeHistory === 'boolean'
          ? parsed.settings.highlightMistakeHistory
          : DEFAULT_SETTINGS.highlightMistakeHistory,
      highlightSimilarPhrases:
        typeof parsed.settings?.highlightSimilarPhrases === 'boolean'
          ? parsed.settings.highlightSimilarPhrases
          : DEFAULT_SETTINGS.highlightSimilarPhrases,
      hapticAlert:
        typeof parsed.settings?.hapticAlert === 'boolean'
          ? parsed.settings.hapticAlert
          : DEFAULT_SETTINGS.hapticAlert,
      soundAlert:
        typeof parsed.settings?.soundAlert === 'boolean'
          ? parsed.settings.soundAlert
          : DEFAULT_SETTINGS.soundAlert,
      startEndSound:
        typeof parsed.settings?.startEndSound === 'boolean'
          ? parsed.settings.startEndSound
          : DEFAULT_SETTINGS.startEndSound,
      connectionErrorAlert:
        typeof parsed.settings?.connectionErrorAlert === 'boolean'
          ? parsed.settings.connectionErrorAlert
          : DEFAULT_SETTINGS.connectionErrorAlert,
      examStrictMode:
        typeof parsed.settings?.examStrictMode === 'boolean'
          ? parsed.settings.examStrictMode
          : DEFAULT_SETTINGS.examStrictMode,
      autoVoiceCorrect:
        typeof parsed.settings?.autoVoiceCorrect === 'boolean'
          ? parsed.settings.autoVoiceCorrect
          : DEFAULT_SETTINGS.autoVoiceCorrect,
      recognitionEngine:
        parsed.settings?.recognitionEngine === 'offline' ? 'offline' : 'auto',
      dailyGoalPages:
        typeof parsed.settings?.dailyGoalPages === 'number' &&
        parsed.settings.dailyGoalPages >= 1 &&
        parsed.settings.dailyGoalPages <= 20
          ? Math.floor(parsed.settings.dailyGoalPages)
          : DEFAULT_SETTINGS.dailyGoalPages,
      reminderEnabled:
        typeof parsed.settings?.reminderEnabled === 'boolean'
          ? parsed.settings.reminderEnabled
          : DEFAULT_SETTINGS.reminderEnabled,
      reminderTime:
        typeof parsed.settings?.reminderTime === 'string' && /^\d{2}:\d{2}$/.test(parsed.settings.reminderTime)
          ? parsed.settings.reminderTime
          : DEFAULT_SETTINGS.reminderTime,
      tafsirEnabled:
        typeof parsed.settings?.tafsirEnabled === 'boolean'
          ? parsed.settings.tafsirEnabled
          : DEFAULT_SETTINGS.tafsirEnabled,
      reciterId: validReciter,
      playbackRate:
        parsed.settings?.playbackRate === 0.75 ||
        parsed.settings?.playbackRate === 1 ||
        parsed.settings?.playbackRate === 1.25
          ? parsed.settings.playbackRate
          : DEFAULT_SETTINGS.playbackRate,
      ayahRepeatCount:
        typeof parsed.settings?.ayahRepeatCount === 'number' &&
        [1, 2, 3, 5].includes(parsed.settings.ayahRepeatCount)
          ? parsed.settings.ayahRepeatCount
          : DEFAULT_SETTINGS.ayahRepeatCount,
      imitationPassScore:
        typeof parsed.settings?.imitationPassScore === 'number' &&
        [85, 90, 100].includes(parsed.settings.imitationPassScore)
          ? parsed.settings.imitationPassScore
          : DEFAULT_SETTINGS.imitationPassScore,
      imitationAutoAdvance:
        typeof parsed.settings?.imitationAutoAdvance === 'boolean'
          ? parsed.settings.imitationAutoAdvance
          : DEFAULT_SETTINGS.imitationAutoAdvance,
      quranFont: ((): QuranFontId => {
        const f = parsed.settings?.quranFont;
        if (f === 'amiri-quran' || f === 'scheherazade' || f === 'amiri' || f === 'noto-naskh') {
          return f;
        }
        return DEFAULT_SETTINGS.quranFont;
      })(),
      quranFontSize:
        typeof parsed.settings?.quranFontSize === 'number' &&
        parsed.settings.quranFontSize >= 22 &&
        parsed.settings.quranFontSize <= 46
          ? Math.floor(parsed.settings.quranFontSize)
          : DEFAULT_SETTINGS.quranFontSize,
    };

    const mergedPlan: HifzPlanState = {
      system: parsed.hifzPlan?.system === 'linear' ? 'linear' : 'ottoman',
      currentJuz:
        typeof parsed.hifzPlan?.currentJuz === 'number' &&
        parsed.hifzPlan.currentJuz >= 1 &&
        parsed.hifzPlan.currentJuz <= 30
          ? Math.floor(parsed.hifzPlan.currentJuz)
          : DEFAULT_HIFZ_PLAN.currentJuz,
      completedPages: Array.isArray(parsed.hifzPlan?.completedPages)
        ? Array.from(
            new Set(
              parsed.hifzPlan.completedPages.filter(
                (p) => typeof p === 'number' && p >= 1 && p <= 604,
              ),
            ),
          )
        : [],
      lastCompletedDate:
        typeof parsed.hifzPlan?.lastCompletedDate === 'string'
          ? parsed.hifzPlan.lastCompletedDate
          : null,
    };

    return {
      language: validLang,
      theme: validTheme,
      themePreference: validThemePreference,
      lastPage: validPage,
      bookmarks: Array.isArray(parsed.bookmarks)
        ? parsed.bookmarks.filter((p) => typeof p === 'number' && p >= 1 && p <= 604)
        : DEFAULT_STATE.bookmarks,
      pageProgress: parsed.pageProgress && typeof parsed.pageProgress === 'object' ? parsed.pageProgress : {},
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 60) : [],
      savedMistakes: Array.isArray(parsed.savedMistakes) ? parsed.savedMistakes.slice(0, 200) : [],
      dailyCounts: parsed.dailyCounts && typeof parsed.dailyCounts === 'object' ? parsed.dailyCounts : {},
      settings: mergedSettings,
      hifzPlan: mergedPlan,
      customReciters: Array.isArray(parsed.customReciters)
        ? (parsed.customReciters as CustomReciter[])
            .filter((r) => r && isValidReciterId(r.id) && typeof r.nameEn === 'string')
            .slice(0, 40)
        : [],
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveUserState(state: UserState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordRecitationInState(
  prev: UserState,
  result: RecitationResult,
  surahLabel: string,
): UserState {
  const existing = prev.pageProgress[result.page];
  const mistakeCount = result.wrongCount + result.skippedCount + result.extraCount;
  const updatedProgress = {
    ...prev.pageProgress,
    [result.page]: {
      page: result.page,
      attempts: (existing?.attempts ?? 0) + 1,
      bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, result.accuracy),
      lastAccuracy: result.accuracy,
      lastPracticedAt: result.timestamp,
      lastMistakeCount: mistakeCount,
    },
  };

  const newEntry = {
    id: `${result.page}-${result.timestamp}`,
    page: result.page,
    surahLabel,
    accuracy: result.accuracy,
    wrongCount: result.wrongCount,
    skippedCount: result.skippedCount,
    extraCount: result.extraCount,
    timestamp: result.timestamp,
  };

  // Merge mistakes into persistent Weak Spots journal (deduplicating same word on same page)
  const existingByKey = new Map<string, StoredMistakeRecord>();
  for (const m of prev.savedMistakes) {
    existingByKey.set(`${m.page}:${m.surahNumber}:${m.ayahNumberInSurah}:${m.wordIndex}:${m.status}`, m);
  }
  for (const m of result.mistakes) {
    const key = `${result.page}:${m.surahNumber}:${m.ayahNumberInSurah}:${m.wordIndex}:${m.status}`;
    existingByKey.set(key, {
      id: key,
      page: result.page,
      surahNumber: m.surahNumber,
      ayahNumberInSurah: m.ayahNumberInSurah,
      wordIndex: m.wordIndex,
      status: m.status,
      expectedText: m.expectedText,
      spokenText: m.spokenText,
      timestamp: result.timestamp,
      resolved: false,
    });
  }

  // Auto-resolve previously saved mistakes on words user just got right!
  for (const al of result.alignments) {
    if (al.status === 'correct') {
      for (const st of ['wrong', 'skipped'] as const) {
        const key = `${result.page}:${al.surahNumber}:${al.ayahNumberInSurah}:${al.wordIndex}:${st}`;
        const found = existingByKey.get(key);
        if (found) {
          existingByKey.set(key, { ...found, resolved: true });
        }
      }
    }
  }

  const todayKey = getTodayKey(new Date(result.timestamp));
  const updatedDaily = {
    ...prev.dailyCounts,
    [todayKey]: (prev.dailyCounts[todayKey] ?? 0) + 1,
  };

  return {
    ...prev,
    lastPage: result.page,
    pageProgress: updatedProgress,
    history: [newEntry, ...prev.history].slice(0, 60),
    savedMistakes: Array.from(existingByKey.values())
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 200),
    dailyCounts: updatedDaily,
  };
}
