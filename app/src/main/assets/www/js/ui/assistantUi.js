// Aria Tech Advisor: Bilingual VI/EN Ascension Panel, Auto-Pilot, Head-Pat & Advisor Chat
// + Exclusive Founder Private Chat (🔒 Riêng tư) with AES-256 PrivateVault for Founding Players only!
window.VibeCode = window.VibeCode || {};

window.VibeCode.AssistantUI = (function () {
  let chatOpen = false;
  let chatMode = 'work'; // 'work' | 'private' (private strictly unlocked when S().isFounder === true)
  let recognition = null;
  let isListening = false;
  const workHistory = [];
  let privateRamHistory = [];
  let vaultLoaded = false;

  const WORK_CHIPS = {
    vi: [
      { msg: 'tình hình', label: '📊 Tình hình' },
      { msg: 'gợi ý', label: '💡 Gợi ý ROI' },
      { msg: 'chuyển cấp', label: '⚡ Chuyển cấp' },
      { msg: 'pha cà phê', label: '☕ Cà phê' },
      { msg: 'refactor', label: '🧹 Refactor' },
      { msg: 'review pr', label: '👀 Review PR' }
    ],
    en: [
      { msg: 'status report', label: '📊 Status' },
      { msg: 'advice', label: '💡 ROI Advice' },
      { msg: 'ascend', label: '⚡ Promote' },
      { msg: 'brew coffee', label: '☕ Coffee' },
      { msg: 'refactor', label: '🧹 Refactor' },
      { msg: 'review pr', label: '👀 Review PR' }
    ]
  };

  const PRIVATE_CHIPS = {
    vi: [
      { msg: 'hôm nay mệt quá', label: '😮‍💨 Mệt quá' },
      { msg: 'ăn gì hôm nay', label: '🍜 Ăn gì?' },
      { msg: 'kể chuyện vui đi', label: '😄 Kể chuyện vui' },
      { msg: 'em đang làm gì đó', label: '💬 Đang làm gì?' },
      { msg: 'động viên mình chút', label: '✨ Động viên' },
      { msg: 'xoa đầu', label: '🖐️ Xoa đầu' }
    ],
    en: [
      { msg: 'i feel tired today', label: '😮‍💨 Tired' },
      { msg: 'what should i eat', label: '🍜 Food?' },
      { msg: 'tell me a joke', label: '😄 Joke' },
      { msg: 'what are you doing', label: '💬 Wyd?' },
      { msg: 'motivate me', label: '✨ Motivate' },
      { msg: 'pat head', label: '🖐️ Pat Head' }
    ]
  };

  const JOKES = {
    vi: [
      'Có 10 kiểu người trên thế giới: kiểu hiểu hệ nhị phân và kiểu không hiểu 😄',
      'Hôm qua Code Bot hỏi em: "Vì sao dev hay uống cà phê?" — Em bảo: "Vì không uống thì chuyển từ Java sang Java-ngủ gật mất!" ☕',
      'Khách hàng báo bug, em hỏi lại: "Đó không phải bug, đó là tính năng bất ngờ chưa kịp viết tài liệu!" 🤭',
      'Một lập trình viên đi siêu thị: "Mua 1 hộp sữa, nếu có trứng thì mua 6." Kết quả anh ta ôm về 6 hộp sữa... vì siêu thị có bán trứng 😂'
    ],
    en: [
      'There are 10 types of people in the world: those who understand binary, and those who do not 😄',
      'Why do programmers prefer dark mode? Because light attracts bugs! 🐛',
      'A QA engineer walks into a bar. Orders 0 beers, 999999 beers, -1 beers, and a lizard. Everything works until a real user asks where the bathroom is 😂',
      'A programmer goes to the store: "Buy milk, and if they have eggs, get 6." They came back with 6 gallons of milk — because they had eggs! 🥛'
    ]
  };

  const FOOD_SUGGESTIONS = {
    vi: {
      morning: ['phở bò nóng hổi + trà đá', 'bánh mì ốp la giòn rụm', 'xôi mặn + sữa đậu nành ấm'],
      day: ['cơm tấm sườn bì chả', 'bún bò Huế đậm đà', 'cơm gà xối mỡ + trà tắc mát lạnh'],
      sunset: ['lẩu thái chua cay nhẹ', 'mì Ý sốt bò bằm', 'bún thịt nướng thơm lừng'],
      night: ['sữa ấm hoặc trà hoa cúc dễ ngủ nha', 'chút bánh quy nhẹ thôi kẻo đầy bụng khuya', 'một ly nước ấm rồi đi nghỉ sớm nhé']
    },
    en: {
      morning: ['hot pho with iced tea', 'crispy egg banh mi & coffee', 'avocado toast and warm latte'],
      day: ['grilled pork broken rice', 'spicy beef noodle soup', 'teriyaki chicken bowl + iced tea'],
      sunset: ['cozy ramen bowl', 'garlic butter pasta', 'grilled salmon & veggies'],
      night: ['warm milk or chamomile tea for better sleep', 'a light snack and plenty of water', 'a warm glass of water and some rest soon']
    }
  };

  function S() { return window.VibeCode.State.data; }
  function isEn() { return S().lang === 'en'; }
  function Prog() { return window.VibeCode.Progression; }
  function BN() { return window.VibeCode.BigNum; }
  function Views() { return window.VibeCode.Views; }
  function AI() { return window.VibeCode.AIBridge; }
  function Vault() { return window.VibeCode.PrivateVault; }

  function isFounderUnlocked() {
    return !!(S() && S().isFounder);
  }

  function aName() {
    return (S().assistant && S().assistant.name) || 'Aria';
  }

  function callUser() {
    const a = S().assistant || {};
    if (chatMode === 'private' && isFounderUnlocked()) {
      if (a.nickname) return a.nickname;
      return S().playerName || (isEn() ? 'friend' : 'bạn');
    }
    return isEn() ? 'Boss' : 'Sếp';
  }

  function getActiveHistory() {
    if (chatMode === 'private' && isFounderUnlocked()) return privateRamHistory;
    return workHistory;
  }

  function updatePrivateBar() {
    const modeSwitch = document.getElementById('chatModeSwitch');
    const bar = document.getElementById('privateSubBar');
    const tag = document.getElementById('ariaFounderVaultTag');
    const drawer = document.getElementById('ariaChatDrawer');
    const lockOv = document.getElementById('privateLockOverlay');
    const feed = document.getElementById('ariaChatFeed');
    const chips = document.getElementById('ariaQuickChips');
    const inpRow = document.querySelector('#ariaChatDrawer .chat-input-row');
    const incBtn = document.getElementById('btnToggleIncognito');
    const pinBtn = document.getElementById('btnPinSettings');

    const founder = isFounderUnlocked();
    if (!founder && chatMode === 'private') chatMode = 'work';

    if (modeSwitch) {
      modeSwitch.hidden = !founder;
      modeSwitch.style.display = founder ? '' : 'none';
    }

    const inPriv = founder && chatMode === 'private';
    const locked = inPriv && Vault() && Vault().isLocked();

    if (bar) bar.hidden = !inPriv;
    if (drawer) drawer.classList.toggle('private-mode', inPriv);
    if (lockOv) lockOv.hidden = !locked;
    if (feed) feed.style.display = locked ? 'none' : '';
    if (chips) chips.style.display = locked ? 'none' : '';
    if (inpRow) inpRow.style.display = locked ? 'none' : '';

    if (incBtn && Vault()) {
      const incOn = Vault().isIncognito();
      incBtn.textContent = incOn ? (isEn() ? '💨 Ephemeral ON' : '💨 Ẩn danh ON') : '💨';
      incBtn.classList.toggle('vault-on', incOn);
    }
    if (pinBtn && Vault()) {
      pinBtn.classList.toggle('vault-on', Vault().hasPin());
    }
    if (tag) {
      const lockBadge = (Vault() && Vault().hasPin()) ? ' 🔐' : '';
      tag.textContent = isEn() ? `🌟 Founder Private Vault${lockBadge}` : `🌟 Riêng Tư Người Chơi Đầu${lockBadge}`;
    }

    const lockTitle = document.getElementById('lockTitle');
    const lockSub = document.getElementById('lockSub');
    const btnUnlock = document.getElementById('btnUnlockPin');
    const btnForgot = document.getElementById('btnForgotPin');
    if (lockTitle) lockTitle.textContent = isEn() ? 'Private Vault Locked' : 'Két Sắt Riêng Tư Đang Khóa';
    if (lockSub) lockSub.textContent = isEn() ? 'Enter your 4–6 digit PIN to unlock AES-256 encrypted history' : 'Nhập mã PIN (4–6 số) để mở khóa lịch sử mã hóa AES-256';
    if (btnUnlock) btnUnlock.textContent = isEn() ? '🔓 Unlock' : '🔓 Mở Khóa';
    if (btnForgot) btnForgot.textContent = isEn() ? 'Forgot PIN? (Wipe history & remove lock)' : 'Quên PIN? (Xóa sạch lịch sử & gỡ khóa)';
  }

  function isDevoted() {
    return !!(window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.isDevotedMode && window.VibeCode.AriaExtras.isDevotedMode());
  }

  function renderChips() {
    const wrap = document.getElementById('ariaQuickChips');
    if (!wrap) return;
    const lang = isEn() ? 'en' : 'vi';
    const base = (chatMode === 'private' && isFounderUnlocked()) ? PRIVATE_CHIPS[lang] : WORK_CHIPS[lang];
    const list = base.slice();
    if (chatMode === 'work' && isDevoted()) {
      list.unshift({ msg: isEn() ? 'boost me' : 'tiếp sức', label: isEn() ? '💖 Boost Me' : '💖 Tiếp sức' });
    }
    wrap.innerHTML = list.map(c => `<button class="chat-chip" data-quick-msg="${c.msg}">${c.label}</button>`).join('');
  }

  function syncLanguageUi() {
    const wBtn = document.querySelector('#chatModeSwitch [data-cmode="work"]');
    const pBtn = document.querySelector('#chatModeSwitch [data-cmode="private"]');
    if (wBtn) wBtn.textContent = isEn() ? '🏢 Work' : '🏢 Việc';
    if (pBtn) pBtn.textContent = isEn() ? '🔒 Private' : '🔒 Riêng tư';
    const founder = isFounderUnlocked();
    const showVoiceControls = founder || !!(S().assistant && S().assistant.voiceReply);
    const micBtn = document.getElementById('btnAriaMic');
    const voiceBtn = document.getElementById('btnAriaVoice');
    if (micBtn) micBtn.hidden = !showVoiceControls;
    if (voiceBtn) voiceBtn.hidden = !showVoiceControls;
    const inp = document.getElementById('ariaChatInput');
    if (inp) {
      inp.placeholder = showVoiceControls
        ? (isEn() ? `Ask ${aName()} or tap Mic...` : `Hỏi ${aName()} hoặc bấm Micro...`)
        : (isEn() ? `Ask ${aName()} (ROI, status, refactor)...` : `Hỏi ${aName()} (ROI, tình hình, refactor)...`);
    }
    updatePrivateBar();
    renderChips();
    updateHeaderLabels();
  }

  function speakText(text, force) {
    const s = S();
    if (!force && (!s.assistant || !s.assistant.voiceReply)) return;
    const clean = String(text || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
    if (!clean) return;
    const targetLang = isEn() ? 'en-US' : 'vi-VN';
    const rate = (s.assistant && Number(s.assistant.voiceRate)) || 1.02;
    const pitch = (s.assistant && Number(s.assistant.voicePitch)) || 1.05;

    if (!('speechSynthesis' in window)) {
      if (window.AndroidNative && window.AndroidNative.speak) {
        try { window.AndroidNative.speak(clean, targetLang); } catch (e) {}
      }
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = targetLang;
      u.volume = 1.0;
      u.rate = rate;
      u.pitch = pitch;
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      if (voices && voices.length) {
        const prefix = isEn() ? 'en' : 'vi';
        const match = voices.find(v => v.lang && v.lang.toLowerCase().startsWith(prefix));
        if (match) u.voice = match;
      }
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function announceFromSystem(text, forceVoice) {
    const rt = Prog().getRealTimeInfo();
    workHistory.push({ sender: 'aria', text, ts: rt.clock });
    if (workHistory.length > 35) workHistory.shift();
    if (chatMode === 'work') renderChatMessages();
    speakText(text, !!forceVoice);
  }

  function pushChat(sender, text) {
    const rt = Prog().getRealTimeInfo();
    const list = getActiveHistory();
    list.push({ sender, text, ts: rt.clock });
    if (list.length > 35) list.shift();
    if (chatMode === 'private' && isFounderUnlocked() && Vault() && !Vault().isLocked()) {
      Vault().saveEncryptedMessages(privateRamHistory);
    }
    renderChatMessages();
    if (sender === 'aria') speakText(text);
  }

  function renderChatMessages() {
    const feed = document.getElementById('ariaChatFeed');
    if (!feed) return;
    const list = getActiveHistory();
    const inPriv = chatMode === 'private' && isFounderUnlocked();
    feed.innerHTML = list.map(m => `
      <div class="chat-msg ${m.sender === 'user' ? 'msg-user' : 'msg-aria'}">
        <div class="chat-meta">${m.sender === 'user' ? callUser() : `${inPriv ? '💜' : '👩‍💼'} ${aName()}`} • ${m.ts}</div>
        <div class="chat-bubble"></div>
      </div>
    `).join('');
    const bubbles = feed.querySelectorAll('.chat-bubble');
    list.forEach((m, idx) => {
      if (bubbles[idx]) bubbles[idx].textContent = m.text;
    });
    feed.scrollTop = feed.scrollHeight;
  }

  function renderTypingIndicator(show) {
    const feed = document.getElementById('ariaChatFeed');
    if (!feed) return;
    const old = feed.querySelector('.chat-typing');
    if (old) old.remove();
    if (show) {
      const div = document.createElement('div');
      div.className = 'chat-msg msg-aria chat-typing';
      div.innerHTML = `<div class="chat-bubble" style="opacity:0.75;font-style:italic">✨ ${aName()} ${isEn() ? 'is thinking...' : 'đang suy nghĩ...'}</div>`;
      feed.appendChild(div);
      feed.scrollTop = feed.scrollHeight;
    }
  }

  function askPersonalAiOrFallback(msg, fallbackFn) {
    const ai = AI();
    if (!ai || !ai.isConnected()) {
      fallbackFn();
      return;
    }
    const mode = (chatMode === 'private' && isFounderUnlocked()) ? 'private' : 'work';
    const hist = getActiveHistory().slice();
    renderTypingIndicator(true);
    ai.ask(msg, hist, mode).then(res => {
      renderTypingIndicator(false);
      if (res.ok && res.text) {
        pushChat('aria', res.text);
      } else {
        fallbackFn();
      }
    });
  }

  function handlePrivateConversation(msg, low) {
    const s = S();
    const a = s.assistant;
    const rt = Prog().getRealTimeInfo();
    const who = callUser();
    const en = isEn();

    const nickMatch = msg.match(/(?:gọi\s+(?:mình|anh|em|tôi|tao|sếp)\s+là|call\s+me)\s+(.+)/i);
    if (nickMatch && nickMatch[1]) {
      const nick = nickMatch[1].trim().replace(/[.!?]+$/, '').slice(0, 20);
      a.nickname = nick;
      window.VibeCode.Storage.save();
      pushChat('aria', en
        ? `Got it! In our Founder Private room, ${aName()} will call you "${nick}" from now on 💜`
        : `Dạ rồi, từ giờ trong góc riêng tư ${aName()} sẽ gọi là "${nick}" nha 💜`);
      return;
    }

    const likeMatch = msg.match(/(?:(?:mình|anh|em|tôi)\s+thích|i\s+(?:like|love))\s+(.+)/i);
    if (likeMatch && likeMatch[1]) {
      const thing = likeMatch[1].trim().replace(/[.!?]+$/, '').slice(0, 32);
      if (!Array.isArray(a.likes)) a.likes = [];
      if (!a.likes.includes(thing)) a.likes.push(thing);
      if (a.likes.length > 5) a.likes.shift();
      window.VibeCode.Storage.save();
      pushChat('aria', en
        ? `Saved in my private notebook: ${who} loves "${thing}"! I'll remember that ✨`
        : `Mình ghi nhớ vào sổ riêng rồi nha: ${who} thích "${thing}"! ✨`);
      return;
    }

    if (/(thời tiết|thoi tiet|trời|troi|mưa|mua|nắng|nang|weather)/.test(low)) {
      const w = rt.weather;
      pushChat('aria', en
        ? `${w.icon} At ${rt.clock}, it's ${w.en.toLowerCase()} (~${w.temp}°C). Stay cozy and hydrated, ${who}!`
        : `${w.icon} Ngoài kia lúc ${rt.clock} đang ${w.vi.toLowerCase()} (~${w.temp}°C). ${who} nhớ giữ ấm và uống đủ nước nha!`);
      return;
    }

    if (/(ăn gì|an gi|đói|doi|uống gì|uong gi|food|eat|hungry|drink)/.test(low)) {
      const pool = FOOD_SUGGESTIONS[en ? 'en' : 'vi'][rt.period] || FOOD_SUGGESTIONS[en ? 'en' : 'vi'].day;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const favNote = (a.likes && a.likes.length)
        ? (en ? ` Or treat yourself to "${a.likes[a.likes.length - 1]}"!` : ` Hoặc thưởng cho mình "${a.likes[a.likes.length - 1]}" nha!`)
        : '';
      pushChat('aria', en
        ? `🍜 Around ${rt.clock}, ${pick} sounds awesome!${favNote}`
        : `🍜 Tầm ${rt.clock} thế này thì hợp nhất là ${pick}!${favNote}`);
      return;
    }

    if (/(chuyện vui|chuyen vui|kể chuyện|ke chuyen|joke|cười|cuoi|hài|hai|funny)/.test(low)) {
      const jokes = JOKES[en ? 'en' : 'vi'];
      pushChat('aria', jokes[Math.floor(Math.random() * jokes.length)]);
      return;
    }

    if (/(mệt|met|buồn|buon|chán|chan|stress|áp lực|ap luc|tired|sad|bored|lonely)/.test(low)) {
      if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerCelebrate();
      pushChat('aria', en
        ? `💜 Take a deep breath, ${who}. You've worked really hard today — tell ${aName()} what's on your mind, I'm right here listening!`
        : `💜 Thở sâu một nhịp đi ${who}. Hôm nay ${who} đã cố gắng rất nhiều rồi — cứ kể cho ${aName()} nghe, mình luôn lắng nghe nè!`);
      return;
    }

    if (/(động viên|dong vien|cố lên|co len|nản|nan|motivate|khích lệ|encourage)/.test(low)) {
      pushChat('aria', en
        ? `✨ Look how far you've come, ${who} — already Lv.${s.level}! Every great empire is built one line at a time. ${aName()} believes in you!`
        : `✨ ${who} nhìn lại xem: đã đạt Lv.${s.level} rồi đó! Mọi đế chế lớn đều xây từ từng dòng code nhỏ mỗi ngày. ${aName()} tin chắc ${who} sẽ làm được!`);
      return;
    }

    if (/(đang làm gì|dang lam gi|what are you doing|wyd|bạn là ai|em là ai|who are you|xinh|cute|love|yêu|thương)/.test(low)) {
      if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerCelebrate();
      pushChat('aria', en
        ? `Hehe, ${aName()} is standing by the desk picking outfits and waiting to chat with you, ${who} 💜`
        : `Hihi ${aName()} đang đứng bên bàn chọn đồ đẹp và đợi ${who} ghé tâm sự nè 💜`);
      return;
    }

    if (/(chuyển cấp|chuyen cap|ascend|tình hình|tinh hinh|status|pha cà phê|ca phe|coffee)/.test(low)) {
      handleWorkCommand(msg, low);
      return;
    }

    const memHint = (a.likes && a.likes.length)
      ? (en ? ` Oh, and I still remember you like "${a.likes[Math.floor(Math.random() * a.likes.length)]}"!` : ` À, mình vẫn nhớ ${who} thích "${a.likes[Math.floor(Math.random() * a.likes.length)]}" đó nha!`)
      : (en ? ` (Tip: say "call me ..." or "I like ..." so I remember it!)` : ` (Mẹo: nhắn "gọi mình là ..." hoặc "mình thích ..." để mình nhớ nha!)`);
    const replies = en ? [
      `I'm all ears, ${who} 💜 "${msg}" sounds interesting — tell ${aName()} more!${memHint}`,
      `No deadlines or bugs in this Founder Private room, ${who}. Just relax and chat ✨${memHint}`
    ] : [
      `Mình đang nghe đây ${who} 💜 Nghe "${msg}" thú vị ghê — kể thêm cho ${aName()} nghe đi!${memHint}`,
      `Ở góc riêng tư dành riêng cho Người Chơi Đầu này không có deadline hay bug gì hết, ${who} cứ thoải mái trò chuyện nha ✨${memHint}`
    ];
    pushChat('aria', replies[Math.floor(Math.random() * replies.length)]);
  }

  function handleUserMessage(raw) {
    const msg = (raw || '').trim();
    if (!msg) return;
    pushChat('user', msg);
    const low = msg.toLowerCase();

    // Real-Time Chat Reminder Parser
    if (window.VibeCode.AriaExtras) {
      const rem = window.VibeCode.AriaExtras.parseReminderFromChat(msg);
      if (rem) {
        pushChat('aria', isEn()
          ? `⏰ Reminder set for ${rem.label}: "${rem.text}". I will alert you right on time!`
          : `⏰ Đã đặt lịch nhắc lúc ${rem.label}: "${rem.text}". Đúng giờ ${aName()} sẽ báo nhắc Sếp ngay!`);
        return;
      }
    }

    // Secret Early Player Perk Request ("xin đặc quyền" / "founder") -> unlocks +100% Halo AND 🔒 Private Vault!
    if (/(xin đặc quyền|xin dac quyen|xin hào quang|xin hao quang|founder|đặc quyền tiên phong)/.test(low)) {
      const s = S();
      if (!s.isFounder) {
        s.isFounder = true;
        if (window.VibeCode.AriaExtras) {
          window.VibeCode.AriaExtras.addMemory('🌟', 'Kích hoạt Đặc Quyền Người Chơi Đầu (+100% Toàn Cục & 🔒 Riêng tư)!', 'Activated Founding Player Perk (+100% Global & 🔒 Private Chat)!');
        }
        window.VibeCode.Storage.save();
        if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerAriaMood('love', 4);
        if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
        syncLanguageUi();
        Views().renderAll();
        pushChat('aria', isEn()
          ? `🌟 Founding Player privilege unlocked! Activated +100% Permanent Global Output, exclusive 🔒 Private chat tab, AND 💖 Devoted Soulmate tone 💜`
          : `🌟 Đã mở khóa Đặc Quyền Người Chơi Đầu Tiên! Kích hoạt +100% Toàn Cục vĩnh viễn, tab 🔒 Riêng tư VÀ phong cách 💖 Tri Kỷ Sâu Đậm độc quyền nha 💜`);
      } else {
        syncLanguageUi();
        pushChat('aria', isEn()
          ? `🌟 Your Founding Player privilege (+100% Global & 🔒 Private tab) is already active!`
          : `🌟 Sếp đã sở hữu Đặc Quyền Người Chơi Đầu (+100% Toàn Cục & tab 🔒 Riêng tư) rồi nha!`);
      }
      return;
    }

    // Capture private memory commands immediately for Founders
    if (isFounderUnlocked() && chatMode === 'private') {
      if (/(?:gọi\s+(?:mình|anh|em|tôi|tao|sếp)\s+là|call\s+me)\s+(.+)/i.test(msg)
        || /(?:(?:mình|anh|em|tôi)\s+thích|i\s+(?:like|love))\s+(.+)/i.test(msg)) {
        handlePrivateConversation(msg, low);
        return;
      }
    }

    // Devoted Soulmate quick warm boost chip (shares 15s patAria cooldown; triggers 💖 Resonance when paired with Coffee/Boost/Flow!)
    if (isDevoted() && /(tiếp sức|tiep suc|boost me|nạp tinh thần|nap tinh than)/.test(low)) {
      const res = Prog().patAria();
      if (window.VibeCode.DeskCanvas) {
        if (res && res.resonance) window.VibeCode.DeskCanvas.triggerGoldenHearts();
        else window.VibeCode.DeskCanvas.triggerAriaMood('love', 4.5);
      }
      if (res) {
        if (window.VibeCode.Audio) window.VibeCode.Audio.warmChime();
        Views().renderAll();
        if (res.resonance) {
          if (window.VibeCode.Logs) window.VibeCode.Logs.appendLine('TRACE', '💖✨ RESONANCE MODE (30s): 100% CRIT + Trio Energy Link!', false);
          pushChat('aria', isEn()
            ? `💖✨ HEART-SYNC RESONANCE (30s)! Every tap is 100% CRIT +25% Global while ${aName()} links the Trio for you!`
            : `💖✨ KÍCH HOẠT HỢP SỨC RESONANCE (30s)! 100% CRIT mọi cú gõ +25% Toàn Cục — ${aName()} đã nối năng lượng cả Bộ Ba cho người thương!`);
        } else {
          pushChat('aria', window.VibeCode.AriaExtras.getDevotedBoostLine());
        }
      } else {
        const left = Math.ceil((S().assistant && S().assistant.patCd) || 0);
        const u = window.VibeCode.AriaExtras.getDevotedCallName();
        pushChat('aria', isEn()
          ? `💖 I'm always cheering for you, ${u} — wait ${left}s before the next Tech Debt boost ✨`
          : `💖 Em vẫn luôn ở ngay bên cổ vũ ${u} nè — chờ ${left}s nữa để tiếp sức giảm Tech Debt tiếp nhé ✨`);
      }
      return;
    }

    // Pat Aria command in Chat!
    if (/(vỗ đầu|vo dau|pat|xoa đầu|xoa dau)/.test(low)) {
      const devoted = isDevoted();
      const res = Prog().patAria();
      if (window.VibeCode.DeskCanvas) {
        if (res && res.resonance) window.VibeCode.DeskCanvas.triggerGoldenHearts();
        else window.VibeCode.DeskCanvas.triggerAriaMood(devoted ? 'love' : 'blush', devoted ? 4.5 : 4);
      }
      const pLine = window.VibeCode.AriaExtras ? window.VibeCode.AriaExtras.getPersonalityLine('pat', aName()) : '';
      if (res) {
        if (window.VibeCode.Audio) {
          if (devoted && window.VibeCode.Audio.warmChime) window.VibeCode.Audio.warmChime();
          else window.VibeCode.Audio.buy();
        }
        Views().renderAll();
        if (res.resonance) {
          if (window.VibeCode.Logs) window.VibeCode.Logs.appendLine('TRACE', '💖✨ RESONANCE MODE (30s): 100% CRIT + Trio Energy Link!', false);
          pushChat('aria', isEn()
            ? `💖✨ RESONANCE MODE (30s) ACTIVATED! 100% Crit +25% Global with ${aName()}!`
            : `💖✨ KÍCH HOẠT HỢP SỨC RESONANCE (30s)! 100% Crit +25% Toàn Cục cùng ${aName()}!`);
        } else {
          pushChat('aria', pLine || (isEn() ? `Ehehe~ 😳✨ Thanks! (-5% Tech Debt)` : `Hihi cảm ơn Sếp nha~ 😳✨ (-5% Tech Debt)`));
        }
      } else {
        const left = Math.ceil((S().assistant && S().assistant.patCd) || 0);
        pushChat('aria', isEn()
          ? `Hehe~ 😳 Give me ${left}s before the next head-pat!`
          : `Hihi Sếp xoa đầu hoài làm em đỏ mặt đó~ 😳 (chờ ${left}s nữa nha!)`);
      }
      return;
    }

    // Local game-control commands execute immediately
    if (/(chuyển cấp|chuyen cap|thăng cấp|đột phá|ascend|level up|promote|cà phê|ca phe|coffee|brew|refactor|dọn nợ|bật auto|tắt auto|enable auto|disable auto|vibe prompt|review pr)/.test(low)) {
      handleWorkCommand(msg, low);
      return;
    }

    if (AI() && AI().isConnected()) {
      askPersonalAiOrFallback(msg, () => {
        if (chatMode === 'private' && isFounderUnlocked()) handlePrivateConversation(msg, low);
        else handleWorkCommand(msg, low);
      });
      return;
    }

    if (chatMode === 'private' && isFounderUnlocked()) {
      handlePrivateConversation(msg, low);
      return;
    }
    handleWorkCommand(msg, low);
  }

  function handleWorkCommand(msg, low) {
    const s = S();
    const en = isEn();
    const prog = Prog();
    const rt = prog.getRealTimeInfo();

    if (/(chuyển cấp|chuyen cap|thăng cấp|thang cap|đột phá|dot pha|ascend|level up|promote)/.test(low)) {
      if (prog.canAscend()) {
        const res = prog.executeAscension();
        if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerCelebrate();
        if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
        Views().renderAll();
        pushChat('aria', en
          ? `🎉 Promoted to Lv.${res.newLevel} (${res.rank.en})! Earned +${res.coinsGain}🪙, +${res.commitsGain}₡, permanent x1.6 global output (all Lines & Shop kept!). Pick your new Archetype Perk!`
          : `🎉 Thăng chức thành công lên Lv.${res.newLevel} (${res.rank.vi})! Nhận +${res.coinsGain}🪙, +${res.commitsGain}₡ và nhân vĩnh viễn x1.6 sản lượng (giữ nguyên toàn bộ Lines & Shop!). Chọn ngay thẻ Chiến Thuật mới!`);
        openAscensionDraftModal(res);
      } else {
        const ep = prog.getExpProgress();
        pushChat('aria', en
          ? `⚡ Currently Lv.${ep.level}/${ep.cap} (${ep.pct.toFixed(1)}% EXP). Fill Lv.${ep.cap} EXP to Promote!`
          : `⚡ Hiện Sếp đang ở Lv.${ep.level}/${ep.cap} (${ep.pct.toFixed(1)}%). Cần chạm mốc Lv.${ep.cap} đầy EXP để Chuyển Cấp!`);
      }
      return;
    }

    if (/(refactor|dọn nợ|don no)/.test(low)) {
      const res = window.VibeCode.Economy && window.VibeCode.Economy.performRefactor ? window.VibeCode.Economy.performRefactor() : null;
      if (res) {
        if (window.VibeCode.Audio) window.VibeCode.Audio.bugFix();
        Views().renderAll();
        pushChat('aria', en
          ? `🧹 Refactored cleanly! Cut -${res.reduced}% Tech Debt and activated Clean Code +20% (35s)!`
          : `🧹 Đã Refactor gọn gàng! Xả -${res.reduced}% Tech Debt và bật Code Sạch +20% (35s)!`);
      } else {
        const left = Math.ceil((s.refactorCd || 0));
        pushChat('aria', en
          ? (left > 0 ? `⏳ Refactor is cooling down (${left}s left).` : '✨ Tech Debt is already clean (0%)!')
          : (left > 0 ? `⏳ Refactor đang hồi chiêu (còn ${left}s).` : '✨ Code đã sạch tinh (0% Tech Debt) rồi Sếp!'));
      }
      return;
    }

    if (/(cà phê|ca phe|cafe|coffee|tiếp sức|tiep suc|brew)/.test(low)) {
      const res = prog.brewCoffee();
      if (res) {
        if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
        Views().renderAll();
        pushChat('aria', en
          ? `☕ Fresh coffee served! Activated x${res.mult} Boost for ${res.dur}s and cut -15% Tech Debt!`
          : `☕ Mời Sếp ly cà phê nóng! Đã kích hoạt Boost x${res.mult} trong ${res.dur}s và xả -15% Tech Debt!`);
      } else {
        pushChat('aria', en
          ? `⏳ Coffee machine is recharging — ${Math.ceil(s.assistant.coffeeCd)}s left!`
          : `⏳ Cà phê đang pha lại, còn ${Math.ceil(s.assistant.coffeeCd)} giây nữa nhé Sếp!`);
      }
      return;
    }

    if (/(gợi ý|goi y|nâng gì|nang gi|tư vấn|tu van|advice|tip|help|làm gì|roi)/.test(low)) {
      pushChat('aria', prog.getBestAdvice());
      return;
    }

    if (/(mấy giờ|may gio|thời gian|thoi gian|clock|time|giờ)/.test(low)) {
      pushChat('aria', en
        ? `${rt.icon} It is ${rt.clock}. ${rt.greetEn}`
        : `${rt.icon} Bây giờ là ${rt.clock}. ${rt.greetVi}`);
      return;
    }

    if (/(thời tiết|thoi tiet|trời|troi|mưa|mua|nắng|nang|weather)/.test(low)) {
      const w = rt.weather;
      pushChat('aria', en
        ? `${w.icon} Weather at ${rt.clock}: ${w.en} (~${w.temp}°C). ${w.tipEn}`
        : `${w.icon} Thời tiết lúc ${rt.clock}: ${w.vi} (~${w.temp}°C). ${w.tipVi}`);
      return;
    }

    if (/(tình hình|tinh hinh|báo cáo|bao cao|tiến độ|tien do|thống kê|thong ke|status|report)/.test(low)) {
      pushChat('aria', prog.getEmpireStatusReport());
      return;
    }

    if (/(bật auto|bat auto|enable auto|auto on)/.test(low)) {
      prog.setAllAutoPilot(true);
      pushChat('aria', en
        ? `⚙️ Enabled all unlocked Auto-Pilot modules for Lv.${s.level}!`
        : `⚙️ Đã bật toàn bộ công tắc Tự Động Hóa phù hợp với cấp độ Lv.${s.level}!`);
      return;
    }
    if (/(tắt auto|tat auto|disable auto|auto off)/.test(low)) {
      prog.setAllAutoPilot(false);
      pushChat('aria', en
        ? `🛑 Paused all Auto-Pilot toggles as requested.`
        : `🛑 Đã tạm tắt toàn bộ Tự Động Hóa theo yêu cầu của Sếp.`);
      return;
    }

    if (/(vibe|prompt)/.test(low)) {
      pushChat('aria', en ? `✨ Opening Vibe Prompting!` : `✨ Mở bảng Vibe Prompting ngay!`);
      if (window.VibeCode.EventsUI) window.VibeCode.EventsUI.openVibePrompt();
      return;
    }
    if (/(review|pr)/.test(low)) {
      pushChat('aria', en ? `👀 Pulling up the Intern's Pull Request!` : `👀 Đang mở Pull Request cho Sếp duyệt!`);
      if (window.VibeCode.EventsUI) window.VibeCode.EventsUI.openPrReview();
      return;
    }

    if (/(chào|chao|hello|hi|hey)/.test(low)) {
      if (window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.getCareerGreeting && !isDevoted()) {
        pushChat('aria', window.VibeCode.AriaExtras.getCareerGreeting());
      } else {
        pushChat('aria', en
          ? `Hello Boss ${s.playerName}! ${rt.icon} ${rt.clock} — ${rt.greetEn}`
          : `Chào Sếp ${s.playerName}! ${rt.icon} ${rt.clock} rồi — ${rt.greetVi}`);
      }
      return;
    }

    pushChat('aria', en
      ? `Noted "${msg}"! Try quick commands: "status", "advice", "ascend", "coffee", "pat head", or "remind 5m break".`
      : `Đã ghi nhận "${msg}"! Sếp thử bấm nhanh: "tình hình", "gợi ý", "chuyển cấp", "pha cà phê", "xoa đầu", hoặc "nhắc 5p nghỉ mắt".`);
  }

  function toggleMic() {
    const micBtn = document.getElementById('btnAriaMic');
    const en = isEn();
    if (window.AndroidNative && typeof window.AndroidNative.startVoice === 'function') {
      Views().showToast(en ? '🎙️ Opening Android Native Mic...' : '🎙️ Đang mở Micro gốc Android...');
      window.AndroidNative.startVoice(en ? 'en-US' : 'vi-VN');
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      pushChat('aria', en
        ? '🎙️ Web Speech API is unavailable in this browser (try Chrome/Edge or type directly here!).'
        : '🎙️ Trình duyệt này chưa hỗ trợ Web Speech API (hãy dùng Chrome/Edge hoặc gõ trực tiếp ở đây nhé!).');
      return;
    }
    if (isListening && recognition) { recognition.stop(); return; }

    recognition = new SR();
    recognition.lang = en ? 'en-US' : 'vi-VN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListening = true;
      if (micBtn) { micBtn.classList.add('listening'); micBtn.textContent = '🔴'; }
      Views().showToast(en ? '🎙️ Listening...' : '🎙️ Đang nghe giọng nói...');
    };
    recognition.onresult = (event) => {
      const transcript = event.results && event.results[0] && event.results[0][0] ? event.results[0][0].transcript : '';
      const inp = document.getElementById('ariaChatInput');
      if (inp) inp.value = transcript;
      if (transcript) handleUserMessage(transcript);
    };
    recognition.onerror = (ev) => {
      pushChat('aria', en
        ? `🎙️ Mic issue (${ev.error}). Please allow Mic or type your command!`
        : `🎙️ Chưa nhận được giọng (${ev.error}). Sếp cấp quyền Micro hoặc gõ chat nhé!`);
    };
    recognition.onend = () => {
      isListening = false;
      if (micBtn) { micBtn.classList.remove('listening'); micBtn.textContent = '🎙️'; }
    };
    try { recognition.start(); } catch (e) { isListening = false; }
  }

  async function switchChatMode(mode) {
    if (mode === 'private' && !isFounderUnlocked()) mode = 'work';

    if (chatMode === 'private' && mode !== 'private' && Vault()) {
      if (Vault().isIncognito()) privateRamHistory = [];
      if (Vault().hasPin()) { Vault().lock(); privateRamHistory = []; vaultLoaded = false; }
    }
    chatMode = mode;
    document.querySelectorAll('#chatModeSwitch .cm-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.cmode === mode);
    });
    syncLanguageUi();

    if (mode === 'private') {
      if (Vault() && Vault().isLocked()) {
        const err = document.getElementById('pinErrorMsg');
        if (err) err.textContent = '';
        const inp = document.getElementById('pinUnlockInput');
        if (inp) { inp.value = ''; setTimeout(() => inp.focus(), 50); }
        return;
      }
      if (!vaultLoaded && Vault()) {
        privateRamHistory = await Vault().loadEncryptedMessages();
        vaultLoaded = true;
      }
    }

    const list = getActiveHistory();
    if (list.length === 0) {
      const rt = Prog().getRealTimeInfo();
      const en = isEn();
      if (mode === 'private') {
        const incNote = (Vault() && Vault().isIncognito())
          ? (en ? ' [💨 Ephemeral: auto-wipes on close]' : ' [💨 Ẩn danh: tự hủy khi đóng]')
          : (en ? ' [🛡️ Encrypted AES-256 local vault]' : ' [🛡️ Mã hóa cục bộ AES-256]');
        pushChat('aria', en
          ? `🔒 Welcome Founding Player ${callUser()} to ${aName()}'s private vault 💜${incNote} Chat freely or say "call me ..." / "I like ..."!`
          : `🔒 Chào mừng Người Chơi Đầu ${callUser()} vào góc riêng tư của ${aName()} 💜${incNote} Cứ tâm sự thoải mái hoặc nhắn "gọi mình là ..." / "mình thích ..." nha!`);
      } else if (isDevoted()) {
        pushChat('aria', window.VibeCode.AriaExtras.getDevotedGreeting());
      } else if (window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.getCareerGreeting) {
        pushChat('aria', window.VibeCode.AriaExtras.getCareerGreeting());
      } else {
        pushChat('aria', en
          ? `Hi Boss! I'm ${aName()}, your AI Engineering Advisor. ${rt.icon} ${rt.clock}. Tap a chip below or ask for "status", "advice", "ascend", or "coffee"!`
          : `Chào Sếp! Mình là ${aName()} — Trợ lý Kỹ thuật của Sếp. ${rt.icon} ${rt.clock}. Bấm nút nhanh bên dưới hoặc hỏi "tình hình", "gợi ý", "chuyển cấp", "pha cà phê"!`);
      }
    } else {
      renderChatMessages();
    }
  }

  function toggleChat(forceOpen) {
    chatOpen = forceOpen !== undefined ? forceOpen : !chatOpen;
    const drawer = document.getElementById('ariaChatDrawer');
    if (drawer) drawer.hidden = !chatOpen;
    if (chatOpen) {
      switchChatMode(isFounderUnlocked() ? chatMode : 'work');
    } else if (Vault()) {
      if (Vault().isIncognito()) { privateRamHistory = []; vaultLoaded = false; }
      if (Vault().hasPin()) { Vault().lock(); privateRamHistory = []; vaultLoaded = false; }
    }
  }

  function openPinSettingsModal() {
    if (!isFounderUnlocked() || !Vault()) return;
    const en = isEn();
    const v = Vault();
    const has = v.hasPin();
    Views().openModal(en ? '🔐 Private Vault PIN & Security' : '🔐 Khóa PIN & Bảo Mật Góc Riêng Tư', `
      <div class="aria-hero">
        <strong style="color:${has ? 'var(--green)' : 'var(--yellow)'}">
          ${has
            ? (en ? '🔐 PIN Lock is ACTIVE (AES-256 Encrypted)' : '🔐 Khóa PIN ĐANG BẬT (Mã hóa AES-256)')
            : (en ? '🔓 No PIN set yet (AES-256 local encryption active)' : '🔓 Chưa đặt Mã PIN (đang mã hóa AES-256 cục bộ)')}
        </strong>
        <div style="font-size:11px;color:var(--text-dim);margin-top:3px">
          ${en
            ? 'Set a 4–6 digit PIN to auto-lock 🔒 Private chat whenever closed.'
            : 'Đặt Mã PIN (4–6 số) để tự động khóa tab 🔒 Riêng tư ngay khi đóng khung chat.'}
        </div>
      </div>
      <div class="aria-box">
        <label style="font-size:11px;font-weight:700;display:block;margin-bottom:4px">${en ? 'Enter new 4–6 digit PIN:' : 'Nhập Mã PIN mới (4–6 chữ số):'}</label>
        <input id="newPinInput" class="pin-input" type="password" inputmode="numeric" maxlength="6" placeholder="1234"/>
        <div id="pinSetMsg" style="font-size:11px;color:var(--red);min-height:14px;margin-top:4px"></div>
      </div>
      <div class="review-actions">
        <button id="btnSavePin" class="merge-btn">${has ? (en ? 'Update PIN' : 'Đổi Mã PIN') : (en ? 'Enable PIN Lock' : 'Bật Khóa PIN')}</button>
        ${has ? `<button id="btnDisablePin" class="btn-danger">${en ? 'Remove PIN' : 'Gỡ Khóa PIN'}</button>` : `<button id="btnCancelPin" class="btn-sec">${en ? 'Close' : 'Đóng'}</button>`}
      </div>
    `);

    document.getElementById('btnSavePin').addEventListener('click', async () => {
      const val = document.getElementById('newPinInput').value.trim();
      const ok = await v.setPin(val, privateRamHistory);
      if (!ok) {
        document.getElementById('pinSetMsg').textContent = en ? 'PIN must be 4 to 6 digits (0-9).' : 'Mã PIN phải gồm 4 đến 6 chữ số (0-9).';
        return;
      }
      Views().closeModal();
      updatePrivateBar();
      Views().showToast(en ? '🔐 Private PIN Lock enabled!' : '🔐 Đã bật Khóa Mã PIN & Mã hóa AES-256!');
    });

    const dis = document.getElementById('btnDisablePin');
    if (dis) {
      dis.addEventListener('click', async () => {
        await v.removePin(privateRamHistory);
        Views().closeModal();
        updatePrivateBar();
        Views().showToast(en ? '🔓 PIN Lock removed.' : '🔓 Đã gỡ Khóa Mã PIN.');
      });
    }
    const can = document.getElementById('btnCancelPin');
    if (can) can.addEventListener('click', () => Views().closeModal());
  }

  function openAiAccountModal() {
    const en = isEn();
    const ai = AI();
    const cfg = ai.getConfig();
    const connected = ai.isConnected();

    const html = `
      <div class="aria-hero">
        <div style="font-size:11px;font-weight:800;color:${connected ? 'var(--green)' : 'var(--text-dim)'}">
          ${connected
            ? (en ? `● CONNECTED: ${cfg.provider.toUpperCase()}` : `● ĐÃ KẾT NỐI: ${cfg.provider.toUpperCase()}`)
            : (en ? '○ OFFLINE MODE (No API Key required)' : '○ CHẾ ĐỘ OFFLINE (Không cần API Key)')}
        </div>
        <div style="font-size:11px;color:var(--text-dim);margin-top:4px">
          ${en
            ? 'Optionally connect your own Gemini or OpenAI API Key for live AI engineering chat. Key stays strictly in your local browser storage and is NEVER exported in Saves.'
            : 'Tùy chọn nhập API Key cá nhân (Gemini / OpenAI) để trò chuyện AI thật. Key chỉ lưu cục bộ trên máy bạn và KHÔNG bao giờ xuất ra trong mã Save.'}
        </div>
      </div>

      <div class="aria-box">
        <div style="font-weight:800;font-size:11px;margin-bottom:6px">${en ? '1. Choose AI Provider' : '1. Chọn nền tảng AI'}</div>
        <div class="theme-grid" id="aiProviderGrid">
          <button class="theme-btn ${cfg.provider === 'gemini' ? 'active' : ''}" data-ai-prov="gemini">✨ Google Gemini</button>
          <button class="theme-btn ${cfg.provider === 'openai' ? 'active' : ''}" data-ai-prov="openai">🤖 OpenAI (ChatGPT)</button>
        </div>
        <div style="margin-top:6px;font-size:10.5px;display:flex;justify-content:space-between;gap:6px">
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="color:var(--accent)">🔑 ${en ? 'Get Gemini Key ↗' : 'Lấy Gemini Key ↗'}</a>
          <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener" style="color:var(--purple)">🔑 ${en ? 'Get OpenAI Key ↗' : 'Lấy OpenAI Key ↗'}</a>
        </div>
      </div>

      <div class="aria-box">
        <div style="font-weight:800;font-size:11px;margin-bottom:6px">${en ? '2. Paste Personal API Key' : '2. Dán API Key cá nhân'}</div>
        <div style="display:flex;gap:6px;margin-bottom:6px">
          <input id="aiKeyInput" class="name-input" type="password" value="${cfg.apiKey.replace(/"/g, '&quot;')}" placeholder="${cfg.provider === 'openai' ? 'sk-...' : 'AIza...'}"/>
          <button id="btnToggleKeyVis" class="icon-btn" title="Show/Hide">👁️</button>
        </div>
        <input id="aiModelInput" class="name-input" style="width:100%" value="${cfg.model.replace(/"/g, '&quot;')}" placeholder="${en ? 'Optional model (default: gemini-2.5-flash / gpt-4o-mini)' : 'Model tùy chọn (mặc định: gemini-2.5-flash / gpt-4o-mini)'}"/>
      </div>

      <div id="aiTestResult" style="font-size:11px;font-weight:700;min-height:16px"></div>

      <div class="save-actions">
        <button id="btnSaveAiKey" class="act-btn">${en ? 'Save' : 'Lưu'}</button>
        <button id="btnTestAiKey" class="btn-sec">${en ? 'Test' : 'Kiểm tra'}</button>
        <button id="btnLogoutAiKey" class="btn-danger">${en ? 'Disconnect' : 'Ngắt'}</button>
      </div>
      <button id="btnBackToAria" class="btn-sec" style="width:100%">← ${en ? `Back to ${aName()}` : `Quay lại bảng ${aName()}`}</button>
    `;

    Views().openModal(en ? '🔑 Personal AI Account' : '🔑 Kết Nối AI Cá Nhân', html);

    let pickedProvider = cfg.provider;
    document.querySelectorAll('[data-ai-prov]').forEach(b => {
      b.addEventListener('click', () => {
        pickedProvider = b.dataset.aiProv;
        document.querySelectorAll('[data-ai-prov]').forEach(x => x.classList.toggle('active', x === b));
        const keyInp = document.getElementById('aiKeyInput');
        if (keyInp) keyInp.placeholder = pickedProvider === 'openai' ? 'sk-...' : 'AIza...';
      });
    });

    document.getElementById('btnToggleKeyVis').addEventListener('click', () => {
      const inp = document.getElementById('aiKeyInput');
      if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
    });

    document.getElementById('btnSaveAiKey').addEventListener('click', () => {
      const key = document.getElementById('aiKeyInput').value.trim();
      const model = document.getElementById('aiModelInput').value.trim();
      if (key.length < 10) {
        document.getElementById('aiTestResult').innerHTML = `<span style="color:var(--red)">❌ ${en ? 'Please enter a valid API Key.' : 'Vui lòng nhập API Key hợp lệ.'}</span>`;
        return;
      }
      ai.saveConfig({ provider: pickedProvider, apiKey: key, model });
      syncLanguageUi();
      Views().showToast(en ? `✅ Connected ${pickedProvider.toUpperCase()}!` : `✅ Đã kết nối ${pickedProvider.toUpperCase()}!`);
      openAiAccountModal();
    });

    document.getElementById('btnTestAiKey').addEventListener('click', async () => {
      const key = document.getElementById('aiKeyInput').value.trim();
      const model = document.getElementById('aiModelInput').value.trim();
      if (key.length >= 10) ai.saveConfig({ provider: pickedProvider, apiKey: key, model });
      const resBox = document.getElementById('aiTestResult');
      resBox.innerHTML = `<span style="color:var(--accent)">⏳ ${en ? 'Testing connection...' : 'Đang kiểm tra...'}</span>`;
      const res = await ai.testConnection();
      if (res.ok) {
        resBox.innerHTML = `<span style="color:var(--green)">✅ OK! ${aName()}: "${res.text.replace(/</g, '&lt;')}"</span>`;
      } else {
        resBox.innerHTML = `<span style="color:var(--red)">❌ ${res.error.replace(/</g, '&lt;')}</span>`;
      }
      syncLanguageUi();
    });

    document.getElementById('btnLogoutAiKey').addEventListener('click', () => {
      ai.clearConfig();
      syncLanguageUi();
      Views().showToast(en ? '🔌 Disconnected — Offline mode' : '🔌 Đã ngắt kết nối — chế độ Offline');
      openAiAccountModal();
    });

    document.getElementById('btnBackToAria').addEventListener('click', openPanel);
  }

  function openAscensionDraftModal(res) {
    const en = isEn();
    const prog = Prog();
    const draft = (res && res.draft) || prog.getAscensionPerkDraft();
    const html = `
      <div class="aria-box" style="border-color:var(--green);text-align:center">
        <div style="font-size:12px;font-weight:800;color:var(--green)">
          ⚡ ${en ? `ASCENDED TO Lv.${res.newLevel} (${res.rank.en})` : `CHUYỂN CẤP THÀNH CÔNG — Lv.${res.newLevel} (${res.rank.vi})`}
        </div>
        <div style="font-size:11px;color:var(--text-dim);margin-top:3px">
          +${res.coinsGain}🪙 • +${res.commitsGain}₡ • <strong>x1.6 ${en ? 'Permanent Global' : 'Toàn Cục Vĩnh Viễn'}</strong>
        </div>
      </div>
      <div style="font-size:11px;font-weight:800;color:var(--accent);margin-top:2px">
        🃏 ${en ? 'PICK 1 ARCHETYPE PERK FOR THIS RANK:' : 'CHỌN 1 THẺ CHIẾN THUẬT CHO BẬC NÀY:'}
      </div>
      <div class="perk-draft-list">
        ${draft.map(p => `
          <button type="button" class="perk-draft-card" data-pick-perk="${p.id}" style="border-left:3px solid ${p.color}">
            <span class="perk-ico">${p.icon}</span>
            <div class="perk-body">
              <strong style="color:${p.color}">${en ? p.nameEn : p.nameVi}</strong>
              <span>${en ? p.descEn : p.descVi}</span>
            </div>
          </button>
        `).join('')}
      </div>
    `;
    Views().openModal(en ? '🃏 Ascension Perk Draft' : '🃏 Chọn Chiến Thuật Chuyển Cấp', html);
    document.querySelectorAll('[data-pick-perk]').forEach(btn => {
      btn.addEventListener('click', () => {
        const picked = prog.setAscensionPerk(btn.dataset.pickPerk);
        if (picked) {
          if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
          Views().showToast(`${picked.icon} ${en ? picked.nameEn : picked.nameVi}!`, true);
        }
        Views().closeModal();
        Views().renderAll();
      });
    });
  }

  function openPanel() {
    const s = S();
    const en = isEn();
    const a = s.assistant;
    const prog = Prog();
    const bn = BN();
    const ep = prog.getExpProgress();
    const pRank = prog.getPlayerRank();
    const mult = prog.getLevelAndAscensionMult();
    const activePerk = prog.getActivePerk ? prog.getActivePerk() : null;

    const devotedNoteHtml = isDevoted()
      ? `<div class="aria-daily-note">💌 ${window.VibeCode.AriaExtras.getDailyNote().replace(/</g, '&lt;')}</div>`
      : '';
    const directiveHtml = (window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.renderDirectiveHtml)
      ? window.VibeCode.AriaExtras.renderDirectiveHtml()
      : '';

    const html = `
      <div id="ariaTipBox" class="aria-tip-mini">
        <span>${prog.getBestAdvice()}</span>
        ${devotedNoteHtml}
        ${directiveHtml}
      </div>
      ${s.isFounder
        ? `<div class="founder-pill" style="margin-top:0">🌟 ${en ? 'FOUNDING PLAYER — +100% Global & 🔒 Private Chat' : 'NGƯỜI CHƠI ĐẦU — +100% Toàn Cục & 🔒 Chat Riêng Tư'}</div>`
        : ''}

      <!-- QUICK ACTIONS: STREAMLINED TECH ADVISOR CONTROLS -->
      <div class="aria-box">
        <div class="review-actions" style="margin-bottom:6px">
          ${isDevoted()
            ? `<button id="btnAriaPat" class="btn-sec" style="padding:8px;border-color:#f472b6;color:#f472b6" ${a.patCd > 0 ? 'disabled' : ''} title="${en ? 'Combine with Coffee, Boost, or Flow to trigger 💖 Resonance (30s 100% Crit)!' : 'Bấm lúc đang có Cà Phê / Boost / Flow để kích hoạt 💖 Hợp Sức Resonance (30s 100% Crit)!'}">
                🖐️ ${en ? 'Pat Head' : 'Xoa Đầu'} ${a.patCd > 0 ? `(${Math.ceil(a.patCd)}s)` : '(-5% Debt)'}
              </button>`
            : `<button id="btnAriaRefactor" class="btn-sec" style="padding:8px" ${(s.refactorCd || 0) > 0 ? 'disabled' : ''}>
                🧹 Refactor ${(s.refactorCd || 0) > 0 ? `(${Math.ceil(s.refactorCd)}s)` : `(${Math.round(s.techDebt || 0)}% Debt)`}
              </button>`}
          <button id="btnAriaCoffee" class="act-btn" style="padding:8px" ${a.coffeeCd > 0 ? 'disabled' : ''}>
            ☕ ${en ? 'Coffee' : 'Pha Cà Phê'} ${a.coffeeCd > 0 ? `(${Math.ceil(a.coffeeCd)}s)` : `(x${s.level >= 50 ? 3 : 2} • -15% Debt)`}
          </button>
        </div>
        <button id="btnOpenAriaChat" class="btn-sec" style="width:100%;padding:8px;border-color:var(--accent);color:var(--accent)">
          💬 ${en ? 'Open Tech Advisor Chat' : 'Mở Chat Cố Vấn Kỹ Thuật'}${s.isFounder ? (en ? ' (+ 🔒 Private)' : ' (+ 🔒 Riêng tư)') : ''}
        </button>
      </div>

      <!-- INFINITE LEVEL & CAREER PROMOTION (NO SHOP/LINES RESET!) -->
      <div class="aria-box ${ep.ready ? 'ready-ascend' : ''}">
        <div style="display:flex;justify-content:space-between;font-weight:800;font-size:12px">
          <span>🚀 ${en ? 'CAREER LEVEL' : 'CẤP ĐỘ SỰ NGHIỆP'}: Lv.${ep.level} ${ep.level >= ep.cap ? '(CAP)' : `/ ${ep.cap}`}</span>
          <span style="color:var(--green)">x${bn.format(mult)} ${en ? 'Global' : 'Toàn Cục'}</span>
        </div>
        <div style="font-size:10.5px;color:var(--text-dim);margin-top:2px">
          ${en ? 'Rank' : 'Cấp bậc'}: <strong>${en ? pRank.en : pRank.vi}</strong> (${en ? 'Promotions' : 'Đột phá'}: ${s.ascension || 0})
        </div>
        ${activePerk ? `<div class="perk-active-pill" style="border-color:${activePerk.color};color:${activePerk.color}">
          ${activePerk.icon} <strong>${en ? activePerk.nameEn : activePerk.nameVi}</strong> — <span>${en ? activePerk.descEn : activePerk.descVi}</span>
        </div>` : ''}
        <div class="pr-bar"><div class="pr-fill" style="width:${ep.pct}%"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text-dim);margin-bottom:4px">
          <span>EXP: ${bn.format(ep.exp)} / ${bn.format(ep.req)}</span>
          <span>${ep.ready ? (en ? '⚡ READY TO PROMOTE!' : '⚡ ĐÃ ĐỦ ĐIỀU KIỆN THĂNG CHỨC!') : `${en ? 'Promotion at' : 'Chuyển cấp ở'} Lv.${ep.cap}`}</span>
        </div>
        <div style="font-size:9.5px;color:var(--green);margin-bottom:7px">
          ✨ ${en ? 'No reset! Keeps all Lines & Shop — only Merge PR resets the Sprint.' : 'Không reset! Giữ nguyên toàn bộ Lines & Cửa Hàng — chỉ Merge PR mới reset Sprint.'}
        </div>
        <button id="btnAriaAscend" class="merge-btn" ${ep.ready ? '' : 'disabled'}>
          ${ep.ready
            ? (en ? '⚡ PROMOTE NOW! (x1.6 Global + Perk + 🪙)' : '⚡ CHUYỂN CẤP NGAY! (x1.6 Toàn Cục + Thẻ + 🪙)')
            : (en ? `Reach Lv.${ep.cap} & full EXP to Promote` : `Đạt Lv.${ep.cap} & đầy EXP để Chuyển Cấp`)}
        </button>
      </div>

      <!-- EVOLUTION TIERS & AUTO-PILOT (Only reveals tiers once unlocked — zero locked hints!) -->
      <div class="aria-box">
        ${(() => {
          const curLv = s.level || 1;
          const unlockedTiers = prog.ASSISTANT_TIERS.filter(t => curLv >= t.reqLevel);
          const unlockedKeys = prog.AUTO_KEYS.filter(k => curLv >= k.reqLevel);
          const allOn = unlockedKeys.length > 0 && unlockedKeys.every(k => !!a[k.key]);
          const lastAct = prog.getLastAutoAction();
          return `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap">
          <div style="font-weight:800;font-size:11.5px;color:var(--purple)">
            ⚙️ ${en ? 'UNLOCKED FEATURES' : 'CHỨC NĂNG ĐÃ MỞ'}
          </div>
          <div style="display:flex;align-items:center;gap:5px">
            ${curLv >= 10 ? `<span style="font-size:10px;color:var(--accent);font-weight:700">⚡ ${prog.getAutoPilotInterval()}s/${en ? 'pulse' : 'nhịp'}${prog.hasTrioOverclock() ? ' • 🤖x2' : ''}</span>` : ''}
            ${unlockedKeys.length > 0 ? `<button id="btnAutoPilotAll" class="mini-refill" style="font-size:10px;padding:3px 7px">${allOn ? (en ? '⏸ Pause All' : '⏸ Tắt hết') : (en ? '⚡ Auto-Pilot ALL' : '⚡ Bật Tất Cả')}</button>` : ''}
          </div>
        </div>
        ${lastAct ? `<div style="font-size:10px;color:var(--green);background:rgba(63,185,80,0.09);border:1px solid rgba(63,185,80,0.28);border-radius:6px;padding:4px 7px;margin-bottom:6px">
          🤖 ${en ? 'Latest:' : 'Gần nhất:'} ${en ? lastAct.en : lastAct.vi}
        </div>` : ''}
        <div class="aria-tier-list">
          ${unlockedTiers.map(t => {
            let toggleHtml = '';
            if (t.tier === 2) toggleHtml = `<input type="checkbox" data-auto-key="autoShip" ${a.autoShip ? 'checked' : ''} title="Auto-Ship"/>`;
            if (t.tier === 3) toggleHtml = `<input type="checkbox" data-auto-key="autoFixBug" ${a.autoFixBug ? 'checked' : ''} title="Auto-Fix Bug"/>`;
            if (t.tier === 4) toggleHtml = `<input type="checkbox" data-auto-key="autoUpgrade" ${a.autoUpgrade ? 'checked' : ''} title="Auto-Upgrade"/>`;
            if (t.tier === 5) toggleHtml = `<input type="checkbox" data-auto-key="autoVibe" ${a.autoVibe ? 'checked' : ''} title="Auto-VibeSystems"/>`;
            if (t.tier === 6) toggleHtml = `
              <div style="display:flex;gap:6px;align-items:center;font-size:10px">
                <label style="display:flex;align-items:center;gap:2px;cursor:pointer" title="Auto-Coffee">☕<input type="checkbox" data-auto-key="autoCoffee" ${a.autoCoffee ? 'checked' : ''}/></label>
                <label style="display:flex;align-items:center;gap:2px;cursor:pointer" title="Auto-Refactor">🧹<input type="checkbox" data-auto-key="autoRefactor" ${a.autoRefactor ? 'checked' : ''}/></label>
              </div>`;
            if (t.tier === 7) toggleHtml = `<input type="checkbox" data-auto-key="autoVibePrompt" ${a.autoVibePrompt ? 'checked' : ''} title="Auto-Vibe Prompt"/>`;
            if (t.tier === 8) toggleHtml = `<input type="checkbox" data-auto-key="autoSev1" ${a.autoSev1 ? 'checked' : ''} title="Auto-SEV-1"/>`;
            if (t.tier === 10) toggleHtml = `<input type="checkbox" data-auto-key="autoAscend" ${a.autoAscend ? 'checked' : ''} title="Auto-Ascend"/>`;
            return `
              <div class="aria-tier-row ok">
                <div style="flex:1">
                  <strong>${t.icon} ${en ? 'Tier' : 'Bậc'} ${t.tier} (Lv.${t.reqLevel}+): ${en ? t.titleEn : t.titleVi}</strong>
                  <div style="font-size:10px;color:var(--text-dim)">${en ? t.perkEn : t.perkVi}</div>
                </div>
                ${toggleHtml || '<span style="font-size:10px;color:var(--green)">✓</span>'}
              </div>
            `;
          }).join('')}
        </div>
          `;
        })()}
      </div>

      ${window.VibeCode.AriaExtras ? window.VibeCode.AriaExtras.renderExtrasHtml() : ''}
      ${(AI() && AI().isConnected()) ? `
        <button id="btnAiAccountFooter" class="ai-link-subtle">
          <span>✨ ${en ? `Connected AI: ${AI().getConfig().provider.toUpperCase()}` : `AI đang nối: ${AI().getConfig().provider.toUpperCase()}`}</span>
          <span class="ai-status-pill on">● ON</span>
        </button>
      ` : ''}
    `;

    Views().openModal(`👩‍💼 ${en ? 'Tech Advisor' : 'Trợ Lý Kỹ Thuật'} ${aName()}`, html);

    // Compact inline 👩‍💼 tip toggle & rename right in the modal header
    const titleEl = document.getElementById('modalTitle');
    if (titleEl) {
      const safeName = aName().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
      const rolePrefix = en ? 'Tech Advisor' : 'Trợ Lý Kỹ Thuật';
      const tipTitle = en ? 'Click 👩‍💼 to toggle ROI Tip' : 'Bấm 👩‍💼 để xem / ẩn gợi ý tối ưu';
      titleEl.innerHTML = `
        <span class="aria-title-inline">
          <button id="btnAriaTipToggle" type="button" class="aria-avatar-btn" title="${tipTitle}">👩‍💼</button>
          <span id="ariaTitleLabel">${rolePrefix} ${safeName}</span>
          <button id="btnEditAriaName" type="button" class="aria-rename-btn" title="${en ? 'Rename' : 'Đổi tên'}">✏️</button>
          <span id="ariaRenameForm" class="aria-rename-form" hidden>
            <input id="ariaNameInput" class="aria-rename-inp" maxlength="18" value="${safeName}" placeholder="${en ? 'Name...' : 'Tên...'}"/>
            <button id="btnSaveAriaName" type="button" class="aria-rename-ok" title="${en ? 'Save' : 'Lưu'}">✓</button>
          </span>
        </span>
      `;
      const tipBtn = document.getElementById('btnAriaTipToggle');
      const tipBox = document.getElementById('ariaTipBox');
      if (tipBtn && tipBox) {
        tipBtn.addEventListener('click', () => {
          tipBox.hidden = !tipBox.hidden;
          tipBtn.classList.toggle('active', !tipBox.hidden);
          if (window.VibeCode.Audio) window.VibeCode.Audio.keyClick(!tipBox.hidden);
        });
      }

      const editBtn = document.getElementById('btnEditAriaName');
      const form = document.getElementById('ariaRenameForm');
      const inp = document.getElementById('ariaNameInput');
      const saveBtn = document.getElementById('btnSaveAriaName');
      const lbl = document.getElementById('ariaTitleLabel');

      function commitRename() {
        const v = (inp ? inp.value : '').trim();
        if (v) {
          s.assistant.name = v;
          window.VibeCode.Storage.save();
          syncLanguageUi();
          openPanel();
        } else {
          if (form) form.hidden = true;
          if (editBtn) editBtn.hidden = false;
          if (lbl) lbl.textContent = `${rolePrefix} ${aName()}`;
        }
      }

      if (editBtn && form && inp) {
        editBtn.addEventListener('click', () => {
          editBtn.hidden = true;
          if (lbl) lbl.textContent = rolePrefix;
          form.hidden = false;
          inp.focus();
          inp.select();
        });
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); commitRename(); }
          else if (e.key === 'Escape') {
            form.hidden = true;
            editBtn.hidden = false;
            if (lbl) lbl.textContent = `${rolePrefix} ${aName()}`;
          }
        });
      }
      if (saveBtn) saveBtn.addEventListener('click', commitRename);
    }

    if (window.VibeCode.AriaExtras) window.VibeCode.AriaExtras.bindExtrasEvents(openPanel);

    const claimDirBtn = document.getElementById('btnClaimAriaDir');
    if (claimDirBtn && window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.claimDirective) {
      claimDirBtn.addEventListener('click', () => {
        const res = window.VibeCode.AriaExtras.claimDirective();
        if (res) {
          if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
          Views().showToast(en ? `🎯 Directive complete! +${res.rewardCommits}₡` : `🎯 Xong nhiệm vụ gợi ý! +${res.rewardCommits}₡`);
          Views().renderAll();
          openPanel();
          const tb = document.getElementById('ariaTipBox');
          if (tb) tb.hidden = false;
        }
      });
    }

    const aiFoot = document.getElementById('btnAiAccountFooter');
    if (aiFoot) aiFoot.addEventListener('click', openAiAccountModal);

    const ascBtn = document.getElementById('btnAriaAscend');
    if (ascBtn) {
      ascBtn.addEventListener('click', () => {
        const res = prog.executeAscension();
        if (res) {
          if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerCelebrate();
          if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
          if (window.VibeCode.Logs) {
            window.VibeCode.Logs.appendLine('TRACE', `⚡ ASCENDED! Lv.${res.newLevel} (${en ? res.rank.en : res.rank.vi}) +${res.coinsGain}🪙!`, false);
            if (isDevoted()) window.VibeCode.Logs.appendLine('TRACE', window.VibeCode.AriaExtras.getDevotedReaction('ascend'), false);
          }
          if (res.newAscension === 5 && window.VibeCode.AriaExtras) {
            window.VibeCode.AriaExtras.addMemory('🤝', 'Mở khóa phong cách mới: Cộng Sự Ăn Ý (Ascension 5)!', 'Unlocked new Advisor Tone: Trusted Co-Founder (Ascension 5)!');
            if (window.VibeCode.Logs) {
              window.VibeCode.Logs.appendLine('TRACE', en ? '🤝 Unlocked Advisor Tone: Trusted Co-Founder!' : '🤝 Đã mở khóa phong cách Cố Vấn: Cộng Sự Ăn Ý!', false);
            }
            window.VibeCode.Storage.save();
          }
          if (isDevoted()) {
            window.VibeCode.AriaExtras.addMemory('💖', `Cùng nhau Chuyển Cấp lên Lv.${res.newLevel}!`, `Ascended together to Lv.${res.newLevel}!`);
            window.VibeCode.Storage.save();
          }
          Views().showToast(isDevoted()
            ? window.VibeCode.AriaExtras.getDevotedReaction('ascend')
            : (en ? `⚡ ASCENDED! Lv.${res.newLevel} • x1.6 Global!` : `⚡ CHUYỂN CẤP! Lv.${res.newLevel} • x1.6 Toàn Cục!`), true);
          Views().renderAll();
          openAscensionDraftModal(res);
        }
      });
    }

    const patBtn = document.getElementById('btnAriaPat');
    if (patBtn) {
      patBtn.addEventListener('click', () => {
        const devoted = isDevoted();
        const res = prog.patAria();
        if (res) {
          if (window.VibeCode.DeskCanvas) {
            if (res.resonance) window.VibeCode.DeskCanvas.triggerGoldenHearts();
            else window.VibeCode.DeskCanvas.triggerAriaMood(devoted ? 'love' : 'blush', devoted ? 4.5 : 4);
          }
          if (window.VibeCode.Audio) {
            if (devoted && window.VibeCode.Audio.warmChime) window.VibeCode.Audio.warmChime();
            else window.VibeCode.Audio.buy();
          }
          if (res.resonance) {
            if (window.VibeCode.Logs) window.VibeCode.Logs.appendLine('TRACE', '💖✨ RESONANCE MODE (30s): 100% CRIT + Trio Energy Link!', false);
            Views().showToast(en ? `💖✨ RESONANCE (30s): 100% CRIT + Trio Link!` : `💖✨ HỢP SỨC RESONANCE (30s): 100% CRIT + Liên kết Bộ Ba!`, true);
          } else {
            const toastLine = devoted && window.VibeCode.AriaExtras
              ? window.VibeCode.AriaExtras.getPersonalityLine('pat', aName())
              : (en ? `😳✨ ${aName()} smiled! -5% Tech Debt` : `😳✨ ${aName()} đỏ mặt vui vẻ! -5% Tech Debt`);
            Views().showToast(toastLine);
          }
          Views().renderAll();
          openPanel();
        }
      });
    }

    const refBtn = document.getElementById('btnAriaRefactor');
    if (refBtn) {
      refBtn.addEventListener('click', () => {
        const res = window.VibeCode.Economy && window.VibeCode.Economy.performRefactor ? window.VibeCode.Economy.performRefactor() : null;
        if (res) {
          if (window.VibeCode.Audio) window.VibeCode.Audio.bugFix();
          Views().showToast(en ? `🧹 Refactored! -${res.reduced}% Debt • Clean Code +20% (35s)` : `🧹 Đã Refactor! -${res.reduced}% Debt • Code Sạch +20% (35s)`);
          Views().renderAll();
          openPanel();
        }
      });
    }

    const cofBtn = document.getElementById('btnAriaCoffee');
    if (cofBtn) {
      cofBtn.addEventListener('click', () => {
        const res = prog.brewCoffee();
        if (res) {
          if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
          Views().showToast(en ? `☕ Coffee Boost: x${res.mult} (${res.dur}s) & -15% Debt!` : `☕ Cà phê tiếp sức: x${res.mult} (${res.dur}s) & -15% Debt!`);
          Views().renderAll();
          openPanel();
        }
      });
    }

    const chatBtn = document.getElementById('btnOpenAriaChat');
    if (chatBtn) {
      chatBtn.addEventListener('click', () => { Views().closeModal(); toggleChat(true); });
    }

    const btnAllAuto = document.getElementById('btnAutoPilotAll');
    if (btnAllAuto) {
      btnAllAuto.addEventListener('click', () => {
        const unlockedKeys = prog.AUTO_KEYS.filter(k => (s.level || 1) >= k.reqLevel);
        const allOn = unlockedKeys.length > 0 && unlockedKeys.every(k => !!a[k.key]);
        prog.setAllAutoPilot(!allOn);
        if (window.VibeCode.Audio) window.VibeCode.Audio.keyClick(!allOn);
        Views().showToast(!allOn
          ? (en ? '⚡ Auto-Pilot ALL enabled!' : '⚡ Đã bật tất cả Auto-Pilot!')
          : (en ? '⏸ Auto-Pilot paused.' : '⏸ Đã tạm tắt toàn bộ Auto-Pilot.'));
        openPanel();
      });
    }

    document.querySelectorAll('[data-auto-key]').forEach(chk => {
      chk.addEventListener('change', () => {
        s.assistant[chk.dataset.autoKey] = chk.checked;
        window.VibeCode.Storage.save();
        openPanel();
      });
    });
  }

  function updateHeaderLabels() {
    const btn = document.getElementById('btnAriaDesk');
    if (btn) {
      const ready = Prog().canAscend();
      btn.textContent = ready ? `⚡ ${aName()} UP!` : `👩‍💼 ${aName()}`;
      btn.classList.toggle('aria-ready', ready);
    }
    const chatTitle = document.getElementById('ariaChatTitle');
    if (chatTitle) {
      const badge = (AI() && AI().isConnected()) ? ` ✨` : '';
      chatTitle.textContent = `👩‍💼 ${aName()}${badge}`;
    }
  }

  function init() {
    const deskBtn = document.getElementById('btnAriaDesk');
    if (deskBtn) deskBtn.addEventListener('click', openPanel);

    const expWrap = document.getElementById('hudExpWrap');
    if (expWrap) expWrap.addEventListener('click', openPanel);

    const fab = document.getElementById('btnChatFab');
    if (fab) fab.addEventListener('click', () => toggleChat());

    const closeChat = document.getElementById('btnCloseChat');
    if (closeChat) closeChat.addEventListener('click', () => toggleChat(false));

    const voiceBtn = document.getElementById('btnAriaVoice');
    if (voiceBtn) {
      voiceBtn.textContent = (S().assistant && S().assistant.voiceReply) ? '🔊' : '🔇';
      voiceBtn.addEventListener('click', () => {
        S().assistant.voiceReply = !S().assistant.voiceReply;
        voiceBtn.textContent = S().assistant.voiceReply ? '🔊' : '🔇';
        window.VibeCode.Storage.save();
        if (window.VibeCode.Audio) window.VibeCode.Audio.unlock();
        if (S().assistant.voiceReply) {
          speakText(isEn() ? `Hi, I am ${aName()}. Voice is on!` : `Xin chào, mình là ${aName()}. Đã bật giọng đọc!`, true);
        } else if ('speechSynthesis' in window) {
          try { window.speechSynthesis.cancel(); } catch (e) {}
        }
        Views().showToast(S().assistant.voiceReply
          ? (isEn() ? '🔊 Advisor voice ON' : '🔊 Đã bật giọng đọc Cố Vấn')
          : (isEn() ? '🔇 Advisor voice OFF' : '🔇 Đã tắt giọng đọc Cố Vấn'));
      });
    }

    const micBtn = document.getElementById('btnAriaMic');
    if (micBtn) micBtn.addEventListener('click', toggleMic);

    const sendBtn = document.getElementById('btnAriaSend');
    const inp = document.getElementById('ariaChatInput');
    function doSend() {
      if (!inp) return;
      const val = inp.value;
      inp.value = '';
      handleUserMessage(val);
    }
    if (sendBtn) sendBtn.addEventListener('click', doSend);
    if (inp) {
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); doSend(); }
      });
    }

    const quickRow = document.getElementById('ariaQuickChips');
    if (quickRow) {
      quickRow.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-quick-msg]');
        if (chip) handleUserMessage(chip.dataset.quickMsg);
      });
    }

    const modeSwitch = document.getElementById('chatModeSwitch');
    if (modeSwitch) {
      modeSwitch.addEventListener('click', (e) => {
        const b = e.target.closest('[data-cmode]');
        if (b) switchChatMode(b.dataset.cmode);
      });
    }

    const clearPriv = document.getElementById('btnClearPrivate');
    if (clearPriv) {
      clearPriv.addEventListener('click', () => {
        privateRamHistory = [];
        if (Vault()) Vault().clearMessagesOnly();
        switchChatMode('private');
        Views().showToast(isEn() ? '🗑️ Cleared private chat history!' : '🗑️ Đã dọn sạch lịch sử nói chuyện riêng!');
      });
    }

    const incBtn = document.getElementById('btnToggleIncognito');
    if (incBtn) {
      incBtn.addEventListener('click', () => {
        if (!Vault()) return;
        const next = !Vault().isIncognito();
        Vault().setIncognito(next);
        if (next) privateRamHistory = [];
        updatePrivateBar();
        Views().showToast(next
          ? (isEn() ? '💨 Ephemeral Mode ON — auto-wipes when closed!' : '💨 Đã bật Không Lưu Dấu Vết — đóng là tự xóa sạch!')
          : (isEn() ? '🛡️ Encrypted Vault storage restored.' : '🛡️ Đã bật lại lưu mã hóa AES-256.'));
      });
    }

    const pinSetBtn = document.getElementById('btnPinSettings');
    if (pinSetBtn) pinSetBtn.addEventListener('click', openPinSettingsModal);

    const unlockBtn = document.getElementById('btnUnlockPin');
    const unlockInp = document.getElementById('pinUnlockInput');
    async function tryUnlockPin() {
      if (!Vault() || !unlockInp) return;
      const ok = await Vault().unlock(unlockInp.value);
      if (ok) {
        unlockInp.value = '';
        vaultLoaded = false;
        await switchChatMode('private');
      } else {
        const err = document.getElementById('pinErrorMsg');
        if (err) err.textContent = isEn() ? '❌ Wrong PIN!' : '❌ Sai Mã PIN!';
        if (window.VibeCode.Audio) window.VibeCode.Audio.errorBuzz();
      }
    }
    if (unlockBtn) unlockBtn.addEventListener('click', tryUnlockPin);
    if (unlockInp) unlockInp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); tryUnlockPin(); } });

    const forgotBtn = document.getElementById('btnForgotPin');
    if (forgotBtn) {
      forgotBtn.addEventListener('click', () => {
        const ok = confirm(isEn()
          ? 'Forgot PIN? This will permanently WIPE all encrypted private messages and remove the PIN lock. Continue?'
          : 'Quên Mã PIN? Thao tác này sẽ XÓA SẠCH lịch sử trò chuyện riêng tư đã mã hóa rồi mới gỡ khóa PIN. Tiếp tục?');
        if (ok && Vault()) {
          Vault().wipeVaultAndResetPin();
          privateRamHistory = [];
          vaultLoaded = true;
          switchChatMode('private');
          Views().showToast(isEn() ? '🔓 Vault wiped & unlocked.' : '🔓 Đã xóa sạch lịch sử & gỡ khóa PIN.');
        }
      });
    }

    if (Vault()) Vault().scrubLegacyPlaintext();
    syncLanguageUi();
  }

  return { init, openPanel, openAiAccountModal, toggleChat, updateHeaderLabels, syncLanguageUi, handleUserMessage, speakText, announceFromSystem };
})();
