// Punto de entrada modular: inicialización, eventos, gestos táctiles, teclado y respaldo JSON
import {
  state,
  studyLog,
  initialResumeSpot,
  clearInitialResumeSpot,
  loadPreferences,
  savePreferences,
  loadStudyLog,
  saveStudyLog,
  syncUrlHash
} from "./state.js";
import { createDataStore } from "./data-loader.js";
import { createI18n } from "./i18n.js";
import { createRenderer } from "./render.js";

const store = createDataStore();
const i18n = createI18n(state, store);
const { t, getBookName, getChapterLabel, formatRefId, parseRefId } = i18n;

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toastNotification");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("opacity-0");
  el.classList.add("opacity-100");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove("opacity-100");
    el.classList.add("opacity-0");
  }, 2400);
}

const ui = createRenderer({
  state,
  studyLog,
  store,
  i18n,
  showToast,
  syncUrlHash,
  getInitialResumeSpot: () => initialResumeSpot
});

function copyTextFallback(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch (e) {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

function copyVerseByNumber(vNum) {
  const ch = store.getChapter(state.bookId, state.chapter);
  const vObj = ch && ch.verses.find(v => v.v === vNum);
  if (!vObj) return;

  const refLabel = formatRefId(`${state.bookId}-${state.chapter}:${vNum}`);
  const tr = (vObj.translations && vObj.translations[state.lang]) || {};
  const showLitCol = state.lang !== "en" && state.showLit;

  const parts = [];
  if (state.showEn && vObj.en) parts.push(`[${t("colEn")}]\n${vObj.en}`);
  if (showLitCol && tr.lit) parts.push(`[${t("colLit")}]\n${tr.lit}`);
  if (state.showDyn && tr.dyn) parts.push(`[${t("colDyn")}]\n${tr.dyn}`);

  let formatted = `${refLabel} — Omnescripta\n`;
  if (parts.length === 1) {
    formatted += parts[0].split("\n").slice(1).join("\n");
  } else if (parts.length > 1) {
    formatted += parts.join("\n\n");
  } else {
    formatted += tr.dyn || tr.lit || vObj.en;
  }

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(formatted).then(
      () => showToast(t("copiedToast")),
      () => showToast(copyTextFallback(formatted) ? t("copiedToast") : t("copyErrorToast"))
    );
  } else {
    showToast(copyTextFallback(formatted) ? t("copiedToast") : t("copyErrorToast"));
  }
}

function toggleVerseBookmark(vNum) {
  const refId = `${state.bookId}-${state.chapter}:${vNum}`;
  const idx = studyLog.bookmarks.indexOf(refId);
  if (idx === -1) {
    studyLog.bookmarks.unshift(refId);
    saveStudyLog(ui.updateBookmarksBadge);
    showToast(t("bmAddedToast"));
  } else {
    studyLog.bookmarks.splice(idx, 1);
    saveStudyLog(ui.updateBookmarksBadge);
    showToast(t("bmRemovedToast"));
  }
  ui.renderVerses();
}

function toggleCurrentChapterRead() {
  const chKey = `${state.bookId}-${state.chapter}`;
  const idx = studyLog.readChapters.indexOf(chKey);
  if (idx === -1) {
    studyLog.readChapters.push(chKey);
    saveStudyLog(ui.updateBookmarksBadge);
    showToast(t("markedReadToast"));
  } else {
    studyLog.readChapters.splice(idx, 1);
    saveStudyLog(ui.updateBookmarksBadge);
    showToast(t("unmarkedReadToast"));
  }
  ui.updateChapterReadButtonUI();
}

function exportStudyLogBackup() {
  const jsonStr = JSON.stringify(studyLog, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `omnescripta-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(t("exportDoneToast"));
}

function importStudyLogBackupFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const incoming = JSON.parse(String(reader.result || "{}"));
      if (!incoming || (!Array.isArray(incoming.bookmarks) && !Array.isArray(incoming.readChapters) && typeof incoming.notes !== "object")) {
        throw new Error("Invalid schema");
      }
      if (Array.isArray(incoming.bookmarks)) {
        studyLog.bookmarks = Array.from(new Set([...incoming.bookmarks, ...studyLog.bookmarks]));
      }
      if (Array.isArray(incoming.readChapters)) {
        studyLog.readChapters = Array.from(new Set([...incoming.readChapters, ...studyLog.readChapters]));
      }
      if (incoming.notes && typeof incoming.notes === "object") {
        Object.entries(incoming.notes).forEach(([k, val]) => {
          if (val && typeof val.text === "string" && val.text.trim()) {
            studyLog.notes[k] = {
              text: val.text.trim(),
              updatedAt: val.updatedAt || new Date().toISOString()
            };
          }
        });
      }
      saveStudyLog(ui.updateBookmarksBadge);
      ui.renderVerses();
      showToast(t("importDoneToast"));
    } catch (err) {
      showToast(t("importErrorToast"));
    }
  };
  reader.readAsText(file);
}

function applyUrlHashIfPresent() {
  const rawHash = (window.location.hash || "").replace(/^#/, "").trim();
  if (!rawHash) return null;
  const fullMatch = /^([a-z0-9]+)-(\d+):(\d+)$/i.exec(rawHash);
  if (fullMatch) {
    const bId = fullMatch[1].toLowerCase();
    const chNum = Number(fullMatch[2]);
    const vNum = Number(fullMatch[3]);
    const found = store.getManifestEntry(bId, chNum);
    if (found) {
      state.bookId = found.book_id;
      state.chapter = Number(found.chapter);
      state.activeVolumeFilter = found.volume || store.bookVolumes[found.book_id] || "bom";
      return vNum;
    }
  }
  const chMatch = /^([a-z0-9]+)-(\d+)$/i.exec(rawHash);
  if (chMatch) {
    const bId = chMatch[1].toLowerCase();
    const chNum = Number(chMatch[2]);
    const found = store.getManifestEntry(bId, chNum);
    if (found) {
      state.bookId = found.book_id;
      state.chapter = Number(found.chapter);
      state.activeVolumeFilter = found.volume || store.bookVolumes[found.book_id] || "bom";
      return null;
    }
  }
  return null;
}

async function openAndRenderCurrentChapter(highlightVerseNum = null) {
  try {
    ui.setDataStatusBanner(false);
    await store.ensureChapter(state.bookId, state.chapter);
    ui.renderVerses(highlightVerseNum);
    store.prefetchAdjacent(state.bookId, state.chapter);
  } catch (err) {
    console.error("Error cargando capítulo:", err);
    ui.setDataStatusBanner(true);
  }
}

async function navigateChapter(delta) {
  const currentVol = store.bookVolumes[state.bookId] || state.activeVolumeFilter || "bom";
  const volChapters = store.manifestChapters.filter(
    c => (c.volume || store.bookVolumes[c.book_id] || "bom") === currentVol
  );
  const idx = volChapters.findIndex(
    c => c.book_id === state.bookId && Number(c.chapter) === Number(state.chapter)
  );
  if (idx === -1) return;
  const nextIdx = idx + delta;
  if (nextIdx < 0 || nextIdx >= volChapters.length) {
    showToast(t("volumeBoundaryNotice") || "No hay más capítulos cargados en este volumen.");
    return;
  }

  ui.stopAudioPlayback(true);
  const target = volChapters[nextIdx];
  state.bookId = target.book_id;
  state.chapter = Number(target.chapter);
  state.activeVolumeFilter = currentVol;
  savePreferences();
  ui.buildVolumeDropdown();
  ui.buildBookDropdown();
  ui.buildChapterDropdown();
  await openAndRenderCurrentChapter();
  window.scrollTo({ top: 0, behavior: "smooth" });
  showToast(`${getBookName(target.book_id)} • ${getChapterLabel(target.book_id, target.chapter)}`);
}

function closeRefsModal() {
  ui.closeModalOverlay(document.getElementById("refs-modal-overlay"));
}
function closeConcIndex() {
  ui.closeModalOverlay(document.getElementById("conc-index-overlay"));
}
function closeGlobalSearch() {
  ui.closeModalOverlay(document.getElementById("global-search-overlay"));
}
function closeBookmarksModal() {
  ui.closeModalOverlay(document.getElementById("bookmarks-modal-overlay"));
}
function closeChapterMapModal() {
  ui.closeModalOverlay(document.getElementById("chapter-map-overlay"));
}

let editingNoteRefKey = null;
function openNoteEditorModal(vNum) {
  editingNoteRefKey = `${state.bookId}-${state.chapter}:${vNum}`;
  const refLbl = document.getElementById("noteEditorRefLabel");
  const ta = document.getElementById("noteEditorTextarea");
  const delBtn = document.getElementById("btnDeletePersonalNote");
  const existing = studyLog.notes[editingNoteRefKey];

  if (refLbl) refLbl.textContent = formatRefId(editingNoteRefKey);
  if (ta) ta.value = existing ? existing.text : "";
  if (delBtn) delBtn.style.display = existing ? "" : "none";
  ui.openModalOverlay(document.getElementById("note-editor-overlay"));
}
function closeNoteEditorModal() {
  editingNoteRefKey = null;
  ui.closeModalOverlay(document.getElementById("note-editor-overlay"));
}

async function jumpToReference(refStr) {
  const parsed = parseRefId(refStr);
  if (!parsed) return;
  const targetEntry = store.getManifestEntry(parsed.bookId, parsed.chapter);
  if (!targetEntry) {
    showToast(t("pendingVerseNotice"));
    return;
  }

  closeRefsModal();
  closeConcIndex();
  closeGlobalSearch();
  state.activeView = "reader";
  ui.renderHomeView();
  state.bookId = parsed.bookId;
  state.chapter = parsed.chapter;
  state.activeVolumeFilter = targetEntry.volume || store.bookVolumes[parsed.bookId] || "bom";
  savePreferences();
  ui.buildVolumeDropdown();
  ui.buildBookDropdown();
  ui.buildChapterDropdown();
  await openAndRenderCurrentChapter(parsed.verse);
}

function initSwipeNavigation() {
  const area = document.getElementById("readerTouchArea");
  if (!area) return;
  let startX = 0;
  let startY = 0;

  area.addEventListener("touchstart", e => {
    if (window.innerWidth > 1024 || e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });

  area.addEventListener("touchend", e => {
    if (window.innerWidth > 1024 || !e.changedTouches || e.changedTouches.length !== 1) return;
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) return;

    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;

    if (state.activeView !== "home" && Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      navigateChapter(dx > 0 ? -1 : 1);
    }
  }, { passive: true });
}

function initKeyboardNavigation() {
  document.addEventListener("keydown", e => {
    if (e.key === "Tab") {
      const modalIds = [
        "refs-modal-overlay",
        "note-editor-overlay",
        "conc-index-overlay",
        "global-search-overlay",
        "bookmarks-modal-overlay",
        "chapter-map-overlay"
      ];
      const openModal = modalIds
        .map(id => document.getElementById(id))
        .find(el => el && !el.classList.contains("hidden"));
      if (openModal) {
        const focusables = Array.from(
          openModal.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')
        ).filter(el => el.offsetParent !== null);
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    }
    if (e.key === "Escape") {
      const stack = [
        { id: "refs-modal-overlay", close: closeRefsModal },
        { id: "note-editor-overlay", close: closeNoteEditorModal },
        { id: "conc-index-overlay", close: closeConcIndex },
        { id: "global-search-overlay", close: closeGlobalSearch },
        { id: "bookmarks-modal-overlay", close: closeBookmarksModal },
        { id: "chapter-map-overlay", close: closeChapterMapModal }
      ];
      const topOpen = stack.find(item => {
        const el = document.getElementById(item.id);
        return el && !el.classList.contains("hidden");
      });
      if (topOpen) topOpen.close();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      ui.renderGlobalSearchResults();
      ui.openModalOverlay(document.getElementById("global-search-overlay"));
      return;
    }
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "/") {
      e.preventDefault();
      ui.renderGlobalSearchResults();
      ui.openModalOverlay(document.getElementById("global-search-overlay"));
      return;
    }
    if (state.activeView !== "home" && e.key === "ArrowLeft") navigateChapter(-1);
    if (state.activeView !== "home" && e.key === "ArrowRight") navigateChapter(1);
  });
}

function bindEvents() {
  document.getElementById("langSelector").addEventListener("change", e => {
    ui.stopAudioPlayback(true);
    state.lang = e.target.value;
    savePreferences();
    ui.updateStaticTranslations();
    ui.buildBookDropdown();
    ui.buildChapterDropdown();
    if (state.activeView === "home") {
      ui.renderHomeView();
    } else {
      ui.renderVerses();
    }
  });


  const enterHomeView = () => {
    ui.stopAudioPlayback(true);
    state.activeView = "home";
    syncUrlHash();
    ui.renderHomeView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const enterReaderView = async (bookId, chapterNum, verseNum = null) => {
    ui.stopAudioPlayback(true);
    state.activeView = "reader";
    state.bookId = bookId;
    state.chapter = Number(chapterNum);
    state.activeVolumeFilter = store.bookVolumes[bookId] || "bom";
    savePreferences();
    ui.renderHomeView();
    ui.buildVolumeDropdown();
    ui.buildBookDropdown();
    ui.buildChapterDropdown();
    await openAndRenderCurrentChapter(verseNum);
    if (!verseNum) window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const btnBrandHome = document.getElementById("btnBrandHome");
  const btnToggleHome = document.getElementById("btnToggleHome");
  if (btnBrandHome) btnBrandHome.addEventListener("click", enterHomeView);
  if (btnToggleHome) {
    btnToggleHome.addEventListener("click", async () => {
      if (state.activeView === "home") {
        await enterReaderView(state.bookId, state.chapter);
      } else {
        enterHomeView();
      }
    });
  }

  const homeVolSel = document.getElementById("homeVolumeSelect");
  const homeBookSel = document.getElementById("homeBookSelect");
  const homeChapSel = document.getElementById("homeChapterSelect");
  if (homeVolSel) {
    homeVolSel.addEventListener("change", () => {
      ui.syncHomeDropdowns(homeVolSel.value, null, null);
    });
  }
  if (homeBookSel) {
    homeBookSel.addEventListener("change", () => {
      ui.syncHomeDropdowns(homeVolSel ? homeVolSel.value : null, homeBookSel.value, null);
    });
  }
  const btnHomeStart = document.getElementById("btnHomeStartReading");
  if (btnHomeStart) {
    btnHomeStart.addEventListener("click", async () => {
      const bId = homeBookSel ? homeBookSel.value : state.bookId;
      const chN = homeChapSel ? Number(homeChapSel.value) : state.chapter;
      await enterReaderView(bId, chN);
    });
  }

  const btnHomeResume = document.getElementById("btnHomeResume");
  if (btnHomeResume) {
    btnHomeResume.addEventListener("click", () => {
      const spot = studyLog.lastSpot || initialResumeSpot;
      if (!spot) return;
      const targetRef = spot.includes(":") ? spot : `${spot}:1`;
      clearInitialResumeSpot();
      jumpToReference(targetRef);
    });
  }

  const homeViewEl = document.getElementById("homeViewContainer");
  if (homeViewEl) {
    homeViewEl.addEventListener("click", async e => {
      const volBtn = e.target.closest("[data-home-open-vol]");
      if (volBtn) {
        await enterReaderView(
          volBtn.getAttribute("data-home-open-book"),
          Number(volBtn.getAttribute("data-home-open-chap"))
        );
        return;
      }
      const newsJump = e.target.closest("[data-home-news-jump]");
      if (newsJump) {
        jumpToReference(newsJump.getAttribute("data-home-news-jump"));
      }
    });
  }

  document.getElementById("volumeSelector").addEventListener("change", async e => {
    ui.stopAudioPlayback(true);
    state.activeVolumeFilter = e.target.value;
    ui.buildBookDropdown();
    ui.buildChapterDropdown();
    savePreferences();
    await openAndRenderCurrentChapter();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.getElementById("bookSelector").addEventListener("change", async e => {
    ui.stopAudioPlayback(true);
    state.bookId = e.target.value;
    const firstCh = store.manifestChapters.find(c => c.book_id === state.bookId);
    state.chapter = firstCh ? Number(firstCh.chapter) : 1;
    savePreferences();
    ui.buildChapterDropdown();
    await openAndRenderCurrentChapter();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.getElementById("chapterSelector").addEventListener("change", async e => {
    ui.stopAudioPlayback(true);
    state.chapter = Number(e.target.value);
    savePreferences();
    await openAndRenderCurrentChapter();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.querySelectorAll("[data-view-mode]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.readingMode = btn.getAttribute("data-view-mode") === "reading";
      savePreferences();
      ui.updateReadingModeButtons();
      ui.renderVerses();
    });
  });

  const btnDrawer = document.getElementById("btnToggleDrawer");
  btnDrawer.addEventListener("click", () => {
    const drawer = document.getElementById("controlsDrawer");
    const chev = document.getElementById("drawerChevron");
    const isOpen = drawer.classList.toggle("open");
    btnDrawer.setAttribute("aria-expanded", String(isOpen));
    chev.textContent = isOpen ? "▲" : "▼";
  });

  const openBookmarks = () => {
    ui.renderBookmarksModal();
    ui.openModalOverlay(document.getElementById("bookmarks-modal-overlay"));
  };
  const openConc = () => {
    ui.renderConcIndexList();
    ui.openModalOverlay(document.getElementById("conc-index-overlay"));
  };
  const openSearch = () => {
    ui.renderGlobalSearchResults();
    ui.openModalOverlay(document.getElementById("global-search-overlay"));
  };

  document.getElementById("btnOpenBookmarks").addEventListener("click", openBookmarks);
  document.getElementById("btnOpenBookmarksMobile").addEventListener("click", openBookmarks);
  document.getElementById("btnToggleAudio").addEventListener("click", ui.toggleAudioPlayback);
  document.getElementById("btnToggleAudioMobile").addEventListener("click", ui.toggleAudioPlayback);
  document.getElementById("btnOpenConcIndex").addEventListener("click", openConc);
  document.getElementById("btnOpenConcIndexMobile").addEventListener("click", openConc);
  document.getElementById("btnOpenSearch").addEventListener("click", openSearch);

  const bindToggle = (id, key) => {
    document.getElementById(id).addEventListener("change", e => {
      state[key] = e.target.checked;
      savePreferences();
      ui.updateDrawerBadge();
      ui.renderVerses();
    });
  };
  bindToggle("chkColEn", "showEn");
  bindToggle("chkColLit", "showLit");
  bindToggle("chkColDyn", "showDyn");
  bindToggle("chkNotes", "showNotes");
  bindToggle("chkRefs", "showRefs");
  bindToggle("chkChanges", "showChanges");

  document.getElementById("btnFontDec").addEventListener("click", () => {
    state.fontSize = Math.max(13, state.fontSize - 1);
    savePreferences();
    ui.applyFontSize();
  });
  document.getElementById("btnFontInc").addEventListener("click", () => {
    state.fontSize = Math.min(24, state.fontSize + 1);
    savePreferences();
    ui.applyFontSize();
  });

  document.querySelectorAll("[data-theme-btn]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.theme = btn.getAttribute("data-theme-btn");
      savePreferences();
      ui.applyTheme();
    });
  });

  document.querySelectorAll("[data-density-btn]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.density = btn.getAttribute("data-density-btn");
      savePreferences();
      ui.applyDensity();
    });
  });

  document.getElementById("btnAudioPauseResume").addEventListener("click", ui.toggleAudioPauseResume);
  document.getElementById("btnAudioBarStop").addEventListener("click", () => ui.stopAudioPlayback(false));
  document.querySelectorAll("[data-tts-rate]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.ttsRate = Number(btn.getAttribute("data-tts-rate")) || 1;
      savePreferences();
      ui.updateAudioButtonUI();
    });
  });

  document.getElementById("btnRetryDataLoad").addEventListener("click", async () => {
    ui.setDataStatusBanner(false);
    try {
      await store.loadManifestAndMeta();
      ui.buildVolumeDropdown();
      ui.buildBookDropdown();
      ui.buildChapterDropdown();
      await openAndRenderCurrentChapter();
    } catch (e) {
      ui.setDataStatusBanner(true);
    }
  });

  document.getElementById("desktopPrevBtn").addEventListener("click", () => navigateChapter(-1));
  document.getElementById("desktopNextBtn").addEventListener("click", () => navigateChapter(1));
  document.getElementById("footerPrevBtn").addEventListener("click", () => navigateChapter(-1));
  document.getElementById("footerNextBtn").addEventListener("click", () => navigateChapter(1));
  document.getElementById("btnToggleChapterRead").addEventListener("click", toggleCurrentChapterRead);
  document.getElementById("footerMarkReadBtn").addEventListener("click", toggleCurrentChapterRead);

  // Delegación de acciones en versículos
  document.getElementById("versesContainer").addEventListener("click", e => {
    const bmVerseBtn = e.target.closest("[data-bookmark-verse]");
    if (bmVerseBtn) {
      toggleVerseBookmark(Number(bmVerseBtn.getAttribute("data-bookmark-verse")));
      return;
    }
    const noteVerseBtn = e.target.closest("[data-note-verse]");
    if (noteVerseBtn) {
      openNoteEditorModal(Number(noteVerseBtn.getAttribute("data-note-verse")));
      return;
    }
    const copyBtn = e.target.closest("[data-copy-verse]");
    if (copyBtn) {
      copyVerseByNumber(Number(copyBtn.getAttribute("data-copy-verse")));
      return;
    }
    const inlineSpan = e.target.closest("[data-inline-conc-verse]");
    if (inlineSpan) {
      const vNum = Number(inlineSpan.getAttribute("data-inline-conc-verse"));
      const cIdx = Number(inlineSpan.getAttribute("data-inline-conc-idx"));
      const ch = store.getChapter(state.bookId, state.chapter);
      const vObj = ch && ch.verses.find(v => v.v === vNum);
      const entry = vObj && vObj.inlineRefs && vObj.inlineRefs[cIdx];
      if (entry && entry.refs && entry.refs.length) {
        ui.openRefsOverlayForRefs(entry.refs, `«${inlineSpan.textContent.trim()}»`);
      }
      return;
    }
    const btn = e.target.closest("[data-open-refs-verse]");
    if (!btn) return;
    const vNum = Number(btn.getAttribute("data-open-refs-verse"));
    const ch = store.getChapter(state.bookId, state.chapter);
    const vObj = ch && ch.verses.find(v => v.v === vNum);
    if (vObj && vObj.refs && vObj.refs.length) {
      ui.openRefsOverlayForRefs(vObj.refs, formatRefId(`${state.bookId}-${state.chapter}:${vNum}`));
    }
  });

  // Modales: referencias, búsqueda, concordancias, marcadores, mapa, notas
  document.getElementById("refsModalBody").addEventListener("click", e => {
    const card = e.target.closest("[data-jump-ref]");
    if (card) jumpToReference(card.getAttribute("data-jump-ref"));
  });
  document.getElementById("btnCloseRefsModal").addEventListener("click", closeRefsModal);
  document.getElementById("refs-modal-overlay").addEventListener("click", e => {
    if (e.target.id === "refs-modal-overlay") closeRefsModal();
  });

  document.getElementById("btnCloseSearchModal").addEventListener("click", closeGlobalSearch);
  document.getElementById("global-search-overlay").addEventListener("click", e => {
    if (e.target.id === "global-search-overlay") closeGlobalSearch();
  });
  document.getElementById("globalSearchInput").addEventListener("input", e => {
    state.searchQuery = e.target.value;
    ui.renderGlobalSearchResults();
  });
  document.querySelectorAll(".search-scope-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      state.searchScope = btn.getAttribute("data-search-scope");
      document.querySelectorAll(".search-scope-btn").forEach(b => {
        const active = b.getAttribute("data-search-scope") === state.searchScope;
        b.className = active
          ? "search-scope-btn px-3 py-1 rounded-full font-semibold bg-blue-600 text-white"
          : "search-scope-btn px-3 py-1 rounded-full font-medium subtle-box";
      });
      ui.renderGlobalSearchResults();
    });
  });
  document.getElementById("globalSearchResults").addEventListener("click", e => {
    const resetSearch = e.target.closest("[data-reset-global-search]");
    if (resetSearch) {
      state.searchQuery = "";
      const inp = document.getElementById("globalSearchInput");
      if (inp) { inp.value = ""; inp.focus(); }
      ui.renderGlobalSearchResults();
      return;
    }
    const card = e.target.closest("[data-search-jump]");
    if (card) jumpToReference(card.getAttribute("data-search-jump"));
  });

  document.querySelectorAll("[data-conc-tab]").forEach(tabBtn => {
    tabBtn.addEventListener("click", () => {
      state.concTab = tabBtn.getAttribute("data-conc-tab");
      state.concSearch = "";
      const si = document.getElementById("concSearchInput");
      if (si) si.value = "";
      ui.renderConcIndexList();
    });
  });
  document.getElementById("btnCloseConcIndex").addEventListener("click", closeConcIndex);
  document.getElementById("conc-index-overlay").addEventListener("click", e => {
    if (e.target.id === "conc-index-overlay") closeConcIndex();
  });
  document.getElementById("concSearchInput").addEventListener("input", e => {
    state.concSearch = e.target.value;
    ui.renderConcIndexList();
  });
  document.querySelectorAll(".conc-cat-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      state.concCategory = btn.getAttribute("data-conc-cat");
      document.querySelectorAll(".conc-cat-btn").forEach(b => {
        const active = b.getAttribute("data-conc-cat") === state.concCategory;
        b.className = active
          ? "conc-cat-btn px-3 py-1 rounded-full font-semibold bg-blue-600 text-white"
          : "conc-cat-btn px-3 py-1 rounded-full font-medium subtle-box";
      });
      ui.renderConcIndexList();
    });
  });
  document.getElementById("concIndexList").addEventListener("click", e => {
    const resetBtn = e.target.closest("[data-reset-conc-filter]");
    if (resetBtn) {
      state.concSearch = "";
      state.concCategory = "all";
      const inp = document.getElementById("concSearchInput");
      if (inp) inp.value = "";
      document.querySelectorAll(".conc-cat-btn").forEach(b => {
        const active = b.getAttribute("data-conc-cat") === "all";
        b.className = active
          ? "conc-cat-btn px-3 py-1 rounded-full font-semibold bg-blue-600 text-white"
          : "conc-cat-btn px-3 py-1 rounded-full font-medium subtle-box";
      });
      ui.renderConcIndexList();
      return;
    }
    const glossJump = e.target.closest("[data-glossary-jump]");
    if (glossJump) {
      jumpToReference(glossJump.getAttribute("data-glossary-jump"));
      return;
    }
    const btn = e.target.closest("[data-conc-entry-id]");
    if (!btn) return;
    const entry = store.concordanceIndex.find(item => item.id === btn.getAttribute("data-conc-entry-id"));
    if (entry) {
      ui.openRefsOverlayForRefs(entry.refs, entry.terms[state.lang] || entry.terms.en);
    }
  });

  document.getElementById("btnCloseBookmarksModal").addEventListener("click", closeBookmarksModal);
  document.getElementById("bookmarks-modal-overlay").addEventListener("click", e => {
    if (e.target.id === "bookmarks-modal-overlay") closeBookmarksModal();
  });
  document.getElementById("btnBmTabSaved").addEventListener("click", () => {
    state.bmModalTab = "saved";
    ui.renderBookmarksModal();
  });
  document.getElementById("btnBmTabRead").addEventListener("click", () => {
    state.bmModalTab = "read";
    ui.renderBookmarksModal();
  });
  document.getElementById("btnShareCurrentLink").addEventListener("click", () => {
    syncUrlHash(null, ui.updateBookmarksBadge);
    const urlStr = window.location.href;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(urlStr).then(
        () => showToast(t("linkCopiedToast")),
        () => showToast(copyTextFallback(urlStr) ? t("linkCopiedToast") : t("copyErrorToast"))
      );
    } else {
      showToast(copyTextFallback(urlStr) ? t("linkCopiedToast") : t("copyErrorToast"));
    }
  });
  document.getElementById("bookmarksModalBody").addEventListener("click", e => {
    const jumpEl = e.target.closest("[data-bm-jump]");
    if (jumpEl) {
      closeBookmarksModal();
      jumpToReference(jumpEl.getAttribute("data-bm-jump"));
      return;
    }
    const delEl = e.target.closest("[data-bm-delete]");
    if (delEl) {
      const targetRef = delEl.getAttribute("data-bm-delete");
      studyLog.bookmarks = studyLog.bookmarks.filter(r => r !== targetRef);
      saveStudyLog(ui.updateBookmarksBadge);
      ui.renderBookmarksModal();
      ui.renderVerses();
      return;
    }
    const unmarkEl = e.target.closest("[data-bm-unmark-read]");
    if (unmarkEl) {
      const targetCh = unmarkEl.getAttribute("data-bm-unmark-read");
      studyLog.readChapters = studyLog.readChapters.filter(k => k !== targetCh);
      saveStudyLog(ui.updateBookmarksBadge);
      ui.renderBookmarksModal();
      ui.updateChapterReadButtonUI();
    }
  });

  document.getElementById("btnOpenChapterMap").addEventListener("click", () => {
    ui.renderChapterMapModal();
    ui.openModalOverlay(document.getElementById("chapter-map-overlay"));
  });
  document.getElementById("btnCloseChapterMap").addEventListener("click", closeChapterMapModal);
  document.getElementById("chapter-map-overlay").addEventListener("click", e => {
    if (e.target.id === "chapter-map-overlay") closeChapterMapModal();
  });
  document.getElementById("chapterMapBody").addEventListener("click", async e => {
    const btn = e.target.closest("[data-map-book]");
    if (!btn) return;
    ui.stopAudioPlayback(true);
    state.activeView = "reader";
    ui.renderHomeView();
    state.bookId = btn.getAttribute("data-map-book");
    state.chapter = Number(btn.getAttribute("data-map-chapter"));
    state.activeVolumeFilter = store.bookVolumes[state.bookId] || "bom";
    savePreferences();
    closeChapterMapModal();
    ui.buildVolumeDropdown();
    ui.buildBookDropdown();
    ui.buildChapterDropdown();
    await openAndRenderCurrentChapter();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.getElementById("btnCloseNoteEditor").addEventListener("click", closeNoteEditorModal);
  document.getElementById("note-editor-overlay").addEventListener("click", e => {
    if (e.target.id === "note-editor-overlay") closeNoteEditorModal();
  });
  document.getElementById("btnSavePersonalNote").addEventListener("click", () => {
    const ta = document.getElementById("noteEditorTextarea");
    if (!editingNoteRefKey || !ta) return;
    const clean = ta.value.trim();
    if (!clean) {
      delete studyLog.notes[editingNoteRefKey];
      saveStudyLog(ui.updateBookmarksBadge);
      closeNoteEditorModal();
      ui.renderVerses();
      showToast(t("personalNoteDeletedToast"));
      return;
    }
    studyLog.notes[editingNoteRefKey] = {
      text: clean,
      updatedAt: new Date().toISOString()
    };
    saveStudyLog(ui.updateBookmarksBadge);
    closeNoteEditorModal();
    ui.renderVerses();
    showToast(t("personalNoteSavedToast"));
  });
  document.getElementById("btnDeletePersonalNote").addEventListener("click", () => {
    if (!editingNoteRefKey) return;
    delete studyLog.notes[editingNoteRefKey];
    saveStudyLog(ui.updateBookmarksBadge);
    closeNoteEditorModal();
    ui.renderVerses();
    showToast(t("personalNoteDeletedToast"));
  });

  const btnExport = document.getElementById("btnExportBackup");
  const btnImport = document.getElementById("btnImportBackup");
  const inputImport = document.getElementById("inputImportBackup");
  if (btnExport) btnExport.addEventListener("click", exportStudyLogBackup);
  if (btnImport && inputImport) {
    btnImport.addEventListener("click", () => inputImport.click());
    inputImport.addEventListener("change", e => {
      const f = e.target.files && e.target.files[0];
      if (f) importStudyLogBackupFile(f);
      inputImport.value = "";
    });
  }

  document.getElementById("btnResumeReading").addEventListener("click", () => {
    if (!initialResumeSpot) return;
    const targetRef = initialResumeSpot.includes(":") ? initialResumeSpot : `${initialResumeSpot}:1`;
    clearInitialResumeSpot();
    ui.updateResumeReadingBanner();
    jumpToReference(targetRef);
  });

  window.addEventListener("hashchange", async () => {
    const rawHash = (window.location.hash || "").replace(/^#/, "").trim();
    if (rawHash === "home") {
      state.activeView = "home";
      ui.renderHomeView();
      return;
    }
    const vNum = applyUrlHashIfPresent();
    state.activeView = "reader";
    ui.renderHomeView();
    ui.buildVolumeDropdown();
    ui.buildBookDropdown();
    ui.buildChapterDropdown();
    await openAndRenderCurrentChapter(vNum);
  });

  const headerEl = document.getElementById("mainAppHeader");
  const drawerEl = document.getElementById("controlsDrawer");
  let lastScrollY = window.scrollY;
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      const currentY = window.scrollY;
      ui.updateReadingProgressAndFooter();
      if (headerEl && window.innerWidth <= 1024) {
        const drawerOpen = drawerEl && drawerEl.classList.contains("open");
        if (currentY <= 48 || drawerOpen) {
          headerEl.classList.remove("header-hidden");
        } else if (currentY > lastScrollY + 12) {
          headerEl.classList.add("header-hidden");
        } else if (currentY < lastScrollY - 10) {
          headerEl.classList.remove("header-hidden");
        }
      } else if (headerEl) {
        headerEl.classList.remove("header-hidden");
      }
      lastScrollY = currentY;
      ticking = false;
    });
  }, { passive: true });
}

async function initApp() {
  loadPreferences();
  loadStudyLog(ui.updateBookmarksBadge);
  ui.applyTheme();
  ui.applyFontSize();
  ui.applyDensity();
  bindEvents();
  initSwipeNavigation();
  initKeyboardNavigation();

  try {
    await store.loadManifestAndMeta();
    const exists = Boolean(store.getManifestEntry(state.bookId, state.chapter));
    if (!exists && store.manifestChapters.length > 0) {
      const last = store.manifestChapters[store.manifestChapters.length - 1];
      state.bookId = last.book_id;
      state.chapter = Number(last.chapter);
    }
    state.activeVolumeFilter = store.bookVolumes[state.bookId] || "bom";
    const rawHash = (window.location.hash || "").replace(/^#/, "").trim();
    const hasPassageHash = Boolean(rawHash && rawHash !== "home");
    const hashVerseNum = hasPassageHash ? applyUrlHashIfPresent() : null;
    state.activeView = hasPassageHash ? "reader" : "home";
    ui.updateStaticTranslations();
    ui.buildVolumeDropdown();
    ui.buildBookDropdown();
    ui.buildChapterDropdown();
    ui.updateDrawerBadge();
    ui.renderHomeView();
    if (state.activeView === "reader") {
      await openAndRenderCurrentChapter(hashVerseNum);
      ui.updateResumeReadingBanner();
      ui.updateReadingProgressAndFooter();
    }
  } catch (err) {
    console.error("Error inicializando Omnescripta:", err);
    ui.updateStaticTranslations();
    ui.setDataStatusBanner(true);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
