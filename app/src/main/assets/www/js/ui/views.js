// All Tab Views: HUD, Backlog, Boosts, Shop (+VibeSystems), Merge (+Roadmap), Learn, More (+14 Story Chapters)
window.VibeCode = window.VibeCode || {};

window.VibeCode.Views = (function () {
  let activeTab = 'code';
  let shopSub = 'tap';      // 'tap' | 'auto' | 'vibe' | 'boosts'
  let mergeSub = 'pr';      // 'pr' | 'roadmap' | 'stock'
  let toastTimer = null;

  function BN() { return window.VibeCode.BigNum; }
  function S() { return window.VibeCode.State.data; }
  function Eco() { return window.VibeCode.Economy; }
  function Pres() { return window.VibeCode.Prestige; }
  function T(k) { return window.VibeCode.I18n.t(k); }

  function showToast(msg, forceImportant) {
    if (!forceImportant && window.VibeCode.PomodoroUI && window.VibeCode.PomodoroUI.isZenActive && window.VibeCode.PomodoroUI.isZenActive()) {
      return;
    }
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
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
    const streakEl = document.getElementById('hudStreak');
    if (streakEl) streakEl.textContent = s.streak;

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
      `[SYS]: Mult +${presPct}% • Crit ${critPct}% • 🔥 ${s.streak} • ${pathName} • Taps: ${bn.formatInt(s.stats.taps)}`;

    document.getElementById('bugCounter').innerHTML =
      `🐛 <span>${T('bugsFixed')}</span>: ${s.stats.bugsFixed}`;

    const shopDot = document.getElementById('shopDot');
    if (shopDot) {
      const hasNew = eco.hasNewAffordableShopItem ? eco.hasNewAffordableShopItem() : eco.hasAffordableShopItem();
      shopDot.hidden = activeTab === 'shop' || !hasNew;
    }
    if (eco.getShopCategoryAffordability) {
      const cat = eco.getShopCategoryAffordability();
      const dTap = document.getElementById('subDotTap');
      const dAuto = document.getElementById('subDotAuto');
      const dVibe = document.getElementById('subDotVibe');
      const dBoost = document.getElementById('subDotBoosts');
      if (dTap) dTap.hidden = !cat.tap;
      if (dAuto) dAuto.hidden = !cat.auto;
      if (dVibe) dVibe.hidden = !cat.vibe;
      if (dBoost) dBoost.hidden = !cat.boosts;
    }
    const mergeDot = document.getElementById('mergeDot');
    if (mergeDot) {
      mergeDot.hidden = activeTab === 'merge' || !(eco.getUnlockedStage() >= 4 && (Pres().canMerge() || eco.getActiveMilestone().ready));
    }

    renderQuickSkillBar();
    renderFtueStrip();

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

  // P1-1: Quick-Cast Active Skill Bar on Main HUD (1-tap Coffee / Auto x2 / Tap x3 / Refactor)
  let lastSkillSig = '';
  function renderQuickSkillBar() {
    const bar = document.getElementById('quickSkillBar');
    if (!bar) return;
    const s = S();
    const en = s.lang === 'en';
    const bn = BN();
    const a = s.assistant || {};
    const cofAct = Math.ceil(a.coffeeBuffTimer || 0);
    const cofCd = Math.ceil(a.coffeeCd || 0);
    const autoAct = Math.ceil((s.boostTimers && s.boostTimers.auto_boost) || 0);
    const tapAct = Math.ceil((s.boostTimers && s.boostTimers.tap_boost) || 0);
    const autoInv = (s.boostInv && s.boostInv.auto_boost) || 0;
    const tapInv = (s.boostInv && s.boostInv.tap_boost) || 0;
    const refCd = Math.ceil(s.refactorCd || 0);
    const cleanAct = Math.ceil(s.cleanCodeTimer || 0);
    const debtPct = Math.round(s.techDebt || 0);

    const sig = `${s.lang}|${cofAct}|${cofCd}|${autoAct}|${tapAct}|${autoInv}|${tapInv}|${s.commits}|${refCd}|${cleanAct}|${debtPct}`;
    if (sig === lastSkillSig) return;
    lastSkillSig = sig;

    const canAuto = autoAct <= 0 && (autoInv > 0 || s.commits >= 10);
    const canTap = tapAct <= 0 && (tapInv > 0 || s.commits >= 10);

    bar.innerHTML = `
      <button class="quick-skill-btn ${cofAct > 0 ? 'active-buff' : (cofCd <= 0 ? 'ready-pulse' : '')}" data-qskill="coffee" ${cofCd > 0 && cofAct <= 0 ? 'disabled' : ''}>
        <span>☕ ${en ? 'Coffee' : 'Cà Phê'}</span>
        <small>${cofAct > 0 ? `x${a.coffeeBuffMult || 2} ${bn.formatTime(cofAct)}` : (cofCd > 0 ? `${cofCd}s` : (en ? 'Ready' : 'Sẵn sàng'))}</small>
      </button>
      <button class="quick-skill-btn ${autoAct > 0 ? 'active-buff' : ''}" data-qskill="auto_boost" ${autoAct > 0 || !canAuto ? 'disabled' : ''}>
        <span>⚡ Auto x2</span>
        <small>${autoAct > 0 ? bn.formatTime(autoAct) : (autoInv > 0 ? `Bag ×${autoInv}` : '10₡')}</small>
      </button>
      <button class="quick-skill-btn ${tapAct > 0 ? 'active-buff' : ''}" data-qskill="tap_boost" ${tapAct > 0 || !canTap ? 'disabled' : ''}>
        <span>👆 Tap x3</span>
        <small>${tapAct > 0 ? bn.formatTime(tapAct) : (tapInv > 0 ? `Bag ×${tapInv}` : '10₡')}</small>
      </button>
      <button class="quick-skill-btn ${cleanAct > 0 ? 'active-buff' : (debtPct >= 40 && refCd <= 0 ? 'ready-pulse' : '')}" data-qskill="refactor" ${refCd > 0 ? 'disabled' : ''}>
        <span>🧹 Refactor</span>
        <small>${cleanAct > 0 ? `+20% ${bn.formatTime(cleanAct)}` : (refCd > 0 ? `${refCd}s` : `Debt ${debtPct}%`)}</small>
      </button>
    `;
  }

  // P1-5: FTUE Starter Contract Strip (5 guided early steps, auto-hides when all 5 claimed)
  let lastFtueSig = '';
  function getFtueSteps() {
    const s = S();
    const totalUpg = Object.values(s.tapLevels || {}).reduce((a, b) => a + b, 0) + Object.values(s.autoLevels || {}).reduce((a, b) => a + b, 0);
    const ariaUsed = !!((s.assistant && (s.assistant.patCd > 0 || s.assistant.coffeeCd > 0)) || (s.level || 1) >= 2 || (s.ascension || 0) >= 1);
    return [
      { id: 0, ok: (s.stats.taps || 0) >= 10, vi: 'B1/5: Gõ 10 nhịp WRITE_CODE()', en: '1/5: Tap WRITE_CODE() 10 times', rewVi: '+150 Lines', rewEn: '+150 Lines', grant: () => Eco().addLines(150) },
      { id: 1, ok: totalUpg >= 1, vi: 'B2/5: Mua 1 nâng cấp đầu tiên trong Shop', en: '2/5: Buy your 1st Shop upgrade', rewVi: '+5₡ Commits', rewEn: '+5₡ Commits', grant: () => { s.commits += 5; } },
      { id: 2, ok: (s.stats.bugsFixed || 0) >= 1, vi: 'B3/5: Chạm diệt 1 Bug đỏ trên System Logs', en: '3/5: Squash 1 red Bug on Logs', rewVi: '+8₡ Commits', rewEn: '+8₡ Commits', grant: () => { s.commits += 8; } },
      { id: 3, ok: ariaUsed, vi: 'B4/5: Mở Aria & Xoa đầu hoặc Pha Cà Phê', en: '4/5: Open Aria & Pat Head or Brew Coffee', rewVi: '+10₡ Commits', rewEn: '+10₡ Commits', grant: () => { s.commits += 10; } },
      { id: 4, ok: (s.backlogShipped || 0) >= 1 || s.mergesCount >= 1 || (s.stats.reviewsPassed || 0) >= 1, vi: 'B5/5: Ship 1 Ticket Backlog (hoặc Review PR / Merge)', en: '5/5: Ship 1 Backlog Ticket (or Review PR / Merge)', rewVi: '+2🪙 Tech Coins', rewEn: '+2🪙 Tech Coins', grant: () => { s.coins += 2; } }
    ];
  }

  function renderFtueStrip() {
    const el = document.getElementById('ftueStrip');
    if (!el) return;
    const s = S();
    const stepIdx = s.ftueStep || 0;
    const steps = getFtueSteps();
    if (stepIdx >= steps.length) {
      el.hidden = true;
      return;
    }
    const cur = steps[stepIdx];
    const sig = `${s.lang}|${stepIdx}|${cur.ok ? 1 : 0}`;
    if (sig === lastFtueSig && !el.hidden) return;
    lastFtueSig = sig;
    const en = s.lang === 'en';
    el.hidden = false;
    el.className = `ftue-strip ${cur.ok ? 'ready' : ''}`;
    el.innerHTML = `
      <div class="ftue-meta">
        <strong>🎯 ${en ? 'Starter Contract' : 'Hợp Đồng Tân Thủ'} — ${en ? cur.en : cur.vi}</strong>
        <span>${en ? 'Reward' : 'Thưởng'}: ${en ? cur.rewEn : cur.rewVi}</span>
      </div>
      <button class="ship-btn" id="btnClaimFtue" ${cur.ok ? '' : 'disabled'}>${cur.ok ? (en ? 'Claim!' : 'Nhận!') : '...'}</button>
    `;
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
      const langMatched = !!(t.reqLang && s.codeLang === t.reqLang);
      const badgeTxt = t.langBadge || 'JS';
      const langTitle = s.lang === 'en'
        ? (langMatched ? `Matched ${t.langName}! +50% speed (2x Real Mode) & bonus ₡` : `Click to switch Editor to ${t.langName} for speed & ₡ bonus`)
        : (langMatched ? `Khớp ${t.langName}! +50% tốc độ (x2 Real Mode) & thưởng ₡` : `Bấm để đổi Editor sang ${t.langName} ăn bonus tốc độ & ₡`);

      return `
        <div class="ticket-card ${t.isProductTicket ? 'prod-ticket' : ''}" data-ticket-uid="${t.uid}" style="border-left-color:${t.accent}">
          <div class="ticket-top">
            <span class="ticket-code">${t.code}</span>
            ${t.reqLang ? `<button type="button" class="ticket-lang ${langMatched ? 'matched' : ''}" data-pick-lang="${t.reqLang}" title="${langTitle}">${langMatched ? '✓ ' : ''}${badgeTxt}</button>` : ''}
          </div>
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

  function updateActiveBoostStrip() {
    const strip = document.getElementById('activeBoostStrip');
    if (!strip) return;
    const s = S();
    const bn = BN();
    const boosts = window.VibeCode.Data.BOOSTS;
    const running = boosts
      .filter(b => (s.boostTimers[b.id] || 0) > 0)
      .map(b => `${b.icon} ${s.lang === 'vi' ? b.nameVi : b.nameEn}: ${bn.formatTime(s.boostTimers[b.id])}`);
    if (running.length > 0) {
      strip.hidden = false;
      strip.textContent = `⚡ ${running.join(' • ')}`;
    } else {
      strip.hidden = true;
    }
  }

  function applyProgressiveVisibility() {
    const s = S();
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

    const vibeUnlocked = (s.mergesCount || 0) >= 1;
    const boostsUnlocked = stage >= 3;

    const subBar = document.getElementById('shopSubtabs');
    if (subBar) {
      const vibeSub = subBar.querySelector('[data-sub="vibe"]');
      const boostSub = subBar.querySelector('[data-sub="boosts"]');
      if (vibeSub) vibeSub.hidden = !vibeUnlocked;
      if (boostSub) boostSub.hidden = !boostsUnlocked;
      const visibleCols = 2 + (vibeUnlocked ? 1 : 0) + (boostsUnlocked ? 1 : 0);
      subBar.style.gridTemplateColumns = `repeat(${visibleCols}, 1fr)`;
      if ((!vibeUnlocked && shopSub === 'vibe') || (!boostsUnlocked && shopSub === 'boosts')) {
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
      2: en ? '🔓 Unlocked: Backlog Tickets & Advisor Aria (Level/Ascension)!' : '🔓 Đã mở: Backlog Tickets & Trợ Lý Aria (Level / Chuyển Cấp)!',
      3: en ? '🔓 Unlocked: Vibe Prompt, Review PR, Tech Debt & Shop Boosts!' : '🔓 Đã mở: Vibe Prompt, Review PR, Tech Debt & Shop Boosts!',
      4: en ? '🔓 Unlocked: Merge PR (Prestige), Ship Products & Roadmap!' : '🔓 Đã mở: Tab Merge PR (Prestige), Ra Mắt Sản Phẩm & Roadmap!'
    };
    if (msgs[stage]) {
      if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
      showToast(msgs[stage], true);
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
        ${(s.mergesCount || 0) === 0 ? `<div style="color:var(--accent)">• 🔓 ${en ? 'Unlocks <strong>♾️ VibeSys (Infra Scaling)</strong> in Shop!' : 'Mở khóa <strong>♾️ VibeSys (Hạ Tầng Đệ Quy)</strong> trong Shop!'}</div>` : ''}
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
        const devoted = !!(window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.isDevotedMode && window.VibeCode.AriaExtras.isDevotedMode());
        if (devoted) {
          const prodNameVi = res.product ? res.product.nameVi : `Sprint v${res.newSprint - 1}.0`;
          const prodNameEn = res.product ? res.product.nameEn : `Sprint v${res.newSprint - 1}.0`;
          window.VibeCode.AriaExtras.addMemory('💖', `Cùng nhau Merge PR & ship ${prodNameVi}!`, `Merged PR & shipped ${prodNameEn} together!`);
          window.VibeCode.Storage.save();
          const line = window.VibeCode.AriaExtras.getDevotedReaction('merge');
          if (window.VibeCode.Logs) window.VibeCode.Logs.appendLine('TRACE', line, false);
          showToast(line, true);
        } else {
          showToast(`🚀 ${T('prMerged')} +${res.coinsGained} 🪙${res.newSprint === 2 ? ' • 🔓 VibeSys Unlocked!' : ''}`, true);
        }
        applyProgressiveVisibility();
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

    // Mini 28-Day GitHub Contribution Heatmap (top-right of Dev Passport)
    if (eco.getHeatmap28) {
      const hm = eco.getHeatmap28();
      const hmColors = ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'];
      ctx.fillStyle = '#8b949e';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`28D ACTIVITY • ${hm.dayStreak}D STREAK`, 844, 74);
      ctx.textAlign = 'left';
      hm.days.forEach((d, idx) => {
        const col = idx % 14;
        const row = Math.floor(idx / 14);
        const rx = 624 + col * 16;
        const ry = 84 + row * 16;
        ctx.fillStyle = hmColors[d.level] || hmColors[0];
        ctx.fillRect(rx, ry, 12, 12);
        ctx.strokeStyle = '#30363d';
        ctx.lineWidth = 1;
        ctx.strokeRect(rx, ry, 12, 12);
      });
    }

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

    const allAch = (window.VibeCode.ExtraData && window.VibeCode.ExtraData.ACHIEVEMENTS) || [];
    const earnedAch = allAch.filter(a => s.achievements && s.achievements[a.id]);
    const badgeIcons = earnedAch.map(a => a.icon).join(' ');
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(
      `BADGES (${earnedAch.length}/${allAch.length}): ${badgeIcons || 'No badges yet — keep shipping!'}`,
      56,
      462
    );

    ctx.fillStyle = '#8b949e';
    ctx.font = '14px monospace';
    ctx.fillText('vibecode-idle-tycoon.pages.dev  •  Verified Local Build', 56, 492);

    if (window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.isDevotedMode && window.VibeCode.AriaExtras.isDevotedMode()) {
      const aName = (s.assistant && s.assistant.name) || 'Aria';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#f472b6';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(`💖 Co-built with ${aName}`, 844, 492);
      ctx.textAlign = 'left';
    }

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
      <div class="subtabs" style="grid-template-columns:1fr 1fr">
        <button class="subtab ${mergeSub === 'pr' ? 'active' : ''}" data-msub="pr">⑂ Pull Request</button>
        <button class="subtab ${mergeSub === 'roadmap' ? 'active' : ''}" data-msub="roadmap">🗺️ Roadmap</button>
      </div>
    `;

    if (mergeSub === 'roadmap' && window.VibeCode.RoadmapView) {
      el.innerHTML = subBar + window.VibeCode.RoadmapView.renderHtml();
      return;
    }

    el.innerHTML = subBar + `
      <div class="pr-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
          <div class="pr-title">Release: Sprint Integration v${s.sprint}.0</div>
          <button type="button" class="hint-dot-btn" data-hint-toggle="hint-pr-warn" title="${T('destructiveTitle')}">⚠️ ?</button>
        </div>
        <div id="hint-pr-warn" class="hint-pop warn" hidden>
          <strong>⚠️ ${T('destructiveTitle')}:</strong> ${T('destructiveDesc')}
        </div>
        <div class="pr-meta" style="margin-top:-6px">
          <span class="pr-pill ${ready ? 'ready' : ''}">${ready ? '● Open (Ready)' : '◌ Draft'}</span>
          <span>merge into</span>
          <span class="pr-branch">main</span> ← <span class="pr-branch">epic/sprint-${s.sprint}</span>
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
          <span>${ready ? `${T('mergeReady')} (+${pending} 🪙 Tech Coins${(s.techDebt || 0) <= 25 ? ' • ✨ +15% Clean' : ''})` : T('mergeBlocked')}</span>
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

    const pwaTip = en
      ? 'Install VibeCode Empire to your Home Screen for full-screen gameplay, App Icon, and 100% Offline support!'
      : 'Cài VibeCode Empire lên Màn hình chính để chơi toàn màn hình, có Icon riêng và chạy 100% Offline!';

    el.innerHTML = `
      <div class="info-card compact-card">
        <h3><span>👤 ${en ? 'PROFILE & THEME' : 'HỒ SƠ & GIAO DIỆN'}</span><span>${curRank.icon} ${en ? curRank.en : curRank.vi}</span></h3>
        <div style="display:flex;gap:5px;margin-bottom:7px">
          <input id="playerNameInput" class="name-input" style="padding:5px 8px;font-size:11.5px" maxlength="24" value="${(s.playerName || 'Dev Tycoon').replace(/"/g, '&quot;')}" placeholder="${en ? 'Name on Certificate...' : 'Tên trên Chứng Chỉ...'}"/>
          <button id="btnSaveName" class="act-btn" style="padding:5px 9px">${en ? 'Save' : 'Lưu'}</button>
          <button id="btnEmpireCard" class="btn-sec" style="padding:5px 8px;border-color:var(--accent);color:var(--accent);white-space:nowrap" title="${en ? 'Export Shareable Dev Empire Card (PNG)' : 'Xuất Thẻ Đế Chế Lập Trình (PNG)'}">📸 PNG</button>
        </div>
        <div class="theme-grid theme-grid-compact">
          ${themes.map(th => `
            <button class="theme-btn ${s.theme === th.id ? 'active' : ''}" data-theme-pick="${th.id}">${th.label}</button>
          `).join('')}
        </div>
      </div>

      <div class="info-card compact-card">
        <h3><span>📖 ${en ? 'YOUR STORY' : 'CỐT TRUYỆN'}</span><span>${unlockedStories}/${stories.length}</span></h3>
        <div class="story-list">
          ${(() => {
            const visible = stories.filter(c => s.totalLines >= c.reqLines);
            const nextLocked = stories.find(c => s.totalLines < c.reqLines);
            return visible.map(ch => {
              const claimed = !!(s.claimedStories && s.claimedStories[ch.id]);
              const rewTxt = ch.rewardCoins ? `+${ch.rewardCoins}🪙` : `+${ch.rewardCommits}₡`;
              return `
                <div class="story-row unlocked">
                  <div class="story-head">
                    <strong>📘 Ch.${ch.id}: ${ch.title}</strong>
                    ${!claimed
                      ? `<button class="ship-btn" data-claim-story="${ch.id}">${en ? 'Claim' : 'Nhận'} ${rewTxt}</button>`
                      : `<span style="font-size:10px;color:var(--green)">${en ? '✓ Claimed' : '✓ Đã nhận'}</span>`}
                  </div>
                  <div class="story-sub">${en ? ch.subEn : ch.subVi}</div>
                </div>
              `;
            }).join('') + (nextLocked ? `
              <div class="story-row locked">
                <div class="story-head">
                  <strong>🔒 Ch.${nextLocked.id}: ${en ? 'Next Chapter' : 'Chương tiếp theo'}</strong>
                  <span style="font-size:10px;color:var(--text-dim)">${bn.format(nextLocked.reqLines)} lines</span>
                </div>
              </div>` : '');
          })()}
        </div>
      </div>

      <div class="info-card compact-card">
        <h3><span>🏆 ${en ? 'CAREER RANKS' : 'CẤP BẬC SỰ NGHIỆP'}</span><span>${Math.min(curAsc + 1, playerTiers.length)}/${playerTiers.length} • Asc.${curAsc}</span></h3>
        <div class="rank-list">
          ${playerTiers.slice(0, Math.min(curAsc + 1, playerTiers.length)).map((r, idx) => {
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
          ` : `
            <div class="rank-row" style="opacity:0.65">
              <span>🔒 ${en ? 'Next Career Rank' : 'Cấp bậc tiếp theo'}</span>
              <span>${en ? `Asc.${curAsc + 1} (Lv.${(curAsc + 1) * 10})` : `Chuyển cấp ${curAsc + 1} (Lv.${(curAsc + 1) * 10})`}</span>
            </div>
          `}
        </div>
      </div>

      <div class="info-card compact-card">
        <h3><span>📊 ${en ? 'EMPIRE STATS' : 'THỐNG KÊ ĐẾ CHẾ'}</span><span>⏱ ${bn.formatTime(s.stats.playSeconds)}</span></h3>
        <div class="stats-grid stats-grid-compact">
          <div class="stat-cell"><span>${en ? 'Total Lines' : 'Tổng Lines'}</span><strong>${bn.format(s.totalLines)}</strong></div>
          <div class="stat-cell"><span>${en ? 'Taps / Crits' : 'Tap / Crit'}</span><strong>${bn.formatInt(s.stats.taps)} / ${bn.formatInt(s.stats.crits)}</strong></div>
          <div class="stat-cell"><span>${en ? 'Products / DAU' : 'Sản phẩm / DAU'}</span><strong>${shippedCount} / ${bn.formatInt(eco.getActiveUsers())}</strong></div>
          <div class="stat-cell"><span>${en ? 'Learn Bonus' : 'Kiến thức'}</span><strong>+${lessonCount * 3}% (${lessonCount}/25)</strong></div>
          <div class="stat-cell"><span>${en ? 'Bugs / PR / SEV-1' : 'Bug / PR / SEV-1'}</span><strong>${bn.formatInt(s.stats.bugsFixed)} / ${s.stats.reviewsPassed || 0} / ${s.stats.sev1Saved || 0}</strong></div>
          <div class="stat-cell"><span>${en ? 'PR Merged / WPM' : 'Merge / WPM'}</span><strong>${s.mergesCount} / ${s.stats.bestWpm || 0} WPM</strong></div>
          <div class="stat-cell"><span>${en ? 'Files Run' : 'Chạy File'}</span><strong>${s.stats.filesRun || 0}</strong></div>
          <div class="stat-cell"><span>${en ? 'Pomodoro Focus' : 'Pomodoro'}</span><strong>${s.stats.pomodoroDone || 0} (${s.stats.focusMinutes || 0}m)</strong></div>
        </div>
        ${(() => {
          if (!eco.getMultiplierBreakdown) return '';
          const mb = eco.getMultiplierBreakdown();
          return `
            <div style="margin-top:8px;padding-top:7px;border-top:1px dashed var(--border)">
              <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text-dim)">
                <span>👆 Tap ${mb.tapPct}%</span>
                <strong style="color:var(--accent)">${en ? 'Total Mult' : 'Tổng Hệ Số'}: x${bn.format(mb.totalMult)}</strong>
                <span>⚙️ Auto ${mb.autoPct}%</span>
              </div>
              <div class="analytics-bar-track">
                <div class="analytics-tap" style="width:${mb.tapPct}%"></div>
                <div class="analytics-auto" style="width:${mb.autoPct}%"></div>
              </div>
              <div class="mult-chips">
                ${mb.items.filter(x => x.v > 1.005).map(x => `<span class="mult-chip">${x.k} ×${bn.format(x.v)}</span>`).join('') || `<span class="mult-chip">Base ×1</span>`}
              </div>
            </div>
          `;
        })()}
        ${(() => {
          if (!eco.getHeatmap28) return '';
          const hm = eco.getHeatmap28();
          return `
            <div style="margin-top:8px;padding-top:7px;border-top:1px dashed var(--border)">
              <div class="heatmap-head">
                <span>🟩 ${en ? '28-Day Dev Contributions' : 'Biểu Đồ Chăm Chỉ 28 Ngày'}</span>
                <strong>🔥 ${hm.dayStreak} ${en ? 'day streak' : 'ngày liên tiếp'}</strong>
              </div>
              <div class="heatmap-grid">
                ${hm.days.map(d => `<span class="hm-cell lv-${d.level}" title="${d.key}: ${d.pts} ${en ? 'actions' : 'hoạt động'}"></span>`).join('')}
              </div>
            </div>
          `;
        })()}
      </div>

      <div class="info-card compact-card">
        ${(() => {
          const allAch = (window.VibeCode.ExtraData && window.VibeCode.ExtraData.ACHIEVEMENTS) || [];
          const unlockedAch = allAch.filter(a => s.achievements && s.achievements[a.id]);
          const nextAch = allAch.find(a => !(s.achievements && s.achievements[a.id]));
          return `
            <h3><span>🏅 ${en ? 'DEV ACHIEVEMENTS' : 'THÀNH TỰU DEV'}</span><span>${unlockedAch.length}/${allAch.length} • +${unlockedAch.length * 2}%</span></h3>
            <div class="ach-grid">
              ${unlockedAch.map(a => `
                <span class="ach-badge" title="${en ? a.descEn : a.descVi}">${a.icon} ${en ? a.nameEn : a.nameVi}</span>
              `).join('')}
              ${nextAch ? `<span class="ach-badge locked" title="${en ? nextAch.descEn : nextAch.descVi}">🔒 ${en ? nextAch.descEn : nextAch.descVi}</span>` : ''}
            </div>
          `;
        })()}
      </div>

      <div class="info-card compact-card">
        <h3>
          <span>💾 ${en ? 'APP & SAVE' : 'ỨNG DỤNG & LƯU GAME'}</span>
          <button type="button" class="hint-dot-btn" data-hint-toggle="hint-shortcuts" title="${en ? 'Keyboard Shortcuts' : 'Xem phím tắt nhanh'}">⌨️ ?</button>
        </h3>
        <div id="hint-shortcuts" class="hint-pop" hidden>
          ⌨️ ${en ? 'Esc (Close) • Alt+R (Refactor) • Alt+P (Review PR) • Alt+V (Vibe) • Alt+C (Chat)' : 'Esc (Đóng) • Alt+R (Refactor) • Alt+P (Review PR) • Alt+V (Vibe) • Alt+C (Chat)'}
        </div>
        <button id="btnInstallPwa" class="act-btn" style="width:100%;padding:8px;margin-bottom:7px" title="${pwaTip}">
          📲 ${en ? 'Install App Now (iOS / Android / PC)' : 'Cài Thành App Ngay (iOS / Android / PC)'}
        </button>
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
    mergeSub = (subId === 'roadmap' || subId === 'stock') ? subId : 'pr';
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

    // Boost timers (compact active strip on left + Shop->Boosts cards)
    updateActiveBoostStrip();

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
    updateActiveBoostStrip();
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
        renderBacklog();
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
      const pickLangBtn = e.target.closest('[data-pick-lang]');
      if (pickLangBtn) {
        const nextLang = pickLangBtn.dataset.pickLang;
        S().codeLang = nextLang;
        const sel = document.getElementById('langSelect');
        if (sel) sel.value = nextLang;
        if (window.VibeCode.Editor) window.VibeCode.Editor.loadLanguage(nextLang);
        if (window.VibeCode.Audio) window.VibeCode.Audio.keyClick(true);
        const sn = window.VibeCode.Snippets && window.VibeCode.Snippets[nextLang];
        const en = S().lang === 'en';
        showToast(en
          ? `⚡ Switched to ${sn ? sn.name : nextLang} — Ticket speed bonus active!`
          : `⚡ Đã đổi sang ${sn ? sn.name : nextLang} — Kích hoạt bonus tốc độ Ticket!`);
        renderBacklog();
        return;
      }
      const shipBtn = e.target.closest('[data-ship]');
      if (shipBtn) {
        const t = Eco().shipTicket(shipBtn.dataset.ship);
        if (t) {
          if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
          const bonusTxt = t.stackBonusCommits ? ` • +${t.stackBonusCommits}₡ Stack Match!` : '';
          showToast(`📦 Shipped ${t.code}!${bonusTxt}`);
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

      const qSkill = e.target.closest('[data-qskill]');
      if (qSkill) {
        const sk = qSkill.dataset.qskill;
        if (sk === 'coffee' && window.VibeCode.Progression) {
          const res = window.VibeCode.Progression.brewCoffee();
          if (res) {
            if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
            showToast(S().lang === 'en' ? `☕ Coffee Boost x${res.mult} (${res.dur}s) & -15% Debt!` : `☕ Cà Phê x${res.mult} (${res.dur}s) & -15% Debt!`);
            renderAll();
          }
        } else if (sk === 'auto_boost' || sk === 'tap_boost') {
          if (Eco().activateBoost(sk)) {
            if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
            showToast('⚡ Boost Activated!');
            renderAll();
          }
        } else if (sk === 'refactor') {
          const res = Eco().performRefactor();
          if (res) {
            if (window.VibeCode.Audio) window.VibeCode.Audio.bugFix();
            showToast(S().lang === 'en'
              ? `🧹 Refactored! -${res.reduced}% Debt • Clean Code +20% (35s)`
              : `🧹 Đã Refactor! -${res.reduced}% Debt • Code Sạch +20% (35s)`);
            if (window.VibeCode.EventsUI) {
              window.VibeCode.EventsUI.renderTechDebtBar();
              window.VibeCode.EventsUI.renderEventBar();
            }
            renderAll();
          }
        }
        return;
      }

      if (e.target.closest('#btnClaimFtue')) {
        const steps = getFtueSteps();
        const cur = steps[S().ftueStep || 0];
        if (cur && cur.ok) {
          cur.grant();
          S().ftueStep = (S().ftueStep || 0) + 1;
          window.VibeCode.Storage.save();
          if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
          showToast(S().lang === 'en' ? `🎯 Starter Contract complete: ${cur.rewEn}!` : `🎯 Hoàn thành Hợp Đồng Tân Thủ: ${cur.rewVi}!`);
          renderAll();
        }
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

    // Global delegated toggle for compact collapsible section hints
    document.addEventListener('click', (e) => {
      const hBtn = e.target.closest('[data-hint-toggle]');
      if (!hBtn) return;
      const target = document.getElementById(hBtn.dataset.hintToggle);
      if (!target) return;
      target.hidden = !target.hidden;
      hBtn.classList.toggle('active', !target.hidden);
      if (window.VibeCode.Audio) window.VibeCode.Audio.keyClick(!target.hidden);
    });

    if (window.innerWidth >= 960) switchTab('shop');
    else switchTab('code');

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 960 && activeTab === 'code') {
        switchTab('shop');
      }
    });

    // Dev Keyboard Shortcuts (Esc to close overlays; Alt+R/P/V/C for quick actions)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const modal = document.getElementById('modalOverlay');
        if (modal && !modal.hidden) { closeModal(); return; }
        const focusOv = document.getElementById('focusCompanion');
        if (focusOv && !focusOv.hidden && window.VibeCode.PomodoroUI && window.VibeCode.PomodoroUI.setFocusView) {
          window.VibeCode.PomodoroUI.setFocusView(false);
          return;
        }
        const chatDr = document.getElementById('ariaChatDrawer');
        if (chatDr && !chatDr.hidden && window.VibeCode.AssistantUI) {
          window.VibeCode.AssistantUI.toggleChat(false);
        }
        return;
      }

      if (!e.altKey && !e.ctrlKey && !e.metaKey) {
        const tag0 = (e.target && e.target.tagName) || '';
        if (tag0 !== 'INPUT' && tag0 !== 'TEXTAREA' && tag0 !== 'SELECT' && S().typingMode !== 'real') {
          const modal = document.getElementById('modalOverlay');
          if (!modal || modal.hidden) {
            const k0 = e.key.toLowerCase();
            if (k0 === '1') { switchTab('code'); return; }
            if (k0 === '2') { switchTab('shop'); return; }
            if (k0 === '3') { switchTab('merge'); return; }
            if (k0 === '4') { switchTab('learn'); return; }
            if (k0 === '5') { switchTab('more'); return; }
            if (k0 === 'a' && window.VibeCode.AssistantUI) { window.VibeCode.AssistantUI.openPanel(); return; }
          }
        }
      }

      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const k = e.key.toLowerCase();
      if (k === 'r' && Eco().getUnlockedStage() >= 3) {
        e.preventDefault();
        const refBtn = document.getElementById('btnRefactorDebt');
        if (refBtn && !refBtn.disabled) refBtn.click();
      } else if (k === 'p' && Eco().getUnlockedStage() >= 3) {
        e.preventDefault();
        if (window.VibeCode.EventsUI) window.VibeCode.EventsUI.openPrReview();
      } else if (k === 'v' && Eco().getUnlockedStage() >= 3) {
        e.preventDefault();
        if (window.VibeCode.EventsUI) window.VibeCode.EventsUI.openVibePrompt();
      } else if (k === 'c') {
        e.preventDefault();
        if (window.VibeCode.AssistantUI) window.VibeCode.AssistantUI.toggleChat();
      }
    });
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
