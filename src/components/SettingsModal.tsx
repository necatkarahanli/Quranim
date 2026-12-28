import {
  BookOpen,
  CheckCircle2,
  Download,
  Globe,
  HardDrive,
  Loader2,
  Minus,
  Moon,
  Plus,
  Sun,
  Trash2,
  Type,
  Volume2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import {
  TOTAL_QURAN_AYAHS,
  getAllAvailableReciters,
  getReciterName,
  getReciterStyleNote,
} from '../data/reciters';
import { LANGUAGE_OPTIONS, type Translations } from '../i18n/translations';
import type {
  CustomReciter,
  FeedbackSettings,
  Language,
  QuranFontId,
  ReciterId,
  ViewMode,
} from '../types';

interface OfflineDownloadProgress {
  active: boolean;
  label: string;
  current: number;
  total: number;
}

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  t: Translations;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  isOnline: boolean;
  currentPage: number;
  currentJuz: number;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  showTranslation: boolean;
  onToggleTranslation: () => void;
  settings: FeedbackSettings;
  onUpdateSettings: (patch: Partial<FeedbackSettings>) => void;
  offlineStats: {
    cachedUniquePages: number;
    cachedAudioCount: number;
    reciterAudioCounts?: Record<string, number>;
  };
  customReciters: CustomReciter[];
  onOpenReciterManager: () => void;
  downloadProgress: OfflineDownloadProgress;
  onDownloadCurrentPage: () => void;
  onDownloadCurrentJuz: () => void;
  onDownloadJuz30: () => void;
  onDownloadAllText: () => void;
  onCancelDownload: () => void;
  onClearOfflineCache: () => void;
}

export function SettingsModal({
  open,
  onClose,
  t,
  language,
  onChangeLanguage,
  theme,
  onToggleTheme,
  isOnline,
  currentPage,
  currentJuz,
  viewMode,
  onChangeViewMode,
  showTranslation,
  onToggleTranslation,
  settings,
  onUpdateSettings,
  offlineStats,
  customReciters,
  onOpenReciterManager,
  downloadProgress,
  onDownloadCurrentPage,
  onDownloadCurrentJuz,
  onDownloadJuz30,
  onDownloadAllText,
  onCancelDownload,
  onClearOfflineCache,
}: SettingsModalProps) {
  if (!open) return null;

  const layoutOptions: { id: ViewMode; title: string; desc: string }[] = [
    { id: 'medina', title: t.views.medina, desc: t.views.medinaDesc },
    { id: 'adaptive', title: t.views.adaptive, desc: t.views.adaptiveDesc },
    { id: 'ayah', title: t.views.ayah, desc: t.views.ayahDesc },
    { id: 'word', title: t.views.word, desc: t.views.wordDesc },
  ];

  const pct =
    downloadProgress.total > 0
      ? Math.round((downloadProgress.current / downloadProgress.total) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.settingsSheet.title}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-xl max-h-[88vh] overflow-y-auto quiet-scroll rounded-t-2xl sm:rounded-2xl border border-[#dfe4de] dark:border-[#1f332c] bg-[#fbfcf9] dark:bg-[#13201c] p-5 sm:p-6 space-y-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#e5eae4] dark:border-[#1f332c] pb-4">
          <h2 className="text-lg font-semibold text-[#14211d] dark:text-[#ebf0ed]">
            {t.settingsSheet.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#556761] dark:text-[#98aca5] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Appearance, Language & Quran Font Section */}
        <div className="space-y-3.5">
          <h3 className="text-xs font-semibold text-[#556761] dark:text-[#98aca5] inline-flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5" />
            {language === 'ug'
              ? 'تىل، كۆرۈنۈش ۋە خەت نۇسخىسى'
              : language === 'ar'
                ? 'اللغة والمظهر وخط المصحف'
                : language === 'en'
                  ? 'Language, Theme & Quran Font'
                  : 'Dil, Görünüm ve Yazı Tipi'}
          </h3>

          {/* Language Picker */}
          <div className="p-3 rounded-xl border border-[#e3e8e2] dark:border-[#21352e] bg-white dark:bg-[#0f1a16] space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#42544e] dark:text-[#a6bab3]">
              <Globe className="w-3.5 h-3.5 text-[#0e4d3a] dark:text-[#4bc29a]" />
              <span>
                {language === 'ug'
                  ? 'قوللىنىش تىلى'
                  : language === 'ar'
                    ? 'لغة التطبيق'
                    : language === 'en'
                      ? 'App Language'
                      : 'Uygulama Dili'}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = language === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => onChangeLanguage(opt.code)}
                    className={`h-9 px-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-[#0e4d3a] dark:border-[#2ea880] bg-[#0e4d3a] dark:bg-[#2ea880] text-white dark:text-[#081310]'
                        : 'border-[#d5dcd4] dark:border-[#284239] bg-[#f8f9f7] dark:bg-[#13201c] text-[#1c2f29] dark:text-[#d8e6df] hover:border-[#0e4d3a]/50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dark / Light Mode Toggle */}
          <div className="p-3 rounded-xl border border-[#e3e8e2] dark:border-[#21352e] bg-white dark:bg-[#0f1a16] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {theme === 'dark' ? (
                <Moon className="w-4 h-4 text-[#d6b66f] shrink-0" />
              ) : (
                <Sun className="w-4 h-4 text-[#9a7b3b] shrink-0" />
              )}
              <div>
                <div className="text-sm font-medium text-[#14211d] dark:text-[#ebf0ed]">
                  {language === 'ug'
                    ? 'كېچە / كۈندۈز ھالىتى'
                    : language === 'ar'
                      ? 'الوضع الليلي / النهاري'
                      : language === 'en'
                        ? 'Appearance Mode'
                        : 'Gece / Gündüz Modu'}
                </div>
                <div className="text-xs text-[#5d6f69] dark:text-[#8ea39b]">
                  {theme === 'dark'
                    ? language === 'ug'
                      ? 'كېچە ھالىتى ئوچۇق'
                      : language === 'ar'
                        ? 'الوضع الليلي مفعّل'
                        : language === 'en'
                          ? 'Dark mode active'
                          : 'Gece modu açık'
                    : language === 'ug'
                      ? 'كۈندۈز ھالىتى ئوچۇق'
                      : language === 'ar'
                        ? 'الوضع النهاري مفعّل'
                        : language === 'en'
                          ? 'Light mode active'
                          : 'Gündüz modu açık'}
                </div>
              </div>
            </div>
            <div className="inline-flex items-center p-0.5 rounded-lg bg-[#edf1ec] dark:bg-[#172822] border border-[#d5dcd4] dark:border-[#284239] shrink-0">
              <button
                type="button"
                onClick={() => theme === 'dark' && onToggleTheme()}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                  theme === 'light'
                    ? 'bg-white text-[#0e4d3a] shadow-xs'
                    : 'text-[#8ea39b]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>
                  {language === 'ug'
                    ? 'كۈندۈز'
                    : language === 'ar'
                      ? 'نهاري'
                      : language === 'en'
                        ? 'Light'
                        : 'Gündüz'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => theme === 'light' && onToggleTheme()}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                  theme === 'dark'
                    ? 'bg-[#0e4d3a] text-[#ebf0ed] shadow-xs'
                    : 'text-[#556761]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>
                  {language === 'ug'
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

          {/* Quran Font Selector with Live Connected Arabic Preview */}
          <div className="p-3 rounded-xl border border-[#e3e8e2] dark:border-[#21352e] bg-white dark:bg-[#0f1a16] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#42544e] dark:text-[#a6bab3]">
                {language === 'ug'
                  ? 'قۇرئان خەت نۇسخىسى'
                  : language === 'ar'
                    ? 'خط القرآن الكريم'
                    : language === 'en'
                      ? 'Quran Script Font'
                      : "Kur'an Yazı Fontu"}
              </span>
              <div className="inline-flex items-center rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-[#f8f9f7] dark:bg-[#13201c] overflow-hidden">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ quranFontSize: Math.max(22, (settings.quranFontSize || 30) - 2) })
                  }
                  aria-label="Decrease Quran font size"
                  className="w-8 h-7 flex items-center justify-center text-[#364943] dark:text-[#bdd0c8] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="px-2 text-xs font-semibold tabular-nums text-[#14211d] dark:text-[#ebf0ed]">
                  {settings.quranFontSize || 30}px
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ quranFontSize: Math.min(46, (settings.quranFontSize || 30) + 2) })
                  }
                  aria-label="Increase Quran font size"
                  className="w-8 h-7 flex items-center justify-center text-[#364943] dark:text-[#bdd0c8] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(
                [
                  {
                    id: 'scheherazade' as QuranFontId,
                    name: 'Scheherazade New',
                    family: '"Scheherazade New", serif',
                    note:
                      language === 'ug'
                        ? 'ئېنىق مەدىنە خەتى'
                        : language === 'ar'
                          ? 'رسم مصحفي واضح'
                          : language === 'en'
                            ? 'Crisp Medina Naskh'
                            : 'Net Medine Hattı',
                  },
                  {
                    id: 'amiri-quran' as QuranFontId,
                    name: 'Amiri Quran',
                    family: '"Amiri Quran", serif',
                    note:
                      language === 'ug'
                        ? 'كلاسسىك مۇسھەپ'
                        : language === 'ar'
                          ? 'خط مصحفي أصيل'
                          : language === 'en'
                            ? 'Classic Mushaf'
                            : 'Klasik Mushaf',
                  },
                  {
                    id: 'amiri' as QuranFontId,
                    name: 'Amiri',
                    family: '"Amiri", serif',
                    note:
                      language === 'ug'
                        ? 'نەپىس نەسخ'
                        : language === 'ar'
                          ? 'نسخ تقليدي أنيق'
                          : language === 'en'
                            ? 'Refined Naskh'
                            : 'Zarif Nesih',
                  },
                  {
                    id: 'noto-naskh' as QuranFontId,
                    name: 'Noto Naskh Arabic',
                    family: '"Noto Naskh Arabic", serif',
                    note:
                      language === 'ug'
                        ? 'زامانىۋى ئېنىق'
                        : language === 'ar'
                          ? 'نسخ عصري واضح'
                          : language === 'en'
                            ? 'Modern Clean'
                            : 'Modern ve Sade',
                  },
                ]
              ).map((fontOpt) => {
                const active = (settings.quranFont || 'scheherazade') === fontOpt.id;
                return (
                  <button
                    key={fontOpt.id}
                    type="button"
                    onClick={() => onUpdateSettings({ quranFont: fontOpt.id })}
                    className={`p-2.5 rounded-xl border text-start transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0e4d3a] dark:border-[#2ea880] bg-[#0e4d3a]/6 dark:bg-[#2ea880]/12'
                        : 'border-[#dfe4de] dark:border-[#243931] bg-[#f8f9f7] dark:bg-[#13201c] hover:border-[#0e4d3a]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] mb-1">
                      <span className="font-semibold text-[#14211d] dark:text-[#ebf0ed]">
                        {fontOpt.name}
                      </span>
                      <span className="text-[#647670] dark:text-[#8ea39b]">{fontOpt.note}</span>
                    </div>
                    <div
                      dir="rtl"
                      style={{
                        fontFamily: fontOpt.family,
                        letterSpacing: 0,
                        wordSpacing: '0.05em',
                      }}
                      className="text-xl leading-relaxed text-[#0e3f30] dark:text-[#e6f2ec] text-center"
                    >
                      بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Mushaf Layout Selector (matches Screenshots 3 & 4) */}
        <div className="space-y-2.5 border-t border-[#e5eae4] dark:border-[#1f332c] pt-5">
          <h3 className="text-xs font-semibold text-[#556761] dark:text-[#98aca5]">
            {t.settingsSheet.layoutSection}
          </h3>
          <div className="space-y-2">
            {layoutOptions.map((opt) => {
              const active = viewMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeViewMode(opt.id)}
                  className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border text-start transition-colors cursor-pointer ${
                    active
                      ? 'border-[#0e4d3a] dark:border-[#2ea880] bg-[#0e4d3a]/6 dark:bg-[#2ea880]/12'
                      : 'border-[#dfe4de] dark:border-[#22362f] bg-white dark:bg-[#0f1a16] hover:border-[#0e4d3a]/40'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <BookOpen className="w-4 h-4 mt-0.5 text-[#0e4d3a] dark:text-[#4bc29a] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#14211d] dark:text-[#ebf0ed]">
                        {opt.title}
                      </div>
                      <div className="text-xs text-[#5d6f69] dark:text-[#8ea39b] mt-0.5">
                        {opt.desc}
                      </div>
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      active
                        ? 'border-[#0e4d3a] dark:border-[#2ea880]'
                        : 'border-[#b7c2bc] dark:border-[#39554b]'
                    }`}
                  >
                    {active && (
                      <span className="w-2.5 h-2.5 rounded-full bg-[#0e4d3a] dark:bg-[#2ea880]" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Toggle switches: Tajweed colors & Translation on demand */}
          <div className="pt-2 space-y-2">
            <label className="flex items-center justify-between gap-3 p-3 rounded-lg border border-[#e3e8e2] dark:border-[#21352e] bg-white dark:bg-[#0f1a16] cursor-pointer">
              <div>
                <div className="text-sm font-medium text-[#14211d] dark:text-[#ebf0ed]">
                  {t.settingsSheet.tajweedLabel}
                </div>
                <div className="text-xs text-[#5d6f69] dark:text-[#8ea39b]">
                  {t.settingsSheet.tajweedDesc}
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.tajweedColors}
                onChange={(e) => onUpdateSettings({ tajweedColors: e.target.checked })}
                className="w-4 h-4 accent-[#0e4d3a] cursor-pointer shrink-0"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3 rounded-lg border border-[#e3e8e2] dark:border-[#21352e] bg-white dark:bg-[#0f1a16] cursor-pointer">
              <div>
                <div className="text-sm font-medium text-[#14211d] dark:text-[#ebf0ed]">
                  {t.actions.showTranslation}
                </div>
                <div className="text-xs text-[#5d6f69] dark:text-[#8ea39b]">
                  {t.views.ayahDesc}
                </div>
              </div>
              <input
                type="checkbox"
                checked={showTranslation}
                onChange={onToggleTranslation}
                className="w-4 h-4 accent-[#0e4d3a] cursor-pointer shrink-0"
              />
            </label>
          </div>
        </div>

        {/* Qari Reciter, Speed & Repeat Loop Section */}
        <div className="space-y-3 border-t border-[#e5eae4] dark:border-[#1f332c] pt-5">
          <h3 className="text-xs font-semibold text-[#556761] dark:text-[#98aca5] inline-flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5" />
            {t.settingsSheet.audioSection}
          </h3>
          <div className="space-y-2">
            <div className="p-3 rounded-lg border border-[#e3e8e2] dark:border-[#21352e] bg-white dark:bg-[#0f1a16] space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#14211d] dark:text-[#ebf0ed]">
                    {t.settingsSheet.reciterLabel}
                  </div>
                  <div className="text-xs text-[#5d6f69] dark:text-[#8ea39b]">
                    {getReciterStyleNote(settings.reciterId, language, customReciters)}
                    {' · '}
                    <span className="tabular-nums font-medium text-[#0e4d3a] dark:text-[#4bc29a]">
                      {offlineStats.reciterAudioCounts?.[settings.reciterId] ?? 0} / {TOTAL_QURAN_AYAHS}{' '}
                      {language === 'ug' ? 'ئايەت' : language === 'ar' ? 'آية' : language === 'en' ? 'ayahs' : 'ayet'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={settings.reciterId}
                  onChange={(e) => onUpdateSettings({ reciterId: e.target.value as ReciterId })}
                  className="flex-1 min-w-0 h-9 rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#13201c] px-2.5 text-xs font-medium cursor-pointer"
                >
                  {getAllAvailableReciters(customReciters).map((r) => (
                    <option key={r.id} value={r.id}>
                      {getReciterName(r.id, language, customReciters)}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={onOpenReciterManager}
                  className="h-9 px-3 rounded-lg bg-[#0e4d3a] dark:bg-[#2ea880] hover:bg-[#12614a] text-white dark:text-[#081310] text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>
                    {language === 'ug'
                      ? 'قوشۇش'
                      : language === 'ar'
                        ? 'إضافة'
                        : language === 'en'
                          ? 'Add'
                          : 'Ekle'}
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="p-3 rounded-lg border border-[#e3e8e2] dark:border-[#21352e] bg-white dark:bg-[#0f1a16] flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#14211d] dark:text-[#ebf0ed]">
                  {t.settingsSheet.speedLabel}
                </span>
                <div className="flex items-center gap-1">
                  {[0.75, 1, 1.25].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => onUpdateSettings({ playbackRate: spd })}
                      className={`px-2 py-1 rounded border text-xs tabular-nums font-medium cursor-pointer ${
                        settings.playbackRate === spd
                          ? 'border-[#0e4d3a] bg-[#0e4d3a] text-white dark:bg-[#2ea880] dark:text-[#081310]'
                          : 'border-[#d5dcd4] dark:border-[#284239]'
                      }`}
                    >
                      {spd}×
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-lg border border-[#e3e8e2] dark:border-[#21352e] bg-white dark:bg-[#0f1a16] flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#14211d] dark:text-[#ebf0ed]">
                  {t.settingsSheet.repeatLabel}
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 5].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => onUpdateSettings({ ayahRepeatCount: cnt })}
                      className={`px-2 py-1 rounded border text-xs tabular-nums font-medium cursor-pointer ${
                        settings.ayahRepeatCount === cnt
                          ? 'border-[#9a7b3b] bg-[#9a7b3b] text-white'
                          : 'border-[#d5dcd4] dark:border-[#284239]'
                      }`}
                    >
                      {cnt}×
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Feedback Alert Preferences (matches Screenshots 2 & 6) */}
        <div className="space-y-2.5 border-t border-[#e5eae4] dark:border-[#1f332c] pt-5">
          <h3 className="text-xs font-semibold text-[#556761] dark:text-[#98aca5]">
            {t.settingsSheet.feedbackSection}
          </h3>
          <div className="space-y-2">
            <label className="flex items-center justify-between gap-3 p-3 rounded-lg border border-[#e3e8e2] dark:border-[#21352e] bg-white dark:bg-[#0f1a16] cursor-pointer">
              <div>
                <div className="text-sm font-medium text-[#14211d] dark:text-[#ebf0ed]">
                  {t.settingsSheet.hapticLabel}
                </div>
                <div className="text-xs text-[#5d6f69] dark:text-[#8ea39b]">
                  {t.settingsSheet.hapticDesc}
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.hapticAlert}
                onChange={(e) => onUpdateSettings({ hapticAlert: e.target.checked })}
                className="w-4 h-4 accent-[#0e4d3a] cursor-pointer shrink-0"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3 rounded-lg border border-[#e3e8e2] dark:border-[#21352e] bg-white dark:bg-[#0f1a16] cursor-pointer">
              <div>
                <div className="text-sm font-medium text-[#14211d] dark:text-[#ebf0ed]">
                  {t.settingsSheet.soundAlertLabel}
                </div>
                <div className="text-xs text-[#5d6f69] dark:text-[#8ea39b]">
                  {t.settingsSheet.soundAlertDesc}
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.soundAlert}
                onChange={(e) => onUpdateSettings({ soundAlert: e.target.checked })}
                className="w-4 h-4 accent-[#0e4d3a] cursor-pointer shrink-0"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3 rounded-lg border border-[#e3e8e2] dark:border-[#21352e] bg-white dark:bg-[#0f1a16] cursor-pointer">
              <div>
                <div className="text-sm font-medium text-[#14211d] dark:text-[#ebf0ed]">
                  {t.settingsSheet.autoVoiceLabel}
                </div>
                <div className="text-xs text-[#5d6f69] dark:text-[#8ea39b]">
                  {t.settingsSheet.autoVoiceDesc}
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.autoVoiceCorrect}
                onChange={(e) => onUpdateSettings({ autoVoiceCorrect: e.target.checked })}
                className="w-4 h-4 accent-[#0e4d3a] cursor-pointer shrink-0"
              />
            </label>
          </div>
        </div>

        {/* Recognition Engine (Online Gemini Enhanced vs Offline Device Live) */}
        <div className="space-y-2.5 border-t border-[#e5eae4] dark:border-[#1f332c] pt-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-[#556761] dark:text-[#98aca5]">
              {t.settingsSheet.engineSection}
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#4c5e58] dark:text-[#9cb1a9]">
              {isOnline ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-[#059669]" /> {t.labels.onlineEnhanced}
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-[#d97706]" /> {t.labels.offlineLocal}
                </>
              )}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onUpdateSettings({ recognitionEngine: 'auto' })}
              className={`p-3 rounded-lg border text-start cursor-pointer transition-colors ${
                settings.recognitionEngine === 'auto'
                  ? 'border-[#0e4d3a] dark:border-[#2ea880] bg-[#0e4d3a]/6 dark:bg-[#2ea880]/12'
                  : 'border-[#e3e8e2] dark:border-[#21352e] bg-white dark:bg-[#0f1a16]'
              }`}
            >
              <div className="text-xs font-semibold text-[#14211d] dark:text-[#ebf0ed]">
                {t.settingsSheet.engineAuto}
              </div>
              <div className="text-[11px] text-[#5d6f69] dark:text-[#8ea39b] mt-1 leading-relaxed">
                {t.settingsSheet.engineAutoDesc}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onUpdateSettings({ recognitionEngine: 'offline' })}
              className={`p-3 rounded-lg border text-start cursor-pointer transition-colors ${
                settings.recognitionEngine === 'offline'
                  ? 'border-[#0e4d3a] dark:border-[#2ea880] bg-[#0e4d3a]/6 dark:bg-[#2ea880]/12'
                  : 'border-[#e3e8e2] dark:border-[#21352e] bg-white dark:bg-[#0f1a16]'
              }`}
            >
              <div className="text-xs font-semibold text-[#14211d] dark:text-[#ebf0ed]">
                {t.settingsSheet.engineOffline}
              </div>
              <div className="text-[11px] text-[#5d6f69] dark:text-[#8ea39b] mt-1 leading-relaxed">
                {t.settingsSheet.engineOfflineDesc}
              </div>
            </button>
          </div>
        </div>

        {/* Offline Storage Manager */}
        <div className="space-y-3 border-t border-[#e5eae4] dark:border-[#1f332c] pt-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-[#556761] dark:text-[#98aca5] inline-flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5" />
              {t.settingsSheet.offlineSection}
            </h3>
            <span className="text-xs tabular-nums text-[#42544e] dark:text-[#b2c5be]">
              {offlineStats.cachedUniquePages} / 604 · {offlineStats.cachedAudioCount} mp3
            </span>
          </div>

          <p className="text-xs text-[#5d6f69] dark:text-[#8ea39b] leading-relaxed">
            {t.settingsSheet.offlineReadyHint}
          </p>

          {downloadProgress.active ? (
            <div className="p-3.5 rounded-xl border border-[#0e4d3a]/30 bg-[#0e4d3a]/6 dark:bg-[#2ea880]/12 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-medium text-[#0e4d3a] dark:text-[#5ad2aa]">
                <span className="inline-flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  {downloadProgress.label}
                </span>
                <span className="tabular-nums">
                  {downloadProgress.current} / {downloadProgress.total} ({pct}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#dce3dc] dark:bg-[#21352e] overflow-hidden">
                <div
                  className="h-full bg-[#0e4d3a] dark:bg-[#2ea880] transition-all duration-200"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <button
                type="button"
                onClick={onCancelDownload}
                className="text-xs font-medium text-[#dc2626] dark:text-[#f87171] hover:underline cursor-pointer"
              >
                {t.actions.cancelDownload}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!isOnline}
                onClick={onDownloadCurrentPage}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0f1a16] text-xs font-medium text-[#14211d] dark:text-[#ebf0ed] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] disabled:opacity-45 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#0e4d3a] dark:text-[#4bc29a]" />
                <span className="truncate">
                  {t.actions.downloadPage} ({currentPage})
                </span>
              </button>

              <button
                type="button"
                disabled={!isOnline}
                onClick={onDownloadCurrentJuz}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0f1a16] text-xs font-medium text-[#14211d] dark:text-[#ebf0ed] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] disabled:opacity-45 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#0e4d3a] dark:text-[#4bc29a]" />
                <span className="truncate">
                  {t.actions.downloadJuz} ({currentJuz})
                </span>
              </button>

              <button
                type="button"
                disabled={!isOnline}
                onClick={onDownloadJuz30}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0f1a16] text-xs font-medium text-[#14211d] dark:text-[#ebf0ed] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] disabled:opacity-45 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#9a7b3b]" />
                <span className="truncate">{t.actions.downloadJuz30}</span>
              </button>

              <button
                type="button"
                disabled={!isOnline}
                onClick={onDownloadAllText}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#d5dcd4] dark:border-[#284239] bg-white dark:bg-[#0f1a16] text-xs font-medium text-[#14211d] dark:text-[#ebf0ed] hover:bg-[#edf1ec] dark:hover:bg-[#1b2f29] disabled:opacity-45 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#9a7b3b]" />
                <span className="truncate">{t.actions.downloadAllText}</span>
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={onClearOfflineCache}
              className="inline-flex items-center gap-1.5 text-xs text-[#6b7d76] hover:text-[#dc2626] dark:text-[#8ea39b] dark:hover:text-[#f87171] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.actions.clearOfflineCache}</span>
            </button>

            <div className="min-w-[140px]">
              <PWAInstallButton t={t} compact />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
