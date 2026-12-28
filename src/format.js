// =========================================================================
// 3. MATH & FORMATTING UTILITIES
// =========================================================================
function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatMathTextToHtml(text) {
  if (!text) return "";
  const paragraphs = String(text).split(/\n\s*\n/);
  return paragraphs.map(p => {
    const lines = p.split("\n").map(line => escapeHtml(line)).join("<br>");
    return `<p>${lines}</p>`;
  }).join("");
}

function renderLatexIn(element) {
  if (!element) return;
  if (typeof window.renderMathInElement === "function") {
    try {
      window.renderMathInElement(element, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\[", right: "\\]", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\(", right: "\\)", display: false }
        ],
        throwOnError: false,
        strict: "ignore"
      });
    } catch (err) {
      // Keep raw LaTeX visible if parser encounters malformed input
    }
  } else if (typeof window.katex !== "undefined" && typeof window.katex.renderToString === "function") {
    // Manual fallback using katex.renderToString if auto-render did not attach
    const html = element.innerHTML
      .replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => {
        try { return window.katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false }); } catch { return _; }
      })
      .replace(/\$([^\$\n]+?)\$/g, (_, tex) => {
        try { return window.katex.renderToString(tex.trim(), { displayMode: false, throwOnError: false }); } catch { return _; }
      });
    element.innerHTML = html;
  }
}

let toastTimer = null;
function showToast(msg) {
  const banner = document.getElementById("toastBanner");
  const textEl = document.getElementById("toastText");
  if (!banner || !textEl) return;
  textEl.textContent = msg;
  banner.classList.remove("hidden");
  banner.classList.add("flex");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    banner.classList.add("hidden");
    banner.classList.remove("flex");
  }, 2600);
}

function copyTextToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast("已复制 LaTeX 题干到剪贴板");
    }).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    showToast("已复制 LaTeX 题干到剪贴板");
  } catch (e) {
    showToast("复制失败，请手动选中复制");
  }
  document.body.removeChild(ta);
}
