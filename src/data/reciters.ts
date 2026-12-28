import type { CustomReciter, Language, ReciterId } from '../types';

export interface ReciterMeta {
  id: ReciterId;
  nameTr: string;
  nameUg: string;
  nameAr: string;
  nameEn: string;
  styleNoteTr: string;
  styleNoteUg: string;
  styleNoteAr: string;
  styleNoteEn: string;
  bitrate: number;
  isDefault?: boolean;
}

// 4 built-in default reciters shown immediately in selectors (verified live bitrates!)
export const RECITERS: ReciterMeta[] = [
  {
    id: 'ar.alafasy',
    nameTr: 'Mişârî el-Afâsî',
    nameUg: 'مىشارى ئەل-ئەفاسى',
    nameAr: 'مشاري العفاسي',
    nameEn: 'Mishary Alafasy',
    styleNoteTr: 'Akıcı · Varsayılan',
    styleNoteUg: 'راۋان · ئەسلى',
    styleNoteAr: 'متقن · الافتراضي',
    styleNoteEn: 'Clear · Default',
    bitrate: 128,
    isDefault: true,
  },
  {
    id: 'ar.husary',
    nameTr: 'Mahmud el-Husarî',
    nameUg: 'مەھمۇد ئەل-ھۇسەرى',
    nameAr: 'محمود خليل الحصري',
    nameEn: 'Mahmoud Al-Husary',
    styleNoteTr: 'Ağır / Talim (Taklit için en iyisi)',
    styleNoteUg: 'ئاستا / تەلىم (تەقلىدكە ئەڭ ياخشى)',
    styleNoteAr: 'ترتيل بطيء (ممتاز للتلقين)',
    styleNoteEn: 'Slow / Teaching (Best for Repeat)',
    bitrate: 128,
    isDefault: true,
  },
  {
    id: 'ar.minshawi',
    nameTr: 'Muhammed el-Minşâvî',
    nameUg: 'مۇھەممەد ئەل-مىنشاۋى',
    nameAr: 'محمد صديق المنشاوي',
    nameEn: 'Muhammad Al-Minshawi',
    styleNoteTr: 'Huşulu klasik tilavet',
    styleNoteUg: 'خۇشۇلۇق كلاسسىك قىرائەت',
    styleNoteAr: 'تلاوة خاشعة كلاسيكية',
    styleNoteEn: 'Classic reflective recitation',
    bitrate: 128,
    isDefault: true,
  },
  {
    id: 'ar.abdulbasitmurattal',
    nameTr: 'Abdülbasit Abdüssamed',
    nameUg: 'ئابدۇلباسىت ئابدۇسسەمەد',
    nameAr: 'عبد الباسط عبد الصمد',
    nameEn: 'Abdul Basit (Murattal)',
    styleNoteTr: 'Net mahreç · Murattal',
    styleNoteUg: 'ئېنىق مەخرەج · مۇرەتتەل',
    styleNoteAr: 'مخارج واضحة · مرتل',
    styleNoteEn: 'Crisp articulation · Murattal',
    bitrate: 64, // Verified live CDN bitrate (128 returns 404!)
    isDefault: true,
  },
];

// Rich verified catalog of additional Quran reciters available via "+ Ekle"
export const EXTRA_RECITERS_CATALOG: ReciterMeta[] = [
  {
    id: 'ar.abdurrahmaansudais',
    nameTr: 'Abdurrahman es-Südeys',
    nameUg: 'ئابدۇررەھمان ئەس-سۇدەيس',
    nameAr: 'عبد الرحمن السديس',
    nameEn: 'Abdurrahman As-Sudais',
    styleNoteTr: 'Mescid-i Haram · Hızlı ve akıcı',
    styleNoteUg: 'ھەرەم مەسچىتى · راۋان',
    styleNoteAr: 'المسجد الحرام · مرتل',
    styleNoteEn: 'Masjid al-Haram · Murattal',
    bitrate: 64,
  },
  {
    id: 'ar.saoodshuraym',
    nameTr: 'Suud eş-Şureym',
    nameUg: 'سۇئۇد ئەش-شۇرەيم',
    nameAr: 'سعود الشريم',
    nameEn: 'Saud Ash-Shuraym',
    styleNoteTr: 'Mescid-i Haram · Berrak tilavet',
    styleNoteUg: 'ھەرەم مەسچىتى · سۈزۈك',
    styleNoteAr: 'المسجد الحرام · واضح',
    styleNoteEn: 'Masjid al-Haram · Clear',
    bitrate: 64,
  },
  {
    id: 'ar.mahermuaiqly',
    nameTr: 'Mahir el-Muayklî',
    nameUg: 'ماھىر ئەل-مۇئەيقلى',
    nameAr: 'ماهر المعيقلي',
    nameEn: 'Maher Al-Muaiqly',
    styleNoteTr: 'Huzurlu ve dengeli okuyuş',
    styleNoteUg: 'تېنىچ ۋە تەڭپۇڭ قىرائەت',
    styleNoteAr: 'تلاوة هادئة ومتزنة',
    styleNoteEn: 'Calm & balanced Murattal',
    bitrate: 128,
  },
  {
    id: 'ar.shaatree',
    nameTr: 'Ebu Bekir eş-Şâtırî',
    nameUg: 'ئەبۇ بەكرى ئەش-شاتىرى',
    nameAr: 'أبو بكر الشاطري',
    nameEn: 'Abu Bakr Ash-Shatri',
    styleNoteTr: 'Duygulu ve net kıraat',
    styleNoteUg: 'تەسىرلىك ۋە ئېنىق',
    styleNoteAr: 'تلاوة خاشعة وواضحة',
    styleNoteEn: 'Warm & expressive',
    bitrate: 128,
  },
  {
    id: 'ar.hudhaify',
    nameTr: 'Ali el-Huzeyfî',
    nameUg: 'ئەلى ئەل-ھۇزەيفى',
    nameAr: 'علي بن عبد الرحمن الحذيفي',
    nameEn: 'Ali Al-Hudhaify',
    styleNoteTr: 'Mescid-i Nebevî · Talim için ideal',
    styleNoteUg: 'مەسجىدۇن نەبەۋى · تەلىم ئۈچۈن',
    styleNoteAr: 'المسجد النبوي · متقن للحفظ',
    styleNoteEn: 'Masjid an-Nabawi · Great for Hifz',
    bitrate: 128,
  },
  {
    id: 'ar.ahmedajamy',
    nameTr: 'Ahmed bin Ali el-Acemî',
    nameUg: 'ئەھمەد ئىبنى ئەلى ئەل-ئەجەمى',
    nameAr: 'أحمد بن علي العجمي',
    nameEn: 'Ahmed Al-Ajamy',
    styleNoteTr: 'Güçlü ve etkileyici ton',
    styleNoteUg: 'كۈچلۈك ۋە تەسىرلىك',
    styleNoteAr: 'صوت قوي ومؤثر',
    styleNoteEn: 'Rich & resonant voice',
    bitrate: 128,
  },
  {
    id: 'ar.husarymujawwad',
    nameTr: 'Mahmud el-Husarî (Mücevved)',
    nameUg: 'مەھمۇد ئەل-ھۇسەرى (مۇجەۋۋەد)',
    nameAr: 'محمود خليل الحصري (المجود)',
    nameEn: 'Al-Husary (Mujawwad)',
    styleNoteTr: 'Ağır tecvidli · Ezber pekiştirme',
    styleNoteUg: 'ئاستا تەجۋىدلىك · مۇجەۋۋەد',
    styleNoteAr: 'مجود بطيء للتعلم',
    styleNoteEn: 'Slow Mujawwad · Tajweed study',
    bitrate: 128,
  },
  {
    id: 'ar.minshawimujawwad',
    nameTr: 'Muhammed el-Minşâvî (Mücevved)',
    nameUg: 'مۇھەممەد ئەل-مىنشاۋى (مۇجەۋۋەد)',
    nameAr: 'محمد صديق المنشاوي (المجود)',
    nameEn: 'Al-Minshawi (Mujawwad)',
    styleNoteTr: 'Klasik Mısır mücevvedi',
    styleNoteUg: 'كلاسسىك مىسىر مۇجەۋۋىدى',
    styleNoteAr: 'مجود كلاسيكي مصري',
    styleNoteEn: 'Classic Egyptian Mujawwad',
    bitrate: 64,
  },
  {
    id: 'ar.abdulsamad',
    nameTr: 'Abdülbasit Abdüssamed (Mücevved)',
    nameUg: 'ئابدۇلباسىت ئابدۇسسەمەد (مۇجەۋۋەد)',
    nameAr: 'عبد الباسط عبد الصمد (المجود)',
    nameEn: 'Abdul Samad (Mujawwad)',
    styleNoteTr: 'Meşhur klasik Mısır üslubu',
    styleNoteUg: 'مەشھۇر كلاسسىك مۇجەۋۋەد',
    styleNoteAr: 'أسلوب مصري كلاسيكي',
    styleNoteEn: 'Renowned Egyptian Mujawwad',
    bitrate: 64,
  },
  {
    id: 'ar.muhammadayyoub',
    nameTr: 'Muhammed Eyyûb',
    nameUg: 'مۇھەممەد ئەييۇب',
    nameAr: 'محمد أيوب',
    nameEn: 'Muhammad Ayyoub',
    styleNoteTr: 'Mescid-i Nebevî · Hicaz makamı',
    styleNoteUg: 'مەسجىدۇن نەبەۋى · ھىجاز',
    styleNoteAr: 'المسجد النبوي · مقام حجازي',
    styleNoteEn: 'Masjid an-Nabawi · Hijazi tone',
    bitrate: 128,
  },
  {
    id: 'ar.muhammadjibreel',
    nameTr: 'Muhammed Cibrîl',
    nameUg: 'مۇھەممەد جىبرىل',
    nameAr: 'محمد جبريل',
    nameEn: 'Muhammad Jibreel',
    styleNoteTr: 'Canlı ve derin kıraat',
    styleNoteUg: 'جانلىق ۋە چوڭقۇر قىرائەت',
    styleNoteAr: 'تلاوة مؤثرة وعميقة',
    styleNoteEn: 'Deep & vibrant recitation',
    bitrate: 128,
  },
  {
    id: 'ar.hanirifai',
    nameTr: 'Hânî er-Rifâî',
    nameUg: 'ھانى ئەر-رىفائى',
    nameAr: 'هاني الرفاعي',
    nameEn: 'Hani Ar-Rifai',
    styleNoteTr: 'Yumuşak ve sakin tilavet',
    styleNoteUg: 'يۇمشاق ۋە سىلىق',
    styleNoteAr: 'صوت ناعم وخاشع',
    styleNoteEn: 'Gentle & serene',
    bitrate: 64,
  },
  {
    id: 'ar.abdullahbasfar',
    nameTr: 'Abdullah Basfar',
    nameUg: 'ئابدۇللاھ باسفار',
    nameAr: 'عبد الله بصفر',
    nameEn: 'Abdullah Basfar',
    styleNoteTr: 'Sade ve anlaşılır okuyuş',
    styleNoteUg: 'ساددە ۋە ئېنىق',
    styleNoteAr: 'تلاوة هادئة وواضحة',
    styleNoteEn: 'Simple & clear Murattal',
    bitrate: 64,
  },
  {
    id: 'ar.aymanswoaid',
    nameTr: 'Eymen Rüşdî Süveyd',
    nameUg: 'ئەيمەن رۇشدى سۇۋەيد',
    nameAr: 'أيمن رشدي سويد',
    nameEn: 'Ayman Sowaid',
    styleNoteTr: 'Tecvid muallimi · Net harfler',
    styleNoteUg: 'تەجۋىد ئۇستازى · ئېنىق مەخرەج',
    styleNoteAr: 'معلّم التجويد · مخارج دقيقة',
    styleNoteEn: 'Tajweed master · Exact makharij',
    bitrate: 64,
  },
  {
    id: 'ar.ibrahimakhbar',
    nameTr: 'İbrahim el-Ahdar',
    nameUg: 'ئىبراھىم ئەل-ئەخدار',
    nameAr: 'إبراهيم الأخضر',
    nameEn: 'Ibrahim Akhdar',
    styleNoteTr: 'Medine usulü · Hafif boyut (32kbps)',
    styleNoteUg: 'مەدىنە ئۇسلۇبى · كىچىك ھەجىم',
    styleNoteAr: 'المسجد النبوي · حجم خفيف',
    styleNoteEn: 'Medina style · Compact size',
    bitrate: 32,
  },
  {
    id: 'ar.parhizgar',
    nameTr: 'Şehriyar Perhizgâr',
    nameUg: 'شەھرىيار پەرھىزگار',
    nameAr: 'شهريار برهيزكار',
    nameEn: 'Shahriyar Parhizgar',
    styleNoteTr: 'Sakin ve melodik · 48kbps',
    styleNoteUg: 'تېنىچ ۋە نەغمىلىك',
    styleNoteAr: 'تلاوة هادئة ومتقنة',
    styleNoteEn: 'Melodic & calm · 48kbps',
    bitrate: 48,
  },
];

export const ALL_KNOWN_RECITERS: ReciterMeta[] = [...RECITERS, ...EXTRA_RECITERS_CATALOG];

export function isValidReciterId(id: unknown): id is ReciterId {
  return typeof id === 'string' && /^[a-z]{2,3}\.[a-z0-9-]+$/i.test(id) && id.length <= 48;
}

export function getAllAvailableReciters(customReciters: CustomReciter[] = []): ReciterMeta[] {
  const seen = new Set<string>(RECITERS.map((r) => r.id));
  const combined: ReciterMeta[] = [...RECITERS];

  for (const cr of customReciters) {
    if (!isValidReciterId(cr.id) || seen.has(cr.id)) continue;
    seen.add(cr.id);
    const known = EXTRA_RECITERS_CATALOG.find((x) => x.id === cr.id);
    combined.push(
      known ?? {
        id: cr.id,
        nameTr: cr.nameTr,
        nameUg: cr.nameUg,
        nameAr: cr.nameAr,
        nameEn: cr.nameEn,
        styleNoteTr: cr.styleNote || 'Özel eklenen hafız',
        styleNoteUg: cr.styleNote || 'ئۆزىڭىز قوشقان قارى',
        styleNoteAr: cr.styleNote || 'قارئ مضاف',
        styleNoteEn: cr.styleNote || 'Added reciter',
        bitrate: [32, 48, 64, 128, 192].includes(cr.bitrate) ? cr.bitrate : 128,
      },
    );
  }
  return combined;
}

export function getReciterBitrate(id: ReciterId, customReciters: CustomReciter[] = []): number {
  const custom = customReciters.find((r) => r.id === id);
  if (custom && [32, 48, 64, 128, 192].includes(custom.bitrate)) return custom.bitrate;
  const known = ALL_KNOWN_RECITERS.find((r) => r.id === id);
  return known?.bitrate ?? 128;
}

export function getReciterName(
  id: ReciterId,
  lang: Language,
  customReciters: CustomReciter[] = [],
): string {
  const rec = getAllAvailableReciters(customReciters).find((r) => r.id === id)
    ?? EXTRA_RECITERS_CATALOG.find((r) => r.id === id)
    ?? RECITERS[0];
  if (lang === 'ug') return rec.nameUg || rec.nameAr || rec.nameEn;
  if (lang === 'ar') return rec.nameAr || rec.nameEn;
  if (lang === 'en') return rec.nameEn || rec.nameTr;
  return rec.nameTr || rec.nameEn;
}

export function getReciterStyleNote(
  id: ReciterId,
  lang: Language,
  customReciters: CustomReciter[] = [],
): string {
  const rec = getAllAvailableReciters(customReciters).find((r) => r.id === id)
    ?? EXTRA_RECITERS_CATALOG.find((r) => r.id === id)
    ?? RECITERS[0];
  if (lang === 'ug') return rec.styleNoteUg || rec.styleNoteEn;
  if (lang === 'ar') return rec.styleNoteAr || rec.styleNoteEn;
  if (lang === 'en') return rec.styleNoteEn;
  return rec.styleNoteTr;
}

export function buildAyahAudioUrl(
  reciterId: ReciterId,
  globalAyahNumber: number,
  bitrateOverride?: number,
  customReciters: CustomReciter[] = [],
): string {
  const br = bitrateOverride ?? getReciterBitrate(reciterId, customReciters);
  return `https://cdn.islamic.network/quran/audio/${br}/${reciterId}/${globalAyahNumber}.mp3`;
}

export function getAyahAudioUrlCandidates(
  reciterId: ReciterId,
  globalAyahNumber: number,
  customReciters: CustomReciter[] = [],
  preferredBitrate?: number,
): string[] {
  const primary = preferredBitrate ?? getReciterBitrate(reciterId, customReciters);
  const bitrates = Array.from(new Set([primary, 128, 64, 192, 48, 32]));
  return bitrates.map(
    (br) => `https://cdn.islamic.network/quran/audio/${br}/${reciterId}/${globalAyahNumber}.mp3`,
  );
}

export const TOTAL_QURAN_AYAHS = 6236;
