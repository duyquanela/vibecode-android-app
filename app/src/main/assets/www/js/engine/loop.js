// Main Game Loop: Auto, Recursive VibeSystems, Boosts, Hold-to-Compile, Heart Regen & Dev Events
window.VibeCode = window.VibeCode || {};

window.VibeCode.Loop = (function () {
  let lastTs = 0;
  let saveAcc = 0;
  let logAcc = 0;
  let autoTapAcc = 0;
  let codeBotAcc = 0;
  let aiBotAcc = 0;
  let holdTapAcc = 0;
  let eventAcc = 0;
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

    s.stats.playSeconds += dt;

    // 1. Recursive VibeSystems & Auto production
    Eco.tickVibeSystems(dt);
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
    }
    if (s.quizBoostTimer > 0) s.quizBoostTimer = Math.max(0, s.quizBoostTimer - dt);
    if ((s.cleanCodeTimer || 0) > 0) s.cleanCodeTimer = Math.max(0, s.cleanCodeTimer - dt);
    if ((s.refactorCd || 0) > 0) s.refactorCd = Math.max(0, s.refactorCd - dt);

    // 3. Hearts regeneration (1 heart every 180s up to 3)
    if (s.hearts < 3) {
      s.heartTimer = (s.heartTimer || 0) + dt;
      if (s.heartTimer >= 180) {
        s.heartTimer -= 180;
        s.hearts = Math.min(3, s.hearts + 1);
      }
    } else {
      s.heartTimer = 0;
    }

    // 4. Auto-Tap boost + Code Bot passive auto-tap + AI Hover-Bot 8s harvest
    if (s.boostTimers.auto_tap > 0) {
      autoTapAcc += dt;
      if (autoTapAcc >= 0.125) {
        autoTapAcc -= 0.125;
        const res = Eco.performTap();
        if (window.VibeCode.Editor) window.VibeCode.Editor.advanceCode(res.gained, res.isCrit, true);
      }
    }

    const trioOverclock = (window.VibeCode.Progression && window.VibeCode.Progression.hasTrioOverclock && window.VibeCode.Progression.hasTrioOverclock()) ? 2 : 1;

    const codeLv = (s.bots && s.bots.codeLv) || 0;
    if (codeLv > 0) {
      codeBotAcc += dt;
      const step = 1 / (codeLv * 0.8 * trioOverclock);
      if (codeBotAcc >= step) {
        codeBotAcc -= step;
        const res = Eco.performTap();
        if (window.VibeCode.Editor) window.VibeCode.Editor.advanceCode(res.gained, res.isCrit, true);
      }
    }

    const aiLv = (s.bots && s.bots.aiLv) || 0;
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

    // 6. Periodic System Logs & Clickable Bugs (every ~3.8s, only once Logs unlocked)
    logAcc += dt;
    if (logAcc >= 3.8) {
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
    if (eventAcc >= 45) {
      eventAcc = 0;
      if (window.VibeCode.EventsUI && Eco.getUnlockedStage() >= 3) window.VibeCode.EventsUI.spawnPeriodicEvent();
    }
    if (window.VibeCode.EventsUI) {
      window.VibeCode.EventsUI.tick(dt);
    }
    if (window.VibeCode.PomodoroUI) {
      window.VibeCode.PomodoroUI.tick(dt);
    }
    if (window.VibeCode.StockUI) {
      window.VibeCode.StockUI.tick(dt);
    }
    if (window.VibeCode.AriaExtras) {
      window.VibeCode.AriaExtras.tick(dt);
    }

    // 8. PR Checkpoints
    const cps = Pres.checkCheckpoints();
    if (cps.length && window.VibeCode.Views) {
      cps.forEach(msg => window.VibeCode.Views.showToast(msg));
    }

    // 9. Auto-save every 5s
    saveAcc += dt;
    if (saveAcc >= 5) {
      saveAcc = 0;
      window.VibeCode.Storage.save();
    }

    // 10. 60fps Pixel Desk Canvas + 10Hz DOM live refresh
    if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.render(dt);

    uiAcc += dt;
    if (uiAcc >= 0.1) {
      uiAcc = 0;
      onTickCallbacks.forEach(fn => fn());
    }

    requestAnimationFrame(tick);
  }

  function start() {
    lastTs = 0;
    requestAnimationFrame(tick);
  }

  return { start, subscribe, setHoldingWrite };
})();
