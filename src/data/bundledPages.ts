import bundledRaw from './bundledRawPages.json';
import type { Language, QuranPageData, QuranPageSurahHeader } from '../types';

const STANDALONE_SIGNS_REGEX = /^[\u06D6-\u06ED\u06DE\u06E9\u0600-\u0605۝۞۩]+$/;

function stripLeadingBismillah(rawText: string, surahNumber: number, ayahNumberInSurah: number) {
  const text = rawText.replace(/^\uFEFF/, '').trim();
  if (ayahNumberInSurah !== 1 || surahNumber === 1 || surahNumber === 9) {
    return { text, hasBismillah: false };
  }
  const words = text.split(/\s+/);
  if (words.length >= 4) {
    const firstFour = words.slice(0, 4).join(' ');
    const stripped = firstFour
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا');
    if (stripped === 'بسم الله الرحمن الرحيم' || stripped === 'بسم الله الرحمان الرحيم') {
      return { text: words.slice(4).join(' ').trim() || text, hasBismillah: true };
    }
  }
  return { text, hasBismillah: true };
}

function tokenizeWords(
  text: string,
  surahNumber: number,
  ayahNumberInSurah: number,
  startGlobalIndex: number,
) {
  const rawTokens = text.split(/\s+/).filter(Boolean);
  const cleaned: string[] = [];
  for (const tok of rawTokens) {
    if (STANDALONE_SIGNS_REGEX.test(tok)) {
      if (cleaned.length > 0) cleaned[cleaned.length - 1] += ` ${tok}`;
      continue;
    }
    cleaned.push(tok);
  }
  return cleaned.map((wordText, idx) => ({
    id: `${surahNumber}:${ayahNumberInSurah}:${idx}`,
    globalIndex: startGlobalIndex + idx,
    surahNumber,
    ayahNumberInSurah,
    wordIndex: idx,
    text: wordText,
  }));
}

export function getBundledPage(page: number, lang: Language): QuranPageData | null {
  const rawMap = bundledRaw as unknown as Record<string, any[]>;
  const rawAyahs = rawMap[String(page)];
  if (!Array.isArray(rawAyahs) || rawAyahs.length === 0) return null;

  const surahMap = new Map<number, QuranPageSurahHeader>();
  let globalIdx = 0;

  const ayahs = rawAyahs.map((a) => {
    const surahNum = Number(a.surah?.number ?? 1);
    if (!surahMap.has(surahNum)) {
      surahMap.set(surahNum, {
        number: surahNum,
        nameArabic: String(a.surah?.name ?? ''),
        englishName: String(a.surah?.englishName ?? ''),
        revelationType: a.surah?.revelationType === 'Medinan' ? 'Medinan' : 'Meccan',
        numberOfAyahs: Number(a.surah?.numberOfAyahs ?? 0),
      });
    }
    const { text, hasBismillah } = stripLeadingBismillah(
      String(a.text ?? ''),
      surahNum,
      Number(a.numberInSurah ?? 1),
    );
    const words = tokenizeWords(text, surahNum, Number(a.numberInSurah ?? 1), globalIdx);
    globalIdx += words.length;

    return {
      number: Number(a.number),
      numberInSurah: Number(a.numberInSurah),
      surahNumber: surahNum,
      surahNameArabic: String(a.surah?.name ?? ''),
      surahEnglishName: String(a.surah?.englishName ?? ''),
      juz: Number(a.juz ?? 1),
      hizbQuarter: Number(a.hizbQuarter ?? 1),
      page,
      text,
      hasBismillah,
      audioUrl: `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${Number(a.number)}.mp3`,
      words,
    };
  });

  return {
    page,
    juz: ayahs[0]?.juz ?? 1,
    surahs: Array.from(surahMap.values()),
    ayahs,
    totalWords: globalIdx,
    translationEdition: null,
    lang,
    source: 'bundled',
  };
}
