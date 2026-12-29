import {
  AlignJustify,
  BookOpen,
  Languages,
  Minus,
  Moon,
  Plus,
  Sparkles,
  Sun,
  Type,
  X,
} from 'lucide-react';
import type { Language, ViewMode } from '../types';
import type { Translations } from '../i18n/translations';

interface MushafLayoutSheetProps {
  open: boolean;
  onClose: () => void;
  t: Translations;
  language: Language;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  fontSize: number;
  onChangeFontSize: (size: number) => void;
  tajweedColors: boolean;
  onToggleTajweed: () => void;
  showTranslation: boolean;
  onToggleTranslation: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export function MushafLayoutSheet({
  open,
  onClose,
  t,
  language,
  viewMode,
  onChangeViewMode,
  fontSize,
  onChangeFontSize,
  tajweedColors,
  onToggleTajweed,
  showTranslation,
  onToggleTranslation,
  theme,
  onToggleTheme,
  onOpenSettings,
}: MushafLayoutSheetProps) {
  if (!open) return null;

  const layoutOptions: {
    id: ViewMode;
    title: string;
    desc: string;
    icon: typeof BookOpen;
  }[] = [
    {
      id: 'medina',
      title: t.views.medina,
      desc: t.views.medinaDesc,
      icon: BookOpen,
    },
    {
      id: 'adaptive',
      title: t.views.adaptive,
      desc: t.views.adaptiveDesc,
      icon: AlignJustify,
    },
    {
      id: 'ayah',
      title: t.views.ayah,
      desc: t.views.ayahDesc,
      icon: Languages,
    },
    {
      id: 'word',
      title: t.views.word,
      desc: t.views.wordDesc,
      icon: Type,
    },
  ];

  const sheetTitle =
    language === 'ug'
      ? 'مۇسھەپ تۈزۈلۈشى'
      : language === 'ar'
        ? 'تخطيط المصحف'
        : language === 'en'
          ? 'Mushaf Layout'
          : 'Mushaf Düzeni';

  const sectionHint =
    language === 'ug'
      ? 'ئىشلەتمەكچى بولغان مۇسھەپ كۆرۈنۈشىنى تاللاڭ.'
      : language === 'ar'
        ? 'اختر طريقة عرض المصحف التي تناسبك.'
        : language === 'en'
          ? 'Choose how you want to read the Quran.'
          : 'Kullanmak istediğin farklı Mushaf görünümünü seç.';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={sheetTitle}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[440px] max-h-[88vh] overflow-y-auto quiet-scroll rounded-t-[28px] sm:rounded-[24px] bg-[#f4f5f6] dark:bg-[#1e1e1e] text-[#141414] dark:text-[#f2f2f2] shadow-2xl pb-6"
      >
        {/* Drag handle */}
        <div className="pt-2.5 pb-1 flex justify-center sm:hidden">
          <span className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20" />
        </div>

        {/* Sheet Header */}
        <div className="flex items-center justify-between px-5 pt-3 pb-3">
          <h2 className="text-[20px] font-bold tracking-tight text-[#111111] dark:text-[#f5f5f5]">
            {sheetTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#141414] dark:text-[#f0f0f0] hover:bg-black/6 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 space-y-4">
          {/* Quick link row matching Tarteel "Mushaf Düzeni ve Yazı Tipi >" */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            className="w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-white dark:bg-[#272727] hover:bg-[#fafafa] dark:hover:bg-[#2e2e2e] transition-colors cursor-pointer text-start"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <BookOpen className="w-5 h-5 text-[#141414] dark:text-[#f2f2f2] shrink-0" />
              <div className="min-w-0">
                <div className="text-[15px] font-semibold text-[#111111] dark:text-[#f5f5f5] truncate">
                  {t.settingsSheet.layoutSection}
                </div>
                <div className="text-xs text-[#6b7280] dark:text-[#a0a0a0] truncate">
                  {t.views.medina} (1405)
                </div>
              </div>
            </div>
            <span className="text-[#8e8e93] text-lg leading-none">›</span>
          </button>

          <p className="px-1 text-[13px] text-[#6b7280] dark:text-[#a3a3a3] leading-relaxed">
            {sectionHint}
          </p>

          {/* Tarteel Radio Selection Cards */}
          <div className="space-y-2.5">
            {layoutOptions.map((opt) => {
              const Icon = opt.icon;
              const active = viewMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onChangeViewMode(opt.id);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl border-2 text-start transition-colors cursor-pointer ${
                    active
                      ? 'border-[#55e6a5] bg-white dark:bg-[#242a27]'
                      : 'border-transparent bg-white dark:bg-[#272727] hover:bg-[#fafafa] dark:hover:bg-[#2e2e2e]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Icon
                      className={`w-5 h-5 shrink-0 ${
                        active
                          ? 'text-[#141414] dark:text-[#f5f5f5]'
                          : 'text-[#374151] dark:text-[#c7c7c7]'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-[15px] font-semibold text-[#111111] dark:text-[#f5f5f5]">
                        {opt.title}
                      </div>
                      <div className="text-xs text-[#6b7280] dark:text-[#9ca3af] mt-0.5 leading-snug">
                        {opt.desc}
                      </div>
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      active
                        ? 'border-[#45d896]'
                        : 'border-[#9ca3af]/60 dark:border-[#666666]'
                    }`}
                  >
                    {active && <span className="w-3 h-3 rounded-full bg-[#45d896]" />}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Quick reader controls inside the bottom sheet */}
          <div className="pt-1 space-y-2">
            {/* Font size stepper */}
            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white dark:bg-[#272727]">
              <span className="text-sm font-medium text-[#141414] dark:text-[#f2f2f2]">
                {language === 'ug'
                  ? 'خەت چوڭلۇقى'
                  : language === 'ar'
                    ? 'حجم الخط'
                    : language === 'en'
                      ? 'Font Size'
                      : 'Yazı Boyutu'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChangeFontSize(Math.max(22, fontSize - 2))}
                  className="w-9 h-9 rounded-full bg-[#f1f2f4] dark:bg-[#353535] flex items-center justify-center cursor-pointer"
                  aria-label="Decrease font size"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center text-sm font-semibold tabular-nums">
                  {fontSize}
                </span>
                <button
                  type="button"
                  onClick={() => onChangeFontSize(Math.min(46, fontSize + 2))}
                  className="w-9 h-9 rounded-full bg-[#f1f2f4] dark:bg-[#353535] flex items-center justify-center cursor-pointer"
                  aria-label="Increase font size"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick toggle chips row */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={onToggleTajweed}
                className={`h-11 px-2 rounded-2xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  tajweedColors
                    ? 'bg-[#55e6a5]/20 text-[#0c6b43] dark:text-[#55e6a5] border border-[#55e6a5]/50'
                    : 'bg-white dark:bg-[#272727] text-[#374151] dark:text-[#d4d4d4] border border-transparent'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {language === 'ug'
                    ? 'تەجۋىد'
                    : language === 'ar'
                      ? 'تجويد'
                      : language === 'en'
                        ? 'Tajweed'
                        : 'Tecvid'}
                </span>
              </button>

              {language !== 'ar' && (
                <button
                  type="button"
                  onClick={onToggleTranslation}
                  className={`h-11 px-2 rounded-2xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    showTranslation
                      ? 'bg-[#55e6a5]/20 text-[#0c6b43] dark:text-[#55e6a5] border border-[#55e6a5]/50'
                      : 'bg-white dark:bg-[#272727] text-[#374151] dark:text-[#d4d4d4] border border-transparent'
                  }`}
                >
                  <Languages className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {language === 'ug'
                      ? 'تەرجىمە'
                      : language === 'en'
                        ? 'Meaning'
                        : 'Meâl'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={onToggleTheme}
                className="h-11 px-2 rounded-2xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 bg-white dark:bg-[#272727] text-[#374151] dark:text-[#d4d4d4] cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="w-3.5 h-3.5 shrink-0 text-[#fbbf24]" />
                ) : (
                  <Moon className="w-3.5 h-3.5 shrink-0" />
                )}
                <span className="truncate">
                  {theme === 'dark'
                    ? language === 'ug'
                      ? 'كۈندۈز'
                      : language === 'ar'
                        ? 'نهاري'
                        : language === 'en'
                          ? 'Light'
                          : 'Gündüz'
                    : language === 'ug'
                      ? 'كېچە'
                      : language === 'ar'
                        ? 'ليلي'
                        : language === 'en'
                          ? 'Dark'
                          : 'Gece'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
