// =========================================================================
// 5. RENDER FUNCTIONS
// =========================================================================
function renderAll() {
  const course = getActiveCourse();
  renderHeader(course);
  renderSidebar(course);
  renderKPIs(course);

  const browseView = document.getElementById("browseView");
  const practiceView = document.getElementById("practiceView");
  const btnBrowse = document.getElementById("btnModeBrowse");
  const btnPractice = document.getElementById("btnModePractice");

  if (appState.viewMode === "browse") {
    browseView.classList.remove("hidden");
    practiceView.classList.add("hidden");
    btnBrowse.className = "px-2.5 py-1 rounded-md text-xs font-semibold bg-white text-blue-800 shadow-sm";
    btnPractice.className = "px-2.5 py-1 rounded-md text-xs font-semibold text-slate-600 hover:text-slate-900";
    renderQuestionList(course);
  } else {
    browseView.classList.add("hidden");
    practiceView.classList.remove("hidden");
    btnPractice.className = "px-2.5 py-1 rounded-md text-xs font-semibold bg-white text-blue-800 shadow-sm";
    btnBrowse.className = "px-2.5 py-1 rounded-md text-xs font-semibold text-slate-600 hover:text-slate-900";
    renderPracticeStage(course);
  }

  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

function renderHeader(course) {
  const sel = document.getElementById("courseSelect");
  sel.innerHTML = appState.courses.map(c =>
    `<option value="${escapeHtml(c.id)}" ${c.id === course.id ? "selected" : ""}>${escapeHtml(c.name)} (${c.questions.length}题)</option>`
  ).join("");
}

function renderKPIs(course) {
  const total = course.questions.length;
  let mastered = 0, review = 0, bookmarked = 0;
  const coveredUnits = new Set();

  course.questions.forEach(q => {
    const p = getQuestionProgress(course.id, q.id);
    if (p.status === "mastered") mastered++;
    if (p.status === "review") review++;
    if (p.bookmarked) bookmarked++;
    if (q.unitId) coveredUnits.add(q.unitId);
  });

  document.getElementById("kpiTotal").textContent = String(total);
  document.getElementById("kpiMastered").textContent = String(mastered);
  document.getElementById("kpiMasteredPct").textContent = total > 0 ? `${Math.round((mastered / total) * 100)}%` : "0%";
  document.getElementById("kpiReview").textContent = String(review);
  document.getElementById("kpiBookmarked").textContent = `收藏 ${bookmarked}`;
  document.getElementById("kpiUnitCoverage").textContent = `${coveredUnits.size}/${course.units.length}`;
}

function renderSidebar(course) {
  renderTypes(course);
  document.getElementById("courseCodeBadge").textContent = course.code || "CUSTOM COURSE";
  document.getElementById("courseNameHeading").textContent = course.name;
  document.getElementById("courseDescText").textContent = course.description || "自定义可扩展课程题库";

  // Status filter buttons
  const statusOptions = [
    { id: "ALL", label: "全部题目" },
    { id: "todo", label: "未做" },
    { id: "mastered", label: "已掌握" },
    { id: "review", label: "待复习" },
    { id: "bookmarked", label: "★ 收藏夹" }
  ];
  document.getElementById("statusFilterGroup").innerHTML = statusOptions.map(opt => {
    const active = appState.filters.status === opt.id;
    return `<button type="button" data-filter-status="${opt.id}" class="px-2.5 py-1.5 rounded-lg text-xs font-medium text-left transition border ${
      active ? "bg-blue-800 text-white border-blue-800 shadow-sm" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
    }">${opt.label}</button>`;
  }).join("");

  // Difficulty filter
  const diffs = ["ALL", "基础", "中等", "困难", "挑战"];
  document.getElementById("difficultyFilterGroup").innerHTML = diffs.map(d => {
    const active = appState.filters.difficulty === d;
    const label = d === "ALL" ? "全部" : d;
    return `<button type="button" data-filter-diff="${d}" class="px-2.5 py-1 rounded-full text-xs font-medium transition border ${
      active ? "bg-blue-800 text-white border-blue-800" : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
    }">${label}</button>`;
  }).join("");

  // University select
  const unis = Array.from(new Set(course.questions.map(q => q.university).filter(Boolean)));
  const uniSel = document.getElementById("universitySelect");
  uniSel.innerHTML = `<option value="ALL">全部来源 (${unis.length})</option>` +
    unis.map(u => `<option value="${escapeHtml(u)}" ${appState.filters.university === u ? "selected" : ""}>${escapeHtml(u)}</option>`).join("");

  // Units list
  const unitCounts = {};
  course.questions.forEach(q => {
    unitCounts[q.unitId] = (unitCounts[q.unitId] || 0) + 1;
  });
  document.getElementById("unitCountLabel").textContent = `${course.units.length} 个单元`;

  const unitHtml = [
    `<button type="button" data-filter-unit="ALL" class="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition ${
      appState.filters.unitId === "ALL" ? "bg-blue-50 text-blue-900 font-bold border border-blue-200" : "text-slate-700 hover:bg-slate-50"
    }"><span>全部单元</span><span class="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">${course.questions.length}</span></button>`
  ];
  course.units.forEach(u => {
    const cnt = unitCounts[u.id] || 0;
    const active = appState.filters.unitId === u.id;
    unitHtml.push(
      `<button type="button" data-filter-unit="${escapeHtml(u.id)}" class="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs text-left transition ${
        active ? "bg-blue-50 text-blue-900 font-bold border border-blue-200" : "text-slate-700 hover:bg-slate-50"
      }"><span class="truncate"><span class="font-mono text-blue-700 mr-1">${escapeHtml(u.code)}</span>${escapeHtml(u.name)}</span><span class="font-mono text-[11px] px-1.5 py-0.5 rounded shrink-0 ${
        cnt > 0 ? "bg-slate-100 text-slate-700" : "bg-slate-50 text-slate-300"
      }">${cnt}</span></button>`
    );
  });
  document.getElementById("unitListContainer").innerHTML = unitHtml.join("");

  // Topics cloud
  const topicCounts = {};
  course.questions.forEach(q => (q.topics || []).forEach(t => {
    topicCounts[t] = (topicCounts[t] || 0) + 1;
  }));
  const sortedTopics = Object.entries(topicCounts).sort((a, b) => b[1] - a[1]);
  const clearBtn = document.getElementById("btnClearTopic");
  if (appState.filters.topic) clearBtn.classList.remove("hidden");
  else clearBtn.classList.add("hidden");

  document.getElementById("topicTagCloud").innerHTML = sortedTopics.length
    ? sortedTopics.map(([topic]) => {
        const active = appState.filters.topic === topic;
        return `<button type="button" data-filter-topic="${escapeHtml(topic)}" class="px-2 py-0.5 rounded-md text-[11px] transition border ${
          active ? "bg-blue-800 text-white border-blue-800" : "bg-slate-50 text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-800"
        }">${escapeHtml(topic)}</button>`;
      }).join("")
    : `<span class="text-xs text-slate-400">暂无考点标签</span>`;
}

function buildQuestionCardHtml(course, q, indexNum) {
  const unitObj = course.units.find(u => u.id === q.unitId);
  const unitLabel = unitObj ? `${unitObj.code} ${unitObj.name}` : (q.unitId || "未分单元");
  const prog = getQuestionProgress(course.id, q.id);
  const diffCls = DIFF_STYLES[q.difficulty] || "bg-slate-100 text-slate-700 border-slate-200";
  const origOpen = !!appState.ui.expandedOrig[q.id];
  const noteOpen = !!appState.ui.expandedNotes[q.id];

  return `
    <article class="print-card bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden" data-q-card="${escapeHtml(q.id)}">
      <!-- Card Header -->
      <div class="px-5 py-3.5 bg-slate-50/70 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-white">${escapeHtml(q.id)}</span>
          <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">${escapeHtml(unitLabel)}</span>
          <span class="text-xs font-semibold px-2 py-0.5 rounded-full border ${diffCls}">${escapeHtml(q.difficulty)}</span>
          <span class="text-xs font-medium px-2 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200">${escapeHtml(q.university)}</span>
          ${q.type ? `<span class="text-xs font-bold text-indigo-800">${escapeHtml(q.type)}</span>` : ""}
          ${q.origin ? `<span class="text-xs text-slate-500">${escapeHtml(q.origin)}</span>` : ""}
        </div>
        <div class="no-print flex items-center gap-1.5">
          <button type="button" data-action="bookmark" data-qid="${escapeHtml(q.id)}" title="${prog.bookmarked ? "取消收藏" : "收藏此题"}" class="p-1.5 rounded-lg border transition ${
            prog.bookmarked ? "bg-amber-50 border-amber-300 text-amber-600" : "bg-white border-slate-200 text-slate-400 hover:text-amber-500"
          }">
            <i data-lucide="star" class="w-4 h-4 ${prog.bookmarked ? "fill-amber-400" : ""}"></i>
          </button>
          <button type="button" data-action="copy-latex" data-qid="${escapeHtml(q.id)}" title="复制 LaTeX 题干" class="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-blue-700 hover:border-blue-300 transition">
            <i data-lucide="copy" class="w-4 h-4"></i>
          </button>
        </div>
      </div>

      <!-- Card Body -->
      <div class="p-5 sm:p-6 space-y-4">
        <h3 class="text-base sm:text-lg font-bold text-slate-900 leading-snug">
          ${indexNum ? `<span class="text-slate-400 font-mono mr-1.5">#${indexNum}</span>` : ""}${escapeHtml(q.title)}
        </h3>

        <!-- Full Unabridged Problem Statement -->
        <div class="academic-prose math-render-target">
          ${formatMathTextToHtml(q.statementZh)}
        </div>

        ${choiceHtml(course,q)}
        <!-- Attached Figure / Schematic Diagram -->
        ${(prog.customImage || q.imageUrl || q.figureSvg) ? `
          <figure class="my-3 p-3.5 rounded-xl bg-slate-50/90 border border-slate-200/90 text-center">
            ${(prog.customImage || q.imageUrl) ? `
              <img src="${escapeHtml(prog.customImage || q.imageUrl)}" alt="${escapeHtml(prog.customCaption || q.figureCaption || q.title)}" data-action="zoom-figure" data-qid="${escapeHtml(q.id)}" class="max-h-60 max-w-full h-auto mx-auto rounded-lg cursor-zoom-in border border-slate-200 bg-white p-1" />
            ` : `
              <div data-action="zoom-figure" data-qid="${escapeHtml(q.id)}" class="cursor-zoom-in bg-white rounded-lg border border-slate-200/80 p-3 inline-block max-w-full">
                ${q.figureSvg}
              </div>
            `}
            <figcaption class="mt-2 text-xs text-slate-500 flex items-center justify-center gap-2">
              <span>${escapeHtml(prog.customCaption || q.figureCaption || "题目示意图")}</span>
              <span class="no-print text-[11px] text-blue-600">(点击放大)</span>
            </figcaption>
          </figure>
        ` : ""}

        <!-- Optional Original Foreign Statement -->
        ${q.statementOrig ? `
          <div class="no-print">
            <button type="button" data-action="toggle-orig" data-qid="${escapeHtml(q.id)}" class="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 transition">
              <i data-lucide="languages" class="w-3.5 h-3.5"></i>
              <span>${origOpen ? "收起英文原题" : "对照英文原题（Verbatim Original）"}</span>
            </button>
            ${origOpen ? `
              <div class="mt-2.5 p-4 rounded-xl bg-slate-50 border border-slate-200 academic-prose-en math-render-target">
                ${formatMathTextToHtml(q.statementOrig)}
              </div>
            ` : ""}
          </div>
        ` : ""}

        ${solutionHtml(q)}
        <!-- Knowledge Points (Topics) -->
        <div class="flex items-center flex-wrap gap-1.5 pt-1">
          <span class="text-xs font-semibold text-slate-400 mr-1">考点：</span>
          ${(q.topics || []).map(t => `
            <button type="button" data-filter-topic="${escapeHtml(t)}" class="px-2 py-0.5 rounded-md text-xs bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-800 transition">
              #${escapeHtml(t)}
            </button>
          `).join("")}
        </div>

        <!-- Source Provenance & Notes -->
        <div class="pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-1">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span><strong class="text-slate-600">${q.origin ? "参考资料" : "出处"}：</strong>${escapeHtml(q.source)}</span>
            ${q.sourceUrl ? `
              <a href="${escapeHtml(q.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="no-print inline-flex items-center gap-1 text-blue-700 hover:underline font-medium shrink-0">
                <span>查看参考资料</span>
                <i data-lucide="external-link" class="w-3 h-3"></i>
              </a>
            ` : ""}
          </div>
          ${unitObj?.pdf && q.page ? `<a class="no-print block text-blue-700 hover:underline" target="_blank" rel="noopener" href="./离散数学/${encodeURIComponent(unitObj.pdf)}#page=${Number(q.page)}">打开本讲课件 · 第 ${Number(q.page)} 页 ↗</a>` : ""}
          ${q.notes ? `<div class="text-slate-400"><strong class="text-slate-500">备注：</strong>${escapeHtml(q.notes)}</div>` : ""}
        </div>
      </div>

      <!-- Study Action Bar -->
      <div class="no-print px-5 py-3 bg-slate-50/60 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-1.5">
          <span class="text-xs text-slate-500 mr-1">掌握状态：</span>
          ${[
            { id: "todo", label: "未做", activeCls: "bg-slate-700 text-white border-slate-700" },
            { id: "mastered", label: "已掌握", activeCls: "bg-emerald-700 text-white border-emerald-700" },
            { id: "review", label: "待复习", activeCls: "bg-amber-600 text-white border-amber-600" }
          ].map(st => `
            <button type="button" data-action="set-status" data-qid="${escapeHtml(q.id)}" data-status="${st.id}" class="px-2.5 py-1 rounded-md text-xs font-medium border transition ${
              prog.status === st.id ? st.activeCls : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
            }">${st.label}</button>
          `).join("")}
        </div>

        <div class="flex items-center gap-1.5 flex-wrap">
          <button type="button" data-action="attach-figure" data-qid="${escapeHtml(q.id)}" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition ${
            (prog.customImage || q.figureSvg) ? "bg-blue-50 text-blue-800 border-blue-200" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
          }">
            <i data-lucide="image-plus" class="w-3.5 h-3.5"></i>
            <span>${prog.customImage ? "更换配图截图" : "附上配图截图"}</span>
          </button>
          <button type="button" data-action="toggle-note" data-qid="${escapeHtml(q.id)}" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition ${
            prog.note ? "bg-indigo-50 text-indigo-800 border-indigo-200" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
          }">
            <i data-lucide="notebook-pen" class="w-3.5 h-3.5"></i>
            <span>${noteOpen ? "收起笔记" : (prog.note ? "查看/编辑笔记" : "添加解题笔记")}</span>
          </button>
        </div>
      </div>

      <!-- Personal Notes Panel -->
      ${noteOpen ? `
        <div class="no-print px-5 py-4 bg-indigo-50/40 border-t border-indigo-100 space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-indigo-900">我的解题思路与笔记（支持 LaTeX 公式）</span>
            <button type="button" data-action="save-note" data-qid="${escapeHtml(q.id)}" class="px-3 py-1 rounded-md text-xs font-semibold bg-indigo-700 text-white hover:bg-indigo-800 transition">保存笔记</button>
          </div>
          <textarea data-note-input="${escapeHtml(q.id)}" rows="3" placeholder="记录关键受力分析、拉格朗日量或易错点，例如：利用 $L = r^2\\dot{\\theta}$ 守恒..." class="w-full text-sm font-mono bg-white border border-indigo-200 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500">${escapeHtml(prog.note)}</textarea>
          ${prog.note ? `
            <div class="p-3 bg-white rounded-lg border border-indigo-100 text-sm academic-prose math-render-target">
              ${formatMathTextToHtml(prog.note)}
            </div>
          ` : ""}
        </div>
      ` : ""}
    </article>
  `;
}

function renderQuestionList(course) {
  const list = getFilteredQuestions();
  document.getElementById("resultCountText").textContent = `共筛选出 ${list.length} / ${course.questions.length} 道题`;

  const summaryParts = [];
  if (appState.filters.origin !== "ALL") summaryParts.push(appState.filters.origin);
  if (appState.filters.type !== "ALL") summaryParts.push(appState.filters.type);
  if (appState.filters.unitId !== "ALL") summaryParts.push(`单元: ${appState.filters.unitId}`);
  if (appState.filters.difficulty !== "ALL") summaryParts.push(`难度: ${appState.filters.difficulty}`);
  if (appState.filters.university !== "ALL") summaryParts.push(`来源: ${appState.filters.university}`);
  if (appState.filters.topic) summaryParts.push(`考点: #${appState.filters.topic}`);
  if (appState.filters.status !== "ALL") summaryParts.push(`状态筛选中`);
  document.getElementById("activeFilterSummary").textContent = summaryParts.join(" · ");

  const container = document.getElementById("questionList");
  if (list.length === 0) {
    container.innerHTML = `
      <div class="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
        <div class="text-slate-400 text-sm">当前筛选条件下没有匹配的题目。</div>
        <button type="button" id="btnEmptyReset" class="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-800 text-white hover:bg-blue-900 transition">清除全部筛选条件</button>
      </div>
    `;
    const emptyBtn = document.getElementById("btnEmptyReset");
    if (emptyBtn) emptyBtn.addEventListener("click", resetFilters);
    return;
  }

  const ps = appState.filters.pageSize;
  const totalPages = ps === "all" ? 1 : Math.max(1, Math.ceil(list.length / ps));
  if (appState.filters.page > totalPages) appState.filters.page = totalPages;
  if (appState.filters.page < 1) appState.filters.page = 1;

  const startIdx = ps === "all" ? 0 : (appState.filters.page - 1) * ps;
  const pageItems = ps === "all" ? list : list.slice(startIdx, startIdx + ps);

  container.innerHTML = pageItems.map((q, i) => buildQuestionCardHtml(course, q, startIdx + i + 1)).join("");
  container.querySelectorAll(".math-render-target").forEach(el => renderLatexIn(el));

  const pBar = document.getElementById("paginationBar");
  if (pBar) {
    if (totalPages <= 1) {
      pBar.innerHTML = "";
    } else {
      const cur = appState.filters.page;
      pBar.innerHTML = `
        <span class="text-xs text-slate-500">第 ${cur} / ${totalPages} 页（显示第 ${startIdx + 1}–${startIdx + pageItems.length} 题）</span>
        <div class="flex items-center gap-1.5 flex-wrap">
          <button type="button" data-page-nav="${cur - 1}" ${cur === 1 ? "disabled" : ""} class="px-3 py-1.5 rounded-lg text-xs font-semibold border ${cur === 1 ? "border-slate-200 text-slate-300 cursor-not-allowed" : "border-slate-300 text-slate-700 bg-white hover:bg-slate-50"}">上一页</button>
          ${Array.from({ length: totalPages }, (_, idx) => idx + 1).map(p => `
            <button type="button" data-page-nav="${p}" class="w-8 h-8 rounded-lg text-xs font-mono font-semibold border transition ${p === cur ? "bg-blue-800 text-white border-blue-800" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}">${p}</button>
          `).join("")}
          <button type="button" data-page-nav="${cur + 1}" ${cur === totalPages ? "disabled" : ""} class="px-3 py-1.5 rounded-lg text-xs font-semibold border ${cur === totalPages ? "border-slate-200 text-slate-300 cursor-not-allowed" : "border-slate-300 text-slate-700 bg-white hover:bg-slate-50"}">下一页</button>
        </div>
      `;
    }
  }
}
