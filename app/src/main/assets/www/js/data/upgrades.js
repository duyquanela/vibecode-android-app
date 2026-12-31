// Upgrades, Boosts, Ranks, Tech Stack nodes, Backlog & Logs data
window.VibeCode = window.VibeCode || {};

window.VibeCode.Data = (function () {
  // 10 Witty Dev Tap Upgrades (from reference screenshots)
  const TAP_UPGRADES = [
    {
      id: 'syntax_hl', icon: '🎨', baseCost: 15, growth: 1.18,
      type: 'flat_pct', flat: 1, pct: 0.05,
      nameVi: 'Syntax Highlighting', nameEn: 'Syntax Highlighting',
      effectVi: '+1 & +5% XP/tap mỗi cấp', effectEn: '+1 & +5% tap XP per level',
      flavorVi: 'Màu sắc! Quá trời màu! Cuối cùng code cũng đọc hiểu được rồi.',
      flavorEn: 'Colours! So many colours! Code actually makes sense now.'
    },
    {
      id: 'autocomplete', icon: '✨', baseCost: 100, growth: 1.20,
      type: 'pct', flat: 3, pct: 0.15,
      nameVi: 'Auto-Complete', nameEn: 'Auto-Complete',
      effectVi: '+3 & +15% XP/tap mỗi cấp', effectEn: '+3 & +15% tap XP per level',
      flavorVi: 'Bạn gõ 3 chữ, IDE tự viết nốt phần còn lại.',
      flavorEn: 'You type 3 letters and the IDE writes the rest.'
    },
    {
      id: 'stackoverflow', icon: '📚', baseCost: 600, growth: 1.18,
      type: 'flat', flat: 15, pct: 0,
      nameVi: 'Stack Overflow Access', nameEn: 'Stack Overflow Access',
      effectVi: '+15 XP/tap mỗi cấp', effectEn: '+15 flat XP/tap per level',
      flavorVi: 'Copy. Paste. Ship luôn.',
      flavorEn: 'Copy. Paste. Ship it.'
    },
    {
      id: 'second_monitor', icon: '🖥️', baseCost: 3500, growth: 1.22,
      type: 'pct', flat: 25, pct: 0.25,
      nameVi: 'Màn Hình Thứ 2', nameEn: 'Second Monitor',
      effectVi: '+25 & +25% XP/tap mỗi cấp', effectEn: '+25 & +25% tap XP per level',
      flavorVi: 'Tài liệu bên trái, code bên phải. Đỉnh cao năng suất.',
      flavorEn: 'Documentation on the left, code on the right. Peak productivity.'
    },
    {
      id: 'standing_desk', icon: '🧍', baseCost: 18000, growth: 1.24,
      type: 'crit', flat: 60, pct: 0.10, crit: 0.02,
      nameVi: 'Bàn Đứng Ergonomic', nameEn: 'Standing Desk',
      effectVi: '+10% tap XP, +2% Crit/cấp', effectEn: '+10% tap XP, +2% crit chance',
      flavorVi: 'Đứng code thì code xịn hơn. Nghe đồn vậy.',
      flavorEn: 'You stand. Therefore you code better. Apparently.'
    },
    {
      id: 'vim_mastery', icon: '⌨️', baseCost: 120000, growth: 1.25,
      type: 'pct', flat: 250, pct: 1.0,
      nameVi: 'Vim Mastery', nameEn: 'Vim Mastery',
      effectVi: '+100% XP/tap mỗi cấp', effectEn: '+100% tap XP per level',
      flavorVi: 'Cuối cùng bạn đã biết cách thoát Vim. Và tự nguyện vào lại.',
      flavorEn: 'You can finally exit Vim. And re-enter it. On purpose.'
    },
    {
      id: 'neovim_cfg', icon: '⚙️', baseCost: 1.25e6, growth: 1.26,
      type: 'pct', flat: 1500, pct: 2.0,
      nameVi: 'Custom Neovim Config', nameEn: 'Custom Neovim Config',
      effectVi: '+200% XP/tap mỗi cấp', effectEn: '+200% tap XP per level',
      flavorVi: 'Tốn 3 tuần config để tiết kiệm 0.2 giây mỗi lần gõ.',
      flavorEn: 'Spent 3 weeks configuring to save 0.2s per keystroke.'
    },
    {
      id: 'ai_pair', icon: '🤖', baseCost: 2.5e7, growth: 1.25,
      type: 'flat_pct', flat: 18000, pct: 1.5,
      nameVi: 'AI Pair Programmer', nameEn: 'AI Pair Programmer',
      effectVi: '+18K & +150% XP/tap/cấp', effectEn: '+18K & +150% tap XP/level',
      flavorVi: 'Chỉ cần nhấn Tab liên tục là xong sprint.',
      flavorEn: 'Just press Tab repeatedly until the sprint finishes.'
    },
    {
      id: 'quantum_finger', icon: '🧬', baseCost: 5.91e9, growth: 1.26,
      type: 'flat_pct', flat: 355000, pct: 2.5,
      nameVi: 'Quantum Fingerprint', nameEn: 'Quantum Fingerprint',
      effectVi: '+355K/tap & +250% mỗi cấp', effectEn: '+355K/tap & +250% per level',
      flavorVi: 'Mỗi ngón tay gõ đồng thời trên 12 nhánh Git song song.',
      flavorEn: 'Each finger types across 12 parallel Git branches at once.'
    },
    {
      id: 'chrono_keypad', icon: '⏳', baseCost: 1.77e10, growth: 1.28,
      type: 'flat_pct', flat: 888000, pct: 4.0,
      nameVi: 'Chrono Synclastic Keypad', nameEn: 'Chrono Synclastic Keypad',
      effectVi: '+888K/tap & +400% mỗi cấp', effectEn: '+888K/tap & +400% per level',
      flavorVi: 'Commit xong trước cả khi bạn kịp nghĩ ra tính năng.',
      flavorEn: 'Commits code before you even think of the feature.'
    }
  ];

  // 13 Auto Upgrades (Intern -> Eternity Logic Core)
  const AUTO_UPGRADES = [
    {
      id: 'intern', icon: '🎓', baseCost: 25, growth: 1.15, rate: 2,
      nameVi: 'Intern', nameEn: 'Intern',
      flavorVi: 'Chăm chỉ gõ code đổi lấy trà sữa và kinh nghiệm.',
      flavorEn: 'Works tirelessly for boba tea and exposure.'
    },
    {
      id: 'junior_dev', icon: '💻', baseCost: 250, growth: 1.15, rate: 16,
      nameVi: 'Junior Dev', nameEn: 'Junior Dev',
      flavorVi: 'Viết feature rất nhanh, tạo bug cũng nhanh không kém.',
      flavorEn: 'Ships features fast. Ships bugs equally fast.'
    },
    {
      id: 'backend_srv', icon: '🗄️', baseCost: 1500, growth: 1.15, rate: 95,
      nameVi: 'Backend Server', nameEn: 'Backend Server',
      flavorVi: 'Chạy 24/7 không kêu ca, trừ lúc hết RAM.',
      flavorEn: 'Runs 24/7 without complaining, until OOM.'
    },
    {
      id: 'senior_dev', icon: '🧙', baseCost: 8500, growth: 1.16, rate: 480,
      nameVi: 'Senior Dev', nameEn: 'Senior Dev',
      flavorVi: 'Xóa 4,000 dòng code cũ và hệ thống chạy nhanh gấp 3.',
      flavorEn: 'Deletes 4,000 lines and makes the app 3x faster.'
    },
    {
      id: 'tech_lead', icon: '📋', baseCost: 65000, growth: 1.16, rate: 2600,
      nameVi: 'Tech Lead', nameEn: 'Tech Lead',
      flavorVi: 'Họp 6 tiếng/ngày nhưng review 1 dòng cứu cả dự án.',
      flavorEn: '6 hours of meetings, 1 review comment that saves production.'
    },
    {
      id: 'cloud_cluster', icon: '☁️', baseCost: 5.5e5, growth: 1.16, rate: 16500,
      nameVi: 'Cloud Integration', nameEn: 'Cloud Integration',
      flavorVi: 'Auto-scale mượt mà — đừng nhìn hóa đơn cuối tháng.',
      flavorEn: 'Auto-scales effortlessly — just ignore the monthly invoice.'
    },
    {
      id: 'dist_cluster', icon: '🌐', baseCost: 5.2e6, growth: 1.17, rate: 1.2e5,
      nameVi: 'Distributed Cluster', nameEn: 'Distributed Cluster',
      flavorVi: 'Cụm máy chủ phân tán chạy khắp 5 châu lục.',
      flavorEn: 'Globally distributed compute across 5 continents.'
    },
    {
      id: 'auto_pipeline', icon: '🔄', baseCost: 6e7, growth: 1.17, rate: 9.5e5,
      nameVi: 'Full Automation Pipeline', nameEn: 'Full Automation Pipeline',
      flavorVi: 'CI/CD tự viết code, tự test, tự deploy lúc 3 giờ sáng.',
      flavorEn: 'CI/CD writes, tests, and deploys itself at 3 AM.'
    },
    {
      id: 'quantum_forge', icon: '⚛️', baseCost: 8e8, growth: 1.18, rate: 7.5e6,
      nameVi: 'Quantum Code Forge', nameEn: 'Quantum Code Forge',
      flavorVi: 'Code vừa chạy đúng vừa lỗi cho đến khi bạn mở log xem.',
      flavorEn: 'Code is both working and broken until observed.'
    },
    {
      id: 'ai_overseer', icon: '🧠', baseCost: 6.5e9, growth: 1.18, rate: 5.8e7,
      nameVi: 'Quantum AI Overseer', nameEn: 'Quantum AI Overseer',
      flavorVi: 'AI giám sát toàn bộ đội ngũ AI cấp dưới.',
      flavorEn: 'An AI that manages an army of sub-AIs.'
    },
    {
      id: 'hyperspace_mf', icon: '🛸', baseCost: 5.5e10, growth: 1.19, rate: 4.5e8,
      nameVi: 'Hyperspace Mainframe', nameEn: 'Hyperspace Mainframe',
      flavorVi: 'Siêu máy chủ tính toán xuyên không gian.',
      flavorEn: 'Mainframe computing folded through hyperspace.'
    },
    {
      id: 'omega_compiler', icon: '🌌', baseCost: 4.8e11, growth: 1.20, rate: 3.6e9,
      nameVi: 'Omega Reality Compiler', nameEn: 'Omega Reality Compiler',
      flavorVi: 'Biên dịch lại cả quy luật vật lý thành JSON.',
      flavorEn: 'Recompiles the laws of physics into clean JSON.'
    },
    {
      id: 'eternity_core', icon: '💎', baseCost: 4.5e12, growth: 1.20, rate: 3.0e10,
      nameVi: 'Eternity Logic Core', nameEn: 'Eternity Logic Core',
      flavorVi: 'Lõi logic vĩnh cửu — 0 errors, ∞ throughput.',
      flavorEn: 'Eternal logic core — 0 errors, infinite throughput.'
    }
  ];

  // Consumable Boosts (matching screenshot #5)
  const BOOSTS = [
    {
      id: 'auto_boost', icon: '⚡', duration: 300, mult: 2, commitCost: 15,
      nameVi: 'Auto Production Boost', nameEn: 'Auto Production Boost',
      descVi: 'x2 tốc độ Auto trong 5 phút', descEn: 'x2 Auto rate for 5 min'
    },
    {
      id: 'tap_boost', icon: '👆', duration: 300, mult: 3, commitCost: 12,
      nameVi: 'Tap Production Boost', nameEn: 'Tap Production Boost',
      descVi: 'x3 sức mạnh gõ Tap trong 5 phút', descEn: 'x3 Tap power for 5 min'
    },
    {
      id: 'auto_tap', icon: '🎯', duration: 300, tapsPerSec: 8, commitCost: 20,
      nameVi: 'Auto Tap', nameEn: 'Auto Tap',
      descVi: 'Tự động bấm WRITE_CODE() 8 lần/giây trong 5 phút',
      descEn: 'Auto-taps WRITE_CODE() 8 times/sec for 5 min'
    }
  ];

  // Starter System Kernel Tech Stack Nodes (bought with Prestige Tech Coins 🪙)
  const TECH_NODES = [
    {
      id: 'tap_kernel', icon: '⚡', baseCost: 1, growth: 1.8, maxLv: 20,
      nameVi: 'TAP BOOST KERNEL', nameEn: 'TAP BOOST KERNEL',
      descVi: '+40% sức mạnh Tap vĩnh viễn mỗi cấp', descEn: '+40% permanent Tap power/lv'
    },
    {
      id: 'auto_kernel', icon: '⚙️', baseCost: 1, growth: 1.8, maxLv: 20,
      nameVi: 'AUTO BOOST KERNEL', nameEn: 'AUTO BOOST KERNEL',
      descVi: '+40% tốc độ Auto vĩnh viễn mỗi cấp', descEn: '+40% permanent Auto rate/lv'
    },
    {
      id: 'cost_reduce', icon: '⬇️', baseCost: 2, growth: 2.0, maxLv: 10,
      nameVi: 'UPGRADE COST REDUCTION', nameEn: 'UPGRADE COST REDUCTION',
      descVi: 'Giảm 5% giá mọi nâng cấp Shop mỗi cấp (tối đa 50%)',
      descEn: '-5% all Shop upgrade costs per level (max 50%)'
    },
    {
      id: 'offline_prod', icon: '🌙', baseCost: 2, growth: 2.0, maxLv: 10,
      nameVi: 'OFFLINE PRODUCTIVITY', nameEn: 'OFFLINE PRODUCTIVITY',
      descVi: '+4 giờ giới hạn Offline (tối đa 48h) & +7.5% hiệu suất Offline mỗi cấp',
      descEn: '+4h Offline cap (max 48h) & +7.5% Offline efficiency per level'
    },
    {
      id: 'crit_compiler', icon: '💥', baseCost: 3, growth: 2.2, maxLv: 10,
      nameVi: 'CRITICAL COMPILER', nameEn: 'CRITICAL COMPILER',
      descVi: '+3% tỉ lệ Crit & +0.5x sát thương Crit mỗi cấp',
      descEn: '+3% Crit chance & +0.5x Crit multiplier per level'
    }
  ];

  // Career Ranks (also drives Pixel Desk Evolution tiers 0..3)
  const RANKS = [
    { minTotal: 0,       deskTier: 0, icon: '🎓', vi: 'UNPAID INTERN',        en: 'UNPAID INTERN',        deskVi: 'Góc Thực Tập (Mì ly)', deskEn: 'Intern Desk' },
    { minTotal: 500,     deskTier: 0, icon: '💻', vi: 'JUNIOR DEV',           en: 'JUNIOR DEV',           deskVi: 'Góc Junior',           deskEn: 'Junior Setup' },
    { minTotal: 15000,   deskTier: 1, icon: '⌨️', vi: 'MID-LEVEL ENGINEER',   en: 'MID-LEVEL ENGINEER',   deskVi: '2 Màn Hình RGB',       deskEn: 'Dual Monitor RGB' },
    { minTotal: 2.5e5,   deskTier: 1, icon: '🧙', vi: 'SENIOR DEVELOPER',     en: 'SENIOR DEVELOPER',     deskVi: 'Bàn Đứng Senior',      deskEn: 'Senior Battlestation' },
    { minTotal: 5e6,     deskTier: 2, icon: '📋', vi: 'STAFF ENGINEER',       en: 'STAFF ENGINEER',       deskVi: 'Phòng Kính Đô Thị',    deskEn: 'City View Office' },
    { minTotal: 8e7,     deskTier: 2, icon: '🏛️', vi: 'PRINCIPAL ARCHITECT',  en: 'PRINCIPAL ARCHITECT',  deskVi: 'Văn Phòng CTO',        deskEn: 'CTO Skyline Suite' },
    { minTotal: 1.5e9,   deskTier: 3, icon: '🤖', vi: 'AI OVERSEER',          en: 'AI OVERSEER',          deskVi: 'Lõi Lượng Tử AI',      deskEn: 'Quantum AI Core' },
    { minTotal: 1e12,    deskTier: 3, icon: '🌌', vi: 'SINGULARITY ARCHITECT',en: 'SINGULARITY ARCHITECT',deskVi: 'Trung Tâm Vũ Trụ',     deskEn: 'Singularity Core' }
  ];

  // Sprint Modifiers for GitHub Pull Request Prestige
  const SPRINT_MODIFIERS = [
    { code: 'ICT-101', title: 'MVP Bootstrap', autoMult: 1.0, tapMult: 1.0, descVi: 'Môi trường cân bằng: 1.0x Auto, 1.0x Tap.', descEn: 'Balanced environment: 1.0x Auto, 1.0x Tap.' },
    { code: 'ICT-204', title: 'Mechanical Rush', autoMult: 1.15, tapMult: 1.6, descVi: '1.6x sức mạnh Tap & 1.15x tốc độ Auto.', descEn: '1.6x Tap Power & 1.15x Auto Rate.' },
    { code: 'ICT-308', title: 'Cloud Infrastructure', autoMult: 1.8, tapMult: 0.75, descVi: '1.8x tốc độ Auto, nhưng giảm 25% sức mạnh Tap.', descEn: '1.8x Auto Rate, but 25% reduced Tap Power.' },
    { code: 'ICT-415', title: 'AI Pair Overdrive', autoMult: 1.6, tapMult: 1.6, descVi: 'AI đồng hành: x1.6 cả Tap lẫn Auto!', descEn: 'AI Overdrive: x1.6 both Tap & Auto!' },
    { code: 'ICT-502', title: 'Hyperscale Migration', autoMult: 2.5, tapMult: 0.65, descVi: '2.5x Auto Rate, giảm 35% Tap Power.', descEn: '2.5x Auto Rate, 35% reduced Tap Power.' }
  ];

  // Backlog ticket templates (linked to matching Editor languages for Stack Match bonus!)
  const BACKLOG_TEMPLATES = [
    { titleVi: 'Log Cleanup',       titleEn: 'Log Cleanup',       accent: '#3fb950', kind: 'taps',  baseGoal: 25,  rewardType: 'lines',   mult: 35,   langs: ['javascript', 'nodejs', 'python'] },
    { titleVi: 'API Integration',   titleEn: 'API Integration',   accent: '#58a6ff', kind: 'lines', baseGoal: 120, rewardType: 'lines',   mult: 55,   langs: ['typescript', 'express', 'nodejs'] },
    { titleVi: 'Security Patch',    titleEn: 'Security Patch',    accent: '#d29922', kind: 'bugs',  baseGoal: 2,   rewardType: 'coins',   coins: 2,   langs: ['sql', 'java', 'typescript'] },
    { titleVi: 'Refactor Legacy',   titleEn: 'Refactor Legacy',   accent: '#a371f7', kind: 'taps',  baseGoal: 40,  rewardType: 'commits', commits: 12, langs: ['cpp', 'csharp', 'java'] },
    { titleVi: 'Memory Leak Fix',   titleEn: 'Memory Leak Fix',   accent: '#f85149', kind: 'bugs',  baseGoal: 3,   rewardType: 'commits', commits: 18, langs: ['cpp', 'react', 'swift'] },
    { titleVi: 'UI / CSS Polish',   titleEn: 'UI / CSS Polish',   accent: '#39d353', kind: 'lines', baseGoal: 250, rewardType: 'coins',   coins: 1,   langs: ['react', 'css', 'html'] },
    { titleVi: 'AI Prompt Tuning',  titleEn: 'AI Prompt Tuning',  accent: '#22d3ee', kind: 'taps',  baseGoal: 30,  rewardType: 'commits', commits: 14, langs: ['python', 'learnai', 'vibecoding'] },
    { titleVi: 'Game Loop Perf',    titleEn: 'Game Loop Perf',    accent: '#c084fc', kind: 'lines', baseGoal: 180, rewardType: 'lines',   mult: 65,   langs: ['gamedev', 'csharp', 'swift'] }
  ];

  // Live System Logs (INFO, WARN, DEBUG, and Hidden Lore + Clickable ERROR/FATAL bugs)
  const NORMAL_LOGS = [
    { lvl: 'INFO',  msg: 'Dependency injection container initialized' },
    { lvl: 'INFO',  msg: 'Build optimization: tree shaking removed 24KB dead code' },
    { lvl: 'INFO',  msg: 'Cache hit for player inventory data (99.4%)' },
    { lvl: 'INFO',  msg: 'File system watcher detected changes in src/empire.js' },
    { lvl: 'INFO',  msg: 'Save file compressed: 1.8KB -> 612B' },
    { lvl: 'DEBUG', msg: 'AI asked to make money -> wrote print("money")' },
    { lvl: 'WARN',  msg: 'High coffee consumption detected: 4 cups/hr' },
    { lvl: 'WARN',  msg: 'TODO comment from 2019 still untouched in production' },
    { lvl: 'TRACE', msg: 'Hidden signal detected inside neural weights... [READ BETWEEN THE LOGS]' },
    { lvl: 'INFO',  msg: 'Code Bot whispers: "Who is reviewing the reviewer?"' }
  ];

  const BUG_LOGS = [
    { lvl: 'ERROR', msg: 'NullPointerException at line 404 — TAP TO HOTFIX!' },
    { lvl: 'ERROR', msg: 'Network timeout after 30s — TAP TO RETRY!' },
    { lvl: 'FATAL', msg: 'Memory leak spike (890MB) — TAP TO PATCH!' },
    { lvl: 'ERROR', msg: 'Widget build failed in CI — TAP TO FIX!' },
    { lvl: 'FATAL', msg: 'Unclosed while(true) loop detected — TAP TO KILL!' }
  ];

  const BOT_QUOTES_VI = [
    'print("money") 🚀',
    'No bugs, only features!',
    'Bấm phím bất kỳ để gõ!',
    'Chạm dòng đỏ để Fix Bug 🐛',
    'LGTM! Ship it! ✅',
    'Đừng deploy tối thứ 6 nhé 😅'
  ];

  const BOT_QUOTES_EN = [
    'print("money") 🚀',
    'No bugs, only features!',
    'Press any key to type!',
    'Tap red logs to Fix Bug 🐛',
    'LGTM! Ship it! ✅',
    'No Friday 5PM deploys 😅'
  ];

  const BOT_QUOTES = BOT_QUOTES_VI;

  return {
    TAP_UPGRADES,
    AUTO_UPGRADES,
    BOOSTS,
    TECH_NODES,
    RANKS,
    SPRINT_MODIFIERS,
    BACKLOG_TEMPLATES,
    NORMAL_LOGS,
    BUG_LOGS,
    BOT_QUOTES,
    BOT_QUOTES_VI,
    BOT_QUOTES_EN
  };
})();
