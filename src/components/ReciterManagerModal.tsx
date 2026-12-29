import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Download,
  Loader2,
  Pause,
  Play,
  Plus,
  Search,
  Trash2,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import {
  ALL_KNOWN_RECITERS,
  TOTAL_QURAN_AYAHS,
  getAyahAudioUrlCandidates,
  type ReciterMeta,
} from '../data/reciters';
import {
  deleteReciterAudioOffline,
  downloadReciterAyahsOffline,
  fetchAndCacheAudioUrl,
} from '../utils/offlineDb';
import type { CustomReciter, Language, ReciterId } from '../types';

interface ReciterManagerModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  isOnline: boolean;
  activeReciterId: ReciterId;
  customReciters: CustomReciter[];
  reciterAudioCounts: Record<string, number>;
  currentPageAyahNumbers: number[];
  currentPage: number;
  onSelectReciter: (id: ReciterId) => void;
  onAddCustomReciter: (reciter: CustomReciter) => void;
  onRemoveCustomReciter: (id: ReciterId) => void;
  onRefreshOfflineStats: () => void;
}

interface ActiveDownloadState {
  reciterId: string;
  scope: 'full' | 'page';
  done: number;
  total: number;
  failed: number;
}

export function ReciterManagerModal({
  open,
  onClose,
  language,
  isOnline,
  activeReciterId,
  customReciters,
  reciterAudioCounts,
  currentPageAyahNumbers,
  currentPage,
  onSelectReciter,
  onAddCustomReciter,
  onRemoveCustomReciter,
  onRefreshOfflineStats,
}: ReciterManagerModalProps) {
  const [query, setQuery] = useState('');
  const [onlineExtras, setOnlineExtras] = useState<ReciterMeta[]>([]);
  const [loadingDirectory, setLoadingDirectory] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [previewLoadingId, setPreviewLoadingId] = useState<string | null>(null);
  const [downloadState, setDownloadState] = useState<ActiveDownloadState | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cancelRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const isRtl = language === 'ar' || language === 'ug';

  const stopPreview = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setPreviewId(null);
    setPreviewLoadingId(null);
  };

  useEffect(() => {
    if (!open) {
      stopPreview();
      return;
    }
    if (!isOnline) return;

    let cancelled = false;
    setLoadingDirectory(true);

    const applyList = (items: { id: string; nameEn?: string; nameAr?: string; bitrate?: number }[]) => {
      const knownIds = new Set(ALL_KNOWN_RECITERS.map((r) => r.id));
      const discovered: ReciterMeta[] = [];
      for (const r of items) {
        if (!r?.id || knownIds.has(r.id)) continue;
        const br = Number(r.bitrate);
        const safeBr = [32, 48, 64, 128, 192].includes(br) ? br : 128;
        discovered.push({
          id: String(r.id),
          nameTr: String(r.nameEn || r.nameAr || r.id),
          nameUg: String(r.nameAr || r.nameEn || r.id),
          nameAr: String(r.nameAr || r.nameEn || r.id),
          nameEn: String(r.nameEn || r.nameAr || r.id),
          styleNoteTr: `${safeBr} kbps · Çevrimiçi katalog`,
          styleNoteUg: `${safeBr} kbps · تور تىزىملىكى`,
          styleNoteAr: `${safeBr} kbps · مكتبة القراء`,
          styleNoteEn: `${safeBr} kbps · Online directory`,
          bitrate: safeBr,
        });
      }
      setOnlineExtras(discovered);
    };

    (async () => {
      try {
        const res = await fetch('/api/quran/reciters');
        if (res.ok) {
          const data = await res.json();
          if (!cancelled && Array.isArray(data?.reciters)) {
            applyList(data.reciters);
            return;
          }
        }
      } catch {
        // Standalone APK mode has no private backend — fall through to direct public API
      }

      try {
        const res = await fetch('https://api.alquran.cloud/v1/edition/format/audio');
        if (!res.ok) return;
        const json = await res.json();
        const rawList = Array.isArray(json?.data) ? json.data : [];
        if (cancelled) return;
        const mapped = rawList
          .filter((item: { identifier?: string; language?: string }) => item?.identifier && item.language === 'ar')
          .map((item: { identifier: string; englishName?: string; name?: string }) => ({
            id: item.identifier,
            nameEn: item.englishName || item.name || item.identifier,
            nameAr: item.name || item.englishName || item.identifier,
            bitrate: 128,
          }));
        applyList(mapped);
      } catch {
        // Offline or unreachable — bundled reciters remain available
      } finally {
        if (!cancelled) setLoadingDirectory(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, isOnline]);

  useEffect(() => {
    return () => {
      cancelRef.current = true;
      stopPreview();
    };
  }, []);

  const copy = useMemo(() => {
    if (language === 'ug') {
      return {
        title: 'قارى قوشۇش ۋە تولۇق ئاۋاز چۈشۈرۈش',
        subtitle: 'خالىغان قارىنى تىزىملىككە قوشۇڭ، ئاڭلاپ سىناڭ ياكى پۈتۈن قۇرئان ئاۋازىنى تور سىرتىغا چۈشۈرۈڭ.',
        searchPlaceholder: 'قارى ئىزدەش (سۇدەيس، ماھىر، شۇرەيم...)',
        addBtn: 'قوشۇش',
        addedBadge: 'قوشۇلدى',
        useBtn: 'تاللاش',
        activeBadge: 'ئاكتىپ',
        downloadFull: 'پۈتۈن قۇرئاننى چۈشۈرۈش',
        downloadPage: `بەت ${currentPage}`,
        cancel: 'توختىتىش',
        deleteAudio: 'ئاۋازنى ئۆچۈرۈش',
        removeReciter: 'چىقىرىۋېتىش',
        defaultTag: 'ئەسلى قارى',
        cachedLabel: 'ئايەت',
        complete: 'تولۇق چۈشۈرۈلدى',
        offlineWarn: 'يېڭى ئاۋاز چۈشۈرۈش ئۈچۈن تورغا ئۇلىنىڭ.',
        previewFailed: 'ئۈلگە ئاۋاز قويۇلمىدى.',
        empty: 'ماس كېلىدىغان قارى تېپىلمىدى.',
        close: 'تاقاش',
        loading: 'قارىلار يۈكلىنىۋاتىدۇ...',
      };
    }
    if (language === 'ar') {
      return {
        title: 'إضافة قارئ وتحميل الصوت كاملاً',
        subtitle: 'أضف أي قارئ إلى قائمتك، استمع لتلاوة تجريبية أو حمّل المصحف كاملاً للاستماع دون إنترنت.',
        searchPlaceholder: 'ابحث عن قارئ (السديس، ماهر، الشريم...)',
        addBtn: 'إضافة',
        addedBadge: 'مضاف',
        useBtn: 'اختيار',
        activeBadge: 'نشط',
        downloadFull: 'تحميل القرآن كاملاً',
        downloadPage: `صفحة ${currentPage}`,
        cancel: 'إيقاف',
        deleteAudio: 'حذف الصوت',
        removeReciter: 'إزالة',
        defaultTag: 'أساسي',
        cachedLabel: 'آية',
        complete: 'محمّل بالكامل',
        offlineWarn: 'اتصل بالإنترنت لتحميل قراء جدد.',
        previewFailed: 'تعذّر تشغيل المقطع التجريبي.',
        empty: 'لم يتم العثور على قراء مطابقين.',
        close: 'إغلاق',
        loading: 'جاري تحميل قائمة القراء...',
      };
    }
    if (language === 'en') {
      return {
        title: 'Add Reciter & Download Full Audio',
        subtitle: 'Add any Quran reciter to your list, preview their voice, or download all 6,236 ayahs offline.',
        searchPlaceholder: 'Search reciters (Sudais, Maher, Shuraym...)',
        addBtn: 'Add',
        addedBadge: 'Added',
        useBtn: 'Use',
        activeBadge: 'Active',
        downloadFull: 'Download Full Quran',
        downloadPage: `Page ${currentPage}`,
        cancel: 'Cancel',
        deleteAudio: 'Clear audio',
        removeReciter: 'Remove',
        defaultTag: 'Built-in',
        cachedLabel: 'ayahs',
        complete: 'Fully Offline',
        offlineWarn: 'Go online to preview or download new reciters.',
        previewFailed: 'Unable to play sample audio.',
        empty: 'No matching reciters found.',
        close: 'Close',
        loading: 'Loading reciter directory...',
      };
    }
    return {
      title: 'Hafız Ekle ve Komple Ses İndir',
      subtitle: 'Dilediğiniz kıraat üstadını listenize ekleyin, sesini deneyin veya 6236 ayetin tamamını çevrimdışı indirin.',
      searchPlaceholder: 'Hafız ara (Südeys, Mahir, Şureym, Huzeyfî...)',
      addBtn: 'Ekle',
      addedBadge: 'Eklendi',
      useBtn: 'Seç',
      activeBadge: 'Seçili',
      downloadFull: 'Tamamını İndir (6236 Ayet)',
      downloadPage: `Sayfa ${currentPage}`,
      cancel: 'Durdur',
      deleteAudio: 'Sesi sil',
      removeReciter: 'Kaldır',
      defaultTag: 'Hazır',
      cachedLabel: 'ayet',
      complete: 'Tamamı İndirildi',
      offlineWarn: 'Yeni hafız eklemek veya ses indirmek için internete bağlanın.',
      previewFailed: 'Örnek ses oynatılamadı.',
      empty: 'Aramanızla eşleşen hafız bulunamadı.',
      close: 'Kapat',
      loading: 'Çevrimiçi hafız listesi yükleniyor...',
    };
  }, [currentPage, language]);

  const addedCustomSet = useMemo(
    () => new Set(customReciters.map((r) => r.id)),
    [customReciters],
  );

  const catalog = useMemo(() => {
    const merged = [...ALL_KNOWN_RECITERS, ...onlineExtras];
    const q = query.trim().toLowerCase();
    if (!q) return merged;
    return merged.filter(
      (r) =>
        r.nameTr.toLowerCase().includes(q) ||
        r.nameEn.toLowerCase().includes(q) ||
        r.nameAr.includes(query.trim()) ||
        r.nameUg.includes(query.trim()) ||
        r.id.toLowerCase().includes(q),
    );
  }, [onlineExtras, query]);

  if (!open) return null;

  const getLocalName = (r: ReciterMeta) => {
    if (language === 'ug') return r.nameUg || r.nameAr || r.nameEn;
    if (language === 'ar') return r.nameAr || r.nameEn;
    if (language === 'en') return r.nameEn || r.nameTr;
    return r.nameTr || r.nameEn;
  };

  const getLocalNote = (r: ReciterMeta) => {
    if (language === 'ug') return r.styleNoteUg;
    if (language === 'ar') return r.styleNoteAr;
    if (language === 'en') return r.styleNoteEn;
    return r.styleNoteTr;
  };

  const ensureAddedAndBuild = (r: ReciterMeta) => {
    if (!r.isDefault && !addedCustomSet.has(r.id)) {
      onAddCustomReciter({
        id: r.id,
        nameTr: r.nameTr,
        nameUg: r.nameUg,
        nameAr: r.nameAr,
        nameEn: r.nameEn,
        styleNote: getLocalNote(r),
        bitrate: r.bitrate,
        addedAt: Date.now(),
      });
    }
  };

  const handlePreview = async (r: ReciterMeta) => {
    setErrorMsg(null);
    if (previewId === r.id) {
      stopPreview();
      return;
    }
    stopPreview();
    setPreviewLoadingId(r.id);

    const candidates = getAyahAudioUrlCandidates(r.id, 1, customReciters, r.bitrate);
    const resolved = await fetchAndCacheAudioUrl(1, candidates, r.id);
    if (!resolved) {
      setPreviewLoadingId(null);
      setErrorMsg(copy.previewFailed);
      return;
    }
    if (resolved.startsWith('blob:')) objectUrlRef.current = resolved;
    onRefreshOfflineStats();

    const audio = new Audio(resolved);
    audioRef.current = audio;
    setPreviewLoadingId(null);
    setPreviewId(r.id);
    audio.onended = () => stopPreview();
    audio.onerror = () => {
      stopPreview();
      setErrorMsg(copy.previewFailed);
    };
    audio.play().catch(() => {
      stopPreview();
      setErrorMsg(copy.previewFailed);
    });
  };

  const handleStartDownload = async (r: ReciterMeta, scope: 'full' | 'page') => {
    if (!isOnline) {
      setErrorMsg(copy.offlineWarn);
      return;
    }
    setErrorMsg(null);
    ensureAddedAndBuild(r);
    onSelectReciter(r.id);

    const ayahNumbers =
      scope === 'full'
        ? Array.from({ length: TOTAL_QURAN_AYAHS }, (_, i) => i + 1)
        : currentPageAyahNumbers.length > 0
          ? currentPageAyahNumbers
          : [1, 2, 3, 4, 5, 6, 7];

    cancelRef.current = false;
    setDownloadState({
      reciterId: r.id,
      scope,
      done: 0,
      total: ayahNumbers.length,
      failed: 0,
    });

    await downloadReciterAyahsOffline({
      reciterId: r.id,
      ayahNumbers,
      bitrate: r.bitrate,
      concurrency: 4,
      isCancelled: () => cancelRef.current,
      onProgress: (done, total, failed) => {
        setDownloadState({ reciterId: r.id, scope, done, total, failed });
        if (done % 40 === 0 || done === total) {
          onRefreshOfflineStats();
        }
      },
    });

    setDownloadState(null);
    onRefreshOfflineStats();
  };

  const handleDeleteAudio = async (reciterId: string) => {
    await deleteReciterAudioOffline(reciterId);
    onRefreshOfflineStats();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        dir={isRtl ? 'rtl' : 'ltr'}
        aria-label={copy.title}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-2xl max-h-[90vh] flex flex-col rounded-t-[28px] sm:rounded-[24px] border border-[#e5e7eb] dark:border-[#2a2a2a] bg-[#ffffff] dark:bg-[#1e1e1e] overflow-hidden shadow-2xl"
      >
        {/* Mobile Drag Handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="w-10 h-1 rounded-full bg-[#d4d4d8] dark:bg-[#404040]" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 sm:px-6 pt-3 sm:pt-5 pb-3.5 border-b border-[#e5e7eb] dark:border-[#2a2a2a] shrink-0">
          <div className="min-w-0">
            <h2 className="text-[20px] font-bold tracking-tight text-[#141414] dark:text-[#f2f2f2] inline-flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-[#128c5c] dark:text-[#55e6a5] shrink-0" />
              <span className="truncate">{copy.title}</span>
            </h2>
            <p className="mt-1 text-xs text-[#6b7280] dark:text-[#9ca3af] leading-relaxed">
              {copy.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#6b7280] dark:text-[#a1a1aa] hover:bg-[#f1f2f4] dark:hover:bg-[#2b2b2b] cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search + Offline Banner */}
        <div className="px-5 sm:px-6 py-3 border-b border-[#e5e7eb] dark:border-[#2a2a2a] space-y-2 shrink-0 bg-[#f5f6f7] dark:bg-[#191919]">
          <div className="relative">
            <Search className="w-4 h-4 text-[#6b7280] dark:text-[#9ca3af] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="w-full h-10 ps-9 pe-3 rounded-xl border border-[#e0e2e5] dark:border-[#363636] bg-white dark:bg-[#1e1e1e] text-sm text-[#141414] dark:text-[#f2f2f2] focus:outline-none focus:ring-2 focus:ring-[#26c485]"
            />
          </div>

          {!isOnline && (
            <div className="inline-flex items-center gap-1.5 text-xs text-[#b45309] dark:text-[#fbbf24]">
              <WifiOff className="w-3.5 h-3.5" />
              <span>{copy.offlineWarn}</span>
            </div>
          )}

          {loadingDirectory && (
            <div className="inline-flex items-center gap-1.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>{copy.loading}</span>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#dc2626]/10 text-[#b91c1c] dark:text-[#fca5a5] text-xs">
              <span>{errorMsg}</span>
              <button type="button" onClick={() => setErrorMsg(null)} className="cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Scrollable Reciters Catalog */}
        <div className="flex-1 overflow-y-auto quiet-scroll px-4 sm:px-6 py-3 space-y-2.5">
          {catalog.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#6b7280] dark:text-[#9ca3af]">
              {copy.empty}
            </div>
          ) : (
            catalog.map((r) => {
              const isAdded = Boolean(r.isDefault) || addedCustomSet.has(r.id);
              const isActive = activeReciterId === r.id;
              const cachedCount = reciterAudioCounts[r.id] ?? 0;
              const isComplete = cachedCount >= TOTAL_QURAN_AYAHS;
              const isDownloadingThis = downloadState?.reciterId === r.id;
              const dlPct =
                isDownloadingThis && downloadState.total > 0
                  ? Math.round((downloadState.done / downloadState.total) * 100)
                  : 0;
              const isOtherDownloading = Boolean(downloadState && downloadState.reciterId !== r.id);

              return (
                <div
                  key={r.id}
                  className={`p-3.5 rounded-xl border transition-colors space-y-2.5 ${
                    isActive
                      ? 'border-[#26c485] dark:border-[#55e6a5] bg-[#26c485]/5 dark:bg-[#55e6a5]/10'
                      : 'border-[#e5e7eb] dark:border-[#2e2e2e] bg-white dark:bg-[#202020]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-[#141414] dark:text-[#f2f2f2]">
                          {getLocalName(r)}
                        </span>
                        {r.isDefault && (
                          <span className="px-1.5 py-0.5 rounded bg-[#eceef0] dark:bg-[#2a2a2a] text-[10px] font-medium text-[#4a5d56] dark:text-[#a1a1aa]">
                            {copy.defaultTag}
                          </span>
                        )}
                        {isComplete && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#059669]/15 text-[10px] font-semibold text-[#065f46] dark:text-[#6ee7b7]">
                            <CheckCircle2 className="w-3 h-3" /> {copy.complete}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-[#6b7280] dark:text-[#9ca3af] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span>{getLocalNote(r)}</span>
                        <span>·</span>
                        <span className="tabular-nums font-medium text-[#128c5c] dark:text-[#55e6a5]">
                          {cachedCount} / {TOTAL_QURAN_AYAHS} {copy.cachedLabel}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handlePreview(r)}
                        title="Dinle"
                        className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center cursor-pointer transition-colors ${
                          previewId === r.id
                            ? 'border-[#9a7b3b] bg-[#9a7b3b] text-white'
                            : 'border-[#e0e2e5] dark:border-[#363636] bg-[#f6f7f8] dark:bg-[#1f1f1f] text-[#1f1f1f] dark:text-[#e5e5e5] hover:bg-[#f1f2f4]'
                        }`}
                      >
                        {previewLoadingId === r.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : previewId === r.id ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </button>

                      {!isAdded ? (
                        <button
                          type="button"
                          onClick={() => {
                            ensureAddedAndBuild(r);
                            onSelectReciter(r.id);
                          }}
                          className="h-9 px-3 rounded-lg bg-[#55e6a5] dark:bg-[#55e6a5] text-[#092117] dark:text-[#092117] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer hover:bg-[#1eb076]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{copy.addBtn}</span>
                        </button>
                      ) : isActive ? (
                        <span className="h-9 px-3 rounded-lg bg-[#26c485]/12 dark:bg-[#55e6a5]/20 text-[#128c5c] dark:text-[#55e6a5] text-xs font-semibold inline-flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          <span>{copy.activeBadge}</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectReciter(r.id)}
                          className="h-9 px-3 rounded-lg border border-[#26c485] dark:border-[#55e6a5] text-[#128c5c] dark:text-[#55e6a5] text-xs font-semibold cursor-pointer hover:bg-[#26c485]/8"
                        >
                          {copy.useBtn}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Active Download Progress Bar OR Download Action Row */}
                  {isDownloadingThis ? (
                    <div className="p-2.5 rounded-lg bg-[#26c485]/8 dark:bg-[#55e6a5]/15 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#26c485] dark:text-[#6ee7b7]">
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          {downloadState.done} / {downloadState.total} ({dlPct}%)
                          {downloadState.failed > 0 && ` · !${downloadState.failed}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            cancelRef.current = true;
                          }}
                          className="text-[#dc2626] dark:text-[#f87171] font-semibold hover:underline cursor-pointer"
                        >
                          {copy.cancel}
                        </button>
                      </div>
                      <div className="h-2 rounded-full bg-[#d7e2db] dark:bg-[#1e332c] overflow-hidden">
                        <div
                          className="h-full bg-[#26c485] dark:bg-[#55e6a5] transition-all duration-150"
                          style={{ width: `${dlPct}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#eceee9] dark:border-[#1e3029]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          disabled={!isOnline || isOtherDownloading || isComplete}
                          onClick={() => handleStartDownload(r, 'full')}
                          className="h-8 px-2.5 rounded-lg border border-[#9a7b3b]/60 bg-[#9a7b3b]/10 text-[#6e551e] dark:text-[#e6cb86] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#9a7b3b]/20 disabled:opacity-45 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{isComplete ? copy.complete : copy.downloadFull}</span>
                        </button>
                        {currentPageAyahNumbers.length > 0 && !isComplete && (
                          <button
                            type="button"
                            disabled={!isOnline || isOtherDownloading}
                            onClick={() => handleStartDownload(r, 'page')}
                            className="h-8 px-2.5 rounded-lg border border-[#e0e2e5] dark:border-[#363636] bg-[#f6f7f8] dark:bg-[#1f1f1f] text-xs font-medium text-[#1f1f1f] dark:text-[#e5e5e5] hover:bg-[#f1f2f4] disabled:opacity-45 cursor-pointer"
                          >
                            {copy.downloadPage}
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {cachedCount > 0 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteAudio(r.id)}
                            className="inline-flex items-center gap-1 text-[11px] text-[#6d7f78] hover:text-[#dc2626] dark:text-[#9ca3af] dark:hover:text-[#f87171] cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>{copy.deleteAudio}</span>
                          </button>
                        )}
                        {!r.isDefault && addedCustomSet.has(r.id) && (
                          <button
                            type="button"
                            onClick={() => onRemoveCustomReciter(r.id)}
                            className="inline-flex items-center gap-1 text-[11px] text-[#6d7f78] hover:text-[#dc2626] dark:text-[#9ca3af] dark:hover:text-[#f87171] cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                            <span>{copy.removeReciter}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
