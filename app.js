// ============================================================
// OOP 期末考筆試複習網頁 — 主程式邏輯
// ============================================================

(function () {
  const STORAGE_KEY = "oop_final_review_state_v1";
  const DATA = window.OOP_DATA;
  const ALL_Q = DATA.questions;

  const TYPE_LABELS = {
    mcq: "單選觀念題",
    multi: "多選觀念題",
    trace: "程式碼追蹤",
    debug: "除錯與改錯",
    essay: "手寫／申論題"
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
          history: parsed.history || {}
        };
      }
    } catch (e) { /* ignore */ }
    return { wrongIds: [], bookmarkedIds: [], masteredIds: [], history: {} };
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

  function isCorrectAnswer(q, selected) {
    if (q.type === "multi") {
      if (!Array.isArray(selected) || selected.length !== q.answer.length) return false;
      const a = [...selected].sort((x, y) => x - y);
      const b = [...q.answer].sort((x, y) => x - y);
      return a.every((v, i) => v === b[i]);
    }
    return selected === q.answer;
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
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

  let activeTab = "cheatsheet";

  function switchTab(tabId) {
    activeTab = tabId;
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

  // ============================================================
  // 2. 逐題練習模式（Practice Mode）
  // ============================================================
  let practiceFilterCh = "ALL";
  let practiceFilterType = "ALL";
  let practiceList = [...ALL_Q];
  let practiceIdx = 0;
  let practiceSelected = null; // number or array
  let practiceSubmitted = false;
  let practiceShowHint = false;
  let practiceEssayRevealed = false;
  let practiceEssayDraft = "";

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
    const q = practiceList[practiceIdx];
    practiceSelected = q && q.type === "multi" ? [] : null;
    practiceSubmitted = false;
    practiceShowHint = false;
    practiceEssayRevealed = false;
    practiceEssayDraft = "";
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

    let bodyHtml = "";

    if (q.type === "essay") {
      bodyHtml = `
        <div style="margin:12px 0;">
          <label style="font-weight:700;display:block;margin-bottom:6px;">✍️ 手寫作答練習區（可在此擬答或寫虛擬碼，再展開對照標準答案）：</label>
          <textarea class="essay-pad" id="p-essay-pad" placeholder="在此輸入你的簡答或 C++ 程式碼...">${escapeHtml(practiceEssayDraft)}</textarea>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px;">
          <button class="btn btn-primary" id="btn-reveal-essay">${practiceEssayRevealed ? "隱藏標準答案" : "👀 展開標準答案與評分重點"}</button>
          <button class="btn btn-soft" id="btn-similar-direct">✨ 再練一題類似觀念題</button>
        </div>
        ${practiceEssayRevealed ? `
          <div class="rubric-box">
            <div style="font-weight:800;margin-bottom:8px;">📋 筆試評分重點檢核（自我勾選）：</div>
            ${q.rubric.map((r, i) => `
              <label class="rubric-item">
                <input type="checkbox" style="margin-top:4px;transform:scale(1.2);">
                <span>${r}</span>
              </label>
            `).join("")}
            <div style="margin-top:12px;font-weight:800;">✅ 完整標準答案：</div>
            <pre class="code-block"><code>${escapeHtml(q.modelAnswer)}</code></pre>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">
              <button class="btn btn-ch8 btn-sm" id="btn-self-ok">🎉 完全掌握</button>
              <button class="btn btn-yellow btn-sm" id="btn-self-mid">🤔 部分掌握（收入錯題本）</button>
              <button class="btn btn-danger btn-sm" id="btn-self-bad">📌 需要再練（收入錯題本）</button>
            </div>
          </div>
        ` : ""}
      `;
    } else {
      const multiNote = q.type === "multi" ? `<div style="font-size:0.85rem;color:var(--accent-primary);font-weight:700;margin-bottom:6px;">※ 本題為多選題，可複選多個選項後點擊「核對答案」</div>` : "";
      bodyHtml = `
        ${multiNote}
        <div class="options-list">
          ${q.options.map((opt, idx) => {
            let cls = "option-btn";
            const isSel = q.type === "multi"
              ? (Array.isArray(practiceSelected) && practiceSelected.includes(idx))
              : practiceSelected === idx;
            if (!practiceSubmitted && isSel) cls += " selected";
            if (practiceSubmitted) {
              const isRightOpt = q.type === "multi" ? q.answer.includes(idx) : q.answer === idx;
              if (isRightOpt) cls += " correct";
              else if (isSel) cls += " wrong";
            }
            return `<button type="button" class="${cls}" data-opt="${idx}" ${practiceSubmitted ? "disabled" : ""}><span>${escapeHtml(opt)}</span></button>`;
          }).join("")}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
          ${!practiceSubmitted
            ? `<button class="btn btn-primary" id="btn-check-ans">✓ 核對答案</button>`
            : `<button class="btn btn-soft" id="btn-retry-q">↺ 重做本題</button>
               <button class="btn btn-yellow" id="btn-similar-direct">✨ 再出一題類似題</button>`
          }
          ${q.hint ? `<button class="btn btn-soft" id="btn-toggle-hint">💡 ${practiceShowHint ? "隱藏觀念提示" : "看觀念提示"}</button>` : ""}
        </div>
        ${practiceShowHint && q.hint ? `<div class="hint-box"><strong>💡 觀念提示：</strong>${q.hint}</div>` : ""}
        ${practiceSubmitted ? (() => {
          const ok = isCorrectAnswer(q, practiceSelected);
          return `
            <div class="explain-box ${ok ? "" : "wrong-tone"}">
              <div style="font-weight:800;font-size:1rem;margin-bottom:6px;">
                ${ok ? "🎉 答對了！觀念非常紮實！" : "❌ 答錯了，已自動收錄進「錯題本」方便考前複習！"}
              </div>
              <div><strong>詳解：</strong>${q.explanation}</div>
            </div>
          `;
        })() : ""}
      `;
    }

    container.innerHTML = `
      <div class="note-card hand-border">
        <div class="q-meta">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <span class="badge ${chapterBadgeClass(q.chapter)}">${q.chapterName}</span>
            <span class="badge badge-type">${TYPE_LABELS[q.type]}</span>
            ${isMastered ? `<span class="badge" style="background:var(--success-soft);color:var(--success);">✓ 已掌握</span>` : ""}
          </div>
          <button class="btn btn-sm ${isBookmarked ? "btn-yellow" : "btn-soft"}" id="btn-bookmark-q">
            ${isBookmarked ? "⭐ 已標記不熟" : "☆ 標記不熟"}
          </button>
        </div>

        <h3 class="q-title">${q.id}. ${q.title}</h3>
        <div class="q-prompt">${q.prompt}</div>
        ${q.code ? `<pre class="code-block"><code>${escapeHtml(q.code)}</code></pre>` : ""}
        ${bodyHtml}

        <div style="display:flex;justify-content:space-between;gap:10px;margin-top:20px;padding-top:14px;border-top:1.5px dashed var(--card-border);">
          <button class="btn btn-soft" id="btn-prev-q" ${practiceIdx === 0 ? "disabled" : ""}>← 上一題</button>
          <button class="btn btn-soft" id="btn-rand-q">🎲 隨機跳題</button>
          <button class="btn btn-primary" id="btn-next-q" ${practiceIdx >= practiceList.length - 1 ? "disabled" : ""}>下一題 →</button>
        </div>
      </div>
    `;

    // 事件綁定
    container.querySelector("#btn-bookmark-q").addEventListener("click", () => {
      toggleBookmark(q.id);
      renderPracticeCard();
    });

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

    if (q.type === "essay") {
      const pad = container.querySelector("#p-essay-pad");
      pad.addEventListener("input", e => { practiceEssayDraft = e.target.value; });
      container.querySelector("#btn-reveal-essay").addEventListener("click", () => {
        practiceEssayRevealed = !practiceEssayRevealed;
        renderPracticeCard();
      });
      const simBtn = container.querySelector("#btn-similar-direct");
      if (simBtn) simBtn.addEventListener("click", () => openSimilarModal(q));

      if (practiceEssayRevealed) {
        container.querySelector("#btn-self-ok").addEventListener("click", () => {
          markMastered(q.id);
          renderPracticeCard();
        });
        container.querySelector("#btn-self-mid").addEventListener("click", () => {
          addWrong(q.id);
          renderPracticeCard();
        });
        container.querySelector("#btn-self-bad").addEventListener("click", () => {
          addWrong(q.id);
          if (!state.bookmarkedIds.includes(q.id)) toggleBookmark(q.id);
          renderPracticeCard();
        });
      }
    } else {
      container.querySelectorAll(".option-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.opt);
          if (q.type === "multi") {
            if (!Array.isArray(practiceSelected)) practiceSelected = [];
            if (practiceSelected.includes(idx)) practiceSelected = practiceSelected.filter(x => x !== idx);
            else practiceSelected.push(idx);
          } else {
            practiceSelected = idx;
          }
          renderPracticeCard();
        });
      });

      const checkBtn = container.querySelector("#btn-check-ans");
      if (checkBtn) {
        checkBtn.addEventListener("click", () => {
          if (q.type === "multi" && (!practiceSelected || practiceSelected.length === 0)) {
            alert("請至少選擇一個選項再核對答案！");
            return;
          }
          if (q.type !== "multi" && practiceSelected === null) {
            alert("請先選擇一個選項再核對答案！");
            return;
          }
          practiceSubmitted = true;
          if (isCorrectAnswer(q, practiceSelected)) markMastered(q.id);
          else addWrong(q.id);
          renderPracticeCard();
        });
      }

      const retryBtn = container.querySelector("#btn-retry-q");
      if (retryBtn) retryBtn.addEventListener("click", () => { resetPracticeQuestionState(); renderPracticeCard(); });

      const simBtn = container.querySelector("#btn-similar-direct");
      if (simBtn) simBtn.addEventListener("click", () => openSimilarModal(q));

      const hintBtn = container.querySelector("#btn-toggle-hint");
      if (hintBtn) hintBtn.addEventListener("click", () => { practiceShowHint = !practiceShowHint; renderPracticeCard(); });
    }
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
  // 3. 模擬期末筆試模式（Mock Exam Mode）
  // ============================================================
  let examSession = null; // { questions, answers, currentIdx, remainingSec, timerId, graded, essayScores }

  function startMockExam(profile) {
    const ch7Pool = shuffle(ALL_Q.filter(q => q.chapter === "CH7"));
    const ch8Pool = shuffle(ALL_Q.filter(q => q.chapter === "CH8"));
    const basePool = shuffle(ALL_Q.filter(q => q.chapter !== "CH7" && q.chapter !== "CH8"));

    let picked = [];
    let minutes = 90;

    if (profile === "full") {
      minutes = 90;
      picked = [...ch7Pool.slice(0, 7), ...ch8Pool.slice(0, 7), ...basePool.slice(0, 6)];
    } else if (profile === "sprint") {
      minutes = 45;
      picked = [...ch7Pool.slice(0, 4), ...ch8Pool.slice(0, 4), ...basePool.slice(0, 4)];
    } else {
      minutes = 30;
      picked = [...ch7Pool.slice(0, 5), ...ch8Pool.slice(0, 5)];
    }

    // 把手寫申論題排在試卷最後，貼近真實紙本筆試體驗
    const objQs = shuffle(picked.filter(q => q.type !== "essay"));
    const essayQs = shuffle(picked.filter(q => q.type === "essay"));
    const finalPaper = [...objQs, ...essayQs];

    if (examSession && examSession.timerId) clearInterval(examSession.timerId);

    examSession = {
      questions: finalPaper,
      answers: {},       // q.id -> number | number[] | string
      essaySelf: {},     // q.id -> 'full' | 'half' | 'zero'
      currentIdx: 0,
      remainingSec: minutes * 60,
      graded: false,
      timerId: null
    };

    examSession.timerId = setInterval(() => {
      if (!examSession || examSession.graded) return;
      examSession.remainingSec--;
      updateExamTimerUI();
      if (examSession.remainingSec <= 0) {
        gradeMockExam(true);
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

  function gradeMockExam(autoByTimeout) {
    if (!examSession || examSession.graded) return;
    if (examSession.timerId) clearInterval(examSession.timerId);
    examSession.graded = true;

    // 將答錯的客觀題自動加入錯題本
    examSession.questions.forEach(q => {
      if (q.type !== "essay") {
        const ans = examSession.answers[q.id];
        if (isCorrectAnswer(q, ans)) markMastered(q.id);
        else addWrong(q.id);
      }
    });

    if (autoByTimeout) alert("時間到！系統已自動交卷並批改客觀題，申論手寫題可展開標準答案自評。");
    renderExamView();
  }

  function renderExamView() {
    const root = document.getElementById("exam-container");

    if (!examSession) {
      root.innerHTML = `
        <div class="note-card hand-border">
          <span class="badge badge-ch7">模擬期末筆試</span>
          <h2 style="margin:8px 0 6px;">📝 選擇模擬考模式（自動配題 70% CH7–8 / 30% 基礎）</h2>
          <p style="color:var(--ink-muted);margin-bottom:16px;">
            仿照 12/18 實體筆試（90 分鐘）設計：選擇題與追蹤除錯題系統自動批改，手寫申論題會排在試卷後方並於交卷後展開標準答案與評分重點供自評；所有答錯題目會自動收錄至錯題本。
          </p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;">
            <div class="note-card" style="margin:0;">
              <span class="badge badge-ch7">推薦完整演練</span>
              <h3 style="margin:8px 0 4px;">完整期末模擬考</h3>
              <p style="font-size:0.88rem;color:var(--ink-muted);">90 分鐘｜20 題（CH7 7題 + CH8 7題 + 基礎 6題）</p>
              <button class="btn btn-primary" style="width:100%;" id="btn-start-full">開始完整模擬考</button>
            </div>
            <div class="note-card" style="margin:0;">
              <span class="badge badge-ch8">考前快速衝刺</span>
              <h3 style="margin:8px 0 4px;">精簡衝刺卷</h3>
              <p style="font-size:0.88rem;color:var(--ink-muted);">45 分鐘｜12 題（涵蓋選擇、追蹤、除錯與申論）</p>
              <button class="btn btn-ch8" style="width:100%;" id="btn-start-sprint">開始精簡衝刺</button>
            </div>
            <div class="note-card" style="margin:0;">
              <span class="badge badge-warn">高權重特訓</span>
              <h3 style="margin:8px 0 4px;">CH7 & CH8 專屬特訓</h3>
              <p style="font-size:0.88rem;color:var(--ink-muted);">30 分鐘｜10 題全集中在多型、組合與介面</p>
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

    // 若已交卷，先算分並顯示總成績報告卡
    let reportHtml = "";
    if (examSession.graded) {
      const objQs = qs.filter(x => x.type !== "essay");
      const essayQs = qs.filter(x => x.type === "essay");
      const objCorrect = objQs.filter(x => isCorrectAnswer(x, examSession.answers[x.id])).length;
      const objRate = objQs.length ? Math.round((objCorrect / objQs.length) * 100) : 100;

      // 各章節統計
      const byCh = { CH7: [0, 0], CH8: [0, 0], BASE: [0, 0] };
      objQs.forEach(x => {
        const key = (x.chapter === "CH7" || x.chapter === "CH8") ? x.chapter : "BASE";
        byCh[key][1]++;
        if (isCorrectAnswer(x, examSession.answers[x.id])) byCh[key][0]++;
      });

      reportHtml = `
        <div class="note-card hand-border" style="background:#fffdf4;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <span class="badge badge-ch8">批改完成</span>
              <h2 style="margin:6px 0 4px;">📊 模擬考成績單：客觀題正確率 ${objRate}%（${objCorrect} / ${objQs.length}）</h2>
              <p style="margin:0;font-size:0.9rem;color:var(--ink-muted);">
                CH7 多型：${byCh.CH7[0]}/${byCh.CH7[1]}　｜　CH8 組合與介面：${byCh.CH8[0]}/${byCh.CH8[1]}　｜　CH1–6 基礎：${byCh.BASE[0]}/${byCh.BASE[1]}
                ${essayQs.length > 0 ? `　｜　另有 ${essayQs.length} 題手寫申論題請點擊下方題號對照標準答案` : ""}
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

    // 題號導覽格
    const dotsHtml = qs.map((item, idx) => {
      let cls = "q-dot";
      if (idx === examSession.currentIdx) cls += " current";
      else if (examSession.graded) {
        if (item.type === "essay") cls += " answered";
        else cls += isCorrectAnswer(item, examSession.answers[item.id]) ? " graded-ok" : " graded-bad";
      } else {
        const a = examSession.answers[item.id];
        const hasAns = item.type === "multi" ? (Array.isArray(a) && a.length > 0) : (a !== undefined && a !== null && a !== "");
        if (hasAns) cls += " answered";
      }
      return `<button type="button" class="${cls}" data-exam-idx="${idx}">${idx + 1}</button>`;
    }).join("");

    // 題目作答區
    let qBody = "";
    const curAns = examSession.answers[q.id];

    if (q.type === "essay") {
      qBody = `
        <textarea class="essay-pad" id="exam-essay-input" ${examSession.graded ? "readonly" : ""} placeholder="請在此輸入你的手寫程式碼或簡答...">${escapeHtml(curAns || "")}</textarea>
        ${examSession.graded ? `
          <div class="rubric-box">
            <div style="font-weight:800;margin-bottom:6px;">📋 評分重點檢核：</div>
            ${q.rubric.map(r => `<div class="rubric-item"><span>✔</span><span>${r}</span></div>`).join("")}
            <div style="font-weight:800;margin-top:10px;">✅ 標準答案：</div>
            <pre class="code-block"><code>${escapeHtml(q.modelAnswer)}</code></pre>
            <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-danger btn-sm" id="btn-exam-essay-add-mistake">📌 將這題手寫題加入錯題本</button>
            </div>
          </div>
        ` : `<p style="font-size:0.85rem;color:var(--ink-muted);">※ 交卷後將自動展開完整標準答案與評分重點供自我批改。</p>`}
      `;
    } else {
      qBody = `
        ${q.type === "multi" ? `<div style="font-size:0.85rem;color:var(--accent-primary);font-weight:700;margin-bottom:6px;">※ 多選題（可複選）</div>` : ""}
        <div class="options-list">
          ${q.options.map((opt, idx) => {
            let cls = "option-btn";
            const isSel = q.type === "multi" ? (Array.isArray(curAns) && curAns.includes(idx)) : curAns === idx;
            if (!examSession.graded && isSel) cls += " selected";
            if (examSession.graded) {
              const isRight = q.type === "multi" ? q.answer.includes(idx) : q.answer === idx;
              if (isRight) cls += " correct";
              else if (isSel) cls += " wrong";
            }
            return `<button type="button" class="${cls}" data-exam-opt="${idx}" ${examSession.graded ? "disabled" : ""}><span>${escapeHtml(opt)}</span></button>`;
          }).join("")}
        </div>
        ${examSession.graded ? `
          <div class="explain-box ${isCorrectAnswer(q, curAns) ? "" : "wrong-tone"}">
            <strong>${isCorrectAnswer(q, curAns) ? "🎉 本題答對！" : "❌ 本題答錯（已收錄錯題本）"}</strong><br>
            ${q.explanation}
          </div>
        ` : ""}
      `;
    }

    root.innerHTML = `
      <div class="exam-bar">
        <div>
          <strong>⏱️ 模擬期末筆試進行中</strong>
          <span style="opacity:0.8;font-size:0.88rem;margin-left:8px;">第 ${examSession.currentIdx + 1} / ${qs.length} 題</span>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <span class="timer-display" id="exam-timer-display">${formatTime(examSession.remainingSec)}</span>
          ${!examSession.graded
            ? `<button class="btn btn-yellow btn-sm" id="btn-submit-exam">📬 交卷並批改</button>`
            : `<button class="btn btn-soft btn-sm" id="btn-exit-exam-top">返回選單</button>`
          }
        </div>
      </div>

      ${reportHtml}

      <div class="exam-nav-grid">${dotsHtml}</div>

      <div class="note-card hand-border">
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
        ${qBody}

        <div style="display:flex;justify-content:space-between;margin-top:18px;padding-top:14px;border-top:1.5px dashed var(--card-border);">
          <button class="btn btn-soft" id="btn-exam-prev" ${examSession.currentIdx === 0 ? "disabled" : ""}>← 上一題</button>
          <button class="btn btn-primary" id="btn-exam-next" ${examSession.currentIdx >= qs.length - 1 ? "disabled" : ""}>下一題 →</button>
        </div>
      </div>
    `;

    updateExamTimerUI();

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

    const subBtn = root.querySelector("#btn-submit-exam");
    if (subBtn) {
      subBtn.addEventListener("click", () => {
        if (confirm("確定要現在交卷並進行自動批改嗎？")) gradeMockExam(false);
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

    if (q.type === "essay") {
      const inp = root.querySelector("#exam-essay-input");
      if (inp && !examSession.graded) {
        inp.addEventListener("input", e => { examSession.answers[q.id] = e.target.value; });
      }
      const addBtn = root.querySelector("#btn-exam-essay-add-mistake");
      if (addBtn) {
        addBtn.addEventListener("click", () => {
          addWrong(q.id);
          addBtn.textContent = "✓ 已加入錯題本";
          addBtn.disabled = true;
        });
      }
    } else if (!examSession.graded) {
      root.querySelectorAll("[data-exam-opt]").forEach(btn => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.examOpt);
          if (q.type === "multi") {
            let arr = Array.isArray(examSession.answers[q.id]) ? [...examSession.answers[q.id]] : [];
            if (arr.includes(idx)) arr = arr.filter(x => x !== idx);
            else arr.push(idx);
            examSession.answers[q.id] = arr;
          } else {
            examSession.answers[q.id] = idx;
          }
          renderExamView();
        });
      });
    }
  }

  // ============================================================
  // 4. 錯題本與弱點篩選 + 類似題出題 + 匯出筆記
  // ============================================================
  let mistakeFilter = "ALL"; // ALL | WRONG | BOOKMARK | CH7 | CH8 | BASE

  function renderMistakeBook() {
    const listRoot = document.getElementById("mistakes-list");
    const summaryRoot = document.getElementById("mistakes-summary");

    const unionIds = getMistakeUnionIds();
    const allItems = unionIds.map(id => ALL_Q.find(q => q.id === id)).filter(Boolean);

    // 統計弱點章節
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
          <h3 style="margin:0 0 6px;">目前這個分類還沒有錯題或標記不熟的題目！</h3>
          <p style="color:var(--ink-muted);margin:0;">在「逐題練習」或「模擬期末筆試」中答錯或點擊「☆ 標記不熟」的題目，都會自動儲存在這裡（使用 localStorage 跨次保留）。</p>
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
              ${isW ? `<span class="badge" style="background:var(--danger-soft);color:var(--danger);">曾答錯</span>` : ""}
              ${isB ? `<span class="badge badge-warn">⭐ 標記不熟</span>` : ""}
            </div>
            <span style="font-size:0.84rem;color:var(--ink-muted);">${q.id}</span>
          </div>
          <h3 class="q-title" style="margin-top:4px;">${q.title}</h3>
          <div style="font-size:0.93rem;color:var(--ink-muted);margin-bottom:10px;">${q.prompt}</div>
          <details style="margin-bottom:12px;">
            <summary style="cursor:pointer;font-weight:700;color:var(--accent-primary);">📖 展開正確解答與解析</summary>
            <div style="margin-top:8px;padding:10px 12px;background:var(--bg-paper);border-radius:8px;font-size:0.92rem;">
              ${q.type === "essay"
                ? `<pre class="code-block"><code>${escapeHtml(q.modelAnswer)}</code></pre>`
                : `<div><strong>正確答案：</strong>${Array.isArray(q.answer) ? q.answer.map(i => q.options[i]).join("；") : q.options[q.answer]}</div>
                   <div style="margin-top:6px;"><strong>解析：</strong>${q.explanation}</div>`
              }
            </div>
          </details>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button class="btn btn-yellow btn-sm" data-sim-id="${q.id}">✨ 針對此題再出一題類似題</button>
            <button class="btn btn-soft btn-sm" data-jump-id="${q.id}">🔁 回到練習模式重做</button>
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
      `# OOP 期末考錯題與不熟觀念筆記`,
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
      if (q.type === "essay") {
        lines.push("### 標準答案");
        lines.push("```cpp");
        lines.push(q.modelAnswer);
        lines.push("```");
      } else {
        const ansText = Array.isArray(q.answer) ? q.answer.map(i => q.options[i]).join(" / ") : q.options[q.answer];
        lines.push(`- **正確答案**：${ansText}`);
        lines.push(`- **詳解**：${q.explanation.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "")}`);
      }
      lines.push("");
      lines.push("---");
      lines.push("");
    });

    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "OOP期末考錯題筆記.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // ---------------- 類似題特訓彈跳視窗 ----------------
  let similarCursor = {}; // conceptTag -> index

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

    let picked = null;
    let done = false;

    function drawModal() {
      content.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
          <span class="badge ${chapterBadgeClass(simQ.chapter)}">針對「${sourceQ.id}」的類似題特訓</span>
          <button class="btn btn-soft btn-sm" id="btn-close-sim">✕ 關閉</button>
        </div>
        <h3 class="q-title">${simQ.title}</h3>
        <div class="q-prompt">${simQ.prompt}</div>
        ${simQ.code ? `<pre class="code-block"><code>${escapeHtml(simQ.code)}</code></pre>` : ""}
        <div class="options-list">
          ${simQ.options.map((opt, i) => {
            let cls = "option-btn";
            if (!done && picked === i) cls += " selected";
            if (done) {
              if (i === simQ.answer) cls += " correct";
              else if (picked === i) cls += " wrong";
            }
            return `<button type="button" class="${cls}" data-sopt="${i}" ${done ? "disabled" : ""}><span>${escapeHtml(opt)}</span></button>`;
          }).join("")}
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          ${!done
            ? `<button class="btn btn-primary" id="btn-sim-check">✓ 核對類似題答案</button>`
            : `${pool.length > 1 ? `<button class="btn btn-yellow" id="btn-sim-another">🎲 再換一題類似題</button>` : ""}
               <button class="btn btn-soft" id="btn-sim-close2">完成返回</button>`
          }
        </div>
        ${done ? `
          <div class="explain-box ${picked === simQ.answer ? "" : "wrong-tone"}">
            <strong>${picked === simQ.answer ? "🎉 太棒了！類似題挑戰成功！" : "❌ 這題也答錯了，再仔細讀一下觀念！"}</strong><br>
            ${simQ.explanation}
          </div>
        ` : ""}
      `;

      content.querySelector("#btn-close-sim").addEventListener("click", closeSimilarModal);
      const close2 = content.querySelector("#btn-sim-close2");
      if (close2) close2.addEventListener("click", closeSimilarModal);
      const another = content.querySelector("#btn-sim-another");
      if (another) another.addEventListener("click", () => openSimilarModal(sourceQ));

      content.querySelectorAll("[data-sopt]").forEach(b => {
        b.addEventListener("click", () => {
          picked = Number(b.dataset.sopt);
          drawModal();
        });
      });

      const chk = content.querySelector("#btn-sim-check");
      if (chk) {
        chk.addEventListener("click", () => {
          if (picked === null) { alert("請先選擇一個選項！"); return; }
          done = true;
          drawModal();
        });
      }
    }

    drawModal();
    modal.classList.add("open");
  }

  function closeSimilarModal() {
    document.getElementById("similar-modal").classList.remove("open");
  }

  // ---------------- 初始化 ----------------
  document.addEventListener("DOMContentLoaded", () => {
    // 分頁按鈕
    document.querySelectorAll(".nav-tab").forEach(btn => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    // 錯題篩選
    document.querySelectorAll("[data-mistake-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        mistakeFilter = btn.dataset.mistakeFilter;
        document.querySelectorAll("[data-mistake-filter]").forEach(b => b.classList.toggle("active", b === btn));
        renderMistakeBook();
      });
    });

    // Modal 點背景關閉
    document.getElementById("similar-modal").addEventListener("click", e => {
      if (e.target.id === "similar-modal") closeSimilarModal();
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
