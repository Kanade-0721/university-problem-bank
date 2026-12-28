// =========================================================================
// 4. FILTERING & SORTING
// =========================================================================
function getFilteredQuestions() {
  const course = getActiveCourse();
  const f = appState.filters;
  const unitIndexMap = {};
  course.units.forEach((u, idx) => { unitIndexMap[u.id] = idx; });

  const q = f.search.trim().toLowerCase();
  let list = course.questions.filter(item => {
    if (f.type !== "ALL" && (item.type || "未分类") !== f.type) return false;
    if (f.origin !== "ALL" && item.origin !== f.origin) return false;
    if (f.unitId !== "ALL" && item.unitId !== f.unitId) return false;
    if (f.difficulty !== "ALL" && item.difficulty !== f.difficulty) return false;
    if (f.university !== "ALL" && item.university !== f.university) return false;
    if (f.topic && !(item.topics || []).includes(f.topic)) return false;

    const prog = getQuestionProgress(course.id, item.id);
    if (f.status === "todo" && prog.status !== "todo") return false;
    if (f.status === "mastered" && prog.status !== "mastered") return false;
    if (f.status === "review" && prog.status !== "review") return false;
    if (f.status === "bookmarked" && !prog.bookmarked) return false;

    if (q) {
      const hay = [
        item.id, item.type, item.origin, (item.options || []).join(" "), item.title, item.university, item.source,
        item.statementZh, item.statementOrig, (item.topics || []).join(" ")
      ].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  list = [...list];
  if (f.sort === "unit") {
    list.sort((a, b) => (unitIndexMap[a.unitId] ?? 999) - (unitIndexMap[b.unitId] ?? 999));
  } else if (f.sort === "diff_asc") {
    list.sort((a, b) => (DIFF_ORDER[a.difficulty] || 9) - (DIFF_ORDER[b.difficulty] || 9));
  } else if (f.sort === "diff_desc") {
    list.sort((a, b) => (DIFF_ORDER[b.difficulty] || 0) - (DIFF_ORDER[a.difficulty] || 0));
  } else if (f.sort === "university") {
    list.sort((a, b) => (a.university || "").localeCompare(b.university || "", "zh-CN"));
  }
  return list;
}
