export type TrackId =
  | 'intro'
  | 'getting-started'
  | 'core'
  | 'practical'
  | 'performance'
  | 'advanced'
  | 'appendix';

export interface BookPage {
  slug: string;
  number: string;
  title: string;
  originalTitle: string;
  chapterSlug: string;
  track: TrackId;
  isComplete: boolean;
  isSection: boolean;
  estimatedMinutes: number;
  summary: string;
  keywords: string[];
}

export interface BookChapter {
  slug: string;
  number: string;
  title: string;
  originalTitle: string;
  track: TrackId;
  isComplete: boolean;
  estimatedMinutes: number;
  summary: string;
  keywords: string[];
  sections: BookPage[];
}

export interface LearningTrack {
  id: TrackId;
  badge: string;
  title: string;
  shortTitle: string;
  description: string;
  chapterRange: string;
  isMainTrack: boolean;
  chapters: BookChapter[];
}

interface RawSection {
  slug: string;
  number: string;
  title: string;
  originalTitle: string;
  summary: string;
  estimatedMinutes?: number;
  keywords?: string[];
  isComplete?: boolean;
}

interface RawChapter {
  slug: string;
  number: string;
  title: string;
  originalTitle: string;
  summary: string;
  estimatedMinutes?: number;
  keywords?: string[];
  isComplete?: boolean;
  sections?: RawSection[];
}

interface RawTrack {
  id: TrackId;
  badge: string;
  title: string;
  shortTitle: string;
  description: string;
  chapterRange: string;
  isMainTrack: boolean;
  chapters: RawChapter[];
}

const RAW_TRACKS: RawTrack[] = [
  {
    id: 'intro',
    badge: 'Mở đầu',
    title: 'Mở đầu & Giới thiệu',
    shortTitle: 'Mở đầu',
    description: 'Định hướng lộ trình, đối tượng phù hợp và cách sử dụng giáo trình Rust 2024 Edition hiệu quả.',
    chapterRange: 'Lời nói đầu – Giới thiệu',
    isMainTrack: false,
    chapters: [
      {
        slug: 'foreword',
        number: '',
        title: 'Lời nói đầu',
        originalTitle: 'Foreword',
        summary: 'Triết lý thiết kế của Rust: trao quyền cho mọi lập trình viên xây dựng phần mềm an toàn, tốc độ cao mà không phải đánh đổi.',
        estimatedMinutes: 4,
        isComplete: true,
        keywords: ['loi noi dau', 'foreword', 'triet ly rust', 'empowerment'],
      },
      {
        slug: 'ch00-00-introduction',
        number: '0.',
        title: 'Giới thiệu',
        originalTitle: 'Introduction',
        summary: 'Ai nên đọc cuốn sách này, cách sử dụng hệ thống mã nguồn minh họa Ferris và các cập nhật của Rust 2024 Edition.',
        estimatedMinutes: 6,
        isComplete: true,
        keywords: ['gioi thieu', 'introduction', 'ferris', 'rust 2024', 'cach hoc'],
      },
    ],
  },
  {
    id: 'getting-started',
    badge: 'Chặng 1',
    title: 'Chặng 1: Khởi động cùng Rust',
    shortTitle: 'Khởi động cùng Rust',
    description: 'Cài đặt rustup và Cargo, viết chương trình đầu tiên, xây dựng Game Đoán số và nắm vững nền tảng cú pháp Rust.',
    chapterRange: 'Chương 1 – Chương 3',
    isMainTrack: true,
    chapters: [
      {
        slug: 'ch01-00-getting-started',
        number: '1.',
        title: 'Bắt đầu với Rust',
        originalTitle: 'Getting Started',
        summary: 'Tổng quan chương 1: thiết lập môi trường phát triển Rust, chạy Hello World và làm quen công cụ quản lý gói Cargo.',
        estimatedMinutes: 3,
        isComplete: true,
        keywords: ['bat dau', 'getting started', 'ch01'],
        sections: [
          {
            slug: 'ch01-01-installation',
            number: '1.1',
            title: 'Cài đặt',
            originalTitle: 'Installation',
            summary: 'Hướng dẫn cài đặt rustup, rustc và cargo trên macOS, Linux và Windows, cùng cách cập nhật và mở tài liệu offline.',
            estimatedMinutes: 6,
            isComplete: true,
            keywords: ['cai dat', 'installation', 'rustup', 'rustc', 'macos', 'windows', 'linux'],
          },
          {
            slug: 'ch01-02-hello-world',
            number: '1.2',
            title: 'Hello, World!',
            originalTitle: 'Hello, World!',
            summary: 'Viết, biên dịch và chạy chương trình Rust đầu tiên bằng rustc; phân tích hàm main và macro println!.',
            estimatedMinutes: 7,
            isComplete: true,
            keywords: ['hello world', 'println', 'macro', 'main', 'rustc', 'bien dich'],
          },
          {
            slug: 'ch01-03-hello-cargo',
            number: '1.3',
            title: 'Hello, Cargo!',
            originalTitle: 'Hello, Cargo!',
            summary: 'Tạo dự án với cargo new, hiểu Cargo.toml, và sử dụng cargo build, cargo run, cargo check cùng bản build release.',
            estimatedMinutes: 8,
            isComplete: true,
            keywords: ['cargo', 'cargo.toml', 'cargo check', 'cargo run', 'cargo build', 'release'],
          },
        ],
      },
      {
        slug: 'ch02-00-guessing-game-tutorial',
        number: '2.',
        title: 'Lập trình Game Đoán số',
        originalTitle: 'Programming a Guessing Game',
        summary: 'Thực hành xây dựng trò chơi đoán số hoàn chỉnh: đọc input, dùng crate rand, xử lý Result, match, loop và shadowing.',
        estimatedMinutes: 15,
        isComplete: true,
        keywords: ['game doan so', 'guessing game', 'rand', 'stdin', 'match', 'loop', 'parse', 'result'],
      },
      {
        slug: 'ch03-00-common-programming-concepts',
        number: '3.',
        title: 'Các Khái niệm Lập trình Phổ biến',
        originalTitle: 'Common Programming Concepts',
        summary: 'Làm chủ các khối xây dựng cơ bản của Rust: biến bất biến, kiểu dữ liệu tĩnh, hàm, chú thích và luồng điều khiển.',
        estimatedMinutes: 3,
        isComplete: true,
        keywords: ['khai niem co ban', 'common programming concepts', 'ch03'],
        sections: [
          {
            slug: 'ch03-01-variables-and-mutability',
            number: '3.1',
            title: 'Biến và Tính khả biến',
            originalTitle: 'Variables and Mutability',
            summary: 'Sự khác nhau giữa let, mut, const và cơ chế Shadowing giúp viết code an toàn và biểu cảm hơn.',
            estimatedMinutes: 8,
            isComplete: true,
            keywords: ['bien', 'mut', 'const', 'shadowing', 'bat bien', 'kha bien', 'variables', 'mutability'],
          },
          {
            slug: 'ch03-02-data-types',
            number: '3.2',
            title: 'Kiểu dữ liệu',
            originalTitle: 'Data Types',
            summary: 'Các kiểu vô hướng (số nguyên, số thực, bool, char UTF-8) và kiểu phức hợp (Tuple, Array) cùng kiểm tra tràn mảng.',
            estimatedMinutes: 10,
            isComplete: true,
            keywords: ['kieu du lieu', 'data types', 'i32', 'u64', 'f64', 'bool', 'char', 'tuple', 'array', 'overflow'],
          },
          {
            slug: 'ch03-03-how-functions-work',
            number: '3.3',
            title: 'Hàm hoạt động như thế nào',
            originalTitle: 'Functions',
            summary: 'Khai báo hàm, tham số bắt buộc khai báo kiểu, phân biệt Câu lệnh (Statements) với Biểu thức (Expressions) và giá trị trả về.',
            estimatedMinutes: 8,
            isComplete: true,
            keywords: ['ham', 'functions', 'fn', 'statement', 'expression', 'return', 'cau lenh', 'bieu thuc'],
          },
          {
            slug: 'ch03-04-comments',
            number: '3.4',
            title: 'Chú thích (Comments)',
            originalTitle: 'Comments',
            summary: 'Cách viết chú thích rõ ràng trong mã nguồn Rust và giới thiệu nhanh chú thích tài liệu doc comments.',
            estimatedMinutes: 4,
            isComplete: true,
            keywords: ['chu thich', 'comments', 'doc comments'],
          },
          {
            slug: 'ch03-05-control-flow',
            number: '3.5',
            title: 'Luồng điều khiển',
            originalTitle: 'Control Flow',
            summary: 'Biểu thức điều kiện if/else, và 3 loại vòng lặp loop (có nhãn và trả về giá trị), while, for với Range.',
            estimatedMinutes: 9,
            isComplete: true,
            keywords: ['luong dieu khien', 'control flow', 'if', 'else', 'loop', 'while', 'for', 'range'],
          },
        ],
      },
    ],
  },
  {
    id: 'core',
    badge: 'Chặng 2',
    title: 'Chặng 2: Tư duy Cốt lõi — Ownership & Kiểu dữ liệu',
    shortTitle: 'Ownership & Kiểu dữ liệu',
    description: 'Trái tim của Rust: Quyền sở hữu bộ nhớ không cần GC, Tham chiếu & Mượn, Slice, Struct, Enum, Match và hệ thống Module.',
    chapterRange: 'Chương 4 – Chương 7',
    isMainTrack: true,
    chapters: [
      {
        slug: 'ch04-00-understanding-ownership',
        number: '4.',
        title: 'Hiểu về Ownership',
        originalTitle: 'Understanding Ownership',
        summary: 'Tổng quan chương quan trọng nhất của Rust: cách Rust đảm bảo an toàn bộ nhớ lúc biên dịch mà không cần Garbage Collector.',
        estimatedMinutes: 3,
        isComplete: true,
        keywords: ['ownership', 'quyen so huu', 'bo nho', 'memory safety', 'ch04'],
        sections: [
          {
            slug: 'ch04-01-what-is-ownership',
            number: '4.1',
            title: 'Ownership là gì?',
            originalTitle: 'What is Ownership?',
            summary: 'Stack và Heap, 3 quy tắc vàng của Ownership, cơ chế Move, Clone, Copy trait và cách Ownership di chuyển qua hàm.',
            estimatedMinutes: 14,
            isComplete: true,
            keywords: ['quyen so huu', 'ownership', 'stack', 'heap', 'move', 'clone', 'copy', 'drop', 'string'],
          },
          {
            slug: 'ch04-02-references-and-borrowing',
            number: '4.2',
            title: 'Tham chiếu và Mượn (References & Borrowing)',
            originalTitle: 'References and Borrowing',
            summary: 'Mượn bất biến (&T) và mượn khả biến (&mut T), quy tắc chống Data Race tại thời điểm biên dịch và chống Dangling References.',
            estimatedMinutes: 12,
            isComplete: true,
            keywords: ['tham chieu', 'muon', 'borrowing', 'reference', 'mut', 'dangling', 'data race', 'borrow checker'],
          },
          {
            slug: 'ch04-03-slices',
            number: '4.3',
            title: 'Kiểu Slice',
            originalTitle: 'The Slice Type',
            summary: 'String Slices (&str) và Array Slices (&[T]): tham chiếu tới một dãy phần tử liên tiếp an toàn, không cần chiếm quyền sở hữu.',
            estimatedMinutes: 10,
            isComplete: true,
            keywords: ['slice', 'str', 'string slice', 'lat cat', 'range', 'utf8'],
          },
        ],
      },
      {
        slug: 'ch05-00-structs',
        number: '5.',
        title: 'Sử dụng Struct để Tổ chức Dữ liệu',
        originalTitle: 'Using Structs to Structure Related Data',
        summary: 'Đóng gói dữ liệu liên quan thành các kiểu tùy chỉnh rõ ràng với Struct và gắn hành vi qua khối impl.',
        estimatedMinutes: 4,
        isComplete: true,
        keywords: ['struct', 'cau truc', 'du lieu', 'ch05'],
        sections: [
          {
            slug: 'ch05-01-defining-structs',
            number: '5.1',
            title: 'Định nghĩa và Khởi tạo Struct',
            originalTitle: 'Defining and Instantiating Structs',
            summary: 'Khai báo Struct thường, Tuple Struct, Unit-like Struct, cú pháp rút gọn field init và struct update syntax (..).',
            estimatedMinutes: 8,
            isComplete: true,
            keywords: ['defining structs', 'tuple struct', 'unit struct', 'field init'],
          },
          {
            slug: 'ch05-02-example-structs',
            number: '5.2',
            title: 'Ví dụ chương trình dùng Struct',
            originalTitle: 'An Example Program Using Structs',
            summary: 'Tái cấu trúc chương trình tính diện tích hình chữ nhật bằng Struct, dùng #[derive(Debug)] và macro dbg!.',
            estimatedMinutes: 8,
            isComplete: true,
            keywords: ['debug', 'dbg', 'derive', 'rectangle', 'vi du struct'],
          },
          {
            slug: 'ch05-03-method-syntax',
            number: '5.3',
            title: 'Cú pháp Phương thức (Methods)',
            originalTitle: 'Method Syntax',
            summary: 'Định nghĩa phương thức trong khối impl, tham số &self, hàm liên kết (associated functions) như String::from.',
            estimatedMinutes: 9,
            isComplete: true,
            keywords: ['method', 'phuong thuc', 'impl', 'self', 'associated function'],
          },
        ],
      },
      {
        slug: 'ch06-00-enums',
        number: '6.',
        title: 'Enums và Pattern Matching',
        originalTitle: 'Enums and Pattern Matching',
        summary: 'Biểu diễn dữ liệu có thể thuộc một trong nhiều biến thể, kết hợp kiểu Option<T> và biểu thức match vét cạn.',
        estimatedMinutes: 4,
        isComplete: true,
        keywords: ['enum', 'pattern matching', 'option', 'match', 'ch06'],
        sections: [
          {
            slug: 'ch06-01-defining-an-enum',
            number: '6.1',
            title: 'Định nghĩa Enum',
            originalTitle: 'Defining an Enum',
            summary: 'Khai báo Enum kèm dữ liệu riêng cho từng biến thể và hiểu cách Option<T> thay thế hoàn toàn giá trị null.',
            estimatedMinutes: 9,
            isComplete: true,
            keywords: ['enum', 'option', 'some', 'none', 'null'],
          },
          {
            slug: 'ch06-02-match',
            number: '6.2',
            title: 'Luồng điều khiển match',
            originalTitle: 'The match Control Flow Construct',
            summary: 'Khớp mẫu vét cạn với match, trích xuất giá trị từ biến thể Enum và dùng nhánh bắt tất cả (_) hoặc tên biến.',
            estimatedMinutes: 10,
            isComplete: true,
            keywords: ['match', 'khop mau', 'exhaustive', 'catch-all'],
          },
          {
            slug: 'ch06-03-if-let',
            number: '6.3',
            title: 'Điều khiển gọn với if let và let...else',
            originalTitle: 'Concise Control Flow with if let and let...else',
            summary: 'Viết mã ngắn gọn khi chỉ quan tâm một mẫu duy nhất bằng if let và xử lý thoát sớm với let...else.',
            estimatedMinutes: 7,
            isComplete: true,
            keywords: ['if let', 'let else', 'pattern', 'concise'],
          },
        ],
      },
      {
        slug: 'ch07-00-managing-growing-projects-with-packages-crates-and-modules',
        number: '7.',
        title: 'Packages, Crates và Modules',
        originalTitle: 'Managing Growing Projects with Packages, Crates, and Modules',
        summary: 'Tổ chức mã nguồn dự án Rust quy mô lớn với hệ thống module, đường dẫn và quyền truy cập pub.',
        estimatedMinutes: 4,
        isComplete: true,
        keywords: ['package', 'crate', 'module', 'pub', 'use', 'ch07'],
        sections: [
          {
            slug: 'ch07-01-packages-and-crates',
            number: '7.1',
            title: 'Packages và Crates',
            originalTitle: 'Packages and Crates',
            summary: 'Phân biệt binary crate, library crate, crate root và mối quan hệ giữa Package với Cargo.toml.',
            estimatedMinutes: 6,
            isComplete: true,
            keywords: ['package', 'crate', 'binary crate', 'library crate'],
          },
          {
            slug: 'ch07-02-defining-modules-to-control-scope-and-privacy',
            number: '7.2',
            title: 'Kiểm soát Phạm vi và Quyền riêng tư với Modules',
            originalTitle: 'Control Scope and Privacy with Modules',
            summary: 'Cách trình biên dịch tìm module, quy tắc mặc định private và nhóm mã nguồn theo cây module.',
            estimatedMinutes: 8,
            isComplete: true,
            keywords: ['mod', 'module', 'privacy', 'scope', 'pham vi'],
          },
          {
            slug: 'ch07-03-paths-for-referring-to-an-item-in-the-module-tree',
            number: '7.3',
            title: 'Đường dẫn tham chiếu phần tử trong cây Module',
            originalTitle: 'Paths for Referring to an Item in the Module Tree',
            summary: 'Đường dẫn tuyệt đối (crate::), tương đối (super::) và cách từ khóa pub áp dụng cho module, struct và enum.',
            estimatedMinutes: 9,
            isComplete: true,
            keywords: ['path', 'crate', 'super', 'pub', 'duong dan'],
          },
          {
            slug: 'ch07-04-bringing-paths-into-scope-with-the-use-keyword',
            number: '7.4',
            title: 'Đưa đường dẫn vào phạm vi với từ khóa use',
            originalTitle: 'Bringing Paths Into Scope with the use Keyword',
            summary: 'Sử dụng use theo quy ước idiomatic, đổi tên với as, tái xuất với pub use và dùng danh sách lồng nhau.',
            estimatedMinutes: 8,
            isComplete: true,
            keywords: ['use', 'pub use', 'as', 're-export', 'glob'],
          },
          {
            slug: 'ch07-05-separating-modules-into-different-files',
            number: '7.5',
            title: 'Tách Modules sang nhiều tệp khác nhau',
            originalTitle: 'Separating Modules into Different Files',
            summary: 'Tổ chức mã nguồn sạch sẽ qua nhiều file .rs và thư mục con theo cấu trúc chuẩn của Rust hiện đại.',
            estimatedMinutes: 6,
            isComplete: true,
            keywords: ['tach file', 'module files', 'project structure'],
          },
        ],
      },
    ],
  },
  {
    id: 'practical',
    badge: 'Chặng 3',
    title: 'Chặng 3: Xây dựng Ứng dụng Thực tế',
    shortTitle: 'Ứng dụng Thực tế',
    description: 'Làm việc với Collections, xử lý lỗi chuẩn mực bằng Result, viết code tổng quát với Generics/Traits/Lifetimes, Test tự động và dự án CLI minigrep.',
    chapterRange: 'Chương 8 – Chương 12',
    isMainTrack: true,
    chapters: [
      {
        slug: 'ch08-00-common-collections',
        number: '8.',
        title: 'Các Bộ sưu tập Phổ biến (Collections)',
        originalTitle: 'Common Collections',
        summary: 'Lưu trữ dữ liệu kích thước động trên Heap với ba cấu trúc phổ biến nhất trong thư viện chuẩn: Vec, String và HashMap.',
        estimatedMinutes: 4,
        isComplete: true,
        keywords: ['collections', 'vec', 'string', 'hashmap', 'bo suu tap', 'ch08'],
        sections: [
          {
            slug: 'ch08-01-vectors',
            number: '8.1',
            title: 'Lưu danh sách giá trị với Vectors',
            originalTitle: 'Storing Lists of Values with Vectors',
            summary: 'Tạo, cập nhật, đọc phần tử an toàn với .get(), duyệt Vec<T> và dùng Enum để chứa nhiều kiểu trong một Vector.',
            estimatedMinutes: 9,
            isComplete: true,
            keywords: ['vec', 'vector', 'push', 'get', 'danh sach'],
          },
          {
            slug: 'ch08-02-strings',
            number: '8.2',
            title: 'Lưu văn bản UTF-8 với Strings',
            originalTitle: 'Storing UTF-8 Encoded Text with Strings',
            summary: 'Vì sao Rust không cho phép đánh chỉ mục trực tiếp chuỗi UTF-8, phân biệt bytes, scalar values và grapheme clusters.',
            estimatedMinutes: 10,
            isComplete: true,
            keywords: ['string', 'utf-8', 'chars', 'bytes', 'chuoi tieng viet'],
          },
          {
            slug: 'ch08-03-hash-maps',
            number: '8.3',
            title: 'Lưu cặp Khóa–Giá trị với Hash Maps',
            originalTitle: 'Storing Keys with Associated Values in Hash Maps',
            summary: 'Sử dụng HashMap<K, V>, quyền sở hữu với khóa/giá trị và mẫu .entry().or_insert() cực kỳ tiện dụng.',
            estimatedMinutes: 9,
            isComplete: true,
            keywords: ['hashmap', 'entry', 'or_insert', 'key value', 'bang bam'],
          },
        ],
      },
      {
        slug: 'ch09-00-error-handling',
        number: '9.',
        title: 'Xử lý Lỗi (Error Handling)',
        originalTitle: 'Error Handling',
        summary: 'Cách Rust phân tách rõ lỗi không thể phục hồi (panic!) và lỗi có thể phục hồi (Result<T, E>) thay cho try/catch.',
        estimatedMinutes: 4,
        isComplete: true,
        keywords: ['error handling', 'xu ly loi', 'panic', 'result', 'ch09'],
        sections: [
          {
            slug: 'ch09-01-unrecoverable-errors-with-panic',
            number: '9.1',
            title: 'Lỗi không thể phục hồi với panic!',
            originalTitle: 'Unrecoverable Errors with panic!',
            summary: 'Cơ chế unwinding vs abort khi panic!, đọc RUST_BACKTRACE để truy vết nguồn gốc lỗi.',
            estimatedMinutes: 7,
            isComplete: true,
            keywords: ['panic', 'backtrace', 'unwind', 'abort'],
          },
          {
            slug: 'ch09-02-recoverable-errors-with-result',
            number: '9.2',
            title: 'Lỗi có thể phục hồi với Result',
            originalTitle: 'Recoverable Errors with Result',
            summary: 'Xử lý Result<T, E>, phân biệt unwrap/expect và lan truyền lỗi siêu gọn với toán tử ?.',
            estimatedMinutes: 11,
            isComplete: true,
            keywords: ['result', 'ok', 'err', 'unwrap', 'expect', 'toan tu ?'],
          },
          {
            slug: 'ch09-03-to-panic-or-not-to-panic',
            number: '9.3',
            title: 'Khi nào nên panic! và khi nào không',
            originalTitle: 'To panic! or Not to panic!',
            summary: 'Nguyên tắc thiết kế API đáng tin cậy: khi nào trả về Result, khi nào panic và cách dùng kiểu dữ liệu tùy chỉnh để kiểm tra ràng buộc.',
            estimatedMinutes: 8,
            isComplete: true,
            keywords: ['best practices', 'validation', 'result vs panic'],
          },
        ],
      },
      {
        slug: 'ch10-00-generics',
        number: '10.',
        title: 'Kiểu Tổng quát, Traits và Lifetimes',
        originalTitle: 'Generic Types, Traits, and Lifetimes',
        summary: 'Khử lặp mã nguồn không tốn chi phí runtime (Zero-Cost Abstraction) bằng Generics, Traits và Lifetimes.',
        estimatedMinutes: 4,
        isComplete: true,
        keywords: ['generics', 'traits', 'lifetimes', 'vong doi', 'ch10'],
        sections: [
          {
            slug: 'ch10-01-syntax',
            number: '10.1',
            title: 'Kiểu dữ liệu Tổng quát (Generic Data Types)',
            originalTitle: 'Generic Data Types',
            summary: 'Viết hàm, struct, enum và method tổng quát <T> và hiểu cơ chế Monomorphization giúp không giảm hiệu năng.',
            estimatedMinutes: 9,
            isComplete: true,
            keywords: ['generics', 'monomorphization', 'kieu tong quat'],
          },
          {
            slug: 'ch10-02-traits',
            number: '10.2',
            title: 'Định nghĩa Hành vi Dùng chung với Traits',
            originalTitle: 'Defining Shared Behavior with Traits',
            summary: 'Khai báo và triển khai Trait, default implementation, trait bounds, mệnh đề where và blanket implementations.',
            estimatedMinutes: 12,
            isComplete: true,
            keywords: ['trait', 'impl trait', 'trait bound', 'where', 'interface'],
          },
          {
            slug: 'ch10-03-lifetime-syntax',
            number: '10.3',
            title: 'Xác thực Tham chiếu với Lifetimes',
            originalTitle: 'Validating References with Lifetimes',
            summary: 'Hiểu chú thích vòng đời (\'a), borrow checker, quy tắc Lifetime Elision và vòng đời \'static.',
            estimatedMinutes: 14,
            isComplete: true,
            keywords: ['lifetime', 'vong doi', 'elision', 'static', 'borrow checker'],
          },
        ],
      },
      {
        slug: 'ch11-00-testing',
        number: '11.',
        title: 'Viết Kiểm thử Tự động (Automated Tests)',
        originalTitle: 'Writing Automated Tests',
        summary: 'Tận dụng bộ khung test tích hợp sẵn trong Rust để viết Unit Test, Integration Test và Doc Test.',
        estimatedMinutes: 3,
        isComplete: true,
        keywords: ['testing', 'kiem thu', 'cargo test', 'ch11'],
        sections: [
          {
            slug: 'ch11-01-writing-tests',
            number: '11.1',
            title: 'Cách viết Tests',
            originalTitle: 'How to Write Tests',
            summary: 'Thuộc tính #[test], các macro assert!, assert_eq!, assert_ne!, kiểm tra #[should_panic] và test trả về Result.',
            estimatedMinutes: 10,
            isComplete: true,
            keywords: ['assert', 'assert_eq', 'should_panic', 'test'],
          },
          {
            slug: 'ch11-02-running-tests',
            number: '11.2',
            title: 'Điều khiển cách chạy Tests',
            originalTitle: 'Controlling How Tests Are Run',
            summary: 'Chạy test tuần tự hoặc song song, hiện stdout với --show-output, lọc theo tên và dùng #[ignore].',
            estimatedMinutes: 7,
            isComplete: true,
            keywords: ['cargo test', 'ignore', 'test threads', 'show-output'],
          },
          {
            slug: 'ch11-03-test-organization',
            number: '11.3',
            title: 'Tổ chức Test',
            originalTitle: 'Test Organization',
            summary: 'Phân biệt Unit Test trong #[cfg(test)] mod tests với Integration Test trong thư mục tests/.',
            estimatedMinutes: 8,
            isComplete: true,
            keywords: ['unit test', 'integration test', 'cfg(test)'],
          },
        ],
      },
      {
        slug: 'ch12-00-an-io-project',
        number: '12.',
        title: 'Dự án I/O: Xây dựng Chương trình Dòng lệnh',
        originalTitle: 'An I/O Project: Building a Command Line Program',
        summary: 'Tổng hợp kiến thức từ Chương 1 đến Chương 11 để xây dựng công cụ tìm kiếm văn bản minigrep giống grep.',
        estimatedMinutes: 4,
        isComplete: true,
        keywords: ['minigrep', 'cli', 'io project', 'du an', 'ch12'],
        sections: [
          {
            slug: 'ch12-01-accepting-command-line-arguments',
            number: '12.1',
            title: 'Nhận tham số dòng lệnh',
            originalTitle: 'Accepting Command Line Arguments',
            summary: 'Đọc tham số CLI từ std::env::args và lưu trữ cấu hình truy vấn.',
            estimatedMinutes: 7,
            isComplete: true,
            keywords: ['env::args', 'cli arguments', 'tham so dong lenh'],
          },
          {
            slug: 'ch12-02-reading-a-file',
            number: '12.2',
            title: 'Đọc tệp tin',
            originalTitle: 'Reading a File',
            summary: 'Đọc toàn bộ nội dung tệp văn bản với std::fs::read_to_string.',
            estimatedMinutes: 6,
            isComplete: true,
            keywords: ['fs::read_to_string', 'doc file', 'file io'],
          },
          {
            slug: 'ch12-03-improving-error-handling-and-modularity',
            number: '12.3',
            title: 'Tái cấu trúc để Cải thiện Tính Mô-đun và Xử lý Lỗi',
            originalTitle: 'Refactoring to Improve Modularity and Error Handling',
            summary: 'Tách logic sang lib.rs, nhóm cấu hình vào struct Config và trả về Result<_, Box<dyn Error>>.',
            estimatedMinutes: 12,
            isComplete: true,
            keywords: ['refactoring', 'lib.rs', 'box dyn error', 'modularity'],
          },
          {
            slug: 'ch12-04-testing-the-librarys-functionality',
            number: '12.4',
            title: 'Thêm tính năng với Test-Driven Development (TDD)',
            originalTitle: 'Adding Functionality with Test Driven Development',
            summary: 'Viết test thất bại trước rồi cài đặt hàm search có chú thích lifetime rõ ràng.',
            estimatedMinutes: 10,
            isComplete: true,
            keywords: ['tdd', 'search', 'test driven development'],
          },
          {
            slug: 'ch12-05-working-with-environment-variables',
            number: '12.5',
            title: 'Làm việc với Biến Môi trường',
            originalTitle: 'Working with Environment Variables',
            summary: 'Hỗ trợ tìm kiếm không phân biệt hoa thường thông qua biến môi trường IGNORE_CASE và std::env::var.',
            estimatedMinutes: 8,
            isComplete: true,
            keywords: ['env::var', 'environment variables', 'bien moi truong'],
          },
          {
            slug: 'ch12-06-writing-to-stderr-instead-of-stdout',
            number: '12.6',
            title: 'Chuyển hướng Lỗi sang Standard Error',
            originalTitle: 'Redirecting Errors to Standard Error',
            summary: 'Phân biệt stdout và stderr bằng macro eprintln! để người dùng chuyển hướng đầu ra dòng lệnh sạch sẽ.',
            estimatedMinutes: 6,
            isComplete: true,
            keywords: ['stderr', 'stdout', 'eprintln'],
          },
        ],
      },
    ],
  },
  {
    id: 'performance',
    badge: 'Chặng 4',
    title: 'Chặng 4: Hiệu năng, Concurrency & Async Hiện đại',
    shortTitle: 'Hiệu năng & Async',
    description: 'Lập trình hàm tốc độ cao với Closures & Iterators, quản lý Cargo Workspaces, Smart Pointers, Đa luồng an toàn và Async/Await của Rust 2024.',
    chapterRange: 'Chương 13 – Chương 17',
    isMainTrack: true,
    chapters: [
      {
        slug: 'ch13-00-functional-features',
        number: '13.',
        title: 'Tính năng Lập trình Hàm: Iterators và Closures',
        originalTitle: 'Functional Language Features: Iterators and Closures',
        summary: 'Viết mã ngắn gọn, biểu cảm theo phong cách lập trình hàm mà vẫn đạt tốc độ ngang vòng lặp viết tay.',
        estimatedMinutes: 4,
        isComplete: true,
        keywords: ['functional', 'closures', 'iterators', 'lap trinh ham', 'ch13'],
        sections: [
          {
            slug: 'ch13-01-closures',
            number: '13.1',
            title: 'Closures',
            originalTitle: 'Closures',
            summary: 'Hàm ẩn danh bắt giữ môi trường, từ khóa move và ba trait Fn, FnMut, FnOnce.',
            estimatedMinutes: 12,
            isComplete: true,
            keywords: ['closure', 'fn', 'fnmut', 'fnonce', 'move'],
          },
          {
            slug: 'ch13-02-iterators',
            number: '13.2',
            title: 'Xử lý chuỗi phần tử với Iterators',
            originalTitle: 'Processing a Series of Items with Iterators',
            summary: 'Trait Iterator, tính lười biếng (lazy), các phương thức tiêu thụ (sum, collect) và bộ chuyển đổi (map, filter).',
            estimatedMinutes: 10,
            isComplete: true,
            keywords: ['iterator', 'map', 'filter', 'collect', 'lazy'],
          },
          {
            slug: 'ch13-03-improving-our-io-project',
            number: '13.3',
            title: 'Cải tiến Dự án I/O với Iterators',
            originalTitle: 'Improving Our I/O Project',
            summary: 'Loại bỏ các lệnh clone thừa trong minigrep bằng cách truyền thẳng iterator và chuỗi filter/collect.',
            estimatedMinutes: 8,
            isComplete: true,
            keywords: ['minigrep', 'iterator refactor', 'zero copy'],
          },
          {
            slug: 'ch13-04-performance',
            number: '13.4',
            title: 'Hiệu năng: Vòng lặp vs. Iterators',
            originalTitle: 'Performance in Loops vs. Iterators',
            summary: 'Khái niệm Zero-Cost Abstractions và lý do mã dùng Iterator thường nhanh tương đương hoặc hơn vòng lặp thủ công.',
            estimatedMinutes: 6,
            isComplete: true,
            keywords: ['performance', 'zero-cost abstraction', 'hieu nang'],
          },
        ],
      },
      {
        slug: 'ch14-00-more-about-cargo',
        number: '14.',
        title: 'Tìm hiểu sâu hơn về Cargo và Crates.io',
        originalTitle: 'More about Cargo and Crates.io',
        summary: 'Tối ưu profile build, xuất bản thư viện lên Crates.io và quản lý dự án nhiều crate bằng Cargo Workspaces.',
        estimatedMinutes: 3,
        isComplete: true,
        keywords: ['cargo', 'crates.io', 'workspaces', 'ch14'],
        sections: [
          {
            slug: 'ch14-01-release-profiles',
            number: '14.1',
            title: 'Tùy biến Build với Release Profiles',
            originalTitle: 'Customizing Builds with Release Profiles',
            summary: 'Cấu hình opt-level cho profile dev và release trong Cargo.toml.',
            estimatedMinutes: 6,
            isComplete: true,
            keywords: ['release profile', 'opt-level', 'cargo.toml'],
          },
          {
            slug: 'ch14-02-publishing-to-crates-io',
            number: '14.2',
            title: 'Xuất bản Crate lên Crates.io',
            originalTitle: 'Publishing a Crate to Crates.io',
            summary: 'Viết doc comments, tạo tài liệu với cargo doc, xuất bản với cargo publish và thu hồi phiên bản bằng cargo yank.',
            estimatedMinutes: 10,
            isComplete: true,
            keywords: ['publish', 'crates.io', 'cargo doc', 'doc comments'],
          },
          {
            slug: 'ch14-03-cargo-workspaces',
            number: '14.3',
            title: 'Cargo Workspaces',
            originalTitle: 'Cargo Workspaces',
            summary: 'Quản lý nhiều packages liên kết dùng chung Cargo.lock và thư mục target.',
            estimatedMinutes: 9,
            isComplete: true,
            keywords: ['workspace', 'monorepo', 'cargo.lock'],
          },
          {
            slug: 'ch14-04-installing-binaries',
            number: '14.4',
            title: 'Cài đặt Binary với cargo install',
            originalTitle: 'Installing Binaries with cargo install',
            summary: 'Cài đặt công cụ dòng lệnh viết bằng Rust trực tiếp từ Crates.io.',
            estimatedMinutes: 4,
            isComplete: true,
            keywords: ['cargo install', 'binary'],
          },
          {
            slug: 'ch14-05-extending-cargo',
            number: '14.5',
            title: 'Mở rộng Cargo bằng lệnh tùy chỉnh',
            originalTitle: 'Extending Cargo with Custom Commands',
            summary: 'Cách Cargo tự động phát hiện và chạy các subcommand dạng cargo-something trong PATH.',
            estimatedMinutes: 4,
            isComplete: true,
            keywords: ['custom commands', 'cargo subcommand'],
          },
        ],
      },
      {
        slug: 'ch15-00-smart-pointers',
        number: '15.',
        title: 'Con trỏ Thông minh (Smart Pointers)',
        originalTitle: 'Smart Pointers',
        summary: 'Làm chủ quản lý bộ nhớ nâng cao với Box, Rc, RefCell, hai trait Deref/Drop và cách phòng tránh rò rỉ bộ nhớ do tham chiếu vòng.',
        estimatedMinutes: 4,
        isComplete: true,
        keywords: ['smart pointers', 'con tro thong minh', 'box', 'rc', 'refcell', 'ch15'],
        sections: [
          {
            slug: 'ch15-01-box',
            number: '15.1',
            title: 'Dùng Box<T> trỏ tới dữ liệu trên Heap',
            originalTitle: 'Using Box<T> to Point to Data on the Heap',
            summary: 'Cấp phát trên Heap với Box<T> và xây dựng kiểu dữ liệu đệ quy (Cons List) có kích thước xác định lúc biên dịch.',
            estimatedMinutes: 10,
            isComplete: true,
            keywords: ['box', 'heap', 'recursive type', 'cons list'],
          },
          {
            slug: 'ch15-02-deref',
            number: '15.2',
            title: 'Xem Smart Pointer như Tham chiếu thường với Deref',
            originalTitle: 'Treating Smart Pointers Like Regular References',
            summary: 'Triển khai trait Deref, toán tử * và cơ chế tự động Deref Coercion trong tham số hàm.',
            estimatedMinutes: 10,
            isComplete: true,
            keywords: ['deref', 'deref coercion', 'smart pointer'],
          },
          {
            slug: 'ch15-03-drop',
            number: '15.3',
            title: 'Chạy mã dọn dẹp với Trait Drop',
            originalTitle: 'Running Code on Cleanup with the Drop Trait',
            summary: 'Tự động giải phóng tài nguyên RAII khi biến rời khỏi phạm vi và giải phóng sớm bằng std::mem::drop.',
            estimatedMinutes: 8,
            isComplete: true,
            keywords: ['drop', 'raii', 'cleanup', 'destructor'],
          },
          {
            slug: 'ch15-04-rc',
            number: '15.4',
            title: 'Rc<T>, Con trỏ thông minh Đếm tham chiếu',
            originalTitle: 'Rc<T>, the Reference Counted Smart Pointer',
            summary: 'Chia sẻ quyền sở hữu bất biến cho nhiều chủ sở hữu trên đơn luồng với Rc::clone.',
            estimatedMinutes: 9,
            isComplete: true,
            keywords: ['rc', 'reference counting', 'shared ownership'],
          },
          {
            slug: 'ch15-05-interior-mutability',
            number: '15.5',
            title: 'RefCell<T> và mẫu Interior Mutability',
            originalTitle: 'RefCell<T> and the Interior Mutability Pattern',
            summary: 'Kiểm tra quy tắc mượn lúc chạy (runtime borrow checking) và kết hợp Rc<RefCell<T>>.',
            estimatedMinutes: 12,
            isComplete: true,
            keywords: ['refcell', 'interior mutability', 'borrow_mut'],
          },
          {
            slug: 'ch15-06-reference-cycles',
            number: '15.6',
            title: 'Chu trình Tham chiếu có thể Gây Rò rỉ Bộ nhớ',
            originalTitle: 'Reference Cycles Can Leak Memory',
            summary: 'Nhận diện memory leak do tham chiếu vòng và dùng Weak<T> để phá vỡ chu trình sở hữu.',
            estimatedMinutes: 11,
            isComplete: true,
            keywords: ['memory leak', 'weak', 'reference cycle', 'ro ri bo nho'],
          },
        ],
      },
      {
        slug: 'ch16-00-concurrency',
        number: '16.',
        title: 'Lập trình Đồng thời An toàn (Fearless Concurrency)',
        originalTitle: 'Fearless Concurrency',
        summary: 'Viết mã đa luồng hiệu năng cao mà trình biên dịch tự động ngăn chặn Data Race trước khi chương trình chạy.',
        estimatedMinutes: 4,
        isComplete: true,
        keywords: ['concurrency', 'da luong', 'threads', 'mutex', 'arc', 'ch16'],
        sections: [
          {
            slug: 'ch16-01-threads',
            number: '16.1',
            title: 'Dùng Threads để chạy mã song song',
            originalTitle: 'Using Threads to Run Code Simultaneously',
            summary: 'Khởi tạo luồng bằng thread::spawn, chờ hoàn thành bằng JoinHandle và chuyển dữ liệu bằng move closures.',
            estimatedMinutes: 9,
            isComplete: true,
            keywords: ['thread', 'spawn', 'join', 'move closure'],
          },
          {
            slug: 'ch16-02-message-passing',
            number: '16.2',
            title: 'Truyền dữ liệu giữa các Threads với Message Passing',
            originalTitle: 'Transfer Data Between Threads with Message Passing',
            summary: 'Giao tiếp an toàn qua kênh std::sync::mpsc (Multiple Producer, Single Consumer).',
            estimatedMinutes: 9,
            isComplete: true,
            keywords: ['channel', 'mpsc', 'message passing', 'truyen thong diep'],
          },
          {
            slug: 'ch16-03-shared-state',
            number: '16.3',
            title: 'Đồng thời bằng Trạng thái Dùng chung',
            originalTitle: 'Shared-State Concurrency',
            summary: 'Bảo vệ dữ liệu chia sẻ giữa các luồng với Mutex<T> và con trỏ nguyên tử Arc<T>.',
            estimatedMinutes: 10,
            isComplete: true,
            keywords: ['mutex', 'arc', 'lock', 'shared state', 'deadlock'],
          },
          {
            slug: 'ch16-04-extensible-concurrency-sync-and-send',
            number: '16.4',
            title: 'Đồng thời mở rộng với Send và Sync',
            originalTitle: 'Extensible Concurrency with Send and Sync',
            summary: 'Hai marker trait cốt lõi của hệ thống kiểu Rust quy định kiểu nào chuyển được giữa các luồng.',
            estimatedMinutes: 7,
            isComplete: true,
            keywords: ['send', 'sync', 'marker traits'],
          },
        ],
      },
      {
        slug: 'ch17-00-async-await',
        number: '17.',
        title: 'Nền tảng Bất đồng bộ: Async, Await, Futures và Streams',
        originalTitle: 'Fundamentals of Asynchronous Programming: Async, Await, Futures, and Streams',
        summary: 'Chương mới trọng điểm của Rust 2024 Edition: lập trình bất đồng bộ với async/await, Future, Stream và tích hợp runtime.',
        estimatedMinutes: 5,
        isComplete: true,
        keywords: ['async', 'await', 'future', 'stream', 'bat dong bo', 'rust 2024', 'ch17'],
        sections: [
          {
            slug: 'ch17-01-futures-and-syntax',
            number: '17.1',
            title: 'Futures và Cú pháp Async',
            originalTitle: 'Futures and the Async Syntax',
            summary: 'Hiểu trait Future, cách viết hàm async fn, từ khóa .await và vai trò của async runtime.',
            estimatedMinutes: 11,
            isComplete: true,
            keywords: ['future', 'async fn', 'await', 'runtime'],
          },
          {
            slug: 'ch17-02-concurrency-with-async',
            number: '17.2',
            title: 'Áp dụng Đồng thời với Async',
            originalTitle: 'Applying Concurrency with Async',
            summary: 'Chạy đồng thời các tác vụ bất đồng bộ với spawn_task, join và giao tiếp qua async channels.',
            estimatedMinutes: 11,
            isComplete: true,
            keywords: ['async concurrency', 'join', 'async channel'],
          },
          {
            slug: 'ch17-03-more-futures',
            number: '17.3',
            title: 'Làm việc với nhiều Futures bất kỳ',
            originalTitle: 'Working With Any Number of Futures',
            summary: 'Nhường quyền điều khiển cho runtime để tránh bỏ đói tác vụ, dùng yield_now và tự xây dựng timeout bằng select.',
            estimatedMinutes: 12,
            isComplete: true,
            keywords: ['pin', 'race', 'select', 'join_all', 'yield'],
          },
          {
            slug: 'ch17-04-streams',
            number: '17.4',
            title: 'Streams: Futures nối tiếp theo thời gian',
            originalTitle: 'Streams: Futures in Sequence',
            summary: 'Tạo luồng giá trị bất đồng bộ từ Iterator bằng stream_from_iter và đọc từng mục với StreamExt::next().await.',
            estimatedMinutes: 10,
            isComplete: true,
            keywords: ['stream', 'streamext', 'timeout', 'throttle'],
          },
          {
            slug: 'ch17-05-traits-for-async',
            number: '17.5',
            title: 'Đi sâu vào các Traits cho Async',
            originalTitle: 'A Closer Look at the Traits for Async',
            summary: 'Phân tích chi tiết Future::poll, Pin<P>, Unpin và Stream để hiểu cơ chế bên dưới async/await.',
            estimatedMinutes: 12,
            isComplete: true,
            keywords: ['poll', 'pin', 'unpin', 'future trait'],
          },
          {
            slug: 'ch17-06-futures-tasks-threads',
            number: '17.6',
            title: 'Futures, Tasks và Threads',
            originalTitle: 'Futures, Tasks, and Threads',
            summary: 'So sánh mô hình Threads và Async Tasks và cách kết hợp cả hai cho hệ thống thực tế.',
            estimatedMinutes: 9,
            isComplete: true,
            keywords: ['tasks', 'threads', 'async vs threads'],
          },
        ],
      },
    ],
  },
  {
    id: 'advanced',
    badge: 'Chặng 5',
    title: 'Chặng 5: Kiến trúc Nâng cao & Dự án Cuối khóa',
    shortTitle: 'Nâng cao & Web Server',
    description: 'Kiến trúc hướng đối tượng bằng Trait Objects, Pattern Syntax nâng cao, Unsafe Rust, Macros và dự án Web Server đa luồng.',
    chapterRange: 'Chương 18 – Chương 21',
    isMainTrack: true,
    chapters: [
      {
        slug: 'ch18-00-oop',
        number: '18.',
        title: 'Tính năng Lập trình Hướng đối tượng của Rust',
        originalTitle: 'Object Oriented Programming Features',
        summary: 'Tìm hiểu cách Rust hỗ trợ đóng gói, đa hình bằng Trait Objects và cách thiết kế mẫu hướng đối tượng theo phong cách Rust.',
        estimatedMinutes: 4,
        isComplete: true,
        keywords: ['oop', 'huong doi tuong', 'trait objects', 'ch18'],
        sections: [
          {
            slug: 'ch18-01-what-is-oo',
            number: '18.1',
            title: 'Đặc trưng của Ngôn ngữ Hướng đối tượng',
            originalTitle: 'Characteristics of Object-Oriented Languages',
            summary: 'So sánh đối tượng, đóng gói (encapsulation) và kế thừa giữa OOP truyền thống và Rust.',
            estimatedMinutes: 7,
            isComplete: true,
            keywords: ['encapsulation', 'inheritance', 'polymorphism'],
          },
          {
            slug: 'ch18-02-trait-objects',
            number: '18.2',
            title: 'Dùng Trait Objects để Trừu tượng hóa Hành vi Dùng chung',
            originalTitle: 'Using Trait Objects to Abstract over Shared Behavior',
            summary: 'Sử dụng Box<dyn Trait>, dynamic dispatch vs static dispatch và điều kiện tương thích dyn.',
            estimatedMinutes: 10,
            isComplete: true,
            keywords: ['dyn trait', 'trait object', 'dynamic dispatch'],
          },
          {
            slug: 'ch18-03-oo-design-patterns',
            number: '18.3',
            title: 'Triển khai Mẫu Thiết kế Hướng đối tượng',
            originalTitle: 'Implementing an Object-Oriented Design Pattern',
            summary: 'Cài đặt State Pattern và so sánh với cách mã hóa trạng thái vào hệ thống kiểu của Rust.',
            estimatedMinutes: 12,
            isComplete: true,
            keywords: ['state pattern', 'design pattern', 'type state'],
          },
        ],
      },
      {
        slug: 'ch19-00-patterns',
        number: '19.',
        title: 'Patterns và Matching',
        originalTitle: 'Patterns and Matching',
        summary: 'Làm chủ toàn bộ cú pháp khớp mẫu mạnh mẽ của Rust: từ phá vỡ cấu trúc (destructuring) đến match guards.',
        estimatedMinutes: 4,
        isComplete: true,
        keywords: ['patterns', 'matching', 'khop mau', 'ch19'],
        sections: [
          {
            slug: 'ch19-01-all-the-places-for-patterns',
            number: '19.1',
            title: 'Mọi nơi Patterns có thể được sử dụng',
            originalTitle: 'All the Places Patterns Can Be Used',
            summary: 'Tổng hợp vị trí dùng pattern: match, if let, while let, for, câu lệnh let và tham số hàm.',
            estimatedMinutes: 8,
            isComplete: true,
            keywords: ['while let', 'let destructuring', 'match arms'],
          },
          {
            slug: 'ch19-02-refutability',
            number: '19.2',
            title: 'Refutability: Khi một Pattern có thể Không khớp',
            originalTitle: 'Refutability: Whether a Pattern Might Fail to Match',
            summary: 'Phân biệt pattern có thể thất bại (refutable) và luôn khớp (irrefutable) để hiểu lỗi biên dịch.',
            estimatedMinutes: 7,
            isComplete: true,
            keywords: ['refutable', 'irrefutable'],
          },
          {
            slug: 'ch19-03-pattern-syntax',
            number: '19.3',
            title: 'Cú pháp Pattern Đầy đủ',
            originalTitle: 'Pattern Syntax',
            summary: 'Khớp literal, dải giá trị (..=), destructuring struct/enum, bỏ qua với _ / .., match guards và toán tử @.',
            estimatedMinutes: 13,
            isComplete: true,
            keywords: ['destructuring', 'match guard', 'bindings', 'pattern syntax'],
          },
        ],
      },
      {
        slug: 'ch20-00-advanced-features',
        number: '20.',
        title: 'Các Tính năng Nâng cao',
        originalTitle: 'Advanced Features',
        summary: 'Mở khóa các công cụ mạnh nhất của Rust cho thư viện hệ thống: Unsafe Rust, Traits nâng cao, Kiểu nâng cao và Macros.',
        estimatedMinutes: 4,
        isComplete: true,
        keywords: ['advanced', 'unsafe', 'macros', 'nang cao', 'ch20'],
        sections: [
          {
            slug: 'ch20-01-unsafe-rust',
            number: '20.1',
            title: 'Unsafe Rust',
            originalTitle: 'Unsafe Rust',
            summary: '5 siêu năng lực của khối unsafe: raw pointers, hàm unsafe, FFI extern, biến static mut và unsafe traits.',
            estimatedMinutes: 14,
            isComplete: true,
            keywords: ['unsafe', 'raw pointer', 'ffi', 'extern'],
          },
          {
            slug: 'ch20-02-advanced-traits',
            number: '20.2',
            title: 'Traits Nâng cao',
            originalTitle: 'Advanced Traits',
            summary: 'Associated types, nạp chồng toán tử mặc định, cú pháp đầy đủ phân định hàm trùng tên, supertraits và newtype pattern.',
            estimatedMinutes: 12,
            isComplete: true,
            keywords: ['associated types', 'supertraits', 'newtype', 'operator overloading'],
          },
          {
            slug: 'ch20-03-advanced-types',
            number: '20.3',
            title: 'Kiểu dữ liệu Nâng cao',
            originalTitle: 'Advanced Types',
            summary: 'Type aliases, kiểu Never (!), kiểu kích thước động (DST) và trait Sized.',
            estimatedMinutes: 10,
            isComplete: true,
            keywords: ['type alias', 'never type', 'dst', 'sized'],
          },
          {
            slug: 'ch20-04-advanced-functions-and-closures',
            number: '20.4',
            title: 'Hàm và Closures Nâng cao',
            originalTitle: 'Advanced Functions and Closures',
            summary: 'Con trỏ hàm fn và kỹ thuật trả về Closures từ hàm.',
            estimatedMinutes: 7,
            isComplete: true,
            keywords: ['function pointer', 'returning closures'],
          },
          {
            slug: 'ch20-05-macros',
            number: '20.5',
            title: 'Macros',
            originalTitle: 'Macros',
            summary: 'Metaprogramming trong Rust: Declarative macros (macro_rules!) và 3 loại Procedural macros (derive, attribute-like, function-like).',
            estimatedMinutes: 13,
            isComplete: true,
            keywords: ['macro', 'macro_rules', 'procedural macro', 'derive'],
          },
        ],
      },
      {
        slug: 'ch21-00-final-project-a-web-server',
        number: '21.',
        title: 'Dự án Cuối khóa: Xây dựng Web Server Đa luồng',
        originalTitle: 'Final Project: Building a Multithreaded Web Server',
        summary: 'Xây dựng máy chủ HTTP từ con số 0 bằng TCP listener, triển khai ThreadPool tùy chỉnh và tắt máy chủ êm ái (Graceful Shutdown).',
        estimatedMinutes: 4,
        isComplete: true,
        keywords: ['web server', 'http', 'tcp', 'threadpool', 'du an cuoi khoa', 'ch21'],
        sections: [
          {
            slug: 'ch21-01-single-threaded',
            number: '21.1',
            title: 'Xây dựng Web Server Đơn luồng',
            originalTitle: 'Building a Single-Threaded Web Server',
            summary: 'Lắng nghe kết nối TCP bằng TcpListener, đọc yêu cầu HTTP và phản hồi trang HTML.',
            estimatedMinutes: 12,
            isComplete: true,
            keywords: ['tcplistener', 'http', 'single-threaded'],
          },
          {
            slug: 'ch21-02-multithreaded',
            number: '21.2',
            title: 'Nâng cấp thành Web Server Đa luồng',
            originalTitle: 'From Single-Threaded to Multithreaded Server',
            summary: 'Thiết kế ThreadPool với Worker, Arc<Mutex<Receiver<Job>>> để xử lý nhiều yêu cầu đồng thời an toàn.',
            estimatedMinutes: 15,
            isComplete: true,
            keywords: ['threadpool', 'worker', 'multithreaded', 'da luong'],
          },
          {
            slug: 'ch21-03-graceful-shutdown-and-cleanup',
            number: '21.3',
            title: 'Tắt máy chủ Êm ái và Dọn dẹp (Graceful Shutdown)',
            originalTitle: 'Graceful Shutdown and Cleanup',
            summary: 'Triển khai trait Drop cho ThreadPool để đóng kênh và chờ các luồng Worker hoàn tất công việc trước khi thoát.',
            estimatedMinutes: 10,
            isComplete: true,
            keywords: ['graceful shutdown', 'drop', 'cleanup'],
          },
        ],
      },
    ],
  },
  {
    id: 'appendix',
    badge: 'Phụ lục',
    title: 'Tra cứu nhanh (Phụ lục A – G)',
    shortTitle: 'Phụ lục A – G',
    description: 'Tài liệu tham khảo nhanh cho quá trình lập trình hằng ngày: Từ khóa, Toán tử & Ký hiệu, Derivable Traits, Công cụ và Editions.',
    chapterRange: 'Phụ lục A – G',
    isMainTrack: false,
    chapters: [
      {
        slug: 'appendix-00',
        number: 'Phụ lục',
        title: 'Tổng quan các Phụ lục',
        originalTitle: 'Appendix',
        summary: 'Mục lục tra cứu nhanh toàn bộ 7 phụ lục của The Rust Programming Language (2024 Edition).',
        estimatedMinutes: 2,
        isComplete: true,
        keywords: ['phu luc', 'appendix', 'tra cuu nhanh'],
        sections: [
          {
            slug: 'appendix-01-keywords',
            number: 'A',
            title: 'Phụ lục A: Từ khóa (Keywords)',
            originalTitle: 'A - Keywords',
            summary: 'Bảng tra cứu tương tác toàn bộ từ khóa đang dùng, từ khóa dự trữ cho tương lai và Raw Identifiers (r#) trong Rust 2024.',
            estimatedMinutes: 8,
            isComplete: true,
            keywords: ['tu khoa', 'keywords', 'raw identifiers', 'r#', 'async', 'gen', 'dyn', 'match'],
          },
          {
            slug: 'appendix-02-operators',
            number: 'B',
            title: 'Phụ lục B: Toán tử và Ký hiệu',
            originalTitle: 'B - Operators and Symbols',
            summary: 'Bảng lọc nhanh mọi toán tử và ký hiệu đặc biệt trong Rust: ?, ..=, =>, ::, \'a, #[...], &, *, |...|.',
            estimatedMinutes: 10,
            isComplete: true,
            keywords: ['toan tu', 'ky hieu', 'operators', 'symbols', 'range', 'turbofish', 'macro'],
          },
          {
            slug: 'appendix-03-derivable-traits',
            number: 'C',
            title: 'Phụ lục C: Các Trait có thể Derive',
            originalTitle: 'C - Derivable Traits',
            summary: 'Tổng hợp các trait chuẩn dùng với #[derive(...)]: Debug, PartialEq, Eq, PartialOrd, Ord, Clone, Copy, Hash, Default.',
            estimatedMinutes: 7,
            isComplete: true,
            keywords: ['derive', 'debug', 'clone', 'copy', 'partialeq', 'default', 'hash'],
          },
          {
            slug: 'appendix-04-useful-development-tools',
            number: 'D',
            title: 'Phụ lục D: Công cụ Phát triển Hữu ích',
            originalTitle: 'D - Useful Development Tools',
            summary: 'Các công cụ chính thức hỗ trợ lập trình Rust: rustfmt, rustfix, Clippy và rust-analyzer.',
            estimatedMinutes: 6,
            isComplete: true,
            keywords: ['rustfmt', 'clippy', 'rustfix', 'rust-analyzer', 'cong cu'],
          },
          {
            slug: 'appendix-05-editions',
            number: 'E',
            title: 'Phụ lục E: Các Phiên bản Rust (Editions)',
            originalTitle: 'E - Editions',
            summary: 'Cách Rust phát triển liên tục không phá vỡ tương thích ngược qua các mốc Edition 2015, 2018, 2021 và 2024.',
            estimatedMinutes: 5,
            isComplete: true,
            keywords: ['editions', 'rust 2024', '2021', '2018', 'tuong thich'],
          },
          {
            slug: 'appendix-06-translation',
            number: 'F',
            title: 'Phụ lục F: Các Bản dịch của Cuốn sách',
            originalTitle: 'F - Translations of the Book',
            summary: 'Thông tin cộng đồng dịch thuật The Rust Programming Language sang nhiều ngôn ngữ trên thế giới.',
            estimatedMinutes: 3,
            isComplete: true,
            keywords: ['translations', 'ban dich', 'cong dong'],
          },
          {
            slug: 'appendix-07-nightly-rust',
            number: 'G',
            title: 'Phụ lục G: Cách Rust được Phát triển & “Nightly Rust”',
            originalTitle: 'G - How Rust is Made and “Nightly Rust”',
            summary: 'Chu kỳ phát hành 6 tuần (train model), ba kênh Nightly/Beta/Stable và quy trình RFC.',
            estimatedMinutes: 6,
            isComplete: true,
            keywords: ['nightly', 'beta', 'stable', 'rfc', 'release cycle'],
          },
        ],
      },
    ],
  },
];

// Build strongly typed structures from RAW_TRACKS
export const TRACKS: LearningTrack[] = RAW_TRACKS.map((rawTrack) => ({
  id: rawTrack.id,
  badge: rawTrack.badge,
  title: rawTrack.title,
  shortTitle: rawTrack.shortTitle,
  description: rawTrack.description,
  chapterRange: rawTrack.chapterRange,
  isMainTrack: rawTrack.isMainTrack,
  chapters: rawTrack.chapters.map((rawChapter) => {
    const sections: BookPage[] = (rawChapter.sections ?? []).map((sec) => ({
      slug: sec.slug,
      number: sec.number,
      title: sec.title,
      originalTitle: sec.originalTitle,
      chapterSlug: rawChapter.slug,
      track: rawTrack.id,
      isComplete: Boolean(sec.isComplete),
      isSection: true,
      estimatedMinutes: sec.estimatedMinutes ?? 8,
      summary: sec.summary,
      keywords: sec.keywords ?? [],
    }));

    return {
      slug: rawChapter.slug,
      number: rawChapter.number,
      title: rawChapter.title,
      originalTitle: rawChapter.originalTitle,
      track: rawTrack.id,
      isComplete: Boolean(rawChapter.isComplete),
      estimatedMinutes: rawChapter.estimatedMinutes ?? 4,
      summary: rawChapter.summary,
      keywords: rawChapter.keywords ?? [],
      sections,
    };
  }),
}));

export const LEARNING_TRACKS: LearningTrack[] = TRACKS.filter((t) => t.isMainTrack);

export const ALL_BOOK_PAGES: BookPage[] = TRACKS.flatMap((track) =>
  track.chapters.flatMap((chapter) => {
    const chapterPage: BookPage = {
      slug: chapter.slug,
      number: chapter.number,
      title: chapter.title,
      originalTitle: chapter.originalTitle,
      chapterSlug: chapter.slug,
      track: track.id,
      isComplete: chapter.isComplete,
      isSection: false,
      estimatedMinutes: chapter.estimatedMinutes,
      summary: chapter.summary,
      keywords: chapter.keywords,
    };
    return [chapterPage, ...chapter.sections];
  })
);

const PAGE_BY_SLUG = new Map<string, BookPage>(
  ALL_BOOK_PAGES.map((page) => [page.slug, page])
);

const INDEX_BY_SLUG = new Map<string, number>(
  ALL_BOOK_PAGES.map((page, index) => [page.slug, index])
);

export function getPageBySlug(slug: string): BookPage | undefined {
  return PAGE_BY_SLUG.get(slug);
}

export function getChapterForPage(slug: string): BookChapter | undefined {
  const page = PAGE_BY_SLUG.get(slug);
  if (!page) return undefined;
  for (const track of TRACKS) {
    const found = track.chapters.find((c) => c.slug === page.chapterSlug);
    if (found) return found;
  }
  return undefined;
}

export function getTrackById(id: TrackId): LearningTrack | undefined {
  return TRACKS.find((t) => t.id === id);
}

export function getPrevNextPages(slug: string): {
  prev: BookPage | null;
  next: BookPage | null;
} {
  const idx = INDEX_BY_SLUG.get(slug);
  if (idx === undefined) {
    return { prev: null, next: null };
  }
  return {
    prev: idx > 0 ? ALL_BOOK_PAGES[idx - 1] : null,
    next: idx < ALL_BOOK_PAGES.length - 1 ? ALL_BOOK_PAGES[idx + 1] : null,
  };
}

export function getPagesByTrack(trackId: TrackId): BookPage[] {
  return ALL_BOOK_PAGES.filter((p) => p.track === trackId);
}

export function getBookPath(slug: string): string {
  return `/book/${slug}`;
}

export function getOfficialBookUrl(slug: string): string {
  return `https://doc.rust-lang.org/book/${slug}.html`;
}
