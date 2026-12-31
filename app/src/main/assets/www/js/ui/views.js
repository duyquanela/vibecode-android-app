// All Tab Views: HUD, Backlog, Boosts, Shop (+VibeSystems), Merge (+Roadmap), Learn, More (+14 Story Chapters)
window.VibeCode = window.VibeCode || {};

window.VibeCode.Views = (function () {
  let activeTab = 'code';
  let shopSub = 'tap';      // 'tap' | 'auto' | 'vibe' | 'boosts'
  let mergeSub = 'pr';      // 'pr' | 'roadmap'
  let toastTimer = null;

  function BN() { return window.VibeCode.BigNum; }
  function S() { return window.VibeCode.State.data; }
  function Eco() { return window.VibeCode.Economy; }
  function Pres() { return window.VibeCode.Prestige; }
  function T(k) { return window.VibeCode.I18n.t(k); }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
  }

  function openModal(title, html) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = html;
    document.getElementById('modalOverlay').hidden = false;
  }

  function closeModal() {
    document.getElementById('modalOverlay').hidden = true;
  }

  function updateHudOnly() {
    const s = S();
    const bn = BN();
    const eco = Eco();
    const rank = eco.getCurrentRank();
    const lang = s.lang;

    document.getElementById('rankName').textContent = lang === 'vi' ? rank.vi : rank.en;
    document.querySelector('#rankBadge .rank-icon').textContent = rank.icon;
    document.getElementById('deskTierLabel').textContent = lang === 'vi' ? rank.deskVi : rank.deskEn;

    document.getElementById('hudCommits').textContent = bn.formatInt(s.commits);
    document.getElementById('hudCoins').textContent = bn.formatInt(s.coins);
    document.getElementById('hudStreak').textContent = s.streak;

    document.getElementById('hudSprintTag').textContent = `sprint-${s.sprint} (v${s.sprint}.0)`;
    document.getElementById('hudLines').textContent = bn.format(s.lines);

    const tapP = eco.getTapPower();
    const autoR = eco.getAutoRate();
    const cps = eco.getCommitsPerSec();
    document.getElementById('hudTapRate').textContent = bn.format(tapP);
    document.getElementById('hudAutoRate').textContent = bn.format(autoR) + '/s' + (cps > 0 ? ` • +${bn.format(cps)}₡/s` : '');
    document.getElementById('writeBtnGain').textContent = '+' + bn.format(tapP);

    const presPct = Math.round((eco.getPrestigeMult() - 1) * 100);
    const critPct = Math.round(eco.getCritStats().chance * 100);
    const pathName = eco.getActivePathObj().nameEn;
    document.getElementById('hudSysLine').textContent =
      `[SYS]: Mult +${presPct}% • Crit ${critPct}% • ${pathName} • Taps: ${bn.formatInt(s.stats.taps)}`;

    document.getElementById('bugCounter').innerHTML =
      `🐛 <span>${T('bugsFixed')}</span>: ${s.stats.bugsFixed}`;

    const shopDot = document.getElementById('shopDot');
    if (shopDot) shopDot.hidden = !eco.hasAffordableShopItem();
    const mergeDot = document.getElementById('mergeDot');
    if (mergeDot) mergeDot.hidden = !(eco.getUnlockedStage() >= 4 && (Pres().canMerge() || eco.getActiveMilestone().ready));

    // Real-Time Clock & Infinite Level EXP Bar + Aria Ascension Indicator
    if (window.VibeCode.Progression) {
      const rt = window.VibeCode.Progression.getRealTimeInfo();
      const clk = document.getElementById('hudClock');
      if (clk) clk.textContent = `${rt.icon} ${rt.clock}`;

      const ep = window.VibeCode.Progression.getExpProgress();
      const lvTag = document.getElementById('hudLvTag');
      const expTxt = document.getElementById('hudExpText');
      const expFill = document.getElementById('hudExpFill');
      const expWrap = document.getElementById('hudExpWrap');
      if (lvTag) {
        const readyTxt = s.lang === 'en' ? `⚡ Lv.${ep.level} — READY TO ASCEND!` : `⚡ Lv.${ep.level} — SẴN SÀNG CHUYỂN CẤP!`;
        lvTag.textContent = ep.ready ? readyTxt : `Lv.${ep.level} / ${ep.cap} (∞)`;
      }
      if (expTxt) expTxt.textContent = `EXP: ${bn.format(ep.exp)} / ${bn.format(ep.req)}`;
      if (expFill) expFill.style.width = ep.pct + '%';
      if (expWrap) expWrap.classList.toggle('ready', ep.ready);

      if (window.VibeCode.AssistantUI) window.VibeCode.AssistantUI.updateHeaderLabels();
    }
  }

  function renderBacklog() {
    const strip = document.getElementById('backlogStrip');
    if (!strip) return;
    const s = S();
    const bn = BN();
    Eco().ensureBacklog();
    document.getElementById('backlogDoneCount').textContent = `${s.backlogShipped} shipped`;

    strip.innerHTML = s.backlog.map(t => {
      const pct = Math.min(100, Math.floor((t.progress / t.goal) * 100));
      const done = t.progress >= t.goal;
      const title = s.lang === 'vi' ? t.titleVi : t.titleEn;
      let rewHtml = '';
      if (t.rewardType === 'lines') rewHtml = `<span class="ticket-rew">&lt;/&gt; +${bn.format(t.rewardAmt)}</span>`;
      else if (t.rewardType === 'coins') rewHtml = `<span class="ticket-rew coin">🪙 +${t.rewardAmt}</span>`;
      else rewHtml = `<span class="ticket-rew commit">₡ +${t.rewardAmt}</span>`;

      const progLabel = t.kind === 'lines'
        ? `${bn.format(t.progress)}/${bn.format(t.goal)}`
        : `${Math.floor(t.progress)}/${t.goal} ${t.kind}`;

      return `
        <div class="ticket-card" data-ticket-uid="${t.uid}" style="border-left-color:${t.accent}">
          <span class="ticket-code">${t.code}</span>
          <div class="ticket-title" title="${title}">${title}</div>
          <div class="ticket-bar"><div class="ticket-fill" style="width:${pct}%"></div></div>
          <div class="ticket-foot">
            ${rewHtml}
            ${done
              ? `<button class="ship-btn" data-ship="${t.uid}">${T('ship')}</button>`
              : `<span class="ticket-prog" style="color:var(--text-dim);font-size:9.5px">${progLabel}</span>`
            }
          </div>
        </div>
      `;
    }).join('');
  }

  function renderBoosts(containerId) {
    const wrap = document.getElementById(containerId);
    if (!wrap) return;
    const s = S();
    const bn = BN();
    const boosts = window.VibeCode.Data.BOOSTS;

    const running = boosts.filter(b => s.boostTimers[b.id] > 0)
      .map(b => `${b.icon} ${bn.formatTime(s.boostTimers[b.id])}`).join(' • ');
    const st = document.getElementById('activeBoostStatus');
    if (st) st.textContent = running;

    wrap.innerHTML = boosts.map(b => {
      const inv = s.boostInv[b.id] || 0;
      const timer = s.boostTimers[b.id] || 0;
      const canUse = inv > 0 || s.commits >= b.commitCost;
      const label = inv > 0 ? T('activate') : `${b.commitCost}₡`;
      return `
        <div class="boost-card">
          <div class="boost-ico">${b.icon}<span class="boost-cnt">${inv}</span></div>
          <div class="boost-info">
            <div class="boost-name">${s.lang === 'vi' ? b.nameVi : b.nameEn}</div>
            <div class="boost-desc">${timer > 0 ? `⏱ ${bn.formatTime(timer)} — ` : ''}${s.lang === 'vi' ? b.descVi : b.descEn}</div>
          </div>
          <button class="act-btn" data-boost="${b.id}" ${canUse ? '' : 'disabled'}>${label}</button>
        </div>
      `;
    }).join('');
  }

  function renderVibeSystems() {
    const listEl = document.getElementById('shopList');
    const s = S();
    const bn = BN();
    const eco = Eco();
    const pillars = window.VibeCode.VibeSystemsData.PILLARS;

    listEl.innerHTML = pillars.map(p => {
      const safeTag = p.tag.replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return `
      <div class="vibe-pillar" style="border-top:2px solid ${p.color}">
        <div class="vibe-pillar-head">
          <strong style="color:${p.color}">${safeTag}</strong>
          <span>${s.lang === 'vi' ? p.roleVi : p.roleEn}</span>
        </div>
        ${p.tiers.map(t => {
          const bought = (s.vibeBought && s.vibeBought[t.id]) || 0;
          const total = (s.vibeCount && s.vibeCount[t.id]) || 0;
          const cost = eco.getVibeCost(t);
          const canBuy = s.lines >= cost;
          return `
            <div class="vibe-row">
              <div class="vibe-info">
                <div><span class="vibe-t" style="color:${p.color}">T${t.tier}</span> <strong>${t.name}</strong></div>
                <div class="vibe-meta">
                  <span data-vibe-cnt="${t.id}">${bn.format(total)} (${bought})</span> • +${t.output} ${t.unit}
                </div>
              </div>
              <button class="buy-btn" data-vibe-buy="${t.id}" ${canBuy ? '' : 'disabled'}>
                ${bn.format(cost)}
                <small>+1</small>
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;
    }).join('');
  }

  function renderShop() {
    const listEl = document.getElementById('shopList');
    if (!listEl) return;
    if (shopSub === 'boosts') { renderBoosts('shopList'); return; }
    if (shopSub === 'vibe') { renderVibeSystems(); return; }

    const s = S();
    const bn = BN();
    const eco = Eco();
    const d = window.VibeCode.Data;
    const items = shopSub === 'tap' ? d.TAP_UPGRADES : d.AUTO_UPGRADES;
    const map = shopSub === 'tap' ? s.tapLevels : s.autoLevels;

    listEl.innerHTML = items.map(u => {
      const lv = map[u.id] || 0;
      const plan = eco.resolveBuyQuantity(u, lv);
      const name = s.lang === 'vi' ? u.nameVi : u.nameEn;
      const flavor = s.lang === 'vi' ? u.flavorVi : u.flavorEn;
      const eff = shopSub === 'tap'
        ? (s.lang === 'vi' ? u.effectVi : u.effectEn)
        : `+${bn.format(u.rate)}/s (${s.lang === 'vi' ? 'Tổng' : 'Total'}: +${bn.format(u.rate * lv)}/s)`;

      return `
        <div class="upg-card">
          <div class="upg-ico">${u.icon}</div>
          <div class="upg-body">
            <div class="upg-title-row">
              <span class="upg-name">${name}</span>
              <span class="upg-ver">v${lv}.0</span>
            </div>
            <div class="upg-eff">${eff}</div>
            <div class="upg-flavor">${flavor}</div>
          </div>
          <button class="buy-btn" data-buy-cat="${shopSub}" data-buy-id="${u.id}" ${plan.canAfford ? '' : 'disabled'}>
            ${bn.format(plan.cost)}
            <small>+${plan.count}</small>
          </button>
        </div>
      `;
    }).join('');
  }

  function applyProgressiveVisibility() {
    const eco = Eco();
    const stage = eco.getUnlockedStage();

    const logsBox = document.getElementById('logsBox');
    if (logsBox) logsBox.hidden = stage < 1;

    const backlogSec = document.getElementById('backlogSection');
    if (backlogSec) backlogSec.hidden = stage < 2;
    const expWrap = document.getElementById('hudExpWrap');
    if (expWrap) expWrap.hidden = stage < 2;
    const ariaBtn = document.getElementById('btnAriaDesk');
    if (ariaBtn) ariaBtn.hidden = stage < 2;

    const boostsSec = document.getElementById('boostsSection');
    if (boostsSec) boostsSec.hidden = stage < 3;

    const subBar = document.getElementById('shopSubtabs');
    if (subBar) {
      const vibeSub = subBar.querySelector('[data-sub="vibe"]');
      const boostSub = subBar.querySelector('[data-sub="boosts"]');
      if (vibeSub) vibeSub.hidden = stage < 3;
      if (boostSub) boostSub.hidden = stage < 3;
      subBar.style.gridTemplateColumns = stage < 3 ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)';
      if (stage < 3 && (shopSub === 'vibe' || shopSub === 'boosts')) {
        shopSub = 'tap';
        subBar.querySelectorAll('.subtab').forEach(b => b.classList.toggle('active', b.dataset.sub === 'tap'));
      }
    }

    const mergeNav = document.querySelector('#bottomNav [data-tab="merge"]');
    if (mergeNav) mergeNav.classList.remove('locked-tab');

    if (window.VibeCode.EventsUI) {
      window.VibeCode.EventsUI.renderEventBar();
      window.VibeCode.EventsUI.renderTechDebtBar();
    }
  }

  function onStageUnlocked(stage) {
    applyProgressiveVisibility();
    const en = S().lang === 'en';
    const msgs = {
      1: en ? '🔓 Unlocked: System Logs — tap red ERROR lines to Fix Bugs!' : '🔓 Đã mở: System Logs — chạm dòng đỏ để Fix Bug ăn thưởng!',
      2: en ? '🔓 Unlocked: Backlog Tickets & Assistant Aria (Level/Ascension)!' : '🔓 Đã mở: Backlog Tickets & Trợ Lý Aria (Level / Chuyển Cấp)!',
      3: en ? '🔓 Unlocked: Vibe Prompt, Tech Debt, VibeSystems & Boosts!' : '🔓 Đã mở: Vibe Prompt, Tech Debt, VibeSystems & Boosts!',
      4: en ? '🔓 Unlocked: Merge PR (Prestige), Ship Products & Roadmap!' : '🔓 Đã mở: Tab Merge PR (Prestige), Ra Mắt Sản Phẩm & Roadmap!'
    };
    if (msgs[stage]) {
      if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
      showToast(msgs[stage]);
    }
  }

  function openMergeConfirmModal() {
    const s = S();
    const en = s.lang === 'en';
    const bn = BN();
    const pres = Pres();
    if (!pres.canMerge()) return;

    const pending = pres.getPendingCoins();
    const product = pres.getNextProduct();
    const contracts = (window.VibeCode.ExtraData && window.VibeCode.ExtraData.SPRINT_CONTRACTS) || [];
    let pickedContract = 'balanced';

    const html = `
      <div class="aria-box" style="border-color:var(--green)">
        <div style="font-weight:800;color:var(--green);margin-bottom:4px">
          🎁 ${en ? 'YOU WILL GAIN:' : 'BẠN SẼ NHẬN ĐƯỢC:'}
        </div>
        <div>• <strong>+${pending} 🪙 Tech Coins</strong> (${en ? 'permanent' : 'vĩnh viễn'})</div>
        <div>• ${en ? 'Ship Product' : 'Ra mắt Sản phẩm'}: <strong>${product.icon} ${en ? product.nameEn : product.nameVi}</strong> (+${bn.format(product.usersBase)} users, +15% Global)</div>
        <div>• Sprint <strong>v${s.sprint}.0 → v${s.sprint + 1}.0</strong> (+35% Prestige Mult)</div>
      </div>

      <div class="aria-box" style="font-size:11px">
        <div style="color:var(--yellow);font-weight:700;margin-bottom:3px">
          🔄 ${en ? 'Resets:' : 'Sẽ Reset:'} <span style="color:var(--text-dim);font-weight:400">${en ? 'Lines, Tap/Auto Shop, VibeSystems, Tech Debt' : 'Lines, Nâng cấp Tap/Auto, VibeSystems, Tech Debt'}</span>
        </div>
        <div style="color:var(--accent);font-weight:700">
          🛡️ ${en ? 'Kept:' : 'Giữ nguyên:'} <span style="color:var(--text-dim);font-weight:400">${en ? 'Level/Ascension, Tech Coins, Tech Stack, Commits, Bots, Learn/Certs, Products, Roadmap' : 'Level/Chuyển Cấp, Tech Coins, Tech Stack, Commits, Bots, Learn/Chứng Chỉ, Sản phẩm, Roadmap'}</span>
        </div>
      </div>

      <div>
        <div style="font-size:11px;font-weight:800;color:var(--purple);margin-bottom:5px">
          📜 ${en ? `CHOOSE CONTRACT FOR SPRINT v${s.sprint + 1}.0:` : `CHỌN HỢP ĐỒNG CHO SPRINT v${s.sprint + 1}.0:`}
        </div>
        <div class="contract-list" id="contractPicker">
          ${contracts.map(c => `
            <button type="button" class="contract-opt ${c.id === pickedContract ? 'selected' : ''}" data-pick-contract="${c.id}">
              <span style="font-size:16px">${c.icon}</span>
              <div>
                <strong>${en ? c.nameEn : c.nameVi}</strong>
                <small>${en ? c.descEn : c.descVi}</small>
              </div>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="review-actions">
        <button id="btnCancelMerge" class="btn-sec">${en ? 'Cancel' : 'Hủy'}</button>
        <button id="btnConfirmMerge" class="merge-btn">⑂ ${en ? 'Confirm Merge' : 'Xác nhận Merge'}</button>
      </div>
    `;

    openModal(`⑂ ${en ? `Confirm Merge PR v${s.sprint}.0` : `Xác Nhận Merge PR v${s.sprint}.0`}`, html);

    document.querySelectorAll('[data-pick-contract]').forEach(btn => {
      btn.addEventListener('click', () => {
        pickedContract = btn.dataset.pickContract;
        document.querySelectorAll('[data-pick-contract]').forEach(b => b.classList.toggle('selected', b === btn));
      });
    });

    document.getElementById('btnCancelMerge').addEventListener('click', closeModal);
    document.getElementById('btnConfirmMerge').addEventListener('click', () => {
      const res = pres.executeMerge(pickedContract);
      if (res) {
        closeModal();
        if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
        if (window.VibeCode.Logs) {
          window.VibeCode.Logs.appendLine('TRACE', `PR MERGED -> main! Shipped ${res.product ? (en ? res.product.nameEn : res.product.nameVi) : 'Release'} (+${res.coinsGained} Tech Coins)`, false);
        }
        showToast(`🚀 ${T('prMerged')} +${res.coinsGained} 🪙`);
        renderAll();
      }
    });
  }

  function openEmpireCardModal() {
    const s = S();
    const en = s.lang === 'en';
    const bn = BN();
    const eco = Eco();
    const rank = eco.getCurrentRank();
    const shippedCount = Array.isArray(s.shippedProducts) ? s.shippedProducts.length : 0;
    const certCount = Object.keys(s.certificates || {}).length;
    const lessonCount = Object.keys(s.completedLessons || {}).length;

    const c = document.createElement('canvas');
    c.width = 900;
    c.height = 540;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 900, 540);
    grad.addColorStop(0, '#0b0e14');
    grad.addColorStop(1, '#141d30');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 900, 540);

    ctx.strokeStyle = '#58a6ff';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, 860, 500);
    ctx.strokeStyle = '#3fb950';
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 32, 836, 476);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#3fb950';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('// VIBECODE EMPIRE — DEVELOPER PASSPORT', 56, 78);

    ctx.fillStyle = '#e6edf3';
    ctx.font = 'bold 42px monospace';
    ctx.fillText((s.playerName || 'Dev Tycoon').toUpperCase(), 56, 134);

    ctx.fillStyle = '#58a6ff';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(`${rank.en}  •  Lv.${s.level || 1} (Ascension ${s.ascension || 0})  •  Sprint v${s.sprint}.0`, 56, 174);

    const stats = [
      ['TOTAL LINES WRITTEN', bn.format(s.totalLines)],
      ['PRODUCTS / ACTIVE USERS', `${shippedCount} Apps • ${bn.formatInt(eco.getActiveUsers())}`],
      ['REAL TYPING / RUNS', `${s.stats.bestWpm || 0} WPM • ${s.stats.filesRun || 0} Runs`],
      ['POMODORO FOCUS', `${s.stats.pomodoroDone || 0} Sessions (${s.stats.focusMinutes || 0}m)`],
      ['LESSONS & CERTS', `${lessonCount}/25 Lessons • ${certCount}/5 Certs`],
      ['BUGS SQUASHED / TIME', `${bn.formatInt(s.stats.bugsFixed)} Bugs • ${bn.formatTime(s.stats.playSeconds)}`]
    ];

    stats.forEach(([lbl, val], idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 56 + col * 405;
      const y = 212 + row * 82;
      ctx.fillStyle = '#161b22';
      ctx.fillRect(x, y, 382, 68);
      ctx.strokeStyle = '#30363d';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 382, 68);

      ctx.fillStyle = '#8b949e';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(lbl, x + 16, y + 25);

      ctx.fillStyle = idx === 0 ? '#3fb950' : '#e6edf3';
      ctx.font = 'bold 23px monospace';
      ctx.fillText(val, x + 16, y + 54);
    });

    ctx.fillStyle = '#8b949e';
    ctx.font = '15px monospace';
    ctx.fillText('vibecode-idle-tycoon.pages.dev  •  Verified Local Build', 56, 488);

    const dataUrl = c.toDataURL('image/png');
    openModal(en ? '📸 Dev Empire Card' : '📸 Thẻ Đế Chế Lập Trình', `
      <img src="${dataUrl}" alt="Empire Card" style="width:100%;border-radius:8px;border:1px solid var(--border)"/>
      <a href="${dataUrl}" download="VibeCode-Empire-Card.png" class="merge-btn" style="text-align:center;text-decoration:none;display:block">
        ↓ ${en ? 'Download PNG Card' : 'Tải Ảnh Thẻ (PNG)'}
      </a>
    `);
  }

  function renderMerge() {
    const el = document.getElementById('mergeView');
    if (!el) return;
    const s = S();
    const en = s.lang === 'en';
    const bn = BN();
    const pres = Pres();
    const mod = Eco().getSprintModifier();
    const contract = Eco().getSprintContract();
    const product = pres.getNextProduct();
    const req = pres.getRequiredLines();
    const pct = pres.getProgressPct();
    const ready = pres.canMerge();
    const pending = pres.getPendingCoins();
    const cp1 = !!s.claimedCheckpoints[`s${s.sprint}_cp1`];
    const cp2 = !!s.claimedCheckpoints[`s${s.sprint}_cp2`];

    const subBar = `
      <div class="subtabs" style="grid-template-columns:1fr 1fr 1fr">
        <button class="subtab ${mergeSub === 'pr' ? 'active' : ''}" data-msub="pr">⑂ Pull Request</button>
        <button class="subtab ${mergeSub === 'roadmap' ? 'active' : ''}" data-msub="roadmap">🗺️ Roadmap</button>
        <button class="subtab ${mergeSub === 'stock' ? 'active' : ''}" data-msub="stock">📈 VibeStock</button>
      </div>
    `;

    if (mergeSub === 'stock' && window.VibeCode.StockUI) {
      el.innerHTML = subBar + window.VibeCode.StockUI.renderHtml();
      return;
    }

    if (mergeSub === 'roadmap' && window.VibeCode.RoadmapView) {
      el.innerHTML = subBar + window.VibeCode.RoadmapView.renderHtml();
      return;
    }

    el.innerHTML = subBar + `
      <div class="pr-card">
        <div>
          <div class="pr-title">Release: Sprint Integration v${s.sprint}.0</div>
          <div class="pr-meta" style="margin-top:6px">
            <span class="pr-pill ${ready ? 'ready' : ''}">${ready ? '● Open (Ready)' : '◌ Draft'}</span>
            <span>developer wants to merge into</span>
            <span class="pr-branch">main</span> ← <span class="pr-branch">epic/sprint-${s.sprint}</span>
          </div>
        </div>

        <div class="pr-mod">
          <strong>${mod.code}: ${mod.title} • ${contract.icon || '⚖️'} ${en ? (contract.nameEn || 'Standard') : (contract.nameVi || 'Standard')}</strong>
          <span>${en ? mod.descEn : mod.descVi}</span>
        </div>

        <div class="aria-box" style="border-color:rgba(63,185,80,0.45)">
          <div style="font-size:10.5px;color:var(--green);font-weight:800">🚀 ${en ? 'PRODUCT TO SHIP ON MERGE' : 'SẢN PHẨM RA MẮT KHI MERGE'}</div>
          <div style="font-weight:800;font-size:13px;margin-top:2px">${product.icon} ${en ? product.nameEn : product.nameVi}</div>
          <div style="font-size:10.5px;color:var(--text-dim)">${en ? product.descEn : product.descVi} • <strong>+${bn.format(product.usersBase)} users & +15% Global</strong></div>
        </div>

        <div class="pr-warn">
          <strong>⚠️ ${T('destructiveTitle')}</strong>
          <span>${T('destructiveDesc')}</span>
        </div>

        <div class="pr-checks">
          <div style="display:flex;justify-content:space-between;font-weight:700">
            <span>Compiling Lines of Code...</span>
            <span id="prPctText">${pct.toFixed(1)}%</span>
          </div>
          <div id="prReqText" style="font-size:11px;color:var(--text-dim);margin-top:2px">
            ${bn.format(s.runLines)} / ${bn.format(req)} required
          </div>
          <div class="pr-bar"><div id="prFillBar" class="pr-fill" style="width:${pct}%"></div></div>
          <div class="pr-cps">
            <span class="${cp1 ? 'done' : ''}">${cp1 ? '✓' : '○'} 35% (+1 Auto Boost)</span>
            <span class="${cp2 ? 'done' : ''}">${cp2 ? '✓' : '○'} 70% (+1 Tap Boost)</span>
          </div>
        </div>

        <div class="pr-status ${ready ? 'ready' : 'blocked'}">
          <span>${ready ? '✅' : '❌'}</span>
          <span>${ready ? `${T('mergeReady')} (+${pending} 🪙 Tech Coins)` : T('mergeBlocked')}</span>
        </div>

        <button id="btnDoMerge" class="merge-btn" ${ready ? '' : 'disabled'}>
          ⑂ ${T('mergeBtn')} ${ready ? `(+${pending} 🪙)` : ''}
        </button>
      </div>
    `;
  }

  function renderMore() {
    const el = document.getElementById('moreView');
    if (!el) return;
    const s = S();
    const en = s.lang === 'en';
    const bn = BN();
    const eco = Eco();
    const curRank = eco.getCurrentRank();
    const stories = window.VibeCode.ExtraData.STORY_CHAPTERS;
    const unlockedStories = stories.filter(c => s.totalLines >= c.reqLines).length;
    const shippedCount = Array.isArray(s.shippedProducts) ? s.shippedProducts.length : 0;
    const lessonCount = Object.keys(s.completedLessons || {}).length;
    const playerTiers = (window.VibeCode.Progression && window.VibeCode.Progression.PLAYER_TIERS) || window.VibeCode.Data.RANKS;
    const curAsc = s.ascension || 0;

    const themes = [
      { id: 'github-dark', label: 'GitHub Dark' },
      { id: 'tokyo-night', label: 'Tokyo Night' },
      { id: 'vibecode-coral', label: 'VibeCode Coral' },
      { id: 'matrix-green', label: 'Matrix Green' }
    ];

    el.innerHTML = `
      <div class="info-card">
        <h3><span>👤 ${en ? 'DEVELOPER PROFILE' : 'HỒ SƠ LẬP TRÌNH VIÊN'}</span><span>${curRank.icon} ${en ? curRank.en : curRank.vi}</span></h3>
        <div style="display:flex;gap:6px;margin-bottom:8px">
          <input id="playerNameInput" class="name-input" maxlength="24" value="${(s.playerName || 'Dev Tycoon').replace(/"/g, '&quot;')}" placeholder="${en ? 'Name on Certificate...' : 'Tên trên Chứng Chỉ...'}"/>
          <button id="btnSaveName" class="act-btn">${en ? 'Save' : 'Lưu tên'}</button>
        </div>
        <button id="btnEmpireCard" class="btn-sec" style="width:100%;border-color:var(--accent);color:var(--accent)">
          📸 ${en ? 'Export Shareable Dev Empire Card (PNG)' : 'Xuất Thẻ Đế Chế Lập Trình (PNG)'}
        </button>
      </div>

      <div class="info-card">
        <h3><span>📖 ${en ? 'YOUR STORY (14 CHAPTERS)' : 'CỐT TRUYỆN (14 CHƯƠNG)'}</span><span>${unlockedStories}/14</span></h3>
        <div class="story-list">
          ${stories.map(ch => {
            const unlocked = s.totalLines >= ch.reqLines;
            const claimed = !!(s.claimedStories && s.claimedStories[ch.id]);
            const rewTxt = ch.rewardCoins ? `+${ch.rewardCoins}🪙` : `+${ch.rewardCommits}₡`;
            return `
              <div class="story-row ${unlocked ? 'unlocked' : 'locked'}">
                <div class="story-head">
                  <strong>${unlocked ? '📘' : '🔒'} Ch.${ch.id}: ${ch.title}</strong>
                  ${unlocked && !claimed
                    ? `<button class="ship-btn" data-claim-story="${ch.id}">${en ? 'Claim' : 'Nhận'} ${rewTxt}</button>`
                    : `<span style="font-size:10px;color:var(--text-dim)">${claimed ? (en ? '✓ Claimed' : '✓ Đã nhận') : bn.format(ch.reqLines) + ' lines'}</span>`}
                </div>
                <div class="story-sub">${unlocked ? (en ? ch.subEn : ch.subVi) : '???'}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="info-card">
        <h3>🎨 STYLE / IDE THEMES</h3>
        <div class="theme-grid">
          ${themes.map(th => `
            <button class="theme-btn ${s.theme === th.id ? 'active' : ''}" data-theme-pick="${th.id}">${th.label}</button>
          `).join('')}
        </div>
      </div>

      <div class="info-card">
        <h3>📊 ${en ? 'EMPIRE STATS' : 'THỐNG KÊ ĐẾ CHẾ'}</h3>
        <div class="stats-grid">
          <div class="stat-cell"><span>${en ? 'Total Lines Written' : 'Tổng Lines đã viết'}</span><strong>${bn.format(s.totalLines)}</strong></div>
          <div class="stat-cell"><span>${en ? 'Total Taps / Crits' : 'Tổng Tap / Crit'}</span><strong>${bn.formatInt(s.stats.taps)} / ${bn.formatInt(s.stats.crits)}</strong></div>
          <div class="stat-cell"><span>${en ? 'Products / Users' : 'Sản phẩm / Users'}</span><strong>${shippedCount} / ${bn.formatInt(eco.getActiveUsers())}</strong></div>
          <div class="stat-cell"><span>${en ? 'Knowledge Bonus' : 'Kiến thức Learn'}</span><strong>+${lessonCount * 3}% (${lessonCount}/25)</strong></div>
          <div class="stat-cell"><span>${en ? 'Bugs Squashed' : 'Bug đã diệt'}</span><strong>${bn.formatInt(s.stats.bugsFixed)}</strong></div>
          <div class="stat-cell"><span>${en ? 'PR Reviews / SEV-1' : 'Review PR / SEV-1'}</span><strong>${s.stats.reviewsPassed || 0} / ${s.stats.sev1Saved || 0}</strong></div>
          <div class="stat-cell"><span>${en ? 'PRs Merged' : 'PR đã Merge'}</span><strong>${s.mergesCount}</strong></div>
          <div class="stat-cell"><span>${en ? 'Best WPM / Files Run' : 'WPM Cao Nhất / Chạy File'}</span><strong>${s.stats.bestWpm || 0} WPM / ${s.stats.filesRun || 0}</strong></div>
          <div class="stat-cell"><span>${en ? 'Pomodoro Focus' : 'Phiên Pomodoro'}</span><strong>${s.stats.pomodoroDone || 0} (${s.stats.focusMinutes || 0}m)</strong></div>
          <div class="stat-cell"><span>${en ? 'Play Time' : 'Thời gian chơi'}</span><strong>${bn.formatTime(s.stats.playSeconds)}</strong></div>
        </div>
      </div>

      <div class="info-card">
        <h3><span>🏆 ${en ? 'CAREER RANKS (ARIA ASCENSION)' : 'CẤP BẬC SỰ NGHIỆP (CHUYỂN CẤP)'}</span><span>Asc.${curAsc}</span></h3>
        <div class="rank-list">
          ${playerTiers.map((r, idx) => {
            const isCur = curAsc === idx;
            const reached = curAsc > idx;
            const reqLabel = idx === 0
              ? (en ? 'Start' : 'Khởi đầu')
              : (en ? `Asc.${idx} (Lv.${idx * 10})` : `Chuyển cấp ${idx} (Lv.${idx * 10})`);
            return `
              <div class="rank-row ${isCur ? 'current' : (reached ? 'reached' : '')}">
                <span>${r.icon} ${en ? r.en : r.vi}</span>
                <span>${reqLabel}</span>
              </div>
            `;
          }).join('')}
          ${curAsc >= playerTiers.length ? `
            <div class="rank-row current">
              <span>${curRank.icon} ${en ? curRank.en : curRank.vi}</span>
              <span>Asc.${curAsc} (∞)</span>
            </div>
          ` : ''}
        </div>
      </div>

      <div class="info-card">
        <h3>📲 ${en ? 'INSTALL AS APP (PWA)' : 'CÀI ĐẶT THÀNH APP (PWA)'}</h3>
        <div style="font-size:11px;color:var(--text-dim);margin-bottom:8px">
          ${en
            ? 'Install VibeCode Empire to your Home Screen for full-screen gameplay, App Icon, and 100% Offline support!'
            : 'Cài VibeCode Empire lên Màn hình chính điện thoại/máy tính để chơi toàn màn hình, có Icon riêng và chạy 100% Offline!'}
        </div>
        <button id="btnInstallPwa" class="act-btn" style="width:100%;padding:9px">
          📲 ${en ? 'Install App Now (iOS / Android / PC)' : 'Cài Thành App Ngay (iOS / Android / PC)'}
        </button>
      </div>

      <div class="info-card">
        <h3>💾 ${en ? 'SAVE & SETTINGS' : 'LƯU GAME & CÀI ĐẶT'}</h3>
        <div style="margin-bottom:8px">
          <button class="btn-sec" id="btnToggleAllPanels" style="width:100%">
            ${s.showAllPanels
              ? (en ? '👁️ All Panels Shown (Sandbox UI: ON)' : '👁️ Đang hiện toàn bộ tính năng (BẬT)')
              : (en ? '🔓 Unlock All UI Panels Immediately' : '🔓 Hiện ngay toàn bộ tính năng (Bỏ qua mở dần)')}
          </button>
        </div>
        <div class="save-actions">
          <button class="btn-sec" id="btnExportSave">Export Base64</button>
          <button class="btn-sec" id="btnImportSave">Import Base64</button>
          <button class="btn-danger" id="btnResetGame">Reset Game</button>
        </div>
      </div>
    `;

    el.querySelector('#btnSaveName').addEventListener('click', () => {
      const v = el.querySelector('#playerNameInput').value.trim();
      if (v) {
        s.playerName = v;
        window.VibeCode.Storage.save();
        showToast(en ? `👤 Saved name: ${v}` : `👤 Đã lưu tên: ${v}`);
      }
    });

    el.querySelector('#btnEmpireCard').addEventListener('click', openEmpireCardModal);

    el.querySelector('#btnToggleAllPanels').addEventListener('click', () => {
      s.showAllPanels = !s.showAllPanels;
      window.VibeCode.Storage.save();
      applyProgressiveVisibility();
      renderMore();
      showToast(s.showAllPanels
        ? (en ? '👁️ All panels unlocked!' : '👁️ Đã hiện toàn bộ bảng tính năng!')
        : (en ? '✨ Progressive unlock restored' : '✨ Đã bật lại mở khóa theo tiến trình'));
    });

    el.querySelector('#btnInstallPwa').addEventListener('click', async () => {
      const en = S().lang === 'en';
      const promptEv = window.VibeCode.deferredInstallPrompt;
      if (promptEv) {
        promptEv.prompt();
        const choice = await promptEv.userChoice.catch(() => null);
        window.VibeCode.deferredInstallPrompt = null;
        if (choice && choice.outcome === 'accepted') {
          showToast(en ? '🎉 App installed to your device!' : '🎉 Đã cài đặt App thành công!');
        }
        return;
      }
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
      if (isStandalone) {
        showToast(en ? '✅ Already running as an installed App!' : '✅ Bạn đang chạy ở chế độ App rồi!');
        return;
      }
      openModal(en ? '📲 Install on iPhone / Android / PC' : '📲 Hướng Dẫn Cài Thành App (10 giây)', `
        <div style="display:flex;flex-direction:column;gap:8px;font-size:12px">
          <div class="aria-box">
            <strong>🍎 iPhone / iPad (Safari):</strong>
            <div>${en ? '1. Tap the <strong>Share (⬆️)</strong> button at the bottom.<br>2. Select <strong>"Add to Home Screen"</strong> → <strong>Add</strong>.' : '1. Bấm nút <strong>Chia sẻ (⬆️)</strong> ở thanh dưới Safari.<br>2. Chọn <strong>"Thêm vào MH chính" (Add to Home Screen)</strong> → bấm <strong>Thêm</strong>.'}</div>
          </div>
          <div class="aria-box">
            <strong>🤖 Android (Chrome) / 💻 PC (Chrome, Edge):</strong>
            <div>${en ? 'Tap menu <strong>⋮</strong> (or Install icon in address bar) → <strong>"Install app"</strong>.' : 'Bấm menu <strong>⋮</strong> (hoặc icon cài đặt trên thanh địa chỉ) → chọn <strong>"Cài đặt ứng dụng" (Install App)</strong>.'}</div>
          </div>
        </div>
      `);
    });

    el.querySelector('#btnExportSave').addEventListener('click', async () => {
      const en = S().lang === 'en';
      const code = await window.VibeCode.Storage.exportCompact();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      openModal(en ? '🔒 Export Compact Save (VC2)' : '🔒 Xuất Mã Save Gọn & Bảo Mật (VC2)', `
        <p>${T('saveExported')}</p>
        <div style="font-size:10.5px;color:var(--green);font-weight:700">
          🛡️ ${en ? `Compressed + Salted + Tamper-Proof • ${code.length} chars (API Key excluded)` : `Đã nén Deflate + Mã hóa Salt + Chống sửa gian lận • ${code.length} ký tự (Không chứa API Key)`}
        </div>
        <textarea class="modal-textarea" readonly>${code}</textarea>
      `);
    });

    el.querySelector('#btnImportSave').addEventListener('click', () => {
      const en = S().lang === 'en';
      openModal(en ? '🔒 Import Save (VC2 / Legacy)' : '🔒 Nhập Mã Save (VC2 / Cũ)', `
        <textarea id="importBox" class="modal-textarea" placeholder="${en ? 'Paste VC2-... save code...' : 'Dán mã Save VC2-... vào đây...'}"></textarea>
        <button id="btnConfirmImport" class="merge-btn">Import</button>
      `);
      document.getElementById('btnConfirmImport').addEventListener('click', async () => {
        const val = document.getElementById('importBox').value;
        const res = await window.VibeCode.Storage.importCompact(val);
        if (res && res.ok) {
          closeModal();
          applyTheme(S().theme);
          window.VibeCode.I18n.applyDom();
          if (window.VibeCode.AssistantUI) window.VibeCode.AssistantUI.syncLanguageUi();
          renderAll();
          showToast(T('saveImported'));
        } else if (res && res.reason === 'tampered') {
          showToast(en ? '🚨 Save code rejected: integrity check failed (tampered)!' : '🚨 Từ chối nạp: Mã Save đã bị chỉnh sửa hoặc sai chữ ký!');
        } else {
          showToast(T('saveInvalid'));
        }
      });
    });

    el.querySelector('#btnResetGame').addEventListener('click', () => {
      const isEn = S().lang === 'en';
      openModal(`⚠️ ${isEn ? 'Confirm Reset Game' : 'Xác Nhận Xóa Dữ Liệu'}`, `
        <div class="pr-warn">
          <strong>🚨 ${isEn ? 'This will permanently wipe all progress!' : 'Hành động này sẽ xóa toàn bộ tiến độ!'}</strong>
          <span>${T('resetConfirm')}</span>
        </div>
        <div class="review-actions">
          <button id="btnCancelReset" class="btn-sec">${isEn ? 'Cancel' : 'Hủy'}</button>
          <button id="btnConfirmReset" class="btn-danger" style="padding:10px">${isEn ? 'Yes, Wipe Save' : 'Xóa & Chơi Lại'}</button>
        </div>
      `);
      document.getElementById('btnCancelReset').addEventListener('click', closeModal);
      document.getElementById('btnConfirmReset').addEventListener('click', () => {
        window.VibeCode.Storage.wipe();
        closeModal();
        applyTheme(S().theme);
        window.VibeCode.I18n.applyDom();
        if (window.VibeCode.AssistantUI) window.VibeCode.AssistantUI.syncLanguageUi();
        applyProgressiveVisibility();
        renderAll();
        showToast(isEn ? 'Codebase reset!' : 'Đã đặt lại Codebase!');
      });
    });
  }

  function applyTheme(themeId) {
    S().theme = themeId;
    document.documentElement.setAttribute('data-theme', themeId);
  }

  function switchTab(tabId) {
    if (tabId === 'merge' && Eco().getUnlockedStage() < 4 && mergeSub !== 'stock') {
      mergeSub = 'stock';
    }
    activeTab = tabId;
    document.querySelectorAll('.tab-panel').forEach(p => {
      p.classList.toggle('active', p.id === `tab-${tabId}`);
    });
    document.querySelectorAll('#bottomNav .nav-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === tabId);
    });
    renderActiveSubView();
  }

  function openMergeSub(subId) {
    mergeSub = subId || 'stock';
    switchTab('merge');
  }

  function renderActiveSubView() {
    if (activeTab === 'shop') renderShop();
    else if (activeTab === 'merge') renderMerge();
    else if (activeTab === 'learn' && window.VibeCode.LearnView) window.VibeCode.LearnView.render();
    else if (activeTab === 'more') renderMore();
  }

  function refreshLiveValues() {
    updateHudOnly();
    const s = S();
    const bn = BN();
    const eco = Eco();
    const d = window.VibeCode.Data;

    // Backlog live progress
    const strip = document.getElementById('backlogStrip');
    if (strip && s.backlog.length) {
      let needsRebuild = false;
      s.backlog.forEach(t => {
        const card = strip.querySelector(`[data-ticket-uid="${t.uid}"]`);
        if (!card) { needsRebuild = true; return; }
        const pct = Math.min(100, Math.floor((t.progress / t.goal) * 100));
        const fill = card.querySelector('.ticket-fill');
        if (fill) fill.style.width = pct + '%';
        if (t.progress >= t.goal && !card.querySelector('.ship-btn')) needsRebuild = true;
        const progEl = card.querySelector('.ticket-prog');
        if (progEl) {
          progEl.textContent = t.kind === 'lines'
            ? `${bn.format(t.progress)}/${bn.format(t.goal)}`
            : `${Math.floor(t.progress)}/${t.goal} ${t.kind}`;
        }
      });
      if (needsRebuild) renderBacklog();
    }

    // Boost timers
    const running = d.BOOSTS.filter(b => s.boostTimers[b.id] > 0)
      .map(b => `${b.icon} ${bn.formatTime(s.boostTimers[b.id])}`).join(' • ');
    const st = document.getElementById('activeBoostStatus');
    if (st) st.textContent = running;

    document.querySelectorAll('[data-boost]').forEach(btn => {
      const id = btn.dataset.boost;
      const b = d.BOOSTS.find(x => x.id === id);
      if (!b) return;
      btn.disabled = !((s.boostInv[id] || 0) > 0 || s.commits >= b.commitCost);
      const card = btn.closest('.boost-card');
      const descEl = card && card.querySelector('.boost-desc');
      if (descEl) {
        const timer = s.boostTimers[id] || 0;
        descEl.textContent = `${timer > 0 ? `⏱ ${bn.formatTime(timer)} — ` : ''}${s.lang === 'vi' ? b.descVi : b.descEn}`;
      }
    });

    // Shop live affordability
    if (activeTab === 'shop') {
      if (shopSub === 'tap' || shopSub === 'auto') {
        const items = shopSub === 'tap' ? d.TAP_UPGRADES : d.AUTO_UPGRADES;
        const map = shopSub === 'tap' ? s.tapLevels : s.autoLevels;
        items.forEach(u => {
          const btn = document.querySelector(`[data-buy-cat="${shopSub}"][data-buy-id="${u.id}"]`);
          if (!btn) return;
          const plan = eco.resolveBuyQuantity(u, map[u.id] || 0);
          btn.disabled = !plan.canAfford;
          btn.innerHTML = `${bn.format(plan.cost)}<small>+${plan.count}</small>`;
        });
      } else if (shopSub === 'vibe') {
        window.VibeCode.VibeSystemsData.PILLARS.forEach(p => {
          p.tiers.forEach(t => {
            const cntEl = document.querySelector(`[data-vibe-cnt="${t.id}"]`);
            if (cntEl) cntEl.textContent = `${bn.format(s.vibeCount[t.id] || 0)} (${s.vibeBought[t.id] || 0})`;
            const btn = document.querySelector(`[data-vibe-buy="${t.id}"]`);
            if (btn) btn.disabled = s.lines < eco.getVibeCost(t);
          });
        });
      }
    }

    // Merge PR live bar
    if (activeTab === 'merge' && mergeSub === 'pr') {
      const pres = Pres();
      const pct = pres.getProgressPct();
      const ready = pres.canMerge();
      const req = pres.getRequiredLines();
      const fill = document.getElementById('prFillBar');
      const pctTxt = document.getElementById('prPctText');
      const reqTxt = document.getElementById('prReqText');
      const mBtn = document.getElementById('btnDoMerge');
      if (fill) fill.style.width = pct + '%';
      if (pctTxt) pctTxt.textContent = pct.toFixed(1) + '%';
      if (reqTxt) reqTxt.textContent = `${bn.format(s.runLines)} / ${bn.format(req)} required`;
      if (mBtn && mBtn.disabled === ready) renderMerge();
    }
  }

  function renderAll() {
    updateHudOnly();
    renderBacklog();
    renderBoosts('boostsList');
    renderActiveSubView();
  }

  function init() {
    // Populate all 16 languages dynamically into #langSelect
    const langSelect = document.getElementById('langSelect');
    if (langSelect && window.VibeCode.Snippets) {
      langSelect.innerHTML = Object.keys(window.VibeCode.Snippets).map(k => {
        const sn = window.VibeCode.Snippets[k];
        return `<option value="${k}">${sn.badge} ${sn.name}</option>`;
      }).join('');
      langSelect.value = S().codeLang || 'javascript';
      langSelect.addEventListener('change', () => {
        S().codeLang = langSelect.value;
        window.VibeCode.Editor.loadLanguage(S().codeLang);
      });
    }

    // Hold-to-Compile listeners on WRITE_CODE()
    const writeBtn = document.getElementById('btnWriteCode');
    if (writeBtn) {
      writeBtn.addEventListener('pointerdown', () => window.VibeCode.Loop.setHoldingWrite(true));
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => {
        writeBtn.addEventListener(ev, () => window.VibeCode.Loop.setHoldingWrite(false));
      });
    }

    document.getElementById('bottomNav').addEventListener('click', (e) => {
      const btn = e.target.closest('.nav-btn');
      if (btn) switchTab(btn.dataset.tab);
    });

    document.getElementById('buyModeGroup').addEventListener('click', (e) => {
      const btn = e.target.closest('.mode-btn');
      if (!btn) return;
      S().buyMode = btn.dataset.mode;
      document.querySelectorAll('#buyModeGroup .mode-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderShop();
    });

    document.getElementById('shopSubtabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.subtab');
      if (!btn) return;
      shopSub = btn.dataset.sub;
      document.querySelectorAll('#shopSubtabs .subtab').forEach(b => b.classList.toggle('active', b === btn));
      renderShop();
    });

    // Delegated workspace interactions
    document.querySelector('.workspace').addEventListener('click', (e) => {
      const buyBtn = e.target.closest('[data-buy-id]');
      if (buyBtn) {
        if (Eco().buyUpgrade(buyBtn.dataset.buyCat, buyBtn.dataset.buyId)) {
          if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
          renderAll();
        }
        return;
      }
      const vibeBtn = e.target.closest('[data-vibe-buy]');
      if (vibeBtn) {
        if (Eco().buyVibeUnit(vibeBtn.dataset.vibeBuy)) {
          if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
          renderAll();
        }
        return;
      }
      const shipBtn = e.target.closest('[data-ship]');
      if (shipBtn) {
        const t = Eco().shipTicket(shipBtn.dataset.ship);
        if (t) {
          if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
          showToast(`📦 Shipped ${t.code}!`);
          renderAll();
        }
        return;
      }
      const boostBtn = e.target.closest('[data-boost]');
      if (boostBtn) {
        if (Eco().activateBoost(boostBtn.dataset.boost)) {
          if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
          showToast('⚡ Boost Activated!');
          renderAll();
        }
        return;
      }
      const msubBtn = e.target.closest('[data-msub]');
      if (msubBtn) { mergeSub = msubBtn.dataset.msub; renderMerge(); return; }

      if (window.VibeCode.StockUI && window.VibeCode.StockUI.handleWorkspaceClick(e)) {
        return;
      }

      if (e.target.closest('#btnDoMerge')) {
        openMergeConfirmModal();
        return;
      }

      if (e.target.closest('[data-claim-milestone]')) {
        const m = Eco().claimMilestone();
        if (m) {
          if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
          showToast(`🏆 Milestone ${m.version} Claimed! +${m.rewardCoins}🪙`);
          renderAll();
        }
        return;
      }

      const minorBtn = e.target.closest('[data-claim-minor]');
      if (minorBtn) {
        const mr = Eco().claimMinorRelease(minorBtn.dataset.claimMinor);
        if (mr) {
          if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
          showToast(`🌿 Merged ${mr.ver}!`);
          renderAll();
        }
        return;
      }

      const storyBtn = e.target.closest('[data-claim-story]');
      if (storyBtn) {
        const ch = Eco().claimStoryChapter(parseInt(storyBtn.dataset.claimStory, 10));
        if (ch) {
          if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
          showToast(`📖 Chapter ${ch.id} Claimed!`);
          renderAll();
        }
        return;
      }

      const themeBtn = e.target.closest('[data-theme-pick]');
      if (themeBtn) {
        applyTheme(themeBtn.dataset.themePick);
        renderMore();
        window.VibeCode.Storage.save();
      }
    });

    document.getElementById('btnToggleDesk').addEventListener('click', () => {
      S().deskCollapsed = !S().deskCollapsed;
      document.getElementById('deskCanvasWrap').classList.toggle('collapsed', S().deskCollapsed);
      document.getElementById('btnToggleDesk').textContent = S().deskCollapsed ? '▸' : '▾';
    });

    const btnLang = document.getElementById('btnLang');
    btnLang.textContent = S().lang.toUpperCase();
    btnLang.addEventListener('click', () => {
      S().lang = S().lang === 'vi' ? 'en' : 'vi';
      btnLang.textContent = S().lang.toUpperCase();
      document.documentElement.lang = S().lang;
      window.VibeCode.I18n.applyDom();
      if (window.VibeCode.AssistantUI) window.VibeCode.AssistantUI.syncLanguageUi();
      if (window.VibeCode.DeskCanvas && window.VibeCode.DeskCanvas.refreshQuote) window.VibeCode.DeskCanvas.refreshQuote();
      renderAll();
      window.VibeCode.Storage.save();
      showToast(S().lang === 'en' ? '🌐 Switched to English (EN)' : '🌐 Đã chuyển sang Tiếng Việt (VI)');
    });

    const btnBotsDesk = document.getElementById('btnBotsDesk');
    if (btnBotsDesk) {
      btnBotsDesk.addEventListener('click', () => {
        if (window.VibeCode.BotsUI) window.VibeCode.BotsUI.openAiBotModal();
      });
    }

    const btnChill = document.getElementById('btnChill');
    function updateChillIcon() {
      if (!btnChill) return;
      const m = S().ambientMode || 'off';
      btnChill.textContent = m === 'rain' ? '🌧️' : (m === 'lofi' ? '🎹' : (m === 'both' ? '🎧✨' : '🎧'));
      btnChill.style.borderColor = m === 'off' ? 'var(--border)' : 'var(--green)';
    }
    updateChillIcon();
    if (btnChill) {
      btnChill.addEventListener('click', () => {
        const m = window.VibeCode.Audio.cycleAmbient();
        updateChillIcon();
        const btnSoundEl = document.getElementById('btnSound');
        if (btnSoundEl) btnSoundEl.textContent = S().soundOn ? '🔊' : '🔇';
        const en = S().lang === 'en';
        const labels = {
          off: en ? '🎧 Chill Soundscape: OFF' : '🎧 Nhạc nền Lo-Fi & Mưa: TẮT',
          rain: en ? '🌧️ Ambient: Cozy Rain ON' : '🌧️ Âm thanh nền: Tiếng Mưa rơi',
          lofi: en ? '🎹 Ambient: 32-Bit Lo-Fi ON' : '🎹 Âm thanh nền: Nhạc Lo-Fi 32-Bit',
          both: en ? '🎧✨ Ambient: Rain + Lo-Fi ON' : '🎧✨ Âm thanh nền: Mưa + Lo-Fi Chill'
        };
        showToast(labels[m] || labels.off);
      });
    }

    const btnSound = document.getElementById('btnSound');
    btnSound.textContent = S().soundOn ? '🔊' : '🔇';
    btnSound.addEventListener('click', () => {
      S().soundOn = !S().soundOn;
      btnSound.textContent = S().soundOn ? '🔊' : '🔇';
      if (window.VibeCode.Audio) {
        if (S().soundOn) {
          window.VibeCode.Audio.unlock();
          window.VibeCode.Audio.confirmChime();
        }
        window.VibeCode.Audio.syncAmbient();
      }
      window.VibeCode.Storage.save();
      const en = S().lang === 'en';
      showToast(S().soundOn
        ? (en ? '🔊 Sound Effects: ON' : '🔊 Âm thanh game: BẬT')
        : (en ? '🔇 Sound Effects: OFF' : '🔇 Âm thanh game: TẮT'));
    });

    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('modalOverlay').addEventListener('click', (e) => {
      if (e.target.id === 'modalOverlay') closeModal();
    });

    if (window.innerWidth >= 960) switchTab('shop');
    else switchTab('code');
  }

  return {
    init,
    updateHudOnly,
    refreshLiveValues,
    renderBacklog,
    renderMerge,
    openMergeSub,
    renderAll,
    applyProgressiveVisibility,
    onStageUnlocked,
    applyTheme,
    showToast,
    openModal,
    closeModal
  };
})();
