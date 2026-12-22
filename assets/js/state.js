// Gestión centralizada de estado, preferencias y registro de estudio en localStorage
export const STORAGE_KEY_PREFS = "bom_study_prefs_figs_pt_v2";
export const STORAGE_KEY_STUDY_LOG = "omnescripta_study_log_v1";

export const state = {
  lang: "es",
  bookId: "1nephi",
  chapter: 2,
  showEn: true,
  showLit: true,
  showDyn: true,
  showNotes: true,
  showRefs: true,
  theme: "light",
  fontSize: 16,
  concCategory: "all",
  concSearch: "",
  concTab: "concordance",
  searchScope: "all",
  searchQuery: "",
  readingMode: false,
  showChanges: true,
  density: "comfortable",
  ttsRate: 1,
  activeVolumeFilter: "bom",
  bmModalTab: "saved",
  activeView: "home"
};

export const studyLog = {
  version: 1,
  migratedToCloud: false,
  updatedAt: new Date().toISOString(),
  bookmarks: [],
  readChapters: [],
  notes: {},
  lastSpot: null
};

export let initialResumeSpot = null;

export function clearInitialResumeSpot() {
  initialResumeSpot = null;
}

export function loadPreferences() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFS);
    if (raw) {
      const prefs = JSON.parse(raw);
      Object.assign(state, prefs);
    }
  } catch (e) {
    console.warn("No se pudieron cargar preferencias:", e);
  }
}

export function savePreferences() {
  try {
    localStorage.setItem(STORAGE_KEY_PREFS, JSON.stringify({
      lang: state.lang,
      bookId: state.bookId,
      chapter: state.chapter,
      showEn: state.showEn,
      showLit: state.showLit,
      showDyn: state.showDyn,
      showNotes: state.showNotes,
      showRefs: state.showRefs,
      theme: state.theme,
      fontSize: state.fontSize,
      readingMode: state.readingMode,
      showChanges: state.showChanges,
      density: state.density,
      ttsRate: state.ttsRate
    }));
  } catch (e) {
    console.warn("No se pudieron guardar preferencias:", e);
  }
}

export function loadStudyLog(onBadgeUpdate) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STUDY_LOG);
    if (raw) {
      const parsed = JSON.parse(raw);
      studyLog.version = 1;
      studyLog.migratedToCloud = Boolean(parsed.migratedToCloud);
      studyLog.updatedAt = parsed.updatedAt || new Date().toISOString();
      studyLog.bookmarks = Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [];
      studyLog.readChapters = Array.isArray(parsed.readChapters) ? parsed.readChapters : [];
      studyLog.notes = (parsed.notes && typeof parsed.notes === "object") ? parsed.notes : {};
      studyLog.lastSpot = typeof parsed.lastSpot === "string" ? parsed.lastSpot : null;
      initialResumeSpot = studyLog.lastSpot;
    }
  } catch (e) {}
  if (typeof onBadgeUpdate === "function") onBadgeUpdate();
}

export function saveStudyLog(onBadgeUpdate) {
  studyLog.version = 1;
  studyLog.updatedAt = new Date().toISOString();
  studyLog.bookmarks = Array.from(new Set(studyLog.bookmarks));
  studyLog.readChapters = Array.from(new Set(studyLog.readChapters));
  try {
    localStorage.setItem(STORAGE_KEY_STUDY_LOG, JSON.stringify(studyLog));
  } catch (e) {}
  if (typeof onBadgeUpdate === "function") onBadgeUpdate();
}

export function syncUrlHash(vNum = null, onBadgeUpdate = null) {
  if (state.activeView === "home") {
    try {
      if (window.location.hash && window.location.hash !== "#home") {
        history.replaceState(null, "", "#home");
      }
    } catch (e) {}
    return;
  }
  const spot = vNum ? `${state.bookId}-${state.chapter}:${vNum}` : `${state.bookId}-${state.chapter}`;
  if (studyLog.lastSpot !== spot) {
    studyLog.lastSpot = spot;
    saveStudyLog(onBadgeUpdate);
  }
  try {
    const hashTarget = `#${spot}`;
    if (window.location.hash !== hashTarget) {
      history.replaceState(null, "", hashTarget);
    }
  } catch (e) {}
}
