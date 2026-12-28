// Only the latest choice is kept in memory. Mastery remains a separate user decision.
const attempts = new Map();
const questionTypes = ["选择题", "判断题", "填空题", "计算题", "证明题", "构造题"];

function renderTypes(course) {
  const counts = new Map();
  for (const q of course.questions) {
    const name = q.type || "未分类";
    counts.set(name, (counts.get(name) || 0) + 1);
  }
  document.getElementById("typePanel").hidden = !course.questions.some(q => q.type);
  const select = document.getElementById("originSelect");
  const origins = [...new Set(course.questions.map(q => q.origin).filter(Boolean))];
  select.hidden = !origins.length;
  select.replaceChildren(new Option("全部来源类型", "ALL"), ...origins.map(name =>
    new Option(name + " (" + course.questions.filter(q => q.origin === name).length + ")",name)));
  select.value = appState.filters.origin;
  const types = [...new Set([...questionTypes, ...counts.keys()])].filter(t => counts.has(t));
  document.getElementById("typeFilterGroup").innerHTML = ["ALL", ...types].map(type => {
    const active = appState.filters.type === type;
    return `<button type="button" data-type="${escapeHtml(type)}" aria-pressed="${active}"
      class="flex justify-between px-2.5 py-1.5 text-xs rounded-lg border ${active ? "border-blue-200 text-blue-800 bg-blue-50 font-bold" : "border-slate-200 text-slate-700 hover:bg-slate-50"}">
      ${type === "ALL" ? "全部题型" : escapeHtml(type)}<span>${counts.get(type) ?? course.questions.length}</span></button>`;
  }).join("");
}

function optionText(q) {
  return (q.options || []).map((s,i) => "\n" + "ABCD"[i] + ". " + s).join("");
}

function choiceHtml(course, q) {
  if (!Array.isArray(q.options)) return "";
  const picked = attempts.get(getProgressKey(course.id, q.id));
  return `<div class="grid gap-2 sm:grid-cols-2 math-render-target">
    ${q.options.map((opt,i) => `<button type="button" class="choice" data-choice="${i}"
      aria-pressed="${picked === i}" data-right="${q.correct === i}">
      <b>${"ABCD"[i]}</b><span class="overflow-x-auto">${escapeHtml(opt)}</span></button>`).join("")}
    <span role="status" class="no-print text-sm text-slate-700">${feedback(q,picked)}</span>
  </div>`;
}

function feedback(q, picked) {
  if (picked === undefined) return "";
  return picked === q.correct ? "回答正确" : "回答有误，可以重选或查看解析。";
}

function solutionHtml(q) {
  if (!q.solution) return "";
  return `<details class="no-print rounded-xl bg-emerald-50 border border-emerald-100 p-3">
    <summary class="cursor-pointer text-sm font-semibold text-emerald-800">参考答案与解析</summary>
    <div class="academic-prose math-render-target pt-2">${formatMathTextToHtml(q.solution)}</div>
  </details>`;
}

function setupQuestionTypes() {
  document.getElementById("originSelect").addEventListener("change", event => {
    appState.filters.origin = event.target.value;
    applyFilters();
  });
  document.getElementById("nqType").innerHTML = ["未分类", ...questionTypes].map(t => "<option>" + t + "</option>").join("");
  document.getElementById("typeFilterGroup").addEventListener("click", event => {
    const button = event.target.closest("[data-type]");
    if (!button) return;
    appState.filters.type = button.dataset.type;
    applyFilters();
  });
  document.querySelector("main").addEventListener("click", event => {
    const button = event.target.closest("[data-choice]");
    if (!button) return;
    const course = getActiveCourse();
    const q = course.questions.find(x => x.id === button.closest("[data-q-card]").dataset.qCard);
    const picked = Number(button.dataset.choice);
    attempts.set(getProgressKey(course.id, q.id), picked);
    const box = button.parentElement;
    box.querySelectorAll("[data-choice]").forEach(el => el.setAttribute("aria-pressed", String(el === button)));
    box.querySelector("[role=status]").textContent = feedback(q,picked);
  });
}
