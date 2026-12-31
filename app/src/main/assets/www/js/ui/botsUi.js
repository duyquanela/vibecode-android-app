// Companion Robot Evolution Modals: AI Hover-Bot (Left) & Code Bot (Right)
window.VibeCode = window.VibeCode || {};

window.VibeCode.BotsUI = (function () {
  const MAX_LV = 10;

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

  function S() { return window.VibeCode.State.data; }
  function isEn() { return S().lang === 'en'; }
  function Views() { return window.VibeCode.Views; }

  function ensureBots() {
    const s = S();
    if (!s.bots) s.bots = { aiLv: 0, aiColor: 'cyan', codeLv: 0, codeAcc: 'none' };
    return s.bots;
  }

  function getAiColorObj() {
    const id = ensureBots().aiColor || 'cyan';
    return AI_COLORS.find(c => c.id === id) || AI_COLORS[0];
  }

  function getUpgradeCost(lv) {
    return Math.ceil(8 * Math.pow(1.65, lv));
  }

  function upgradeAiBot() {
    const b = ensureBots();
    if (b.aiLv >= MAX_LV) return false;
    const cost = getUpgradeCost(b.aiLv);
    if (S().commits < cost) return false;
    S().commits -= cost;
    b.aiLv += 1;
    window.VibeCode.Storage.save();
    return true;
  }

  function upgradeCodeBot() {
    const b = ensureBots();
    if (b.codeLv >= MAX_LV) return false;
    const cost = getUpgradeCost(b.codeLv);
    if (S().commits < cost) return false;
    S().commits -= cost;
    b.codeLv += 1;
    window.VibeCode.Storage.save();
    return true;
  }

  function openAiBotModal() {
    const b = ensureBots();
    const en = isEn();
    const lv = b.aiLv || 0;
    const maxed = lv >= MAX_LV;
    const cost = getUpgradeCost(lv);
    const canBuy = !maxed && S().commits >= cost;

    const html = `
      <div class="aria-hero" style="padding:8px 10px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
          <span style="font-size:11px;color:var(--accent);font-weight:800">🤖 AI HOVER-BOT • Lv.${lv} / ${MAX_LV}</span>
          <button type="button" class="hint-dot-btn" data-hint-toggle="hint-ai-bot" title="${en ? 'About AI Hover-Bot' : 'Gợi ý AI Hover-Bot'}">?</button>
        </div>
        <div id="hint-ai-bot" class="hint-pop" hidden style="margin-bottom:0">
          ${en
            ? 'Your floating left-wing AI unit. Stabilizes Vibe Prompting hallucinations, supercharges VibeSystems, and harvests bonus Lines every 8s.'
            : 'Trợ thủ AI bay bên trái Aria. Giảm tỉ lệ ảo giác Vibe Prompting, tăng tốc dây chuyền VibeSystems và tự thu hoạch Lines mỗi 8 giây.'}
        </div>
      </div>

      <div class="aria-box">
        <div class="stats-grid" style="margin-bottom:8px">
          <div class="stat-cell"><span>${en ? 'Hallucination Shield' : 'Giảm ảo giác AI'}</span><strong style="color:var(--green)">-${lv * 4}%</strong></div>
          <div class="stat-cell"><span>VibeSystems Boost</span><strong style="color:var(--accent)">+${lv * 15}%</strong></div>
          <div class="stat-cell"><span>${en ? '8s Auto Harvest' : 'Thu hoạch mỗi 8s'}</span><strong style="color:var(--yellow)">${lv > 0 ? `+${(lv * 2.5).toFixed(1)}s` : 'Off'}</strong></div>
          <div class="stat-cell"><span>${en ? 'Your Commits' : 'Commits hiện có'}</span><strong style="color:var(--purple)">₡ ${window.VibeCode.BigNum.formatInt(S().commits)}</strong></div>
        </div>
        <button id="btnUpgAiBot" class="merge-btn" ${canBuy ? '' : 'disabled'}>
          ${maxed
            ? 'MAX LEVEL (Lv.10) ✓'
            : (en ? `⬆️ Upgrade AI Hover-Bot (₡ ${cost})` : `⬆️ Nâng cấp AI Hover-Bot (₡ ${cost})`)}
        </button>
      </div>

      <div class="aria-box">
        <div style="font-weight:800;font-size:11px;color:var(--accent);margin-bottom:6px">🎨 ${en ? 'ENERGY CORE & HOVER RING COLOR' : 'MÀU LÕI NĂNG LƯỢNG & VÒNG BAY'}</div>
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
        <button id="btnSwitchToCodeBot" class="btn-sec" style="padding:9px">🤖 ${en ? 'Switch to Code Bot →' : 'Chuyển sang Code Bot →'}</button>
      </div>
    `;

    Views().openModal('🤖 AI Hover-Bot', html);

    document.getElementById('btnUpgAiBot').addEventListener('click', () => {
      if (upgradeAiBot()) {
        if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
        Views().showToast(`🤖 AI Hover-Bot Lv.${b.aiLv}!`);
        Views().renderAll();
        openAiBotModal();
      }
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
    const maxed = lv >= MAX_LV;
    const cost = getUpgradeCost(lv);
    const canBuy = !maxed && S().commits >= cost;

    const html = `
      <div class="aria-hero" style="padding:8px 10px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
          <span style="font-size:11px;color:var(--green);font-weight:800">🤖 CODE BOT • Lv.${lv} / ${MAX_LV}</span>
          <button type="button" class="hint-dot-btn" data-hint-toggle="hint-code-bot" title="${en ? 'About Code Bot' : 'Gợi ý Code Bot'}">?</button>
        </div>
        <div id="hint-code-bot" class="hint-pop" hidden style="margin-bottom:0">
          ${en
            ? 'Your loyal right-wing mechanical coder! Permanently auto-taps WRITE_CODE() in the background and boosts every manual tap.'
            : 'Chiến hữu gõ code bên phải Aria! Tự động bấm WRITE_CODE() thụ động vĩnh viễn và tăng mạnh sức mạnh mỗi cú gõ tay.'}
        </div>
      </div>

      <div class="aria-box">
        <div class="stats-grid" style="margin-bottom:8px">
          <div class="stat-cell"><span>${en ? 'Passive Auto-Tap' : 'Tự động gõ code'}</span><strong style="color:var(--green)">${(lv * 0.8).toFixed(1)} taps/s</strong></div>
          <div class="stat-cell"><span>${en ? 'Tap Power Bonus' : 'Tăng lực Tap'}</span><strong style="color:var(--accent)">+${lv * 12}%</strong></div>
          <div class="stat-cell"><span>${en ? 'Current Accessory' : 'Phụ kiện đang đeo'}</span><strong>${CODE_ACCESSORIES.find(a => a.id === b.codeAcc)?.[en ? 'en' : 'vi'] || 'Classic'}</strong></div>
          <div class="stat-cell"><span>${en ? 'Your Commits' : 'Commits hiện có'}</span><strong style="color:var(--purple)">₡ ${window.VibeCode.BigNum.formatInt(S().commits)}</strong></div>
        </div>
        <button id="btnUpgCodeBot" class="merge-btn" ${canBuy ? '' : 'disabled'}>
          ${maxed
            ? 'MAX LEVEL (Lv.10) ✓'
            : (en ? `⬆️ Upgrade Code Bot (₡ ${cost})` : `⬆️ Nâng cấp Code Bot (₡ ${cost})`)}
        </button>
      </div>

      <div class="aria-box">
        <div style="font-weight:800;font-size:11px;color:var(--yellow);margin-bottom:6px">🎩 ${en ? 'PIXEL ACCESSORIES (32-BIT)' : 'PHỤ KIỆN PIXEL 32-BIT'}</div>
        <div class="theme-grid">
          ${CODE_ACCESSORIES.map(acc => `
            <button class="theme-btn ${b.codeAcc === acc.id ? 'active' : ''}" data-code-acc="${acc.id}">
              ${en ? acc.en : acc.vi}
            </button>
          `).join('')}
        </div>
      </div>

      <button id="btnSwitchToAiBot" class="btn-sec" style="width:100%;padding:9px">← ${en ? 'Back to AI Hover-Bot' : 'Quay lại AI Hover-Bot'}</button>
    `;

    Views().openModal('🤖 Code Bot', html);

    document.getElementById('btnUpgCodeBot').addEventListener('click', () => {
      if (upgradeCodeBot()) {
        if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
        Views().showToast(`🤖 Code Bot Lv.${b.codeLv} (${(b.codeLv * 0.8).toFixed(1)} taps/s)!`);
        Views().renderAll();
        openCodeBotModal();
      }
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
    AI_COLORS,
    CODE_ACCESSORIES,
    ensureBots,
    getAiColorObj,
    getUpgradeCost,
    openAiBotModal,
    openCodeBotModal
  };
})();
