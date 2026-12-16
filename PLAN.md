# PLAN.md — Trang Tài liệu & Học Lập trình Rust Tiếng Việt

> **Tài liệu thiết kế gốc**: [implementation_plan.md](./implementation_plan.md)
> **Thư mục gốc dự án**: `/Users/eric/Learn/rust-lang`
> ** Điều phối (Tech Lead)**: `bot:Orchestrator`
> **Thực thi (Implementation)**: `bot:FullStack dev`
> **Kiểm thử & Nghiệm thu (Review & QA)**: `bot:QC/QA`

---

## 1. Các Quyết định Kiến trúc Đã Chốt (Approved Decisions)

1. **Vị trí mã nguồn (1-1)**: Đặt trực tiếp tại thư mục gốc `/Users/eric/Learn/rust-lang` (giữ nguyên `implementation_plan.md` và `PLAN.md`). Khởi tạo local Git (`git init` + `.gitignore` chuẩn) nếu chưa có `.git` để quản lý lịch sử commit rõ ràng theo từng Task phục vụ `QC/QA` review `git diff`.
2. **Tech Stack (2-1)**: **Astro 5** + **MDX (`@astrojs/mdx`)** + **Tailwind CSS v4 (`@tailwindcss/vite`)** + **React Islands (`@astrojs/react`)** + **TypeScript** + **Shiki** (highlight Rust 2024) + **Vitest** (Unit test) + **Playwright** (E2E UI test).
3. **Phạm vi Nội dung Đợt 1 (3-1)**:
   - Giữ nguyên **100% cấu trúc mục lục chuẩn** của [The Rust Programming Language (Rust 2024 Edition)](https://doc.rust-lang.org/book/): Mở đầu (`foreword`, `ch00-00-introduction`), **21 Chương (`ch01` → `ch21`)** đầy đủ mọi mục con, và **7 Phụ lục (`appendix-01` → `appendix-07`)**.
   - **Biên soạn hoàn chỉnh nội dung tiếng Việt chất lượng cao** (kèm `RustCodeBlock` chạy được trên Playground, `FerrisBadge`, `Callout`, `Term` song ngữ, `MemoryDiagram`, `LessonQuiz`) cho:
     - Lời nói đầu (`foreword`) & Giới thiệu (`ch00-00-introduction`)
     - **Chương 1**: `1.0`, `1.1` (Cài đặt `rustup` macOS/Linux/Windows), `1.2` (Hello, World!), `1.3` (Hello, Cargo!)
     - **Chương 2**: `2.0` (Lập trình Game Đoán số từng bước)
     - **Chương 3**: `3.0`, `3.1` (Biến & Tính khả biến), `3.2` (Kiểu dữ liệu), `3.3` (Hàm), `3.4` (Chú thích), `3.5` (Luồng điều khiển)
     - **Chương 4**: `4.0`, `4.1` (Ownership là gì? + Sơ đồ Stack/Heap), `4.2` (References & Borrowing), `4.3` (Kiểu Slice)
     - **Phụ lục A** (`appendix-01-keywords` — Bảng tra cứu từ khóa Rust có lọc nhanh) & **Phụ lục B** (`appendix-02-operators` — Bảng tra cứu toán tử và ký hiệu Rust có lọc nhanh).
   - **Các chương còn lại (`Chương 5` → `Chương 21` và `Phụ lục C` → `Phụ lục G`)**: Tạo đầy đủ các trang `.mdx` khung chuẩn tiếng Việt (gồm tiêu đề chuẩn, tóm tắt mục tiêu bài học, các ý chính của mục đó, trạng thái *"Đang biên soạn chi tiết"* + link đối chiếu trực tiếp sang bài tương ứng trên `https://doc.rust-lang.org/book/<slug>.html`) để toàn bộ cây mục lục và nút *Bài trước / Bài sau* hoạt động 100%, tuyệt đối không có link lỗi (404).

---

## 2. Danh sách Công việc Phân công (Conflict-Free Tasks)

> **Lưu ý phối hợp**: Vì `/Users/eric/Learn/rust-lang` là một workspace dùng chung, `FullStack dev` thực hiện tuần tự `FS-1` → `FS-2` → `FS-3` → `FS-4`, tạo Git commit riêng cho từng Task và đánh dấu `[x]` vào `PLAN.md`. Sau khi `FullStack dev` hoàn tất và báo cáo về `Orchestrator`, `QC/QA` mới chạy `QA-1` để tránh xung đột file.

### [x] Task `FS-1`: Khởi tạo Khung Dự án, Git Baseline & Hệ thống Eye-Comfort Design System
- **Phụ trách**: `FullStack dev`
- **Phạm vi file**: `package.json`, `tsconfig.json`, `astro.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `.gitignore`, `src/styles/global.css`, `src/layouts/BaseLayout.astro`.
- **Yêu cầu chi tiết**:
  1. Kiểm tra thư mục `/Users/eric/Learn/rust-lang` (không xóa `implementation_plan.md`, `PLAN.md` hay dữ liệu sẵn có). Nếu chưa có `.git`, chạy `git init` và commit baseline đầu tiên chứa `implementation_plan.md` & `PLAN.md`.
  2. Khởi tạo dự án **Astro 5** hỗ trợ MDX, React, Tailwind CSS v4, Shiki syntax highlighting cho `rust`.
  3. Thiết lập Typography tối ưu cho dấu tiếng Việt:
     - Font văn bản & tiêu đề: `Be Vietnam Pro` (hỗ trợ đầy đủ subset `vietnamese`).
     - Font mã nguồn: `JetBrains Mono`.
     - Độ rộng cột đọc `max-w-[72ch]`, `line-height: 1.8`, hỗ trợ 3 mức cỡ chữ (`sm`: 15px, `md`: 17px mặc định, `lg`: 19px) lưu vào `localStorage` (`rust-vn-fontsize`).
  4. Thiết lập **4 chế độ màu dịu mắt (Eye-Comfort Themes)** qua CSS custom properties trên `document.documentElement` (`data-theme`), có inline script chống nháy sáng (anti-FOUC) trong `<head>`:
     - `warm-light` (Mặc định sáng: nền `#FAF8F5`, chữ `#1C1917`, surface `#F3EFEA`, accent cam Rust `#C2410C`)
     - `sepia` (Sách giấy: nền `#F4ECD8`, chữ `#2C221E`, surface `#EAE0C8`, accent `#9A3412`)
     - `slate-dark` (Tối êm: nền `#0F172A`, chữ `#E2E8F0`, surface `#1E293B`, accent `#FB923C`)
     - `midnight-navy` (Kế thừa Navy của Rust Book nhưng tinh chỉnh tương phản chuẩn WCAG AA: nền `#161923`, chữ `#DCDFE4`, surface `#1F2430`, accent `#F97316`)
- **Tiêu chí hoàn thành**: `npm run build` và `npm run astro check` chạy thành công; đổi theme & cỡ chữ không gây FOUC.

---

### [x] Task `FS-2`: Bố cục Đọc 3 Cột, Cây Mục lục 5 Chặng, Tìm kiếm Tiếng Việt Không dấu & Phím tắt
- **Phụ trách**: `FullStack dev`
- **Phạm vi file**: `src/content.config.ts`, `src/data/book-structure.ts`, `src/utils/vn-search.ts`, `src/layouts/BookReaderLayout.astro`, `src/components/navigation/*`, `src/pages/print.astro`.
- **Yêu cầu chi tiết**:
  1. **`src/data/book-structure.ts`**: Khai báo đầy đủ cấu trúc *The Rust Book (2024 Edition)* (Lời nói đầu, Giới thiệu, Chương 1–21 kèm toàn bộ mục con `1.1`..`21.3`, Phụ lục `A`–`G`), giữ đúng mã chương và slug chuẩn, đồng thời gán vào **5 Chặng học (Learning Tracks)** + nhóm Mở đầu & Phụ lục như trong `implementation_plan.md`.
  2. **`BookReaderLayout.astro` (3 cột hiện đại, responsive)**:
     - **Header cố định (`TopHeader`)**: Logo/Tên trang, nút mở tìm kiếm nhanh (`/` hoặc `⌘K`/`Ctrl+K`), bộ chỉnh cỡ chữ `A-/A/A+`, bộ chọn 4 Theme, huy hiệu `% tiến độ học`, nút mở trang In (`/print`), và nút mở menu trên Mobile.
     - **Cột trái (`SidebarTOC.tsx`, ~280px trên Desktop, Drawer mượt trên Mobile)**: Hiển thị thanh tiến độ tổng (`X / Y bài đã hoàn thành`), danh sách 5 Chặng học có thể đóng/mở từng chương, highlight bài đang đọc, hiển thị dấu tích xanh `✓` ở các bài đã đánh dấu hoàn thành, và ô lọc nhanh tên chương.
     - **Cột giữa (`MainReader`, `max-w-[72ch]`)**: Thanh tiến độ cuộn đọc bài (top reading progress bar), Breadcrumb (*Chặng > Chương > Bài*) + thời gian đọc ước tính (`~X phút đọc`) + trạng thái biên soạn, nội dung bài MDX, và thẻ điều hướng cuối trang (`ChapterPager.astro` — Bài trước / Bài tiếp theo).
     - **Cột phải (`OnThisPage.astro` / `RightRail`, ~240px trên màn hình `xl`)**: Mục lục bài hiện tại (`H2`, `H3`) tự động highlight theo vị trí cuộn (Scroll-spy), danh sách nhanh các thuật ngữ Anh–Việt xuất hiện trong bài, và nút trở lên đầu trang.
  3. **Phím tắt chuẩn Rust Book**:
     - `←` / `→`: Chuyển sang bài trước / bài tiếp theo (tự động bỏ qua khi con trỏ đang focus trong `<input>`, `<textarea>`, `[contenteditable]` hoặc khi đang mở modal).
     - `/` hoặc `S` hoặc `⌘K` / `Ctrl+K`: Mở `SearchModal.tsx`; `Esc`: Đóng modal; `?`: Hiện popup hướng dẫn phím tắt nhỏ gọn kiểu Rust Book.
  4. **Tìm kiếm Tiếng Việt có dấu & không dấu (`src/utils/vn-search.ts` + `SearchModal.tsx`)**:
     - Chuẩn hóa Unicode tiếng Việt (bỏ dấu thanh, chuyển `đ`/`Đ` → `d`) để gõ `"quyen so huu"`, `"muon bien"`, `"vong doi"` hay `"ownership"` đều tìm thấy ngay chương/mục và đoạn tóm tắt tương ứng, có highlight kết quả và điều hướng bằng phím `↑`/`↓`/`Enter`.
- **Tiêu chí hoàn thành**: Layout 3 cột cân đối trên Desktop (`1440px`) và gọn gàng trên Mobile (`390px`); search không dấu và phím tắt hoạt động chính xác.

---

### [x] Task `FS-3`: Bộ Component Học tập Tương tác & Trang chủ Lộ trình (Learning Dashboard)
- **Phụ trách**: `FullStack dev`
- **Phạm vi file**: `src/data/glossary.json`, `src/utils/rust-code.ts`, `src/utils/progress-store.ts`, `src/components/learning/*`, `src/pages/index.astro`, `src/pages/book/[...slug].astro`.
- **Yêu cầu chi tiết**:
  1. **`RustCodeBlock.tsx` + `FerrisBadge.tsx` + `src/utils/rust-code.ts`**:
     - Xử lý chuẩn quy ước dòng ẩn `# ` của `mdBook`: Mặc định ẩn các dòng bắt đầu bằng `# ` (ví dụ `# fn main() {`, `# }`) để người đọc tập trung vào dòng code chính, kèm nút **"Hiện toàn bộ code"** (con mắt) để bật/tắt xem đầy đủ, và luôn gửi **bản code đầy đủ** khi bấm Chạy thử hoặc Sao chép tùy lựa chọn.
     - Header khối code rõ ràng: Nhãn `Listing X-Y` + tên file (VD `src/main.rs`) + caption giải thích.
     - **`FerrisBadge.tsx`**: Hiển thị biểu tượng cua Ferris thân thiện kèm badge & tooltip tiếng Việt rõ nghĩa cho 3 trạng thái lỗi minh họa của sách Rust:
       - `does_not_compile`: *"Code này cố tình không biên dịch được để minh họa quy tắc an toàn của Rust"*
       - `panics`: *"Code này biên dịch được nhưng sẽ dừng đột ngột (panic!) khi chạy"*
       - `not_desired_behavior`: *"Code này chạy được nhưng cho kết quả chưa đúng ý muốn"*
     - **Chạy & Sửa code trực tiếp (Rust Playground API)**:
       - Nút **"Chạy thử ▶"** gửi request POST tới `https://play.rust-lang.org/execute` (`channel: "stable"`, `edition: "2024"`, `mode: "debug"`, tự phát hiện `crateType: "bin"` hoặc `"lib"`), hiển thị khung kết quả `stdout` / `stderr` ngay bên dưới khối code (có loading spinner, nút xóa kết quả, và thông báo lỗi mạng thân thiện kèm link mở trên `play.rust-lang.org` nếu offline).
       - Nút **"Sửa code ✎"** cho phép người học sửa trực tiếp đoạn code trong khung editor nhẹ và chạy lại để thử nghiệm sửa lỗi biên dịch!
  2. **`Callout.astro`**: 4 kiểu hộp ghi chú bo góc dịu mắt (`concept` — Khái niệm cốt lõi, `tip` — Mẹo & Thực hành tốt, `warning` — Cảnh báo / Bẫy hay gặp, `compare` — Liên hệ với JS/Python/C++/Go).
  3. **`Term.tsx` + `src/data/glossary.json`**: Ít nhất 25 thuật ngữ Rust cốt lõi (*Ownership, Borrowing, Reference, Mutable, Slice, Lifetime, Trait, Crate, Package, Module, Enum, Pattern Matching, Option, Result, Panic, Move, Clone, Copy, Drop, Stack, Heap, Smart Pointer, Closure, Iterator, Future/Async*). Hover hoặc bấm vào thuật ngữ sẽ hiện popover giải thích ngắn gọn bằng tiếng Việt + từ gốc tiếng Anh.
  4. **`MemoryDiagram.astro`**: Component trực quan hóa bảng Stack → Heap (con trỏ `ptr`, `len`, `capacity` trỏ sang mảng byte trên Heap) phục vụ minh họa *Move*, *Clone* và *String Slice* trong Chương 4 rõ ràng, đẹp hơn ảnh tĩnh mờ của sách gốc.
  5. **`LessonQuiz.tsx`**: Thẻ câu hỏi trắc nghiệm ôn tập cuối bài (hỗ trợ 1 hoặc nhiều câu hỏi, chọn đáp án, bấm kiểm tra, hiện màu Đúng/Sai kèm lời giải thích chi tiết bằng tiếng Việt và nút làm lại).
  6. **`ProgressToggle.tsx` & `src/utils/progress-store.ts`**: Lưu danh sách slug bài đã học + bài truy cập gần nhất (`lastVisitedSlug`) trong `localStorage`, phát `CustomEvent` để Sidebar và Header cập nhật tức thì không cần tải lại trang.
  7. **Trang chủ Lộ trình (`src/pages/index.astro`)**:
     - Khu vực Hero thân thiện: Giới thiệu tài liệu Rust Tiếng Việt (Edition 2024), nút **"Bắt đầu từ Chương 1"**, và thẻ động **"Tiếp tục bài đang đọc"** (nếu người học đã đọc dở bài trước đó).
     - Thống kê nhanh tiến độ học cá nhân + Lưới **5 Chặng học tập** trình bày trực quan toàn bộ 21 chương kèm mô tả ngắn & số bài đã hoàn thành trong từng chặng.
     - Khu vực **Tra cứu nhanh**: Lối tắt tới Phụ lục A (Từ khóa), Phụ lục B (Toán tử & Ký hiệu) và Từ điển thuật ngữ.
- **Tiêu chí hoàn thành**: Tất cả các component tương tác mượt trên cả theme Sáng và Tối, có đầy đủ thuộc tính `aria-*` cho khả năng truy cập (Accessibility).

---

### [x] Task `FS-4`: Biên soạn Nội dung Tiếng Việt (Đủ khung 21 Chương + Hoàn chỉnh Ch.0–Ch.4 & Phụ lục A–B) + Unit Tests
- **Phụ trách**: `FullStack dev`
- **Phạm vi file**: `src/content/book/*.mdx`, `src/components/learning/ReferenceTable.tsx` (cho Phụ lục A & B), `tests/unit/*.test.ts`.
- **Yêu cầu chi tiết**:
  1. **Biên soạn hoàn chỉnh, mạch lạc, tự nhiên bằng tiếng Việt** (bám sát kiến thức chuẩn *Rust 2024 Edition*, văn phong sư phạm dễ hiểu cho người Việt, thuật ngữ nhất quán):
     - `foreword.mdx` & `ch00-00-introduction.mdx`
     - `ch01-00-getting-started.mdx`, `ch01-01-installation.mdx`, `ch01-02-hello-world.mdx`, `ch01-03-hello-cargo.mdx`
     - `ch02-00-guessing-game-tutorial.mdx`
     - `ch03-00-common-programming-concepts.mdx`, `ch03-01-variables-and-mutability.mdx`, `ch03-02-data-types.mdx`, `ch03-03-how-functions-work.mdx`, `ch03-04-comments.mdx`, `ch03-05-control-flow.mdx`
     - `ch04-00-understanding-ownership.mdx`, `ch04-01-what-is-ownership.mdx` (dùng `MemoryDiagram`, `FerrisBadge` `does_not_compile`, `LessonQuiz`), `ch04-02-references-and-borrowing.mdx` (dùng `FerrisBadge`, `Callout`, `LessonQuiz`), `ch04-03-slices.mdx` (dùng `MemoryDiagram`, `LessonQuiz`)
     - `appendix-00.mdx`, `appendix-01-keywords.mdx` (Bảng lọc nhanh toàn bộ từ khóa đang dùng, từ khóa dự trữ và raw identifiers của Rust 2024), `appendix-02-operators.mdx` (Bảng lọc nhanh toàn bộ toán tử và ký hiệu phi chữ cái trong Rust — cực hữu ích cho người mới tra cứu `?`, `'a`, `..=`, `=>`, `::`, `#[...]`).
  2. **Khởi tạo đầy đủ các trang khung chuẩn cho `Chương 5` → `Chương 21` và `Phụ lục C` → `Phụ lục G`**:
     - Khớp 100% với danh mục file của `doc.rust-lang.org/book/` (bao gồm cả Chương 17 mới của Edition 2024: *Async, Await, Futures, and Streams* và Chương 21: *Multithreaded Web Server*).
     - Mỗi trang khung có tiêu đề tiếng Việt chuẩn, hộp tóm tắt những kiến thức trọng tâm sẽ học trong mục đó, liên kết mở nhanh bài tương ứng trên `doc.rust-lang.org/book/`, và điều hướng trước/sau liền mạch.
  3. **Viết Unit Tests (`tests/unit/`) với Vitest**:
     - Kiểm tra chuẩn hóa & tìm kiếm tiếng Việt có dấu / không dấu (`đ`, dấu hỏi/ngã/nặng...).
     - Kiểm tra bộ tách dòng ẩn `# ` của `RustCodeBlock` (bản hiển thị rút gọn vs bản gửi lên Playground).
     - Kiểm tra tính toàn vẹn của `book-structure.ts` (không trùng slug, liên kết Prev/Next liên tục từ bài đầu đến Phụ lục G, khớp 100% với các file `.mdx` trong `src/content/book/`).
- **Tiêu chí hoàn thành**: `npm run astro check`, `npm run test`, `npm run build` đều xanh 100% không lỗi, không warning gãy link.

---

### [x] Task `QA-1`: Review Code/Git Diff, Kiểm thử E2E Playwright & Đánh giá UX Tiếng Việt
- **Phụ trách**: `QC/QA`
- **Phạm vi file**: Được phép thêm/cập nhật file kiểm thử trong `tests/e2e/` (không tự sửa code tính năng trừ khi được `Orchestrator` yêu cầu; nếu phát hiện lỗi tính năng/UI, ghi rõ file, dòng và bước tái hiện để `Orchestrator` điều phối `FullStack dev` sửa).
- **Yêu cầu kiểm thử nghiệm thu**:
  1. **Code & Git Diff Review**: Đối chiếu toàn bộ thay đổi với `PLAN.md` và `implementation_plan.md`.
  2. **Kiểm tra Build & Unit Test**: Chạy lại độc lập `npm run astro check`, `npm run test`, `npm run build`.
  3. **Kiểm thử E2E trên trình duyệt thật (Playwright — Desktop `1440x900` & Mobile `390x844`)**:
     - Trang chủ (`/`) hiển thị đúng 5 Chặng học, tiến độ học, và lối tắt Phụ lục; không có lỗi console (`console.error` / `pageerror`).
     - Bố cục đọc bài 3 cột trên Desktop và menu Drawer trên Mobile hoạt động mượt, chữ tiếng Việt hiển thị rõ dấu, không tràn ngang (horizontal overflow).
     - Chuyển đổi cả 4 theme (`warm-light`, `sepia`, `slate-dark`, `midnight-navy`) và 3 mức cỡ chữ, reload lại trang vẫn giữ đúng lựa chọn.
     - Mở hộp tìm kiếm (`/` hoặc nút Search), gõ từ khóa không dấu `"quyen so huu"` và `"muon"` trả về đúng bài trong Chương 4 và điều hướng thành công.
     - Bấm phím `ArrowRight` / `ArrowLeft` chuyển bài đúng thứ tự mục lục.
     - Trong trang `4.1 Ownership là gì?`: Kiểm tra nút ẩn/hiện dòng `# fn main()`, hiển thị `FerrisBadge` lỗi biên dịch, chạy thử khối code (mock hoặc live API `play.rust-lang.org`), mở tooltip thuật ngữ `<Term>`, trả lời đúng/sai trong `LessonQuiz`, bấm `"Đánh dấu đã hiểu"` và xác nhận tiến độ cập nhật trên Sidebar & thẻ `"Tiếp tục bài đang học"` ở Trang chủ.
     - Trong Phụ lục B (`Toán tử & Ký hiệu`): Gõ lọc ký hiệu `..=` hoặc `?` lọc đúng dòng tương ứng.
     - Quét kiểm tra toàn bộ đường dẫn trong Sidebar TOC không có trang nào trả về 404.
- **Tiêu chí nghiệm thu (Definition of Done)**: Toàn bộ test tự động (Typecheck + Unit + Build + Playwright E2E) PASS 100%, giao diện thân thiện, dễ nhìn, đạt trọn vẹn yêu cầu của người dùng.


---

## 3. Phase 2 — Nâng cấp Màu sắc & Syntax Highlighting cho Rust Playground

> **Yêu cầu bổ sung từ người dùng**: *"Mấy cái phần playground thêm màu để dễ nhìn được không"* — Nâng cấp toàn diện màu sắc cho `RustCodeBlock` / Playground (chế độ đọc code, chế độ sửa code, thanh header/nút bấm, và khung kết quả `stdout`/`stderr`) đồng bộ, dịu mắt trên cả 4 theme (`warm-light`, `sepia`, `slate-dark`, `midnight-navy`).
> **Lưu ý vận hành**: Người dùng đang mở xem bản chạy local (thường trên cổng `4321`). **Tuyệt đối không kill tiến trình dev server của người dùng trên cổng `4321`**. Cấu hình `playwright.config.ts` chạy preview server riêng trên cổng `4322` (`127.0.0.1:4322`) để kiểm thử E2E độc lập không xung đột cổng.

### [x] Task `FS-5`: Rust Syntax Highlighting, Phân vùng Màu sắc Playground & Tô màu Output `rustc` trên 4 Themes
- **Phụ trách**: `FullStack dev`
- **Phạm vi file**: `src/utils/rust-highlight.ts`, `src/utils/rustc-output-highlight.ts`, `src/styles/global.css`, `src/components/learning/RustCodeBlock.tsx`, `src/components/learning/FerrisBadge.tsx`, `playwright.config.ts`, `tests/unit/rust-highlight.test.ts`.
- **Yêu cầu chi tiết**:
  1. **Bộ Tô màu Cú pháp Rust 2024 (`src/utils/rust-highlight.ts`)**:
     - Viết bộ tokenizer Rust 2024 an toàn (render React `<span>` theo token class, không dùng `dangerouslySetInnerHTML`) phân biệt rõ màu sắc cho:
       - Từ khóa khai báo (`.tok-kw`: `fn`, `let`, `mut`, `const`, `struct`, `enum`, `impl`, `trait`, `pub`, `use`, `mod`, `async`, `await`, `gen`, `unsafe`, `move`, `Self`, `self`...)
       - Từ khóa điều khiển (`.tok-kw-ctrl`: `if`, `else`, `match`, `loop`, `while`, `for`, `in`, `return`, `break`, `continue`)
       - Kiểu dữ liệu nguyên thủy & chuẩn (`.tok-type`: `i32`, `u64`, `usize`, `f64`, `bool`, `char`, `str`, `String`, `Vec`, `Option`, `Some`, `None`, `Result`, `Ok`, `Err`, `Box`, `HashMap`...)
       - Macro (`.tok-macro`: `println!`, `format!`, `vec!`, `panic!`, `assert_eq!`, `dbg!`...)
       - Tên hàm / phương thức (`.tok-fn`), Chuỗi & ký tự (`.tok-str` — phân biệt chuẩn `'x'` với lifetime `'a`), Lifetime & nhãn vòng lặp (`.tok-lifetime`: `'a`, `'static`), Attribute (`.tok-attr`: `#[...]`, `#![...]`), Số & hằng boolean (`.tok-num`), Toán tử đặc trưng (`.tok-op`: `->`, `=>`, `::`, `..=`, `?`, `&`), và Chú thích (`.tok-comment` chữ nghiêng dịu mắt).
     - Bổ sung cột **số thứ tự dòng (line numbers)** bên trái (`select-none` để không bị dính khi copy code) và phân biệt trực quan các dòng khung `# ` (boilerplate) khi người học bật *"Hiện toàn bộ code"*.
  2. **Giữ màu Syntax ngay cả ở Chế độ Sửa Code (`Sửa code ✎`)**:
     - Thiết kế vùng sửa code giữ được màu syntax highlighting trực tiếp khi gõ (ví dụ lớp `<textarea>` nền trong suốt `color: transparent; caret-color: ...` khớp 1:1 font/padding/scroll đè lên lớp `<pre aria-hidden="true">` đã tô màu, hoặc cơ chế tương đương) đồng thời có viền nhấn báo trạng thái *"Đang chỉnh sửa"* rõ ràng và giữ nguyên `data-testid` của `<textarea>` để tương thích hoàn toàn với E2E tests.
  3. **Bảng màu 4 Theme & Phân vùng Rõ ràng trên Thẻ Playground (`src/styles/global.css` + `RustCodeBlock.tsx`)**:
     - Khai báo bộ biến màu riêng cho Playground trên cả 4 theme (`warm-light`, `sepia`, `slate-dark`, `midnight-navy`) đảm bảo độ tương phản WCAG AA, dịu mắt:
       - **Header Playground**: Nền `--pg-header-bg` tách biệt khỏi vùng code `--pg-code-bg`; nhãn `Listing X-Y` dạng pill có màu nhấn; viền thẻ đổi sắc thái nhẹ theo trạng thái code (bình thường vs `does_not_compile` đỏ hồng dịu vs `panics` cam hổ phách).
       - **Thanh nút công cụ có màu nhận diện**: Nút **"Chạy thử ▶"** nổi bật với màu xanh ngọc / cam Rust tươi tắn dễ tìm; nút **"Sửa code ✎"** đổi màu xanh lam/indigo khi đang bật; nút **"Sao chép"** báo xanh lá khi đã chép.
       - **Khung Kết quả & Chẩn đoán Trình biên dịch (`src/utils/rustc-output-highlight.ts`)**: Nền console riêng (`--pg-console-bg`), thanh tiêu đề trạng thái có badge màu (`Chạy thành công` xanh lá vs `Lỗi biên dịch / Runtime` đỏ hồng), và tô màu thông báo `rustc` giống terminal Cargo thật (`error[E0xxx]:` đỏ đậm, `warning:` vàng cam, `note:` / `help:` xanh dương, `--> src/main.rs:...` tím/xanh dịu, dấu mũ chỉ lỗi `^^^^` nổi bật).
  4. **Unit Tests & Cổng Playwright**:
     - Chuyển cổng preview mặc định trong `playwright.config.ts` sang `4322` để không đụng dev server `4321` đang mở của người dùng.
     - Viết thêm unit tests kiểm tra bộ tokenizer Rust (`rust-highlight.test.ts`) và bộ tô màu output `rustc`.
- **Tiêu chí hoàn thành**: `npm run astro check`, `npm run test`, `npm run build`, `npx playwright test` PASS 100%; giữ nguyên toàn bộ `data-testid` hiện có.

---

### [x] Task `QA-2`: Kiểm thử Hồi quy, Đánh giá Độ Tương phản Màu sắc Playground trên 4 Themes & E2E
- **Phụ trách**: `QC/QA`
- **Phạm vi file**: `tests/e2e/interactive-lessons.spec.ts` (hoặc file spec E2E bổ sung trong `tests/e2e/`) và cập nhật `[x] Task QA-2` trong `PLAN.md`.
- **Yêu cầu kiểm thử nghiệm thu**:
  1. Review `git diff` của `FS-5` (đảm bảo không dùng `dangerouslySetInnerHTML` thiếu an toàn, không xóa/làm yếu test cũ, không đụng tiến trình cổng `4321`).
  2. Bổ sung & chạy Playwright E2E kiểm chứng thực tế trên cả Desktop (`1440x900`) và Mobile (`390x844`):
     - Khối `RustCodeBlock` render các token màu khác nhau thực sự (`getComputedStyle(el).color` của từ khóa `let`/`fn`, chuỗi `"..."`, chú thích `//...` khác màu chữ mặc định và khác nhau rõ ràng trên cả 4 theme `warm-light`, `sepia`, `slate-dark`, `midnight-navy`).
     - Chế độ **"Sửa code ✎"** hiển thị lớp tô màu đồng bộ khi sửa code và vẫn chạy thử được bình thường.
     - Khung kết quả chạy code tô màu phân biệt rõ `stdout` thành công và `stderr` lỗi biên dịch (`error[E0382]`, `help:`, `-->`).
     - Không có tràn ngang (horizontal overflow) hay lệch dòng trên Mobile `390px`.
  3. Chạy độc lập `npm run astro check`, `npm run test`, `npm run build` và `npx playwright test` đạt PASS 100% trước khi đánh dấu `[x] Task QA-2`.
