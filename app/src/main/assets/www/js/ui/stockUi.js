// VibeStock — Real-Time IT Tech Stock Market Mini-Terminal (Sparklines, Market News, Dividends & Aria Radar)
window.VibeCode = window.VibeCode || {};

window.VibeCode.StockUI = (function () {
  const TICKERS = [
    { id: 'MEME', sym: '$MEME', icon: '🐶', nameVi: 'InternCoin (DogeScript)', nameEn: 'InternCoin (DogeScript)', base: 6,   min: 2,  max: 95,  vol: 0.25, color: '#facc15' },
    { id: 'VIBE', sym: '$VIBE', icon: '⚡', nameVi: 'VibeCode Corp (Cty Bạn)',  nameEn: 'VibeCode Corp (Your Co)', base: 12,  min: 4,  max: 140, vol: 0.12, color: '#38bdf8' },
    { id: 'CLDX', sym: '$CLDX', icon: '☁️', nameVi: 'CloudNine Edge',           nameEn: 'CloudNine Edge',          base: 24,  min: 9,  max: 170, vol: 0.08, color: '#3fb950' },
    { id: 'RUST', sym: '$RUST', icon: '🦀', nameVi: 'ZeroCost Systems',         nameEn: 'ZeroCost Systems',        base: 42,  min: 16, max: 260, vol: 0.09, color: '#fb923c' },
    { id: 'NVDA', sym: '$NVDA', icon: '🔥', nameVi: 'HyperGPU Labs',            nameEn: 'HyperGPU Labs',           base: 78,  min: 28, max: 520, vol: 0.16, color: '#a855f7' },
    { id: 'QBIT', sym: '$QBIT', icon: '🌌', nameVi: 'QuantumCore AI',           nameEn: 'QuantumCore AI',          base: 155, min: 55, max: 950, vol: 0.19, color: '#ec4899' }
  ];

  const NEWS_EVENTS = [
    { target: 'NVDA', drift: 0.22,  mode: 'bull',  vi: '🔥 HyperGPU cháy hàng chip AI 1nm — $NVDA tăng vọt!', en: '🔥 HyperGPU 1nm AI chips sold out — $NVDA surging!' },
    { target: 'CLDX', drift: -0.20, mode: 'crash', vi: '🚨 Intern đẩy nhầm API Key lên GitHub — $CLDX giảm sâu, cơ hội bắt đáy!', en: '🚨 Intern pushed API Key to GitHub — $CLDX dip buying opportunity!' },
    { target: 'VIBE', drift: 0.20,  mode: 'bull',  vi: '🚀 Đế chế VibeCode ra mắt bản cập nhật siêu mượt — $VIBE tím trần!', en: '🚀 VibeCode Empire ships viral update — $VIBE rallying!' },
    { target: 'MEME', drift: 0.34,  mode: 'bull',  vi: '🐶 Meme "Code chạy là đừng đụng" viral #1 — $MEME bay nóc!', en: '🐶 "If it works don\'t touch it" meme goes #1 — $MEME mooning!' },
    { target: 'MEME', drift: -0.30, mode: 'crash', vi: '📉 Cá mập xả hàng DogeScript — $MEME rơi tự do!', en: '📉 Whales dumped DogeScript — $MEME flash crash!' },
    { target: 'RUST', drift: 0.15,  mode: 'bull',  vi: '🦀 Big Tech viết lại toàn bộ nhân bằng Rust — $RUST tăng vững chắc!', en: '🦀 Big Tech rewrites kernel in Rust — $RUST climbing steadily!' },
    { target: 'QBIT', drift: 0.24,  mode: 'bull',  vi: '🌌 QuantumCore phá vỡ kỷ lục 10,000 Qubit — $QBIT bùng nổ!', en: '🌌 QuantumCore hits 10,000 Qubits — $QBIT skyrocketing!' },
    { target: 'ALL',  drift: 0.14,  mode: 'bull',  vi: '🐂 TECH BULL RUN! Quỹ đầu tư đổ vốn kỷ lục vào toàn ngành IT!', en: '🐂 TECH BULL RUN! Record VC funding floods the entire tech market!' },
    { target: 'ALL',  drift: -0.15, mode: 'crash', vi: '❄️ Sập CDN toàn cầu 15 phút — Toàn sàn đỏ lửa, gom hàng giá rẻ!', en: '❄️ Global 15m CDN outage — Market-wide discount sale!' }
  ];

  const market = {};
  let activeNews = null;
  let newsTimer = 0;
  let tickAcc = 0;
  let divAcc = 0;
  let modalOpen = false;

  function S() { return window.VibeCode.State.data; }
  function BN() { return window.VibeCode.BigNum; }
  function Views() { return window.VibeCode.Views; }
  function isEn() { return S().lang === 'en'; }

  function ensureStockState() {
    const s = S();
    if (!s.stocks || typeof s.stocks !== 'object') {
      s.stocks = { holdings: {}, realizedProfit: 0, tradesCount: 0, dividendsEarned: 0 };
    }
    if (!s.stocks.holdings) s.stocks.holdings = {};
    return s.stocks;
  }

  function initMarket() {
    TICKERS.forEach(t => {
      if (!market[t.id]) {
        const hist = [];
        let p = t.base;
        for (let i = 0; i < 18; i++) {
          const step = (Math.random() - 0.5) * t.vol * 0.65;
          p = clampPrice(t, p * (1 + step));
          hist.push(p);
        }
        market[t.id] = {
          price: p,
          prev: hist[hist.length - 2] || p,
          history: hist
        };
      }
    });
  }

  function clampPrice(t, val) {
    const clamped = Math.max(t.min, Math.min(t.max, val));
    return Math.round(clamped * 10) / 10;
  }

  function getPrice(id) {
    initMarket();
    return (market[id] && market[id].price) || 10;
  }

  function getPortfolioValue() {
    initMarket();
    const st = ensureStockState();
    let total = 0;
    TICKERS.forEach(t => {
      const h = st.holdings[t.id];
      if (h && h.qty > 0) total += h.qty * getPrice(t.id);
    });
    return total;
  }

  // Passive Shareholder Buff: +2% Global Output per 100₡ Portfolio Value (capped at +150%)
  function getPortfolioGlobalMult() {
    const val = getPortfolioValue();
    const bonus = Math.min(1.50, Math.floor(val / 100) * 0.02);
    return 1 + bonus;
  }

  function getAriaTip() {
    initMarket();
    const st = ensureStockState();
    const en = isEn();
    const aName = (S().assistant && S().assistant.name) || 'Aria';

    // First check if player holds any ticker with >= +25% unrealized profit
    let bestSell = null;
    TICKERS.forEach(t => {
      const h = st.holdings[t.id];
      if (h && h.qty > 0 && h.avg > 0) {
        const cur = getPrice(t.id);
        const pct = ((cur - h.avg) / h.avg) * 100;
        if (pct >= 25 && (!bestSell || pct > bestSell.pct)) {
          bestSell = { t, pct, cur };
        }
      }
    });
    if (bestSell) {
      return en
        ? `👩‍💼 ${aName}: "${bestSell.t.sym} is up +${bestSell.pct.toFixed(0)}% above your entry! Great spot to take profits 💰"`
        : `👩‍💼 ${aName}: "Mã ${bestSell.t.sym} đang lãi +${bestSell.pct.toFixed(0)}% so với giá vốn rồi đó Sếp — chốt lời cực đẹp luôn 💰"`;
    }

    // Otherwise highlight the most undervalued ticker relative to its base price
    let bestBuy = null;
    TICKERS.forEach(t => {
      const cur = getPrice(t.id);
      const ratio = cur / t.base;
      if (!bestBuy || ratio < bestBuy.ratio) bestBuy = { t, ratio, cur };
    });
    if (bestBuy) {
      const disc = Math.round((1 - bestBuy.ratio) * 100);
      if (disc >= 10) {
        return en
          ? `👩‍💼 ${aName}: "${bestBuy.t.sym} is trading ${disc}% below average (${bestBuy.cur}₡). Prime dip-buy zone 📉✨"`
          : `👩‍💼 ${aName}: "${bestBuy.t.sym} đang chiết khấu -${disc}% so với giá trung bình (${bestBuy.cur}₡) — bắt đáy cực thơm Sếp ơi 📉✨"`;
      }
      return en
        ? `👩‍💼 ${aName}: "Market is steady! Holding 100₡+ in stocks pays dividends every 30s & boosts Global Output 📈"`
        : `👩‍💼 ${aName}: "Thị trường đang đi ngang đẹp! Giữ cổ phiếu giúp nhận cổ tức ₡ mỗi 30 giây & tăng sản lượng Toàn Cục 📈"`;
    }
    return '';
  }

  function buyStock(id, countMode) {
    initMarket();
    const s = S();
    const st = ensureStockState();
    const t = TICKERS.find(x => x.id === id);
    if (!t) return false;

    const price = getPrice(id);
    if (price <= 0) return false;
    const maxCan = Math.floor((s.commits || 0) / price);
    const qty = countMode === 'max' ? maxCan : Math.min(maxCan, Number(countMode) || 1);
    if (qty <= 0) return false;

    const cost = Math.ceil(qty * price);
    if (s.commits < cost) return false;
    s.commits -= cost;

    const cur = st.holdings[id] || { qty: 0, avg: 0 };
    const newQty = cur.qty + qty;
    const newAvg = ((cur.qty * cur.avg) + (qty * price)) / newQty;
    st.holdings[id] = { qty: newQty, avg: Math.round(newAvg * 10) / 10 };
    st.tradesCount = (st.tradesCount || 0) + 1;

    window.VibeCode.Storage.save();
    if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
    Views().showToast(isEn()
      ? `📈 Bought ${qty} ${t.sym} @ ${price}₡ (-${cost}₡)`
      : `📈 Đã mua ${qty} ${t.sym} giá ${price}₡ (-${cost}₡)`);
    Views().updateHudOnly();
    renderModalContent();
    return true;
  }

  function sellStock(id, countMode) {
    initMarket();
    const s = S();
    const st = ensureStockState();
    const t = TICKERS.find(x => x.id === id);
    const cur = st.holdings[id];
    if (!t || !cur || cur.qty <= 0) return false;

    const qty = countMode === 'all' ? cur.qty : Math.min(cur.qty, Number(countMode) || 1);
    if (qty <= 0) return false;

    const price = getPrice(id);
    const proceeds = Math.floor(qty * price);
    const pnl = Math.round((price - cur.avg) * qty);
    s.commits += proceeds;
    st.realizedProfit = (st.realizedProfit || 0) + pnl;
    st.tradesCount = (st.tradesCount || 0) + 1;

    cur.qty -= qty;
    if (cur.qty <= 0) delete st.holdings[id];

    window.VibeCode.Storage.save();
    if (window.VibeCode.Audio) {
      if (pnl > 0) window.VibeCode.Audio.mergeFanfare();
      else window.VibeCode.Audio.keyClick(false);
    }
    const pnlTag = pnl >= 0 ? `+${pnl}₡` : `${pnl}₡`;
    Views().showToast(isEn()
      ? `💰 Sold ${qty} ${t.sym} for +${proceeds}₡ (P&L ${pnlTag})`
      : `💰 Đã bán ${qty} ${t.sym} thu +${proceeds}₡ (Lời/Lỗ ${pnlTag})`);
    Views().updateHudOnly();
    renderModalContent();
    return true;
  }

  function stepMarketPrices() {
    initMarket();
    const s = S();
    const vibeBoost = Math.min(0.06, ((s.mergesCount || 0) * 0.008) + ((s.techDebt || 0) <= 25 ? 0.02 : 0));

    TICKERS.forEach(t => {
      const m = market[t.id];
      m.prev = m.price;
      // Mean reversion pull back toward base price + random walk + active news drift
      const meanPull = ((t.base - m.price) / t.base) * 0.075;
      const rand = (Math.random() - 0.5) * 2 * t.vol;
      let newsBias = 0;
      if (activeNews && (activeNews.target === 'ALL' || activeNews.target === t.id)) {
        newsBias = activeNews.drift * 0.45;
      }
      const companyBias = t.id === 'VIBE' ? vibeBoost : 0;
      const delta = meanPull + rand + newsBias + companyBias;
      m.price = clampPrice(t, m.price * (1 + delta));
      m.history.push(m.price);
      if (m.history.length > 20) m.history.shift();
    });

    // Update top HUD stock button glow
    const btn = document.getElementById('btnStock');
    if (btn) {
      btn.classList.toggle('stock-bull', !!(activeNews && activeNews.mode === 'bull'));
      btn.classList.toggle('stock-crash', !!(activeNews && activeNews.mode === 'crash'));
    }

    if (modalOpen) {
      const overlay = document.getElementById('modalOverlay');
      if (!overlay || overlay.hidden) {
        modalOpen = false;
      } else {
        renderModalContent();
      }
    }
  }

  function tick(dt) {
    initMarket();
    if (newsTimer > 0) {
      newsTimer = Math.max(0, newsTimer - dt);
      if (newsTimer === 0) activeNews = null;
    }

    tickAcc += dt;
    if (tickAcc >= 3.0) {
      tickAcc = 0;
      // ~14% chance per 3s tick (~21s avg) to trigger a fresh Market News headline when idle
      if (!activeNews && Math.random() < 0.14) {
        activeNews = NEWS_EVENTS[Math.floor(Math.random() * NEWS_EVENTS.length)];
        newsTimer = 18;
      }
      stepMarketPrices();
    }

    // Automatic Shareholder Dividends every 30s (1% of portfolio value when >= 50₡)
    divAcc += dt;
    if (divAcc >= 30) {
      divAcc = 0;
      const val = getPortfolioValue();
      if (val >= 50) {
        const div = Math.max(1, Math.floor(val * 0.01));
        const st = ensureStockState();
        S().commits += div;
        st.dividendsEarned = (st.dividendsEarned || 0) + div;
        if (window.VibeCode.Logs) {
          window.VibeCode.Logs.appendLine('TRACE', `📈 [VIBESTOCK] Shareholder Dividend paid: +${div}₡ (Portfolio ${Math.round(val)}₡)`, false);
        }
      }
    }
  }

  function buildSparklineSvg(history, up) {
    const w = 86, h = 26, pad = 2;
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

  function renderModalContent() {
    const body = document.getElementById('modalBody');
    if (!body || !modalOpen) return;
    initMarket();
    const s = S();
    const st = ensureStockState();
    const en = isEn();
    const bn = BN();
    const portVal = Math.round(getPortfolioValue());
    const buffPct = Math.round((getPortfolioGlobalMult() - 1) * 100);
    const realized = Math.round(st.realizedProfit || 0);
    const prevScroll = body.scrollTop;

    const newsHtml = activeNews
      ? `<div class="stock-news ${activeNews.mode}">
          <span>${en ? activeNews.en : activeNews.vi}</span>
          <small>${Math.ceil(newsTimer)}s</small>
        </div>`
      : `<div class="stock-news calm">
          <span>📡 ${en ? 'LIVE FEED — Prices update every 3s • Dividends paid every 30s' : 'SÀN TRỰC TIẾP — Giá nhảy mỗi 3s • Trả cổ tức ₡ mỗi 30s'}</span>
        </div>`;

    body.innerHTML = `
      <div class="stock-top-grid">
        <div class="stat-cell"><span>${en ? 'Commits Cash' : 'Tiền mặt (₡)'}</span><strong style="color:var(--purple)">₡ ${bn.formatInt(s.commits)}</strong></div>
        <div class="stat-cell"><span>${en ? 'Portfolio' : 'Danh mục'}</span><strong style="color:var(--accent)">₡ ${bn.formatInt(portVal)}</strong></div>
        <div class="stat-cell"><span>${en ? 'Global Buff' : 'Buff Toàn Cục'}</span><strong style="color:var(--green)">+${buffPct}%</strong></div>
        <div class="stat-cell"><span>${en ? 'Realized P&L' : 'Lãi đã chốt'}</span><strong style="color:${realized >= 0 ? 'var(--green)' : 'var(--red)'}">${realized >= 0 ? '+' : ''}${bn.formatInt(realized)}₡</strong></div>
      </div>

      ${newsHtml}

      <div class="stock-aria-tip">${getAriaTip()}</div>

      <div class="stock-list">
        ${TICKERS.map(t => {
          const m = market[t.id];
          const cur = m.price;
          const diffPct = m.prev > 0 ? ((cur - m.prev) / m.prev) * 100 : 0;
          const isUp = diffPct >= 0;
          const h = st.holdings[t.id] || { qty: 0, avg: 0 };
          const maxBuy = Math.floor((s.commits || 0) / cur);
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
                <div>
                  <strong style="color:${t.color}">${t.icon} ${t.sym}</strong>
                  <div class="stock-sub">${en ? t.nameEn : t.nameVi}</div>
                </div>
                ${buildSparklineSvg(m.history, isUp)}
                <div class="stock-price-col">
                  <strong>${cur.toFixed(1)}₡</strong>
                  <span class="${isUp ? 'up' : 'dn'}">${isUp ? '▲' : '▼'} ${Math.abs(diffPct).toFixed(1)}%</span>
                </div>
              </div>
              ${holdHtml}
              <div class="stock-actions">
                <button class="st-btn buy" data-st-buy="${t.id}" data-qty="1" ${maxBuy < 1 ? 'disabled' : ''}>${en ? 'Buy 1' : 'Mua 1'}</button>
                <button class="st-btn buy" data-st-buy="${t.id}" data-qty="5" ${maxBuy < 5 ? 'disabled' : ''}>x5</button>
                <button class="st-btn buy" data-st-buy="${t.id}" data-qty="max" ${maxBuy < 1 ? 'disabled' : ''}>Max (${maxBuy})</button>
                <button class="st-btn sell" data-st-sell="${t.id}" data-qty="1" ${h.qty < 1 ? 'disabled' : ''}>${en ? 'Sell 1' : 'Bán 1'}</button>
                <button class="st-btn sell" data-st-sell="${t.id}" data-qty="all" ${h.qty < 1 ? 'disabled' : ''}>${en ? 'All' : 'Hết'}</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    body.scrollTop = prevScroll;

    body.querySelectorAll('[data-st-buy]').forEach(btn => {
      btn.addEventListener('click', () => buyStock(btn.dataset.stBuy, btn.dataset.qty));
    });
    body.querySelectorAll('[data-st-sell]').forEach(btn => {
      btn.addEventListener('click', () => sellStock(btn.dataset.stSell, btn.dataset.qty));
    });
  }

  function openModal() {
    initMarket();
    modalOpen = true;
    Views().openModal(isEn() ? '📈 VibeStock — Tech Market' : '📈 VibeStock — Sàn Cổ Phiếu IT', '');
    renderModalContent();
  }

  function init() {
    initMarket();
    const btn = document.getElementById('btnStock');
    if (btn) btn.addEventListener('click', openModal);
    const closeBtn = document.getElementById('modalClose');
    const overlay = document.getElementById('modalOverlay');
    if (closeBtn) closeBtn.addEventListener('click', () => { modalOpen = false; });
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) modalOpen = false;
      });
    }
  }

  return {
    TICKERS,
    init,
    tick,
    openModal,
    getPrice,
    getPortfolioValue,
    getPortfolioGlobalMult,
    getAriaTip,
    buyStock,
    sellStock
  };
})();
