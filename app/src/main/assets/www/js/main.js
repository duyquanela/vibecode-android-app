// Application Bootstrap
(function () {
  function boot() {
    const VC = window.VibeCode;
    const { loaded, offlineSec } = VC.Storage.load();
    const s = VC.State.data;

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
    if (VC.StockUI) VC.StockUI.init();
    VC.Views.init();

    // Respect saved desk collapse state
    if (s.deskCollapsed) {
      document.getElementById('deskCanvasWrap').classList.add('collapsed');
      document.getElementById('btnToggleDesk').textContent = '▸';
    }

    // Offline Productivity Report (if away >= 30s and Auto rate > 0)
    const autoRate = VC.Economy.getAutoRate();
    if (loaded && offlineSec >= 30 && autoRate > 0) {
      const offLv = (s.techLevels && s.techLevels.offline_prod) || 0;
      const eff = Math.min(1.5, 0.5 + offLv * 0.1);
      const earned = Math.floor(autoRate * offlineSec * eff);
      const cps = VC.Economy.getCommitsPerSec();
      const earnedCommits = Math.floor(cps * offlineSec * eff);
      if (earned > 0) {
        VC.Economy.addLines(earned);
        if (earnedCommits > 0) s.commits += earnedCommits;
        const en = s.lang === 'en';
        const td = Math.round(s.techDebt || 0);
        const flavor = td >= 70
          ? (en ? '⚠️ Your Intern pushed directly to main twice while Tech Debt was high!' : '⚠️ Intern đã force-push lên main 2 lần lúc Tech Debt đang cao!')
          : (en ? '✨ CI/CD stayed green while you slept — zero Friday outages!' : '✨ CI/CD xanh mướt suốt lúc bạn ngủ — 0 sự cố sập server!');
        VC.Views.openModal(`🌙 ${VC.I18n.t('offlineTitle')}`, `
          <p>${en
            ? `Your Devs & AI coded for <strong>${VC.BigNum.formatTime(offlineSec)}</strong> (${Math.round(eff * 100)}% efficiency).`
            : `Đội ngũ AI & Dev đã tự động viết code trong <strong>${VC.BigNum.formatTime(offlineSec)}</strong> (hiệu suất ${Math.round(eff * 100)}%).`
          }</p>
          <div style="font-size:22px;font-weight:800;color:var(--green);text-align:center;padding:8px 0">
            +${VC.BigNum.format(earned)} Lines${earnedCommits > 0 ? ` • +${VC.BigNum.formatInt(earnedCommits)}₡` : ''}
          </div>
          <div class="aria-box" style="font-size:11px;color:var(--text-dim)">${flavor}</div>
          <button id="btnClaimOffline" class="merge-btn">${VC.I18n.t('offlineClaim')}</button>
        `);
        document.getElementById('btnClaimOffline').addEventListener('click', () => {
          VC.Views.closeModal();
          VC.Views.renderAll();
        });
      }
    }

    VC.Views.applyProgressiveVisibility();
    VC.Views.renderAll();

    // Refresh UI smoothly in-place (zero innerHTML churn / zero dropped clicks)
    VC.Loop.subscribe(() => {
      VC.Views.refreshLiveValues();
    });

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
