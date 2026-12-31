// Main Game Loop: Auto, Recursive VibeSystems, Boosts, Hold-to-Compile, Heart Regen & Dev Events
window.VibeCode = window.VibeCode || {};

window.VibeCode.Loop = (function () {
  let lastTs = 0;
  let running = false;
  let saveAcc = 0;
  let logAcc = 0;
  let autoTapAcc = 0;
  let codeBotAcc = 0;
  let aiBotAcc = 0;
  let holdTapAcc = 0;
  let eventAcc = 0;
  let achAcc = 0;
  let uiAcc = 0;
  let isHoldingWrite = false;
  let onTickCallbacks = [];

  function subscribe(fn) {
    onTickCallbacks.push(fn);
  }

  function setHoldingWrite(flag) {
    isHoldingWrite = !!flag;
  }

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.25, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;

    const s = window.VibeCode.State.data;
    const Eco = window.VibeCode.Economy;
    const Pres = window.VibeCode.Prestige;

    s.stats.playSeconds = Math.max(0, Number(s.stats.playSeconds) || 0) + dt;

    // 1. Recursive VibeSystems, Live Shipped Products & Auto production
    Eco.tickVibeSystems(dt);
    if (Eco.tickProducts) Eco.tickProducts(dt);
    const autoRate = Eco.getAutoRate();
    if (autoRate > 0) Eco.addLines(autoRate * dt);

    // 2. Active Boosts, Tech Debt & Temporary Buff timers
    ['auto_boost', 'tap_boost', 'auto_tap'].forEach(k => {
      if (s.boostTimers[k] > 0) s.boostTimers[k] = Math.max(0, s.boostTimers[k] - dt);
    });
    if (s.vibeJackpotTimer > 0) {
      s.vibeJackpotTimer = Math.max(0, s.vibeJackpotTimer - dt);
      const pomoFocus = window.VibeCode.PomodoroUI && window.VibeCode.PomodoroUI.isFocusActive();
      if (!pomoFocus) Eco.addTechDebt(0.12 * dt); // High-speed Vibe Coding builds Tech Debt (frozen in Focus!)
    } else if ((s.techDebt || 0) > 0) {
      // Passive Idle Tech Debt Recovery so hands-off players never get permanently stuck in Spaghetti Debt
      const pomoFocus = window.VibeCode.PomodoroUI && window.VibeCode.PomodoroUI.isFocusActive();
      const decay = (pomoFocus || (s.techDebt || 0) <= 25) ? 0.6 : 0.3;
      Eco.reduceTechDebt(decay * dt);
    }
    if (s.quizBoostTimer > 0) s.quizBoostTimer = Math.max(0, s.quizBoostTimer - dt);
    if ((s.cleanCodeTimer || 0) > 0) s.cleanCodeTimer = Math.max(0, s.cleanCodeTimer - dt);
    if ((s.refactorCd || 0) > 0) s.refactorCd = Math.max(0, s.refactorCd - dt);

    // 3. Quiz / Clean Code & Refactor timers handled above (Learn Hearts stamina removed for 3-currency focus)

    // 4. Auto-Tap boost + Code Bot passive auto-tap + AI Hover-Bot 8s harvest
    if (s.boostTimers.auto_tap > 0) {
      autoTapAcc += dt;
      if (autoTapAcc >= 0.125) {
        autoTapAcc -= 0.125;
        const res = Eco.performTap();
        if (window.VibeCode.Editor) window.VibeCode.Editor.advanceCode(res.gained, res.isCrit, true);
      }
    }

    const Bots = window.VibeCode.BotsUI;
    if (Bots && Bots.tickBots) Bots.tickBots(dt);

    const trioOverclock = (window.VibeCode.Progression && window.VibeCode.Progression.hasTrioOverclock && window.VibeCode.Progression.hasTrioOverclock()) ? 2 : 1;

    // Code Bot passive auto-tap (paused while on Squad Mission! Applies Turbo / Crit Sniper / Backlog Crusher chips)
    const codeLv = (Bots && Bots.getEffectiveCodeLv) ? Bots.getEffectiveCodeLv() : ((s.bots && s.bots.codeLv) || 0);
    if (codeLv > 0) {
      const codeChip = (Bots && Bots.getActiveCodeChip) ? Bots.getActiveCodeChip() : 'turbo';
      const turboMult = codeChip === 'turbo' ? 1.5 : 1.0;
      codeBotAcc += dt;
      const step = 1 / (codeLv * 0.8 * trioOverclock * turboMult);
      if (codeBotAcc >= step) {
        codeBotAcc -= step;
        const extraCrit = (codeChip === 'sniper' && Math.random() < 0.15);
        const res = Eco.performTap(1, extraCrit);
        if (codeChip === 'sniper' && res.isCrit && Math.random() < 0.25) s.commits += 1;
        if (codeChip === 'backlog') {
          s._cbCrusher = (s._cbCrusher || 0) + 1;
          if (s._cbCrusher >= 10) {
            s._cbCrusher = 0;
            if (Array.isArray(s.backlog)) {
              s.backlog.forEach(t => {
                if (t.progress < t.goal) t.progress = Math.min(t.goal, t.progress + Math.max(1, Math.ceil(t.goal * 0.08)));
              });
            }
            Eco.addLines(Math.max(10, Eco.getTapPower() * 3));
          }
        }
        if (window.VibeCode.Editor) window.VibeCode.Editor.advanceCode(res.gained, res.isCrit, true);
      }
    }

    // AI Hover-Bot 8s harvest (paused while on Squad Mission!)
    const aiLv = (Bots && Bots.getEffectiveAiLv) ? Bots.getEffectiveAiLv() : ((s.bots && s.bots.aiLv) || 0);
    if (aiLv > 0) {
      aiBotAcc += dt;
      const harvestInterval = 8 / trioOverclock;
      if (aiBotAcc >= harvestInterval) {
        aiBotAcc -= harvestInterval;
        const bonus = Math.max(15, (Eco.getAutoRate() + Eco.getTapPower() * 2) * (aiLv * 2.5));
        Eco.addLines(bonus);
      }
    }

    // 5. Hold-to-Compile (unlocked via Tech Stack node `hold_compile`)
    const holdLv = Eco.techLv('hold_compile');
    if (isHoldingWrite && holdLv > 0) {
      holdTapAcc += dt;
      const interval = 1 / (holdLv * 3);
      if (holdTapAcc >= interval) {
        holdTapAcc -= interval;
        const res = Eco.performTap();
        if (window.VibeCode.Editor) window.VibeCode.Editor.advanceCode(res.gained, res.isCrit, true);
      }
    }

    // 6. Periodic System Logs & Clickable Bugs (cadence accelerates under Spaghetti Tech Debt!)
    logAcc += dt;
    const logStep = (Eco.getTechDebtInfo && Eco.getTechDebtInfo().logInterval) || 3.8;
    if (logAcc >= logStep) {
      logAcc = 0;
      if (window.VibeCode.Logs && Eco.getUnlockedStage() >= 1) window.VibeCode.Logs.emitRandom();
    }

    // 7. Assistant Auto-Actions, Progressive Unlocks & Periodic Dev Events
    const newStage = Eco.checkUnlockStage();
    if (newStage && window.VibeCode.Views) {
      window.VibeCode.Views.onStageUnlocked(newStage);
    }
    if (window.VibeCode.Progression) {
      window.VibeCode.Progression.tickAssistant(dt);
    }
    eventAcc += dt;
    const evStep = (s.techDebt || 0) >= 70 ? 28 : 45;
    if (eventAcc >= evStep) {
      eventAcc = 0;
      if (window.VibeCode.EventsUI && Eco.getUnlockedStage() >= 3) window.VibeCode.EventsUI.spawnPeriodicEvent();
    }
    if (window.VibeCode.EventsUI) {
      window.VibeCode.EventsUI.tick(dt);
    }
    if (window.VibeCode.PomodoroUI) {
      window.VibeCode.PomodoroUI.tick(dt);
    }
    if (window.VibeCode.AriaExtras) {
      window.VibeCode.AriaExtras.tick(dt);
    }

    // 8. PR Checkpoints & Dev Achievements
    const cps = Pres.checkCheckpoints();
    if (cps.length && window.VibeCode.Views) {
      cps.forEach(msg => window.VibeCode.Views.showToast(msg));
    }

    achAcc += dt;
    if (achAcc >= 2.0) {
      achAcc = 0;
      if (Eco.checkAchievements) {
        const unlocked = Eco.checkAchievements();
        if (unlocked.length && window.VibeCode.Views) {
          const en = s.lang === 'en';
          if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
          unlocked.forEach(a => {
            window.VibeCode.Views.showToast(
              `🏅 ${en ? 'Badge' : 'Thành tựu'}: ${a.icon} ${en ? a.nameEn : a.nameVi} (+2% Global)`
            );
          });
        }
      }
    }

    // 9. Auto-save every 8s (reduces mobile main-thread JSON.stringify jank)
    saveAcc += dt;
    if (saveAcc >= 8) {
      saveAcc = 0;
      window.VibeCode.Storage.save();
    }

    // 10. Pixel Desk Canvas + responsive DOM live refresh (5Hz mobile / 10Hz desktop)
    if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.render(dt);

    uiAcc += dt;
    const uiStep = window.innerWidth < 960 ? 0.2 : 0.1;
    if (uiAcc >= uiStep) {
      uiAcc = 0;
      onTickCallbacks.forEach(fn => fn());
    }

    requestAnimationFrame(tick);
  }

  function start() {
    if (running) return;
    running = true;
    lastTs = 0;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (window.VibeCode.Storage) window.VibeCode.Storage.save();
      } else {
        lastTs = 0;
      }
    });
    requestAnimationFrame(tick);
  }

  return { start, subscribe, setHoldingWrite };
})();
