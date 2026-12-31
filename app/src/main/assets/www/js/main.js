// Application Bootstrap
(function () {
  function boot() {
    const VC = window.VibeCode;
    const { loaded, offlineSec } = VC.Storage.load();
    const s = VC.State.data;

    document.documentElement.lang = s.lang || 'vi';
    VC.Views.applyTheme(s.theme || 'github-dark');
    VC.I18n.applyDom();
    VC.Economy.ensureBacklog();

    VC.DeskCanvas.init();
    VC.Editor.init();
    VC.Logs.init();
    if (VC.EventsUI) VC.EventsUI.init();
    if (VC.AssistantUI) VC.AssistantUI.init();
    if (VC.LearnView) VC.LearnView.init();
    if (VC.PomodoroUI) VC.PomodoroUI.init();
    VC.Views.init();

    // Respect saved desk collapse state
    if (s.deskCollapsed) {
      document.getElementById('deskCanvasWrap').classList.add('collapsed');
      document.getElementById('btnToggleDesk').textContent = '▸';
    }

    // Offline Productivity Report (if away >= 30s and Auto rate > 0)
    const offLv = (s.techLevels && s.techLevels.offline_prod) || 0;
    const eff = Math.min(1.5, 0.75 + offLv * 0.075);
    const vibeOfflineUnits = (loaded && offlineSec >= 30 && VC.Economy.simulateOfflineVibeSystems)
      ? VC.Economy.simulateOfflineVibeSystems(offlineSec, eff) : 0;
    const autoRate = VC.Economy.getAutoRate();
    if (loaded && offlineSec >= 30 && autoRate > 0) {
      const earned = Math.floor(autoRate * offlineSec * eff);
      const cps = VC.Economy.getCommitsPerSec();
      const prodCpm = VC.Economy.getProductCommitsPerMin ? VC.Economy.getProductCommitsPerMin() : 0;
      const prodCommits = Math.floor((prodCpm / 60) * offlineSec * eff);
      const earnedCommits = Math.floor(cps * offlineSec * eff) + prodCommits;
      let dauGained = 0;
      if ((s.activeUsers || 0) > 0 && Array.isArray(s.shippedProducts) && s.shippedProducts.length > 0) {
        dauGained = Math.floor(s.activeUsers * Math.min(0.25, (offlineSec / 3600) * 0.03));
        s.activeUsers += dauGained;
      }
      if (earned > 0) {
        VC.Economy.addLines(earned);
        if (earnedCommits > 0) s.commits += earnedCommits;
        const en = s.lang === 'en';
        const td = Math.round(s.techDebt || 0);
        const devoted = !!(VC.AriaExtras && VC.AriaExtras.isDevotedMode && VC.AriaExtras.isDevotedMode());
        const aName = (s.assistant && s.assistant.name) || 'Aria';
        let ariaLine = '';
        if (devoted) {
          const u = VC.AriaExtras.getDevotedCallName();
          ariaLine = en
            ? `💖 Welcome back, ${u}! ${aName} kept every server warm and safe while you were away ✨`
            : `💖 Mừng ${u} đã quay lại! Suốt lúc vắng, ${aName} vẫn canh server êm ru đợi ${u} về nè ✨`;
        } else {
          ariaLine = td >= 70
            ? (en ? '⚠️ Your Intern pushed directly to main twice while Tech Debt was high!' : '⚠️ Intern đã force-push lên main 2 lần lúc Tech Debt đang cao!')
            : (en ? '✨ CI/CD stayed green while you slept — zero Friday outages!' : '✨ CI/CD xanh mướt suốt lúc bạn nghỉ — 0 sự cố sập server!');
        }
        VC.Views.openModal(`🌙 ${VC.I18n.t('offlineTitle')}`, `
          <p>${en
            ? `Your Devs & AI coded for <strong>${VC.BigNum.formatTime(offlineSec)}</strong> (${Math.round(eff * 100)}% efficiency).`
            : `Đội ngũ AI & Dev đã tự động viết code trong <strong>${VC.BigNum.formatTime(offlineSec)}</strong> (hiệu suất ${Math.round(eff * 100)}%).`
          }</p>
          <div style="font-size:21px;font-weight:800;color:var(--green);text-align:center;padding:8px 0">
            +${VC.BigNum.format(earned)} Lines${earnedCommits > 0 ? ` • +${VC.BigNum.formatInt(earnedCommits)}₡` : ''}
          </div>
          ${vibeOfflineUnits > 0 ? `<div style="text-align:center;font-size:11px;color:var(--purple);margin-bottom:4px">♾️ ${en ? `VibeSys produced +${VC.BigNum.format(vibeOfflineUnits)} units offline` : `Dây chuyền VibeSys đẻ thêm +${VC.BigNum.format(vibeOfflineUnits)} đơn vị lúc offline`}</div>` : ''}
          ${dauGained > 0 ? `<div style="text-align:center;font-size:11px;color:var(--accent);margin-bottom:6px">🚀 ${en ? `Shipped Products grew +${VC.BigNum.formatInt(dauGained)} DAU (+${VC.BigNum.formatInt(prodCommits)}₡ SaaS)` : `Sản phẩm đã ship tăng +${VC.BigNum.formatInt(dauGained)} DAU (+${VC.BigNum.formatInt(prodCommits)}₡ SaaS)`}</div>` : ''}
          <div class="aria-box" style="font-size:11px;color:${devoted ? '#f9a8d4' : 'var(--text-dim)'};${devoted ? 'border-color:rgba(244,114,182,0.5)' : ''}">${ariaLine}</div>
          <button id="btnClaimOffline" class="merge-btn">${VC.I18n.t('offlineClaim')}</button>
        `);
        document.getElementById('btnClaimOffline').addEventListener('click', () => {
          if (devoted && VC.Audio && VC.Audio.warmChime) VC.Audio.warmChime();
          VC.Views.closeModal();
          VC.Views.renderAll();
        });
      }
    }

    VC.Views.applyProgressiveVisibility();
    VC.Views.renderAll();

    // 1-Tap Device Transfer Link Handler (#save=VC2-...)
    if (location.hash && location.hash.startsWith('#save=')) {
      const rawHashCode = decodeURIComponent(location.hash.slice(6)).trim();
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
      if (rawHashCode.length >= 16) {
        const en = s.lang === 'en';
        VC.Views.openModal(en ? '📱 1-Tap Save Transfer Detected' : '📱 Phát Hiện Link Chuyển Save', `
          <p>${en
            ? 'You opened a <strong>1-Tap Save Transfer Link</strong> from another device. Load this Save and replace local progress?'
            : 'Bạn vừa mở <strong>Link Chuyển Save 1 Chạm</strong> từ thiết bị khác. Nạp Save này và ghi đè tiến độ hiện tại trên máy?'}</p>
          <div class="aria-box" style="font-size:11px;color:var(--green)">
            🛡️ ${en ? 'Tamper-proof VC2 signature will be verified before loading.' : 'Hệ thống sẽ xác thực chữ ký VC2 chống sửa trước khi nạp.'}
          </div>
          <div class="review-actions">
            <button id="btnCancelHashImport" class="btn-sec">${en ? 'Cancel' : 'Hủy'}</button>
            <button id="btnConfirmHashImport" class="merge-btn">📥 ${en ? 'Load Save Now' : 'Nạp Save Ngay'}</button>
          </div>
        `);
        document.getElementById('btnCancelHashImport').addEventListener('click', () => VC.Views.closeModal());
        document.getElementById('btnConfirmHashImport').addEventListener('click', async () => {
          const res = await VC.Storage.importCompact(rawHashCode);
          if (res && res.ok) {
            VC.Views.closeModal();
            VC.Views.applyTheme(VC.State.data.theme);
            VC.I18n.applyDom();
            if (VC.AssistantUI) VC.AssistantUI.syncLanguageUi();
            VC.Views.applyProgressiveVisibility();
            VC.Views.renderAll();
            VC.Views.showToast(VC.I18n.t('saveImported'), true);
          } else {
            VC.Views.showToast(res && res.reason === 'tampered'
              ? (en ? '🚨 Transfer link rejected: tampered save!' : '🚨 Từ chối nạp: Link Save bị sửa hoặc sai chữ ký!')
              : VC.I18n.t('saveInvalid'), true);
          }
        });
      }
    }

    // Refresh UI smoothly in-place (zero innerHTML churn / zero dropped clicks)
    VC.Loop.subscribe(() => {
      VC.Views.refreshLiveValues();
    });

    // Prevent iOS Safari pinch/double-tap auto-zoom without breaking scroll or canvas hitboxes
    document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
    document.addEventListener('gesturechange', (e) => e.preventDefault(), { passive: false });
    document.addEventListener('dblclick', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag !== 'INPUT' && tag !== 'TEXTAREA') e.preventDefault();
    }, { passive: false });

    VC.Loop.start();
  }

  // Register PWA Offline Service Worker & capture native Install prompt
  window.VibeCode.deferredInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.VibeCode.deferredInstallPrompt = e;
  });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    const hadController = !!navigator.serviceWorker.controller;
    let swReloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !swReloaded) {
        swReloaded = true;
        location.reload();
      }
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
        reg.update().catch(() => {});
      }).catch(() => {});
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
