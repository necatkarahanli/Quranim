import { useState, type ReactNode } from 'react';
import {
  AlertOctagon,
  Bell,
  BookOpen,
  BookText,
  Brain,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleMinus,
  Download,
  EyeOff,
  Globe,
  HardDrive,
  Highlighter,
  Info,
  Languages,
  Layers,
  Loader2,
  Lock,
  Mic,
  Minus,
  Moon,
  Play,
  Plus,
  Radio,
  Smartphone,
  Square,
  Sun,
  Trash2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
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
  HideMode,
  Language,
  QuranFontId,
  ReciterId,
  ThemePreference,
  ViewMode,
} from '../types';

interface OfflineDownloadProgress {
  active: boolean;
  label: string;
  current: number;
  total: number;
}

type SettingsScreen =
  | 'root'
  | 'install'
  | 'recite'
  | 'listen'
  | 'layout'
  | 'hiding'
  | 'highlighting'
  | 'tajweed-rules'
  | 'language'
  | 'theme'
  | 'reminders'
  | 'mistake-feedback'
  | 'start-end'
  | 'connection-error'
  | 'exam-mode'
  | 'translations'
  | 'tafsir'
  | 'privacy'
  | 'clear-confirm';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  t: Translations;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  theme: 'light' | 'dark';
  themePreference: ThemePreference;
  onChangeThemePreference: (pref: ThemePreference) => void;
  isOnline: boolean;
  currentPage: number;
  currentJuz: number;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  hideMode: HideMode;
  onChangeHideMode: (mode: HideMode) => void;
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
  onClearAllRecitationHistory: () => void;
}

// Smooth Tarteel-style pill switch (mint #55e6a5 when ON, neutral gray when OFF)
function MintToggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[32px] w-[54px] shrink-0 items-center rounded-full border-2 border-transparent transition-colors duration-200 cursor-pointer ${
        checked ? 'bg-[#55e6a5]' : 'bg-[#e3e3e6] dark:bg-[#3a3a3d]'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-[26px] w-[26px] transform rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.2)] transition-transform duration-200 ${
          checked ? 'translate-x-[23px]' : 'translate-x-[1px]'
        }`}
      />
    </button>
  );
}

function GroupSection({ title, children, note }: { title?: string; children: ReactNode; note?: string }) {
  return (
    <div className="space-y-2">
      {title && (
        <h3 className="px-4 text-[14.5px] font-medium text-[#6b6b70] dark:text-[#9a9aa1]">
          {title}
        </h3>
      )}
      <div className="overflow-hidden rounded-[20px] bg-white dark:bg-[#1f1f1f] border border-[#ebebee] dark:border-[#2c2c2e] divide-y divide-[#f1f1f3] dark:divide-[#2b2b2e]">
        {children}
      </div>
      {note && (
        <p className="px-4 pt-0.5 text-[13px] leading-[1.45] text-[#7c7c82] dark:text-[#8e8e95]">
          {note}
        </p>
      )}
    </div>
  );
}

function SettingsRow({
  icon,
  label,
  value,
  onClick,
  rightSlot,
  destructive = false,
  showChevron = true,
}: {
  icon: ReactNode;
  label: string;
  value?: string;
  onClick?: () => void;
  rightSlot?: ReactNode;
  destructive?: boolean;
  showChevron?: boolean;
}) {
  const inner = (
    <>
      <span className="flex items-center gap-3.5 min-w-0">
        <span
          className={`w-6 h-6 inline-flex items-center justify-center shrink-0 ${
            destructive
              ? 'text-[#111111] dark:text-[#f2f2f2]'
              : 'text-[#111111] dark:text-[#f2f2f2]'
          }`}
        >
          {icon}
        </span>
        <span
          className={`text-[16px] font-normal truncate ${
            destructive ? 'text-[#e05252] dark:text-[#f87171]' : 'text-[#111111] dark:text-[#f5f5f5]'
          }`}
        >
          {label}
        </span>
      </span>
      <span className="flex items-center gap-2 shrink-0">
        {value && (
          <span className="text-[15px] text-[#6b6b70] dark:text-[#9a9aa1] max-w-[125px] truncate">
            {value}
          </span>
        )}
        {rightSlot}
        {!rightSlot && showChevron && (
          <ChevronRight className="w-[18px] h-[18px] text-[#b4b4ba] dark:text-[#6e6e73]" />
        )}
      </span>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="w-full min-h-[54px] px-4 py-2.5 flex items-center justify-between gap-3 text-start hover:bg-[#f7f7f9] dark:hover:bg-[#272729] active:bg-[#efefef] dark:active:bg-[#2f2f32] transition-colors cursor-pointer"
      >
        {inner}
      </button>
    );
  }

  return (
    <div className="w-full min-h-[54px] px-4 py-2.5 flex items-center justify-between gap-3 text-start">
      {inner}
    </div>
  );
}

export function SettingsModal({
  open,
  onClose,
  t,
  language,
  onChangeLanguage,
  theme,
  themePreference,
  onChangeThemePreference,
  isOnline,
  currentPage,
  currentJuz,
  viewMode,
  onChangeViewMode,
  hideMode,
  onChangeHideMode,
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
  onClearAllRecitationHistory,
}: SettingsModalProps) {
  const [screen, setScreen] = useState<SettingsScreen>('root');
  const [deletedBanner, setDeletedBanner] = useState(false);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  if (!open) return null;

  const isTr = language === 'tr';
  const isUg = language === 'ug';
  const isAr = language === 'ar';

  const pick = (tr: string, ug: string, ar: string, en: string) =>
    isUg ? ug : isAr ? ar : isTr ? tr : en;

  const handleClose = () => {
    setScreen('root');
    setDeletedBanner(false);
    onClose();
  };

  const handleBack = () => {
    if (screen === 'tajweed-rules') setScreen('highlighting');
    else if (screen === 'root') handleClose();
    else setScreen('root');
  };

  const activeLangLabel =
    LANGUAGE_OPTIONS.find((o) => o.code === language)?.label || 'Türkçe';

  const themeValueLabel =
    themePreference === 'auto'
      ? pick(
          theme === 'dark' ? 'Otomatik (Koyu)' : 'Otomatik (Açık)',
          theme === 'dark' ? 'ئاپتوماتىك (كېچە)' : 'ئاپتوماتىك (كۈندۈز)',
          theme === 'dark' ? 'تلقائي (داكن)' : 'تلقائي (فاتح)',
          theme === 'dark' ? 'Auto (Dark)' : 'Auto (Light)',
        )
      : themePreference === 'dark'
        ? pick('Koyu', 'كېچە', 'داكن', 'Dark')
        : pick('Açık', 'كۈندۈز', 'فاتح', 'Light');

  const screenTitle: Record<SettingsScreen, string> = {
    root: pick('Ayarlar', 'تەڭشەكلەر', 'الإعدادات', 'Settings'),
    install: pick('Uygulamayı Yükle', 'ئەپنى قاچىلاش', 'تثبيت التطبيق', 'Install App'),
    recite: pick('Kıraat', 'قىرائەت', 'التلاوة', 'Recitation'),
    listen: pick('Dinleme', 'ئاڭلاش', 'الاستماع', 'Listening'),
    layout: pick('Mushaf Düzeni', 'مۇسھەپ كۆرۈنۈشى', 'تنسيق المصحف', 'Mushaf Layout'),
    hiding: pick('Ayet Gizleme', 'ئايەت يوشۇرۇش', 'إخفاء الآيات', 'Verse Hiding'),
    highlighting: pick('Vurgulama', 'گەۋدىلەندۈرۈش', 'التمييز', 'Highlighting'),
    'tajweed-rules': pick('Tecvid Kuralları', 'تەجۋىد قائىدىلىرى', 'أحكام التجويد', 'Tajweed Rules'),
    language: pick('Dil', 'تىل', 'اللغة', 'Language'),
    theme: pick('Tema', 'تېما', 'المظهر', 'Theme'),
    reminders: pick('Hatırlatıcılar', 'ئەسكەرتىشلەر', 'التذكيرات', 'Reminders'),
    'mistake-feedback': pick('Hata Geri Bildirimi', 'خاتالىق ئاگاھلاندۇرۇش', 'تنبيه الأخطاء', 'Mistake Feedback'),
    'start-end': pick('Kıraat Başlangıcı ve Bitişi', 'باشلاش ۋە توختىتىش', 'بداية ونهاية التلاوة', 'Start & Stop Cue'),
    'connection-error': pick('Bağlantı Hatası', 'ئۇلىنىش خاتالىقى', 'خطأ الاتصال', 'Connection Error'),
    'exam-mode': pick('Sınama Modu', 'سىناق ھالىتى', 'وضع الاختبار', 'Exam Mode'),
    translations: pick('Mealler', 'تەرجىمىلەر', 'الترجمات', 'Translations'),
    tafsir: pick('Tefsir', 'تەپسىر', 'التفسير', 'Tafsir'),
    privacy: pick('Veri Kullanımı', 'سانلىق مەلۇمات', 'استخدام البيانات', 'Data Usage'),
    'clear-confirm': pick('Kayıtları Sil', 'خاتىرىلەرنى ئۆچۈرۈش', 'حذف السجلات', 'Delete Records'),
  };

  const layoutOptions: { id: ViewMode; title: string; desc: string }[] = [
    { id: 'medina', title: t.views.medina, desc: t.views.medinaDesc },
    { id: 'adaptive', title: t.views.adaptive, desc: t.views.adaptiveDesc },
    { id: 'ayah', title: t.views.ayah, desc: t.views.ayahDesc },
    { id: 'word', title: t.views.word, desc: t.views.wordDesc },
  ];

  const hideOptions: { id: HideMode; title: string; desc: string }[] = [
    {
      id: 'blocks',
      title: pick('Kelime Blokları', 'سۆز توساقلىرى', 'كتل الكلمات', 'Word Blocks'),
      desc: pick('Kelimeleri yumuşak bloklarla gizler.', 'سۆزلەرنى توساقلار بىلەن يوشۇرىدۇ.', 'يخفي الكلمات بكتل ناعمة.', 'Masks words with soft blocks.'),
    },
    {
      id: 'lines',
      title: pick('Çizgili Satırlar', 'سىزىقلىق قۇرلار', 'أسطر مفرغة', 'Ruled Lines'),
      desc: pick('Gerçek ezber sayfası gibi boş çizgiler gösterir.', 'ئەسلى يادلاش بېتىدەك بوش سىزىق كۆرسىتىدۇ.', 'يظهر أسطراً فارغة مثل صفحة الحفظ.', 'Shows blank ruled lines like a memorization page.'),
    },
    {
      id: 'blur',
      title: pick('Bulanıklaştırma', 'تۇتۇقلاشتۇرۇش', 'تمويه', 'Blur'),
      desc: pick('Kelimeleri bulanıklaştırır, dokununca açılır.', 'سۆزلەرنى تۇتۇق قىلىپ چەكسە ئېچىلىدۇ.', 'يُموّه الكلمات وتظهر عند اللمس.', 'Blurs words until tapped.'),
    },
    {
      id: 'first-letter',
      title: pick('İlk Harf İpucu', 'تۇنجى ھەرىپ ئىپتىخاسى', 'أول حرف', 'First Letter'),
      desc: pick('Her kelimenin sadece ilk harfini gösterir.', 'ھەر سۆزنىڭ پەقەت تۇنجى ھەرپىنى كۆرسىتىدۇ.', 'يظهر أول حرف فقط من كل كلمة.', 'Reveals only the first letter of each word.'),
    },
    {
      id: 'none',
      title: pick('Hepsini Göster', 'ھەممىسىنى كۆرسىتىش', 'إظهار الكل', 'Show All'),
      desc: pick('Hiçbir kelime gizlenmez.', 'ھېچقانداق سۆز يوشۇرۇلمايدۇ.', 'لا يتم إخفاء أي كلمة.', 'No words are hidden.'),
    },
  ];

  const pct =
    downloadProgress.total > 0
      ? Math.round((downloadProgress.current / downloadProgress.total) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] sm:p-4"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={screenTitle[screen]}
        onClick={(e) => e.stopPropagation()}
        dir="ltr"
        className="w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-[440px] flex flex-col bg-[#f5f5f7] dark:bg-[#121212] sm:rounded-[28px] overflow-hidden shadow-2xl border-0 sm:border sm:border-[#e5e7eb] dark:sm:border-[#2a2a2a]"
      >
        {/* Exact Tarteel Settings Header: circular [<] on left, bold/clean title on right */}
        <div className="shrink-0 flex items-center justify-between px-4 pt-[max(14px,env(safe-area-inset-top))] sm:pt-5 pb-3 bg-[#f5f5f7]/95 dark:bg-[#121212]/95 backdrop-blur-md">
          <button
            type="button"
            onClick={handleBack}
            aria-label={pick('Geri', 'قايتىش', 'رجوع', 'Back')}
            className="w-10 h-10 rounded-full bg-white dark:bg-[#202020] border border-[#e6e6e9] dark:border-[#323235] shadow-[0_1px_2px_rgba(0,0,0,0.04)] inline-flex items-center justify-center text-[#111111] dark:text-[#f5f5f5] hover:bg-[#f0f0f3] dark:hover:bg-[#2c2c2f] transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.2]" />
          </button>
          <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[#111111] dark:text-[#f5f5f5] truncate ps-3">
            {screenTitle[screen]}
          </h2>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto quiet-scroll px-4 pt-2 pb-[max(28px,env(safe-area-inset-bottom))] space-y-6">
          {/* ROOT SCREEN — Pixel-faithful replica of Screenshots 065731 & 065737 */}
          {screen === 'root' && (
            <>
              {deletedBanner && (
                <div className="rounded-[16px] bg-[#55e6a5]/20 border border-[#55e6a5]/40 px-4 py-3 text-sm font-medium text-[#0c6b43] dark:text-[#55e6a5] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {pick(
                      'Tüm kıraat kayıtları temizlendi.',
                      'بارلىق قىرائەت خاتىرىلىرى ئۆچۈرۈلدى.',
                      'تم حذف جميع سجلات التلاوة.',
                      'All recitation records cleared.',
                    )}
                  </span>
                </div>
              )}

              {!isInstalled && (
                <GroupSection title={pick('Uygulama', 'ئەپ', 'التطبيق', 'App')}>
                  <SettingsRow
                    icon={<Smartphone className="w-[21px] h-[21px] text-[#149964] dark:text-[#55e6a5]" />}
                    label={pick('Uygulamayı Telefona Yükle', 'ئەپنى تېلېفونغا قاچىلاش', 'تثبيت التطبيق على الهاتف', 'Install Standalone App')}
                    value={pick('Önerilir', 'تەۋسىيە', 'مُوصى به', 'Recommended')}
                    onClick={() => {
                      if (isInstallable) {
                        install();
                      } else {
                        setScreen('install');
                      }
                    }}
                  />
                </GroupSection>
              )}

              <GroupSection title={pick('Kullanım Modları', 'ئىشلىتىش ھالىتى', 'أوضاع الاستخدام', 'Usage Modes')}>
                <SettingsRow
                  icon={<Mic className="w-[20px] h-[20px] fill-current stroke-[1.8]" />}
                  label={pick('Kıraat', 'قىرائەت', 'التلاوة', 'Recitation')}
                  onClick={() => setScreen('recite')}
                />
                <SettingsRow
                  icon={<Play className="w-[19px] h-[19px] fill-current" />}
                  label={pick('Dinleme', 'ئاڭلاش', 'الاستماع', 'Listening')}
                  onClick={() => setScreen('listen')}
                />
              </GroupSection>

              <GroupSection title={pick("Kur'an Görünümü", 'قۇرئان كۆرۈنۈشى', 'عرض القرآن', 'Quran Appearance')}>
                <SettingsRow
                  icon={<BookOpen className="w-[20px] h-[20px]" />}
                  label={pick('Mushaf Düzeni', 'مۇسھەپ كۆرۈنۈشى', 'تنسيق المصحف', 'Mushaf Layout')}
                  onClick={() => setScreen('layout')}
                />
                <SettingsRow
                  icon={<EyeOff className="w-[20px] h-[20px]" />}
                  label={pick('Ayet Gizleme', 'ئايەت يوشۇرۇش', 'إخفاء الآيات', 'Verse Hiding')}
                  onClick={() => setScreen('hiding')}
                />
                <SettingsRow
                  icon={<Highlighter className="w-[20px] h-[20px]" />}
                  label={pick('Vurgulama', 'گەۋدىلەندۈرۈش', 'التمييز', 'Highlighting')}
                  onClick={() => setScreen('highlighting')}
                />
              </GroupSection>

              <GroupSection title={pick('Görünüm', 'كۆرۈنۈش', 'المظهر', 'Appearance')}>
                <SettingsRow
                  icon={<Globe className="w-[20px] h-[20px]" />}
                  label={pick('Dil', 'تىل', 'اللغة', 'Language')}
                  value={activeLangLabel}
                  onClick={() => setScreen('language')}
                />
                <SettingsRow
                  icon={<Sun className="w-[20px] h-[20px]" />}
                  label={pick('Tema', 'تېما', 'السمة', 'Theme')}
                  value={themeValueLabel}
                  onClick={() => setScreen('theme')}
                />
              </GroupSection>

              <GroupSection title={pick('Bildirimler', 'ئۇقتۇرۇشلار', 'الإشعارات', 'Notifications')}>
                <SettingsRow
                  icon={<Bell className="w-[20px] h-[20px] fill-current" />}
                  label={pick('Hatırlatıcılar', 'ئەسكەرتىشلەر', 'التذكيرات', 'Reminders')}
                  onClick={() => setScreen('reminders')}
                />
              </GroupSection>

              <GroupSection
                title={pick(
                  'Sesli ve Titreşimli Geri Bildirim',
                  'ئاۋازلىق ۋە تىترەش ئىنكاسى',
                  'التنبيهات الصوتية والاهتزاز',
                  'Audio & Haptic Feedback',
                )}
              >
                <SettingsRow
                  icon={<AlertOctagon className="w-[20px] h-[20px]" />}
                  label={pick('Hata Geri Bildirimi', 'خاتالىق ئىنكاسى', 'تنبيه الأخطاء', 'Mistake Feedback')}
                  onClick={() => setScreen('mistake-feedback')}
                />
                <SettingsRow
                  icon={<Square className="w-[18px] h-[18px] rounded-[3px] fill-current" />}
                  label={pick('Kıraat Başlangıcı ve Bitişi', 'باشلاش ۋە ئاخىرلىشىش', 'بداية ونهاية التلاوة', 'Recitation Start & End')}
                  onClick={() => setScreen('start-end')}
                />
                <SettingsRow
                  icon={<WifiOff className="w-[20px] h-[20px]" />}
                  label={pick('Bağlantı Hatası', 'ئۇلىنىش خاتالىقى', 'خطأ الاتصال', 'Connection Error')}
                  onClick={() => setScreen('connection-error')}
                />
                <SettingsRow
                  icon={<Brain className="w-[20px] h-[20px]" />}
                  label={pick('Sınama Modu', 'سىناق ھالىتى', 'وضع الاختبار', 'Exam Mode')}
                  onClick={() => setScreen('exam-mode')}
                />
              </GroupSection>

              <GroupSection title={pick('İndirmeler', 'چۈشۈرۈلمىلەر', 'التنزيلات', 'Downloads')}>
                <SettingsRow
                  icon={<Radio className="w-[20px] h-[20px]" />}
                  label={pick('Kâriler', 'قارىلار', 'القُرّاء', 'Reciters')}
                  onClick={onOpenReciterManager}
                />
                <SettingsRow
                  icon={<Languages className="w-[20px] h-[20px]" />}
                  label={pick('Mealler', 'تەرجىمىلەر', 'الترجمات', 'Translations')}
                  onClick={() => setScreen('translations')}
                />
                <SettingsRow
                  icon={<BookText className="w-[20px] h-[20px]" />}
                  label={pick('Tefsir', 'تەپسىر', 'التفسير', 'Tafsir')}
                  onClick={() => setScreen('tafsir')}
                />
              </GroupSection>

              <GroupSection title={pick('Gizlilik', 'مەخپىيەتلىك', 'الخصوصية', 'Privacy')}>
                <SettingsRow
                  icon={<Lock className="w-[20px] h-[20px] fill-current" />}
                  label={pick('Veri Kullanımı', 'سانلىق مەلۇمات ئىشلىتىش', 'استخدام البيانات', 'Data Usage')}
                  onClick={() => setScreen('privacy')}
                />
                <SettingsRow
                  icon={<CircleMinus className="w-[20px] h-[20px] fill-current" />}
                  label={pick(
                    'Tüm Kıraat Kayıtlarını Sil',
                    'بارلىق قىرائەت خاتىرىلىرىنى ئۆچۈرۈش',
                    'حذف جميع سجلات التلاوة',
                    'Delete All Recitation Records',
                  )}
                  destructive
                  onClick={() => setScreen('clear-confirm')}
                />
              </GroupSection>
            </>
          )}

          {/* VURGULAMA SUB-SCREEN — 1:1 copy of Screenshot 065722 */}
          {screen === 'highlighting' && (
            <>
              <GroupSection
                title={pick('Tecvid', 'تەجۋىد', 'التجويد', 'Tajweed')}
                note={pick(
                  'Tecvid kurallarına göre harfleri farklı renklerle renklendirerek, tilavet sırasında hangi kuralların uygulanacağını kolayca anlamanızı sağlar.',
                  'تەجۋىد قائىدىلىرىگە ئاساسەن ھەرپلەرنى رەڭلەپ، تىلاۋەت جەريانىدا قايسى قائىدىنى ئىشلىتىشنى ئاسان چۈشىنىشىڭىزگە ياردەم بېرىدۇ.',
                  'تلوين الحروف حسب أحكام التجويد لمساعدتك على معرفة الحكم المناسب بسهولة أثناء التلاوة.',
                  'Color-codes letters by Tajweed rules so you can easily see which rule applies while reciting.',
                )}
              >
                <SettingsRow
                  icon={
                    <span
                      dir="rtl"
                      className="font-quran text-[24px] leading-none text-[#a82626] dark:text-[#f87171] select-none -mt-1"
                    >
                      و
                    </span>
                  }
                  label={pick(
                    'Tecvid Renklerini Göster',
                    'تەجۋىد رەڭلىرىنى كۆرسىتىش',
                    'إظهار ألوان التجويد',
                    'Show Tajweed Colors',
                  )}
                  rightSlot={
                    <MintToggle
                      checked={settings.tajweedColors}
                      onChange={(val) => onUpdateSettings({ tajweedColors: val })}
                      label={pick('Tecvid Renklerini Göster', 'تەجۋىد رەڭلىرىنى كۆرسىتىش', 'إظهار ألوان التجويد', 'Show Tajweed Colors')}
                    />
                  }
                />
                <SettingsRow
                  icon={<Info className="w-[21px] h-[21px]" />}
                  label={pick('Tecvid Kuralları', 'تەجۋىد قائىدىلىرى', 'أحكام التجويد', 'Tajweed Rules')}
                  onClick={() => setScreen('tajweed-rules')}
                />
              </GroupSection>

              <GroupSection
                title={pick('Hatalar', 'خاتالىقلار', 'الأخطاء', 'Mistakes')}
                note={pick(
                  'Hata yapma sıklığına göre sıkça yaptığınız hataları öne çıkarın.',
                  'كۆپ قىلىدىغان خاتالىقلىرىڭىزنى تەكرارلىنىش قېتىمىغا ئاساسەن گەۋدىلەندۈرۈڭ.',
                  'أبرز الأخطاء التي تكررها كثيراً حسب تكرارها.',
                  'Highlight words you frequently miss based on your history.',
                )}
              >
                <SettingsRow
                  icon={<Highlighter className="w-[20px] h-[20px]" />}
                  label={pick(
                    'Hata geçmişini vurgula',
                    'خاتالىق تارىخىنى گەۋدىلەندۈرۈش',
                    'تمييز سجل الأخطاء',
                    'Highlight mistake history',
                  )}
                  rightSlot={
                    <MintToggle
                      checked={settings.highlightMistakeHistory}
                      onChange={(val) => onUpdateSettings({ highlightMistakeHistory: val })}
                      label={pick('Hata geçmişini vurgula', 'خاتالىق تارىخىنى گەۋدىلەندۈرۈش', 'تمييز سجل الأخطاء', 'Highlight mistake history')}
                    />
                  }
                />
              </GroupSection>

              <GroupSection
                title={pick('Benzer İfadeler', 'ئوخشاش ئىپادىلەر', 'المتشابهات', 'Similar Phrases')}
                note={pick(
                  'Benzer ifadeleri (Müteşabihat) farklı renklerle renklendirerek kalıpları tespit et ve farklı ayetleri karıştırmaktan kaçın.',
                  'ئوخشاش ئىپادىلەرنى (مۇتەشابىھات) رەڭلەپ قېلىپلارنى تونۇڭ ۋە ئايەتلەرنى ئارىلاشتۇرۇشتىن ساقلىنىڭ.',
                  'لوّن العبارات المتشابهة لاكتشاف الأنماط وتجنب الخلط بين الآيات.',
                  'Color-code similar phrases (Mutashabihat) to spot patterns and avoid mixing verses.',
                )}
              >
                <SettingsRow
                  icon={<Layers className="w-[20px] h-[20px]" />}
                  label={pick(
                    'Benzer ifadeleri renklendir',
                    'ئوخشاش ئىپادىلەرنى رەڭلەش',
                    'تلوين العبارات المتشابهة',
                    'Highlight similar phrases',
                  )}
                  rightSlot={
                    <MintToggle
                      checked={settings.highlightSimilarPhrases}
                      onChange={(val) => onUpdateSettings({ highlightSimilarPhrases: val })}
                      label={pick('Benzer ifadeleri renklendir', 'ئوخشاش ئىپادىلەرنى رەڭلەش', 'تلوين العبارات المتشابهة', 'Highlight similar phrases')}
                    />
                  }
                />
              </GroupSection>
            </>
          )}

          {/* TAJWEED RULES LEGEND */}
          {screen === 'tajweed-rules' && (
            <GroupSection
              title={pick('Renk Rehberi', 'رەڭ قوللانمىسى', 'دليل الألوان', 'Color Legend')}
              note={pick(
                'Renkler çevrimdışı olarak Medine Mushafı metnine uygulanır.',
                'رەڭلەر تور بولمىسىمۇ مەدىنە مۇسھەپىگە قوللىنىلىدۇ.',
                'تُطبّق الألوان دون إنترنت مباشرة على مصحف المدينة.',
                'Colors are applied offline directly to the Medina Mushaf text.',
              )}
            >
              {[
                {
                  color: 'bg-[#0b5a8a] dark:bg-[#6bc5f8]',
                  title: pick('Kalkale', 'قەلقەلە', 'القلقلة', 'Qalqalah'),
                  desc: pick('ق ط ب ج د cezimli harfler — yankılı okuma', 'سۈكۈنلۈك ق ط ب ج د ھەرپلىرى', 'حروف ق ط ب ج د الساكنة', 'Echoing stop letters: ق ط ب ج د'),
                },
                {
                  color: 'bg-[#0e623f] dark:bg-[#5ce0a8]',
                  title: pick('Gunne / İhfa / İdgam', 'غۇننە / ئىخفا / ئىدغام', 'الغنة والإخفاء والإدغام', 'Ghunnah / Ikhfa / Idgham'),
                  desc: pick('Şeddeli nun/mim ve genizden uzatılan geçişler', 'نّ مّ ۋە غۇننىلىك ئوقۇش', 'النون والميم المشددتان والغنة', 'Nasalized noon/meem sounds'),
                },
                {
                  color: 'bg-[#9e3f0f] dark:bg-[#fca86d]',
                  title: pick('Med (Uzatma)', 'مەد (سوزۇش)', 'المد', 'Madd (Elongation)'),
                  desc: pick('Med işareti ve hançer elif ile uzatmalar', 'مەد بەلگىسى ۋە خەنجەر ئەلىف', 'علامة المد والألف الخنجرية', 'Maddah and dagger alef elongations'),
                },
                {
                  color: 'bg-[#73807c] dark:bg-[#8ea19a]',
                  title: pick('Sessiz / Vasıl Harfi', 'ئوقۇلمايدىغان ھەرىپ', 'حرف ساكن / همزة وصل', 'Silent / Wasla'),
                  desc: pick('Hemze-i vasıl ve geçişte düşen harfler', 'ۋاسل ھەمزىسى ۋە ئوقۇلمايدىغان ھەرپلەر', 'همزة الوصل والحروف غير المنطوقة', 'Silent letters in continuous reading'),
                },
              ].map((item) => (
                <div key={item.title} className="px-4 py-3.5 flex items-start gap-3">
                  <span className={`mt-1.5 w-3.5 h-3.5 rounded-full shrink-0 ${item.color}`} />
                  <div>
                    <div className="text-[15px] font-medium text-[#111111] dark:text-[#f5f5f5]">
                      {item.title}
                    </div>
                    <div className="text-[13px] text-[#6b6b70] dark:text-[#9a9aa1] mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                </div>
              ))}
            </GroupSection>
          )}

          {/* INSTALL STANDALONE APP GUIDE ("Veb üzerinde değil uygulamada çalışması lazım") */}
          {screen === 'install' && (
            <>
              <div className="rounded-[20px] bg-white dark:bg-[#1f1f1f] border border-[#ebebee] dark:border-[#2c2c2e] p-5 text-center space-y-3">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-[#55e6a5]/20 flex items-center justify-center">
                  <Smartphone className="w-7 h-7 text-[#128c5c] dark:text-[#55e6a5]" />
                </div>
                <h3 className="text-[18px] font-semibold text-[#111111] dark:text-[#f5f5f5]">
                  {pick('Gerçek Uygulama Gibi Kullanın', 'ھەقىقىي ئەپتەك ئىشلىتىڭ', 'استخدمه كتطبيق مستقل', 'Launch as a Standalone App')}
                </h3>
                <p className="text-[13.5px] leading-relaxed text-[#6b6b70] dark:text-[#9a9aa1]">
                  {pick(
                    'Tarayıcı adres çubuğu olmadan, tam ekran ve çevrimdışı çalışan uygulama simgesiyle telefonunuza ekleyin.',
                    'تور كۆرگۈچ ئادرېس سىزىقىسىز، تولۇق ئېكران ۋە تورسىز ئىشلەيدىغان ئەپ سۈپىتىدە قوشۇڭ.',
                    'أضفه إلى شاشتك الرئيسية ليعمل بملء الشاشة وبدون شريط المتصفح وبدون إنترنت.',
                    'Add Kur’an’ım to your home screen to run full-screen without browser bars and offline.',
                  )}
                </p>
                {isInstallable && (
                  <button
                    type="button"
                    onClick={install}
                    className="w-full h-12 rounded-full bg-[#55e6a5] hover:bg-[#45d896] text-[#092117] text-[15px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    {pick('Şimdi Telefona Yükle', 'ھازىر قاچىلاش', 'تثبيت الآن', 'Install Now')}
                  </button>
                )}
              </div>

              <GroupSection
                title={
                  isIOS
                    ? pick('iPhone / iPad (Safari)', 'iPhone / iPad (Safari)', 'آيفون / آيباد (Safari)', 'iPhone / iPad (Safari)')
                    : pick('Android (Chrome)', 'Android (Chrome)', 'أندرويد (Chrome)', 'Android (Chrome)')
                }
              >
                <div className="px-4 py-3.5 text-[14px] text-[#333338] dark:text-[#d4d4d8] space-y-2.5 leading-relaxed">
                  {isIOS ? (
                    <>
                      <p>1. {pick('Alt çubuktaki Paylaş (↑) simgesine dokunun.', 'ئاستىدىكى ھەمبەھىرلەش (↑) كۇنۇپكىسىنى بېسىڭ.', 'اضغط على زر المشاركة (↑) في الأسفل.', 'Tap the Share (↑) button in Safari.')}</p>
                      <p>2. {pick('Listede "Ana Ekrana Ekle" seçeneğini seçin.', '"باش ئېكرانغا قوشۇش" نى تاللاڭ.', 'اختر "إضافة إلى الشاشة الرئيسية".', 'Scroll and tap "Add to Home Screen".')}</p>
                      <p>3. {pick('Sağ üstten "Ekle"ye basın. Artık tam ekran uygulama olarak açılır.', '"قوشۇش" نى بېسىڭ.', 'اضغط على "إضافة" ليفتح كتطبيق مستقل.', 'Tap "Add" to launch full-screen like a native app.')}</p>
                    </>
                  ) : (
                    <>
                      <p>1. {pick('Tarayıcının sağ üst köşesindeki ⋮ menüye dokunun.', 'ئوڭ ئۈستىدىكى ⋮ تىزىملىكنى بېسىڭ.', 'اضغط على قائمة ⋮ في أعلى المتصفح.', 'Tap the ⋮ menu in the top corner of Chrome.')}</p>
                      <p>2. {pick('"Uygulamayı yükle" veya "Ana ekrana ekle" seçeneğine dokunun.', '"ئەپنى قاچىلاش" ياكى "باش ئېكرانغا قوشۇش" نى بېسىڭ.', 'اضغط على "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية".', 'Tap "Install app" or "Add to Home screen".')}</p>
                      <p>3. {pick('Kur’an’ım simgesi ana ekrana gelir ve tarayıcı olmadan açılır.', 'ئەپ سىنبەلگىسى باش ئېكرانغا چىقىدۇ.', 'ستظهر أيقونة التطبيق ويعمل بملء الشاشة.', 'Open the icon from your home screen with no browser bar.')}</p>
                    </>
                  )}
                </div>
              </GroupSection>
            </>
          )}

          {/* RECITE SUB-SCREEN */}
          {screen === 'recite' && (
            <>
              <GroupSection
                title={pick('Ses Algılama Motoru', 'ئاۋاز تونۇش ماتورى', 'محرك التعرف على الصوت', 'Recognition Engine')}
              >
                <SettingsRow
                  icon={<Wifi className="w-5 h-5" />}
                  label={t.settingsSheet.engineAuto}
                  rightSlot={
                    settings.recognitionEngine === 'auto' ? (
                      <Check className="w-5 h-5 text-[#149964] dark:text-[#55e6a5]" />
                    ) : null
                  }
                  onClick={() => onUpdateSettings({ recognitionEngine: 'auto' })}
                />
                <SettingsRow
                  icon={<WifiOff className="w-5 h-5" />}
                  label={t.settingsSheet.engineOffline}
                  rightSlot={
                    settings.recognitionEngine === 'offline' ? (
                      <Check className="w-5 h-5 text-[#149964] dark:text-[#55e6a5]" />
                    ) : null
                  }
                  onClick={() => onUpdateSettings({ recognitionEngine: 'offline' })}
                />
              </GroupSection>

              <GroupSection
                title={pick("Kur'an Yazı Fontu", 'قۇرئان خەت نۇسخىسى', 'خط المصحف', 'Quran Font')}
              >
                <div className="p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] text-[#6b6b70] dark:text-[#9a9aa1]">
                      {pick('Yazı Boyutu', 'خەت چوڭلۇقى', 'حجم الخط', 'Font Size')}
                    </span>
                    <div className="inline-flex items-center rounded-full border border-[#e0e2e5] dark:border-[#363636] bg-[#f5f5f7] dark:bg-[#262626] overflow-hidden">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSettings({
                            quranFontSize: Math.max(22, (settings.quranFontSize || 30) - 2),
                          })
                        }
                        aria-label="Decrease font size"
                        className="w-9 h-8 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold tabular-nums">
                        {settings.quranFontSize || 30}px
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSettings({
                            quranFontSize: Math.min(46, (settings.quranFontSize || 30) + 2),
                          })
                        }
                        aria-label="Increase font size"
                        className="w-9 h-8 flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {(
                      [
                        { id: 'scheherazade' as QuranFontId, name: 'Scheherazade New', family: '"Scheherazade New", serif' },
                        { id: 'amiri-quran' as QuranFontId, name: 'Amiri Quran', family: '"Amiri Quran", serif' },
                        { id: 'amiri' as QuranFontId, name: 'Amiri', family: '"Amiri", serif' },
                        { id: 'noto-naskh' as QuranFontId, name: 'Noto Naskh Arabic', family: '"Noto Naskh Arabic", serif' },
                      ]
                    ).map((f) => {
                      const active = (settings.quranFont || 'scheherazade') === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => onUpdateSettings({ quranFont: f.id })}
                          className={`w-full p-3 rounded-[14px] border text-start cursor-pointer transition-colors ${
                            active
                              ? 'border-[#55e6a5] bg-[#55e6a5]/10'
                              : 'border-[#e5e7eb] dark:border-[#2e2e2e] bg-[#f8f8fa] dark:bg-[#262626]'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-semibold text-[#111111] dark:text-[#f5f5f5]">{f.name}</span>
                            {active && <Check className="w-4 h-4 text-[#149964] dark:text-[#55e6a5]" />}
                          </div>
                          <div
                            dir="rtl"
                            style={{ fontFamily: f.family, letterSpacing: 0 }}
                            className="text-xl text-center leading-relaxed text-[#111111] dark:text-[#f5f5f5]"
                          >
                            بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </GroupSection>
            </>
          )}

          {/* LISTEN SUB-SCREEN */}
          {screen === 'listen' && (
            <>
              <GroupSection
                title={pick('Aktif Kâri', 'ھازىرقى قارى', 'القارئ النشط', 'Active Reciter')}
                note={`${getReciterStyleNote(settings.reciterId, language, customReciters)} · ${offlineStats.reciterAudioCounts?.[settings.reciterId] ?? 0} / ${TOTAL_QURAN_AYAHS}`}
              >
                <div className="p-3.5 space-y-2.5">
                  <select
                    value={settings.reciterId}
                    onChange={(e) => onUpdateSettings({ reciterId: e.target.value as ReciterId })}
                    className="w-full h-11 rounded-[12px] border border-[#e0e2e5] dark:border-[#363636] bg-[#f8f8fa] dark:bg-[#262626] px-3 text-[15px] font-medium cursor-pointer"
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
                    className="w-full h-10 rounded-full bg-[#55e6a5] hover:bg-[#45d896] text-[#092117] text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{pick('Yeni Kâri Ekle / İndir', 'يېڭى قارى قوشۇش', 'إضافة / تنزيل قارئ', 'Add / Download Reciter')}</span>
                  </button>
                </div>
              </GroupSection>

              <GroupSection title={pick('Oynatma Ayarları', 'قويۇش تەڭشەكلىرى', 'إعدادات التشغيل', 'Playback')}>
                <div className="px-4 py-3 flex items-center justify-between gap-2">
                  <span className="text-[15px] text-[#111111] dark:text-[#f5f5f5]">
                    {t.settingsSheet.speedLabel}
                  </span>
                  <div className="flex items-center gap-1">
                    {[0.75, 1, 1.25].map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => onUpdateSettings({ playbackRate: spd })}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold tabular-nums cursor-pointer ${
                          settings.playbackRate === spd
                            ? 'bg-[#55e6a5] text-[#092117]'
                            : 'bg-[#f1f1f4] dark:bg-[#2c2c2f] text-[#4b5563] dark:text-[#d4d4d8]'
                        }`}
                      >
                        {spd}×
                      </button>
                    ))}
                  </div>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-2">
                  <span className="text-[15px] text-[#111111] dark:text-[#f5f5f5]">
                    {t.settingsSheet.repeatLabel}
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 5].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => onUpdateSettings({ ayahRepeatCount: cnt })}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold tabular-nums cursor-pointer ${
                          settings.ayahRepeatCount === cnt
                            ? 'bg-[#55e6a5] text-[#092117]'
                            : 'bg-[#f1f1f4] dark:bg-[#2c2c2f] text-[#4b5563] dark:text-[#d4d4d8]'
                        }`}
                      >
                        {cnt}×
                      </button>
                    ))}
                  </div>
                </div>
              </GroupSection>
            </>
          )}

          {/* MUSHAF LAYOUT SUB-SCREEN */}
          {screen === 'layout' && (
            <GroupSection title={pick('Okuma Düzenini Seç', 'ئوقۇش كۆرۈنۈشىنى تاللاڭ', 'اختر تنسيق القراءة', 'Choose Reading Layout')}>
              {layoutOptions.map((opt) => {
                const active = viewMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeViewMode(opt.id)}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[#f7f7f9] dark:hover:bg-[#272729] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-[15.5px] font-medium text-[#111111] dark:text-[#f5f5f5]">
                        {opt.title}
                      </div>
                      <div className="text-[12.5px] text-[#6b6b70] dark:text-[#9a9aa1] mt-0.5">
                        {opt.desc}
                      </div>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        active ? 'border-[#55e6a5]' : 'border-[#c7c7cc] dark:border-[#48484a]'
                      }`}
                    >
                      {active && <span className="w-3 h-3 rounded-full bg-[#55e6a5]" />}
                    </span>
                  </button>
                );
              })}
            </GroupSection>
          )}

          {/* VERSE HIDING SUB-SCREEN */}
          {screen === 'hiding' && (
            <GroupSection title={pick('Gizleme Biçimi', 'يوشۇرۇش شەكلى', 'طريقة الإخفاء', 'Hiding Style')}>
              {hideOptions.map((opt) => {
                const active = hideMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeHideMode(opt.id)}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[#f7f7f9] dark:hover:bg-[#272729] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-[15.5px] font-medium text-[#111111] dark:text-[#f5f5f5]">
                        {opt.title}
                      </div>
                      <div className="text-[12.5px] text-[#6b6b70] dark:text-[#9a9aa1] mt-0.5">
                        {opt.desc}
                      </div>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        active ? 'border-[#55e6a5]' : 'border-[#c7c7cc] dark:border-[#48484a]'
                      }`}
                    >
                      {active && <span className="w-3 h-3 rounded-full bg-[#55e6a5]" />}
                    </span>
                  </button>
                );
              })}
            </GroupSection>
          )}

          {/* LANGUAGE SUB-SCREEN */}
          {screen === 'language' && (
            <GroupSection title={pick('Uygulama Dili', 'قوللىنىش تىلى', 'لغة التطبيق', 'App Language')}>
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = language === opt.code;
                return (
                  <SettingsRow
                    key={opt.code}
                    icon={<Globe className="w-5 h-5" />}
                    label={opt.label}
                    rightSlot={
                      active ? <Check className="w-5 h-5 text-[#149964] dark:text-[#55e6a5]" /> : null
                    }
                    onClick={() => onChangeLanguage(opt.code)}
                  />
                );
              })}
            </GroupSection>
          )}

          {/* THEME SUB-SCREEN */}
          {screen === 'theme' && (
            <GroupSection title={pick('Görünüm Teması', 'كۆرۈنۈش تېمىسى', 'مظهر التطبيق', 'Theme Mode')}>
              {(
                [
                  { id: 'auto' as ThemePreference, label: pick('Otomatik (Sistem)', 'ئاپتوماتىك (سىستېما)', 'تلقائي (النظام)', 'Automatic (System)'), icon: <Sun className="w-5 h-5" /> },
                  { id: 'light' as ThemePreference, label: pick('Açık (Gündüz)', 'ئاق (كۈندۈز)', 'فاتح (نهاري)', 'Light'), icon: <Sun className="w-5 h-5" /> },
                  { id: 'dark' as ThemePreference, label: pick('Koyu (Gece)', 'قارا (كېچە)', 'داكن (ليلي)', 'Dark'), icon: <Moon className="w-5 h-5" /> },
                ]
              ).map((opt) => {
                const active = themePreference === opt.id;
                return (
                  <SettingsRow
                    key={opt.id}
                    icon={opt.icon}
                    label={opt.label}
                    rightSlot={
                      active ? <Check className="w-5 h-5 text-[#149964] dark:text-[#55e6a5]" /> : null
                    }
                    onClick={() => onChangeThemePreference(opt.id)}
                  />
                );
              })}
            </GroupSection>
          )}

          {/* REMINDERS SUB-SCREEN */}
          {screen === 'reminders' && (
            <GroupSection title={pick('Günlük Ezber Hatırlatıcısı', 'كۈندىلىك ئەسكەرتىش', 'تذكير الحفظ اليومي', 'Daily Reminder')}>
              <SettingsRow
                icon={<Bell className="w-5 h-5" />}
                label={pick('Hatırlatıcı Aktif', 'ئەسكەرتىش ئوچۇق', 'تفعيل التذكير', 'Enable Reminder')}
                rightSlot={
                  <MintToggle
                    checked={settings.reminderEnabled}
                    onChange={(val) => onUpdateSettings({ reminderEnabled: val })}
                    label="Reminder"
                  />
                }
              />
              <SettingsRow
                icon={<Sun className="w-5 h-5" />}
                label={pick('Hatırlatma Saati', 'ئەسكەرتىش ۋاقتى', 'وقت التذكير', 'Reminder Time')}
                rightSlot={
                  <input
                    type="time"
                    value={settings.reminderTime}
                    onChange={(e) => onUpdateSettings({ reminderTime: e.target.value })}
                    className="h-9 px-2.5 rounded-lg border border-[#e0e2e5] dark:border-[#363636] bg-[#f5f5f7] dark:bg-[#262626] text-sm font-medium tabular-nums"
                  />
                }
              />
              <SettingsRow
                icon={<BookOpen className="w-5 h-5" />}
                label={pick('Günlük Hedef (Sayfa)', 'كۈندىلىك نىشان', 'الهدف اليومي', 'Daily Goal (Pages)')}
                rightSlot={
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({ dailyGoalPages: Math.max(1, settings.dailyGoalPages - 1) })
                      }
                      className="w-8 h-8 rounded-full bg-[#f1f1f4] dark:bg-[#2c2c2f] flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center font-semibold tabular-nums">
                      {settings.dailyGoalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({ dailyGoalPages: Math.min(20, settings.dailyGoalPages + 1) })
                      }
                      className="w-8 h-8 rounded-full bg-[#f1f1f4] dark:bg-[#2c2c2f] flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                }
              />
            </GroupSection>
          )}

          {/* MISTAKE FEEDBACK SUB-SCREEN */}
          {screen === 'mistake-feedback' && (
            <GroupSection title={pick('Hata Uyarıları', 'خاتالىق ئاگاھلاندۇرۇشلىرى', 'تنبيهات الأخطاء', 'Mistake Alerts')}>
              <SettingsRow
                icon={<AlertOctagon className="w-5 h-5" />}
                label={t.settingsSheet.hapticLabel}
                rightSlot={
                  <MintToggle
                    checked={settings.hapticAlert}
                    onChange={(val) => onUpdateSettings({ hapticAlert: val })}
                    label={t.settingsSheet.hapticLabel}
                  />
                }
              />
              <SettingsRow
                icon={<Radio className="w-5 h-5" />}
                label={t.settingsSheet.soundAlertLabel}
                rightSlot={
                  <MintToggle
                    checked={settings.soundAlert}
                    onChange={(val) => onUpdateSettings({ soundAlert: val })}
                    label={t.settingsSheet.soundAlertLabel}
                  />
                }
              />
              <SettingsRow
                icon={<Mic className="w-5 h-5" />}
                label={t.settingsSheet.autoVoiceLabel}
                rightSlot={
                  <MintToggle
                    checked={settings.autoVoiceCorrect}
                    onChange={(val) => onUpdateSettings({ autoVoiceCorrect: val })}
                    label={t.settingsSheet.autoVoiceLabel}
                  />
                }
              />
            </GroupSection>
          )}

          {/* START/END CUE SUB-SCREEN */}
          {screen === 'start-end' && (
            <GroupSection
              note={pick(
                'Mikrofonu başlatıp durdurduğunuzda kısa ve yumuşak bir bildirim sesi çalar.',
                'مىكروفوننى باشلىغاندا ۋە توختاتقاندا قىسقا ئاۋاز چىقىدۇ.',
                'يصدر صوت تنبيه قصير عند بدء التلاوة وإيقافها.',
                'Plays a gentle cue tone when starting and stopping recitation.',
              )}
            >
              <SettingsRow
                icon={<Square className="w-5 h-5" />}
                label={pick('Başlangıç ve Bitiş Sesi', 'باشلاش ۋە ئاخىرلىشىش ئاۋازى', 'صوت البداية والنهاية', 'Start & Stop Chime')}
                rightSlot={
                  <MintToggle
                    checked={settings.startEndSound}
                    onChange={(val) => onUpdateSettings({ startEndSound: val })}
                    label="Start and stop chime"
                  />
                }
              />
            </GroupSection>
          )}

          {/* CONNECTION ERROR SUB-SCREEN */}
          {screen === 'connection-error' && (
            <GroupSection
              note={pick(
                'İnternet kesildiğinde çevrimdışı moda otomatik geçilir.',
                'تور ئۈزۈلگەندە تورسىز ھالەتكە ئاپتوماتىك ئۆتىدۇ.',
                'ينتقل التطبيق تلقائياً إلى الوضع دون إنترنت عند انقطاع الاتصال.',
                'Automatically falls back to offline mode when disconnected.',
              )}
            >
              <SettingsRow
                icon={<WifiOff className="w-5 h-5" />}
                label={pick('Bağlantı Hatası Uyarısı', 'ئۇلىنىش خاتالىقى ئاگاھلاندۇرۇش', 'تنبيه انقطاع الاتصال', 'Connection Error Alert')}
                rightSlot={
                  <MintToggle
                    checked={settings.connectionErrorAlert}
                    onChange={(val) => onUpdateSettings({ connectionErrorAlert: val })}
                    label="Connection error alert"
                  />
                }
              />
            </GroupSection>
          )}

          {/* EXAM MODE SUB-SCREEN */}
          {screen === 'exam-mode' && (
            <GroupSection
              title={pick('Sınama Ayarları', 'سىناق تەڭشەكلىرى', 'إعدادات الاختبار', 'Exam Settings')}
              note={pick(
                'Sıkı modda kelime ipuçları kapalı kalır ve geçme eşiği yükselir.',
                'قاتتىق ھالەتتە سۆز ئىپتىخاسى تاقىلىدۇ.',
                'في الوضع الدقيق تُخفى التلميحات وترتفع نسبة النجاح.',
                'Strict mode disables hints and raises the pass threshold.',
              )}
            >
              <SettingsRow
                icon={<Brain className="w-5 h-5" />}
                label={pick('Sıkı Sınama Modu', 'قاتتىق سىناق ھالىتى', 'وضع الاختبار الدقيق', 'Strict Exam Mode')}
                rightSlot={
                  <MintToggle
                    checked={settings.examStrictMode}
                    onChange={(val) => onUpdateSettings({ examStrictMode: val })}
                    label="Strict exam mode"
                  />
                }
              />
              <div className="px-4 py-3 flex items-center justify-between gap-2">
                <span className="text-[15px] text-[#111111] dark:text-[#f5f5f5]">
                  {pick('Geçme Eşiği', 'ئۆتۈش نومۇرى', 'نسبة النجاح', 'Pass Score')}
                </span>
                <div className="flex items-center gap-1">
                  {[85, 90, 100].map((sc) => (
                    <button
                      key={sc}
                      type="button"
                      onClick={() => onUpdateSettings({ imitationPassScore: sc })}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold tabular-nums cursor-pointer ${
                        settings.imitationPassScore === sc
                          ? 'bg-[#55e6a5] text-[#092117]'
                          : 'bg-[#f1f1f4] dark:bg-[#2c2c2f] text-[#4b5563] dark:text-[#d4d4d8]'
                      }`}
                    >
                      %{sc}
                    </button>
                  ))}
                </div>
              </div>
            </GroupSection>
          )}

          {/* TRANSLATIONS SUB-SCREEN */}
          {screen === 'translations' && (
            <GroupSection
              title={pick('Meâl Gösterimi', 'تەرجىمە كۆرۈنۈشى', 'عرض الترجمة', 'Translation Display')}
              note={pick(
                'Meâl yalnızca istediğinizde Mushaf altında veya ayete dokunduğunuzda açılır.',
                'تەرجىمە پەقەت سىز خالىغاندا ئېچىلىدۇ.',
                'تظهر الترجمة فقط عند طلبها أو الضغط على الآية.',
                'Translation appears only on demand when toggled or tapped.',
              )}
            >
              <SettingsRow
                icon={<Languages className="w-5 h-5" />}
                label={t.actions.showTranslation}
                rightSlot={
                  <MintToggle
                    checked={showTranslation}
                    onChange={() => onToggleTranslation()}
                    label={t.actions.showTranslation}
                  />
                }
              />
              <SettingsRow
                icon={<Globe className="w-5 h-5" />}
                label={pick('Meâl Dili', 'تەرجىمە تىلى', 'لغة الترجمة', 'Translation Language')}
                value={activeLangLabel}
                onClick={() => setScreen('language')}
              />
            </GroupSection>
          )}

          {/* TAFSIR SUB-SCREEN */}
          {screen === 'tafsir' && (
            <GroupSection
              title={pick('Tefsir ve Notlar', 'تەپسىر ۋە ئىزاھاتلار', 'التفسير والملاحظات', 'Tafsir & Notes')}
              note={pick(
                'Ayet bazlı kısa tefsir notlarını okuma ekranında hazır tutar.',
                'ئايەت بويىچە قىسقا تەپسىر ئىزاھاتلىرىنى تەييارلايدۇ.',
                'يعرض ملاحظات التفسير المختصرة بجانب الآيات.',
                'Keeps concise verse-by-verse tafsir notes available while reading.',
              )}
            >
              <SettingsRow
                icon={<BookText className="w-5 h-5" />}
                label={pick('Tefsir Notlarını Göster', 'تەپسىر ئىزاھاتلىرىنى كۆرسىتىش', 'إظهار ملاحظات التفسير', 'Show Tafsir Notes')}
                rightSlot={
                  <MintToggle
                    checked={settings.tafsirEnabled}
                    onChange={(val) => onUpdateSettings({ tafsirEnabled: val })}
                    label="Show tafsir"
                  />
                }
              />
            </GroupSection>
          )}

          {/* PRIVACY / DATA USAGE & OFFLINE DOWNLOADS */}
          {screen === 'privacy' && (
            <>
              <GroupSection
                title={pick('Çevrimdışı Depolama', 'تورسىز ساقلاش', 'التخزين دون إنترنت', 'Offline Storage')}
                note={`${offlineStats.cachedUniquePages} / 604 · ${offlineStats.cachedAudioCount} mp3`}
              >
                {downloadProgress.active ? (
                  <div className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-medium text-[#128c5c] dark:text-[#55e6a5]">
                      <span className="inline-flex items-center gap-1.5">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        {downloadProgress.label}
                      </span>
                      <span className="tabular-nums">
                        {downloadProgress.current}/{downloadProgress.total} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#e5e7eb] dark:bg-[#2e2e2e] overflow-hidden">
                      <div
                        className="h-full bg-[#55e6a5] transition-all duration-200"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={onCancelDownload}
                      className="text-xs font-medium text-[#dc2626] dark:text-[#f87171] cursor-pointer"
                    >
                      {t.actions.cancelDownload}
                    </button>
                  </div>
                ) : (
                  <>
                    <SettingsRow
                      icon={<Download className="w-5 h-5" />}
                      label={`${t.actions.downloadPage} (${currentPage})`}
                      onClick={isOnline ? onDownloadCurrentPage : undefined}
                      showChevron={isOnline}
                    />
                    <SettingsRow
                      icon={<Download className="w-5 h-5" />}
                      label={`${t.actions.downloadJuz} (${currentJuz})`}
                      onClick={isOnline ? onDownloadCurrentJuz : undefined}
                      showChevron={isOnline}
                    />
                    <SettingsRow
                      icon={<HardDrive className="w-5 h-5" />}
                      label={t.actions.downloadJuz30}
                      onClick={isOnline ? onDownloadJuz30 : undefined}
                      showChevron={isOnline}
                    />
                    <SettingsRow
                      icon={<Download className="w-5 h-5" />}
                      label={t.actions.downloadAllText}
                      onClick={isOnline ? onDownloadAllText : undefined}
                      showChevron={isOnline}
                    />
                    <SettingsRow
                      icon={<Trash2 className="w-5 h-5 text-[#e05252]" />}
                      label={t.actions.clearOfflineCache}
                      destructive
                      onClick={onClearOfflineCache}
                      showChevron={false}
                    />
                  </>
                )}
              </GroupSection>
            </>
          )}

          {/* DELETE ALL RECITATION RECORDS CONFIRMATION */}
          {screen === 'clear-confirm' && (
            <div className="rounded-[20px] bg-white dark:bg-[#1f1f1f] border border-[#ebebee] dark:border-[#2c2c2e] p-5 space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#ef4444]/12 text-[#ef4444] flex items-center justify-center">
                <Trash2 className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-[18px] font-semibold text-[#111111] dark:text-[#f5f5f5]">
                  {pick('Tüm Kıraat Kayıtlarını Sil?', 'بارلىق خاتىرىلەرنى ئۆچۈرەمسىز؟', 'حذف جميع سجلات التلاوة؟', 'Delete All Recitation Records?')}
                </h3>
                <p className="text-[14px] text-[#6b6b70] dark:text-[#9a9aa1] leading-relaxed">
                  {pick(
                    'Kaydedilen hatalarınız, deneme geçmişiniz ve sayfa ilerleme puanlarınız cihazdan kalıcı olarak silinir. İndirilen Kur’an sayfaları ve sesleri korunur.',
                    'ساقلانغان خاتالىقلار ۋە ئىلگىرىلەش خاتىرىلىرى ئۆچۈرۈلىدۇ. چۈشۈرۈلگەن قۇرئان بەتلىرى ساقلىنىپ قالىدۇ.',
                    'سيتم حذف سجل الأخطاء والمحاولات والتقدم نهائياً. الصفحات والصوتيات المنزلة تبقى محفوظة.',
                    'Your saved mistakes, attempts, and accuracy history will be removed. Downloaded Quran pages and audio remain safe.',
                  )}
                </p>
              </div>
              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClearAllRecitationHistory();
                    setDeletedBanner(true);
                    setScreen('root');
                  }}
                  className="w-full h-12 rounded-full bg-[#ef4444] hover:bg-[#dc2626] text-white text-[15px] font-semibold cursor-pointer"
                >
                  {pick('Evet, Tüm Kayıtları Sil', 'ھەئە، ئۆچۈرۈش', 'نعم، حذف الكل', 'Yes, Delete Everything')}
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('root')}
                  className="w-full h-12 rounded-full bg-[#f1f1f4] dark:bg-[#2c2c2f] text-[#111111] dark:text-[#f5f5f5] text-[15px] font-medium cursor-pointer"
                >
                  {pick('Vazgeç', 'بىكار قىلىش', 'إلغاء', 'Cancel')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
