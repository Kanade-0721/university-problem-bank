const STORAGE_KEY = "uni_qbank_state_v1";
const DIFF_ORDER = { "基础": 1, "中等": 2, "困难": 3, "挑战": 4 };
const DIFF_STYLES = {
  "基础": "bg-emerald-50 text-emerald-800 border-emerald-200",
  "中等": "bg-blue-50 text-blue-800 border-blue-200",
  "困难": "bg-amber-50 text-amber-800 border-amber-200",
  "挑战": "bg-rose-50 text-rose-800 border-rose-200"
};

// =========================================================================
// 2. APPLICATION STATE (Fully Course-Decoupled)
// =========================================================================
let appState = {
  courses: JSON.parse(JSON.stringify(DEFAULT_COURSES)),
  activeCourseId: DEFAULT_COURSES[0].id,
  progress: {}, // key: `${courseId}::${questionId}` -> { status: 'todo'|'mastered'|'review', bookmarked: bool, note: string }
  viewMode: "browse", // 'browse' | 'practice'
  filters: {
    unitId: "ALL",
    type: "ALL",
    origin: "ALL",
    difficulty: "ALL",
    university: "ALL",
    status: "ALL",
    topic: "",
    search: "",
    sort: "unit",
    page: 1,
    pageSize: 15
  },
  ui: {
    expandedOrig: {},
    expandedNotes: {}
  },
  practice: {
    queue: [],
    index: 0,
    timerSeconds: 0,
    timerRunning: false,
    timerHandle: null
  }
};

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.courses)) {
      appState.courses = parsed.courses;
      // Older saves contain a complete copy of the previously bundled courses.
      for (const course of DEFAULT_COURSES) {
        if (!appState.courses.some(c => c.id === course.id)) appState.courses.push(structuredClone(course));
      }
    }
    if (parsed.activeCourseId && appState.courses.some(c => c.id === parsed.activeCourseId)) {
      appState.activeCourseId = parsed.activeCourseId;
    } else {
      appState.activeCourseId = appState.courses[0].id;
    }
    if (parsed.progress && typeof parsed.progress === "object") {
      appState.progress = parsed.progress;
    }
  } catch (e) {
    // Ignore storage restrictions
  }
}

function savePersistedState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      // Leave unedited built-ins out of storage so future builds can update them.
      courses: appState.courses.filter(c => !DEFAULT_COURSES.some(original =>
        c.id === original.id && JSON.stringify(c) === JSON.stringify(original))),
      activeCourseId: appState.activeCourseId,
      progress: appState.progress
    }));
  } catch (e) {
    showToast("浏览器存储不可用或已满，本次修改仅在当前页面生效。");
  }
}

function getActiveCourse() {
  return appState.courses.find(c => c.id === appState.activeCourseId) || appState.courses[0];
}

function getProgressKey(courseId, qId) {
  return `${courseId}::${qId}`;
}

function getQuestionProgress(courseId, qId) {
  const key = getProgressKey(courseId, qId);
  return appState.progress[key] || { status: "todo", bookmarked: false, note: "" };
}

function updateQuestionProgress(courseId, qId, patch) {
  const key = getProgressKey(courseId, qId);
  const current = getQuestionProgress(courseId, qId);
  appState.progress[key] = { ...current, ...patch };
  savePersistedState();
}
