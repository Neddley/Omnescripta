// Renderizado de vistas (comparativa, lectura continua, contexto, modales y TTS)
export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function normalizeForSearch(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function highlightSearchMatch(text, rawQuery) {
  const safe = String(text || "");
  const qNorm = normalizeForSearch(rawQuery).trim();
  if (!qNorm) return escapeHtml(safe);

  const normChars = [];
  const origStarts = [];
  const origEnds = [];
  let origIdx = 0;
  for (const ch of safe) {
    const chNorm = ch.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    for (const nc of chNorm) {
      normChars.push(nc);
      origStarts.push(origIdx);
      origEnds.push(origIdx + ch.length);
    }
    origIdx += ch.length;
  }
  const normStr = normChars.join("");
  let matchPos = normStr.indexOf(qNorm);
  if (matchPos === -1) return escapeHtml(safe);

  let out = "";
  let cursor = 0;
  while (matchPos !== -1) {
    const start = origStarts[matchPos];
    const end = origEnds[matchPos + qNorm.length - 1];
    out += escapeHtml(safe.slice(cursor, start));
    out += `<mark class="search-hit">${escapeHtml(safe.slice(start, end))}</mark>`;
    cursor = end;
    matchPos = normStr.indexOf(qNorm, matchPos + qNorm.length);
  }
  out += escapeHtml(safe.slice(cursor));
  return out;
}

export function createRenderer(deps) {
  const {
    state,
    studyLog,
    store,
    i18n,
    showToast,
    syncUrlHash,
    getInitialResumeSpot
  } = deps;
  const { t, getBookName, getVolumeLabel, getChapterLabel, formatRefId, parseRefId } = i18n;

  let isAudioPlaying = false;
  let isAudioPaused = false;
  let currentTtsVerse = null;
  let audioSessionToken = 0;
  let lastModalTrigger = null;

  const SPEECH_LANG_MAP = {
    en: "en-US",
    es: "es-ES",
    pt: "pt-BR",
    fr: "fr-FR",
    it: "it-IT",
    de: "de-DE"
  };

  function applyTheme() {
    document.body.classList.remove("theme-light", "theme-sepia", "theme-dark");
    document.body.classList.add(`theme-${state.theme}`);
    document.querySelectorAll("[data-theme-btn]").forEach(btn => {
      const isCurrent = btn.getAttribute("data-theme-btn") === state.theme;
      btn.style.backgroundColor = isCurrent ? "var(--accent)" : "";
      btn.style.color = isCurrent ? "#ffffff" : "";
    });
  }

  function applyFontSize() {
    document.documentElement.style.setProperty("--font-size-verse", `${state.fontSize}px`);
  }

  function applyDensity() {
    document.body.classList.toggle("density-compact", state.density === "compact");
    document.querySelectorAll("[data-density-btn]").forEach(btn => {
      const isCurrent = btn.getAttribute("data-density-btn") === state.density;
      btn.style.backgroundColor = isCurrent ? "var(--accent)" : "";
      btn.style.color = isCurrent ? "#ffffff" : "";
    });
  }

  function updateDrawerBadge() {
    const dot = document.getElementById("drawerFilterDot");
    if (!dot) return;
    const litHidden = state.lang !== "en" && !state.showLit;
    const isFiltered = !state.showEn || litHidden || !state.showDyn || !state.showNotes || !state.showRefs || !state.showChanges;
    dot.classList.toggle("hidden", !isFiltered);
  }

  function updateBookmarksBadge() {
    const count = String(studyLog.bookmarks.length);
    const badge = document.getElementById("bookmarksCountBadge");
    const badgeMob = document.getElementById("bookmarksCountBadgeMob");
    if (badge) badge.textContent = count;
    if (badgeMob) badgeMob.textContent = count;
  }

  function updateReadingModeButtons() {
    const btnCompare = document.getElementById("btnModeCompare");
    const btnReading = document.getElementById("btnModeReading");
    if (btnCompare && btnReading) {
      btnCompare.classList.toggle("active", !state.readingMode);
      btnCompare.classList.toggle("opacity-80", state.readingMode);
      btnReading.classList.toggle("active", state.readingMode);
      btnReading.classList.toggle("opacity-80", !state.readingMode);
    }
  }

  function updateChapterReadButtonUI() {
    const isRead = studyLog.readChapters.includes(`${state.bookId}-${state.chapter}`);
    const pairs = [
      { btn: document.getElementById("btnToggleChapterRead"), icon: document.getElementById("readStatusIcon"), label: document.getElementById("ui-mark-read-btn") },
      { btn: document.getElementById("footerMarkReadBtn"), icon: document.getElementById("footerReadIcon"), label: document.getElementById("footerReadLabel") }
    ];
    pairs.forEach(({ btn, icon, label }) => {
      if (!btn || !icon || !label) return;
      btn.classList.toggle("is-read", isRead);
      icon.textContent = isRead ? "✓" : "○";
      label.textContent = isRead ? t("markedReadBtn") : t("markReadBtn");
    });
  }

  function updateDesktopNavButtons() {
    const idx = store.manifestChapters.findIndex(
      c => c.book_id === state.bookId && Number(c.chapter) === Number(state.chapter)
    );
    const prevBtn = document.getElementById("desktopPrevBtn");
    const nextBtn = document.getElementById("desktopNextBtn");
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx === -1 || idx >= store.manifestChapters.length - 1;
  }

  function updateReadingProgressAndFooter() {
    const bar = document.getElementById("readingProgressBar");
    const track = bar ? bar.parentElement : null;
    if (bar && track) {
      const docEl = document.documentElement;
      const scrollable = docEl.scrollHeight - window.innerHeight;
      if (scrollable <= 80) {
        track.style.opacity = "0";
        bar.style.height = "0%";
      } else {
        track.style.opacity = "0.82";
        const pct = Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100));
        bar.style.height = `${pct.toFixed(1)}%`;
      }
    }

    const idx = store.manifestChapters.findIndex(
      c => c.book_id === state.bookId && Number(c.chapter) === Number(state.chapter)
    );
    const prevBtn = document.getElementById("footerPrevBtn");
    const prevLbl = document.getElementById("footerPrevLabel");
    const nextBtn = document.getElementById("footerNextBtn");
    const nextLbl = document.getElementById("footerNextLabel");

    if (prevBtn && prevLbl) {
      const prev = idx > 0 ? store.manifestChapters[idx - 1] : null;
      prevBtn.disabled = !prev;
      prevLbl.textContent = prev
        ? `${getBookName(prev.book_id)} • ${getChapterLabel(prev.book_id, prev.chapter)}`
        : t("prevWord");
    }
    if (nextBtn && nextLbl) {
      const next = idx >= 0 && idx < store.manifestChapters.length - 1 ? store.manifestChapters[idx + 1] : null;
      nextBtn.disabled = !next;
      nextLbl.textContent = next
        ? `${getBookName(next.book_id)} • ${getChapterLabel(next.book_id, next.chapter)}`
        : t("nextWord");
    }
    updateChapterReadButtonUI();
  }

  function updateResumeReadingBanner() {
    const wrap = document.getElementById("resumeReadingWrap");
    const lbl = document.getElementById("ui-resume-label");
    const targetEl = document.getElementById("resumeReadingTarget");
    if (!wrap || !lbl || !targetEl) return;

    const resumeSpot = getInitialResumeSpot();
    if (!resumeSpot) {
      wrap.classList.add("hidden");
      return;
    }
    const currentSpotPrefix = `${state.bookId}-${state.chapter}`;
    if (resumeSpot === currentSpotPrefix || resumeSpot.startsWith(`${currentSpotPrefix}:`)) {
      wrap.classList.add("hidden");
      return;
    }

    const parsed = parseRefId(resumeSpot.includes(":") ? resumeSpot : `${resumeSpot}:1`);
    if (!parsed) {
      wrap.classList.add("hidden");
      return;
    }
    const exists = Boolean(store.getManifestEntry(parsed.bookId, parsed.chapter));
    if (!exists) {
      wrap.classList.add("hidden");
      return;
    }

    lbl.textContent = t("resumeLabel");
    targetEl.textContent = resumeSpot.includes(":")
      ? formatRefId(resumeSpot)
      : `${getBookName(parsed.bookId)} • ${getChapterLabel(parsed.bookId, parsed.chapter)}`;
    wrap.classList.remove("hidden");
  }

  function setDataStatusBanner(visible, customMessage = "") {
    const banner = document.getElementById("dataStatusBanner");
    const msgEl = document.getElementById("dataStatusMessage");
    if (!banner || !msgEl) return;
    if (!visible) {
      banner.classList.add("hidden");
      return;
    }
    msgEl.textContent = customMessage || t("dataLoadErrorMsg");
    banner.classList.remove("hidden");
  }

  function buildVolumeDropdown() {
    const volSelect = document.getElementById("volumeSelector");
    if (!volSelect) return;
    const presentSet = new Set(
      store.manifestChapters.map(ch => ch.volume || store.bookVolumes[ch.book_id] || "bom")
    );
    const availableVols = store.volumeKeys.filter(vKey => presentSet.has(vKey));
    presentSet.forEach(vKey => {
      if (!availableVols.includes(vKey)) availableVols.push(vKey);
    });
    if (!availableVols.length) return;
    if (!availableVols.includes(state.activeVolumeFilter)) {
      state.activeVolumeFilter = availableVols[0];
    }
    volSelect.innerHTML = availableVols
      .map(vKey => `<option value="${vKey}">${getVolumeLabel(vKey)}</option>`)
      .join("");
    volSelect.value = state.activeVolumeFilter;
  }

  function buildBookDropdown() {
    const select = document.getElementById("bookSelector");
    if (!select) return;
    const uniqueBooks = [];
    store.manifestChapters.forEach(ch => {
      const vKey = ch.volume || store.bookVolumes[ch.book_id] || "bom";
      if (vKey !== state.activeVolumeFilter) return;
      if (!uniqueBooks.includes(ch.book_id)) uniqueBooks.push(ch.book_id);
    });

    if (!uniqueBooks.length) {
      const firstCh = store.manifestChapters[0];
      if (!firstCh) return;
      state.activeVolumeFilter = firstCh.volume || store.bookVolumes[firstCh.book_id] || "bom";
      buildVolumeDropdown();
      buildBookDropdown();
      return;
    }

    if (!uniqueBooks.includes(state.bookId)) {
      state.bookId = uniqueBooks[0];
      const firstCh = store.manifestChapters.find(c => c.book_id === state.bookId);
      if (firstCh) state.chapter = Number(firstCh.chapter);
    }

    select.innerHTML = uniqueBooks
      .map(bId => `<option value="${bId}">${getBookName(bId)}</option>`)
      .join("");
    select.value = state.bookId;
  }

  function buildChapterDropdown() {
    const select = document.getElementById("chapterSelector");
    const row = document.getElementById("navSelectorsRow");
    if (!select) return;
    const chapters = store.manifestChapters.filter(c => c.book_id === state.bookId);
    const hasMultiple = chapters.length > 1;

    select.innerHTML = chapters
      .map(ch => `<option value="${ch.chapter}">${getChapterLabel(ch.book_id, ch.chapter)}</option>`)
      .join("");
    if (chapters.length > 0) {
      if (!chapters.some(c => Number(c.chapter) === Number(state.chapter))) {
        state.chapter = Number(chapters[0].chapter);
      }
      select.value = String(state.chapter);
    }

    select.classList.toggle("hidden", !hasMultiple);
    if (row) {
      row.classList.toggle("sm:grid-cols-3", hasMultiple);
      row.classList.toggle("sm:grid-cols-2", !hasMultiple);
    }
  }

  function updateStaticTranslations() {
    document.documentElement.lang = state.lang;
    const langSel = document.getElementById("langSelector");
    if (langSel) langSel.value = state.lang;

    const setText = (id, key) => {
      const el = document.getElementById(id);
      if (el) el.textContent = t(key);
    };

    setText("ui-app-title", "appTitle");
    setText("ui-app-subtitle", "appSubtitle");
    setText("ui-search-btn", "searchBtn");
    setText("ui-search-modal-title", "searchModalTitle");
    setText("ui-search-modal-sub", "searchModalSub");
    setText("ui-conc-btn", "concBtn");
    setText("ui-conc-btn-mob", "concBtn");
    setText("ui-options-btn", "optionsBtn");
    setText("ui-chk-en", "chkEn");
    setText("ui-chk-lit", "chkLit");
    setText("ui-chk-dyn", "chkDyn");
    setText("ui-chk-notes", "chkNotes");
    setText("ui-chk-refs", "chkRefs");
    setText("ui-chk-changes", "chkChanges");
    setText("ui-tab-conc", "tabConc");
    setText("ui-tab-glossary", "tabGlossary");
    setText("ui-context-title", "contextTitle");
    setText("ui-bookmarks-btn", "bookmarksBtn");
    setText("ui-bookmarks-btn-mob", "bookmarksBtn");
    setText("ui-bm-modal-title", "bmModalTitle");
    setText("ui-bm-modal-sub", "bmModalSub");
    setText("ui-bm-tab-saved", "bmTabSaved");
    setText("ui-bm-tab-read", "bmTabRead");
    setText("ui-share-link-btn", "shareLinkBtn");
    setText("ui-export-btn", "exportBtn");
    setText("ui-import-btn", "importBtn");
    setText("ui-note-modal-title", "personalNoteTitle");
    setText("ui-note-save-btn", "personalNoteSaveBtn");
    setText("ui-note-delete-btn", "personalNoteDeleteBtn");
    setText("ui-mode-compare", "modeCompare");
    setText("ui-mode-reading", "modeReading");
    setText("ui-theme-light", "themeLight");
    setText("ui-theme-sepia", "themeSepia");
    setText("ui-theme-dark", "themeDark");
    setText("ui-density-comf", "densityComf");
    setText("ui-density-comp", "densityComp");
    setText("ui-retry-load-btn", "retryLoadBtn");
    setText("colHeaderEn", "colEn");
    setText("colHeaderLit", "colLit");
    setText("colHeaderDyn", "colDyn");
    setText("swipeHintMobile", "swipeHint");
    setText("ui-footer-text", "footerText");
    setText("ui-footer-disclaimer", "footerDisclaimer");
    setText("ui-conc-modal-title", "concModalTitle");
    setText("ui-conc-modal-sub", "concModalSub");
    setText("refsModalTitle", "refsModalTitle");
    setText("refsModalSubtitle", "refsModalSub");
    setText("ui-home-btn", "homeBtn");
    setText("ui-home-kicker", "homeKicker");
    setText("ui-home-hero-title", "homeHeroTitle");
    setText("ui-home-hero-sub", "homeHeroSub");
    setText("ui-home-resume-btn", "homeResumeBtn");
    setText("ui-home-picker-title", "homePickerTitle");
    setText("ui-home-open-btn", "homeOpenBtn");
    setText("ui-home-volumes-title", "homeVolumesTitle");
    setText("ui-home-news-label", "homeNewsLabel");

    const gsInput = document.getElementById("globalSearchInput");
    if (gsInput) gsInput.placeholder = t("searchPlaceholder");
    const concInput = document.getElementById("concSearchInput");
    if (concInput) concInput.placeholder = t("concSearchPlaceholder");
    const uiNoteTa = document.getElementById("noteEditorTextarea");
    if (uiNoteTa) uiNoteTa.placeholder = t("personalNotePlaceholder");

    const wrapLit = document.getElementById("wrapChkColLit");
    if (wrapLit) wrapLit.style.display = state.lang === "en" ? "none" : "";

    const scopeLabels = {
      all: t("searchScopeAll"),
      lang: t("searchScopeLang"),
      en: t("searchScopeEn")
    };
    document.querySelectorAll(".search-scope-btn").forEach(btn => {
      const sc = btn.getAttribute("data-search-scope");
      if (scopeLabels[sc]) btn.textContent = scopeLabels[sc];
    });

    const catLabels = {
      all: t("concCatAll"),
      doctrine: t("concCatDoctrine"),
      people: t("concCatPeople"),
      places: t("concCatPlaces")
    };
    document.querySelectorAll(".conc-cat-btn").forEach(btn => {
      const cat = btn.getAttribute("data-conc-cat");
      if (catLabels[cat]) btn.textContent = catLabels[cat];
    });

    buildVolumeDropdown();
    updateChapterReadButtonUI();
    updateAudioButtonUI();
    updateReadingModeButtons();
  }

  function renderChapterContext(bookId, chapterNum) {
    const wrap = document.getElementById("chapterContextWrap");
    const body = document.getElementById("chapterContextBody");
    const titleEl = document.getElementById("ui-context-title");
    if (!wrap || !body) return;

    const ctx = store.chapterContext[`${bookId}-${chapterNum}`];
    if (!ctx) {
      wrap.classList.add("hidden");
      return;
    }
    if (titleEl) titleEl.textContent = t("contextTitle");
    const dateStr = ctx.date[state.lang] || ctx.date.en || "";
    const authorStr = ctx.author[state.lang] || ctx.author.en || "";
    const settingStr = ctx.setting[state.lang] || ctx.setting.en || "";
    const sumStr = ctx.summary[state.lang] || ctx.summary.en || "";

    body.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div class="subtle-box rounded-lg px-3 py-2">
          <div class="text-[10px] uppercase tracking-wider opacity-60 font-bold">${escapeHtml(t("ctxDateLabel"))}</div>
          <div class="text-xs font-semibold mt-0.5">${escapeHtml(dateStr)}</div>
        </div>
        <div class="subtle-box rounded-lg px-3 py-2">
          <div class="text-[10px] uppercase tracking-wider opacity-60 font-bold">${escapeHtml(t("ctxAuthorLabel"))}</div>
          <div class="text-xs font-semibold mt-0.5">${escapeHtml(authorStr)}</div>
        </div>
        <div class="subtle-box rounded-lg px-3 py-2">
          <div class="text-[10px] uppercase tracking-wider opacity-60 font-bold">${escapeHtml(t("ctxSettingLabel"))}</div>
          <div class="text-xs font-semibold mt-0.5">${escapeHtml(settingStr)}</div>
        </div>
      </div>
      <p class="text-xs sm:text-sm leading-relaxed opacity-90 m-0">${escapeHtml(sumStr)}</p>
    `;
    wrap.classList.remove("hidden");
  }

  function renderVerses(highlightVerseNum = null) {
    const currentChapter = store.getChapter(state.bookId, state.chapter);
    const container = document.getElementById("versesContainer");
    const colHeaders = document.getElementById("columnHeadersGrid");

    if (!currentChapter) {
      container.innerHTML = "";
      return;
    }

    const bookName = getBookName(currentChapter.book_id);
    const chLabel = getChapterLabel(currentChapter.book_id, currentChapter.chapter);
    document.getElementById("chapterBadge").textContent =
      currentChapter.book_id === "titlepage" ? bookName : `${bookName} • ${chLabel}`;
    document.getElementById("chapterTitle").textContent =
      (currentChapter.titles && (currentChapter.titles[state.lang] || currentChapter.titles.en || currentChapter.titles.es)) || chLabel;

    document.getElementById("chkColEn").checked = state.showEn;
    document.getElementById("chkColLit").checked = state.showLit;
    document.getElementById("chkColDyn").checked = state.showDyn;
    document.getElementById("chkNotes").checked = state.showNotes;
    document.getElementById("chkRefs").checked = state.showRefs;
    const chkChangesEl = document.getElementById("chkChanges");
    if (chkChangesEl) chkChangesEl.checked = state.showChanges;
    renderChapterContext(currentChapter.book_id, currentChapter.chapter);
    updateReadingModeButtons();

    if (state.readingMode) {
      colHeaders.style.display = "none";
      const buildInlineReading = (rawText, inlineList, vNum, sourceMode) => {
        if (!rawText) return "";
        if (!state.showRefs || !inlineList.length) return escapeHtml(rawText);
        const targets = [];
        inlineList.forEach((item, idx) => {
          const langBlock = item[state.lang] || {};
          const candidates = [];
          if (sourceMode === "dyn") {
            if (state.lang === "en") {
              if (item.enDyn) candidates.push(item.enDyn);
              if (item.en) candidates.push(item.en);
            } else {
              if (langBlock.dyn) candidates.push(langBlock.dyn);
              if (langBlock.lit) candidates.push(langBlock.lit);
            }
          } else if (sourceMode === "lit") {
            if (langBlock.lit) candidates.push(langBlock.lit);
            if (langBlock.dyn) candidates.push(langBlock.dyn);
          } else {
            if (item.en) candidates.push(item.en);
            if (item.enDyn) candidates.push(item.enDyn);
          }
          const matchedPhrase = candidates.find(p => p && rawText.includes(p));
          if (matchedPhrase) {
            targets.push({ phrase: matchedPhrase, idx });
          }
        });
        if (!targets.length) return escapeHtml(rawText);
        targets.sort((a, b) => rawText.indexOf(a.phrase) - rawText.indexOf(b.phrase) || b.phrase.length - a.phrase.length);
        let resultHtml = "";
        let cursor = 0;
        targets.forEach(tObj => {
          const pos = rawText.indexOf(tObj.phrase, cursor);
          if (pos === -1) return;
          resultHtml += escapeHtml(rawText.slice(cursor, pos));
          resultHtml += `<button type="button" data-inline-conc-verse="${vNum}" data-inline-conc-idx="${tObj.idx}" class="conc-inline-link">${escapeHtml(tObj.phrase)}</button>`;
          cursor = pos + tObj.phrase.length;
        });
        resultHtml += escapeHtml(rawText.slice(cursor));
        return resultHtml;
      };

      const isBlockDoc = currentChapter.book_id === "titlepage" || currentChapter.book_id === "testimonies";
      const paragraphs = [];
      let currentParaItems = [];

      currentChapter.verses.forEach((verse, idx) => {
        const tr = (verse.translations && verse.translations[state.lang]) || {};
        const sourceMode = tr.dyn ? "dyn" : (tr.lit ? "lit" : "en");
        const rawDyn = tr.dyn || tr.lit || verse.en || "";
        const showNum = !(currentChapter.book_id === "titlepage" && verse.v === 1);
        const numBadge = showNum ? `<span class="reading-verse-num">${verse.v}</span>` : "";
        const renderedText = buildInlineReading(rawDyn, verse.inlineRefs || [], verse.v, sourceMode);
        const verseSpanHtml = `<span id="verse-card-${verse.v}" class="reading-verse-inline">${numBadge}${renderedText}</span>`;
        currentParaItems.push(verseSpanHtml);

        const isLast = idx === currentChapter.verses.length - 1;
        if (verse.breakAfter || isLast) {
          const paraClass = isBlockDoc ? "reading-para reading-para--block" : "reading-para";
          paragraphs.push(`<p class="${paraClass}">${currentParaItems.join(" ")}</p>`);
          currentParaItems = [];
        }
      });

      container.innerHTML = `
        <article class="reading-mode-card max-w-2xl mx-auto rounded-2xl p-6 sm:p-10 shadow-sm chapter-animate">
          ${paragraphs.join("")}
        </article>
      `;
      updateDesktopNavButtons();
      updateReadingProgressAndFooter();
      syncUrlHash(highlightVerseNum, updateBookmarksBadge);
      if (highlightVerseNum !== null) {
        setTimeout(() => {
          const target = document.getElementById(`verse-card-${highlightVerseNum}`);
          if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "center" });
            target.classList.add("highlight-target");
            setTimeout(() => target.classList.remove("highlight-target"), 2400);
          }
        }, 80);
      }
      return;
    }

    const showLitCol = state.lang !== "en" && state.showLit;
    const activeCols = [state.showEn, showLitCol, state.showDyn].filter(Boolean).length;
    if (activeCols === 0) {
      colHeaders.style.display = "none";
      container.innerHTML = `<div class="verse-card rounded-2xl p-8 text-center text-sm opacity-75">${t("noColsWarning")}</div>`;
      updateDesktopNavButtons();
      return;
    }

    colHeaders.style.display = "";
    colHeaders.style.gridTemplateColumns = `repeat(${activeCols}, minmax(0, 1fr))`;
    document.getElementById("colHeaderEn").style.display = state.showEn ? "" : "none";
    document.getElementById("colHeaderLit").style.display = showLitCol ? "" : "none";
    document.getElementById("colHeaderDyn").style.display = state.showDyn ? "" : "none";

    const html = currentChapter.verses.map(verse => {
      const tr = (verse.translations && verse.translations[state.lang]) || {};
      const litText = tr.lit || `<span class="italic opacity-60 text-sm">${t("pendingLang")}</span>`;
      const dynText = tr.dyn || `<span class="italic opacity-60 text-sm">${t("pendingLang")}</span>`;
      const noteText = tr.note || "";
      const refsList = verse.refs || [];
      const inlineList = verse.inlineRefs || [];

      const renderTextWithInlineConcordance = (rawText, colMode) => {
        if (!rawText) return "";
        if (!state.showRefs || !inlineList.length) return escapeHtml(rawText);

        const targets = [];
        inlineList.forEach((item, idx) => {
          let phrase = "";
          if (colMode === "en") {
            phrase = item.en || "";
          } else if (state.lang === "en" && colMode === "dyn") {
            phrase = item.enDyn || item.en || "";
          } else {
            const langBlock = item[state.lang] || {};
            phrase = langBlock[colMode] || "";
          }
          if (phrase && rawText.includes(phrase)) {
            targets.push({ phrase, idx });
          }
        });

        if (!targets.length) return escapeHtml(rawText);

        targets.sort((a, b) => rawText.indexOf(a.phrase) - rawText.indexOf(b.phrase) || b.phrase.length - a.phrase.length);

        let resultHtml = "";
        let cursor = 0;
        targets.forEach(tObj => {
          const pos = rawText.indexOf(tObj.phrase, cursor);
          if (pos === -1) return;
          resultHtml += escapeHtml(rawText.slice(cursor, pos));
          resultHtml += `<button type="button" data-inline-conc-verse="${verse.v}" data-inline-conc-idx="${tObj.idx}" class="conc-inline-link">${escapeHtml(tObj.phrase)}</button>`;
          cursor = pos + tObj.phrase.length;
        });
        resultHtml += escapeHtml(rawText.slice(cursor));
        return resultHtml;
      };

      let colsHtml = "";
      if (state.showEn) {
        colsHtml += `
          <div class="space-y-1">
            <div class="md:hidden text-[10px] font-bold uppercase tracking-wider opacity-60">${t("colEn")}</div>
            <div class="verse-text">${renderTextWithInlineConcordance(verse.en, "en")}</div>
          </div>
        `;
      }
      if (showLitCol) {
        colsHtml += `
          <div class="space-y-1">
            <div class="md:hidden text-[10px] font-bold uppercase tracking-wider opacity-60">${t("colLit")}</div>
            <div class="verse-text">${tr.lit ? renderTextWithInlineConcordance(tr.lit, "lit") : litText}</div>
          </div>
        `;
      }
      if (state.showDyn) {
        colsHtml += `
          <div class="space-y-1">
            <div class="md:hidden text-[10px] font-bold uppercase tracking-wider opacity-60">${t("colDyn")}</div>
            <div class="verse-text">${tr.dyn ? renderTextWithInlineConcordance(tr.dyn, "dyn") : dynText}</div>
          </div>
        `;
      }

      const verseKey = `${currentChapter.book_id}-${currentChapter.chapter}:${verse.v}`;
      const changeItems = store.verseChanges[verseKey] || [];
      const showChangesBlock = state.showChanges && changeItems.length > 0;
      const showBottomChips = state.showRefs && refsList.length > 0;
      const showMetaFooter = (state.showNotes && noteText) || showBottomChips || showChangesBlock;
      let metaHtml = "";
      if (showMetaFooter) {
        const changesBlock = showChangesBlock
          ? `<div class="changes-panel ${((state.showNotes && noteText) || showBottomChips) ? "mb-2.5" : ""}">
              <div class="font-semibold mb-1.5" style="color: var(--accent);">✦ ${escapeHtml(t("changesLabel"))}</div>
              <div class="flex flex-wrap gap-1.5">
                ${changeItems.map(ci => {
                  const whyText = typeof ci.why === "string"
                    ? ci.why
                    : ((ci.why && (ci.why[state.lang] || ci.why.en)) || "");
                  const newText = typeof ci.new === "string"
                    ? ci.new
                    : ((ci.new && (ci.new[state.lang] || ci.new.en)) || "");
                  return `
                    <span class="change-chip" title="${escapeHtml(whyText)}">
                      <span class="change-old">${escapeHtml(ci.old)}</span>
                      <span class="change-arrow">→</span>
                      <span class="change-new">${escapeHtml(newText)}</span>
                      ${whyText ? `<span class="change-why">${escapeHtml(whyText)}</span>` : ""}
                    </span>
                  `;
                }).join("")}
              </div>
            </div>`
          : "";

        const noteBlock = state.showNotes && noteText
          ? `<div class="text-xs leading-relaxed opacity-85"><span class="font-semibold">${t("noteLabel")}:</span> ${escapeHtml(noteText)}</div>`
          : "";

        const refsBlock = showBottomChips
          ? `<div class="flex flex-wrap items-center gap-1.5 ${noteBlock ? "mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60" : ""}">
              <span class="text-[11px] font-semibold opacity-70 mr-1">${t("refsLabel")}:</span>
              ${refsList.map(refId => `
                <button type="button" data-open-refs-verse="${verse.v}" class="px-2 py-0.5 rounded-md text-[11px] font-medium hover:opacity-80 transition cursor-pointer" style="background-color: var(--accent-soft); color: var(--accent);">
                  ${escapeHtml(formatRefId(refId))}
                </button>
              `).join("")}
            </div>`
          : "";

        metaHtml = `<div class="mt-3 pt-2.5 border-t border-slate-200/70 dark:border-slate-700/70">${changesBlock}${noteBlock}${refsBlock}</div>`;
      }

      const isBm = studyLog.bookmarks.includes(verseKey);
      const hasNote = Boolean(studyLog.notes[verseKey]);

      return `
        <article id="verse-card-${verse.v}" class="verse-card ${isBm ? "is-bookmarked" : ""} rounded-2xl p-4 sm:p-5 shadow-2xs chapter-animate">
          <div class="flex items-center justify-between gap-2 mb-2.5">
            <span class="inline-flex items-center justify-center px-2.5 py-0.5 rounded-lg text-xs font-bold" style="background-color: var(--accent-soft); color: var(--accent);">
              ${currentChapter.chapter > 0 && currentChapter.book_id !== "testimonies" && currentChapter.book_id !== "titlepage" ? `${currentChapter.chapter}:${verse.v}` : `§ ${verse.v}`}
            </span>
            <div class="verse-action-group">
              <button type="button" data-bookmark-verse="${verse.v}" class="verse-action-btn ${isBm ? "bookmarked" : ""}">
                <span aria-hidden="true">${isBm ? "🔖" : "📑"}</span>
                <span class="hidden sm:inline">${escapeHtml(isBm ? t("bmSavedBtn") : t("bmSaveBtn"))}</span>
              </button>
              <span class="verse-action-sep" aria-hidden="true"></span>
              <button type="button" data-note-verse="${verse.v}" class="verse-action-btn ${hasNote ? "bookmarked" : ""}">
                <span aria-hidden="true">✎</span>
                <span class="hidden sm:inline">${escapeHtml(t("personalNoteBtn"))}</span>
              </button>
              <span class="verse-action-sep" aria-hidden="true"></span>
              <button type="button" data-copy-verse="${verse.v}" title="${escapeHtml(t("copyBtn"))}" aria-label="${escapeHtml(t("copyBtn"))}" class="verse-action-btn">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
                <span class="hidden sm:inline">${escapeHtml(t("copyBtn"))}</span>
              </button>
            </div>
          </div>
          <div class="verse-cols-grid" data-cols="${activeCols}">
            ${colsHtml}
          </div>
          ${hasNote && studyLog.notes[verseKey].text ? `
            <div class="personal-note-box mt-3 flex items-start justify-between gap-2">
              <div>
                <span class="font-bold mr-1" style="color: var(--accent-soft-text);">✎ ${escapeHtml(t("personalNoteBadge"))}:</span>
                <span>${escapeHtml(studyLog.notes[verseKey].text)}</span>
              </div>
              <button type="button" data-note-verse="${verse.v}" aria-label="${escapeHtml(t("personalNoteBtn"))}" class="text-xs opacity-75 hover:opacity-100 cursor-pointer shrink-0">✎</button>
            </div>
          ` : ""}
          ${metaHtml}
        </article>
      `;
    }).join("");

    container.innerHTML = html;
    updateDesktopNavButtons();
    updateReadingProgressAndFooter();
    syncUrlHash(highlightVerseNum, updateBookmarksBadge);

    if (highlightVerseNum !== null) {
      setTimeout(() => {
        const target = document.getElementById(`verse-card-${highlightVerseNum}`);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "center" });
          target.classList.add("highlight-target");
          setTimeout(() => target.classList.remove("highlight-target"), 2400);
        }
      }, 80);
    }
  }

  function updateAudioButtonUI() {
    const pairs = [
      { btn: document.getElementById("btnToggleAudio"), icon: document.getElementById("audioBtnIcon"), label: document.getElementById("ui-audio-btn") },
      { btn: document.getElementById("btnToggleAudioMobile"), icon: document.getElementById("audioBtnIconMob"), label: document.getElementById("ui-audio-btn-mob") }
    ];
    pairs.forEach(({ btn, icon, label }) => {
      if (!btn || !icon || !label) return;
      btn.classList.toggle("audio-btn-playing", isAudioPlaying);
      icon.textContent = isAudioPlaying ? "⏹️" : "🔊";
      label.textContent = isAudioPlaying ? t("audioStopBtn") : t("audioBtn");
      btn.setAttribute("title", isAudioPlaying ? t("audioStopBtn") : t("audioBtn"));
      btn.setAttribute("aria-label", isAudioPlaying ? t("audioStopBtn") : t("audioBtn"));
    });

    const bar = document.getElementById("ttsControlBar");
    const pauseIcon = document.getElementById("audioPauseIcon");
    const pauseLbl = document.getElementById("ui-audio-pause-btn");
    const stopLbl = document.getElementById("ui-audio-bar-stop");
    const verseInd = document.getElementById("ttsVerseIndicator");
    if (bar) bar.classList.toggle("hidden", !isAudioPlaying);
    if (pauseIcon) pauseIcon.textContent = isAudioPaused ? "▶" : "⏸";
    if (pauseLbl) pauseLbl.textContent = isAudioPaused ? t("audioResumeBtn") : t("audioPauseBtn");
    if (stopLbl) stopLbl.textContent = t("audioStopBtn");
    if (verseInd) {
      verseInd.textContent = currentTtsVerse !== null ? `§ ${currentTtsVerse}` : "";
    }
    document.querySelectorAll("[data-tts-rate]").forEach(btn => {
      const r = Number(btn.getAttribute("data-tts-rate"));
      const isCurrent = Math.abs(r - Number(state.ttsRate || 1)) < 0.01;
      btn.style.backgroundColor = isCurrent ? "var(--accent)" : "";
      btn.style.color = isCurrent ? "#ffffff" : "";
    });
  }

  function clearSpeakingVerseHighlight() {
    currentTtsVerse = null;
    document.querySelectorAll(".audio-speaking").forEach(el => {
      el.classList.remove("audio-speaking");
    });
  }

  function highlightSpeakingVerse(vNum) {
    clearSpeakingVerseHighlight();
    currentTtsVerse = vNum;
    updateAudioButtonUI();
    const target = document.getElementById(`verse-card-${vNum}`);
    if (target) {
      target.classList.add("audio-speaking");
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function toggleAudioPauseResume() {
    if (!isAudioPlaying || !("speechSynthesis" in window)) return;
    try {
      if (isAudioPaused) {
        window.speechSynthesis.resume();
        isAudioPaused = false;
        updateAudioButtonUI();
        showToast(t("audioResumedToast"));
      } else {
        window.speechSynthesis.pause();
        isAudioPaused = true;
        updateAudioButtonUI();
        showToast(t("audioPausedToast"));
      }
    } catch (e) {}
  }

  function stopAudioPlayback(silent = false) {
    audioSessionToken++;
    isAudioPaused = false;
    clearSpeakingVerseHighlight();
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    if (isAudioPlaying) {
      isAudioPlaying = false;
      updateAudioButtonUI();
      if (!silent) showToast(t("audioStoppedToast"));
    }
  }

  function toggleAudioPlayback() {
    if (!("speechSynthesis" in window)) {
      showToast(t("audioUnsupportedToast"));
      return;
    }
    if (isAudioPlaying) {
      stopAudioPlayback(false);
      return;
    }
    const ch = store.getChapter(state.bookId, state.chapter);
    if (!ch || !ch.verses || !ch.verses.length) return;

    const queue = ch.verses.map(v => {
      const tr = (v.translations && v.translations[state.lang]) || {};
      const clean = (tr.dyn || tr.lit || v.en || "").replace(/\n+/g, ". ").trim();
      return { v: v.v, text: clean };
    }).filter(item => item.text.length > 0);

    if (!queue.length) return;

    try {
      window.speechSynthesis.cancel();
      const myToken = ++audioSessionToken;
      isAudioPlaying = true;
      isAudioPaused = false;
      updateAudioButtonUI();
      showToast(t("audioStartedToast"));

      let idx = 0;
      const speakNext = () => {
        if (myToken !== audioSessionToken || !isAudioPlaying) return;
        if (idx >= queue.length) {
          isAudioPlaying = false;
          isAudioPaused = false;
          clearSpeakingVerseHighlight();
          updateAudioButtonUI();
          return;
        }
        const item = queue[idx++];
        highlightSpeakingVerse(item.v);
        const utter = new SpeechSynthesisUtterance(item.text);
        utter.lang = SPEECH_LANG_MAP[state.lang] || "en-US";
        utter.rate = Number(state.ttsRate || 1);
        utter.onend = () => {
          if (myToken === audioSessionToken && isAudioPlaying) {
            speakNext();
          }
        };
        utter.onerror = () => {
          if (myToken === audioSessionToken) {
            isAudioPlaying = false;
            isAudioPaused = false;
            clearSpeakingVerseHighlight();
            updateAudioButtonUI();
          }
        };
        window.speechSynthesis.speak(utter);
      };

      speakNext();
    } catch (e) {
      isAudioPlaying = false;
      isAudioPaused = false;
      clearSpeakingVerseHighlight();
      updateAudioButtonUI();
      showToast(t("audioUnsupportedToast"));
    }
  }

  function openModalOverlay(overlayEl) {
    if (!overlayEl) return;
    if (document.activeElement && document.activeElement !== document.body) {
      lastModalTrigger = document.activeElement;
    }
    overlayEl.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    const focusable = overlayEl.querySelector("input, textarea, button");
    if (focusable) setTimeout(() => focusable.focus(), 40);
  }

  function closeModalOverlay(overlayEl) {
    if (!overlayEl || overlayEl.classList.contains("hidden")) return;
    overlayEl.classList.add("hidden");
    const anyOpen = [
      "conc-index-overlay",
      "global-search-overlay",
      "refs-modal-overlay",
      "bookmarks-modal-overlay",
      "chapter-map-overlay",
      "note-editor-overlay"
    ].some(id => {
      const el = document.getElementById(id);
      return el && !el.classList.contains("hidden");
    });
    if (!anyOpen) {
      document.body.style.overflow = "";
      if (lastModalTrigger && typeof lastModalTrigger.focus === "function") {
        const target = lastModalTrigger;
        lastModalTrigger = null;
        requestAnimationFrame(() => {
          try { target.focus({ preventScroll: true }); } catch (e) {}
        });
      }
    }
  }

  async function openRefsOverlayForRefs(refsArray, headerLabel) {
    const overlay = document.getElementById("refs-modal-overlay");
    const body = document.getElementById("refsModalBody");
    document.getElementById("refsModalTitle").textContent = `${t("refsModalTitle")} — ${headerLabel}`;

    const cards = await Promise.all(refsArray.map(async refStr => {
      const parsed = parseRefId(refStr);
      const label = formatRefId(refStr);
      let previewHtml = `<p class="text-xs italic opacity-70 mt-1">${t("pendingVerseNotice")}</p>`;
      let isAvailable = false;

      if (parsed) {
        const ch = await store.ensureChapter(parsed.bookId, parsed.chapter).catch(() => null);
        const vObj = ch && ch.verses.find(v => v.v === parsed.verse);
        if (vObj) {
          isAvailable = true;
          const tr = (vObj.translations && vObj.translations[state.lang]) || {};
          const mainText = tr.dyn || tr.lit || vObj.en;
          previewHtml = `
            <p class="text-sm font-serif leading-relaxed mt-1.5">${escapeHtml(mainText)}</p>
            <p class="text-xs font-serif italic opacity-70 mt-1.5 border-l-2 border-slate-300 dark:border-slate-600 pl-2.5">${escapeHtml(vObj.en)}</p>
          `;
        }
      }

      return `
        <div class="subtle-box rounded-xl p-3.5 transition ${isAvailable ? "hover:border-blue-500 cursor-pointer" : "opacity-80"}" ${isAvailable ? `data-jump-ref="${escapeHtml(refStr)}"` : ""}>
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold" style="color: var(--accent);">${escapeHtml(label)}</span>
            ${isAvailable ? `<span class="text-xs font-semibold px-2 py-0.5 rounded-md bg-blue-600 text-white">${t("goToVerse")}</span>` : ""}
          </div>
          ${previewHtml}
        </div>
      `;
    }));

    body.innerHTML = cards.join("");
    openModalOverlay(overlay);
  }

  function renderConcIndexList() {
    const list = document.getElementById("concIndexList");
    const catPills = document.getElementById("concCategoryPills");
    const searchInp = document.getElementById("concSearchInput");
    const btnTabConc = document.getElementById("btnTabConcordance");
    const btnTabGloss = document.getElementById("btnTabGlossary");
    if (btnTabConc && btnTabGloss) {
      btnTabConc.classList.toggle("active", state.concTab === "concordance");
      btnTabGloss.classList.toggle("active", state.concTab === "glossary");
    }

    const query = state.concSearch.trim().toLowerCase();

    if (state.concTab === "glossary") {
      if (catPills) catPills.style.display = "none";
      if (searchInp) searchInp.placeholder = t("glossarySearchPlaceholder");
      const typeLabels = {
        archaism: t("glossaryTypeArchaism"),
        hebraism: t("glossaryTypeHebraism"),
        idiom: t("glossaryTypeIdiom")
      };
      const items = store.glossaryIndex.filter(g => {
        if (!query) return true;
        const mod = (g.modern[state.lang] || g.modern.en || "").toLowerCase();
        const desc = (g.desc[state.lang] || g.desc.en || "").toLowerCase();
        return g.term.toLowerCase().includes(query) || mod.includes(query) || desc.includes(query);
      });
      if (!items.length) {
        list.innerHTML = `
          <div class="text-center py-10 space-y-2.5">
            <p class="text-sm opacity-75">${escapeHtml(t("glossaryEmptyState"))}</p>
            <button type="button" data-reset-conc-filter="1" class="px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer" style="background-color: var(--accent-soft); color: var(--accent-soft-text);">
              ${escapeHtml(t("clearFilterBtn"))}
            </button>
          </div>
        `;
        return;
      }
      list.innerHTML = items.map(g => `
        <div class="subtle-box rounded-xl p-3.5 space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="font-bold text-sm">
              <span>${escapeHtml(g.term)}</span>
              <span class="opacity-50 mx-1.5">→</span>
              <span style="color: var(--accent);">${escapeHtml(g.modern[state.lang] || g.modern.en)}</span>
            </div>
            <span class="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full" style="background-color: var(--accent-soft); color: var(--accent);">
              ${escapeHtml(typeLabels[g.type] || g.type)}
            </span>
          </div>
          <p class="text-xs leading-relaxed opacity-85">${escapeHtml(g.desc[state.lang] || g.desc.en)}</p>
          <div class="flex flex-wrap gap-1.5 pt-1">
            ${g.refs.map(r => `
              <button type="button" data-glossary-jump="${escapeHtml(r)}" class="px-2 py-0.5 rounded-md text-[11px] font-medium cursor-pointer hover:opacity-85" style="background-color: var(--accent-soft); color: var(--accent);">
                ${escapeHtml(formatRefId(r))}
              </button>
            `).join("")}
          </div>
        </div>
      `).join("");
      return;
    }

    if (catPills) catPills.style.display = "";
    if (searchInp) searchInp.placeholder = t("concSearchPlaceholder");

    const filtered = store.concordanceIndex.filter(entry => {
      if (state.concCategory !== "all" && entry.category !== state.concCategory) return false;
      if (!query) return true;
      const termText = (entry.terms[state.lang] || entry.terms.en || "").toLowerCase();
      const refsMatch = entry.refs.some(r => formatRefId(r).toLowerCase().includes(query));
      return termText.includes(query) || refsMatch;
    });

    if (!filtered.length) {
      list.innerHTML = `
        <div class="text-center py-10 space-y-2.5">
          <p class="text-sm opacity-75">${escapeHtml(t("concEmptyState"))}</p>
          <button type="button" data-reset-conc-filter="1" class="px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer" style="background-color: var(--accent-soft); color: var(--accent-soft-text);">
            ${escapeHtml(t("clearFilterBtn"))}
          </button>
        </div>
      `;
      return;
    }
    list.innerHTML = filtered.map(entry => {
      const title = entry.terms[state.lang] || entry.terms.en;
      return `
        <div class="subtle-box rounded-xl p-3.5">
          <div class="font-bold text-sm mb-2">${escapeHtml(title)}</div>
          <div class="flex flex-wrap gap-1.5">
            ${entry.refs.map(r => `
              <button type="button" data-conc-entry-id="${entry.id}" class="px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer hover:opacity-85" style="background-color: var(--accent-soft); color: var(--accent);">
                ${escapeHtml(formatRefId(r))}
              </button>
            `).join("")}
          </div>
        </div>
      `;
    }).join("");
  }

  async function renderGlobalSearchResults() {
    const list = document.getElementById("globalSearchResults");
    const countEl = document.getElementById("globalSearchCount");
    if (!list || !countEl) return;

    const rawQuery = state.searchQuery.trim();
    const qNorm = normalizeForSearch(rawQuery);
    if (qNorm.length < 2) {
      countEl.textContent = "";
      list.innerHTML = `<div class="text-center text-sm opacity-70 py-10">${escapeHtml(t("searchPrompt"))}</div>`;
      return;
    }

    const chapters = await store.ensureAllChapters();
    const showLitCol = state.lang !== "en";
    const matches = [];

    chapters.forEach(ch => {
      ch.verses.forEach(vObj => {
        const tr = (vObj.translations && vObj.translations[state.lang]) || {};
        const candidates = [];
        if (state.searchScope === "all" || state.searchScope === "lang") {
          if (tr.dyn) candidates.push({ label: t("colDyn"), text: tr.dyn });
          if (showLitCol && tr.lit) candidates.push({ label: t("colLit"), text: tr.lit });
        }
        if (state.searchScope === "all" || state.searchScope === "en") {
          if (vObj.en) candidates.push({ label: t("colEn"), text: vObj.en });
        }

        const hitBlocks = candidates.filter(c => normalizeForSearch(c.text).includes(qNorm));
        if (hitBlocks.length) {
          matches.push({
            refStr: `${ch.book_id}-${ch.chapter}:${vObj.v}`,
            hitBlocks
          });
        }
      });
    });

    countEl.textContent = t("searchResultsCount").replace("{n}", String(matches.length));

    if (!matches.length) {
      list.innerHTML = `
        <div class="text-center py-10 space-y-2.5">
          <p class="text-sm opacity-75">${escapeHtml(t("searchNoResults"))}</p>
          <button type="button" data-reset-global-search="1" class="px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer" style="background-color: var(--accent-soft); color: var(--accent-soft-text);">
            ${escapeHtml(t("clearSearchBtn"))}
          </button>
        </div>
      `;
      return;
    }

    list.innerHTML = matches.map(m => {
      const refLabel = formatRefId(m.refStr);
      const blocksHtml = m.hitBlocks.map(b => `
        <div class="mt-1.5">
          <div class="text-[10px] font-bold uppercase tracking-wider opacity-60">${escapeHtml(b.label)}</div>
          <p class="text-sm font-serif leading-relaxed whitespace-pre-line">${highlightSearchMatch(b.text, rawQuery)}</p>
        </div>
      `).join("");

      return `
        <div class="subtle-box rounded-xl p-3.5 transition hover:border-blue-500 cursor-pointer" data-search-jump="${escapeHtml(m.refStr)}">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold" style="color: var(--accent);">${escapeHtml(refLabel)}</span>
            <span class="text-xs font-semibold px-2 py-0.5 rounded-md bg-blue-600 text-white">${t("goToVerse")}</span>
          </div>
          ${blocksHtml}
        </div>
      `;
    }).join("");
  }

  async function renderBookmarksModal() {
    const body = document.getElementById("bookmarksModalBody");
    const tabSaved = document.getElementById("btnBmTabSaved");
    const tabRead = document.getElementById("btnBmTabRead");
    if (!body) return;
    if (tabSaved) tabSaved.classList.toggle("active", state.bmModalTab === "saved");
    if (tabRead) tabRead.classList.toggle("active", state.bmModalTab === "read");

    if (state.bmModalTab === "saved") {
      if (!studyLog.bookmarks.length) {
        body.innerHTML = `<div class="text-center text-sm opacity-70 py-10">${escapeHtml(t("bmEmptySaved"))}</div>`;
        return;
      }
      const items = await Promise.all(studyLog.bookmarks.map(async refStr => {
        const parsed = parseRefId(refStr);
        const label = formatRefId(refStr);
        let snippet = "";
        if (parsed) {
          const ch = await store.ensureChapter(parsed.bookId, parsed.chapter).catch(() => null);
          const vObj = ch && ch.verses.find(v => v.v === parsed.verse);
          if (vObj) {
            const tr = (vObj.translations && vObj.translations[state.lang]) || {};
            snippet = tr.dyn || tr.lit || vObj.en || "";
          }
        }
        return `
          <div class="subtle-box rounded-xl p-3.5 flex flex-col gap-2">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <button type="button" data-bm-jump="${escapeHtml(refStr)}" class="text-xs font-bold cursor-pointer hover:underline" style="color: var(--accent);">
                ${escapeHtml(label)} →
              </button>
              <button type="button" data-bm-delete="${escapeHtml(refStr)}" class="px-2.5 py-1 rounded-lg text-xs font-medium subtle-box hover:opacity-85 cursor-pointer">
                ${escapeHtml(t("bmRemoveBtn"))}
              </button>
            </div>
            ${snippet ? `<p class="text-sm font-serif leading-relaxed opacity-90 m-0">${escapeHtml(snippet)}</p>` : ""}
          </div>
        `;
      }));
      body.innerHTML = items.join("");
      return;
    }

    if (!studyLog.readChapters.length) {
      body.innerHTML = `<div class="text-center text-sm opacity-70 py-10">${escapeHtml(t("bmEmptyRead"))}</div>`;
      return;
    }
    body.innerHTML = studyLog.readChapters.map(chKey => {
      const parts = chKey.split("-");
      const bId = parts[0] || "";
      const chNum = Number(parts[1] || 0);
      const label = `${getBookName(bId)} • ${getChapterLabel(bId, chNum)}`;
      return `
        <div class="subtle-box rounded-xl p-3.5 flex items-center justify-between gap-2">
          <button type="button" data-bm-jump="${escapeHtml(chKey)}:1" class="text-sm font-semibold cursor-pointer hover:underline text-left" style="color: var(--accent);">
            ✓ ${escapeHtml(label)}
          </button>
          <button type="button" data-bm-unmark-read="${escapeHtml(chKey)}" class="px-2.5 py-1 rounded-lg text-xs font-medium subtle-box hover:opacity-85 cursor-pointer">
            ${escapeHtml(t("bmRemoveBtn"))}
          </button>
        </div>
      `;
    }).join("");
  }

  function renderChapterMapModal() {
    const body = document.getElementById("chapterMapBody");
    const titleEl = document.getElementById("ui-map-modal-title");
    const subEl = document.getElementById("ui-map-modal-sub");
    if (!body) return;
    if (titleEl) titleEl.textContent = t("mapModalTitle");
    if (subEl) subEl.textContent = t("mapModalSub");

    const grouped = [];
    store.manifestChapters.forEach(ch => {
      let entry = grouped.find(g => g.bookId === ch.book_id);
      if (!entry) {
        entry = { bookId: ch.book_id, chapters: [] };
        grouped.push(entry);
      }
      entry.chapters.push(ch);
    });

    const activeVolChapters = store.manifestChapters.filter(
      ch => (ch.volume || store.bookVolumes[ch.book_id] || "bom") === state.activeVolumeFilter
    );
    const volReadCount = activeVolChapters.filter(ch => studyLog.readChapters.includes(`${ch.book_id}-${ch.chapter}`)).length;
    const volTotalCount = activeVolChapters.length;
    const volPct = volTotalCount > 0 ? Math.round((volReadCount / volTotalCount) * 100) : 0;
    const volSummaryText = t("volumeProgressSummary")
      .replace("{read}", String(volReadCount))
      .replace("{total}", String(volTotalCount))
      .replace("{pct}", String(volPct));

    const volHeaderHtml = volTotalCount > 0 ? `
      <div class="subtle-box rounded-xl p-3 space-y-2">
        <div class="flex items-center justify-between gap-2 text-xs">
          <span class="font-bold">${escapeHtml(getVolumeLabel(state.activeVolumeFilter))}</span>
          <span class="font-semibold" style="color: var(--accent-soft-text);">${escapeHtml(volSummaryText)}</span>
        </div>
        <div class="w-full h-2 rounded-full overflow-hidden" style="background-color: var(--border-color);">
          <div class="h-full rounded-full transition-all duration-300" style="width: ${volPct}%; background-color: var(--accent);"></div>
        </div>
      </div>
    ` : "";

    body.innerHTML = volHeaderHtml + grouped.map(group => {
      const bName = getBookName(group.bookId);
      const chipsHtml = group.chapters.map(ch => {
        const chKey = `${ch.book_id}-${ch.chapter}`;
        const isCurrent = ch.book_id === state.bookId && Number(ch.chapter) === Number(state.chapter);
        const isRead = studyLog.readChapters.includes(chKey);
        const shortLabel = (ch.book_id === "titlepage" || ch.book_id === "testimonies")
          ? getChapterLabel(ch.book_id, ch.chapter)
          : (Number(ch.chapter) === 0 ? t("prefaceWord") : `${t("chapterWord")} ${ch.chapter}`);
        return `
          <button type="button" data-map-book="${escapeHtml(ch.book_id)}" data-map-chapter="${ch.chapter}"
            class="min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer flex items-center justify-between gap-2 ${isCurrent ? "ring-2 ring-blue-500" : ""}"
            style="background-color: ${isCurrent ? "var(--accent-soft)" : "var(--bg-subtle)"}; border-color: ${isCurrent ? "var(--accent)" : "var(--border-color)"}; color: ${isCurrent ? "var(--accent-soft-text)" : "var(--text-main)"};">
            <span class="truncate">${escapeHtml(shortLabel)}</span>
            ${isRead ? `<span class="text-[11px] font-bold shrink-0" style="color: var(--accent);">✓</span>` : ""}
          </button>
        `;
      }).join("");

      const readCount = group.chapters.filter(ch => studyLog.readChapters.includes(`${ch.book_id}-${ch.chapter}`)).length;
      const ratioLabel = t("readProgressRatio")
        .replace("{read}", String(readCount))
        .replace("{total}", String(group.chapters.length));

      return `
        <section class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-xs font-bold uppercase tracking-wider opacity-75">${escapeHtml(bName)}</h4>
            <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full" style="background-color: var(--accent-soft); color: var(--accent-soft-text);">
              ${escapeHtml(ratioLabel)}
            </span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
            ${chipsHtml}
          </div>
        </section>
      `;
    }).join("");
  }


  function syncHomeDropdowns(selectedVol = null, selectedBook = null, selectedChap = null) {
    const volSel = document.getElementById("homeVolumeSelect");
    const bookSel = document.getElementById("homeBookSelect");
    const chapSel = document.getElementById("homeChapterSelect");
    const openBtn = document.getElementById("btnHomeStartReading");
    if (!volSel || !bookSel || !chapSel) return;

    const loadedVols = new Set(
      store.manifestChapters.map(c => c.volume || store.bookVolumes[c.book_id] || "bom")
    );
    const activeVol = selectedVol || (loadedVols.has(state.activeVolumeFilter) ? state.activeVolumeFilter : (store.manifestChapters[0]?.volume || "bom"));

    volSel.innerHTML = store.volumeKeys.map(vk => {
      const count = store.manifestChapters.filter(c => (c.volume || store.bookVolumes[c.book_id] || "bom") === vk).length;
      const suffix = count > 0 ? ` (${count})` : ` (${t("homeComingSoon")})`;
      return `<option value="${vk}" ${vk === activeVol ? "selected" : ""} ${count === 0 ? "disabled" : ""}>${escapeHtml(getVolumeLabel(vk))}${escapeHtml(suffix)}</option>`;
    }).join("");

    const booksInVol = [];
    const seenBooks = new Set();
    store.manifestChapters.forEach(c => {
      const v = c.volume || store.bookVolumes[c.book_id] || "bom";
      if (v === activeVol && !seenBooks.has(c.book_id)) {
        seenBooks.add(c.book_id);
        booksInVol.push(c.book_id);
      }
    });

    const activeBook = (selectedBook && booksInVol.includes(selectedBook))
      ? selectedBook
      : (booksInVol.includes(state.bookId) ? state.bookId : (booksInVol[0] || ""));

    bookSel.innerHTML = booksInVol.map(bId =>
      `<option value="${bId}" ${bId === activeBook ? "selected" : ""}>${escapeHtml(getBookName(bId))}</option>`
    ).join("");

    const chapsInBook = store.manifestChapters.filter(c => c.book_id === activeBook);
    const activeChap = (selectedChap !== null && chapsInBook.some(c => Number(c.chapter) === Number(selectedChap)))
      ? Number(selectedChap)
      : (chapsInBook.some(c => Number(c.chapter) === Number(state.chapter)) ? Number(state.chapter) : Number(chapsInBook[0]?.chapter ?? 1));

    chapSel.innerHTML = chapsInBook.map(c => {
      const chNum = Number(c.chapter);
      const titleObj = c.titles || {};
      const chTitle = titleObj[state.lang] || titleObj.en || "";
      const shortTitle = chTitle.length > 52 ? `${chTitle.slice(0, 49)}…` : chTitle;
      const lbl = shortTitle ? `${getChapterLabel(activeBook, chNum)} — ${shortTitle}` : getChapterLabel(activeBook, chNum);
      return `<option value="${chNum}" ${chNum === activeChap ? "selected" : ""}>${escapeHtml(lbl)}</option>`;
    }).join("");

    if (openBtn) openBtn.disabled = chapsInBook.length === 0;
  }

  function renderHomeView() {
    const homeSec = document.getElementById("homeViewContainer");
    const readerSec = document.getElementById("readerViewContainer");
    const navRow = document.getElementById("navSelectorsRow");
    const prevArrow = document.getElementById("desktopPrevBtn");
    const nextArrow = document.getElementById("desktopNextBtn");
    const homeBtn = document.getElementById("btnToggleHome");
    const isHome = state.activeView === "home";

    if (homeSec) homeSec.classList.toggle("hidden", !isHome);
    if (readerSec) readerSec.classList.toggle("hidden", isHome);
    if (navRow) navRow.classList.toggle("hidden", isHome);
    if (prevArrow) prevArrow.style.display = isHome ? "none" : "";
    if (nextArrow) nextArrow.style.display = isHome ? "none" : "";
    if (homeBtn) {
      homeBtn.style.backgroundColor = isHome ? "var(--accent)" : "";
      homeBtn.style.color = isHome ? "#ffffff" : "";
    }

    if (!isHome) return;

    // 1. Continue reading CTA
    const resumeSpot = studyLog.lastSpot || getInitialResumeSpot();
    const resumeCard = document.getElementById("homeResumeCard");
    const resumeLbl = document.getElementById("homeResumeTargetLabel");
    if (resumeCard && resumeLbl) {
      if (resumeSpot) {
        resumeLbl.textContent = formatRefId(resumeSpot);
        resumeCard.classList.remove("hidden");
      } else {
        resumeCard.classList.add("hidden");
      }
    }

    // 2. Quick Selector
    syncHomeDropdowns();

    // 3. Volume cards
    const grid = document.getElementById("homeVolumesGrid");
    const globalBadge = document.getElementById("homeGlobalCoverageBadge");
    if (globalBadge) {
      globalBadge.textContent = t("homeTotalChaptersBadge").replace("{n}", String(store.manifestChapters.length));
    }
    if (grid) {
      grid.innerHTML = store.volumeKeys.map(vk => {
        const chaps = store.manifestChapters.filter(c => (c.volume || store.bookVolumes[c.book_id] || "bom") === vk);
        const count = chaps.length;
        const readCount = chaps.filter(c => studyLog.readChapters.includes(`${c.book_id}-${c.chapter}`)).length;
        const booksList = Array.from(new Set(chaps.map(c => getBookName(c.book_id)))).join(" • ");
        const firstEntry = chaps[0];

        if (count === 0) {
          return `
            <div class="rounded-2xl p-4 subtle-box opacity-60 flex flex-col justify-between gap-3">
              <div>
                <div class="flex items-center justify-between gap-2 mb-1">
                  <h4 class="font-bold text-sm">${escapeHtml(getVolumeLabel(vk))}</h4>
                  <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full subtle-box">${escapeHtml(t("homeComingSoon"))}</span>
                </div>
                <p class="text-xs opacity-75">${escapeHtml(t("homeChaptersLoaded").replace("{n}", "0"))}</p>
              </div>
            </div>
          `;
        }

        return `
          <div class="rounded-2xl p-4 subtle-box hover:border-blue-500/60 transition flex flex-col justify-between gap-3 shadow-2xs">
            <div>
              <div class="flex items-center justify-between gap-2 mb-1">
                <h4 class="font-bold text-sm sm:text-base">${escapeHtml(getVolumeLabel(vk))}</h4>
                <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full" style="background-color: var(--accent-soft); color: var(--accent-soft-text);">
                  ${escapeHtml(t("homeChaptersLoaded").replace("{n}", String(count)))}
                </span>
              </div>
              <p class="text-xs opacity-80 line-clamp-2 mt-1">${escapeHtml(booksList)}</p>
              ${readCount > 0 ? `<p class="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mt-1.5">✓ ${escapeHtml(t("readProgressRatio").replace("{read}", String(readCount)).replace("{total}", String(count)))}</p>` : ""}
            </div>
            <div class="pt-1 flex items-center justify-between gap-2">
              <button type="button" data-home-open-vol="${vk}" data-home-open-book="${firstEntry.book_id}" data-home-open-chap="${firstEntry.chapter}" class="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer hover:opacity-90 transition" style="background-color: var(--accent-soft); color: var(--accent-soft-text);">
                ${escapeHtml(t("homeExploreVolBtn"))}
              </button>
            </div>
          </div>
        `;
      }).join("");
    }

    // 4. Release notes
    const verEl = document.getElementById("homeManifestVersion");
    const notesList = document.getElementById("homeReleaseNotesList");
    const notes = (store.manifest && Array.isArray(store.manifest.release_notes)) ? store.manifest.release_notes : [];
    if (verEl && store.manifest) {
      verEl.textContent = `v${store.manifest.version || "1.0.0"}`;
    }
    if (notesList) {
      notesList.innerHTML = notes.map(item => {
        const tag = (item.tag && (item.tag[state.lang] || item.tag.en)) || "";
        const title = (item.title && (item.title[state.lang] || item.title.en)) || "";
        const body = (item.body && (item.body[state.lang] || item.body.en)) || "";
        const jumpBtn = item.jumpRef
          ? `<button type="button" data-home-news-jump="${escapeHtml(item.jumpRef)}" class="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold cursor-pointer hover:underline" style="color: var(--accent);">${escapeHtml(t("goToVerse"))}</button>`
          : "";
        return `
          <article class="rounded-xl p-3.5 border border-slate-200/70 dark:border-slate-700/70 bg-white/50 dark:bg-slate-900/40 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between gap-2 mb-1">
                <span class="text-[11px] font-mono opacity-70">${escapeHtml(item.version || "")}</span>
                ${tag ? `<span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full" style="background-color: var(--accent-soft); color: var(--accent-soft-text);">${escapeHtml(tag)}</span>` : ""}
              </div>
              <h4 class="text-xs sm:text-sm font-bold leading-snug">${escapeHtml(title)}</h4>
              <p class="text-xs opacity-80 mt-1 leading-relaxed">${escapeHtml(body)}</p>
            </div>
            ${jumpBtn}
          </article>
        `;
      }).join("");
    }
  }

  return {
    syncHomeDropdowns,
    renderHomeView,
    applyTheme,
    applyFontSize,
    applyDensity,
    updateDrawerBadge,
    updateBookmarksBadge,
    updateReadingModeButtons,
    updateChapterReadButtonUI,
    updateDesktopNavButtons,
    updateReadingProgressAndFooter,
    updateResumeReadingBanner,
    setDataStatusBanner,
    buildVolumeDropdown,
    buildBookDropdown,
    buildChapterDropdown,
    updateStaticTranslations,
    renderVerses,
    updateAudioButtonUI,
    toggleAudioPauseResume,
    stopAudioPlayback,
    toggleAudioPlayback,
    openModalOverlay,
    closeModalOverlay,
    openRefsOverlayForRefs,
    renderConcIndexList,
    renderGlobalSearchResults,
    renderBookmarksModal,
    renderChapterMapModal
  };
}
