// ============================================================
// OOP 互動觀念動畫實驗室（Visual Lab）
// 6 個針對 CH7 與 CH8 必考觀念設計的互動式動畫
// ============================================================

window.OOP_ANIMATIONS = (function () {
  const LABS = [
    {
      id: "binding",
      chapter: "CH7 多型",
      badgeClass: "badge-ch7",
      title: "1. Early vs Late Binding（vtable 查表動畫）",
      desc: "切換父類是否加上 virtual，點擊「呼叫 stone->GetOre()」觀察編譯期靜態繫結 vs 執行期 vptr/vtable 動態繫結的差異。"
    },
    {
      id: "destructor",
      chapter: "CH7 多型",
      badgeClass: "badge-ch7",
      title: "2. Virtual Destructor 與解構鏈動畫",
      desc: "切換父類解構子是否為 virtual，點擊「執行 delete ore」親眼看見解構鏈如何完整釋放資源，或跳過子類導致 Memory Leak！"
    },
    {
      id: "slicing",
      chapter: "CH7 多型",
      badgeClass: "badge-ch7",
      title: "3. Object Slicing（物件切割）vs 指標多型",
      desc: "比較 By Value 複製與 By Pointer 轉型在記憶體中的差異，看見子類獨有成員如何被「剪掉」。"
    },
    {
      id: "comp-agg",
      chapter: "CH8 組合與介面",
      badgeClass: "badge-ch8",
      title: "4. Composition vs Aggregation 與 Double Free",
      desc: "切換「極限模式玩家+裝備（組合）」與「展示櫃+蛋糕（聚合）」，點擊銷毀容器觀察生命週期與誤刪引發的 Double Free！"
    },
    {
      id: "diamond",
      chapter: "CH8 組合與介面",
      badgeClass: "badge-ch8",
      title: "5. Diamond Problem → 組合與介面扁平化",
      desc: "觀察「自製終界龍」多重繼承為何產生兩份 Mob 歧異，一鍵套用「組合與介面扁平化」消除鑽石結構！"
    },
    {
      id: "di",
      chapter: "CH8 組合與介面",
      badgeClass: "badge-ch8",
      title: "6. Dependency Injection（依賴注入熔爐模擬器）",
      desc: "從外部把鐵礦、木頭、生肉注入 Furnace(shared_ptr<ISmeltable>)，體驗不改動熔爐程式碼就能動態切換燒煉行為！"
    }
  ];

  let activeLabId = "binding";
  let timerIds = [];

  function clearTimers() {
    timerIds.forEach(clearTimeout);
    timerIds = [];
  }

  function later(fn, ms) {
    const id = setTimeout(fn, ms);
    timerIds.push(id);
  }

  function renderSelector(container, stageEl) {
    container.innerHTML = LABS.map(lab => `
      <button class="lab-pill ${lab.id === activeLabId ? "active" : ""}" data-lab="${lab.id}">
        <span class="badge ${lab.badgeClass}">${lab.chapter}</span>
        <div class="lab-pill-title">${lab.title}</div>
      </button>
    `).join("");

    container.querySelectorAll(".lab-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        activeLabId = btn.dataset.lab;
        renderSelector(container, stageEl);
        renderStage(stageEl);
      });
    });
  }

  function renderStage(stageEl) {
    clearTimers();
    const lab = LABS.find(l => l.id === activeLabId);
    if (!lab) return;

    if (activeLabId === "binding") renderBindingAnim(stageEl, lab);
    else if (activeLabId === "destructor") renderDestructorAnim(stageEl, lab);
    else if (activeLabId === "slicing") renderSlicingAnim(stageEl, lab);
    else if (activeLabId === "comp-agg") renderCompAggAnim(stageEl, lab);
    else if (activeLabId === "diamond") renderDiamondAnim(stageEl, lab);
    else if (activeLabId === "di") renderDIAnim(stageEl, lab);
  }

  // ---------------- 動畫 1：Early vs Late Binding ----------------
  function renderBindingAnim(el, lab) {
    let isVirtual = true;

    function draw() {
      clearTimers();
      el.innerHTML = `
        <span class="badge ${lab.badgeClass}">${lab.chapter}</span>
        <h2 style="margin:6px 0 4px;">${lab.title}</h2>
        <p style="margin:0 0 10px;color:var(--ink-muted);">${lab.desc}</p>

        <div class="anim-controls">
          <button class="btn ${isVirtual ? "btn-ch8" : "btn-soft"}" id="btn-toggle-virt">
            父類 OreStone::GetOre()：${isVirtual ? "已加上 virtual（Late Binding）" : "未加 virtual（Early Binding）"}
          </button>
          <button class="btn btn-primary" id="btn-run-bind">▶ 執行 stone->GetOre()</button>
        </div>

        <div class="anim-canvas-box">
          <div style="font-family:var(--font-mono);font-size:0.86rem;margin-bottom:14px;background:var(--bg-paper);padding:8px 12px;border-radius:8px;border:1px solid var(--card-border);">
            shared_ptr&lt;OreStone&gt; stone = make_shared&lt;RedStoneOreStone&gt;();<br>
            cout &lt;&lt; <strong>stone-&gt;GetOre()</strong>;
          </div>
          <div class="mem-grid">
            <div class="mem-box" id="b-ptr">
              <div class="mem-tag">變數靜態型別（Stack）</div>
              <strong>stone</strong> : <code>OreStone*</code>
              <div class="mem-slot" id="b-ptr-slot">宣告型別 = OreStone</div>
            </div>
            <div class="arrow-bridge">➜</div>
            <div class="mem-box" id="b-obj">
              <div class="mem-tag">實際物件（Heap）</div>
              <strong>RedStoneOreStone</strong>
              <div class="mem-slot" id="b-vptr">${isVirtual ? "vptr ➜ 指向 RedStone vtable" : "（無 vptr 查表）"}</div>
              <div class="mem-slot">成員資料：glowLevel = 9</div>
            </div>
            <div class="arrow-bridge">➜</div>
            <div class="mem-box" id="b-table">
              <div class="mem-tag">函式位址分派目標</div>
              <div class="mem-slot" id="b-fn-base">OreStone::GetOre() ➜ "Unknown Ore"</div>
              <div class="mem-slot" id="b-fn-sub">RedStoneOreStone::GetOre() ➜ "Red Stone"</div>
            </div>
          </div>
        </div>
        <div class="anim-log" id="b-log">點擊「▶ 執行 stone->GetOre()」觀察繫結路徑...</div>
      `;

      el.querySelector("#btn-toggle-virt").addEventListener("click", () => {
        isVirtual = !isVirtual;
        draw();
      });

      el.querySelector("#btn-run-bind").addEventListener("click", () => {
        clearTimers();
        const ptr = el.querySelector("#b-ptr");
        const obj = el.querySelector("#b-obj");
        const tbl = el.querySelector("#b-table");
        const vptr = el.querySelector("#b-vptr");
        const fnBase = el.querySelector("#b-fn-base");
        const fnSub = el.querySelector("#b-fn-sub");
        const log = el.querySelector("#b-log");

        [ptr, obj, tbl].forEach(x => x.classList.remove("glow-active", "glow-ok", "glow-bad"));
        [vptr, fnBase, fnSub].forEach(x => x.classList.remove("hl", "danger-hl"));

        if (!isVirtual) {
          ptr.classList.add("glow-active");
          log.innerHTML = "[Step 1 - 編譯時期] 檢查 OreStone::GetOre()：沒有 virtual 關鍵字！";
          later(() => {
            tbl.classList.add("glow-bad");
            fnBase.classList.add("danger-hl");
            log.innerHTML += "<br>[Step 2 - Early Binding] 編譯器直接依照指標靜態型別 OreStone 寫死跳轉到 OreStone::GetOre()！";
          }, 700);
          later(() => {
            log.innerHTML += "<br><strong>[輸出結果] \"Unknown Ore\"（抓不到子類 RedStoneOreStone 的實作！）</strong>";
          }, 1450);
        } else {
          ptr.classList.add("glow-active");
          log.innerHTML = "[Step 1 - 執行時期] 偵測到 OreStone::GetOre() 是 virtual 函式，啟用 Late Binding！";
          later(() => {
            obj.classList.add("glow-active");
            vptr.classList.add("hl");
            log.innerHTML += "<br>[Step 2 - 追蹤 vptr] 讀取 Heap 上實際物件（RedStoneOreStone）的 vptr，查詢其 vtable...";
          }, 750);
          later(() => {
            tbl.classList.add("glow-ok");
            fnSub.classList.add("hl");
            log.innerHTML += "<br><strong>[Step 3 - 輸出結果] 成功分派至 RedStoneOreStone::GetOre() ➜ 輸出 \"Red Stone\"！</strong>";
          }, 1550);
        }
      });
    }
    draw();
  }

  // ---------------- 動畫 2：Virtual Destructor 解構鏈 ----------------
  function renderDestructorAnim(el, lab) {
    let hasVirtual = true;

    function draw() {
      clearTimers();
      el.innerHTML = `
        <span class="badge ${lab.badgeClass}">${lab.chapter}</span>
        <h2 style="margin:6px 0 4px;">${lab.title}</h2>
        <p style="margin:0 0 10px;color:var(--ink-muted);">${lab.desc}</p>

        <div class="anim-controls">
          <button class="btn ${hasVirtual ? "btn-ch8" : "btn-danger"}" id="btn-toggle-vdtor">
            父類解構子：${hasVirtual ? "virtual ~OreStone()（安全）" : "~OreStone()（未加 virtual！）"}
          </button>
          <button class="btn btn-primary" id="btn-run-dtor">▶ 執行 delete ore;</button>
          <button class="btn btn-soft" id="btn-reset-dtor">↺ 重置物件</button>
        </div>

        <div class="anim-canvas-box">
          <div class="mem-grid">
            <div class="mem-box" id="d-sub">
              <div class="mem-tag">子類別區塊（Derived）</div>
              <strong>RedStoneOreStone</strong>
              <div class="mem-slot" id="d-sub-res">Heap 資源：particleBuffer = new int[1024]</div>
              <div class="mem-slot" id="d-sub-fn">~RedStoneOreStone() { delete[] particleBuffer; }</div>
            </div>
            <div class="arrow-bridge">⬆ 解構鏈</div>
            <div class="mem-box" id="d-base">
              <div class="mem-tag">父類別區塊（Base）</div>
              <strong>OreStone</strong>
              <div class="mem-slot" id="d-base-res">父類資源：baseName</div>
              <div class="mem-slot" id="d-base-fn">${hasVirtual ? "virtual ~OreStone()" : "~OreStone()"}</div>
            </div>
          </div>
        </div>
        <div class="anim-log" id="d-log">物件已透過 OreStone* ore = new RedStoneOreStone(); 建立完成，等待 delete...</div>
      `;

      el.querySelector("#btn-toggle-vdtor").addEventListener("click", () => {
        hasVirtual = !hasVirtual;
        draw();
      });
      el.querySelector("#btn-reset-dtor").addEventListener("click", draw);

      el.querySelector("#btn-run-dtor").addEventListener("click", () => {
        clearTimers();
        const sub = el.querySelector("#d-sub");
        const base = el.querySelector("#d-base");
        const subFn = el.querySelector("#d-sub-fn");
        const baseFn = el.querySelector("#d-base-fn");
        const subRes = el.querySelector("#d-sub-res");
        const log = el.querySelector("#d-log");

        if (hasVirtual) {
          log.innerHTML = "[Step 1] delete ore; 觸發 virtual ~OreStone() 的 Late Binding...";
          sub.classList.add("glow-ok");
          subFn.classList.add("hl");
          later(() => {
            subRes.textContent = "Heap 資源：已安全釋放 ✓";
            sub.classList.add("destroyed");
            log.innerHTML += "<br>[Step 2] 先執行 ~RedStoneOreStone()，成功釋放 particleBuffer！";
          }, 800);
          later(() => {
            base.classList.add("glow-ok");
            baseFn.classList.add("hl");
            log.innerHTML += "<br>[Step 3] 沿「解構鏈（Destructor Chain）」自動向上呼叫 ~OreStone()！";
          }, 1550);
          later(() => {
            base.classList.add("destroyed");
            log.innerHTML += "<br><strong>[完成] 子類與父類資源 100% 乾淨釋放，無 Memory Leak！</strong>";
          }, 2200);
        } else {
          log.innerHTML = "[Step 1] ~OreStone() 沒有 virtual ➜ Early Binding 直接跳去執行父類解構子！";
          base.classList.add("glow-active");
          baseFn.classList.add("hl");
          later(() => {
            base.classList.add("destroyed");
            sub.classList.add("glow-bad");
            subRes.classList.add("danger-hl");
            subRes.textContent = "⚠️ particleBuffer 永遠沒被釋放（Memory Leak！）";
            log.innerHTML += "<br><strong>[警告！Undefined Behavior] ~RedStoneOreStone() 被完全跳過！子類動態記憶體洩漏！</strong>";
          }, 900);
        }
      });
    }
    draw();
  }

  // ---------------- 動畫 3：Object Slicing vs Pointer ----------------
  function renderSlicingAnim(el, lab) {
    let mode = "value"; // "value" | "pointer"

    function draw() {
      clearTimers();
      el.innerHTML = `
        <span class="badge ${lab.badgeClass}">${lab.chapter}</span>
        <h2 style="margin:6px 0 4px;">${lab.title}</h2>
        <p style="margin:0 0 10px;color:var(--ink-muted);">${lab.desc}</p>

        <div class="anim-controls">
          <button class="btn ${mode === "value" ? "btn-danger" : "btn-soft"}" id="btn-slice-val">
            方式 A：物件值複製（OreStone b = redstone;）
          </button>
          <button class="btn ${mode === "pointer" ? "btn-ch8" : "btn-soft"}" id="btn-slice-ptr">
            方式 B：指標轉型（OreStone* p = &redstone;）
          </button>
          <button class="btn btn-primary" id="btn-slice-run">▶ 執行轉型並呼叫 GetOre()</button>
        </div>

        <div class="anim-canvas-box">
          <div class="mem-grid">
            <div class="mem-box" id="s-orig">
              <div class="mem-tag">原始子類物件（RedStoneOreStone）</div>
              <div class="mem-slot">Base 部分：OreStone 成員</div>
              <div class="mem-slot hl" id="s-derived-part">Derived 部分：GetOre() override + ShineStoneTexture()</div>
            </div>
            <div class="arrow-bridge">${mode === "value" ? "✂️ 複製" : "🔗 指向"}</div>
            <div class="mem-box" id="s-target">
              <div class="mem-tag">${mode === "value" ? "新物件 b（僅有 OreStone 大小）" : "父類指標 p（指向原物件）"}</div>
              <div class="mem-slot" id="s-t-base">${mode === "value" ? "只複製了 OreStone 區塊" : "p 存的是原物件記憶體位址"}</div>
              <div class="mem-slot" id="s-t-extra">${mode === "value" ? "等待複製..." : "介面退化為 OreStone，但 vptr 保留完整子類多型"}</div>
            </div>
          </div>
        </div>
        <div class="anim-log" id="s-log">選擇方式 A 或 B，再點擊「▶ 執行轉型」觀察記憶體變化...</div>
      `;

      el.querySelector("#btn-slice-val").addEventListener("click", () => { mode = "value"; draw(); });
      el.querySelector("#btn-slice-ptr").addEventListener("click", () => { mode = "pointer"; draw(); });
      el.querySelector("#btn-slice-run").addEventListener("click", () => {
        clearTimers();
        const derivedPart = el.querySelector("#s-derived-part");
        const target = el.querySelector("#s-target");
        const extra = el.querySelector("#s-t-extra");
        const log = el.querySelector("#s-log");

        if (mode === "value") {
          derivedPart.classList.add("danger-hl");
          target.classList.add("glow-bad");
          extra.classList.add("danger-hl");
          extra.textContent = "✂️ 已被切割遺失（Object Slicing！）";
          log.innerHTML = "[Object Slicing 發生] 因為 b 的空間只夠放 OreStone，子類衍生成員與 vptr 被硬生生切掉！<br><strong>b.GetOre() ➜ 回傳 \"Unknown Ore\"（多型失效！）</strong>";
        } else {
          target.classList.add("glow-ok");
          extra.classList.add("hl");
          extra.textContent = "✓ 完整保留 RedStoneOreStone 記憶體與 vtable！";
          log.innerHTML = "[指標／參考 Object Casting] 沒有複製切割物件！<br><strong>p->GetOre() ➜ 回傳 \"Red Stone\"（多型成功！）</strong><br>※ 提醒：仍不可直接呼叫 p->ShineStoneTexture()（編譯器只認 OreStone 介面）。";
        }
      });
    }
    draw();
  }

  // ---------------- 動畫 4：Composition vs Aggregation ----------------
  function renderCompAggAnim(el, lab) {
    let scene = "comp"; // "comp" | "agg" | "agg-bug"

    function draw() {
      clearTimers();
      el.innerHTML = `
        <span class="badge ${lab.badgeClass}">${lab.chapter}</span>
        <h2 style="margin:6px 0 4px;">${lab.title}</h2>
        <p style="margin:0 0 10px;color:var(--ink-muted);">${lab.desc}</p>

        <div class="anim-controls">
          <button class="btn ${scene === "comp" ? "btn-ch8" : "btn-soft"}" id="btn-sc-comp">組合：極限模式玩家 + 裝備</button>
          <button class="btn ${scene === "agg" ? "btn-ch8" : "btn-soft"}" id="btn-sc-agg">聚合（正確）：展示櫃 + 蛋糕</button>
          <button class="btn ${scene === "agg-bug" ? "btn-danger" : "btn-soft"}" id="btn-sc-bug">聚合（誤刪）：在展示櫃 delete 蛋糕</button>
          <button class="btn btn-primary" id="btn-sc-destroy">💥 銷毀容器（觸發 Destructor）</button>
        </div>

        <div class="anim-canvas-box">
          <div class="mem-grid">
            <div class="mem-box" id="ca-container">
              <div class="mem-tag">容器類別</div>
              <strong>${scene === "comp" ? "Player（玩家）" : "Showcase（展示櫃）"}</strong>
              <div class="mem-slot">${scene === "comp" ? "擁有所有權（強 Has-A）" : "僅接受委派（弱 Has-A）"}</div>
            </div>
            <div class="arrow-bridge">${scene === "comp" ? "◆ 擁有" : "◇ 委派"}</div>
            <div class="mem-box" id="ca-part">
              <div class="mem-tag">成員物件</div>
              <strong>${scene === "comp" ? "DiamondArmor（鑽石裝）" : "StrawberryCake（草莓蛋糕）"}</strong>
              <div class="mem-slot" id="ca-part-state">狀態：存活中 ✓</div>
            </div>
          </div>
        </div>
        <div class="anim-log" id="ca-log">點擊「💥 銷毀容器」觀察不同關係下的記憶體釋放結果...</div>
      `;

      el.querySelector("#btn-sc-comp").addEventListener("click", () => { scene = "comp"; draw(); });
      el.querySelector("#btn-sc-agg").addEventListener("click", () => { scene = "agg"; draw(); });
      el.querySelector("#btn-sc-bug").addEventListener("click", () => { scene = "agg-bug"; draw(); });

      el.querySelector("#btn-sc-destroy").addEventListener("click", () => {
        clearTimers();
        const cont = el.querySelector("#ca-container");
        const part = el.querySelector("#ca-part");
        const pState = el.querySelector("#ca-part-state");
        const log = el.querySelector("#ca-log");

        cont.classList.add("destroyed");
        if (scene === "comp") {
          part.classList.add("destroyed", "glow-ok");
          pState.textContent = "狀態：已隨玩家一同釋放 ✓";
          log.innerHTML = "[Composition 組合] 玩家死亡呼叫 ~Player() ➜ 擁有之裝備同步釋放，生命週期一致，無洩漏！";
        } else if (scene === "agg") {
          part.classList.add("glow-ok");
          pState.textContent = "狀態：完好存活！（外部仍可使用）✓";
          log.innerHTML = "[Aggregation 聚合] 展示櫃拆掉呼叫 ~Showcase() ➜ 不釋放委派進來的蛋糕！蛋糕交由外部（或 shared_ptr）正常管理生命週期。";
        } else {
          part.classList.add("destroyed");
          pState.textContent = "狀態：被展示櫃提前 delete 了！";
          log.innerHTML = "[錯誤步驟 1] ~Showcase() 誤執行了 delete cake; ...";
          later(() => {
            part.classList.remove("destroyed");
            part.classList.add("glow-bad");
            pState.classList.add("danger-hl");
            pState.textContent = "💥 DOUBLE FREE CRASH！（外部再次 delete）";
            log.innerHTML += "<br><strong>[嚴重崩潰！Double Free] main() 結尾再度執行 delete myCake; ➜ 對同一塊記憶體釋放兩次！</strong>";
          }, 900);
        }
      });
    }
    draw();
  }

  // ---------------- 動畫 5：Diamond Problem → 扁平化 ----------------
  function renderDiamondAnim(el, lab) {
    let solved = false;

    function draw() {
      el.innerHTML = `
        <span class="badge ${lab.badgeClass}">${lab.chapter}</span>
        <h2 style="margin:6px 0 4px;">${lab.title}</h2>
        <p style="margin:0 0 10px;color:var(--ink-muted);">${lab.desc}</p>

        <div class="anim-controls">
          <button class="btn ${!solved ? "btn-danger" : "btn-soft"}" id="btn-dm-bad">❌ 問題架構：傳統多重繼承（鑽石）</button>
          <button class="btn ${solved ? "btn-ch8" : "btn-soft"}" id="btn-dm-good">✅ 課程解法：組合 + 純介面扁平化</button>
        </div>

        <div class="anim-canvas-box" style="text-align:center;">
          ${!solved ? `
            <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
              <div class="mem-box glow-bad" style="max-width:260px;">
                <strong>Mob（父類別）</strong>
                <div class="mem-slot danger-hl">int health; GetHealth()</div>
              </div>
              <div style="font-weight:800;color:var(--danger);">↙ 繼承一份 Mob &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ↘ 又繼承一份 Mob</div>
              <div style="display:flex;gap:18px;flex-wrap:wrap;justify-content:center;width:100%;">
                <div class="mem-box" style="max-width:220px;"><strong>Attackable : public Mob</strong><div class="mem-slot">含 Mob 副本 #1</div></div>
                <div class="mem-box" style="max-width:220px;"><strong>Floatable : public Mob</strong><div class="mem-slot">含 Mob 副本 #2</div></div>
              </div>
              <div style="font-weight:800;color:var(--danger);">↘ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ↙</div>
              <div class="mem-box glow-bad" style="max-width:340px;">
                <strong>EnderDragon（自製終界龍）</strong>
                <div class="mem-slot danger-hl">dragon.GetHealth() ➜ 編譯錯誤：Ambiguous（歧異）！</div>
              </div>
            </div>
          ` : `
            <div style="display:flex;flex-direction:column;align-items:center;gap:12px;">
              <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;width:100%;">
                <div class="mem-box glow-ok" style="max-width:210px;">
                  <div class="mem-tag">純介面（無狀態）</div>
                  <strong>IAttackable</strong>
                  <div class="mem-slot">virtual Attack() = 0</div>
                </div>
                <div class="mem-box glow-ok" style="max-width:210px;">
                  <div class="mem-tag">純介面（無狀態）</div>
                  <strong>IFloatable</strong>
                  <div class="mem-slot">virtual Float() = 0</div>
                </div>
                <div class="mem-box" style="max-width:210px;border-style:dashed;">
                  <div class="mem-tag">組合成員（Has-A）</div>
                  <strong>Health / FloatSpeed</strong>
                  <div class="mem-slot hl">唯一一份狀態資料 ✓</div>
                </div>
              </div>
              <div style="font-weight:800;color:var(--success);">↓ 繼承鏈扁平化為單層（鑽石消失！） ↓</div>
              <div class="mem-box glow-ok" style="max-width:380px;">
                <strong>EnderDragon : public IAttackable, public IFloatable</strong>
                <div class="mem-slot hl">內部組合 Health + FloatSpeed ➜ 零歧異、低耦合！</div>
              </div>
            </div>
          `}
        </div>
        <div class="anim-log">${!solved
          ? "[鑽石問題成因] EnderDragon 透過兩條繼承路徑拿到兩份 Mob 成員，呼叫 dragon.GetHealth() 時編譯器不知該選哪一份（Ambiguous）。"
          : "[扁平化解法] 將狀態拆成組合成員、行為抽成純介面（Combining Interface），徹底消除鑽石結構！（註：C++ 語法面亦可使用 virtual public 虛擬繼承解決）"
        }</div>
      `;

      el.querySelector("#btn-dm-bad").addEventListener("click", () => { solved = false; draw(); });
      el.querySelector("#btn-dm-good").addEventListener("click", () => { solved = true; draw(); });
    }
    draw();
  }

  // ---------------- 動畫 6：Dependency Injection 熔爐模擬器 ----------------
  function renderDIAnim(el, lab) {
    const items = {
      iron: { name: "IronOre（鐵礦）", cls: "IronOre", out: "Iron Ingot（鐵錠）", icon: "🪨" },
      wood: { name: "Wood（木頭）", cls: "Wood", out: "Charcoal（木炭）", icon: "🪵" },
      meat: { name: "RawMeat（生肉）", cls: "RawMeat", out: "Cooked Steak（香噴噴牛排）", icon: "🥩" }
    };
    let selected = "iron";

    function draw() {
      clearTimers();
      const it = items[selected];
      el.innerHTML = `
        <span class="badge ${lab.badgeClass}">${lab.chapter}</span>
        <h2 style="margin:6px 0 4px;">${lab.title}</h2>
        <p style="margin:0 0 10px;color:var(--ink-muted);">${lab.desc}</p>

        <div class="anim-controls">
          <span style="font-weight:700;">選擇外部要注入的物件：</span>
          <button class="btn ${selected === "iron" ? "btn-yellow" : "btn-soft"} btn-sm" data-item="iron">🪨 IronOre</button>
          <button class="btn ${selected === "wood" ? "btn-yellow" : "btn-soft"} btn-sm" data-item="wood">🪵 Wood</button>
          <button class="btn ${selected === "meat" ? "btn-yellow" : "btn-soft"} btn-sm" data-item="meat">🥩 RawMeat</button>
          <button class="btn btn-ch7" id="btn-di-smelt">🔥 注入並執行 furnace.Run()</button>
        </div>

        <div class="anim-canvas-box">
          <div class="mem-grid">
            <div class="mem-box" id="di-ext">
              <div class="mem-tag">外部建立依賴（main）</div>
              <strong>${it.icon} make_shared&lt;${it.cls}&gt;()</strong>
              <div class="mem-slot">實作 ISmeltable 介面</div>
            </div>
            <div class="arrow-bridge">💉 建構子注入</div>
            <div class="mem-box" id="di-furnace">
              <div class="mem-tag">熔爐類別（低耦合）</div>
              <strong>Furnace(shared_ptr&lt;ISmeltable&gt;)</strong>
              <div class="mem-slot">不寫死具體礦物、零 if-else！</div>
              <div class="mem-slot" id="di-slot">目前插槽：${it.name}</div>
            </div>
            <div class="arrow-bridge">➜</div>
            <div class="mem-box" id="di-out">
              <div class="mem-tag">Smelt() 產出</div>
              <div class="mem-slot" id="di-res">點擊「🔥 注入並執行」查看產物</div>
            </div>
          </div>
        </div>
        <div class="anim-log" id="di-log">Furnace 只依賴抽象介面 ISmeltable，請點選不同物品注入測試！</div>
      `;

      el.querySelectorAll("[data-item]").forEach(b => {
        b.addEventListener("click", () => { selected = b.dataset.item; draw(); });
      });

      el.querySelector("#btn-di-smelt").addEventListener("click", () => {
        clearTimers();
        const ext = el.querySelector("#di-ext");
        const fur = el.querySelector("#di-furnace");
        const out = el.querySelector("#di-out");
        const res = el.querySelector("#di-res");
        const log = el.querySelector("#di-log");

        ext.classList.add("glow-active");
        log.innerHTML = `[Step 1 - 外部注入] Furnace furnace(make_shared<${it.cls}>());`;
        later(() => {
          fur.classList.add("glow-active");
          log.innerHTML += `<br>[Step 2 - 多型呼叫] furnace 內部只需執行 material->Smelt()，完全不知道也不在乎具體型別！`;
        }, 650);
        later(() => {
          out.classList.add("glow-ok");
          res.classList.add("hl");
          res.textContent = `✨ ${it.out}`;
          log.innerHTML += `<br><strong>[完成] 成功燒製出「${it.out}」！新增任何新可燒物品，Furnace 一行程式碼都不用改！</strong>`;
        }, 1350);
      });
    }
    draw();
  }

  return {
    init(selectorEl, stageEl) {
      renderSelector(selectorEl, stageEl);
      renderStage(stageEl);
    }
  };
})();
