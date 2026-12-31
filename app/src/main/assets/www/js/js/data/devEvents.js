// Dev Events (Vibe Prompting, 5s PR Review, SEV-1 Outage), 14 Story Chapters,
// Roadmap Milestones & Visual 15-Node Tech Stack Skill Tree
window.VibeCode = window.VibeCode || {};

window.VibeCode.ExtraData = (function () {
  // 1. Vibe Prompting choices (Risk/Reward + Tech Debt tradeoff)
  const VIBE_PROMPTS = [
    {
      id: 'opt_db', risk: 0.25, debt: 14,
      labelVi: '⚡ "Tối ưu truy vấn Database"', labelEn: '⚡ "Optimize Database Queries"',
      descVi: 'Ảo giác 25% • +14% Tech Debt • Trúng: x2.8 sản lượng (45s)',
      descEn: '25% hallucination • +14% Tech Debt • Hit: x2.8 output (45s)',
      mult: 2.8, dur: 45
    },
    {
      id: 'rewrite_rust', risk: 0.38, debt: 22,
      labelVi: '🦀 "Viết lại toàn bộ bằng Rust"', labelEn: '🦀 "Rewrite Everything in Rust"',
      descVi: 'Ảo giác 38% • +22% Tech Debt • Trúng: x3.6 sản lượng (55s)',
      descEn: '38% hallucination • +22% Tech Debt • Hit: x3.6 output (55s)',
      mult: 3.6, dur: 55
    },
    {
      id: 'del_tests', risk: 0.50, debt: 32,
      labelVi: '🔥 "Xóa hết bài test cho CI xanh"', labelEn: '🔥 "Delete All Tests So CI Passes"',
      descVi: 'Ảo giác 50% • +32% Tech Debt • Trúng: x4.5 sản lượng (60s)',
      descEn: '50% hallucination • +32% Tech Debt • Hit: x4.5 output (60s)',
      mult: 4.5, dur: 60
    }
  ];

  // 2. 5-Second Intern PR Review Mini-Game Pool (Approve vs Request Changes)
  const PR_REVIEWS = [
    {
      author: 'intern-bot', branch: 'feat/auth-login',
      code: 'if (password == "123456") {\n  grantAdminAccess(user);\n}',
      shouldApprove: false,
      reasonVi: 'Hardcode mật khẩu "123456" — lỗ hổng bảo mật cực nghiêm trọng!',
      reasonEn: 'Hardcoded password "123456" — critical security vulnerability!'
    },
    {
      author: 'junior-dev', branch: 'fix/infinite-speed',
      code: 'while (true) {\n  fetch("/api/users");\n}',
      shouldApprove: false,
      reasonVi: 'Vòng lặp vô tận gọi API sẽ đánh sập server trong 2 giây!',
      reasonEn: 'Infinite loop hammering the API will DDoS your own server!'
    },
    {
      author: 'senior-bot', branch: 'feat/safe-format',
      code: 'function safeAdd(a, b) {\n  return (Number(a) || 0) + (Number(b) || 0);\n}',
      shouldApprove: true,
      reasonVi: 'Code sạch, an toàn, tránh lỗi NaN — LGTM!',
      reasonEn: 'Clean, defensive, avoids NaN — LGTM!'
    },
    {
      author: 'vibe-ai', branch: 'chore/cleanup',
      code: 'exec("rm -rf / --no-preserve-root");\nconsole.log("Disk freed 100%!");',
      shouldApprove: false,
      reasonVi: 'AI vừa đòi xóa sạch cả hệ điều hành server! Reject ngay!',
      reasonEn: 'AI tried to wipe the entire server OS! Reject immediately!'
    },
    {
      author: 'mid-dev', branch: 'perf/memoize',
      code: 'const cache = new Map();\nexport const getCached = (k, fn) =>\n  cache.has(k) ? cache.get(k) : cache.set(k, fn()).get(k);',
      shouldApprove: true,
      reasonVi: 'Memoize chuẩn chỉ bằng Map, giảm tải CPU — Approve!',
      reasonEn: 'Clean Map memoization reducing CPU load — Approve!'
    },
    {
      author: 'intern-bot', branch: 'feat/sql-search',
      code: 'db.query("SELECT * FROM users WHERE name = \'" + req.query.q + "\'");',
      shouldApprove: false,
      reasonVi: 'Nối chuỗi thẳng vào SQL -> Dính lỗ hổng SQL Injection!',
      reasonEn: 'Raw string concatenation in SQL -> Classic SQL Injection!'
    },
    {
      author: 'lead-ai', branch: 'fix/null-guard',
      code: 'const email = user?.profile?.email ?? "guest@vibecode.dev";',
      shouldApprove: true,
      reasonVi: 'Dùng Optional Chaining & Nullish Coalescing quá mượt — Approve!',
      reasonEn: 'Safe Optional Chaining & Nullish Coalescing — Approve!'
    }
  ];

  // 3. 14 Story Chapters (matching reference screenshot #3 + full arc to Singularity)
  const STORY_CHAPTERS = [
    { id: 1,  reqLines: 0,      title: 'Day 1: The Unpaid Internship',   subVi: 'Họ bảo kinh nghiệm nhận được sẽ rất đáng giá...', subEn: 'They said the experience would be worth it...', rewardCommits: 5 },
    { id: 2,  reqLines: 150,    title: 'The Keyboard Awakens',           subVi: 'Switch cơ đã thay đổi mọi thứ. Và làm cả văn phòng phát điên.', subEn: 'The mechanical switches changed everything. And annoyed everyone.', rewardCommits: 8 },
    { id: 3,  reqLines: 1000,   title: 'The First Pull Request',         subVi: '47 bình luận review. 45 cái sửa dấu cách.', subEn: '47 comments. Most of them about whitespace.', rewardCommits: 12 },
    { id: 4,  reqLines: 5000,   title: 'Your First Hire',                subVi: 'Họ nhìn bạn như thể bạn biết mình đang làm gì. Thực ra là không.', subEn: 'They look at you like you know what you are doing. You do not.', rewardCommits: 15 },
    { id: 5,  reqLines: 25000,  title: 'The Standup That Never Ends',    subVi: 'Hẹn họp nhanh 15 phút. Đã 2 tiếng trôi qua.', subEn: 'It was supposed to be 15 minutes. That was two hours ago.', rewardCoins: 1 },
    { id: 6,  reqLines: 1e5,    title: 'The Pipeline is Broken',         subVi: 'Máy em chạy bình thường mà! Lên CI đỏ lòm. Vẫn ổn thôi.', subEn: 'All tests pass locally. None pass in CI. This is fine.', rewardCoins: 1 },
    { id: 7,  reqLines: 5e5,    title: 'Legacy Code Archaeologist',      subVi: 'Tìm thấy hàm viết năm 2014 ghi: // ĐỪNG XÓA, XÓA LÀ SẬP.', subEn: 'Found a 2014 function: // DO NOT DELETE, NOBODY KNOWS WHY IT WORKS.', rewardCoins: 2 },
    { id: 8,  reqLines: 2.5e6,  title: 'Deploy on Friday 5PM',           subVi: 'Ai đó vừa force-push thẳng lên main trước giờ tan làm.', subEn: 'Someone force-pushed straight to main right before the weekend.', rewardCoins: 2 },
    { id: 9,  reqLines: 1.5e7,  title: 'The Microservice Migration',     subVi: 'Từ 1 cục lỗi đơn giản, nay ta có 47 cục lỗi gọi nhau qua mạng.', subEn: 'Turned 1 monolith bug into 47 distributed network bugs.', rewardCoins: 3 },
    { id: 10, reqLines: 8e7,    title: 'AI Writes AI',                   subVi: 'Hỏi AI cách kiếm tiền, nó viết print("money") — và bằng cách nào đó tiền về thật.', subEn: 'Asked AI to make money. It wrote print("money"). Somehow it worked.', rewardCoins: 3 },
    { id: 11, reqLines: 5e8,    title: 'Cloud Bill Shock',               subVi: 'Hóa đơn Cloud tháng này đủ mua một hòn đảo nghỉ dưỡng.', subEn: 'This month\'s cloud bill could buy a tropical island.', rewardCoins: 4 },
    { id: 12, reqLines: 3e9,    title: 'The Autonomous Startup',         subVi: 'Văn phòng chỉ còn 1 chú Code Bot, 12 cụm GPU và 1 ly cà phê.', subEn: 'Office now consists of 1 Code Bot, 12 GPU racks, and 1 coffee pot.', rewardCoins: 5 },
    { id: 13, reqLines: 2e10,   title: 'AI Overseer',                    subVi: 'Hệ thống bắt đầu tự mở và tự review Pull Request của chính bạn.', subEn: 'The system now opens and reviews your own Pull Requests.', rewardCoins: 8 },
    { id: 14, reqLines: 2e11,   title: 'Singularity Compiled',           subVi: 'Vũ trụ biên dịch thành công: 0 errors, 999+ warnings.', subEn: 'Universe compiled successfully: 0 errors, 999+ warnings.', rewardCoins: 15 }
  ];

  // 4. Roadmap Active Milestones & Minor Releases (matching screenshot #9)
  const MILESTONES = [
    { version: 'v1.0 MVP Launch',       bugsReq: 3,  backlogReq: 2,  linesReq: 2500,   rewardCoins: 4,  autoBonusPct: 10 },
    { version: 'v2.0 Major Update',     bugsReq: 8,  backlogReq: 5,  linesReq: 50000,  rewardCoins: 10, autoBonusPct: 15 },
    { version: 'v3.0 Cloud Scale',      bugsReq: 16, backlogReq: 10, linesReq: 1.5e6,  rewardCoins: 18, autoBonusPct: 20 },
    { version: 'v4.0 AI Neural Core',   bugsReq: 28, backlogReq: 18, linesReq: 5e7,    rewardCoins: 30, autoBonusPct: 25 },
    { version: 'v5.0 Singularity OS',   bugsReq: 45, backlogReq: 30, linesReq: 5e9,    rewardCoins: 50, autoBonusPct: 35 }
  ];

  const MINOR_RELEASES = [
    { id: 'mr_1', ver: 'v1.0.1', kind: 'taps',    goal: 50,  titleVi: 'Gõ 50 lần WRITE_CODE()',     titleEn: 'Tap WRITE_CODE() 50 times',    rewardVi: '+5% Tap Power', rewardEn: '+5% Tap Power', tapBonus: 0.05 },
    { id: 'mr_2', ver: 'v1.0.2', kind: 'bugs',    goal: 5,   titleVi: 'Bắt & sửa 5 Bug trên Log',   titleEn: 'Squash 5 Bugs in Logs',        rewardVi: '+8% Auto Rate', rewardEn: '+8% Auto Rate', autoBonus: 0.08 },
    { id: 'mr_3', ver: 'v1.0.3', kind: 'backlog', goal: 4,   titleVi: 'Ship 4 thẻ Backlog',          titleEn: 'Ship 4 Backlog tickets',       rewardVi: '+8% Tap Power', rewardEn: '+8% Tap Power', tapBonus: 0.08 },
    { id: 'mr_4', ver: 'v1.0.4', kind: 'lessons', goal: 3,   titleVi: 'Hoàn thành 3 bài học Learn',  titleEn: 'Complete 3 Learn lessons',     rewardVi: '+12% Global',   rewardEn: '+12% Global',   globalBonus: 0.12 },
    { id: 'mr_5', ver: 'v1.0.5', kind: 'reviews', goal: 3,   titleVi: 'Review đúng 3 PR của Intern', titleEn: 'Review 3 Intern PRs right',    rewardVi: '+15% Commits',  rewardEn: '+15% Commits',  commitBonus: 0.15 }
  ];

  // 5. Visual 13-Node Tech Stack Skill Tree (Center Spine + Left IDE + Right Infra, matching screenshot #10)
  const SKILL_TREE = [
    // Center Spine (col = 1)
    { id: 'tap_kernel',   col: 1, row: 0, parent: null,          icon: '⚡', baseCost: 1, growth: 1.8, maxLv: 20, name: 'TAP BOOST',       descVi: '+40% sức mạnh Tap/cấp', descEn: '+40% Tap power/lv' },
    { id: 'auto_kernel',  col: 1, row: 2, parent: 'tap_kernel',  icon: '⚙️', baseCost: 1, growth: 1.8, maxLv: 20, name: 'AUTO BOOST',      descVi: '+40% tốc độ Auto/cấp',  descEn: '+40% Auto rate/lv' },
    { id: 'cost_reduce',  col: 1, row: 3, parent: 'auto_kernel', icon: '⬇️', baseCost: 2, growth: 2.0, maxLv: 10, name: 'COST REDUCTION',  descVi: '-5% giá mọi nâng cấp/cấp', descEn: '-5% upgrade costs/lv' },
    { id: 'offline_prod', col: 1, row: 4, parent: 'cost_reduce', icon: '🌙', baseCost: 2, growth: 2.0, maxLv: 10, name: 'OFFLINE PROD',    descVi: '+2h & +10% Offline/cấp', descEn: '+2h & +10% Offline/lv' },
    { id: 'hold_compile', col: 1, row: 5, parent: 'offline_prod',icon: '🎯', baseCost: 3, growth: 2.5, maxLv: 5,  name: 'HOLD COMPILER',   descVi: 'Giữ nút WRITE_CODE() để tự gõ liên tục (+3 tap/s/cấp)', descEn: 'Hold WRITE_CODE() to auto-fire (+3 taps/s/lv)' },

    // Left Branch: IDE & Tap (col = 0)
    { id: 'starter_kb',   col: 0, row: 1, parent: 'tap_kernel',  icon: '⌨️', baseCost: 1, growth: 1.9, maxLv: 10, name: 'MECH KEYBOARD',   descVi: '+25% Tap & +1% Crit/cấp', descEn: '+25% Tap & +1% Crit/lv' },
    { id: 'crit_compiler',col: 0, row: 2, parent: 'starter_kb',  icon: '💥', baseCost: 2, growth: 2.1, maxLv: 10, name: 'CRIT COMPILER',   descVi: '+3% Crit & +0.5x Crit/cấp', descEn: '+3% Crit & +0.5x Crit/lv' },
    { id: 'haptic_suite', col: 0, row: 4, parent: 'crit_compiler',icon: '✨', baseCost: 4, growth: 2.2, maxLv: 8, name: 'HAPTIC SUITE',    descVi: '+60% thưởng Review PR & Quiz/cấp', descEn: '+60% PR Review & Quiz rewards/lv' },
    { id: 'chrono_comp',  col: 0, row: 5, parent: 'haptic_suite',icon: '⏳', baseCost: 6, growth: 2.4, maxLv: 6,  name: 'CHRONO COMPILER', descVi: 'x1.5 sức mạnh Tap toàn cục/cấp', descEn: 'x1.5 global Tap power/lv' },

    // Right Branch: Infra & VibeSystems (col = 2)
    { id: 'intern_acad',  col: 2, row: 1, parent: 'tap_kernel',  icon: '🎓', baseCost: 1, growth: 1.9, maxLv: 10, name: 'INTERN ACADEMY',  descVi: '+30% tốc độ Auto nhóm đầu/cấp', descEn: '+30% Auto rate/lv' },
    { id: 'vibe_overclk', col: 2, row: 2, parent: 'intern_acad', icon: '♾️', baseCost: 2, growth: 2.1, maxLv: 10, name: 'VIBE OVERCLOCK',  descVi: '+45% tốc độ dây chuyền VibeSystems/cấp', descEn: '+45% VibeSystems speed/lv' },
    { id: 'bug_bounty',   col: 2, row: 4, parent: 'vibe_overclk',icon: '🐛', baseCost: 4, growth: 2.2, maxLv: 8,  name: 'BUG BOUNTY',      descVi: '+75% thưởng bắt Bug & SEV-1/cấp', descEn: '+75% Bug & SEV-1 rewards/lv' },
    { id: 'singularity',  col: 2, row: 5, parent: 'bug_bounty',  icon: '🌌', baseCost: 8, growth: 2.5, maxLv: 5,  name: 'SINGULARITY CORE',descVi: 'x1.6 tổng sản lượng toàn Đế Chế/cấp', descEn: 'x1.6 Global Empire Output/lv' }
  ];

  // 6. Shippable Software Products (unlocked via Merge PR Sprints — True Tycoon progression!)
  const PRODUCTS = [
    { id: 'prod_1', sprint: 1, icon: '🌐', usersBase: 1200,      nameVi: 'Landing Page Portfolio', nameEn: 'Dev Portfolio Site',    descVi: 'Trang cá nhân đầu tay lên top Hacker News', descEn: 'Your first portfolio hits #1 on Hacker News' },
    { id: 'prod_2', sprint: 2, icon: '🤖', usersBase: 18500,     nameVi: 'AI Wrapper SaaS',        nameEn: 'AI Wrapper SaaS',       descVi: 'Gói gọn API AI thành ứng dụng thu phí hàng tháng', descEn: 'Clean prompt wrapper generating recurring MRR' },
    { id: 'prod_3', sprint: 3, icon: '🎮', usersBase: 140000,    nameVi: 'Viral Indie Web Game',   nameEn: 'Viral Indie Web Game',  descVi: 'Tựa game 32-bit khiến cả công ty bỏ họp để chơi', descEn: '32-bit browser hit played during every standup' },
    { id: 'prod_4', sprint: 4, icon: '📦', usersBase: 950000,    nameVi: 'Open-Source Framework',  nameEn: 'Open-Source Framework', descVi: '100K GitHub Stars chỉ sau 1 đêm ra mắt', descEn: '100K GitHub Stars overnight' },
    { id: 'prod_5', sprint: 5, icon: '☁️', usersBase: 6500000,   nameVi: 'Edge Cloud PaaS',        nameEn: 'Edge Cloud PaaS',       descVi: 'Deploy toàn cầu trong 50ms, 0 downtime', descEn: 'Global 50ms deploys with zero downtime' },
    { id: 'prod_6', sprint: 6, icon: '🧠', usersBase: 42000000,  nameVi: 'Autonomous Code OS',     nameEn: 'Autonomous Code OS',    descVi: 'Hệ điều hành tự sửa bug cho chính nó', descEn: 'Self-healing operating system written by AI' },
    { id: 'prod_7', sprint: 7, icon: '⚛️', usersBase: 280000000, nameVi: 'Quantum IDE Suite',      nameEn: 'Quantum IDE Suite',     descVi: 'Biên dịch ý nghĩ lập trình viên thành mã máy', descEn: 'Compiles developer thoughts straight to bytecode' },
    { id: 'prod_8', sprint: 8, icon: '🌌', usersBase: 2000000000,nameVi: 'Singularity Cloud',      nameEn: 'Singularity Cloud',     descVi: 'Hạ tầng số hóa của toàn nhân loại', descEn: 'Planetary-scale compute fabric' }
  ];

  // 7. Selectable Sprint Contracts (chosen when Merging a PR to diversify runs!)
  const SPRINT_CONTRACTS = [
    {
      id: 'balanced', icon: '⚖️',
      nameVi: 'Standard Sprint', nameEn: 'Standard Sprint',
      descVi: 'Cân bằng hoàn toàn: 1.0x Auto, 1.0x Tap, Tech Debt bình thường.',
      descEn: 'Balanced run: 1.0x Auto, 1.0x Tap, normal Tech Debt.',
      autoMult: 1.0, tapMult: 1.0, vibeMult: 1.0, debtMult: 1.0, bugMult: 1.0, coinBonus: 1.0
    },
    {
      id: 'ai_crunch', icon: '⚡',
      nameVi: 'AI Overclock Contract', nameEn: 'AI Overclock Contract',
      descVi: 'x1.45 VibeSystems & +25% Tech Coins khi Merge, nhưng Tech Debt tăng nhanh +40%.',
      descEn: 'x1.45 VibeSystems & +25% Merge Tech Coins, but +40% faster Tech Debt.',
      autoMult: 1.0, tapMult: 1.0, vibeMult: 1.45, debtMult: 1.4, bugMult: 1.0, coinBonus: 1.25
    },
    {
      id: 'bug_hunter', icon: '🐛',
      nameVi: 'Legacy Bug Bounty', nameEn: 'Legacy Bug Bounty',
      descVi: 'x1.8 thưởng Bug & Commits +20% Tech Coins khi Merge, nhưng Auto giảm 15%.',
      descEn: 'x1.8 Bug & Commit rewards +20% Merge Tech Coins, but -15% Auto rate.',
      autoMult: 0.85, tapMult: 1.15, vibeMult: 1.0, debtMult: 0.85, bugMult: 1.8, coinBonus: 1.20
    }
  ];

  // 8. Spot-the-Bug Diff Challenges (click the exact buggy line in real code!)
  const CODE_BUG_DIFFS = [
    {
      author: 'junior-dev', file: 'auth/login.js',
      lines: [
        'function checkAdmin(user) {',
        '  if (!user) return false;',
        '  if (user.role = "admin") return true;',
        '  return false;',
        '}'
      ],
      bugLine: 2,
      fixedLine: '  if (user.role === "admin") return true;',
      reasonVi: 'Dòng 3 dùng dấu gán "=" thay vì so sánh "===" — ai cũng thành Admin!',
      reasonEn: 'Line 3 uses assignment "=" instead of "===" — grants Admin to everyone!'
    },
    {
      author: 'vibe-ai', file: 'api/fetchUser.js',
      lines: [
        'async function loadProfile(id) {',
        '  const res = fetch("/api/users/" + id);',
        '  const data = await res.json();',
        '  return data.name;',
        '}'
      ],
      bugLine: 1,
      fixedLine: '  const res = await fetch("/api/users/" + id);',
      reasonVi: 'Dòng 2 thiếu "await" trước fetch() → res là Promise nên gọi res.json() sẽ crash!',
      reasonEn: 'Line 2 misses "await" before fetch() — calling res.json() on a Promise crashes!'
    },
    {
      author: 'intern-bot', file: 'utils/sum.js',
      lines: [
        'function sumScores(arr) {',
        '  let total = 0;',
        '  for (let i = 0; i <= arr.length; i++) {',
        '    total += arr[i];',
        '  }',
        '  return total;',
        '}'
      ],
      bugLine: 2,
      fixedLine: '  for (let i = 0; i < arr.length; i++) {',
      reasonVi: 'Dòng 3 lỗi Off-by-one: i <= arr.length sẽ cộng thêm undefined thành NaN!',
      reasonEn: 'Line 3 Off-by-one bug: i <= arr.length reads undefined and produces NaN!'
    },
    {
      author: 'junior-dev', file: 'db/search.js',
      lines: [
        'app.get("/search", async (req, res) => {',
        '  const q = req.query.q || "";',
        '  const sql = `SELECT * FROM items WHERE name = \'${q}\'`;',
        '  const rows = await db.execute(sql);',
        '  res.json(rows);',
        '});'
      ],
      bugLine: 2,
      fixedLine: '  const rows = await db.execute("SELECT * FROM items WHERE name = ?", [q]);',
      reasonVi: 'Dòng 3 nối chuỗi trực tiếp vào SQL → dính lỗ hổng SQL Injection!',
      reasonEn: 'Line 3 interpolates user input directly into SQL — classic SQL Injection!'
    },
    {
      author: 'vibe-ai', file: 'components/Timer.jsx',
      lines: [
        'function useTicker(onTick) {',
        '  useEffect(() => {',
        '    setInterval(onTick, 1000);',
        '  }, []);',
        '}'
      ],
      bugLine: 2,
      fixedLine: '    const id = setInterval(onTick, 1000); return () => clearInterval(id);',
      reasonVi: 'Dòng 3 tạo setInterval mà không cleanup (clearInterval) → rò rỉ bộ nhớ!',
      reasonEn: 'Line 3 starts setInterval without a cleanup return — causes a memory leak!'
    },
    {
      author: 'intern-bot', file: 'billing/discount.py',
      lines: [
        'def apply_discount(price, pct):',
        '    if pct < 0 or pct > 100:',
        '        raise ValueError("Invalid")',
        '    final = price * (1 - pct / 100)',
        '    print(final)'
      ],
      bugLine: 4,
      fixedLine: '    return final',
      reasonVi: 'Dòng 5 chỉ print(final) mà quên "return final" → hàm luôn trả về None!',
      reasonEn: 'Line 5 prints instead of returning final — function always returns None!'
    },
    {
      author: 'mid-dev', file: 'cache/clone.js',
      lines: [
        'function addTax(order) {',
        '  const copy = order;',
        '  copy.total = order.total * 1.1;',
        '  return copy;',
        '}'
      ],
      bugLine: 1,
      fixedLine: '  const copy = { ...order };',
      reasonVi: 'Dòng 2 gán tham chiếu trực tiếp làm biến đổi (mutate) object gốc ngoài ý muốn!',
      reasonEn: 'Line 2 copies by reference, mutating the original order object unexpectedly!'
    },
    {
      author: 'vibe-ai', file: 'server/retry.js',
      lines: [
        'async function retryFetch(url) {',
        '  while (true) {',
        '    const r = await fetch(url);',
        '    if (r.ok) return r;',
        '  }',
        '}'
      ],
      bugLine: 1,
      fixedLine: '  for (let tries = 0; tries < 3; tries++) {',
      reasonVi: 'Dòng 2 lặp while (true) không giới hạn số lần thử → tự DDoS khi API lỗi!',
      reasonEn: 'Line 2 unbounded while (true) loop retries forever — self-DDoS on failure!'
    }
  ];

  return {
    VIBE_PROMPTS,
    PR_REVIEWS,
    STORY_CHAPTERS,
    MILESTONES,
    MINOR_RELEASES,
    SKILL_TREE,
    PRODUCTS,
    SPRINT_CONTRACTS,
    CODE_BUG_DIFFS
  };
})();
