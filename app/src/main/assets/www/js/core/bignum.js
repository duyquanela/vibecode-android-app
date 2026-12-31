// Core BigNumber formatting & geometric cost helpers (100% NaN/Infinity safe)
window.VibeCode = window.VibeCode || {};

window.VibeCode.BigNum = (function () {
  const SUFFIXES = [
    '', 'K', 'M', 'B', 'T',
    'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No',
    'Dc', 'Ud', 'Dd', 'Td', 'Qad', 'Qid'
  ];

  function safe(n) {
    if (typeof n !== 'number' || !Number.isFinite(n) || Number.isNaN(n)) return 0;
    return n;
  }

  function format(num, decimals) {
    num = safe(num);
    if (num === 0) return '0';
    const neg = num < 0;
    num = Math.abs(num);
    if (num < 1000) {
      const rounded = num >= 100 ? (Math.round(num * 10) / 10)
        : num >= 10 ? (Math.round(num * 10) / 10)
        : (Math.round(num * 100) / 100);
      return (neg ? '-' : '') + rounded.toString();
    }
    const tier = Math.floor(Math.log10(num) / 3);
    if (tier < SUFFIXES.length) {
      const scaled = num / Math.pow(10, tier * 3);
      const d = decimals !== undefined ? decimals : (scaled >= 100 ? 1 : 2);
      return (neg ? '-' : '') + scaled.toFixed(d).replace(/\.0+$/, '').replace(/(\.\d*[1-9])0+$/, '$1') + SUFFIXES[tier];
    }
    return (neg ? '-' : '') + num.toExponential(2);
  }

  function formatInt(num) {
    num = safe(num);
    if (Math.abs(num) < 1000) return Math.floor(num).toLocaleString('en-US');
    return format(num);
  }

  // Cost of buying `count` units starting at `owned` with baseCost & growth
  function bulkCost(baseCost, growth, owned, count, discount) {
    discount = discount || 1;
    if (count <= 0) return 0;
    const first = baseCost * Math.pow(growth, owned) * discount;
    if (count === 1) return Math.ceil(first);
    const total = first * (Math.pow(growth, count) - 1) / (growth - 1);
    return Number.isFinite(total) ? Math.ceil(total) : Number.MAX_VALUE;
  }

  // Maximum affordable units with given budget
  function maxAffordable(baseCost, growth, owned, budget, discount) {
    discount = discount || 1;
    budget = safe(budget);
    const first = baseCost * Math.pow(growth, owned) * discount;
    if (budget < first || first <= 0) return 0;
    const ratio = (budget * (growth - 1)) / first + 1;
    const count = Math.floor(Math.log(ratio) / Math.log(growth));
    return Math.max(0, Math.min(count, 10000));
  }

  function formatTime(sec) {
    sec = Math.max(0, Math.floor(safe(sec)));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return `${h}h ${m.toString().padStart(2, '0')}m`;
    return `${m}m ${s.toString().padStart(2, '0')}s`;
  }

  return { safe, format, formatInt, bulkCost, maxAffordable, formatTime };
})();
