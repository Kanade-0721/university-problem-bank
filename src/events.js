// =========================================================================
// 7. MODALS & CRUD (Course-Decoupled Extensibility)
// =========================================================================
function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove("hidden");
  el.classList.add("flex");
  if (window.lucide) window.lucide.createIcons();
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add("hidden");
  el.classList.remove("flex");
}

function applyFilters() {
  appState.filters.page = 1;
  appState.practice.queue = [];
  appState.viewMode = "browse";
  renderAll();
}

function resetFilters() {
  appState.practice.queue = [];
  appState.filters = {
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
    pageSize: appState.filters.pageSize || 15
  };
  document.getElementById("searchInput").value = "";
  document.getElementById("sortSelect").value = "unit";
  renderAll();
}

function setupEventListeners() {
  setupQuestionTypes();
  let pendingAttachImageData = "";
  let pendingNqImageData = "";

  document.getElementById("pageSizeSelect").addEventListener("change", (e) => {
    appState.filters.pageSize = e.target.value === "all" ? "all" : parseInt(e.target.value, 10);
    appState.filters.page = 1;
    renderAll();
  });

  document.getElementById("paginationBar").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-page-nav]");
    if (!btn || btn.disabled) return;
    appState.filters.page = parseInt(btn.getAttribute("data-page-nav"), 10);
    renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Handle image file selection & Ctrl+V paste in Attach Figure modal
  function setAttachPreview(dataUrl) {
    pendingAttachImageData = dataUrl;
    const wrap = document.getElementById("afPreviewWrap");
    const img = document.getElementById("afPreviewImg");
    img.src = dataUrl;
    wrap.classList.remove("hidden");
  }

  document.getElementById("afFileInput").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAttachPreview(String(reader.result || ""));
    reader.readAsDataURL(file);
    e.target.value = "";
  });

  document.getElementById("modalAttachFigure").addEventListener("paste", (e) => {
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type && items[i].type.indexOf("image") !== -1) {
        const blob = items[i].getAsFile();
        if (blob) {
          const reader = new FileReader();
          reader.onload = () => {
            setAttachPreview(String(reader.result || ""));
            showToast("已从剪贴板读取截图");
          };
          reader.readAsDataURL(blob);
          e.preventDefault();
          break;
        }
      }
    }
  });

  document.getElementById("btnSaveFigure").addEventListener("click", () => {
    const qid = document.getElementById("afQuestionId").value;
    const cap = document.getElementById("afCaption").value.trim();
    const course = getActiveCourse();
    if (!qid) return;
    updateQuestionProgress(course.id, qid, {
      customImage: pendingAttachImageData,
      customCaption: cap
    });
    closeModal("modalAttachFigure");
    renderAll();
    showToast("题目配图已保存");
  });

  document.getElementById("btnRemoveFigure").addEventListener("click", () => {
    const qid = document.getElementById("afQuestionId").value;
    const course = getActiveCourse();
    if (!qid) return;
    pendingAttachImageData = "";
    updateQuestionProgress(course.id, qid, { customImage: "", customCaption: "" });
    closeModal("modalAttachFigure");
    renderAll();
    showToast("已清除自定义配图");
  });

  document.getElementById("nqImageFile").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) { pendingNqImageData = ""; return; }
    const reader = new FileReader();
    reader.onload = () => { pendingNqImageData = String(reader.result || ""); };
    reader.readAsDataURL(file);
  });

  // Course switcher
  document.getElementById("courseSelect").addEventListener("change", (e) => {
    appState.activeCourseId = e.target.value;
    appState.practice.queue = [];
    appState.practice.index = 0;
    savePersistedState();
    resetFilters();
  });

  // Mode toggles
  document.getElementById("btnModeBrowse").addEventListener("click", () => {
    appState.viewMode = "browse";
    renderAll();
  });
  document.getElementById("btnModePractice").addEventListener("click", () => {
    appState.viewMode = "practice";
    if (appState.practice.queue.length === 0) {
      generatePracticeQueue();
    } else {
      renderAll();
    }
  });

  // Mobile filter drawer toggle
  document.getElementById("btnToggleFilters").addEventListener("click", () => {
    document.getElementById("filterDrawer").classList.toggle("hidden");
  });

  // Sidebar delegated filters
  document.getElementById("sidebarPanel").addEventListener("click", (e) => {
    const statusBtn = e.target.closest("[data-filter-status]");
    if (statusBtn) {
      appState.filters.status = statusBtn.getAttribute("data-filter-status");
      applyFilters();
      return;
    }
    const diffBtn = e.target.closest("[data-filter-diff]");
    if (diffBtn) {
      appState.filters.difficulty = diffBtn.getAttribute("data-filter-diff");
      applyFilters();
      return;
    }
    const unitBtn = e.target.closest("[data-filter-unit]");
    if (unitBtn) {
      appState.filters.unitId = unitBtn.getAttribute("data-filter-unit");
      applyFilters();
      return;
    }
    const topicBtn = e.target.closest("[data-filter-topic]");
    if (topicBtn) {
      const t = topicBtn.getAttribute("data-filter-topic");
      appState.filters.topic = appState.filters.topic === t ? "" : t;
      applyFilters();
      return;
    }
  });

  document.getElementById("universitySelect").addEventListener("change", (e) => {
    appState.filters.university = e.target.value;
    applyFilters();
  });

  document.getElementById("btnClearTopic").addEventListener("click", () => {
    appState.filters.topic = "";
    applyFilters();
  });

  document.getElementById("searchInput").addEventListener("input", (e) => {
    appState.filters.search = e.target.value;
    applyFilters();
  });

  document.getElementById("sortSelect").addEventListener("change", (e) => {
    appState.filters.sort = e.target.value;
    applyFilters();
  });

  document.getElementById("btnResetFilters").addEventListener("click", resetFilters);
  document.getElementById("btnPrintList").addEventListener("click", () => window.print());

  // Delegated question card actions (works for both Browse & Practice views)
  document.querySelector("main").addEventListener("click", (e) => {
    const topicBtn = e.target.closest("[data-filter-topic]");
    if (topicBtn) {
      const t = topicBtn.getAttribute("data-filter-topic");
      appState.filters.topic = appState.filters.topic === t ? "" : t;
      applyFilters();
      return;
    }

    const actionBtn = e.target.closest("[data-action]");
    if (!actionBtn) return;
    const action = actionBtn.getAttribute("data-action");
    const qid = actionBtn.getAttribute("data-qid");
    const course = getActiveCourse();
    const qObj = course.questions.find(q => q.id === qid);
    if (!qObj) return;

    if (action === "bookmark") {
      const prog = getQuestionProgress(course.id, qid);
      updateQuestionProgress(course.id, qid, { bookmarked: !prog.bookmarked });
      renderAll();
    } else if (action === "set-status") {
      const st = actionBtn.getAttribute("data-status");
      updateQuestionProgress(course.id, qid, { status: st });
      renderAll();
    } else if (action === "toggle-orig") {
      appState.ui.expandedOrig[qid] = !appState.ui.expandedOrig[qid];
      renderAll();
    } else if (action === "toggle-note") {
      appState.ui.expandedNotes[qid] = !appState.ui.expandedNotes[qid];
      renderAll();
    } else if (action === "save-note") {
      const card = actionBtn.closest("[data-q-card]");
      const ta = card ? card.querySelector(`[data-note-input="${CSS.escape(qid)}"]`) : null;
      if (ta) {
        updateQuestionProgress(course.id, qid, { note: ta.value.trim() });
        showToast("解题笔记已保存");
        renderAll();
      }
    } else if (action === "copy-latex") {
      const text = `【${qObj.id} · ${qObj.title}】\n出处：${qObj.source}\n\n${qObj.statementZh}${optionText(qObj)}`;
      copyTextToClipboard(text);
    } else if (action === "zoom-figure") {
      const prog = getQuestionProgress(course.id, qid);
      const lbBody = document.getElementById("lightboxBody");
      const lbCap = document.getElementById("lightboxCaption");
      lbCap.textContent = prog.customCaption || qObj.figureCaption || qObj.title;
      if (prog.customImage || qObj.imageUrl) {
        lbBody.innerHTML = `<img src="${escapeHtml(prog.customImage || qObj.imageUrl)}" class="max-h-[68vh] max-w-full object-contain rounded-lg" />`;
      } else if (qObj.figureSvg) {
        lbBody.innerHTML = `<div class="w-full max-w-lg p-4 bg-white rounded-xl">${qObj.figureSvg}</div>`;
      }
      openModal("modalLightbox");
    } else if (action === "attach-figure") {
      const prog = getQuestionProgress(course.id, qid);
      document.getElementById("afQuestionId").value = qid;
      document.getElementById("afCaption").value = prog.customCaption || qObj.figureCaption || "";
      pendingAttachImageData = prog.customImage || "";
      const wrap = document.getElementById("afPreviewWrap");
      const img = document.getElementById("afPreviewImg");
      if (pendingAttachImageData) {
        img.src = pendingAttachImageData;
        wrap.classList.remove("hidden");
      } else {
        img.src = "";
        wrap.classList.add("hidden");
      }
      openModal("modalAttachFigure");
    }
  });

  // Practice controls
  document.getElementById("btnGenerateQuiz").addEventListener("click", generatePracticeQueue);
  document.getElementById("btnTimerToggle").addEventListener("click", toggleTimer);
  document.getElementById("btnTimerReset").addEventListener("click", resetTimer);

  // Modal close buttons
  document.querySelectorAll("[data-close-modal]").forEach(btn => {
    btn.addEventListener("click", () => closeModal(btn.getAttribute("data-close-modal")));
  });

  // Open New Course Modal
  document.getElementById("btnNewCourse").addEventListener("click", () => {
    document.getElementById("formNewCourse").reset();
    openModal("modalNewCourse");
  });

  document.getElementById("formNewCourse").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("ncName").value.trim();
    const code = document.getElementById("ncCode").value.trim() || "COURSE";
    const desc = document.getElementById("ncDesc").value.trim();
    const rawUnits = document.getElementById("ncUnits").value.trim().split("\n").map(s => s.trim()).filter(Boolean);
    if (!name || rawUnits.length === 0) return;

    const units = rawUnits.map((line, idx) => {
      const parts = line.split(/\s+/);
      if (parts.length >= 2) {
        return { id: `U${idx + 1}`, code: parts[0], name: parts.slice(1).join(" ") };
      }
      return { id: `U${idx + 1}`, code: `U${idx + 1}`, name: line };
    });

    const newCourse = {
      id: "course-" + Date.now(),
      name,
      code,
      description: desc,
      units,
      questions: []
    };
    appState.courses.push(newCourse);
    appState.activeCourseId = newCourse.id;
    appState.practice.queue = [];
    savePersistedState();
    closeModal("modalNewCourse");
    resetFilters();
    showToast(`已创建新课程：${name}`);
  });

  // Manage Units Modal
  document.getElementById("btnEditUnits").addEventListener("click", () => {
    const course = getActiveCourse();
    document.getElementById("muUnitsText").value = course.units.map(u => `${u.code} | ${u.name}`).join("\n");
    openModal("modalManageUnits");
  });

  document.getElementById("formManageUnits").addEventListener("submit", (e) => {
    e.preventDefault();
    const course = getActiveCourse();
    const lines = document.getElementById("muUnitsText").value.trim().split("\n").map(s => s.trim()).filter(Boolean);
    if (lines.length === 0) return;

    const newUnits = lines.map((line, idx) => {
      const [cPart, nPart] = line.split("|").map(s => s.trim());
      const existing = course.units[idx];
      if (nPart) {
        return { ...existing, id: existing ? existing.id : cPart, code: cPart, name: nPart };
      }
      return { ...existing, id: existing ? existing.id : `U${idx + 1}`, code: `U${idx + 1}`, name: cPart };
    });
    course.units = newUnits;
    savePersistedState();
    closeModal("modalManageUnits");
    renderAll();
    showToast("课程单元结构已更新");
  });

  // Open New Question Modal
  document.getElementById("btnNewQuestion").addEventListener("click", () => {
    const course = getActiveCourse();
    document.getElementById("formNewQuestion").reset();
    pendingNqImageData = "";
    const unitSel = document.getElementById("nqUnit");
    unitSel.innerHTML = course.units.map(u =>
      `<option value="${escapeHtml(u.id)}">${escapeHtml(u.code)} ${escapeHtml(u.name)}</option>`
    ).join("");
    document.getElementById("nqPreview").textContent = "在此输入题干后自动预览公式排版...";
    openModal("modalNewQuestion");
  });

  document.getElementById("nqStatementZh").addEventListener("input", (e) => {
    const prev = document.getElementById("nqPreview");
    const val = e.target.value.trim();
    if (!val) {
      prev.textContent = "在此输入题干后自动预览公式排版...";
      return;
    }
    prev.innerHTML = formatMathTextToHtml(val);
    renderLatexIn(prev);
  });

  document.getElementById("formNewQuestion").addEventListener("submit", (e) => {
    e.preventDefault();
    const course = getActiveCourse();
    const topics = document.getElementById("nqTopics").value
      .split(/[,，、;；]/)
      .map(s => s.trim())
      .filter(Boolean);

    let nextNum = course.questions.length + 1;
    while (course.questions.some(q => q.id === "Q-" + String(nextNum).padStart(2, "0"))) nextNum++;
    const newQ = {
      id: `Q-${String(nextNum).padStart(2, "0")}`,
      unitId: document.getElementById("nqUnit").value,
      type: document.getElementById("nqType").value,
      solution: document.getElementById("nqSolution").value.trim(),
      title: document.getElementById("nqTitle").value.trim(),
      university: document.getElementById("nqUniversity").value.trim(),
      source: document.getElementById("nqSource").value.trim(),
      sourceUrl: document.getElementById("nqSourceUrl").value.trim(),
      difficulty: document.getElementById("nqDifficulty").value,
      topics: topics.length ? topics : ["综合题"],
      statementZh: document.getElementById("nqStatementZh").value.trim(),
      statementOrig: document.getElementById("nqStatementOrig").value.trim(),
      imageUrl: pendingNqImageData || "",
      figureCaption: pendingNqImageData ? "用户上传配图" : "",
      notes: "用户自定义录入"
    };
    course.questions.push(newQ);
    savePersistedState();
    closeModal("modalNewQuestion");
    renderAll();
    showToast(`已录入新题：${newQ.title}`);
  });

  // Import / Export Modal
  document.getElementById("btnImportExport").addEventListener("click", () => {
    openModal("modalImportExport");
  });

  document.getElementById("btnExportCourseJson").addEventListener("click", () => {
    const course = getActiveCourse();
    downloadJson(course, `${course.id}.json`);
    showToast(`已导出课程 JSON：${course.name}`);
  });

  document.getElementById("btnExportAllJson").addEventListener("click", () => {
    downloadJson(appState.courses, `all_courses_question_bank.json`);
    showToast("已导出全部课程备份 JSON");
  });

  document.getElementById("btnLoadTemplateJson").addEventListener("click", () => {
    const template = {
      id: "electrodynamics-sample",
      name: "电动力学（示例扩展课程）",
      code: "PHYS-ED",
      description: "可扩展课程 JSON 模板：修改单元与题目数组后点击导入即可新增课程。",
      units: [
        { id: "CH1", code: "Ch1", name: "电磁现象的普遍规律" },
        { id: "CH2", code: "Ch2", name: "静电场与边值问题" }
      ],
      questions: [
        {
          id: "ED-01",
          unitId: "CH2",
          title: "均匀外电场中的导体球电势分布",
          university: "示例高校",
          source: "课程习题集示例",
          sourceUrl: "",
          difficulty: "中等",
          topics: ["拉普拉斯方程", "分离变量法", "勒让德多项式"],
          statementZh: "一半径为 $R$ 的接地导体球置于均匀外电场 $\\mathbf{E}_0 = E_0\\hat{\\mathbf{z}}$ 中，求球外空间电势分布 $\\varphi(r, \\theta)$ 与球面感应电荷面密度 $\\sigma(\\theta)$。",
          statementOrig: "",
          notes: "模板示例题，可替换为任意高校原题"
        }
      ]
    };
    document.getElementById("importJsonArea").value = JSON.stringify(template, null, 2);
  });

  document.getElementById("importFileInput").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById("importJsonArea").value = String(reader.result || "");
      showToast(`已读取文件：${file.name}`);
    };
    reader.readAsText(file, "utf-8");
    e.target.value = "";
  });

  document.getElementById("btnDoImportJson").addEventListener("click", () => {
    const raw = document.getElementById("importJsonArea").value.trim();
    if (!raw) {
      showToast("请先粘贴或读取 JSON 内容");
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      const incomingList = Array.isArray(parsed) ? parsed : [parsed];
      let importedCount = 0;
      incomingList.forEach(c => {
        if (!c || !c.id || !c.name || !Array.isArray(c.units) || !Array.isArray(c.questions)) {
          throw new Error("格式缺少必要字段（id, name, units, questions）");
        }
        const existingIdx = appState.courses.findIndex(item => item.id === c.id);
        if (existingIdx >= 0) {
          appState.courses[existingIdx] = c;
        } else {
          appState.courses.push(c);
        }
        appState.activeCourseId = c.id;
        importedCount++;
      });
      savePersistedState();
      closeModal("modalImportExport");
      resetFilters();
      showToast(`成功导入 ${importedCount} 门课程题库`);
    } catch (err) {
      showToast(`JSON 解析失败：${err.message}`);
    }
  });

  document.getElementById("btnResetDefaultData").addEventListener("click", () => {
    if (!confirm("恢复内置课程会清除自建课程、个人笔记和学习进度，确定继续？")) return;
    attempts.clear();
    appState.courses = JSON.parse(JSON.stringify(DEFAULT_COURSES));
    appState.activeCourseId = DEFAULT_COURSES[0].id;
    appState.progress = {};
    appState.practice.queue = [];
    savePersistedState();
    closeModal("modalImportExport");
    resetFilters();
    showToast("已恢复初始默认题库数据");
  });
}

function downloadJson(obj, filename) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

window.addEventListener("load", () => {
  loadPersistedState();
  setupEventListeners();
  renderAll();
});
