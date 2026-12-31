// Complete Economy, Recursive VibeSystems, Skill Tree, Career Paths, Roadmap & Story Engine
window.VibeCode = window.VibeCode || {};

window.VibeCode.Economy = (function () {
  function getData() { return window.VibeCode.Data; }
  function getExtra() { return window.VibeCode.ExtraData; }
  function getVibe() { return window.VibeCode.VibeSystemsData; }
  function getCourses() { return window.VibeCode.Courses; }
  function getState() { return window.VibeCode.State.data; }
  function getBN() { return window.VibeCode.BigNum; }

  function techLv(id) {
    const t = getState().techLevels;
    return (t && t[id]) || 0;
  }

  function getSprintModifier() {
    const s = getState();
    const mods = getData().SPRINT_MODIFIERS;
    return mods[(s.sprint - 1) % mods.length];
  }

  function getSprintContract() {
    const s = getState();
    const list = (getExtra() && getExtra().SPRINT_CONTRACTS) || [];
    return list.find(c => c.id === s.sprintContract) || list[0] || {
      id: 'balanced', autoMult: 1, tapMult: 1, vibeMult: 1, debtMult: 1, bugMult: 1, coinBonus: 1
    };
  }

  function getTechDebtInfo() {
    const debt = Math.max(0, Math.min(100, getState().techDebt || 0));
    if (debt <= 25) {
      return {
        debt, zone: 'clean',
        autoMult: 1.0, critBonus: 0.05, bugChance: 0.28, cleanMult: 1.12,
        logInterval: 3.8, reviewCdMult: 0.75, cascadeChance: 0
      };
    }
    if (debt < 70) {
      return {
        debt, zone: 'hustle',
        autoMult: 1.0, critBonus: 0, bugChance: 0.45, cleanMult: 1.0,
        logInterval: 3.1, reviewCdMult: 1.0, cascadeChance: 0
      };
    }
    return {
      debt, zone: 'spaghetti',
      autoMult: 0.78, critBonus: 0, bugChance: 0.68, cleanMult: 1.0,
      logInterval: 2.0, reviewCdMult: 1.25, cascadeChance: 0.35
    };
  }

  function addTechDebt(delta) {
    if (!delta || delta <= 0) return;
    const s = getState();
    const mult = (getSprintContract().debtMult || 1) * (s.ascensionPerk === 'zero_ops' ? 0.7 : 1);
    s.techDebt = Math.min(100, (s.techDebt || 0) + delta * mult);
  }

  function reduceTechDebt(delta) {
    if (!delta || delta <= 0) return;
    const s = getState();
    s.techDebt = Math.max(0, (s.techDebt || 0) - delta);
  }

  function performRefactor() {
    const s = getState();
    if ((s.refactorCd || 0) > 0) return null;
    const before = s.techDebt || 0;
    reduceTechDebt(28);
    s.refactorCd = s.ascensionPerk === 'rapid_sprint' ? 22 : 30;
    s.cleanCodeTimer = Math.max(s.cleanCodeTimer || 0, 35);
    recordActivity(1);
    if (window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.trackDirective) {
      window.VibeCode.AriaExtras.trackDirective('refactor', 1);
    }
    return { reduced: Math.round(before - (s.techDebt || 0)), newDebt: Math.round(s.techDebt || 0) };
  }

  function getDateKey(dateObj) {
    const d = dateObj || new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function recordActivity(points) {
    const pts = Math.max(1, Math.round(points || 1));
    const s = getState();
    if (!s.activityLog || typeof s.activityLog !== 'object') s.activityLog = {};
    const key = getDateKey();
    s.activityLog[key] = (s.activityLog[key] || 0) + pts;
    const keys = Object.keys(s.activityLog);
    if (keys.length > 40) {
      keys.sort();
      while (keys.length > 35) {
        delete s.activityLog[keys.shift()];
      }
    }
  }

  function getHeatmap28() {
    const s = getState();
    const log = (s.activityLog && typeof s.activityLog === 'object') ? s.activityLog : {};
    const days = [];
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    for (let i = 27; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86400000);
      const key = getDateKey(d);
      const pts = log[key] || 0;
      let level = 0;
      if (pts >= 20) level = 4;
      else if (pts >= 10) level = 3;
      else if (pts >= 4) level = 2;
      else if (pts >= 1) level = 1;
      days.push({ key, pts, level });
    }
    let dayStreak = 0;
    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i].pts > 0) dayStreak += 1;
      else if (i < days.length - 1) break;
    }
    return { days, dayStreak, todayPts: days[days.length - 1].pts };
  }

  function getLangMasteryLevel(langKey) {
    const s = getState();
    const k = langKey || s.codeLang || 'javascript';
    return Math.min(5, (s.langMastery && s.langMastery[k]) || 0);
  }

  function getLangMasteryMult() {
    return 1 + getLangMasteryLevel() * 0.03; // +3% Global per Mastery Lv (max +15% at Lv.5)
  }

  function advanceLangMastery(langKey) {
    const s = getState();
    const k = langKey || s.codeLang || 'javascript';
    if (!s.langMastery || typeof s.langMastery !== 'object') s.langMastery = {};
    const cur = s.langMastery[k] || 0;
    if (cur >= 5) return { leveled: false, level: 5 };
    s.langMastery[k] = cur + 1;
    window.VibeCode.Storage.save();
    return { leveled: true, level: cur + 1 };
  }

  function getKnowledgeMult() {
    const s = getState();
    const count = Object.keys(s.completedLessons || {}).length;
    return 1 + count * 0.03; // +3% permanent Global per unique completed coding lesson
  }

  function getProductMult() {
    const s = getState();
    const count = Array.isArray(s.shippedProducts) ? s.shippedProducts.length : 0;
    return 1 + count * 0.15; // +15% permanent Global per shipped software product
  }

  function getActiveUsers() {
    const s = getState();
    const base = s.activeUsers || 0;
    if (base <= 0) return 0;
    const growth = 1 + Math.log10(1 + (s.totalLines || 0) / 1000) * 0.35;
    const saasChip = (window.VibeCode.BotsUI && window.VibeCode.BotsUI.getActiveAiChip && window.VibeCode.BotsUI.getActiveAiChip() === 'saas') ? 1.30 : 1;
    return Math.floor(base * growth * saasChip);
  }

  function getProductSlaInfo() {
    const s = getState();
    const isSev1 = !!(window.VibeCode.EventsUI && window.VibeCode.EventsUI.isSev1Active && window.VibeCode.EventsUI.isSev1Active());
    const td = s.techDebt || 0;
    if (isSev1) return { status: 'outage', uptime: '91.2%', growthRate: -0.008, commitMult: 0.25 };
    if (td >= 70) return { status: 'degraded', uptime: '98.4%', growthRate: 0.001, commitMult: 0.6 };
    if (td <= 25) return { status: 'healthy', uptime: '99.99%', growthRate: 0.008, commitMult: 1.25 };
    return { status: 'steady', uptime: '99.9%', growthRate: 0.004, commitMult: 1.0 };
  }

  function getProductCommitsPerMin() {
    const s = getState();
    const count = Array.isArray(s.shippedProducts) ? s.shippedProducts.length : 0;
    if (count <= 0) return 0;
    const users = Math.max(100, getActiveUsers());
    const sla = getProductSlaInfo();
    const saasChip = (window.VibeCode.BotsUI && window.VibeCode.BotsUI.getActiveAiChip && window.VibeCode.BotsUI.getActiveAiChip() === 'saas') ? 1.25 : 1;
    const raw = (count * 1.4 + Math.log10(users) * 0.9) * sla.commitMult * saasChip;
    return Math.round(raw * 10) / 10;
  }

  let prodCommitAcc = 0;
  function tickProducts(dt) {
    const s = getState();
    const count = Array.isArray(s.shippedProducts) ? s.shippedProducts.length : 0;
    if (count <= 0) return;
    const sla = getProductSlaInfo();
    // Live Active Users organic growth (or dip during SEV-1 outage!)
    if ((s.activeUsers || 0) > 0) {
      const deltaUsers = s.activeUsers * sla.growthRate * (dt / 10);
      s.activeUsers = Math.max(500 * count, s.activeUsers + deltaUsers);
    }
    // Passive recurring SaaS Commits from live users
    const cpm = getProductCommitsPerMin();
    if (cpm > 0) {
      prodCommitAcc += (cpm / 60) * dt;
      if (prodCommitAcc >= 1) {
        const gain = Math.floor(prodCommitAcc);
        prodCommitAcc -= gain;
        s.commits += gain;
      }
    }
  }

  function getUnlockedStage() {
    const s = getState();
    let stage = s.unlockedStage || 0;
    const st = s.stats || {};
    if (s.totalLines >= 25 || (st.bugsFixed || 0) > 0 || s.mergesCount > 0 || s.ascension > 0) stage = Math.max(stage, 1);
    if (s.totalLines >= 120 || (s.backlogShipped || 0) > 0 || s.mergesCount > 0 || s.level >= 2) stage = Math.max(stage, 2);
    if (s.totalLines >= 400 || (st.vibePrompts || 0) > 0 || s.mergesCount > 0 || s.level >= 3) stage = Math.max(stage, 3);
    if (s.totalLines >= 1500 || s.mergesCount > 0 || s.ascension > 0 || s.level >= 4) stage = Math.max(stage, 4);
    return stage;
  }

  function checkUnlockStage() {
    const s = getState();
    const prev = s.unlockedStage || 0;
    const next = getUnlockedStage();
    if (next > prev) {
      s.unlockedStage = next;
      return next;
    }
    return 0;
  }

  function getActivePathObj() {
    const s = getState();
    return getCourses().PATHS.find(p => p.id === s.activePath) || getCourses().PATHS[0];
  }

  function getAchievementMult() {
    const s = getState();
    const count = Object.keys(s.achievements || {}).length;
    return 1 + count * 0.02; // +2% permanent Global per earned Dev Achievement
  }

  function checkAchievements() {
    const s = getState();
    const list = (getExtra() && getExtra().ACHIEVEMENTS) || [];
    if (!s.achievements || typeof s.achievements !== 'object') s.achievements = {};
    const newly = [];
    list.forEach(a => {
      if (!s.achievements[a.id]) {
        try {
          if (a.check(s)) {
            s.achievements[a.id] = true;
            newly.push(a);
          }
        } catch (e) {}
      }
    });
    if (newly.length && window.VibeCode.Storage) window.VibeCode.Storage.save();
    return newly;
  }

  function getCertificateMult() {
    const s = getState();
    const certs = s.certificates || {};
    let bonus = 0;
    Object.keys(certs).forEach(pid => {
      bonus += pid === 'fullstack' ? 0.35 : 0.25;
    });
    return 1 + bonus;
  }

  function getMinorBonuses() {
    const s = getState();
    let tap = 0, auto = 0, global = 0, commit = 0;
    getExtra().MINOR_RELEASES.forEach(m => {
      if (s.claimedMinors && s.claimedMinors[m.id]) {
        tap += m.tapBonus || 0;
        auto += m.autoBonus || 0;
        global += m.globalBonus || 0;
        commit += m.commitBonus || 0;
      }
    });
    return { tap, auto, global, commit };
  }

  function getDataPillarMult() {
    const s = getState();
    const d1 = (s.vibeCount && s.vibeCount.d1) || 0;
    // Soft logarithmic + linear blend so recursive Data growth feels super rewarding without exploding to Infinity
    return 1 + Math.min(25, d1 * 0.06) + Math.log10(1 + d1) * 0.5;
  }

  function getPrestigeMult() {
    const s = getState();
    const path = getActivePathObj();
    const pathGlobal = path.activeBuff.type === 'global' ? (1 + path.activeBuff.val) : 1;
    const singMult = Math.pow(1.6, techLv('singularity'));
    const minor = getMinorBonuses();
    const quizMult = s.quizBoostTimer > 0 ? 1.35 : 1;
    const cleanBuff = (s.cleanCodeTimer || 0) > 0 ? 1.2 : 1;
    const debtZoneMult = getTechDebtInfo().cleanMult;
    const vibeJackpot = s.vibeJackpotTimer > 0 ? (s.vibeJackpotMult || 1) : 1;
    const coffeeMult = (s.assistant && s.assistant.coffeeBuffTimer > 0) ? (s.assistant.coffeeBuffMult || 2) : 1;
    const progMult = window.VibeCode.Progression ? window.VibeCode.Progression.getLevelAndAscensionMult() : 1;
    const compMult = window.VibeCode.Progression ? window.VibeCode.Progression.getCompanionGlobalMult() : 1;
    const stockMult = window.VibeCode.StockUI ? window.VibeCode.StockUI.getPortfolioGlobalMult() : 1;
    const overdriveMult = (window.VibeCode.BotsUI && window.VibeCode.BotsUI.getOverdriveMult) ? window.VibeCode.BotsUI.getOverdriveMult() : 1;
    const roomB = (window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.getRoomBonuses)
      ? window.VibeCode.AriaExtras.getRoomBonuses() : { global: 0, tap: 0, auto: 0, crit: 0, bug: 0, exp: 0 };

    return (Math.pow(1.45, s.mergesCount || 0) * (1 + (s.coins || 0) * 0.08))
      * progMult
      * compMult
      * stockMult
      * overdriveMult
      * (1 + (roomB.global || 0))
      * getCertificateMult()
      * getAchievementMult()
      * getKnowledgeMult()
      * getLangMasteryMult()
      * getProductMult()
      * pathGlobal
      * singMult
      * (1 + minor.global)
      * getDataPillarMult()
      * (s.ascensionPerk === 'rapid_sprint' ? 1.35 : 1)
      * quizMult
      * cleanBuff
      * debtZoneMult
      * vibeJackpot
      * coffeeMult
      * ((window.VibeCode.Progression && window.VibeCode.Progression.isResonanceActive && window.VibeCode.Progression.isResonanceActive()) ? 1.25 : 1);
  }

  function getCostDiscount() {
    const s = getState();
    const perkDisc = s.ascensionPerk === 'lean_shop' ? 0.8 : 1.0;
    return Math.max(0.38, (1 - techLv('cost_reduce') * 0.05) * perkDisc);
  }

  function getCritStats() {
    const s = getState();
    const deskLv = s.tapLevels.standing_desk || 0;
    const path = getActivePathObj();
    const pathCrit = path.activeBuff.type === 'crit' ? path.activeBuff.val : 0;
    const debtCrit = getTechDebtInfo().critBonus;
    const perkCrit = s.ascensionPerk === 'overdrive' ? 0.12 : 0;
    const roomCrit = (window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.getRoomBonuses)
      ? (window.VibeCode.AriaExtras.getRoomBonuses().crit || 0) : 0;
    const resActive = !!(window.VibeCode.Progression && window.VibeCode.Progression.isResonanceActive && window.VibeCode.Progression.isResonanceActive());
    const chance = resActive ? 1.0 : Math.min(0.85, 0.05 + deskLv * 0.02 + techLv('crit_compiler') * 0.03 + techLv('starter_kb') * 0.01 + pathCrit + debtCrit + perkCrit + roomCrit);
    const mult = 3 + techLv('crit_compiler') * 0.5;
    return { chance, mult };
  }

  function getTapPower() {
    const s = getState();
    const d = getData();
    let flat = 1 + ((s.vibeCount && s.vibeCount.s1) || 0) * 8;
    let pct = 1;
    d.TAP_UPGRADES.forEach(u => {
      const lv = s.tapLevels[u.id] || 0;
      if (lv > 0) {
        flat += (u.flat || 0) * lv;
        pct += (u.pct || 0) * lv;
      }
    });
    const path = getActivePathObj();
    const pathTap = path.activeBuff.type === 'tap' ? (1 + path.activeBuff.val) : 1;
    const techTap = (1 + techLv('tap_kernel') * 0.4 + techLv('starter_kb') * 0.25) * Math.pow(1.5, techLv('chrono_comp'));
    const effCodeLv = (window.VibeCode.BotsUI && window.VibeCode.BotsUI.getEffectiveCodeLv)
      ? window.VibeCode.BotsUI.getEffectiveCodeLv() : ((s.bots && s.bots.codeLv) || 0);
    const codeBotTap = 1 + effCodeLv * 0.12;
    const minor = getMinorBonuses();
    const sprintMod = getSprintModifier().tapMult;
    const contractTap = getSprintContract().tapMult || 1;
    const boostMult = s.boostTimers.tap_boost > 0 ? 3 : 1;
    const streakMult = 1 + Math.min(1.5, (s.streak - 1) * 0.05);
    const perkTap = s.ascensionPerk === 'overdrive' ? 1.6 : 1;
    const accTap = window.VibeCode.Progression ? window.VibeCode.Progression.getAccessoryTapMult() : 1;
    const roomTap = (window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.getRoomBonuses)
      ? (1 + (window.VibeCode.AriaExtras.getRoomBonuses().tap || 0)) : 1;
    return Math.max(1, flat * pct * techTap * codeBotTap * pathTap * perkTap * accTap * roomTap * (1 + minor.tap) * getPrestigeMult() * sprintMod * contractTap * boostMult * streakMult);
  }

  function getVibeSpeedMult() {
    const s = getState();
    const path = getActivePathObj();
    const pathVibe = path.activeBuff.type === 'vibe' ? (1 + path.activeBuff.val) : 1;
    const effAiLv = (window.VibeCode.BotsUI && window.VibeCode.BotsUI.getEffectiveAiLv)
      ? window.VibeCode.BotsUI.getEffectiveAiLv() : ((s.bots && s.bots.aiLv) || 0);
    const aiBotBoost = 1 + effAiLv * 0.15;
    const contractVibe = getSprintContract().vibeMult || 1;
    const perkVibe = s.ascensionPerk === 'vibe_master' ? 1.45 : 1;
    return (1 + techLv('vibe_overclk') * 0.45) * pathVibe * aiBotBoost * contractVibe * perkVibe;
  }

  // Classic Idle Milestone Synergy: every 25 levels doubles an Auto upgrade's output (x2, x4, x8...)
  function getAutoMilestoneMult(lv) {
    return Math.pow(2, Math.floor((lv || 0) / 25));
  }

  function getAutoRate() {
    const s = getState();
    const d = getData();
    let base = 0;
    d.AUTO_UPGRADES.forEach(u => {
      const lv = s.autoLevels[u.id] || 0;
      if (lv > 0) base += u.rate * lv * getAutoMilestoneMult(lv);
    });
    // Add </COMPUTE> T1 recursive production!
    const c1 = (s.vibeCount && s.vibeCount.c1) || 0;
    base += c1 * 12 * getVibeSpeedMult();

    const path = getActivePathObj();
    const pathAuto = path.activeBuff.type === 'auto' ? (1 + path.activeBuff.val) : 1;
    const techAuto = 1 + techLv('auto_kernel') * 0.4 + techLv('intern_acad') * 0.3;
    const mileAuto = 1 + ((s.milestoneAutoBonus || 0) / 100);
    const minor = getMinorBonuses();
    const sprintMod = getSprintModifier().autoMult;
    const contractAuto = getSprintContract().autoMult || 1;
    const debtAuto = getTechDebtInfo().autoMult;
    const pomoAuto = (window.VibeCode.PomodoroUI && window.VibeCode.PomodoroUI.getAutoFocusMult)
      ? window.VibeCode.PomodoroUI.getAutoFocusMult() : 1;
    const boostMult = s.boostTimers.auto_boost > 0 ? 2 : 1;
    const perkAuto = s.ascensionPerk === 'zero_ops' ? 1.5 : 1;
    const roomAuto = (window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.getRoomBonuses)
      ? (1 + (window.VibeCode.AriaExtras.getRoomBonuses().auto || 0)) : 1;
    return base * techAuto * pathAuto * perkAuto * mileAuto * roomAuto * (1 + minor.auto) * getPrestigeMult() * sprintMod * contractAuto * debtAuto * pomoAuto * boostMult;
  }

  function getCommitsPerSec() {
    const s = getState();
    const l1 = (s.vibeCount && s.vibeCount.l1) || 0;
    if (l1 <= 0) return 0;
    const path = getActivePathObj();
    const pathComm = path.activeBuff.type === 'auto' ? 1.2 : 1;
    const minor = getMinorBonuses();
    return l1 * 0.4 * getVibeSpeedMult() * pathComm * (1 + minor.commit);
  }

  // Recursive T4 -> T3 -> T2 -> T1 tick!
  function tickVibeSystems(dt) {
    const s = getState();
    if (!s.vibeCount) s.vibeCount = {};
    const mult = getVibeSpeedMult() * dt;
    getVibe().PILLARS.forEach(p => {
      // Iterate from T4 down to T2 so each tier generates the tier below it
      for (let i = p.tiers.length - 1; i >= 1; i--) {
        const hi = p.tiers[i];
        const lo = p.tiers[i - 1];
        const hiAmt = s.vibeCount[hi.id] || 0;
        if (hiAmt > 0) {
          s.vibeCount[lo.id] = (s.vibeCount[lo.id] || 0) + hiAmt * hi.output * mult;
        }
      }
    });
    const cps = getCommitsPerSec();
    if (cps > 0) s.commits += cps * dt;
  }

  // Simulate recursive VibeSystems (T4 -> T1) cleanly during Offline away time
  function simulateOfflineVibeSystems(offlineSec, eff) {
    const s = getState();
    if (!s.vibeCount || offlineSec < 30) return 0;
    const hasHighTier = getVibe().PILLARS.some(p =>
      p.tiers.slice(1).some(t => (s.vibeCount[t.id] || 0) > 0)
    );
    if (!hasHighTier) return 0;
    const steps = 10;
    const stepDt = (offlineSec * Math.min(1, eff || 0.75)) / steps;
    const mult = getVibeSpeedMult() * stepDt;
    let totalGenerated = 0;
    for (let step = 0; step < steps; step++) {
      getVibe().PILLARS.forEach(p => {
        for (let i = p.tiers.length - 1; i >= 1; i--) {
          const hi = p.tiers[i];
          const lo = p.tiers[i - 1];
          const hiAmt = s.vibeCount[hi.id] || 0;
          if (hiAmt > 0) {
            const add = hiAmt * hi.output * mult;
            s.vibeCount[lo.id] = (s.vibeCount[lo.id] || 0) + add;
            totalGenerated += add;
          }
        }
      });
    }
    return Math.floor(totalGenerated);
  }

  function getVibeCost(tierObj) {
    const s = getState();
    const bought = (s.vibeBought && s.vibeBought[tierObj.id]) || 0;
    return getBN().bulkCost(tierObj.baseCost, tierObj.growth, bought, 1, getCostDiscount());
  }

  function buyVibeUnit(tierId) {
    const s = getState();
    let found = null;
    getVibe().PILLARS.forEach(p => {
      const t = p.tiers.find(x => x.id === tierId);
      if (t) found = t;
    });
    if (!found) return false;
    const cost = getVibeCost(found);
    if (s.lines < cost) return false;
    s.lines = Math.max(0, s.lines - cost);
    s.vibeBought[tierId] = (s.vibeBought[tierId] || 0) + 1;
    s.vibeCount[tierId] = (s.vibeCount[tierId] || 0) + 1;
    s.commits += 1;
    return true;
  }

  function getCurrentRank() {
    if (window.VibeCode.Progression) {
      return window.VibeCode.Progression.getPlayerRank();
    }
    const s = getState();
    const ranks = getData().RANKS;
    let current = ranks[0];
    for (let i = 0; i < ranks.length; i++) {
      if (s.totalLines >= ranks[i].minTotal) current = ranks[i];
    }
    return current;
  }

  function addLines(amount) {
    amount = getBN().safe(amount);
    if (amount <= 0) return;
    const s = getState();
    s.lines += amount;
    s.runLines += amount;
    s.totalLines += amount;
    if (window.VibeCode.PomodoroUI && window.VibeCode.PomodoroUI.recordFocusLines) {
      window.VibeCode.PomodoroUI.recordFocusLines(amount);
    }
    if (window.VibeCode.Progression) window.VibeCode.Progression.addExp(amount);
    updateBacklogProgress('lines', amount);
  }

  function performTap(bonusMult, forceCrit) {
    const s = getState();
    const multExtra = (typeof bonusMult === 'number' && bonusMult > 0) ? bonusMult : 1;
    const base = getTapPower() * multExtra;
    const crit = getCritStats();
    const isCrit = !!forceCrit || (Math.random() < crit.chance);
    const gained = isCrit ? base * crit.mult : base;
    s.stats.taps += 1;
    if (isCrit) s.stats.crits += 1;
    if (s.stats.taps % 25 === 0) recordActivity(1);
    addLines(gained);
    if (isCrit && Math.random() < 0.35) s.commits += 1;
    updateBacklogProgress('taps', 1);
    if (window.VibeCode.AriaExtras) window.VibeCode.AriaExtras.trackWishProgress('tap', 1);
    if (window.VibeCode.BotsUI && window.VibeCode.BotsUI.addSync) {
      window.VibeCode.BotsUI.addSync(isCrit ? 3.0 : 1.2);
    }
    return { gained, isCrit };
  }

  function resolveBuyQuantity(upg, owned) {
    const s = getState();
    const BN = getBN();
    const disc = getCostDiscount();
    if (s.buyMode === 'max') {
      const max = BN.maxAffordable(upg.baseCost, upg.growth, owned, s.lines, disc);
      const count = Math.max(1, max);
      const cost = BN.bulkCost(upg.baseCost, upg.growth, owned, count, disc);
      return { count, cost, canAfford: s.lines >= cost };
    }
    const count = parseInt(s.buyMode, 10) || 1;
    const cost = BN.bulkCost(upg.baseCost, upg.growth, owned, count, disc);
    return { count, cost, canAfford: s.lines >= cost };
  }

  function buyUpgrade(category, id) {
    const s = getState();
    const d = getData();
    const list = category === 'tap' ? d.TAP_UPGRADES : d.AUTO_UPGRADES;
    const map = category === 'tap' ? s.tapLevels : s.autoLevels;
    const upg = list.find(x => x.id === id);
    if (!upg) return false;
    const owned = map[id] || 0;
    const plan = resolveBuyQuantity(upg, owned);
    if (!plan.canAfford) return false;
    s.lines = Math.max(0, s.lines - plan.cost);
    map[id] = owned + plan.count;
    s.commits += Math.max(1, Math.floor(plan.count / 2));
    // Founding Player Living Aria: cheer when unlocking a major Shop tier for the first time
    if (owned === 0 && (upg.baseCost || 0) >= 8500
      && window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.isDevotedMode && window.VibeCode.AriaExtras.isDevotedMode()) {
      const en = s.lang === 'en';
      const u = window.VibeCode.AriaExtras.getDevotedCallName();
      const upgName = en ? upg.nameEn : upg.nameVi;
      const bubble = document.getElementById('botBubble');
      if (bubble) {
        bubble.textContent = en
          ? `Unlocked ${upgName}! Our empire is scaling fast, ${u} 💖`
          : `Lên hẳn ${upgName} rồi! Đế chế mình lớn nhanh ghê ${u} 💖`;
      }
      if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerAriaMood('love', 2.6);
    }
    return true;
  }

  // 13-Node Visual Tech Stack Skill Tree
  function isSkillUnlocked(node) {
    if (!node.parent) return true;
    return techLv(node.parent) >= 1;
  }

  function getTechNodeCost(node) {
    const lv = techLv(node.id);
    return Math.ceil(node.baseCost * Math.pow(node.growth, lv));
  }

  function buyTechNode(id) {
    const s = getState();
    const node = getExtra().SKILL_TREE.find(x => x.id === id);
    if (!node || !isSkillUnlocked(node)) return false;
    const lv = techLv(id);
    if (lv >= node.maxLv) return false;
    const cost = getTechNodeCost(node);
    if (s.coins < cost) return false;
    s.coins -= cost;
    s.techLevels[id] = lv + 1;
    return true;
  }

  function getTechSpentCoins() {
    const nodes = getExtra().SKILL_TREE;
    let total = 0;
    nodes.forEach(node => {
      const lv = techLv(node.id);
      for (let i = 0; i < lv; i++) {
        total += Math.ceil(node.baseCost * Math.pow(node.growth, i));
      }
    });
    return total;
  }

  function respecTechStack() {
    const s = getState();
    const refund = getTechSpentCoins();
    if (refund <= 0) return { ok: false, reason: 'empty' };
    const isFree = s.respecUsedSprint !== s.sprint;
    const commitFee = isFree ? 0 : 15;
    if (!isFree && s.commits < commitFee) return { ok: false, reason: 'commits', fee: commitFee };
    if (commitFee > 0) s.commits -= commitFee;
    s.coins += refund;
    s.techLevels = {};
    s.respecUsedSprint = s.sprint;
    window.VibeCode.Storage.save();
    return { ok: true, refunded: refund, wasFree: isFree, fee: commitFee };
  }

  function saveTechPreset(slotId) {
    if (slotId !== 'afk' && slotId !== 'active') return { ok: false, reason: 'slot' };
    const s = getState();
    const spent = getTechSpentCoins();
    if (spent <= 0) return { ok: false, reason: 'empty' };
    if (!s.techPresets || typeof s.techPresets !== 'object') s.techPresets = { afk: null, active: null };
    const snap = {};
    Object.keys(s.techLevels || {}).forEach(k => {
      if (s.techLevels[k] > 0) snap[k] = s.techLevels[k];
    });
    s.techPresets[slotId] = snap;
    window.VibeCode.Storage.save();
    return { ok: true, nodes: Object.keys(snap).length };
  }

  function applyTechPreset(slotId) {
    const s = getState();
    const preset = s.techPresets && s.techPresets[slotId];
    if (!preset || !Object.keys(preset).length) return { ok: false, reason: 'empty' };

    if (getTechSpentCoins() > 0) {
      const r = respecTechStack();
      if (!r.ok) return r;
    }

    const ordered = (getExtra().SKILL_TREE || []).slice().sort((a, b) => (a.row || 0) - (b.row || 0));
    let boughtLevels = 0;
    let progress = true;
    // Pass 1: unlock v1.0 prerequisites along tree hierarchy
    while (progress) {
      progress = false;
      ordered.forEach(n => {
        const want = preset[n.id] || 0;
        if (want > 0 && techLv(n.id) === 0 && isSkillUnlocked(n) && s.coins >= getTechNodeCost(n)) {
          if (buyTechNode(n.id)) { boughtLevels += 1; progress = true; }
        }
      });
    }
    // Pass 2: fill remaining desired levels greedily while coins allow
    ordered.forEach(n => {
      const want = Math.min(n.maxLv, preset[n.id] || 0);
      while (techLv(n.id) < want && isSkillUnlocked(n) && s.coins >= getTechNodeCost(n)) {
        if (buyTechNode(n.id)) boughtLevels += 1;
        else break;
      }
    });
    window.VibeCode.Storage.save();
    return { ok: true, boughtLevels };
  }

  function activateBoost(id) {
    const s = getState();
    const def = getData().BOOSTS.find(b => b.id === id);
    if (!def) return false;
    if ((s.boostInv[id] || 0) > 0) {
      s.boostInv[id] -= 1;
      s.boostTimers[id] = (s.boostTimers[id] || 0) + def.duration;
      return true;
    }
    if (s.commits >= def.commitCost) {
      s.commits -= def.commitCost;
      s.boostTimers[id] = (s.boostTimers[id] || 0) + def.duration;
      return true;
    }
    return false;
  }

  // Backlog Tickets (with 17-Language Stack Match Bonus & Live Product Tickets!)
  function pickLangTag(langs) {
    const snips = window.VibeCode.Snippets || {};
    const keys = Array.isArray(langs) && langs.length ? langs : Object.keys(snips).filter(k => k !== 'custom');
    const valid = keys.filter(k => snips[k]);
    const pick = valid.length ? valid[Math.floor(Math.random() * valid.length)] : 'javascript';
    const meta = snips[pick] || { badge: 'JS', name: 'JavaScript' };
    return { reqLang: pick, langBadge: meta.badge || pick.toUpperCase(), langName: meta.name || pick };
  }

  function createTicket() {
    const d = getData();
    const s = getState();
    const tpl = d.BACKLOG_TEMPLATES[Math.floor(Math.random() * d.BACKLOG_TEMPLATES.length)];
    const idNum = 100 + Math.floor(Math.random() * 899);
    const scale = Math.max(1, Math.floor(getAutoRate() + getTapPower() * 5));
    let goal = tpl.baseGoal;
    if (tpl.kind === 'lines') goal = Math.max(100, Math.floor(scale * (20 + Math.random() * 25)));
    if (tpl.kind === 'taps') goal = tpl.baseGoal + Math.min(60, s.backlogShipped * 3);

    const path = getActivePathObj();
    const pathRew = path.activeBuff.type === 'crit' ? 1.4 : 1;
    const langInfo = pickLangTag(tpl.langs);

    // 35% chance to spawn a Live Product Ticket when you have shipped products (+40% rewards!)
    const shipped = Array.isArray(s.shippedProducts) ? s.shippedProducts : [];
    const prodPool = (getExtra() && getExtra().PRODUCTS) || [];
    let isProductTicket = false;
    let titleVi = tpl.titleVi;
    let titleEn = tpl.titleEn;
    let accent = tpl.accent;
    let prodMult = 1;

    if (shipped.length > 0 && Math.random() < 0.35) {
      const pid = shipped[Math.floor(Math.random() * shipped.length)];
      const pObj = prodPool.find(x => x.id === pid);
      if (pObj) {
        isProductTicket = true;
        prodMult = 1.4;
        accent = '#3fb950';
        const prodEvents = [
          { vi: 'Traffic Spike', en: 'Traffic Spike' },
          { vi: 'Hotfix SLA', en: 'SLA Hotfix' },
          { vi: 'Feature vNext', en: 'vNext Feature' }
        ];
        const pe = prodEvents[Math.floor(Math.random() * prodEvents.length)];
        titleVi = `${pObj.icon} ${pObj.nameVi}: ${pe.vi}`;
        titleEn = `${pObj.icon} ${pObj.nameEn}: ${pe.en}`;
      }
    }

    const perkRew = s.ascensionPerk === 'vibe_master' ? 1.25 : 1;
    let rewardAmt = 0;
    if (tpl.rewardType === 'lines') rewardAmt = Math.max(150, Math.floor(scale * tpl.mult * pathRew * prodMult * perkRew));
    else if (tpl.rewardType === 'coins') rewardAmt = Math.ceil(tpl.coins * prodMult);
    else rewardAmt = Math.ceil(tpl.commits * pathRew * prodMult * perkRew);

    return {
      uid: 't_' + Date.now() + '_' + Math.floor(Math.random() * 9999),
      code: '#' + idNum,
      titleVi, titleEn,
      accent, kind: tpl.kind,
      reqLang: langInfo.reqLang,
      langBadge: langInfo.langBadge,
      langName: langInfo.langName,
      isProductTicket,
      goal, progress: 0,
      rewardType: tpl.rewardType, rewardAmt
    };
  }

  function ensureBacklog() {
    const s = getState();
    if (!Array.isArray(s.backlog)) s.backlog = [];
    // Backfill language tags onto older saved tickets cleanly
    s.backlog.forEach(t => {
      if (!t.reqLang) {
        const li = pickLangTag();
        t.reqLang = li.reqLang;
        t.langBadge = li.langBadge;
        t.langName = li.langName;
      }
    });
    while (s.backlog.length < 3) s.backlog.push(createTicket());
  }

  function updateBacklogProgress(kind, delta) {
    const s = getState();
    if (!Array.isArray(s.backlog)) return;
    const isReal = s.typingMode === 'real';
    s.backlog.forEach(t => {
      if (t.kind === kind && t.progress < t.goal) {
        const langMatch = !!(t.reqLang && s.codeLang === t.reqLang);
        const speedMult = langMatch ? (isReal ? 2.0 : 1.5) : 1.0;
        t.progress = Math.min(t.goal, t.progress + delta * speedMult);
      }
    });
  }

  function shipTicket(uid) {
    const s = getState();
    const idx = s.backlog.findIndex(t => t.uid === uid);
    if (idx === -1) return null;
    const t = s.backlog[idx];
    if (t.progress < t.goal) return null;

    if (t.rewardType === 'lines') addLines(t.rewardAmt);
    else if (t.rewardType === 'coins') s.coins += t.rewardAmt;
    else if (t.rewardType === 'commits') s.commits += t.rewardAmt;

    // Stack Match bonus when shipping with matching Editor language (+3₡ Vibe / +6₡ Real Typing)
    let stackBonusCommits = 0;
    if (t.reqLang && s.codeLang === t.reqLang) {
      stackBonusCommits = s.typingMode === 'real' ? 6 : 3;
      s.commits += stackBonusCommits;
      if (!s.stats.matchedLangs || typeof s.stats.matchedLangs !== 'object') s.stats.matchedLangs = {};
      s.stats.matchedLangs[t.reqLang] = true;
    }
    if (t.isProductTicket && (s.activeUsers || 0) > 0) {
      s.activeUsers = Math.floor(s.activeUsers * 1.05); // +5% DAU boost on shipped product ticket!
    }

    s.backlogShipped += 1;
    recordActivity(2);
    if (window.VibeCode.BotsUI && window.VibeCode.BotsUI.addSync) window.VibeCode.BotsUI.addSync(10);
    if (window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.trackDirective) {
      window.VibeCode.AriaExtras.trackDirective('ship_ticket', 1);
    }
    s.backlog.splice(idx, 1);
    ensureBacklog();
    return { ...t, stackBonusCommits };
  }

  function catchBug() {
    const s = getState();
    const breakMult = (window.VibeCode.PomodoroUI && window.VibeCode.PomodoroUI.getBreakBonusMult)
      ? window.VibeCode.PomodoroUI.getBreakBonusMult() : 1;
    const accBug = window.VibeCode.Progression ? window.VibeCode.Progression.getAccessoryBugMult() : 1;
    const roomBug = (window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.getRoomBonuses)
      ? (1 + (window.VibeCode.AriaExtras.getRoomBonuses().bug || 0)) : 1;
    const sentChip = (window.VibeCode.BotsUI && window.VibeCode.BotsUI.getActiveAiChip && window.VibeCode.BotsUI.getActiveAiChip() === 'sentinel') ? 1.35 : 1;
    const bounty = (1 + techLv('bug_bounty') * 0.75) * (getSprintContract().bugMult || 1) * breakMult * accBug * roomBug * sentChip;
    const perkBugCommit = s.ascensionPerk === 'bug_hunter' ? 2 : 1;
    const rewardLines = Math.max(25, Math.floor(((getAutoRate() * 10) + (getTapPower() * 12)) * bounty));
    const rewardCommits = Math.ceil((2 + Math.floor(s.sprint / 2)) * bounty * perkBugCommit);
    s.stats.bugsFixed += 1;
    recordActivity(1);
    if (window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.trackDirective) {
      window.VibeCode.AriaExtras.trackDirective('fix_bugs', 1);
    }
    s.commits += rewardCommits;
    reduceTechDebt(5);
    addLines(rewardLines);
    updateBacklogProgress('bugs', 1);
    if (window.VibeCode.AriaExtras) window.VibeCode.AriaExtras.trackWishProgress('bug', 1);
    if (window.VibeCode.BotsUI && window.VibeCode.BotsUI.addSync) window.VibeCode.BotsUI.addSync(8);
    return { rewardLines, rewardCommits };
  }

  // Roadmap Major Milestones & Minor Releases
  function getActiveMilestone() {
    const s = getState();
    const list = getExtra().MILESTONES;
    const idx = Math.min(s.milestoneIdx || 0, list.length - 1);
    const m = list[idx];
    const doneAll = (s.milestoneIdx || 0) >= list.length;
    const bugsOk = s.stats.bugsFixed >= m.bugsReq;
    const backOk = s.backlogShipped >= m.backlogReq;
    const linesOk = s.totalLines >= m.linesReq;
    const pct = Math.round(((bugsOk ? 1 : Math.min(1, s.stats.bugsFixed / m.bugsReq))
      + (backOk ? 1 : Math.min(1, s.backlogShipped / m.backlogReq))
      + (linesOk ? 1 : Math.min(1, s.totalLines / m.linesReq))) / 3 * 100);
    return { m, doneAll, bugsOk, backOk, linesOk, pct, ready: !doneAll && bugsOk && backOk && linesOk };
  }

  function claimMilestone() {
    const info = getActiveMilestone();
    if (!info.ready) return null;
    const s = getState();
    s.coins += info.m.rewardCoins;
    s.milestoneAutoBonus = (s.milestoneAutoBonus || 0) + info.m.autoBonusPct;
    s.milestoneIdx = (s.milestoneIdx || 0) + 1;
    return info.m;
  }

  function getMinorProgress(mr) {
    const s = getState();
    if (mr.kind === 'taps') return s.stats.taps;
    if (mr.kind === 'bugs') return s.stats.bugsFixed;
    if (mr.kind === 'backlog') return s.backlogShipped;
    if (mr.kind === 'lessons') return Object.keys(s.completedLessons || {}).length;
    if (mr.kind === 'reviews') return s.stats.reviewsPassed || 0;
    return 0;
  }

  function claimMinorRelease(id) {
    const s = getState();
    const mr = getExtra().MINOR_RELEASES.find(x => x.id === id);
    if (!mr || (s.claimedMinors && s.claimedMinors[id])) return null;
    if (getMinorProgress(mr) < mr.goal) return null;
    s.claimedMinors[id] = true;
    return mr;
  }

  // Story Chapters
  function claimStoryChapter(id) {
    const s = getState();
    const ch = getExtra().STORY_CHAPTERS.find(x => x.id === id);
    if (!ch || s.totalLines < ch.reqLines || s.claimedStories[id]) return null;
    s.claimedStories[id] = true;
    if (ch.rewardCommits) s.commits += ch.rewardCommits;
    if (ch.rewardCoins) s.coins += ch.rewardCoins;
    return ch;
  }

  // Learn Lesson Completion & Certificate Unlock (balanced so Quiz rewards Knowledge & Commits without breaking Sprint 1!)
  function completeLesson(pathId, lessonId) {
    const s = getState();
    const isFirst = !s.completedLessons[lessonId];
    s.completedLessons[lessonId] = true;
    s.streak += 1;
    recordActivity(isFirst ? 4 : 2);
    s.quizBoostTimer = Math.max(s.quizBoostTimer || 0, 180); // 3 min x1.35 Study Flow boost!

    const affQ = window.VibeCode.Progression ? window.VibeCode.Progression.getAffectionQuizMult() : 1;
    const haptic = (1 + techLv('haptic_suite') * 0.6) * affQ;
    const sprintReq = window.VibeCode.Prestige ? window.VibeCode.Prestige.getRequiredLines() : 25000;
    const rawLines = Math.max(60, Math.floor((getAutoRate() * 8 + getTapPower() * 10) * haptic));
    const capLines = Math.max(150, Math.floor(sprintReq * (isFirst ? 0.08 : 0.025)));
    const rewardLines = Math.min(rawLines, capLines);
    const rewardCommits = Math.ceil((isFirst ? 10 : 4) * haptic);
    addLines(rewardLines);
    s.commits += rewardCommits;

    // Check if Path reached 100% -> award Certificate!
    const path = getCourses().PATHS.find(p => p.id === pathId);
    let certUnlocked = false;
    if (path) {
      const allDone = path.lessons.every(l => s.completedLessons[l.id]);
      if (allDone && !s.certificates[pathId]) {
        s.certificates[pathId] = { date: new Date().toISOString().slice(0, 10) };
        s.coins += 5;
        certUnlocked = true;
      }
    }
    return { rewardLines, rewardCommits, certUnlocked, isFirst };
  }

  function hasAffordableShopItem() {
    const s = getState();
    const d = getData();
    const disc = getCostDiscount();
    const BN = getBN();
    for (let i = 0; i < d.TAP_UPGRADES.length; i++) {
      const u = d.TAP_UPGRADES[i];
      if (s.lines >= BN.bulkCost(u.baseCost, u.growth, s.tapLevels[u.id] || 0, 1, disc)) return true;
    }
    for (let i = 0; i < d.AUTO_UPGRADES.length; i++) {
      const u = d.AUTO_UPGRADES[i];
      if (s.lines >= BN.bulkCost(u.baseCost, u.growth, s.autoLevels[u.id] || 0, 1, disc)) return true;
    }
    return false;
  }

  function hasNewAffordableShopItem() {
    const s = getState();
    const d = getData();
    const disc = getCostDiscount();
    const BN = getBN();
    for (let i = 0; i < d.TAP_UPGRADES.length; i++) {
      const u = d.TAP_UPGRADES[i];
      if ((s.tapLevels[u.id] || 0) === 0 && s.lines >= BN.bulkCost(u.baseCost, u.growth, 0, 1, disc)) return true;
    }
    for (let i = 0; i < d.AUTO_UPGRADES.length; i++) {
      const u = d.AUTO_UPGRADES[i];
      if ((s.autoLevels[u.id] || 0) === 0 && s.lines >= BN.bulkCost(u.baseCost, u.growth, 0, 1, disc)) return true;
    }
    return false;
  }

  // P1-2: Per-subtab affordability badges for Shop (Tap / Auto / VibeSys / Boosts)
  function getShopCategoryAffordability() {
    const s = getState();
    const d = getData();
    const BN = getBN();
    const disc = getCostDiscount();
    const tap = d.TAP_UPGRADES.some(u => s.lines >= BN.bulkCost(u.baseCost, u.growth, s.tapLevels[u.id] || 0, 1, disc));
    const auto = d.AUTO_UPGRADES.some(u => s.lines >= BN.bulkCost(u.baseCost, u.growth, s.autoLevels[u.id] || 0, 1, disc));
    let vibe = false;
    if (getUnlockedStage() >= 3 && getVibe() && getVibe().PILLARS) {
      for (const p of getVibe().PILLARS) {
        for (const t of p.tiers) {
          if (s.lines >= getVibeCost(t)) { vibe = true; break; }
        }
        if (vibe) break;
      }
    }
    const boosts = getUnlockedStage() >= 3 && d.BOOSTS.some(b =>
      (s.boostTimers[b.id] || 0) <= 0 && ((s.boostInv[b.id] || 0) > 0 || s.commits >= b.commitCost)
    );
    return { tap, auto, vibe, boosts };
  }

  // P2-2: Full Empire Multiplier Analytics Breakdown
  function getMultiplierBreakdown() {
    const s = getState();
    const prog = window.VibeCode.Progression;
    const tapP = getTapPower();
    const autoR = getAutoRate();
    const tapEst = tapP * 2; // Est. 2 taps/s comparison
    const sum = Math.max(0.01, tapEst + autoR);
    return {
      totalMult: getPrestigeMult(),
      tapPct: Math.round((tapEst / sum) * 100),
      autoPct: Math.round((autoR / sum) * 100),
      items: [
        { k: 'Prestige',    v: Math.pow(1.45, s.mergesCount || 0) * (1 + (s.coins || 0) * 0.08) },
        { k: 'Lv/Asc',      v: prog ? prog.getLevelAndAscensionMult() : 1 },
        { k: 'Aria',        v: prog ? prog.getCompanionGlobalMult() : 1 },
        { k: 'Products',    v: getProductMult() },
        { k: 'Learn/Cert',  v: getCertificateMult() * getKnowledgeMult() },
        { k: 'Mastery',     v: getLangMasteryMult() },
        { k: 'Ach',         v: getAchievementMult ? getAchievementMult() : 1 },
        { k: 'Perk',        v: s.ascensionPerk === 'rapid_sprint' ? 1.35 : 1 }
      ]
    };
  }

  return {
    techLv,
    getSprintModifier,
    getSprintContract,
    getTechDebtInfo,
    addTechDebt,
    reduceTechDebt,
    performRefactor,
    recordActivity,
    getHeatmap28,
    getKnowledgeMult,
    getLangMasteryLevel,
    getLangMasteryMult,
    advanceLangMastery,
    getProductMult,
    getActiveUsers,
    getProductSlaInfo,
    getProductCommitsPerMin,
    tickProducts,
    getUnlockedStage,
    checkUnlockStage,
    getActivePathObj,
    getCertificateMult,
    getAchievementMult,
    checkAchievements,
    getPrestigeMult,
    getCostDiscount,
    getCritStats,
    getTapPower,
    getAutoMilestoneMult,
    getAutoRate,
    getCommitsPerSec,
    getVibeSpeedMult,
    tickVibeSystems,
    simulateOfflineVibeSystems,
    getVibeCost,
    buyVibeUnit,
    getCurrentRank,
    addLines,
    performTap,
    resolveBuyQuantity,
    buyUpgrade,
    isSkillUnlocked,
    getTechNodeCost,
    getTechSpentCoins,
    buyTechNode,
    respecTechStack,
    saveTechPreset,
    applyTechPreset,
    activateBoost,
    ensureBacklog,
    shipTicket,
    catchBug,
    getActiveMilestone,
    claimMilestone,
    getMinorProgress,
    claimMinorRelease,
    claimStoryChapter,
    completeLesson,
    hasAffordableShopItem,
    hasNewAffordableShopItem,
    getShopCategoryAffordability,
    getMultiplierBreakdown
  };
})();
