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
    const aiLv = (window.VibeCode.BotsUI && window.VibeCode.BotsUI.getEffectiveAiLv)
      ? window.VibeCode.BotsUI.getEffectiveAiLv() : ((s.bots && s.bots.aiLv) || 0);
    const ariaShield = (s.level || 1) >= 90 ? 0.5 : 1.0;
    return Math.max(0.03, (baseRisk - Math.min(0.80, aiLv * 0.03)) * ariaShield);
  }

  function openVibePrompt() {
    if (cd.vibe > 0) return;
    const s = S();
    const en = s.lang === 'en';
    const td = Eco().getTechDebtInfo();
    const debtInt = Math.round(td.debt);
    const stanceLabel = td.zone === 'clean'
      ? (en ? '✨ Clean Architect (+12% All)' : '✨ Kiến Trúc Sạch (+12% All)')
      : (td.zone === 'hustle'
        ? (en ? '🔥 Vibe Hustle (More Bugs/₡)' : '🔥 Vibe Tốc Độ (Nhiều Bug/₡)')
        : (en ? '🚨 Spaghetti Risk (-22% Auto)' : '🚨 Nợ Nặng (-22% Auto)'));
    const prompts = window.VibeCode.ExtraData.VIBE_PROMPTS;
    const html = `
      <div class="aria-box" style="padding:7px 9px;display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11px">
        <span>🧱 Tech Debt: <strong>${debtInt}%</strong></span>
        <span style="font-weight:700;color:${td.zone === 'clean' ? 'var(--green)' : (td.zone === 'hustle' ? 'var(--yellow)' : 'var(--red)')}">${stanceLabel}</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--text-dim)">
        <span>${en ? 'Trade Tech Debt for burst multiplier:' : 'Đánh đổi Tech Debt để lấy Multiplier bùng nổ:'}</span>
        <button type="button" class="hint-dot-btn" data-hint-toggle="hint-vibe-rule" title="${en ? 'Rules' : 'Gợi ý cơ chế'}">?</button>
      </div>
      <div id="hint-vibe-rule" class="hint-pop" hidden>
        ${en
          ? 'Hit the vibe → <strong>Output Jackpot</strong> (+Tech Debt). Hallucinate → <strong>Bug Storm</strong> (5 clickable red errors on Logs + extra Debt).'
          : 'Nếu AI "vibe" trúng → <strong>Jackpot nhân sản lượng</strong> (+Tech Debt). Nếu ảo giác → <strong>Bug Storm</strong> (5 lỗi đỏ nổ trên Logs + thêm Debt).'}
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

  // --- 2. TIERED PR REVIEW & SPOT-THE-BUG DIFF (JUNIOR -> SENIOR -> ARCHITECT) ---
  let reviewToggle = 0;

  function getMaxReviewTier() {
    const s = S();
    const asc = s.ascension || 0;
    const lv = s.level || 1;
    if (asc >= 3 || lv >= 30) return 3;
    if (asc >= 1 || lv >= 10) return 2;
    return 1;
  }

  function pickTieredItem(pool, preferLang) {
    const maxTier = getMaxReviewTier();
    const eligible = pool.filter(x => (x.tier || 1) <= maxTier);
    const list = eligible.length ? eligible : pool;

    // Prioritize bugs matching the player's active Editor language (60% chance when available!)
    if (preferLang) {
      const langMatches = list.filter(x => Array.isArray(x.langs) && x.langs.includes(preferLang));
      if (langMatches.length && Math.random() < 0.65) {
        return { item: langMatches[Math.floor(Math.random() * langMatches.length)], langMatched: true };
      }
    }

    const highest = list.filter(x => (x.tier || 1) === maxTier);
    if (highest.length && Math.random() < 0.65) {
      const picked = highest[Math.floor(Math.random() * highest.length)];
      return { item: picked, langMatched: !!(preferLang && Array.isArray(picked.langs) && picked.langs.includes(preferLang)) };
    }
    const picked = list[Math.floor(Math.random() * list.length)];
    return { item: picked, langMatched: !!(preferLang && Array.isArray(picked.langs) && picked.langs.includes(preferLang)) };
  }

  function getTierMeta(tier) {
    if (tier === 3) return { label: '🟣 ARCHITECT • x2.0', mult: 2.0, bonusCoin: 1, color: '#c084fc' };
    if (tier === 2) return { label: '🟡 SENIOR • x1.4',    mult: 1.4, bonusCoin: 0, color: '#facc15' };
    return { label: '🟢 JUNIOR • x1.0', mult: 1.0, bonusCoin: 0, color: '#3fb950' };
  }

  function getReviewCooldownSec() {
    const mult = (Eco().getTechDebtInfo && Eco().getTechDebtInfo().reviewCdMult) || 1.0;
    return Math.round(55 * mult);
  }

  function openSpotTheBug() {
    const s = S();
    const en = s.lang === 'en';
    const pool = (window.VibeCode.ExtraData && window.VibeCode.ExtraData.CODE_BUG_DIFFS) || [];
    if (!pool.length) return false;
    const picked = pickTieredItem(pool, s.codeLang);
    const item = picked.item;
    const langMatched = picked.langMatched;
    const tm = getTierMeta(item.tier || 1);

    const esc = (str) => str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const html = `
      <div class="pr-meta" style="justify-content:space-between">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:5px">
          <span class="pr-pill" style="border-color:var(--red);color:var(--red)">🐛 Spot the Bug</span>
          <span class="pr-pill" style="border-color:${tm.color};color:${tm.color}">${tm.label}</span>
          ${langMatched ? `<span class="pr-pill ready">⚡ Stack Match</span>` : ''}
          <span><strong>@${item.author}</strong> • <span class="pr-branch">${item.file}</span></span>
        </div>
        <button type="button" class="hint-dot-btn" data-hint-toggle="hint-bug-diff" title="${en ? 'How to play' : 'Gợi ý cách chơi'}">?</button>
      </div>
      <div id="hint-bug-diff" class="hint-pop" hidden>
        ${en
          ? `Tap the <strong>exact buggy line</strong> to hotfix in-place! (-25% Tech Debt${tm.bonusCoin ? ' + 1🪙' : ''})`
          : `Chạm trực tiếp vào <strong>đúng dòng code bị lỗi</strong> để vá nóng! (-25% Tech Debt${tm.bonusCoin ? ' + 1🪙' : ''})`}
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
        cd.review = getReviewCooldownSec();
        const reason = en ? item.reasonEn : item.reasonVi;
        if (picked === item.bugLine) {
          const haptic = 1 + Eco().techLv('haptic_suite') * 0.6;
          const breakMult = (window.VibeCode.PomodoroUI && window.VibeCode.PomodoroUI.getBreakBonusMult)
            ? window.VibeCode.PomodoroUI.getBreakBonusMult() : 1;
          const perkBug = s.ascensionPerk === 'bug_hunter' ? 2 : 1;
          const commitsGain = Math.ceil(9 * haptic * breakMult * tm.mult * perkBug);
          const linesGain = Math.max(120, Math.floor((Eco().getAutoRate() * 20 + Eco().getTapPower() * 26) * haptic * breakMult * tm.mult));
          s.commits += commitsGain;
          if (tm.bonusCoin > 0) s.coins += tm.bonusCoin;
          s.streak += 1;
          s.stats.reviewsPassed = (s.stats.reviewsPassed || 0) + 1;
          s.stats.bugsFixed = (s.stats.bugsFixed || 0) + 1;
          if (Eco().recordActivity) Eco().recordActivity(2);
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
              <strong>+${BN().format(linesGain)} Lines • +${commitsGain}₡${tm.bonusCoin ? ` • +${tm.bonusCoin}🪙` : ''} • -25% Debt • 🔥 Streak +1${cleanBonusTxt}</strong>
            </div>
            <div class="review-actions">
              <button class="btn-sec" id="btnCloseJudge">OK</button>
              <button class="merge-btn" id="btnJumpBugRush">🔥 ${en ? 'Bug Rush (3❤️)' : 'Chơi Bug Rush (3❤️)'}</button>
            </div>
          `);
        } else {
          if (window.VibeCode.Audio) window.VibeCode.Audio.errorBuzz();
          Views().openModal(en ? '😅 Wrong Line!' : '😅 Chưa Trúng Dòng Lỗi!', `
            <p style="color:var(--red);font-weight:700">${esc(reason)}</p>
            <pre class="mini-code-box" style="color:var(--green)">+ ${esc(item.fixedLine)}</pre>
            <p style="color:var(--text-dim)">${en ? 'No penalty — now you will spot it instantly next time!' : 'Không bị phạt — lần sau gặp lỗi này là nhận ra ngay!'}</p>
            <div class="review-actions">
              <button class="btn-sec" id="btnCloseJudge">OK</button>
              <button class="act-btn" id="btnJumpBugRush">🔥 ${en ? 'Bug Rush (3❤️)' : 'Chơi Bug Rush (3❤️)'}</button>
            </div>
          `);
        }
        document.getElementById('btnCloseJudge').addEventListener('click', () => Views().closeModal());
        const jr = document.getElementById('btnJumpBugRush');
        if (jr) jr.addEventListener('click', () => openBugRush());
        Views().renderAll();
        renderEventBar();
        renderTechDebtBar();
      });
    });
    return true;
  }

  function openOutputPredictor() {
    const s = S();
    const en = s.lang === 'en';
    const pool = (window.VibeCode.ExtraData && window.VibeCode.ExtraData.OUTPUT_PREDICTORS) || [];
    if (!pool.length) return false;
    const item = pickTieredItem(pool).item;
    const tm = getTierMeta(item.tier || 1);
    const esc = (str) => String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const startedAt = Date.now();
    let timerId = null;

    const html = `
      <div class="pr-meta" style="justify-content:space-between">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:5px">
          <span class="pr-pill" style="border-color:var(--purple);color:var(--purple)">🧩 Output Predictor</span>
          <span class="pr-pill" style="border-color:${tm.color};color:${tm.color}">${tm.label}</span>
          <span class="pr-branch">${item.lang}</span>
        </div>
        <span id="predTimerTxt" style="font-weight:800;color:var(--yellow)">⏱ 10s</span>
      </div>
      <div class="pr-bar" style="margin:2px 0 4px"><div id="predTimerFill" class="pr-fill" style="width:100%"></div></div>
      <pre class="mini-code-box">${esc(item.code)}</pre>
      <div class="quiz-opts">
        ${item.opts.map((opt, idx) => `
          <button type="button" class="quiz-opt-btn" data-pred-ans="${idx}">${esc(opt)}</button>
        `).join('')}
      </div>
    `;
    Views().openModal(en ? '🧩 Predict the Output (10s)' : '🧩 Đoán Kết Quả Code (10s)', html);

    timerId = setInterval(() => {
      const elapsed = (Date.now() - startedAt) / 1000;
      const left = Math.max(0, 10 - elapsed);
      const tEl = document.getElementById('predTimerTxt');
      const fEl = document.getElementById('predTimerFill');
      if (!tEl || !fEl) { clearInterval(timerId); return; }
      tEl.textContent = left > 0 ? `⏱ ${Math.ceil(left)}s` : (en ? '⏱ Bonus ended' : '⏱ Hết Speed Bonus');
      fEl.style.width = `${Math.round((left / 10) * 100)}%`;
      if (left <= 0) clearInterval(timerId);
    }, 150);

    document.querySelectorAll('[data-pred-ans]').forEach(btn => {
      btn.addEventListener('click', () => {
        clearInterval(timerId);
        const chosen = parseInt(btn.dataset.predAns, 10);
        const fastBonus = ((Date.now() - startedAt) / 1000) <= 10;
        cd.review = getReviewCooldownSec();
        const exp = en ? item.expEn : item.expVi;
        if (chosen === item.ans) {
          const haptic = 1 + Eco().techLv('haptic_suite') * 0.6;
          const breakMult = (window.VibeCode.PomodoroUI && window.VibeCode.PomodoroUI.getBreakBonusMult)
            ? window.VibeCode.PomodoroUI.getBreakBonusMult() : 1;
          const perkBug = s.ascensionPerk === 'bug_hunter' ? 2 : 1;
          const speedExtra = fastBonus ? 3 : 0;
          const commitsGain = Math.ceil(7 * haptic * breakMult * tm.mult * perkBug) + speedExtra;
          const linesGain = Math.max(100, Math.floor((Eco().getAutoRate() * 16 + Eco().getTapPower() * 22) * haptic * breakMult * tm.mult));
          s.commits += commitsGain;
          if (tm.bonusCoin > 0) s.coins += tm.bonusCoin;
          s.streak += 1;
          s.stats.reviewsPassed = (s.stats.reviewsPassed || 0) + 1;
          if (Eco().recordActivity) Eco().recordActivity(2);
          Eco().reduceTechDebt(20);
          Eco().addLines(linesGain);
          if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
          Views().openModal(en ? '✅ Nailed the Output!' : '✅ Đoán Chuẩn Không Cần Chỉnh!', `
            <p style="color:var(--green);font-weight:700">${esc(exp)}</p>
            <div class="stat-cell" style="text-align:center">
              <strong>+${BN().format(linesGain)} Lines • +${commitsGain}₡${fastBonus ? ' (⚡ Speed +3₡)' : ''}${tm.bonusCoin ? ` • +${tm.bonusCoin}🪙` : ''} • -20% Debt</strong>
            </div>
            <div class="review-actions">
              <button class="btn-sec" id="btnCloseJudge">OK</button>
              <button class="merge-btn" id="btnJumpBugRush">🔥 ${en ? 'Bug Rush (3❤️)' : 'Chơi Bug Rush (3❤️)'}</button>
            </div>
          `);
        } else {
          if (window.VibeCode.Audio) window.VibeCode.Audio.errorBuzz();
          Views().openModal(en ? '😅 Classic Dev Trap!' : '😅 Dính Bẫy Kinh Điển Rồi!', `
            <p style="color:var(--red);font-weight:700">${en ? 'Correct output' : 'Đáp án đúng'}: <code>${esc(item.opts[item.ans])}</code></p>
            <div class="aria-box" style="font-size:11.5px">💡 ${esc(exp)}</div>
            <div class="review-actions">
              <button class="btn-sec" id="btnCloseJudge">OK</button>
              <button class="act-btn" id="btnJumpBugRush">🔥 ${en ? 'Bug Rush (3❤️)' : 'Chơi Bug Rush (3❤️)'}</button>
            </div>
          `);
        }
        document.getElementById('btnCloseJudge').addEventListener('click', () => Views().closeModal());
        const jr = document.getElementById('btnJumpBugRush');
        if (jr) jr.addEventListener('click', () => openBugRush());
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
    // Rotate smoothly across 3 fun dev challenges: Spot-the-Bug Diff -> Output Predictor (10s) -> PR Approve/Reject!
    const mode = reviewToggle % 3;
    if (mode === 1 && openSpotTheBug()) return;
    if (mode === 2 && openOutputPredictor()) return;

    const s = S();
    const en = s.lang === 'en';
    const pool = window.VibeCode.ExtraData.PR_REVIEWS;
    const item = pickTieredItem(pool).item;
    const tm = getTierMeta(item.tier || 1);

    const html = `
      <div class="pr-meta" style="justify-content:space-between">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:5px">
          <span class="pr-pill">PR Review</span>
          <span class="pr-pill" style="border-color:${tm.color};color:${tm.color}">${tm.label}</span>
          <span><strong>@${item.author}</strong> → <span class="pr-branch">${item.branch}</span></span>
        </div>
        <button type="button" class="hint-dot-btn" data-hint-toggle="hint-pr-rev" title="${en ? 'How to play' : 'Gợi ý cách chơi'}">?</button>
      </div>
      <div id="hint-pr-rev" class="hint-pop" hidden>
        ${en
          ? 'Is this code safe to merge into Production? Correct review cuts -20% Tech Debt!'
          : 'Đoạn code này có an toàn để merge lên Production không? Phán đúng giảm -20% Tech Debt!'}
      </div>
      <pre class="mini-code-box">${item.code.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
      <div class="review-actions">
        <button class="merge-btn" id="btnPrApprove">✅ Approve</button>
        <button class="btn-danger" id="btnPrReject" style="padding:12px;font-size:13px">❌ Request Changes</button>
      </div>
    `;
    Views().openModal('👀 Code Review (5s)', html);

    function judge(choseApprove) {
      cd.review = getReviewCooldownSec();
      const correct = choseApprove === item.shouldApprove;
      const reason = en ? item.reasonEn : item.reasonVi;
      if (correct) {
        const haptic = 1 + Eco().techLv('haptic_suite') * 0.6;
        const breakMult = (window.VibeCode.PomodoroUI && window.VibeCode.PomodoroUI.getBreakBonusMult)
          ? window.VibeCode.PomodoroUI.getBreakBonusMult() : 1;
        const perkBug = s.ascensionPerk === 'bug_hunter' ? 2 : 1;
        const commitsGain = Math.ceil(6 * haptic * breakMult * tm.mult * perkBug);
        const linesGain = Math.max(80, Math.floor((Eco().getAutoRate() * 14 + Eco().getTapPower() * 18) * haptic * breakMult * tm.mult));
        s.commits += commitsGain;
        if (tm.bonusCoin > 0) s.coins += tm.bonusCoin;
        s.streak += 1;
        s.stats.reviewsPassed = (s.stats.reviewsPassed || 0) + 1;
        if (Eco().recordActivity) Eco().recordActivity(2);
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
            <strong>+${BN().format(linesGain)} Lines • +${commitsGain}₡${tm.bonusCoin ? ` • +${tm.bonusCoin}🪙` : ''} • -20% Debt • 🔥 Streak +1${cleanBonusTxt}</strong>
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

  // --- 2B. ENDLESS BUG RUSH MODE (3 HEARTS, ESCALATING STREAK & ZERO COOLDOWN) ---
  let rushState = null;

  function shuffleArr(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function buildBugRushDeck() {
    const ex = window.VibeCode.ExtraData || {};
    const diffs = (ex.CODE_BUG_DIFFS || []).map(item => ({ kind: 'diff', tier: item.tier || 1, item }));
    const preds = (ex.OUTPUT_PREDICTORS || []).map(item => ({ kind: 'pred', tier: item.tier || 1, item }));
    const all = diffs.concat(preds);
    const t1 = shuffleArr(all.filter(x => x.tier === 1));
    const t2 = shuffleArr(all.filter(x => x.tier === 2));
    const t3 = shuffleArr(all.filter(x => x.tier >= 3));
    // Smooth difficulty ramp: 2 Junior warmup -> Senior mix -> Architect gauntlet!
    return t1.slice(0, 2).concat(shuffleArr(t1.slice(2).concat(t2.slice(0, 5))), shuffleArr(t2.slice(5).concat(t3)));
  }

  function renderBugRushSummary(isNewBest) {
    const s = S();
    const en = s.lang === 'en';
    const r = rushState;
    if (!r) return;
    const best = s.stats.bestBugRush || 0;
    const heartsStr = '❤️'.repeat(r.hearts) + '🖤'.repeat(Math.max(0, 3 - r.hearts));
    const shareText = `🔥 VibeCode Bug Rush: ${r.streak} Streak! (${heartsStr}) • Best: ${best} 🏆 — https://vibecode-idle-tycoon.pages.dev/`;

    Views().openModal(en ? '🔥 Bug Rush Summary' : '🔥 Tổng Kết Bug Rush', `
      <div class="aria-box" style="border-color:${isNewBest ? 'var(--yellow)' : 'var(--accent)'};text-align:center">
        ${isNewBest ? `<div style="font-size:11px;font-weight:800;color:var(--yellow);margin-bottom:3px">🏆 ${en ? 'NEW PERSONAL RECORD!' : 'KỶ LỤC CÁ NHÂN MỚI!'}</div>` : ''}
        <div style="font-size:24px;font-weight:900;color:var(--green)">🔥 ${r.streak} ${en ? 'Bugs Squashed' : 'Chuỗi Liên Tiếp'}</div>
        <div style="font-size:11px;color:var(--text-dim);margin-top:4px">
          ${en ? 'Best Record' : 'Kỷ lục cao nhất'}: <strong>${best}</strong> • ${heartsStr}
        </div>
        <div style="font-size:12px;font-weight:700;color:var(--accent);margin-top:6px">
          +${BN().format(r.totalLines)} Lines • +${r.totalCommits}₡${r.totalCoins > 0 ? ` • +${r.totalCoins}🪙` : ''}
        </div>
      </div>
      <button type="button" id="btnCopyRushShare" class="btn-sec" style="width:100%;border-color:var(--accent);color:var(--accent)">
        📋 ${en ? 'Copy Emoji Result to Share' : 'Copy Kết Quả Khoe Bạn Bè'}
      </button>
      <div class="review-actions">
        <button type="button" class="btn-sec" id="btnRushExitDone">${en ? 'Close' : 'Đóng'}</button>
        <button type="button" class="merge-btn" id="btnRushPlayAgain">🔄 ${en ? 'Play Again' : 'Chơi Lại Ngay'}</button>
      </div>
    `);
    const copyBtn = document.getElementById('btnCopyRushShare');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareText).then(() => {
            Views().showToast(en ? '📋 Copied Bug Rush score!' : '📋 Đã copy kết quả Bug Rush!');
          }).catch(() => {
            Views().showToast(shareText);
          });
        } else {
          Views().showToast(shareText);
        }
      });
    }
    document.getElementById('btnRushExitDone').addEventListener('click', () => {
      rushState = null;
      Views().closeModal();
    });
    document.getElementById('btnRushPlayAgain').addEventListener('click', () => openBugRush());
  }

  function renderBugRushRound() {
    if (!rushState) return;
    const s = S();
    const en = s.lang === 'en';
    const esc = (str) => String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    if (rushState.idx >= rushState.deck.length) {
      rushState.deck = buildBugRushDeck();
      rushState.idx = 0;
    }
    const card = rushState.deck[rushState.idx];
    const tm = getTierMeta(card.tier || 1);
    const heartsStr = '❤️'.repeat(rushState.hearts) + '🖤'.repeat(Math.max(0, 3 - rushState.hearts));
    const best = Math.max(s.stats.bestBugRush || 0, rushState.streak);

    const hudHtml = `
      <div class="rush-hud">
        <span class="rush-hearts">${heartsStr}</span>
        <span>🔥 ${rushState.streak} <small style="color:var(--text-dim)">(PB ${best})</small></span>
        <button type="button" id="btnRushCashOut" class="mini-btn" style="width:auto;padding:0 7px;font-size:10px">${en ? 'Stop' : 'Dừng'}</button>
      </div>
    `;

    function handleRoundOutcome(correct, explainText, fixedSnippet) {
      rushState.idx += 1;
      let isNewBest = false;
      if (correct) {
        rushState.streak += 1;
        const streakScale = 1 + Math.min(2.5, rushState.streak * 0.15);
        const commitsGain = 3 + Math.floor(rushState.streak / 2);
        const linesGain = Math.max(80, Math.floor((Eco().getAutoRate() * 8 + Eco().getTapPower() * 14) * streakScale * tm.mult));
        const coinBonus = (rushState.streak % 5 === 0) ? 1 : 0;

        s.commits += commitsGain;
        if (coinBonus > 0) s.coins += coinBonus;
        Eco().addLines(linesGain);
        Eco().reduceTechDebt(8);
        s.stats.bugsFixed = (s.stats.bugsFixed || 0) + 1;
        s.stats.reviewsPassed = (s.stats.reviewsPassed || 0) + 1;
        if (Eco().recordActivity) Eco().recordActivity(1);

        rushState.totalLines += linesGain;
        rushState.totalCommits += commitsGain;
        rushState.totalCoins += coinBonus;
        if (rushState.streak > (s.stats.bestBugRush || 0)) {
          s.stats.bestBugRush = rushState.streak;
          isNewBest = true;
        }
        window.VibeCode.Storage.save();
        if (window.VibeCode.Audio) window.VibeCode.Audio.bugFix(rushState.streak);
        Views().renderAll();

        Views().openModal(`🔥 Bug Rush • Streak ${rushState.streak}`, `
          ${hudHtml.replace(`🔥 ${rushState.streak - 1}`, `🔥 ${rushState.streak}`)}
          <p style="color:var(--green);font-weight:700">✅ ${esc(explainText)}</p>
          ${fixedSnippet ? `<pre class="mini-code-box" style="color:var(--green);border-color:var(--green)">+ ${esc(fixedSnippet)}</pre>` : ''}
          <div class="stat-cell" style="text-align:center">
            <strong>+${BN().format(linesGain)} Lines • +${commitsGain}₡${coinBonus ? ' • +1🪙 (5-Streak!)' : ''} • -8% Debt</strong>
          </div>
          <button type="button" class="merge-btn" id="btnRushNext">▶ ${en ? 'Next Bug' : 'Bài Tiếp Theo'} →</button>
        `);
        const stopBtn = document.getElementById('btnRushCashOut');
        if (stopBtn) stopBtn.addEventListener('click', () => renderBugRushSummary(isNewBest));
        document.getElementById('btnRushNext').addEventListener('click', () => renderBugRushRound());
      } else {
        rushState.hearts -= 1;
        if (window.VibeCode.Audio) window.VibeCode.Audio.errorBuzz();
        const over = rushState.hearts <= 0;
        const nextHearts = '❤️'.repeat(Math.max(0, rushState.hearts)) + '🖤'.repeat(Math.max(0, 3 - rushState.hearts));
        Views().openModal(over ? (en ? '💔 Out of Hearts!' : '💔 Hết Mạng Rồi!') : (en ? '😅 Missed! -1 ❤️' : '😅 Hụt Rồi! -1 ❤️'), `
          <div class="rush-hud">
            <span class="rush-hearts">${nextHearts}</span>
            <span>🔥 ${rushState.streak}</span>
          </div>
          <p style="color:var(--red);font-weight:700">${esc(explainText)}</p>
          ${fixedSnippet ? `<pre class="mini-code-box" style="color:var(--green)">+ ${esc(fixedSnippet)}</pre>` : ''}
          <button type="button" class="${over ? 'merge-btn' : 'act-btn'}" id="btnRushAfterMiss">
            ${over ? (en ? '📊 View Summary' : '📊 Xem Tổng Kết') : (en ? `▶ Keep Going (${rushState.hearts}❤️)` : `▶ Chiến Tiếp (${rushState.hearts}❤️)`)}
          </button>
        `);
        document.getElementById('btnRushAfterMiss').addEventListener('click', () => {
          if (over) renderBugRushSummary(rushState.streak > 0 && rushState.streak >= (s.stats.bestBugRush || 0));
          else renderBugRushRound();
        });
      }
    }

    if (card.kind === 'diff') {
      const it = card.item;
      Views().openModal(en ? '🔥 Bug Rush — Spot the Bug' : '🔥 Bug Rush — Bắt Đúng Dòng Lỗi', `
        ${hudHtml}
        <div class="pr-meta">
          <span class="pr-pill" style="border-color:${tm.color};color:${tm.color}">${tm.label}</span>
          <span><strong>@${it.author}</strong> • <span class="pr-branch">${it.file}</span></span>
        </div>
        <div class="diff-code-list">
          ${it.lines.map((ln, idx) => `
            <button type="button" class="diff-line-btn" data-rush-line="${idx}">
              <span class="diff-ln">${idx + 1}</span>
              <span class="diff-txt">${esc(ln)}</span>
            </button>
          `).join('')}
        </div>
      `);
      document.querySelectorAll('[data-rush-line]').forEach(btn => {
        btn.addEventListener('click', () => {
          const picked = parseInt(btn.dataset.rushLine, 10);
          handleRoundOutcome(picked === it.bugLine, en ? it.reasonEn : it.reasonVi, it.fixedLine);
        });
      });
    } else {
      const it = card.item;
      Views().openModal(en ? '🔥 Bug Rush — Predict Output' : '🔥 Bug Rush — Đoán Kết Quả', `
        ${hudHtml}
        <div class="pr-meta">
          <span class="pr-pill" style="border-color:${tm.color};color:${tm.color}">${tm.label}</span>
          <span class="pr-branch">${it.lang}</span>
        </div>
        <pre class="mini-code-box">${esc(it.code)}</pre>
        <div class="quiz-opts">
          ${it.opts.map((opt, idx) => `
            <button type="button" class="quiz-opt-btn" data-rush-ans="${idx}">${esc(opt)}</button>
          `).join('')}
        </div>
      `);
      document.querySelectorAll('[data-rush-ans]').forEach(btn => {
        btn.addEventListener('click', () => {
          const chosen = parseInt(btn.dataset.rushAns, 10);
          const exp = en ? it.expEn : it.expVi;
          const fixedTxt = chosen === it.ans ? null : `${en ? 'Answer' : 'Đáp án'}: ${it.opts[it.ans]}`;
          handleRoundOutcome(chosen === it.ans, exp, fixedTxt);
        });
      });
    }

    const stopBtn = document.getElementById('btnRushCashOut');
    if (stopBtn) {
      stopBtn.addEventListener('click', () => {
        if (rushState.streak === 0) {
          rushState = null;
          Views().closeModal();
        } else {
          renderBugRushSummary(rushState.streak >= (S().stats.bestBugRush || 0));
        }
      });
    }
  }

  function openBugRush() {
    rushState = {
      hearts: 3,
      streak: 0,
      totalLines: 0,
      totalCommits: 0,
      totalCoins: 0,
      deck: buildBugRushDeck(),
      idx: 0
    };
    renderBugRushRound();
  }

  // --- 3. ROTATING PRODUCTION INCIDENTS (SEV-1 OUTAGE / DDoS SPIKE / LEAKED API KEY) ---
  const INCIDENT_TYPES = [
    {
      id: 'outage',
      title: '🚨 SEV-1: FRIDAY 17:00 OUTAGE!',
      logMsg: '🚨 SEV-1 FRIDAY 17:00: PRODUCTION SERVER DOWN! RECOVER WITHIN 30s!',
      goal: 12,
      ordered: false,
      steps: [
        { key: 'bug', label: '🐛 Fix Bug' },
        { key: 'hotfix', label: '🔧 Hotfix' },
        { key: 'rollback', label: '⏪ Rollback' }
      ]
    },
    {
      id: 'ddos',
      title: '🔥 DDoS TRAFFIC SPIKE (10M REQ/S)!',
      logMsg: '🔥 DDoS ATTACK DETECTED! RATE-LIMIT, AUTO-SCALE & CACHE WITHIN 30s!',
      goal: 12,
      ordered: false,
      steps: [
        { key: 'limit', label: '🛡️ Rate-Limit' },
        { key: 'scale', label: '📈 Auto-Scale' },
        { key: 'cache', label: '⚡ Edge Cache' }
      ]
    },
    {
      id: 'key_leak',
      title: '🔐 LEAKED PROD API KEY (IN ORDER 1→2→3)!',
      logMsg: '🔐 SECURITY INCIDENT: PROD KEY LEAKED! REVOKE → ROTATE → REDEPLOY IN ORDER!',
      goal: 9,
      ordered: true,
      steps: [
        { key: 'revoke', label: '1️⃣ Revoke Key' },
        { key: 'rotate', label: '2️⃣ Rotate Secret' },
        { key: 'deploy', label: '3️⃣ Redeploy' }
      ]
    }
  ];
  let incidentCursor = Math.floor(Math.random() * INCIDENT_TYPES.length);

  function startSev1() {
    if (sev1 || cd.sev1 > 0) return;
    const type = INCIDENT_TYPES[incidentCursor % INCIDENT_TYPES.length];
    incidentCursor += 1;
    sev1 = {
      type,
      timeLeft: 30,
      progress: 0,
      goal: type.goal,
      nextIdx: 0
    };
    if (window.VibeCode.Audio) window.VibeCode.Audio.alarm();
    if (window.VibeCode.Logs) {
      window.VibeCode.Logs.appendLine('FATAL', type.logMsg, false);
      if (window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.isDevotedMode && window.VibeCode.AriaExtras.isDevotedMode()) {
        const calmLine = window.VibeCode.AriaExtras.getDevotedReaction('sev1');
        window.VibeCode.Logs.appendLine('TRACE', calmLine, false);
        Views().showToast(calmLine, true);
      }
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
      const steps = sev1.type.steps;
      sev1.nextIdx = sev1.type.ordered ? (sev1.progress % steps.length) : Math.floor(Math.random() * steps.length);
      if (window.VibeCode.Audio) window.VibeCode.Audio.bugFix(sev1.progress);
      if (sev1.progress >= sev1.goal) {
        const s = S();
        const sentChip = (window.VibeCode.BotsUI && window.VibeCode.BotsUI.getActiveAiChip && window.VibeCode.BotsUI.getActiveAiChip() === 'sentinel') ? 1.35 : 1;
        const bounty = (1 + Eco().techLv('bug_bounty') * 0.75) * (Eco().getSprintContract().bugMult || 1) * sentChip;
        const coins = Math.max(2, Math.round(2 * bounty));
        const lines = Math.max(250, Math.floor((Eco().getAutoRate() * 35 + Eco().getTapPower() * 40) * bounty));
        s.coins += coins;
        s.boostInv.auto_boost = (s.boostInv.auto_boost || 0) + 1;
        s.stats.sev1Saved = (s.stats.sev1Saved || 0) + 1;
        if (Eco().recordActivity) Eco().recordActivity(3);
        Eco().reduceTechDebt(25);
        Eco().addLines(lines);
        const titleDone = sev1.type.id === 'ddos' ? 'DDoS MITIGATED' : (sev1.type.id === 'key_leak' ? 'KEYS ROTATED & SECURED' : 'SEV-1 RESOLVED');
        sev1 = null;
        cd.sev1 = 120;
        if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
        if (window.VibeCode.Logs) {
          window.VibeCode.Logs.appendLine('TRACE', `✅ ${titleDone}! Incident Hero Chest: +${coins}🪙, +1 Auto Boost, -25% Debt, +${BN().format(lines)} Lines!`, false);
        }
        Views().showToast(`🏆 INCIDENT HERO! +${coins}🪙 +1 Boost!`);
        Views().renderAll();
      }
      renderSev1Banner();
      renderEventBar();
      renderTechDebtBar();
    } else {
      if (sev1.type.ordered) sev1.timeLeft = Math.max(1, sev1.timeLeft - 1.5);
      if (window.VibeCode.Audio) window.VibeCode.Audio.errorBuzz();
    }
  }

  let sev1RenderedId = null;
  function renderSev1Banner() {
    const box = document.getElementById('sev1Banner');
    if (!box) return;
    if (!sev1) {
      if (!box.hidden) {
        box.hidden = true;
        box.innerHTML = '';
        sev1RenderedId = null;
      }
      return;
    }
    box.hidden = false;
    const pct = Math.min(100, Math.round((sev1.progress / sev1.goal) * 100));
    const steps = sev1.type.steps;
    const curId = sev1.type.id;
    // Build banner buttons ONCE per incident so mobile taps are never swallowed mid-touch!
    if (sev1RenderedId !== curId || !box.querySelector('[data-sev-idx]')) {
      sev1RenderedId = curId;
      box.innerHTML = `
        <div class="sev1-head">
          <strong id="sev1Title"></strong>
          <span id="sev1Clock"></span>
        </div>
        <div class="sev1-bar"><div class="sev1-fill" id="sev1Fill"></div></div>
        <div class="sev1-btns">
          ${steps.map((st, idx) => `<button type="button" class="sev1-act" data-sev-idx="${idx}">${st.label}</button>`).join('')}
        </div>
      `;
    }
    const tEl = box.querySelector('#sev1Title');
    const cEl = box.querySelector('#sev1Clock');
    const fEl = box.querySelector('#sev1Fill');
    if (tEl && tEl.textContent !== sev1.type.title) tEl.textContent = sev1.type.title;
    const clkTxt = `⏱ ${Math.ceil(sev1.timeLeft)}s (${sev1.progress}/${sev1.goal})`;
    if (cEl && cEl.textContent !== clkTxt) cEl.textContent = clkTxt;
    if (fEl) fEl.style.width = `${pct}%`;
    box.querySelectorAll('[data-sev-idx]').forEach((btn, idx) => {
      btn.classList.toggle('target', idx === sev1.nextIdx);
    });
  }

  let lastDebtSig = '';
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

    const sig = `${s.lang}|${td.zone}|${debtInt}|${refCd}`;
    if (sig === lastDebtSig && box.querySelector('#btnRefactorDebt')) return;
    lastDebtSig = sig;

    let stancePill = '';
    let statusText = '';
    if (td.zone === 'clean') {
      stancePill = en ? '✨ Clean' : '✨ Sạch';
      statusText = en ? '+12% All, -25% PR CD, +15% Merge 🪙' : '+12% All, -25% CD PR, +15% 🪙 Merge';
    } else if (td.zone === 'hustle') {
      stancePill = en ? '🔥 Vibe Rush' : '🔥 Vibe Tốc Độ';
      statusText = en ? 'More Bugs = More ₡' : 'Nhiều Bug = Nhiều ₡ hơn';
    } else {
      stancePill = en ? '🚨 Spaghetti' : '🚨 Nợ Nặng';
      const devoted = !!(window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.isDevotedMode && window.VibeCode.AriaExtras.isDevotedMode());
      statusText = devoted
        ? window.VibeCode.AriaExtras.getDevotedReaction('high_debt')
        : (en ? '-22% Auto • Cascading Bugs & SEV-1!' : '-22% Auto • Lỗi dây chuyền & SEV-1!');
    }

    box.className = `tech-debt-bar zone-${td.zone}`;
    // Build Refactor button ONCE and mutate in-place so taps on mobile never drop!
    if (!box.querySelector('#btnRefactorDebt')) {
      box.innerHTML = `
        <div class="td-left">
          <div class="td-meta">
            <span>🧱 Debt <strong id="tdPctVal"></strong> <span class="vibe-stance-pill" id="tdStancePill"></span></span>
            <span class="td-status" id="tdStatusTxt"></span>
          </div>
          <div class="td-track"><div class="td-fill" id="tdFillBar"></div></div>
        </div>
        <button type="button" class="td-btn" id="btnRefactorDebt"></button>
      `;
    }
    const pctEl = box.querySelector('#tdPctVal');
    const pillEl = box.querySelector('#tdStancePill');
    const stEl = box.querySelector('#tdStatusTxt');
    const fillEl = box.querySelector('#tdFillBar');
    const refBtn = box.querySelector('#btnRefactorDebt');
    if (pctEl) pctEl.textContent = `${debtInt}%`;
    if (pillEl) pillEl.textContent = stancePill;
    if (stEl) stEl.textContent = statusText;
    if (fillEl) fillEl.style.width = `${debtInt}%`;
    if (refBtn) {
      refBtn.disabled = refCd > 0;
      refBtn.textContent = `🧹 ${refCd > 0 ? `${refCd}s` : 'Refactor'}`;
    }
  }

  let lastEventSig = '';
  function renderEventBar() {
    const bar = document.getElementById('devEventBar');
    if (bar) {
      if (Eco().getUnlockedStage() < 3) {
        bar.hidden = true;
      } else {
        bar.hidden = false;
        const vCd = Math.ceil(cd.vibe);
        const rCd = Math.ceil(cd.review);
        const sCd = Math.ceil(cd.sev1);
        const sevLive = sev1 ? 1 : 0;
        const bestRush = (S().stats && S().stats.bestBugRush) || 0;
        const sig = `${vCd}|${rCd}|${sCd}|${sevLive}|${bestRush}`;
        if (sig !== lastEventSig || !bar.querySelector('#btnEvRush')) {
          lastEventSig = sig;
          // Create buttons ONCE and update text/disabled in-place (zero mid-tap DOM rebuilds!)
          if (!bar.querySelector('#btnEvRush')) {
            bar.innerHTML = `
              <button type="button" class="ev-pill" id="btnEvVibe"></button>
              <button type="button" class="ev-pill" id="btnEvReview"></button>
              <button type="button" class="ev-pill rush-ready" id="btnEvRush"></button>
              <button type="button" class="ev-pill" id="btnEvSev1"></button>
            `;
          }
          const bVibe = bar.querySelector('#btnEvVibe');
          const bRev = bar.querySelector('#btnEvReview');
          const bRush = bar.querySelector('#btnEvRush');
          const bSev = bar.querySelector('#btnEvSev1');
          if (bVibe) {
            bVibe.disabled = vCd > 0;
            bVibe.className = `ev-pill ${vCd <= 0 ? 'ready' : ''}`;
            bVibe.textContent = `✨ Vibe${vCd > 0 ? ` (${vCd}s)` : ''}`;
          }
          if (bRev) {
            bRev.disabled = rCd > 0;
            bRev.className = `ev-pill ${rCd <= 0 ? 'ready' : ''}`;
            bRev.textContent = `👀 PR${rCd > 0 ? ` (${rCd}s)` : ''}`;
          }
          if (bRush) {
            bRush.textContent = `🔥 Rush${bestRush > 0 ? ` (${bestRush})` : ''}`;
          }
          if (bSev) {
            bSev.disabled = sCd > 0 || !!sev1;
            bSev.className = `ev-pill ${sCd <= 0 && !sev1 ? 'ready sev-ready' : ''}`;
            bSev.textContent = `🚨 SEV-1${sev1 ? '!' : (sCd > 0 ? ` (${sCd}s)` : '')}`;
          }
        }
      }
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
    if (s.assistant && (s.assistant.resonanceTimer || 0) > 0) {
      activeBuffs.push(`💖 Resonance 100% Crit (${BN().formatTime(s.assistant.resonanceTimer)})`);
    }
    if (s.bots && (s.bots.overdriveTimer || 0) > 0) {
      activeBuffs.push(`⚡ TRIO OVERDRIVE x5 (${BN().formatTime(s.bots.overdriveTimer)})`);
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
        else if (e.target.closest('#btnEvRush')) openBugRush();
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

  function isSev1Active() {
    return !!sev1;
  }

  return {
    init,
    tick,
    spawnPeriodicEvent,
    renderEventBar,
    renderTechDebtBar,
    openVibePrompt,
    openPrReview,
    openBugRush,
    startSev1,
    isSev1Active,
    autoTriggerVibePrompt,
    autoRefactorDebt,
    autoStepSev1
  };
})();
