// Personal Female Assistant (Aria): Full Bilingual VI/EN Ascension Panel + Mini-Chat (Work & Private) + Real Mic & TTS
window.VibeCode = window.VibeCode || {};

window.VibeCode.AssistantUI = (function () {
  let chatOpen = false;
  let chatMode = 'work'; // 'work' | 'private'
  let recognition = null;
  let isListening = false;
  const workHistory = [];
  let privateRamHistory = [];
  let vaultLoaded = false;

  function Vault() { return window.VibeCode.PrivateVault; }

  const WORK_CHIPS = {
    vi: [
      { msg: 'hỏi thăm', label: '💛 Hỏi thăm' },
      { msg: 'thời tiết', label: '🌤️ Thời tiết' },
      { msg: 'tình hình', label: '📊 Tình hình' },
      { msg: 'chuyển cấp', label: '⚡ Chuyển cấp' },
      { msg: 'pha cà phê', label: '☕ Cà phê' },
      { msg: 'gợi ý', label: '💡 Gợi ý' }
    ],
    en: [
      { msg: 'check in', label: '💛 Check-in' },
      { msg: 'weather', label: '🌤️ Weather' },
      { msg: 'status report', label: '📊 Status' },
      { msg: 'ascend', label: '⚡ Ascend' },
      { msg: 'brew coffee', label: '☕ Coffee' },
      { msg: 'advice', label: '💡 Advice' }
    ]
  };

  const PRIVATE_CHIPS = {
    vi: [
      { msg: 'hôm nay mệt quá', label: '😮‍💨 Mệt quá' },
      { msg: 'ăn gì hôm nay', label: '🍜 Ăn gì?' },
      { msg: 'kể chuyện vui đi', label: '😄 Kể chuyện vui' },
      { msg: 'em đang làm gì đó', label: '💬 Đang làm gì?' },
      { msg: 'động viên mình chút', label: '✨ Động viên' },
      { msg: 'thời tiết', label: '🌤️ Thời tiết' }
    ],
    en: [
      { msg: 'i feel tired today', label: '😮‍💨 Tired' },
      { msg: 'what should i eat', label: '🍜 Food?' },
      { msg: 'tell me a joke', label: '😄 Joke' },
      { msg: 'what are you doing', label: '💬 Wyd?' },
      { msg: 'motivate me', label: '✨ Motivate' },
      { msg: 'weather', label: '🌤️ Weather' }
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
      'A QA engineer walks into a bar. Orders 0 beers, 999999 beers, -1 beers, and a lizard. Everything works fine until a real user asks where the bathroom is 😂',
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

  function aName() {
    return (S().assistant && S().assistant.name) || 'Aria';
  }

  function callUser() {
    const a = S().assistant || {};
    if (chatMode === 'private' && a.nickname) return a.nickname;
    if (chatMode === 'private') return S().playerName || (isEn() ? 'friend' : 'bạn');
    return isEn() ? 'Boss' : 'Sếp';
  }

  function getActiveHistory() {
    if (chatMode === 'private') {
      return privateRamHistory;
    }
    return workHistory;
  }

  function addAffection(pts) {
    const a = S().assistant;
    a.affection = (a.affection || 10) + pts;
    updatePrivateBar();
    window.VibeCode.Storage.save();
  }

  function updatePrivateBar() {
    const bar = document.getElementById('privateSubBar');
    const tag = document.getElementById('ariaAffectionTag');
    const drawer = document.getElementById('ariaChatDrawer');
    const lockOv = document.getElementById('privateLockOverlay');
    const feed = document.getElementById('ariaChatFeed');
    const chips = document.getElementById('ariaQuickChips');
    const inpRow = document.querySelector('#ariaChatDrawer .chat-input-row');
    const incBtn = document.getElementById('btnToggleIncognito');
    const pinBtn = document.getElementById('btnPinSettings');

    const inPriv = chatMode === 'private';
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
      const aff = (S().assistant && S().assistant.affection) || 10;
      const lv = Math.floor(aff / 25) + 1;
      const pct = Math.min(100, Math.round(((aff % 25) / 25) * 100));
      const lockBadge = (Vault() && Vault().hasPin()) ? ' 🔐' : '';
      tag.textContent = isEn() ? `💗 Affection Lv.${lv} (${pct}%)${lockBadge}` : `💗 Thân thiết Lv.${lv} (${pct}%)${lockBadge}`;
    }
  }

  function renderChips() {
    const wrap = document.getElementById('ariaQuickChips');
    if (!wrap) return;
    const lang = isEn() ? 'en' : 'vi';
    const list = chatMode === 'private' ? PRIVATE_CHIPS[lang] : WORK_CHIPS[lang];
    wrap.innerHTML = list.map(c => `<button class="chat-chip" data-quick-msg="${c.msg}">${c.label}</button>`).join('');
  }

  function syncLanguageUi() {
    const wBtn = document.querySelector('#chatModeSwitch [data-cmode="work"]');
    const pBtn = document.querySelector('#chatModeSwitch [data-cmode="private"]');
    if (wBtn) wBtn.textContent = isEn() ? '🏢 Work' : '🏢 Việc';
    if (pBtn) pBtn.textContent = isEn() ? '🔒 Private' : '🔒 Riêng tư';
    const inp = document.getElementById('ariaChatInput');
    if (inp) inp.placeholder = isEn() ? `Speak or chat with ${aName()}...` : `Nói hoặc nhắn với ${aName()}...`;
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
    const pitch = (s.assistant && Number(s.assistant.voicePitch)) || 1.1;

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
    if (chatMode === 'private' && Vault() && !Vault().isLocked()) {
      Vault().saveEncryptedMessages(privateRamHistory);
    }
    renderChatMessages();
    if (sender === 'aria') speakText(text);
  }

  function renderChatMessages() {
    const feed = document.getElementById('ariaChatFeed');
    if (!feed) return;
    const list = getActiveHistory();
    feed.innerHTML = list.map(m => `
      <div class="chat-msg ${m.sender === 'user' ? 'msg-user' : 'msg-aria'}">
        <div class="chat-meta">${m.sender === 'user' ? callUser() : `${chatMode === 'private' ? '💜' : '👩‍💼'} ${aName()}`} • ${m.ts}</div>
        <div class="chat-bubble"></div>
      </div>
    `).join('');
    const bubbles = feed.querySelectorAll('.chat-bubble');
    list.forEach((m, idx) => {
      if (bubbles[idx]) bubbles[idx].textContent = m.text;
    });
    feed.scrollTop = feed.scrollHeight;
  }

  function handlePrivateConversation(msg, low) {
    const s = S();
    const a = s.assistant;
    const rt = Prog().getRealTimeInfo();
    const who = callUser();
    const en = isEn();
    addAffection(3);

    // 1. Custom nickname memory
    const nickMatch = msg.match(/(?:gọi\s+(?:mình|anh|em|tôi|tao|sếp)\s+là|call\s+me)\s+(.+)/i);
    if (nickMatch && nickMatch[1]) {
      const nick = nickMatch[1].trim().replace(/[.!?]+$/, '').slice(0, 20);
      a.nickname = nick;
      window.VibeCode.Storage.save();
      pushChat('aria', en
        ? `Got it! In our private corner, ${aName()} will call you "${nick}" from now on 💜`
        : `Dạ rồi, từ giờ trong góc riêng tư ${aName()} sẽ gọi là "${nick}" nha 💜 Nghe thân thiết hẳn luôn!`);
      return;
    }

    // 2. Likes memory
    const likeMatch = msg.match(/(?:(?:mình|anh|em|tôi)\s+thích|i\s+(?:like|love))\s+(.+)/i);
    if (likeMatch && likeMatch[1]) {
      const thing = likeMatch[1].trim().replace(/[.!?]+$/, '').slice(0, 32);
      if (!Array.isArray(a.likes)) a.likes = [];
      if (!a.likes.includes(thing)) a.likes.push(thing);
      if (a.likes.length > 5) a.likes.shift();
      window.VibeCode.Storage.save();
      pushChat('aria', en
        ? `Saved in my private notebook: ${who} loves "${thing}"! I'll remember that ✨`
        : `Mình ghi nhớ vào sổ riêng rồi nha: ${who} thích "${thing}"! Mai mốt nói chuyện mình sẽ nhắc lại cho xem ✨`);
      return;
    }

    // 3. Weather & Time
    if (/(thời tiết|thoi tiet|trời|troi|mưa|mua|nắng|nang|weather)/.test(low)) {
      const w = rt.weather;
      pushChat('aria', en
        ? `${w.icon} At ${rt.clock}, it's ${w.en.toLowerCase()} (~${w.temp}°C). Stay cozy and hydrated, ${who}!`
        : `${w.icon} Ngoài kia lúc ${rt.clock} đang ${w.vi.toLowerCase()} (~${w.temp}°C). ${who} nhớ giữ ấm và uống đủ nước nha!`);
      return;
    }
    if (/(mấy giờ|may gio|thời gian|time|clock)/.test(low)) {
      pushChat('aria', en
        ? `${rt.icon} It's ${rt.clock} right now, ${who}. ${rt.careEn}`
        : `${rt.icon} Bây giờ là ${rt.clock} rồi đó ${who}. ${rt.careVi}`);
      return;
    }

    // 4. Food suggestion
    if (/(ăn gì|an gi|đói|doi|uống gì|uong gi|food|eat|hungry|drink)/.test(low)) {
      const pool = FOOD_SUGGESTIONS[en ? 'en' : 'vi'][rt.period] || FOOD_SUGGESTIONS[en ? 'en' : 'vi'].day;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const favNote = (a.likes && a.likes.length)
        ? (en ? ` Or treat yourself to "${a.likes[a.likes.length - 1]}" which you love!` : ` Hoặc thưởng cho mình "${a.likes[a.likes.length - 1]}" mà ${who} thích nè!`)
        : '';
      pushChat('aria', en
        ? `🍜 Around ${rt.clock}, ${pick} sounds awesome!${favNote}`
        : `🍜 Tầm ${rt.clock} thế này thì hợp nhất là ${pick}!${favNote}`);
      return;
    }

    // 5. Jokes
    if (/(chuyện vui|chuyen vui|kể chuyện|ke chuyen|joke|cười|cuoi|hài|hai|funny)/.test(low)) {
      const jokes = JOKES[en ? 'en' : 'vi'];
      pushChat('aria', jokes[Math.floor(Math.random() * jokes.length)]);
      return;
    }

    // 6. Tired / Stressed / Sad
    if (/(mệt|met|buồn|buon|chán|chan|stress|áp lực|ap luc|khó ngủ|mất ngủ|cô đơn|tired|sad|bored|lonely)/.test(low)) {
      if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerCelebrate();
      pushChat('aria', en
        ? `💜 Take a deep breath, ${who}. You've worked really hard today — you don't have to be perfect every minute. Tell ${aName()} what's on your mind, I'm right here listening!`
        : `💜 Ngồi xuống thở sâu một nhịp đi ${who}. Hôm nay ${who} đã cố gắng rất nhiều rồi — không cần gồng mình lúc nào cũng hoàn hảo đâu. Cứ kể với ${aName()} nghe chuyện gì làm ${who} bận tâm, mình luôn ngồi đây lắng nghe nè!`);
      return;
    }

    // 7. Motivation
    if (/(động viên|dong vien|cố lên|co len|nản|nan|motivate|khích lệ|encourage)/.test(low)) {
      pushChat('aria', en
        ? `✨ Look how far you've come, ${who} — already Lv.${s.level}! Every great empire is built one small line at a time. ${aName()} believes in you!`
        : `✨ ${who} nhìn lại xem: từ lúc bắt đầu tới giờ đã đạt Lv.${s.level} rồi đó! Mọi đế chế lớn đều xây từ những dòng code nhỏ mỗi ngày. ${aName()} tin chắc ${who} sẽ làm được!`);
      return;
    }

    // 8. Happy
    if (/(vui|hạnh phúc|hanh phuc|tuyệt|tuyet|đã quá|happy|great|awesome)/.test(low)) {
      if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerCelebrate();
      pushChat('aria', en
        ? `🎉 Hearing that makes ${aName()}'s LED lights glow brighter! Tell me more good news, ${who}!`
        : `🎉 Nghe ${who} vui là ${aName()} cũng sáng rực đèn LED luôn! Chia sẻ thêm tin vui cho mình mừng ké với nào!`);
      return;
    }

    // 9. About Aria
    if (/(đang làm gì|dang lam gi|what are you doing|wyd|bạn là ai|em là ai|who are you|xinh|cute|love|yêu|thương)/.test(low)) {
      if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerCelebrate();
      pushChat('aria', en
        ? `Hehe, ${aName()} is standing beside Code Bot watching the desk and waiting to chat with you, ${who} 💜 My favorite thing is watching the real-time sky outside our window!`
        : `Hihi ${aName()} đang đứng cạnh Code Bot trông bàn làm việc và đợi ${who} ghé nói chuyện nè 💜 Mình thích nhất là ngắm bầu trời đổi màu ngoài cửa sổ với nghe ${who} tâm sự đó!`);
      return;
    }

    // 10. Work shortcuts still work cleanly
    if (/(chuyển cấp|chuyen cap|ascend|tình hình|tinh hinh|status|pha cà phê|ca phe|coffee)/.test(low)) {
      handleWorkCommand(msg, low);
      return;
    }

    // 11. Warm natural fallback
    const memHint = (a.likes && a.likes.length)
      ? (en ? ` Oh, and I still remember you like "${a.likes[Math.floor(Math.random() * a.likes.length)]}"!` : ` À, mình vẫn nhớ ${who} thích "${a.likes[Math.floor(Math.random() * a.likes.length)]}" đó nha!`)
      : (en ? ` (Tip: say "call me ..." or "I like ..." so I can remember it!)` : ` (${who} có thể nhắn "gọi mình là ..." hoặc "mình thích ..." để mình ghi nhớ riêng nhé!)`);
    const replies = en ? [
      `I'm all ears, ${who} 💜 "${msg}" sounds really interesting — tell ${aName()} more!${memHint}`,
      `No deadlines or bugs in this private room, ${who}. Just relax and chat with me ✨${memHint}`,
      `Thanks for hanging out with ${aName()} at ${rt.clock}! It's always nice talking with you.${memHint}`
    ] : [
      `Mình đang nghe đây ${who} 💜 Nghe "${msg}" thấy thú vị ghê — kể thêm cho ${aName()} nghe đi!${memHint}`,
      `Ồ, thật vậy sao ${who}? Ở góc riêng tư này không có deadline hay bug gì hết, ${who} cứ thoải mái trò chuyện nha ✨${memHint}`,
      `Cảm ơn ${who} đã chia sẻ với ${aName()}! Lúc ${rt.clock} có người trò chuyện cùng thế này dễ chịu thật đó.${memHint}`
    ];
    pushChat('aria', replies[Math.floor(Math.random() * replies.length)]);
  }

  function AI() { return window.VibeCode.AIBridge; }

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
    const mode = chatMode;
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

  function handleUserMessage(raw) {
    const msg = (raw || '').trim();
    if (!msg) return;
    pushChat('user', msg);
    if (window.VibeCode.AriaExtras) window.VibeCode.AriaExtras.trackWishProgress('chat', 1);
    const low = msg.toLowerCase();

    // Real-Time Chat Reminder Parser ("nhắc tôi 15:30 họp", "nhắc 5 phút nữa uống nước", "remind me 10 min coffee")
    if (window.VibeCode.AriaExtras) {
      const rem = window.VibeCode.AriaExtras.parseReminderFromChat(msg);
      if (rem) {
        pushChat('aria', isEn()
          ? `⏰ Reminder set for ${rem.label}: "${rem.text}". I will alert & speak to you right on time!`
          : `⏰ Đã đặt lịch nhắc lúc ${rem.label}: "${rem.text}". Đúng giờ ${aName()} sẽ báo chuông & đọc giọng nhắc Sếp ngay!`);
        return;
      }
    }

    // Always capture local memory commands immediately so Aria remembers them even in AI mode!
    const nickMatch = msg.match(/(?:gọi\s+(?:mình|anh|em|tôi|tao|sếp)\s+là|call\s+me)\s+(.+)/i);
    if (nickMatch && nickMatch[1]) {
      handlePrivateConversation(msg, low);
      return;
    }
    const likeMatch = msg.match(/(?:(?:mình|anh|em|tôi)\s+thích|i\s+(?:like|love))\s+(.+)/i);
    if (likeMatch && likeMatch[1]) {
      handlePrivateConversation(msg, low);
      return;
    }

    // Secret Early Player Perk Request ("xin đặc quyền" / "xin hào quang" / "founder")
    if (/(xin đặc quyền|xin dac quyen|xin hào quang|xin hao quang|founder|đặc quyền tiên phong)/.test(low)) {
      const s = S();
      if (!s.isFounder) {
        s.isFounder = true;
        if (window.VibeCode.AriaExtras) {
          window.VibeCode.AriaExtras.addMemory('🌟', 'Kích hoạt Đặc Quyền Tiên Phong (+100% Toàn Cục vĩnh viễn)!', 'Activated Early Founder Halo (+100% Permanent Global)!');
        }
        window.VibeCode.Storage.save();
        if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerAriaMood('love', 5);
        if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
        Views().renderAll();
        pushChat('aria', isEn()
          ? `🌟 Special gift granted for our Founding Player! Activated ✨ Companion Halo (+100% Permanent Global Output) right away 💜`
          : `🌟 Dạ ưu tiên riêng cho Người Chơi Đầu Tiên nè! ${aName()} đã kích hoạt vĩnh viễn ✨ Hào Quang Đồng Hành (+100% Toàn Cục) cho Sếp rồi đó 💜`);
      } else {
        pushChat('aria', isEn()
          ? `🌟 You already have the Early Founder ✨ Companion Halo (+100% Global) active!`
          : `🌟 Sếp đã sở hữu Đặc Quyền Tiên Phong ✨ Hào Quang Đồng Hành (+100% Toàn Cục) rồi nha!`);
      }
      return;
    }

    // Pat Aria command in Chat!
    if (/(vỗ đầu|vo dau|pat|xoa đầu|xoa dau)/.test(low)) {
      const res = Prog().patAria();
      if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerAriaMood('blush', 4);
      const pLine = window.VibeCode.AriaExtras ? window.VibeCode.AriaExtras.getPersonalityLine('pat', aName()) : '';
      if (res) {
        pushChat('aria', (pLine || (isEn() ? `Ehehe~ 😳💜 Thank you!` : `Hihi ngại quá đi~ 😳💜 Cảm ơn Sếp nha!`)) + ` (+${res.affGain} 💗)`);
      } else {
        pushChat('aria', pLine || (isEn() ? `Hehe~ 😳💜` : `Hihi Sếp vỗ đầu hoài làm em đỏ mặt đó~ 😳💜`));
      }
      return;
    }

    // Local game-control commands execute immediately (Ascend, Coffee, Auto, Events)
    if (/(chuyển cấp|chuyen cap|thăng cấp|đột phá|ascend|level up|promote|cà phê|ca phe|coffee|brew|bật auto|tắt auto|enable auto|disable auto|vibe prompt|review pr)/.test(low)) {
      handleWorkCommand(msg, low);
      return;
    }

    // If user connected their Personal Gemini/ChatGPT AI Key, let real AI answer free-form conversation!
    if (AI() && AI().isConnected()) {
      if (chatMode === 'private') addAffection(3);
      askPersonalAiOrFallback(msg, () => {
        if (chatMode === 'private') handlePrivateConversation(msg, low);
        else handleWorkCommand(msg, low);
      });
      return;
    }

    // Default 100% Offline Brain
    if (chatMode === 'private') {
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

    // 1. Ascension
    if (/(chuyển cấp|chuyen cap|thăng cấp|thang cap|đột phá|dot pha|ascend|level up|promote)/.test(low)) {
      if (prog.canAscend()) {
        const res = prog.executeAscension();
        if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerCelebrate();
        if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
        Views().renderAll();
        pushChat('aria', en
          ? `🎉 Ascended to Lv.${res.newLevel} (${res.rank.en})! Earned +${res.coinsGain}🪙, +${res.commitsGain}₡ and permanent x1.6 global output!`
          : `🎉 Chuyển cấp thành công lên Lv.${res.newLevel} (${res.rank.vi})! Nhận +${res.coinsGain}🪙, +${res.commitsGain}₡ và nhân vĩnh viễn x1.6 sản lượng!`);
      } else {
        const ep = prog.getExpProgress();
        pushChat('aria', en
          ? `⚡ Currently Lv.${ep.level}/${ep.cap} (${ep.pct.toFixed(1)}% EXP). Fill Lv.${ep.cap} EXP to Ascend!`
          : `⚡ Hiện Sếp đang ở Lv.${ep.level}/${ep.cap} (${ep.pct.toFixed(1)}%). Cần chạm mốc Lv.${ep.cap} đầy EXP để Chuyển Cấp! Cố lên nhé Sếp!`);
      }
      return;
    }

    // 2. Coffee
    if (/(cà phê|ca phe|cafe|coffee|tiếp sức|tiep suc|hồi tim|hoi tim|brew)/.test(low)) {
      const res = prog.brewCoffee();
      if (res) {
        if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
        Views().renderAll();
        pushChat('aria', en
          ? `☕ Fresh coffee served! Activated x${res.mult} Boost for ${res.dur}s and restored +1❤️ Heart!`
          : `☕ Mời Sếp ly cà phê nóng! Đã kích hoạt Boost x${res.mult} trong ${res.dur}s và hồi +1❤️ Tim!`);
      } else {
        pushChat('aria', en
          ? `⏳ Coffee machine is recharging — ${Math.ceil(s.assistant.coffeeCd)}s left!`
          : `⏳ Cà phê đang pha lại, còn ${Math.ceil(s.assistant.coffeeCd)} giây nữa nhé Sếp!`);
      }
      return;
    }

    // 2.5. VibeStock Market Radar & Insider Tips
    if (/(vibestock|phím kèo|phim keo|chứng khoán|chung khoan|cổ phiếu|co phieu|stock|crypto|coin|trái phiếu|trai phieu|long|short|đòn bẩy|don bay|ipo|thị trường|thi truong|đầu tư|dau tu|kỳ lân|ky lan)/.test(low)) {
      if (window.VibeCode.StockUI) {
        pushChat('aria', window.VibeCode.StockUI.getAriaTip());
      }
      return;
    }

    // 3. ROI Advice
    if (/(gợi ý|goi y|nâng gì|nang gi|tư vấn|tu van|advice|tip|help|làm gì)/.test(low)) {
      pushChat('aria', prog.getBestAdvice());
      return;
    }

    // 4. Real-Time Clock
    if (/(mấy giờ|may gio|thời gian|thoi gian|clock|time|giờ)/.test(low)) {
      pushChat('aria', en
        ? `${rt.icon} It is ${rt.clock}. ${rt.greetEn}`
        : `${rt.icon} Bây giờ là ${rt.clock}. ${rt.greetVi}`);
      return;
    }

    // 5. Weather
    if (/(thời tiết|thoi tiet|trời|troi|mưa|mua|nắng|nang|nhiệt độ|nhiet do|weather)/.test(low)) {
      const w = rt.weather;
      pushChat('aria', en
        ? `${w.icon} Weather at ${rt.clock}: ${w.en} (~${w.temp}°C). ${w.tipEn}`
        : `${w.icon} Thời tiết lúc ${rt.clock}: ${w.vi} (~${w.temp}°C). ${w.tipVi}`);
      return;
    }

    // 6. Status Report
    if (/(tình hình|tinh hinh|báo cáo|bao cao|tiến độ|tien do|thống kê|thong ke|status|report)/.test(low)) {
      pushChat('aria', prog.getEmpireStatusReport());
      return;
    }

    // 7. Caring Check-in
    if (/(hỏi thăm|hoi tham|check in|check-in|khỏe không|ăn chưa|ngủ chưa|tâm sự|em ơi|aria|how are you)/.test(low)) {
      pushChat('aria', `💛 ${en ? rt.careEn : rt.careVi}`);
      return;
    }

    // 8. Auto Toggles
    if (/(bật auto|bat auto|enable auto|auto on)/.test(low)) {
      s.assistant.autoShip = s.assistant.autoFixBug = s.assistant.autoUpgrade = s.assistant.autoVibe = true;
      window.VibeCode.Storage.save();
      pushChat('aria', en
        ? `⚙️ Enabled all unlocked Auto-Assistant modules for Lv.${s.level}!`
        : `⚙️ Đã bật toàn bộ công tắc Tự Động Hóa phù hợp với cấp độ hiện tại của Sếp (Lv.${s.level})!`);
      return;
    }
    if (/(tắt auto|tat auto|disable auto|auto off)/.test(low)) {
      s.assistant.autoShip = s.assistant.autoFixBug = s.assistant.autoUpgrade = s.assistant.autoVibe = false;
      window.VibeCode.Storage.save();
      pushChat('aria', en
        ? `🛑 Paused all Auto-Assistant toggles as requested.`
        : `🛑 Đã tạm tắt các chế độ Tự Động Hóa theo yêu cầu của Sếp.`);
      return;
    }

    // 9. Events
    if (/(vibe|prompt)/.test(low)) {
      pushChat('aria', en ? `✨ Opening Vibe Prompting for you, Boss!` : `✨ Mở ngay bảng Vibe Prompting cho Sếp!`);
      if (window.VibeCode.EventsUI) window.VibeCode.EventsUI.openVibePrompt();
      return;
    }
    if (/(review|pr)/.test(low)) {
      pushChat('aria', en ? `👀 Pulling up the Intern's Pull Request for review!` : `👀 Để mình gọi Intern mang Pull Request lên cho Sếp duyệt nhé!`);
      if (window.VibeCode.EventsUI) window.VibeCode.EventsUI.openPrReview();
      return;
    }

    // 10. Greetings / Thanks
    if (/(chào|chao|hello|hi|hey)/.test(low)) {
      pushChat('aria', en
        ? `Hello Boss ${s.playerName}! ${rt.icon} ${rt.clock} — ${rt.greetEn}`
        : `Chào Sếp ${s.playerName}! ${rt.icon} ${rt.clock} rồi — ${rt.greetVi}`);
      return;
    }
    if (/(mệt|met|buồn|buon|chán|chan|stress|tired)/.test(low)) {
      pushChat('aria', en
        ? `💛 Take a quick breather Boss, ${aName()} and Code Bot will watch the servers for you!`
        : `💛 Sếp nghỉ tay uống ngụm nước đi nha, để ${aName()} và Code Bot canh server với bắt bug giùm cho!`);
      return;
    }
    if (/(cảm ơn|cam on|thank|thanks|giỏi|gioi|xinh|awesome)/.test(low)) {
      if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerCelebrate();
      pushChat('aria', en
        ? `Aww thank you Boss! Building this coding empire with you is ${aName()}'s favorite job ✨`
        : `Hihi cảm ơn Sếp! Được đồng hành xây Đế Chế cùng Sếp là niềm vui của ${aName()} đó ✨`);
      return;
    }

    pushChat('aria', en
      ? `Noted "${msg}"! Try quick commands like "status", "weather", "check in", "ascend", "coffee", or switch to 🔒 Private to hang out!`
      : `Mình đã ghi nhận "${msg}"! Sếp có thể nói hoặc bấm nhanh: "tình hình", "thời tiết", "hỏi thăm", "chuyển cấp", "pha cà phê", hoặc sang tab 🔒 Riêng tư để tâm sự nhé!`);
  }

  // Real Microphone: uses Native Android OS Mic inside APK, or Browser Web Speech API on Web/PWA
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
        ? '🎙️ Web Speech API is unavailable in this browser (try Chrome/Edge for Mic, or type directly here!).'
        : '🎙️ Trình duyệt này chưa bật Web Speech API (hãy dùng Chrome/Edge để nói qua Micro, hoặc gõ chat trực tiếp ở đây nhé Sếp!).');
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
      Views().showToast(en ? '🎙️ Listening to your voice...' : '🎙️ Đang nghe giọng nói của bạn...');
    };
    recognition.onresult = (event) => {
      const transcript = event.results && event.results[0] && event.results[0][0] ? event.results[0][0].transcript : '';
      const inp = document.getElementById('ariaChatInput');
      if (inp) inp.value = transcript;
      if (transcript) handleUserMessage(transcript);
    };
    recognition.onerror = (ev) => {
      const errMsg = ev.error === 'not-allowed'
        ? (en ? '🎙️ Microphone permission denied. Please allow Mic or type your message!' : '🎙️ Trình duyệt chưa cấp quyền Micro. Sếp hãy bấm Cho phép Micro hoặc gõ tin nhắn nhé!')
        : (en ? `🎙️ Could not hear clearly (${ev.error}). Tap Mic to try again!` : `🎙️ Không nghe rõ (${ev.error}). Sếp bấm nút Micro thử nói lại nhé!`);
      pushChat('aria', errMsg);
    };
    recognition.onend = () => {
      isListening = false;
      if (micBtn) { micBtn.classList.remove('listening'); micBtn.textContent = '🎙️'; }
    };
    try { recognition.start(); } catch (e) { isListening = false; }
  }

  async function switchChatMode(mode) {
    // Auto-lock & wipe incognito RAM when leaving Private mode!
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
          ? (en ? ' [💨 Ephemeral Mode: auto-wipes on close]' : ' [💨 Chế độ Ẩn danh: tự hủy khi đóng]')
          : (en ? ' [🛡️ Encrypted AES-256 local vault]' : ' [🛡️ Đã mã hóa cục bộ AES-256]');
        pushChat('aria', en
          ? `🔒 Welcome ${callUser()} to ${aName()}'s private vault 💜${incNote} Vent freely, ask for food ideas, or say "call me ..." / "I like ..."!`
          : `🔒 Chào mừng ${callUser()} vào két sắt riêng tư của ${aName()} 💜${incNote} Cứ tâm sự thoải mái, hỏi ăn gì, nghe chuyện vui, hoặc nhắn "gọi mình là ..." / "mình thích ..." nha!`);
      } else {
        pushChat('aria', en
          ? `Hi Boss! I'm ${aName()}, your personal assistant. ${rt.icon} It's ${rt.clock}. Tap 🎙️ to talk or use "status", "weather", "check in", "ascend"!`
          : `Xin chào Sếp! Mình là ${aName()} — Trợ lý cá nhân của Sếp. ${rt.icon} Bây giờ là ${rt.clock}. Bấm 🎙️ để nói chuyện hoặc nhắn "tình hình", "thời tiết", "hỏi thăm", "chuyển cấp" nhé!`);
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
      switchChatMode(chatMode);
    } else if (Vault()) {
      // Auto-lock Private Vault & wipe RAM whenever chat drawer closes!
      if (Vault().isIncognito()) { privateRamHistory = []; vaultLoaded = false; }
      if (Vault().hasPin()) { Vault().lock(); privateRamHistory = []; vaultLoaded = false; }
    }
  }

  function openPinSettingsModal() {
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
            ? 'Set a 4–6 digit PIN to lock 🔒 Private chat automatically whenever closed. Nobody using your device can read your private messages.'
            : 'Đặt Mã PIN (4–6 số) để tự động khóa tab 🔒 Riêng tư ngay khi đóng khung chat. Người mượn máy sẽ không đọc được tin nhắn riêng của bạn.'}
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
            ? 'Connect your own Google Gemini (free tier available) or OpenAI ChatGPT API Key so Aria talks freely with real AI. Your key stays strictly inside your own browser localStorage and is NEVER included in Save exports.'
            : 'Nhập API Key cá nhân của chính bạn (Google Gemini có gói miễn phí, hoặc OpenAI ChatGPT) để Aria trò chuyện tự do bằng AI thật. Key chỉ lưu cục bộ trên trình duyệt máy bạn và KHÔNG bao giờ xuất ra trong mã Save Base64.'}
        </div>
      </div>

      <div class="aria-box">
        <div style="font-weight:800;font-size:11px;margin-bottom:6px">${en ? '1. Choose AI Provider' : '1. Chọn nền tảng AI'}</div>
        <div class="theme-grid" id="aiProviderGrid">
          <button class="theme-btn ${cfg.provider === 'gemini' ? 'active' : ''}" data-ai-prov="gemini">✨ Google Gemini</button>
          <button class="theme-btn ${cfg.provider === 'openai' ? 'active' : ''}" data-ai-prov="openai">🤖 OpenAI (ChatGPT)</button>
        </div>
        <div style="margin-top:6px;font-size:10.5px;display:flex;justify-content:space-between;gap:6px">
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="color:var(--accent)">🔑 ${en ? 'Get Gemini Key ↗' : 'Lấy Gemini Key miễn phí ↗'}</a>
          <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener" style="color:var(--purple)">🔑 ${en ? 'Get OpenAI Key ↗' : 'Lấy OpenAI Key ↗'}</a>
        </div>
      </div>

      <div class="aria-box">
        <div style="font-weight:800;font-size:11px;margin-bottom:6px">${en ? '2. Paste Your Personal API Key' : '2. Dán API Key cá nhân của bạn'}</div>
        <div style="display:flex;gap:6px;margin-bottom:6px">
          <input id="aiKeyInput" class="name-input" type="password" value="${cfg.apiKey.replace(/"/g, '&quot;')}" placeholder="${cfg.provider === 'openai' ? 'sk-...' : 'AIza...'}"/>
          <button id="btnToggleKeyVis" class="icon-btn" title="Show/Hide">👁️</button>
        </div>
        <input id="aiModelInput" class="name-input" style="width:100%" value="${cfg.model.replace(/"/g, '&quot;')}" placeholder="${en ? 'Optional model (default: gemini-2.5-flash / gpt-4o-mini)' : 'Model tùy chọn (mặc định: gemini-2.5-flash / gpt-4o-mini)'}"/>
      </div>

      <div id="aiTestResult" style="font-size:11px;font-weight:700;min-height:16px"></div>

      <div class="save-actions">
        <button id="btnSaveAiKey" class="act-btn">${en ? 'Save & Connect' : 'Lưu & Kết nối'}</button>
        <button id="btnTestAiKey" class="btn-sec">${en ? 'Test Ping' : 'Kiểm tra'}</button>
        <button id="btnLogoutAiKey" class="btn-danger">${en ? 'Disconnect' : 'Đăng xuất'}</button>
      </div>
      <button id="btnBackToAria" class="btn-sec" style="width:100%">← ${en ? `Back to ${aName()}` : `Quay lại bảng ${aName()}`}</button>
    `;

    Views().openModal(en ? '🔑 Personal AI Account' : '🔑 Đăng Nhập AI Cá Nhân', html);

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
      resBox.innerHTML = `<span style="color:var(--accent)">⏳ ${en ? 'Testing connection...' : 'Đang kiểm tra kết nối...'}</span>`;
      const res = await ai.testConnection();
      if (res.ok) {
        resBox.innerHTML = `<span style="color:var(--green)">✅ OK! Aria: "${res.text.replace(/</g, '&lt;')}"</span>`;
      } else {
        resBox.innerHTML = `<span style="color:var(--red)">❌ ${res.error.replace(/</g, '&lt;')}</span>`;
      }
      syncLanguageUi();
    });

    document.getElementById('btnLogoutAiKey').addEventListener('click', () => {
      ai.clearConfig();
      syncLanguageUi();
      Views().showToast(en ? '🔌 Disconnected — switched to Offline AI' : '🔌 Đã đăng xuất — quay về chế độ Offline');
      openAiAccountModal();
    });

    document.getElementById('btnBackToAria').addEventListener('click', openPanel);
  }

  function openPanel() {
    const s = S();
    const en = isEn();
    const a = s.assistant;
    const prog = Prog();
    const bn = BN();
    const ep = prog.getExpProgress();
    const aTier = prog.getAssistantTier();
    const pRank = prog.getPlayerRank();
    const rt = prog.getRealTimeInfo();
    const mult = prog.getLevelAndAscensionMult();

    const tierLabel = aTier.infStage > 0
      ? `${en ? aTier.titleEn : aTier.titleVi} ${en ? 'Tier' : 'Bậc'} ${aTier.infStage}`
      : (en ? aTier.titleEn : aTier.titleVi);

    const aff = prog.getAffectionInfo();
    const hasHalo = prog.hasCompanionHalo();
    const compPct = Math.round((prog.getCompanionGlobalMult() - 1) * 100);

    const html = `
      <div class="aria-hero">
        <div>
          <div style="font-size:10px;color:var(--accent);font-weight:800">${aTier.icon} ${tierLabel} • ${rt.icon} ${rt.clock}</div>
          <strong style="font-size:15px">👩‍💼 ${aName()} — ${en ? 'All-in-One Assistant' : 'Trợ Lý Toàn Diện'}</strong>
          ${s.isFounder
            ? `<div class="founder-pill">🌟 ${en ? 'EARLY FOUNDER EDITION — ✨ Companion Halo (+100% Global) ACTIVE!' : 'NGƯỜI CHƠI TIÊN PHONG (FOUNDER) — ✨ Hào Quang +100% ĐÃ KÍCH HOẠT!'}</div>`
            : ''}
          <div style="font-size:11px;color:var(--text-dim);margin-top:3px">${prog.getBestAdvice()}</div>
        </div>
      </div>

      <!-- INTERACT WITH ARIA: PAT, COFFEE, CHAT, IT MINI-GAME -->
      <div class="aria-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:11.5px;font-weight:800">
          <span style="color:var(--purple)">💗 ${en ? 'Affection' : 'Thân thiết'} Lv.${aff.lv} (${aff.pct}%)</span>
          <span style="color:var(--green)">+${compPct}% ${en ? 'Global' : 'Toàn Cục'}</span>
        </div>
        <div class="review-actions" style="margin-bottom:6px">
          <button id="btnAriaPat" class="btn-sec" style="padding:8px;border-color:#f472b6;color:#f472b6" ${a.patCd > 0 ? 'disabled' : ''}>
            🖐️ ${en ? 'Pat Head' : 'Vỗ Đầu'} ${a.patCd > 0 ? `(${Math.ceil(a.patCd)}s)` : '(+5💗)'}
          </button>
          <button id="btnAriaCoffee" class="act-btn" style="padding:8px" ${a.coffeeCd > 0 ? 'disabled' : ''}>
            ☕ ${en ? 'Coffee' : 'Pha Cà Phê'} ${a.coffeeCd > 0 ? `(${Math.ceil(a.coffeeCd)}s)` : `(+1❤️ x${s.level >= 80 ? 3 : 2})`}
          </button>
        </div>
        <button id="btnOpenAriaChat" class="btn-sec" style="width:100%;padding:8px;border-color:var(--accent);color:var(--accent);margin-bottom:8px">
          💬 ${en ? 'Open Mini-Chat & 🎙️ Voice Mic' : 'Mở Khung Chat & 🎙️ Micro Nói Chuyện'}
        </button>

        <!-- 5-Second IT Rock-Paper-Scissors Mini-Game -->
        <div style="font-size:11px;font-weight:800;color:var(--yellow);margin-bottom:4px">
          🎲 ${en ? 'Quick Game with Aria: Fix > Bug > Coffee > Fix' : 'Oẳn Tù Tì IT: Fix > Bug > Coffee > Fix'} ${a.rpsCd > 0 ? `(${Math.ceil(a.rpsCd)}s)` : ''}
        </div>
        <div class="sev1-btns">
          <button class="btn-sec" data-rps="bug" ${a.rpsCd > 0 ? 'disabled' : ''}>🐛 Bug</button>
          <button class="btn-sec" data-rps="fix" ${a.rpsCd > 0 ? 'disabled' : ''}>🔧 Fix</button>
          <button class="btn-sec" data-rps="coffee" ${a.rpsCd > 0 ? 'disabled' : ''}>☕ Coffee</button>
        </div>
        <div id="ariaRpsResult" style="font-size:11px;font-weight:700;margin-top:5px;min-height:14px"></div>
      </div>

      <!-- GIFTS & WEARABLE PIXEL ACCESSORIES -->
      <div class="aria-box">
        <div style="display:flex;justify-content:space-between;font-weight:800;font-size:11.5px;color:#f472b6;margin-bottom:6px">
          <span>🎁 ${en ? 'GIFTS & PIXEL ACCESSORIES' : 'TẶNG QUÀ & PHỤ KIỆN ĐEO THẬT'}</span>
          <span>₡ ${bn.formatInt(s.commits)}</span>
        </div>
        <div class="aria-tier-list">
          ${prog.GIFTS.map(g => {
            const owned = !g.consumable && !!(a.accessories && a.accessories[g.id]);
            const equipped = owned && !!(a.equipped && a.equipped[g.id]);
            const canBuy = !owned && s.commits >= g.costCommits;
            return `
              <div class="aria-tier-row ${owned ? 'ok' : ''}">
                <div style="flex:1">
                  <strong>${g.icon} ${en ? g.nameEn : g.nameVi}</strong>
                  <div style="font-size:10px;color:var(--text-dim)">${en ? g.descEn : g.descVi}</div>
                </div>
                ${owned
                  ? `<button class="mini-refill" data-toggle-acc="${g.id}">${equipped ? (en ? 'Wearing ✓' : 'Đang đeo ✓') : (en ? 'Wear' : 'Đeo lên')}</button>`
                  : `<button class="ship-btn" data-buy-gift="${g.id}" ${canBuy ? '' : 'disabled'}>${g.costCommits}₡</button>`}
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- AFFECTION PERKS LADDER (Lv.1 Founder vs Lv.10 Normal) -->
      <div class="aria-box">
        <div style="font-weight:800;font-size:11.5px;color:#e879f9;margin-bottom:6px">
          ✨ ${en ? 'AFFECTION PERKS (Lv.1 → Lv.10+)' : 'ĐẶC QUYỀN THÂN THIẾT (Lv.1 → Lv.10+)'}
        </div>
        <div class="aria-tier-list">
          ${prog.AFFECTION_PERKS.map(pk => {
            const active = pk.founderOnly ? !!s.isFounder : (aff.lv >= pk.lv);
            return `
              <div class="aria-tier-row ${active ? 'ok' : 'locked'}">
                <div style="flex:1">
                  <strong>${pk.icon} ${pk.founderOnly ? 'FOUNDER' : `Lv.${pk.lv}`}</strong>
                  <div style="font-size:10px;color:var(--text-dim)">${en ? pk.en : pk.vi}</div>
                </div>
                <span style="font-size:10px">${active ? '✓' : '🔒'}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="aria-box ${ep.ready ? 'ready-ascend' : ''}">
        <div style="display:flex;justify-content:space-between;font-weight:800;font-size:12px">
          <span>🚀 ${en ? 'INFINITE LEVEL' : 'LEVEL VÔ HẠN'}: Lv.${ep.level} ${ep.level >= ep.cap ? '(CAP)' : `/ ${ep.cap}`}</span>
          <span style="color:var(--green)">x${bn.format(mult)} ${en ? 'Global' : 'Toàn Cục'}</span>
        </div>
        <div style="font-size:10.5px;color:var(--text-dim);margin-top:2px">
          ${en ? 'Rank' : 'Cấp bậc'}: <strong>${en ? pRank.en : pRank.vi}</strong> (${en ? 'Ascensions' : 'Đột phá'}: ${s.ascension || 0})
        </div>
        <div class="pr-bar"><div class="pr-fill" style="width:${ep.pct}%"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text-dim);margin-bottom:8px">
          <span>EXP: ${bn.format(ep.exp)} / ${bn.format(ep.req)}</span>
          <span>${ep.ready ? (en ? '⚡ READY TO ASCEND!' : '⚡ ĐÃ ĐỦ ĐIỀU KIỆN CHUYỂN CẤP!') : `${en ? 'Breakthrough at' : 'Chuyển cấp ở'} Lv.${ep.cap}`}</span>
        </div>
        <button id="btnAriaAscend" class="merge-btn" ${ep.ready ? '' : 'disabled'}>
          ${ep.ready
            ? (en ? '⚡ ASCEND NOW! (x1.6 Global + 🪙 + ₡)' : '⚡ CHUYỂN CẤP NGAY! (x1.6 Toàn Cục + 🪙 + ₡)')
            : (en ? `Reach Lv.${ep.cap} & full EXP to Ascend` : `Đạt Lv.${ep.cap} & đầy EXP để Chuyển Cấp`)}
        </button>
      </div>

      <div class="aria-box">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap">
          <div style="font-weight:800;font-size:11.5px;color:var(--purple)">
            ⚙️ ${en ? '10 EVOLUTION TIERS & AUTO-PILOT' : '10 BẬC TIẾN HÓA & TỰ ĐỘNG HÓA'}
          </div>
          <div style="display:flex;align-items:center;gap:5px">
            <span style="font-size:10px;color:var(--accent);font-weight:700">
              ⚡ ${prog.getAutoPilotInterval()}s/${en ? 'pulse' : 'nhịp'}${prog.hasTrioOverclock() ? ' • 🤖x2' : ''}
            </span>
            ${(s.level || 1) >= 10 ? (() => {
              const unlockedKeys = prog.AUTO_KEYS.filter(k => (s.level || 1) >= k.reqLevel);
              const allOn = unlockedKeys.length > 0 && unlockedKeys.every(k => !!a[k.key]);
              return `<button id="btnAutoPilotAll" class="mini-refill" style="font-size:10px;padding:3px 7px">${allOn ? (en ? '⏸ Pause All' : '⏸ Tắt hết') : (en ? '⚡ Auto-Pilot ALL' : '⚡ Bật Tất Cả')}</button>`;
            })() : ''}
          </div>
        </div>
        ${(() => {
          const lastAct = prog.getLastAutoAction();
          if (!lastAct) return '';
          return `<div style="font-size:10px;color:var(--green);background:rgba(63,185,80,0.09);border:1px solid rgba(63,185,80,0.28);border-radius:6px;padding:4px 7px;margin-bottom:6px">
            🤖 ${en ? 'Latest:' : 'Gần nhất:'} ${en ? lastAct.en : lastAct.vi}
          </div>`;
        })()}
        <div class="aria-tier-list">
          ${prog.ASSISTANT_TIERS.map(t => {
            const unlocked = (s.level || 1) >= t.reqLevel;
            let toggleHtml = '';
            if (unlocked && t.tier === 2) toggleHtml = `<input type="checkbox" data-auto-key="autoShip" ${a.autoShip ? 'checked' : ''} title="Auto-Ship"/>`;
            if (unlocked && t.tier === 3) toggleHtml = `<input type="checkbox" data-auto-key="autoFixBug" ${a.autoFixBug ? 'checked' : ''} title="Auto-Fix Bug"/>`;
            if (unlocked && t.tier === 4) toggleHtml = `<input type="checkbox" data-auto-key="autoUpgrade" ${a.autoUpgrade ? 'checked' : ''} title="Auto-Upgrade"/>`;
            if (unlocked && t.tier === 5) toggleHtml = `<input type="checkbox" data-auto-key="autoVibe" ${a.autoVibe ? 'checked' : ''} title="Auto-VibeSystems"/>`;
            if (unlocked && t.tier === 6) toggleHtml = `<input type="checkbox" data-auto-key="autoVibePrompt" ${a.autoVibePrompt ? 'checked' : ''} title="Auto-Vibe Prompt"/>`;
            if (unlocked && t.tier === 8) toggleHtml = `
              <div style="display:flex;gap:6px;align-items:center;font-size:10px">
                <label style="display:flex;align-items:center;gap:2px;cursor:pointer" title="Auto-Coffee">☕<input type="checkbox" data-auto-key="autoCoffee" ${a.autoCoffee ? 'checked' : ''}/></label>
                <label style="display:flex;align-items:center;gap:2px;cursor:pointer" title="Auto-Refactor">🧹<input type="checkbox" data-auto-key="autoRefactor" ${a.autoRefactor ? 'checked' : ''}/></label>
              </div>`;
            if (unlocked && t.tier === 9) toggleHtml = `<input type="checkbox" data-auto-key="autoSev1" ${a.autoSev1 ? 'checked' : ''} title="Auto-SEV-1"/>`;
            if (unlocked && t.tier === 10) toggleHtml = `<input type="checkbox" data-auto-key="autoAscend" ${a.autoAscend ? 'checked' : ''} title="Auto-Ascend"/>`;
            return `
              <div class="aria-tier-row ${unlocked ? 'ok' : 'locked'}">
                <div style="flex:1">
                  <strong>${t.icon} ${en ? 'Tier' : 'Bậc'} ${t.tier} (Lv.${t.reqLevel}+): ${en ? t.titleEn : t.titleVi}</strong>
                  <div style="font-size:10px;color:var(--text-dim)">${en ? t.perkEn : t.perkVi}</div>
                </div>
                ${toggleHtml || `<span style="font-size:10px">${unlocked ? '✓' : '🔒'}</span>`}
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="aria-box">
        <div style="font-weight:800;font-size:11.5px;color:var(--accent);margin-bottom:6px">🎀 ${en ? 'PERSONALIZE ASSISTANT' : 'TÙY CHỈNH TRỢ LÝ'}</div>
        <div style="display:flex;gap:6px;margin-bottom:6px">
          <input id="ariaNameInput" class="name-input" maxlength="18" value="${aName().replace(/"/g, '&quot;')}" placeholder="${en ? 'Assistant name...' : 'Tên trợ lý...'}"/>
          <button id="btnSaveAriaName" class="act-btn">${en ? 'Save' : 'Đổi tên'}</button>
        </div>
        <div class="theme-grid">
          ${prog.OUTFITS.map(o => `
            <button class="theme-btn ${a.outfit === o.id ? 'active' : ''}" data-aria-outfit="${o.id}">
              <span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${o.hair};margin-right:4px"></span>${o.name}
            </button>
          `).join('')}
        </div>
      </div>

      ${window.VibeCode.AriaExtras ? window.VibeCode.AriaExtras.renderExtrasHtml() : ''}

      <button id="btnAiAccountFooter" class="ai-account-footer">
        <span>🔑 ${en ? 'Sign in / Connect Personal AI (Gemini / ChatGPT)' : 'Đăng nhập / Kết nối tài khoản AI (Gemini / ChatGPT)'}</span>
        <span class="ai-status-pill ${AI() && AI().isConnected() ? 'on' : ''}">
          ${AI() && AI().isConnected() ? `● ${AI().getConfig().provider.toUpperCase()}` : '○ Offline'}
        </span>
      </button>
    `;

    Views().openModal(`👩‍💼 ${en ? 'Assistant' : 'Trợ Lý'} ${aName()}`, html);

    if (window.VibeCode.AriaExtras) window.VibeCode.AriaExtras.bindExtrasEvents(openPanel);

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
          }
          Views().showToast(en ? `⚡ ASCENDED! Lv.${res.newLevel} • x1.6 Global!` : `⚡ CHUYỂN CẤP! Lv.${res.newLevel} • x1.6 Toàn Cục!`);
          Views().renderAll();
          openPanel();
        }
      });
    }

    const patBtn = document.getElementById('btnAriaPat');
    if (patBtn) {
      patBtn.addEventListener('click', () => {
        const res = prog.patAria();
        if (res) {
          if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerAriaMood('blush', 4);
          if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
          Views().showToast(en ? `😳💜 ${aName()} blushed! +${res.affGain} 💗` : `😳💜 ${aName()} đỏ mặt bắn tim! +${res.affGain} 💗`);
          Views().renderAll();
          openPanel();
        }
      });
    }

    document.querySelectorAll('[data-rps]').forEach(b => {
      b.addEventListener('click', () => {
        const res = prog.playRps(b.dataset.rps);
        if (!res) return;
        const map = { bug: '🐛 Bug', fix: '🔧 Fix', coffee: '☕ Coffee' };
        if (res.outcome === 'win') {
          if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerAriaMood('love', 3.5);
          if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
          Views().showToast(en
            ? `🏆 You beat ${aName()} (${map[res.ariaChoice]})! +${res.commitsGain}₡, +${res.affGain}💗`
            : `🏆 Thắng ${aName()} (${map[res.ariaChoice]})! +${res.commitsGain}₡, +${res.affGain}💗`);
        } else if (res.outcome === 'draw') {
          if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
          Views().showToast(en
            ? `🤝 Draw vs ${aName()} (${map[res.ariaChoice]})! +${res.commitsGain}₡, +${res.affGain}💗`
            : `🤝 Hòa ${aName()} (${map[res.ariaChoice]})! +${res.commitsGain}₡, +${res.affGain}💗`);
        } else {
          if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerAriaMood('blush', 2.5);
          if (window.VibeCode.Audio) window.VibeCode.Audio.keyClick(true);
          Views().showToast(en
            ? `😄 ${aName()} won with ${map[res.ariaChoice]}! Still +${res.affGain}💗`
            : `😄 ${aName()} thắng bằng ${map[res.ariaChoice]}! Vẫn tặng +${res.affGain}💗`);
        }
        Views().renderAll();
        openPanel();
      });
    });

    document.querySelectorAll('[data-buy-gift]').forEach(b => {
      b.addEventListener('click', () => {
        const res = prog.buyGift(b.dataset.buyGift);
        if (res.ok) {
          if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerAriaMood('love', 4.5);
          if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
          Views().showToast(en
            ? `🎁 Gifted ${res.gift.nameEn}! +${res.gift.affGain}💗`
            : `🎁 Đã tặng ${res.gift.nameVi}! +${res.gift.affGain}💗`);
          Views().renderAll();
          openPanel();
        }
      });
    });

    document.querySelectorAll('[data-toggle-acc]').forEach(b => {
      b.addEventListener('click', () => {
        prog.toggleAccessory(b.dataset.toggleAcc);
        if (window.VibeCode.Audio) window.VibeCode.Audio.keyClick(false);
        openPanel();
      });
    });

    const cofBtn = document.getElementById('btnAriaCoffee');
    if (cofBtn) {
      cofBtn.addEventListener('click', () => {
        const res = prog.brewCoffee();
        if (res) {
          if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
          Views().showToast(en ? `☕ Coffee Boost: x${res.mult} (${res.dur}s) & +1❤️!` : `☕ Cà phê tiếp sức: x${res.mult} (${res.dur}s) & +1❤️!`);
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

    document.getElementById('btnSaveAriaName').addEventListener('click', () => {
      const v = document.getElementById('ariaNameInput').value.trim();
      if (v) {
        s.assistant.name = v;
        window.VibeCode.Storage.save();
        syncLanguageUi();
        openPanel();
      }
    });

    document.querySelectorAll('[data-aria-outfit]').forEach(b => {
      b.addEventListener('click', () => {
        s.assistant.outfit = b.dataset.ariaOutfit;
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
          // Prime speechSynthesis synchronously inside the click gesture (required on iOS Safari / Android)
          speakText(isEn() ? `Hi, I am ${aName()}. Voice is on!` : `Xin chào, mình là ${aName()}. Đã bật giọng nói rồi nha!`, true);
        } else if ('speechSynthesis' in window) {
          try { window.speechSynthesis.cancel(); } catch (e) {}
        }
        Views().showToast(S().assistant.voiceReply
          ? (isEn() ? '🔊 Assistant voice ON' : '🔊 Đã bật giọng nói Trợ Lý')
          : (isEn() ? '🔇 Assistant voice OFF' : '🔇 Đã tắt giọng nói Trợ Lý'));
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

  return { init, openPanel, toggleChat, updateHeaderLabels, syncLanguageUi, handleUserMessage, speakText, announceFromSystem };
})();
