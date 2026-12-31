// Live System Log Console (Read Between The Logs + Clickable Bug Squashing!)
window.VibeCode = window.VibeCode || {};

window.VibeCode.Logs = (function () {
  let feedEl = null;
  let ariaRescueCdUntil = 0;
  const MAX_LINES = 18;

  function timestamp() {
    const d = new Date();
    const h = String(d.getHours()).padStart(2, '0');
    const m = String(d.getMinutes()).padStart(2, '0');
    const s = String(d.getSeconds()).padStart(2, '0');
    return `[${h}:${m}:${s}]`;
  }

  function resolveBugRow(row, opts) {
    if (!row || row.dataset.bugFixed === '1') return false;
    row.dataset.bugFixed = '1';
    const silent = !!(opts && opts.silent);
    const tag = (opts && opts.tag) || '';
    const hadDebt = (window.VibeCode.State.data.techDebt || 0) > 0;
    const res = window.VibeCode.Economy.catchBug();
    const BN = window.VibeCode.BigNum;
    row.classList.remove('bug-active');
    row.classList.add('bug-fixed');
    row.querySelector('.log-lvl').textContent = silent ? 'AUTO' : 'FIXED';
    row.querySelector('.log-lvl').className = 'log-lvl lvl-TRACE';
    row.querySelector('.log-msg').textContent =
      `✓ ${silent ? 'Auto-fixed' : 'Hotfixed'}! +${BN.format(res.rewardLines)} Lines, +${res.rewardCommits}₡${hadDebt ? ', -5% Debt' : ''}${tag ? ` ${tag}` : ''}`;
    if (!silent) {
      if (window.VibeCode.Audio) window.VibeCode.Audio.bugFix();
      if (window.VibeCode.Views) {
        window.VibeCode.Views.showToast(`🐛 ${window.VibeCode.I18n.t('bugCaught')} +${BN.format(res.rewardLines)}`);
        window.VibeCode.Views.renderBacklog();
      }
    }
    return true;
  }

  function autoFixOldestBug() {
    if (!feedEl) return false;
    const activeBug = feedEl.querySelector('.bug-active');
    if (!activeBug) return false;
    return resolveBugRow(activeBug, { silent: true, tag: '(🤖 Aria)' });
  }

  function appendLine(lvl, msg, isBug) {
    if (!feedEl) return;
    const row = document.createElement('div');
    row.className = 'log-line' + (isBug ? ' bug-active' : '');
    row.innerHTML = `<span class="log-ts">${timestamp()}</span><span class="log-lvl lvl-${lvl}">${lvl}</span><span class="log-msg"></span>`;
    row.querySelector('.log-msg').textContent = msg;

    if (isBug) {
      row.addEventListener('click', () => {
        resolveBugRow(row, { silent: false });
      });

      // Founding Player Living Aria: auto-rescue missed red bugs after 6s (40s CD)
      setTimeout(() => {
        if (row.dataset.bugFixed === '1' || !row.isConnected) return;
        const now = Date.now();
        if (now < ariaRescueCdUntil) return;
        const extras = window.VibeCode.AriaExtras;
        if (!extras || !extras.isDevotedMode || !extras.isDevotedMode()) return;
        ariaRescueCdUntil = now + 40000;
        const aName = (window.VibeCode.State.data.assistant && window.VibeCode.State.data.assistant.name) || 'Aria';
        resolveBugRow(row, { silent: true, tag: `(💖 ${aName})` });
        if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerAriaMood('love', 2.4);
        const bubble = document.getElementById('botBubble');
        if (bubble) {
          const en = window.VibeCode.State.data.lang === 'en';
          const u = extras.getDevotedCallName();
          bubble.textContent = en
            ? `Caught that red bug before it bit you, ${u} 💖`
            : `Thấy bug đỏ lọt qua là em chụp vá ngay cho ${u} rồi nè 💖`;
        }
      }, 6000);
    }

    feedEl.appendChild(row);
    while (feedEl.childElementCount > MAX_LINES) {
      feedEl.removeChild(feedEl.firstElementChild);
    }
    feedEl.scrollTop = feedEl.scrollHeight;
  }

  function emitRandom() {
    const d = window.VibeCode.Data;
    const td = (window.VibeCode.Economy && window.VibeCode.Economy.getTechDebtInfo)
      ? window.VibeCode.Economy.getTechDebtInfo()
      : { bugChance: 0.32, cascadeChance: 0 };
    if (Math.random() < td.bugChance) {
      const b = d.BUG_LOGS[Math.floor(Math.random() * d.BUG_LOGS.length)];
      appendLine(b.lvl, b.msg, true);
      // Spaghetti Debt (>=70%): Cascading Failure spawns a second linked error!
      if (td.cascadeChance && Math.random() < td.cascadeChance) {
        setTimeout(() => {
          const b2 = d.BUG_LOGS[Math.floor(Math.random() * d.BUG_LOGS.length)];
          appendLine('FATAL', `[CASCADE] ${b2.msg}`, true);
        }, 420);
      }
    } else {
      const n = d.NORMAL_LOGS[Math.floor(Math.random() * d.NORMAL_LOGS.length)];
      appendLine(n.lvl, n.msg, false);
    }
  }

  function init() {
    feedEl = document.getElementById('logsFeed');
    const fixed = window.VibeCode.State.data.stats.bugsFixed || 0;
    appendLine('INFO', 'VibeCode Empire kernel booted — 0 errors, 100% vibes', false);
    if (fixed === 0) {
      appendLine('DEBUG', 'Ask AI to make money -> wrote print("money")', false);
      appendLine('ERROR', 'Starter NullPointerException — TAP THIS RED LINE TO FIX!', true);
    } else {
      appendLine('INFO', `Session restored (${fixed} bugs squashed) — welcome back!`, false);
    }
  }

  return { init, appendLine, emitRandom, autoFixOldestBug };
})();
