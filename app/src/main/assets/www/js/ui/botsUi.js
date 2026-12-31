// Companion Robot Evolution (Mk.I -> Mk.V, Lv.30), 3 Specialized Chips per Bot, Custom Names,
// Trio Overdrive (Sync 0-100%, Canvas Click) & Bot Squad Missions (3m / 10m / 25m, Passive Paused While Away)
window.VibeCode = window.VibeCode || {};

window.VibeCode.BotsUI = (function () {
  const MAX_LV = 30;

  const AI_COLORS = [
    { id: 'cyan',    name: 'Cyan Core',      hex: '#38bdf8', hi: '#e0f2fe', ring: 'rgba(56,189,248,' },
    { id: 'emerald', name: 'Emerald Matrix', hex: '#3fb950', hi: '#bbf7d0', ring: 'rgba(63,185,80,' },
    { id: 'magenta', name: 'Neon Magenta',   hex: '#e879f9', hi: '#fae8ff', ring: 'rgba(232,121,249,' },
    { id: 'gold',    name: 'Solar Gold',     hex: '#facc15', hi: '#fef9c3', ring: 'rgba(250,204,21,' }
  ];

  const CODE_ACCESSORIES = [
    { id: 'none',       vi: '🤖 Mặc định',       en: '🤖 Classic' },
    { id: 'shades',     vi: '🕶️ Kính Râm Ngầu',  en: '🕶️ Cool Shades' },
    { id: 'headphones', vi: '🎧 Tai Nghe RGB',   en: '🎧 Gaming Headset' },
    { id: 'wizard',     vi: '🎩 Mũ Pháp Sư',     en: '🎩 Dev Wizard Hat' }
  ];

  const AI_MARKS = [
    { mk: 1, req: 0,  label: 'Mk.I',  vi: 'Drone Tập Sự',      en: 'Scout Drone',     visVi: 'Thân bay cơ bản',                 visEn: 'Base hover chassis' },
    { mk: 2, req: 5,  label: 'Mk.II', vi: 'Cảm Biến Kép',      en: 'Dual Sensor',     visVi: '2 ăng-ten hologram',              visEn: 'Dual holo antennas' },
    { mk: 3, req: 10, label: 'Mk.III',vi: 'Lõi Quang Học',     en: 'Holo Core',       visVi: 'Vòng năng lượng xoay quanh thân', visEn: 'Orbiting energy ring' },
    { mk: 4, req: 20, label: 'Mk.IV', vi: 'Đội Hình Vệ Tinh',  en: 'Satellite Swarm', visVi: '2 drone vệ tinh hộ tống',         visEn: '2 escort mini-drones' },
    { mk: 5, req: 30, label: 'Mk.V',  vi: 'Quantum Oracle',    en: 'Quantum Oracle',  visVi: 'Lõi cầu vồng + tia quét dữ liệu', visEn: 'Prism core + scan beam' }
  ];

  const CODE_MARKS = [
    { mk: 1, req: 0,  label: 'Mk.I',  vi: 'Bot Gõ Phím',       en: 'Keybot Unit',     visVi: 'Khung máy cổ điển',               visEn: 'Classic pixel chassis' },
    { mk: 2, req: 5,  label: 'Mk.II', vi: 'Song Thủ Cơ Khí',   en: 'Twin-Arm Coder',  visVi: 'Tay cơ khí đôi gõ liên thanh',    visEn: 'Animated dual typing arms' },
    { mk: 3, req: 10, label: 'Mk.III',vi: 'Mặt Biểu Cảm LED',  en: 'Emote Cyberbot',  visVi: 'Màn hình biểu cảm ^ ^ / >_< / ⚡', visEn: 'Dynamic LED expressions' },
    { mk: 4, req: 20, label: 'Mk.IV', vi: 'Phản Lực RGB',      en: 'Jetpack Dev',     visVi: 'Giày phản lực bay RGB',           visEn: 'RGB thruster jet boots' },
    { mk: 5, req: 30, label: 'Mk.V',  vi: 'Mecha Compiler',    en: 'Mecha Compiler',  visVi: 'Giáp Titan + tia sét Crit xanh',  visEn: 'Titan armor + Crit arcs' }
  ];

  const AI_CHIPS = [
    {
      id: 'saas', icon: '📈',
      nameVi: 'SaaS Growth Chip', nameEn: 'SaaS Growth Chip',
      descVi: '+30% Active Users (DAU) & +25% thu nhập Commits từ Sản Phẩm đã Ship',
      descEn: '+30% Active Users (DAU) & +25% Shipped Product Commits/min'
    },
    {
      id: 'sentinel', icon: '🛡️',
      nameVi: 'Sentinel Chip', nameEn: 'Sentinel Chip',
      descVi: 'Tự hạ -0.6% Tech Debt/giây & +35% thưởng diệt Bug / SEV-1',
      descEn: 'Passively clears -0.6% Tech Debt/s & +35% Bug / SEV-1 rewards'
    },
    {
      id: 'tutor', icon: '🎓',
      nameVi: 'Tutor Chip', nameEn: 'Tutor Chip',
      descVi: '+25% tốc độ EXP Level & +30% thưởng Learn Quiz',
      descEn: '+25% Level EXP gain & +30% Learn Quiz rewards'
    }
  ];

  const CODE_CHIPS = [
    {
      id: 'turbo', icon: '⚡',
      nameVi: 'Turbo Chip', nameEn: 'Turbo Chip',
      descVi: '+50% tốc độ tự động gõ (Auto-Tap/giây) của Code Bot',
      descEn: '+50% Code Bot passive Auto-Tap speed'
    },
    {
      id: 'sniper', icon: '💥',
      nameVi: 'Crit Sniper Chip', nameEn: 'Crit Sniper Chip',
      descVi: '+15% tỉ lệ Crit cho mỗi cú gõ Bot & 25% rớt +1₡ khi Bot Crit',
      descEn: '+15% Crit Chance on Bot taps & 25% chance to drop +1₡ on Bot Crit'
    },
    {
      id: 'backlog', icon: '📦',
      nameVi: 'Backlog Crusher Chip', nameEn: 'Backlog Crusher Chip',
      descVi: 'Mỗi 10 cú gõ của Code Bot tự cộng thẳng tiến độ Backlog & Sprint PR',
      descEn: 'Every 10 Code Bot taps injects bonus progress into Backlog & Sprint PR'
    }
  ];

  // Bot Squad Missions (3m / 10m / 25m — NO VibeStock; Bot's passive is PAUSED while flying!)
  const MISSIONS = [
    {
      id: 'bounty', icon: '🐛', dur: 180, labelVi: '3 phút', labelEn: '3 min',
      nameVi: 'Săn Bug Bounty', nameEn: 'Bug Bounty Hunt',
      descVi: 'Thưởng Commits ₡ + Lines + giảm -20% Tech Debt',
      descEn: 'Rewards Commits ₡ + Lines + clears -20% Tech Debt',
      baseCommits: 14, baseCoins: 0, lineSec: 45, boost: null
    },
    {
      id: 'cluster', icon: '⚙️', dur: 600, labelVi: '10 phút', labelEn: '10 min',
      nameVi: 'Khai Thác Cloud Cluster', nameEn: 'Cloud Cluster Raid',
      descVi: 'Thưởng lớn Commits ₡ + 1 Auto Boost + Lines',
      descEn: 'Big Commits ₡ + 1 Auto Boost + Lines',
      baseCommits: 38, baseCoins: 0, lineSec: 120, boost: 'auto_boost'
    },
    {
      id: 'expedition', icon: '🪙', dur: 1500, labelVi: '25 phút', labelEn: '25 min',
      nameVi: 'Viễn Chinh Tech Coins', nameEn: 'Tech Coin Expedition',
      descVi: 'Thưởng Tech Coins 🪙 + rất nhiều Commits ₡ + Lines',
      descEn: 'Rewards Tech Coins 🪙 + huge Commits ₡ + Lines',
      baseCommits: 85, baseCoins: 2, lineSec: 260, boost: null
    }
  ];

  let rainAcc = 0;
  let sentinelAcc = 0;
  const launchAnim = { ai: 0, code: 0 }; // >0 plays upward rocket takeoff animation on DeskCanvas!

  function S() { return window.VibeCode.State.data; }
  function BN() { return window.VibeCode.BigNum; }
  function isEn() { return S().lang === 'en'; }
  function Views() { return window.VibeCode.Views; }

  function ensureBots() {
    const s = S();
    if (!s.bots || typeof s.bots !== 'object') {
      s.bots = {};
    }
    const b = s.bots;
    if (typeof b.aiLv !== 'number') b.aiLv = 0;
    if (!b.aiColor) b.aiColor = 'cyan';
    if (!b.aiName) b.aiName = 'AI Hover-Bot';
    if (!b.aiChip) b.aiChip = 'saas';
    if (typeof b.codeLv !== 'number') b.codeLv = 0;
    if (!b.codeAcc) b.codeAcc = 'none';
    if (!b.codeName) b.codeName = 'Code Bot';
    if (!b.codeChip) b.codeChip = 'turbo';
    if (typeof b.syncPct !== 'number') b.syncPct = 0;
    if (typeof b.overdriveTimer !== 'number') b.overdriveTimer = 0;
    if (b.aiMission === undefined) b.aiMission = null;
    if (b.codeMission === undefined) b.codeMission = null;
    return b;
  }

  function getAiColorObj() {
    const id = ensureBots().aiColor || 'cyan';
    return AI_COLORS.find(c => c.id === id) || AI_COLORS[0];
  }

  function getBotMark(which) {
    const b = ensureBots();
    const lv = which === 'ai' ? (b.aiLv || 0) : (b.codeLv || 0);
    const list = which === 'ai' ? AI_MARKS : CODE_MARKS;
    let cur = list[0];
    for (let i = 0; i < list.length; i++) {
      if (lv >= list[i].req) cur = list[i];
    }
    return cur;
  }

  function isBotOnMission(which) {
    const b = ensureBots();
    const m = which === 'ai' ? b.aiMission : b.codeMission;
    return !!(m && m.endsAt && Date.now() < m.endsAt);
  }

  function getMissionTimeLeft(which) {
    const b = ensureBots();
    const m = which === 'ai' ? b.aiMission : b.codeMission;
    if (!m || !m.endsAt) return 0;
    return Math.max(0, Math.ceil((m.endsAt - Date.now()) / 1000));
  }

  function getLaunchAnim(which) {
    return launchAnim[which] || 0;
  }

  // Effective level & chip return 0 / null while that Bot is away on a Squad Mission (passive paused!)
  function getEffectiveAiLv() {
    const b = ensureBots();
    if (isBotOnMission('ai')) return 0;
    return b.aiLv || 0;
  }

  function getEffectiveCodeLv() {
    const b = ensureBots();
    if (isBotOnMission('code')) return 0;
    return b.codeLv || 0;
  }

  function getActiveAiChip() {
    const b = ensureBots();
    if (isBotOnMission('ai')) return null;
    return b.aiChip || 'saas';
  }

  function getActiveCodeChip() {
    const b = ensureBots();
    if (isBotOnMission('code')) return null;
    return b.codeChip || 'turbo';
  }

  function getUpgradeCost(lv) {
    return Math.ceil(8 * Math.pow(1.42, lv));
  }

  function upgradeAiBot() {
    const b = ensureBots();
    if (b.aiLv >= MAX_LV) return false;
    const cost = getUpgradeCost(b.aiLv);
    if (S().commits < cost) return false;
    const oldMk = getBotMark('ai').mk;
    S().commits -= cost;
    b.aiLv += 1;
    const newMk = getBotMark('ai');
    if (newMk.mk > oldMk && window.VibeCode.AriaExtras) {
      window.VibeCode.AriaExtras.addMemory('🤖', `${b.aiName} tiến hóa lên ${newMk.label} (${newMk.vi})!`, `${b.aiName} evolved to ${newMk.label} (${newMk.en})!`);
    }
    window.VibeCode.Storage.save();
    return { lv: b.aiLv, evolved: newMk.mk > oldMk ? newMk : null };
  }

  function upgradeCodeBot() {
    const b = ensureBots();
    if (b.codeLv >= MAX_LV) return false;
    const cost = getUpgradeCost(b.codeLv);
    if (S().commits < cost) return false;
    const oldMk = getBotMark('code').mk;
    S().commits -= cost;
    b.codeLv += 1;
    const newMk = getBotMark('code');
    if (newMk.mk > oldMk && window.VibeCode.AriaExtras) {
      window.VibeCode.AriaExtras.addMemory('💻', `${b.codeName} tiến hóa lên ${newMk.label} (${newMk.vi})!`, `${b.codeName} evolved to ${newMk.label} (${newMk.en})!`);
    }
    window.VibeCode.Storage.save();
    return { lv: b.codeLv, evolved: newMk.mk > oldMk ? newMk : null };
  }

  // --- TRIO OVERDRIVE (Sync 0..100%, clicked directly on DeskCanvas!) ---
  function addSync(amount) {
    const b = ensureBots();
    if (b.overdriveTimer > 0) return;
    b.syncPct = Math.min(100, (b.syncPct || 0) + (amount || 0));
  }

  function isOverdriveReady() {
    const b = ensureBots();
    return (b.syncPct || 0) >= 100 && (b.overdriveTimer || 0) <= 0;
  }

  function isOverdriveActive() {
    return (ensureBots().overdriveTimer || 0) > 0;
  }

  function getOverdriveMult() {
    return isOverdriveActive() ? 5 : 1;
  }

  function triggerTrioOverdrive() {
    const b = ensureBots();
    if (!isOverdriveReady()) return false;
    b.syncPct = 0;
    b.overdriveTimer = 20;
    rainAcc = 0;
    window.VibeCode.Storage.save();
    if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
    if (window.VibeCode.DeskCanvas) {
      window.VibeCode.DeskCanvas.triggerCelebrate();
      if (window.VibeCode.DeskCanvas.triggerGoldenHearts) window.VibeCode.DeskCanvas.triggerGoldenHearts();
    }
    const en = isEn();
    const aName = (S().assistant && S().assistant.name) || 'Aria';
    const msg = en
      ? `⚡ TRIO OVERDRIVE! ${b.aiName} + ${aName} + ${b.codeName} → x5 Global (20s) + Commit Rain!`
      : `⚡ HỢP THỂ TRIO OVERDRIVE! ${b.aiName} + ${aName} + ${b.codeName} → x5 Toàn Cục (20s) + Mưa Commits!`;
    if (Views()) Views().showToast(msg);
    if (window.VibeCode.Logs) window.VibeCode.Logs.appendLine('TRACE', msg, false);
    if (window.VibeCode.AriaExtras) {
      window.VibeCode.AriaExtras.addMemory('⚡', 'Kích hoạt chiêu Hợp Thể TRIO OVERDRIVE x5!', 'Activated TRIO OVERDRIVE x5 Fusion!');
    }
    return true;
  }

  // --- BOT SQUAD MISSIONS (3m / 10m / 25m) ---
  function startMission(which, missionId) {
    const b = ensureBots();
    const mDef = MISSIONS.find(x => x.id === missionId);
    if (!mDef || isBotOnMission(which)) return false;
    const now = Date.now();
    const obj = { id: mDef.id, startedAt: now, endsAt: now + mDef.dur * 1000, dur: mDef.dur };
    if (which === 'ai') b.aiMission = obj;
    else b.codeMission = obj;
    launchAnim[which] = 1.6;
    window.VibeCode.Storage.save();
    if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
    const botName = which === 'ai' ? b.aiName : b.codeName;
    const en = isEn();
    Views().showToast(en
      ? `🚀 ${botName} launched on ${mDef.nameEn} (${mDef.labelEn})! Passive paused until return.`
      : `🚀 ${botName} đã phóng tên lửa làm ${mDef.nameVi} (${mDef.labelVi})! Tạm tắt passive tới khi về.`);
    if (window.VibeCode.Logs) {
      window.VibeCode.Logs.appendLine('INFO', `🚀 [${botName}] Departed for ${en ? mDef.nameEn : mDef.nameVi} (${mDef.dur / 60}m).`, false);
    }
    Views().renderAll();
    return true;
  }

  function completeMission(which) {
    const s = S();
    const b = ensureBots();
    const m = which === 'ai' ? b.aiMission : b.codeMission;
    if (!m) return null;
    const mDef = MISSIONS.find(x => x.id === m.id) || MISSIONS[0];
    const lv = which === 'ai' ? (b.aiLv || 0) : (b.codeLv || 0);
    const scale = 1 + lv * 0.14;
    const eco = window.VibeCode.Economy;
    const commitsGain = Math.ceil(mDef.baseCommits * scale);
    const coinsGain = mDef.baseCoins > 0 ? Math.max(mDef.baseCoins, Math.round(mDef.baseCoins * (1 + lv * 0.08))) : 0;
    const linesGain = Math.max(300, Math.floor((eco.getAutoRate() + eco.getTapPower() * 2) * mDef.lineSec * (1 + lv * 0.06)));

    s.commits += commitsGain;
    if (coinsGain > 0) s.coins += coinsGain;
    eco.addLines(linesGain);
    if (mDef.id === 'bounty') eco.reduceTechDebt(20);
    if (mDef.boost) s.boostInv[mDef.boost] = (s.boostInv[mDef.boost] || 0) + 1;

    if (which === 'ai') b.aiMission = null;
    else b.codeMission = null;
    window.VibeCode.Storage.save();

    if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
    if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerCelebrate();
    const botName = which === 'ai' ? b.aiName : b.codeName;
    const en = isEn();
    const rewTxt = `+${commitsGain}₡${coinsGain ? ` • +${coinsGain}🪙` : ''}${mDef.boost ? ' • +1 Boost' : ''} • +${BN().format(linesGain)} Lines`;
    const msg = en
      ? `🛬 ${botName} returned from ${mDef.nameEn}! ${rewTxt}`
      : `🛬 ${botName} đã đáp xuống sau ${mDef.nameVi}! ${rewTxt}`;
    Views().showToast(msg);
    if (window.VibeCode.Logs) window.VibeCode.Logs.appendLine('TRACE', msg, false);
    Views().renderAll();
    return { commitsGain, coinsGain, linesGain };
  }

  function tickBots(dt) {
    const b = ensureBots();
    if (launchAnim.ai > 0) launchAnim.ai = Math.max(0, launchAnim.ai - dt);
    if (launchAnim.code > 0) launchAnim.code = Math.max(0, launchAnim.code - dt);

    // Passive Sync charge when at least 1 bot is active at desk
    if (b.overdriveTimer <= 0) {
      const activeCount = (getEffectiveAiLv() > 0 ? 1 : 0) + (getEffectiveCodeLv() > 0 ? 1 : 0);
      if (activeCount > 0) addSync(dt * (0.35 * activeCount));
    } else {
      // Trio Overdrive active: countdown + Commit Rain (+1₡ every 2s)
      b.overdriveTimer = Math.max(0, b.overdriveTimer - dt);
      rainAcc += dt;
      if (rainAcc >= 2.0) {
        rainAcc -= 2.0;
        S().commits += 1;
      }
    }

    // AI Sentinel Chip passive Tech Debt reduction (-0.6%/s while AI Bot is at desk)
    if (getActiveAiChip() === 'sentinel') {
      sentinelAcc += dt;
      if (sentinelAcc >= 1.0) {
        sentinelAcc -= 1.0;
        if (window.VibeCode.Economy) window.VibeCode.Economy.reduceTechDebt(0.6);
      }
    }

    // Auto-complete finished Squad Missions
    const now = Date.now();
    if (b.aiMission && b.aiMission.endsAt && now >= b.aiMission.endsAt) {
      completeMission('ai');
    }
    if (b.codeMission && b.codeMission.endsAt && now >= b.codeMission.endsAt) {
      completeMission('code');
    }
  }

  function renderMissionBox(which, en) {
    const b = ensureBots();
    const m = which === 'ai' ? b.aiMission : b.codeMission;
    if (m && m.endsAt > Date.now()) {
      const left = getMissionTimeLeft(which);
      const mDef = MISSIONS.find(x => x.id === m.id) || MISSIONS[0];
      const pct = Math.min(100, Math.round(((m.dur - left) / m.dur) * 100));
      return `
        <div class="aria-box" style="border-color:rgba(250,204,21,0.5)">
          <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;color:#fde047">
            <span>🚀 ${en ? 'ON MISSION:' : 'ĐANG LÀM PHI VỤ:'} ${mDef.icon} ${en ? mDef.nameEn : mDef.nameVi}</span>
            <span>⏱ ${BN().formatTime(left)}</span>
          </div>
          <div class="pr-bar" style="margin:5px 0"><div class="pr-fill" style="width:${pct}%"></div></div>
          <div style="font-size:10px;color:var(--text-dim)">
            ${en ? 'Passive buffs are temporarily paused while this bot is flying.' : 'Passive của Bot này đang tạm ẩn trong lúc bay làm nhiệm vụ.'}
          </div>
        </div>
      `;
    }
    return `
      <div class="aria-box">
        <div style="font-weight:800;font-size:11px;color:#facc15;margin-bottom:5px">
          🚀 ${en ? 'BOT SQUAD MISSIONS (PASSIVE PAUSED WHILE AWAY)' : 'PHI VỤ ROBOT (TẠM ẨN PASSIVE KHI BAY ĐI)'}
        </div>
        <div class="aria-tier-list">
          ${MISSIONS.map(ms => `
            <div class="aria-tier-row">
              <div style="flex:1">
                <strong>${ms.icon} ${en ? ms.nameEn : ms.nameVi} (${en ? ms.labelEn : ms.labelVi})</strong>
                <div style="font-size:9.5px;color:var(--text-dim)">${en ? ms.descEn : ms.descVi}</div>
              </div>
              <button class="ship-btn" data-bot-mission="${ms.id}">${en ? 'Launch' : 'Phóng'}</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function openAiBotModal() {
    const b = ensureBots();
    const en = isEn();
    const lv = b.aiLv || 0;
    const mk = getBotMark('ai');
    const effLv = getEffectiveAiLv();
    const away = isBotOnMission('ai');
    const maxed = lv >= MAX_LV;
    const cost = getUpgradeCost(lv);
    const canBuy = !maxed && S().commits >= cost;

    const html = `
      <div class="aria-hero" style="padding:8px 10px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
          <span style="font-size:11px;color:var(--accent);font-weight:800">🤖 ${b.aiName.replace(/</g, '&lt;')} • ${mk.label} (${en ? mk.en : mk.vi}) • Lv.${lv}/${MAX_LV}</span>
          <span style="font-size:10px;color:${away ? '#facc15' : 'var(--green)'};font-weight:800">${away ? (en ? '🚀 AWAY' : '🚀 ĐANG BAY') : '● ONLINE'}</span>
        </div>
        <div style="font-size:10px;color:var(--text-dim);margin-top:3px">
          ${en ? `32-Bit Form: ${mk.visEn} • Trio Sync: ${Math.floor(b.syncPct || 0)}%` : `Hình thái 32-Bit: ${mk.visVi} • Thanh Sync Hợp Thể: ${Math.floor(b.syncPct || 0)}%`}
        </div>
      </div>

      <div class="aria-box">
        <div class="stats-grid" style="margin-bottom:8px">
          <div class="stat-cell"><span>${en ? 'Hallucination Shield' : 'Giảm ảo giác AI'}</span><strong style="color:var(--green)">-${Math.min(80, effLv * 3)}%</strong></div>
          <div class="stat-cell"><span>VibeSystems Boost</span><strong style="color:var(--accent)">+${effLv * 15}%</strong></div>
          <div class="stat-cell"><span>${en ? '8s Auto Harvest' : 'Thu hoạch mỗi 8s'}</span><strong style="color:var(--yellow)">${effLv > 0 ? `+${(effLv * 2.5).toFixed(1)}s` : (away ? 'Paused' : 'Off')}</strong></div>
          <div class="stat-cell"><span>${en ? 'Your Commits' : 'Commits hiện có'}</span><strong style="color:var(--purple)">₡ ${BN().formatInt(S().commits)}</strong></div>
        </div>
        <button id="btnUpgAiBot" class="merge-btn" ${canBuy ? '' : 'disabled'}>
          ${maxed
            ? `MAX LEVEL (Lv.${MAX_LV} • Mk.V) ✓`
            : (en ? `⬆️ Upgrade ${b.aiName} (₡ ${BN().formatInt(cost)})` : `⬆️ Nâng cấp ${b.aiName} (₡ ${BN().formatInt(cost)})`)}
        </button>
      </div>

      <div class="aria-box">
        <div style="font-weight:800;font-size:11px;color:var(--purple);margin-bottom:5px">🧩 ${en ? 'SPECIALIZED AI CHIP (SWITCH ANYTIME)' : 'CHIP CHUYÊN BIỆT (ĐỔI TỰ DO)'}</div>
        <div class="aria-tier-list">
          ${AI_CHIPS.map(ch => `
            <button type="button" class="aria-tier-row ${b.aiChip === ch.id ? 'ok' : ''}" data-ai-chip="${ch.id}" style="width:100%;text-align:left;cursor:pointer;font-family:inherit;color:var(--text)">
              <div style="flex:1">
                <strong>${ch.icon} ${en ? ch.nameEn : ch.nameVi}</strong>
                <div style="font-size:9.5px;color:var(--text-dim)">${en ? ch.descEn : ch.descVi}</div>
              </div>
              <span style="font-size:10px;font-weight:800;color:var(--green)">${b.aiChip === ch.id ? '✓ ON' : ''}</span>
            </button>
          `).join('')}
        </div>
      </div>

      ${renderMissionBox('ai', en)}

      <div class="aria-box">
        <div style="font-weight:800;font-size:11px;color:var(--accent);margin-bottom:5px">🎨 ${en ? 'RENAME & CORE COLOR' : 'ĐỔI TÊN & MÀU LÕI NĂNG LƯỢNG'}</div>
        <div style="display:flex;gap:5px;margin-bottom:6px">
          <input id="aiNameInput" class="name-input" maxlength="18" value="${b.aiName.replace(/"/g, '&quot;')}" placeholder="AI Hover-Bot"/>
          <button id="btnSaveAiName" class="act-btn">${en ? 'Save' : 'Lưu'}</button>
        </div>
        <div class="theme-grid">
          ${AI_COLORS.map(c => `
            <button class="theme-btn ${b.aiColor === c.id ? 'active' : ''}" data-ai-col="${c.id}">
              <span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${c.hex};margin-right:5px"></span>${c.name}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="review-actions">
        <button id="btnBotVibeShortcut" class="act-btn" style="padding:9px">✨ Vibe Prompting</button>
        <button id="btnSwitchToCodeBot" class="btn-sec" style="padding:9px">💻 ${b.codeName.replace(/</g, '&lt;')} →</button>
      </div>
    `;

    Views().openModal(`🤖 ${b.aiName} (${mk.label})`, html);

    document.getElementById('btnUpgAiBot').addEventListener('click', () => {
      const res = upgradeAiBot();
      if (res) {
        if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
        Views().showToast(res.evolved
          ? `🌟 ${b.aiName} EVOLVED → ${res.evolved.label} (${en ? res.evolved.en : res.evolved.vi})!`
          : `🤖 ${b.aiName} Lv.${res.lv}!`);
        Views().renderAll();
        openAiBotModal();
      }
    });
    document.querySelectorAll('[data-ai-chip]').forEach(btn => {
      btn.addEventListener('click', () => {
        b.aiChip = btn.dataset.aiChip;
        window.VibeCode.Storage.save();
        if (window.VibeCode.Audio) window.VibeCode.Audio.keyClick(true);
        Views().renderAll();
        openAiBotModal();
      });
    });
    document.querySelectorAll('[data-bot-mission]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (startMission('ai', btn.dataset.botMission)) openAiBotModal();
      });
    });
    document.getElementById('btnSaveAiName').addEventListener('click', () => {
      const v = document.getElementById('aiNameInput').value.trim();
      if (v) { b.aiName = v.slice(0, 18); window.VibeCode.Storage.save(); openAiBotModal(); }
    });
    document.querySelectorAll('[data-ai-col]').forEach(btn => {
      btn.addEventListener('click', () => {
        b.aiColor = btn.dataset.aiCol;
        window.VibeCode.Storage.save();
        openAiBotModal();
      });
    });
    document.getElementById('btnBotVibeShortcut').addEventListener('click', () => {
      Views().closeModal();
      if (window.VibeCode.EventsUI) window.VibeCode.EventsUI.openVibePrompt();
    });
    document.getElementById('btnSwitchToCodeBot').addEventListener('click', openCodeBotModal);
  }

  function openCodeBotModal() {
    const b = ensureBots();
    const en = isEn();
    const lv = b.codeLv || 0;
    const mk = getBotMark('code');
    const effLv = getEffectiveCodeLv();
    const away = isBotOnMission('code');
    const maxed = lv >= MAX_LV;
    const cost = getUpgradeCost(lv);
    const canBuy = !maxed && S().commits >= cost;
    const turboMult = getActiveCodeChip() === 'turbo' ? 1.5 : 1;

    const html = `
      <div class="aria-hero" style="padding:8px 10px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
          <span style="font-size:11px;color:var(--green);font-weight:800">💻 ${b.codeName.replace(/</g, '&lt;')} • ${mk.label} (${en ? mk.en : mk.vi}) • Lv.${lv}/${MAX_LV}</span>
          <span style="font-size:10px;color:${away ? '#facc15' : 'var(--green)'};font-weight:800">${away ? (en ? '🚀 AWAY' : '🚀 ĐANG BAY') : '● ONLINE'}</span>
        </div>
        <div style="font-size:10px;color:var(--text-dim);margin-top:3px">
          ${en ? `32-Bit Form: ${mk.visEn} • Trio Sync: ${Math.floor(b.syncPct || 0)}%` : `Hình thái 32-Bit: ${mk.visVi} • Thanh Sync Hợp Thể: ${Math.floor(b.syncPct || 0)}%`}
        </div>
      </div>

      <div class="aria-box">
        <div class="stats-grid" style="margin-bottom:8px">
          <div class="stat-cell"><span>${en ? 'Passive Auto-Tap' : 'Tự động gõ code'}</span><strong style="color:var(--green)">${away ? 'Paused' : `${(effLv * 0.8 * turboMult).toFixed(1)} taps/s`}</strong></div>
          <div class="stat-cell"><span>${en ? 'Tap Power Bonus' : 'Tăng lực Tap'}</span><strong style="color:var(--accent)">+${effLv * 12}%</strong></div>
          <div class="stat-cell"><span>${en ? 'Current Accessory' : 'Phụ kiện đang đeo'}</span><strong>${CODE_ACCESSORIES.find(a => a.id === b.codeAcc)?.[en ? 'en' : 'vi'] || 'Classic'}</strong></div>
          <div class="stat-cell"><span>${en ? 'Your Commits' : 'Commits hiện có'}</span><strong style="color:var(--purple)">₡ ${BN().formatInt(S().commits)}</strong></div>
        </div>
        <button id="btnUpgCodeBot" class="merge-btn" ${canBuy ? '' : 'disabled'}>
          ${maxed
            ? `MAX LEVEL (Lv.${MAX_LV} • Mk.V) ✓`
            : (en ? `⬆️ Upgrade ${b.codeName} (₡ ${BN().formatInt(cost)})` : `⬆️ Nâng cấp ${b.codeName} (₡ ${BN().formatInt(cost)})`)}
        </button>
      </div>

      <div class="aria-box">
        <div style="font-weight:800;font-size:11px;color:var(--purple);margin-bottom:5px">🧩 ${en ? 'SPECIALIZED CODE CHIP (SWITCH ANYTIME)' : 'CHIP CHUYÊN BIỆT (ĐỔI TỰ DO)'}</div>
        <div class="aria-tier-list">
          ${CODE_CHIPS.map(ch => `
            <button type="button" class="aria-tier-row ${b.codeChip === ch.id ? 'ok' : ''}" data-code-chip="${ch.id}" style="width:100%;text-align:left;cursor:pointer;font-family:inherit;color:var(--text)">
              <div style="flex:1">
                <strong>${ch.icon} ${en ? ch.nameEn : ch.nameVi}</strong>
                <div style="font-size:9.5px;color:var(--text-dim)">${en ? ch.descEn : ch.descVi}</div>
              </div>
              <span style="font-size:10px;font-weight:800;color:var(--green)">${b.codeChip === ch.id ? '✓ ON' : ''}</span>
            </button>
          `).join('')}
        </div>
      </div>

      ${renderMissionBox('code', en)}

      <div class="aria-box">
        <div style="font-weight:800;font-size:11px;color:var(--yellow);margin-bottom:5px">🎩 ${en ? 'RENAME & 32-BIT ACCESSORIES' : 'ĐỔI TÊN & PHỤ KIỆN PIXEL 32-BIT'}</div>
        <div style="display:flex;gap:5px;margin-bottom:6px">
          <input id="codeNameInput" class="name-input" maxlength="18" value="${b.codeName.replace(/"/g, '&quot;')}" placeholder="Code Bot"/>
          <button id="btnSaveCodeName" class="act-btn">${en ? 'Save' : 'Lưu'}</button>
        </div>
        <div class="theme-grid">
          ${CODE_ACCESSORIES.map(acc => `
            <button class="theme-btn ${b.codeAcc === acc.id ? 'active' : ''}" data-code-acc="${acc.id}">
              ${en ? acc.en : acc.vi}
            </button>
          `).join('')}
        </div>
      </div>

      <button id="btnSwitchToAiBot" class="btn-sec" style="width:100%;padding:9px">← ${b.aiName.replace(/</g, '&lt;')}</button>
    `;

    Views().openModal(`💻 ${b.codeName} (${mk.label})`, html);

    document.getElementById('btnUpgCodeBot').addEventListener('click', () => {
      const res = upgradeCodeBot();
      if (res) {
        if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
        Views().showToast(res.evolved
          ? `🌟 ${b.codeName} EVOLVED → ${res.evolved.label} (${en ? res.evolved.en : res.evolved.vi})!`
          : `💻 ${b.codeName} Lv.${res.lv}!`);
        Views().renderAll();
        openCodeBotModal();
      }
    });
    document.querySelectorAll('[data-code-chip]').forEach(btn => {
      btn.addEventListener('click', () => {
        b.codeChip = btn.dataset.codeChip;
        window.VibeCode.Storage.save();
        if (window.VibeCode.Audio) window.VibeCode.Audio.keyClick(true);
        Views().renderAll();
        openCodeBotModal();
      });
    });
    document.querySelectorAll('[data-bot-mission]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (startMission('code', btn.dataset.botMission)) openCodeBotModal();
      });
    });
    document.getElementById('btnSaveCodeName').addEventListener('click', () => {
      const v = document.getElementById('codeNameInput').value.trim();
      if (v) { b.codeName = v.slice(0, 18); window.VibeCode.Storage.save(); openCodeBotModal(); }
    });
    document.querySelectorAll('[data-code-acc]').forEach(btn => {
      btn.addEventListener('click', () => {
        b.codeAcc = btn.dataset.codeAcc;
        window.VibeCode.Storage.save();
        openCodeBotModal();
      });
    });
    document.getElementById('btnSwitchToAiBot').addEventListener('click', openAiBotModal);
  }

  return {
    MAX_LV,
    AI_COLORS,
    CODE_ACCESSORIES,
    AI_MARKS,
    CODE_MARKS,
    AI_CHIPS,
    CODE_CHIPS,
    MISSIONS,
    ensureBots,
    getAiColorObj,
    getBotMark,
    isBotOnMission,
    getMissionTimeLeft,
    getLaunchAnim,
    getEffectiveAiLv,
    getEffectiveCodeLv,
    getActiveAiChip,
    getActiveCodeChip,
    getUpgradeCost,
    addSync,
    isOverdriveReady,
    isOverdriveActive,
    getOverdriveMult,
    triggerTrioOverdrive,
    startMission,
    completeMission,
    tickBots,
    openAiBotModal,
    openCodeBotModal
  };
})();
