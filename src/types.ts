export type Language = 'tr' | 'ug' | 'ar' | 'en';

export type AppSection = 'today' | 'mushaf' | 'course' | 'mistakes' | 'index' | 'progress';

export type CourseSubTab = 'taklit' | 'exam' | 'plan';

// Matches Medina Mushaf (1405) + adaptive + verse/translation + word-by-word
export type ViewMode = 'medina' | 'adaptive' | 'ayah' | 'word';

export type PracticeMode = 'read' | 'memorize';

// Matches screenshots: visible, blur, rounded mask blocks, blank ruled Medina lines, first letter
export type HideMode = 'none' | 'blur' | 'blocks' | 'lines' | 'first-letter';

export type RecognitionEngine = 'auto' | 'offline';

export type DefaultReciterId =
  | 'ar.alafasy'
  | 'ar.husary'
  | 'ar.minshawi'
  | 'ar.abdulbasitmurattal';

export type ReciterId = string;

export interface CustomReciter {
  id: ReciterId;
  nameTr: string;
  nameUg: string;
  nameAr: string;
  nameEn: string;
  styleNote?: string;
  bitrate: number; // e.g. 128, 64, 48, 32
  addedAt: number;
}

export type QuranFontId = 'amiri-quran' | 'scheherazade' | 'amiri' | 'noto-naskh';

export type AlignmentStatus = 'pending' | 'correct' | 'wrong' | 'skipped' | 'extra';

export interface QuranWord {
  id: string; // e.g. "2:255:3"
  globalIndex: number; // 0-based index across the page
  ayahNumberInSurah: number;
  surahNumber: number;
  wordIndex: number; // 0-based index within the ayah
  text: string; // Uthmani Arabic word
}

export interface QuranAyah {
  number: number; // global ayah number 1..6236
  numberInSurah: number;
  surahNumber: number;
  surahNameArabic: string;
  surahEnglishName: string;
  juz: number;
  hizbQuarter: number;
  page: number;
  text: string; // Uthmani text (with Bismillah separated when ayah 1 of surah != 1,9)
  hasBismillah: boolean;
  translation?: string;
  audioUrl?: string;
  words: QuranWord[];
}

export interface QuranPageSurahHeader {
  number: number;
  nameArabic: string;
  englishName: string;
  revelationType: 'Meccan' | 'Medinan';
  numberOfAyahs: number;
}

export interface QuranPageData {
  page: number;
  juz: number;
  surahs: QuranPageSurahHeader[];
  ayahs: QuranAyah[];
  totalWords: number;
  translationEdition: string | null;
  lang: Language;
  source?: 'online' | 'indexeddb' | 'bundled';
}

export interface WordAlignment {
  expectedWordId: string | null;
  expectedText: string;
  spokenText: string;
  status: AlignmentStatus;
  surahNumber: number;
  ayahNumberInSurah: number;
  wordIndex: number;
  globalIndex: number;
}

export interface MistakeItem {
  id: string;
  status: 'wrong' | 'skipped' | 'extra';
  expectedText: string;
  spokenText: string;
  surahNumber: number;
  ayahNumberInSurah: number;
  wordIndex: number;
  globalIndex: number;
  ayahContext: string;
}

export interface StoredMistakeRecord {
  id: string;
  page: number;
  surahNumber: number;
  ayahNumberInSurah: number;
  wordIndex: number;
  status: 'wrong' | 'skipped' | 'extra';
  expectedText: string;
  spokenText: string;
  timestamp: number;
  resolved: boolean;
}

export interface RecitationResult {
  page: number;
  ayahFilter?: number | null; // null means full page
  timestamp: number;
  transcript: string;
  accuracy: number;
  totalExpected: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  extraCount: number;
  alignments: WordAlignment[];
  mistakes: MistakeItem[];
  engineUsed?: 'gemini' | 'offline-speech' | 'manual';
}

export interface PageProgress {
  page: number;
  attempts: number;
  bestAccuracy: number;
  lastAccuracy: number;
  lastPracticedAt: number;
  lastMistakeCount: number;
}

export interface StoredHistoryItem {
  id: string;
  page: number;
  surahLabel: string;
  accuracy: number;
  wrongCount: number;
  skippedCount: number;
  extraCount: number;
  timestamp: number;
}

export interface HifzPlanState {
  system: 'ottoman' | 'linear';
  currentJuz: number; // 1..30
  completedPages: number[]; // memorized page numbers
  lastCompletedDate: string | null;
}

export type ThemePreference = 'auto' | 'light' | 'dark';

export interface FeedbackSettings {
  tajweedColors: boolean;
  highlightMistakeHistory: boolean;
  highlightSimilarPhrases: boolean;
  hapticAlert: boolean;
  soundAlert: boolean;
  startEndSound: boolean;
  connectionErrorAlert: boolean;
  examStrictMode: boolean;
  autoVoiceCorrect: boolean;
  recognitionEngine: RecognitionEngine;
  dailyGoalPages: number;
  reminderEnabled: boolean;
  reminderTime: string;
  tafsirEnabled: boolean;
  reciterId: ReciterId;
  playbackRate: number;
  ayahRepeatCount: number;
  imitationPassScore: number;
  imitationAutoAdvance: boolean;
  quranFont: QuranFontId;
  quranFontSize: number;
}

export interface UserState {
  language: Language;
  theme: 'light' | 'dark';
  themePreference?: ThemePreference;
  lastPage: number;
  bookmarks: number[];
  pageProgress: Record<number, PageProgress>;
  history: StoredHistoryItem[];
  savedMistakes: StoredMistakeRecord[];
  dailyCounts: Record<string, number>; // YYYY-MM-DD -> sessions count
  settings: FeedbackSettings;
  hifzPlan: HifzPlanState;
  customReciters: CustomReciter[];
}

export interface JuzMeta {
  number: number;
  arabicName: string;
  startPage: number;
  endPage: number;
  startSurah: number;
  startAyah: number;
}

export interface SurahMeta {
  number: number;
  arabicName: string;
  englishName: string;
  turkishName: string;
  uyghurName: string;
  revelationType: 'Meccan' | 'Medinan';
  numberOfAyahs: number;
  startPage: number;
}
