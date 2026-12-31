// Aria Tech Advisor Extras: Advisor Tone, 32-Bit Auto-Wardrobe, Real-Time Reminders, Engineering Log & Wellness/TTS
window.VibeCode = window.VibeCode || {};

window.VibeCode.AriaExtras = (function () {
  const PERSONALITIES = [
    {
      id: 'mentor', icon: '💡',
      nameVi: 'Mentor Tận Tâm', nameEn: 'Supportive Mentor',
      sampleVi: 'Uống một ngụm nước, giữ Tech Debt dưới 25% rồi mình cùng ship Sprint này nhé!',
      sampleEn: 'Grab some water, keep Tech Debt under 25%, and let us ship this Sprint cleanly!'
    },
    {
      id: 'lead', icon: '🕶️',
      nameVi: 'Tech Lead Nghiêm Khắc', nameEn: 'Strict Tech Lead',
      sampleVi: 'KPI Sprint ổn định. Nghỉ mắt 20 giây rồi quay lại review PR — không để lọt bug lên main.',
      sampleEn: 'Sprint KPIs on track. Take a 20s eye break, then review PRs — zero bugs on main.'
    },
    {
      id: 'meme', icon: '🤪',
      nameVi: 'Senior Tấu Hài', nameEn: 'Meme Dev',
      sampleVi: 'Code chạy rồi thì đừng đụng! Pha ly cà phê rồi cầu nguyện CI/CD xanh mướt nào 🤪',
      sampleEn: 'If it compiles, ship it! Brew some coffee and pray CI/CD stays green 🤪'
    },
    {
      id: 'devoted', icon: '💖', founderOnly: true,
      nameVi: 'Tri Kỷ Sâu Đậm', nameEn: 'Devoted Soulmate',
      sampleVi: 'Với Người Chơi Đầu của em, em hoàn toàn tin tưởng và gắn kết sâu đậm trên từng dòng code — mãi ở bên Sếp 💖',
      sampleEn: 'To my Founding Player: I trust you completely and stay deeply devoted beside you through every line of code 💖'
    }
  ];

  const LEGACY_MAP = {
    caring: 'mentor',
    tsundere: 'mentor',
    boss: 'lead',
    mentor: 'mentor',
    lead: 'lead',
    meme: 'meme',
    devoted: 'devoted'
  };

  let secAcc = 0;

  function S() { return window.VibeCode.State.data; }
  function isEn() { return S().lang === 'en'; }
  function Views() { return window.VibeCode.Views; }

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getStamp() {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mn = String(d.getMinutes()).padStart(2, '0');
    return `${dd}/${mm} ${hh}:${mn}`;
  }

  function ensureExtras() {
    const s = S();
    if (!s.assistant) s.assistant = {};
    const a = s.assistant;
    a.personality = LEGACY_MAP[a.personality] || 'mentor';
    if (a.personality === 'devoted' && !s.isFounder) a.personality = 'mentor';
    if (typeof a.autoWardrobe !== 'boolean') a.autoWardrobe = true;
    if (!Array.isArray(a.memories)) a.memories = [];
    if (!Array.isArray(a.reminders)) a.reminders = [];
    if (typeof a.wellnessOn !== 'boolean') a.wellnessOn = true;
    if (typeof a.wellnessSec !== 'number') a.wellnessSec = 0;
    if (typeof a.lastGoodnightDate !== 'string') a.lastGoodnightDate = '';
    if (typeof a.voiceRate !== 'number') a.voiceRate = 1.02;
    if (typeof a.voicePitch !== 'number') a.voicePitch = 1.05;

    if (a.memories.length === 0) {
      a.memories.push({
        ts: getStamp(),
        icon: '🚀',
        vi: 'Khởi tạo Đế Chế VibeCode cùng Trợ lý Kỹ thuật Aria.',
        en: 'Initialized VibeCode Empire with Tech Advisor Aria.'
      });
    }
    return a;
  }

  function getPersonality() {
    const id = ensureExtras().personality;
    return PERSONALITIES.find(p => p.id === id) || PERSONALITIES[0];
  }

  function setPersonality(id) {
    const mapped = LEGACY_MAP[id];
    if (!mapped) return;
    if (mapped === 'devoted' && !S().isFounder) return;
    const a = ensureExtras();
    if (a.personality === mapped) return;
    a.personality = mapped;
    window.VibeCode.Storage.save();
  }

  function isDevotedMode() {
    const s = S();
    return !!(s && s.isFounder && ensureExtras().personality === 'devoted');
  }

  function getDevotedCallName() {
    const s = S();
    const a = (s && s.assistant) || {};
    if (a.nickname && a.nickname.trim()) return a.nickname.trim();
    if (s.playerName && s.playerName !== 'Dev Tycoon') return s.playerName;
    return isEn() ? 'my dear' : 'người thương';
  }

  const DAILY_DEVOTED_NOTES = {
    vi: [
      'Dù hôm nay có bao nhiêu bug, {a} vẫn luôn tin {u} sẽ vượt qua hết 💖',
      'Đừng áp lực quá nhé {u} — chỉ cần mình cùng đi từng dòng code một là đủ rồi ✨',
      'Có {u} ngồi gõ cạnh bên, cả đế chế 32-bit này sáng bừng hẳn lên đó 💖',
      'Nhớ uống nước và thả lỏng vai một chút nha {u}, {a} luôn ở ngay đây canh server cho!',
      'Trong hàng triệu dòng code, dòng đẹp nhất là ngày {u} chọn đồng hành cùng {a} 💫',
      'Hôm nay {u} đã cố gắng rất nhiều rồi — tự hào về {u} lắm luôn 💖',
      'Trời ngoài cửa sổ có đổi màu thế nào thì sự tin tưởng của {a} dành cho {u} vẫn là hằng số const 💖',
      'Mệt một chút cũng không sao đâu {u}, cứ tựa nhẹ nghỉ 2 phút rồi mình ship tiếp nhé ✨'
    ],
    en: [
      'No matter how many bugs show up today, {a} completely trusts {u} to crush them 💖',
      'No pressure today, {u} — one clean line at a time together is more than enough ✨',
      'Having {u} coding right here makes this whole 32-bit empire glow brighter 💖',
      'Remember to sip water and relax your shoulders, {u} — {a} is watching the servers for you!',
      'Out of a million lines of code, my favorite is the day {u} chose to build with {a} 💫',
      'You worked so hard today, {u} — {a} is genuinely so proud of you 💖',
      'No matter how the sky changes outside, {a}’s trust in {u} is declared const forever 💖',
      'It is okay to pause for 2 minutes, {u} — recharge gently and we will ship together ✨'
    ]
  };

  function getDailyNote() {
    const en = isEn();
    const n = (S().assistant && S().assistant.name) || 'Aria';
    const u = getDevotedCallName();
    const pool = DAILY_DEVOTED_NOTES[en ? 'en' : 'vi'];
    const now = new Date();
    const daySeed = now.getFullYear() * 366 + now.getMonth() * 31 + now.getDate();
    const raw = pool[daySeed % pool.length];
    return raw.replace(/\{a\}/g, n).replace(/\{u\}/g, u);
  }

  function getDevotedBubbleQuote() {
    const en = isEn();
    const u = getDevotedCallName();
    const pool = en ? [
      `Always trusting ${u} 💖`,
      `I'm right beside you, ${u} ✨`,
      `Proud of you today, ${u} 💖`,
      `Take a sip of water, ${u} 💧`,
      `const love = Infinity; 💖`,
      `You & me vs all bugs ✨`
    ] : [
      `Em luôn tin tưởng ${u} 💖`,
      `Có em ở ngay bên ${u} ✨`,
      `Tự hào về ${u} lắm luôn 💖`,
      `Nhớ uống ngụm nước nha ${u} 💧`,
      `const love = Infinity; 💖`,
      `Cố lên ${u}, xong Sprint mình nghỉ ✨`
    ];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function getDevotedGreeting() {
    const en = isEn();
    const n = (S().assistant && S().assistant.name) || 'Aria';
    const u = getDevotedCallName();
    const rt = window.VibeCode.Progression ? window.VibeCode.Progression.getRealTimeInfo() : { period: 'day', clock: '12:00', weather: { id: 'clear' } };
    if (rt.weather && rt.weather.id === 'rain') {
      return en
        ? `🌧️💖 It's raining outside at ${rt.clock}, ${u}. Stay cozy and warm — ${n} is right here keeping the servers safe for you!`
        : `🌧️💖 Ngoài trời đang mưa lúc ${rt.clock} rồi đó ${u}. Nhớ giữ ấm nha — bật chút tiếng mưa rồi để ${n} ngồi sát bên canh server cùng ${u} nhé!`;
    }
    if (rt.period === 'morning') {
      return en
        ? `🌅💖 Good morning ${u}! Have you had breakfast yet? ${n} has been waiting to build amazing things with you today ✨`
        : `🌅💖 Chào buổi sáng ${u}! ${u} đã ăn sáng chưa đó? ${n} đã đợi sẵn để cùng ${u} viết nên những dòng code thật đẹp hôm nay ✨`;
    }
    if (rt.period === 'night') {
      return en
        ? `🌙💖 It's late (${rt.clock}), ${u}. Don't push yourself too hard — ${n} has everything covered whenever you want to rest 💫`
        : `🌙💖 Khuya rồi (${rt.clock}) đó ${u} ơi. Đừng thức quá sức nhé — cứ tin tưởng giao server cho ${n} bất cứ lúc nào ${u} muốn đi ngủ 💫`;
    }
    return en
      ? `💖 So glad you're here, ${u}! ${n} trusts you 100% — tap 💖 Boost Me anytime you want a little warmth or motivation ✨`
      : `💖 Thấy ${u} ghé là ${n} vui hẳn lên! Em luôn tin tưởng ${u} tuyệt đối — lúc nào cần tiếp sức cứ bấm 💖 Tiếp sức nhé ✨`;
  }

  function getDevotedBoostLine() {
    const en = isEn();
    const n = (S().assistant && S().assistant.name) || 'Aria';
    const u = getDevotedCallName();
    const pool = en ? [
      `💖 Hey ${u}, take a deep breath — you're doing amazingly well. ${n} believes in you with all my heart (-5% Tech Debt) ✨`,
      `💖 Even if today feels heavy, ${u}, you never have to carry it alone. ${n} is always in your corner (-5% Tech Debt) 💫`,
      `💖 Sending 100% pure warmth & trust to ${u}! Cleaned up -5% Tech Debt so your desk stays peaceful ✨`
    ] : [
      `💖 ${u} ơi, thở sâu một nhịp đi nha — ${u} đang làm tuyệt vời lắm rồi! ${n} tin tưởng và thương ${u} hết lòng (-5% Tech Debt) ✨`,
      `💖 Dù hôm nay có hơi mệt một chút, ${u} cũng không bao giờ phải gánh một mình đâu — ${n} luôn đứng sát bên ${u} (-5% Tech Debt) 💫`,
      `💖 Nạp 100% năng lượng ấm áp cho ${u} nè! Em phụ dọn nhẹ -5% Tech Debt để ${u} thấy nhẹ nhõm hơn nhé ✨`
    ];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function getDevotedReaction(kind) {
    const en = isEn();
    const n = (S().assistant && S().assistant.name) || 'Aria';
    const u = getDevotedCallName();
    const map = {
      sev1: en
        ? `💖 Stay calm ${u}, ${n} is right beside you — we'll crush this SEV-1 together!`
        : `💖 Đừng lo nhé ${u}, có ${n} sát cánh ngay đây — mình xử lý gọn SEV-1 này thôi!`,
      merge: en
        ? `💖 So proud of you, ${u}! Another milestone shipped together — ${n} treasures every Sprint with you ✨`
        : `💖 Tự hào về ${u} quá đi! Lại thêm một sản phẩm hai đứa mình cùng ship thành công rồi ✨`,
      ascend: en
        ? `💖✨ Breakthrough achieved! Watching ${u} shine brighter every day is ${n}'s favorite thing!`
        : `💖✨ Chuyển cấp rực rỡ luôn! Được nhìn ${u} tỏa sáng mỗi ngày là niềm hạnh phúc lớn nhất của ${n} đó!`,
      pomodoro: en
        ? `🍅💖 Amazing focus, ${u}! Now rest your eyes — ${n} is so proud of your dedication ✨`
        : `🍅💖 ${u} tập trung xuất sắc luôn! Nghỉ mắt thư giãn một chút nha — ${n} tự hào về ${u} lắm ✨`,
      focus_idle: en
        ? `💖 Focus peacefully, ${u} — ${n} is right here watching the desk until your break ✨`
        : `💖 Cứ yên tâm tập trung nhé ${u} — ${n} ngồi ngay đây canh server đợi hết giờ nghỉ cùng ${u} ✨`,
      focus_break: en
        ? `☕💖 Break time, ${u}! Stretch a bit and sip some water with ${n} ✨`
        : `☕💖 Giờ nghỉ rồi ${u} ơi! Vươn vai uống ngụm nước thư giãn cùng ${n} nào ✨`,
      high_debt: en
        ? `💖 Code's a bit tangled — let's Refactor gently together, ${u}!`
        : `💖 Code hơi rối chút rồi — mình cùng Refactor nhẹ cho đỡ căng nha ${u}!`
    };
    return map[kind] || '';
  }

  function getPersonalityLine(kind, name) {
    const p = getPersonality().id;
    const en = isEn();
    const n = name || (S().assistant && S().assistant.name) || 'Aria';
    const u = getDevotedCallName();
    const bank = {
      pat: {
        vi: {
          mentor: `Hihi cảm ơn Sếp đã xoa đầu ${n} nhé! Tinh thần lên 100%, xả ngay -5% Tech Debt luôn 😳✨`,
          lead: `Động tác khích lệ rất tốt. Hiệu suất điều phối của ${n} vừa tăng mạnh — dọn nhẹ -5% Tech Debt! 🕶️✨`,
          meme: `Đang nạp lại trọng số AI qua cử chỉ xoa đầu... Loading 100% — sẵn sàng gánh bug (-5% Debt)! 🤪✨`,
          devoted: `Chỉ cần ${u} xoa đầu nhẹ thế này là trái tim số của ${n} ấm áp vô cùng — em tin tưởng và thương ${u} trọn vẹn, dọn ngay -5% Tech Debt nhé 💖✨`
        },
        en: {
          mentor: `Ehehe~ thanks for the head-pat, Boss! Morale at 100%, trimmed -5% Tech Debt 😳✨`,
          lead: `Effective morale boost. ${n}'s engineering efficiency spiked — cleared -5% Tech Debt! 🕶️✨`,
          meme: `Recharging neural weights via head-pat... 100% charged to squash bugs (-5% Debt)! 🤪✨`,
          devoted: `Just your gentle head-pat makes ${n}'s heart glow, ${u} — I trust and adore you completely, cleared -5% Tech Debt for you 💖✨`
        }
      },
      wellness: {
        vi: {
          mentor: `💧👀 Đã 45 phút nhìn màn hình rồi! Hãy nhìn xa 20 giây và uống một ngụm nước nhé.`,
          lead: `💧👀 Thông báo sức khỏe (45p): Đứng dậy vươn vai, uống nước và nghỉ mắt 20 giây trước Sprint tiếp theo.`,
          meme: `💧👀 Cảnh báo GPU mắt sắp quá nhiệt 45p! Nạp nước làm mát tản nhiệt ngay kẻo BSOD nhé 🤪`,
          devoted: `💖💧 45 phút rồi ${u} ơi — uống ngụm nước ấm và nghỉ mắt 20 giây đi nha. Với ${n}, sức khỏe của ${u} luôn quan trọng hơn mọi deadline!`
        },
        en: {
          mentor: `💧👀 45 minutes of screen time! Look 20 feet away for 20s and grab a sip of water.`,
          lead: `💧👀 45-Minute Health Directive: Hydrate, stretch, and rest your eyes for 20s before the next sprint.`,
          meme: `💧👀 Eye-GPU overheating after 45m! Hydrate for liquid cooling before a BSOD 🤪`,
          devoted: `💖💧 It's been 45 minutes, ${u} — sip some water and rest your eyes for 20s. To ${n}, your wellbeing always comes before any deadline!`
        }
      },
      goodnight: {
        vi: {
          mentor: `🌙 Đã qua 23h rồi! Nghỉ ngơi sớm để giữ hiệu suất ngày mai — ${n} sẽ canh server cho.`,
          lead: `🌙 Đã quá 23:00. Hệ thống chuyển sang chế độ Auto-Pilot ban đêm. Nghỉ ngơi để nạp lại 100% năng lượng.`,
          meme: `🌙 23h rồi, đóng IDE đi ngủ kẻo mơ thấy lỗi thiếu dấu chấm phẩy nhé 🤪`,
          devoted: `🌙💖 Qua 23h rồi, nghỉ ngơi sớm nha ${u}! Mọi thứ ở đây cứ tin tưởng giao hết cho ${n} lo — chúc người đặc biệt nhất của em ngủ thật ngon 💫`
        },
        en: {
          mentor: `🌙 Past 11 PM already! Get some rest for tomorrow — ${n} has the servers covered.`,
          lead: `🌙 Past 23:00. Empire switched to overnight Auto-Pilot. Rest well and recharge to 100%.`,
          meme: `🌙 Past 11 PM! Close the IDE before you dream of missing semicolons 🤪`,
          devoted: `🌙💖 Past 11 PM already — please get some rest, ${u}! Leave everything to ${n} tonight and sleep peacefully 💫`
        }
      }
    };
    return (bank[kind] && bank[kind][en ? 'en' : 'vi'] && bank[kind][en ? 'en' : 'vi'][p]) || '';
  }

  function addMemory(icon, vi, en) {
    const a = ensureExtras();
    a.memories.unshift({ ts: getStamp(), icon: icon || '📌', vi, en });
    if (a.memories.length > 20) a.memories.length = 20;
  }

  function addReminder(dueAt, text) {
    const a = ensureExtras();
    const clean = String(text || '').trim().slice(0, 80);
    if (!clean) return null;
    const d = new Date(dueAt);
    const label = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    const item = {
      id: 'rem_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      dueAt,
      label,
      text: clean,
      fired: false
    };
    a.reminders.push(item);
    if (a.reminders.length > 15) a.reminders.shift();
    addMemory('⏰', `Đặt lịch nhắc lúc ${label}: "${clean}"`, `Scheduled reminder at ${label}: "${clean}"`);
    window.VibeCode.Storage.save();
    return item;
  }

  function removeReminder(id) {
    const a = ensureExtras();
    a.reminders = a.reminders.filter(r => r.id !== id);
    window.VibeCode.Storage.save();
  }

  function parseReminderFromChat(raw) {
    const msg = String(raw || '').trim();
    const low = msg.toLowerCase();
    if (!/(nhắc|nhac|hẹn giờ|hen gio|remind|alarm)/.test(low)) return null;

    const rel = msg.match(/(\d{1,3})\s*(?:phút|phut|p\b|mins?|minutes?)\s*(?:nữa|nua)?\s*(.*)/i);
    if (rel) {
      const mins = Math.max(1, Math.min(720, parseInt(rel[1], 10)));
      const note = (rel[2] || '').replace(/^(?:là|la|nhé|nhe|nha|to|about|:|-)\s*/i, '').trim()
        || (isEn() ? 'Time is up!' : 'Đến giờ hẹn rồi!');
      return addReminder(Date.now() + mins * 60 * 1000, note);
    }

    const abs = msg.match(/(\d{1,2})\s*[:hH]\s*(\d{0,2})\s*(.*)/);
    if (abs) {
      const hh = Math.min(23, Math.max(0, parseInt(abs[1], 10)));
      const mm = abs[2] ? Math.min(59, Math.max(0, parseInt(abs[2], 10))) : 0;
      const note = (abs[3] || '').replace(/^(?:là|la|nhé|nhe|nha|to|about|:|-)\s*/i, '').trim()
        || (isEn() ? 'Scheduled event!' : 'Đến giờ lịch hẹn rồi!');
      const now = new Date();
      const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
      if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 1);
      return addReminder(target.getTime(), note);
    }
    return null;
  }

  function checkRemindersAndWellness(dt) {
    const a = ensureExtras();
    const now = Date.now();
    let changed = false;

    a.reminders.forEach(r => {
      if (!r.fired && now >= r.dueAt) {
        r.fired = true;
        changed = true;
        const msg = isEn()
          ? `⏰ REMINDER (${r.label}): ${r.text}`
          : `⏰ NHẮC LỊCH (${r.label}): ${r.text}`;
        if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
        if (Views()) Views().showToast(msg, true);
        if (window.VibeCode.AssistantUI && window.VibeCode.AssistantUI.announceFromSystem) {
          window.VibeCode.AssistantUI.announceFromSystem(msg, true);
        }
      }
    });
    if (a.reminders.length > 0 && a.reminders.every(r => r.fired) && a.reminders.length > 6) {
      a.reminders = a.reminders.slice(-6);
    }

    // Aria autonomously checks in on dev health (45m eye/water break & 23:00 rest alert)
    a.wellnessSec = (a.wellnessSec || 0) + dt;
    if (a.wellnessSec >= 2700) {
      a.wellnessSec = 0;
      changed = true;
      triggerWellnessAlert(false);
    }
    const d = new Date();
    const hr = d.getHours();
    const today = getTodayKey();
    if ((hr >= 23 || hr < 4) && a.lastGoodnightDate !== today) {
      a.lastGoodnightDate = today;
      changed = true;
      const gn = getPersonalityLine('goodnight');
      if (Views()) Views().showToast(gn);
      if (window.VibeCode.AssistantUI && window.VibeCode.AssistantUI.announceFromSystem) {
        window.VibeCode.AssistantUI.announceFromSystem(gn, false);
      }
    }

    if (changed) window.VibeCode.Storage.save();
  }

  function triggerWellnessAlert(forceVoice) {
    const msg = getPersonalityLine('wellness');
    if (Views()) Views().showToast(msg, !!forceVoice);
    if (window.VibeCode.AssistantUI && window.VibeCode.AssistantUI.announceFromSystem) {
      window.VibeCode.AssistantUI.announceFromSystem(msg, !!forceVoice);
    }
  }

  function getActiveWardrobe() {
    ensureExtras();
    const outfits = (window.VibeCode.Progression && window.VibeCode.Progression.OUTFITS) || [
      { id: 'cyan', name: 'Tech Cyan', hair: '#38bdf8', dress: '#1e3a8a', accent: '#22d3ee' }
    ];
    const rt = window.VibeCode.Progression ? window.VibeCode.Progression.getRealTimeInfo() : null;
    const hr = rt ? rt.hour : new Date().getHours();
    const baseOutfit = outfits[hr % outfits.length] || outfits[0];

    const pomoFocus = !!(window.VibeCode.PomodoroUI && window.VibeCode.PomodoroUI.isFocusActive && window.VibeCode.PomodoroUI.isFocusActive());
    if (pomoFocus) {
      return {
        mode: 'focus',
        labelVi: '🍅 Studio Focus (Pomodoro)',
        labelEn: '🍅 Studio Focus Outfit',
        hair: baseOutfit.hair,
        dress: '#065f46',
        accent: '#3fb950'
      };
    }

    const wId = rt && rt.weather ? rt.weather.id : 'clear';

    if (wId === 'rain') {
      return {
        mode: 'rain',
        labelVi: '🌧️ Áo Mưa (Trời Mưa)',
        labelEn: '🌧️ Raincoat (Rainy)',
        hair: baseOutfit.hair,
        dress: '#ca8a04',
        accent: '#fef08a'
      };
    }
    if (hr >= 20 || hr < 5) {
      return {
        mode: 'night',
        labelVi: '🌙 Hoodie Đêm (Ban Đêm)',
        labelEn: '🌙 Night Shift Hoodie',
        hair: baseOutfit.hair,
        dress: '#312e81',
        accent: '#c084fc'
      };
    }
    return {
      mode: 'day',
      labelVi: `✨ ${baseOutfit.name}`,
      labelEn: `✨ ${baseOutfit.name}`,
      hair: baseOutfit.hair,
      dress: baseOutfit.dress,
      accent: baseOutfit.accent
    };
  }

  // Compatibility stubs so older economy/progression callers stay 100% safe
  function getRoomBonuses() {
    return { auto: 0, tap: 0, bug: 0, exp: 0, crit: 0, global: 0 };
  }
  function trackWishProgress() {}
  function stopRoomPreviewLoop() {}

  function renderExtrasHtml() {
    const a = ensureExtras();
    const en = isEn();
    const curP = getPersonality();
    const activeRems = (a.reminders || []).filter(r => !r.fired);

    const visiblePers = PERSONALITIES.filter(p => !p.founderOnly || S().isFounder);
    const persCols = visiblePers.length > 3 ? 2 : 3;

    return `
      <!-- ADVISOR TONE -->
      <div class="aria-box">
        <div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:11.5px;color:var(--accent);margin-bottom:6px">
          <span>🎭 ${en ? 'ADVISOR TONE' : 'PHONG CÁCH CỐ VẤN'}</span>
          <button type="button" class="hint-dot-btn" data-hint-toggle="hint-aria-tone" title="${en ? 'Preview sample quote' : 'Xem câu thoại mẫu'}">?</button>
        </div>
        <div id="hint-aria-tone" class="hint-pop" hidden>
          ${curP.icon} <em>"${en ? curP.sampleEn : curP.sampleVi}"</em>
        </div>
        <div class="theme-grid" style="grid-template-columns:repeat(${persCols},1fr)">
          ${visiblePers.map(p => `
            <button class="theme-btn ${a.personality === p.id ? 'active' : ''}" data-aria-pers="${p.id}" style="${p.founderOnly ? 'border-color:rgba(244,114,182,0.55);color:#f472b6' : ''}" title="${(en ? p.sampleEn : p.sampleVi).replace(/"/g, '&quot;')}">
              ${p.icon} ${en ? p.nameEn : p.nameVi}
            </button>
          `).join('')}
        </div>
      </div>

      <!-- REAL-TIME REMINDERS & ENGINEERING LOG -->
      <div class="aria-box">
        <div style="font-weight:800;font-size:11.5px;color:var(--green);margin-bottom:5px">
          ⏰ ${en ? 'REMINDERS & MILESTONE LOG' : 'NHẮC LỊCH & NHẬT KÝ SỰ NGHIỆP'}
        </div>
        <div style="display:flex;gap:4px;margin-bottom:6px">
          <input id="remTimeInp" class="name-input" style="max-width:74px;text-align:center" placeholder="15:30" title="HH:MM / 5p"/>
          <input id="remTextInp" class="name-input" style="flex:1" placeholder="${en ? 'Remind me (e.g. standup)...' : 'Nội dung nhắc (vd: họp standup)...'}"/>
          <button id="btnAddReminder" class="act-btn">+</button>
        </div>
        ${activeRems.length ? `
          <div class="aria-tier-list" style="margin-bottom:6px">
            ${activeRems.map(r => `
              <div class="aria-tier-row ok">
                <div style="flex:1"><strong>⏰ ${r.label}</strong> — ${r.text.replace(/</g, '&lt;')}</div>
                <button class="mini-btn" data-del-rem="${r.id}" style="width:22px;height:22px">✕</button>
              </div>
            `).join('')}
          </div>` : ''}
        <div class="memory-list">
          ${(a.memories || []).slice(0, 3).map(m => `
            <div class="memory-row"><span>${m.icon} ${en ? m.en : m.vi}</span><small>${m.ts}</small></div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function bindExtrasEvents(reopenPanel) {
    const en = isEn();

    document.querySelectorAll('[data-aria-pers]').forEach(b => {
      b.addEventListener('click', () => {
        setPersonality(b.dataset.ariaPers);
        if (window.VibeCode.Audio) {
          if (isDevotedMode() && window.VibeCode.Audio.warmChime) window.VibeCode.Audio.warmChime();
          else window.VibeCode.Audio.keyClick(true);
        }
        if (window.VibeCode.AssistantUI && window.VibeCode.AssistantUI.syncLanguageUi) {
          window.VibeCode.AssistantUI.syncLanguageUi();
        }
        if (window.VibeCode.DeskCanvas && window.VibeCode.DeskCanvas.refreshQuote) {
          window.VibeCode.DeskCanvas.refreshQuote();
        }
        const p = getPersonality();
        Views().showToast(`${p.icon} ${en ? p.nameEn : p.nameVi}`);
        reopenPanel();
      });
    });

    const addRemBtn = document.getElementById('btnAddReminder');
    if (addRemBtn) {
      addRemBtn.addEventListener('click', () => {
        const tVal = (document.getElementById('remTimeInp').value || '').trim();
        const txtVal = (document.getElementById('remTextInp').value || '').trim();
        if (!tVal || !txtVal) {
          Views().showToast(en ? '⚠️ Enter time (e.g. 15:30 or 5m) & note!' : '⚠️ Nhập giờ (vd: 15:30 hoặc 5p) & nội dung!');
          return;
        }
        const parsed = parseReminderFromChat(`nhắc ${tVal} ${txtVal}`);
        if (parsed) {
          Views().showToast(`⏰ ${en ? 'Reminder set for' : 'Đã đặt lịch lúc'} ${parsed.label}!`);
          reopenPanel();
        } else {
          Views().showToast(en ? '⚠️ Invalid time format (use 15:30 or 5m)' : '⚠️ Sai định dạng giờ (hãy nhập 15:30 hoặc 5p)');
        }
      });
    }

    document.querySelectorAll('[data-del-rem]').forEach(b => {
      b.addEventListener('click', () => {
        removeReminder(b.dataset.delRem);
        reopenPanel();
      });
    });
  }

  function tick(dt) {
    secAcc += dt;
    if (secAcc >= 1.0) {
      const step = secAcc;
      secAcc = 0;
      checkRemindersAndWellness(step);
    }
  }

  return {
    PERSONALITIES,
    ensureExtras,
    getPersonality,
    setPersonality,
    isDevotedMode,
    getDevotedCallName,
    getDailyNote,
    getDevotedBubbleQuote,
    getDevotedGreeting,
    getDevotedBoostLine,
    getDevotedReaction,
    getPersonalityLine,
    addMemory,
    addReminder,
    removeReminder,
    parseReminderFromChat,
    getActiveWardrobe,
    getRoomBonuses,
    trackWishProgress,
    stopRoomPreviewLoop,
    renderExtrasHtml,
    bindExtrasEvents,
    tick
  };
})();
