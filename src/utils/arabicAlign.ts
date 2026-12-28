import type { MistakeItem, QuranAyah, QuranWord, RecitationResult, WordAlignment } from '../types';

// Normalize Uthmani / Standard Arabic for resilient word-by-word comparison
export function normalizeArabicWord(raw: string): string {
  let s = raw
    // Remove BOM and zero-width marks
    .replace(/[\u200B-\u200F\uFEFF]/g, '')
    // Replace dagger alif (superscript alef) with plain alef where medial
    .replace(/\u0670/g, 'ا')
    // Remove standard Arabic diacritics, tanwin, shadda, sukun, and Quranic stop marks
    .replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u06DE\u06E9\u0600-\u0605]/g, '')
    // Remove tatweel
    .replace(/\u0640/g, '')
    // Remove punctuation and verse ornaments
    .replace(/[^\u0621-\u063A\u0641-\u064A\u066E-\u0671\u0672-\u06D3]/g, '')
    // Normalize alef variants (including alef wasla ٱ)
    .replace(/[أإآٱٲٳ]/g, 'ا')
    // Normalize yaa / alef maqsura
    .replace(/[ىيئ]/g, 'ي')
    // Normalize waw hamza
    .replace(/ؤ/g, 'و')
    // Normalize ta marbuta -> ha for forgiving ending comparison
    .replace(/ة/g, 'ه');

  // Common Uthmani <-> Imla'i canonicalizations
  const uthmaniAliases: Record<string, string> = {
    الرحمن: 'الرحمن',
    الرحمان: 'الرحمن',
    الصلوه: 'الصلاه',
    الزكوه: 'الزكاه',
    الحيوه: 'الحياة',
    الحياه: 'الحياة',
    الغدوه: 'الغداه',
    مشكوه: 'مشكاه',
    نجوه: 'نجاه',
    منوه: 'مناه',
    سموت: 'سماوات',
    السموت: 'السماوات',
    اولئك: 'اولائك',
    اوليك: 'اولائك',
    هولاء: 'هاولاء',
    هاولاء: 'هاولاء',
    يايها: 'ياايها',
    ياايها: 'ياايها',
    ذالك: 'ذلك',
    هكذا: 'هكذا',
    لكن: 'لاكن',
    لاكن: 'لاكن',
    اله: 'الاه',
    الاه: 'الاه',
    ابرهيم: 'ابراهيم',
    اسمعيل: 'اسماعيل',
    اسحق: 'اسحاق',
    سليمن: 'سليمان',
    هرون: 'هارون',
    ملئكه: 'ملائكه',
    ملايكه: 'ملائكه',
    العلـمين: 'العالمين',
    العلمين: 'العالمين',
    ملـك: 'مالك',
    ملك: 'ملك',
    انساان: 'انسان',
    شيء: 'شي',
    شي: 'شي',
  };

  if (uthmaniAliases[s]) {
    return uthmaniAliases[s];
  }

  return s.trim();
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

function wordSimilarity(normA: string, normB: string): number {
  if (!normA && !normB) return 1;
  if (!normA || !normB) return 0;
  if (normA === normB) return 1;

  // Handle common Uthmani dropped dagger-alef (e.g., العالمين vs العلمين, مالك vs ملك, قالوا vs قلوا)
  const strippedA = normA.replace(/ا/g, '');
  const strippedB = normB.replace(/ا/g, '');
  if (strippedA.length >= 2 && strippedA === strippedB) {
    return 0.92;
  }

  const dist = levenshtein(normA, normB);
  const maxLen = Math.max(normA.length, normB.length);
  return 1 - dist / maxLen;
}

function isExactOrAcceptedMatch(expectedNorm: string, spokenNorm: string): boolean {
  if (!expectedNorm || !spokenNorm) return false;
  if (expectedNorm === spokenNorm) return true;
  // Accept dagger-alef difference only if consonant skeleton matches cleanly
  const eNoA = expectedNorm.replace(/ا/g, '');
  const sNoA = spokenNorm.replace(/ا/g, '');
  if (eNoA.length >= 3 && eNoA === sNoA && Math.abs(expectedNorm.length - spokenNorm.length) <= 1) {
    return true;
  }
  // Accept single minor hamza/alef-maqsura normalization difference on long words (>= 6 chars)
  if (expectedNorm.length >= 6 && wordSimilarity(expectedNorm, spokenNorm) >= 0.86) {
    return true;
  }
  return false;
}

// Strip optional Isti'adha ("أعوذ بالله من الشيطان الرجيم") from start of spoken recitation
function stripLeadingTaawudh(tokens: string[]): string[] {
  const norms = tokens.map(normalizeArabicWord);
  if (norms.length >= 5) {
    if (norms[0].startsWith('اعوذ') && norms[1].includes('الله')) {
      return tokens.slice(5);
    }
  }
  return tokens;
}

// Strip optional leading Bismillah from spoken recitation ONLY if the expected text doesn't start with Bismillah
function stripOptionalBismillah(spokenTokens: string[], expectedWords: QuranWord[]): string[] {
  if (spokenTokens.length < 4 || expectedWords.length === 0) return spokenTokens;
  const firstExpectedNorm = normalizeArabicWord(expectedWords[0].text);
  if (firstExpectedNorm === 'بسم') return spokenTokens;

  const firstFour = spokenTokens.slice(0, 4).map(normalizeArabicWord);
  if (
    firstFour[0] === 'بسم' &&
    firstFour[1].includes('الله') &&
    firstFour[2].startsWith('الرحم') &&
    firstFour[3].startsWith('الرحيم')
  ) {
    return spokenTokens.slice(4);
  }
  return spokenTokens;
}

export function getFirstLetterHint(arabicWord: string): string {
  const stripped = arabicWord
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .trim();
  if (!stripped) return '';
  return `${stripped[0]}…`;
}

export function alignRecitation(
  page: number,
  expectedAyahs: QuranAyah[],
  rawTranscript: string,
  ayahFilter: number | null = null,
): RecitationResult {
  const targetAyahs =
    ayahFilter !== null
      ? expectedAyahs.filter((a) => a.number === ayahFilter)
      : expectedAyahs;

  const expectedWords: QuranWord[] = [];
  const ayahTextMap = new Map<string, string>();
  for (const ayah of targetAyahs) {
    ayahTextMap.set(`${ayah.surahNumber}:${ayah.numberInSurah}`, ayah.text);
    for (const w of ayah.words) {
      expectedWords.push(w);
    }
  }

  // Split transcript into clean Arabic tokens
  let spokenTokens = rawTranscript
    .replace(/[\u060C\u061B\u061F.,!?;:()\[\]{}"'«»“”]/g, ' ')
    .split(/\s+/)
    .filter((t) => normalizeArabicWord(t).length > 0);

  spokenTokens = stripLeadingTaawudh(spokenTokens);
  spokenTokens = stripOptionalBismillah(spokenTokens, expectedWords);

  const m = expectedWords.length;
  const n = spokenTokens.length;

  const expNorms = expectedWords.map((w) => normalizeArabicWord(w.text));
  const spkNorms = spokenTokens.map((t) => normalizeArabicWord(t));

  // Needleman-Wunsch DP alignment
  const GAP_SKIP = -2;
  const GAP_EXTRA = -2;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  const trace: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  // 1 = diag (match/sub), 2 = up (skip expected), 3 = left (extra spoken)

  for (let i = 1; i <= m; i++) {
    dp[i][0] = i * GAP_SKIP;
    trace[i][0] = 2;
  }
  for (let j = 1; j <= n; j++) {
    dp[0][j] = j * GAP_EXTRA;
    trace[0][j] = 3;
  }

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const matched = isExactOrAcceptedMatch(expNorms[i - 1], spkNorms[j - 1]);
      const sim = matched ? 1 : wordSimilarity(expNorms[i - 1], spkNorms[j - 1]);
      const diagScore = dp[i - 1][j - 1] + (matched ? 4 : sim >= 0.45 ? 0.5 : -1.8);
      const upScore = dp[i - 1][j] + GAP_SKIP;
      const leftScore = dp[i][j - 1] + GAP_EXTRA;

      if (diagScore >= upScore && diagScore >= leftScore) {
        dp[i][j] = diagScore;
        trace[i][j] = 1;
      } else if (upScore >= leftScore) {
        dp[i][j] = upScore;
        trace[i][j] = 2;
      } else {
        dp[i][j] = leftScore;
        trace[i][j] = 3;
      }
    }
  }

  // Backtrack alignment
  const alignmentsRev: WordAlignment[] = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    const dir = i === 0 ? 3 : j === 0 ? 2 : trace[i][j];
    if (dir === 1) {
      const ew = expectedWords[i - 1];
      const st = spokenTokens[j - 1];
      const isCorrect = isExactOrAcceptedMatch(expNorms[i - 1], spkNorms[j - 1]);
      alignmentsRev.push({
        expectedWordId: ew.id,
        expectedText: ew.text,
        spokenText: st,
        status: isCorrect ? 'correct' : 'wrong',
        surahNumber: ew.surahNumber,
        ayahNumberInSurah: ew.ayahNumberInSurah,
        wordIndex: ew.wordIndex,
        globalIndex: ew.globalIndex,
      });
      i--;
      j--;
    } else if (dir === 2) {
      const ew = expectedWords[i - 1];
      alignmentsRev.push({
        expectedWordId: ew.id,
        expectedText: ew.text,
        spokenText: '',
        status: 'skipped',
        surahNumber: ew.surahNumber,
        ayahNumberInSurah: ew.ayahNumberInSurah,
        wordIndex: ew.wordIndex,
        globalIndex: ew.globalIndex,
      });
      i--;
    } else {
      const st = spokenTokens[j - 1];
      const refWord = expectedWords[Math.min(i, Math.max(0, m - 1))];
      alignmentsRev.push({
        expectedWordId: null,
        expectedText: '',
        spokenText: st,
        status: 'extra',
        surahNumber: refWord?.surahNumber ?? 1,
        ayahNumberInSurah: refWord?.ayahNumberInSurah ?? 1,
        wordIndex: refWord?.wordIndex ?? 0,
        globalIndex: refWord?.globalIndex ?? 0,
      });
      j--;
    }
  }

  const alignments = alignmentsRev.reverse();

  let correctCount = 0;
  let wrongCount = 0;
  let skippedCount = 0;
  let extraCount = 0;
  const mistakes: MistakeItem[] = [];

  alignments.forEach((al, idx) => {
    if (al.status === 'correct') {
      correctCount++;
    } else if (al.status === 'wrong') {
      wrongCount++;
      mistakes.push({
        id: `m-${idx}-${al.expectedWordId ?? 'w'}`,
        status: 'wrong',
        expectedText: al.expectedText,
        spokenText: al.spokenText,
        surahNumber: al.surahNumber,
        ayahNumberInSurah: al.ayahNumberInSurah,
        wordIndex: al.wordIndex,
        globalIndex: al.globalIndex,
        ayahContext: ayahTextMap.get(`${al.surahNumber}:${al.ayahNumberInSurah}`) ?? al.expectedText,
      });
    } else if (al.status === 'skipped') {
      skippedCount++;
      mistakes.push({
        id: `m-${idx}-${al.expectedWordId ?? 's'}`,
        status: 'skipped',
        expectedText: al.expectedText,
        spokenText: '',
        surahNumber: al.surahNumber,
        ayahNumberInSurah: al.ayahNumberInSurah,
        wordIndex: al.wordIndex,
        globalIndex: al.globalIndex,
        ayahContext: ayahTextMap.get(`${al.surahNumber}:${al.ayahNumberInSurah}`) ?? al.expectedText,
      });
    } else if (al.status === 'extra') {
      extraCount++;
      mistakes.push({
        id: `m-${idx}-extra`,
        status: 'extra',
        expectedText: '',
        spokenText: al.spokenText,
        surahNumber: al.surahNumber,
        ayahNumberInSurah: al.ayahNumberInSurah,
        wordIndex: al.wordIndex,
        globalIndex: al.globalIndex,
        ayahContext: ayahTextMap.get(`${al.surahNumber}:${al.ayahNumberInSurah}`) ?? '',
      });
    }
  });

  const totalExpected = m;
  const accuracy =
    totalExpected > 0
      ? Math.max(0, Math.round((correctCount / totalExpected) * 100))
      : 0;

  return {
    page,
    ayahFilter,
    timestamp: Date.now(),
    transcript: rawTranscript.trim(),
    accuracy,
    totalExpected,
    correctCount,
    wrongCount,
    skippedCount,
    extraCount,
    alignments,
    mistakes,
  };
}
