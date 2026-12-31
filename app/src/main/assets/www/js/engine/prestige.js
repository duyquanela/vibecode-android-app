// GitHub Pull Request Prestige System (Release: Sprint Integration vX.0 + Ship Products + Contracts)
window.VibeCode = window.VibeCode || {};

window.VibeCode.Prestige = (function () {
  function getState() { return window.VibeCode.State.data; }

  function getRequiredLines() {
    const s = getState();
    return Math.floor(25000 * Math.pow(4.8, s.sprint - 1));
  }

  function getPendingCoins() {
    const s = getState();
    const req = getRequiredLines();
    if (s.runLines < req) return 0;
    const base = 3 + (s.sprint * 2);
    const bonus = Math.floor(Math.log10(Math.max(1, s.runLines / req)) * 4);
    const contractMult = window.VibeCode.Economy ? (window.VibeCode.Economy.getSprintContract().coinBonus || 1) : 1;
    const cleanMult = (s.techDebt || 0) <= 25 ? 1.15 : 1.0; // Clean Release Bonus (+15% Tech Coins!)
    return Math.ceil((base + Math.max(0, bonus)) * contractMult * cleanMult);
  }

  function getNextProduct() {
    const s = getState();
    const products = (window.VibeCode.ExtraData && window.VibeCode.ExtraData.PRODUCTS) || [];
    if (s.sprint <= products.length) return products[s.sprint - 1];
    return {
      id: `prod_s${s.sprint}`,
      sprint: s.sprint,
      icon: '🚀',
      usersBase: Math.floor(2e9 * Math.pow(2.5, s.sprint - products.length)),
      nameVi: `VibeOS Edition v${s.sprint}.0`,
      nameEn: `VibeOS Edition v${s.sprint}.0`,
      descVi: 'Phiên bản nền tảng công nghệ thế hệ kế tiếp',
      descEn: 'Next-generation global compute platform'
    };
  }

  function getProgressPct() {
    const s = getState();
    const req = getRequiredLines();
    return Math.min(100, (s.runLines / req) * 100);
  }

  function canMerge() {
    return getState().runLines >= getRequiredLines();
  }

  function checkCheckpoints() {
    const s = getState();
    const pct = getProgressPct();
    const newlyClaimed = [];
    const key1 = `s${s.sprint}_cp1`;
    const key2 = `s${s.sprint}_cp2`;
    if (pct >= 35 && !s.claimedCheckpoints[key1]) {
      s.claimedCheckpoints[key1] = true;
      s.boostInv.auto_boost = (s.boostInv.auto_boost || 0) + 1;
      newlyClaimed.push('Checkpoint 35%: +1 Auto Boost ⚡');
    }
    if (pct >= 70 && !s.claimedCheckpoints[key2]) {
      s.claimedCheckpoints[key2] = true;
      s.boostInv.tap_boost = (s.boostInv.tap_boost || 0) + 1;
      newlyClaimed.push('Checkpoint 70%: +1 Tap Boost 👆');
    }
    return newlyClaimed;
  }

  function executeMerge(contractId) {
    if (!canMerge()) return null;
    const s = getState();
    const coinsGained = getPendingCoins();
    const product = getNextProduct();

    if (Math.round(s.techDebt || 0) === 0) {
      s.stats.cleanMerges = (s.stats.cleanMerges || 0) + 1;
    }

    s.coins += coinsGained;
    s.mergesCount += 1;
    s.sprint += 1;
    s.streak += 1;
    s.sprintContract = contractId || 'balanced';

    // Ship software product & grow Active Users!
    if (!Array.isArray(s.shippedProducts)) s.shippedProducts = [];
    if (product && !s.shippedProducts.includes(product.id)) {
      s.shippedProducts.push(product.id);
      s.activeUsers = (s.activeUsers || 0) + (product.usersBase || 1000);
    }

    // Reset codebase run (KEEP coins, techLevels, Aria Auto-Pilot, certificates, lessons, roadmap, story, streak, shippedProducts)
    s.lines = 0;
    s.runLines = 0;
    s.techDebt = 0;
    s.cleanCodeTimer = 0;
    s.refactorCd = 0;
    s.ascensionPerk = null;
    s.tapLevels = {};
    s.autoLevels = {};
    s.vibeBought = {};
    s.vibeCount = {};
    s.backlog = [];
    if (window.VibeCode.Economy && window.VibeCode.Economy.recordActivity) {
      window.VibeCode.Economy.recordActivity(6);
    }
    window.VibeCode.Economy.ensureBacklog();
    window.VibeCode.Storage.save();

    return { coinsGained, newSprint: s.sprint, product, contract: s.sprintContract };
  }

  return {
    getRequiredLines,
    getPendingCoins,
    getNextProduct,
    getProgressPct,
    canMerge,
    checkCheckpoints,
    executeMerge
  };
})();
