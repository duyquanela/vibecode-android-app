// 5 Career Paths, Zig-Zag Lesson Nodes, Offline Mini-Quiz Bank & Certificates
window.VibeCode = window.VibeCode || {};

window.VibeCode.Courses = (function () {
  const PATHS = [
    {
      id: 'frontend',
      nameVi: 'Front-End Developer', nameEn: 'Front-End Developer',
      icons: ['H5', 'C3', 'JS', '⚛️'],
      color: '#58a6ff', shieldColor: '#3b82f6',
      buffDescVi: '+35% Tap Power khi kích hoạt • Chứng chỉ: +25% Toàn Đế Chế',
      buffDescEn: '+35% Tap Power when active • Cert: +25% Global',
      activeBuff: { type: 'tap', val: 0.35 },
      lessons: [
        {
          id: 'fe_1', title: 'HTML Semantics',
          qVi: 'Thẻ HTML nào dùng để tạo tiêu đề lớn nhất trên trang?',
          qEn: 'Which HTML tag defines the largest heading?',
          code: '<___>VibeCode Empire</___>',
          opts: ['<h1>', '<head>', '<title>', '<p>'], ans: 0,
          expVi: '<h1> là tiêu đề chính cấp 1, rất quan trọng cho SEO và trình đọc màn hình.',
          expEn: '<h1> marks the top-level heading, essential for semantics, SEO, and accessibility.'
        },
        {
          id: 'fe_2', title: 'CSS Flexbox',
          qVi: 'Thuộc tính CSS nào giúp xếp các phần tử nằm ngang linh hoạt?',
          qEn: 'Which CSS property enables flexible horizontal layout?',
          code: '.hud-bar { display: ____; }',
          opts: ['flex', 'block', 'inline', 'float'], ans: 0,
          expVi: 'display: flex bật Flexbox để căn chỉnh hàng/cột và khoảng cách linh hoạt.',
          expEn: 'display: flex enables Flexbox for responsive 1D alignment and spacing.'
        },
        {
          id: 'fe_3', title: 'JavaScript Variables',
          qVi: 'Từ khóa nào khai báo hằng số không thể gán lại trong JS?',
          qEn: 'Which keyword declares a constant variable in JS?',
          code: '____ MAX_BUGS = 0;',
          opts: ['var', 'let', 'const', 'static'], ans: 2,
          expVi: 'const ngăn gán lại biến và giúp code an toàn, dễ đoán hơn.',
          expEn: 'const prevents reassignment and makes variable intent clearer.'
        },
        {
          id: 'fe_4', title: 'DOM Events',
          qVi: 'Hàm nào gắn sự kiện click cho một nút bấm trong JavaScript?',
          qEn: 'Which method attaches a click handler to a DOM button?',
          code: 'btn.____("click", writeCode);',
          opts: ['onClick', 'addEventListener', 'bindClick', 'listen'], ans: 1,
          expVi: 'addEventListener cho phép gắn nhiều listener sạch sẽ mà không ghi đè lẫn nhau.',
          expEn: 'addEventListener cleanly registers multiple event handlers without overwriting.'
        },
        {
          id: 'fe_5', title: 'React State Hook',
          qVi: 'Trong React, Hook nào dùng để lưu trạng thái cục bộ của Component?',
          qEn: 'In React, which Hook manages local component state?',
          code: 'const [lines, setLines] = ____(0);',
          opts: ['useEffect', 'useRef', 'useState', 'useMemo'], ans: 2,
          expVi: 'useState trả về cặp [giá trị, hàm cập nhật] và tự re-render khi state đổi.',
          expEn: 'useState returns [state, setState] and triggers a re-render on updates.'
        }
      ]
    },
    {
      id: 'backend',
      nameVi: 'Back-End Developer', nameEn: 'Back-End Developer',
      icons: ['JS', 'ND', 'EX', 'DB'],
      color: '#3fb950', shieldColor: '#22c55e',
      buffDescVi: '+35% tốc độ Auto & +20% Commits • Chứng chỉ: +25% Toàn Đế Chế',
      buffDescEn: '+35% Auto Rate & +20% Commits • Cert: +25% Global',
      activeBuff: { type: 'auto', val: 0.35 },
      lessons: [
        {
          id: 'be_1', title: 'HTTP Status Codes',
          qVi: 'Mã HTTP nào báo hiệu tài nguyên không tìm thấy (Not Found)?',
          qEn: 'Which HTTP status code means Not Found?',
          code: 'res.status(___).send("Not Found");',
          opts: ['200', '301', '404', '500'], ans: 2,
          expVi: '404 = Not Found, 200 = OK, 301 = Moved Permanently, 500 = Server Error.',
          expEn: '404 = Not Found, 200 = OK, 301 = Moved Permanently, 500 = Server Error.'
        },
        {
          id: 'be_2', title: 'Express Route',
          qVi: 'Phương thức HTTP nào thường dùng để gửi dữ liệu tạo mới tài nguyên?',
          qEn: 'Which HTTP method is typically used to create a new resource?',
          code: 'app.____("/api/deploy", handler);',
          opts: ['get', 'post', 'head', 'options'], ans: 1,
          expVi: 'POST gửi payload trong body để tạo mới tài nguyên trên server.',
          expEn: 'POST sends a request body to create a new resource on the server.'
        },
        {
          id: 'be_3', title: 'SQL Filtering',
          qVi: 'Mệnh đề SQL nào dùng để lọc các dòng theo điều kiện?',
          qEn: 'Which SQL clause filters rows based on a condition?',
          code: 'SELECT * FROM users ____ active = 1;',
          opts: ['WHERE', 'GROUP', 'ORDER', 'LIMIT'], ans: 0,
          expVi: 'WHERE lọc từng bản ghi trước khi gom nhóm hoặc sắp xếp.',
          expEn: 'WHERE filters individual rows before grouping or sorting.'
        },
        {
          id: 'be_4', title: 'Async / Await',
          qVi: 'Từ khóa nào dùng trước hàm trả về Promise để chờ kết quả trong hàm async?',
          qEn: 'Which keyword pauses inside an async function for a Promise?',
          code: 'const data = ____ fetch("/api/stats");',
          opts: ['yield', 'wait', 'await', 'defer'], ans: 2,
          expVi: 'await tạm dừng hàm async cho đến khi Promise resolve mà không chặn main thread.',
          expEn: 'await suspends the async function until the Promise settles without blocking the thread.'
        },
        {
          id: 'be_5', title: 'Database Index',
          qVi: 'Mục đích chính của việc đánh Index trên cột SQL là gì?',
          qEn: 'What is the main purpose of adding an SQL database index?',
          code: 'CREATE INDEX idx_rank ON devs(rank);',
          opts: ['Tăng tốc truy vấn SELECT', 'Nén dung lượng ổ cứng', 'Mã hóa mật khẩu', 'Tự động backup'],
          optsEn: ['Speed up SELECT queries', 'Compress disk storage', 'Encrypt passwords', 'Auto-backup tables'],
          ans: 0,
          expVi: 'Index (thường là B-Tree) giúp DB tìm bản ghi nhanh theo O(log N) thay vì quét toàn bảng.',
          expEn: 'Indexes (typically B-Trees) let the DB locate rows in O(log N) instead of full-table scans.'
        }
      ]
    },
    {
      id: 'python_ai',
      nameVi: 'Python & AI Developer', nameEn: 'Python & AI Developer',
      icons: ['PY', 'DB', '🧠', '✨'],
      color: '#a371f7', shieldColor: '#8b5cf6',
      buffDescVi: '+40% hiệu suất VibeSystems • Chứng chỉ: +25% Toàn Đế Chế',
      buffDescEn: '+40% VibeSystems efficiency • Cert: +25% Global',
      activeBuff: { type: 'vibe', val: 0.40 },
      lessons: [
        {
          id: 'py_1', title: 'Intro to Python',
          qVi: 'Lệnh nào in ra chuỗi "money" trong Python?',
          qEn: 'Which Python statement prints "money"?',
          code: '____("money")',
          opts: ['echo', 'console.log', 'print', 'printf'], ans: 2,
          expVi: 'print() là hàm built-in chuẩn của Python 3 để xuất ra stdout.',
          expEn: 'print() is Python 3\'s standard built-in function to write to stdout.'
        },
        {
          id: 'py_2', title: 'Python Functions',
          qVi: 'Từ khóa nào dùng để định nghĩa một hàm trong Python?',
          qEn: 'Which keyword defines a function in Python?',
          code: '____ train_model(epochs):',
          opts: ['func', 'def', 'function', 'fn'], ans: 1,
          expVi: 'Trong Python, mọi hàm chuẩn đều bắt đầu bằng từ khóa def.',
          expEn: 'Standard Python functions are always declared with the def keyword.'
        },
        {
          id: 'py_3', title: 'List Comprehension',
          qVi: 'Kết quả của `[x * 2 for x in [1, 2, 3]]` là gì?',
          qEn: 'What does `[x * 2 for x in [1, 2, 3]]` evaluate to?',
          code: 'res = [x * 2 for x in [1, 2, 3]]',
          opts: ['[2, 4, 6]', '[1, 4, 9]', '[1, 2, 3, 1, 2, 3]', '6'], ans: 0,
          expVi: 'List comprehension nhân đôi từng phần tử: 1*2=2, 2*2=4, 3*2=6.',
          expEn: 'List comprehension doubles each element in order: [2, 4, 6].'
        },
        {
          id: 'py_4', title: 'AI Prompting',
          qVi: 'Thuật ngữ "Hallucination" của LLM nghĩa là gì?',
          qEn: 'What does AI "Hallucination" refer to?',
          code: 'if model.hallucination > 0.5: verify()',
          opts: ['AI bịa ra thông tin sai một cách tự tin', 'AI chạy hết GPU', 'AI tự tắt máy', 'AI tối ưu code cực nhanh'],
          optsEn: ['AI confidently fabricates false info', 'AI runs out of GPU VRAM', 'AI shuts down itself', 'AI optimizes code rapidly'],
          ans: 0,
          expVi: 'Hallucination xảy ra khi LLM sinh ra API/thông tin không có thật nghe rất thuyết phục.',
          expEn: 'Hallucination happens when an LLM invents plausible-sounding but false APIs or facts.'
        },
        {
          id: 'py_5', title: 'Vibe Coding Best Practice',
          qVi: 'Sau khi AI sinh code nhanh, bước quan trọng nhất trước khi merge là gì?',
          qEn: 'After AI generates code, what is the most critical step before merging?',
          code: 'ai.generate() -> ____() -> git.merge()',
          opts: ['Review & Chạy Test kiểm chứng', 'Đẩy thẳng lên Production thứ 6', 'Xóa file README', 'Tắt mọi cảnh báo lỗi'],
          optsEn: ['Review & Run Verification Tests', 'Push straight to Prod on Friday', 'Delete the README file', 'Disable all error warnings'],
          ans: 0,
          expVi: 'Vibe Coding tốc độ cao luôn phải đi kèm Review & Test để kiểm soát Tech Debt!',
          expEn: 'Fast Vibe Coding must be paired with Code Review & Tests to keep Tech Debt low!'
        }
      ]
    },
    {
      id: 'gamedev',
      nameVi: 'Mobile & Game Dev', nameEn: 'Mobile & Game Dev',
      icons: ['SW', 'C#', 'C+', '🎮'],
      color: '#f59e0b', shieldColor: '#eab308',
      buffDescVi: '+10% Crit & +40% thưởng Backlog • Chứng chỉ: +25% Toàn Đế Chế',
      buffDescEn: '+10% Crit & +40% Backlog rewards • Cert: +25% Global',
      activeBuff: { type: 'crit', val: 0.10 },
      lessons: [
        {
          id: 'gd_1', title: 'Game Loop 60FPS',
          qVi: 'API nào của trình duyệt giúp chạy vòng lặp game mượt mà theo tần số quét màn hình?',
          qEn: 'Which browser API runs smooth frame-synced game loops?',
          code: '____(gameLoop);',
          opts: ['setTimeout', 'requestAnimationFrame', 'setInterval', 'whileTrue'], ans: 1,
          expVi: 'requestAnimationFrame đồng bộ với VSync của màn hình và tự tạm dừng khi đổi tab.',
          expEn: 'requestAnimationFrame syncs with display VSync and pauses cleanly in background tabs.'
        },
        {
          id: 'gd_2', title: 'Pixel Art Sharpness',
          qVi: 'Thuộc tính Canvas nào tắt làm mờ để giữ ảnh Pixel Art sắc nét?',
          qEn: 'Which Canvas setting keeps Pixel Art crisp without blur?',
          code: 'ctx.____ = false;',
          opts: ['imageSmoothingEnabled', 'pixelBlur', 'antiAlias', 'sharpPixels'], ans: 0,
          expVi: 'imageSmoothingEnabled = false dùng nearest-neighbor giúp pixel art sắc cạnh.',
          expEn: 'imageSmoothingEnabled = false enforces nearest-neighbor scaling for crisp pixels.'
        },
        {
          id: 'gd_3', title: 'Delta Time (dt)',
          qVi: 'Vì sao chuyển động game nên nhân với `dt` (delta time)?',
          qEn: 'Why should game movement multiply by `dt` (delta time)?',
          code: 'player.x += speed * dt;',
          opts: ['Giữ tốc độ đồng đều ở mọi FPS (60Hz/144Hz)', 'Tăng độ phân giải ảnh', 'Giảm dung lượng RAM', 'Phát âm thanh lớn hơn'],
          optsEn: ['Keep speed consistent across 60Hz/144Hz', 'Increase screen resolution', 'Reduce RAM usage', 'Make audio louder'],
          ans: 0,
          expVi: 'Nhân với delta time tách tốc độ logic game khỏi tốc độ khung hình phần cứng.',
          expEn: 'Multiplying by delta time decouples game speed from monitor refresh rates.'
        },
        {
          id: 'gd_4', title: 'SwiftUI State',
          qVi: 'Trong SwiftUI, property wrapper nào làm mới giao diện khi giá trị thay đổi?',
          qEn: 'In SwiftUI, which wrapper refreshes the view on value change?',
          code: '____ private var score = 0',
          opts: ['@State', '@Static', '@Final', '@Const'], ans: 0,
          expVi: '@State lưu trạng thái cục bộ trong SwiftUI View và tự re-render khi đổi giá trị.',
          expEn: '@State owns local view state in SwiftUI and re-renders automatically on mutation.'
        },
        {
          id: 'gd_5', title: 'Zero-Allocation Loop',
          qVi: 'Việc tạo hàng nghìn object rác mỗi giây trong game loop dễ gây ra gì?',
          qEn: 'Allocating thousands of objects per second in a game loop causes?',
          code: '// Tip: Reuse particles pool!',
          opts: ['Giật khung hình do Garbage Collector', 'Tăng FPS gấp đôi', 'Đổi màu màn hình', 'Mất kết nối mạng'],
          optsEn: ['Frame stutters from Garbage Collection', 'Doubles the FPS', 'Changes screen colors', 'Drops network connection'],
          ans: 0,
          expVi: 'Object pooling tái sử dụng particle/object giúp tránh GC pause làm khựng khung hình.',
          expEn: 'Object pooling reuses instances to avoid Garbage Collector pauses and frame drops.'
        }
      ]
    },
    {
      id: 'fullstack',
      nameVi: 'Full-Stack Developer', nameEn: 'Full-Stack Developer',
      icons: ['H5', 'JS', 'TS', '⚛️', 'ND', 'DB'],
      color: '#ec4899', shieldColor: '#f43f5e',
      buffDescVi: '+50% Tổng sản lượng toàn Đế Chế • Chứng chỉ: +35% Toàn Đế Chế',
      buffDescEn: '+50% Global Empire Output • Cert: +35% Global',
      activeBuff: { type: 'global', val: 0.50 },
      lessons: [
        {
          id: 'fs_1', title: 'Git Branching',
          qVi: 'Lệnh Git nào tạo và chuyển ngay sang một nhánh mới?',
          qEn: 'Which Git command creates and switches to a new branch?',
          code: 'git ____ -b epic/sprint-2',
          opts: ['checkout', 'commit', 'push', 'clone'], ans: 0,
          expVi: 'git checkout -b (hoặc git switch -c) tạo nhánh mới và chuyển sang đó ngay lập tức.',
          expEn: 'git checkout -b (or git switch -c) creates and switches to a new branch in one step.'
        },
        {
          id: 'fs_2', title: 'TypeScript Safety',
          qVi: 'Lợi ích lớn nhất của TypeScript so với JavaScript thuần là gì?',
          qEn: 'What is the biggest benefit of TypeScript over plain JS?',
          code: 'function add(a: number, b: number): number',
          opts: ['Bắt lỗi kiểu dữ liệu ngay lúc biên dịch', 'Chạy nhanh hơn C++', 'Không cần trình duyệt', 'Tự vẽ CSS'],
          optsEn: ['Catch type bugs at compile time', 'Runs faster than C++', 'Needs no browser', 'Auto-draws CSS'],
          ans: 0,
          expVi: 'Static typing của TypeScript phát hiện sớm lỗi null/type trước khi code chạy production.',
          expEn: 'TypeScript\'s static types catch null and type mismatches before reaching production.'
        },
        {
          id: 'fs_3', title: 'CORS Policy',
          qVi: 'Lỗi CORS thường xuất hiện khi nào?',
          qEn: 'When does a browser CORS error typically happen?',
          code: 'Access-Control-Allow-Origin: *',
          opts: ['Gọi API khác domain/origin mà server chưa cấp phép', 'Viết sai dấu chấm phẩy', 'Hết pin laptop', 'Quên khai báo CSS'],
          optsEn: ['Calling a cross-origin API without server headers', 'Missing a semicolon', 'Low laptop battery', 'Missing CSS link'],
          ans: 0,
          expVi: 'Trình duyệt chặn request khác origin nếu server không trả header Access-Control-Allow-Origin.',
          expEn: 'Browsers block cross-origin responses unless the server sends Access-Control-Allow-Origin.'
        },
        {
          id: 'fs_4', title: 'LocalStorage JSON',
          qVi: 'Hàm nào chuyển object JS thành chuỗi để lưu vào `localStorage`?',
          qEn: 'Which method converts a JS object to a string for `localStorage`?',
          code: 'localStorage.setItem("save", ____(state));',
          opts: ['JSON.parse', 'JSON.stringify', 'Object.toString', 'Array.join'], ans: 1,
          expVi: 'localStorage chỉ lưu chuỗi string, nên cần JSON.stringify khi lưu và JSON.parse khi đọc.',
          expEn: 'localStorage only stores strings—use JSON.stringify to save and JSON.parse to read.'
        },
        {
          id: 'fs_5', title: 'CI/CD Pipeline',
          qVi: 'CI/CD viết tắt của quy trình gì trong phát triển phần mềm?',
          qEn: 'What does CI/CD stand for in software engineering?',
          code: 'push -> test -> build -> deploy',
          opts: ['Continuous Integration / Continuous Delivery', 'Code Input / Code Delete', 'Cloud Index / Core Data', 'Compile Instant / Crash Daily'], ans: 0,
          expVi: 'CI/CD tự động hóa test, build và deploy mỗi lần push code để giảm lỗi thủ công.',
          expEn: 'CI/CD automates testing, building, and deployment on every push to ship safely.'
        }
      ]
    }
  ];

  return { PATHS };
})();
