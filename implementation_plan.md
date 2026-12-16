# Kế hoạch Kiến trúc & Triển khai: Trang Tài liệu & Học Rust Tiếng Việt

## Goal Description

Xây dựng một nền tảng web **Đọc tài liệu & Học lập trình Rust bằng tiếng Việt** lấy chuẩn cấu trúc nội dung từ [The Rust Programming Language (Rust 2024 Edition)](https://doc.rust-lang.org/book/) (Lời nói đầu, Giới thiệu, 21 Chương và 7 Phụ lục A–G), đồng thời **nâng cấp toàn diện giao diện (UI/UX)** để khắc phục sự thô cứng của `mdBook` mặc định:

- **Giữ nguyên giá trị cốt lõi của trang gốc**: Cấu trúc mục lục phân cấp đánh số chuẩn (`1.`, `1.1.`, ..., `21.3.`, `Phụ lục A–G`), luồng đọc tuần tự trước/sau (`←`/`→`), tìm kiếm toàn văn tức thì (`/` hoặc `⌘K`), khối code đánh số *Listing*, chạy thử code trực tiếp qua **Rust Playground**, ẩn/hiện dòng boilerplate (`boring lines`), và huy hiệu **Ferris** cảnh báo code minh họa lỗi biên dịch / runtime panic.
- **Nâng cấp UI thân thiện, dịu mắt & tối ưu cho người Việt học**:
  - **Bố cục 3 cột hiện đại** (thay vì 2 cột trải ngang gây mỏi mắt của `mdBook`): Sidebar trái gom nhóm 21 chương theo *5 Chặng học tập* kèm dấu tích tiến độ; Vùng đọc trung tâm tối ưu typography tiếng Việt (`Be Vietnam Pro` + `JetBrains Mono`, cỡ chữ tùy chỉnh, 4 bảng màu dịu mắt); Cột phải sticky *"Trên trang này"* (Scroll-spy TOC) + thời lượng đọc + nút đánh dấu hoàn thành bài.
  - **Trang chủ Lộ trình trực quan (Learning Dashboard)**: Hiển thị thẻ tiếp tục bài đang đọc dở, bản đồ 5 chặng học từ Cơ bản đến Đa luồng/Async, và lối tắt tra cứu Phụ lục.
  - **Công cụ hỗ trợ học chủ động**: Tooltip thuật ngữ song ngữ Việt–Anh (`Ownership`, `Borrowing`, `Lifetime`, `Trait`), hộp ghi chú phân loại trực quan (*Ghi nhớ*, *Cảnh báo bẫy thường gặp*, *Liên hệ ngôn ngữ khác*), khối chạy thử Rust ngay tại trang (inline output), và thẻ *Tóm tắt + Mini Quiz ôn tập* cuối bài.

---

## User Review Required

> [!IMPORTANT]
> **Quyết định Kiến trúc Kỹ thuật đề xuất**: Kế hoạch này chọn **Astro 5 + MDX + Tailwind CSS v4 + React Islands** thay vì `mdBook` thuần. Cách này giữ được tốc độ tải trang tĩnh tức thì như `mdBook`, viết bài hoàn toàn bằng file `.mdx` theo đúng mã chương sách gốc, nhưng cho phép thiết kế UI 3 cột hiện đại, tìm kiếm tiếng Việt không dấu và nhúng mượt các component tương tác (Rust Playground inline, Mini Quiz, Tiến độ học `localStorage`).

Các quy ước biên tập tiếng Việt được áp dụng xuyên suốt để dễ học và dễ tra cứu:
- Giữ nguyên thuật ngữ cốt lõi bằng tiếng Anh đi kèm giải thích tiếng Việt ở lần xuất hiện đầu và qua tooltip `<Term>` (ví dụ: *Quyền sở hữu (`Ownership`)*, *Mượn tham chiếu (`Borrowing`)*, *Vòng đời (`Lifetime`)*) để người học đọc hiểu thông báo lỗi từ trình biên dịch `rustc`.

---

## Open Questions

> [!NOTE]
> Trước khi tôi tạo `PLAN.md` và điều phối `FullStack dev` cùng `QC/QA` bắt tay vào code, bạn xác nhận nhanh 3 điểm sau nhé:

1. **Repository triển khai**: Triển khai trực tiếp trên repo `rust-lang` (`/Users/eric/Learn/rust-lang`) đang có trong Orca đúng không? (Bước đầu tiên worker sẽ kiểm tra trạng thái repo hiện tại để không ghi đè dữ liệu cũ nếu có).
2. **Tech Stack**: Bạn đồng ý dùng **Astro + MDX + Tailwind CSS + React Islands**, hay muốn dùng stack khác (như Next.js App Router hoặc VitePress)?
3. **Phạm vi nội dung mẫu ở Phase 1**: Khởi tạo đầy đủ khung mục lục 21 Chương + 7 Phụ lục, và biên soạn hoàn chỉnh nội dung mẫu tiếng Việt cho **Giới thiệu + Chương 1 đến Chương 4 (Ownership)** kèm Playground & Quiz để làm chuẩn cho các chương tiếp theo nhé?

---

## Architecture & UI/UX Structure

### 1. Sơ đồ Bố cục Giao diện (Enhanced 3-Column Reading & Learning UI)

```mermaid
flowchart TD
    TopBar["Sticky Header: Logo Rust VN | Tìm kiếm nhanh (/ hoặc Cmd+K) | Cỡ chữ A-/A+ | Theme (Sáng ấm / Sepia / Tối êm / Navy) | Tiến độ tổng %"]
    TopBar --> Layout["Khung bố cục chính (Max-width 1440px, Responsive)"]

    Layout --> LeftNav["Cột trái (280px): Mục lục & Lộ trình"]
    Layout --> MainReader["Cột giữa (72ch): Vùng đọc & Tương tác"]
    Layout --> RightRail["Cột phải (240px): Trên trang này & Công cụ"]

    LeftNav --> NavProgress["Thanh tiến độ cá nhân (VD: 6/85 bài đã học)"]
    LeftNav --> StageGroups["5 Chặng học (gom nhóm Chương 1-21 + Phụ lục A-G, giữ nguyên số chương gốc)"]

    MainReader --> Breadcrumb["Breadcrumb: Chặng 2 > Chương 4 > 4.1 Ownership là gì? + Thời gian đọc ~10 phút"]
    MainReader --> Prose["Nội dung MDX Typography Tiếng Việt (Be Vietnam Pro, line-height 1.8)"]
    MainReader --> CodeCard["Interactive Code Card: Listing ID + Huy hiệu Ferris + Nút Chạy thử / Sửa / Ẩn boilerplate + Output inline"]
    MainReader --> Callouts["Callout trực quan: Khái niệm cốt lõi | Bẫy hay gặp | So sánh JS/C++/Go"]
    MainReader --> QuizSummary["Cuối bài: Hộp Tóm tắt nhanh + Mini Quiz 2-3 câu + Nút Đánh dấu đã hiểu & Qua bài mới"]

    RightRail --> ScrollSpy["Mục lục bài hiện tại (H2 / H3 Scroll-spy)"]
    RightRail --> GlossaryQuick["Danh sách thuật ngữ Anh-Việt xuất hiện trong bài"]
    RightRail --> StudyActions["Nút: Đánh dấu hoàn thành | Ghi chú nhanh"]
```

### 2. Cấu trúc Tổ chức Nội dung (Giữ nguyên 100% khung *The Rust Book 2024* + Phân chặng thân thiện)

Số thứ tự chương và slug URL giữ tương thích 1:1 với `doc.rust-lang.org/book/` để người học dễ đối chiếu tài liệu gốc, nhưng trên Sidebar và Trang chủ được gắn nhãn **5 Chặng học (Learning Tracks)** giúp người mới không bị ngợp trước danh sách 21 chương dài:

| Chặng học trên UI | Chương tương ứng từ *The Rust Book (2024 Edition)* | Trọng tâm kiến thức & Tương tác |
| :--- | :--- | :--- |
| **Mở đầu** | Trang bìa, Lời nói đầu (`foreword`), Giới thiệu (`ch00-00`) | Định hướng ai nên học, cách dùng sách & hệ thống ký hiệu Ferris |
| **Chặng 1: Khởi động cùng Rust** | **Ch.1** Bắt đầu (`1.1`–`1.3`), **Ch.2** Game đoán số, **Ch.3** Khái niệm cơ bản (`3.1`–`3.5`) | Hướng dẫn cài `rustup`/Cargo từng bước theo OS (macOS/Linux/Windows), Playground chạy trực tiếp |
| **Chặng 2: Tư duy Cốt lõi (Ownership & Kiểu dữ liệu)** | **Ch.4** Ownership (`4.1`–`4.3`), **Ch.5** Structs (`5.1`–`5.3`), **Ch.6** Enums & Pattern Matching (`6.1`–`6.3`), **Ch.7** Packages, Crates & Modules (`7.1`–`7.5`) | Minh họa Stack vs Heap trực quan, huy hiệu Ferris lỗi mượn biến, Quiz kiểm tra Ownership |
| **Chặng 3: Xây dựng Ứng dụng Thực tế** | **Ch.8** Collections (`8.1`–`8.3`), **Ch.9** Xử lý lỗi (`9.1`–`9.3`), **Ch.10** Generics, Traits & Lifetimes (`10.1`–`10.3`), **Ch.11** Automated Tests (`11.1`–`11.3`), **Ch.12** Dự án CLI `minigrep` (`12.1`–`12.6`) | Callout so sánh `Result`/`Option` với `try/catch`, dự án thực hành từng bước |
| **Chặng 4: Hiệu năng, Concurrency & Async hiện đại** | **Ch.13** Closures & Iterators (`13.1`–`13.3`), **Ch.14** Cargo & Crates.io (`14.1`–`14.5`), **Ch.15** Smart Pointers (`15.1`–`15.6`), **Ch.16** Fearless Concurrency (`16.1`–`16.4`), **Ch.17** Async, Await, Futures & Streams (`17.1`–`17.6`) | Sơ đồ `Box`/`Rc`/`RefCell`, luồng bất đồng bộ mới của Rust 2024 Edition |
| **Chặng 5: Kiến trúc Nâng cao & Dự án Cuối khóa** | **Ch.18** OOP trong Rust (`18.1`–`18.3`), **Ch.19** Patterns (`19.1`–`19.3`), **Ch.20** Advanced Rust: Unsafe, Traits, Types, Macros (`20.1`–`20.5`), **Ch.21** Dự án Web Server đa luồng (`21.1`–`21.3`) | Tổng hợp kiến thức qua dự án Web Server thực chỉnh |
| **Tra cứu nhanh (Phụ lục)** | **Phụ lục A** Từ khóa, **B** Toán tử & Ký hiệu, **C** Derivable Traits, **D** Công cụ hữu ích, **E** Editions, **F** Bản dịch, **G** Nightly Rust | Bảng tra cứu nhanh có lọc/tìm kiếm tức thì (rất hữu ích khi đọc code gặp ký hiệu lạ) |

### 3. Hệ thống Thiết kế (Design System) Thân thiện & Dễ nhìn

- **Typography chuẩn tiếng Việt**:
  - Heading & Nội dung: `Be Vietnam Pro` (hỗ trợ dấu tiếng Việt cân đối, x-height thoáng, không dính dấu khi in đậm).
  - Code & Ký hiệu: `JetBrains Mono` (hỗ trợ ligatures tùy chọn cho `->`, `=>`, `::`).
  - Độ rộng dòng đọc tối đa `72ch`, `font-size` mặc định `17px` (cho phép chỉnh `15px` / `17px` / `19px`), `line-height: 1.8`.
- **4 Chế độ màu dịu mắt (Eye-Comfort Themes)**:
  - `Warm Light` (Mặc định ban ngày): Nền trắng kem nhẹ (`#FAF9F6`), chữ xám than sâu (`#1C1917`), điểm nhấn cam đất Rust (`#C2410C`) — giảm chói so với nền `#FFFFFF` gắt.
  - `Sepia Book` (Đọc lâu như sách giấy): Nền giấy ấm (`#F4ECD8`), chữ nâu đậm (`#2C221E`).
  - `Slate Dark` (Mặc định ban đêm): Nền xám đá dịu (`#0F172A`), độ tương phản chuẩn WCAG AA không gây lóa.
  - `Midnight Navy` (Kế thừa tinh thần theme `Navy` nổi tiếng của Rust Book nhưng tinh chỉnh màu border và code syntax hài hòa hơn).

---

## Proposed Changes

Khi kế hoạch được duyệt, hệ thống file dự kiến được tổ chức rõ ràng, tách biệt hoàn toàn giữa **Khung giao diện (Layout/UI)**, **Component tương tác học tập (Islands)** và **Nội dung tài liệu (Content Collection MDX)** để dễ dàng mở rộng và không xung đột khi nhiều agent làm việc song song:

```text
rust-lang/
├── PLAN.md                              # Bảng phân công & tiêu chí nghiệm thu cho FullStack dev và QC/QA
├── astro.config.mjs                     # Cấu hình Astro, MDX, Shiki syntax highlighting (Rust 2024)
├── package.json
├── src/
│   ├── content.config.ts                # Schema kiểm tra frontmatter chặt chẽ cho từng bài học & thuật ngữ
│   ├── data/
│   │   ├── book-structure.ts            # Cây mục lục chuẩn 21 chương + 7 phụ lục & mapping 5 Chặng học
│   │   └── glossary.json                # Từ điển thuật ngữ Rust Anh - Việt (Ownership, Borrowing, Crate...)
│   ├── content/
│   │   └── book/                        # Các file MDX giữ nguyên mã tên bài của Rust Book gốc
│   │       ├── index.mdx
│   │       ├── foreword.mdx
│   │       ├── ch00-00-introduction.mdx
│   │       ├── ch01-00-getting-started.mdx
│   │       ├── ch01-01-installation.mdx
│   │       ├── ...
│   │       ├── ch04-01-what-is-ownership.mdx
│   │       └── appendix-01-keywords.mdx
│   ├── layouts/
│   │   ├── BaseLayout.astro             # Quản lý font, anti-FOUC theme/font-size script, phím tắt toàn cục
│   │   └── BookReaderLayout.astro       # Bố cục 3 cột đọc tài liệu + mobile drawer + thanh đọc bài (reading progress bar)
│   ├── components/
│   │   ├── navigation/
│   │   │   ├── TopHeader.astro          # Thanh công cụ cố định trên cùng
│   │   │   ├── SidebarTOC.tsx           # Mục lục trái: đóng/mở chương, lọc nhanh, icon hoàn thành bài
│   │   │   ├── OnThisPage.astro         # Mục lục H2/H3 cột phải (scroll-spy)
│   │   │   ├── ChapterPager.astro       # Thẻ điều hướng Bài trước / Bài tiếp theo + hỗ trợ phím ← / →
│   │   │   └── SearchModal.tsx          # Hộp thoại tìm kiếm (/, Cmd+K) hỗ trợ tiếng Việt có dấu & không dấu
│   │   └── learning/
│   │       ├── RustCodeBlock.tsx        # Code listing, ẩn/hiện dòng boring, chạy code qua play.rust-lang.org, badge Ferris
│   │       ├── FerrisBadge.tsx          # Icon + tooltip tiếng Việt cho does_not_compile / panics / not_desired_behavior
│   │       ├── Callout.astro            # Hộp ghi chú thân thiện: tip | warning | concept | compare
│   │       ├── Term.tsx                 # Tooltip thuật ngữ song ngữ Việt - Anh
│   │       ├── MemoryDiagram.astro      # Component vẽ sơ đồ Stack -> Heap sạch đẹp cho chương Ownership
│   │       ├── LessonQuiz.tsx           # Trắc nghiệm cuối bài có giải thích chi tiết từng đáp án
│   │       └── ProgressToggle.tsx       # Nút "Đánh dấu đã hiểu" + đồng bộ tiến độ vào localStorage
│   ├── pages/
│   │   ├── index.astro                  # Trang chủ Dashboard thân thiện: Hero, Tiếp tục học, Lộ trình 5 chặng
│   │   ├── print.astro                  # Chế độ xem toàn bộ / in tài liệu sạch đẹp (tương đương print.html)
│   │   └── book/
│   │       └── [...slug].astro          # Trang đọc bài học chi tiết
│   └── styles/
│       └── global.css                   # Biến CSS cho 4 theme đọc sách & bộ quy tắc typography tiếng Việt
└── tests/
    └── e2e/                             # Kịch bản kiểm thử giao diện, phím tắt, search, playground, responsive
```

---

### Chi tiết các Component Học tập Đặc trưng (MDX Authoring API)

Người viết/dịch tài liệu chỉ cần soạn MDX cực kỳ gọn và trực quan:

#### [NEW] Mẫu cấu trúc bài học MDX (`src/content/book/ch04-01-what-is-ownership.mdx`)
```mdx
---
title: "Ownership là gì?"
chapterNumber: "4.1"
track: "core"
estimatedMinutes: 12
summary: "Hiểu cách Rust quản lý bộ nhớ qua Stack, Heap và 3 quy tắc cốt lõi của Ownership mà không cần Garbage Collector."
terms: ["ownership", "stack", "heap", "move", "drop"]
---

<Callout type="concept" title="Ý tưởng cốt lõi">
  <Term id="ownership">Quyền sở hữu (Ownership)</Term> là tính năng đặc trưng nhất giúp Rust đảm bảo an toàn bộ nhớ ngay tại thời điểm biên dịch mà không cần bộ dọn rác (Garbage Collector).
</Callout>

<RustCodeBlock
  listing="Listing 4-2"
  caption="Thử dùng biến s1 sau khi giá trị đã được chuyển (move) sang s2"
  status="does_not_compile"
  editable={true}
  code={`# fn main() {
let s1 = String::from("xin chào");
let s2 = s1;

println!("{s1}, thế giới!");
# }`}
/>

<LessonQuiz
  questions={[
    {
      question: "Điều gì xảy ra với biến s1 sau lệnh `let s2 = s1;` khi s1 là kiểu `String`?",
      options: [
        "Cả s1 và s2 cùng trỏ tới vùng nhớ Heap và đều hợp lệ",
        "Quyền sở hữu được chuyển (move) sang s2, s1 không còn hợp lệ nữa",
        "Toàn bộ dữ liệu trên Heap của s1 được nhân bản sâu (deep copy) sang s2"
      ],
      correctIndex: 1,
      explanation: "Để tránh lỗi giải phóng vùng nhớ hai lần (double free) khi ra khỏi scope, Rust vô hiệu hóa s1 ngay sau khi move sang s2."
    }
  ]}
/>
```

---

### Kế hoạch Phân rã Công việc Độc lập trong `PLAN.md` (Orchestration Workflow)

Sau khi bạn phê duyệt kế hoạch này, với vai trò **Orchestrator**, tôi sẽ khởi tạo `PLAN.md` và điều phối lần lượt cho `FullStack dev` và `QC/QA` theo các gói công việc không xung đột file:

```mermaid
flowchart LR
    P0["Phase 0: Kiểm tra repo & Khởi tạo khung Astro + Design System + PLAN.md"]
    P1A["Task 1 (FullStack): Khung Layout 3 cột, Theme/Font Switcher, Sidebar 5 chặng, Phím tắt & Search tiếng Việt"]
    P1B["Task 2 (FullStack): Bộ Component Học tập (RustCodeBlock + Playground API, FerrisBadge, Callout, Term, Quiz, Progress)"]
    P2["Task 3 (FullStack): Trang chủ Dashboard + Khung 21 chương/7 phụ lục + Nội dung mẫu hoàn chỉnh Ch.0 - Ch.4 & Phụ lục A-B"]
    QA["Task 4 (QC/QA): Review code, test responsive mobile/desktop, accessibility, phím tắt, search không dấu & Playground"]

    P0 --> P1A
    P1A --> P1B
    P1B --> P2
    P2 --> QA
```

---

## Verification Plan

### Automated Tests
Khi `FullStack dev` hoàn tất từng phase và chuyển sang `QC/QA`, bộ kiểm tra tự động sẽ chạy các lệnh sau:
```bash
# 1. Kiểm tra chặt chẽ kiểu dữ liệu TypeScript và schema MDX frontmatter toàn bộ 21 chương + phụ lục
npm run astro check

# 2. Kiểm tra build tĩnh toàn bộ website và tạo chỉ mục tìm kiếm
npm run build

# 3. Chạy unit/component tests (Vitest): chuẩn hóa tìm kiếm tiếng Việt không dấu, parser ẩn dòng '# ' trong code Rust, lưu tiến độ học
npm run test

# 4. Chạy Playwright E2E tests cho luồng đọc & học trên Desktop (1440px) và Mobile (390px)
npx playwright test
```

### Manual Verification
`QC/QA` và người dùng có thể trải nghiệm trực tiếp trên trình duyệt:
1. **Độ dịu mắt & Typography tiếng Việt**: Kiểm tra dấu tiếng Việt ở tiêu đề và đoạn văn trên cả 4 theme (`Warm Light`, `Sepia Book`, `Slate Dark`, `Midnight Navy`) và 3 mức cỡ chữ (`A-`, `A`, `A+`), đảm bảo không nháy sáng (FOUC) khi tải lại trang.
2. **Trải nghiệm điều hướng chuẩn Rust Book**: Bấm phím `←` / `→` để chuyển chương mượt mà; bấm `/` hoặc `⌘K` gõ `"quyen so huu"` (không dấu) hoặc `"ownership"` đều trả về đúng mục `4.1. Ownership là gì?`.
3. **Trải nghiệm học tương tác**:
   - Bấm `Chạy thử ▶` trên một khối code hợp lệ để xem kết quả trả về từ Rust Playground ngay dưới khối code; bấm trên khối có huy hiệu **Ferris (Lỗi biên dịch)** để thấy trình biên dịch giải thích lỗi đúng như sách minh họa.
   - Bấm nút ẩn/hiện dòng khung (`# fn main()`) trên code listing.
   - Làm thử Mini Quiz cuối bài, bấm `"Đánh dấu đã hiểu"`, quay ra Trang chủ kiểm tra thẻ `"Tiếp tục bài đang học"` và thanh `% hoàn thành` cập nhật chính xác.
