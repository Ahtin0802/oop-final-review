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
  // 二、主筆試題庫（共 40 題：CH7 14題 + CH8 14題 + CH1-6 12題）
  // ----------------------------------------------------------
  questions: [
    // ==================== CH7 多型（14 題） ====================
    {
      id: "Q01",
      chapter: "CH7",
      chapterName: "CH7 多型",
      type: "mcq",
      conceptTag: "virtual-binding",
      title: "缺少 virtual 關鍵字的函式繫結結果",
      prompt: "在 Minecraft 挖礦範例中，父類別 <code>OreStone</code> 定義了 <code>std::string GetOre()</code>（<strong>未加上 <code>virtual</code></strong>）回傳 <code>\"Unknown Ore\"</code>；子類別 <code>RedStoneOreStone</code> 繼承它並定義同名函式回傳 <code>\"Red Stone\"</code>。若執行：<br><code>std::shared_ptr&lt;OreStone&gt; stone = std::make_shared&lt;RedStoneOreStone&gt;();</code><br><code>std::cout &lt;&lt; stone-&gt;GetOre();</code><br>請問程式會發生什麼結果？",
      options: [
        "A. 編譯錯誤，因為父類別沒有加上 virtual 關鍵字",
        "B. 輸出 \"Red Stone\"，因為指標實際指向 RedStoneOreStone",
        "C. 輸出 \"Unknown Ore\"，因為未加 virtual 會採 Early Binding 直接綁定父類定義",
        "D. 執行期當機（Runtime Error），因為發生 Object Slicing"
      ],
      answer: 2,
      hint: "想想 C++ 沒有加上 virtual 時，編譯器是在「編譯期」還是「執行期」決定要呼叫哪個函式？",
      explanation: "在 C++ 中，沒有加上 <code>virtual</code> 的成員函式一律採用 <strong>Early Binding（靜態繫結）</strong>。編譯器在編譯時期只看指標的宣告型別（<code>OreStone</code>），因此直接綁定 <code>OreStone::GetOre()</code>，輸出 <code>\"Unknown Ore\"</code>。唯有父類加上 <code>virtual</code> 才會啟用 Late Binding（動態繫結）。"
    },
    {
      id: "Q02",
      chapter: "CH7",
      chapterName: "CH7 多型",
      type: "trace",
      conceptTag: "object-slicing",
      title: "程式碼追蹤：物件實作 vs 指標實作（Object Slicing）",
      prompt: "閱讀以下 C++ 程式碼，請問 <code>main()</code> 執行後的精確輸出為何？",
      code: `#include <iostream>
#include <string>
using namespace std;

class OreStone {
public:
    virtual string GetOre() const { return "Unknown"; }
    virtual ~OreStone() = default;
};

class DiamondOre : public OreStone {
public:
    string GetOre() const override { return "Diamond"; }
};

void showByValue(OreStone o) { cout << o.GetOre() << " "; }
void showByRef(const OreStone& o) { cout << o.GetOre() << " "; }

int main() {
    DiamondOre d;
    OreStone baseObj = d;
    OreStone* basePtr = &d;
    cout << baseObj.GetOre() << " ";
    cout << basePtr->GetOre() << " ";
    showByValue(d);
    showByRef(d);
    return 0;
}`,
      options: [
        "A. Diamond Diamond Diamond Diamond",
        "B. Unknown Diamond Unknown Diamond",
        "C. Unknown Diamond Diamond Diamond",
        "D. Unknown Unknown Unknown Diamond"
      ],
      answer: 1,
      hint: "注意哪些地方是「傳值／值複製（By Value）」，哪些地方是「指標或參考（Pointer / Reference）」！",
      explanation: "1. <code>OreStone baseObj = d;</code> 發生 <strong>Object Slicing（物件切割）</strong>，<code>baseObj</code> 本身是純 <code>OreStone</code> 物件，呼叫 <code>GetOre()</code> 輸出 <code>Unknown</code>。<br>2. <code>basePtr-&gt;GetOre()</code> 透過父類指標觸發動態多型，輸出 <code>Diamond</code>。<br>3. <code>showByValue(d)</code> 參數為傳值，再次發生 Object Slicing，輸出 <code>Unknown</code>。<br>4. <code>showByRef(d)</code> 透過參考傳遞保有動態多型，輸出 <code>Diamond</code>。故為 <code>Unknown Diamond Unknown Diamond</code>。"
    },
    {
      id: "Q03",
      chapter: "CH7",
      chapterName: "CH7 多型",
      type: "mcq",
      conceptTag: "object-slicing",
      title: "Object Casting 後呼叫子類獨有成員函式",
      prompt: "承續 Minecraft 範例，<code>RedStoneOreStone</code> 除了覆寫 <code>OreStone</code> 的 <code>virtual GetOre()</code> 外，還額外新增了一個自己的函式 <code>ShineStoneTexture()</code>。若執行：<br><code>std::shared_ptr&lt;OreStone&gt; stone = std::make_shared&lt;RedStoneOreStone&gt;();</code><br><code>stone-&gt;ShineStoneTexture();</code><br>請問會發生什麼事？",
      options: [
        "A. 正常執行，因為 stone 實際上指向 RedStoneOreStone 物件",
        "B. 編譯錯誤，因為經過 Object Casting 後，stone 的介面（function signature）退化為 OreStone，看不到子類獨有函式",
        "C. 執行期丟出例外，因為 ShineStoneTexture() 沒有加上 virtual",
        "D. 正常編譯，但呼叫時不會有任何動作"
      ],
      answer: 1,
      hint: "回想 Ch7 講義 p.26–27：透過父類別指標操作子類別物件時，編譯器允許呼叫哪些函式？",
      explanation: "經過 Object Casting（Upcasting）成 <code>OreStone</code> 指標後，雖然記憶體中仍是 <code>RedStoneOreStone</code>，但編譯器只認得 <code>OreStone</code> 宣告的 function signature。由於 <code>OreStone</code> 沒有 <code>ShineStoneTexture()</code>，因此直接呼叫會導致<strong>編譯錯誤（Compilation Error）</strong>。"
    },
    {
      id: "Q04",
      chapter: "CH7",
      chapterName: "CH7 多型",
      type: "trace",
      conceptTag: "virtual-destructor",
      title: "程式碼追蹤：解構鏈與 Virtual Destructor",
      prompt: "觀察以下程式，請問執行 <code>delete ptr;</code> 時會輸出什麼？",
      code: `#include <iostream>
using namespace std;

class Base {
public:
    Base() { cout << "B+ "; }
    virtual ~Base() { cout << "B- "; }
};

class Derived : public Base {
public:
    Derived() { cout << "D+ "; }
    ~Derived() { cout << "D- "; }
};

int main() {
    Base* ptr = new Derived();
    delete ptr;
    return 0;
}`,
      options: [
        "A. B+ D+ B-",
        "B. D+ B+ D- B-",
        "C. B+ D+ D- B-",
        "D. B+ D+ B- D-"
      ],
      answer: 2,
      hint: "建構子由上而下（父→子），且父類解構子有加上 virtual，解構鏈由下而上（子→父）！",
      explanation: "建構 <code>Derived</code> 時先呼叫 <code>Base()</code>（輸出 <code>B+</code>），再呼叫 <code>Derived()</code>（輸出 <code>D+</code>）。由於 <code>~Base()</code> 宣告為 <code>virtual</code>，<code>delete ptr</code> 會透過 Late Binding 先呼叫 <code>~Derived()</code>（輸出 <code>D-</code>），接著透過<strong>解構鏈（Destructor Chain）</strong>自動向上呼叫 <code>~Base()</code>（輸出 <code>B-</code>）。"
    },
    {
      id: "Q05",
      chapter: "CH7",
      chapterName: "CH7 多型",
      type: "debug",
      conceptTag: "virtual-destructor",
      title: "除錯與改錯：找出記憶體洩漏（Memory Leak）的元兇",
      prompt: "以下程式碼在執行結束前出現嚴重的記憶體洩漏與 Undefined Behavior，請問最根本的錯誤與修正方式為何？",
      code: `class OreStone {
public:
    ~OreStone() { /* 釋放基底資源 */ }
    virtual std::string GetOre() { return "Unknown"; }
};

class RedStoneOre : public OreStone {
    int* particleBuffer;
public:
    RedStoneOre() { particleBuffer = new int[1024]; }
    ~RedStoneOre() { delete[] particleBuffer; }
    std::string GetOre() override { return "RedStone"; }
};

int main() {
    OreStone* ore = new RedStoneOre();
    delete ore;
}`,
      options: [
        "A. RedStoneOre 的解構子應該改寫為 delete particleBuffer;（不用中括號）",
        "B. OreStone 的解構子缺少 virtual，導致 delete ore 時 Early Binding 只呼叫 ~OreStone()，跳過 ~RedStoneOre() 造成 particleBuffer 洩漏",
        "C. main() 中應該改用 free(ore); 來釋放記憶體",
        "D. RedStoneOre 應該在解構子加上 override 才能編譯"
      ],
      answer: 1,
      hint: "當 delete 一個指向子類物件的父類指標時，若父類解構子不是 virtual 會發生什麼事？",
      explanation: "因為 <code>~OreStone()</code> 沒有加上 <code>virtual</code>，執行 <code>delete ore;</code> 時編譯器採用 Early Binding，只呼叫 <code>~OreStone()</code> 而不會執行 <code>~RedStoneOre()</code>，導致 <code>particleBuffer</code> 未被釋放（Memory Leak + Undefined Behavior）。正確修正：將父類解構子改為 <code>virtual ~OreStone()</code>。"
    },
    {
      id: "Q06",
      chapter: "CH7",
      chapterName: "CH7 多型",
      type: "mcq",
      conceptTag: "overloading-override",
      title: "多型三大分類配對（Inclusion / Ad-Hoc / Parametric）",
      prompt: "關於物件導向中三種常見多型（Polymorphism）的分類與 C++ 實作對應，下列敘述何者<strong>正確</strong>？",
      options: [
        "A. Function Overloading 與 Operator Overloading 屬於 Inclusion 多型",
        "B. 樣板（Template）屬於 Parametric 多型，在執行期動態繫結型別",
        "C. 透過繼承、virtual 與父類指標呼叫不同子類的 Smelt()，屬於 Inclusion 多型",
        "D. Operator Overloading 在 C++ 中可以重載包含 sizeof 與 :: 在內的所有運算子"
      ],
      answer: 2,
      hint: "核對 Ch7 講義大綱：Inclusion（繼承多型）、Ad-Hoc（函式／運算子多載）、Parametric（樣板）。",
      explanation: "A 錯：函式與運算子多載屬於 <strong>Ad-Hoc 多型</strong>。B 錯：Template 屬於 <strong>Parametric 多型</strong>，但在<strong>編譯期（Early Binding）</strong>進行樣板實例化。C 正確：佇列熔爐透過父類指標容器統一呼叫子類 <code>Smelt()</code> 正是 <strong>Inclusion 多型</strong>。D 錯：<code>::</code>、<code>.</code>、<code>.*</code>、<code>?:</code>、<code>sizeof</code> 在 C++ 中無法多載。"
    },
    {
      id: "Q07",
      chapter: "CH7",
      chapterName: "CH7 多型",
      type: "multi",
      conceptTag: "overloading-override",
      title: "多選題：Overloading（多載）vs Override（覆寫）",
      prompt: "下列關於 C++ 中 <strong>Function Overloading（多載）</strong>與 <strong>Function Override（覆寫）</strong>的比較，哪些敘述是<strong>正確的</strong>？（複選）",
      options: [
        "A. Overloading 發生在同一個類別／作用域內，參數簽章（數量或型別）必須不同",
        "B. 只要兩個同名函式的「回傳型別」不同，即使參數完全相同也能構成合法的 Function Overloading",
        "C. Override 必須發生在繼承關係中，且函式名稱與參數簽章須完全一致",
        "D. Overloading 是在編譯時期決定（靜態多型）；Override 搭配 virtual 是在執行時期決定（動態多型）",
        "E. 在 C++ 中，Overloading 也必須加上 virtual 關鍵字才能讓 Function Matching 生效"
      ],
      answer: [0, 2, 3],
      hint: "回想 Ch7 p.77 的必考對照表，特別注意「僅回傳型別不同」能不能多載！",
      explanation: "正確為 <strong>A、C、D</strong>。<br>B 錯：C++ 的 Function Matching 不看回傳型別，僅回傳型別不同無法構成多載，會導致編譯錯誤。<br>E 錯：Overloading 屬於編譯期靜態多型，不需要 <code>virtual</code>。"
    },
    {
      id: "Q08",
      chapter: "CH7",
      chapterName: "CH7 多型",
      type: "trace",
      conceptTag: "operator-overloading",
      title: "程式碼追蹤：Operator Overloading 座標位移",
      prompt: "以下為 Minecraft 玩家座標 <code>Location</code> 類別的運算子多載實作，請問輸出結果為何？",
      code: `#include <iostream>
using namespace std;

class Location {
public:
    int x, y;
    Location(int x, int y) : x(x), y(y) {}
    Location operator+(const Location& other) const {
        return Location(x + other.x, y + other.y);
    }
    Location operator+(int step) const {
        return Location(x + step, y + step);
    }
};

int main() {
    Location p1(2, 5), p2(3, -1);
    Location p3 = p1 + p2;
    Location p4 = p3 + 4;
    cout << "(" << p3.x << "," << p3.y << ") (" << p4.x << "," << p4.y << ")";
}`,
      options: [
        "A. (5,4) (9,8)",
        "B. (5,4) (9,4)",
        "C. (6,5) (10,9)",
        "D. 編譯錯誤，因為同一個類別不能多載兩個 operator+"
      ],
      answer: 0,
      hint: "<code>p1 + p2</code> 會呼叫 <code>p1.operator+(p2)</code>；<code>p3 + 4</code> 會透過 Function Matching 呼叫接受 <code>int</code> 的多載版本！",
      explanation: "同一個類別可以結合 Function Overloading 定義多個不同參數型別的 <code>operator+</code>（如講義 p.75 的 <code>Location + Vector</code>）。<code>p3 = (2+3, 5-1) = (5, 4)</code>；<code>p4 = (5+4, 4+4) = (9, 8)</code>。"
    },
    {
      id: "Q09",
      chapter: "CH7",
      chapterName: "CH7 多型",
      type: "mcq",
      conceptTag: "template-duck",
      title: "Class Template 實作位置與繫結時機",
      prompt: "關於 C++ 樣板（<code>template &lt;typename T&gt;</code>）的運作機制與實作規範，下列敘述何者<strong>正確</strong>？",
      options: [
        "A. Template 對型別 T 的成員函式呼叫是採用 Late Binding（執行期查 vtable）",
        "B. Template 的函式實作通常必須寫在 Header 檔（.hpp / .h）中，讓編譯器在編譯期看得到完整定義以進行實例化",
        "C. 放入 Stack&lt;T&gt; 的型別 T 必須在語法上強制繼承某個父類別，否則無法編譯",
        "D. 若樣板中呼叫了 ore.Smelt()，傳入 int 時會在執行期才發生錯誤"
      ],
      answer: 1,
      hint: "回想 Ch7 p.89：Template 是 Early Binding 還是 Late Binding？實作該放 .cpp 還是 header？",
      explanation: "C++ Template 採用 <strong>Early Binding（靜態繫結）</strong>與編譯期實例化（Template Instantiation），因此實作必須放在 Header 檔中讓編譯器可見（B 正確）。若傳入沒有 <code>Smelt()</code> 的 <code>int</code>，會在<strong>編譯期</strong>就報錯（D 錯）；且 C++ 樣板採 Duck Typing，不強制要求繼承父類（C 錯）。"
    },
    {
      id: "Q10",
      chapter: "CH7",
      chapterName: "CH7 多型",
      type: "mcq",
      conceptTag: "template-duck",
      title: "Duck Typing 的概念與潛在風險",
      prompt: "在課程中以「鴨子池」與「<code>Stack&lt;T&gt;</code> 燒製木頭／礦石」說明 <strong>Duck Typing</strong>。下列對 Duck Typing 的描述何者<strong>最準確</strong>？",
      options: [
        "A. Duck Typing 要求所有傳入的類別都必須繼承自 IDuck 介面",
        "B. 只要型別 T 支援樣板內呼叫的最小函式需求（如 Smelt()），不論它本質是不是礦石都能放進去；但也可能導致非預期的類別誤入（濫用）",
        "C. Duck Typing 是 C++ 獨有的關鍵字，用來取代 virtual",
        "D. 使用 Duck Typing 比使用介面（Interface）更容易一眼看出最小需求"
      ],
      answer: 1,
      hint: "「如果牠看起來像鴨子、叫起來像鴨子，那牠就是鴨子」——想想唐老鴨造型玩家混進鴨子池的例子！",
      explanation: "Duck Typing 只看物件「具備哪些行為／函式」而不檢查繼承關係。這讓木頭（Wood）也能放進 <code>Stack&lt;T&gt;</code> 燒製，但缺點是可能讓非預期的類別誤入，且需求不明確。若希望嚴格約束型別，應改用繼承多型或介面。"
    },
    {
      id: "Q11",
      chapter: "CH7",
      chapterName: "CH7 多型",
      type: "debug",
      conceptTag: "virtual-binding",
      title: "除錯與改錯：override 編譯失敗排查",
      prompt: "以下程式碼在編譯時報錯：<code>error: 'GetOre' marked 'override', but does not override</code>。請問原因為何？",
      code: `class OreStone {
public:
    virtual std::string GetOre() const { return "Unknown"; }
    virtual ~OreStone() = default;
};

class GoldOre : public OreStone {
public:
    std::string GetOre() override { return "Gold"; }
};`,
      options: [
        "A. GoldOre 的 GetOre() 前面也必須強制寫上 virtual 才能搭配 override",
        "B. 父類 GetOre() 是 const 成員函式，但子類忘記加上 const，導致函式簽章（Signature）不一致，沒有成功覆寫",
        "C. override 關鍵字不能用在回傳 std::string 的函式上",
        "D. OreStone 的解構子不能寫 = default"
      ],
      answer: 1,
      hint: "仔細比對父類與子類的 <code>GetOre()</code> 宣告，少了哪個關鍵字？",
      explanation: "在 C++ 中，成員函式後方的 <code>const</code> 是函式簽章（Signature）的一部分！父類為 <code>GetOre() const</code>，子類漏掉 <code>const</code> 會被視為不同簽章。這正是建議加上 <code>override</code> 的最大價值——能在編譯期就幫你抓出這種細微的覆寫失敗！"
    },
    {
      id: "Q12",
      chapter: "CH7",
      chapterName: "CH7 多型",
      type: "mcq",
      conceptTag: "virtual-binding",
      title: "佇列熔爐（Queue Furnace）使用 Inclusion 多型的優勢",
      prompt: "在 Ch7 佇列熔爐（Queue Furnace）案例中，原本用兩個 <code>vector</code> 分別存金礦與鐵礦，再用索引與 <code>if-else</code> 判斷要燒哪一種。改用 <strong>Inclusion 多型</strong>後，將容器改為 <code>std::vector&lt;std::shared_ptr&lt;SmeltableOre&gt;&gt;</code>。這樣改寫最主要的優點為何？",
      options: [
        "A. 可以讓程式在編譯期就完全消除指標與動態記憶體配置",
        "B. 未來新增銅礦、銀礦等 100 種新礦物時，熔爐類別不需要增加新容器與大量 if-else 特判，只需讓新礦物繼承 SmeltableOre 並覆寫 Smelt()",
        "C. 可以讓每種礦物不用實作 Smelt() 就能自動燒成錠",
        "D. 可以直接透過父類指標呼叫各種礦物獨有的特殊函式"
      ],
      answer: 1,
      hint: "想想當礦物從 2 種變成 100 種時，原本寫法 vs 多型寫法誰要改動熔爐程式碼？",
      explanation: "Inclusion 多型的核心價值在於：「利用父類別型態、接收不同子類別物件、做相同動作（<code>Smelt()</code>）、引發不同行為」，大幅消除針對具體型別的 <code>if-else</code> 特判，讓系統面對新礦物擴充時極易維護。"
    },
    {
      id: "Q13",
      chapter: "CH7",
      chapterName: "CH7 多型",
      type: "trace",
      conceptTag: "template-duck",
      title: "程式碼追蹤：Function Template 與 Function Overloading",
      prompt: "觀察以下程式，請問輸出結果為何？",
      code: `#include <iostream>
using namespace std;

template <typename T>
T pick(T a, T b) {
    cout << "[T] ";
    return (a > b) ? a : b;
}

int pick(int a, int b) {
    cout << "[Int] ";
    return (a > b) ? a : b;
}

int main() {
    cout << pick(3, 7) << " ";
    cout << pick(2.5, 1.2) << " ";
    cout << pick<int>(3, 7);
}`,
      options: [
        "A. [T] 7 [T] 2.5 [T] 7",
        "B. [Int] 7 [T] 2.5 [T] 7",
        "C. [Int] 7 [T] 2.5 [Int] 7",
        "D. 編譯錯誤，因為樣板與一般函式不能同名"
      ],
      answer: 1,
      hint: "C++ Function Matching 規則：當一般函式與樣板都能完美匹配時，優先選誰？而顯式指定 <code>&lt;int&gt;</code> 時又會選誰？",
      explanation: "1. <code>pick(3, 7)</code>：非樣板函式 <code>int pick(int, int)</code> 完美匹配，優先於樣板 → <code>[Int] 7</code>。<br>2. <code>pick(2.5, 1.2)</code>：推導為 <code>double</code>，呼叫樣板 → <code>[T] 2.5</code>。<br>3. <code>pick&lt;int&gt;(3, 7)</code>：明確指定樣板參數，強制呼叫樣板 → <code>[T] 7</code>。"
    },
    {
      id: "Q14",
      chapter: "CH7",
      chapterName: "CH7 多型",
      type: "essay",
      conceptTag: "virtual-binding",
      title: "手寫程式與簡答：多型挖礦系統實作與原理",
      prompt: "（模擬期末手寫題，配分 15 分）<br>1. 請簡述 C++ 中 <strong>Early Binding</strong> 與 <strong>Late Binding</strong> 的差異，並說明為何父類別通常需要宣告 <strong>Virtual Destructor</strong>。<br>2. 請手寫 C++ 程式碼：定義基底類別 <code>OreStone</code>（含虛擬函式 <code>GetOre()</code> 與虛擬解構子），以及衍生類別 <code>RedStoneOreStone</code> 覆寫 <code>GetOre()</code> 回傳 <code>\"Red Stone\"</code>，並在 <code>main()</code> 中示範以 <code>std::shared_ptr&lt;OreStone&gt;</code> 達成多型呼叫。",
      rubric: [
        "正確區分 Early Binding（編譯期決定，無 virtual）與 Late Binding（執行期依實際物件型別決定，有 virtual）",
        "正確說明 Virtual Destructor 的必要性：確保透過父類指標 delete 子類時，能沿解構鏈先執行子類解構子再執行父類解構子，避免 Memory Leak / Undefined Behavior",
        "OreStone 正確宣告 virtual std::string GetOre() const 與 virtual ~OreStone() = default;",
        "RedStoneOreStone 正確使用 public 繼承並以 override 覆寫 GetOre()",
        "main() 正確使用 std::shared_ptr<OreStone> = std::make_shared<RedStoneOreStone>() 並呼叫 ->GetOre()"
      ],
      modelAnswer: `【觀念簡答】
1. Early Binding（靜態繫結）在編譯時期即依指標/變數的宣告型別綁定函式（未加 virtual）；
   Late Binding（動態繫結）在執行時期透過 vptr/vtable 尋找實際指向之子類別函式定義（加上 virtual）。
2. Virtual Destructor：若透過父類指標釋放子類物件，未加 virtual 會 Early Binding 只呼叫父類解構子，導致子類資源無法釋放（Memory Leak / Undefined Behavior）。加上 virtual 後才能透過解構鏈由子類一路釋放至父類。

【標準程式碼】
#include <iostream>
#include <memory>
#include <string>

class OreStone {
public:
    virtual std::string GetOre() const {
        return "Unknown Ore";
    }
    virtual ~OreStone() = default;
};

class RedStoneOreStone : public OreStone {
public:
    std::string GetOre() const override {
        return "Red Stone";
    }
};

int main() {
    std::shared_ptr<OreStone> stone = std::make_shared<RedStoneOreStone>();
    std::cout << stone->GetOre() << "\\n"; // 輸出: Red Stone
    return 0;
}`
    },

    // ==================== CH8 組合與介面（14 題） ====================
    {
      id: "Q15",
      chapter: "CH8",
      chapterName: "CH8 組合與介面",
      type: "mcq",
      conceptTag: "composition-aggregation",
      title: "組合（Composition）vs 聚合（Aggregation）的核心差異",
      prompt: "在 Ch8 課程中，以「極限模式玩家與裝備（筆電與電池）」對比「展示櫃與蛋糕（附魔台與武器）」。請問判斷一個類別成員關係屬於<strong>組合（Composition）</strong>還是<strong>聚合（Aggregation）</strong>的最核心依據為何？",
      options: [
        "A. 成員變數是否宣告為 private",
        "B. 類別是否「擁有」該成員的所有權（生命週期是否綁定）：擁有所有權且容器銷毀時應一併釋放為組合；僅委派進入、容器銷毀時不應釋放為聚合",
        "C. 成員數量是否超過 4 個",
        "D. 是否使用 virtual 關鍵字"
      ],
      answer: 1,
      hint: "想想把附魔台或展示櫃拆掉時，裡面的武器或蛋糕應該跟著消失嗎？",
      explanation: "<strong>組合（Composition）</strong>代表類別擁有成員的所有權，生命週期綁定，容器解構時一併釋放（如玩家與裝備、筆電與電池）；<strong>聚合（Aggregation）</strong>代表成員只是「委派」進入容器，生命週期獨立，容器銷毀時<strong>不應釋放</strong>該成員（如展示櫃與蛋糕、附魔台與武器）。"
    },
    {
      id: "Q16",
      chapter: "CH8",
      chapterName: "CH8 組合與介面",
      type: "debug",
      conceptTag: "composition-aggregation",
      title: "除錯與改錯：聚合（Aggregation）誤刪指標導致 Double Free",
      prompt: "以下展示櫃（<code>Showcase</code>）與蛋糕（<code>Cake</code>）屬聚合關係，但程式結束時卻發生崩潰（<strong>Double Free</strong>）。請問原因與最佳修正為何？",
      code: `class Cake { /* ... */ };

class Showcase {
    Cake* cake;
public:
    Showcase(Cake* c) : cake(c) {}
    ~Showcase() { delete cake; } // 這裡有問題！
};

int main() {
    Cake* myCake = new Cake();
    {
        Showcase box(myCake);
    } // box 離開作用域呼叫 ~Showcase()
    delete myCake; // 崩潰！
}`,
      options: [
        "A. Showcase 不應該把 cake 宣告成 private",
        "B. Showcase 僅為聚合關係並不擁有 myCake，不應在 ~Showcase() 中 delete cake；刪除該行（或改用 std::shared_ptr 管理共享生命週期）即可避免 Double Free",
        "C. 應該在 main() 把 delete myCake; 改成 delete[] myCake;",
        "D. Cake 必須繼承 Showcase 才能避免 Double Free"
      ],
      answer: 1,
      hint: "追蹤 <code>myCake</code> 總共被 <code>delete</code> 了幾次！",
      explanation: "<code>box</code> 離開區塊時呼叫 <code>~Showcase()</code> 已經把 <code>myCake</code> 釋放一次，隨後 <code>main()</code> 結尾又執行 <code>delete myCake;</code>，造成同一塊記憶體被釋放兩次（<strong>Double Free</strong>）。聚合關係中容器不擁有委派物件，不應在解構子釋放它（或可如講義 p.26 所述改用 <code>std::shared_ptr</code>）。"
    },
    {
      id: "Q17",
      chapter: "CH8",
      chapterName: "CH8 組合與介面",
      type: "mcq",
      conceptTag: "composition-aggregation",
      title: "物件委派（Object Delegation）的設計精神",
      prompt: "在 Minecraft 附魔台（<code>EnhancementTable</code>）範例中，下列哪一種設計最符合<strong>物件委派（Object Delegation）</strong>的精神？",
      options: [
        "A. 讓武器類別直接繼承 EnhancementTable",
        "B. 外部先從 EnhancementTable 拿出附魔屬性，再由外部手動加到武器上",
        "C. 將武器物件委派（傳入）給 EnhancementTable，由附魔台的 EnhanceEquipment() 負責幫武器加上附魔",
        "D. 把所有附魔邏輯全部寫在 main() 函式裡"
      ],
      answer: 2,
      hint: "回想 Ch8 p.18–20：附魔這個動作應該由「誰」來幫忙完成比較符合直覺與遊戲邏輯？",
      explanation: "物件委派（Object Delegation）是將裝備／物件委派進入負責處理的類別（<code>EnhancementTable</code>）中，由該類別的方法完成操作（如 <code>EnhanceEquipment(index)</code>），而非把內部資料抽出來在外面硬拼，更直觀且封裝性更好。"
    },
    {
      id: "Q18",
      chapter: "CH8",
      chapterName: "CH8 組合與介面",
      type: "mcq",
      conceptTag: "interface-coupling",
      title: "介面（Interface）與繼承的設計出發點差異（仙人掌案例）",
      prompt: "在 Minecraft 中，殭屍、史萊姆與「仙人掌（植物）」都會在接觸玩家時造成傷害。課程中建議定義 <code>ICharacterAttackable</code> 介面而非讓仙人掌繼承 <code>Mob</code>（怪物）。請問最主要的原因為何？",
      options: [
        "A. C++ 語法禁止植物類別繼承怪物類別",
        "B. 繼承是從「類別衍伸（Is-A）」出發，仙人掌本質不是怪物；介面是從「具備什麼 Function 能力（Can-Do）」出發，且透過 Pure Virtual Function 強制實作 Attack()",
        "C. 介面可以讓仙人掌不需要實作 Attack() 就能直接編譯",
        "D. 使用介面可以讓程式執行速度變快十倍"
      ],
      answer: 1,
      hint: "思考 Ch8 p.34–39：「仙人掌是一種怪物嗎？」vs「仙人掌具有會攻擊玩家的功能嗎？」",
      explanation: "繼承強調語意上的父子衍伸關係（Is-A），硬讓仙人掌繼承 <code>Mob</code> 會破壞概念一致性；介面（以 <code>I</code> 開頭，含 Pure Virtual Function <code>= 0</code>）則聚焦於「共同的 Function 能力」，讓不同本質的類別都能統一以 <code>ICharacterAttackable</code> 進行多型操作。"
    },
    {
      id: "Q19",
      chapter: "CH8",
      chapterName: "CH8 組合與介面",
      type: "debug",
      conceptTag: "interface-coupling",
      title: "除錯與改錯：抽象類別（含 Pure Virtual Function）無法實例化",
      prompt: "在 Ch8 嘗試「直接把父類 <code>Mob</code> 當作組合成員」時，若 <code>Mob</code> 含有純虛擬函式，以下程式碼會發生什麼問題？",
      code: `class Mob {
public:
    virtual void Attack() = 0; // Pure Virtual Function
    virtual ~Mob() = default;
};

class Zombie {
    Mob coreMob; // 企圖直接把 Mob 當作值成員
public:
    void DoAttack() { coreMob.Attack(); }
};`,
      options: [
        "A. 正常編譯，執行時 coreMob.Attack() 會什麼都不做",
        "B. 編譯錯誤！因為含有 Pure Virtual Function 的類別屬於抽象類別（Abstract Class），無法直接被實例化（instantiated）成物件成員",
        "C. 只有把 Attack() 改成 private 就能編譯",
        "D. 執行期會發生記憶體洩漏"
      ],
      answer: 1,
      hint: "回想 Ch8 p.58：含有 Pure Virtual Function（<code>= 0</code>）的 Class 能不能直接建立實例？",
      explanation: "只要類別中存在至少一個純虛擬函式（<code>= 0</code>），它就是<strong>抽象類別（Abstract Class）</strong>，編譯器禁止直接實例化該型別的物件（但可以宣告指標或參考，如 <code>shared_ptr&lt;Mob&gt;</code>）。解法是將具體資料拆成一般組合成員（如 <code>MobHealth</code>），並讓類別繼承純介面。"
    },
    {
      id: "Q20",
      chapter: "CH8",
      chapterName: "CH8 組合與介面",
      type: "multi",
      conceptTag: "interface-coupling",
      title: "多選題：耦合（Coupling）與繼承／組合的權衡",
      prompt: "關於物件導向設計中的<strong>耦合（Coupling）</strong>與架構選擇，下列哪些敘述正確？（複選）",
      options: [
        "A. 耦合是用來評估新增或修改功能時，會波及多少其他類別的經驗法則",
        "B. 過深的「繼承鏈」容易造成高耦合，新增一個特例怪物（如骷顱弓箭手）可能迫使整組繼承架構重寫",
        "C. 只要改用「組合」，就絕對不會產生任何缺點，連重複程式碼都不會有",
        "D. 若某領域的類別特性非常穩定、幾乎不會有新變動（如蛋糕的酸甜苦鹹），適度使用繼承可維持較高的程式碼整潔度",
        "E. 利用組合與介面可以「扁平化繼承鏈」，有效降低耦合度並提升對新需求的適應力"
      ],
      answer: [0, 1, 3, 4],
      hint: "仔細檢查 C 選項：講義 p.93–94 提到「組合」有什麼缺點？",
      explanation: "正確為 <strong>A、B、D、E</strong>。<br>C 錯：組合並非沒有缺點！講義特別指出，組合常會造成<strong>大量轉接／重複程式碼（Redundant Code）</strong>（例如 <code>CustomStack</code> 需手動包裝 <code>push()</code>、<code>pop()</code>、<code>size()</code>）。設計時需在低耦合與程式碼整潔度之間做 Trade-off。"
    },
    {
      id: "Q21",
      chapter: "CH8",
      chapterName: "CH8 組合與介面",
      type: "trace",
      conceptTag: "diamond-problem",
      title: "程式碼追蹤／分析：鑽石問題（The Diamond Problem）",
      prompt: "閱讀以下「自製終界龍」多重繼承程式碼，請問編譯 <code>main()</code> 時會發生什麼狀況？",
      code: `class Mob {
public:
    int health = 100;
    int GetHealth() const { return health; }
};

class Attackable : public Mob { /* 近戰 */ };
class Floatable  : public Mob { /* 漂浮 */ };

class EnderDragon : public Attackable, public Floatable { };

int main() {
    EnderDragon dragon;
    int hp = dragon.GetHealth(); // 第 14 行
}`,
      options: [
        "A. 正常編譯，hp 等於 100",
        "B. 正常編譯，hp 等於 200（兩份加總）",
        "C. 第 14 行編譯錯誤（Ambiguous / 歧異），因為 EnderDragon 內部含有兩份 Mob 子物件，編譯器不知道要呼叫哪一條路徑的 GetHealth()",
        "D. 執行期會自動隨機挑選一個 GetHealth() 呼叫"
      ],
      answer: 2,
      hint: "畫出繼承圖：<code>Mob</code> 在頂端，中間分叉 <code>Attackable</code> 與 <code>Floatable</code>，底部匯合 <code>EnderDragon</code>！",
      explanation: "這就是經典的 <strong>鑽石問題（The Diamond Problem）</strong>！由於 <code>Attackable</code> 與 <code>Floatable</code> 各自一般繼承了 <code>Mob</code>，<code>EnderDragon</code> 內部會擁有兩份獨立的 <code>Mob</code> 成員，呼叫 <code>dragon.GetHealth()</code> 會產生 <strong>Ambiguous（歧異）</strong>編譯錯誤。"
    },
    {
      id: "Q22",
      chapter: "CH8",
      chapterName: "CH8 組合與介面",
      type: "multi",
      conceptTag: "diamond-problem",
      title: "多選題：解決鑽石問題（Diamond Problem）的方法",
      prompt: "針對上一題「自製終界龍」的鑽石問題，下列哪些做法可以有效解決此問題？（複選）",
      options: [
        "A. 課程推薦設計法：透過「組合與介面」扁平化繼承鏈，將 Mob 的 Health 等資料改為組合成員，並將 IAttackable、IFloatable 改為純介面",
        "B. C++ 語法解法：讓 Attackable 與 Floatable 使用虛擬繼承（virtual public Mob），使 EnderDragon 只共享一份 Mob 實例",
        "C. 把 Mob 的所有成員都改成 private 即可消除兩份 Mob 副本",
        "D. 把 EnderDragon 宣告成 struct 而非 class"
      ],
      answer: [0, 1],
      hint: "從「OOP 架構設計（Ch8 講義主推）」與「C++ 語言特性」兩個角度思考！",
      explanation: "正確為 <strong>A、B</strong>。<br>A（架構面）：利用組合與介面扁平化繼承鏈，使鑽石結構根本不存在，是最乾淨且跨語言通用的解法。<br>B（C++ 語法面）：<code>virtual public Mob</code>（虛擬繼承）可確保最底層子類只保留單一共享的基底實例。<br>C、D 皆無法消除兩份 <code>Mob</code> 子物件。"
    },
    {
      id: "Q23",
      chapter: "CH8",
      chapterName: "CH8 組合與介面",
      type: "mcq",
      conceptTag: "interface-coupling",
      title: "Combining Interface（組合介面）的應用",
      prompt: "在 Ch8 講義中，面對新怪物「凋零怪（Wither）」（會漂浮、生成時爆炸、發射頭顱攻擊），透過 <strong>Combining Interface</strong> 的設計方式，我們該如何建立它？",
      options: [
        "A. 修改最底層的 Mob 父類別，直接把爆炸與射頭顱功能塞進 Mob",
        "B. 讓凋零怪同時實作既有的 IFloatable、IExplodable、IShootable 等純介面，強制實作對應函式，且完全不影響其他怪物類別",
        "C. 複製一份殭屍類別並把名稱改成凋零怪",
        "D. 使用 Template 讓凋零怪繼承所有怪物"
      ],
      answer: 1,
      hint: "回想 Ch8 p.78–82：定義好細粒度介面後，新怪物可以直接「組裝」哪些現有介面？",
      explanation: "<strong>Combining Interface</strong> 是先將各種能力拆成獨立純介面（<code>IAttackable</code>, <code>IShootable</code>, <code>IFloatable</code>, <code>IExplodable</code>），新增怪物時只需挑選需要的介面來實作，若缺新能力再新增一個介面即可，保有扁平化與高重用性，零波及既有類別。"
    },
    {
      id: "Q24",
      chapter: "CH8",
      chapterName: "CH8 組合與介面",
      type: "mcq",
      conceptTag: "template-duck",
      title: "Template Issue：以介面取代泛型解決最小需求不明確",
      prompt: "在 Ch8「Template Issue」單元中，原本的 <code>Stack&lt;T&gt;</code> 若要求 <code>T</code> 必須同時支援 <code>Smelt()</code>、<code>Count()</code>、<code>GetSmeltTime()</code> 等多個函式，使用泛型會遇到什麼痛點？課程提出什麼改進方式？",
      options: [
        "A. 痛點是泛型執行太慢；改進方式是全部改寫成 C 語言巨集",
        "B. 痛點是使用前必須翻閱 Stack 內部實作才能知道 T 的最小需求；改進方式是定義介面 ISmeltable 明確規範必備函式，讓容器接收 ISmeltable",
        "C. 痛點是 C++ 不支援 Class Template 呼叫成員函式；改進方式是改用 global function",
        "D. 痛點是 Template 無法放進 vector；改進方式是改用陣列"
      ],
      answer: 1,
      hint: "想想當 <code>T</code> 需要滿足 5 個以上函式時，別人要怎麼知道自己寫的類別能不能丟進 <code>Stack&lt;T&gt;</code>？",
      explanation: "泛型的最小需求隱藏在程式碼實作裡，需求變複雜時使用者很難一眼看穿。改用介面（如 <code>ISmeltable</code>）後，只要看介面宣告就能一目了然所有必須實作的函式契約，且編譯器會強制檢查！"
    },
    {
      id: "Q25",
      chapter: "CH8",
      chapterName: "CH8 組合與介面",
      type: "mcq",
      conceptTag: "dependency-injection",
      title: "依賴注入（Dependency Injection, DI）的核心定義",
      prompt: "關於<strong>依賴注入（Dependency Injection, DI）</strong>，下列敘述何者<strong>正確</strong>？",
      options: [
        "A. DI 是 C++20 新增的保留關鍵字",
        "B. DI 是指讓類別在自己的建構子內部用 new 建立所有需要的具體物件",
        "C. DI 是一種設計方式：把類別所需的依賴物件從外部提供（例如透過建構子參數傳入），而不是由類別自己寫死建立",
        "D. 使用 DI 就絕對不能搭配介面（Interface）或多型"
      ],
      answer: 2,
      hint: "把「依賴（Dependency）」與「注入（Injection）」兩個詞拆開來理解（Ch8 p.99–103）！",
      explanation: "DI 不是語法關鍵字，而是一種設計模式。A 依賴 B 是指 A 需要 B 的功能；「注入」則是把 B 由外部傳給 A（最常見為 <strong>Constructor Injection 建構子注入</strong>），搭配抽象介面（如 <code>shared_ptr&lt;ISmeltable&gt;</code>）即可讓 A 不綁死特定具體類別。"
    },
    {
      id: "Q26",
      chapter: "CH8",
      chapterName: "CH8 組合與介面",
      type: "trace",
      conceptTag: "dependency-injection",
      title: "程式碼追蹤：Constructor Injection 搭配介面多型",
      prompt: "閱讀以下採用依賴注入的 Minecraft 熔爐程式碼，請問輸出為何？",
      code: `#include <iostream>
#include <memory>
#include <string>
using namespace std;

class ISmeltable {
public:
    virtual string Smelt() const = 0;
    virtual ~ISmeltable() = default;
};

class IronOre : public ISmeltable {
public:
    string Smelt() const override { return "Iron Ingot"; }
};

class Wood : public ISmeltable {
public:
    string Smelt() const override { return "Charcoal"; }
};

class Furnace {
    shared_ptr<ISmeltable> item;
public:
    Furnace(shared_ptr<ISmeltable> target) : item(target) {}
    void Run() const { cout << "[" << item->Smelt() << "] "; }
};

int main() {
    Furnace f1(make_shared<IronOre>());
    Furnace f2(make_shared<Wood>());
    f1.Run();
    f2.Run();
}`,
      options: [
        "A. [Iron Ingot] [Charcoal]",
        "B. [ISmeltable] [ISmeltable]",
        "C. 編譯錯誤，因為 ISmeltable 是抽象類別不能放進 shared_ptr",
        "D. [Charcoal] [Charcoal]"
      ],
      answer: 0,
      hint: "<code>shared_ptr&lt;ISmeltable&gt;</code> 可以合法指向任何實作了 <code>ISmeltable</code> 的具體子類別物件！",
      explanation: "雖然抽象類別不能直接實例化，但完全可以宣告指向它的指標或智慧指標（<code>shared_ptr&lt;ISmeltable&gt;</code>）。<code>Furnace</code> 透過建構子注入分別接收 <code>IronOre</code> 與 <code>Wood</code>，呼叫 <code>Run()</code> 時經由 Late Binding 輸出 <code>[Iron Ingot] [Charcoal]</code>。"
    },
    {
      id: "Q27",
      chapter: "CH8",
      chapterName: "CH8 組合與介面",
      type: "essay",
      conceptTag: "composition-aggregation",
      title: "簡答申論：組合、聚合與鑽石問題的架構設計",
      prompt: "（模擬期末手寫申論題，配分 15 分）<br>1. 請以實際範例比較 <strong>Composition（組合）</strong>與 <strong>Aggregation（聚合）</strong>在「所有權」與「Destructor 記憶體釋放責任」上的差異，並說明若處理不當會分別造成什麼記憶體錯誤？<br>2. 請說明 <strong>The Diamond Problem（鑽石問題）</strong>如何發生，以及為何「組合與介面」能有效解決它？",
      rubric: [
        "正確界定 Composition：強擁有關係、生命週期綁定、Destructor 須釋放成員（未釋放會 Memory Leak），並舉出合理範例（如玩家與極限模式裝備、筆電與電池）",
        "正確界定 Aggregation：委派關係、生命週期獨立、Destructor 不應釋放成員（誤釋放會造成 Double Free），並舉出合理範例（如展示櫃與蛋糕、附魔台與武器）",
        "正確解釋 Diamond Problem：多重繼承下兩個父類皆繼承同一祖父類，導致底層子類擁有兩份祖父類成員，呼叫時產生 Ambiguous（歧異）編譯錯誤",
        "正確說明組合與介面解法：將共用屬性拆成組合成員、行為抽成純介面（Pure Virtual），扁平化繼承鏈消除鑽石結構"
      ],
      modelAnswer: `【標準答案】
1. Composition（組合）vs Aggregation（聚合）：
   - Composition（組合）：容器「擁有」成員的所有權，生命週期綁定（例：極限模式玩家與裝備、筆電與電池）。當容器解構時必須一併釋放成員，若忘記釋放動態配置成員會造成 Memory Leak。
   - Aggregation（聚合）：成員僅是從外部「委派」給容器使用，生命週期獨立（例：展示櫃與蛋糕、附魔台與武器）。當容器解構時「不應該」釋放該成員；若誤在容器 Destructor 中 delete，外部再次釋放時會造成 Double Free（亦可用 std::shared_ptr 妥善管理）。

2. Diamond Problem 與解法：
   - 成因：當 B 與 C 皆繼承自 A，而 D 同時繼承 B 與 C（多重繼承）時，D 內部會產生兩份 A 的成員與函式。當 D 呼叫 A 的成員時，編譯器無法判斷應走哪條路徑而產生 Ambiguous（歧異）錯誤。
   - 組合與介面解法：不讓 B、C 共同繼承具狀態的類別 A，而是將 A 的資料抽成組合成員（如 Health），把 B、C 改為純介面（如 IAttackable、IFloatable）。此舉能將繼承鏈「扁平化」為一層，從根本消除鑽石結構並降低耦合度。`
    },
    {
      id: "Q28",
      chapter: "CH8",
      chapterName: "CH8 組合與介面",
      type: "essay",
      conceptTag: "dependency-injection",
      title: "手寫程式與申論：以介面與依賴注入重構高耦合熔爐",
      prompt: "（模擬期末手寫題，配分 15 分）<br>原本的 <code>Furnace</code> 類別直接在內部寫死擁有一個 <code>IronOre</code> 成員，導致未來要燒木頭（<code>Wood</code>）或生肉（<code>RawMeat</code>）時必須大幅改寫 <code>Furnace</code>。<br>1. 請設計一個抽象介面 <code>ISmeltable</code>，並以<strong>建構子注入（Constructor Injection）</strong>改寫 <code>Furnace</code>，使其能燒煉任意實作 <code>ISmeltable</code> 的物品。<br>2. 請列舉使用依賴注入（DI）的<strong>兩大優勢</strong>。",
      rubric: [
        "正確定義抽象介面 ISmeltable，內含純虛擬函式 virtual std::string Smelt() const = 0; 與 virtual ~ISmeltable() = default;",
        "至少實作一個具體類別（如 IronOre 或 Wood）public 繼承 ISmeltable 並 override Smelt()",
        "Furnace 持有 std::shared_ptr<ISmeltable>（或 ISmeltable*）成員，並透過建構子從外部注入（Constructor Injection）",
        "清楚寫出兩大優勢：(1) 簡化多成員組合時的建構子參數維護；(2) 依賴抽象介面而非具體類別，降低耦合度、免寫大量 if-else，易於擴充與替換"
      ],
      modelAnswer: `【程式碼實作】
#include <iostream>
#include <memory>
#include <string>

class ISmeltable {
public:
    virtual std::string Smelt() const = 0;
    virtual ~ISmeltable() = default;
};

class IronOre : public ISmeltable {
public:
    std::string Smelt() const override { return "Iron Ingot"; }
};

class Wood : public ISmeltable {
public:
    std::string Smelt() const override { return "Charcoal"; }
};

class Furnace {
private:
    std::shared_ptr<ISmeltable> material;
public:
    // Constructor Injection（建構子注入）
    explicit Furnace(std::shared_ptr<ISmeltable> item) : material(std::move(item)) {}

    std::string Activate() const {
        return material->Smelt();
    }
};

【依賴注入兩大優勢】
1. 簡化建構子參數與維護：當類別組合多個複雜成員時，直接由外部建好物件注入，不必在建構子塞入所有成員的初始化參數。
2. 降低耦合度與高度可擴充性：Furnace 只依賴抽象介面 ISmeltable，不需要知道具體物品細節或寫大量 if-else 判斷；未來新增 RawMeat 只需實作 ISmeltable 即可直接注入，完全不用修改 Furnace 程式碼。`
    },

    // ==================== CH1–CH6 基礎回顧（12 題，30%） ====================
    {
      id: "Q29",
      chapter: "CH6",
      chapterName: "CH6 繼承基礎",
      type: "trace",
      conceptTag: "inheritance-init",
      title: "程式碼追蹤：多層繼承的建構與解構順序",
      prompt: "參考 Ch6 阿璃（<code>Ahri</code> → <code>Mage</code> → <code>Character</code>）的多層繼承結構，請問以下程式的輸出為何？",
      code: `#include <iostream>
using namespace std;

class Character {
public:
    Character() { cout << "C+ "; }
    ~Character() { cout << "C- "; }
};
class Mage : public Character {
public:
    Mage() { cout << "M+ "; }
    ~Mage() { cout << "M- "; }
};
class Ahri : public Mage {
public:
    Ahri() { cout << "A+ "; }
    ~Ahri() { cout << "A- "; }
};

int main() {
    Ahri ahri;
}`,
      options: [
        "A. A+ M+ C+ C- M- A-",
        "B. C+ M+ A+ C- M- A-",
        "C. C+ M+ A+ A- M- C-",
        "D. M+ C+ A+ A- C- M-"
      ],
      answer: 2,
      hint: "建構如蓋房子（從地基父類往上蓋），解構如拆房子（從屋頂子類往下拆）！",
      explanation: "建立區域變數 <code>ahri</code> 時，建構子依序執行 <code>Character()</code> → <code>Mage()</code> → <code>Ahri()</code>（輸出 <code>C+ M+ A+</code>）。離開 <code>main()</code> 作用域時，解構子按完全相反順序執行 <code>~Ahri()</code> → <code>~Mage()</code> → <code>~Character()</code>（輸出 <code>A- M- C-</code>）。"
    },
    {
      id: "Q30",
      chapter: "CH6",
      chapterName: "CH6 繼承基礎",
      type: "mcq",
      conceptTag: "inheritance-init",
      title: "Initializer List（初始化列表）的必要性",
      prompt: "在 C++ 中，下列哪一種情況<strong>必須</strong>使用建構子的 <strong>Initializer List（初始化列表）</strong>，而不能在建構子大括號 <code>{ }</code> 內用 <code>=</code> 賦值？",
      options: [
        "A. 類別中僅有一般的 int 或 double 成員變數",
        "B. 類別中含有 const 成員變數、Reference（參考）成員變數，或是父類別沒有無參數預設建構子時",
        "C. 類別中只有 static 成員變數時",
        "D. 類別中含有 virtual 函式時"
      ],
      answer: 1,
      hint: "思考哪些變數在進入建構子大括號 <code>{ }</code> 之前就必須完成初始化？",
      explanation: "進入建構子本體 <code>{ }</code> 之前，父類別與所有成員都必須完成初始化。因此 <code>const</code> 成員、參考（Reference）成員、以及沒有預設建構子的父類別或組合成員，都<strong>必須</strong>透過 Initializer List（如 <code>: Character(name, hp)</code>）初始化。"
    },
    {
      id: "Q31",
      chapter: "CH6",
      chapterName: "CH6 繼承基礎",
      type: "debug",
      conceptTag: "inheritance-init",
      title: "除錯與改錯：private 與 protected 權限控制",
      prompt: "以下程式碼在編譯 <code>Mage::LevelUp()</code> 時發生存取權限錯誤，請問錯誤行與修正方式為何？",
      code: `class Character {
private:
    int hp = 100;
protected:
    int mp = 50;
public:
    void addHp(int v) { hp += v; }
};

class Mage : public Character {
public:
    void LevelUp() {
        hp += 20; // Line A
        mp += 30; // Line B
    }
};`,
      options: [
        "A. Line B 錯誤，因為子類不能存取父類的 protected 成員",
        "B. Line A 錯誤，因為子類無法直接存取父類的 private 成員 hp；應改呼叫父類提供的 public/protected 方法 addHp(20)（或視封裝需求調整權限）",
        "C. Line A 與 Line B 都錯誤，子類只能存取 public 成員",
        "D. 兩行都正確，因為是 public 繼承"
      ],
      answer: 1,
      hint: "記住 Ch6 權限表：子類別能不能直接碰父類別的 <code>private</code> 變數？<code>protected</code> 呢？",
      explanation: "<code>private</code> 成員僅限<strong>同類別內部</strong>存取，即使 <code>public</code> 繼承，子類別也無法直接存取（Line A 錯誤）。<code>protected</code> 成員則允許子類別存取但不對外部開放（Line B 正確）。為維持良好封裝性，建議讓子類呼叫父類提供的 <code>addHp(20)</code> API。"
    },
    {
      id: "Q32",
      chapter: "CH6",
      chapterName: "CH6 繼承基礎",
      type: "mcq",
      conceptTag: "inheritance-init",
      title: "C++ final 關鍵字的用途",
      prompt: "在 Ch6 介紹的 <code>final</code> 關鍵字，若宣告 <code>class Boss final : public Mob { ... };</code>，其意義為何？",
      options: [
        "A. Boss 類別的所有成員變數都自動變成 const",
        "B. Boss 類別是繼承階層的終點，禁止任何其他類別再繼承 Boss",
        "C. Boss 類別無法建立任何物件實例",
        "D. Boss 類別的解構子會自動變成 virtual"
      ],
      answer: 1,
      hint: "回想 Ch6 p.61「最終繼承：Final」！",
      explanation: "<code>final</code> 放在類別名稱後代表該類別<strong>不可再被繼承</strong>；放在虛擬函式宣告後方則代表該函式<strong>不可再被子類覆寫（override）</strong>。"
    },
    {
      id: "Q33",
      chapter: "CH5",
      chapterName: "CH5 封裝",
      type: "mcq",
      conceptTag: "encapsulation",
      title: "封裝與 Setter 的防禦性設計（Pac-Man 案例）",
      prompt: "在 Ch5 封裝單元中，我們將 Pac-Man 的生命值（<code>health</code>）設為 <code>private</code> 並提供 <code>SetHealth(int h)</code>。這麼做最主要的好處為何？",
      options: [
        "A. 讓編譯後的執行檔體積縮小一半",
        "B. 隱藏內部實作細節，並可在 Setter 中加入防禦性檢查（如阻擋負數血量），避免外部程式碼任意破壞物件的合法狀態",
        "C. 因為 C++ 語法禁止將 int 宣告在 public 區塊",
        "D. 只要設為 private 就不需要寫建構子"
      ],
      answer: 1,
      hint: "回想 Ch5 p.17–19：Getter/Setter 的職責與防範異常情況！",
      explanation: "封裝（Encapsulation）將資料隱藏起來，透過公開的 Getter/Setter 控制存取，特別是在 Setter 中進行邊界與合法性驗證（如血量不可小於 0），保護物件狀態不被外部誤改。"
    },
    {
      id: "Q34",
      chapter: "CH5",
      chapterName: "CH5 封裝",
      type: "mcq",
      conceptTag: "encapsulation",
      title: "C++ 中 struct 與 class 的預設差異",
      prompt: "在 C++ 語言中，<code>struct</code> 與 <code>class</code> 最根本的語法差異為何？",
      options: [
        "A. struct 不能包含成員函式，也不能使用繼承",
        "B. struct 預設的成員存取權限與繼承權限為 public；class 預設為 private",
        "C. struct 只能配置在 Stack，class 只能配置在 Heap",
        "D. struct 不能宣告建構子與解構子"
      ],
      answer: 1,
      hint: "C++ 的 <code>struct</code> 跟 C 語言不同，它其實幾乎等同於 <code>class</code>，只差在預設存取權限！",
      explanation: "在 C++ 中，<code>struct</code> 一樣可以有建構子、解構子、成員函式與繼承；它與 <code>class</code> 唯一的語法差異是：<strong><code>struct</code> 預設為 <code>public</code>，<code>class</code> 預設為 <code>private</code></strong>。"
    },
    {
      id: "Q35",
      chapter: "CH5",
      chapterName: "CH5 封裝",
      type: "debug",
      conceptTag: "encapsulation",
      title: "除錯與改錯：Copy Constructor 淺拷貝（Shallow Copy）陷阱",
      prompt: "以下 <code>Buffer</code> 類別未自訂 Copy Constructor，執行 <code>main()</code> 時會發生嚴重錯誤，請問原因為何？",
      code: `class Buffer {
    int* data;
public:
    Buffer(int size) { data = new int[size]; }
    ~Buffer() { delete[] data; }
};

int main() {
    Buffer b1(10);
    Buffer b2 = b1; // 使用編譯器預設 Copy Constructor
}`,
      options: [
        "A. Buffer 沒有提供預設建構子 Buffer()，所以無法編譯",
        "B. 編譯器生成的預設 Copy Constructor 採淺拷貝（Shallow Copy），導致 b1.data 與 b2.data 指向同一塊 Heap 記憶體，離開 main() 時會被 delete[] 兩次造成 Double Free",
        "C. new int[size] 不能在建構子中使用",
        "D. b2 = b1 會觸發 Object Slicing"
      ],
      answer: 1,
      hint: "預設 Copy Constructor 只會逐成員複製指標位址（Shallow Copy），不會幫你重新 <code>new</code> 一份空間！",
      explanation: "當類別管理動態配置資源（<code>new</code>）時，編譯器預設的 Copy Constructor 只會複製指標位址（<strong>Shallow Copy</strong>）。兩個物件指向同一記憶體，解構時造成 <strong>Double Free</strong>。應實作自訂 Copy Constructor 進行 <strong>Deep Copy（深拷貝）</strong>（或改用 <code>std::vector</code> / 智慧指標）。"
    },
    {
      id: "Q36",
      chapter: "CH3",
      chapterName: "CH1–CH3 基礎",
      type: "multi",
      conceptTag: "cpp-basics",
      title: "多選題：const 成員函式與 static 成員變數",
      prompt: "關於 C++ 中的 <code>const</code> 與 <code>static</code> 成員，下列哪些敘述正確？（複選）",
      options: [
        "A. 宣告為 const 的物件（如 const OreStone o;）只能呼叫標記為 const 的成員函式",
        "B. const 成員函式內部不能修改一般的非 static 成員變數",
        "C. static 成員變數屬於「整個類別」，所有該類別的物件共享同一份記憶體空間",
        "D. static 成員函式內部可以直接使用 this 指標存取非 static 成員變數"
      ],
      answer: [0, 1, 2],
      hint: "想想 <code>static</code> 成員函式在沒有建立物件時也能透過 <code>ClassName::Func()</code> 呼叫，它會有 <code>this</code> 指標嗎？",
      explanation: "正確為 <strong>A、B、C</strong>。<br>D 錯：<code>static</code> 成員函式屬於類別本身而非單一物件，因此<strong>沒有 <code>this</code> 指標</strong>，不能直接存取非 <code>static</code> 成員變數。"
    },
    {
      id: "Q37",
      chapter: "CH3",
      chapterName: "CH1–CH3 基礎",
      type: "trace",
      conceptTag: "cpp-basics",
      title: "程式碼追蹤：Pointer（指標）與 Reference（參考）",
      prompt: "執行以下 C++ 程式碼後，螢幕輸出為何？",
      code: `#include <iostream>
using namespace std;

void f1(int x)  { x += 10; }
void f2(int& x) { x += 10; }
void f3(int* x) { *x += 10; }

int main() {
    int a = 5;
    f1(a);
    f2(a);
    f3(&a);
    cout << a;
}`,
      options: [
        "A. 5",
        "B. 15",
        "C. 25",
        "D. 35"
      ],
      answer: 2,
      hint: "區分 Pass by Value（傳值）、Pass by Reference（傳參考）與 Pass by Pointer（傳指標）！",
      explanation: "<code>f1(a)</code> 為傳值（複製一份），不影響原本的 <code>a</code>（仍為 5）；<code>f2(a)</code> 為傳參考，直接修改 <code>a</code> 變成 15；<code>f3(&amp;a)</code> 為傳指標並解參考 <code>*x</code> 修改 <code>a</code> 變成 25。"
    },
    {
      id: "Q38",
      chapter: "CH3",
      chapterName: "CH1–CH3 基礎",
      type: "mcq",
      conceptTag: "cpp-basics",
      title: "C++ 基礎：Include Guard 與 \\n vs std::endl",
      prompt: "關於 Ch3 介紹的 C++ 實務細節，下列敘述何者<strong>正確</strong>？",
      options: [
        "A. 在迴圈大量輸出時，std::endl 比 '\\n' 效能更好，因為它不會清除緩衝區",
        "B. Header 檔加上 Include Guard（#ifndef ... #define ... #endif 或 #pragma once）是為了防止同一個標頭檔被重複引入而產生重複定義錯誤",
        "C. enum class 裡面的列舉值會污染全域命名空間，且會自動隱式轉型成 int",
        "D. Reference（參考）可以在宣告後隨時改綁定到另一個變數，也能設為 nullptr"
      ],
      answer: 1,
      hint: "逐一檢視 <code>std::endl</code> 會 flush buffer、<code>enum class</code> 的強型別作用域、與參考不可改綁的特性！",
      explanation: "A 錯：<code>std::endl</code> 會強制 flush output buffer，大量輸出時較慢，應用 <code>'\\n'</code>。B 正確：Include Guard 防止重複引入。C 錯：<code>enum class</code> 正是為了解決命名污染與隱式轉型而設計的強型別列舉。D 錯：參考宣告時必須初始化、不可為 <code>nullptr</code> 且不可改綁。"
    },
    {
      id: "Q39",
      chapter: "CH3",
      chapterName: "CH1–CH3 基礎",
      type: "debug",
      conceptTag: "cpp-basics",
      title: "除錯與改錯：friend 函式與封裝存取",
      prompt: "若希望非成員函式 <code>operator&lt;&lt;</code> 能直接印出類別 <code>Location</code> 的 <code>private</code> 座標 <code>x, y</code>，下列哪一種宣告方式是正確的？",
      code: `class Location {
private:
    int x, y;
public:
    Location(int x, int y) : x(x), y(y) {}
    // 請在此填入正確宣告
};`,
      options: [
        "A. friend std::ostream& operator<<(std::ostream& os, const Location& loc);",
        "B. virtual std::ostream& operator<<(std::ostream& os);",
        "C. static std::ostream& operator<<(const Location& loc);",
        "D. private std::ostream& operator<<(std::ostream& os, Location loc);"
      ],
      answer: 0,
      hint: "<code>std::cout &lt;&lt; loc</code> 的左運算元是 <code>std::ostream&amp;</code>，無法寫成 <code>Location</code> 的成員函式，通常宣告為 <code>friend</code>！",
      explanation: "<code>operator&lt;&lt;</code> 的左側是 <code>std::ostream</code> 而非 <code>Location</code>，因此必須是非成員函式；在類別內宣告為 <code>friend</code> 即可讓它直接存取 <code>private</code> 的 <code>x, y</code> 並支援鏈式輸出（回傳 <code>std::ostream&amp;</code>）。"
    },
    {
      id: "Q40",
      chapter: "CH5",
      chapterName: "CH5 封裝",
      type: "essay",
      conceptTag: "encapsulation",
      title: "手寫程式與簡答：深拷貝 Copy Constructor 與初始化列表",
      prompt: "（模擬期末基礎手寫題，配分 10 分）<br>已知以下類別管理一塊動態配置整數陣列：<br><code>class IntArray { int* arr; int len; public: IntArray(int n); ~IntArray(); };</code><br>1. 請為 <code>IntArray</code> 補上正確的<strong>深拷貝（Deep Copy）Copy Constructor</strong>，並使用 <strong>Initializer List</strong> 初始化 <code>len</code>。<br>2. 簡述若不自訂 Copy Constructor 會發生什麼問題。",
      rubric: [
        "正確撰寫 Copy Constructor 簽章：IntArray(const IntArray& other)",
        "使用 Initializer List 初始化 len(other.len)（與 arr(new int[other.len])）",
        "以迴圈逐一複製 other.arr[i] 至 arr[i]，確保兩者擁有獨立 Heap 記憶體",
        "正確說明未自訂時會採淺拷貝（Shallow Copy），導致兩物件指標指向同一記憶體，解構時引發 Double Free"
      ],
      modelAnswer: `【標準程式碼】
class IntArray {
private:
    int* arr;
    int len;
public:
    IntArray(int n) : arr(new int[n]), len(n) {}

    // Deep Copy Constructor（使用 Initializer List）
    IntArray(const IntArray& other) : arr(new int[other.len]), len(other.len) {
        for (int i = 0; i < len; ++i) {
            arr[i] = other.arr[i];
        }
    }

    ~IntArray() {
        delete[] arr;
    }
};

【簡答說明】
若不自訂 Copy Constructor，編譯器產生的預設版本只會進行淺拷貝（Shallow Copy），僅複製指標位址。當兩個 IntArray 物件先後離開作用域並呼叫 ~IntArray() 時，會對同一塊記憶體執行兩次 delete[]，導致 Double Free（未定義行為／程式崩潰）。`
    }
  ],

  // ----------------------------------------------------------
  // 三、錯題延伸「類似題特訓庫」（依 conceptTag 動態出題，共 16 題）
  // ----------------------------------------------------------
  similarBank: {
    "virtual-binding": [
      {
        id: "S-VB1",
        chapter: "CH7",
        type: "trace",
        title: "【類似題特訓】部分函式加上 virtual 的輸出預測",
        prompt: "以下父類只有 <code>f1()</code> 加上 <code>virtual</code>，<code>f2()</code> 沒有。請問輸出為何？",
        code: `class Base {
public:
    virtual void f1() { cout << "B1 "; }
    void f2() { cout << "B2 "; }
    virtual ~Base() = default;
};
class Sub : public Base {
public:
    void f1() override { cout << "S1 "; }
    void f2() { cout << "S2 "; }
};
int main() {
    Base* p = new Sub();
    p->f1();
    p->f2();
    delete p;
}`,
        options: ["A. S1 S2", "B. B1 B2", "C. S1 B2", "D. B1 S2"],
        answer: 2,
        explanation: "<code>f1()</code> 有 <code>virtual</code> → Late Binding 執行 <code>Sub::f1()</code>（<code>S1</code>）；<code>f2()</code> 無 <code>virtual</code> → Early Binding 執行 <code>Base::f2()</code>（<code>B2</code>）。"
      },
      {
        id: "S-VB2",
        chapter: "CH7",
        type: "mcq",
        title: "【類似題特訓】vtable 與 vptr 的運作位置",
        prompt: "關於 C++ 實現動態多型（Late Binding）的底層機制，下列何者正確？",
        options: [
          "A. 每個含有虛擬函式的類別都有一張 vtable，每個物件實例內部藏有一個指向該表的 vptr",
          "B. vtable 是在程式執行完畢後才建立的",
          "C. 只有 static 函式才能放進 vtable",
          "D. 加上 virtual 會讓物件完全不需要記憶體空間"
        ],
        answer: 0,
        explanation: "每個含 <code>virtual</code> 函式的類別會生成一張虛擬函式表（vtable），而該類別的每個物件會包含一個隱藏指標 <code>vptr</code> 指向對應類別的 vtable，執行期透過查表完成 Late Binding。"
      }
    ],
    "object-slicing": [
      {
        id: "S-OS1",
        chapter: "CH7",
        type: "debug",
        title: "【類似題特訓】修復 vector 中的 Object Slicing",
        prompt: "某生想用一個容器存放多種 <code>OreStone</code> 子類別並執行多型，寫出 <code>std::vector&lt;OreStone&gt; bag; bag.push_back(DiamondOre());</code>。結果取出時全部變成 <code>\"Unknown\"</code>。請問該如何修正？",
        options: [
          "A. 把 vector 改成 std::vector<std::shared_ptr<OreStone>>（或 OreStone*）來儲存指標",
          "B. 把 OreStone 的建構子改成 virtual",
          "C. 改用陣列 OreStone bag[10]; 就能避免切割",
          "D. 把 push_back 改成 emplace_back 就能保留子類別型別"
        ],
        answer: 0,
        explanation: "<code>std::vector&lt;OreStone&gt;</code> 以值（By Value）儲存物件，放入子類時會立刻發生 <strong>Object Slicing</strong>！必須改存父類指標或智慧指標（如 <code>std::vector&lt;std::shared_ptr&lt;OreStone&gt;&gt;</code>）。"
      },
      {
        id: "S-OS2",
        chapter: "CH7",
        type: "mcq",
        title: "【類似題特訓】避免函式參數發生 Object Slicing",
        prompt: "若要設計一個全域函式 <code>void Inspect( ??? ore )</code> 接收任何 <code>OreStone</code> 子類別並正確觸發 <code>virtual GetOre()</code> 多型，參數 <code>???</code> 應該怎麼宣告？",
        options: [
          "A. OreStone（傳值）",
          "B. const OreStone&（傳常數參考）或 const OreStone*（傳指標）",
          "C. static OreStone",
          "D. virtual OreStone"
        ],
        answer: 1,
        explanation: "傳值會發生 Object Slicing；使用參考（<code>const OreStone&amp;</code>）或指標（<code>const OreStone*</code>）才能完整保留子類動態型別並觸發多型。"
      }
    ],
    "virtual-destructor": [
      {
        id: "S-VD1",
        chapter: "CH7",
        type: "trace",
        title: "【類似題特訓】忘記加 virtual 解構子的執行結果",
        prompt: "若父類 <code>~Parent()</code> <strong>沒有</strong>加 <code>virtual</code>，執行 <code>Parent* p = new Child(); delete p;</code> 時，下列何者會發生？",
        options: [
          "A. 先執行 ~Child() 再執行 ~Parent()",
          "B. 只執行 ~Parent()，~Child() 不會被呼叫（Undefined Behavior / Memory Leak）",
          "C. 編譯時期會直接拒絕編譯",
          "D. 只執行 ~Child()，~Parent() 不會被呼叫"
        ],
        answer: 1,
        explanation: "未加 <code>virtual</code> 會發生 Early Binding，透過父類指標刪除子類物件只會呼叫 <code>~Parent()</code>，導致子類資源無法釋放且屬 C++ 未定義行為。"
      }
    ],
    "overloading-override": [
      {
        id: "S-OO1",
        chapter: "CH7",
        type: "debug",
        title: "【類似題特訓】辨識非法函式多載",
        prompt: "在同一個類別中，下列哪一組函式宣告會造成<strong>編譯錯誤（無法構成合法 Overloading）</strong>？",
        options: [
          "A. void mine(Block b); 與 void mine(Block b, Tool* t);",
          "B. void crop(WoodAxe a); 與 void crop(DiamondAxe a);",
          "C. int calc(int x); 與 double calc(int x);",
          "D. void log(int x, double y); 與 void log(double x, int y);"
        ],
        answer: 2,
        explanation: "C 選項兩個 <code>calc</code> 的參數完全相同，只有回傳型別（<code>int</code> vs <code>double</code>）不同，C++ 無法僅靠回傳型別區分多載，會直接編譯錯誤。"
      }
    ],
    "operator-overloading": [
      {
        id: "S-OP1",
        chapter: "CH7",
        type: "mcq",
        title: "【類似題特訓】不可多載的 C++ 運算子",
        prompt: "下列哪一個 C++ 運算子<strong>無法</strong>進行 Operator Overloading？",
        options: [
          "A. +（加法）",
          "B. ==（相等比較）",
          "C. []（下標存取）",
          "D. ::（作用域解析運算子）與 ?:（三元條件運算子）"
        ],
        answer: 3,
        explanation: "C++ 規定 <code>::</code>、<code>.</code>、<code>.*</code>、<code>?:</code>、<code>sizeof</code> 等少數運算子不可多載，其餘如 <code>+</code>、<code>==</code>、<code>[]</code>、<code>&lt;&lt;</code> 皆可多載。"
      }
    ],
    "template-duck": [
      {
        id: "S-TD1",
        chapter: "CH7",
        type: "mcq",
        title: "【類似題特訓】Template 實作放在 .cpp 的後果",
        prompt: "若將 <code>template &lt;typename T&gt; class Stack</code> 的成員函式實作分離寫在 <code>Stack.cpp</code>，而 <code>main.cpp</code> 只 <code>#include \"Stack.hpp\"</code> 並使用 <code>Stack&lt;IronOre&gt;</code>，通常會遇到什麼錯誤？",
        options: [
          "A. 連結錯誤（Linker Error / Undefined reference），因為編譯 main.cpp 時看不到樣板實作無法實例化",
          "B. 執行期記憶體洩漏",
          "C. 自動退化成 Object Slicing",
          "D. 完全正常，跟一般類別沒有任何差別"
        ],
        answer: 0,
        explanation: "樣板必須在編譯期看得到完整定義才能針對特定型別 <code>T</code> 進行實例化，因此實作必須寫在 Header（<code>.hpp</code>）中，否則會產生 Linker Error。"
      }
    ],
    "composition-aggregation": [
      {
        id: "S-CA1",
        chapter: "CH8",
        type: "mcq",
        title: "【類似題特訓】判斷生活情境為組合還是聚合",
        prompt: "下列哪一個情境最符合<strong>聚合（Aggregation）</strong>而非組合（Composition）？",
        options: [
          "A. 一棟房子（House）與它的房間（Room）：房子拆了房間就不存在",
          "B. 一台筆電（Laptop）與它的內建主機板（Motherboard）",
          "C. 一個社團（Club）與它的社員（Student）：社團解散後，學生依然存在",
          "D. 極限模式玩家（Player）與死後一同消失的裝備（Equipment）"
        ],
        answer: 2,
        explanation: "社團解散後學生依然獨立存在，屬於弱 Has-A 的<strong>聚合（Aggregation）</strong>；其餘三項生命週期緊密綁定，皆屬組合。"
      },
      {
        id: "S-CA2",
        chapter: "CH8",
        type: "mcq",
        title: "【類似題特訓】為何用 shared_ptr 可優化聚合關係？",
        prompt: "在 Ch8 講義 p.26 提到「Aggregation 因為有 <code>std::shared_ptr</code> 可以被優化」，其原因是？",
        options: [
          "A. shared_ptr 透過引用計數（Reference Counting）追蹤擁有者數量，直到最後一個持有者銷毀時才自動釋放記憶體，避免手動 delete 造成的 Double Free 或提前釋放",
          "B. shared_ptr 會把物件強制複製成深拷貝",
          "C. shared_ptr 不佔用任何記憶體",
          "D. shared_ptr 會禁止所有類別建立解構子"
        ],
        answer: 0,
        explanation: "<code>std::shared_ptr</code> 透過引用計數管理共享生命週期，展示櫃銷毀只會讓計數減 1，蛋糕仍存活直到外部也不再使用時才自動安全釋放，徹底免除 Double Free。"
      }
    ],
    "interface-coupling": [
      {
        id: "S-IC1",
        chapter: "CH8",
        type: "mcq",
        title: "【類似題特訓】組合取代繼承的代價",
        prompt: "若我們完全棄用繼承，改用組合將 <code>std::stack</code> 包進 <code>CustomStack</code>，會面臨什麼主要缺點？",
        options: [
          "A. 無法編譯",
          "B. 會產生大量轉接／重複程式碼（Redundant Code），例如必須手動轉呼叫 push()、pop()、size()",
          "C. 會引發鑽石問題（Diamond Problem）",
          "D. 會造成 Double Free"
        ],
        answer: 1,
        explanation: "組合不會自動繼承公開介面，因此若要對外提供原類別的功能，就得逐一撰寫轉接方法（Redundant Code），這是組合與繼承之間的重要 Trade-off。"
      },
      {
        id: "S-IC2",
        chapter: "CH8",
        type: "debug",
        title: "【類似題特訓】未實作純虛擬函式的子類別",
        prompt: "類別 <code>Slime</code> 繼承了介面 <code>ICharacterAttackable</code>（內含 <code>virtual void Attack() = 0;</code>），但 <code>Slime</code> 忘記實作 <code>Attack()</code>。當執行 <code>Slime s;</code> 時會發生什麼事？",
        options: [
          "A. 編譯錯誤！因為未實作所有純虛擬函式的子類別依然是抽象類別，不可實例化",
          "B. 正常編譯，呼叫 s.Attack() 時會印出空字串",
          "C. 編譯成功但執行時會發生 Double Free",
          "D. C++ 會自動幫 Slime 生成一個預設的 Attack()"
        ],
        answer: 0,
        explanation: "任何繼承自抽象介面卻未完整覆寫所有純虛擬函式的子類別，本身仍為抽象類別，無法被實例化（編譯錯誤）。"
      }
    ],
    "diamond-problem": [
      {
        id: "S-DP1",
        chapter: "CH8",
        type: "trace",
        title: "【類似題特訓】加上虛擬繼承後的記憶體實例數",
        prompt: "若將 <code>Attackable</code> 與 <code>Floatable</code> 改寫為 <code>class Attackable : virtual public Mob</code> 與 <code>class Floatable : virtual public Mob</code>，則 <code>EnderDragon</code> 物件內部會有幾份 <code>Mob</code> 子物件？",
        options: [
          "A. 0 份",
          "B. 1 份（共享同一份 Mob，消除歧異）",
          "C. 2 份",
          "D. 4 份"
        ],
        answer: 1,
        explanation: "虛擬繼承（<code>virtual public</code>）會讓鑽石底部的衍生類別只共享單一份共同基底類別 <code>Mob</code> 的實例，解決存取歧異問題。"
      }
    ],
    "dependency-injection": [
      {
        id: "S-DI1",
        chapter: "CH8",
        type: "mcq",
        title: "【類似題特訓】辨識是否屬於依賴注入",
        prompt: "下列哪一段 <code>Character</code> 建構子寫法屬於<strong>建構子注入（Constructor Injection）</strong>？",
        options: [
          "A. Character() { weapon = std::make_shared<IronSword>(); }",
          "B. Character(std::shared_ptr<IWeapon> w) : weapon(w) {}",
          "C. Character() { weapon = nullptr; }",
          "D. Character(int hp) : health(hp) { weapon = new IronSword(); }"
        ],
        answer: 1,
        explanation: "A 與 D 都是在建構子內部自己寫死建立具體物件 <code>IronSword</code>（高耦合）；只有 B 由外部傳入抽象介面 <code>IWeapon</code>，才是真正的 Constructor Injection！"
      }
    ],
    "encapsulation": [
      {
        id: "S-EN1",
        chapter: "CH5",
        type: "mcq",
        title: "【類似題特訓】Rule of Three / 深拷貝時機",
        prompt: "什麼情況下，你通常需要替類別自行撰寫 Copy Constructor（深拷貝）而非依賴編譯器預設版本？",
        options: [
          "A. 類別只有 int 與 std::string 成員時",
          "B. 類別內部手動以 new 管理原始指標（raw pointer）指向 Heap 記憶體時",
          "C. 類別有超過三個成員函式時",
          "D. 類別被宣告為 final 時"
        ],
        answer: 1,
        explanation: "當類別手動管理動態資源（如 <code>new</code> 配置的 raw pointer）時，預設淺拷貝會引發 Double Free 與懸空指標，必須實作深拷貝（或改用智慧指標／STL 容器）。"
      }
    ],
    "inheritance-init": [
      {
        id: "S-II1",
        chapter: "CH6",
        type: "trace",
        title: "【類似題特訓】Initializer List 成員初始化順序陷阱",
        prompt: "以下類別成員宣告順序為 <code>int a; int b;</code>，建構子寫成 <code>Test(int x) : b(x), a(b + 1) {}</code>。請問實際初始化時先初始化哪一個變數？",
        options: [
          "A. 先初始化 b，再初始化 a（依初始化列表順序）",
          "B. 先初始化 a，再初始化 b（依類別中成員的「宣告順序」，導致 a 讀到未初始化的 b！）",
          "C. 兩者同時初始化",
          "D. 編譯器保證兩者都等於 x"
        ],
        answer: 1,
        explanation: "經典 C++ 筆試陷阱！成員的初始化順序永遠依據<strong>類別內的宣告順序</strong>，而非 Initializer List 寫的順序。因此會先初始化 <code>a</code>（此時 <code>b</code> 尚未初始化，造成垃圾值／UB），再初始化 <code>b</code>！"
      }
    ],
    "cpp-basics": [
      {
        id: "S-CB1",
        chapter: "CH3",
        type: "mcq",
        title: "【類似題特訓】const 指標與常數指標",
        prompt: "若宣告 <code>const int* p = &amp;x;</code>，下列哪個操作會<strong>編譯錯誤</strong>？",
        options: [
          "A. p = &y;（改變指標指向的位址）",
          "B. *p = 20;（透過指標修改指向的值）",
          "C. int val = *p;（讀取指向的值）",
          "D. p = nullptr;"
        ],
        answer: 1,
        explanation: "<code>const int* p</code> 代表「指向 const int 的指標」（Pointer to const）：不能透過 <code>*p</code> 修改值，但可以改變指標 <code>p</code> 本身指向別處。"
      }
    ]
  }
};
