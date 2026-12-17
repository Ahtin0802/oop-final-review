// ============================================================
// OOP 期末考「全簡答／手寫筆試」複習網頁 — 主程式邏輯
// ============================================================

(function () {
  const STORAGE_KEY = "oop_final_review_short_v2";
  const DATA = window.OOP_DATA;
  const ALL_Q = DATA.questions;

  const TYPE_LABELS = {
    concept: "觀念簡答題",
    trace: "程式碼追蹤",
    debug: "除錯與改錯",
    code: "手寫程式／架構"
  };

  // ---------------- 狀態管理（localStorage） ----------------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          wrongIds: parsed.wrongIds || [],
          bookmarkedIds: parsed.bookmarkedIds || [],
          masteredIds: parsed.masteredIds || [],
          drafts: parsed.drafts || {}
        };
      }
    } catch (e) { /* ignore */ }
    return { wrongIds: [], bookmarkedIds: [], masteredIds: [], drafts: {} };
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* ignore */ }
    updateHeaderStats();
  }

  function addWrong(id) {
    if (!state.wrongIds.includes(id)) state.wrongIds.push(id);
    state.masteredIds = state.masteredIds.filter(x => x !== id);
    saveState();
  }

  function markMastered(id) {
    if (!state.masteredIds.includes(id)) state.masteredIds.push(id);
    state.wrongIds = state.wrongIds.filter(x => x !== id);
    saveState();
  }

  function toggleBookmark(id) {
    if (state.bookmarkedIds.includes(id)) {
      state.bookmarkedIds = state.bookmarkedIds.filter(x => x !== id);
    } else {
      state.bookmarkedIds.push(id);
    }
    saveState();
  }

  function removeFromMistakeBook(id) {
    state.wrongIds = state.wrongIds.filter(x => x !== id);
    state.bookmarkedIds = state.bookmarkedIds.filter(x => x !== id);
    saveState();
  }

  function getMistakeUnionIds() {
    return Array.from(new Set([...state.wrongIds, ...state.bookmarkedIds]));
  }

  // ---------------- 工具函式 ----------------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function chapterBadgeClass(ch) {
    if (ch === "CH7") return "badge-ch7";
    if (ch === "CH8") return "badge-ch8";
    return "badge-base";
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function checkKeywords(userText, keywords) {
    const low = (userText || "").toLowerCase();
    return (keywords || []).map(kw => ({
      kw,
      hit: low.includes(kw.toLowerCase())
    }));
  }

  function renderKeywordPills(userText, keywords) {
    if (!keywords || keywords.length === 0) return "";
    const results = checkKeywords(userText, keywords);
    const hitCount = results.filter(r => r.hit).length;
    return `
      <div style="margin:10px 0 12px;">
        <div style="font-weight:800;font-size:0.9rem;margin-bottom:6px;">
          🔑 紙本筆試必寫關鍵字檢核（你的作答命中 <strong>${hitCount} / ${results.length}</strong> 個）：
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${results.map(r => `
            <span class="badge" style="background:${r.hit ? "var(--success-soft)" : "#f3ede0"};color:${r.hit ? "var(--success)" : "var(--ink-muted)"};border:1px solid ${r.hit ? "rgba(47,125,76,0.4)" : "var(--card-border)"};">
              ${r.hit ? "✓" : "○"} ${escapeHtml(r.kw)}
            </span>
          `).join("")}
        </div>
      </div>
    `;
  }

  // ---------------- 頂部統計與分頁切換 ----------------
  function updateHeaderStats() {
    const masteredEl = document.getElementById("stat-mastered");
    const mistakeEl = document.getElementById("stat-mistakes");
    const tabBadge = document.getElementById("mistake-tab-badge");
    const unionCount = getMistakeUnionIds().length;

    if (masteredEl) masteredEl.textContent = `${state.masteredIds.length} / ${ALL_Q.length}`;
    if (mistakeEl) mistakeEl.textContent = unionCount;
    if (tabBadge) {
      tabBadge.textContent = unionCount;
      tabBadge.style.display = unionCount > 0 ? "inline-block" : "none";
    }
  }

  function switchTab(tabId) {
    document.querySelectorAll(".nav-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.tab === tabId);
    });
    document.querySelectorAll(".view-section").forEach(sec => {
      sec.classList.toggle("active", sec.id === `view-${tabId}`);
    });
    if (tabId === "mistakes") renderMistakeBook();
    if (tabId === "practice") renderPracticeCard();
  }

  // ============================================================
  // 1. 重點速查表（Cheat Sheet）
  // ============================================================
  function renderCheatSheets() {
    const root = document.getElementById("cheatsheet-list");
    root.innerHTML = DATA.cheatSheets.map((cs, idx) => `
      <div class="cs-accordion ${idx === 0 ? "open" : ""}" data-cs="${cs.id}">
        <button class="cs-header" type="button">
          <div class="cs-header-left">
            <span class="badge ${cs.badgeClass}">${cs.badge}</span>
            <h2>${cs.title}</h2>
            <p>${cs.summary}</p>
          </div>
          <span class="cs-chevron">▾</span>
        </button>
        <div class="cs-body">
          ${cs.sections.map(sec => `
            <div class="cs-subblock">
              <h3>${sec.heading}</h3>
              ${sec.bullets ? `<ul>${sec.bullets.map(b => `<li>${b}</li>`).join("")}</ul>` : ""}
              ${sec.table ? `
                <div class="table-wrap">
                  <table class="note-table">
                    <thead><tr>${sec.table.headers.map(h => `<th>${h}</th>`).join("")}</tr></thead>
                    <tbody>
                      ${sec.table.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}
                    </tbody>
                  </table>
                </div>
              ` : ""}
            </div>
          `).join("")}
        </div>
      </div>
    `).join("");

    root.querySelectorAll(".cs-header").forEach(btn => {
      btn.addEventListener("click", () => {
        btn.parentElement.classList.toggle("open");
      });
    });

    document.getElementById("btn-expand-all-cs").addEventListener("click", () => {
      root.querySelectorAll(".cs-accordion").forEach(el => el.classList.add("open"));
    });
    document.getElementById("btn-collapse-all-cs").addEventListener("click", () => {
      root.querySelectorAll(".cs-accordion").forEach(el => el.classList.remove("open"));
    });
  }

  // ---------------- 講義投影片側欄與放大燈箱 ----------------
  const SLIDE_MAP = window.OOP_SLIDE_MAP || {};
  let slideIdxByQ = {}; // q.id -> current slide index
  let showPracticeSlides = true;
  let lbSlides = [];
  let lbIndex = 0;

  function getSlidesForQ(qid) {
    return SLIDE_MAP[qid] || [];
  }

  function openLightbox(slides, startIdx) {
    if (!slides || slides.length === 0) return;
    lbSlides = slides;
    lbIndex = startIdx || 0;
    updateLightboxUI();
    document.getElementById("slide-lightbox").classList.add("open");
  }

  function updateLightboxUI() {
    const cur = lbSlides[lbIndex];
    if (!cur) return;
    document.getElementById("lightbox-img").src = cur.file;
    document.getElementById("lb-caption").textContent = `${cur.label}（${lbIndex + 1} / ${lbSlides.length}）`;
    document.getElementById("lb-prev").disabled = lbIndex <= 0;
    document.getElementById("lb-next").disabled = lbIndex >= lbSlides.length - 1;
  }

  function closeLightbox() {
    document.getElementById("slide-lightbox").classList.remove("open");
  }

  function renderSlidePanelHtml(qid, prefix) {
    const slides = getSlidesForQ(qid);
    if (slides.length === 0) return "";
    const curIdx = Math.min(slideIdxByQ[qid] || 0, slides.length - 1);
    const cur = slides[curIdx];

    return `
      <aside class="slide-panel" aria-label="對應講義投影片">
        <div class="slide-panel-head">
          <span class="badge badge-warn">🖼️ 對應講義投影片</span>
          <span style="font-size:0.84rem;font-weight:700;color:var(--ink-muted);">${cur.label}（${curIdx + 1}/${slides.length}）</span>
        </div>
        <div class="slide-img-wrap" id="${prefix}-slide-zoom" title="點擊放大檢視">
          <img src="${cur.file}" alt="${cur.label}" loading="lazy">
          <span class="slide-zoom-hint">🔍 點擊放大</span>
        </div>
        ${slides.length > 1 ? `
          <div class="slide-nav-row">
            <button type="button" class="btn btn-soft btn-sm" id="${prefix}-slide-prev" ${curIdx === 0 ? "disabled" : ""}>← 上一張</button>
            <span style="font-size:0.82rem;color:var(--ink-muted);font-weight:700;">共 ${slides.length} 頁重點</span>
            <button type="button" class="btn btn-soft btn-sm" id="${prefix}-slide-next" ${curIdx >= slides.length - 1 ? "disabled" : ""}>下一張 →</button>
          </div>
          <div class="slide-thumbs">
            ${slides.map((s, i) => `
              <button type="button" class="slide-thumb-btn ${i === curIdx ? "active" : ""}" data-${prefix}-thumb="${i}" title="${s.label}">
                <img src="${s.file}" alt="${s.label}" loading="lazy">
              </button>
            `).join("")}
          </div>
        ` : ""}
      </aside>
    `;
  }

  function bindSlidePanelEvents(root, qid, prefix, rerenderFn) {
    const slides = getSlidesForQ(qid);
    if (slides.length === 0) return;
    const curIdx = Math.min(slideIdxByQ[qid] || 0, slides.length - 1);

    const zoomEl = root.querySelector(`#${prefix}-slide-zoom`);
    if (zoomEl) zoomEl.addEventListener("click", () => openLightbox(slides, curIdx));

    const prevEl = root.querySelector(`#${prefix}-slide-prev`);
    if (prevEl) prevEl.addEventListener("click", () => {
      if (curIdx > 0) { slideIdxByQ[qid] = curIdx - 1; rerenderFn(); }
    });
    const nextEl = root.querySelector(`#${prefix}-slide-next`);
    if (nextEl) nextEl.addEventListener("click", () => {
      if (curIdx < slides.length - 1) { slideIdxByQ[qid] = curIdx + 1; rerenderFn(); }
    });
    root.querySelectorAll(`[data-${prefix}-thumb]`).forEach(btn => {
      btn.addEventListener("click", () => {
        slideIdxByQ[qid] = Number(btn.getAttribute(`data-${prefix}-thumb`));
        rerenderFn();
      });
    });
  }

  // ============================================================
  // 2. 逐題簡答練習模式（Practice Mode）
  // ============================================================
  let practiceFilterCh = "ALL";
  let practiceFilterType = "ALL";
  let practiceList = [...ALL_Q];
  let practiceIdx = 0;
  let practiceShowHint = false;
  let practiceRevealed = false;
  let practiceFeedbackMsg = "";

  function applyPracticeFilters(jumpToId) {
    practiceList = ALL_Q.filter(q => {
      const chOk =
        practiceFilterCh === "ALL" ||
        (practiceFilterCh === "BASE" ? (q.chapter !== "CH7" && q.chapter !== "CH8") : q.chapter === practiceFilterCh);
      const typeOk = practiceFilterType === "ALL" || q.type === practiceFilterType;
      return chOk && typeOk;
    });
    if (jumpToId) {
      const found = practiceList.findIndex(q => q.id === jumpToId);
      practiceIdx = found >= 0 ? found : 0;
    } else {
      practiceIdx = 0;
    }
    resetPracticeQuestionState();
    renderPracticeCard();
  }

  function resetPracticeQuestionState() {
    practiceShowHint = false;
    practiceRevealed = false;
    practiceFeedbackMsg = "";
  }

  function renderPracticeCard() {
    const container = document.getElementById("practice-card-container");
    const countLabel = document.getElementById("practice-counter");
    const progFill = document.getElementById("practice-progress-fill");

    if (practiceList.length === 0) {
      countLabel.textContent = "0 / 0";
      progFill.style.width = "0%";
      container.innerHTML = `<div class="note-card"><p>目前篩選條件下沒有題目，請切換章節或題型篩選。</p></div>`;
      return;
    }

    const q = practiceList[practiceIdx];
    countLabel.textContent = `第 ${practiceIdx + 1} / ${practiceList.length} 題（題號 ${q.id}）`;
    progFill.style.width = `${Math.round(((practiceIdx + 1) / practiceList.length) * 100)}%`;

    const isBookmarked = state.bookmarkedIds.includes(q.id);
    const isMastered = state.masteredIds.includes(q.id);
    const draft = state.drafts[q.id] || "";
    const hasSlides = getSlidesForQ(q.id).length > 0;
    const showingSlides = hasSlides && showPracticeSlides;

    container.innerHTML = `
      <div class="qa-split ${showingSlides ? "" : "no-slides"}">
      <div class="note-card hand-border" style="margin-bottom:0;">
        <div class="q-meta">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <span class="badge ${chapterBadgeClass(q.chapter)}">${q.chapterName}</span>
            <span class="badge badge-type">${TYPE_LABELS[q.type]}</span>
            ${isMastered ? `<span class="badge" style="background:var(--success-soft);color:var(--success);">✓ 已掌握</span>` : ""}
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${hasSlides ? `<button class="btn btn-sm btn-soft" id="btn-toggle-slides">${showPracticeSlides ? "🙈 隱藏講義圖" : "🖼️ 顯示講義圖"}</button>` : ""}
            <button class="btn btn-sm ${isBookmarked ? "btn-yellow" : "btn-soft"}" id="btn-bookmark-q">
              ${isBookmarked ? "⭐ 已標記不熟" : "☆ 標記不熟"}
            </button>
          </div>
        </div>

        <h3 class="q-title">${q.id}. ${q.title}</h3>
        <div class="q-prompt">${q.prompt}</div>
        ${q.code ? `<pre class="code-block"><code>${escapeHtml(q.code)}</code></pre>` : ""}

        <div style="margin:12px 0;">
          <label style="font-weight:700;display:block;margin-bottom:6px;font-size:0.92rem;">
            ✍️ 簡答／手寫作答區（可在此擬答或在紙上寫完，再展開對照關鍵字與標準答案）：
          </label>
          <textarea class="essay-pad" id="p-answer-pad" placeholder="寫下你的關鍵觀念、輸出結果、錯誤修正或 C++ 程式碼...">${escapeHtml(draft)}</textarea>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
          <button class="btn btn-primary" id="btn-reveal-ans">
            ${practiceRevealed ? "🙈 隱藏標準答案" : "👀 展開標準答案與評分重點"}
          </button>
          ${q.hint ? `<button class="btn btn-soft" id="btn-toggle-hint">💡 ${practiceShowHint ? "隱藏觀念提示" : "看觀念提示"}</button>` : ""}
          <button class="btn btn-yellow" id="btn-similar-direct">✨ 再出一題類似題</button>
        </div>

        ${practiceShowHint && q.hint ? `<div class="hint-box"><strong>💡 觀念提示：</strong>${q.hint}</div>` : ""}

        ${practiceRevealed ? `
          <div class="rubric-box">
            ${renderKeywordPills(draft, q.keywords)}
            <div style="font-weight:800;margin-bottom:6px;">📋 評分重點檢核（自我勾選）：</div>
            ${(q.rubric || []).map(r => `
              <label class="rubric-item">
                <input type="checkbox" style="margin-top:4px;transform:scale(1.2);">
                <span>${r}</span>
              </label>
            `).join("")}
            <div style="margin-top:12px;font-weight:800;">✅ 完整標準答案：</div>
            <pre class="code-block"><code>${escapeHtml(q.modelAnswer)}</code></pre>

            <div style="margin-top:14px;padding-top:12px;border-top:1.5px dashed rgba(183,121,31,0.4);">
              <div style="font-weight:800;font-size:0.9rem;margin-bottom:8px;">這題你的掌握程度是？（會自動同步進度與錯題本）</div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                <button class="btn btn-ch8 btn-sm" id="btn-self-ok">🎉 完全掌握</button>
                <button class="btn btn-yellow btn-sm" id="btn-self-mid">🤔 部分掌握（收進錯題本）</button>
                <button class="btn btn-danger btn-sm" id="btn-self-bad">📌 不會／漏重點（收進錯題本）</button>
              </div>
              ${practiceFeedbackMsg ? `<div style="margin-top:8px;font-weight:700;color:var(--accent-primary);font-size:0.9rem;">${practiceFeedbackMsg}</div>` : ""}
            </div>
          </div>
        ` : ""}

        <div style="display:flex;justify-content:space-between;gap:10px;margin-top:20px;padding-top:14px;border-top:1.5px dashed var(--card-border);">
          <button class="btn btn-soft" id="btn-prev-q" ${practiceIdx === 0 ? "disabled" : ""}>← 上一題</button>
          <button class="btn btn-soft" id="btn-rand-q">🎲 隨機抽題</button>
          <button class="btn btn-primary" id="btn-next-q" ${practiceIdx >= practiceList.length - 1 ? "disabled" : ""}>下一題 →</button>
        </div>
      </div>
      ${showingSlides ? renderSlidePanelHtml(q.id, "p") : ""}
      </div>
    `;

    // 事件綁定
    const toggleSlidesBtn = container.querySelector("#btn-toggle-slides");
    if (toggleSlidesBtn) {
      toggleSlidesBtn.addEventListener("click", () => {
        showPracticeSlides = !showPracticeSlides;
        renderPracticeCard();
      });
    }
    if (showingSlides) bindSlidePanelEvents(container, q.id, "p", renderPracticeCard);
    const pad = container.querySelector("#p-answer-pad");
    pad.addEventListener("input", e => {
      state.drafts[q.id] = e.target.value;
      saveState();
    });

    container.querySelector("#btn-bookmark-q").addEventListener("click", () => {
      toggleBookmark(q.id);
      renderPracticeCard();
    });

    container.querySelector("#btn-reveal-ans").addEventListener("click", () => {
      practiceRevealed = !practiceRevealed;
      renderPracticeCard();
    });

    const hintBtn = container.querySelector("#btn-toggle-hint");
    if (hintBtn) {
      hintBtn.addEventListener("click", () => {
        practiceShowHint = !practiceShowHint;
        renderPracticeCard();
      });
    }

    container.querySelector("#btn-similar-direct").addEventListener("click", () => openSimilarModal(q));

    if (practiceRevealed) {
      container.querySelector("#btn-self-ok").addEventListener("click", () => {
        markMastered(q.id);
        practiceFeedbackMsg = "✓ 已標記為「完全掌握」！";
        renderPracticeCard();
      });
      container.querySelector("#btn-self-mid").addEventListener("click", () => {
        addWrong(q.id);
        practiceFeedbackMsg = "📌 已收錄進「錯題本」，考前記得再看一次關鍵字！";
        renderPracticeCard();
      });
      container.querySelector("#btn-self-bad").addEventListener("click", () => {
        addWrong(q.id);
        if (!state.bookmarkedIds.includes(q.id)) toggleBookmark(q.id);
        practiceFeedbackMsg = "⭐ 已加入「錯題本」並標記不熟，建議點「✨ 再出一題類似題」強化！";
        renderPracticeCard();
      });
    }

    container.querySelector("#btn-prev-q").addEventListener("click", () => {
      if (practiceIdx > 0) { practiceIdx--; resetPracticeQuestionState(); renderPracticeCard(); }
    });
    container.querySelector("#btn-next-q").addEventListener("click", () => {
      if (practiceIdx < practiceList.length - 1) { practiceIdx++; resetPracticeQuestionState(); renderPracticeCard(); }
    });
    container.querySelector("#btn-rand-q").addEventListener("click", () => {
      if (practiceList.length > 1) {
        let next = practiceIdx;
        while (next === practiceIdx) next = Math.floor(Math.random() * practiceList.length);
        practiceIdx = next;
        resetPracticeQuestionState();
        renderPracticeCard();
      }
    });
  }

  function initPracticeFilters() {
    document.querySelectorAll("[data-filter-ch]").forEach(btn => {
      btn.addEventListener("click", () => {
        practiceFilterCh = btn.dataset.filterCh;
        document.querySelectorAll("[data-filter-ch]").forEach(b => b.classList.toggle("active", b === btn));
        applyPracticeFilters();
      });
    });
    document.querySelectorAll("[data-filter-type]").forEach(btn => {
      btn.addEventListener("click", () => {
        practiceFilterType = btn.dataset.filterType;
        document.querySelectorAll("[data-filter-type]").forEach(b => b.classList.toggle("active", b === btn));
        applyPracticeFilters();
      });
    });
  }

  // ============================================================
  // 3. 模擬全簡答期末筆試模式（Mock Exam Mode）
  // ============================================================
  let examSession = null; // { questions, answers, selfScores, currentIdx, remainingSec, timerId, submitted }

  function startMockExam(profile) {
    const ch7Pool = shuffle(ALL_Q.filter(q => q.chapter === "CH7"));
    const ch8Pool = shuffle(ALL_Q.filter(q => q.chapter === "CH8"));
    const basePool = shuffle(ALL_Q.filter(q => q.chapter !== "CH7" && q.chapter !== "CH8"));

    let picked = [];
    let minutes = 90;

    if (profile === "full") {
      minutes = 90;
      picked = [...ch7Pool.slice(0, 5), ...ch8Pool.slice(0, 5), ...basePool.slice(0, 5)];
    } else if (profile === "sprint") {
      minutes = 45;
      picked = [...ch7Pool.slice(0, 4), ...ch8Pool.slice(0, 3), ...basePool.slice(0, 3)];
    } else {
      minutes = 30;
      picked = [...ch7Pool.slice(0, 4), ...ch8Pool.slice(0, 4)];
    }

    // 依題型排序：觀念簡答 → 程式碼追蹤 → 除錯改錯 → 手寫程式（貼近紙本筆試）
    const order = { concept: 1, trace: 2, debug: 3, code: 4 };
    const finalPaper = picked.sort((a, b) => (order[a.type] || 9) - (order[b.type] || 9));

    if (examSession && examSession.timerId) clearInterval(examSession.timerId);

    examSession = {
      questions: finalPaper,
      answers: {},
      selfScores: {}, // q.id -> 1 | 0.5 | 0
      currentIdx: 0,
      remainingSec: minutes * 60,
      submitted: false,
      timerId: null
    };

    examSession.timerId = setInterval(() => {
      if (!examSession || examSession.submitted) return;
      examSession.remainingSec--;
      updateExamTimerUI();
      if (examSession.remainingSec <= 0) {
        submitMockExam(true);
      }
    }, 1000);

    renderExamView();
  }

  function formatTime(sec) {
    const s = Math.max(0, sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function updateExamTimerUI() {
    const el = document.getElementById("exam-timer-display");
    if (!el || !examSession) return;
    el.textContent = formatTime(examSession.remainingSec);
    el.classList.toggle("urgent", examSession.remainingSec <= 300);
  }

  function submitMockExam(autoByTimeout) {
    if (!examSession || examSession.submitted) return;
    if (examSession.timerId) clearInterval(examSession.timerId);
    examSession.submitted = true;
    examSession.currentIdx = 0;
    if (autoByTimeout) alert("時間到！已停止計時，現在請逐題展開標準答案進行自評計分。");
    renderExamView();
  }

  function setExamSelfScore(q, score) {
    examSession.selfScores[q.id] = score;
    if (score === 1) markMastered(q.id);
    else addWrong(q.id);
    renderExamView();
  }

  function renderExamView() {
    const root = document.getElementById("exam-container");

    if (!examSession) {
      root.innerHTML = `
        <div class="note-card hand-border">
          <span class="badge badge-ch7">全簡答模擬期末筆試</span>
          <h2 style="margin:8px 0 6px;">📝 選擇模擬考卷（100% 簡答／追蹤／除錯／手寫程式）</h2>
          <p style="color:var(--ink-muted);margin-bottom:16px;">
            完全比照實體手寫筆試：全程無選擇題可猜，作答期間專心擬答，交卷後自動展開各題「必寫關鍵字命中檢核＋評分重點＋標準答案」供逐題自評計分，未滿分題目會自動收錄至錯題本！
          </p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;">
            <div class="note-card" style="margin:0;">
              <span class="badge badge-ch7">推薦完整演練</span>
              <h3 style="margin:8px 0 4px;">完整期末筆試卷</h3>
              <p style="font-size:0.88rem;color:var(--ink-muted);">90 分鐘｜15 題全簡答（CH7 5題 + CH8 5題 + 基礎 5題）</p>
              <button class="btn btn-primary" style="width:100%;" id="btn-start-full">開始 90 分鐘模擬考</button>
            </div>
            <div class="note-card" style="margin:0;">
              <span class="badge badge-ch8">考前快速衝刺</span>
              <h3 style="margin:8px 0 4px;">精簡衝刺卷</h3>
              <p style="font-size:0.88rem;color:var(--ink-muted);">45 分鐘｜10 題全簡答（70% CH7–8 + 30% 基礎）</p>
              <button class="btn btn-ch8" style="width:100%;" id="btn-start-sprint">開始 45 分鐘衝刺</button>
            </div>
            <div class="note-card" style="margin:0;">
              <span class="badge badge-warn">高權重特訓</span>
              <h3 style="margin:8px 0 4px;">CH7 & CH8 專屬特訓</h3>
              <p style="font-size:0.88rem;color:var(--ink-muted);">30 分鐘｜8 題全集中多型、組合與介面簡答</p>
              <button class="btn btn-ch7" style="width:100%;" id="btn-start-ch78">開始 CH7–8 特訓</button>
            </div>
          </div>
        </div>
      `;
      root.querySelector("#btn-start-full").addEventListener("click", () => startMockExam("full"));
      root.querySelector("#btn-start-sprint").addEventListener("click", () => startMockExam("sprint"));
      root.querySelector("#btn-start-ch78").addEventListener("click", () => startMockExam("ch78"));
      return;
    }

    const qs = examSession.questions;
    const q = qs[examSession.currentIdx];

    // 交卷後的即時自評總分卡
    let reportHtml = "";
    if (examSession.submitted) {
      const gradedCount = Object.keys(examSession.selfScores).length;
      const earned = Object.values(examSession.selfScores).reduce((a, b) => a + b, 0);
      const pct = qs.length ? Math.round((earned / qs.length) * 100) : 0;

      const byCh = { CH7: [0, 0], CH8: [0, 0], BASE: [0, 0] };
      qs.forEach(x => {
        const key = (x.chapter === "CH7" || x.chapter === "CH8") ? x.chapter : "BASE";
        byCh[key][1]++;
        if (examSession.selfScores[x.id] !== undefined) byCh[key][0] += examSession.selfScores[x.id];
      });

      reportHtml = `
        <div class="note-card hand-border" style="background:#fffdf4;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <span class="badge badge-ch8">對照自評模式（已評 ${gradedCount} / ${qs.length} 題）</span>
              <h2 style="margin:6px 0 4px;">📊 目前自評總分：${pct} 分（${earned} / ${qs.length} 題）</h2>
              <p style="margin:0;font-size:0.9rem;color:var(--ink-muted);">
                CH7 多型：${byCh.CH7[0]}/${byCh.CH7[1]}　｜　CH8 組合與介面：${byCh.CH8[0]}/${byCh.CH8[1]}　｜　CH1–6 基礎：${byCh.BASE[0]}/${byCh.BASE[1]}
              </p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-yellow btn-sm" id="btn-go-mistakes">📒 查看錯題本</button>
              <button class="btn btn-soft btn-sm" id="btn-exit-exam">↺ 再考一回</button>
            </div>
          </div>
        </div>
      `;
    }

    const dotsHtml = qs.map((item, idx) => {
      let cls = "q-dot";
      if (idx === examSession.currentIdx) cls += " current";
      else if (examSession.submitted) {
        const sc = examSession.selfScores[item.id];
        if (sc === 1) cls += " graded-ok";
        else if (sc === 0.5 || sc === 0) cls += " graded-bad";
      } else {
        if ((examSession.answers[item.id] || "").trim().length > 0) cls += " answered";
      }
      return `<button type="button" class="${cls}" data-exam-idx="${idx}">${idx + 1}</button>`;
    }).join("");

    const curAns = examSession.answers[q.id] || "";
    const curScore = examSession.selfScores[q.id];

    root.innerHTML = `
      <div class="exam-bar">
        <div>
          <strong>⏱️ ${examSession.submitted ? "模擬考對照自評中" : "全簡答模擬筆試進行中"}</strong>
          <span style="opacity:0.8;font-size:0.88rem;margin-left:8px;">第 ${examSession.currentIdx + 1} / ${qs.length} 題</span>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <span class="timer-display" id="exam-timer-display">${formatTime(examSession.remainingSec)}</span>
          ${!examSession.submitted
            ? `<button class="btn btn-yellow btn-sm" id="btn-submit-exam">📬 交卷對照標準答案</button>`
            : `<button class="btn btn-soft btn-sm" id="btn-exit-exam-top">返回選單</button>`
          }
        </div>
      </div>

      ${reportHtml}

      <div class="exam-nav-grid">${dotsHtml}</div>

      <div class="qa-split ${examSession.submitted && getSlidesForQ(q.id).length > 0 ? "" : "no-slides"}">
      <div class="note-card hand-border" style="margin-bottom:0;">
        <div class="q-meta">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <span class="badge ${chapterBadgeClass(q.chapter)}">${q.chapterName}</span>
            <span class="badge badge-type">${TYPE_LABELS[q.type]}</span>
          </div>
          <span style="font-size:0.84rem;color:var(--ink-muted);">題庫編號 ${q.id}</span>
        </div>

        <h3 class="q-title">第 ${examSession.currentIdx + 1} 題：${q.title}</h3>
        <div class="q-prompt">${q.prompt}</div>
        ${q.code ? `<pre class="code-block"><code>${escapeHtml(q.code)}</code></pre>` : ""}

        <label style="font-weight:700;display:block;margin-bottom:6px;font-size:0.9rem;">
          ${examSession.submitted ? "📝 你的作答內容：" : "✍️ 請在此作答（或寫在紙上）："}
        </label>
        <textarea class="essay-pad" id="exam-answer-input" ${examSession.submitted ? "readonly" : ""} placeholder="輸入你的簡答、輸出預測或 C++ 程式碼...">${escapeHtml(curAns)}</textarea>

        ${examSession.submitted ? `
          <div class="rubric-box">
            ${renderKeywordPills(curAns, q.keywords)}
            <div style="font-weight:800;margin-bottom:6px;">📋 評分重點檢核：</div>
            ${(q.rubric || []).map(r => `<div class="rubric-item"><span>✔</span><span>${r}</span></div>`).join("")}
            <div style="font-weight:800;margin-top:10px;">✅ 完整標準答案：</div>
            <pre class="code-block"><code>${escapeHtml(q.modelAnswer)}</code></pre>

            <div style="margin-top:14px;padding-top:10px;border-top:1.5px dashed rgba(183,121,31,0.4);">
              <div style="font-weight:800;margin-bottom:8px;">請為本題自評給分（半對或不會將自動加入錯題本）：</div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                <button class="btn ${curScore === 1 ? "btn-ch8" : "btn-soft"} btn-sm" id="btn-grade-full">🎉 全對（100%）</button>
                <button class="btn ${curScore === 0.5 ? "btn-yellow" : "btn-soft"} btn-sm" id="btn-grade-half">🤔 部分掌握（50%）</button>
                <button class="btn ${curScore === 0 ? "btn-danger" : "btn-soft"} btn-sm" id="btn-grade-zero">❌ 不會／答錯（0%）</button>
              </div>
            </div>
          </div>
        ` : ""}

        <div style="display:flex;justify-content:space-between;margin-top:18px;padding-top:14px;border-top:1.5px dashed var(--card-border);">
          <button class="btn btn-soft" id="btn-exam-prev" ${examSession.currentIdx === 0 ? "disabled" : ""}>← 上一題</button>
          <button class="btn btn-primary" id="btn-exam-next" ${examSession.currentIdx >= qs.length - 1 ? "disabled" : ""}>下一題 →</button>
        </div>
      </div>
      ${examSession.submitted ? renderSlidePanelHtml(q.id, "ex") : ""}
      </div>
    `;

    updateExamTimerUI();
    if (examSession.submitted) bindSlidePanelEvents(root, q.id, "ex", renderExamView);

    root.querySelectorAll("[data-exam-idx]").forEach(b => {
      b.addEventListener("click", () => {
        examSession.currentIdx = Number(b.dataset.examIdx);
        renderExamView();
      });
    });

    root.querySelector("#btn-exam-prev").addEventListener("click", () => {
      if (examSession.currentIdx > 0) { examSession.currentIdx--; renderExamView(); }
    });
    root.querySelector("#btn-exam-next").addEventListener("click", () => {
      if (examSession.currentIdx < qs.length - 1) { examSession.currentIdx++; renderExamView(); }
    });

    const inp = root.querySelector("#exam-answer-input");
    if (inp && !examSession.submitted) {
      inp.addEventListener("input", e => { examSession.answers[q.id] = e.target.value; });
    }

    const subBtn = root.querySelector("#btn-submit-exam");
    if (subBtn) {
      subBtn.addEventListener("click", () => {
        if (confirm("確定要現在交卷並展開標準答案進行自評嗎？")) submitMockExam(false);
      });
    }

    const exitBtns = [root.querySelector("#btn-exit-exam"), root.querySelector("#btn-exit-exam-top")].filter(Boolean);
    exitBtns.forEach(b => b.addEventListener("click", () => {
      if (examSession && examSession.timerId) clearInterval(examSession.timerId);
      examSession = null;
      renderExamView();
    }));

    const goMis = root.querySelector("#btn-go-mistakes");
    if (goMis) goMis.addEventListener("click", () => switchTab("mistakes"));

    if (examSession.submitted) {
      root.querySelector("#btn-grade-full").addEventListener("click", () => setExamSelfScore(q, 1));
      root.querySelector("#btn-grade-half").addEventListener("click", () => setExamSelfScore(q, 0.5));
      root.querySelector("#btn-grade-zero").addEventListener("click", () => setExamSelfScore(q, 0));
    }
  }

  // ============================================================
  // 4. 錯題本與弱點篩選 + 全簡答類似題出題 + 匯出筆記
  // ============================================================
  let mistakeFilter = "ALL";

  function renderMistakeBook() {
    const listRoot = document.getElementById("mistakes-list");
    const summaryRoot = document.getElementById("mistakes-summary");

    const unionIds = getMistakeUnionIds();
    const allItems = unionIds.map(id => ALL_Q.find(q => q.id === id)).filter(Boolean);

    const ch7Cnt = allItems.filter(q => q.chapter === "CH7").length;
    const ch8Cnt = allItems.filter(q => q.chapter === "CH8").length;
    const baseCnt = allItems.filter(q => q.chapter !== "CH7" && q.chapter !== "CH8").length;

    summaryRoot.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <span class="stat-pill">總收錄 <strong>${allItems.length}</strong> 題</span>
          <span class="badge badge-ch7">CH7 多型弱點：${ch7Cnt} 題</span>
          <span class="badge badge-ch8">CH8 組合與介面弱點：${ch8Cnt} 題</span>
          <span class="badge badge-base">CH1–6 基礎弱點：${baseCnt} 題</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button class="btn btn-primary btn-sm" id="btn-export-md" ${allItems.length === 0 ? "disabled" : ""}>📥 匯出錯題筆記 (.md)</button>
          <button class="btn btn-soft btn-sm" id="btn-print-mistakes" ${allItems.length === 0 ? "disabled" : ""}>🖨️ 列印 / 存成 PDF</button>
          <button class="btn btn-danger btn-sm" id="btn-clear-mistakes" ${allItems.length === 0 ? "disabled" : ""}>🗑️ 清空錯題本</button>
        </div>
      </div>
    `;

    summaryRoot.querySelector("#btn-export-md").addEventListener("click", () => exportMistakesMarkdown(allItems));
    summaryRoot.querySelector("#btn-print-mistakes").addEventListener("click", () => window.print());
    summaryRoot.querySelector("#btn-clear-mistakes").addEventListener("click", () => {
      if (confirm("確定要清空所有錯題與「不熟」標記嗎？")) {
        state.wrongIds = [];
        state.bookmarkedIds = [];
        saveState();
        renderMistakeBook();
      }
    });

    const filtered = allItems.filter(q => {
      if (mistakeFilter === "WRONG") return state.wrongIds.includes(q.id);
      if (mistakeFilter === "BOOKMARK") return state.bookmarkedIds.includes(q.id);
      if (mistakeFilter === "CH7") return q.chapter === "CH7";
      if (mistakeFilter === "CH8") return q.chapter === "CH8";
      if (mistakeFilter === "BASE") return q.chapter !== "CH7" && q.chapter !== "CH8";
      return true;
    });

    if (filtered.length === 0) {
      listRoot.innerHTML = `
        <div class="note-card" style="text-align:center;padding:34px 20px;">
          <div style="font-size:2rem;margin-bottom:8px;">📒</div>
          <h3 style="margin:0 0 6px;">目前這個分類還沒有待加強的題目！</h3>
          <p style="color:var(--ink-muted);margin:0;">在「逐題練習」或「模擬期末筆試」中自評「部分掌握／不會」或點擊「☆ 標記不熟」的簡答題，都會自動保存在這裡（使用 localStorage 儲存）。</p>
        </div>
      `;
      return;
    }

    listRoot.innerHTML = filtered.map(q => {
      const isW = state.wrongIds.includes(q.id);
      const isB = state.bookmarkedIds.includes(q.id);
      return `
        <div class="note-card">
          <div class="q-meta">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <span class="badge ${chapterBadgeClass(q.chapter)}">${q.chapterName}</span>
              <span class="badge badge-type">${TYPE_LABELS[q.type]}</span>
              ${isW ? `<span class="badge" style="background:var(--danger-soft);color:var(--danger);">待加強</span>` : ""}
              ${isB ? `<span class="badge badge-warn">⭐ 標記不熟</span>` : ""}
            </div>
            <span style="font-size:0.84rem;color:var(--ink-muted);">${q.id}</span>
          </div>
          <h3 class="q-title" style="margin-top:4px;">${q.title}</h3>
          <div style="font-size:0.93rem;color:var(--ink-muted);margin-bottom:10px;">${q.prompt}</div>
          <details style="margin-bottom:12px;">
            <summary style="cursor:pointer;font-weight:700;color:var(--accent-primary);">📖 展開評分重點與標準答案</summary>
            <div style="margin-top:8px;padding:10px 12px;background:var(--bg-paper);border-radius:8px;font-size:0.92rem;">
              <div style="margin-bottom:6px;"><strong>必寫關鍵字：</strong>${(q.keywords || []).map(k => `<code>${escapeHtml(k)}</code>`).join(" ")}</div>
              <pre class="code-block"><code>${escapeHtml(q.modelAnswer)}</code></pre>
            </div>
          </details>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button class="btn btn-yellow btn-sm" data-sim-id="${q.id}">✨ 針對此題再出一題類似題</button>
            ${getSlidesForQ(q.id).length > 0 ? `<button class="btn btn-soft btn-sm" data-slide-id="${q.id}">🖼️ 看講義投影片</button>` : ""}
            <button class="btn btn-soft btn-sm" data-jump-id="${q.id}">🔁 回到練習模式重寫</button>
            <button class="btn btn-soft btn-sm" data-rm-id="${q.id}">✓ 已弄懂，移出錯題本</button>
          </div>
        </div>
      `;
    }).join("");

    listRoot.querySelectorAll("[data-sim-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const q = ALL_Q.find(x => x.id === btn.dataset.simId);
        if (q) openSimilarModal(q);
      });
    });
    listRoot.querySelectorAll("[data-slide-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        openLightbox(getSlidesForQ(btn.dataset.slideId), 0);
      });
    });
    listRoot.querySelectorAll("[data-jump-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        practiceFilterCh = "ALL";
        practiceFilterType = "ALL";
        document.querySelectorAll("[data-filter-ch]").forEach(b => b.classList.toggle("active", b.dataset.filterCh === "ALL"));
        document.querySelectorAll("[data-filter-type]").forEach(b => b.classList.toggle("active", b.dataset.filterType === "ALL"));
        applyPracticeFilters(btn.dataset.jumpId);
        switchTab("practice");
      });
    });
    listRoot.querySelectorAll("[data-rm-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        removeFromMistakeBook(btn.dataset.rmId);
        renderMistakeBook();
      });
    });
  }

  function exportMistakesMarkdown(items) {
    const lines = [
      `# OOP 期末考「全簡答」錯題與不熟觀念筆記`,
      `> 匯出時間：${new Date().toLocaleString("zh-TW")}｜共 ${items.length} 題`,
      ""
    ];
    items.forEach((q, idx) => {
      lines.push(`## ${idx + 1}. [${q.chapterName}｜${TYPE_LABELS[q.type]}] ${q.title} (${q.id})`);
      lines.push("");
      lines.push(q.prompt.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, ""));
      if (q.code) {
        lines.push("");
        lines.push("```cpp");
        lines.push(q.code);
        lines.push("```");
      }
      lines.push("");
      if (q.keywords && q.keywords.length) {
        lines.push(`- **必寫關鍵字**：${q.keywords.map(k => "`" + k + "`").join("、")}`);
      }
      if (q.rubric && q.rubric.length) {
        lines.push("- **評分重點**：");
        q.rubric.forEach(r => lines.push(`  - ${r}`));
      }
      lines.push("");
      lines.push("### 標準答案");
      lines.push("```text");
      lines.push(q.modelAnswer);
      lines.push("```");
      lines.push("");
      lines.push("---");
      lines.push("");
    });

    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "OOP期末考簡答錯題筆記.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // ---------------- 全簡答類似題特訓彈跳視窗 ----------------
  let similarCursor = {};

  function openSimilarModal(sourceQ) {
    const modal = document.getElementById("similar-modal");
    const content = document.getElementById("similar-modal-content");
    const pool = DATA.similarBank[sourceQ.conceptTag] || [];

    if (pool.length === 0) {
      alert("此觀念暫無更多類似題！");
      return;
    }

    const curIdx = (similarCursor[sourceQ.conceptTag] || 0) % pool.length;
    similarCursor[sourceQ.conceptTag] = curIdx + 1;
    const simQ = pool[curIdx];

    let draft = "";
    let revealed = false;

    function drawModal() {
      content.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
          <span class="badge ${chapterBadgeClass(simQ.chapter)}">針對「${sourceQ.id}」的簡答類似題特訓</span>
          <button class="btn btn-soft btn-sm" id="btn-close-sim">✕ 關閉</button>
        </div>
        <h3 class="q-title">${simQ.title}</h3>
        <div class="q-prompt">${simQ.prompt}</div>
        ${simQ.code ? `<pre class="code-block"><code>${escapeHtml(simQ.code)}</code></pre>` : ""}

        <textarea class="essay-pad" id="sim-answer-pad" style="min-height:110px;margin-bottom:12px;" placeholder="在這裡試寫簡答或輸出結果...">${escapeHtml(draft)}</textarea>

        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-primary" id="btn-sim-reveal">${revealed ? "隱藏標準答案" : "👀 展開標準答案"}</button>
          ${pool.length > 1 ? `<button class="btn btn-yellow" id="btn-sim-another">🎲 再換一題類似題</button>` : ""}
          <button class="btn btn-soft" id="btn-sim-close2">完成返回</button>
        </div>

        ${revealed ? `
          <div class="rubric-box">
            ${renderKeywordPills(draft, simQ.keywords)}
            <div style="font-weight:800;margin-bottom:6px;">✅ 標準答案：</div>
            <pre class="code-block"><code>${escapeHtml(simQ.modelAnswer)}</code></pre>
          </div>
        ` : ""}
      `;

      content.querySelector("#sim-answer-pad").addEventListener("input", e => { draft = e.target.value; });
      content.querySelector("#btn-close-sim").addEventListener("click", closeSimilarModal);
      content.querySelector("#btn-sim-close2").addEventListener("click", closeSimilarModal);
      const another = content.querySelector("#btn-sim-another");
      if (another) another.addEventListener("click", () => openSimilarModal(sourceQ));
      content.querySelector("#btn-sim-reveal").addEventListener("click", () => {
        revealed = !revealed;
        drawModal();
      });
    }

    drawModal();
    modal.classList.add("open");
  }

  function closeSimilarModal() {
    document.getElementById("similar-modal").classList.remove("open");
  }

  // ---------------- 初始化 ----------------
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".nav-tab").forEach(btn => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.querySelectorAll("[data-mistake-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        mistakeFilter = btn.dataset.mistakeFilter;
        document.querySelectorAll("[data-mistake-filter]").forEach(b => b.classList.toggle("active", b === btn));
        renderMistakeBook();
      });
    });

    document.getElementById("similar-modal").addEventListener("click", e => {
      if (e.target.id === "similar-modal") closeSimilarModal();
    });

    // Lightbox 放大檢視事件
    document.getElementById("lb-close").addEventListener("click", closeLightbox);
    document.getElementById("lb-prev").addEventListener("click", () => {
      if (lbIndex > 0) { lbIndex--; updateLightboxUI(); }
    });
    document.getElementById("lb-next").addEventListener("click", () => {
      if (lbIndex < lbSlides.length - 1) { lbIndex++; updateLightboxUI(); }
    });
    document.getElementById("slide-lightbox").addEventListener("click", e => {
      if (e.target.id === "slide-lightbox") closeLightbox();
    });
    document.addEventListener("keydown", e => {
      const lb = document.getElementById("slide-lightbox");
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft" && lbIndex > 0) { lbIndex--; updateLightboxUI(); }
      else if (e.key === "ArrowRight" && lbIndex < lbSlides.length - 1) { lbIndex++; updateLightboxUI(); }
    });

    renderCheatSheets();
    window.OOP_ANIMATIONS.init(
      document.getElementById("lab-selector"),
      document.getElementById("lab-stage")
    );
    initPracticeFilters();
    applyPracticeFilters();
    renderExamView();
    updateHeaderStats();
  });
})();
