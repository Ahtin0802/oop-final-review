// ============================================================
// OOP 期末考「全簡答／手寫筆試」題庫（全繁體中文）
// 40 題主題庫（CH7 14題 + CH8 14題 = 70%，CH1–6 12題 = 30%）
// + 17 題類似題特訓庫（similarBank），全部為簡答／追蹤／除錯／手寫程式題
// ============================================================

window.OOP_DATA = window.OOP_DATA || {};

window.OOP_DATA.questions = [
  // ==================== CH7 多型（14 題，35%） ====================
  {
    id: "Q01",
    chapter: "CH7",
    chapterName: "CH7 多型",
    type: "concept",
    conceptTag: "virtual-binding",
    title: "Early Binding vs Late Binding（缺少 virtual 會發生什麼事？）",
    prompt: "在 Minecraft 挖礦範例中，父類別 <code>OreStone</code> 定義了 <code>std::string GetOre()</code>（<strong>未加上 <code>virtual</code></strong>）回傳 <code>\"Unknown Ore\"</code>；子類別 <code>RedStoneOreStone</code> 繼承它並定義同名函式回傳 <code>\"Red Stone\"</code>。<br>若執行：<br><code>std::shared_ptr&lt;OreStone&gt; stone = std::make_shared&lt;RedStoneOreStone&gt;();</code><br><code>std::cout &lt;&lt; stone-&gt;GetOre();</code><br>請回答：(1) 程式會輸出什麼？(2) 請以 <strong>Early Binding</strong> 與 <strong>Late Binding</strong> 解釋原因。",
    hint: "未加 virtual 是在「編譯期」決定還是「執行期」決定？加了 virtual 後會透過什麼機制找子類？",
    keywords: ["Unknown Ore", "Early Binding", "編譯", "Late Binding", "virtual"],
    rubric: [
      "正確寫出輸出結果為 \"Unknown Ore\"",
      "說明未加 virtual 時採 Early Binding（編譯時期直接依指標靜態型別 OreStone 綁定父類函式）",
      "說明若要取得子類實作，須在父類加上 virtual 啟用 Late Binding（執行時期依實際物件型別/vtable 查找）"
    ],
    modelAnswer: `(1) 輸出結果："Unknown Ore"

(2) 原因說明：
- Early Binding（靜態繫結）：當父類函式未加上 virtual 時，C++ 在「編譯時期（Compilation Time）」就直接依據指標的靜態宣告型別（OreStone）綁定父類的 GetOre()，因此抓不到子類定義。
- Late Binding（動態繫結）：若在父類加上 virtual，C++ 會在「執行時期（Execution Time）」透過物件內部的 vptr 查詢 vtable，找到實際指向的子類別（RedStoneOreStone）實作，才會輸出 "Red Stone"。`
  },
  {
    id: "Q02",
    chapter: "CH7",
    chapterName: "CH7 多型",
    type: "trace",
    conceptTag: "object-slicing",
    title: "程式碼追蹤：Object Slicing（物件實作 vs 指標／參考實作）",
    prompt: "請追蹤以下 C++ 程式碼，寫出 <code>main()</code> 的<strong>精確輸出結果</strong>，並簡要說明 <code>baseObj</code> 與 <code>showByValue</code> 為何沒有觸發多型。",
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
    hint: "區分哪些是「傳值／值複製（By Value）」，哪些是「指標或參考（Pointer / Reference）」！",
    keywords: ["Unknown Diamond Unknown Diamond", "Object Slicing", "切割", "指標", "參考"],
    rubric: [
      "正確寫出輸出：Unknown Diamond Unknown Diamond",
      "指出 OreStone baseObj = d 與 showByValue(d) 為傳值複製，發生 Object Slicing（物件切割），子類資訊與多型遺失",
      "指出 basePtr（指標）與 showByRef（參考）保留動態型別，成功觸發多型輸出 Diamond"
    ],
    modelAnswer: `【輸出結果】
Unknown Diamond Unknown Diamond

【追蹤說明】
1. OreStone baseObj = d; 屬於值複製（By Value），發生 Object Slicing（物件切割），子類部分與 vtable 指向被切掉，baseObj 成為純 OreStone → 輸出 Unknown。
2. basePtr->GetOre() 透過父類指標觸發動態多型 → 輸出 Diamond。
3. showByValue(d) 參數為傳值，再次發生 Object Slicing → 輸出 Unknown。
4. showByRef(d) 透過參考傳遞保有動態型別 → 輸出 Diamond。`
  },
  {
    id: "Q03",
    chapter: "CH7",
    chapterName: "CH7 多型",
    type: "concept",
    conceptTag: "object-slicing",
    title: "Object Casting 的好處與限制（為何呼叫不到子類獨有函式？）",
    prompt: "<code>RedStoneOreStone</code> 繼承 <code>OreStone</code>，除了覆寫 <code>GetOre()</code> 外，還新增了獨有函式 <code>ShineStoneTexture()</code>。<br>若寫成：<code>std::shared_ptr&lt;OreStone&gt; stone = std::make_shared&lt;RedStoneOreStone&gt;();</code><br>請簡答：(1) 為什麼我們需要 Object Casting？(2) 直接呼叫 <code>stone-&gt;ShineStoneTexture()</code> 會發生什麼結果？為什麼？",
    hint: "從「省去大量 if-else」與「父類指標的 function signature 退化」兩個面向作答！",
    keywords: ["if-else", "編譯錯誤", "function signature", "OreStone", "父類"],
    rubric: [
      "說明 Object Casting 的好處：能將各種子類礦石統一視為父類 OreStone 操作，省去大量 if-else 型別判斷",
      "正確指出呼叫 stone->ShineStoneTexture() 會發生「編譯錯誤（Compilation Error）」",
      "說明原因：轉型後變數對外可見的介面（function signature）退化為父類 OreStone，編譯器看不到子類獨有的成員與函式"
    ],
    modelAnswer: `(1) 需要 Object Casting 的原因：
將不同子類（紅石礦、鑽石礦、鐵礦等）統一視為父類 OreStone，搭配 virtual 即可直接呼叫 GetOre() 取得各自實作，省去針對 100 種礦物寫大量 if-else 特判的維護成本。

(2) 呼叫 stone->ShineStoneTexture() 的結果與原因：
會發生「編譯錯誤（Compilation Error）」。因為經過 Object Casting 後，stone 的靜態型別是 OreStone，所有可呼叫的 function signature 都退化為父類 OreStone 所宣告的介面，無法直接存取子類額外衍生的成員或函式。`
  },
  {
    id: "Q04",
    chapter: "CH7",
    chapterName: "CH7 多型",
    type: "trace",
    conceptTag: "virtual-destructor",
    title: "程式碼追蹤：Virtual Destructor 與解構鏈執行順序",
    prompt: "請寫出以下程式執行後的<strong>精確輸出</strong>，並說明為何會按照該順序執行解構子。",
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
    hint: "建構由父到子；因為父類解構子有 virtual，delete ptr 會先走 Late Binding 到哪裡？",
    keywords: ["B+ D+ D- B-", "Late Binding", "解構鏈", "Destructor Chain"],
    rubric: [
      "正確寫出輸出：B+ D+ D- B-",
      "說明建構順序由父類到子類（B+ → D+）",
      "說明 ~Base() 為 virtual 觸發 Late Binding 先執行 ~Derived()（D-），再沿解構鏈（Destructor Chain）自動向上呼叫 ~Base()（B-）"
    ],
    modelAnswer: `【輸出結果】
B+ D+ D- B-

【原因說明】
1. 建構階段：先呼叫父類 Base()（輸出 B+），再呼叫子類 Derived()（輸出 D+）。
2. 解構階段：因 ~Base() 宣告為 virtual，delete ptr 會透過 Late Binding 先呼叫實際物件型別的 ~Derived()（輸出 D-），接著依 C++ 的「解構鏈（Destructor Chain）」機制自動向上呼叫父類 ~Base()（輸出 B-）。`
  },
  {
    id: "Q05",
    chapter: "CH7",
    chapterName: "CH7 多型",
    type: "debug",
    conceptTag: "virtual-destructor",
    title: "除錯與改錯：找出記憶體洩漏與 Undefined Behavior 的元兇",
    prompt: "以下程式碼在執行 <code>delete ore;</code> 時會造成嚴重錯誤，請指出：(1) 程式哪裡有問題？(2) 執行時會導致什麼後果？(3) 應該如何修正？",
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
    hint: "檢查父類別 <code>~OreStone()</code> 少了什麼關鍵字！",
    keywords: ["virtual", "~OreStone", "Early Binding", "Memory Leak", "Undefined Behavior"],
    rubric: [
      "指出錯誤點：父類 OreStone 的解構子 ~OreStone() 沒有加上 virtual",
      "說明後果：delete ore 時發生 Early Binding 只呼叫 ~OreStone()，跳過 ~RedStoneOre()，導致 particleBuffer 未釋放（Memory Leak）且屬 C++ Undefined Behavior",
      "正確修正：將父類解構子改為 virtual ~OreStone()"
    ],
    modelAnswer: `(1) 錯誤點：
父類別 OreStone 的解構子 ~OreStone() 缺少 virtual 關鍵字。

(2) 執行後果：
透過父類指標執行 delete ore; 時，因 ~OreStone() 是 Early Binding，只會呼叫父類解構子而完全跳過 ~RedStoneOre()。這在 C++ 屬於 Undefined Behavior（未定義行為），並導致子類動態配置的 particleBuffer 無法釋放，造成 Memory Leak（記憶體洩漏）。

(3) 修正方式：
將 OreStone 的解構子改為：
virtual ~OreStone() { /* 釋放基底資源 */ }`
  },
  {
    id: "Q06",
    chapter: "CH7",
    chapterName: "CH7 多型",
    type: "concept",
    conceptTag: "overloading-override",
    title: "簡答題：列舉並說明多型的三大分類（Inclusion / Ad-Hoc / Parametric）",
    prompt: "請說明課程中介紹的<strong>三種多型（Polymorphism）分類</strong>：<strong>Inclusion</strong>、<strong>Ad-Hoc</strong>、<strong>Parametric</strong>，各自在 C++ 中是如何實現的，並舉出一個實例（如講義中的 Minecraft 範例）。",
    hint: "對應：繼承+virtual、Function/Operator Overloading、Template！",
    keywords: ["Inclusion", "Ad-Hoc", "Parametric", "Overloading", "Template", "virtual"],
    rubric: [
      "Inclusion（子型別多型）：透過繼承 + virtual + 父類指標/參考實現動態多型（例：佇列熔爐 vector<shared_ptr<SmeltableOre>> 呼叫 Smelt()）",
      "Ad-Hoc 多型：包含 Function Overloading（同名異參，如 Mine(Block) vs Mine(Block, Tool*)）與 Operator Overloading（如 Location operator+）",
      "Parametric（參數多型）：透過樣板（Class / Function Template，如 Stack<T>）使用通用型別 T，於編譯期實例化"
    ],
    modelAnswer: `1. Inclusion Polymorphism（子型別多型／動態多型）：
   - C++ 實作：透過繼承、virtual 函式與父類指標／參考達成執行期動態繫結。
   - 範例：佇列熔爐使用單一容器 vector<shared_ptr<SmeltableOre>> 存放不同礦物，統一呼叫 Smelt() 產生不同礦錠。

2. Ad-Hoc Polymorphism（特設多型／靜態多型）：
   - C++ 實作：包含 Function Overloading（函式多載）與 Operator Overloading（運算子多載），由編譯器透過 Function Matching 決定。
   - 範例：Mine(Block) 與 Mine(Block, Tool*)；或 Location 類別重載 operator+ 讓座標可直接相加。

3. Parametric Polymorphism（參數多型／泛型）：
   - C++ 實作：使用樣板（Class Template / Function Template，template <typename T>），在編譯期以指定型別替換通用型別 T（Template Instantiation）。
   - 範例：通用礦石堆疊 Stack<T> 或批次燒製函式 smelt_many。`
  },
  {
    id: "Q07",
    chapter: "CH7",
    chapterName: "CH7 多型",
    type: "concept",
    conceptTag: "overloading-override",
    title: "必考比較題：Overloading（多載）vs Override（覆寫）",
    prompt: "請從「<strong>發生位置</strong>」、「<strong>參數 Signature</strong>」、「<strong>是否需要 virtual</strong>」、「<strong>決定時間點</strong>」四個維度比較 <strong>Overloading（多載）</strong>與 <strong>Override（覆寫）</strong>，並回答：<em>「在同一個類別中，僅回傳型別不同但參數完全相同的兩個同名函式，能否構成 Overloading？」</em>",
    hint: "回想 Ch7 講義 p.77 的經典比較表格！",
    keywords: ["同一", "繼承", "不同", "相同", "編譯", "執行", "不能"],
    rubric: [
      "發生位置：Overloading 在同一類別/作用域；Override 必在繼承父子關係中",
      "參數 Signature：Overloading 必須不同；Override 必須完全相同",
      "是否需要 virtual：Overloading 不需要；Override 需要",
      "決定時間點：Overloading 在編譯時期（靜態多型）；Override 在執行時期（動態多型）",
      "正確回答僅回傳型別不同「不能」構成合法的 Overloading（會編譯錯誤）"
    ],
    modelAnswer: `【Overloading vs Override 比較】
1. 發生位置：Overloading 在同一個類別（或同一作用域）內；Override 必須發生在繼承關係（父子類別）中。
2. 參數 Signature：Overloading 參數（個數、型別或順序）必須不同；Override 必須完全相同（含 const 修飾）。
3. 是否需要 virtual：Overloading 不需要；Override 需要父類加上 virtual。
4. 決定時間點：Overloading 在編譯時期決定（靜態多型 / Early Binding）；Override 在執行時期決定（動態多型 / Late Binding）。

【延伸問題】
不能！C++ 的 Function Matching 不看回傳型別，僅回傳型別不同而參數完全相同的同名函式會直接導致編譯錯誤。`
  },
  {
    id: "Q08",
    chapter: "CH7",
    chapterName: "CH7 多型",
    type: "trace",
    conceptTag: "operator-overloading",
    title: "程式碼追蹤：Operator Overloading 座標位移與原理",
    prompt: "閱讀以下 Minecraft <code>Location</code> 類別，請回答：(1) <code>main()</code> 的精確輸出為何？(2) 表達式 <code>p1 + p2</code> 在 C++ 底層相當於呼叫哪一個成員函式？(3) 請舉出兩個 C++ <strong>不可多載</strong>的運算子。",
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
    hint: "p1 + p2 等價於 p1.operator+(p2)；不可多載的運算子有 ::、.、.*、?:、sizeof。",
    keywords: ["(5,4) (9,8)", "operator+", "::", "sizeof", "?:"],
    rubric: [
      "正確寫出輸出：(5,4) (9,8)",
      "正確寫出 p1 + p2 等價於 p1.operator+(p2)",
      "正確舉出至少兩個不可多載運算子（如 ::、.、.*、?:、sizeof）"
    ],
    modelAnswer: `(1) 輸出結果：
(5,4) (9,8)
（p3 = (2+3, 5-1) = (5,4)；p4 呼叫多載的 operator+(int) = (5+4, 4+4) = (9,8)）

(2) 底層等價呼叫：
p1 + p2 相當於呼叫 p1.operator+(p2)。

(3) C++ 不可多載的運算子（任舉兩個）：
::（作用域解析）、.（成員存取）、.*（成員指標存取）、?:（三元條件運算子）、sizeof。`
  },
  {
    id: "Q09",
    chapter: "CH7",
    chapterName: "CH7 多型",
    type: "concept",
    conceptTag: "template-duck",
    title: "簡答題：Template 的繫結時機與為何實作要寫在 Header 檔？",
    prompt: "關於 C++ 的樣板（<code>template &lt;typename T&gt;</code>），請回答：<br>(1) Template 對型別 <code>T</code> 的函式呼叫是 Early Binding 還是 Late Binding？<br>(2) 為什麼 Template 的函式實作通常必須寫在 Header 檔（<code>.hpp</code>）而不是分離在 <code>.cpp</code>？<br>(3) 若 <code>Stack&lt;T&gt;</code> 內部呼叫了 <code>ore.Smelt()</code>，當我們宣告 <code>Stack&lt;int&gt;</code> 並呼叫該函式時，錯誤會在什麼階段發生？",
    hint: "思考 Template Instantiation（樣板實例化）是在編譯期還是執行期發生的！",
    keywords: ["Early Binding", "編譯", "實例化", "Header", "Linker"],
    rubric: [
      "正確回答 Early Binding（靜態繫結）",
      "說明編譯器需要在編譯期看到完整樣板定義才能針對具體型別進行樣板實例化（Template Instantiation），若放 .cpp 會導致 Linker Error",
      "正確回答會在「編譯時期（Compilation Time）」報錯（因為 int 沒有 Smelt()）"
    ],
    modelAnswer: `(1) Early Binding（靜態繫結）：樣板在編譯時期會自動將傳入型別的函式直接靜態綁定。

(2) 為何實作要寫在 Header 檔（.hpp）：
因為 C++ 編譯器在編譯每個呼叫端檔案時，必須看得到完整的樣板定義，才能針對具體型別 T 進行「樣板實例化（Template Instantiation）」生成對應機器碼。若實作藏在獨立的 .cpp 中，會造成連結錯誤（Linker Error / undefined reference）。

(3) 錯誤發生階段：
會在「編譯時期（Compilation Error）」就報錯，因為編譯器在實例化 Stack<int> 時會發現 int 沒有 Smelt() 函式。`
  },
  {
    id: "Q10",
    chapter: "CH7",
    chapterName: "CH7 多型",
    type: "concept",
    conceptTag: "template-duck",
    title: "簡答題：什麼是 Duck Typing？優點與濫用風險為何？",
    prompt: "請以講義中的「鴨子池」或「<code>Stack&lt;T&gt;</code> 燒製木頭與礦石」為例，簡答：(1) 什麼是 <strong>Duck Typing</strong>？(2) 它帶來什麼彈性？(3) 它可能造成什麼問題，若想避免該改用什麼設計？",
    hint: "「如果牠看起來像鴨子、叫起來像鴨子，那牠就是鴨子」——不看血統（繼承），只看行為（函式）！",
    keywords: ["行為", "最小需求", "繼承", "濫用", "介面"],
    rubric: [
      "正確定義 Duck Typing：不檢查類別是否繼承特定父類，只要型別具備所需的最小函式集合（如 Smelt() / Quack()）即可使用",
      "說明彈性：如木頭（Wood）雖非礦物，只要支援 Smelt() 就能放進熔爐 Stack<T>",
      "說明風險與對策：可能導致非預期的類別誤入（如學鴨子叫的人混進鴨子池，造成濫用）；若要嚴格約束應改用介面（Interface）或繼承多型"
    ],
    modelAnswer: `(1) Duck Typing 定義：
「如果牠看起來像鴨子、叫起來像鴨子，那牠就是鴨子。」在 C++ Template 中，編譯器不管型別 T 是否繼承自特定父類別，只要 T 支援樣板中呼叫的最小函式需求（例如 Smelt()），就可以合法傳入。

(2) 優點／彈性：
實作彈性極高，例如「木頭（Wood）」本質不是礦石，但只要它有 Smelt() 就能丟進 Stack<T> 燒成木炭，不需強制繼承 Ore。

(3) 潛在問題與對策：
可能造成「濫用與誤入」（例如「唐老鴨造型的玩家」只要有 Quack() 和 Slide() 就能混進鴨子池）。若不希望非預期類別混入，應改用「介面（Interface）」或「繼承多型」明確約束型別。`
  },
  {
    id: "Q11",
    chapter: "CH7",
    chapterName: "CH7 多型",
    type: "debug",
    conceptTag: "virtual-binding",
    title: "除錯與改錯：override 編譯失敗排查與價值",
    prompt: "以下程式碼在編譯時報錯：<code>error: 'GetOre' marked 'override', but does not override</code>。<br>請指出：(1) 為什麼會編譯失敗？(2) 如何修正？(3) 這個錯誤展現了加上 <code>override</code> 關鍵字的什麼好處？",
    code: `class OreStone {
public:
    virtual std::string GetOre() const { return "Unknown"; }
    virtual ~OreStone() = default;
};

class GoldOre : public OreStone {
public:
    std::string GetOre() override { return "Gold"; }
};`,
    hint: "逐字比對父類與子類的 <code>GetOre()</code> 宣告，漏掉了哪個修飾字？",
    keywords: ["const", "簽章", "Signature", "編譯期"],
    rubric: [
      "指出原因：父類 GetOre() 是 const 成員函式，子類漏寫 const 導致函式簽章（Signature）不一致",
      "正確修正：將子類改為 std::string GetOre() const override",
      "說明 override 好處：讓編譯器在編譯時期主動檢查是否真的成功覆寫父類虛擬函式，避免手誤變成隱藏/新函式而埋下隱蔽 bug"
    ],
    modelAnswer: `(1) 編譯失敗原因：
父類的 GetOre() 帶有 const 修飾（const 成員函式），而 const 是函式簽章（Signature）的一部分。子類 GoldOre 漏寫了 const，導致簽章與父類不一致，並未成功覆寫。

(2) 修正方式：
將 GoldOre 的函式改為：
std::string GetOre() const override { return "Gold"; }

(3) 加上 override 的好處：
請編譯器在「編譯時期」主動驗證覆寫簽章是否完全正確；若沒加 override，這段程式反而會靜悄悄地通過編譯，但多型呼叫時卻永遠執行父類版本，極難除錯！`
  },
  {
    id: "Q12",
    chapter: "CH7",
    chapterName: "CH7 多型",
    type: "concept",
    conceptTag: "virtual-binding",
    title: "簡答題：佇列熔爐（Queue Furnace）使用 Inclusion 多型的重構價值",
    prompt: "在 Ch7 佇列熔爐案例中，原本用兩個 <code>vector</code> 分別儲存金礦與鐵礦，並搭配索引與 <code>if-else</code> 判斷目前要燒哪一種礦物。請說明：(1) 這種舊寫法在擴充時有什麼問題？(2) 改用 <strong>Inclusion 多型</strong>後要如何設計容器與呼叫方式？",
    hint: "想想當礦物從 2 種擴充到 100 種（銅礦、銀礦...）會發生什麼事？",
    keywords: ["if-else", "SmeltableOre", "shared_ptr", "單一容器", "Smelt()"],
    rubric: [
      "指出舊寫法問題：每新增一種礦物就得新增一個 vector 與對應 if-else 判斷，實作複雜度與維護難度劇增",
      "說明多型解法：建立共同父類 SmeltableOre（含 virtual Smelt()），將容器統一改為單一 vector<shared_ptr<SmeltableOre>>",
      "說明效果：未來新增任何礦物只需繼承並覆寫 Smelt()，熔爐核心邏輯免修改、免特判"
    ],
    modelAnswer: `(1) 舊寫法的問題：
若有 100 種礦物，就需要建立 100 個不同的容器與 100 個 if-else 型別特判，程式碼極度臃腫且難以維護。

(2) Inclusion 多型重構設計：
- 定義共同父類別 SmeltableOre，宣告虛擬函式 virtual std::string Smelt() const。
- 讓鐵礦、金礦、銅礦等都繼承 SmeltableOre 並覆寫 Smelt()。
- 熔爐只需維護「單一容器」std::vector<std::shared_ptr<SmeltableOre>>，依序取出父類指標並統一呼叫 ore->Smelt()，即可自動引發各自子類的燒製行為，完全消除 if-else 特判。`
  },
  {
    id: "Q13",
    chapter: "CH7",
    chapterName: "CH7 多型",
    type: "trace",
    conceptTag: "template-duck",
    title: "程式碼追蹤：Function Template 與 Function Overloading 優先順序",
    prompt: "請追蹤以下程式並寫出<strong>精確輸出結果</strong>，並簡述三次呼叫分別選中哪個版本的 <code>pick</code>。",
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
    hint: "一般非樣板函式完美匹配時優先於樣板；顯式寫出 <code>&lt;int&gt;</code> 則強制呼叫樣板！",
    keywords: ["[Int] 7 [T] 2.5 [T] 7", "非樣板", "優先", "顯式"],
    rubric: [
      "正確寫出輸出：[Int] 7 [T] 2.5 [T] 7",
      "說明 pick(3, 7) 優先選中完全匹配的非樣板函式 int pick(int, int)",
      "說明 pick(2.5, 1.2) 推導為 double 呼叫樣板，pick<int>(3, 7) 因顯式指定樣板參數而強制呼叫樣板"
    ],
    modelAnswer: `【輸出結果】
[Int] 7 [T] 2.5 [T] 7

【追蹤說明】
1. pick(3, 7)：非樣板函式 int pick(int, int) 完全匹配，在 C++ Function Matching 中優先於樣板 → 輸出 [Int] 7。
2. pick(2.5, 1.2)：參數為 double，自動推導並實例化樣板 pick<double> → 輸出 [T] 2.5。
3. pick<int>(3, 7)：顯式指定樣板參數 <int>，強制呼叫樣板版本 → 輸出 [T] 7。`
  },
  {
    id: "Q14",
    chapter: "CH7",
    chapterName: "CH7 多型",
    type: "code",
    conceptTag: "virtual-binding",
    title: "手寫程式題：設計多型挖礦類別與 main() 呼叫",
    prompt: "請手寫完整 C++ 程式碼：<br>1. 定義基底類別 <code>OreStone</code>，包含虛擬函式 <code>GetOre()</code>（回傳 <code>\"Unknown Ore\"</code>）以及<strong>虛擬解構子</strong>。<br>2. 定義子類別 <code>RedStoneOreStone</code> 繼承 <code>OreStone</code>，使用 <code>override</code> 覆寫 <code>GetOre()</code> 回傳 <code>\"Red Stone\"</code>。<br>3. 在 <code>main()</code> 中使用 <code>std::shared_ptr&lt;OreStone&gt;</code> 建立紅石礦物件並印出 <code>GetOre()</code> 結果。",
    hint: "記得 <code>#include &lt;memory&gt;</code>、<code>virtual ~OreStone() = default;</code> 與 <code>std::make_shared</code>！",
    keywords: ["virtual", "override", "~OreStone", "shared_ptr", "make_shared"],
    rubric: [
      "OreStone 正確宣告 virtual std::string GetOre() const 與 virtual ~OreStone() = default;",
      "RedStoneOreStone 正確使用 public 繼承並以 override 覆寫 GetOre()",
      "main() 正確使用 std::shared_ptr<OreStone> stone = std::make_shared<RedStoneOreStone>(); 並呼叫 stone->GetOre()"
    ],
    modelAnswer: `#include <iostream>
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

  // ==================== CH8 組合與介面（14 題，35%） ====================
  {
    id: "Q15",
    chapter: "CH8",
    chapterName: "CH8 組合與介面",
    type: "concept",
    conceptTag: "composition-aggregation",
    title: "必考比較題：Composition（組合）vs Aggregation（聚合）",
    prompt: "請比較物件導向中的 <strong>Composition（組合）</strong>與 <strong>Aggregation（聚合）</strong>：(1) 兩者在「所有權」與「生命週期」上有何差異？(2) 在 Destructor 中的釋放責任各為何？(3) 請各舉一個實際例子（例如講義中的 Minecraft 或生活案例）。",
    hint: "對照「極限模式玩家+裝備（筆電+電池）」vs「展示櫃+蛋糕（附魔台+武器）」！",
    keywords: ["所有權", "生命週期", "委派", "釋放", "Double Free"],
    rubric: [
      "Composition：強 Has-A，容器擁有成員所有權、生命週期綁定，容器解構時必須一併釋放成員（例：極限模式玩家與裝備、筆電與電池）",
      "Aggregation：弱 Has-A，成員僅委派進入容器、生命週期獨立，容器解構時不應釋放成員（例：展示櫃與蛋糕、附魔台與武器）",
      "指出記憶體管理差異：組合忘記釋放會 Memory Leak；聚合誤釋放會造成 Double Free"
    ],
    modelAnswer: `1. Composition（組合，強 Has-A）：
   - 所有權與生命週期：容器「擁有」成員的所有權，兩者生命週期綁定在一起。
   - Destructor 責任：當容器被銷毀時，必須一併釋放擁有的成員（若忘記釋放動態配置成員會造成 Memory Leak）。
   - 範例：極限模式玩家與裝備、筆電與內建電池／螢幕。

2. Aggregation（聚合，弱 Has-A）：
   - 所有權與生命週期：成員是從外部「委派」給容器使用的，生命週期彼此獨立。
   - Destructor 責任：容器銷毀時「不應該」釋放委派進來的成員；若誤刪會導致外部再次釋放時發生 Double Free（亦可用 shared_ptr 優化）。
   - 範例：展示櫃（Showcase）與蛋糕（Cake）、附魔台與放入的武器。`
  },
  {
    id: "Q16",
    chapter: "CH8",
    chapterName: "CH8 組合與介面",
    type: "debug",
    conceptTag: "composition-aggregation",
    title: "除錯與改錯：聚合關係誤刪指標造成 Double Free",
    prompt: "以下展示櫃（<code>Showcase</code>）與蛋糕（<code>Cake</code>）屬聚合關係，但執行 <code>main()</code> 卻會崩潰。請說明：(1) 發生了什麼錯誤？(2) 為何會發生？(3) 請提供兩種修正方式（raw pointer 修法與智慧指標修法）。",
    code: `class Cake { /* ... */ };

class Showcase {
    Cake* cake;
public:
    Showcase(Cake* c) : cake(c) {}
    ~Showcase() { delete cake; } // 問題行
};

int main() {
    Cake* myCake = new Cake();
    {
        Showcase box(myCake);
    }
    delete myCake; // 崩潰！
}`,
    hint: "追蹤 <code>myCake</code> 總共被 <code>delete</code> 了幾次！",
    keywords: ["Double Free", "聚合", "delete", "shared_ptr", "兩次"],
    rubric: [
      "指出錯誤為 Double Free（同一塊 Heap 記憶體被釋放兩次）",
      "說明原因：box 離開區塊時 ~Showcase() 已經 delete 過一次，main() 結尾又 delete myCake 第二次",
      "提供修正方式：(1) 移除 ~Showcase() 中的 delete cake;（聚合不負責釋放）；(2) 改用 std::shared_ptr<Cake> 透過引用計數自動安全管理生命週期"
    ],
    modelAnswer: `(1) 錯誤類型：
Double Free（重複釋放同一塊記憶體，導致程式崩潰／未定義行為）。

(2) 發生原因：
Showcase 與 Cake 是聚合關係，Showcase 並不擁有 myCake。但 ~Showcase() 在 box 離開內部作用域時就提前執行了 delete cake;，隨後 main() 結尾又執行 delete myCake;，造成同一塊記憶體被釋放兩次。

(3) 兩種修正方式：
- 方式一（Raw Pointer）：刪除 ~Showcase() 裡的 delete cake;，由建立蛋糕的外部負責釋放。
- 方式二（智慧指標，推薦）：改用 std::shared_ptr<Cake>，透過引用計數確保直到最後一個持有者結束時才自動釋放一次。`
  },
  {
    id: "Q17",
    chapter: "CH8",
    chapterName: "CH8 組合與介面",
    type: "concept",
    conceptTag: "composition-aggregation",
    title: "簡答題：什麼是物件委派（Object Delegation）？",
    prompt: "請以 Minecraft 附魔台（<code>EnhancementTable</code>）為例，說明什麼是<strong>物件委派（Object Delegation）</strong>，以及它比「從附魔台把屬性拿出來、在外部手動加到武器上」好在哪裡？",
    hint: "想想「附魔」這個動作在遊戲邏輯上應該交由「誰」來執行？",
    keywords: ["委派", "EnhancementTable", "組合", "邏輯", "封裝"],
    rubric: [
      "正確說明物件委派概念：將目標物件（如裝備／武器）交給另一個類別（附魔台）內部進行處理，由該類別的方法完成操作",
      "說明優勢：更符合真實邏輯與直覺，避免在外部拆解內部資料硬拼，提升封裝性與可讀性"
    ],
    modelAnswer: `【物件委派（Object Delegation）】
是組合的一種設計技巧：將需要處理的物件（例如裝備／武器）委派（傳入）給專門負責該功能的類別（如 EnhancementTable），直接呼叫其方法（如 EnhanceEquipment(index)）來完成附魔強化。

【優勢】
相較於先從附魔台抽出附魔數值再在外部手動疊加到裝備上，物件委派將責任歸屬回「附魔台」本身，更直觀、符合遊戲運作邏輯，也維持了較好的封裝性。`
  },
  {
    id: "Q18",
    chapter: "CH8",
    chapterName: "CH8 組合與介面",
    type: "concept",
    conceptTag: "interface-coupling",
    title: "簡答題：介面（Interface）與繼承的設計思維差異（仙人掌問題）",
    prompt: "在 Minecraft 中，殭屍、史萊姆與「仙人掌（植物）」都會對玩家造成傷害。為什麼講義建議設計介面 <code>ICharacterAttackable</code>，而不是讓仙人掌直接繼承 <code>Mob</code>（怪物）？並說明 C++ 如何撰寫介面。",
    hint: "比較「Is-A（類別衍伸）」vs「Can-Do（具備什麼 Function 能力）」！",
    keywords: ["Pure Virtual", "= 0", "Is-A", "Function", "強制實作"],
    rubric: [
      "說明語意衝突：繼承出發點是「類別衍伸（Is-A）」，仙人掌本質不是怪物，硬繼承 Mob 違反繼承概念",
      "說明介面出發點：從「具備哪些 Function 能力（Can-Do）」出發，只要會傷害玩家都能實作 ICharacterAttackable",
      "說明 C++ 實作方式：宣告只含純虛擬函式（Pure Virtual Function, = 0）與虛擬解構子的類別（命名常以 I 開頭），強制具體子類實作 Attack()"
    ],
    modelAnswer: `1. 設計思維差異：
   - 繼承從「類別衍伸（Is-A）」出發：思考父類能讓子類繼承什麼屬性與方法。仙人掌是植物而非怪物（Mob），硬讓它繼承 Mob 會破壞語意一致性。
   - 介面從「具備什麼 Function 能力（Can-Do）」出發：不關心類別本質是不是怪物，只規範「所有會傷害玩家的物件都必須提供 Attack() 函式」，因此殭屍、史萊姆與仙人掌都能統一放入 vector<shared_ptr<ICharacterAttackable>> 中進行多型呼叫。

2. C++ 實作介面方式：
   使用純虛擬函式（Pure Virtual Function，尾端加 = 0）與虛擬解構子組成抽象類別，命名慣例以 "I" 開頭，強制所有具體子類別必須實作該函式。`
  },
  {
    id: "Q19",
    chapter: "CH8",
    chapterName: "CH8 組合與介面",
    type: "debug",
    conceptTag: "interface-coupling",
    title: "除錯與改錯：抽象類別無法直接實例化為值成員",
    prompt: "以下程式碼企圖用組合方式把含純虛擬函式的 <code>Mob</code> 直接當成 <code>Zombie</code> 的成員變數，結果無法編譯。請問：(1) 編譯失敗的原因為何？(2) 在「利用組合與介面取代繼承」的架構中應如何正確設計？",
    code: `class Mob {
public:
    virtual void Attack() = 0; // Pure Virtual Function
    virtual ~Mob() = default;
};

class Zombie {
    Mob coreMob; // 編譯錯誤！
public:
    void DoAttack() { coreMob.Attack(); }
};`,
    hint: "含有 <code>= 0</code> 的類別是什麼類別？能不能建立物件實例？",
    keywords: ["抽象類別", "Abstract Class", "Pure Virtual", "實例化", "介面"],
    rubric: [
      "指出原因：含有純虛擬函式（= 0）的類別是抽象類別（Abstract Class），無法直接實例化（建立物件值成員）",
      "指出若把 pure 拿掉的缺點：會喪失強制子類實作與多型的意義",
      "說明正確設計：將具體共用資料拆成一般組合成員（如 MobHealth），把行為抽成純介面（如 IAttackable）讓 Zombie 繼承實作"
    ],
    modelAnswer: `(1) 編譯失敗原因：
Mob 含有純虛擬函式（virtual void Attack() = 0;），因此屬於「抽象類別（Abstract Class）」。C++ 禁止直接實例化抽象類別（不能宣告 Mob coreMob; 作為值物件，只能宣告指標或參考）。

(2) 正確設計方式（組合與介面取代繼承）：
- 將具體狀態資料（如血量、攻擊力）拆成一般具體類別（如 MobHealth、MobAttack）作為 Zombie 的組合成員。
- 將行為契約抽成純介面（如 IAttackable），讓 Zombie 繼承介面並強制實作 Attack()，如此既保有強制實作與多型，又達成扁平化低耦合。`
  },
  {
    id: "Q20",
    chapter: "CH8",
    chapterName: "CH8 組合與介面",
    type: "concept",
    conceptTag: "interface-coupling",
    title: "簡答題：什麼是耦合（Coupling）？何時仍適合使用繼承？",
    prompt: "請簡答：(1) 物件導向中的<strong>耦合（Coupling）</strong>代表什麼？為何長繼承鏈會導致高耦合？(2) 既然高耦合不好，為什麼講義仍提到「繼承並非十惡不赦」？請舉出<strong>兩個適合使用繼承的情境</strong>。",
    hint: "想想「蛋糕酸甜苦鹹不會變動」與「設計遊戲框架 API 給外部使用者繼承」，以及組合會產生什麼缺點！",
    keywords: ["依賴", "波及", "穩定", "框架", "Redundant"],
    rubric: [
      "定義耦合：衡量元件間相依程度（新增或修改功能時會波及多少其他類別）的經驗法則",
      "說明長繼承鏈缺點：新增特例（如骷顱弓箭手）可能迫使整條繼承架構重寫",
      "舉出適合用繼承的情境：(1) 需求穩定幾乎不再大幅變動（如蛋糕酸甜苦鹹）；(2) 設計框架／API 給外部開發者擴充，希望隱藏組合細節並避免大量重複轉接碼（Redundant Code）"
    ],
    modelAnswer: `(1) 耦合（Coupling）與長繼承鏈：
耦合是衡量「新增或修改一個功能時，會波及多少其他類別」的經驗法則。長繼承鏈（如 Mob → Attackable / Shootable）會讓父子之間高度相依，一旦出現特例（如骷顱弓箭手）就可能迫使整組架構重寫，難以維護。

(2) 適合使用繼承的兩個情境（低耦合 vs 程式碼整潔度的 Trade-off）：
- 情境一（需求高度穩定）：當確定該領域特性幾乎不會再有大幅變動（如蛋糕只有酸甜苦鹹、不會突然加辣），使用繼承可大幅提升程式碼整潔度，不需擔心頻繁改動繼承鏈。
- 情境二（設計框架／API 給他人使用）：若改用組合會強迫外部使用者自己處理所有介面與重複轉接程式碼（Redundant Code）；適度提供基底類別讓開發者繼承，能抽象化底層細節、使用更便利。`
  },
  {
    id: "Q21",
    chapter: "CH8",
    chapterName: "CH8 組合與介面",
    type: "debug",
    conceptTag: "diamond-problem",
    title: "除錯與分析：鑽石問題（The Diamond Problem）成因與兩種解法",
    prompt: "閱讀以下「自製終界龍」多重繼承程式碼，請回答：(1) 第 14 行會發生什麼編譯錯誤？請畫出或描述其繼承結構為何稱作「鑽石問題」。(2) 請寫出<strong>兩種解決方法</strong>（講義主推的 OOP 架構解法，以及 C++ 語法解法）。",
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
    hint: "EnderDragon 內部有幾份 Mob？編譯器報什麼錯？解法一：組合＋純介面扁平化；解法二：virtual public！",
    keywords: ["Ambiguous", "歧異", "兩份", "扁平化", "virtual public"],
    rubric: [
      "指出第 14 行發生 Ambiguous（歧異）編譯錯誤，因 EnderDragon 透過兩條路徑繼承了兩份獨立的 Mob 成員與函式",
      "解法一（架構面／課程主推）：利用組合與介面扁平化繼承鏈（將 Mob 狀態改為組合成員，IAttackable / IFloatable 改為無狀態純介面）",
      "解法二（C++ 語法面）：在 Attackable 與 Floatable 使用虛擬繼承（virtual public Mob），讓底層共享唯一一份 Mob 實例"
    ],
    modelAnswer: `(1) 錯誤與鑽石問題成因：
第 14 行會產生「Ambiguous（歧異）」編譯錯誤。
因為 Attackable 與 Floatable 各自繼承了 Mob，而 EnderDragon 同時繼承兩者（繼承圖呈菱形／鑽石狀），導致 EnderDragon 物件內部存在「兩份」Mob 子物件。呼叫 dragon.GetHealth() 時，編譯器無法判斷要存取哪一份 Mob。

(2) 兩種解決方法：
- 解法一（課程主推：組合與介面扁平化）：不讓 Attackable 與 Floatable 繼承 Mob，而是把 Mob 的資料（如 Health、FloatSpeed）變成組合成員，把 IAttackable 與 IFloatable 改為無狀態的純介面。繼承鏈扁平化為一層，鑽石結構根本不存在。
- 解法二（C++ 語法：虛擬繼承）：宣告為 class Attackable : virtual public Mob 與 class Floatable : virtual public Mob，使 EnderDragon 只共享單一份 Mob 實例。`
  },
  {
    id: "Q22",
    chapter: "CH8",
    chapterName: "CH8 組合與介面",
    type: "code",
    conceptTag: "diamond-problem",
    title: "手寫架構題：以 Combining Interface 設計「凋零怪（Wither）」",
    prompt: "在 Minecraft 中，「凋零怪（<code>Wither</code>）」同時具備<strong>漂浮（<code>IFloatable</code>）</strong>、<strong>射擊頭顱（<code>IShootable</code>）</strong>與<strong>範圍爆炸（<code>IExplodable</code>）</strong>三種能力。<br>請用 C++ 手寫這三個純介面與 <code>Wither</code> 類別的骨架（含虛擬解構子與 <code>override</code>），並簡述 <strong>Combining Interface</strong> 的好處。",
    hint: "三個純介面都只宣告 <code>= 0</code> 純虛擬函式與 <code>virtual ~I...() = default;</code>，再讓 <code>Wither</code> 同時公開繼承它們！",
    keywords: ["= 0", "virtual", "override", "扁平化", "重複使用"],
    rubric: [
      "正確定義三個純介面 IFloatable、IShootable、IExplodable（含純虛擬函式 = 0 與虛擬解構子）",
      "Wither 正確使用多重繼承實作三個介面並以 override 覆寫各方法",
      "說明 Combining Interface 好處：維持繼承鏈扁平化、低耦合、細粒度介面可高度重複使用，新增怪物不影響既有類別"
    ],
    modelAnswer: `【C++ 骨架程式碼】
#include <iostream>

class IFloatable  { public: virtual void Float() = 0;   virtual ~IFloatable() = default; };
class IShootable  { public: virtual void Shoot() = 0;   virtual ~IShootable() = default; };
class IExplodable { public: virtual void Explode() = 0; virtual ~IExplodable() = default; };

class Wither : public IFloatable, public IShootable, public IExplodable {
public:
    void Float() override   { std::cout << "Wither hovering\\n"; }
    void Shoot() override   { std::cout << "Shoot Wither Skull\\n"; }
    void Explode() override { std::cout << "Spawn Explosion!\\n"; }
};

【Combining Interface 的好處】
將能力拆成獨立純介面後，新增任何新怪物時只需自由「組裝」現有介面（缺什麼再加新介面），保有扁平化設計、介面可重複使用，且完全不會波及既有怪物類別。`
  },
  {
    id: "Q23",
    chapter: "CH8",
    chapterName: "CH8 組合與介面",
    type: "concept",
    conceptTag: "template-duck",
    title: "簡答題：Template Issue（泛型最小需求不明確）與介面解法",
    prompt: "在 Ch8「Template Issue」單元中，原本使用泛型 <code>Stack&lt;T&gt;</code> 來燒製物品。請簡答：(1) 當容器對 <code>T</code> 的需求變複雜（例如同時要支援 <code>Smelt()</code>、<code>Count()</code>、<code>GetSmeltTime()</code>）時，使用 Template 會遇到什麼痛點？(2) 改用介面 <code>ISmeltable</code> 如何解決這個問題？",
    hint: "想想「別的開發者要放新類別進 Stack<T> 前，必須先做什麼麻煩事」？",
    keywords: ["最小需求", "實作細節", "ISmeltable", "契約", "明確"],
    rubric: [
      "指出 Template 痛點：最小需求隱晦藏在程式碼裡，使用者必須翻閱整個 Stack 內部實作細節，才知道 T 要實作哪些函式",
      "說明介面解法：定義介面 ISmeltable 明確列出必備純虛擬函式，只要看介面宣告就能一眼掌握最小需求，並由編譯器強制檢查"
    ],
    modelAnswer: `(1) Template 的痛點（最小需求不明確）：
當樣板對通用型別 T 的操作越來越多（如須同時呼叫 Smelt()、Count()、GetSmeltTime()），使用者若想知道自己寫的類別能不能放進去，就必須逐行翻看 Stack 的內部實作細節，閱讀與維護成本高。

(2) 介面解法（ISmeltable）：
將必備的函式全部定義在介面 ISmeltable 中，並讓容器接收 ISmeltable。如此一來，使用者不需偷看容器實作細節，只要看介面宣告就一目了然所有「最小需求」，且任何實作該介面的類別都會由編譯器強制保證符合規格。`
  },
  {
    id: "Q24",
    chapter: "CH8",
    chapterName: "CH8 組合與介面",
    type: "concept",
    conceptTag: "interface-coupling",
    title: "簡答題：完全用組合取代繼承的缺點（Redundant Code）與繼承使用守則",
    prompt: "請回答以下兩個架構設計問題：<br>(1) 若設計 <code>CustomStack</code> 時改用「組合」包住 <code>std::stack</code> 而不是繼承它，會有什麼明顯缺點？又有什麼好處？<br>(2) 若決定使用繼承，為了不破壞封裝性，在 <code>private</code> 與 <code>protected</code> 的權限劃分上應注意什麼原則？",
    hint: "回想 Ch8 p.93–98：<code>push()</code>、<code>pop()</code>、<code>size()</code> 都要手動包一層！",
    keywords: ["Redundant", "重複程式碼", "轉接", "protected", "private", "封裝"],
    rubric: [
      "指出組合缺點：不會自動取得公開函式，會產生大量重複／轉接程式碼（Redundant Code，如手寫 pop() 包 stack.pop()）",
      "指出組合好處：降低對基底類別依賴、可自由篩選或限制對外公開的功能（如禁止放入空指標）、內部容易替換實作",
      "說明繼承封裝原則：資料成員應放 private 避免子類直接亂改，僅將允許子類使用的 API 放 protected"
    ],
    modelAnswer: `(1) 組合的缺點與好處：
- 缺點：因為沒有繼承，無法自動獲得內部類別的公開成員函式，若要對外提供 push()、pop()、size() 等功能，就必須逐一撰寫大量重複的轉接程式碼（Redundant Code）。
- 好處：減少對父類別的繼承依賴、可以依需求客製化公開功能（例如禁止放入 nullptr）、也更容易在內部更換底層實作。

(2) 使用繼承時的封裝守則：
- 避免讓子類別直接存取父類別的資料成員（將資料設為 private）。
- 使用 protected 開放受控的 API 給子類別使用。
- 使用 private 封鎖不該讓子類別呼叫的內部輔助函式。`
  },
  {
    id: "Q25",
    chapter: "CH8",
    chapterName: "CH8 組合與介面",
    type: "concept",
    conceptTag: "dependency-injection",
    title: "必考簡答：什麼是依賴注入（Dependency Injection, DI）與兩大優勢？",
    prompt: "請簡答：(1) 什麼是「依賴（Dependency）」與「注入（Injection）」？DI 是 C++ 的關鍵字嗎？<br>(2) 什麼是 <strong>Constructor Injection（建構子注入）</strong>？<br>(3) 請列舉使用 DI 的<strong>兩大優勢</strong>。",
    hint: "優勢一跟「多成員建構子參數」有關；優勢二跟「依賴抽象介面降低耦合、免 if-else」有關！",
    keywords: ["設計方式", "外部", "Constructor Injection", "參數", "耦合", "介面"],
    rubric: [
      "正確定義：DI 是一種設計模式（非 C++ 關鍵字）；A 需要 B 的功能為依賴，由外部將 B 提供給 A（而非 A 內部自行建立）為注入",
      "正確說明 Constructor Injection：透過建構子參數將依賴物件從外部傳入",
      "寫出兩大優勢：(1) 簡化多成員組合時的建構子參數與維護；(2) 搭配抽象介面降低耦合度、免寫大量 if-else，易於替換不同實作"
    ],
    modelAnswer: `(1) 定義：
DI 是一種物件導向設計方式，不是 C++ 關鍵字。
- 依賴（Dependency）：類別 A 需要類別 B 提供功能才能完成工作（如 Furnace 呼叫 ore.Smelt()）。
- 注入（Injection）：由「外部」把依賴物件提供給 A，而不是讓 A 在內部自己寫死建立。

(2) Constructor Injection（建構子注入）：
在建立物件時，將所需的依賴物件直接作為建構子的參數由外部傳入（例如 Furnace(std::shared_ptr<ISmeltable> item)）。

(3) 兩大優勢：
- 優勢一（簡化建構子維護）：當類別組合多個複雜成員時，不必在建構子塞入一大串各成員的原始初始化參數，直接注入已建好的物件更好維護。
- 優勢二（低耦合與高擴充性）：搭配抽象介面（如 ISmeltable），類別不依賴具體物品（鐵礦／木頭／生肉），不需寫大量 if-else 判斷，新增物品完全不用改動熔爐程式碼。`
  },
  {
    id: "Q26",
    chapter: "CH8",
    chapterName: "CH8 組合與介面",
    type: "trace",
    conceptTag: "dependency-injection",
    title: "程式碼追蹤：建構子注入搭配介面多型",
    prompt: "請追蹤以下採用依賴注入的 Minecraft 熔爐程式碼，寫出<strong>精確輸出結果</strong>，並說明為何 <code>shared_ptr&lt;ISmeltable&gt;</code> 可以合法指向 <code>IronOre</code> 與 <code>Wood</code>。",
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
    hint: "抽象類別不能「直接實例化」，但可以宣告指向它的「指標／智慧指標」並透過多型呼叫子類！",
    keywords: ["[Iron Ingot] [Charcoal]", "抽象", "指標", "多型", "Late Binding"],
    rubric: [
      "正確寫出輸出：[Iron Ingot] [Charcoal]",
      "說明抽象類別雖不可直接建立實體，但可用父類介面指標（shared_ptr<ISmeltable>）指向任何已完整實作純虛擬函式的具體子類物件",
      "說明呼叫 item->Smelt() 時透過 Late Binding 動態執行各自類別的燒煉邏輯"
    ],
    modelAnswer: `【輸出結果】
[Iron Ingot] [Charcoal]

【原因說明】
ISmeltable 雖是抽象類別（不能直接宣告 ISmeltable x;），但可以宣告指向它的智慧指標 shared_ptr<ISmeltable>。IronOre 與 Wood 皆已完整實作 Smelt()，成為具體類別後透過建構子注入給 Furnace，呼叫 item->Smelt() 時經由 Late Binding 分別印出 Iron Ingot 與 Charcoal。`
  },
  {
    id: "Q27",
    chapter: "CH8",
    chapterName: "CH8 組合與介面",
    type: "concept",
    conceptTag: "composition-aggregation",
    title: "架構設計簡答：為什麼裝備系統適合用組合而非大量獨立變數？",
    prompt: "在 Ch8 角色裝備範例中，如果把頭盔、胸甲、護腿、靴子、耳環、項鍊、翅膀等 10 多種裝備的名稱、防禦力、耐久度全部直接宣告成 <code>Character</code> 類別的 <code>private</code> 基本型別成員變數，會造成什麼問題？改用<strong>組合（Composition）</strong>如何改善？",
    hint: "從「類別內容混亂（屬性複雜）」與「裝備種類擴充困難」兩個觀察切入（Ch8 p.10–14）！",
    keywords: ["混亂", "擴充", "類別成員", "封裝", "維護"],
    rubric: [
      "指出問題一：單一裝備屬性複雜（名稱、防禦、耐久、附魔等），全塞進 Character 會讓類別極度混亂臃腫",
      "指出問題二：裝備部位增加（戒指、翅膀、坐騎等）時，Character 建構子與成員將爆炸難以維護",
      "說明組合解法：將各裝備抽成獨立類別（如 Helmet、Armor），作為 Character 的類別成員，職責分離且易於擴充"
    ],
    modelAnswer: `【直接宣告大量變數的問題】
1. 道具屬性複雜：每件裝備都有名稱、防禦力、耐久度、附魔等多項屬性，全寫在 Character 內會使類別成員混亂失控。
2. 裝備種類擴充困難：未來若新增雙武器、戒指、翅膀、坐騎等，Character 的成員與建構子參數將不斷膨脹，維護成本極高。

【改用組合的改善方式】
將裝備獨立設計成類別（如 Equipment / Armor），讓 Character 直接持有這些類別作為成員（或容器成員）。每件裝備自己管理自己的屬性與防禦計算，Character 只需彙總呼叫，結構清晰、易於擴充與維護。`
  },
  {
    id: "Q28",
    chapter: "CH8",
    chapterName: "CH8 組合與介面",
    type: "code",
    conceptTag: "dependency-injection",
    title: "手寫程式題：以介面與 Constructor Injection 重構高耦合熔爐",
    prompt: "原本的 <code>Furnace</code> 直接在內部寫死一個 <code>IronOre</code> 成員，導致無法燒木頭或生肉。請手寫 C++ 程式碼：<br>1. 定義抽象介面 <code>ISmeltable</code>（含純虛擬函式 <code>Smelt()</code> 與虛擬解構子）。<br>2. 實作 <code>IronOre</code> 與 <code>Wood</code> 兩個具體類別。<br>3. 使用 <strong>Constructor Injection（建構子注入）</strong>實作 <code>Furnace</code> 類別，接收 <code>std::shared_ptr&lt;ISmeltable&gt;</code> 並提供 <code>Activate()</code> 回傳燒煉結果。",
    hint: "將 <code>Furnace</code> 的成員改為 <code>std::shared_ptr&lt;ISmeltable&gt;</code>，並在建構子使用 Initializer List 注入！",
    keywords: ["ISmeltable", "= 0", "virtual", "override", "shared_ptr", "Furnace("],
    rubric: [
      "正確定義 ISmeltable 含 virtual std::string Smelt() const = 0; 與 virtual ~ISmeltable() = default;",
      "正確實作 IronOre 與 Wood 繼承 ISmeltable 並 override Smelt()",
      "Furnace 持有 std::shared_ptr<ISmeltable> 並透過建構子參數由外部注入，於 Activate() 呼叫 ->Smelt()"
    ],
    modelAnswer: `#include <memory>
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
    explicit Furnace(std::shared_ptr<ISmeltable> item) : material(std::move(item)) {}

    std::string Activate() const {
        return material->Smelt();
    }
};`
  },

  // ==================== CH1–CH6 基礎回顧（12 題，30%） ====================
  {
    id: "Q29",
    chapter: "CH6",
    chapterName: "CH6 繼承基礎",
    type: "trace",
    conceptTag: "inheritance-init",
    title: "程式碼追蹤：多層繼承的建構與解構順序（阿璃範例）",
    prompt: "請寫出以下三層繼承程式的<strong>精確輸出結果</strong>，並說明建構子與解構子的呼叫順序規則。",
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
    hint: "建構如蓋房子（由最頂層父類往下蓋），解構如拆房子（由最底層子類往上拆）！",
    keywords: ["C+ M+ A+ A- M- C-", "父類", "子類", "相反"],
    rubric: [
      "正確寫出輸出：C+ M+ A+ A- M- C-",
      "說明建構順序由最上層父類一路往下至子類（Character → Mage → Ahri）",
      "說明解構順序完全相反，由最底層子類一路往上至父類（Ahri → Mage → Character）"
    ],
    modelAnswer: `【輸出結果】
C+ M+ A+ A- M- C-

【順序規則】
- 建構階段（由上而下）：先建構基底父類別 Character() → 中間類別 Mage() → 最底層子類別 Ahri()。
- 解構階段（由下而上，完全相反）：離開作用域時先釋放 ~Ahri() → ~Mage() → ~Character()。`
  },
  {
    id: "Q30",
    chapter: "CH6",
    chapterName: "CH6 繼承基礎",
    type: "concept",
    conceptTag: "inheritance-init",
    title: "簡答題：何時必須使用 Initializer List（初始化列表）？",
    prompt: "請寫出 C++ 建構子中 <strong>Initializer List（初始化列表）</strong>的語法範例，並舉出<strong>三種必須使用初始化列表</strong>（無法在建構子 <code>{ }</code> 內用 <code>=</code> 賦值）的情況。",
    hint: "想想 const 成員、參考成員、沒有預設建構子的父類別！",
    keywords: ["const", "Reference", "參考", "預設建構子", ":"],
    rubric: [
      "正確寫出語法範例，如 Mage(string n, int hp) : Character(n, hp), mp(50) {}",
      "正確列出必須使用之情況：(1) const 成員變數；(2) Reference（參考）成員變數；(3) 父類別（或組合成員類別）沒有無參數預設建構子時"
    ],
    modelAnswer: `【語法範例】
Mage(std::string name, int hp) : Character(name, hp), mp(50) {}

【三種必須使用 Initializer List 的情況】
1. 類別中含有 const 成員變數（const 變數只能在初始化時給值，不可在建構子本體內賦值）。
2. 類別中含有 Reference（參考）成員變數（參考宣告時必須綁定目標）。
3. 父類別或組合成員類別沒有「無參數預設建構子」，必須顯式傳入參數呼叫其建構子。`
  },
  {
    id: "Q31",
    chapter: "CH6",
    chapterName: "CH6 繼承基礎",
    type: "debug",
    conceptTag: "inheritance-init",
    title: "除錯與改錯：private 與 protected 繼承權限",
    prompt: "以下 <code>Mage::LevelUp()</code> 編譯失敗，請指出哪一行出錯、原因為何，並比較 <code>public</code>、<code>protected</code>、<code>private</code> 在「類別內部／子類別／外部」的存取權限。",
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
    hint: "子類別能不能直接碰父類別的 <code>private</code> 變數？",
    keywords: ["Line A", "private", "protected", "addHp"],
    rubric: [
      "指出 Line A 錯誤：hp 是父類 private 成員，子類無法直接存取（Line B 的 protected 成員 mp 則合法）",
      "修正方式：改呼叫父類提供的 addHp(20)（保持封裝性）",
      "正確說明三種權限：public 皆可存取；protected 限類別內部與子類；private 僅限同類別內部"
    ],
    modelAnswer: `(1) 錯誤點與修正：
Line A（hp += 20;）編譯錯誤！因為 hp 是 Character 的 private 成員，即使使用 public 繼承，子類別 Mage 仍無法直接存取。
修正方式：改呼叫父類公開介面 addHp(20);（Line B 存取 protected 成員 mp 則是合法的）。

(2) 存取權限比較：
- public：同類別內部、子類別、類別外部皆可存取。
- protected：同類別內部、子類別可存取；類別外部不可存取。
- private：僅同類別內部可存取；子類別與外部皆不可直接存取。`
  },
  {
    id: "Q32",
    chapter: "CH6",
    chapterName: "CH6 繼承基礎",
    type: "concept",
    conceptTag: "inheritance-init",
    title: "簡答題：C++ final 關鍵字的兩種用法",
    prompt: "在 C++ 物件導向設計中，關鍵字 <code>final</code> 可以用在「類別」與「虛擬函式」兩個位置。請分別說明這兩種用法的意義與範例。",
    hint: "類別加 final 不能被誰？虛擬函式加 final 不能被誰？",
    keywords: ["不可繼承", "不可覆寫", "override", "class"],
    rubric: [
      "用在類別後（class Boss final : public Mob）：禁止任何類別再繼承 Boss",
      "用在虛擬函式後（void Attack() override final;）：禁止更底層的子類別再覆寫（override）此函式"
    ],
    modelAnswer: `1. 加在類別名稱後方：
   語法：class Boss final : public Mob { ... };
   意義：宣告該類別為繼承階層的終點，禁止其他類別再繼承它。

2. 加在虛擬函式宣告後方：
   語法：void Attack() override final;
   意義：禁止後續的子類別再覆寫（override）這個虛擬函式。`
  },
  {
    id: "Q33",
    chapter: "CH5",
    chapterName: "CH5 封裝",
    type: "concept",
    conceptTag: "encapsulation",
    title: "簡答題：為何需要封裝與 Getter / Setter？（Pac-Man 案例）",
    prompt: "請以 Ch5 封裝單元（Pac-Man 生命值／狀態保護）為例，說明：(1) 為什麼通常將成員變數設為 <code>private</code> 而非 <code>public</code>？(2) Setter 的防禦性職責是什麼？",
    hint: "想想如果外部把 Pac-Man 的血量直接設成 -9999 會發生什麼事！",
    keywords: ["隱藏", "防禦", "驗證", "合法狀態", "private"],
    rubric: [
      "說明封裝目的：隱藏內部實作細節，避免外部程式碼隨意修改導致物件進入非法狀態",
      "說明 Setter 職責：作為統一入口，可在設值前進行邊界檢查與防禦性驗證（如阻擋負數血量或異常輸入）"
    ],
    modelAnswer: `(1) 成員變數設為 private 的原因：
為了達成資訊隱藏（Information Hiding），避免外部程式碼任意篡改內部資料而破壞物件的合法狀態，也方便日後修改內部實作而不影響外部呼叫端。

(2) Setter 的防禦性職責：
在修改成員變數前進行合法性檢查（例如 SetHealth(int h) 中檢查 h < 0 時拒絕或歸零），防止異常數值破壞程式邏輯。`
  },
  {
    id: "Q34",
    chapter: "CH5",
    chapterName: "CH5 封裝",
    type: "concept",
    conceptTag: "encapsulation",
    title: "簡答題：C++ 中 struct 與 class 的差異",
    prompt: "請問在 C++ 中，<code>struct</code> 與 <code>class</code> 最根本的語法差異為何？<code>struct</code> 可以擁有建構子、成員函式與繼承嗎？",
    hint: "在 C++ 裡兩者幾乎等價，只差「預設權限」！",
    keywords: ["public", "private", "預設", "可以"],
    rubric: [
      "正確指出唯一語法差異：struct 預設成員存取權限與繼承權限為 public；class 預設為 private",
      "正確回答 struct 一樣可以擁有建構子、解構子、成員函式與繼承"
    ],
    modelAnswer: `在 C++ 中，struct 與 class 唯一的語法差異是「預設存取權限與預設繼承權限」：
- struct 預設為 public。
- class 預設為 private。

在 C++ 中，struct 同樣可以定義建構子、解構子、成員函式、虛擬函式與繼承關係（通常習慣用 struct 表達單純資料集合，用 class 表達具封裝行為的物件）。`
  },
  {
    id: "Q35",
    chapter: "CH5",
    chapterName: "CH5 封裝",
    type: "debug",
    conceptTag: "encapsulation",
    title: "除錯與改錯：Shallow Copy（淺拷貝）導致 Double Free",
    prompt: "以下 <code>Buffer</code> 類別在執行 <code>main()</code> 離開作用域時會崩潰。請說明：(1) 為什麼會崩潰（請使用 <strong>Shallow Copy</strong> 與 <strong>Double Free</strong> 說明）？(2) 應如何修正？",
    code: `class Buffer {
    int* data;
    int size;
public:
    Buffer(int s) : data(new int[s]), size(s) {}
    ~Buffer() { delete[] data; }
};

int main() {
    Buffer b1(10);
    Buffer b2 = b1; // 使用預設 Copy Constructor
}`,
    hint: "編譯器自動產生的 Copy Constructor 只會複製指標位址！",
    keywords: ["Shallow Copy", "淺拷貝", "Double Free", "Deep Copy", "Copy Constructor"],
    rubric: [
      "指出編譯器預設的 Copy Constructor 採 Shallow Copy（淺拷貝），只複製 data 指標位址",
      "說明 b1.data 與 b2.data 指向同一塊記憶體，離開 main() 時兩次呼叫 ~Buffer() 造成 Double Free 崩潰",
      "正確修正：自訂 Copy Constructor 實作 Deep Copy（重新 new 一塊空間並複製內容），或改用 std::vector"
    ],
    modelAnswer: `(1) 崩潰原因：
Buffer 沒有自訂 Copy Constructor，因此 Buffer b2 = b1; 會呼叫編譯器生成的預設版本，進行 Shallow Copy（淺拷貝）——僅複製指標位址，導致 b1.data 與 b2.data 指向 Heap 上同一塊記憶體。離開 main() 時，b2 與 b1 先後呼叫 ~Buffer() 執行兩次 delete[] data，造成 Double Free 崩潰。

(2) 修正方式：
自訂 Copy Constructor 進行 Deep Copy（深拷貝），替新物件重新 new 一塊獨立陣列並逐一複製元素（或更推薦改用 std::vector<int> 自動管理記憶體）。`
  },
  {
    id: "Q36",
    chapter: "CH3",
    chapterName: "CH1–CH3 基礎",
    type: "concept",
    conceptTag: "cpp-basics",
    title: "簡答題：const 成員函式與 static 成員的特性",
    prompt: "請分別回答以下兩個問題：<br>(1) 在成員函式後方加上 <code>const</code>（例如 <code>int getHP() const</code>）有什麼作用？<code>const</code> 物件可以呼叫非 <code>const</code> 成員函式嗎？<br>(2) <code>static</code> 成員變數與 <code>static</code> 成員函式各有什麼特性？為什麼 <code>static</code> 成員函式內不能使用 <code>this</code> 指標？",
    hint: "static 屬於整個「類別」，不屬於任何單一物件實例！",
    keywords: ["不可修改", "不能", "共享", "this", "類別"],
    rubric: [
      "const 成員函式保證不修改物件非 static 成員，且 const 物件「只能」呼叫 const 成員函式（不可呼叫非 const 函式）",
      "static 成員變數由該類別所有物件共享同一份記憶體",
      "static 成員函式屬於整個類別而非單一物件，可不建物件直接呼叫，因此沒有 this 指標、不能直接存取非 static 成員"
    ],
    modelAnswer: `(1) const 成員函式：
- 作用：向編譯器保證此函式不會修改物件的狀態（非 static 成員變數）。
- 規則：const 物件「不能」呼叫非 const 成員函式，只能呼叫標記為 const 的成員函式。

(2) static 成員：
- static 成員變數：屬於整個類別，該類別的所有物件共享同一份記憶體空間。
- static 成員函式：屬於類別本身，不需建立物件即可透過 ClassName::Func() 呼叫；因為呼叫時不一定存在特定物件實例，所以沒有 this 指標，也無法直接存取非 static 成員變數。`
  },
  {
    id: "Q37",
    chapter: "CH3",
    chapterName: "CH1–CH3 基礎",
    type: "trace",
    conceptTag: "cpp-basics",
    title: "程式碼追蹤：Pass by Value / Reference / Pointer 與差異",
    prompt: "請回答：(1) 以下程式的輸出為何？(2) 請簡述 <strong>Pointer（指標）</strong>與 <strong>Reference（參考）</strong>的三個主要差異。",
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
    hint: "f1 是傳值不影響 a；f2 與 f3 都會改到 a！",
    keywords: ["25", "初始化", "nullptr", "改綁", "別名"],
    rubric: [
      "正確寫出輸出：25（5 → f1不變 → f2變15 → f3變25）",
      "正確比較 Pointer 與 Reference：參考宣告時必須初始化、不可為 nullptr、不可重新改綁其他變數；指標可不初始化/可為 nullptr/可重新指向他處"
    ],
    modelAnswer: `(1) 輸出結果：
25
（f1 為傳值不改變 a；f2 傳參考使 a = 15；f3 傳指標解參考使 a = 25）

(2) Pointer（指標）vs Reference（參考）差異：
1. 初始化：Reference 宣告時必須立刻初始化；Pointer 可以稍後再賦值。
2. 空值：Reference 不能為 nullptr（必須綁定有效物件）；Pointer 可以指向 nullptr。
3. 重新指向：Reference 是變數的別名，綁定後不可再改綁其他變數；Pointer 可以隨時改指向其他記憶體位址。`
  },
  {
    id: "Q38",
    chapter: "CH3",
    chapterName: "CH1–CH3 基礎",
    type: "concept",
    conceptTag: "cpp-basics",
    title: "簡答題：\\n vs std::endl、enum class 與 Include Guard",
    prompt: "請簡答以下三個 Ch3 C++ 基礎問題：<br>(1) 迴圈大量輸出時，為何通常建議用 <code>'\\n'</code> 而非 <code>std::endl</code>？<br>(2) <code>enum class</code> 解決了傳統 <code>enum</code> 的哪兩個問題？<br>(3) Header 檔為何要加上 Include Guard（<code>#ifndef</code> 或 <code>#pragma once</code>）？",
    hint: "關鍵字：flush buffer、命名污染／隱式轉型、防止重複引入！",
    keywords: ["flush", "命名", "轉型", "重複引入", "重複定義"],
    rubric: [
      "指出 std::endl 除了換行還會強制 flush output buffer，大量輸出時效能較差",
      "指出 enum class 具強型別作用域：避免列舉名稱污染外部命名空間，且禁止自動隱式轉型成 int",
      "指出 Include Guard 可防止同一標頭檔在編譯單元中被重複引入導致重複定義（redefinition）編譯錯誤"
    ],
    modelAnswer: `(1) '\\n' vs std::endl：
std::endl 除了輸出換行字元外，還會強制執行 flush buffer（清空輸出緩衝區），在迴圈大量輸出時會造成額外 I/O 開銷、效能較差，因此一般建議用 '\\n'。

(2) enum class 的優勢：
解決傳統 enum 的兩大問題：① 避免列舉值名稱污染全域／外層命名空間（須以 EnumName::Value 存取）；② 具強型別保護，不會自動隱式轉型為 int。

(3) Include Guard 的作用：
防止同一個 Header 檔透過多層 #include 被重複引入同一個編譯單元，避免產生類別或函式的重複定義（redefinition）編譯錯誤。`
  },
  {
    id: "Q39",
    chapter: "CH3",
    chapterName: "CH1–CH3 基礎",
    type: "code",
    conceptTag: "cpp-basics",
    title: "手寫語法題：使用 friend 函式多載 operator<<",
    prompt: "類別 <code>Location</code> 的成員變數 <code>x, y</code> 為 <code>private</code>。請寫出如何以 <code>friend</code> 非成員函式多載 <code>operator&lt;&lt;</code>，使其支援 <code>std::cout &lt;&lt; loc;</code> 印出 <code>(x, y)</code>，並簡述為何不能寫成 <code>Location</code> 的成員函式。",
    hint: "<code>std::cout &lt;&lt; loc</code> 的左運算元是 <code>std::ostream&amp;</code>，並回傳 <code>std::ostream&amp;</code> 以支援鏈式輸出！",
    keywords: ["friend", "ostream&", "operator<<", "左運算元", "private"],
    rubric: [
      "在類別內正確宣告 friend std::ostream& operator<<(std::ostream& os, const Location& loc);",
      "正確實作印出格式並 return os;（支援鏈式輸出）",
      "說明原因：<< 的左運算元是 std::ostream 而非 Location，無法寫成 Location 的成員函式，宣告 friend 可合法讀取 private 成員"
    ],
    modelAnswer: `【程式碼】
#include <iostream>

class Location {
private:
    int x, y;
public:
    Location(int x, int y) : x(x), y(y) {}
    friend std::ostream& operator<<(std::ostream& os, const Location& loc) {
        os << "(" << loc.x << ", " << loc.y << ")";
        return os;
    }
};

【為何寫成 friend 非成員函式】
因為 std::cout << loc 的左側運算元是 std::ostream 而非 Location（若寫成成員函式，左側必須是 Location，會變成 loc << std::cout）。因此需寫成非成員函式並宣告為 friend，才能存取 private 的 x, y，同時回傳 std::ostream& 以支援鏈式輸出。`
  },
  {
    id: "Q40",
    chapter: "CH5",
    chapterName: "CH5 封裝",
    type: "code",
    conceptTag: "encapsulation",
    title: "手寫程式題：深拷貝 Copy Constructor 與 Initializer List",
    prompt: "已知類別 <code>IntArray</code> 管理一塊動態配置陣列：<code>int* arr; int len;</code>。<br>請為 <code>IntArray</code> 手寫<strong>深拷貝（Deep Copy）Copy Constructor</strong>（須使用 Initializer List 初始化 <code>len</code> 與 <code>arr</code>）以及解構子 <code>~IntArray()</code>。",
    hint: "簽章為 <code>IntArray(const IntArray&amp; other)</code>，記得配置新陣列並用迴圈複製每個元素！",
    keywords: ["const IntArray&", "new int", "for", "delete[]", "Deep Copy"],
    rubric: [
      "正確撰寫簽章：IntArray(const IntArray& other)",
      "使用 Initializer List 初始化 arr(new int[other.len]), len(other.len)",
      "以迴圈將 other.arr[i] 逐一複製到 arr[i]",
      "正確撰寫 ~IntArray() { delete[] arr; }"
    ],
    modelAnswer: `class IntArray {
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
};`
  }
];

// ============================================================
// 錯題延伸「全簡答類似題特訓庫」（17 題，依 conceptTag 對應）
// ============================================================
window.OOP_DATA.similarBank = {
  "virtual-binding": [
    {
      id: "S-VB1",
      chapter: "CH7",
      title: "【類似題特訓】部分函式加上 virtual 的輸出追蹤",
      prompt: "以下父類只有 <code>f1()</code> 加上 <code>virtual</code>，<code>f2()</code> 沒有。請寫出輸出結果並簡述原因。",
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
      keywords: ["S1 B2", "Late Binding", "Early Binding"],
      modelAnswer: `輸出結果：S1 B2\n原因：f1() 有 virtual 採 Late Binding 執行 Sub::f1()（S1）；f2() 無 virtual 採 Early Binding 執行 Base::f2()（B2）。`
    },
    {
      id: "S-VB2",
      chapter: "CH7",
      title: "【類似題特訓】vtable 與 vptr 運作機制簡答",
      prompt: "請簡述 C++ 如何透過 <strong>vtable（虛擬函式表）</strong>與 <strong>vptr（虛擬表指標）</strong>在執行期實現 Late Binding？",
      keywords: ["vtable", "vptr", "類別", "物件", "查表"],
      modelAnswer: `每個含有 virtual 函式的「類別」在編譯期會建立一張 vtable 存放各虛擬函式的實際位址；而該類別的每個「物件實例」內部都會藏有一個指向對應 vtable 的隱藏指標 vptr。執行期呼叫虛擬函式時，便透過物件的 vptr 查表跳轉至實際子類函式。`
    }
  ],
  "object-slicing": [
    {
      id: "S-OS1",
      chapter: "CH7",
      title: "【類似題特訓】修復 vector 中的 Object Slicing",
      prompt: "某生寫了 <code>std::vector&lt;OreStone&gt; bag; bag.push_back(DiamondOre());</code>，結果呼叫 <code>bag[0].GetOre()</code> 卻輸出 <code>\"Unknown\"</code>。請說明原因與修正寫法。",
      keywords: ["Object Slicing", "shared_ptr", "指標", "By Value"],
      modelAnswer: `原因：vector<OreStone> 以值儲存物件，push_back 子類時會發生 Object Slicing（物件切割），子類特性與多型遺失。\n修正：改存父類智慧指標 std::vector<std::shared_ptr<OreStone>> bag; 並使用 bag.push_back(std::make_shared<DiamondOre>());。`
    },
    {
      id: "S-OS2",
      chapter: "CH7",
      title: "【類似題特訓】避免函式參數發生 Object Slicing",
      prompt: "若要寫一個函式 <code>void Inspect( ??? ore )</code> 接收任意 <code>OreStone</code> 子類別並正確觸發 <code>virtual GetOre()</code>，參數應該如何宣告？為什麼？",
      keywords: ["const OreStone&", "指標", "參考", "Object Slicing"],
      modelAnswer: `應宣告為 const OreStone& ore（傳常數參考）或 const OreStone* ore（傳指標）。若直接傳值 OreStone ore 會發生 Object Slicing，導致永遠呼叫父類版本。`
    }
  ],
  "virtual-destructor": [
    {
      id: "S-VD1",
      chapter: "CH7",
      title: "【類似題特訓】未加 virtual 解構子的執行結果",
      prompt: "若父類 <code>~Parent()</code> 未宣告為 <code>virtual</code>，執行 <code>Parent* p = new Child(); delete p;</code> 會發生什麼事？為何應遵守「只要類別有 virtual 函式，解構子就應設為 virtual」？",
      keywords: ["~Parent()", "Early Binding", "Undefined Behavior", "Memory Leak"],
      modelAnswer: `會因 Early Binding 而只呼叫 ~Parent()，完全跳過 ~Child()，屬 C++ Undefined Behavior 並可能造成子類資源 Memory Leak。凡是會被多型繼承使用的基底類別，都應宣告 virtual ~Parent()。`
    }
  ],
  "overloading-override": [
    {
      id: "S-OO1",
      chapter: "CH7",
      title: "【類似題特訓】辨識非法函式多載",
      prompt: "請問在同一個類別中同時宣告 <code>int calc(int x);</code> 與 <code>double calc(int x);</code> 能否通過編譯？為什麼？",
      keywords: ["不能", "編譯錯誤", "回傳型別", "參數"],
      modelAnswer: `不能通過編譯！C++ 判斷 Function Overloading 僅看參數列表（個數、型別、順序），不看回傳型別；參數完全相同只改回傳型別會造成重複宣告編譯錯誤。`
    }
  ],
  "operator-overloading": [
    {
      id: "S-OP1",
      chapter: "CH7",
      title: "【類似題特訓】C++ 與 Java 對運算子多載的差異",
      prompt: "請列舉三個 C++ 不可多載的運算子，並簡述 Java 面對物件相加或相等比較時如何處理？",
      keywords: ["::", "sizeof", "?:", "Java", "equals"],
      modelAnswer: `C++ 不可多載運算子：::、.、.*、?:、sizeof（任舉三）。\nJava 不支援自訂 Operator Overloading（例如不支援自訂物件用 + 或重載 ==），通常透過提供一般方法或覆寫 equals() 來達成相等比較。`
    }
  ],
  "template-duck": [
    {
      id: "S-TD1",
      chapter: "CH7",
      title: "【類似題特訓】Template 分離在 .cpp 的連結錯誤",
      prompt: "若將 <code>template &lt;typename T&gt; class Stack</code> 的成員函式實作放在 <code>Stack.cpp</code>，而 <code>main.cpp</code> 只引入 <code>Stack.hpp</code>，會遇到什麼錯誤？如何解決？",
      keywords: ["Linker Error", "實例化", "Header", ".hpp"],
      modelAnswer: `會遇到 Linker Error（undefined reference）。因為編譯 main.cpp 時看不到樣板實作，無法針對指定型別實例化機器碼。解法是將樣板宣告與實作全部寫在 Header 檔（.hpp）中。`
    }
  ],
  "composition-aggregation": [
    {
      id: "S-CA1",
      chapter: "CH8",
      title: "【類似題特訓】判斷生活情境為組合還是聚合",
      prompt: "請判斷以下兩組關係各屬於 Composition（組合）還是 Aggregation（聚合），並簡述理由：(A) 房子（House）與房間（Room）；(B) 社團（Club）與社員（Student）。",
      keywords: ["Composition", "Aggregation", "生命週期", "獨立"],
      modelAnswer: `(A) 房子與房間 → Composition（組合）：房子拆除後房間不復存在，生命週期綁定。\n(B) 社團與社員 → Aggregation（聚合）：社團解散後學生依然獨立存在，屬於委派／弱關聯。`
    },
    {
      id: "S-CA2",
      chapter: "CH8",
      title: "【類似題特訓】為何 shared_ptr 可優化聚合關係？",
      prompt: "講義提到「Aggregation 因為有 <code>std::shared_ptr</code> 可以被優化」，請簡述其背後的運作原理。",
      keywords: ["引用計數", "Reference Counting", "Double Free", "自動釋放"],
      modelAnswer: `std::shared_ptr 內部維護引用計數（Reference Counting）。當展示櫃銷毀時只會將計數減 1，蛋糕仍存活；直到外部最後一個持有者也結束、計數歸零時才自動安全釋放，徹底避免手動 delete 造成的 Double Free 或提前釋放。`
    }
  ],
  "interface-coupling": [
    {
      id: "S-IC1",
      chapter: "CH8",
      title: "【類似題特訓】未實作純虛擬函式的子類別",
      prompt: "若 <code>Slime</code> 繼承介面 <code>ICharacterAttackable</code>（含 <code>virtual void Attack() = 0;</code>），但忘記實作 <code>Attack()</code>。執行 <code>Slime s;</code> 會發生什麼事？",
      keywords: ["編譯錯誤", "抽象類別", "無法實例化"],
      modelAnswer: `編譯錯誤！只要子類別沒有完整覆寫父介面的所有純虛擬函式，該子類別本身依然是抽象類別（Abstract Class），無法被實例化。`
    }
  ],
  "diamond-problem": [
    {
      id: "S-DP1",
      chapter: "CH8",
      title: "【類似題特訓】虛擬繼承後的基底實例數",
      prompt: "若 <code>Attackable</code> 與 <code>Floatable</code> 都改寫為 <code>: virtual public Mob</code>，則同時繼承兩者的 <code>EnderDragon</code> 內部會有幾份 <code>Mob</code> 子物件？為何能解決歧異？",
      keywords: ["1 份", "共享", "虛擬繼承"],
      modelAnswer: `只會有 1 份 Mob 子物件。虛擬繼承（virtual public）讓多重繼承匯合的底層子類別共享同一份共同基底實例，消除呼叫成員時的路徑歧異。`
    }
  ],
  "dependency-injection": [
    {
      id: "S-DI1",
      chapter: "CH8",
      title: "【類似題特訓】改寫成 Constructor Injection",
      prompt: "原本寫法為 <code>Character() { weapon = std::make_shared&lt;IronSword&gt;(); }</code>，請說明為何它耦合度高，並改寫成使用 <code>IWeapon</code> 介面的 <strong>Constructor Injection</strong>。",
      keywords: ["IronSword", "IWeapon", "shared_ptr", "外部"],
      modelAnswer: `原寫法在建構子內部寫死建立具體類別 IronSword，無法彈性替換其他武器（高耦合）。\n改寫為 Constructor Injection：\nexplicit Character(std::shared_ptr<IWeapon> w) : weapon(std::move(w)) {}`
    }
  ],
  "encapsulation": [
    {
      id: "S-EN1",
      chapter: "CH5",
      title: "【類似題特訓】何時需要自行撰寫 Deep Copy？",
      prompt: "請問什麼情況下需要自行撰寫 Copy Constructor（Deep Copy）？若類別只包含 <code>int</code>、<code>double</code>、<code>std::string</code> 還需要嗎？",
      keywords: ["raw pointer", "new", "Double Free", "不需要"],
      modelAnswer: `當類別內部手動使用 new 管理原始指標（raw pointer）指向動態記憶體時，必須自訂 Deep Copy 避免淺拷貝造成 Double Free。若成員僅為基本型別或 STL 容器（如 std::string、std::vector），編譯器預設拷貝即安全，不需手寫。`
    }
  ],
  "inheritance-init": [
    {
      id: "S-II1",
      chapter: "CH6",
      title: "【類似題特訓】Initializer List 成員初始化順序陷阱",
      prompt: "類別內成員宣告順序為 <code>int a; int b;</code>，建構子寫成 <code>Test(int x) : b(x), a(b + 1) {}</code>。請問實際會先初始化 <code>a</code> 還是 <code>b</code>？這會造成什麼 bug？",
      keywords: ["宣告順序", "先初始化 a", "未初始化", "垃圾值"],
      modelAnswer: `會先初始化 a，再初始化 b！C++ 永遠依據「類別中成員的宣告順序」而非初始化列表的書寫順序來初始化，因此初始化 a(b + 1) 時 b 尚未初始化，會讀到未定義垃圾值！`
    }
  ],
  "cpp-basics": [
    {
      id: "S-CB1",
      chapter: "CH3",
      title: "【類似題特訓】const int* p 與 int* const p 的差異",
      prompt: "請比較 <code>const int* p</code> 與 <code>int* const p</code> 兩者分別禁止修改什麼？",
      keywords: ["指向的值", "指標本身", "*p", "位址"],
      modelAnswer: `- const int* p（Pointer to const）：不能透過 *p 修改指向的值，但可以改變指標 p 指向別的位址。\n- int* const p（Const pointer）：指標 p 本身固定不可改指向別處，但可以透過 *p 修改目標變數的值。`
    }
  ]
};
