// =========================================================================
// 6. PRACTICE / QUIZ MODE
// =========================================================================
function generatePracticeQueue() {
  attempts.clear();
  const pool = getFilteredQuestions();
  const countVal = document.getElementById("practiceCountSelect").value;
  const shuffle = document.getElementById("practiceShuffleChk").checked;
  let arr = [...pool];
  if (shuffle) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  if (countVal !== "all") {
    arr = arr.slice(0, parseInt(countVal, 10));
  }
  appState.practice.queue = arr.map(q => q.id);
  appState.practice.index = 0;
  renderAll();
  showToast(`已生成 ${arr.length} 题练习卷`);
}

function renderPracticeStage(course) {
  const stage = document.getElementById("practiceStage");
  const queueIds = appState.practice.queue;
  const validQuestions = queueIds
    .map(id => course.questions.find(q => q.id === id))
    .filter(Boolean);

  if (validQuestions.length === 0) {
    stage.innerHTML = `
      <div class="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
        <p class="text-sm text-slate-600">点击上方“生成新练习卷”即可从当前筛选范围抽取题目进行专注刷题。</p>
        <button type="button" id="btnStartQuickQuiz" class="px-4 py-2 rounded-lg text-sm font-semibold bg-blue-800 text-white hover:bg-blue-900">立即随机抽取 5 题</button>
      </div>
    `;
    const quickBtn = document.getElementById("btnStartQuickQuiz");
    if (quickBtn) quickBtn.addEventListener("click", generatePracticeQueue);
    return;
  }

  if (appState.practice.index >= validQuestions.length) {
    appState.practice.index = validQuestions.length - 1;
  }
  const idx = appState.practice.index;
  const currentQ = validQuestions[idx];

  stage.innerHTML = `
    <div class="no-print flex items-center justify-between bg-white rounded-xl border border-slate-200 px-4 py-2.5 mb-4 shadow-sm">
      <button type="button" id="btnPrevQ" ${idx === 0 ? "disabled" : ""} class="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 ${idx === 0 ? "text-slate-300 cursor-not-allowed" : "text-slate-700 hover:bg-slate-50"}">← 上一题</button>
      <div class="flex items-center gap-1.5 flex-wrap justify-center">
        ${validQuestions.map((vq, i) => `
          <button type="button" data-practice-jump="${i}" class="w-7 h-7 rounded-full text-xs font-mono font-bold transition ${
            i === idx ? "bg-blue-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }">${i + 1}</button>
        `).join("")}
      </div>
      <button type="button" id="btnNextQ" ${idx === validQuestions.length - 1 ? "disabled" : ""} class="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 ${idx === validQuestions.length - 1 ? "text-slate-300 cursor-not-allowed" : "text-slate-700 hover:bg-slate-50"}">下一题 →</button>
    </div>
    ${buildQuestionCardHtml(course, currentQ, idx + 1)}
  `;

  stage.querySelectorAll(".math-render-target").forEach(el => renderLatexIn(el));

  const prevBtn = document.getElementById("btnPrevQ");
  const nextBtn = document.getElementById("btnNextQ");
  if (prevBtn) prevBtn.addEventListener("click", () => {
    if (appState.practice.index > 0) { appState.practice.index--; renderAll(); }
  });
  if (nextBtn) nextBtn.addEventListener("click", () => {
    if (appState.practice.index < validQuestions.length - 1) { appState.practice.index++; renderAll(); }
  });
  stage.querySelectorAll("[data-practice-jump]").forEach(btn => {
    btn.addEventListener("click", () => {
      appState.practice.index = parseInt(btn.getAttribute("data-practice-jump"), 10);
      renderAll();
    });
  });
}

function updateTimerDisplay() {
  const s = appState.practice.timerSeconds;
  const mins = String(Math.floor(s / 60)).padStart(2, "0");
  const secs = String(s % 60).padStart(2, "0");
  document.getElementById("timerDisplay").textContent = `${mins}:${secs}`;
}

function toggleTimer() {
  const btn = document.getElementById("btnTimerToggle");
  if (appState.practice.timerRunning) {
    clearInterval(appState.practice.timerHandle);
    appState.practice.timerHandle = null;
    appState.practice.timerRunning = false;
    btn.textContent = "继续计时";
  } else {
    if (appState.practice.timerHandle) clearInterval(appState.practice.timerHandle);
    appState.practice.timerRunning = true;
    btn.textContent = "暂停计时";
    appState.practice.timerHandle = setInterval(() => {
      appState.practice.timerSeconds++;
      updateTimerDisplay();
    }, 1000);
  }
}

function resetTimer() {
  if (appState.practice.timerHandle) clearInterval(appState.practice.timerHandle);
  appState.practice.timerHandle = null;
  appState.practice.timerRunning = false;
  appState.practice.timerSeconds = 0;
  document.getElementById("btnTimerToggle").textContent = "开始计时";
  updateTimerDisplay();
}
