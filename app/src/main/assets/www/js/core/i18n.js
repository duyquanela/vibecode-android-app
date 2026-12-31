// Bilingual Vietnamese / English dictionary
window.VibeCode = window.VibeCode || {};

window.VibeCode.I18n = (function () {
  const STRINGS = {
    vi: {
      deskTitle: 'GÓC LÀM VIỆC 32-BIT',
      kbHint: 'Bấm phím bất kỳ = Gõ code',
      logsTitle: 'SYSTEM LOGS (Chạm dòng đỏ để Fix Bug!)',
      bugsFixed: 'Đã sửa',
      backlogTitle: 'BACKLOG TICKETS',
      boostsTitle: 'BOOSTS KÍCH HOẠT',
      shopTitle: 'CỬA HÀNG NÂNG CẤP',
      learnTitle: 'LỘ TRÌNH & TECH STACK',
      moreTitle: 'HỒ SƠ & CÀI ĐẶT',
      navCode: 'Code',
      navShop: 'Shop',
      navMerge: 'Merge',
      navLearn: 'Learn',
      navMore: 'More',
      buy: 'Mua',
      ship: 'Ship ✓',
      activate: 'Kích hoạt',
      active: 'Đang chạy',
      mergeReady: 'Sẵn sàng Merge Pull Request!',
      mergeBlocked: 'Chưa đủ Lines of Code để Merge',
      mergeBtn: 'Merge pull request',
      destructiveTitle: 'Hành động Reset Codebase (Prestige)',
      destructiveDesc: 'Merge PR này sẽ format codebase hiện tại (reset Lines & nâng cấp Shop) để nhận Tech Coins (🪙) vĩnh viễn, ra mắt sản phẩm mới và sang Sprint tiếp theo với hệ số nhân cao hơn.',
      offlineTitle: 'Báo Cáo Thu Nhập Offline',
      offlineClaim: 'Nhận ngay!',
      bugCaught: 'Đã Fix Bug!',
      prMerged: 'Merge Pull Request thành công!',
      saveExported: 'Đã sao chép mã Save Base64!',
      saveImported: 'Nhập mã Save thành công!',
      saveInvalid: 'Mã Save không hợp lệ!',
      resetConfirm: 'Bạn chắc chắn muốn xóa toàn bộ tiến độ và chơi lại từ đầu?',
      rankTitle: 'Cấp bậc hiện tại (thăng cấp qua Chuyển Cấp với Aria)',
      commitsTitle: 'Commits (₡) — Tài nguyên vận hành',
      coinsTitle: 'Tech Coins (🪙) — Tiền tệ Prestige vĩnh viễn',
      clockTitle: 'Thời gian thực',
      chillTitle: 'Âm thanh Lo-Fi & Mưa',
      soundTitle: 'Bật / Tắt âm thanh',
      expTitle: 'Bấm để mở Trợ Lý Kỹ Thuật Aria & Chuyển Cấp',
      botsTitle: 'Nâng cấp AI Hover-Bot & Code Bot',
      ariaTitle: 'Mở Trợ Lý Kỹ Thuật Aria & Chuyển Cấp',
      editorLangTitle: 'Ngôn ngữ Code Editor',
      toggleDeskTitle: 'Thu gọn / Mở rộng',
      chatFabTitle: 'Chat & Micro với Trợ Lý Aria',
      voiceTitle: 'Bật/tắt giọng nói TTS',
      closeTitle: 'Đóng',
      clearPrivateTitle: 'Xóa lịch sử nói chuyện riêng',
      incognitoTitle: 'Không lưu dấu vết (tự xóa khi đóng)',
      pinLockTitle: 'Khóa Mã PIN Riêng Tư',
      micTitle: 'Nói qua Micro (Web Speech API)',
      pomodoroTitle: 'Chế độ Pomodoro Focus (25p làm việc / 5p nghỉ)',
      typingModeTitle: 'Chuyển chế độ Gõ Vibe / Gõ Code Thật (Real Typing)',
      runCodeTitle: 'Chạy thử file code để nhận thưởng Clean Compile',
      editCustomTitle: 'Chỉnh sửa file code của riêng bạn'
    },
    en: {
      deskTitle: '32-BIT DEV DESK',
      kbHint: 'Press any key = Write code',
      logsTitle: 'SYSTEM LOGS (Tap red errors to Fix!)',
      bugsFixed: 'Fixed',
      backlogTitle: 'BACKLOG TICKETS',
      boostsTitle: 'ACTIVE BOOSTS',
      shopTitle: 'UPGRADE SHOP',
      learnTitle: 'CAREER & TECH STACK',
      moreTitle: 'PROFILE & SETTINGS',
      navCode: 'Code',
      navShop: 'Shop',
      navMerge: 'Merge',
      navLearn: 'Learn',
      navMore: 'More',
      buy: 'Buy',
      ship: 'Ship ✓',
      activate: 'Activate',
      active: 'Running',
      mergeReady: 'Ready to Merge Pull Request!',
      mergeBlocked: 'Required lines of code not met',
      mergeBtn: 'Merge pull request',
      destructiveTitle: 'Destructive Action (Prestige)',
      destructiveDesc: 'Merging this PR formats your codebase (resets Lines & Shop upgrades) in exchange for permanent Tech Coins (🪙), a newly shipped Product, and a higher Sprint multiplier.',
      offlineTitle: 'Offline Productivity Report',
      offlineClaim: 'Claim Lines!',
      bugCaught: 'Bug Squashed!',
      prMerged: 'Pull Request Merged!',
      saveExported: 'Base64 Save copied!',
      saveImported: 'Save imported successfully!',
      saveInvalid: 'Invalid Save string!',
      resetConfirm: 'Are you sure you want to wipe all progress and restart?',
      rankTitle: 'Current Career Rank (promoted via Aria Ascension)',
      commitsTitle: 'Commits (₡) — Operational Currency',
      coinsTitle: 'Tech Coins (🪙) — Permanent Prestige Currency',
      clockTitle: 'Real-time clock',
      chillTitle: 'Lo-Fi & Rain Ambience',
      soundTitle: 'Toggle Sound',
      expTitle: 'Click to open Tech Advisor Aria & Ascension',
      botsTitle: 'Upgrade AI Hover-Bot & Code Bot',
      ariaTitle: 'Open Tech Advisor Aria & Ascension',
      editorLangTitle: 'Code Editor Language',
      toggleDeskTitle: 'Collapse / Expand',
      chatFabTitle: 'Chat & Mic with Advisor Aria',
      voiceTitle: 'Toggle TTS Voice',
      closeTitle: 'Close',
      clearPrivateTitle: 'Clear private chat history',
      incognitoTitle: 'Ephemeral mode (auto-wipe on close)',
      pinLockTitle: 'Private Vault PIN Lock',
      micTitle: 'Speak via Microphone (Web Speech API)',
      pomodoroTitle: 'Pomodoro Focus Mode (25m Focus / 5m Break)',
      typingModeTitle: 'Toggle Vibe Tap / Real Typing Mode',
      runCodeTitle: 'Run completed file for Clean Compile bonus',
      editCustomTitle: 'Edit your custom code file'
    }
  };

  function t(key) {
    const lang = (window.VibeCode.State && window.VibeCode.State.data.lang) || 'vi';
    return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.en[key] || key;
  }

  function applyDom() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      el.textContent = t(k);
    });
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const k = el.getAttribute('data-i18n-title');
      el.setAttribute('title', t(k));
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      const k = el.getAttribute('data-i18n-aria');
      el.setAttribute('aria-label', t(k));
    });
  }

  return { t, applyDom };
})();
