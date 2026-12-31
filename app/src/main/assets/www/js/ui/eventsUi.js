// 3 Interactive Dev Events: Vibe Prompting (Hallucination + Tech Debt), 5s Intern PR Review & SEV-1 Outage
window.VibeCode = window.VibeCode || {};

window.VibeCode.EventsUI = (function () {
  const cd = { vibe: 0, review: 0, sev1: 0 };
  let sev1 = null;

  function S() { return window.VibeCode.State.data; }
  function Eco() { return window.VibeCode.Economy; }
  function BN() { return window.VibeCode.BigNum; }
  function Views() { return window.VibeCode.Views; }

  // --- 1. VIBE PROMPTING ---
  function getEffectiveRisk(baseRisk) {
    const s = S();
    const aiLv = (s.bots && s.bots.aiLv) || 0;
    const ariaShield = (s.level || 1) >= 120 ? 0.5 : 1.0;
    return Math.max(0.03, (baseRisk - aiLv * 0.04) * ariaShield);
  }

  function openVibePrompt() {
    if (cd.vibe > 0) return;
    const s = S();
    const en = s.lang === 'en';
    const prompts = window.VibeCode.ExtraData.VIBE_PROMPTS;
    const html = `
      <div style="font-size:11.5px;color:var(--text-dim)">
        ${en
          ? 'Pick an AI prompt. Hit the vibe → <strong>Output Jackpot</strong> (adds Tech Debt)! Hallucinate → <strong>Bug Storm</strong> (5 clickable red errors flood Logs + extra Debt)!'
          : 'Chọn câu lệnh giao cho AI. Nếu AI "vibe" trúng → <strong>Jackpot nhân sản lượng</strong> (tăng Tech Debt)! Nếu ảo giác → <strong>Bug Storm</strong> (5 lỗi đỏ nổ trên Logs + thêm Debt)!'}
      </div>
      <div class="cards-list">
        ${prompts.map(p => {
          const effRisk = Math.round(getEffectiveRisk(p.risk) * 100);
          return `
          <button class="vibe-opt-btn" data-vibe-pick="${p.id}">
            <strong>${en ? p.labelEn : p.labelVi}</strong>
            <span>${en ? p.descEn : p.descVi} (${en ? 'Actual' : 'Thực tế'}: ${effRisk}%)</span>
            <div class="hallu-bar"><div class="hallu-fill" style="width:${effRisk}%"></div></div>
          </button>
        `;
        }).join('')}
      </div>
    `;
    Views().openModal('✨ > Prompt your AI...', html);

    document.querySelectorAll('[data-vibe-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = prompts.find(x => x.id === btn.dataset.vibePick);
        if (!p) return;
        cd.vibe = 75;
        s.stats.vibePrompts = (s.stats.vibePrompts || 0) + 1;
        Eco().addTechDebt(p.debt || 15);
        Views().closeModal();

        const hallucinated = Math.random() < getEffectiveRisk(p.risk);
        if (!hallucinated) {
          s.vibeJackpotMult = p.mult;
          s.vibeJackpotTimer = p.dur;
          if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
          if (window.VibeCode.Logs) {
            window.VibeCode.Logs.appendLine('TRACE', `✨ VIBE JACKPOT! AI delivered x${p.mult} output for ${p.dur}s (+${p.debt || 15}% Tech Debt)!`, false);
          }
          Views().showToast(`✨ VIBE JACKPOT x${p.mult} (${p.dur}s)!`);
        } else {
          Eco().addTechDebt(10);
          if (window.VibeCode.Audio) window.VibeCode.Audio.alarm();
          if (window.VibeCode.Logs) {
            window.VibeCode.Logs.appendLine('WARN', '⚠️ AI HALLUCINATED! BUG STORM INCOMING — TAP ALL RED LOGS!', false);
            for (let i = 0; i < 5; i++) {
              setTimeout(() => {
                const b = window.VibeCode.Data.BUG_LOGS[i % window.VibeCode.Data.BUG_LOGS.length];
                window.VibeCode.Logs.appendLine(b.lvl, `[BUG STORM] ${b.msg}`, true);
              }, i * 160);
            }
          }
          Views().showToast(en ? '🌪️ AI Hallucinated! Bug Storm — tap red logs!' : '🌪️ AI Ảo Giác! Bug Storm 5 lỗi đỏ trên Logs!');
        }
        renderEventBar();
        renderTechDebtBar();
      });
    });
  }

  // --- 2. 5-SECOND INTERN PR REVIEW (+ SPOT-THE-BUG DIFF!) ---
  let reviewToggle = 0;

  function openSpotTheBug() {
    const s = S();
    const en = s.lang === 'en';
    const pool = (window.VibeCode.ExtraData && window.VibeCode.ExtraData.CODE_BUG_DIFFS) || [];
    if (!pool.length) return false;
    const item = pool[Math.floor(Math.random() * pool.length)];

    const esc = (str) => str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const html = `
      <div class="pr-meta">
        <span class="pr-pill" style="border-color:var(--red);color:var(--red)">🐛 Spot the Bug</span>
        <span><strong>@${item.author}</strong> • <span class="pr-branch">${item.file}</span></span>
      </div>
      <div style="font-size:11.5px;color:var(--text-dim)">
        ${en
          ? 'Tap the <strong>exact buggy line</strong> to hotfix in-place! (x1.5 Reward & -25% Tech Debt)'
          : 'Chạm trực tiếp vào <strong>đúng dòng code bị lỗi</strong> để vá nóng! (Thưởng x1.5 & -25% Tech Debt)'}
      </div>
      <div class="diff-code-list">
        ${item.lines.map((ln, idx) => `
          <button type="button" class="diff-line-btn" data-diff-line="${idx}">
            <span class="diff-ln">${idx + 1}</span>
            <span class="diff-txt">${esc(ln)}</span>
          </button>
        `).join('')}
      </div>
    `;
    Views().openModal(en ? '🐛 Spot-the-Bug Code Diff' : '🐛 Săn Lỗi Trực Tiếp Trên Code', html);

    document.querySelectorAll('[data-diff-line]').forEach(btn => {
      btn.addEventListener('click', () => {
        const picked = parseInt(btn.dataset.diffLine, 10);
        cd.review = 55;
        const reason = en ? item.reasonEn : item.reasonVi;
        if (picked === item.bugLine) {
          const haptic = 1 + Eco().techLv('haptic_suite') * 0.6;
          const breakMult = (window.VibeCode.PomodoroUI && window.VibeCode.PomodoroUI.getBreakBonusMult)
            ? window.VibeCode.PomodoroUI.getBreakBonusMult() : 1;
          const commitsGain = Math.ceil(9 * haptic * breakMult);
          const linesGain = Math.max(120, Math.floor((Eco().getAutoRate() * 20 + Eco().getTapPower() * 26) * haptic * breakMult));
          s.commits += commitsGain;
          s.streak += 1;
          s.stats.reviewsPassed = (s.stats.reviewsPassed || 0) + 1;
          s.stats.bugsFixed = (s.stats.bugsFixed || 0) + 1;
          Eco().reduceTechDebt(25);
          let cleanBonusTxt = '';
          if ((s.techDebt || 0) <= 25) {
            s.cleanCodeTimer = Math.max(s.cleanCodeTimer || 0, 50);
            cleanBonusTxt = en ? ' • ✨ Clean Code +20% (50s)' : ' • ✨ Code Sạch +20% (50s)';
          }
          Eco().addLines(linesGain);
          if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
          Views().openModal(en ? '✅ Hotfix Patched!' : '✅ Vá Nóng Chính Xác!', `
            <p style="color:var(--green);font-weight:700">${esc(reason)}</p>
            <pre class="mini-code-box" style="color:var(--green);border-color:var(--green)">+ ${esc(item.fixedLine)}</pre>
            <div class="stat-cell" style="text-align:center">
              <strong>+${BN().format(linesGain)} Lines • +${commitsGain}₡ • -25% Debt • 🔥 Streak +1${cleanBonusTxt}</strong>
            </div>
            <button class="merge-btn" id="btnCloseJudge">OK</button>
          `);
        } else {
          if (window.VibeCode.Audio) window.VibeCode.Audio.errorBuzz();
          Views().openModal(en ? '😅 Wrong Line!' : '😅 Chưa Trúng Dòng Lỗi!', `
            <p style="color:var(--red);font-weight:700">${esc(reason)}</p>
            <pre class="mini-code-box" style="color:var(--green)">+ ${esc(item.fixedLine)}</pre>
            <p style="color:var(--text-dim)">${en ? 'No penalty — now you will spot it instantly next time!' : 'Không bị phạt — lần sau gặp lỗi này là nhận ra ngay!'}</p>
            <button class="btn-sec" id="btnCloseJudge">OK</button>
          `);
        }
        document.getElementById('btnCloseJudge').addEventListener('click', () => Views().closeModal());
        Views().renderAll();
        renderEventBar();
        renderTechDebtBar();
      });
    });
    return true;
  }

  function openPrReview() {
    if (cd.review > 0) return;
    reviewToggle += 1;
    // Alternate between interactive Spot-the-Bug Diff & classic 5s Approve/Reject PR Review!
    if (reviewToggle % 2 === 1 && openSpotTheBug()) return;

    const s = S();
    const en = s.lang === 'en';
    const pool = window.VibeCode.ExtraData.PR_REVIEWS;
    const item = pool[Math.floor(Math.random() * pool.length)];

    const html = `
      <div class="pr-meta">
        <span class="pr-pill">PR Review</span>
        <span><strong>@${item.author}</strong> → <span class="pr-branch">${item.branch}</span></span>
      </div>
      <pre class="mini-code-box">${item.code.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
      <div style="font-size:11.5px;color:var(--text-dim)">
        ${en
          ? 'Is this code safe to merge into Production? (Correct review cuts -20% Tech Debt!)'
          : 'Đoạn code này có an toàn để merge lên Production không? (Phán đúng giảm -20% Tech Debt!)'}
      </div>
      <div class="review-actions">
        <button class="merge-btn" id="btnPrApprove">✅ Approve</button>
        <button class="btn-danger" id="btnPrReject" style="padding:12px;font-size:13px">❌ Request Changes</button>
      </div>
    `;
    Views().openModal('👀 Code Review (5s)', html);

    function judge(choseApprove) {
      cd.review = 55;
      const correct = choseApprove === item.shouldApprove;
      const reason = en ? item.reasonEn : item.reasonVi;
      if (correct) {
        const haptic = 1 + Eco().techLv('haptic_suite') * 0.6;
        const breakMult = (window.VibeCode.PomodoroUI && window.VibeCode.PomodoroUI.getBreakBonusMult)
          ? window.VibeCode.PomodoroUI.getBreakBonusMult() : 1;
        const commitsGain = Math.ceil(6 * haptic * breakMult);
        const linesGain = Math.max(80, Math.floor((Eco().getAutoRate() * 14 + Eco().getTapPower() * 18) * haptic * breakMult));
        s.commits += commitsGain;
        s.streak += 1;
        s.stats.reviewsPassed = (s.stats.reviewsPassed || 0) + 1;
        Eco().reduceTechDebt(20);
        let cleanBonusTxt = '';
        if ((s.techDebt || 0) <= 25) {
          s.cleanCodeTimer = Math.max(s.cleanCodeTimer || 0, 45);
          cleanBonusTxt = en ? ' • ✨ Clean Code +20% (45s)' : ' • ✨ Code Sạch +20% (45s)';
        }
        Eco().addLines(linesGain);
        if (window.VibeCode.Audio) window.VibeCode.Audio.bugFix();
        Views().openModal(en ? '✅ LGTM! Spot On!' : '✅ LGTM! Phán Chuẩn!', `
          <p style="color:var(--green);font-weight:700">${reason}</p>
          <div class="stat-cell" style="text-align:center">
            <strong>+${BN().format(linesGain)} Lines • +${commitsGain}₡ • -20% Debt • 🔥 Streak +1${cleanBonusTxt}</strong>
          </div>
          <button class="merge-btn" id="btnCloseJudge">OK</button>
        `);
      } else {
        if (window.VibeCode.Audio) window.VibeCode.Audio.errorBuzz();
        Views().openModal(en ? '😅 Missed a Bug!' : '😅 Lọt Bug Rồi!', `
          <p style="color:var(--red);font-weight:700">${reason}</p>
          <p style="color:var(--text-dim)">${en ? 'No penalty — learn and crush the next PR!' : 'Không bị trừ tiền — rút kinh nghiệm cho PR sau nhé!'}</p>
          <button class="btn-sec" id="btnCloseJudge">OK</button>
        `);
      }
      document.getElementById('btnCloseJudge').addEventListener('click', () => Views().closeModal());
      Views().renderAll();
      renderEventBar();
      renderTechDebtBar();
    }

    document.getElementById('btnPrApprove').addEventListener('click', () => judge(true));
    document.getElementById('btnPrReject').addEventListener('click', () => judge(false));
  }

  // --- 3. SEV-1 PRODUCTION OUTAGE (FRIDAY 17:00 BOSS!) ---
  const STEPS = [
    { key: 'bug', label: '🐛 Fix Bug' },
    { key: 'hotfix', label: '🔧 Hotfix' },
    { key: 'rollback', label: '⏪ Rollback' }
  ];

  function startSev1() {
    if (sev1 || cd.sev1 > 0) return;
    sev1 = {
      timeLeft: 30,
      progress: 0,
      goal: 12,
      nextIdx: 0
    };
    if (window.VibeCode.Audio) window.VibeCode.Audio.alarm();
    if (window.VibeCode.Logs) {
      window.VibeCode.Logs.appendLine('FATAL', '🚨 SEV-1 FRIDAY 17:00: PRODUCTION SERVER DOWN! RECOVER WITHIN 30s!', false);
    }
    const shell = document.getElementById('app');
    if (shell) {
      shell.classList.add('sev1-shake');
      setTimeout(() => shell.classList.remove('sev1-shake'), 650);
    }
    renderSev1Banner();
  }

  function handleSev1Click(idx) {
    if (!sev1) return;
    if (idx === sev1.nextIdx) {
      sev1.progress += 1;
      sev1.nextIdx = Math.floor(Math.random() * STEPS.length);
      if (window.VibeCode.Audio) window.VibeCode.Audio.bugFix();
      if (sev1.progress >= sev1.goal) {
        const s = S();
        const bounty = (1 + Eco().techLv('bug_bounty') * 0.75) * (Eco().getSprintContract().bugMult || 1);
        const coins = Math.max(2, Math.round(2 * bounty));
        const lines = Math.max(250, Math.floor((Eco().getAutoRate() * 35 + Eco().getTapPower() * 40) * bounty));
        s.coins += coins;
        s.boostInv.auto_boost = (s.boostInv.auto_boost || 0) + 1;
        s.stats.sev1Saved = (s.stats.sev1Saved || 0) + 1;
        Eco().reduceTechDebt(25);
        Eco().addLines(lines);
        sev1 = null;
        cd.sev1 = 120;
        if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
        if (window.VibeCode.Logs) {
          window.VibeCode.Logs.appendLine('TRACE', `✅ SEV-1 RESOLVED! Incident Hero Chest: +${coins}🪙, +1 Auto Boost, -25% Debt, +${BN().format(lines)} Lines!`, false);
        }
        Views().showToast(`🏆 INCIDENT HERO! +${coins}🪙 +1 Boost!`);
        Views().renderAll();
      }
      renderSev1Banner();
      renderEventBar();
      renderTechDebtBar();
    } else {
      if (window.VibeCode.Audio) window.VibeCode.Audio.errorBuzz();
    }
  }

  function renderSev1Banner() {
    const box = document.getElementById('sev1Banner');
    if (!box) return;
    if (!sev1) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }
    box.hidden = false;
    const pct = Math.min(100, Math.round((sev1.progress / sev1.goal) * 100));
    box.innerHTML = `
      <div class="sev1-head">
        <strong>🚨 SEV-1: FRIDAY 17:00 OUTAGE!</strong>
        <span>⏱ ${Math.ceil(sev1.timeLeft)}s (${sev1.progress}/${sev1.goal})</span>
      </div>
      <div class="sev1-bar"><div class="sev1-fill" style="width:${pct}%"></div></div>
      <div class="sev1-btns">
        ${STEPS.map((st, idx) => `
          <button class="sev1-act ${idx === sev1.nextIdx ? 'target' : ''}" data-sev-idx="${idx}">${st.label}</button>
        `).join('')}
      </div>
    `;
  }

  function renderTechDebtBar() {
    const box = document.getElementById('techDebtBox');
    if (!box) return;
    if (Eco().getUnlockedStage() < 3) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    const s = S();
    const en = s.lang === 'en';
    const td = Eco().getTechDebtInfo();
    const debtInt = Math.round(td.debt);
    const refCd = Math.ceil(s.refactorCd || 0);

    let statusText = '';
    if (td.zone === 'clean') {
      statusText = en ? 'Clean Code (+12% All, +5% Crit)' : 'Code Sạch (+12% All, +5% Crit)';
    } else if (td.zone === 'hustle') {
      statusText = en ? 'Shipping Fast (More Bugs = More ₡)' : 'Vibe Tốc Độ (Nhiều Bug hơn)';
    } else {
      statusText = en ? 'Spaghetti Alert (-22% Auto!)' : 'Nợ Code Nặng (-22% Auto!)';
    }

    box.className = `tech-debt-bar zone-${td.zone}`;
    box.innerHTML = `
      <div class="td-left">
        <div class="td-meta">
          <span>🧱 Tech Debt: <strong>${debtInt}%</strong></span>
          <span class="td-status">${statusText}</span>
        </div>
        <div class="td-track"><div class="td-fill" style="width:${debtInt}%"></div></div>
      </div>
      <button class="td-btn" id="btnRefactorDebt" ${refCd > 0 ? 'disabled' : ''}>
        🧹 ${refCd > 0 ? `${refCd}s` : 'Refactor'}
      </button>
    `;
  }

  function renderEventBar() {
    const bar = document.getElementById('devEventBar');
    if (!bar) return;
    if (Eco().getUnlockedStage() < 3) {
      bar.hidden = true;
    } else {
      bar.hidden = false;
      bar.innerHTML = `
        <button class="ev-pill ${cd.vibe <= 0 ? 'ready' : ''}" id="btnEvVibe" ${cd.vibe > 0 ? 'disabled' : ''}>
          ✨ Vibe Prompt ${cd.vibe > 0 ? `(${Math.ceil(cd.vibe)}s)` : ''}
        </button>
        <button class="ev-pill ${cd.review <= 0 ? 'ready' : ''}" id="btnEvReview" ${cd.review > 0 ? 'disabled' : ''}>
          👀 Review PR ${cd.review > 0 ? `(${Math.ceil(cd.review)}s)` : ''}
        </button>
        <button class="ev-pill ${cd.sev1 <= 0 && !sev1 ? 'ready sev-ready' : ''}" id="btnEvSev1" ${cd.sev1 > 0 || sev1 ? 'disabled' : ''}>
          🚨 SEV-1 ${sev1 ? '(LIVE!)' : (cd.sev1 > 0 ? `(${Math.ceil(cd.sev1)}s)` : '')}
        </button>
      `;
    }

    const s = S();
    const en = s.lang === 'en';
    const activeBuffs = [];
    if (s.vibeJackpotTimer > 0) activeBuffs.push(`✨ Vibe x${s.vibeJackpotMult} (${BN().formatTime(s.vibeJackpotTimer)})`);
    if (s.quizBoostTimer > 0) activeBuffs.push(`🎓 ${en ? 'Study' : 'Học'} x1.35 (${BN().formatTime(s.quizBoostTimer)})`);
    if ((s.cleanCodeTimer || 0) > 0) activeBuffs.push(`🧹 ${en ? 'Clean' : 'Code Sạch'} +20% (${BN().formatTime(s.cleanCodeTimer)})`);
    if (s.assistant && s.assistant.coffeeBuffTimer > 0) {
      const cLbl = en ? 'Coffee' : 'Cà phê';
      activeBuffs.push(`☕ ${cLbl} x${s.assistant.coffeeBuffMult} (${BN().formatTime(s.assistant.coffeeBuffTimer)})`);
    }
    const tag = document.getElementById('specialBuffTag');
    if (tag) {
      tag.textContent = activeBuffs.join(' • ');
      tag.hidden = activeBuffs.length === 0;
    }
  }

  function spawnPeriodicEvent() {
    if (sev1) return;
    if (window.VibeCode.PomodoroUI && window.VibeCode.PomodoroUI.isZenActive()) return;
    const s = S();
    const en = s.lang === 'en';
    const debt = s.techDebt || 0;
    const sevChance = debt >= 70 ? 0.55 : 0.30;
    if (cd.sev1 <= 0 && s.totalLines >= 1000 && Math.random() < sevChance) {
      startSev1();
    } else if (cd.review <= 0 && Math.random() < 0.5) {
      Views().showToast(en ? '👀 Intern opened a new Pull Request — click Review PR!' : '👀 Intern vừa mở Pull Request mới — bấm Review PR!');
    } else if (cd.vibe <= 0) {
      Views().showToast(en ? '✨ AI is ready for a prompt — click Vibe Prompt!' : '✨ AI sẵn sàng nhận lệnh — bấm Vibe Prompt!');
    }
  }

  let uiTickAcc = 0;
  function tick(dt) {
    if (cd.vibe > 0) cd.vibe = Math.max(0, cd.vibe - dt);
    if (cd.review > 0) cd.review = Math.max(0, cd.review - dt);
    if (cd.sev1 > 0) cd.sev1 = Math.max(0, cd.sev1 - dt);

    if (sev1) {
      sev1.timeLeft -= dt;
      if (sev1.timeLeft <= 0) {
        sev1 = null;
        cd.sev1 = 90;
        if (window.VibeCode.Logs) {
          window.VibeCode.Logs.appendLine('WARN', S().lang === 'en'
            ? 'SEV-1 timed out — auto-failover saved data (no cash lost).'
            : 'SEV-1 hết giờ — auto-failover đã bảo vệ dữ liệu (không mất Lines).', false);
        }
        renderSev1Banner();
      }
    }

    uiTickAcc += dt;
    if (uiTickAcc >= 0.5) {
      uiTickAcc = 0;
      renderEventBar();
      renderTechDebtBar();
      if (sev1) renderSev1Banner();
    }
  }

  function init() {
    const bar = document.getElementById('devEventBar');
    if (bar) {
      bar.addEventListener('click', (e) => {
        if (e.target.closest('#btnEvVibe')) openVibePrompt();
        else if (e.target.closest('#btnEvReview')) openPrReview();
        else if (e.target.closest('#btnEvSev1')) startSev1();
      });
    }
    const debtBox = document.getElementById('techDebtBox');
    if (debtBox) {
      debtBox.addEventListener('click', (e) => {
        if (!e.target.closest('#btnRefactorDebt')) return;
        const res = Eco().performRefactor();
        if (res) {
          const en = S().lang === 'en';
          if (window.VibeCode.Audio) window.VibeCode.Audio.bugFix();
          Views().showToast(en
            ? `🧹 Refactored! -${res.reduced}% Debt • Clean Code +20% (35s)`
            : `🧹 Đã Refactor! -${res.reduced}% Debt • Code Sạch +20% (35s)`);
          renderTechDebtBar();
          renderEventBar();
          Views().updateHudOnly();
        }
      });
    }
    const sevBox = document.getElementById('sev1Banner');
    if (sevBox) {
      sevBox.addEventListener('click', (e) => {
        const b = e.target.closest('[data-sev-idx]');
        if (b) handleSev1Click(parseInt(b.dataset.sevIdx, 10));
      });
    }
    renderEventBar();
    renderTechDebtBar();
  }

  // --- ARIA AUTO-PILOT HOOKS ---
  function autoTriggerVibePrompt() {
    const s = S();
    if (cd.vibe > 0 || Eco().getUnlockedStage() < 3) return null;
    if ((s.techDebt || 0) >= 60) return null; // Keep Tech Debt healthy
    const prompts = (window.VibeCode.ExtraData && window.VibeCode.ExtraData.VIBE_PROMPTS) || [];
    if (!prompts.length) return null;
    // Choose highest-reward prompt whose actual risk stays safe (<= 15%), else safest prompt
    let pick = prompts[0];
    prompts.forEach(p => {
      if (getEffectiveRisk(p.risk) <= 0.15 && p.mult > pick.mult) pick = p;
    });
    cd.vibe = 75;
    s.stats.vibePrompts = (s.stats.vibePrompts || 0) + 1;
    Eco().addTechDebt(pick.debt || 15);

    const hallucinated = Math.random() < getEffectiveRisk(pick.risk);
    if (!hallucinated) {
      s.vibeJackpotMult = pick.mult;
      s.vibeJackpotTimer = pick.dur;
      if (window.VibeCode.Logs) {
        window.VibeCode.Logs.appendLine('TRACE', `✨ [ARIA AUTO] VIBE JACKPOT x${pick.mult} (${pick.dur}s)!`, false);
      }
      renderEventBar();
      renderTechDebtBar();
      return { jackpot: true, mult: pick.mult, dur: pick.dur };
    }
    Eco().addTechDebt(10);
    if (window.VibeCode.Logs) {
      window.VibeCode.Logs.appendLine('WARN', '⚠️ [ARIA AUTO] AI hallucinated — spawning Bug Storm for Auto-Fix!', false);
      for (let i = 0; i < 5; i++) {
        const b = window.VibeCode.Data.BUG_LOGS[i % window.VibeCode.Data.BUG_LOGS.length];
        window.VibeCode.Logs.appendLine(b.lvl, `[BUG STORM] ${b.msg}`, true);
      }
    }
    renderEventBar();
    renderTechDebtBar();
    return { jackpot: false };
  }

  function autoRefactorDebt() {
    const s = S();
    if (Eco().getUnlockedStage() < 3) return null;
    if ((s.techDebt || 0) < 45 || (s.refactorCd || 0) > 0) return null;
    const res = Eco().performRefactor();
    if (res) {
      renderTechDebtBar();
      renderEventBar();
      if (window.VibeCode.Views) window.VibeCode.Views.updateHudOnly();
    }
    return res;
  }

  function autoStepSev1() {
    if (!sev1) return null;
    // Aria resolves 4 incident steps per Auto-Pilot pulse -> clears SEV-1 rapidly with full rewards!
    for (let i = 0; i < 4 && sev1; i++) {
      handleSev1Click(sev1.nextIdx);
    }
    return { active: true, resolved: !sev1 };
  }

  return {
    init,
    tick,
    spawnPeriodicEvent,
    renderEventBar,
    renderTechDebtBar,
    openVibePrompt,
    openPrReview,
    startSev1,
    autoTriggerVibePrompt,
    autoRefactorDebt,
    autoStepSev1
  };
})();
