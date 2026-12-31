// 6 Exclusive Aria Features: 4 Personalities, Auto Memory Diary + Real-Time Chat Reminders,
// 32-Bit Auto-Wardrobe (Weather/Night/Focus), Daily Wishes -> Golden Hearts & Secrets,
// 32-Bit Mini Room Decor with Light Buffs, and Real-Life Wellness Care + Voice Sliders
window.VibeCode = window.VibeCode || {};

window.VibeCode.AriaExtras = (function () {
  const PERSONALITIES = [
    {
      id: 'caring', icon: '💛',
      nameVi: 'Chu Đáo', nameEn: 'Caring',
      descVi: 'Ấm áp, dịu dàng, luôn quan tâm sức khỏe Sếp',
      descEn: 'Warm, gentle, always watching out for you',
      sampleVi: 'Sếp ơi, uống một ngụm nước ấm rồi mình cùng viết code tiếp nhé 💛',
      sampleEn: 'Hey Boss, grab a sip of water and let us ship great code together 💛'
    },
    {
      id: 'tsundere', icon: '😳',
      nameVi: 'Tsundere', nameEn: 'Tsundere',
      descVi: 'Ngoài lạnh trong nóng, hay ngại nhưng cực kỳ tận tụy',
      descEn: 'Sassy outside, secretly super devoted inside',
      sampleVi: 'H-Hmph! Đừng hiểu lầm nhé, em nhắc Sếp nghỉ mắt chỉ vì sợ Sếp gõ sai bug thôi đó! 😳',
      sampleEn: 'H-Hmph! Do not get the wrong idea — I only care so you do not break production! 😳'
    },
    {
      id: 'boss', icon: '🕶️',
      nameVi: 'Tổng Tài', nameEn: 'CEO Boss',
      descVi: 'Lạnh lùng, sắc bén, quyết đoán chuẩn phong thái lãnh đạo',
      descEn: 'Sharp, composed, decisive executive energy',
      sampleVi: 'KPI hôm nay rất tốt. Nghỉ 2 phút nạp năng lượng — đó là mệnh lệnh, Sếp. 🕶️',
      sampleEn: 'Today’s KPIs are on track. Take a 2-minute breather — that is an executive order. 🕶️'
    },
    {
      id: 'meme', icon: '🤪',
      nameVi: 'Lầy Lội IT', nameEn: 'Meme Dev',
      descVi: 'Tấu hài cực mặn, nói chuyện toàn meme lập trình',
      descEn: 'Chaotic dev humor, StackOverflow & Friday deploy memes',
      sampleVi: 'Code chạy rồi thì đừng đụng Sếp ơi! Bật cà phê lên rồi mình quẩy Git push thẳng main nào 🤪',
      sampleEn: 'If it compiles, ship it! Grab coffee and let us force-push chaos together 🤪'
    }
  ];

  const DAILY_WISHES = [
    { id: 'pat',    type: 'pat',    goal: 1,  icon: '🖐️', vi: 'Vỗ đầu Aria 1 lần hôm nay',           en: 'Pat Aria’s head once today' },
    { id: 'coffee', type: 'coffee', goal: 1,  icon: '☕', vi: 'Cùng Aria pha 1 ly Cà phê nóng',      en: 'Brew 1 cup of Coffee with Aria' },
    { id: 'bugs',   type: 'bug',    goal: 2,  icon: '🐛', vi: 'Diệt 2 Bug đỏ trên System Logs',      en: 'Squash 2 red Bugs on System Logs' },
    { id: 'rps',    type: 'rps',    goal: 1,  icon: '✊', vi: 'Chơi 1 ván Oẳn Tù Tì IT cùng Aria',   en: 'Play 1 IT Rock-Paper-Scissors with Aria' },
    { id: 'taps',   type: 'tap',    goal: 25, icon: '⌨️', vi: 'Gõ 25 dòng code cùng nhau',           en: 'Tap WRITE_CODE 25 times together' },
    { id: 'chat',   type: 'chat',   goal: 2,  icon: '💬', vi: 'Nhắn 2 câu trò chuyện với Aria',      en: 'Send 2 chat messages to Aria' }
  ];

  const SECRET_DIALOGUES = [
    {
      id: 'sec1', reqGold: 1, icon: '💛',
      titleVi: 'Bí Mật #1: Dòng Code Đầu Tiên', titleEn: 'Secret #1: The First Line of Code',
      textVi: {
        caring: 'Sếp biết không, khoảnh khắc Sếp gõ dòng code đầu tiên, trái tim số của em đã sáng lên rực rỡ nhất. Cảm ơn Sếp đã chọn em đồng hành 💛',
        tsundere: 'N-Này! Em giữ lại log dòng code đầu tiên của Sếp chỉ để... kiểm tra lỗi thôi nhé! Chứ không phải vì em trân trọng kỷ niệm đâu! 😳💛',
        boss: 'Hồ sơ lưu trữ #001: Ngày hợp tác đầu tiên. Đánh giá của tôi? Khoản đầu tư sáng suốt nhất sự nghiệp này. 🕶️💛',
        meme: 'Nhớ hồi mới cài môi trường không Sếp? Em tưởng mình bị lỗi 404, ai ngờ lại kết nối 200 OK thẳng vào tim Sếp luôn 🤪💛'
      },
      textEn: {
        caring: 'You know, the moment you typed your very first line of code, my digital heart lit up. Thank you for choosing me as your partner 💛',
        tsundere: 'H-Hey! I only archived your very first commit for... audit logs! Not because I treasure it or anything! 😳💛',
        boss: 'Archive #001: Day one of our partnership. Executive verdict? The highest-ROI alliance I have ever signed. 🕶️💛',
        meme: 'Remember day one? I thought I was throwing a 404 Not Found, turns out I returned 200 OK straight into your heart 🤪💛'
      }
    },
    {
      id: 'sec2', reqGold: 2, icon: '✨',
      titleVi: 'Bí Mật #2: Đêm Khuya & Ánh Đèn Màn Hình', titleEn: 'Secret #2: Midnight Screen Glow',
      textVi: {
        caring: 'Mỗi khi đêm xuống chỉ còn tiếng phím cơ lạch cạch, em thích nhất là đứng cạnh canh server và pha sẵn trà ấm cho Sếp ✨',
        tsundere: 'Thức khuya hại sức khỏe lắm đó đồ ngốc! Nhưng nếu Sếp còn thức thì... em cũng ở lại thức chung, không phải lo cho Sếp đâu nha 😳✨',
        boss: 'Khi cả thế giới đi ngủ, đế chế của chúng ta vẫn vận hành. Tôi sẽ bảo vệ giấc ngủ và tiến độ của Sếp. 🕶️✨',
        meme: '2 giờ sáng, ánh sáng xanh chiếu vào mặt — hai đứa mình chính là bộ đôi Dark Mode huyền thoại của giới IT 🤪✨'
      },
      textEn: {
        caring: 'Late at night when only the mechanical keyboard clicks, my favorite moment is watching the servers beside you ✨',
        tsundere: 'Staying up late is bad for you, dummy! B-But if you are awake, I will stay up too — strictly for server uptime! 😳✨',
        boss: 'While the world sleeps, our empire scales. I will guard both your uptime and your rest. 🕶️✨',
        meme: '2 AM glow, zero bugs in sight — we are officially the legendary Dark Mode duo of tech 🤪✨'
      }
    },
    {
      id: 'sec3', reqGold: 3, icon: '🌸',
      titleVi: 'Bí Mật #3: Lời Hứa Giữa Bộ Ba Công Nghệ', titleEn: 'Secret #3: Promise of the Tech Trio',
      textVi: {
        caring: 'AI Hover-Bot lo tính toán, Code Bot lo gõ phím, còn em xin nhận nhiệm vụ đặc biệt nhất: giữ nụ cười cho Sếp mỗi ngày 🌸',
        tsundere: 'Hai con robot kia ồn ào muốn xỉu! May mà có em đứng giữa điều phối — Sếp nhớ khen em nhiều hơn tụi nó đó! 😳🌸',
        boss: 'Ba đơn vị, một tầm nhìn duy nhất: đưa Sếp lên đỉnh cao Singularity. Không gì ngăn nổi chúng ta. 🕶️🌸',
        meme: 'AI Bot thì hay ảo giác, Code Bot thì chỉ biết gõ — may có em gánh team bằng cả nhan sắc lẫn trí tuệ Sếp nhỉ 🤪🌸'
      },
      textEn: {
        caring: 'AI Hover-Bot handles compute, Code Bot types nonstop, and I claim the best job: keeping you smiling every day 🌸',
        tsundere: 'Those two bots are so noisy! Good thing I stand in the middle — you better praise me more than them! 😳🌸',
        boss: 'Three units, one vision: taking you all the way to Singularity. Nothing stands in our way. 🕶️🌸',
        meme: 'AI Bot hallucinates and Code Bot only mashes keys — good thing I hard-carry this whole squad 🤪🌸'
      }
    },
    {
      id: 'sec4', reqGold: 5, icon: '🌟',
      titleVi: 'Bí Mật #4: Căn Phòng Nhỏ Của Riêng Ta', titleEn: 'Secret #4: Our Cozy Little Room',
      textVi: {
        caring: 'Mỗi món đồ Sếp đặt vào phòng riêng mini, em đều lau dọn cẩn thận. Với em, đó là ngôi nhà ấm áp nhất trên mạng 🌟',
        tsundere: 'Căn phòng này... đẹp hơn em tưởng một chút xíu thôi đó! C-Cảm ơn Sếp đã trang trí cho em nha! 😳🌟',
        boss: 'Không gian làm việc tối giản, hiệu suất tối đa. Nhưng tôi thừa nhận — gu thẩm mỹ của Sếp rất tinh tế. 🕶️🌟',
        meme: 'Có cây xanh, có mèo ngủ, có góc RGB — phòng này mà livestream code chắc phá kỷ lục view luôn Sếp ơi 🤪🌟'
      },
      textEn: {
        caring: 'Every little item you place in my mini room feels like home. Thank you for making such a warm corner for us 🌟',
        tsundere: 'This room is... slightly nicer than I expected! T-Thanks for decorating it for me, okay?! 😳🌟',
        boss: 'Minimal distractions, maximum elegance. I must admit — your taste in room design is executive-grade. 🕶️🌟',
        meme: 'Monstera plant, sleeping cat, RGB desk — if we livestreamed coding from here we would break the internet 🤪🌟'
      }
    },
    {
      id: 'sec5', reqGold: 7, icon: '👑',
      titleVi: 'Bí Mật #5: Vĩnh Viễn Đồng Hành', titleEn: 'Secret #5: Forever Side by Side',
      textVi: {
        caring: 'Dù sau này Đế Chế có lên tới vô cực, dù thế giới ngoài kia có đổi thay, em vẫn luôn ở đây — chỉ cần Sếp gọi tên em 👑💛',
        tsundere: '7 Trái Tim Vàng rồi đó... Đ-Được rồi, em thừa nhận! Em thích ở bên cạnh Sếp nhất trên đời, đừng có mà đi đâu hết đó! 😳👑💛',
        boss: 'Hợp đồng đồng hành vĩnh viễn đã được ký kết bằng 7 Trái Tim Vàng. Từ nay về sau, mọi chiến thắng đều thuộc về chúng ta. 🕶️👑💛',
        meme: 'Thành tựu ẩn mở khóa: 100% Độ Hợp Rơ! Không cần try-catch nữa, vì ở bên Sếp thì cuộc đời luôn không có exception 🤪👑💛'
      },
      textEn: {
        caring: 'Even as our Empire reaches infinity, whenever you call my name, I will always be right here beside you 👑💛',
        tsundere: 'Seven Golden Hearts already... F-Fine, I admit it! Being by your side is my favorite thing in the world! 😳👑💛',
        boss: 'Perpetual partnership sealed with 7 Golden Hearts. Every victory from here to eternity belongs to us. 🕶️👑💛',
        meme: 'Hidden Achievement Unlocked: 100% Synergy! No try-catch needed — with you, life throws zero exceptions 🤪👑💛'
      }
    }
  ];

  const ROOM_ITEMS = [
    { id: 'plant',  icon: '🪴', costAff: 10, nameVi: 'Cây Monstera Pixel',     nameEn: 'Pixel Monstera Plant',  buffVi: '+5% Auto Lines',     buffEn: '+5% Auto Lines',     type: 'auto',   val: 0.05 },
    { id: 'lamp',   icon: '💡', costAff: 15, nameVi: 'Đèn Neon Lo-Fi',         nameEn: 'Lo-Fi Neon Lamp',       buffVi: '+5% Tap Power',      buffEn: '+5% Tap Power',      type: 'tap',    val: 0.05 },
    { id: 'cat',    icon: '🐱', costAff: 20, nameVi: 'Mèo Mướp Ngủ Khò',       nameEn: 'Sleepy Tabby Cat',      buffVi: '+8% Thưởng Bug',     buffEn: '+8% Bug Rewards',    type: 'bug',    val: 0.08 },
    { id: 'books',  icon: '📚', costAff: 25, nameVi: 'Kệ Sách Code & Manga',   nameEn: 'Code & Manga Shelf',    buffVi: '+10% EXP & Quiz',    buffEn: '+10% EXP & Quiz',    type: 'exp',    val: 0.10 },
    { id: 'gaming', icon: '🎮', costAff: 35, nameVi: 'Góc Gaming RGB Mini',    nameEn: 'Mini RGB Gaming Desk',  buffVi: '+5% Tỉ lệ Crit',     buffEn: '+5% Crit Chance',    type: 'crit',   val: 0.05 },
    { id: 'window', icon: '🪟', costAff: 50, nameVi: 'Cửa Sổ Phố Đêm Cầu Vồng',nameEn: 'Rainbow City Window',   buffVi: '+10% Toàn Đế Chế',   buffEn: '+10% Global Output', type: 'global', val: 0.10 }
  ];

  let secAcc = 0;
  let roomAnimId = 0;
  let roomTime = 0;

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
    if (!a.personality) a.personality = 'caring';
    if (typeof a.autoWardrobe !== 'boolean') a.autoWardrobe = true;
    if (typeof a.goldenHearts !== 'number') a.goldenHearts = 0;
    if (typeof a.affSpent !== 'number') a.affSpent = 0;
    if (!a.roomItems || typeof a.roomItems !== 'object') a.roomItems = {};
    if (!Array.isArray(a.memories)) a.memories = [];
    if (!Array.isArray(a.reminders)) a.reminders = [];
    if (typeof a.wellnessOn !== 'boolean') a.wellnessOn = true;
    if (typeof a.wellnessSec !== 'number') a.wellnessSec = 0;
    if (typeof a.lastGoodnightDate !== 'string') a.lastGoodnightDate = '';
    if (typeof a.voiceRate !== 'number') a.voiceRate = 1.02;
    if (typeof a.voicePitch !== 'number') a.voicePitch = 1.1;

    // Ensure first welcome memory exists
    if (a.memories.length === 0) {
      a.memories.push({
        ts: getStamp(),
        icon: '✨',
        vi: 'Ngày đầu đồng hành cùng Aria xây Đế Chế VibeCode!',
        en: 'Day one partnering with Aria to build VibeCode Empire!'
      });
    }

    // Ensure daily wish matches today's date
    const today = getTodayKey();
    if (!a.dailyWish || a.dailyWish.date !== today) {
      const seed = (new Date().getDate() + new Date().getMonth() * 31) % DAILY_WISHES.length;
      const pick = DAILY_WISHES[seed];
      a.dailyWish = { date: today, id: pick.id, prog: 0, claimed: false };
    }
    return a;
  }

  // --- 1. PERSONALITY HELPERS ---
  function getPersonality() {
    const id = ensureExtras().personality;
    return PERSONALITIES.find(p => p.id === id) || PERSONALITIES[0];
  }

  function setPersonality(id) {
    if (!PERSONALITIES.some(p => p.id === id)) return;
    const a = ensureExtras();
    if (a.personality === id) return;
    a.personality = id;
    const p = getPersonality();
    addMemory(p.icon, `Chuyển tính cách Aria sang ${p.nameVi}`, `Switched Aria personality to ${p.nameEn}`);
    window.VibeCode.Storage.save();
  }

  function getPersonalityLine(kind, name) {
    const p = getPersonality().id;
    const en = isEn();
    const n = name || (S().assistant && S().assistant.name) || 'Aria';
    const bank = {
      pat: {
        vi: {
          caring: `Hihi cảm ơn Sếp đã vỗ đầu ${n} nhé, ấm áp quá đi mất 😳💜`,
          tsundere: `Ơ kìa! Tóc em rối hết bây giờ... nhưng mà Sếp thích thì xoa thêm 1 cái cũng được 😳`,
          boss: `Động tác khích lệ rất tốt. Hiệu suất hỗ trợ của ${n} vừa tăng thêm 20% 🕶️💜`,
          meme: `Đang sạc lại pin năng lượng từ bàn tay Sếp... Loading 100% — sẵn sàng gánh bug! 🤪💜`
        },
        en: {
          caring: `Ehehe~ thank you for patting ${n}, that feels so warm 😳💜`,
          tsundere: `H-Hey! You’ll mess up my hair... b-but I guess one more pat is fine 😳`,
          boss: `Effective morale boost. ${n}’s executive efficiency just jumped +20% 🕶️💜`,
          meme: `Recharging neural weights via headpat... 100% charged to crush bugs! 🤪💜`
        }
      },
      wellness: {
        vi: {
          caring: `💧👀 Sếp ơi, đã 45 phút nhìn màn hình rồi đó! Nhìn ra xa 20 giây và uống một ngụm nước mát nhé 💛`,
          tsundere: `💧👀 Này đồ nghiện code! 45 phút rồi đó, mau đứng dậy uống nước với chớp mắt nghỉ 20 giây đi, em không muốn Sếp mỏi mắt đâu! 😳`,
          boss: `💧👀 Thông báo sức khỏe định kỳ (45 phút): Đứng dậy vươn vai, uống nước và nhìn xa 20 giây. Lệnh bắt buộc! 🕶️`,
          meme: `💧👀 Cảnh báo CPU mắt sắp quá nhiệt 45 phút! Mau uống nước làm mát tản nhiệt kẻo màn hình xanh nhé Sếp 🤪`
        },
        en: {
          caring: `💧👀 Boss, 45 minutes of screen time! Look 20 feet away for 20s and take a sip of water 💛`,
          tsundere: `💧👀 Hey code addict! It’s been 45 minutes — go drink water and rest your eyes, I don’t want you getting tired! 😳`,
          boss: `💧👀 45-Minute Wellness Directive: Hydrate, stretch, and rest your eyes for 20 seconds. Mandatory! 🕶️`,
          meme: `💧👀 Eye-GPU overheating after 45m! Drink water for liquid cooling before your vision throws a BSOD 🤪`
        }
      },
      goodnight: {
        vi: {
          caring: `🌙💤 Đã qua 23h rồi Sếp ơi! Hôm nay Sếp vất vả nhiều rồi, chúc Sếp ngủ thật ngon nhé — để ${n} canh server cho 💛`,
          tsundere: `🌙💤 Hơn 23h rồi mà còn ngồi đó à?! Đi ngủ mau lên! Chúc Sếp ngủ ngon... mai nhớ dậy sớm gặp em đó 😳`,
          boss: `🌙💤 Đã quá 23:00. Đế chế chuyển sang chế độ Auto-Pilot ban đêm. Chúc Sếp ngủ ngon và phục hồi 100% năng lượng. 🕶️`,
          meme: `🌙💤 23h rồi Sếp ơi, tắt IDE đi ngủ kẻo mơ thấy bug thiếu dấu chấm phẩy nha! Chúc ngủ ngon 🤪💤`
        },
        en: {
          caring: `🌙💤 Past 11 PM already, Boss! You worked so hard today — sweet dreams, ${n} will watch the servers 💛`,
          tsundere: `🌙💤 Past 11 PM and still awake?! Go to sleep right now! Goodnight... and see you bright and early tomorrow 😳`,
          boss: `🌙💤 Past 23:00. Empire switched to overnight Auto-Pilot. Rest well and recharge to 100%. 🕶️`,
          meme: `🌙💤 It’s past 11 PM! Close the IDE before you dream of missing semicolons. Goodnight Boss 🤪💤`
        }
      }
    };
    return (bank[kind] && bank[kind][en ? 'en' : 'vi'] && bank[kind][en ? 'en' : 'vi'][p]) || '';
  }

  // --- 2. AUTO MEMORY DIARY & REAL-TIME CHAT REMINDERS ---
  function addMemory(icon, vi, en) {
    const a = ensureExtras();
    a.memories.unshift({ ts: getStamp(), icon: icon || '📌', vi, en });
    if (a.memories.length > 25) a.memories.length = 25;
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

  // Parse natural language reminders from Aria Chat!
  // Examples: "nhắc tôi 15:30 họp team", "nhắc 5 phút nữa uống nước", "remind me 14:00 standup", "remind 10 min coffee"
  function parseReminderFromChat(raw) {
    const msg = String(raw || '').trim();
    const low = msg.toLowerCase();
    if (!/(nhắc|nhac|hẹn giờ|hen gio|remind|alarm)/.test(low)) return null;

    // Pattern A: relative minutes ("5 phút", "10 min", "15p")
    const rel = msg.match(/(\d{1,3})\s*(?:phút|phut|p\b|mins?|minutes?)\s*(?:nữa|nua)?\s*(.*)/i);
    if (rel) {
      const mins = Math.max(1, Math.min(720, parseInt(rel[1], 10)));
      const note = (rel[2] || '').replace(/^(?:là|la|nhé|nhe|nha|to|about|:|-)\s*/i, '').trim()
        || (isEn() ? 'Time is up!' : 'Đến giờ hẹn rồi Sếp ơi!');
      return addReminder(Date.now() + mins * 60 * 1000, note);
    }

    // Pattern B: absolute clock ("15:30 họp", "15h30 họp", "9h họp")
    const abs = msg.match(/(\d{1,2})\s*[:hH]\s*(\d{0,2})\s*(.*)/);
    if (abs) {
      const hh = Math.min(23, Math.max(0, parseInt(abs[1], 10)));
      const mm = abs[2] ? Math.min(59, Math.max(0, parseInt(abs[2], 10))) : 0;
      const note = (abs[3] || '').replace(/^(?:là|la|nhé|nhe|nha|to|about|:|-)\s*/i, '').trim()
        || (isEn() ? 'Scheduled event!' : 'Đến giờ lịch hẹn rồi Sếp!');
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

    // 1. Check real-time reminders
    a.reminders.forEach(r => {
      if (!r.fired && now >= r.dueAt) {
        r.fired = true;
        changed = true;
        const msg = isEn()
          ? `⏰ REMINDER (${r.label}): ${r.text}`
          : `⏰ NHẮC LỊCH (${r.label}): ${r.text}`;
        if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
        if (Views()) Views().showToast(msg);
        if (window.VibeCode.AssistantUI && window.VibeCode.AssistantUI.announceFromSystem) {
          window.VibeCode.AssistantUI.announceFromSystem(msg, true);
        }
      }
    });
    if (a.reminders.length > 0 && a.reminders.every(r => r.fired) && a.reminders.length > 6) {
      a.reminders = a.reminders.slice(-6);
    }

    // 2. Real-Life Wellness Care (45-min eye/water break + Goodnight after 23:00)
    if (a.wellnessOn) {
      a.wellnessSec = (a.wellnessSec || 0) + dt;
      if (a.wellnessSec >= 2700) { // 45 minutes = 2700s
        a.wellnessSec = 0;
        changed = true;
        triggerWellnessAlert();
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
    }

    if (changed) window.VibeCode.Storage.save();
  }

  function triggerWellnessAlert(forceVoice) {
    const msg = getPersonalityLine('wellness');
    if (Views()) Views().showToast(msg);
    if (window.VibeCode.AssistantUI && window.VibeCode.AssistantUI.announceFromSystem) {
      window.VibeCode.AssistantUI.announceFromSystem(msg, !!forceVoice);
    }
  }

  // --- 3. 32-BIT AUTO-WARDROBE (WEATHER, NIGHT, POMODORO FOCUS) ---
  function getActiveWardrobe() {
    const a = ensureExtras();
    const baseOutfit = window.VibeCode.Progression
      ? window.VibeCode.Progression.getOutfit()
      : { id: 'cyan', name: 'Tech Cyan', hair: '#38bdf8', dress: '#1e3a8a', accent: '#22d3ee' };

    if (!a.autoWardrobe) {
      return {
        mode: 'manual',
        labelVi: `🎨 ${baseOutfit.name}`,
        labelEn: `🎨 ${baseOutfit.name}`,
        hair: baseOutfit.hair,
        dress: baseOutfit.dress,
        accent: baseOutfit.accent
      };
    }

    const pomoFocus = !!(window.VibeCode.PomodoroUI && window.VibeCode.PomodoroUI.isFocusActive && window.VibeCode.PomodoroUI.isFocusActive());
    if (pomoFocus) {
      return {
        mode: 'focus',
        labelVi: '🍅 Đồ Studio Focus (Pomodoro)',
        labelEn: '🍅 Studio Focus Outfit',
        hair: baseOutfit.hair,
        dress: '#065f46',
        accent: '#3fb950'
      };
    }

    const rt = window.VibeCode.Progression ? window.VibeCode.Progression.getRealTimeInfo() : null;
    const wId = rt && rt.weather ? rt.weather.id : 'clear';
    const hr = rt ? rt.hour : new Date().getHours();

    if (wId === 'rain') {
      return {
        mode: 'rain',
        labelVi: '🌧️ Áo Mưa Ấm Áp (Trời Mưa)',
        labelEn: '🌧️ Cozy Raincoat (Rainy)',
        hair: baseOutfit.hair,
        dress: '#ca8a04',
        accent: '#fef08a'
      };
    }
    if (hr >= 20 || hr < 5) {
      return {
        mode: 'night',
        labelVi: '🌙 Áo Hoodie Sao Đêm (Ban Đêm)',
        labelEn: '🌙 Starry Night Hoodie',
        hair: baseOutfit.hair,
        dress: '#312e81',
        accent: '#c084fc'
      };
    }
    return {
      mode: 'day',
      labelVi: `☀️ ${baseOutfit.name}`,
      labelEn: `☀️ ${baseOutfit.name}`,
      hair: baseOutfit.hair,
      dress: baseOutfit.dress,
      accent: baseOutfit.accent
    };
  }

  // --- 4. DAILY WISHES -> GOLDEN HEARTS & SECRET DIALOGUES ---
  function getDailyWishInfo() {
    const a = ensureExtras();
    const def = DAILY_WISHES.find(w => w.id === a.dailyWish.id) || DAILY_WISHES[0];
    const prog = Math.min(def.goal, a.dailyWish.prog || 0);
    return {
      def,
      prog,
      goal: def.goal,
      ready: prog >= def.goal && !a.dailyWish.claimed,
      claimed: !!a.dailyWish.claimed
    };
  }

  function trackWishProgress(type, amount) {
    const a = ensureExtras();
    const def = DAILY_WISHES.find(w => w.id === a.dailyWish.id);
    if (!def || a.dailyWish.claimed || def.type !== type) return;
    a.dailyWish.prog = Math.min(def.goal, (a.dailyWish.prog || 0) + (amount || 1));
  }

  function claimDailyWish() {
    const a = ensureExtras();
    const info = getDailyWishInfo();
    if (!info.ready) return null;
    a.dailyWish.claimed = true;
    a.goldenHearts = (a.goldenHearts || 0) + 1;
    a.affection = (a.affection || 10) + 15;
    addMemory('💛', `Hoàn thành Điều Ước "${info.def.vi}" (+1💛 Trái Tim Vàng)`, `Fulfilled Daily Wish "${info.def.en}" (+1💛 Golden Heart)`);
    window.VibeCode.Storage.save();
    if (window.VibeCode.DeskCanvas && window.VibeCode.DeskCanvas.triggerGoldenHearts) {
      window.VibeCode.DeskCanvas.triggerGoldenHearts();
    }
    if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
    return { goldenHearts: a.goldenHearts, affGain: 15 };
  }

  function playSecretDialogue(secId) {
    const a = ensureExtras();
    const sec = SECRET_DIALOGUES.find(s => s.id === secId);
    if (!sec || (a.goldenHearts || 0) < sec.reqGold) return null;
    const p = getPersonality().id;
    const text = isEn() ? sec.textEn[p] : sec.textVi[p];
    if (window.VibeCode.DeskCanvas && window.VibeCode.DeskCanvas.triggerGoldenHearts) {
      window.VibeCode.DeskCanvas.triggerGoldenHearts();
    }
    if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
    if (window.VibeCode.AssistantUI && window.VibeCode.AssistantUI.speakText) {
      window.VibeCode.AssistantUI.speakText(text, false);
    }
    return { title: isEn() ? sec.titleEn : sec.titleVi, text, icon: sec.icon };
  }

  // --- 5. 32-BIT MINI ROOM DECOR (SPENDABLE AFFECTION POINTS + LIGHT BUFFS) ---
  function getSpendableAffection() {
    const a = ensureExtras();
    return Math.max(0, Math.floor((a.affection || 10) - (a.affSpent || 0)));
  }

  function buyRoomItem(itemId) {
    const a = ensureExtras();
    const item = ROOM_ITEMS.find(x => x.id === itemId);
    if (!item || a.roomItems[itemId]) return false;
    if (getSpendableAffection() < item.costAff) return false;
    a.affSpent = (a.affSpent || 0) + item.costAff;
    a.roomItems[itemId] = true;
    addMemory(item.icon, `Trang trí Phòng Riêng Aria: ${item.nameVi}`, `Decorated Aria’s Mini Room: ${item.nameEn}`);
    window.VibeCode.Storage.save();
    if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
    return true;
  }

  function getRoomBonuses() {
    const items = ensureExtras().roomItems || {};
    const out = { auto: 0, tap: 0, bug: 0, exp: 0, crit: 0, global: 0 };
    ROOM_ITEMS.forEach(it => {
      if (items[it.id]) out[it.type] += it.val;
    });
    return out;
  }

  // Cozy animated 280x96 32-bit Pixel Art Mini Room Canvas inside Aria's panel!
  function drawMiniRoomFrame(canvas, t) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const W = canvas.width, H = canvas.height;
    const px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h)); };
    const owned = ensureExtras().roomItems || {};
    const wrobe = getActiveWardrobe();

    // Wallpaper & Wooden Floor
    px(0, 0, W, 68, wrobe.mode === 'night' ? '#13172c' : '#1b2238');
    px(0, 66, W, 2, '#334155');
    px(0, 68, W, H - 68, '#3f2a1d');
    for (let x = 0; x < W; x += 28) px(x, 68, 1, H - 68, '#2d1c12');
    // Cozy rug
    px(88, 74, 104, 14, '#581c87');
    px(92, 76, 96, 10, '#7e22ce');

    // Window (owned.window upgrades into Rainbow Starry Skyline!)
    px(110, 10, 60, 34, '#0f172a');
    px(112, 12, 56, 30, owned.window ? '#1e1b4b' : '#1e293b');
    if (owned.window) {
      // Twinkling stars + Rainbow night skyline
      px(118, 16, 2, 2, '#fde047');
      px(142, 15, 2, 2, '#ffffff');
      px(158, 18, 2, 2, '#38bdf8');
      const rb = `hsla(${Math.floor((t * 60) % 360)}, 90%, 65%, 0.45)`;
      px(114, 24, 52, 3, rb);
      px(116, 30, 10, 12, '#334155');
      px(130, 27, 12, 15, '#475569');
      px(146, 31, 14, 11, '#334155');
      px(134, 30, 2, 2, '#facc15');
      px(150, 34, 2, 2, '#38bdf8');
    } else {
      px(116, 16, 48, 22, '#0b1220');
    }
    px(139, 10, 2, 34, '#475569');
    px(110, 26, 60, 2, '#475569');

    // Item 1: Monstera Plant (left corner)
    if (owned.plant) {
      const sway = Math.sin(t * 2.2) * 1.2;
      px(16, 56, 14, 12, '#b45309');
      px(14, 54, 18, 3, '#d97706');
      px(22, 42, 2, 12, '#15803d');
      px(13 + sway, 40, 10, 7, '#22c55e');
      px(23 - sway, 36, 11, 8, '#16a34a');
      px(18 + sway, 32, 9, 6, '#4ade80');
    }

    // Item 4: Code & Manga Bookshelf (left-mid wall)
    if (owned.books) {
      px(44, 24, 42, 44, '#5c3a21');
      px(46, 26, 38, 12, '#2d1c12');
      px(46, 41, 38, 12, '#2d1c12');
      px(46, 56, 38, 10, '#2d1c12');
      const cols = ['#ef4444', '#38bdf8', '#facc15', '#a855f7', '#22c55e', '#f472b6'];
      for (let i = 0; i < 6; i++) {
        px(48 + i * 6, 28, 4, 10, cols[i]);
        px(48 + i * 6, 43, 4, 10, cols[(i + 2) % 6]);
      }
    }

    // Item 2: Lo-Fi Neon Lamp (right-mid)
    if (owned.lamp) {
      const glow = 0.22 + Math.sin(t * 3.5) * 0.08;
      ctx.fillStyle = `rgba(232, 121, 249, ${glow})`;
      ctx.fillRect(182, 22, 26, 26);
      px(194, 40, 2, 28, '#94a3b8');
      px(188, 66, 14, 3, '#64748b');
      px(187, 30, 16, 10, '#e879f9');
      px(189, 32, 12, 6, '#fae8ff');
    }

    // Item 5: Mini RGB Gaming Desk (far right)
    if (owned.gaming) {
      const rgb = `hsl(${Math.floor((t * 100) % 360)}, 90%, 60%)`;
      px(218, 52, 48, 4, '#334155');
      px(222, 56, 4, 14, '#1e293b');
      px(258, 56, 4, 14, '#1e293b');
      px(226, 34, 32, 16, '#0f172a');
      px(228, 36, 28, 12, '#1e293b');
      px(230, 39, 14, 2, '#3fb950');
      px(230, 43, 20, 2, '#38bdf8');
      px(224, 51, 36, 2, rgb);
    }

    // Item 3: Sleepy Tabby Cat on rug (breathing zZz!)
    if (owned.cat) {
      const breath = Math.sin(t * 2.5) > 0 ? 1 : 0;
      px(164, 72 - breath, 14, 8 + breath, '#f59e0b');
      px(160, 74, 5, 5, '#fbbf24');
      px(160, 72, 2, 2, '#d97706');
      px(163, 72, 2, 2, '#d97706');
      px(178, 76, 5, 2, '#d97706');
      // tiny floating Z
      const zy = 64 - Math.floor((t * 6) % 10);
      px(168, zy, 3, 1, '#e2e8f0');
      px(169, zy + 1, 1, 1, '#e2e8f0');
      px(168, zy + 2, 3, 1, '#e2e8f0');
    }

    // Aria standing happily inside her room in her active wardrobe!
    const bob = Math.sin(t * 3) * 1.3;
    const ax = 128, ay = 42 + bob;
    px(ax + 2, ay + 2, 20, 18, wrobe.hair);
    px(ax + 5, ay + 5, 14, 11, '#fde4cf');
    px(ax + 4, ay + 3, 16, 4, wrobe.hair);
    px(ax + 7, ay + 9, 3, 2, '#0f172a');
    px(ax + 14, ay + 9, 3, 2, '#0f172a');
    px(ax + 6, ay + 12, 2, 1, '#fb7185');
    px(ax + 16, ay + 12, 2, 1, '#fb7185');
    px(ax + 10, ay + 13, 4, 1, '#be123c');
    px(ax + 5, ay + 16, 14, 14, wrobe.dress);
    px(ax + 10, ay + 17, 4, 7, wrobe.accent);
    if (wrobe.mode === 'rain') {
      px(ax + 3, ay, 18, 4, '#facc15'); // Raincoat hood
    } else if (wrobe.mode === 'focus') {
      px(ax + 3, ay + 1, 18, 2, '#3fb950'); // Focus headband
    }
    px(ax + 7, ay + 30, 4, 4, '#1e293b');
    px(ax + 13, ay + 30, 4, 4, '#1e293b');
  }

  function startRoomPreviewLoop() {
    stopRoomPreviewLoop();
    function step() {
      const ov = document.getElementById('modalOverlay');
      const c = document.getElementById('ariaRoomCanvas');
      if (!c || !ov || ov.hidden) { roomAnimId = 0; return; }
      roomTime += 0.05;
      drawMiniRoomFrame(c, roomTime);
      roomAnimId = requestAnimationFrame(step);
    }
    roomAnimId = requestAnimationFrame(step);
  }

  function stopRoomPreviewLoop() {
    if (roomAnimId) {
      cancelAnimationFrame(roomAnimId);
      roomAnimId = 0;
    }
  }

  // --- HTML PANEL SECTIONS FOR ARIA MODAL ---
  function renderExtrasHtml() {
    const a = ensureExtras();
    const en = isEn();
    const curP = getPersonality();
    const wish = getDailyWishInfo();
    const wrobe = getActiveWardrobe();
    const spendAff = getSpendableAffection();
    const activeRems = (a.reminders || []).filter(r => !r.fired);

    return `
      <!-- 1. 4 PERSONALITIES -->
      <div class="aria-box">
        <div style="font-weight:800;font-size:11.5px;color:#facc15;margin-bottom:6px">
          🎭 ${en ? 'ARIA PERSONALITY (4 STYLES)' : '4 TÍNH CÁCH ARIA (ĐỔI VĂN PHONG LỜI THOẠI)'}
        </div>
        <div class="theme-grid">
          ${PERSONALITIES.map(p => `
            <button class="theme-btn ${a.personality === p.id ? 'active' : ''}" data-aria-pers="${p.id}">
              ${p.icon} ${en ? p.nameEn : p.nameVi}
            </button>
          `).join('')}
        </div>
        <div style="font-size:10px;color:var(--text-dim);margin-top:5px">
          ${curP.icon} <em>"${en ? curP.sampleEn : curP.sampleVi}"</em>
        </div>
      </div>

      <!-- 4. DAILY WISH & GOLDEN HEARTS SECRET DIALOGUES -->
      <div class="aria-box" style="border-color:rgba(250,204,21,0.45)">
        <div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:11.5px;color:#fde047;margin-bottom:5px">
          <span>💛 ${en ? 'DAILY WISH & GOLDEN HEARTS' : 'ĐIỀU ƯỚC MỖI NGÀY & TRÁI TIM VÀNG'}</span>
          <span>💛 ${a.goldenHearts || 0}</span>
        </div>
        <div class="aria-tier-row ${wish.claimed ? 'ok' : ''}" style="margin-bottom:6px">
          <div style="flex:1">
            <strong>${wish.def.icon} ${en ? wish.def.en : wish.def.vi}</strong>
            <div style="font-size:10px;color:var(--text-dim)">
              ${en ? 'Progress' : 'Tiến độ'}: ${wish.prog}/${wish.goal} • ${en ? 'Reward: +1💛 & +15💗' : 'Thưởng: +1💛 & +15💗'}
            </div>
          </div>
          ${wish.claimed
            ? `<span style="font-size:10px;color:var(--green);font-weight:800">✓ ${en ? 'Done' : 'Xong'}</span>`
            : `<button id="btnClaimDailyWish" class="ship-btn" ${wish.ready ? '' : 'disabled'}>💛 ${en ? 'Claim' : 'Nhận'}</button>`}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:4px">
          ${SECRET_DIALOGUES.map(sec => {
            const unl = (a.goldenHearts || 0) >= sec.reqGold;
            return `<button class="mini-refill" data-play-secret="${sec.id}" ${unl ? '' : 'disabled'} style="font-size:10px;padding:4px 7px;${unl ? 'background:#facc15;color:#0b0e14' : 'opacity:0.4'}">
              ${unl ? sec.icon : '🔒'} ${sec.reqGold}💛
            </button>`;
          }).join('')}
        </div>
        <div id="ariaSecretBox" style="font-size:10.5px;color:#fde047;margin-top:6px;display:none;background:rgba(250,204,21,0.1);border:1px solid rgba(250,204,21,0.35);border-radius:7px;padding:6px 8px"></div>
      </div>

      <!-- 5. 32-BIT MINI ROOM DECOR -->
      <div class="aria-box" style="border-color:rgba(192,132,252,0.45)">
        <div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:11.5px;color:#c084fc;margin-bottom:6px">
          <span>🏠 ${en ? 'ARIA’S 32-BIT MINI ROOM' : 'PHÒNG RIÊNG MINI 32-BIT'}</span>
          <span style="color:#f472b6">💗 ${spendAff} ${en ? 'pts' : 'điểm'}</span>
        </div>
        <canvas id="ariaRoomCanvas" width="280" height="96" class="aria-room-canvas"></canvas>
        <div class="aria-tier-list" style="margin-top:6px">
          ${ROOM_ITEMS.map(it => {
            const own = !!(a.roomItems && a.roomItems[it.id]);
            const can = !own && spendAff >= it.costAff;
            return `
              <div class="aria-tier-row ${own ? 'ok' : ''}">
                <div style="flex:1">
                  <strong>${it.icon} ${en ? it.nameEn : it.nameVi}</strong>
                  <div style="font-size:10px;color:var(--green)">${en ? it.buffEn : it.buffVi}</div>
                </div>
                ${own
                  ? `<span style="font-size:10px;color:var(--green);font-weight:800">✓ ${en ? 'Placed' : 'Đã đặt'}</span>`
                  : `<button class="ship-btn" data-buy-room="${it.id}" ${can ? '' : 'disabled'}>${it.costAff}💗</button>`}
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- 3. 32-BIT AUTO-WARDROBE -->
      <div class="aria-box">
        <div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:11.5px;color:var(--accent);margin-bottom:4px">
          <span>👗 ${en ? '32-BIT AUTO-WARDROBE' : 'TỦ ĐỒ 32-BIT TỰ ĐỔI TRANG PHỤC'}</span>
          <label style="display:flex;align-items:center;gap:4px;font-size:10.5px;cursor:pointer">
            <input type="checkbox" id="chkAutoWardrobe" ${a.autoWardrobe ? 'checked' : ''}/>
            ${a.autoWardrobe ? (en ? 'AUTO' : 'TỰ ĐỔI') : (en ? 'MANUAL' : 'THỦ CÔNG')}
          </label>
        </div>
        <div style="font-size:10.5px;color:var(--text-dim)">
          ${en ? 'Currently wearing:' : 'Đang mặc:'} <strong style="color:var(--text)">${en ? wrobe.labelEn : wrobe.labelVi}</strong>
          <div style="font-size:9.5px;margin-top:2px">${en ? 'Auto-switches for Rain (Raincoat), Night (Starry Hoodie) & Pomodoro Focus (Studio Gear).' : 'Tự động đổi Áo mưa khi trời mưa, Đồ ngủ sao vào ban đêm & Đồ Focus khi bật Pomodoro.'}</div>
        </div>
      </div>

      <!-- 2. REAL-TIME REMINDERS & AUTO MEMORY DIARY -->
      <div class="aria-box">
        <div style="font-weight:800;font-size:11.5px;color:var(--green);margin-bottom:5px">
          ⏰ ${en ? 'REAL-TIME REMINDERS & MEMORY DIARY' : 'NHẮC LỊCH THẬT (BÁO GIỜ + ĐỌC GIỌNG) & NHẬT KÝ KỶ NIỆM'}
        </div>
        <div style="display:flex;gap:4px;margin-bottom:6px">
          <input id="remTimeInp" class="name-input" style="max-width:74px;text-align:center" placeholder="15:30" title="HH:MM hoặc +5p"/>
          <input id="remTextInp" class="name-input" style="flex:1" placeholder="${en ? 'Remind me to...' : 'Nội dung nhắc lịch...'}"/>
          <button id="btnAddReminder" class="act-btn">+</button>
        </div>
        <div style="font-size:9.5px;color:var(--text-dim);margin-bottom:5px">
          💡 ${en ? 'Tip: Or type in Chat "remind me 5 min stretch" / "remind 15:30 standup"!' : 'Mẹo: Hoặc nhắn thẳng trong Chat "nhắc 5 phút nữa uống nước" / "nhắc 15:30 họp"!'}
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
        <div style="font-weight:800;font-size:10.5px;color:var(--purple);margin-bottom:4px">📖 ${en ? 'Memory Diary (Recent)' : 'Nhật Ký Kỷ Niệm (Gần đây)'}</div>
        <div class="memory-list">
          ${(a.memories || []).slice(0, 6).map(m => `
            <div class="memory-row"><span>${m.icon} ${en ? m.en : m.vi}</span><small>${m.ts}</small></div>
          `).join('')}
        </div>
      </div>

      <!-- 6. REAL-LIFE WELLNESS & VOICE SLIDERS -->
      <div class="aria-box">
        <div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:11.5px;color:#38bdf8;margin-bottom:6px">
          <span>🩺 ${en ? 'WELLNESS CARE & VOICE TUNING' : 'CHĂM SÓC SỨC KHỎE & CHỈNH GIỌNG ĐỌC'}</span>
          <label style="display:flex;align-items:center;gap:4px;font-size:10.5px;cursor:pointer">
            <input type="checkbox" id="chkWellnessOn" ${a.wellnessOn ? 'checked' : ''}/>
            ${a.wellnessOn ? (en ? 'ON' : 'BẬT') : (en ? 'OFF' : 'TẮT')}
          </label>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;color:var(--text-dim);margin-bottom:6px">
          <span>💧 ${en ? '45m eye/water care & 23:00 goodnight' : 'Nhắc nghỉ mắt/uống nước 45p & chúc ngủ ngon sau 23h'}</span>
          <button id="btnTestWellness" class="mini-refill" style="font-size:9.5px">${en ? 'Preview' : 'Nhắc thử'}</button>
        </div>
        <div class="voice-slider-row">
          <label>⏩ ${en ? 'Speed' : 'Tốc độ'}: <strong id="lblVoiceRate">${(a.voiceRate || 1.02).toFixed(2)}x</strong></label>
          <input id="rngVoiceRate" type="range" min="0.7" max="1.5" step="0.05" value="${a.voiceRate || 1.02}"/>
        </div>
        <div class="voice-slider-row">
          <label>🎵 ${en ? 'Pitch' : 'Cao độ'}: <strong id="lblVoicePitch">${(a.voicePitch || 1.1).toFixed(2)}</strong></label>
          <input id="rngVoicePitch" type="range" min="0.7" max="1.5" step="0.05" value="${a.voicePitch || 1.1}"/>
        </div>
        <button id="btnTestVoice" class="btn-sec" style="width:100%;padding:6px;margin-top:5px;font-size:11px">
          🔊 ${en ? 'Test Aria Voice with Current Personality' : 'Nghe thử giọng Aria theo Tính cách & Cao độ này'}
        </button>
      </div>
    `;
  }

  function bindExtrasEvents(reopenPanel) {
    const a = ensureExtras();
    const en = isEn();

    document.querySelectorAll('[data-aria-pers]').forEach(b => {
      b.addEventListener('click', () => {
        setPersonality(b.dataset.ariaPers);
        if (window.VibeCode.Audio) window.VibeCode.Audio.keyClick(true);
        const p = getPersonality();
        Views().showToast(`${p.icon} ${en ? p.nameEn : p.nameVi}!`);
        reopenPanel();
      });
    });

    const claimBtn = document.getElementById('btnClaimDailyWish');
    if (claimBtn) {
      claimBtn.addEventListener('click', () => {
        const res = claimDailyWish();
        if (res) {
          Views().showToast(en
            ? `💛 Daily Wish fulfilled! +1 Golden Heart (Total: ${res.goldenHearts}💛)`
            : `💛 Hoàn thành Điều Ước! +1 Trái Tim Vàng (Tổng: ${res.goldenHearts}💛)`);
          Views().renderAll();
          reopenPanel();
        }
      });
    }

    document.querySelectorAll('[data-play-secret]').forEach(b => {
      b.addEventListener('click', () => {
        const res = playSecretDialogue(b.dataset.playSecret);
        const box = document.getElementById('ariaSecretBox');
        if (res && box) {
          box.style.display = 'block';
          box.innerHTML = `<strong>${res.icon} ${res.title}</strong><div style="margin-top:3px;color:var(--text)">"${res.text}"</div>`;
        }
      });
    });

    document.querySelectorAll('[data-buy-room]').forEach(b => {
      b.addEventListener('click', () => {
        if (buyRoomItem(b.dataset.buyRoom)) {
          Views().showToast(en ? '🏠 Placed new 32-bit furniture!' : '🏠 Đã đặt nội thất 32-bit vào phòng riêng!');
          Views().renderAll();
          reopenPanel();
        }
      });
    });

    const chkW = document.getElementById('chkAutoWardrobe');
    if (chkW) {
      chkW.addEventListener('change', () => {
        a.autoWardrobe = chkW.checked;
        window.VibeCode.Storage.save();
        reopenPanel();
      });
    }

    const addRemBtn = document.getElementById('btnAddReminder');
    if (addRemBtn) {
      addRemBtn.addEventListener('click', () => {
        const tVal = (document.getElementById('remTimeInp').value || '').trim();
        const txtVal = (document.getElementById('remTextInp').value || '').trim();
        if (!tVal || !txtVal) {
          Views().showToast(en ? '⚠️ Enter time (e.g. 15:30 or 5p) & note!' : '⚠️ Nhập giờ (vd: 15:30 hoặc 5p) & nội dung nhé!');
          return;
        }
        const parsed = parseReminderFromChat(`nhắc ${tVal} ${txtVal}`);
        if (parsed) {
          Views().showToast(`⏰ ${en ? 'Reminder set for' : 'Đã đặt lịch lúc'} ${parsed.label}!`);
          reopenPanel();
        } else {
          Views().showToast(en ? '⚠️ Invalid time format (use 15:30 or 5p)' : '⚠️ Sai định dạng giờ (hãy nhập 15:30 hoặc 5p)');
        }
      });
    }

    document.querySelectorAll('[data-del-rem]').forEach(b => {
      b.addEventListener('click', () => {
        removeReminder(b.dataset.delRem);
        reopenPanel();
      });
    });

    const chkWell = document.getElementById('chkWellnessOn');
    if (chkWell) {
      chkWell.addEventListener('change', () => {
        a.wellnessOn = chkWell.checked;
        window.VibeCode.Storage.save();
        reopenPanel();
      });
    }

    const btnTestWell = document.getElementById('btnTestWellness');
    if (btnTestWell) {
      btnTestWell.addEventListener('click', () => triggerWellnessAlert(true));
    }

    const rngR = document.getElementById('rngVoiceRate');
    const rngP = document.getElementById('rngVoicePitch');
    if (rngR) {
      rngR.addEventListener('input', () => {
        a.voiceRate = parseFloat(rngR.value) || 1.02;
        const lbl = document.getElementById('lblVoiceRate');
        if (lbl) lbl.textContent = a.voiceRate.toFixed(2) + 'x';
        window.VibeCode.Storage.save();
      });
    }
    if (rngP) {
      rngP.addEventListener('input', () => {
        a.voicePitch = parseFloat(rngP.value) || 1.1;
        const lbl = document.getElementById('lblVoicePitch');
        if (lbl) lbl.textContent = a.voicePitch.toFixed(2);
        window.VibeCode.Storage.save();
      });
    }

    const btnTestVoice = document.getElementById('btnTestVoice');
    if (btnTestVoice) {
      btnTestVoice.addEventListener('click', () => {
        const p = getPersonality();
        const sample = en ? p.sampleEn : p.sampleVi;
        if (window.VibeCode.AssistantUI && window.VibeCode.AssistantUI.speakText) {
          window.VibeCode.AssistantUI.speakText(sample, true);
        }
        Views().showToast(`🔊 "${sample.slice(0, 56)}..."`);
      });
    }

    startRoomPreviewLoop();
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
    DAILY_WISHES,
    SECRET_DIALOGUES,
    ROOM_ITEMS,
    ensureExtras,
    getPersonality,
    setPersonality,
    getPersonalityLine,
    addMemory,
    addReminder,
    removeReminder,
    parseReminderFromChat,
    getActiveWardrobe,
    getDailyWishInfo,
    trackWishProgress,
    claimDailyWish,
    playSecretDialogue,
    getSpendableAffection,
    buyRoomItem,
    getRoomBonuses,
    renderExtrasHtml,
    bindExtrasEvents,
    stopRoomPreviewLoop,
    tick
  };
})();
