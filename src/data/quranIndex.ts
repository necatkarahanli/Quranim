import type { JuzMeta, Language, SurahMeta } from '../types';

// Standard 604-page Madani Mushaf 30 Juz index
export const JUZ_LIST: JuzMeta[] = [
  { number: 1, arabicName: 'الم', startPage: 1, endPage: 21, startSurah: 1, startAyah: 1 },
  { number: 2, arabicName: 'سيقول', startPage: 22, endPage: 41, startSurah: 2, startAyah: 142 },
  { number: 3, arabicName: 'تلك الرسل', startPage: 42, endPage: 61, startSurah: 2, startAyah: 253 },
  { number: 4, arabicName: 'لن تنالوا', startPage: 62, endPage: 81, startSurah: 3, startAyah: 93 },
  { number: 5, arabicName: 'والمحصنات', startPage: 82, endPage: 101, startSurah: 4, startAyah: 24 },
  { number: 6, arabicName: 'لا يحب الله', startPage: 102, endPage: 120, startSurah: 4, startAyah: 148 },
  { number: 7, arabicName: 'وإذا سمعوا', startPage: 121, endPage: 141, startSurah: 5, startAyah: 82 },
  { number: 8, arabicName: 'ولو أننا', startPage: 142, endPage: 161, startSurah: 6, startAyah: 111 },
  { number: 9, arabicName: 'قال الملأ', startPage: 162, endPage: 181, startSurah: 7, startAyah: 88 },
  { number: 10, arabicName: 'واعلموا', startPage: 182, endPage: 200, startSurah: 8, startAyah: 41 },
  { number: 11, arabicName: 'يعتذرون', startPage: 201, endPage: 221, startSurah: 9, startAyah: 93 },
  { number: 12, arabicName: 'وما من دابة', startPage: 222, endPage: 241, startSurah: 11, startAyah: 6 },
  { number: 13, arabicName: 'وما أبرئ', startPage: 242, endPage: 261, startSurah: 12, startAyah: 53 },
  { number: 14, arabicName: 'ربما', startPage: 262, endPage: 281, startSurah: 15, startAyah: 1 },
  { number: 15, arabicName: 'سبحان الذي', startPage: 282, endPage: 301, startSurah: 17, startAyah: 1 },
  { number: 16, arabicName: 'قال ألم', startPage: 302, endPage: 321, startSurah: 18, startAyah: 75 },
  { number: 17, arabicName: 'اقترب للناس', startPage: 322, endPage: 341, startSurah: 21, startAyah: 1 },
  { number: 18, arabicName: 'قد أفلح', startPage: 342, endPage: 361, startSurah: 23, startAyah: 1 },
  { number: 19, arabicName: 'وقال الذين', startPage: 362, endPage: 381, startSurah: 25, startAyah: 21 },
  { number: 20, arabicName: 'أمن خلق', startPage: 382, endPage: 401, startSurah: 27, startAyah: 56 },
  { number: 21, arabicName: 'اتل ما أوحي', startPage: 402, endPage: 421, startSurah: 29, startAyah: 46 },
  { number: 22, arabicName: 'ومن يقنت', startPage: 422, endPage: 441, startSurah: 33, startAyah: 31 },
  { number: 23, arabicName: 'وما لي', startPage: 442, endPage: 461, startSurah: 36, startAyah: 28 },
  { number: 24, arabicName: 'فمن أظلم', startPage: 462, endPage: 481, startSurah: 39, startAyah: 32 },
  { number: 25, arabicName: 'إليه يرد', startPage: 482, endPage: 501, startSurah: 41, startAyah: 47 },
  { number: 26, arabicName: 'حم', startPage: 502, endPage: 521, startSurah: 46, startAyah: 1 },
  { number: 27, arabicName: 'قال فما خطبكم', startPage: 522, endPage: 541, startSurah: 51, startAyah: 31 },
  { number: 28, arabicName: 'قد سمع الله', startPage: 542, endPage: 561, startSurah: 58, startAyah: 1 },
  { number: 29, arabicName: 'تبارك الذي', startPage: 562, endPage: 581, startSurah: 67, startAyah: 1 },
  { number: 30, arabicName: 'عم يتساءلون', startPage: 582, endPage: 604, startSurah: 78, startAyah: 1 },
];

// Complete 114 Surahs index with Madani Mushaf start pages and names in AR/EN/TR/UG
export const SURAH_LIST: SurahMeta[] = [
  { number: 1, arabicName: 'الفاتحة', englishName: 'Al-Fatihah', turkishName: 'Fâtiha', uyghurName: 'فاتىھە', revelationType: 'Meccan', numberOfAyahs: 7, startPage: 1 },
  { number: 2, arabicName: 'البقرة', englishName: 'Al-Baqarah', turkishName: 'Bakara', uyghurName: 'بەقەرە', revelationType: 'Medinan', numberOfAyahs: 286, startPage: 2 },
  { number: 3, arabicName: 'آل عمران', englishName: 'Ali Imran', turkishName: 'Âl-i İmrân', uyghurName: 'ئال ئىمران', revelationType: 'Medinan', numberOfAyahs: 200, startPage: 50 },
  { number: 4, arabicName: 'النساء', englishName: 'An-Nisa', turkishName: 'Nisâ', uyghurName: 'نىسا', revelationType: 'Medinan', numberOfAyahs: 176, startPage: 77 },
  { number: 5, arabicName: 'المائدة', englishName: 'Al-Maidah', turkishName: 'Mâide', uyghurName: 'مائىدە', revelationType: 'Medinan', numberOfAyahs: 120, startPage: 106 },
  { number: 6, arabicName: 'الأنعام', englishName: 'Al-Anam', turkishName: 'En’âm', uyghurName: 'ئەنئام', revelationType: 'Meccan', numberOfAyahs: 165, startPage: 128 },
  { number: 7, arabicName: 'الأعراف', englishName: 'Al-Araf', turkishName: 'A’râf', uyghurName: 'ئەئراف', revelationType: 'Meccan', numberOfAyahs: 206, startPage: 151 },
  { number: 8, arabicName: 'الأنفال', englishName: 'Al-Anfal', turkishName: 'Enfâl', uyghurName: 'ئەنفال', revelationType: 'Medinan', numberOfAyahs: 75, startPage: 177 },
  { number: 9, arabicName: 'التوبة', englishName: 'At-Tawbah', turkishName: 'Tevbe', uyghurName: 'تەۋبە', revelationType: 'Medinan', numberOfAyahs: 129, startPage: 187 },
  { number: 10, arabicName: 'يونس', englishName: 'Yunus', turkishName: 'Yûnus', uyghurName: 'يۇنۇس', revelationType: 'Meccan', numberOfAyahs: 109, startPage: 208 },
  { number: 11, arabicName: 'هود', englishName: 'Hud', turkishName: 'Hûd', uyghurName: 'ھۇد', revelationType: 'Meccan', numberOfAyahs: 123, startPage: 221 },
  { number: 12, arabicName: 'يوسف', englishName: 'Yusuf', turkishName: 'Yûsuf', uyghurName: 'يۈسۈف', revelationType: 'Meccan', numberOfAyahs: 111, startPage: 235 },
  { number: 13, arabicName: 'الرعد', englishName: 'Ar-Rad', turkishName: 'Ra’d', uyghurName: 'رەئد', revelationType: 'Medinan', numberOfAyahs: 43, startPage: 249 },
  { number: 14, arabicName: 'ابراهيم', englishName: 'Ibrahim', turkishName: 'İbrâhîm', uyghurName: 'ئىبراھىم', revelationType: 'Meccan', numberOfAyahs: 52, startPage: 255 },
  { number: 15, arabicName: 'الحجر', englishName: 'Al-Hijr', turkishName: 'Hicr', uyghurName: 'ھىجر', revelationType: 'Meccan', numberOfAyahs: 99, startPage: 262 },
  { number: 16, arabicName: 'النحل', englishName: 'An-Nahl', turkishName: 'Nahl', uyghurName: 'نەھل', revelationType: 'Meccan', numberOfAyahs: 128, startPage: 267 },
  { number: 17, arabicName: 'الإسراء', englishName: 'Al-Isra', turkishName: 'İsrâ', uyghurName: 'ئىسرا', revelationType: 'Meccan', numberOfAyahs: 111, startPage: 282 },
  { number: 18, arabicName: 'الكهف', englishName: 'Al-Kahf', turkishName: 'Kehf', uyghurName: 'كەھف', revelationType: 'Meccan', numberOfAyahs: 110, startPage: 293 },
  { number: 19, arabicName: 'مريم', englishName: 'Maryam', turkishName: 'Meryem', uyghurName: 'مەريەم', revelationType: 'Meccan', numberOfAyahs: 98, startPage: 305 },
  { number: 20, arabicName: 'طه', englishName: 'Taha', turkishName: 'Tâhâ', uyghurName: 'تاھا', revelationType: 'Meccan', numberOfAyahs: 135, startPage: 312 },
  { number: 21, arabicName: 'الأنبياء', englishName: 'Al-Anbiya', turkishName: 'Enbiyâ', uyghurName: 'ئەنبىيا', revelationType: 'Meccan', numberOfAyahs: 112, startPage: 322 },
  { number: 22, arabicName: 'الحج', englishName: 'Al-Hajj', turkishName: 'Hac', uyghurName: 'ھەج', revelationType: 'Medinan', numberOfAyahs: 78, startPage: 332 },
  { number: 23, arabicName: 'المؤمنون', englishName: 'Al-Muminun', turkishName: 'Mü’minûn', uyghurName: 'مۇئمىنۇن', revelationType: 'Meccan', numberOfAyahs: 118, startPage: 342 },
  { number: 24, arabicName: 'النور', englishName: 'An-Nur', turkishName: 'Nûr', uyghurName: 'نۇر', revelationType: 'Medinan', numberOfAyahs: 64, startPage: 350 },
  { number: 25, arabicName: 'الفرقان', englishName: 'Al-Furqan', turkishName: 'Furkân', uyghurName: 'فۇرقان', revelationType: 'Meccan', numberOfAyahs: 77, startPage: 359 },
  { number: 26, arabicName: 'الشعراء', englishName: 'Ash-Shuara', turkishName: 'Şuarâ', uyghurName: 'شۇئەرا', revelationType: 'Meccan', numberOfAyahs: 227, startPage: 367 },
  { number: 27, arabicName: 'النمل', englishName: 'An-Naml', turkishName: 'Neml', uyghurName: 'نەمل', revelationType: 'Meccan', numberOfAyahs: 93, startPage: 377 },
  { number: 28, arabicName: 'القصص', englishName: 'Al-Qasas', turkishName: 'Kasas', uyghurName: 'قەسەس', revelationType: 'Meccan', numberOfAyahs: 88, startPage: 385 },
  { number: 29, arabicName: 'العنكبوت', englishName: 'Al-Ankabut', turkishName: 'Ankebût', uyghurName: 'ئەنكەبۇت', revelationType: 'Meccan', numberOfAyahs: 69, startPage: 396 },
  { number: 30, arabicName: 'الروم', englishName: 'Ar-Rum', turkishName: 'Rûm', uyghurName: 'رۇم', revelationType: 'Meccan', numberOfAyahs: 60, startPage: 404 },
  { number: 31, arabicName: 'لقمان', englishName: 'Luqman', turkishName: 'Lokmân', uyghurName: 'لوقمان', revelationType: 'Meccan', numberOfAyahs: 34, startPage: 411 },
  { number: 32, arabicName: 'السجدة', englishName: 'As-Sajdah', turkishName: 'Secde', uyghurName: 'سەجدە', revelationType: 'Meccan', numberOfAyahs: 30, startPage: 415 },
  { number: 33, arabicName: 'الأحزاب', englishName: 'Al-Ahzab', turkishName: 'Ahzâb', uyghurName: 'ئەھزاب', revelationType: 'Medinan', numberOfAyahs: 73, startPage: 418 },
  { number: 34, arabicName: 'سبإ', englishName: 'Saba', turkishName: 'Sebe’', uyghurName: 'سەبەئ', revelationType: 'Meccan', numberOfAyahs: 54, startPage: 428 },
  { number: 35, arabicName: 'فاطر', englishName: 'Fatir', turkishName: 'Fâtır', uyghurName: 'فاتىر', revelationType: 'Meccan', numberOfAyahs: 45, startPage: 434 },
  { number: 36, arabicName: 'يس', englishName: 'Ya-Sin', turkishName: 'Yâsîn', uyghurName: 'ياسىن', revelationType: 'Meccan', numberOfAyahs: 83, startPage: 440 },
  { number: 37, arabicName: 'الصافات', englishName: 'As-Saffat', turkishName: 'Sâffât', uyghurName: 'ساففات', revelationType: 'Meccan', numberOfAyahs: 182, startPage: 446 },
  { number: 38, arabicName: 'ص', englishName: 'Sad', turkishName: 'Sâd', uyghurName: 'ساد', revelationType: 'Meccan', numberOfAyahs: 88, startPage: 453 },
  { number: 39, arabicName: 'الزمر', englishName: 'Az-Zumar', turkishName: 'Zümer', uyghurName: 'زۇمەر', revelationType: 'Meccan', numberOfAyahs: 75, startPage: 458 },
  { number: 40, arabicName: 'غافر', englishName: 'Ghafir', turkishName: 'Mü’min (Gâfir)', uyghurName: 'غافىر', revelationType: 'Meccan', numberOfAyahs: 85, startPage: 467 },
  { number: 41, arabicName: 'فصلت', englishName: 'Fussilat', turkishName: 'Fussilet', uyghurName: 'فۇسسىلەت', revelationType: 'Meccan', numberOfAyahs: 54, startPage: 477 },
  { number: 42, arabicName: 'الشورى', englishName: 'Ash-Shura', turkishName: 'Şûrâ', uyghurName: 'شۇرا', revelationType: 'Meccan', numberOfAyahs: 53, startPage: 483 },
  { number: 43, arabicName: 'الزخرف', englishName: 'Az-Zukhruf', turkishName: 'Zuhruf', uyghurName: 'زۇخرۇف', revelationType: 'Meccan', numberOfAyahs: 89, startPage: 489 },
  { number: 44, arabicName: 'الدخان', englishName: 'Ad-Dukhan', turkishName: 'Duhân', uyghurName: 'دۇخان', revelationType: 'Meccan', numberOfAyahs: 59, startPage: 496 },
  { number: 45, arabicName: 'الجاثية', englishName: 'Al-Jathiyah', turkishName: 'Câsiye', uyghurName: 'جاسىيە', revelationType: 'Meccan', numberOfAyahs: 37, startPage: 499 },
  { number: 46, arabicName: 'الأحقاف', englishName: 'Al-Ahqaf', turkishName: 'Ahkâf', uyghurName: 'ئەھقاف', revelationType: 'Meccan', numberOfAyahs: 35, startPage: 502 },
  { number: 47, arabicName: 'محمد', englishName: 'Muhammad', turkishName: 'Muhammed', uyghurName: 'مۇھەممەد', revelationType: 'Medinan', numberOfAyahs: 38, startPage: 507 },
  { number: 48, arabicName: 'الفتح', englishName: 'Al-Fath', turkishName: 'Fetih', uyghurName: 'فەتىھ', revelationType: 'Medinan', numberOfAyahs: 29, startPage: 511 },
  { number: 49, arabicName: 'الحجرات', englishName: 'Al-Hujurat', turkishName: 'Hucurât', uyghurName: 'ھۇجۇرات', revelationType: 'Medinan', numberOfAyahs: 18, startPage: 515 },
  { number: 50, arabicName: 'ق', englishName: 'Qaf', turkishName: 'Kâf', uyghurName: 'قاف', revelationType: 'Meccan', numberOfAyahs: 45, startPage: 518 },
  { number: 51, arabicName: 'الذاريات', englishName: 'Adh-Dhariyat', turkishName: 'Zâriyât', uyghurName: 'زارىيات', revelationType: 'Meccan', numberOfAyahs: 60, startPage: 520 },
  { number: 52, arabicName: 'الطور', englishName: 'At-Tur', turkishName: 'Tûr', uyghurName: 'تۇر', revelationType: 'Meccan', numberOfAyahs: 49, startPage: 523 },
  { number: 53, arabicName: 'النجم', englishName: 'An-Najm', turkishName: 'Necm', uyghurName: 'نەجم', revelationType: 'Meccan', numberOfAyahs: 62, startPage: 526 },
  { number: 54, arabicName: 'القمر', englishName: 'Al-Qamar', turkishName: 'Kamer', uyghurName: 'قەمەر', revelationType: 'Meccan', numberOfAyahs: 55, startPage: 528 },
  { number: 55, arabicName: 'الرحمن', englishName: 'Ar-Rahman', turkishName: 'Rahmân', uyghurName: 'رەھمان', revelationType: 'Medinan', numberOfAyahs: 78, startPage: 531 },
  { number: 56, arabicName: 'الواقعة', englishName: 'Al-Waqiah', turkishName: 'Vâkıa', uyghurName: 'ۋاقىئە', revelationType: 'Meccan', numberOfAyahs: 96, startPage: 534 },
  { number: 57, arabicName: 'الحديد', englishName: 'Al-Hadid', turkishName: 'Hadîd', uyghurName: 'ھەدىد', revelationType: 'Medinan', numberOfAyahs: 29, startPage: 537 },
  { number: 58, arabicName: 'المجادلة', englishName: 'Al-Mujadila', turkishName: 'Mücâdele', uyghurName: 'مۇجادىلە', revelationType: 'Medinan', numberOfAyahs: 22, startPage: 542 },
  { number: 59, arabicName: 'الحشر', englishName: 'Al-Hashr', turkishName: 'Haşr', uyghurName: 'ھەشر', revelationType: 'Medinan', numberOfAyahs: 24, startPage: 545 },
  { number: 60, arabicName: 'الممتحنة', englishName: 'Al-Mumtahanah', turkishName: 'Mümtehine', uyghurName: 'مۇمتەھىنە', revelationType: 'Medinan', numberOfAyahs: 13, startPage: 549 },
  { number: 61, arabicName: 'الصف', englishName: 'As-Saff', turkishName: 'Saff', uyghurName: 'سەف', revelationType: 'Medinan', numberOfAyahs: 14, startPage: 551 },
  { number: 62, arabicName: 'الجمعة', englishName: 'Al-Jumuah', turkishName: 'Cuma', uyghurName: 'جۇمە', revelationType: 'Medinan', numberOfAyahs: 11, startPage: 553 },
  { number: 63, arabicName: 'المنافقون', englishName: 'Al-Munafiqun', turkishName: 'Münâfikûn', uyghurName: 'مۇنافىقۇن', revelationType: 'Medinan', numberOfAyahs: 11, startPage: 554 },
  { number: 64, arabicName: 'التغابن', englishName: 'At-Taghabun', turkishName: 'Tegâbün', uyghurName: 'تەغابۇن', revelationType: 'Medinan', numberOfAyahs: 18, startPage: 556 },
  { number: 65, arabicName: 'الطلاق', englishName: 'At-Talaq', turkishName: 'Talâk', uyghurName: 'تەلاق', revelationType: 'Medinan', numberOfAyahs: 12, startPage: 558 },
  { number: 66, arabicName: 'التحريم', englishName: 'At-Tahrim', turkishName: 'Tahrîm', uyghurName: 'تەھرىم', revelationType: 'Medinan', numberOfAyahs: 12, startPage: 560 },
  { number: 67, arabicName: 'الملك', englishName: 'Al-Mulk', turkishName: 'Mülk', uyghurName: 'مۈلك', revelationType: 'Meccan', numberOfAyahs: 30, startPage: 562 },
  { number: 68, arabicName: 'القلم', englishName: 'Al-Qalam', turkishName: 'Kalem', uyghurName: 'قەلەم', revelationType: 'Meccan', numberOfAyahs: 52, startPage: 564 },
  { number: 69, arabicName: 'الحاقة', englishName: 'Al-Haqqah', turkishName: 'Hâkka', uyghurName: 'ھاققە', revelationType: 'Meccan', numberOfAyahs: 52, startPage: 566 },
  { number: 70, arabicName: 'المعارج', englishName: 'Al-Maarij', turkishName: 'Meâric', uyghurName: 'مەئارىج', revelationType: 'Meccan', numberOfAyahs: 44, startPage: 568 },
  { number: 71, arabicName: 'نوح', englishName: 'Nuh', turkishName: 'Nûh', uyghurName: 'نۇھ', revelationType: 'Meccan', numberOfAyahs: 28, startPage: 570 },
  { number: 72, arabicName: 'الجن', englishName: 'Al-Jinn', turkishName: 'Cin', uyghurName: 'جىن', revelationType: 'Meccan', numberOfAyahs: 28, startPage: 572 },
  { number: 73, arabicName: 'المزمل', englishName: 'Al-Muzzammil', turkishName: 'Müzzemmil', uyghurName: 'مۇززەممىل', revelationType: 'Meccan', numberOfAyahs: 20, startPage: 574 },
  { number: 74, arabicName: 'المدثر', englishName: 'Al-Muddaththir', turkishName: 'Müddessir', uyghurName: 'مۇددەسسىر', revelationType: 'Meccan', numberOfAyahs: 56, startPage: 575 },
  { number: 75, arabicName: 'القيامة', englishName: 'Al-Qiyamah', turkishName: 'Kıyâmet', uyghurName: 'قىيامەت', revelationType: 'Meccan', numberOfAyahs: 40, startPage: 577 },
  { number: 76, arabicName: 'الانسان', englishName: 'Al-Insan', turkishName: 'İnsân', uyghurName: 'ئىنسان', revelationType: 'Medinan', numberOfAyahs: 31, startPage: 578 },
  { number: 77, arabicName: 'المرسلات', englishName: 'Al-Mursalat', turkishName: 'Mürselât', uyghurName: 'مۇرسەلات', revelationType: 'Meccan', numberOfAyahs: 50, startPage: 580 },
  { number: 78, arabicName: 'النبإ', englishName: 'An-Naba', turkishName: 'Nebe’', uyghurName: 'نەبەئ', revelationType: 'Meccan', numberOfAyahs: 40, startPage: 582 },
  { number: 79, arabicName: 'النازعات', englishName: 'An-Naziat', turkishName: 'Nâziât', uyghurName: 'نازىئات', revelationType: 'Meccan', numberOfAyahs: 46, startPage: 583 },
  { number: 80, arabicName: 'عبس', englishName: 'Abasa', turkishName: 'Abese', uyghurName: 'ئەبەسە', revelationType: 'Meccan', numberOfAyahs: 42, startPage: 585 },
  { number: 81, arabicName: 'التكوير', englishName: 'At-Takwir', turkishName: 'Tekvîr', uyghurName: 'تەكۋىر', revelationType: 'Meccan', numberOfAyahs: 29, startPage: 586 },
  { number: 82, arabicName: 'الإنفطار', englishName: 'Al-Infitar', turkishName: 'İnfitâr', uyghurName: 'ئىنفىتار', revelationType: 'Meccan', numberOfAyahs: 19, startPage: 587 },
  { number: 83, arabicName: 'المطففين', englishName: 'Al-Mutaffifin', turkishName: 'Mutaffifîn', uyghurName: 'مۇتەففىفىن', revelationType: 'Meccan', numberOfAyahs: 36, startPage: 587 },
  { number: 84, arabicName: 'الإنشقاق', englishName: 'Al-Inshiqaq', turkishName: 'İnşikâk', uyghurName: 'ئىنشىقاق', revelationType: 'Meccan', numberOfAyahs: 25, startPage: 589 },
  { number: 85, arabicName: 'البروج', englishName: 'Al-Buruj', turkishName: 'Bürûc', uyghurName: 'بۇرۇج', revelationType: 'Meccan', numberOfAyahs: 22, startPage: 590 },
  { number: 86, arabicName: 'الطارق', englishName: 'At-Tariq', turkishName: 'Târık', uyghurName: 'تارىق', revelationType: 'Meccan', numberOfAyahs: 17, startPage: 591 },
  { number: 87, arabicName: 'الأعلى', englishName: 'Al-Ala', turkishName: 'A’lâ', uyghurName: 'ئەئلا', revelationType: 'Meccan', numberOfAyahs: 19, startPage: 591 },
  { number: 88, arabicName: 'الغاشية', englishName: 'Al-Ghashiyah', turkishName: 'Gâşiye', uyghurName: 'غاشىيە', revelationType: 'Meccan', numberOfAyahs: 26, startPage: 592 },
  { number: 89, arabicName: 'الفجر', englishName: 'Al-Fajr', turkishName: 'Fecr', uyghurName: 'فەجر', revelationType: 'Meccan', numberOfAyahs: 30, startPage: 593 },
  { number: 90, arabicName: 'البلد', englishName: 'Al-Balad', turkishName: 'Beled', uyghurName: 'بەلەد', revelationType: 'Meccan', numberOfAyahs: 20, startPage: 594 },
  { number: 91, arabicName: 'الشمس', englishName: 'Ash-Shams', turkishName: 'Şems', uyghurName: 'شەمس', revelationType: 'Meccan', numberOfAyahs: 15, startPage: 595 },
  { number: 92, arabicName: 'الليل', englishName: 'Al-Layl', turkishName: 'Leyl', uyghurName: 'لەيل', revelationType: 'Meccan', numberOfAyahs: 21, startPage: 595 },
  { number: 93, arabicName: 'الضحى', englishName: 'Ad-Duha', turkishName: 'Duhâ', uyghurName: 'زۇھا', revelationType: 'Meccan', numberOfAyahs: 11, startPage: 596 },
  { number: 94, arabicName: 'الشرح', englishName: 'Ash-Sharh', turkishName: 'İnşirâh', uyghurName: 'ئىنشىراھ', revelationType: 'Meccan', numberOfAyahs: 8, startPage: 596 },
  { number: 95, arabicName: 'التين', englishName: 'At-Tin', turkishName: 'Tîn', uyghurName: 'تىن', revelationType: 'Meccan', numberOfAyahs: 8, startPage: 597 },
  { number: 96, arabicName: 'العلق', englishName: 'Al-Alaq', turkishName: 'Alak', uyghurName: 'ئەلەق', revelationType: 'Meccan', numberOfAyahs: 19, startPage: 597 },
  { number: 97, arabicName: 'القدر', englishName: 'Al-Qadr', turkishName: 'Kadir', uyghurName: 'قەدر', revelationType: 'Meccan', numberOfAyahs: 5, startPage: 598 },
  { number: 98, arabicName: 'البينة', englishName: 'Al-Bayyinah', turkishName: 'Beyyine', uyghurName: 'بەييىنە', revelationType: 'Medinan', numberOfAyahs: 8, startPage: 598 },
  { number: 99, arabicName: 'الزلزلة', englishName: 'Az-Zalzalah', turkishName: 'Zilzâl', uyghurName: 'زىلزال', revelationType: 'Medinan', numberOfAyahs: 8, startPage: 599 },
  { number: 100, arabicName: 'العاديات', englishName: 'Al-Adiyat', turkishName: 'Âdiyât', uyghurName: 'ئادىيات', revelationType: 'Meccan', numberOfAyahs: 11, startPage: 599 },
  { number: 101, arabicName: 'القارعة', englishName: 'Al-Qariah', turkishName: 'Kâria', uyghurName: 'قارىئە', revelationType: 'Meccan', numberOfAyahs: 11, startPage: 600 },
  { number: 102, arabicName: 'التكاثر', englishName: 'At-Takathur', turkishName: 'Tekâsür', uyghurName: 'تەكاسۇر', revelationType: 'Meccan', numberOfAyahs: 8, startPage: 600 },
  { number: 103, arabicName: 'العصر', englishName: 'Al-Asr', turkishName: 'Asr', uyghurName: 'ئەسر', revelationType: 'Meccan', numberOfAyahs: 3, startPage: 601 },
  { number: 104, arabicName: 'الهمزة', englishName: 'Al-Humazah', turkishName: 'Hümeze', uyghurName: 'ھۇمەزە', revelationType: 'Meccan', numberOfAyahs: 9, startPage: 601 },
  { number: 105, arabicName: 'الفيل', englishName: 'Al-Fil', turkishName: 'Fîl', uyghurName: 'فىل', revelationType: 'Meccan', numberOfAyahs: 5, startPage: 601 },
  { number: 106, arabicName: 'قريش', englishName: 'Quraysh', turkishName: 'Kureyş', uyghurName: 'قۇرەيش', revelationType: 'Meccan', numberOfAyahs: 4, startPage: 602 },
  { number: 107, arabicName: 'الماعون', englishName: 'Al-Maun', turkishName: 'Mâûn', uyghurName: 'مائۇن', revelationType: 'Meccan', numberOfAyahs: 7, startPage: 602 },
  { number: 108, arabicName: 'الكوثر', englishName: 'Al-Kawthar', turkishName: 'Kevser', uyghurName: 'كەۋسەر', revelationType: 'Meccan', numberOfAyahs: 3, startPage: 602 },
  { number: 109, arabicName: 'الكافرون', englishName: 'Al-Kafirun', turkishName: 'Kâfirûn', uyghurName: 'كافىرۇن', revelationType: 'Meccan', numberOfAyahs: 6, startPage: 603 },
  { number: 110, arabicName: 'النصر', englishName: 'An-Nasr', turkishName: 'Nasr', uyghurName: 'نەسر', revelationType: 'Medinan', numberOfAyahs: 3, startPage: 603 },
  { number: 111, arabicName: 'المسد', englishName: 'Al-Masad', turkishName: 'Tebbet (Mesed)', uyghurName: 'مەسەد', revelationType: 'Meccan', numberOfAyahs: 5, startPage: 603 },
  { number: 112, arabicName: 'الإخلاص', englishName: 'Al-Ikhlas', turkishName: 'İhlâs', uyghurName: 'ئىخلاس', revelationType: 'Meccan', numberOfAyahs: 4, startPage: 604 },
  { number: 113, arabicName: 'الفلق', englishName: 'Al-Falaq', turkishName: 'Felak', uyghurName: 'فەلەق', revelationType: 'Meccan', numberOfAyahs: 5, startPage: 604 },
  { number: 114, arabicName: 'الناس', englishName: 'An-Nas', turkishName: 'Nâs', uyghurName: 'ناس', revelationType: 'Meccan', numberOfAyahs: 6, startPage: 604 },
];

export function getSurahMeta(surahNumber: number): SurahMeta | undefined {
  return SURAH_LIST.find((s) => s.number === surahNumber);
}

export function getSurahLocalizedName(surahNumber: number, lang: Language, fallback = ''): string {
  const meta = getSurahMeta(surahNumber);
  if (!meta) return fallback;
  if (lang === 'ar') return meta.arabicName;
  if (lang === 'ug') return meta.uyghurName;
  if (lang === 'tr') return meta.turkishName;
  return meta.englishName;
}

export function getJuzForPage(page: number): JuzMeta {
  for (let i = JUZ_LIST.length - 1; i >= 0; i--) {
    if (page >= JUZ_LIST[i].startPage) return JUZ_LIST[i];
  }
  return JUZ_LIST[0];
}

export function toArabicDigits(value: number): string {
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(value)
    .split('')
    .map((ch) => (ch >= '0' && ch <= '9' ? map[Number(ch)] : ch))
    .join('');
}
