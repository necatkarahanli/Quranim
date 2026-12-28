import type { Language, QuranPageData } from '../types';

const DB_NAME = 'hafiz_nur_offline_v1';
const DB_VERSION = 1;
const STORE_PAGES = 'pages';
const STORE_AUDIO = 'audio';

function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PAGES)) {
        db.createObjectStore(STORE_PAGES);
      }
      if (!db.objectStoreNames.contains(STORE_AUDIO)) {
        db.createObjectStore(STORE_AUDIO);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function getCachedPageOffline(
  page: number,
  lang: Language,
): Promise<QuranPageData | null> {
  try {
    const db = await openOfflineDb();
    return await new Promise<QuranPageData | null>((resolve) => {
      const tx = db.transaction(STORE_PAGES, 'readonly');
      const store = tx.objectStore(STORE_PAGES);
      const req = store.get(`${page}:${lang}`);
      req.onsuccess = () => {
        if (req.result) {
          resolve(req.result as QuranPageData);
          return;
        }
        // Fallback: check Arabic-only or any language copy of the same page so Mushaf always opens offline!
        const fallbackLangs: Language[] = ['tr', 'ar', 'ug', 'en'];
        let checked = 0;
        let resolved = false;
        for (const fl of fallbackLangs) {
          const freq = store.get(`${page}:${fl}`);
          freq.onsuccess = () => {
            checked++;
            if (!resolved && freq.result) {
              resolved = true;
              resolve(freq.result as QuranPageData);
            } else if (!resolved && checked === fallbackLangs.length) {
              resolve(null);
            }
          };
          freq.onerror = () => {
            checked++;
            if (!resolved && checked === fallbackLangs.length) resolve(null);
          };
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function savePageOffline(data: QuranPageData): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PAGES, 'readwrite');
      tx.objectStore(STORE_PAGES).put(
        { ...data, source: 'indexeddb' },
        `${data.page}:${data.lang}`,
      );
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore storage quota errors silently
  }
}

function makeAudioKey(ayahNumber: number, reciterId?: string): IDBValidKey {
  if (!reciterId || reciterId === 'ar.alafasy') return ayahNumber;
  return `${reciterId}:${ayahNumber}`;
}

export async function getCachedAudioBlob(
  ayahNumber: number,
  reciterId?: string,
): Promise<Blob | null> {
  try {
    const db = await openOfflineDb();
    return await new Promise<Blob | null>((resolve) => {
      const tx = db.transaction(STORE_AUDIO, 'readonly');
      const req = tx.objectStore(STORE_AUDIO).get(makeAudioKey(ayahNumber, reciterId));
      req.onsuccess = () => resolve((req.result as Blob) ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function saveAudioBlobOffline(
  ayahNumber: number,
  blob: Blob,
  reciterId?: string,
): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_AUDIO, 'readwrite');
      tx.objectStore(STORE_AUDIO).put(blob, makeAudioKey(ayahNumber, reciterId));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore quota errors
  }
}

export async function fetchAndCacheAudioUrl(
  ayahNumber: number,
  urlOrUrls: string | string[],
  reciterId?: string,
): Promise<string | null> {
  // 1. Check IndexedDB first for true offline playback
  const cached = await getCachedAudioBlob(ayahNumber, reciterId);
  if (cached) {
    return URL.createObjectURL(cached);
  }

  // 2. If offline, cannot fetch
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return null;
  }

  const candidates = Array.isArray(urlOrUrls) ? urlOrUrls : [urlOrUrls];
  for (const url of candidates) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const blob = await res.blob();
      if (blob.size > 500) {
        await saveAudioBlobOffline(ayahNumber, blob, reciterId);
        return URL.createObjectURL(blob);
      }
    } catch {
      // Try next candidate bitrate URL
    }
  }
  return null;
}

export async function getOfflineStats(): Promise<{
  cachedUniquePages: number;
  cachedAudioCount: number;
  reciterAudioCounts: Record<string, number>;
}> {
  try {
    const db = await openOfflineDb();
    const [pageKeys, audioKeys] = await Promise.all([
      new Promise<IDBValidKey[]>((resolve) => {
        const tx = db.transaction(STORE_PAGES, 'readonly');
        const req = tx.objectStore(STORE_PAGES).getAllKeys();
        req.onsuccess = () => resolve(req.result ?? []);
        req.onerror = () => resolve([]);
      }),
      new Promise<IDBValidKey[]>((resolve) => {
        const tx = db.transaction(STORE_AUDIO, 'readonly');
        const req = tx.objectStore(STORE_AUDIO).getAllKeys();
        req.onsuccess = () => resolve(req.result ?? []);
        req.onerror = () => resolve([]);
      }),
    ]);

    const uniquePages = new Set<string>();
    for (const k of pageKeys) {
      const str = String(k);
      const pg = str.split(':')[0];
      if (pg) uniquePages.add(pg);
    }

    const reciterAudioCounts: Record<string, number> = {};
    for (const k of audioKeys) {
      if (typeof k === 'number') {
        reciterAudioCounts['ar.alafasy'] = (reciterAudioCounts['ar.alafasy'] ?? 0) + 1;
      } else {
        const str = String(k);
        const colonIdx = str.indexOf(':');
        const recId = colonIdx > 0 ? str.slice(0, colonIdx) : 'ar.alafasy';
        reciterAudioCounts[recId] = (reciterAudioCounts[recId] ?? 0) + 1;
      }
    }

    return {
      cachedUniquePages: uniquePages.size,
      cachedAudioCount: audioKeys.length,
      reciterAudioCounts,
    };
  } catch {
    return { cachedUniquePages: 0, cachedAudioCount: 0, reciterAudioCounts: {} };
  }
}

export async function getCachedAyahSetForReciter(reciterId: string): Promise<Set<number>> {
  const result = new Set<number>();
  try {
    const db = await openOfflineDb();
    const keys = await new Promise<IDBValidKey[]>((resolve) => {
      const tx = db.transaction(STORE_AUDIO, 'readonly');
      const req = tx.objectStore(STORE_AUDIO).getAllKeys();
      req.onsuccess = () => resolve(req.result ?? []);
      req.onerror = () => resolve([]);
    });

    for (const k of keys) {
      if (reciterId === 'ar.alafasy' && typeof k === 'number') {
        result.add(k);
      } else if (typeof k === 'string' && k.startsWith(`${reciterId}:`)) {
        const n = Number(k.slice(reciterId.length + 1));
        if (Number.isInteger(n) && n > 0) result.add(n);
      }
    }
  } catch {
    // Ignore errors
  }
  return result;
}

export async function deleteReciterAudioOffline(reciterId: string): Promise<void> {
  try {
    const db = await openOfflineDb();
    const keys = await new Promise<IDBValidKey[]>((resolve) => {
      const tx = db.transaction(STORE_AUDIO, 'readonly');
      const req = tx.objectStore(STORE_AUDIO).getAllKeys();
      req.onsuccess = () => resolve(req.result ?? []);
      req.onerror = () => resolve([]);
    });

    const toDelete = keys.filter((k) => {
      if (reciterId === 'ar.alafasy' && typeof k === 'number') return true;
      return typeof k === 'string' && k.startsWith(`${reciterId}:`);
    });

    if (toDelete.length === 0) return;
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_AUDIO, 'readwrite');
      const store = tx.objectStore(STORE_AUDIO);
      for (const k of toDelete) store.delete(k);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore errors
  }
}

// Fast concurrent downloader for any reciter (full Quran 1..6236 or custom ayah list)
export async function downloadReciterAyahsOffline(params: {
  reciterId: string;
  ayahNumbers: number[];
  bitrate: number;
  concurrency?: number;
  isCancelled: () => boolean;
  onProgress: (done: number, total: number, failed: number) => void;
}): Promise<{ done: number; failed: number; cancelled: boolean }> {
  const { reciterId, ayahNumbers, bitrate, concurrency = 4, isCancelled, onProgress } = params;
  const total = ayahNumbers.length;
  const existing = await getCachedAyahSetForReciter(reciterId);

  let done = 0;
  let failed = 0;
  const queue: number[] = [];

  for (const n of ayahNumbers) {
    if (existing.has(n)) {
      done++;
    } else {
      queue.push(n);
    }
  }
  onProgress(done, total, failed);

  if (queue.length === 0) {
    return { done, failed: 0, cancelled: false };
  }

  let resolvedBitrate = bitrate;
  const fallbackBitrates = Array.from(new Set([bitrate, 128, 64, 192, 48, 32]));

  let cursor = 0;
  const workerCount = Math.min(concurrency, queue.length);

  async function worker() {
    while (!isCancelled()) {
      const idx = cursor++;
      if (idx >= queue.length) break;
      const ayahNum = queue[idx];

      let saved = false;
      // Try resolved bitrate first, then fallback list if still probing
      const tryList =
        done === 0 && idx < 4
          ? fallbackBitrates
          : [resolvedBitrate, ...fallbackBitrates.filter((b) => b !== resolvedBitrate).slice(0, 1)];

      for (const br of tryList) {
        if (isCancelled()) break;
        const url = `https://cdn.islamic.network/quran/audio/${br}/${reciterId}/${ayahNum}.mp3`;
        try {
          const res = await fetch(url);
          if (!res.ok) continue;
          const blob = await res.blob();
          if (blob.size > 400) {
            await saveAudioBlobOffline(ayahNum, blob, reciterId);
            resolvedBitrate = br;
            saved = true;
            break;
          }
        } catch {
          // Retry next bitrate
        }
      }

      if (saved) done++;
      else failed++;
      onProgress(done, total, failed);
    }
  }

  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return { done, failed, cancelled: isCancelled() };
}

export async function clearOfflineVault(): Promise<void> {
  try {
    const db = await openOfflineDb();
    await Promise.all([
      new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_PAGES, 'readwrite');
        tx.objectStore(STORE_PAGES).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      }),
      new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_AUDIO, 'readwrite');
        tx.objectStore(STORE_AUDIO).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      }),
    ]);
  } catch {
    // Ignore errors
  }
}
