// 🍅 Pomodoro Focus Mode (25m Focus / 5m Break + Zen Mode + Focus Vault + Lo-Fi Auto-Sync)
window.VibeCode = window.VibeCode || {};

window.VibeCode.PomodoroUI = (function () {
  const BASE_TITLE = 'VibeCode Empire — Coding Idle Tycoon';

  const PRESETS = [
    {
      id: 'quick', focusMin: 15, breakMin: 3, icon: '⚡',
      nameVi: 'Sprint Nhanh (15p / 3p)', nameEn: 'Quick Sprint (15m / 3m)',
      rewVi: 'Focus Vault x2.5 • +10₡ • +1🪙 • -15% Debt',
      rewEn: 'Focus Vault x2.5 • +10₡ • +1🪙 • -15% Debt',
      commits: 10, coins: 1, debtCut: 15, healHearts: false, autoBoost: 0
    },
    {
      id: 'classic', focusMin: 25, breakMin: 5, icon: '🍅',
      nameVi: 'Chuẩn Pomodoro (25p / 5p)', nameEn: 'Classic Pomodoro (25m / 5m)',
      rewVi: 'Focus Vault x2.5 • +20₡ • +2🪙 • -30% Debt • Full ❤️',
      rewEn: 'Focus Vault x2.5 • +20₡ • +2🪙 • -30% Debt • Full ❤️',
      commits: 20, coins: 2, debtCut: 30, healHearts: true, autoBoost: 0
    },
    {
      id: 'deep', focusMin: 50, breakMin: 10, icon: '🧠',
      nameVi: 'Deep Work (50p / 10p)', nameEn: 'Deep Work (50m / 10m)',
      rewVi: 'Focus Vault x2.5 • +45₡ • +5🪙 • -50% Debt • +1 Boost',
      rewEn: 'Focus Vault x2.5 • +45₡ • +5🪙 • -50% Debt • +1 Boost',
      commits: 45, coins: 5, debtCut: 50, healHearts: true, autoBoost: 1
    }
  ];

  // Runtime session state (non-persisted across full reloads; completed sessions persist in State.stats)
  let phase = 'idle';       // 'idle' | 'focus' | 'break'
  let paused = false;
  let remainingSec = 0;
  let activePreset = PRESETS[1];
  let zenEnabled = true;
  let autoLofi = true;
  let focusVaultLines = 0;
  let uiAcc = 0;

  function S() { return window.VibeCode.State.data; }
  function BN() { return window.VibeCode.BigNum; }
  function Views() { return window.VibeCode.Views; }
  function Eco() { return window.VibeCode.Economy; }

  function isFocusActive() { return phase === 'focus' && !paused; }
  function isBreakActive() { return phase === 'break' && !paused; }
  function isZenActive() { return phase === 'focus' && !paused && zenEnabled; }
  function getAutoFocusMult() { return isFocusActive() ? 1.25 : 1.0; }
  function getBreakBonusMult() { return isBreakActive() ? 1.5 : 1.0; }

  function recordFocusLines(amount) {
    if (isFocusActive() && amount > 0) {
      focusVaultLines += amount;
    }
  }

  function formatMMSS(sec) {
    const t = Math.max(0, Math.ceil(sec));
    const m = Math.floor(t / 60);
    const s = t % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateDocumentTitle() {
    if (phase === 'focus') {
      document.title = `🍅 ${formatMMSS(remainingSec)} ${paused ? '(⏸)' : ''} — VibeCode`;
    } else if (phase === 'break') {
      document.title = `☕ ${formatMMSS(remainingSec)} ${paused ? '(⏸)' : ''} — Break`;
    } else {
      document.title = BASE_TITLE;
    }
  }

  function updateTopButton() {
    const btn = document.getElementById('btnPomodoro');
    if (!btn) return;
    btn.classList.toggle('pomo-active', phase !== 'idle');
    btn.textContent = phase === 'break' ? '☕' : '🍅';
  }

  function renderBar() {
    const bar = document.getElementById('pomodoroBar');
    if (!bar) return;
    if (phase === 'idle') {
      bar.hidden = true;
      bar.innerHTML = '';
      updateTopButton();
      updateDocumentTitle();
      return;
    }
    const en = S().lang === 'en';
    bar.hidden = false;
    bar.className = `pomodoro-bar phase-${phase}${paused ? ' is-paused' : ''}`;
    const label = phase === 'focus'
      ? `🍅 ${en ? 'FOCUS' : 'TẬP TRUNG'} ${formatMMSS(remainingSec)} • +25% Auto • Vault: ${BN().format(focusVaultLines)}${zenEnabled ? ' • 🧘 Zen' : ''}`
      : `☕ ${en ? 'BREAK' : 'NGHỈ NGƠI'} ${formatMMSS(remainingSec)} • ${en ? 'Minigames x1.5!' : 'Minigame thưởng x1.5!'}`;

    bar.innerHTML = `
      <span class="pomo-info">${label}</span>
      <div class="pomo-ctrls">
        <button type="button" class="pomo-btn" id="btnPomoPause">${paused ? '▶' : '⏸'}</button>
        <button type="button" class="pomo-btn stop" id="btnPomoStop">■</button>
      </div>
    `;
    updateTopButton();
    updateDocumentTitle();
  }

  function startFocus(presetId) {
    activePreset = PRESETS.find(p => p.id === presetId) || PRESETS[1];
    phase = 'focus';
    paused = false;
    remainingSec = activePreset.focusMin * 60;
    focusVaultLines = 0;

    if (autoLofi && window.VibeCode.Audio) {
      const s = S();
      if (!s.ambientMode || s.ambientMode === 'off') {
        s.ambientMode = 'both';
        s.soundOn = true;
        window.VibeCode.Audio.syncAmbient();
        const chill = document.getElementById('btnChill');
        if (chill) { chill.textContent = '🎧✨'; chill.style.borderColor = 'var(--green)'; }
        const snd = document.getElementById('btnSound');
        if (snd) snd.textContent = '🔊';
      }
    }

    if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
    Views().closeModal();
    renderBar();
    const en = S().lang === 'en';
    Views().showToast(en
      ? `🍅 Focus started (${activePreset.focusMin}m)! +25% Auto & Tech Debt frozen.`
      : `🍅 Bắt đầu Focus (${activePreset.focusMin}p)! +25% Auto & đóng băng Tech Debt.`);
  }

  function completeFocusSession() {
    const s = S();
    const en = s.lang === 'en';
    const p = activePreset;
    const vaultBonus = Math.max(
      Math.floor((Eco().getAutoRate() * 60 + Eco().getTapPower() * 40)),
      Math.floor(focusVaultLines * 1.5)
    );

    Eco().addLines(vaultBonus);
    s.commits += p.commits;
    s.coins += p.coins;
    Eco().reduceTechDebt(p.debtCut);
    if (p.healHearts) s.hearts = 3;
    if (p.autoBoost > 0) s.boostInv.auto_boost = (s.boostInv.auto_boost || 0) + p.autoBoost;

    s.stats.pomodoroDone = (s.stats.pomodoroDone || 0) + 1;
    s.stats.focusMinutes = (s.stats.focusMinutes || 0) + p.focusMin;
    window.VibeCode.Storage.save();

    if (window.VibeCode.Audio) window.VibeCode.Audio.pomodoroBell();

    // Start Break automatically
    phase = 'break';
    paused = false;
    remainingSec = p.breakMin * 60;
    focusVaultLines = 0;
    renderBar();
    Views().renderAll();

    Views().openModal(en ? '🍅 Focus Session Complete!' : '🍅 Hoàn Thành Phiên Focus!', `
      <div class="aria-box" style="border-color:var(--green);text-align:center">
        <div style="font-size:12px;color:var(--text-dim)">${en ? `You stayed focused for ${p.focusMin} minutes!` : `Bạn đã tập trung trọn vẹn ${p.focusMin} phút!`}</div>
        <div style="font-size:20px;font-weight:800;color:var(--green);margin:6px 0">
          +${BN().format(vaultBonus)} Lines • +${p.commits}₡ • +${p.coins}🪙
        </div>
        <div style="font-size:11px;color:var(--accent)">
          -${p.debtCut}% Tech Debt${p.healHearts ? ' • Full ❤️ 3/3' : ''}${p.autoBoost ? ` • +${p.autoBoost} Auto Boost` : ''}
        </div>
      </div>
      <div class="aria-box" style="font-size:11.5px">
        ☕ ${en
          ? `<strong>${p.breakMin}-minute Break started!</strong> Rest your eyes for 20s, stretch, and hydrate. Minigames award <strong>x1.5</strong> during Break!`
          : `<strong>Bắt đầu ${p.breakMin} phút nghỉ!</strong> Rời mắt khỏi màn hình 20 giây, vươn vai và uống nước nhé. Minigame được <strong>x1.5 thưởng</strong> trong lúc nghỉ!`}
      </div>
      <button id="btnPomoClaimOk" class="merge-btn">${en ? 'Awesome! Enjoy Break' : 'Tuyệt vời! Nghỉ ngơi nào'}</button>
    `);
    document.getElementById('btnPomoClaimOk').addEventListener('click', () => Views().closeModal());
  }

  function completeBreakSession() {
    const en = S().lang === 'en';
    phase = 'idle';
    paused = false;
    remainingSec = 0;
    renderBar();
    if (window.VibeCode.Audio) window.VibeCode.Audio.pomodoroBell();
    Views().showToast(en
      ? '☕ Break finished! Click 🍅 when ready for the next Focus sprint.'
      : '☕ Hết giờ nghỉ rồi! Bấm 🍅 để bắt đầu phiên Focus mới nhé.');
  }

  function stopEarly() {
    const en = S().lang === 'en';
    phase = 'idle';
    paused = false;
    remainingSec = 0;
    focusVaultLines = 0;
    renderBar();
    Views().showToast(en
      ? '🍅 Pomodoro stopped (all earned Lines kept, no penalty).'
      : '🍅 Đã dừng Pomodoro (giữ nguyên toàn bộ Lines đã kiếm).');
  }

  function openModal() {
    const s = S();
    const en = s.lang === 'en';
    const doneCnt = (s.stats && s.stats.pomodoroDone) || 0;
    const focusMin = (s.stats && s.stats.focusMinutes) || 0;

    let selectedId = activePreset.id;

    const html = `
      <div class="aria-box" style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <strong>🍅 ${en ? 'Pomodoro Coding Mode' : 'Chế Độ Pomodoro Tập Trung'}</strong>
          <div style="font-size:10.5px;color:var(--text-dim)">
            ${en ? 'Stay focused in real life while your Empire farms +25% Auto & fills a x2.5 Focus Chest!' : 'Tập trung làm việc/học thật trong khi Đế Chế chạy +25% Auto và tích Rương Focus x2.5!'}
          </div>
        </div>
        <div style="text-align:right;white-space:nowrap;font-size:11px;color:var(--accent)">
          <strong>${doneCnt}</strong> ${en ? 'sessions' : 'phiên'}<br><small>${focusMin}m</small>
        </div>
      </div>

      <div class="contract-list" id="pomoPresetList">
        ${PRESETS.map(p => `
          <button type="button" class="contract-opt ${p.id === selectedId ? 'selected' : ''}" data-pomo-preset="${p.id}">
            <span style="font-size:17px">${p.icon}</span>
            <div>
              <strong>${en ? p.nameEn : p.nameVi}</strong>
              <small>${en ? p.rewEn : p.rewVi}</small>
            </div>
          </button>
        `).join('')}
      </div>

      <div class="aria-box" style="display:flex;flex-direction:column;gap:6px;font-size:11.5px">
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
          <input type="checkbox" id="chkPomoLofi" ${autoLofi ? 'checked' : ''}/>
          <span>🎧 ${en ? 'Auto-play Lo-Fi & Rain soundscape' : 'Tự động bật nhạc Lo-Fi & Tiếng mưa'}</span>
        </label>
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
          <input type="checkbox" id="chkPomoZen" ${zenEnabled ? 'checked' : ''}/>
          <span>🧘 ${en ? 'Zen Mode (pause intrusive SEV-1 popups & toasts)' : 'Chế độ Zen (tạm ẩn popup SEV-1 & thông báo làm phiền)'}</span>
        </label>
      </div>

      <div class="review-actions">
        ${phase !== 'idle'
          ? `<button id="btnPomoStopModal" class="btn-danger">${en ? 'Stop Current' : 'Dừng phiên hiện tại'}</button>`
          : `<button id="btnPomoCloseModal" class="btn-sec">${en ? 'Close' : 'Đóng'}</button>`}
        <button id="btnPomoStart" class="merge-btn">🍅 ${en ? 'Start Focus' : 'Bắt Đầu Focus'}</button>
      </div>
    `;

    Views().openModal(en ? '🍅 Pomodoro Focus Mode' : '🍅 Chế Độ Pomodoro Focus', html);

    document.querySelectorAll('[data-pomo-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedId = btn.dataset.pomoPreset;
        document.querySelectorAll('[data-pomo-preset]').forEach(b => b.classList.toggle('selected', b === btn));
      });
    });

    const closeBtn = document.getElementById('btnPomoCloseModal');
    if (closeBtn) closeBtn.addEventListener('click', () => Views().closeModal());

    const stopBtn = document.getElementById('btnPomoStopModal');
    if (stopBtn) stopBtn.addEventListener('click', () => { Views().closeModal(); stopEarly(); });

    document.getElementById('btnPomoStart').addEventListener('click', () => {
      autoLofi = !!document.getElementById('chkPomoLofi').checked;
      zenEnabled = !!document.getElementById('chkPomoZen').checked;
      startFocus(selectedId);
    });
  }

  function tick(dt) {
    if (phase === 'idle' || paused) return;
    remainingSec -= dt;
    if (remainingSec <= 0) {
      if (phase === 'focus') completeFocusSession();
      else completeBreakSession();
      return;
    }
    uiAcc += dt;
    if (uiAcc >= 1) {
      uiAcc = 0;
      renderBar();
    }
  }

  function init() {
    const topBtn = document.getElementById('btnPomodoro');
    if (topBtn) topBtn.addEventListener('click', openModal);

    const bar = document.getElementById('pomodoroBar');
    if (bar) {
      bar.addEventListener('click', (e) => {
        if (e.target.closest('#btnPomoPause')) {
          paused = !paused;
          renderBar();
        } else if (e.target.closest('#btnPomoStop')) {
          stopEarly();
        }
      });
    }
    renderBar();
  }

  return {
    init,
    tick,
    openModal,
    isFocusActive,
    isBreakActive,
    isZenActive,
    getAutoFocusMult,
    getBreakBonusMult,
    recordFocusLines
  };
})();
