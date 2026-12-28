// Lightweight, 100% offline client-side Tajweed rule highlighter for Uthmani Quran script.
// Classifies letters/diacritics into Medina Tajweed color groups:
// - qalqalah (teal-blue): ق ط ب ج د with sukun
// - ghunnah (emerald green): نّ / مّ mushaddad, or noon/meem followed by ikhfa/idgham cues
// - madd (burnt orange): maddah sign (ٓ) or dagger alef (ٰ)
// - silent (soft slate gray): alef wasla (ٱ) or silent vowel-less lam/alef markers

export type TajweedRule = 'none' | 'qalqalah' | 'ghunnah' | 'madd' | 'silent';

export interface TajweedSegment {
  text: string;
  rule: TajweedRule;
}

const QALQALAH_LETTERS = new Set(['ق', 'ط', 'ب', 'ج', 'د']);
const SUKUN_MARKS = new Set(['\u0652', '\u06E1']); // sukun & small high dotless head of khah
const SHADDA = '\u0651';
const MADDAH = '\u0653';
const DAGGER_ALEF = '\u0670';
const ALEF_WASLA = 'ٱ';
const DIACRITIC_REGEX = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/;

export function segmentWordTajweed(word: string): TajweedSegment[] {
  const chars = Array.from(word);
  const clusters: { base: string; marks: string }[] = [];

  for (const ch of chars) {
    if (DIACRITIC_REGEX.test(ch) && clusters.length > 0) {
      clusters[clusters.length - 1].marks += ch;
    } else {
      clusters.push({ base: ch, marks: '' });
    }
  }

  const segments: TajweedSegment[] = [];

  for (let i = 0; i < clusters.length; i++) {
    const c = clusters[i];
    const text = c.base + c.marks;
    let rule: TajweedRule = 'none';

    if (c.marks.includes(MADDAH) || c.marks.includes(DAGGER_ALEF)) {
      rule = 'madd';
    } else if (c.base === ALEF_WASLA && i > 0) {
      rule = 'silent';
    } else if ((c.base === 'ن' || c.base === 'م') && c.marks.includes(SHADDA)) {
      rule = 'ghunnah';
    } else if (
      QALQALAH_LETTERS.has(c.base) &&
      Array.from(c.marks).some((m) => SUKUN_MARKS.has(m))
    ) {
      rule = 'qalqalah';
    } else if (
      (c.base === 'ن' && Array.from(c.marks).some((m) => SUKUN_MARKS.has(m))) ||
      (c.base === 'ن' && c.marks === '')
    ) {
      // Noon sakinah / bare noon (Ikhfa / Idgham / Iqlab indicator)
      const next = clusters[i + 1]?.base;
      if (next && 'يرملونبتثجدذزسشصضطظفقك'.includes(next)) {
        rule = 'ghunnah';
      }
    }

    const prev = segments[segments.length - 1];
    if (prev && prev.rule === rule) {
      prev.text += text;
    } else {
      segments.push({ text, rule });
    }
  }

  return segments;
}

export function getWordTajweedRule(word: string): TajweedRule {
  const segments = segmentWordTajweed(word);
  // Return a single dominant rule for the whole word so the Arabic text stays
  // in ONE unbroken text run and never breaks cursive joining/ligatures.
  if (segments.some((s) => s.rule === 'madd')) return 'madd';
  if (segments.some((s) => s.rule === 'qalqalah')) return 'qalqalah';
  if (segments.some((s) => s.rule === 'ghunnah')) return 'ghunnah';
  return 'none';
}

export function getTajweedClassName(rule: TajweedRule): string {
  switch (rule) {
    case 'qalqalah':
      return 'text-[#0b5a8a] dark:text-[#6bc5f8]';
    case 'ghunnah':
      return 'text-[#0e623f] dark:text-[#5ce0a8]';
    case 'madd':
      return 'text-[#9e3f0f] dark:text-[#fca86d]';
    case 'silent':
      return 'text-[#73807c] dark:text-[#8ea19a]';
    default:
      return '';
  }
}
