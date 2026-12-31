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

  // 2. Tiered Intern/Senior/Architect PR Review Mini-Game Pool (Approve vs Request Changes)
  const PR_REVIEWS = [
    {
      tier: 1, author: 'intern-bot', branch: 'feat/auth-login',
      code: 'if (password == "123456") {\n  grantAdminAccess(user);\n}',
      shouldApprove: false,
      reasonVi: 'Hardcode mật khẩu "123456" — lỗ hổng bảo mật cực nghiêm trọng!',
      reasonEn: 'Hardcoded password "123456" — critical security vulnerability!'
    },
    {
      tier: 1, author: 'junior-dev', branch: 'fix/infinite-speed',
      code: 'while (true) {\n  fetch("/api/users");\n}',
      shouldApprove: false,
      reasonVi: 'Vòng lặp vô tận gọi API sẽ đánh sập server trong 2 giây!',
      reasonEn: 'Infinite loop hammering the API will DDoS your own server!'
    },
    {
      tier: 1, author: 'senior-bot', branch: 'feat/safe-format',
      code: 'function safeAdd(a, b) {\n  return (Number(a) || 0) + (Number(b) || 0);\n}',
      shouldApprove: true,
      reasonVi: 'Code sạch, an toàn, tránh lỗi NaN — LGTM!',
      reasonEn: 'Clean, defensive, avoids NaN — LGTM!'
    },
    {
      tier: 1, author: 'vibe-ai', branch: 'chore/cleanup',
      code: 'exec("rm -rf / --no-preserve-root");\nconsole.log("Disk freed 100%!");',
      shouldApprove: false,
      reasonVi: 'AI vừa đòi xóa sạch cả hệ điều hành server! Reject ngay!',
      reasonEn: 'AI tried to wipe the entire server OS! Reject immediately!'
    },
    {
      tier: 2, author: 'mid-dev', branch: 'perf/memoize',
      code: 'const cache = new Map();\nexport const getCached = (k, fn) =>\n  cache.has(k) ? cache.get(k) : cache.set(k, fn()).get(k);',
      shouldApprove: true,
      reasonVi: 'Memoize chuẩn chỉ bằng Map, giảm tải CPU — Approve!',
      reasonEn: 'Clean Map memoization reducing CPU load — Approve!'
    },
    {
      tier: 2, author: 'intern-bot', branch: 'feat/sql-search',
      code: 'db.query("SELECT * FROM users WHERE name = \'" + req.query.q + "\'");',
      shouldApprove: false,
      reasonVi: 'Nối chuỗi thẳng vào SQL -> Dính lỗ hổng SQL Injection!',
      reasonEn: 'Raw string concatenation in SQL -> Classic SQL Injection!'
    },
    {
      tier: 2, author: 'lead-ai', branch: 'fix/null-guard',
      code: 'const email = user?.profile?.email ?? "guest@vibecode.dev";',
      shouldApprove: true,
      reasonVi: 'Dùng Optional Chaining & Nullish Coalescing quá mượt — Approve!',
      reasonEn: 'Safe Optional Chaining & Nullish Coalescing — Approve!'
    },
    {
      tier: 2, author: 'junior-dev', branch: 'chore/debug-auth',
      code: 'logger.info("Login request", {\n  userId: req.user.id,\n  jwt: req.headers.authorization\n});',
      shouldApprove: false,
      reasonVi: 'Ghi thẳng JWT Authorization token vào log Production — lộ phiên đăng nhập!',
      reasonEn: 'Logging raw JWT Authorization headers in Production leaks active sessions!'
    },
    {
      tier: 2, author: 'senior-dev', branch: 'perf/parallel-io',
      code: 'const [profile, perms] = await Promise.all([\n  fetchProfile(id),\n  fetchPermissions(id)\n]);',
      shouldApprove: true,
      reasonVi: 'Chạy song song 2 I/O độc lập bằng Promise.all giúp giảm 50% latency — LGTM!',
      reasonEn: 'Parallelizing independent I/O with Promise.all cuts latency in half — LGTM!'
    },
    {
      tier: 3, author: 'staff-bot', branch: 'feat/stripe-charge',
      code: 'await stripe.charges.create(\n  { amount, currency: "usd" },\n  { idempotencyKey: order.id }\n);',
      shouldApprove: true,
      reasonVi: 'Truyền Idempotency-Key chống trừ tiền 2 lần khi mạng retry — chuẩn Production!',
      reasonEn: 'Using an Idempotency-Key prevents duplicate charges on network retries — solid!'
    },
    {
      tier: 3, author: 'vibe-ai', branch: 'feat/export-all',
      code: 'app.get("/export", async (req, res) => {\n  const all = await db.query("SELECT * FROM events"); // 50M rows\n  res.json(all);\n});',
      shouldApprove: false,
      reasonVi: 'Query không phân trang/stream trên bảng 50 triệu dòng sẽ gây OOM sập server!',
      reasonEn: 'Unbounded SELECT * on a 50M-row table without streaming/pagination causes instant OOM!'
    },
    {
      tier: 3, author: 'mid-dev', branch: 'feat/webhook',
      code: 'app.post("/webhook/pay", (req, res) => {\n  if (req.body.paid) unlockPro(req.body.userId);\n  res.sendStatus(200);\n});',
      shouldApprove: false,
      reasonVi: 'Không xác thực chữ ký HMAC webhook — bất kỳ ai cũng giả mạo gói Pro được!',
      reasonEn: 'Missing HMAC webhook signature verification — anyone can spoof paid Pro upgrades!'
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
    { id: 'offline_prod', col: 1, row: 4, parent: 'cost_reduce', icon: '🌙', baseCost: 2, growth: 2.0, maxLv: 10, name: 'OFFLINE PROD',    descVi: '+4h (tối đa 48h) & +7.5% Offline/cấp', descEn: '+4h (max 48h) & +7.5% Offline/lv' },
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

  // 8. Tiered & Language-Aware Spot-the-Bug Diff Challenges (Tier 1: Junior, Tier 2: Senior, Tier 3: Architect)
  const CODE_BUG_DIFFS = [
    {
      tier: 1, langs: ['javascript', 'nodejs', 'express'], author: 'junior-dev', file: 'auth/login.js',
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
      tier: 1, langs: ['javascript', 'typescript', 'react'], author: 'vibe-ai', file: 'api/fetchUser.js',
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
      tier: 1, langs: ['javascript', 'gamedev', 'csharp'], author: 'intern-bot', file: 'utils/sum.js',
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
      tier: 1, langs: ['python', 'learnai'], author: 'intern-bot', file: 'billing/discount.py',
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
      tier: 1, langs: ['html', 'css'], author: 'intern-bot', file: 'styles/modal.css',
      lines: [
        '.modal-overlay {',
        '  position: fixed;',
        '  inset: 0;',
        '  z-index: -1;',
        '  background: rgba(0, 0, 0, 0.7);',
        '}'
      ],
      bugLine: 3,
      fixedLine: '  z-index: 100;',
      reasonVi: 'Dòng 4 đặt z-index: -1 khiến modal bị chìm hẳn ra sau nền trang!',
      reasonEn: 'Line 4 sets z-index: -1, pushing the modal behind the entire page!'
    },
    {
      tier: 1, langs: ['sql'], author: 'junior-dev', file: 'db/cleanup.sql',
      lines: [
        '-- Remove inactive test accounts',
        'BEGIN TRANSACTION;',
        'DELETE FROM users;',
        'COMMIT;'
      ],
      bugLine: 2,
      fixedLine: 'DELETE FROM users WHERE is_test = 1 AND active = 0;',
      reasonVi: 'Dòng 3 chạy DELETE FROM users thiếu mệnh đề WHERE — bay sạch toàn bộ người dùng Production!',
      reasonEn: 'Line 3 runs DELETE FROM users with no WHERE clause — wipes every user in Production!'
    },
    {
      tier: 2, langs: ['sql', 'nodejs', 'express'], author: 'junior-dev', file: 'db/search.js',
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
      tier: 2, langs: ['react', 'javascript', 'typescript'], author: 'vibe-ai', file: 'components/Timer.jsx',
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
      tier: 2, langs: ['typescript'], author: 'mid-dev', file: 'core/parse.ts',
      lines: [
        'function getUserEmail(payload: any): string {',
        '  const data = JSON.parse(payload);',
        '  return data.user.email.toLowerCase();',
        '}'
      ],
      bugLine: 2,
      fixedLine: '  return (data?.user?.email ?? "").toLowerCase();',
      reasonVi: 'Dòng 3 truy cập sâu data.user.email không kiểm tra null/optional chaining — nổ TypeError ngay khi thiếu trường!',
      reasonEn: 'Line 3 accesses nested data.user.email without optional chaining — throws TypeError on missing fields!'
    },
    {
      tier: 2, langs: ['java'], author: 'mid-dev', file: 'auth/TokenCheck.java',
      lines: [
        'boolean isValidRole(String role) {',
        '  if (role == null) return false;',
        '  return role == "ADMIN";',
        '}'
      ],
      bugLine: 2,
      fixedLine: '  return "ADMIN".equals(role);',
      reasonVi: 'Dòng 3 so sánh String trong Java bằng "==" (so địa chỉ bộ nhớ) thay vì .equals()!',
      reasonEn: 'Line 3 compares Java Strings with "==" (reference equality) instead of .equals()!'
    },
    {
      tier: 2, langs: ['swift'], author: 'mid-dev', file: 'ios/ProfileView.swift',
      lines: [
        'func loadAvatar(urlStr: String) -> URL {',
        '  let trimmed = urlStr.trimmingCharacters(in: .whitespaces)',
        '  return URL(string: trimmed)!',
        '}'
      ],
      bugLine: 2,
      fixedLine: '  return URL(string: trimmed) ?? defaultAvatarURL',
      reasonVi: 'Dòng 3 dùng force-unwrap "!" trên URL(string:) — chuỗi URL lỗi sẽ crash app iOS ngay lập tức!',
      reasonEn: 'Line 3 force-unwraps URL(string:) with "!" — malformed input crashes the iOS app!'
    },
    {
      tier: 2, langs: ['cpp', 'gamedev'], author: 'mid-dev', file: 'engine/buffer.cpp',
      lines: [
        'int* makeBuffer(int n) {',
        '  int buf[64];',
        '  buf[0] = n;',
        '  return buf;',
        '}'
      ],
      bugLine: 3,
      fixedLine: '  return new int[64]{n}; // or std::vector<int>',
      reasonVi: 'Dòng 4 trả về con trỏ tới mảng stack cục bộ (dangling pointer) → Undefined Behavior ngay khi thoát hàm!',
      reasonEn: 'Line 4 returns a pointer to a local stack array (dangling pointer) — instant Undefined Behavior!'
    },
    {
      tier: 2, langs: ['javascript', 'typescript'], author: 'mid-dev', file: 'cache/clone.js',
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
      tier: 2, langs: ['nodejs', 'sql', 'python'], author: 'mid-dev', file: 'orders/list.js',
      lines: [
        'async function enrichOrders(orders) {',
        '  for (const o of orders) {',
        '    o.user = await db.findUserById(o.userId);',
        '  }',
        '  return orders;',
        '}'
      ],
      bugLine: 2,
      fixedLine: '  const users = await db.findUsersByIds(orders.map(o => o.userId)); // batch!',
      reasonVi: 'Dòng 3 dính lỗi kinh điển N+1 Query — 1,000 đơn hàng bắn 1,000 truy vấn DB tuần tự!',
      reasonEn: 'Line 3 causes a classic N+1 Query problem — 1,000 orders fire 1,000 sequential DB queries!'
    },
    {
      tier: 2, langs: ['javascript', 'nodejs', 'vibecoding'], author: 'vibe-ai', file: 'server/retry.js',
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
    },
    {
      tier: 3, langs: ['sql', 'nodejs', 'java', 'csharp'], author: 'senior-ai', file: 'payments/withdraw.js',
      lines: [
        'async function withdraw(userId, amount) {',
        '  const bal = await db.getBalance(userId);',
        '  if (bal < amount) throw new Error("Low");',
        '  await db.setBalance(userId, bal - amount);',
        '}'
      ],
      bugLine: 3,
      fixedLine: '  await db.query("UPDATE wallets SET bal = bal - ? WHERE id = ? AND bal >= ?", [amount, userId, amount]);',
      reasonVi: 'Dòng 4 dính Race Condition (Double-Spend): 2 request song song đều vượt qua check rồi rút gấp đôi tiền!',
      reasonEn: 'Line 4 has a Race Condition (Double-Spend): concurrent requests pass the check and overdraw!'
    },
    {
      tier: 3, langs: ['nodejs', 'express', 'typescript'], author: 'staff-bot', file: 'server/hash.js',
      lines: [
        'app.post("/signup", (req, res) => {',
        '  const salt = crypto.randomBytes(16).toString("hex");',
        '  const hash = crypto.pbkdf2Sync(req.body.pw, salt, 600000, 64, "sha512");',
        '  res.json({ ok: true, hash: hash.toString("hex") });',
        '});'
      ],
      bugLine: 2,
      fixedLine: '  const hash = await pbkdf2Async(req.body.pw, salt, 600000, 64, "sha512");',
      reasonVi: 'Dòng 3 dùng pbkdf2Sync chặn đứng Node.js Event Loop — toàn bộ user khác bị treo!',
      reasonEn: 'Line 3 calls synchronous pbkdf2Sync, blocking the Node.js Event Loop for all concurrent users!'
    },
    {
      tier: 3, langs: ['nodejs', 'python', 'cpp', 'vibecoding'], author: 'vibe-ai', file: 'cache/hotKey.js',
      lines: [
        'async function getHotConfig() {',
        '  let val = await redis.get("home_cfg");',
        '  if (!val) { val = await db.heavyQuery(); await redis.set("home_cfg", val, "EX", 60); }',
        '  return val;',
        '}'
      ],
      bugLine: 2,
      fixedLine: '  if (!val) val = await singleFlight("home_cfg", () => db.heavyQuery());',
      reasonVi: 'Dòng 3 gây Cache Stampede: khi key hết hạn, 10,000 request đồng loạt đập thẳng vào DB!',
      reasonEn: 'Line 3 triggers a Cache Stampede: on key expiry, thousands of requests slam the DB simultaneously!'
    },
    {
      tier: 2, langs: ['react', 'javascript', 'typescript'], author: 'vibe-ai', file: 'components/Counter.jsx',
      lines: [
        'function AutoCounter() {',
        '  const [count, setCount] = useState(0);',
        '  useEffect(() => {',
        '    const id = setInterval(() => setCount(count + 1), 1000);',
        '    return () => clearInterval(id);',
        '  }, []);',
        '}'
      ],
      bugLine: 3,
      fixedLine: '    const id = setInterval(() => setCount(c => c + 1), 1000);',
      reasonVi: 'Dòng 4 dính Stale Closure trong React: count mãi bị kẹt ở 0 nên bộ đếm dừng cứng ở 1!',
      reasonEn: 'Line 4 has a React Stale Closure: count stays 0 inside the effect, freezing the counter at 1!'
    },
    {
      tier: 2, langs: ['javascript', 'typescript', 'python'], author: 'junior-dev', file: 'billing/checkout.js',
      lines: [
        'function canBuyBundle(wallet, a, b) {',
        '  const total = a + b; // 0.1 + 0.2',
        '  if (total === wallet) return true;',
        '  return wallet > total;',
        '}'
      ],
      bugLine: 2,
      fixedLine: '  if (Math.round(total * 100) <= Math.round(wallet * 100)) return true;',
      reasonVi: 'Dòng 3 so sánh === trực tiếp tiền tệ bằng số thực float (0.1 + 0.2 = 0.30000000000000004) — luôn lưu tiền bằng số nguyên cents!',
      reasonEn: 'Line 3 compares floating-point money directly with === (0.1 + 0.2 !== 0.3) — always compute money in integer cents!'
    },
    {
      tier: 3, langs: ['nodejs', 'express', 'typescript'], author: 'vibe-ai', file: 'auth/jwtGuard.js',
      lines: [
        'function requireAdmin(req, res, next) {',
        '  const token = req.headers.authorization?.split(" ")[1];',
        '  const payload = jwt.decode(token);',
        '  if (payload?.role === "admin") return next();',
        '  res.sendStatus(403);',
        '}'
      ],
      bugLine: 2,
      fixedLine: '  const payload = jwt.verify(token, process.env.JWT_SECRET);',
      reasonVi: 'Dòng 3 dùng jwt.decode() chỉ giải mã Base64 mà KHÔNG kiểm tra chữ ký — hacker tự tạo JWT admin trong 3 giây!',
      reasonEn: 'Line 3 calls jwt.decode() without verifying the signature — attackers can forge any admin JWT!'
    },
    {
      tier: 3, langs: ['sql', 'nodejs', 'python'], author: 'mid-dev', file: 'payments/transfer.sql',
      lines: [
        '-- Transfer $500 from A to B',
        'UPDATE accounts SET bal = bal - 500 WHERE id = 1;',
        '-- Server crashes right here!',
        'UPDATE accounts SET bal = bal + 500 WHERE id = 2;'
      ],
      bugLine: 1,
      fixedLine: 'BEGIN; UPDATE accounts SET bal = bal - 500 WHERE id = 1 AND bal >= 500; ... COMMIT;',
      reasonVi: 'Dòng 2 chạy UPDATE ngoài Transaction (BEGIN/COMMIT) — nếu server sập giữa chừng thì tiền bốc hơi khỏi hệ thống!',
      reasonEn: 'Line 2 mutates balances outside a DB Transaction (BEGIN/COMMIT) — a mid-flight crash permanently destroys money!'
    },
    {
      tier: 3, langs: ['typescript', 'javascript', 'nodejs'], author: 'vibe-ai', file: 'utils/validate.ts',
      lines: [
        'export function isValidSlug(input: string): boolean {',
        '  const re = /^([a-z0-9]+)+$/;',
        '  return re.test(input);',
        '}'
      ],
      bugLine: 1,
      fixedLine: '  const re = /^[a-z0-9]+$/;',
      reasonVi: 'Dòng 2 chứa nested quantifier ([a-z0-9]+)+ gây lỗi ReDoS (Catastrophic Backtracking) — 1 chuỗi 35 ký tự làm treo 100% CPU!',
      reasonEn: 'Line 2 has a nested quantifier ([a-z0-9]+)+ causing ReDoS — a 35-char crafted input freezes 100% CPU!'
    },
    {
      tier: 3, langs: ['java', 'csharp', 'cpp'], author: 'senior-dev', file: 'core/Transfer.java',
      lines: [
        'void transfer(Account from, Account to, long amt) {',
        '  synchronized (from) {',
        '    synchronized (to) { from.bal -= amt; to.bal += amt; }',
        '  }',
        '}'
      ],
      bugLine: 1,
      fixedLine: '  Account first = from.id < to.id ? from : to; // strict lock order!',
      reasonVi: 'Dòng 2 khóa theo thứ tự tham số động (from → to): 2 luồng chuyển ngược chiều A↔B sẽ gây Deadlock treo chết hệ thống!',
      reasonEn: 'Line 2 acquires locks in dynamic argument order: concurrent A→B and B→A transfers trigger a classic Deadlock!'
    }
  ];

  // 9. 12 Dev-Life Achievements (+2% permanent Global each + displayed on Dev Empire PNG Card!)
  const ACHIEVEMENTS = [
    { id: 'first_bug',       icon: '🐛', nameVi: 'First Blood',         nameEn: 'First Blood',         descVi: 'Diệt Bug đỏ đầu tiên trên System Logs',    descEn: 'Squash your first red Bug on System Logs',      check: (s) => (s.stats.bugsFixed || 0) >= 1 },
    { id: 'friday_survivor', icon: '🚨', nameVi: 'Sống Sót Thứ 6 17h',  nameEn: 'Friday 5PM Survivor', descVi: 'Ứng cứu thành công 5 sự cố SEV-1',         descEn: 'Resolve 5 SEV-1 production outages',            check: (s) => (s.stats.sev1Saved || 0) >= 5 },
    { id: 'clean_purist',    icon: '✨', nameVi: 'Clean Code Purist',   nameEn: 'Clean Code Purist',   descVi: 'Merge Pull Request khi Tech Debt = 0%',    descEn: 'Merge a Pull Request with 0% Tech Debt',        check: (s) => (s.stats.cleanMerges || 0) >= 1 },
    { id: 'speed_typist',    icon: '⌨️', nameVi: 'Phím Cơ Thần Tốc',    nameEn: 'Speed Typist',        descVi: 'Đạt 60+ WPM ở chế độ Real Typing',         descEn: 'Reach 60+ WPM in Real Typing Mode',             check: (s) => (s.stats.bestWpm || 0) >= 60 },
    { id: 'polyglot',        icon: '🌐', nameVi: 'Polyglot Dev',        nameEn: 'Polyglot Dev',        descVi: 'Ship Ticket khớp 5 ngôn ngữ khác nhau',    descEn: 'Ship Backlog tickets matching 5 languages',     check: (s) => Object.keys((s.stats && s.stats.matchedLangs) || {}).length >= 5 },
    { id: 'deep_worker',     icon: '🍅', nameVi: 'Deep Worker',         nameEn: 'Deep Worker',         descVi: 'Hoàn thành 3 phiên Pomodoro Focus',        descEn: 'Complete 3 Pomodoro Focus sessions',            check: (s) => (s.stats.pomodoroDone || 0) >= 3 },
    { id: 'code_reviewer',   icon: '👀', nameVi: 'Mắt Diều Hâu',        nameEn: 'Eagle Eye Reviewer',  descVi: 'Duyệt chuẩn 10 lần Review PR / Bug Diff',  descEn: 'Pass 10 PR Reviews or Spot-the-Bug diffs',      check: (s) => (s.stats.reviewsPassed || 0) >= 10 },
    { id: 'ship_it',         icon: '🚀', nameVi: 'Ship It!',            nameEn: 'Ship It!',            descVi: 'Ra mắt 3 Sản phẩm phần mềm (Merge PR)',    descEn: 'Ship 3 Software Products via Merge PR',         check: (s) => (s.shippedProducts || []).length >= 3 },
    { id: 'scholar',         icon: '🎓', nameVi: 'Học Giả Công Nghệ',   nameEn: 'Tech Scholar',        descVi: 'Đạt 2 Chứng Chỉ nghề nghiệp tại Learn',    descEn: 'Earn 2 Career Certificates in Learn',           check: (s) => Object.keys(s.certificates || {}).length >= 2 },
    { id: 'breakthrough',    icon: '⚡', nameVi: 'Đột Phá Senior',      nameEn: 'Senior Breakthrough', descVi: 'Chạm mốc Chuyển Cấp 3 (Lv.30+)',           descEn: 'Reach Ascension 3 (Lv.30+)',                    check: (s) => (s.ascension || 0) >= 3 },
    { id: 'clean_compile',   icon: '▶',  nameVi: 'Zero Warnings',       nameEn: 'Zero Warnings',       descVi: 'Chạy biên dịch thành công 5 file code',    descEn: 'Run 5 completed code files cleanly',            check: (s) => (s.stats.filesRun || 0) >= 5 },
    { id: 'millionaire',     icon: '💎', nameVi: 'CLB 1 Triệu Dòng',    nameEn: '1M LOC Club',         descVi: 'Viết tổng cộng 1,000,000 Lines of Code',   descEn: 'Write 1,000,000 total Lines of Code',           check: (s) => (s.totalLines || 0) >= 1e6 }
  ];

  // 10. 10-Second Output Predictor Mini-Game (Classic JS/Python Dev Gotchas!)
  const OUTPUT_PREDICTORS = [
    {
      tier: 1, lang: 'JavaScript', code: 'console.log("1" + 2 + 3);',
      opts: ['"123"', '"15"', '6', 'NaN'], ans: 0,
      expVi: 'Cộng từ trái sang phải: "1" + 2 thành chuỗi "12", rồi + 3 thành "123"!',
      expEn: 'Evaluated left-to-right: "1" + 2 becomes string "12", then + 3 gives "123"!'
    },
    {
      tier: 1, lang: 'JavaScript', code: 'console.log(1 + 2 + "3");',
      opts: ['"123"', '"33"', '6', 'TypeError'], ans: 1,
      expVi: '1 + 2 cộng số trước ra 3, sau đó mới nối với chuỗi "3" thành "33"!',
      expEn: '1 + 2 adds numerically to 3 first, then concatenates with "3" to make "33"!'
    },
    {
      tier: 1, lang: 'JavaScript', code: 'console.log(typeof null);',
      opts: ['"null"', '"undefined"', '"object"', '"boolean"'], ans: 2,
      expVi: 'Lỗi lịch sử từ năm 1995 của JavaScript: typeof null luôn trả về "object"!',
      expEn: 'A famous 1995 JavaScript quirk kept for compatibility: typeof null === "object"!'
    },
    {
      tier: 1, lang: 'Python', code: 'print([1, 2] * 2)',
      opts: ['[2, 4]', '[1, 2, 1, 2]', '[1, 2, 2]', 'TypeError'], ans: 1,
      expVi: 'Trong Python, nhân list với số nguyên n sẽ lặp lại list đó n lần!',
      expEn: 'In Python, multiplying a list by n repeats its elements n times!'
    },
    {
      tier: 1, lang: 'JavaScript', code: 'console.log(Boolean("false"));',
      opts: ['false', 'true', 'undefined', 'SyntaxError'], ans: 1,
      expVi: 'Mọi chuỗi khác rỗng trong JS (kể cả "false" hay "0") đều là truthy (true)!',
      expEn: 'Any non-empty string in JS (even "false") is truthy!'
    },
    {
      tier: 2, lang: 'JavaScript', code: 'console.log([1, 2, 10].sort());',
      opts: ['[1, 2, 10]', '[1, 10, 2]', '[10, 2, 1]', 'Error'], ans: 1,
      expVi: 'sort() mặc định sắp xếp theo thứ tự bảng chữ cái ("10" đứng trước "2") — nhớ truyền (a,b)=>a-b!',
      expEn: 'Default .sort() compares strings alphabetically ("10" comes before "2") — pass (a,b)=>a-b!'
    },
    {
      tier: 2, lang: 'JavaScript', code: 'console.log(0.1 + 0.2 === 0.3);',
      opts: ['true', 'false', 'NaN', '0.3'], ans: 1,
      expVi: 'Số thực dấu phẩy động IEEE 754: 0.1 + 0.2 = 0.30000000000000004 !== 0.3!',
      expEn: 'IEEE 754 floating point: 0.1 + 0.2 equals 0.30000000000000004, not 0.3!'
    },
    {
      tier: 2, lang: 'JavaScript', code: 'const a = { x: 1 };\nconst b = a; b.x = 9;\nconsole.log(a.x);',
      opts: ['1', '9', 'undefined', 'Error'], ans: 1,
      expVi: 'Object gán theo tham chiếu (reference): sửa b.x cũng sửa luôn a.x!',
      expEn: 'Objects are assigned by reference: mutating b.x mutates a.x too!'
    },
    {
      tier: 2, lang: 'Python', code: 'print(bool("0"))',
      opts: ['False', 'True', '0', 'None'], ans: 1,
      expVi: 'Trong Python, chuỗi "0" có độ dài 1 (khác rỗng) nên bool("0") là True!',
      expEn: 'In Python, "0" is a non-empty string, so bool("0") evaluates to True!'
    },
    {
      tier: 3, lang: 'JavaScript', code: 'console.log(NaN === NaN);',
      opts: ['true', 'false', 'NaN', 'TypeError'], ans: 1,
      expVi: 'Theo chuẩn IEEE 754, NaN là giá trị duy nhất không bằng chính nó — hãy dùng Number.isNaN()!',
      expEn: 'By IEEE 754 spec, NaN is the only value not equal to itself — use Number.isNaN()!'
    },
    {
      tier: 3, lang: 'JavaScript', code: 'Promise.resolve(2).then(x => console.log(x));\nconsole.log(1);',
      opts: ['2 rồi 1', '1 rồi 2', 'Chỉ in 1', 'undefined'], ans: 1,
      expVi: 'Code đồng bộ console.log(1) chạy trước, Microtask (.then) chạy ngay sau khi Call Stack trống!',
      expEn: 'Synchronous console.log(1) runs first; the Promise microtask executes right after!'
    },
    {
      tier: 3, lang: 'JavaScript', code: 'console.log([] == ![]);',
      opts: ['false', 'true', 'TypeError', 'NaN'], ans: 1,
      expVi: 'Cú lừa ép kiểu kinh điển của JS: ![] là false (0), [] ép sang chuỗi "" (0) → 0 == 0 → true!',
      expEn: 'Classic JS type coercion: ![] is false (0), [] coerces to "" (0) → 0 == 0 → true!'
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
    CODE_BUG_DIFFS,
    OUTPUT_PREDICTORS,
    ACHIEVEMENTS
  };
})();
