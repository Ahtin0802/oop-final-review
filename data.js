// ============================================================
// OOP 期末考筆試複習題庫與速查表資料（全繁體中文）
// 依據課程講義 Ch0~Ch8 設計：CH7-CH8 佔 70%（28題），CH1-CH6 佔 30%（12題）
// 另附 16 題「類似題特訓庫（SIMILAR_BANK）」供錯題本延伸練習
// ============================================================

window.OOP_DATA = {
  meta: {
    course: "物件導向程式設計（C++ OOP）期末筆試複習",
    examDurationMin: 90,
    totalMainQuestions: 40
  },

  // ----------------------------------------------------------
  // 一、章節與重點速查表（Cheat Sheet）
  // ----------------------------------------------------------
  cheatSheets: [
    {
      id: "cs-ch7",
      badge: "CH7 核心必考（35%）",
      badgeClass: "badge-ch7",
      title: "第柒章：多型（Polymorphism）核心觀念速查",
      summary: "涵蓋 Object Casting/Slicing、Virtual & Late Binding、Virtual Destructor、Inclusion / Ad-Hoc / Parametric 三大多型與 Duck Typing。",
      sections: [
        {
          heading: "1. Object Casting（物件轉型）與 Object Slicing（物件切割）",
          bullets: [
            "<strong>Object Casting</strong>：將 <code>Derived Class</code>（子類別）視為 <code>Base Class</code>（父類別）操作，省去大量 <code>if-else</code> 型別特判（如 Minecraft 挖礦 <code>OreStone</code> → <code>RedStoneOreStone</code>）。",
            "<strong>物件實作（By Value）問題</strong>：<code>Base b = derived;</code> 會發生 <strong>Object Slicing（物件切割）</strong>，子類衍生成員與覆寫行為遺失，永遠呼叫父類函式。",
            "<strong>指標／參考實作（By Pointer / Reference）</strong>：使用 <code>Base*</code>、<code>Base&amp;</code> 或 <code>std::shared_ptr&lt;Base&gt;</code> 才能保有動態多型；但透過父類指標只能看到父類宣告的 function signature（無法直接呼叫子類獨有的 <code>ShineStoneTexture()</code>）。"
          ]
        },
        {
          heading: "2. Early Binding vs Late Binding（`virtual` 與 `override`）",
          bullets: [
            "<strong>Early Binding（靜態繫結）</strong>：未加 <code>virtual</code> 時，在<strong>編譯時期（Compilation Time）</strong>直接綁定指標靜態型別（Base Class）的函式定義。",
            "<strong>Late Binding（動態繫結）</strong>：父類函式加上 <code>virtual</code>，在<strong>執行時期（Execution Time）</strong>透過物件內部的 <code>vptr</code> 查詢 <code>vtable</code>（虛擬函式表），找到實際子類的實作。",
            "<strong><code>override</code> 關鍵字</strong>：寫在子類覆寫函式後方，請編譯器檢查函式簽章（名稱、參數、<code>const</code>）是否與父類 <code>virtual</code> 函式完全一致，避免拼錯字意外變成新函式。"
          ]
        },
        {
          heading: "3. Virtual Destructor（虛擬解構子）與解構鏈（Destructor Chain）",
          bullets: [
            "<strong>解構鏈順序</strong>：物件釋放時，應從「最底層子類別解構子」一路往上執行到「最上層父類別解構子」（與建構順序相反）。",
            "<strong>忘記加 <code>virtual</code> 的災難</strong>：透過父類指標 <code>delete basePtr;</code> 指向子類物件時，若 <code>~Base()</code> 非虛擬函式，會觸發 Early Binding 而<strong>只執行 <code>~Base()</code></strong>，子類資源未釋放 → <strong>Undefined Behavior（未定義行為）與 Memory Leak（記憶體洩漏）</strong>。",
            "<strong>筆試鐵則</strong>：只要類別可能被繼承（或含有任何 <code>virtual</code> 函式），父類別的解構子就應宣告為 <code>virtual ~Base() = default;</code>。"
          ]
        },
        {
          heading: "4. 多型三大分類（Inclusion / Ad-Hoc / Parametric）",
          table: {
            headers: ["多型種類", "C++ 實作機制", "決定時機", "課程經典範例"],
            rows: [
              ["Inclusion（子型別多型）", "繼承 + <code>virtual</code> + 父類指標／參考", "執行期（動態多型）", "佇列熔爐 <code>vector&lt;shared_ptr&lt;SmeltableOre&gt;&gt;</code> 統一呼叫 <code>Smelt()</code>"],
              ["Ad-Hoc：Function Overloading", "同名函式、不同參數個數或型別（Function Matching）", "編譯期（靜態多型）", "<code>Mine(Block)</code> vs <code>Mine(Block, Tool*)</code>；<code>CropBlock</code> 傳木斧／鑽石斧"],
              ["Ad-Hoc：Operator Overloading", "重新定義 <code>operator+</code> 等運算子（<code>A + B</code> 等價 <code>A.operator+(B)</code>）", "編譯期（靜態多型）", "<code>Location operator+(const Location&amp; other)</code> 位移相加（註：<code>::</code>, <code>.</code>, <code>?:</code>, <code>sizeof</code> 不可多載）"],
              ["Parametric（參數多型）", "樣板 <code>template &lt;typename T&gt;</code>（Class / Function Template）", "編譯期（Template Instantiation + Early Binding）", "泛型礦石堆疊 <code>Stack&lt;T&gt;</code>、批次燒製 <code>smelt_many</code>（實作須寫在 <code>.hpp</code>）"]
            ]
          }
        },
        {
          heading: "5. Overloading（多載）vs Override（覆寫）必考對照表",
          table: {
            headers: ["比較項目", "Overloading（函式多載）", "Override（函式覆寫）"],
            rows: [
              ["發生位置", "同一個類別（或同一作用域）中", "必須在繼承關係（父子類別）中"],
              ["函式名稱", "相同", "相同"],
              ["參數 Signature", "<strong>必須不同</strong>（數量、型別或順序；僅回傳值不同無法多載）", "<strong>必須完全相同</strong>（含 <code>const</code> 修飾）"],
              ["是否需要 <code>virtual</code>", "不需要", "需要（父類標記 <code>virtual</code>，子類建議加 <code>override</code>）"],
              ["決定時間點", "編譯時期（靜態多型 / Early Binding）", "執行時期（動態多型 / Late Binding）"]
            ]
          }
        },
        {
          heading: "6. Duck Typing（鴨子型別）",
          bullets: [
            "「如果牠看起來像鴨子、叫起來像鴨子，那牠就是鴨子。」C++ Template 在編譯期只檢查型別 <code>T</code> 是否具備所需的函式（例如有沒有 <code>Smelt()</code>），不管 <code>T</code> 是否繼承某父類。",
            "<strong>優點</strong>：彈性高（木頭 <code>Wood</code> 只要有 <code>Smelt()</code> 就能放進熔爐 <code>Stack&lt;T&gt;</code>）。",
            "<strong>缺點／濫用風險</strong>：非預期的型別（例如「學鴨子叫的人」）若剛好有同名函式也會通過編譯；若要嚴格約束型別契約，應改用<strong>介面（Interface）</strong>或繼承多型。"
          ]
        }
      ]
    },
    {
      id: "cs-ch8",
      badge: "CH8 核心必考（35%）",
      badgeClass: "badge-ch8",
      title: "第捌章：組合與介面（Composition & Interface）核心觀念速查",
      summary: "涵蓋組合、物件委派、聚合與 Double Free、介面、耦合、鑽石問題、Combining Interface、Template Issue 與依賴注入（DI）。",
      sections: [
        {
          heading: "1. 組合（Composition）、物件委派（Object Delegation）與聚合（Aggregation）",
          table: {
            headers: ["比較維度", "組合（Composition）", "聚合（Aggregation）"],
            rows: [
              ["關係強度", "強 Has-A（整體<strong>擁有</strong>部分所有權）", "弱 Has-A（外部物件<strong>委派</strong>進來，各自獨立）"],
              ["生命週期", "綁定在一起：整體銷毀時，成員<strong>必須一起釋放</strong>", "彼此獨立：容器銷毀時，成員<strong>不應該被釋放</strong>"],
              ["記憶體陷阱", "若成員是 raw pointer 且忘記釋放 → Memory Leak", "若在容器 Destructor 誤刪外部指標 → <strong>Double Free</strong>（可用 <code>std::shared_ptr</code> 優化）"],
              ["課程範例", "極限模式玩家與裝備（頭盔／胸甲）、筆電與電池／螢幕", "附魔台與放入的武器、展示櫃（Showcase）與蛋糕（Cake）"]
            ]
          }
        },
        {
          heading: "2. 介面（Interface）與抽象類別（Abstract Class）",
          bullets: [
            "<strong>C++ 實作方式</strong>：使用只包含<strong>純虛擬函式（Pure Virtual Function，<code>= 0</code>）</strong>與 <code>virtual</code> 解構子的類別，慣例以 <code>I</code> 開頭命名（如 <code>ICharacterAttackable</code>、<code>ISmeltable</code>）。",
            "<strong>不可實例化</strong>：含有任何純虛擬函式的類別即為抽象類別，<strong>無法直接建立物件實例</strong>（會編譯錯誤），具體子類必須實作所有純虛擬函式。",
            "<strong>設計思維差異</strong>：繼承從「類別衍伸（Is-A）」出發；介面從「具備哪些 Function 能力（Can-Do）」出發，完美解決「仙人掌不是怪物（Mob）但一樣能攻擊玩家」的語意衝突。"
          ]
        },
        {
          heading: "3. 耦合（Coupling）與「利用組合與介面取代繼承」",
          bullets: [
            "<strong>耦合度</strong>：衡量新增或修改一個功能時，會波及多少其他類別的經驗法則。長繼承鏈（如 <code>Mob → Attackable/Shootable</code>）會導致<strong>高耦合</strong>。",
            "<strong>扁平化繼承鏈</strong>：將共用資料／邏輯拆成組合成員（如 <code>MobHealth</code>、<code>MobAttack</code>），再用細粒度介面（<code>IAttackable</code>、<code>IShootable</code>、<code>IExplodable</code>）規範行為，大幅降低耦合度。",
            "<strong>Combining Interface（組合介面）</strong>：透過多重繼承「純介面」自由組裝怪物能力（例如凋零怪 = <code>IFloatable</code> + <code>IShootable</code> + <code>IExplodable</code>），完全不會影響既有類別。"
          ]
        },
        {
          heading: "4. 鑽石問題（The Diamond Problem）與解法",
          bullets: [
            "<strong>成因</strong>：多重繼承時，若 <code>Attackable</code> 與 <code>Floatable</code> 都繼承自 <code>Mob</code>，而 <code>EnderDragon</code> 同時繼承兩者，物件內部會存在<strong>兩份 <code>Mob</code> 的成員與函式</strong>，呼叫時產生 <strong>Ambiguous（歧異）編譯錯誤</strong>。",
            "<strong>課程首選解法（架構面）</strong>：改用<strong>組合與介面</strong>將繼承鏈扁平化（把 <code>Mob</code> 資料拆成組合成員，<code>IAttackable</code> / <code>IFloatable</code> 改為無狀態純介面），從根本消除鑽石結構。",
            "<strong>C++ 語法面解法</strong>：使用<strong>虛擬繼承（Virtual Inheritance）</strong> <code>class Attackable : virtual public Mob</code>，使最底層子類只共享同一份基底類別實例。"
          ]
        },
        {
          heading: "5. Template Issue 與選用建議（繼承 vs 組合與介面）",
          bullets: [
            "<strong>Template Issue</strong>：當樣板對 <code>T</code> 的最小需求很複雜（須同時支援 <code>Smelt()</code>、<code>Count()</code>、<code>GetSmeltTime()</code>），使用者必須翻閱樣板實作細節才懂；改用介面（如 <code>ISmeltable</code>）即可讓需求一目了然。",
            "<strong>組合的缺點</strong>：會產生大量轉接／重複程式碼（<strong>Redundant / Boilerplate Code</strong>，如 <code>CustomStack</code> 需逐一包裝 <code>push()</code>、<code>pop()</code>、<code>size()</code>）。",
            "<strong>何時適合用繼承</strong>：需求穩定不易大幅變動（如蛋糕只有酸甜苦鹹）、或是設計給外部開發者擴充的框架／API，希望隱藏底層細節並提升整潔度時。使用繼承時須嚴守封裝（資料放 <code>private</code>，僅將受控 API 放 <code>protected</code>）。"
          ]
        },
        {
          heading: "6. 依賴注入（Dependency Injection, DI）",
          bullets: [
            "<strong>核心觀念</strong>：DI 是一種設計模式（非 C++ 關鍵字）。當類別 A 需要類別 B 的功能即為「依賴」；由<strong>外部將依賴物件傳入</strong>（而非在 A 內部自己寫死建立），即為「注入」。",
            "<strong>常見形式</strong>：<strong>建構子注入（Constructor Injection）</strong>，如 <code>Furnace(std::shared_ptr&lt;ISmeltable&gt; item)</code>。",
            "<strong>兩大優勢</strong>：(1) 避免組合多成員時建構子參數爆炸，維護更簡單；(2) 搭配抽象介面 <code>ISmeltable</code>，熔爐不依賴具體物品，免寫大量 <code>if-else</code>，可自由替換鐵礦、木頭、生肉，實現<strong>低耦合</strong>。"
          ]
        }
      ]
    },
    {
      id: "cs-ch1-6",
      badge: "CH1–CH6 基礎（30%）",
      badgeClass: "badge-base",
      title: "CH1–CH6 前期基礎快速對照表",
      summary: "涵蓋 C++ 核心語法、封裝權限、繼承初始化列表、建構／解構順序、深淺拷貝與 const / static。",
      sections: [
        {
          heading: "1. 存取修飾字與繼承權限對照",
          table: {
            headers: ["存取修飾字", "同類別內部", "衍生子類別內部", "類別外部（如 main）"],
            rows: [
              ["<code>public</code>", "可存取", "可存取", "可存取"],
              ["<code>protected</code>", "可存取", "可存取", "不可存取"],
              ["<code>private</code>", "可存取", "<strong>不可直接存取</strong>（須透過父類介面）", "不可存取"]
            ]
          }
        },
        {
          heading: "2. 建構子、Initializer List 與建構／解構順序",
          bullets: [
            "<strong>Initializer List（初始化列表）</strong>：語法 <code>Derived(int a) : Base(a), x(10) {}</code>。當父類無預設建構子、或類別含有 <code>const</code> 成員／Reference（參考）成員時，<strong>必須</strong>使用初始化列表。",
            "<strong>執行順序口訣</strong>：建構時「<strong>先父類、再組合成員（依宣告順序）、最後子類本體</strong>」；解構時「<strong>完全相反（先子類、再成員、最後父類）</strong>」。",
            "<strong><code>final</code> 關鍵字</strong>：加在類別後（<code>class A final</code>）禁止被繼承；加在虛擬函式後禁止子類再 <code>override</code>。"
          ]
        },
        {
          heading: "3. C++ 基礎易錯點（指標／參考、深淺拷貝、const / static / Include Guard）",
          bullets: [
            "<strong>Pointer（指標）vs Reference（參考）</strong>：參考是變數的別名，宣告時<strong>必須初始化</strong>且不可改綁其他物件、不可為 <code>nullptr</code>；指標可為 <code>nullptr</code> 也能重新指向。",
            "<strong>Shallow Copy（淺拷貝）vs Deep Copy（深拷貝）</strong>：類別含有動態配置指標（<code>new</code>）時，預設 Copy Constructor 只複製位址（淺拷貝），離開作用域會導致 <strong>Double Free</strong>；須自訂 Copy Constructor 配置獨立記憶體（深拷貝）。",
            "<strong><code>const</code> 與 <code>static</code></strong>：<code>const</code> 成員函式（如 <code>int getHP() const</code>）保證不修改物件狀態，可供 <code>const</code> 物件呼叫；<code>static</code> 成員變數由所有物件共享一份記憶體。",
            "<strong><code>\\n</code> vs <code>std::endl</code></strong>：<code>std::endl</code> 除了換行還會強制 <strong>flush buffer</strong>，大量輸出時效能較差，一般建議用 <code>\\n</code>。",
            "<strong>Include Guard（<code>#ifndef</code> / <code>#pragma once</code>）</strong>：防止同一個 Header 檔在編譯單元中被重複引入導致重複定義（redefinition）編譯錯誤。",
            "<strong><code>struct</code> vs <code>class</code></strong>：在 C++ 中唯一語法差異為預設存取權限（<code>struct</code> 預設 <code>public</code>，<code>class</code> 預設 <code>private</code>）。"
          ]
        }
      ]
    }
  ],

  // ----------------------------------------------------------
};
