// VibeStock Full Exchange — 6 Real-Time Weather/Clock Stocks + Custom 4-Letter IPO + 5 Trading Modes + Aria Trust Fund Auto-Trader
window.VibeCode = window.VibeCode || {};

window.VibeCode.StockUI = (function () {
  const BASE_STOCKS = [
    { id: 'GOLD', sym: 'GOLD', icon: '🥇', nameVi: 'Vàng Trú Ẩn',        nameEn: 'Safe-Haven Gold',    base: 40,  min: 18, max: 180, vol: 0.07, color: '#facc15', kind: 'stock', tag: 'safe' },
    { id: 'LAND', sym: 'LAND', icon: '🏢', nameVi: 'BĐS Cổ Tức Cao',     nameEn: 'Prime REIT Land',    base: 55,  min: 22, max: 220, vol: 0.08, color: '#3fb950', kind: 'stock', tag: 'div'  },
    { id: 'CAFE', sym: 'CAFE', icon: '☕', nameVi: 'Cà Phê & Trà Sữa',   nameEn: 'Coffee & Boba Co',   base: 18,  min: 6,  max: 110, vol: 0.11, color: '#fb923c', kind: 'stock', tag: 'cafe' },
    { id: 'AERO', sym: 'AERO', icon: '✈️', nameVi: 'Hàng Không & Du Lịch', nameEn: 'Aero & Travel',    base: 32,  min: 10, max: 170, vol: 0.13, color: '#38bdf8', kind: 'stock', tag: 'aero' },
    { id: 'EVX',  sym: 'EVX',  icon: '⚡', nameVi: 'Xe Điện Thông Minh', nameEn: 'EVX Mobility',       base: 68,  min: 24, max: 320, vol: 0.15, color: '#a855f7', kind: 'stock', tag: 'ev'   },
    { id: 'MARS', sym: 'MARS', icon: '🚀', nameVi: 'Tên Lửa Vũ Trụ',     nameEn: 'Mars Aerospace',     base: 120, min: 40, max: 620, vol: 0.19, color: '#ec4899', kind: 'stock', tag: 'mars' }
  ];

  const CRYPTOS = [
    { id: 'VIBE', sym: 'VIBE', icon: '🟣', nameVi: 'VibeCoin (Meme Hệ)', nameEn: 'VibeCoin (Core Meme)', base: 14, min: 2,  max: 240, vol: 0.24, color: '#c084fc', kind: 'crypto' },
    { id: 'BUGX', sym: 'BUGX', icon: '🐛', nameVi: 'BugCoin (Siêu Sóng)', nameEn: 'BugCoin (Hyper Meme)', base: 6,  min: 1,  max: 150, vol: 0.30, color: '#f85149', kind: 'crypto' },
    { id: 'QTUM', sym: 'QTUM', icon: '🌌', nameVi: 'QuantumToken (AI)',  nameEn: 'QuantumToken (AI)',    base: 85, min: 15, max: 900, vol: 0.22, color: '#22d3ee', kind: 'crypto' }
  ];

  const BONDS = [
    { id: 'gov',  icon: '🏛️', cost: 25,  payout: 1,  nameVi: 'Trái Phiếu Kho Bạc',     nameEn: 'Treasury Gov Bond',   descVi: 'An toàn tuyệt đối • +1₡ mỗi 30s',       descEn: 'Ultra-safe • +1₡ every 30s' },
    { id: 'reit', icon: '🏢', cost: 100, payout: 5,  nameVi: 'Trái Phiếu BĐS LAND',    nameEn: 'LAND REIT Bond',      descVi: 'Lợi suất cao • +5₡ mỗi 30s',            descEn: 'High yield • +5₡ every 30s' },
    { id: 'ai',   icon: '🌌', cost: 350, payout: 20, nameVi: 'Trái Phiếu AI Kỳ Lân',   nameEn: 'AI Unicorn Bond',     descVi: 'Dòng tiền siêu cấp • +20₡ mỗi 30s',     descEn: 'Elite cashflow • +20₡ every 30s' }
  ];

  const VC_STARTUPS = [
    { id: 'ai_pho',    icon: '🍜', cost: 20,  dur: 45, nameVi: 'AI Nấu Phở Toàn Cầu',     nameEn: 'Global AI Pho Chain',    descVi: 'Tự động hầm nước dùng chuẩn vị bằng Deep Learning', descEn: 'Deep-Learning broth optimization worldwide' },
    { id: 'sky_taxi',  icon: '🚁', cost: 50,  dur: 60, nameVi: 'Taxi Bay Đô Thị',         nameEn: 'Urban SkyTaxi eVTOL',    descVi: 'Né kẹt xe giờ tan tầm bằng đội drone tự lái',       descEn: 'Autonomous passenger drones beating rush hour' },
    { id: 'q_battery', icon: '🔋', cost: 120, dur: 75, nameVi: 'Pin Lượng Tử 100 Năm',    nameEn: '100-Yr Quantum Battery', descVi: 'Sạc 1 lần dùng cho cả đời điện thoại & xe điện',   descEn: 'Single lifetime charge for EVs & phones' },
    { id: 'mars_farm', icon: '🪐', cost: 250, dur: 90, nameVi: 'Nông Trại Sao Hỏa',       nameEn: 'Mars Hydroponic Farms',  descVi: 'Cung cấp rau sạch & cà phê cho phi hành đoàn',      descEn: 'Fresh greens & coffee for Mars colonists' }
  ];

  const NEWS_EVENTS = [
    { target: 'GOLD', drift: 0.18,  mode: 'bull',  vi: '🥇 Biến động vĩ mô — Dòng tiền đổ vào vàng trú ẩn $GOLD!', en: '🥇 Macro jitters — Safe-haven rush into $GOLD!' },
    { target: 'LAND', drift: 0.16,  mode: 'bull',  vi: '🏢 Khu đô thị công nghệ mở bán — $LAND tăng giá & cổ tức!', en: '🏢 New Tech City launches — $LAND rallies!' },
    { target: 'CAFE', drift: 0.22,  mode: 'bull',  vi: '☕ Mùa mưa + dân Dev tăng ca — $CAFE cháy hàng trà sữa & espresso!', en: '☕ Rainy crunch week — $CAFE coffee & boba sales surge!' },
    { target: 'AERO', drift: 0.22,  mode: 'bull',  vi: '✈️ Trời quang mây tạnh, mùa du lịch bùng nổ — $AERO cất cánh!', en: '✈️ Clear skies & travel boom — $AERO taking off!' },
    { target: 'EVX',  drift: 0.24,  mode: 'bull',  vi: '⚡ Chính phủ trợ giá xe điện tự lái — $EVX tăng trần!', en: '⚡ Autonomous EV subsidies approved — $EVX surging!' },
    { target: 'MARS', drift: 0.28,  mode: 'bull',  vi: '🚀 Phóng tên lửa tái sử dụng thành công rực rỡ — $MARS bay vút!', en: '🚀 Reusable rocket lands flawlessly — $MARS skyrockets!' },
    { target: 'MARS', drift: -0.22, mode: 'crash', vi: '💥 Trì hoãn lịch phóng tên lửa vì gió lớn — $MARS giảm giá gom đáy!', en: '💥 Launch scrubbed due to wind — $MARS dip opportunity!' },
    { target: 'VIBE', drift: 0.55,  mode: 'moon',  vi: '🚀 TO THE MOON! $VIBE viral toàn cầu +55% sóng thần!', en: '🚀 TO THE MOON! $VIBE goes viral worldwide!' },
    { target: 'BUGX', drift: 0.65,  mode: 'moon',  vi: '🚀 TO THE MOON! Cá voi gom mạnh meme $BUGX dựng cột xanh!', en: '🚀 TO THE MOON! Whales pumping $BUGX vertically!' },
    { target: 'BUGX', drift: -0.45, mode: 'dump',  vi: '📉 DUMP MẠNH! Cá mập xả $BUGX — cơ hội bắt đáy siêu liều!', en: '📉 WHALE DUMP! $BUGX crashes — high-risk dip!' },
    { target: 'QTUM', drift: 0.48,  mode: 'moon',  vi: '🌌 TO THE MOON! Nâng cấp mainnet AI — $QTUM phá đỉnh!', en: '🌌 TO THE MOON! AI Mainnet upgrade sends $QTUM soaring!' },
    { target: 'ALL_STOCK', drift: -0.16, mode: 'crash', vi: '📉 Sóng điều chỉnh toàn sàn — $GOLD trú ẩn xanh ngược dòng!', en: '📉 Market pullback — Safe-haven $GOLD climbs while stocks dip!' }
  ];

  const market = {};
  let activeSubMode = 'stocks'; // 'stocks' | 'bonds' | 'crypto' | 'leverage' | 'vc'
  let levAssetId = 'CAFE';
  let levSide = 'long';         // 'long' | 'short'
  let levMult = 2;              // 2 | 5
  let levMargin = 25;
  let activeNews = null;
  let newsTimer = 0;
  let tickAcc = 0;
  let divAcc = 0;
  let ariaTradeAcc = 0;

  function S() { return window.VibeCode.State.data; }
  function BN() { return window.VibeCode.BigNum; }
  function Views() { return window.VibeCode.Views; }
  function isEn() { return S().lang === 'en'; }

  function ensureStockState() {
    const s = S();
    if (!s.stocks || typeof s.stocks !== 'object') {
      s.stocks = {};
    }
    const st = s.stocks;
    if (!st.holdings || typeof st.holdings !== 'object') st.holdings = {};
    if (!st.cryptoHoldings || typeof st.cryptoHoldings !== 'object') st.cryptoHoldings = {};
    if (!st.bonds || typeof st.bonds !== 'object') st.bonds = { gov: 0, reit: 0, ai: 0 };
    if (!Array.isArray(st.positions)) st.positions = [];
    if (!Array.isArray(st.vcDeals)) st.vcDeals = [];
    if (!st.ariaHoldings || typeof st.ariaHoldings !== 'object') st.ariaHoldings = {};
    if (!Array.isArray(st.ariaLogs)) st.ariaLogs = [];
    if (typeof st.ariaFund !== 'number') st.ariaFund = 0;
    if (typeof st.ariaAutoTrade !== 'boolean') st.ariaAutoTrade = false;
    if (typeof st.realizedProfit !== 'number') st.realizedProfit = 0;
    if (typeof st.tradesCount !== 'number') st.tradesCount = 0;
    if (typeof st.dividendsEarned !== 'number') st.dividendsEarned = 0;
    return st;
  }

  function getStockAssets() {
    const st = ensureStockState();
    const list = BASE_STOCKS.slice();
    if (st.ipoTicker && st.ipoTicker.sym) {
      list.push({
        id: st.ipoTicker.sym,
        sym: st.ipoTicker.sym,
        icon: '👑',
        nameVi: `${st.ipoTicker.name || S().playerName || 'Empire'} (IPO Của Bạn)`,
        nameEn: `${st.ipoTicker.name || S().playerName || 'Empire'} (Your IPO)`,
        base: 30,
        min: 10,
        max: 450,
        vol: 0.14,
        color: '#fde047',
        kind: 'stock',
        tag: 'ipo'
      });
    }
    return list;
  }

  function getAllTradeAssets() {
    return getStockAssets().concat(CRYPTOS);
  }

  function getAssetById(id) {
    return getAllTradeAssets().find(a => a.id === id) || null;
  }

  function clampPrice(a, val) {
    const clamped = Math.max(a.min, Math.min(a.max, val));
    return Math.round(clamped * 10) / 10;
  }

  function ensureAssetMarket(a) {
    if (!market[a.id]) {
      const hist = [];
      let p = a.base;
      for (let i = 0; i < 20; i++) {
        const step = (Math.random() - 0.5) * a.vol * 0.6;
        p = clampPrice(a, p * (1 + step));
        hist.push(p);
      }
      market[a.id] = { price: p, prev: hist[hist.length - 2] || p, history: hist };
    }
    return market[a.id];
  }

  function initMarket() {
    getAllTradeAssets().forEach(ensureAssetMarket);
  }

  function getPrice(id) {
    const a = getAssetById(id);
    if (!a) return 10;
    return ensureAssetMarket(a).price;
  }

  // Real-Time Weather & Clock Sector Buff Detector
  function getEnvironmentBuffs() {
    const rt = window.VibeCode.Progression ? window.VibeCode.Progression.getRealTimeInfo() : null;
    const h = rt ? rt.hour : new Date().getHours();
    const wId = (rt && rt.weather && rt.weather.id) || 'clear';
    const isMorning = h >= 5 && h < 12;
    const isDay = h >= 6 && h < 18;
    const isRain = wId === 'rain';
    const isSunny = wId === 'clear' && isDay;
    const isCrash = !!(activeNews && (activeNews.mode === 'crash' || activeNews.mode === 'dump'));
    return {
      hour: h,
      weatherId: wId,
      weatherIcon: (rt && rt.weather && rt.weather.icon) || '☀️',
      clock: (rt && rt.clock) || '12:00:00',
      cafeBuff: isMorning || isRain,
      cafeReasonVi: isRain ? '🌧️ Mưa +Buff' : (isMorning ? '🌅 Sáng +Buff' : ''),
      cafeReasonEn: isRain ? '🌧️ Rain +Buff' : (isMorning ? '🌅 Morning +Buff' : ''),
      aeroBuff: isSunny,
      aeroReasonVi: isSunny ? '☀️ Nắng đẹp +Buff' : '',
      aeroReasonEn: isSunny ? '☀️ Sunny +Buff' : '',
      goldBuff: isCrash,
      goldReasonVi: isCrash ? '🛡️ Trú ẩn +Buff' : '',
      goldReasonEn: isCrash ? '🛡️ Safe-Haven +' : ''
    };
  }

  function getPortfolioValue() {
    initMarket();
    const st = ensureStockState();
    let total = st.ariaFund || 0;
    getStockAssets().forEach(a => {
      const h = st.holdings[a.id];
      if (h && h.qty > 0) total += h.qty * getPrice(a.id);
    });
    CRYPTOS.forEach(c => {
      const h = st.cryptoHoldings[c.id];
      if (h && h.qty > 0) total += h.qty * getPrice(c.id);
    });
    BONDS.forEach(b => {
      const cnt = (st.bonds && st.bonds[b.id]) || 0;
      total += cnt * b.cost;
    });
    Object.keys(st.ariaHoldings || {}).forEach(id => {
      const ah = st.ariaHoldings[id];
      if (ah && ah.qty > 0) total += ah.qty * getPrice(id);
    });
    (st.positions || []).forEach(pos => {
      total += Math.max(0, pos.margin + calcPositionPnl(pos));
    });
    return total;
  }

  // Shareholder Passive Buff: +2% Global Output per 100₡ Portfolio Value (capped at +150%)
  function getPortfolioGlobalMult() {
    const val = getPortfolioValue();
    const bonus = Math.min(1.50, Math.floor(val / 100) * 0.02);
    return 1 + bonus;
  }

  function getDividendPer30s() {
    const st = ensureStockState();
    let total = 0;
    BONDS.forEach(b => {
      total += ((st.bonds && st.bonds[b.id]) || 0) * b.payout;
    });
    // LAND stock pays double dividend (2% per 30s), other stocks pay 1% per 30s when >= 50₡ value
    const landH = st.holdings.LAND;
    if (landH && landH.qty > 0) {
      total += Math.max(1, Math.floor(landH.qty * getPrice('LAND') * 0.02));
    }
    let otherVal = 0;
    getStockAssets().forEach(a => {
      if (a.id === 'LAND') return;
      const h = st.holdings[a.id];
      if (h && h.qty > 0) otherVal += h.qty * getPrice(a.id);
    });
    if (otherVal >= 50) total += Math.max(1, Math.floor(otherVal * 0.01));
    return total;
  }

  function calcPositionPnl(pos) {
    const cur = getPrice(pos.assetId);
    if (!pos.entry || pos.entry <= 0) return 0;
    const pctChange = (cur - pos.entry) / pos.entry;
    const signed = pos.side === 'long' ? pctChange : -pctChange;
    return Math.round(pos.margin * pos.lev * signed * 10) / 10;
  }

  // --- SPOT TRADING (STOCKS & CRYPTO) ---
  function buySpot(id, countMode) {
    initMarket();
    const s = S();
    const st = ensureStockState();
    const a = getAssetById(id);
    if (!a) return false;
    const price = getPrice(id);
    const maxCan = Math.floor((s.commits || 0) / price);
    const qty = countMode === 'max' ? maxCan : Math.min(maxCan, Number(countMode) || 1);
    if (qty <= 0) return false;

    const cost = Math.ceil(qty * price);
    if (s.commits < cost) return false;
    s.commits -= cost;

    const book = a.kind === 'crypto' ? st.cryptoHoldings : st.holdings;
    const cur = book[id] || { qty: 0, avg: 0 };
    const newQty = cur.qty + qty;
    const newAvg = ((cur.qty * cur.avg) + (qty * price)) / newQty;
    book[id] = { qty: newQty, avg: Math.round(newAvg * 10) / 10 };
    st.tradesCount += 1;

    window.VibeCode.Storage.save();
    if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
    Views().showToast(isEn()
      ? `📈 Bought ${qty} $${a.sym} @ ${price}₡ (-${cost}₡)`
      : `📈 Đã mua ${qty} $${a.sym} giá ${price}₡ (-${cost}₡)`);
    Views().updateHudOnly();
    refreshIfVisible();
    return true;
  }

  function sellSpot(id, countMode) {
    initMarket();
    const s = S();
    const st = ensureStockState();
    const a = getAssetById(id);
    if (!a) return false;
    const book = a.kind === 'crypto' ? st.cryptoHoldings : st.holdings;
    const cur = book[id];
    if (!cur || cur.qty <= 0) return false;

    const qty = countMode === 'all' ? cur.qty : Math.min(cur.qty, Number(countMode) || 1);
    if (qty <= 0) return false;
    const price = getPrice(id);
    const proceeds = Math.floor(qty * price);
    const pnl = Math.round((price - cur.avg) * qty);
    s.commits += proceeds;
    st.realizedProfit += pnl;
    st.tradesCount += 1;

    cur.qty -= qty;
    if (cur.qty <= 0) delete book[id];

    window.VibeCode.Storage.save();
    if (window.VibeCode.Audio) {
      if (pnl > 0) window.VibeCode.Audio.mergeFanfare();
      else window.VibeCode.Audio.keyClick(false);
    }
    const tag = pnl >= 0 ? `+${pnl}₡` : `${pnl}₡`;
    Views().showToast(isEn()
      ? `💰 Sold ${qty} $${a.sym} for +${proceeds}₡ (P&L ${tag})`
      : `💰 Bán ${qty} $${a.sym} thu +${proceeds}₡ (Lời/Lỗ ${tag})`);
    Views().updateHudOnly();
    refreshIfVisible();
    return true;
  }

  // --- BONDS ---
  function buyBond(bondId) {
    const s = S();
    const st = ensureStockState();
    const b = BONDS.find(x => x.id === bondId);
    if (!b || s.commits < b.cost) return false;
    s.commits -= b.cost;
    st.bonds[bondId] = (st.bonds[bondId] || 0) + 1;
    st.tradesCount += 1;
    window.VibeCode.Storage.save();
    if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
    Views().showToast(isEn()
      ? `🏦 Bought ${b.nameEn} (+${b.payout}₡/30s)!`
      : `🏦 Đã mua ${b.nameVi} (+${b.payout}₡/30s)!`);
    Views().updateHudOnly();
    refreshIfVisible();
    return true;
  }

  function redeemBond(bondId) {
    const s = S();
    const st = ensureStockState();
    const b = BONDS.find(x => x.id === bondId);
    if (!b || (st.bonds[bondId] || 0) <= 0) return false;
    st.bonds[bondId] -= 1;
    s.commits += b.cost;
    window.VibeCode.Storage.save();
    if (window.VibeCode.Audio) window.VibeCode.Audio.keyClick(true);
    Views().showToast(isEn()
      ? `🏦 Redeemed 1 ${b.nameEn} (+${b.cost}₡)`
      : `🏦 Tất toán 1 ${b.nameVi} (+${b.cost}₡)`);
    Views().updateHudOnly();
    refreshIfVisible();
    return true;
  }

  // --- LONG / SHORT LEVERAGE (x2 / x5 with AUTO SL / TP) ---
  function openLeverage(assetId, side, lev, margin) {
    initMarket();
    const s = S();
    const st = ensureStockState();
    if (st.positions.length >= 4) {
      Views().showToast(isEn() ? '⚠️ Max 4 open leverage positions!' : '⚠️ Tối đa 4 lệnh Long/Short mở cùng lúc!');
      return false;
    }
    const a = getAssetById(assetId);
    const m = Math.floor(Number(margin) || 0);
    if (!a || m < 5 || s.commits < m) return false;

    const entry = getPrice(assetId);
    const slPct = -0.40; // Auto Stop-Loss at -40% margin
    const tpPct = lev >= 5 ? 1.00 : 0.60; // Auto Take-Profit at +60% (x2) or +100% (x5)
    s.commits -= m;
    st.positions.push({
      uid: 'pos_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      assetId,
      side,
      lev,
      margin: m,
      entry,
      slPct,
      tpPct
    });
    st.tradesCount += 1;
    window.VibeCode.Storage.save();
    if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
    Views().showToast(isEn()
      ? `⚡ Opened ${side.toUpperCase()} x${lev} $${a.sym} (${m}₡ @ ${entry}₡)`
      : `⚡ Đã mở lệnh ${side === 'long' ? 'LONG' : 'SHORT'} x${lev} $${a.sym} (${m}₡ @ ${entry}₡)`);
    Views().updateHudOnly();
    refreshIfVisible();
    return true;
  }

  function closeLeverage(uid, reasonTag) {
    const s = S();
    const st = ensureStockState();
    const idx = st.positions.findIndex(p => p.uid === uid);
    if (idx < 0) return false;
    const pos = st.positions[idx];
    const pnl = Math.round(calcPositionPnl(pos));
    const payout = Math.max(0, Math.floor(pos.margin + pnl));
    s.commits += payout;
    st.realizedProfit += pnl;
    st.positions.splice(idx, 1);

    window.VibeCode.Storage.save();
    if (window.VibeCode.Audio) {
      if (pnl >= 0) window.VibeCode.Audio.mergeFanfare();
      else window.VibeCode.Audio.errorBuzz();
    }
    const label = reasonTag || (isEn() ? 'Closed' : 'Đã đóng');
    const pnlTxt = pnl >= 0 ? `+${pnl}₡` : `${pnl}₡`;
    Views().showToast(`⚡ ${label} ${pos.side.toUpperCase()} x${pos.lev} $${pos.assetId}: ${pnlTxt}`);
    if (window.VibeCode.Logs) {
      window.VibeCode.Logs.appendLine(pnl >= 0 ? 'TRACE' : 'WARN', `⚡ [VIBESTOCK] ${label} ${pos.side.toUpperCase()} x${pos.lev} $${pos.assetId} → P&L ${pnlTxt}`, false);
    }
    Views().updateHudOnly();
    refreshIfVisible();
    return true;
  }

  // --- STARTUP VC UNICORN & CUSTOM 4-LETTER IPO BELL ---
  function ringIpoBell(rawSym) {
    const s = S();
    const st = ensureStockState();
    if (st.ipoTicker && st.ipoTicker.sym) return false;
    const clean = String(rawSym || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    if (clean.length !== 4) {
      Views().showToast(isEn() ? '⚠️ Enter exactly 4 letters (A-Z)!' : '⚠️ Vui lòng nhập đúng 4 chữ cái (A-Z)!');
      return false;
    }
    if (getAllTradeAssets().some(a => a.id === clean)) {
      Views().showToast(isEn() ? '⚠️ Ticker already exists on exchange!' : '⚠️ Mã này đã tồn tại trên sàn rồi!');
      return false;
    }
    const ipoCost = 50;
    if (s.commits < ipoCost) {
      Views().showToast(isEn() ? `⚠️ Need ${ipoCost}₡ to ring the IPO Bell!` : `⚠️ Cần ${ipoCost}₡ phí niêm yết để Rung Chuông IPO!`);
      return false;
    }
    s.commits -= ipoCost;
    st.ipoTicker = { sym: clean, name: s.playerName || 'VibeCode', listedAt: Date.now() };
    initMarket();
    const startP = getPrice(clean);
    st.holdings[clean] = { qty: 10, avg: startP }; // 10 Founder IPO Shares!
    st.tradesCount += 1;
    window.VibeCode.Storage.save();
    if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
    if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerCelebrate();
    Views().showToast(isEn()
      ? `🔔 IPO BELL RUNG! $${clean} listed + 10 Founder Shares!`
      : `🔔 RUNG CHUÔNG IPO THÀNH CÔNG! Niêm yết $${clean} + tặng 10 cổ phiếu Sáng lập!`);
    if (window.VibeCode.Logs) {
      window.VibeCode.Logs.appendLine('TRACE', `🔔 [IPO] $${clean} officially listed on VibeStock Exchange!`, false);
    }
    Views().updateHudOnly();
    refreshIfVisible();
    return true;
  }

  function investVc(startupId) {
    const s = S();
    const st = ensureStockState();
    const vc = VC_STARTUPS.find(x => x.id === startupId);
    if (!vc || s.commits < vc.cost) return false;
    if (st.vcDeals.some(d => d.id === startupId)) return false;

    s.commits -= vc.cost;
    st.vcDeals.push({ id: startupId, cost: vc.cost, timeLeft: vc.dur, dur: vc.dur });
    st.tradesCount += 1;
    window.VibeCode.Storage.save();
    if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
    Views().showToast(isEn()
      ? `🦄 Invested ${vc.cost}₡ in ${vc.nameEn} (${vc.dur}s to Exit)!`
      : `🦄 Đã rót vốn ${vc.cost}₡ vào ${vc.nameVi} (chờ ${vc.dur}s IPO)!`);
    Views().updateHudOnly();
    refreshIfVisible();
    return true;
  }

  function resolveVcDeal(deal) {
    const s = S();
    const st = ensureStockState();
    const vc = VC_STARTUPS.find(x => x.id === deal.id) || { nameVi: deal.id, nameEn: deal.id, icon: '🦄' };
    const roll = Math.random();
    let mult = 1.8;
    let outcomeVi = '🤝 M&A Big Tech';
    let outcomeEn = '🤝 Big Tech M&A';
    if (roll < 0.38) {
      mult = +(3.0 + Math.random() * 2.5).toFixed(1); // 3.0x - 5.5x Unicorn IPO!
      outcomeVi = '🦄 KỲ LÂN IPO BÙNG NỔ';
      outcomeEn = '🦄 UNICORN IPO JACKPOT';
    } else if (roll > 0.78) {
      mult = 0.45;
      outcomeVi = '🔄 Pivot (hoàn 45%)';
      outcomeEn = '🔄 Pivot (45% refund)';
    }
    const payout = Math.max(1, Math.floor(deal.cost * mult));
    const pnl = payout - deal.cost;
    s.commits += payout;
    st.realizedProfit += pnl;
    if (window.VibeCode.Audio) {
      if (pnl >= 0) window.VibeCode.Audio.mergeFanfare();
      else window.VibeCode.Audio.keyClick(false);
    }
    const msg = isEn()
      ? `${vc.icon} ${vc.nameEn}: ${outcomeEn} (x${mult}) → +${payout}₡!`
      : `${vc.icon} ${vc.nameVi}: ${outcomeVi} (x${mult}) → +${payout}₡!`;
    Views().showToast(msg);
    if (window.VibeCode.Logs) window.VibeCode.Logs.appendLine('TRACE', `[VC] ${msg}`, false);
    Views().updateHudOnly();
  }

  // --- ARIA TRUST FUND (AUTO-TRADER: AUTO BUY DIP & TAKE PROFIT >= +25%) ---
  function depositAriaFund(amount) {
    const s = S();
    const st = ensureStockState();
    const amt = Math.min(s.commits || 0, Math.floor(amount));
    if (amt <= 0) return false;
    s.commits -= amt;
    st.ariaFund += amt;
    window.VibeCode.Storage.save();
    if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
    Views().showToast(isEn() ? `🤖 Deposited ${amt}₡ into Aria Trust Fund!` : `🤖 Đã nạp ${amt}₡ vào Quỹ Ủy Thác Aria!`);
    Views().updateHudOnly();
    refreshIfVisible();
    return true;
  }

  function withdrawAriaFund() {
    const s = S();
    const st = ensureStockState();
    // Liquidate Aria's open trust holdings at current price + cash fund
    let total = Math.floor(st.ariaFund || 0);
    Object.keys(st.ariaHoldings || {}).forEach(id => {
      const h = st.ariaHoldings[id];
      if (h && h.qty > 0) {
        const cur = getPrice(id);
        const proceeds = Math.floor(h.qty * cur);
        st.realizedProfit += Math.round((cur - h.avg) * h.qty);
        total += proceeds;
      }
    });
    if (total <= 0) return false;
    st.ariaFund = 0;
    st.ariaHoldings = {};
    s.commits += total;
    window.VibeCode.Storage.save();
    if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
    Views().showToast(isEn() ? `💰 Withdrew ${total}₡ from Aria Trust Fund!` : `💰 Đã rút toàn bộ ${total}₡ từ Quỹ Ủy Thác Aria!`);
    Views().updateHudOnly();
    refreshIfVisible();
    return true;
  }

  function pushAriaLog(vi, en) {
    const st = ensureStockState();
    st.ariaLogs.unshift({ vi, en, ts: Date.now() });
    if (st.ariaLogs.length > 4) st.ariaLogs.length = 4;
  }

  function runAriaAutoTrader() {
    const st = ensureStockState();
    if (!st.ariaAutoTrade) return;
    initMarket();
    const assets = getAllTradeAssets();

    // 1. Auto Take-Profit when any Aria holding is >= +25%
    let sold = false;
    Object.keys(st.ariaHoldings).forEach(id => {
      const h = st.ariaHoldings[id];
      if (!h || h.qty <= 0 || !h.avg) return;
      const cur = getPrice(id);
      const gainPct = ((cur - h.avg) / h.avg) * 100;
      if (gainPct >= 25) {
        const proceeds = Math.floor(h.qty * cur);
        const pnl = Math.round((cur - h.avg) * h.qty);
        st.ariaFund += proceeds;
        st.realizedProfit += pnl;
        st.tradesCount += 1;
        delete st.ariaHoldings[id];
        sold = true;
        pushAriaLog(
          `💰 Chốt lời $${id} (+${gainPct.toFixed(0)}%) thu +${proceeds}₡ (lãi +${pnl}₡)`,
          `💰 Took profit on $${id} (+${gainPct.toFixed(0)}%) → +${proceeds}₡ (+${pnl}₡)`
        );
      }
    });

    // 2. Auto Buy-the-Dip when Aria has cash in Trust Fund
    if (st.ariaFund >= 10) {
      let bestDip = null;
      assets.forEach(a => {
        const cur = getPrice(a.id);
        const ratio = cur / a.base;
        if (ratio <= 0.88 && cur <= st.ariaFund && (!bestDip || ratio < bestDip.ratio)) {
          bestDip = { a, cur, ratio };
        }
      });
      if (bestDip) {
        const budget = Math.max(bestDip.cur, Math.floor(st.ariaFund * 0.45));
        const qty = Math.floor(budget / bestDip.cur);
        if (qty > 0) {
          const cost = Math.ceil(qty * bestDip.cur);
          if (st.ariaFund >= cost) {
            st.ariaFund -= cost;
            const prev = st.ariaHoldings[bestDip.a.id] || { qty: 0, avg: 0 };
            const nq = prev.qty + qty;
            const na = ((prev.qty * prev.avg) + (qty * bestDip.cur)) / nq;
            st.ariaHoldings[bestDip.a.id] = { qty: nq, avg: Math.round(na * 10) / 10 };
            st.tradesCount += 1;
            const disc = Math.round((1 - bestDip.ratio) * 100);
            pushAriaLog(
              `📉 Bắt đáy ${qty} $${bestDip.a.sym} @ ${bestDip.cur}₡ (-${disc}%)`,
              `📉 Bought dip: ${qty} $${bestDip.a.sym} @ ${bestDip.cur}₡ (-${disc}%)`
            );
            sold = true;
          }
        }
      }
    }

    if (sold) window.VibeCode.Storage.save();
  }

  // --- ARIA MARKET RADAR & CHAT TIP ---
  function getAriaTip() {
    initMarket();
    const st = ensureStockState();
    const en = isEn();
    const aName = (S().assistant && S().assistant.name) || 'Aria';
    const env = getEnvironmentBuffs();

    // Check unrealized >= +25% first
    let hotSell = null;
    getAllTradeAssets().forEach(a => {
      const book = a.kind === 'crypto' ? st.cryptoHoldings : st.holdings;
      const h = book[a.id];
      if (h && h.qty > 0 && h.avg > 0) {
        const cur = getPrice(a.id);
        const pct = ((cur - h.avg) / h.avg) * 100;
        if (pct >= 25 && (!hotSell || pct > hotSell.pct)) hotSell = { a, pct };
      }
    });
    if (hotSell) {
      return en
        ? `👩‍💼 ${aName}: "💰 $${hotSell.a.sym} is +${hotSell.pct.toFixed(0)}% in profit! Consider taking profits in Merge → VibeStock!"`
        : `👩‍💼 ${aName}: "💰 Mã $${hotSell.a.sym} của Sếp đang lãi +${hotSell.pct.toFixed(0)}% rồi đó — qua Merge → VibeStock chốt lời cực đẹp!"`;
    }

    // Check biggest dip across Stocks & Crypto
    let bestDip = null;
    getAllTradeAssets().forEach(a => {
      const cur = getPrice(a.id);
      const ratio = cur / a.base;
      if (!bestDip || ratio < bestDip.ratio) bestDip = { a, cur, ratio };
    });

    const envHint = env.cafeBuff
      ? (en ? '$CAFE has a real-time Morning/Rain buff ☕' : '$CAFE đang ăn buff Sáng/Trời Mưa ☕')
      : (env.aeroBuff
        ? (en ? '$AERO has a Sunny Skies buff ✈️' : '$AERO đang ăn buff Trời Nắng đẹp ✈️')
        : (env.goldBuff
          ? (en ? '$GOLD safe-haven shield is active 🥇' : '$GOLD đang hút dòng tiền trú ẩn 🥇')
          : (en ? '$LAND + Bonds pay passive ₡ every 30s 🏦' : '$LAND + Trái phiếu trả cổ tức ₡ đều mỗi 30s 🏦')));

    if (bestDip && bestDip.ratio <= 0.90) {
      const disc = Math.round((1 - bestDip.ratio) * 100);
      return en
        ? `👩‍💼 ${aName}: "📉 Dip Alert! $${bestDip.a.sym} is -${disc}% below avg (${bestDip.cur}₡). Also ${envHint}!"`
        : `👩‍💼 ${aName}: "📉 Phím kèo bắt đáy! $${bestDip.a.sym} đang giảm -${disc}% (${bestDip.cur}₡). Ngoài ra ${envHint}!"`;
    }
    return en
      ? `👩‍💼 ${aName}: "📈 Market Radar (${env.clock}): ${envHint}. Open Merge → VibeStock or fund my Auto-Trader!"`
      : `👩‍💼 ${aName}: "📈 Radar thị trường (${env.clock}): ${envHint}. Vào Merge → VibeStock giao dịch hoặc nạp Quỹ Ủy Thác cho em tự trade nhé!"`;
  }

  // --- MARKET LOOP TICK ---
  function stepMarketPrices() {
    initMarket();
    const s = S();
    const st = ensureStockState();
    const env = getEnvironmentBuffs();
    const ipoBoost = Math.min(0.08, ((s.mergesCount || 0) * 0.01) + ((s.techDebt || 0) <= 25 ? 0.025 : 0));

    getAllTradeAssets().forEach(a => {
      const m = ensureAssetMarket(a);
      m.prev = m.price;
      const meanPull = ((a.base - m.price) / a.base) * 0.08;
      const rand = (Math.random() - 0.5) * 2 * a.vol;
      let bias = 0;

      // Real-time Weather & Clock Buffs
      if (a.tag === 'cafe' && env.cafeBuff) bias += 0.035;
      if (a.tag === 'aero' && env.aeroBuff) bias += 0.035;
      if (a.tag === 'safe' && env.goldBuff) bias += 0.05;
      if (a.tag === 'ipo') bias += ipoBoost;

      // Active News Event Drift
      if (activeNews) {
        if (activeNews.target === a.id) bias += activeNews.drift * 0.45;
        else if (activeNews.target === 'ALL_STOCK' && a.kind === 'stock') {
          bias += (a.tag === 'safe' ? 0.09 : activeNews.drift * 0.45);
        }
      }

      m.price = clampPrice(a, m.price * (1 + meanPull + rand + bias));
      m.history.push(m.price);
      if (m.history.length > 20) m.history.shift();
    });

    // Check Automatic Stop-Loss & Take-Profit on Open Long/Short Positions
    for (let i = st.positions.length - 1; i >= 0; i--) {
      const pos = st.positions[i];
      const pnl = calcPositionPnl(pos);
      const ratio = pnl / Math.max(1, pos.margin);
      if (ratio <= pos.slPct) {
        closeLeverage(pos.uid, '🛑 Auto Stop-Loss');
      } else if (ratio >= pos.tpPct) {
        closeLeverage(pos.uid, '🎯 Auto Take-Profit');
      }
    }

    // Update top HUD button indicator
    const btn = document.getElementById('btnStock');
    if (btn) {
      btn.classList.toggle('stock-bull', !!(activeNews && (activeNews.mode === 'bull' || activeNews.mode === 'moon')));
      btn.classList.toggle('stock-crash', !!(activeNews && (activeNews.mode === 'crash' || activeNews.mode === 'dump')));
    }

    refreshIfVisible();
  }

  function tick(dt) {
    initMarket();
    const st = ensureStockState();

    if (newsTimer > 0) {
      newsTimer = Math.max(0, newsTimer - dt);
      if (newsTimer === 0) activeNews = null;
    }

    // Countdown Startup VC Unicorn Deals
    let vcChanged = false;
    for (let i = st.vcDeals.length - 1; i >= 0; i--) {
      st.vcDeals[i].timeLeft -= dt;
      if (st.vcDeals[i].timeLeft <= 0) {
        const done = st.vcDeals.splice(i, 1)[0];
        resolveVcDeal(done);
        vcChanged = true;
      }
    }
    if (vcChanged) {
      window.VibeCode.Storage.save();
      refreshIfVisible();
    }

    // Price updates every 3s
    tickAcc += dt;
    if (tickAcc >= 3.0) {
      tickAcc = 0;
      if (!activeNews && Math.random() < 0.16) {
        activeNews = NEWS_EVENTS[Math.floor(Math.random() * NEWS_EVENTS.length)];
        newsTimer = 18;
      }
      stepMarketPrices();
    }

    // Aria Trust Fund Auto-Trader every 6s
    ariaTradeAcc += dt;
    if (ariaTradeAcc >= 6.0) {
      ariaTradeAcc = 0;
      if (st.ariaAutoTrade) runAriaAutoTrader();
    }

    // Dividends & Bond Coupons every 30s
    divAcc += dt;
    if (divAcc >= 30) {
      divAcc = 0;
      const div = getDividendPer30s();
      if (div > 0) {
        S().commits += div;
        st.dividendsEarned += div;
        if (window.VibeCode.Logs) {
          window.VibeCode.Logs.appendLine('TRACE', `🏦 [VIBESTOCK] Bonds & Dividends paid: +${div}₡!`, false);
        }
        Views().updateHudOnly();
      }
    }
  }

  // --- SPARKLINE SVG (20 Candles) ---
  function buildSparklineSvg(history, up) {
    const w = 84, h = 26, pad = 2;
    const min = Math.min(...history);
    const max = Math.max(...history);
    const span = Math.max(0.1, max - min);
    const pts = history.map((v, i) => {
      const x = pad + (i / Math.max(1, history.length - 1)) * (w - pad * 2);
      const y = h - pad - ((v - min) / span) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    const stroke = up ? '#3fb950' : '#f85149';
    return `<svg class="stock-spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
      <polyline fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/>
    </svg>`;
  }

  // --- RENDER INLINE HTML FOR MERGE -> VIBESTOCK SUB-TAB ---
  function renderSpotCard(a, book, env, en, commits) {
    const m = ensureAssetMarket(a);
    const cur = m.price;
    const diffPct = m.prev > 0 ? ((cur - m.prev) / m.prev) * 100 : 0;
    const isUp = diffPct >= 0;
    const h = book[a.id] || { qty: 0, avg: 0 };
    const maxBuy = Math.floor(commits / cur);

    let envBadge = '';
    if (a.tag === 'cafe' && env.cafeBuff) envBadge = `<span class="stock-env-pill">${en ? env.cafeReasonEn : env.cafeReasonVi}</span>`;
    else if (a.tag === 'aero' && env.aeroBuff) envBadge = `<span class="stock-env-pill">${en ? env.aeroReasonEn : env.aeroReasonVi}</span>`;
    else if (a.tag === 'safe' && env.goldBuff) envBadge = `<span class="stock-env-pill gold">${en ? env.goldReasonEn : env.goldReasonVi}</span>`;
    else if (a.tag === 'div') envBadge = `<span class="stock-env-pill">🏦 2x ${en ? 'Div' : 'Cổ tức'}</span>`;
    else if (a.tag === 'ipo') envBadge = `<span class="stock-env-pill gold">👑 IPO</span>`;

    let holdHtml = '';
    if (h.qty > 0) {
      const unPnl = Math.round((cur - h.avg) * h.qty);
      const unPct = h.avg > 0 ? ((cur - h.avg) / h.avg) * 100 : 0;
      holdHtml = `<div class="stock-hold">
        <span>${en ? 'Owned' : 'Đang giữ'}: <strong>${h.qty}</strong> (${en ? 'Avg' : 'Vốn'} ${h.avg}₡)</span>
        <span style="color:${unPnl >= 0 ? 'var(--green)' : 'var(--red)'};font-weight:800">
          ${unPnl >= 0 ? '+' : ''}${unPnl}₡ (${unPct >= 0 ? '+' : ''}${unPct.toFixed(1)}%)
        </span>
      </div>`;
    }

    return `
      <div class="stock-card">
        <div class="stock-head">
          <div style="min-width:0;flex:1">
            <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap">
              <strong style="color:${a.color}">${a.icon} $${a.sym}</strong>
              ${envBadge}
            </div>
            <div class="stock-sub">${en ? a.nameEn : a.nameVi}</div>
          </div>
          ${buildSparklineSvg(m.history, isUp)}
          <div class="stock-price-col">
            <strong>${cur.toFixed(1)}₡</strong>
            <span class="${isUp ? 'up' : 'dn'}">${isUp ? '▲' : '▼'} ${Math.abs(diffPct).toFixed(1)}%</span>
          </div>
        </div>
        ${holdHtml}
        <div class="stock-actions">
          <button class="st-btn buy" data-st-buy="${a.id}" data-qty="1" ${maxBuy < 1 ? 'disabled' : ''}>${en ? 'Buy 1' : 'Mua 1'}</button>
          <button class="st-btn buy" data-st-buy="${a.id}" data-qty="5" ${maxBuy < 5 ? 'disabled' : ''}>x5</button>
          <button class="st-btn buy" data-st-buy="${a.id}" data-qty="max" ${maxBuy < 1 ? 'disabled' : ''}>Max (${maxBuy})</button>
          <button class="st-btn sell" data-st-sell="${a.id}" data-qty="1" ${h.qty < 1 ? 'disabled' : ''}>${en ? 'Sell 1' : 'Bán 1'}</button>
          <button class="st-btn sell" data-st-sell="${a.id}" data-qty="all" ${h.qty < 1 ? 'disabled' : ''}>${en ? 'All' : 'Hết'}</button>
        </div>
      </div>
    `;
  }

  function renderHtml() {
    initMarket();
    const s = S();
    const st = ensureStockState();
    const en = isEn();
    const bn = BN();
    const env = getEnvironmentBuffs();
    const portVal = Math.round(getPortfolioValue());
    const buffPct = Math.round((getPortfolioGlobalMult() - 1) * 100);
    const realized = Math.round(st.realizedProfit || 0);
    const divRate = getDividendPer30s();

    // Calculate Aria Trust Fund total equity
    let ariaEquity = Math.floor(st.ariaFund || 0);
    const ariaHeldList = [];
    Object.keys(st.ariaHoldings || {}).forEach(id => {
      const h = st.ariaHoldings[id];
      if (h && h.qty > 0) {
        const cur = getPrice(id);
        ariaEquity += Math.floor(h.qty * cur);
        const pct = h.avg > 0 ? ((cur - h.avg) / h.avg) * 100 : 0;
        ariaHeldList.push(`$${id}×${h.qty} (${pct >= 0 ? '+' : ''}${pct.toFixed(0)}%)`);
      }
    });

    const newsCls = activeNews ? (activeNews.mode === 'moon' ? 'bull' : (activeNews.mode === 'dump' ? 'crash' : activeNews.mode)) : 'calm';
    const newsHtml = activeNews
      ? `<div class="stock-news ${newsCls}">
          <span>${en ? activeNews.en : activeNews.vi}</span>
          <small>${Math.ceil(newsTimer)}s</small>
        </div>`
      : `<div class="stock-news calm">
          <span>${env.weatherIcon} ${env.clock} • ${en ? 'Live 3s ticks • Dividends every 30s' : 'Giá nhảy 3s • Cổ tức mỗi 30s'}</span>
          <small>+${divRate}₡/30s</small>
        </div>`;

    const modeTabs = `
      <div class="stock-mode-tabs">
        <button class="st-mode-btn ${activeSubMode === 'stocks' ? 'active' : ''}" data-st-mode="stocks">📊 ${en ? 'Stocks' : 'Cổ phiếu'}</button>
        <button class="st-mode-btn ${activeSubMode === 'bonds' ? 'active' : ''}" data-st-mode="bonds">🏦 ${en ? 'Bonds' : 'Trái phiếu'}</button>
        <button class="st-mode-btn ${activeSubMode === 'crypto' ? 'active' : ''}" data-st-mode="crypto">🪙 Crypto</button>
        <button class="st-mode-btn ${activeSubMode === 'leverage' ? 'active' : ''}" data-st-mode="leverage">⚡ ${en ? 'Long/Short' : 'Đòn bẩy'}</button>
        <button class="st-mode-btn ${activeSubMode === 'vc' ? 'active' : ''}" data-st-mode="vc">🦄 ${en ? 'VC & IPO' : 'VC & IPO'}</button>
      </div>
    `;

    let bodySection = '';

    if (activeSubMode === 'stocks') {
      bodySection = `<div class="stock-list">
        ${getStockAssets().map(a => renderSpotCard(a, st.holdings, env, en, s.commits || 0)).join('')}
      </div>`;
    } else if (activeSubMode === 'bonds') {
      const divLeft = Math.max(1, Math.ceil(30 - divAcc));
      bodySection = `
        <div class="aria-box" style="margin-bottom:7px;border-color:rgba(63,185,80,0.4)">
          <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800">
            <span>🏦 ${en ? 'Passive Dividend Flow' : 'Dòng Tiền Trái Phiếu & Cổ Tức'}</span>
            <span style="color:var(--green)">+${divRate}₡ / 30s (⏱ ${divLeft}s)</span>
          </div>
          <div style="font-size:10px;color:var(--text-dim);margin-top:2px">
            ${en ? `Total Dividends Earned: +${bn.formatInt(st.dividendsEarned)}₡ • Includes 2x $LAND dividends` : `Tổng cổ tức đã nhận: +${bn.formatInt(st.dividendsEarned)}₡ • Gồm cổ tức x2 từ mã $LAND`}
          </div>
        </div>
        <div class="stock-list">
          ${BONDS.map(b => {
            const owned = (st.bonds && st.bonds[b.id]) || 0;
            return `
              <div class="stock-card">
                <div class="stock-head">
                  <div>
                    <strong>${b.icon} ${en ? b.nameEn : b.nameVi}</strong>
                    <div class="stock-sub">${en ? b.descEn : b.descVi}</div>
                  </div>
                  <div class="stock-price-col">
                    <strong>${b.cost}₡</strong>
                    <span class="up">${en ? 'Own' : 'Đang giữ'}: ${owned}</span>
                  </div>
                </div>
                <div class="review-actions" style="margin-top:6px">
                  <button class="st-btn buy" data-bond-buy="${b.id}" ${(s.commits || 0) < b.cost ? 'disabled' : ''}>${en ? `Buy (${b.cost}₡)` : `Mua (${b.cost}₡)`}</button>
                  <button class="st-btn sell" data-bond-sell="${b.id}" ${owned <= 0 ? 'disabled' : ''}>${en ? 'Redeem 100%' : 'Tất toán 100%'}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (activeSubMode === 'crypto') {
      bodySection = `
        <div style="font-size:10.5px;color:var(--yellow);margin-bottom:6px">
          ⚡ ${en ? 'High-volatility coins! Watch for 🚀 To The Moon & 📉 Whale Dump waves!' : 'Sàn Crypto biên độ siêu rộng! Săn sóng 🚀 To The Moon & bắt đáy 📉 Dump!'}
        </div>
        <div class="stock-list">
          ${CRYPTOS.map(c => renderSpotCard(c, st.cryptoHoldings, env, en, s.commits || 0)).join('')}
        </div>
      `;
    } else if (activeSubMode === 'leverage') {
      const allA = getAllTradeAssets();
      if (!allA.some(x => x.id === levAssetId)) levAssetId = allA[0].id;
      const selAsset = getAssetById(levAssetId);
      const selPrice = getPrice(levAssetId);
      const canOpen = (s.commits || 0) >= levMargin && st.positions.length < 4;

      bodySection = `
        <div class="aria-box" style="margin-bottom:8px">
          <div style="font-weight:800;font-size:11px;color:var(--accent);margin-bottom:6px">
            ⚡ ${en ? 'OPEN LONG / SHORT POSITION (AUTO SL -40% / TP)' : 'MỞ LỆNH LONG / SHORT ĐÒN BẨY (TỰ ĐỘNG SL -40% / TP)'}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px">
            <select id="stLevAsset" class="lang-select" style="width:100%;padding:6px">
              ${allA.map(a => `<option value="${a.id}" ${a.id === levAssetId ? 'selected' : ''}>${a.icon} $${a.sym} (${getPrice(a.id).toFixed(1)}₡)</option>`).join('')}
            </select>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">
              <button class="st-btn buy ${levSide === 'long' ? 'picked' : ''}" data-lev-side="long">📈 LONG</button>
              <button class="st-btn sell ${levSide === 'short' ? 'picked' : ''}" data-lev-side="short">📉 SHORT</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">
              <button class="st-btn ${levMult === 2 ? 'picked-lev' : ''}" data-lev-mult="2">x2 (TP +60%)</button>
              <button class="st-btn ${levMult === 5 ? 'picked-lev' : ''}" data-lev-mult="5">x5 (TP +100%)</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px">
              <button class="st-btn ${levMargin === 10 ? 'picked-lev' : ''}" data-lev-margin="10">10₡</button>
              <button class="st-btn ${levMargin === 25 ? 'picked-lev' : ''}" data-lev-margin="25">25₡</button>
              <button class="st-btn ${levMargin === 100 ? 'picked-lev' : ''}" data-lev-margin="100">100₡</button>
            </div>
          </div>
          <button id="btnOpenLeverage" class="merge-btn" style="padding:8px;font-size:11.5px" ${canOpen ? '' : 'disabled'}>
            ${levSide === 'long' ? '📈' : '📉'} ${en ? 'Open' : 'Vào lệnh'} ${levSide.toUpperCase()} x${levMult} $${selAsset.sym} @ ${selPrice.toFixed(1)}₡ (${levMargin}₡)
          </button>
        </div>

        <div class="stock-list">
          ${st.positions.length === 0
            ? `<div class="stock-sub" style="text-align:center;padding:8px">${en ? 'No open leveraged positions.' : 'Chưa có lệnh đòn bẩy nào đang mở.'}</div>`
            : st.positions.map(pos => {
              const cur = getPrice(pos.assetId);
              const pnl = calcPositionPnl(pos);
              const pct = (pnl / Math.max(1, pos.margin)) * 100;
              return `
                <div class="stock-card">
                  <div class="stock-head">
                    <div>
                      <strong style="color:${pos.side === 'long' ? 'var(--green)' : 'var(--red)'}">
                        ${pos.side === 'long' ? '📈 LONG' : '📉 SHORT'} x${pos.lev} $${pos.assetId}
                      </strong>
                      <div class="stock-sub">${en ? 'Margin' : 'Ký quỹ'}: ${pos.margin}₡ • ${en ? 'Entry' : 'Vào'}: ${pos.entry}₡ → ${cur.toFixed(1)}₡</div>
                    </div>
                    <div class="stock-price-col">
                      <strong style="color:${pnl >= 0 ? 'var(--green)' : 'var(--red)'}">${pnl >= 0 ? '+' : ''}${pnl.toFixed(1)}₡</strong>
                      <span class="${pnl >= 0 ? 'up' : 'dn'}">${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%</span>
                    </div>
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:10px;color:var(--text-dim)">
                    <span>🛑 SL -40% • 🎯 TP +${Math.round(pos.tpPct * 100)}%</span>
                    <button class="st-btn sell" style="padding:4px 10px" data-lev-close="${pos.uid}">${en ? 'Close Now' : 'Chốt lệnh'}</button>
                  </div>
                </div>
              `;
            }).join('')}
        </div>
      `;
    } else if (activeSubMode === 'vc') {
      const ipoBox = st.ipoTicker && st.ipoTicker.sym
        ? `<div class="aria-box" style="margin-bottom:8px;border-color:#facc15">
            <strong style="color:#fde047">🔔 ${en ? `YOUR COMPANY IS PUBLIC: $${st.ipoTicker.sym}` : `CÔNG TY CỦA BẠN ĐÃ LÊN SÀN: $${st.ipoTicker.sym}`}</strong>
            <div style="font-size:10.5px;color:var(--text-dim);margin-top:2px">
              ${en ? `Current price: ${getPrice(st.ipoTicker.sym).toFixed(1)}₡ • Boosted by your Merges & Clean Code!` : `Giá hiện tại: ${getPrice(st.ipoTicker.sym).toFixed(1)}₡ • Tăng trưởng theo số lần Merge PR & Code Sạch!`}
            </div>
          </div>`
        : `<div class="aria-box" style="margin-bottom:8px;border-color:#facc15">
            <div style="font-weight:800;font-size:11.5px;color:#fde047;margin-bottom:4px">
              🔔 ${en ? 'RING THE IPO BELL — LIST YOUR 4-LETTER TICKER!' : 'RUNG CHUÔNG IPO — NIÊM YẾT MÃ 4 CHỮ CÁI CỦA RIÊNG BẠN!'}
            </div>
            <div style="font-size:10px;color:var(--text-dim);margin-bottom:6px">
              ${en ? 'Listing fee: 50₡ → Lists your ticker live on Stocks + grants 10 Founder Shares!' : 'Phí niêm yết: 50₡ → Lên sàn thật tại tab Cổ phiếu + tặng ngay 10 cổ phiếu Sáng lập!'}
            </div>
            <div style="display:flex;gap:6px">
              <input id="ipoTickerInput" class="name-input" maxlength="4" style="text-transform:uppercase;letter-spacing:3px;font-weight:800;max-width:110px;text-align:center" placeholder="VD: BOSS"/>
              <button id="btnRingIpo" class="merge-btn" style="flex:1;padding:7px;font-size:11px" ${(s.commits || 0) < 50 ? 'disabled' : ''}>
                🔔 ${en ? 'Ring IPO Bell (50₡)' : 'Rung Chuông IPO (50₡)'}
              </button>
            </div>
          </div>`;

      bodySection = `
        ${ipoBox}
        <div style="font-weight:800;font-size:11px;color:var(--purple);margin-bottom:5px">
          🦄 ${en ? 'VENTURE CAPITAL — UNICORN STARTUP ROUNDS' : 'ĐẦU TƯ MẠO HIỂM (VC) — SĂN STARTUP KỲ LÂN'}
        </div>
        <div class="stock-list">
          ${VC_STARTUPS.map(vc => {
            const activeDeal = st.vcDeals.find(d => d.id === vc.id);
            const pct = activeDeal ? Math.min(100, Math.round(((activeDeal.dur - activeDeal.timeLeft) / activeDeal.dur) * 100)) : 0;
            return `
              <div class="stock-card">
                <div class="stock-head">
                  <div style="flex:1">
                    <strong>${vc.icon} ${en ? vc.nameEn : vc.nameVi}</strong>
                    <div class="stock-sub">${en ? vc.descEn : vc.descVi}</div>
                  </div>
                  <div class="stock-price-col">
                    <strong>${vc.cost}₡</strong>
                    <span class="up">🦄 x3–x5.5</span>
                  </div>
                </div>
                ${activeDeal
                  ? `<div style="margin-top:6px">
                      <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--accent)">
                        <span>⏳ ${en ? 'Scaling to Exit...' : 'Đang gọi vốn & chuẩn bị IPO...'}</span>
                        <strong>${Math.ceil(activeDeal.timeLeft)}s</strong>
                      </div>
                      <div class="pr-bar" style="margin:3px 0 0"><div class="pr-fill" style="width:${pct}%"></div></div>
                    </div>`
                  : `<button class="st-btn buy" style="width:100%;margin-top:6px;padding:6px" data-vc-invest="${vc.id}" ${(s.commits || 0) < vc.cost ? 'disabled' : ''}>
                      🦄 ${en ? `Invest Seed Round (${vc.cost}₡ • ${vc.dur}s)` : `Rót vốn Seed (${vc.cost}₡ • chờ ${vc.dur}s)`}
                    </button>`}
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    // Aria Trust Fund Auto-Trader Card (always visible below active mode)
    const ariaTrustHtml = `
      <div class="aria-box" style="margin-top:8px;border-color:rgba(232,121,249,0.45)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px">
          <strong style="font-size:11.5px;color:#e879f9">🤖 ${en ? 'ARIA TRUST FUND (AUTO-TRADER)' : 'QUỸ ỦY THÁC ARIA (TỰ BẮT ĐÁY & CHỐT LỜI ≥+25%)'}</strong>
          <label style="display:flex;align-items:center;gap:4px;font-size:10.5px;font-weight:800;cursor:pointer">
            <input type="checkbox" id="chkAriaAutoTrade" ${st.ariaAutoTrade ? 'checked' : ''}/>
            ${st.ariaAutoTrade ? (en ? 'ON' : 'BẬT') : (en ? 'OFF' : 'TẮT')}
          </label>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:10.5px;margin-bottom:5px">
          <span>${en ? 'Trust Equity' : 'Tổng Quỹ'}: <strong style="color:var(--green)">${bn.formatInt(ariaEquity)}₡</strong> (${en ? 'Cash' : 'Tiền mặt'} ${bn.formatInt(Math.floor(st.ariaFund || 0))}₡)</span>
        </div>
        ${ariaHeldList.length ? `<div style="font-size:10px;color:var(--accent);margin-bottom:5px">💼 ${ariaHeldList.join(' • ')}</div>` : ''}
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin-bottom:5px">
          <button class="st-btn buy" data-aria-dep="25" ${(s.commits || 0) < 25 ? 'disabled' : ''}>+25₡</button>
          <button class="st-btn buy" data-aria-dep="100" ${(s.commits || 0) < 100 ? 'disabled' : ''}>+100₡</button>
          <button class="st-btn sell" id="btnAriaWithdraw" ${ariaEquity <= 0 ? 'disabled' : ''}>${en ? 'Withdraw All' : 'Rút hết'}</button>
        </div>
        ${st.ariaLogs.length
          ? `<div style="font-size:9.5px;color:var(--text-dim);border-top:1px dashed var(--border);padding-top:4px">
              ${st.ariaLogs.slice(0, 2).map(l => `<div>• ${en ? l.en : l.vi}</div>`).join('')}
            </div>`
          : `<div style="font-size:9.5px;color:var(--text-dim)">${en ? 'Deposit ₡ & toggle ON — Aria automatically buys dips and takes profit at +25%+!' : 'Nạp ₡ & bật công tắc — Aria tự canh bắt đáy và chốt lời khi lãi ≥ +25%!'}</div>`}
      </div>
    `;

    return `
      <div class="pr-card" id="vibeStockRoot" style="gap:7px">
        <div class="stock-top-grid" style="margin-bottom:0">
          <div class="stat-cell"><span>${en ? 'Commits Cash' : 'Tiền mặt (₡)'}</span><strong style="color:var(--purple)">₡ ${bn.formatInt(s.commits)}</strong></div>
          <div class="stat-cell"><span>${en ? 'Total Portfolio' : 'Tổng Danh Mục'}</span><strong style="color:var(--accent)">₡ ${bn.formatInt(portVal)}</strong></div>
          <div class="stat-cell"><span>${en ? 'Shareholder Buff' : 'Buff Cổ Đông'}</span><strong style="color:var(--green)">+${buffPct}%</strong></div>
          <div class="stat-cell"><span>${en ? 'Realized P&L' : 'Lãi đã chốt'}</span><strong style="color:${realized >= 0 ? 'var(--green)' : 'var(--red)'}">${realized >= 0 ? '+' : ''}${bn.formatInt(realized)}₡</strong></div>
        </div>
        ${newsHtml}
        <div class="stock-aria-tip" style="margin-bottom:0">${getAriaTip()}</div>
        ${modeTabs}
        ${bodySection}
        ${ariaTrustHtml}
      </div>
    `;
  }

  function refreshIfVisible() {
    const root = document.getElementById('vibeStockRoot');
    if (!root) return;
    // Do not interrupt user while typing custom 4-letter IPO ticker!
    const activeEl = document.activeElement;
    if (activeEl && activeEl.id === 'ipoTickerInput') return;
    const panel = document.getElementById('tab-merge');
    const prevScroll = panel ? panel.scrollTop : 0;
    if (Views() && Views().renderMerge) {
      Views().renderMerge();
      if (panel) panel.scrollTop = prevScroll;
    }
  }

  function handleWorkspaceClick(e) {
    const modeBtn = e.target.closest('[data-st-mode]');
    if (modeBtn) {
      activeSubMode = modeBtn.dataset.stMode;
      refreshIfVisible();
      return true;
    }
    const buyBtn = e.target.closest('[data-st-buy]');
    if (buyBtn) { buySpot(buyBtn.dataset.stBuy, buyBtn.dataset.qty); return true; }

    const sellBtn = e.target.closest('[data-st-sell]');
    if (sellBtn) { sellSpot(sellBtn.dataset.stSell, sellBtn.dataset.qty); return true; }

    const bondBuy = e.target.closest('[data-bond-buy]');
    if (bondBuy) { buyBond(bondBuy.dataset.bondBuy); return true; }

    const bondSell = e.target.closest('[data-bond-sell]');
    if (bondSell) { redeemBond(bondSell.dataset.bondSell); return true; }

    const sideBtn = e.target.closest('[data-lev-side]');
    if (sideBtn) { levSide = sideBtn.dataset.levSide; refreshIfVisible(); return true; }

    const multBtn = e.target.closest('[data-lev-mult]');
    if (multBtn) { levMult = parseInt(multBtn.dataset.levMult, 10) || 2; refreshIfVisible(); return true; }

    const margBtn = e.target.closest('[data-lev-margin]');
    if (margBtn) { levMargin = parseInt(margBtn.dataset.levMargin, 10) || 25; refreshIfVisible(); return true; }

    if (e.target.closest('#btnOpenLeverage')) {
      openLeverage(levAssetId, levSide, levMult, levMargin);
      return true;
    }
    const closeLevBtn = e.target.closest('[data-lev-close]');
    if (closeLevBtn) { closeLeverage(closeLevBtn.dataset.levClose); return true; }

    if (e.target.closest('#btnRingIpo')) {
      const inp = document.getElementById('ipoTickerInput');
      ringIpoBell(inp ? inp.value : '');
      return true;
    }
    const vcBtn = e.target.closest('[data-vc-invest]');
    if (vcBtn) { investVc(vcBtn.dataset.vcInvest); return true; }

    const depBtn = e.target.closest('[data-aria-dep]');
    if (depBtn) { depositAriaFund(parseInt(depBtn.dataset.ariaDep, 10)); return true; }

    if (e.target.closest('#btnAriaWithdraw')) { withdrawAriaFund(); return true; }

    return false;
  }

  function handleWorkspaceChange(e) {
    if (e.target && e.target.id === 'stLevAsset') {
      levAssetId = e.target.value;
      refreshIfVisible();
      return true;
    }
    if (e.target && e.target.id === 'chkAriaAutoTrade') {
      const st = ensureStockState();
      st.ariaAutoTrade = !!e.target.checked;
      window.VibeCode.Storage.save();
      Views().showToast(st.ariaAutoTrade
        ? (isEn() ? '🤖 Aria Auto-Trader ENABLED!' : '🤖 Quỹ Ủy Thác Aria đã BẬT tự giao dịch!')
        : (isEn() ? '⏸ Aria Auto-Trader paused.' : '⏸ Đã tạm tắt Quỹ Ủy Thác Aria.'));
      refreshIfVisible();
      return true;
    }
    return false;
  }

  function openVibeStock() {
    if (Views() && Views().openMergeSub) {
      Views().openMergeSub('stock');
    }
  }

  function init() {
    initMarket();
    const btn = document.getElementById('btnStock');
    if (btn) btn.addEventListener('click', openVibeStock);
    const ws = document.querySelector('.workspace');
    if (ws) {
      ws.addEventListener('change', handleWorkspaceChange);
    }
  }

  return {
    BASE_STOCKS,
    CRYPTOS,
    BONDS,
    VC_STARTUPS,
    init,
    tick,
    renderHtml,
    handleWorkspaceClick,
    openVibeStock,
    getPrice,
    getPortfolioValue,
    getPortfolioGlobalMult,
    getDividendPer30s,
    getAriaTip,
    buySpot,
    sellSpot,
    buyBond,
    redeemBond,
    openLeverage,
    closeLeverage,
    ringIpoBell,
    investVc,
    depositAriaFund,
    withdrawAriaFund
  };
})();
