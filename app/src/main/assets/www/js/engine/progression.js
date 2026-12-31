// Infinite Leveling, Rank Ascension (Every 10 Levels) & 10-Tier Female Assistant (Aria) Engine
window.VibeCode = window.VibeCode || {};

window.VibeCode.Progression = (function () {
  const ASSISTANT_TIERS = [
    {
      tier: 1, reqLevel: 1, icon: '👩‍💻',
      titleVi: 'Trợ Lý Kỹ Thuật', titleEn: 'Tech Advisor',
      perkVi: 'Bảng Chuyển Cấp, Cố vấn ROI & ☕ Pha Cà Phê (-15% Debt, x2 60s)',
      perkEn: 'Ascension Desk, ROI Advisor & ☕ Brew Coffee (-15% Debt, x2 60s)'
    },
    {
      tier: 2, reqLevel: 10, icon: '📋',
      titleVi: 'Thư Ký Công Nghệ', titleEn: 'Tech Secretary',
      perkVi: 'Mở khóa 📦 Auto-Ship Backlog tự động',
      perkEn: 'Unlocks 📦 Auto-Ship Backlog'
    },
    {
      tier: 3, reqLevel: 30, icon: '🛡️',
      titleVi: 'Quản Lý Vận Hành', titleEn: 'Ops Manager',
      perkVi: 'Mở khóa 🐛 Auto-Fix Bug trên System Logs',
      perkEn: 'Unlocks 🐛 Auto-Fix Bugs on System Logs'
    },
    {
      tier: 4, reqLevel: 50, icon: '⚡',
      titleVi: 'Giám Đốc Kỹ Thuật', titleEn: 'Engineering Director',
      perkVi: 'Mở khóa 🛒 Auto-Upgrade Shop thông minh',
      perkEn: 'Unlocks 🛒 Smart Auto-Upgrade Shop'
    },
    {
      tier: 5, reqLevel: 80, icon: '🧠',
      titleVi: 'Phó Chủ Tịch AI', titleEn: 'VP of AI',
      perkVi: 'Mở khóa ♾️ Auto-VibeSystems + Cà Phê nâng cấp x3 (120s)',
      perkEn: 'Unlocks ♾️ Auto-VibeSystems + Coffee x3 (120s)'
    },
    {
      tier: 6, reqLevel: 120, icon: '👑',
      titleVi: 'Đồng Sáng Lập (Co-Founder)', titleEn: 'Co-Founder',
      perkVi: 'Mở khóa ✨ Auto-Vibe Prompt thật (giảm 50% ảo giác) + Khiên Streak',
      perkEn: 'Unlocks ✨ Auto-Vibe Prompt (-50% hallucination) + Streak Shield'
    },
    {
      tier: 7, reqLevel: 160, icon: '🌌',
      titleVi: 'Nữ Thần Lượng Tử', titleEn: 'Quantum Executive',
      perkVi: 'Cánh năng lượng 32-Bit • +15% toàn cục mỗi lần chuyển cấp ∞',
      perkEn: '32-Bit Energy Wings • +15% global per infinite ascension ∞'
    },
    {
      tier: 8, reqLevel: 200, icon: '💎',
      titleVi: 'Kiến Trúc Sư Singularity', titleEn: 'Singularity Architect',
      perkVi: 'Mở khóa ☕ Auto-Coffee + 🧹 Auto-Refactor Tech Debt • Vệ tinh dữ liệu 32-Bit',
      perkEn: 'Unlocks ☕ Auto-Coffee + 🧹 Auto-Refactor Tech Debt • Orbiting Data Satellites'
    },
    {
      tier: 9, reqLevel: 250, icon: '🔮',
      titleVi: 'Nữ Hoàng Đa Vũ Trụ', titleEn: 'Multiverse Empress',
      perkVi: 'Mở khóa 🚨 Auto-SEV-1 (tự ứng cứu sập server & thu Rương) • Cánh 4 tầng + Vương miện Hologram',
      perkEn: 'Unlocks 🚨 Auto-SEV-1 (auto-resolves outages & Hero Chest) • 4-Layer Wings + Holo Crown'
    },
    {
      tier: 10, reqLevel: 300, icon: '🌠',
      titleVi: 'Thực Thể Toàn Năng (Omni-AI)', titleEn: 'Cosmic Omni-AI',
      perkVi: 'Mở khóa 🚀 Auto-Ascend (tự Chuyển Cấp) + ⚡ Overclock Bộ Ba Robot x2 tốc độ • Hào quang Ngân Hà',
      perkEn: 'Unlocks 🚀 Auto-Ascend (auto-breakthrough) + ⚡ x2 Trio Bot Overclock • Galaxy Aura'
    }
  ];

  const PLAYER_TIERS = [
    { vi: 'THỰC TẬP SINH',        en: 'UNPAID INTERN',        icon: '🎓', deskTier: 0, deskVi: 'Góc Thực Tập (Mì ly)', deskEn: 'Intern Desk' },
    { vi: 'JUNIOR DEV',           en: 'JUNIOR DEV',           icon: '💻', deskTier: 0, deskVi: 'Góc Junior',           deskEn: 'Junior Setup' },
    { vi: 'MID-LEVEL ENGINEER',   en: 'MID-LEVEL ENGINEER',   icon: '⌨️', deskTier: 1, deskVi: '2 Màn Hình RGB',       deskEn: 'Dual Monitor RGB' },
    { vi: 'SENIOR DEVELOPER',     en: 'SENIOR DEVELOPER',     icon: '🧙', deskTier: 1, deskVi: 'Bàn Đứng Senior',      deskEn: 'Senior Battlestation' },
    { vi: 'STAFF ENGINEER',       en: 'STAFF ENGINEER',       icon: '📋', deskTier: 2, deskVi: 'Phòng Kính Đô Thị',    deskEn: 'City View Office' },
    { vi: 'PRINCIPAL ARCHITECT',  en: 'PRINCIPAL ARCHITECT',  icon: '🏛️', deskTier: 2, deskVi: 'Văn Phòng CTO',        deskEn: 'CTO Skyline Suite' },
    { vi: 'AI OVERSEER',          en: 'AI OVERSEER',          icon: '🤖', deskTier: 3, deskVi: 'Lõi Lượng Tử AI',      deskEn: 'Quantum AI Core' },
    { vi: 'SINGULARITY ARCHITECT',en: 'SINGULARITY ARCHITECT',icon: '🌌', deskTier: 3, deskVi: 'Trung Tâm Vũ Trụ',     deskEn: 'Singularity Core' }
  ];

  const OUTFITS = [
    { id: 'cyan',   name: 'Tech Cyan',    hair: '#38bdf8', dress: '#1e3a8a', accent: '#22d3ee' },
    { id: 'violet', name: 'Neon Violet',  hair: '#c084fc', dress: '#4c1d95', accent: '#e879f9' },
    { id: 'coral',  name: 'Coral Sunset', hair: '#fb7185', dress: '#881337', accent: '#fda4af' },
    { id: 'gold',   name: 'Hoàng Kim',    hair: '#fde047', dress: '#713f12', accent: '#facc15' }
  ];

  // Roguelite Archetype Perks drafted on every Ascension Breakthrough!
  const ASCENSION_PERKS = [
    {
      id: 'overdrive', icon: '⌨️', color: '#38bdf8',
      nameVi: 'Overclock Gõ Phím', nameEn: 'Keyboard Overdrive',
      descVi: '+60% Tap Power & +12% tỉ lệ Crit', descEn: '+60% Tap Power & +12% Crit Chance'
    },
    {
      id: 'zero_ops', icon: '🤖', color: '#3fb950',
      nameVi: 'Kiến Trúc Zero-Ops', nameEn: 'Zero-Ops Cloud',
      descVi: '+50% tốc độ Auto & Tech Debt tăng chậm 30%', descEn: '+50% Auto Rate & -30% Tech Debt gain'
    },
    {
      id: 'bug_hunter', icon: '🐛', color: '#f85149',
      nameVi: 'Thợ Săn Bug Bounty', nameEn: 'Bug Bounty Hunter',
      descVi: 'Fix Bug / Review PR thưởng x2 ₡ & +35% EXP toàn cục', descEn: 'x2 ₡ from Bug Fix / PR Review & +35% global EXP'
    },
    {
      id: 'lean_shop', icon: '🛒', color: '#facc15',
      nameVi: 'Tối Ưu Hạ Tầng', nameEn: 'Lean Infrastructure',
      descVi: 'Giảm 20% giá mọi nâng cấp Shop (Tap / Auto / VibeSys)', descEn: '-20% cost on all Shop upgrades (Tap / Auto / VibeSys)'
    },
    {
      id: 'rapid_sprint', icon: '🚀', color: '#c084fc',
      nameVi: 'Sprint Tăng Tốc', nameEn: 'Hyper-Sprint Engine',
      descVi: '+35% Sản lượng Toàn Cục & -25% hồi chiêu Cà Phê / Refactor', descEn: '+35% Global Output & -25% Coffee / Refactor CD'
    },
    {
      id: 'vibe_master', icon: '✨', color: '#f472b6',
      nameVi: 'Bậc Thầy VibeSys', nameEn: 'VibeSys Virtuoso',
      descVi: '+45% tốc độ dây chuyền VibeSys & +25% thưởng Ticket Backlog', descEn: '+45% VibeSys speed & +25% Backlog Ticket rewards'
    }
  ];

  function getActivePerk() {
    const id = S().ascensionPerk;
    if (!id) return null;
    return ASCENSION_PERKS.find(p => p.id === id) || null;
  }

  function getAscensionPerkDraft() {
    const curId = S().ascensionPerk;
    const pool = ASCENSION_PERKS.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    const fresh = pool.filter(p => p.id !== curId);
    return (fresh.length >= 3 ? fresh : pool).slice(0, 3);
  }

  function setAscensionPerk(id) {
    const found = ASCENSION_PERKS.find(p => p.id === id);
    if (!found) return null;
    S().ascensionPerk = found.id;
    window.VibeCode.Storage.save();
    return found;
  }

  function S() { return window.VibeCode.State.data; }

  function hasCompanionHalo() {
    const s = S();
    return !!s.isFounder || (s.ascension || 0) >= 5;
  }

  function getCompanionGlobalMult() {
    return S().isFounder ? 2.0 : 1.0;
  }

  function getAccessoryTapMult() { return 1; }
  function getAccessoryBugMult() { return 1; }
  function getAffectionQuizMult() { return 1; }

  // Friendly morale interaction: Pat Aria (15s CD -> -5% Tech Debt & happy desk animation)
  function patAria() {
    const a = S().assistant;
    if (!a || a.patCd > 0) return null;
    a.patCd = 15;
    if (window.VibeCode.Economy) window.VibeCode.Economy.reduceTechDebt(5);
    return { debtReduced: 5 };
  }

  // Smooth infinite EXP needed for a given level (tuned so Lv.10 lands mid-late Sprint 1, Lv.20 in Sprint 2)
  function xpForLevel(level) {
    return Math.floor(120 * Math.pow(1.42, Math.max(0, level - 1)));
  }

  // Max level before an Ascension Breakthrough is required (10, 20, 30, 40... ∞)
  function getLevelCap() {
    const asc = S().ascension || 0;
    return (asc + 1) * 10;
  }

  function addExp(amount) {
    if (!amount || amount <= 0) return;
    const s = S();
    if (!s.level) s.level = 1;
    if (!s.exp) s.exp = 0;
    const cap = getLevelCap();
    const roomExp = (window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.getRoomBonuses)
      ? (1 + (window.VibeCode.AriaExtras.getRoomBonuses().exp || 0)) : 1;
    const perkExp = s.ascensionPerk === 'bug_hunter' ? 1.35 : 1.0;

    s.exp += amount * roomExp * perkExp;
    // Auto level up until hitting the current 10-level Breakthrough cap!
    while (s.level < cap) {
      const req = xpForLevel(s.level);
      if (s.exp >= req) {
        s.exp -= req;
        s.level += 1;
      } else {
        break;
      }
    }
    // Cap overflow EXP neatly at 100% of breakthrough bar
    if (s.level >= cap) {
      const req = xpForLevel(s.level);
      if (s.exp > req) s.exp = req;
    }
  }

  function canAscend() {
    const s = S();
    const cap = getLevelCap();
    return s.level >= cap && s.exp >= xpForLevel(cap);
  }

  function getExpProgress() {
    const s = S();
    const req = xpForLevel(s.level || 1);
    const pct = Math.min(100, ((s.exp || 0) / req) * 100);
    return { level: s.level || 1, exp: s.exp || 0, req, pct, cap: getLevelCap(), ready: canAscend() };
  }

  // Execute Breakthrough / Ascension via Assistant Aria!
  function executeAscension(autoPicked) {
    if (!canAscend()) return null;
    const s = S();
    s.ascension = (s.ascension || 0) + 1;
    s.level += 1;
    s.exp = 0;

    const coinsGain = 2 + Math.floor(s.ascension * 1.5);
    const commitsGain = 10 + s.ascension * 5;
    s.coins += coinsGain;
    s.commits += commitsGain;
    s.streak += 1;

    // Reset held Lines & entire Upgrade Shop (Tap, Auto & VibeSystems) on Ascension
    s.lines = 0;
    s.tapLevels = {};
    s.autoLevels = {};
    s.vibeBought = {};
    s.vibeCount = {};

    const draft = getAscensionPerkDraft();
    if (autoPicked && draft.length) {
      s.ascensionPerk = draft[0].id;
    }

    if (window.VibeCode.Economy && window.VibeCode.Economy.recordActivity) {
      window.VibeCode.Economy.recordActivity(5);
    }
    if (window.VibeCode.AriaExtras) {
      window.VibeCode.AriaExtras.addMemory('⚡', `Đột phá Chuyển Cấp lên Lv.${s.level} (Đột phá #${s.ascension})!`, `Ascended to Lv.${s.level} (Breakthrough #${s.ascension})!`);
    }
    window.VibeCode.Storage.save();
    return {
      newAscension: s.ascension,
      newLevel: s.level,
      coinsGain,
      commitsGain,
      draft,
      rank: getPlayerRank(),
      assistantTier: getAssistantTier()
    };
  }

  function getPlayerRank() {
    const s = S();
    const asc = s.ascension || 0;
    if (asc < PLAYER_TIERS.length) return PLAYER_TIERS[asc];
    const infRank = asc - PLAYER_TIERS.length + 1;
    return {
      vi: `COSMIC ARCHITECT BẬC ${infRank}`,
      en: `COSMIC ARCHITECT TIER ${infRank}`,
      icon: '🌠',
      deskTier: 3,
      deskVi: `Vũ Trụ Lượng Tử ∞${infRank}`,
      deskEn: `Quantum Cosmos ∞${infRank}`
    };
  }

  function getAssistantTier() {
    const lv = S().level || 1;
    let cur = ASSISTANT_TIERS[0];
    for (let i = 0; i < ASSISTANT_TIERS.length; i++) {
      if (lv >= ASSISTANT_TIERS[i].reqLevel) cur = ASSISTANT_TIERS[i];
    }
    const infStage = lv >= 160 ? Math.floor((lv - 160) / 40) + 1 : 0;
    return { ...cur, infStage };
  }

  function getLevelAndAscensionMult() {
    const s = S();
    const lv = s.level || 1;
    const asc = s.ascension || 0;
    // +8% per infinite level, x1.6 per breakthrough, plus +15% extra per Tier-7+ infinite ascension
    const lvMult = 1 + (lv - 1) * 0.08;
    const ascMult = Math.pow(1.6, asc);
    const infBonus = asc >= 16 ? (1 + (asc - 15) * 0.15) : 1;
    return lvMult * ascMult * infBonus;
  }

  function getOutfit() {
    const id = (S().assistant && S().assistant.outfit) || 'cyan';
    return OUTFITS.find(o => o.id === id) || OUTFITS[0];
  }

  // Coffee / Focus Boost (cuts -15% Tech Debt + x2/x3 global output boost)
  function brewCoffee() {
    const s = S();
    const a = s.assistant;
    if (a.coffeeCd > 0) return null;
    const isTier5 = (s.level || 1) >= 80;
    const mult = isTier5 ? 3 : 2;
    const dur = isTier5 ? 120 : 60;
    const cdBase = (s.ascension || 0) >= 2 ? 70 : 90;
    const perkCdMult = s.ascensionPerk === 'rapid_sprint' ? 0.75 : 1.0;
    a.coffeeCd = Math.round(cdBase * perkCdMult);
    a.coffeeBuffTimer = dur;
    a.coffeeBuffMult = mult;
    if (window.VibeCode.Economy) window.VibeCode.Economy.reduceTechDebt(15);
    return { mult, dur };
  }

  // Smart ROI Advisor for Assistant Chat & Panel
  function getBestAdvice() {
    const s = S();
    const eco = window.VibeCode.Economy;
    const bn = window.VibeCode.BigNum;
    const lang = s.lang;

    if (canAscend()) {
      return lang === 'vi'
        ? `⚡ Sếp đã chạm mốc đột phá Lv.${s.level}! Hãy bấm nút CHUYỂN CẤP ngay để nhận x1.6 toàn bộ sản lượng + Tech Coins!`
        : `⚡ Boss! You hit Breakthrough Lv.${s.level}! Click ASCEND NOW for permanent x1.6 output + Tech Coins!`;
    }
    if ((s.techDebt || 0) >= 70) {
      return lang === 'vi'
        ? `🧹 Tech Debt đang cao (${Math.round(s.techDebt)}%) làm chậm Auto! Hãy bấm Refactor hoặc Review PR để xả nợ ngay.`
        : `🧹 Tech Debt is critical (${Math.round(s.techDebt)}%) slowing Auto! Click Refactor or Review PR to clean up.`;
    }
    if (window.VibeCode.Prestige.canMerge()) {
      return lang === 'vi'
        ? `⑂ Pull Request Sprint v${s.sprint}.0 đã sẵn sàng Merge! Vào tab Merge để ra mắt sản phẩm mới & nhận +${window.VibeCode.Prestige.getPendingCoins()}🪙 Tech Coins.`
        : `⑂ Sprint v${s.sprint}.0 PR is ready to Merge! Ship your new Product for +${window.VibeCode.Prestige.getPendingCoins()}🪙 Tech Coins!`;
    }
    // Find cheapest affordable Auto or Tap upgrade
    const d = window.VibeCode.Data;
    const disc = eco.getCostDiscount();
    let best = null;
    d.AUTO_UPGRADES.concat(d.TAP_UPGRADES).forEach(u => {
      const isAuto = u.rate !== undefined;
      const lv = (isAuto ? s.autoLevels[u.id] : s.tapLevels[u.id]) || 0;
      const cost = bn.bulkCost(u.baseCost, u.growth, lv, 1, disc);
      if (!best || cost < best.cost) best = { name: lang === 'vi' ? u.nameVi : u.nameEn, cost, isAuto };
    });
    if (best) {
      return lang === 'vi'
        ? `💡 Gợi ý tối ưu: Ưu tiên mua "${best.name}" (${bn.format(best.cost)} Lines) và học Learn Path để tích +3% Global vĩnh viễn mỗi bài!`
        : `💡 Best ROI right now: Upgrade "${best.name}" (${bn.format(best.cost)} Lines) and complete Learn lessons for +3% permanent Global each!`;
    }
    return lang === 'vi' ? 'Gõ code đều tay nhé Sếp!' : 'Keep writing clean code, Boss!';
  }

  // Real-time period & dynamic offline Weather synced to real hour
  function getWeatherInfo() {
    const now = new Date();
    const h = now.getHours();
    const seed = (now.getDate() * 7 + Math.floor(h / 2)) % 4;
    const isNight = h >= 20 || h < 5;
    const presets = [
      { id: 'clear', icon: isNight ? '✨' : '☀️', temp: isNight ? 24 : 30, vi: isNight ? 'Đêm quang đãng, nhiều sao' : 'Trời nắng đẹp, gió nhẹ', en: isNight ? 'Clear starry night' : 'Sunny with light breeze', tipVi: 'Cực hợp để bứt tốc tiến độ Sprint!', tipEn: 'Great weather to crush the sprint!' },
      { id: 'rain',  icon: '🌧️', temp: isNight ? 22 : 25, vi: isNight ? 'Mưa rào đêm rơi nhẹ ngoài cửa sổ' : 'Trời đổ mưa mát mẻ', en: isNight ? 'Cozy midnight rain outside' : 'Cool refreshing rain', tipVi: 'Trời mưa gõ phím cơ + pha ly cà phê nóng là hết bài!', tipEn: 'Rainy coding + hot coffee = pure bliss!' },
      { id: 'cloud', icon: '⛅', temp: isNight ? 25 : 28, vi: 'Trời nhiều mây, dịu mắt', en: 'Partly cloudy and mild', tipVi: 'Nhiệt độ dễ chịu, giữ nhịp code ổn định nhé Sếp.', tipEn: 'Comfortable temperature for steady flow.' },
      { id: 'breeze',icon: '🍃', temp: isNight ? 23 : 27, vi: 'Gió mát trong lành', en: 'Fresh cool breeze', tipVi: 'Đầu óc tỉnh táo — review PR đảm bảo không lọt bug!', tipEn: 'Crisp air — zero bugs will slip past you!' }
    ];
    return presets[seed];
  }

  function getRealTimeInfo() {
    const now = new Date();
    const h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    const sec = String(now.getSeconds()).padStart(2, '0');
    const hh = String(h).padStart(2, '0');
    let period = 'night', icon = '🌙', greetVi = 'Khuya rồi, giữ sức khỏe nhé Sếp!', greetEn = 'Late night coding! Stay hydrated!';
    let careVi = 'Khuya lắm rồi Sếp ơi, nhớ chớp mắt nghỉ 20 giây và đừng thức quá sức nha! Để em với Code Bot canh server cho.';
    let careEn = 'It is getting very late Boss! Rest your eyes for 20s — Code Bot and I have the servers covered.';
    if (h >= 5 && h < 12) {
      period = 'morning'; icon = '🌅';
      greetVi = 'Chào buổi sáng Sếp! Bắt đầu ngày mới bùng nổ code nhé!';
      greetEn = 'Good morning Boss! Ready to ship great code today?';
      careVi = 'Sếp đã ăn sáng và uống một ly nước ấm chưa? Đủ năng lượng mới diệt sạch bug được nha!';
      careEn = 'Have you had breakfast and water yet? Full energy means zero bugs!';
    } else if (h >= 12 && h < 17) {
      period = 'day'; icon = '☀️';
      greetVi = 'Buổi chiều năng suất nhé Sếp! Cần mình pha cà phê không?';
      greetEn = 'Productive afternoon! Want me to brew some coffee?';
      careVi = 'Giờ chiều dễ buồn ngủ lắm, Sếp vươn vai một cái rồi bấm Pha Cà Phê cùng em nhé!';
      careEn = 'Afternoon slump? Stretch your shoulders and brew a fresh coffee with me!';
    } else if (h >= 17 && h < 20) {
      period = 'sunset'; icon = '🌇';
      greetVi = 'Hoàng hôn đẹp quá! Nhớ đừng deploy Production tối thứ 6 nhé!';
      greetEn = 'Golden sunset! Remember: no Friday 5PM deploys!';
      careVi = 'Chiều tối rồi Sếp nhớ ăn tối đúng giờ nhé! Mọi Backlog cứ để em phụ trông cho.';
      careEn = 'Evening already — remember to eat dinner on time! I will watch the backlog.';
    }
    const weather = getWeatherInfo();
    return { clock: `${hh}:${m}:${sec}`, hour: h, period, icon, greetVi, greetEn, careVi, careEn, weather };
  }

  function getEmpireStatusReport() {
    const s = S();
    const bn = window.VibeCode.BigNum;
    const eco = window.VibeCode.Economy;
    const pres = window.VibeCode.Prestige;
    const ep = getExpProgress();
    const ms = eco.getActiveMilestone();
    const certCount = Object.keys(s.certificates || {}).length;
    const rank = getPlayerRank();
    if (s.lang === 'en') {
      return `📊 STATUS REPORT — ${rank.en} (Lv.${ep.level}/${ep.cap}, ${ep.pct.toFixed(0)}% EXP) | Output: ${bn.format(eco.getTapPower())}/tap & ${bn.format(eco.getAutoRate())}/s | Sprint v${s.sprint}.0 PR: ${pres.getProgressPct().toFixed(1)}% | Roadmap: ${ms.pct}% | Certs: ${certCount}/5 | Bugs fixed: ${s.stats.bugsFixed}. ${getBestAdvice()}`;
    }
    return `📊 BÁO CÁO TÌNH HÌNH — ${rank.vi} (Lv.${ep.level}/${ep.cap}, ${ep.pct.toFixed(0)}% EXP) | Sản lượng: ${bn.format(eco.getTapPower())}/tap & ${bn.format(eco.getAutoRate())}/s | Merge PR v${s.sprint}.0: ${pres.getProgressPct().toFixed(1)}% | Roadmap: ${ms.pct}% | Chứng chỉ: ${certCount}/5 | Bug đã sửa: ${s.stats.bugsFixed}. ${getBestAdvice()}`;
  }

  // Periodic Auto-Assistant execution (runs inside Loop; cadence scales faster with Affection & Tier 10!)
  const AUTO_KEYS = [
    { key: 'autoShip',       reqLevel: 10 },
    { key: 'autoFixBug',     reqLevel: 30 },
    { key: 'autoUpgrade',    reqLevel: 50 },
    { key: 'autoVibe',       reqLevel: 80 },
    { key: 'autoVibePrompt', reqLevel: 120 },
    { key: 'autoCoffee',     reqLevel: 200 },
    { key: 'autoRefactor',   reqLevel: 200 },
    { key: 'autoSev1',       reqLevel: 250 },
    { key: 'autoAscend',     reqLevel: 300 }
  ];

  let autoAcc = 0;
  let lastAutoAction = null;

  function getAutoPilotInterval() {
    const lv = S().level || 1;
    const asc = S().ascension || 0;
    const base = Math.max(0.8, 2.2 - asc * 0.12);
    return lv >= 300 ? Math.max(0.6, +(base - 0.2).toFixed(2)) : +base.toFixed(2);
  }

  function hasTrioOverclock() {
    return (S().level || 1) >= 300;
  }

  function setAllAutoPilot(enabled) {
    const s = S();
    const a = s.assistant;
    if (!a) return 0;
    const lv = s.level || 1;
    let count = 0;
    AUTO_KEYS.forEach(item => {
      if (lv >= item.reqLevel) {
        a[item.key] = !!enabled;
        count += 1;
      }
    });
    window.VibeCode.Storage.save();
    return count;
  }

  function getLastAutoAction() {
    return lastAutoAction;
  }

  function recordAuto(vi, en, celebrate) {
    lastAutoAction = { vi, en, ts: Date.now() };
    if (celebrate && window.VibeCode.DeskCanvas && window.VibeCode.DeskCanvas.triggerCelebrate) {
      window.VibeCode.DeskCanvas.triggerCelebrate();
    }
  }

  function tickAssistant(dt) {
    const s = S();
    const a = s.assistant;
    if (!a) return;
    if (a.coffeeCd > 0) a.coffeeCd = Math.max(0, a.coffeeCd - dt);
    if (a.coffeeBuffTimer > 0) a.coffeeBuffTimer = Math.max(0, a.coffeeBuffTimer - dt);
    if (a.patCd > 0) a.patCd = Math.max(0, a.patCd - dt);
    if (a.rpsCd > 0) a.rpsCd = Math.max(0, a.rpsCd - dt);
    if (a.bobaBoostTimer > 0) a.bobaBoostTimer = Math.max(0, a.bobaBoostTimer - dt);

    autoAcc += dt;
    const interval = getAutoPilotInterval();
    if (autoAcc < interval) return;
    autoAcc = 0;

    const lv = s.level || 1;
    const eco = window.VibeCode.Economy;
    const ev = window.VibeCode.EventsUI;
    let acted = false;

    // Tier 10 (Lv.300+): Auto-Ascend Breakthrough
    if (lv >= 300 && a.autoAscend && canAscend()) {
      const res = executeAscension(true);
      if (res) {
        acted = true;
        recordAuto(
          `🚀 Tự Đột Phá lên Lv.${res.newLevel} (+${res.coinsGain}🪙, +${res.commitsGain}₡)!`,
          `🚀 Auto-Ascended to Lv.${res.newLevel} (+${res.coinsGain}🪙, +${res.commitsGain}₡)!`,
          true
        );
        if (window.VibeCode.Views) {
          window.VibeCode.Views.showToast(s.lang === 'en'
            ? `🌠 Aria Auto-Ascended! Lv.${res.newLevel} (+${res.coinsGain}🪙)`
            : `🌠 Aria tự Chuyển Cấp! Lv.${res.newLevel} (+${res.coinsGain}🪙)`);
          window.VibeCode.Views.renderAll();
        }
      }
    }

    // Tier 9 (Lv.250+): Auto-Resolve SEV-1 Emergency
    if (lv >= 250 && a.autoSev1 && ev && ev.autoStepSev1) {
      const sevRes = ev.autoStepSev1();
      if (sevRes) {
        acted = true;
        if (sevRes.resolved) {
          recordAuto('🚨 Đã tự dập tắt sự cố SEV-1 & thu trọn Rương thưởng!', '🚨 Auto-resolved SEV-1 outage & claimed Hero Chest!', true);
        } else {
          recordAuto('🚨 Đang tự ứng cứu SEV-1 Production...', '🚨 Auto-mitigating SEV-1 outage...', false);
        }
      }
    }

    // Tier 8 (Lv.200+): Auto-Brew Coffee
    if (lv >= 200 && a.autoCoffee && a.coffeeCd <= 0) {
      const cRes = brewCoffee();
      if (cRes) {
        acted = true;
        recordAuto(`☕ Tự pha Cà Phê x${cRes.mult} (${cRes.dur}s) & -15% Debt!`, `☕ Auto-brewed x${cRes.mult} Coffee (${cRes.dur}s) & -15% Debt!`, true);
      }
    }

    // Tier 8 (Lv.200+): Auto-Refactor Tech Debt (when >= 45%)
    if (lv >= 200 && a.autoRefactor && ev && ev.autoRefactorDebt) {
      const rRes = ev.autoRefactorDebt();
      if (rRes) {
        acted = true;
        recordAuto(`🧹 Tự Refactor dọn -${rRes.reduced}% Tech Debt (+20% Code Sạch)!`, `🧹 Auto-Refactored -${rRes.reduced}% Tech Debt (+20% Clean Code)!`, true);
      }
    }

    // Tier 6 (Lv.120+): Real Auto-Vibe Prompt (safe risk & healthy Tech Debt)
    if (lv >= 120 && a.autoVibePrompt && ev && ev.autoTriggerVibePrompt) {
      const vRes = ev.autoTriggerVibePrompt();
      if (vRes) {
        acted = true;
        if (vRes.jackpot) {
          recordAuto(`✨ Auto-Vibe trúng Jackpot x${vRes.mult} (${vRes.dur}s)!`, `✨ Auto-Vibe hit x${vRes.mult} Jackpot (${vRes.dur}s)!`, true);
        } else {
          recordAuto('🌪️ Auto-Vibe gặp ảo giác — đang gọi Auto-Fix dọn Bug!', '🌪️ Auto-Vibe hallucinated — Auto-Fix clearing bugs!', false);
        }
      }
    }

    // Tier 2 (Lv.10+): Auto-Ship Backlog
    if (lv >= 10 && a.autoShip && Array.isArray(s.backlog)) {
      const ready = s.backlog.find(t => t.progress >= t.goal);
      if (ready && eco.shipTicket(ready.uid)) {
        acted = true;
        recordAuto('📦 Đã tự Ship 1 Ticket Backlog hoàn thành!', '📦 Auto-shipped a completed Backlog ticket!', false);
      }
    }

    // Tier 3 (Lv.30+): Auto-Fix Bugs on Logs
    if (lv >= 30 && a.autoFixBug) {
      const activeBug = document.querySelector('#logsFeed .bug-active');
      if (activeBug) {
        activeBug.click();
        acted = true;
        recordAuto('🐛 Đã tự vá 1 Bug đỏ trên System Logs!', '🐛 Auto-fixed a red Bug on System Logs!', false);
      }
    }

    // Tier 4 (Lv.50+): Smart Auto-Upgrade Shop (buys cheapest affordable Tap/Auto)
    if (lv >= 50 && a.autoUpgrade) {
      const d = window.VibeCode.Data;
      const bn = window.VibeCode.BigNum;
      const disc = eco.getCostDiscount();
      let pick = null;
      d.AUTO_UPGRADES.forEach(u => {
        const c = bn.bulkCost(u.baseCost, u.growth, s.autoLevels[u.id] || 0, 1, disc);
        if (s.lines >= c && (!pick || c < pick.c)) pick = { cat: 'auto', id: u.id, c, name: u.name };
      });
      d.TAP_UPGRADES.forEach(u => {
        const c = bn.bulkCost(u.baseCost, u.growth, s.tapLevels[u.id] || 0, 1, disc);
        if (s.lines >= c && (!pick || c < pick.c)) pick = { cat: 'tap', id: u.id, c, name: u.name };
      });
      if (pick && eco.buyUpgrade(pick.cat, pick.id)) {
        acted = true;
        recordAuto(`🛒 Tự nâng cấp Shop: ${pick.name}`, `🛒 Auto-upgraded Shop: ${pick.name}`, false);
      }
    }

    // Tier 5 (Lv.80+): Auto-VibeSystems
    if (lv >= 80 && a.autoVibe) {
      const pillars = window.VibeCode.VibeSystemsData.PILLARS;
      let pick = null;
      pillars.forEach(p => {
        p.tiers.forEach(t => {
          const c = eco.getVibeCost(t);
          if (s.lines >= c && (!pick || c < pick.c)) pick = { id: t.id, c, name: t.name };
        });
      });
      if (pick && eco.buyVibeUnit(pick.id)) {
        acted = true;
        recordAuto(`♾️ Tự mua dây chuyền: ${pick.name}`, `♾️ Auto-bought VibeSystem: ${pick.name}`, false);
      }
    }

    if (acted && window.VibeCode.Views) {
      window.VibeCode.Views.renderBacklog();
    }
  }

  return {
    ASSISTANT_TIERS,
    PLAYER_TIERS,
    OUTFITS,
    ASCENSION_PERKS,
    AUTO_KEYS,
    getActivePerk,
    getAscensionPerkDraft,
    setAscensionPerk,
    xpForLevel,
    getLevelCap,
    addExp,
    canAscend,
    getExpProgress,
    executeAscension,
    getPlayerRank,
    getAssistantTier,
    getLevelAndAscensionMult,
    hasCompanionHalo,
    getAutoPilotInterval,
    hasTrioOverclock,
    setAllAutoPilot,
    getLastAutoAction,
    getCompanionGlobalMult,
    getAccessoryTapMult,
    getAccessoryBugMult,
    getAffectionQuizMult,
    patAria,
    getOutfit,
    brewCoffee,
    getBestAdvice,
    getWeatherInfo,
    getRealTimeInfo,
    getEmpireStatusReport,
    tickAssistant
  };
})();
