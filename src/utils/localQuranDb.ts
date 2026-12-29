import { JUZ_LIST, SURAH_LIST, getJuzForPage, getSurahMeta } from '../data/quranIndex';
import type {
  Language,
  QuranAyah,
  QuranPageData,
  QuranPageSurahHeader,
  QuranWord,
} from '../types';

interface RawLineSegment {
  l: number;
  t: string;
  f?: string[];
  g?: (string | null)[];
}

// [suraIdx0, ayaSlot, pageNum, lineSegments[]]
type RawEntry = [number, number, number, RawLineSegment[]];

interface RawJuzFile {
  j: number;
  d: RawEntry[];
  L?: unknown;
}

const LOCAL_DB_BASE = '/quran-madina/assets/db/v2/Madina-1405H';

const TRANSLATION_EDITIONS: Record<Exclude<Language, 'ar'>, string> = {
  tr: 'tr.diyanet',
  ug: 'ug.saleh',
  en: 'en.sahih',
};

// Precompute cumulative ayah offsets for O(1) global ayah numbering (1..6236)
const SURAH_GLOBAL_OFFSET: number[] = (() => {
  const offsets: number[] = [0];
  let acc = 0;
  for (const s of SURAH_LIST) {
    offsets.push(acc);
    acc += s.numberOfAyahs;
  }
  return offsets;
})();

const juzMemoryCache = new Map<number, RawJuzFile>();
const juzInFlight = new Map<number, Promise<RawJuzFile | null>>();

function getGlobalAyahNumber(surahNumber: number, numberInSurah: number): number {
  const base = SURAH_GLOBAL_OFFSET[surahNumber] ?? 0;
  return base + numberInSurah;
}

// Clean decorative end-of-ayah markers (۝١) and rub/sajda symbols when building alignable words
function cleanArabicLineForWords(text: string): string {
  return text
    .replace(/\u06DD[\u0660-\u0669\u06F0-\u06F90-9]*/g, ' ')
    .replace(/[\u06DE\u06E9]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getCandidateJuzNumbers(page: number): number[] {
  const primary = getJuzForPage(page).number;
  const set = new Set<number>([primary]);
  const meta = JUZ_LIST[primary - 1];
  if (meta) {
    // Handle the 5 Medina Mushaf pages where two Juz files overlap (62, 121, 201, 341, 502)
    if (page <= meta.startPage + 1 && primary > 1) set.add(primary - 1);
    if (page >= meta.endPage - 1 && primary < 30) set.add(primary + 1);
  }
  return Array.from(set).sort((a, b) => a - b);
}

async function loadJuzFile(juzNumber: number): Promise<RawJuzFile | null> {
  if (juzNumber < 1 || juzNumber > 30) return null;
  const cached = juzMemoryCache.get(juzNumber);
  if (cached) return cached;

  const inflight = juzInFlight.get(juzNumber);
  if (inflight) return inflight;

  const padded = String(juzNumber).padStart(2, '0');
  const promise = fetch(`${LOCAL_DB_BASE}/juz-${padded}.json`)
    .then(async (res) => {
      if (!res.ok) return null;
      const data = (await res.json()) as RawJuzFile;
      if (!data || !Array.isArray(data.d)) return null;
      juzMemoryCache.set(juzNumber, data);
      return data;
    })
    .catch(() => null)
    .finally(() => {
      juzInFlight.delete(juzNumber);
    });

  juzInFlight.set(juzNumber, promise);
  return promise;
}

/**
 * Loads ANY of the 604 Medina Mushaf (1405H) pages directly from the bundled local JSON files
 * inside the app / APK — zero backend server and zero internet connection required!
 */
export async function loadLocalQuranPage(
  page: number,
  lang: Language,
): Promise<QuranPageData | null> {
  const clamped = Math.max(1, Math.min(604, Math.floor(page)));
  const juzCandidates = getCandidateJuzNumbers(clamped);
  const loadedFiles = await Promise.all(juzCandidates.map((j) => loadJuzFile(j)));

  const seenKeys = new Set<string>();
  const rawEntries: RawEntry[] = [];

  for (const file of loadedFiles) {
    if (!file) continue;
    for (const entry of file.d) {
      const [suraIdx0, ayaSlot, entryPage] = entry;
      if (entryPage !== clamped || ayaSlot < 2) continue;
      const key = `${suraIdx0}:${ayaSlot}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      rawEntries.push(entry);
    }
  }

  if (rawEntries.length === 0) return null;

  // Sort strictly by surah and ayah order
  rawEntries.sort((a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));

  const surahMap = new Map<number, QuranPageSurahHeader>();
  const ayahs: QuranAyah[] = [];
  let globalWordIndex = 0;
  const pageJuz = getJuzForPage(clamped).number;

  for (const entry of rawEntries) {
    const [suraIdx0, ayaSlot, , segments] = entry;
    const surahNumber = suraIdx0 + 1;
    const numberInSurah = ayaSlot - 1;
    const surahMeta = getSurahMeta(surahNumber);
    if (!surahMeta) continue;

    if (!surahMap.has(surahNumber)) {
      surahMap.set(surahNumber, {
        number: surahMeta.number,
        nameArabic: surahMeta.arabicName,
        englishName: surahMeta.englishName,
        revelationType: surahMeta.revelationType,
        numberOfAyahs: surahMeta.numberOfAyahs,
      });
    }

    const combinedText = cleanArabicLineForWords(
      (segments || []).map((seg) => seg.t || '').join(' '),
    );
    const tokens = combinedText ? combinedText.split(' ').filter(Boolean) : [];
    const globalAyahNumber = getGlobalAyahNumber(surahNumber, numberInSurah);

    const words: QuranWord[] = tokens.map((wordText, wi) => ({
      id: `${surahNumber}:${numberInSurah}:${wi}`,
      globalIndex: globalWordIndex++,
      ayahNumberInSurah: numberInSurah,
      surahNumber,
      wordIndex: wi,
      text: wordText,
    }));

    ayahs.push({
      number: globalAyahNumber,
      numberInSurah,
      surahNumber,
      surahNameArabic: surahMeta.arabicName,
      surahEnglishName: surahMeta.englishName,
      juz: pageJuz,
      hizbQuarter: 1,
      page: clamped,
      text: combinedText,
      hasBismillah: numberInSurah === 1 && surahNumber !== 1 && surahNumber !== 9,
      words,
    });
  }

  return {
    page: clamped,
    juz: pageJuz,
    surahs: Array.from(surahMap.values()),
    ayahs,
    totalWords: globalWordIndex,
    translationEdition: null,
    lang,
    source: 'bundled',
  };
}

/**
 * Optionally fetches translations directly from public CORS-enabled api.alquran.cloud
 * (works inside standalone APK with zero private backend server).
 */
export async function fetchTranslationOnline(
  page: number,
  lang: Language,
): Promise<{ edition: string; byGlobalAyah: Record<number, string> } | null> {
  if (lang === 'ar') return null;
  const edition = TRANSLATION_EDITIONS[lang];
  if (!edition) return null;

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`https://api.alquran.cloud/v1/page/${page}/${edition}`, {
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: { ayahs?: { number?: number; text?: string }[] };
    };
    const ayahs = json?.data?.ayahs;
    if (!Array.isArray(ayahs) || ayahs.length === 0) return null;

    const byGlobalAyah: Record<number, string> = {};
    for (const a of ayahs) {
      if (typeof a?.number === 'number' && typeof a?.text === 'string' && a.text.trim()) {
        byGlobalAyah[a.number] = a.text.trim();
      }
    }
    return { edition, byGlobalAyah };
  } catch {
    return null;
  }
}

export function attachTranslationsToPage(
  pageData: QuranPageData,
  translation: { edition: string; byGlobalAyah: Record<number, string> },
  lang: Language,
): QuranPageData {
  return {
    ...pageData,
    lang,
    translationEdition: translation.edition,
    ayahs: pageData.ayahs.map((a) => ({
      ...a,
      translation: translation.byGlobalAyah[a.number] ?? a.translation,
    })),
  };
}
