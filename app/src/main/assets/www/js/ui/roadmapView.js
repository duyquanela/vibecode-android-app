// Roadmap View (src/views/roadmap.swift — Shipped Products, Active Milestone & Minor Releases)
window.VibeCode = window.VibeCode || {};

window.VibeCode.RoadmapView = (function () {
  function S() { return window.VibeCode.State.data; }
  function Eco() { return window.VibeCode.Economy; }
  function BN() { return window.VibeCode.BigNum; }

  function renderHtml() {
    const s = S();
    const en = s.lang === 'en';
    const bn = BN();
    const eco = Eco();
    const info = eco.getActiveMilestone();
    const m = info.m;
    const minors = window.VibeCode.ExtraData.MINOR_RELEASES;
    const products = window.VibeCode.ExtraData.PRODUCTS || [];
    const shipped = Array.isArray(s.shippedProducts) ? s.shippedProducts : [];
    const activeUsers = eco.getActiveUsers();
    const sla = eco.getProductSlaInfo ? eco.getProductSlaInfo() : { status: 'healthy', uptime: '99.99%' };
    const prodCpm = eco.getProductCommitsPerMin ? eco.getProductCommitsPerMin() : 0;
    const openCount = minors.filter(x => !(s.claimedMinors && s.claimedMinors[x.id])).length;
    const slaColor = sla.status === 'outage' ? 'var(--red)' : (sla.status === 'degraded' ? 'var(--yellow)' : 'var(--green)');

    return `
      <div class="pr-card">
        <div class="pr-meta" style="justify-content:space-between">
          <span>📦 src / views / <strong>roadmap.swift</strong></span>
          <span class="pr-branch">⑂ main</span>
        </div>

        <!-- SHIPPED SOFTWARE PRODUCTS (LIVE TYCOON PORTFOLIO) -->
        <div class="roadmap-milestone">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
            <div>
              <div style="font-size:10px;color:var(--green);font-weight:800">🚀 ${en ? 'SHIPPED PRODUCTS PORTFOLIO' : 'DANH MỤC SẢN PHẨM ĐÃ RA MẮT'}</div>
              <div style="font-size:13.5px;font-weight:800">
                ${shipped.length} ${en ? 'Products' : 'Sản phẩm'} • 👥 ${bn.formatInt(activeUsers)} DAU
              </div>
              ${shipped.length > 0 ? `
                <div style="font-size:10px;color:var(--text-dim);margin-top:2px">
                  <span style="color:${slaColor};font-weight:700">● SLA ${sla.uptime}</span> • <strong style="color:var(--purple)">+${prodCpm}₡/${en ? 'min' : 'phút'}</strong>
                </div>` : ''}
            </div>
            <span class="pr-pill ready">+${shipped.length * 15}% Global</span>
          </div>
          <div class="products-grid">
            ${(() => {
              const unlockedProds = products.filter(p => shipped.includes(p.id));
              const nextProd = products.find(p => !shipped.includes(p.id));
              const visibleProds = nextProd ? unlockedProds.concat([nextProd]) : unlockedProds;
              return visibleProds.map(p => {
                const isShipped = shipped.includes(p.id);
                return `
                  <div class="prod-chip ${isShipped ? 'shipped' : 'locked'}" title="${en ? p.descEn : p.descVi}">
                    <span class="prod-ico">${isShipped ? p.icon : '🔒'}</span>
                    <div class="prod-meta">
                      <strong>${en ? p.nameEn : p.nameVi}</strong>
                      <small>${isShipped ? `✓ v${p.sprint}.0 • +${bn.format(p.usersBase)} users` : `${en ? 'Next' : 'Sắp ra mắt'}: Sprint v${p.sprint}.0`}</small>
                    </div>
                  </div>
                `;
              }).join('');
            })()}
          </div>
        </div>

        <div class="roadmap-milestone">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div>
              <div style="font-size:10px;color:var(--accent);font-weight:800">◎ ${en ? 'ACTIVE MILESTONE' : 'CỘT MỐC HIỆN TẠI'}</div>
              <div style="font-size:16px;font-weight:800">${info.doneAll ? (en ? 'ALL MILESTONES SHIPPED 🏆' : 'ĐÃ HOÀN THÀNH TOÀN BỘ 🏆') : m.version}</div>
            </div>
            <span class="pr-pill ${info.ready ? 'ready' : ''}">${info.doneAll ? 'CLOSED' : 'OPEN'}</span>
          </div>

          <div style="display:flex;justify-content:space-between;font-size:11px;margin-top:8px">
            <span>${en ? 'Build Integrity' : 'Tiến độ Build'}</span>
            <strong style="color:var(--accent)">${info.doneAll ? 100 : info.pct}%</strong>
          </div>
          <div class="pr-bar"><div class="pr-fill" style="width:${info.doneAll ? 100 : info.pct}%"></div></div>

          ${!info.doneAll ? `
            <div class="rm-checklist">
              <div class="rm-row ${info.bugsOk ? 'ok' : ''}">
                <span>${info.bugsOk ? '✅' : '○'} ${en ? 'Bugs squashed' : 'Bug đã sửa'}</span>
                <span>${s.stats.bugsFixed} / ${m.bugsReq}</span>
              </div>
              <div class="rm-row ${info.backOk ? 'ok' : ''}">
                <span>${info.backOk ? '✅' : '○'} ${en ? 'Backlog tasks shipped' : 'Thẻ Backlog đã ship'}</span>
                <span>${s.backlogShipped} / ${m.backlogReq}</span>
              </div>
              <div class="rm-row ${info.linesOk ? 'ok' : ''}">
                <span>${info.linesOk ? '✅' : '○'} ${en ? 'Lines produced' : 'Tổng Lines đã viết'}</span>
                <span>${bn.format(s.totalLines)} / ${bn.format(m.linesReq)}</span>
              </div>
            </div>

            <div class="rm-rewards">
              <div>⭐ <strong>+${m.rewardCoins} Tech Coins (🪙)</strong></div>
              <div>⚙️ <strong>+${m.autoBonusPct}% ${en ? 'Auto Production (permanent)' : 'Tốc độ Auto (vĩnh viễn)'}</strong></div>
            </div>

            <button class="merge-btn" data-claim-milestone="1" ${info.ready ? '' : 'disabled'}>
              ${info.ready
                ? `${en ? 'Claim Milestone' : 'Nhận Cột Mốc'} (${m.version}) ✓`
                : (en ? 'Complete all 3 checks to Claim' : 'Hoàn thành cả 3 mục để nhận')}
            </button>
          ` : ''}
        </div>

        <div class="section-head" style="margin-top:4px">
          <span>🌿 MINOR RELEASES</span>
          <span class="section-meta">${openCount} ${en ? 'Open Tasks' : 'Mục chưa nhận'}</span>
        </div>

        <div class="cards-list">
          ${minors.map(mr => {
            const claimed = !!(s.claimedMinors && s.claimedMinors[mr.id]);
            const prog = eco.getMinorProgress(mr);
            const pct = Math.min(100, Math.round((prog / mr.goal) * 100));
            const ready = !claimed && prog >= mr.goal;
            return `
              <div class="upg-card" style="flex-direction:column;align-items:stretch;gap:6px">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <strong style="color:var(--green)">⑂ ${mr.ver}</strong>
                  <span class="pr-pill ${claimed ? 'ready' : ''}">${claimed ? (en ? 'Merged ✓' : 'Đã nhận ✓') : (ready ? (en ? 'Ready!' : 'Sẵn sàng!') : (en ? 'In Progress' : 'Đang làm'))}</span>
                </div>
                <div style="font-weight:700;font-size:12px">${en ? mr.titleEn : mr.titleVi}</div>
                <div class="ticket-bar"><div class="ticket-fill" style="width:${pct}%"></div></div>
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px">
                  <span style="color:var(--text-dim)">${Math.min(prog, mr.goal)} / ${mr.goal} • <strong style="color:var(--accent)">${en ? mr.rewardEn : mr.rewardVi}</strong></span>
                  ${ready ? `<button class="ship-btn" data-claim-minor="${mr.id}">${en ? 'Claim ✓' : 'Nhận ✓'}</button>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  return { renderHtml };
})();
