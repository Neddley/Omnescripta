// Carga modular de manifiesto, metadatos y capítulos JSON con caché, prefetch y fallback local
import { FALLBACK_MANIFEST, FALLBACK_STUDY_META, FALLBACK_CHAPTERS } from "./fallback-bundle.js";

export function normalizeChapter(raw) {
  const bookId = (raw.book_id || String(raw.book || "1nephi").toLowerCase().replace(/\s+/g, "")).trim();
  const chapter = Number(raw.chapter ?? 1);
  const titles = Object.assign({}, raw.titles || {});
  if (raw.title && !titles.en) titles.en = raw.title;

  const verses = (raw.verses || []).map((item, idx) => {
    const translations = Object.assign({}, item.translations || {});
    if (item.lit || item.dyn || item.note) {
      translations.es = Object.assign({}, translations.es || {}, {
        lit: item.lit || (translations.es && translations.es.lit) || "",
        dyn: item.dyn || (translations.es && translations.es.dyn) || "",
        note: item.note || (translations.es && translations.es.note) || ""
      });
    }
    return {
      v: Number(item.v ?? idx + 1),
      en: String(item.en || ""),
      breakAfter: Boolean(item.breakAfter),
      refs: Array.isArray(item.refs) ? item.refs : [],
      inlineRefs: Array.isArray(item.inlineRefs) ? item.inlineRefs : [],
      translations
    };
  });

  return { book_id: bookId, chapter, titles, verses };
}

function hydrateFallbackIntoStore(store, chapterCache) {
  const manifest = FALLBACK_MANIFEST;
  const meta = FALLBACK_STUDY_META;
  FALLBACK_CHAPTERS.forEach(raw => {
    const norm = normalizeChapter(raw);
    chapterCache.set(store.keyOf(norm.book_id, norm.chapter), norm);
  });
  store.isFullyHydrated = true;
  return { manifest, meta };
}

export function createDataStore() {
  const chapterCache = new Map();
  const inflight = new Map();

  const store = {
    manifest: null,
    volumeKeys: ["ot", "nt", "bom", "dc", "pogp"],
    bookOrder: [],
    bookVolumes: {},
    bookNames: {},
    manifestChapters: [],
    concordanceIndex: [],
    glossaryIndex: [],
    chapterContext: {},
    verseChanges: {},
    isFullyHydrated: false,
    usedFallback: false,

    keyOf(bookId, chapter) {
      return `${bookId}-${Number(chapter)}`;
    },

    getManifestEntry(bookId, chapter) {
      return store.manifestChapters.find(
        c => c.book_id === bookId && Number(c.chapter) === Number(chapter)
      ) || null;
    },

    getChapter(bookId, chapter) {
      return chapterCache.get(store.keyOf(bookId, chapter)) || null;
    },

    getAllCachedChapters() {
      return store.manifestChapters
        .map(entry => chapterCache.get(store.keyOf(entry.book_id, entry.chapter)))
        .filter(Boolean);
    },

    sortManifestChapters() {
      store.manifestChapters.sort((a, b) => {
        const volA = a.volume || store.bookVolumes[a.book_id] || "bom";
        const volB = b.volume || store.bookVolumes[b.book_id] || "bom";
        const vIdxA = store.volumeKeys.indexOf(volA);
        const vIdxB = store.volumeKeys.indexOf(volB);
        const vOrderA = vIdxA === -1 ? 999 : vIdxA;
        const vOrderB = vIdxB === -1 ? 999 : vIdxB;
        if (vOrderA !== vOrderB) return vOrderA - vOrderB;

        const idxA = store.bookOrder.indexOf(a.book_id);
        const idxB = store.bookOrder.indexOf(b.book_id);
        const orderA = idxA === -1 ? 999 : idxA;
        const orderB = idxB === -1 ? 999 : idxB;
        if (orderA !== orderB) return orderA - orderB;
        return Number(a.chapter) - Number(b.chapter);
      });
    },

    async loadManifestAndMeta() {
      let manifest = null;
      let meta = null;

      try {
        const [mRes, metaRes] = await Promise.all([
          fetch("./data/manifest.json", { cache: "no-store" }),
          fetch("./data/study-meta.json", { cache: "no-store" })
        ]);
        if (!mRes.ok || !metaRes.ok) throw new Error("HTTP error loading manifest/meta");
        manifest = await mRes.json();
        meta = await metaRes.json();
        store.usedFallback = false;
      } catch (err) {
        if (FALLBACK_MANIFEST && FALLBACK_STUDY_META) {
          const fb = hydrateFallbackIntoStore(store, chapterCache);
          manifest = fb.manifest;
          meta = fb.meta;
          store.usedFallback = true;
        } else {
          throw err;
        }
      }

      store.manifest = manifest;
      store.volumeKeys = manifest.volume_keys || store.volumeKeys;
      store.bookOrder = manifest.book_order || [];
      store.bookVolumes = manifest.book_volumes || {};
      store.bookNames = manifest.book_names || {};
      store.manifestChapters = Array.isArray(manifest.chapters) ? [...manifest.chapters] : [];
      store.sortManifestChapters();

      store.concordanceIndex = (meta && meta.concordance_index) || [];
      store.glossaryIndex = (meta && meta.glossary_index) || [];
      store.chapterContext = (meta && meta.chapter_context) || {};
      store.verseChanges = (meta && meta.verse_changes) || {};
    },

    async ensureChapter(bookId, chapter) {
      const k = store.keyOf(bookId, chapter);
      if (chapterCache.has(k)) return chapterCache.get(k);
      if (inflight.has(k)) return inflight.get(k);

      const entry = store.getManifestEntry(bookId, chapter);
      if (!entry) return null;

      const promise = (async () => {
        try {
          const res = await fetch(`./${entry.path}`, { cache: "no-store" });
          if (!res.ok) throw new Error(`HTTP ${res.status} on ${entry.path}`);
          const raw = await res.json();
          const norm = normalizeChapter(raw);
          chapterCache.set(k, norm);
          return norm;
        } catch (err) {
          const fb = FALLBACK_CHAPTERS.find(
            c => c.book_id === bookId && Number(c.chapter) === Number(chapter)
          );
          if (fb) {
            const norm = normalizeChapter(fb);
            chapterCache.set(k, norm);
            return norm;
          }
          throw err;
        } finally {
          inflight.delete(k);
        }
      })();

      inflight.set(k, promise);
      return promise;
    },

    prefetchAdjacent(bookId, chapter) {
      if (store.usedFallback) return;
      const idx = store.manifestChapters.findIndex(
        c => c.book_id === bookId && Number(c.chapter) === Number(chapter)
      );
      if (idx === -1) return;
      const neighbors = [store.manifestChapters[idx - 1], store.manifestChapters[idx + 1]].filter(Boolean);
      neighbors.forEach(nb => {
        store.ensureChapter(nb.book_id, nb.chapter).catch(() => {});
      });
    },

    async ensureAllChapters() {
      if (store.isFullyHydrated) return store.getAllCachedChapters();
      await Promise.all(
        store.manifestChapters.map(entry =>
          store.ensureChapter(entry.book_id, entry.chapter).catch(() => null)
        )
      );
      store.isFullyHydrated = true;
      return store.getAllCachedChapters();
    }
  };

  return store;
}
