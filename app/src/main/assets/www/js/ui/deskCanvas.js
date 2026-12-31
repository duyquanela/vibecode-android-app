// 2D Pixel Art 32-Bit "Dev Desk Evolution" + Real-Time Sky & Weather
// + Tech Trio on Canvas: [AI Hover-Bot (Left)] — [Female Assistant Aria (Center)] — [Code Bot (Right)]
window.VibeCode = window.VibeCode || {};

window.VibeCode.DeskCanvas = (function () {
  let canvas, ctx;
  let time = 0;
  let pulse = 0;
  let aiPulse = 0;
  let ariaCelebrate = 0;
  let ariaMood = 'normal';
  let ariaMoodTimer = 0;
  let ariaIdlePose = false;
  let idleSec = 0;
  let hiddenAt = 0;
  let cheeredPrSprint = 0;
  let lateNightCareAcc = 0;
  let resonanceHeartAcc = 0;
  let banterTimeout = null;
  let quoteTimer = 0;

  // 3-beat lively office banter between AI Hover-Bot ({ai}), Code Bot ({cb}) & Aria ({a})!
  let banterTimeout2 = null;
  const TRIO_BANTER = {
    vi: [
      { b1: '💻 {cb}: Tao vừa gõ 500 dòng 0 lỗi!',              b2: '🤖 {ai}: Trong đó 499 dòng là comment à?',            b3: '👩‍💼 {a}: Hai đứa im để Sếp code coi! 😤',             first: 'code' },
      { b1: '🤖 {ai}: Đề xuất viết lại toàn bộ bằng Rust!',     b2: '💻 {cb}: Thôi xin, biên dịch tới sáng mai à?!',       b3: '👩‍💼 {a}: Khoan đã, đừng làm Tech Debt nổ tung!',      first: 'ai' },
      { b1: '🤖 {ai}: 17h thứ 6 rồi, push thẳng lên main nhé?', b2: '💻 {cb}: Ý hay! Em chuẩn bị sẵn phím Enter nè!',      b3: '👩‍💼 {a}: Cấm tuyệt đối! Muốn nổ SEV-1 hả? 🚨',       first: 'ai' },
      { b1: '💻 {cb}: Máy em chạy ngon mà, lỗi tại server!',    b2: '🤖 {ai}: Nhưng chính mày vừa sửa file config...',     b3: '👩‍💼 {a}: Câu kinh điển mọi dev luôn đó 😅',           first: 'code' },
      { b1: '🤖 {ai}: Đang mở 84 tab Chrome tìm 1 dòng CSS...', b2: '💻 {cb}: RAM 64GB cũng sắp bốc khói rồi kìa!',        b3: '👩‍💼 {a}: Để em căn giữa bằng flex cho nhanh!',        first: 'ai' },
      { b1: '💻 {cb}: Xóa thử dòng comment cũ... ủa crash?!',   b2: '🤖 {ai}: Đó là dòng comment chịu lực đó ông ơi!',     b3: '👩‍💼 {a}: Ctrl+Z ngay lập tức! 😂',                   first: 'code' }
    ],
    en: [
      { b1: '💻 {cb}: Just wrote 500 lines with zero bugs!',    b2: '🤖 {ai}: Are 499 of those lines comments?',           b3: '👩‍💼 {a}: Quiet you two, let Boss code! 😤',          first: 'code' },
      { b1: '🤖 {ai}: Proposal — rewrite everything in Rust!',  b2: '💻 {cb}: Wait, do we have 6 hours to compile?!',      b3: '👩‍💼 {a}: Hold on, do NOT spike Tech Debt!',          first: 'ai' },
      { b1: '🤖 {ai}: Friday 5PM — force push to main?',        b2: '💻 {cb}: Say less, finger on Enter!',                 b3: '👩‍💼 {a}: Denied! Do you want a SEV-1 outage?! 🚨',   first: 'ai' },
      { b1: '💻 {cb}: Works on my machine — prod is broken!',   b2: '🤖 {ai}: You literally just edited prod.env...',      b3: '👩‍💼 {a}: Classic developer excuse right there 😅',   first: 'code' },
      { b1: '🤖 {ai}: 84 Chrome tabs open to center a div...',  b2: '💻 {cb}: Our 64GB RAM is begging for mercy!',         b3: '👩‍💼 {a}: Just use display:flex + center!',           first: 'ai' },
      { b1: '💻 {cb}: Deleted an old comment... prod crashed!', b2: '🤖 {ai}: That was a load-bearing comment!',           b3: '👩‍💼 {a}: Hit Ctrl+Z immediately! 😂',                first: 'code' }
    ],
    devotedVi: [
      { b1: '💻 {cb}: Sao {a} lúc nào cũng đứng sát bên {u} vậy?', b2: '🤖 {ai}: Hệ số gắn kết đo được vượt 9999% rồi!', b3: '💖 {a}: Vì {u} là Người Chơi Đầu đặc biệt nhất đó ✨', first: 'code' }
    ],
    devotedEn: [
      { b1: '💻 {cb}: Why does {a} stay right beside {u}?',        b2: '🤖 {ai}: Bond telemetry just broke 9999%!',        b3: '💖 {a}: Declared const forever for {u} ✨',          first: 'code' }
    ]
  };

  function playTrioBanter(el) {
    const s = window.VibeCode.State.data;
    const en = s.lang === 'en';
    const aName = (s.assistant && s.assistant.name) || 'Aria';
    const aiName = (s.bots && s.bots.aiName) || 'AI Bot';
    const cbName = (s.bots && s.bots.codeName) || 'Code Bot';
    const devoted = isDevoted();
    const u = devoted && window.VibeCode.AriaExtras ? window.VibeCode.AriaExtras.getDevotedCallName() : '';
    let pool = TRIO_BANTER[en ? 'en' : 'vi'];
    if (devoted && Math.random() < 0.35) {
      pool = TRIO_BANTER[en ? 'devotedEn' : 'devotedVi'];
    }
    const trio = pool[Math.floor(Math.random() * pool.length)];
    const fmt = (str) => str.replace(/\{a\}/g, aName).replace(/\{ai\}/g, aiName).replace(/\{cb\}/g, cbName).replace(/\{u\}/g, u);
    el.textContent = fmt(trio.b1);
    if (trio.first === 'ai') aiPulse = 0.9;
    else pulse = 0.9;
    clearTimeout(banterTimeout);
    clearTimeout(banterTimeout2);
    banterTimeout = setTimeout(() => {
      const b = document.getElementById('botBubble');
      if (b) {
        b.textContent = fmt(trio.b2);
        if (trio.first === 'ai') pulse = 0.9;
        else aiPulse = 0.9;
      }
    }, 2800);
    banterTimeout2 = setTimeout(() => {
      const b = document.getElementById('botBubble');
      if (b) {
        b.textContent = fmt(trio.b3);
        ariaCelebrate = Math.max(ariaCelebrate, 0.7);
      }
    }, 5600);
  }
  let sparks = [];
  let hearts = [];

  // Virtual 320x104 click hitboxes for the Tech Trio
  const AI_BOT_BOX   = { x: 180, y: 20, w: 34, h: 52 };
  const ARIA_BOX     = { x: 218, y: 16, w: 38, h: 62 };
  const BOT_BOX      = { x: 262, y: 28, w: 36, h: 46 };
  const OVERDRIVE_BOX = { x: 176, y: 2, w: 126, h: 18 };

  function isDevoted() {
    return !!(window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.isDevotedMode && window.VibeCode.AriaExtras.isDevotedMode());
  }

  function pickBotQuote() {
    const d = window.VibeCode.Data;
    const isEn = window.VibeCode.State && window.VibeCode.State.data.lang === 'en';
    const quotes = isEn ? (d.BOT_QUOTES_EN || d.BOT_QUOTES) : (d.BOT_QUOTES_VI || d.BOT_QUOTES);
    return quotes.length ? quotes[Math.floor(Math.random() * quotes.length)] : 'print("money") 🚀';
  }

  function toVirtual(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 320,
      y: ((e.clientY - rect.top) / rect.height) * 104
    };
  }

  function inBox(pt, box) {
    return pt.x >= box.x && pt.x <= box.x + box.w && pt.y >= box.y && pt.y <= box.y + box.h;
  }

  function init() {
    canvas = document.getElementById('deskCanvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const resetIdle = () => {
      idleSec = 0;
      if (ariaIdlePose) ariaIdlePose = false;
    };
    window.addEventListener('pointerdown', resetIdle, { passive: true });
    window.addEventListener('keydown', resetIdle, { passive: true });

    // Founding Player Living Aria: warm welcome right when returning from another browser tab (>= 45s away)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        hiddenAt = Date.now();
      } else if (hiddenAt > 0) {
        const awayMs = Date.now() - hiddenAt;
        hiddenAt = 0;
        if (awayMs >= 45000 && isDevoted()) {
          idleSec = 0;
          ariaIdlePose = false;
          triggerAriaMood('love', 3.2);
          spawnAriaHearts(5);
          const el = document.getElementById('botBubble');
          if (el) {
            const en = window.VibeCode.State.data.lang === 'en';
            const u = window.VibeCode.AriaExtras.getDevotedCallName();
            el.textContent = en
              ? `Welcome back to the tab, ${u}! I watched over everything 💖`
              : `Mừng ${u} vừa quay lại tab! Em vẫn trông chừng code suốt nãy giờ 💖`;
          }
        }
      }
    });

    canvas.addEventListener('mousemove', (e) => {
      const pt = toVirtual(e);
      const odReady = !!(window.VibeCode.BotsUI && window.VibeCode.BotsUI.isOverdriveReady && window.VibeCode.BotsUI.isOverdriveReady());
      const hit = (odReady && inBox(pt, OVERDRIVE_BOX)) || inBox(pt, AI_BOT_BOX) || inBox(pt, ARIA_BOX) || inBox(pt, BOT_BOX);
      canvas.style.cursor = hit ? 'pointer' : 'default';
    });

    canvas.addEventListener('click', (e) => {
      const pt = toVirtual(e);
      const Bots = window.VibeCode.BotsUI;
      if (Bots && Bots.isOverdriveReady && Bots.isOverdriveReady() && (inBox(pt, OVERDRIVE_BOX) || inBox(pt, ARIA_BOX))) {
        Bots.triggerTrioOverdrive();
        return;
      }
      if (inBox(pt, ARIA_BOX)) {
        triggerCelebrate();
        if (window.VibeCode.AssistantUI) window.VibeCode.AssistantUI.openPanel();
      } else if (inBox(pt, AI_BOT_BOX)) {
        aiPulse = 1.4;
        if (window.VibeCode.Audio) window.VibeCode.Audio.bugFix();
        const bName = (window.VibeCode.State.data.bots && window.VibeCode.State.data.bots.aiName) || 'AI Hover-Bot';
        const el = document.getElementById('botBubble');
        if (el) el.textContent = `✨ ${bName} online!`;
        if (Bots) Bots.openAiBotModal();
      } else if (inBox(pt, BOT_BOX)) {
        pulse = 1.2;
        if (window.VibeCode.Audio) window.VibeCode.Audio.keyClick(true);
        const el = document.getElementById('botBubble');
        if (el) el.textContent = pickBotQuote();
        if (Bots) Bots.openCodeBotModal();
      }
    });
  }

  function spawnAriaHearts(count) {
    for (let i = 0; i < (count || 4); i++) {
      hearts.push({
        x: 228 + Math.random() * 18,
        y: 28 + Math.random() * 10,
        vx: (Math.random() - 0.5) * 18,
        vy: -16 - Math.random() * 14,
        life: 1.25,
        color: i % 2 === 0 ? '#f472b6' : '#c084fc'
      });
    }
  }

  function triggerAriaMood(mood, dur) {
    ariaMood = mood || 'blush';
    ariaMoodTimer = dur || 3.2;
    ariaCelebrate = Math.max(ariaCelebrate, 1.2);
    if (mood === 'blush' || mood === 'love') spawnAriaHearts(6);
  }

  function triggerTap(isCrit) {
    pulse = 1;
    aiPulse = Math.max(aiPulse, 0.6);
    for (let i = 0; i < (isCrit ? 8 : 3); i++) {
      sparks.push({
        x: 92 + Math.random() * 48,
        y: 66,
        vx: (Math.random() - 0.5) * 45,
        vy: -25 - Math.random() * 35,
        life: 0.55,
        color: isCrit ? '#f2cc60' : '#3fb950'
      });
    }
    // Crit celebration burst on desk!
    if (isCrit && isDevoted()) {
      spawnAriaHearts(3);
      ariaMood = 'love';
      ariaMoodTimer = Math.max(ariaMoodTimer, 1.4);
    } else if (isCrit && window.VibeCode.Progression && (window.VibeCode.State.data.ascension || 0) >= 1) {
      spawnAriaHearts(2);
    }
  }

  function triggerCelebrate() {
    ariaCelebrate = 1.8;
    for (let i = 0; i < 18; i++) {
      sparks.push({
        x: 237 + (Math.random() - 0.5) * 26,
        y: 40 + (Math.random() - 0.5) * 18,
        vx: (Math.random() - 0.5) * 90,
        vy: -30 - Math.random() * 55,
        life: 0.9,
        color: ['#facc15', '#38bdf8', '#e879f9', '#3fb950'][i % 4]
      });
    }
  }

  function triggerGoldenHearts() {
    ariaCelebrate = 2.2;
    ariaMood = 'love';
    ariaMoodTimer = 5;
    for (let i = 0; i < 14; i++) {
      hearts.push({
        x: 236 + (Math.random() - 0.5) * 32,
        y: 36 + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 28,
        vy: -20 - Math.random() * 24,
        life: 1.8 + Math.random() * 0.7,
        color: i % 2 === 0 ? '#facc15' : '#fde047',
        isStar: i % 3 === 0
      });
    }
  }

  function px(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  }

  function getSkyPalette() {
    const rt = window.VibeCode.Progression ? window.VibeCode.Progression.getRealTimeInfo() : { period: 'night' };
    if (rt.period === 'morning') return { sky: '#38bdf8', skyLow: '#fde68a', sun: '#fef08a', isNight: false, wall: '#1b2436' };
    if (rt.period === 'day')     return { sky: '#0284c7', skyLow: '#7dd3fc', sun: '#fde047', isNight: false, wall: '#192233' };
    if (rt.period === 'sunset')  return { sky: '#6d28d9', skyLow: '#fb923c', sun: '#f97316', isNight: false, wall: '#1a182b' };
    return { sky: '#080e21', skyLow: '#111a36', sun: '#fde68a', isNight: true, wall: '#121725' };
  }

  function drawSkyAndWall(tier) {
    const pal = getSkyPalette();

    if (tier === 0) {
      px(0, 0, 320, 104, pal.wall);
      px(12, 12, 54, 42, pal.sky);
      px(12, 36, 54, 18, pal.skyLow);
      if (pal.isNight) {
        px(20, 18, 8, 8, pal.sun);
        px(48, 20, 2, 2, '#ffffff');
        px(56, 30, 2, 2, '#93c5fd');
      } else {
        px(20, 18, 10, 10, pal.sun);
        const cx = 36 + Math.floor((time * 4) % 20);
        px(cx, 24, 14, 4, 'rgba(255,255,255,0.75)');
      }
      px(10, 10, 58, 2, '#334155');
      px(10, 54, 58, 2, '#334155');
      px(38, 12, 2, 42, '#334155');
      // P2-1: Living Pixel Skyline peeking through window as Empire progresses!
      const s0 = window.VibeCode.State.data;
      const litLvl = Math.min(4, (s0.mergesCount || 0) + (Object.keys(s0.autoLevels || {}).length > 0 ? 1 : 0) + ((s0.level || 1) >= 5 ? 1 : 0));
      if (litLvl >= 1) {
        px(15, 42, 9, 12, '#0f172a');
        px(26, 38, 10, 16, '#1e293b');
        px(42, 40, 11, 14, '#0f172a');
        px(55, 44, 8, 10, '#1e293b');
        const blink = Math.floor(time * 2) % 2 === 0;
        px(18, 45, 2, 2, '#facc15');
        px(29, 41, 2, 2, blink ? '#38bdf8' : '#facc15');
        if (litLvl >= 2) {
          px(45, 43, 2, 2, '#3fb950');
          px(57, 47, 2, 2, '#e879f9');
        }
      }
    } else if (tier === 1) {
      px(0, 0, 320, 104, pal.wall);
      const hue = Math.floor((time * 45) % 360);
      px(12, 18, 296, 3, `hsl(${hue}, 85%, 60%)`);
      px(12, 21, 296, 6, `hsla(${hue}, 85%, 55%, 0.16)`);
      px(12, 28, 44, 34, pal.sky);
      px(12, 48, 44, 14, pal.skyLow);
      px(18, 33, 7, 7, pal.sun);
      // Living city silhouette & drifting cloud
      const c1 = 16 + Math.floor((time * 3) % 24);
      px(c1, 36, 10, 3, 'rgba(255,255,255,0.55)');
      px(15, 50, 9, 12, '#0f172a');
      px(27, 46, 11, 16, '#1e293b');
      px(41, 49, 11, 13, '#0f172a');
      px(30, 49, 2, 2, '#facc15');
      px(44, 52, 2, 2, '#38bdf8');
      px(11, 27, 46, 2, '#475569');
      px(11, 62, 46, 2, '#475569');
    } else if (tier === 2) {
      px(0, 0, 320, 104, pal.wall);
      px(10, 6, 300, 62, pal.sky);
      px(10, 40, 300, 28, pal.skyLow);
      px(22, 12, 10, 10, pal.sun);
      // Drifting pixel clouds + flying delivery drone across the skyline!
      const cloudX = 14 + Math.floor((time * 6) % 270);
      px(cloudX, 14, 18, 4, 'rgba(255,255,255,0.45)');
      const droneX = 14 + Math.floor((time * 24) % 280);
      const droneY = 20 + Math.sin(time * 5) * 2;
      px(droneX, droneY, 6, 2, '#38bdf8');
      px(droneX + 2, droneY + 2, 2, 2, '#facc15');
      const bldgs = [[14,28,22],[40,18,26],[70,32,20],[94,14,24],[124,24,26],[156,16,28],[190,26,24],[222,20,26],[254,28,22],[282,22,24]];
      bldgs.forEach(([bx, by, bw], idx) => {
        px(bx, by, bw, 68 - by, pal.isNight ? '#131d36' : '#1e293b');
        for (let wy = by + 4; wy < 62; wy += 6) {
          for (let wx = bx + 3; wx < bx + bw - 4; wx += 6) {
            const lit = pal.isNight ? ((wx + wy + idx + Math.floor(time * 0.5)) % 3 !== 0) : ((wx + idx) % 4 === 0);
            if (lit) px(wx, wy, 3, 3, (idx % 2 === 0) ? '#f6d365' : '#60a5fa');
          }
        }
      });
      px(10, 6, 300, 2, '#475569');
      px(10, 66, 300, 2, '#475569');
    } else {
      px(0, 0, 320, 104, '#050814');
      px(78, 4, 156, 12, pal.sky);
      px(78, 12, 156, 4, pal.skyLow);
      // Orbiting skyline neon pulse drone in Quantum room
      const qDrone = 82 + Math.floor((time * 28) % 140);
      px(qDrone, 8, 5, 2, '#e879f9');
      px(qDrone + 2, 10, 2, 1, '#38bdf8');
      [10, 40, 292].forEach((rx, idx) => {
        px(rx, 8, 22, 62, '#11182c');
        px(rx + 2, 10, 18, 58, '#0b1020');
        for (let y = 14; y < 62; y += 7) {
          const blink = Math.sin(time * 5 + y + idx) > 0;
          px(rx + 4, y, 4, 2, blink ? '#00ff88' : '#1e3a5f');
          px(rx + 10, y, 7, 2, '#22d3ee');
        }
      });
      const r = 16 + Math.sin(time * 3) * 2;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(118, 34, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Real-Time Weather Rain drops visible in window when raining!
    const rt = window.VibeCode.Progression ? window.VibeCode.Progression.getRealTimeInfo() : null;
    if (rt && rt.weather && rt.weather.id === 'rain') {
      const winW = tier >= 2 ? 290 : 50;
      const winX = tier >= 2 ? 14 : 14;
      const winH = tier >= 2 ? 56 : 38;
      for (let i = 0; i < (tier >= 2 ? 16 : 6); i++) {
        const rx = winX + ((i * 23 + Math.floor(time * 24)) % winW);
        const ry = 12 + ((i * 17 + Math.floor(time * 72)) % winH);
        px(rx, ry, 1, 4, 'rgba(147, 197, 253, 0.72)');
      }
    }
  }

  function drawDeskAndGear(tier) {
    const deskColor = tier === 0 ? '#5c3d2e' : tier === 1 ? '#263042' : tier === 2 ? '#2b241d' : '#131d33';
    const deskEdge  = tier === 0 ? '#3d271c' : tier === 1 ? '#1a2230' : tier === 2 ? '#c59b43' : '#38bdf8';
    px(14, 70, 292, 8, deskColor);
    px(14, 70, 292, 2, deskEdge);
    px(26, 78, 8, 26, '#1e293b');
    px(286, 78, 8, 26, '#1e293b');

    const screenGlow = pulse > 0.1 ? '#3fb950' : '#58a6ff';

    if (tier === 0) {
      // Cozy laptop + steaming noodles on the left side
      px(86, 44, 58, 24, '#334155');
      px(89, 47, 52, 18, '#09111f');
      for (let i = 0; i < 4; i++) {
        const w = 12 + ((i * 11 + Math.floor(time * 6)) % 30);
        px(92, 50 + i * 4, w, 2, i % 2 === 0 ? screenGlow : '#a371f7');
      }
      px(80, 68, 70, 3, '#64748b');
      px(52, 56, 14, 14, '#e11d48');
      px(51, 55, 16, 3, '#f8fafc');
      const st = Math.floor(time * 4) % 4;
      px(56, 49 - st, 2, 4, 'rgba(255,255,255,0.45)');
      px(61, 47 - ((st + 2) % 4), 2, 4, 'rgba(255,255,255,0.45)');
    } else if (tier === 1) {
      px(60, 34, 24, 34, '#1e293b');
      px(63, 37, 18, 28, '#09111f');
      px(90, 38, 62, 28, '#1e293b');
      px(93, 41, 56, 22, '#09111f');
      px(117, 66, 8, 4, '#475569');
      for (let i = 0; i < 5; i++) {
        px(66, 40 + i * 5, 9 + ((i * 5) % 7), 2, '#a371f7');
        px(96, 44 + i * 4, 16 + ((i * 9 + Math.floor(time * 8)) % 32), 2, i % 2 ? screenGlow : '#38bdf8');
      }
      px(92, 72, 48, 4, '#0f172a');
      px(94, 73, 44, 2, pulse > 0.1 ? '#facc15' : '#38bdf8');
      px(158, 59, 9, 11, '#f59e0b');
    } else {
      px(60, 34, 98, 32, tier === 3 ? '#0ea5e9' : '#334155');
      px(63, 37, 92, 26, '#050b16');
      px(103, 66, 12, 4, tier === 3 ? '#38bdf8' : '#c59b43');
      for (let i = 0; i < 5; i++) {
        const w1 = 18 + ((i * 13 + Math.floor(time * 10)) % 36);
        px(67, 40 + i * 4, w1, 2, i % 2 ? '#3fb950' : '#38bdf8');
        px(122, 40 + i * 4, 10 + ((i * 7) % 20), 2, tier === 3 ? '#e879f9' : '#f6d365');
      }
      px(82, 72, 54, 4, '#0f172a');
      px(84, 73, 50, 2, pulse > 0.1 ? '#00ff88' : '#a855f7');
    }
  }

  // LEFT ROBOT: AI Hover-Bot with 5 Evolution Forms (Mk.I -> Mk.V) & Rocket Squad Mission Launch!
  function drawAiHoverBot() {
    const Bots = window.VibeCode.BotsUI;
    const away = !!(Bots && Bots.isBotOnMission && Bots.isBotOnMission('ai'));
    const launch = Bots && Bots.getLaunchAnim ? Bots.getLaunchAnim('ai') : 0;
    const colObj = Bots ? Bots.getAiColorObj() : { hex: '#38bdf8', hi: '#e0f2fe', ring: 'rgba(56,189,248,' };
    const mk = Bots && Bots.getBotMark ? Bots.getBotMark('ai').mk : 1;
    const x = 184;

    // Away on Squad Mission (after rocket blastoff): draw pulsing radar beacon on launch pad
    if (away && launch <= 0) {
      const rPulse = 0.35 + Math.sin(time * 5) * 0.25;
      px(x + 3, 66, 20, 3, `rgba(250, 204, 21, ${rPulse})`);
      px(x + 8, 60, 10, 6, '#1e293b');
      px(x + 11, 56, 4, 4, '#facc15');
      px(x + 12, 52 - (Math.floor(time * 8) % 6), 2, 2, '#38bdf8');
      return;
    }

    const blastOffset = launch > 0 ? Math.pow(1.6 - launch, 2) * 58 : 0;
    const hover = Math.sin(time * 3.8 + 1.2) * 3.2 - aiPulse * 4 - blastOffset;
    const y = 30 + hover;

    // Rocket takeoff flame exhaust!
    if (launch > 0) {
      px(x + 9, y + 34, 8, 8, '#f97316');
      px(x + 11, y + 36, 4, 10, '#fde047');
    }

    // Mk.V (Lv.30): Rainbow prism scan beam downward
    if (mk >= 5) {
      const pHue = Math.floor((time * 90) % 360);
      ctx.fillStyle = `hsla(${pHue}, 95%, 65%, 0.16)`;
      ctx.fillRect(Math.floor(x + 3), Math.floor(y + 34), 20, 32);
    }

    // Glowing hover ring underneath on the desk
    const ringGlow = 0.45 + Math.sin(time * 5) * 0.25;
    px(x + 4, 67, 18, 2, `${colObj.ring}${ringGlow})`);
    px(x + 7, 68, 12, 2, `${colObj.ring}${Math.min(1, ringGlow + 0.25)})`);

    // Mk.III+ (Lv.10+): Orbiting energy halo ring around AI Bot
    if (mk >= 3) {
      const ox = x + 13 + Math.cos(time * 4.2) * 14;
      const oy = y + 18 + Math.sin(time * 4.2) * 4;
      px(ox - 1, oy - 1, 3, 3, mk >= 5 ? `hsl(${Math.floor((time * 100) % 360)}, 95%, 68%)` : colObj.hex);
    }

    // Mk.IV+ (Lv.20+): 2 mini escort drones flanking left & right
    if (mk >= 4) {
      const db = Math.sin(time * 5.2) * 2.5;
      px(x - 7, y + 6 + db, 5, 4, '#e2e8f0');
      px(x - 6, y + 7 + db, 3, 2, colObj.hex);
      px(x + 28, y + 6 - db, 5, 4, '#e2e8f0');
      px(x + 29, y + 7 - db, 3, 2, colObj.hex);
    }

    // Top antenna(s): Mk.II+ gets dual holographic antennas!
    if (mk >= 2) {
      px(x + 7, y - 5, 2, 5, '#cbd5e1');
      px(x + 6, y - 7, 4, 3, colObj.hex);
      px(x + 17, y - 5, 2, 5, '#cbd5e1');
      px(x + 16, y - 7, 4, 3, mk >= 5 ? '#facc15' : colObj.hex);
    } else {
      px(x + 12, y - 5, 2, 5, '#cbd5e1');
      px(x + 11, y - 7, 4, 3, aiPulse > 0.1 ? '#3fb950' : colObj.hex);
    }

    // Rounded glossy white head
    px(x + 4, y, 18, 2, '#f8fafc');
    px(x + 2, y + 2, 22, 13, '#f1f5f9');
    px(x + 4, y + 15, 18, 2, '#cbd5e1');
    px(x + 1, y + 6, 1, 5, '#334155');
    px(x + 24, y + 6, 1, 5, '#334155');

    // Dark rounded glass visor
    px(x + 5, y + 4, 16, 9, '#090e1a');
    px(x + 6, y + 3, 14, 11, '#090e1a');

    // Glowing energy eyes (rainbow prism at Mk.V!)
    const eyeCol = mk >= 5 ? `hsl(${Math.floor((time * 110) % 360)}, 95%, 65%)` : (aiPulse > 0.1 ? '#3fb950' : colObj.hex);
    px(x + 7, y + 6, 4, 4, eyeCol);
    px(x + 8, y + 7, 2, 2, colObj.hi);
    px(x + 15, y + 6, 4, 4, eyeCol);
    px(x + 16, y + 7, 2, 2, colObj.hi);

    // Tapered floating white body + little hovering arms
    px(x + 5, y + 18, 16, 10, '#f1f5f9');
    px(x + 7, y + 28, 12, 4, '#dbeafe');
    px(x + 9, y + 32, 8, 2, eyeCol);
    px(x + 2, y + 19, 2, 7, '#e2e8f0');
    px(x + 22, y + 19, 2, 7, '#e2e8f0');

    // Crisp pixel "AI" letters on chest tinted to core color
    const aiText = colObj.id === 'cyan' ? '#2563eb' : eyeCol;
    px(x + 8, y + 21, 3, 1, aiText);
    px(x + 7, y + 22, 1, 4, aiText);
    px(x + 11, y + 22, 1, 4, aiText);
    px(x + 8, y + 23, 3, 1, aiText);
    px(x + 14, y + 21, 3, 1, aiText);
    px(x + 15, y + 22, 1, 3, aiText);
    px(x + 14, y + 25, 3, 1, aiText);
  }

  // CENTER: Personal 32-Bit Pixel Art Female Assistant (Aria) standing between both robots!
  function drawAria() {
    const Prog = window.VibeCode.Progression;
    const s = window.VibeCode.State.data;
    const a = s.assistant || {};
    const eq = a.equipped || {};
    const Extras = window.VibeCode.AriaExtras;
    const outfit = (Extras && Extras.getActiveWardrobe)
      ? Extras.getActiveWardrobe()
      : (Prog ? Prog.getOutfit() : { hair: '#38bdf8', dress: '#1e3a8a', accent: '#22d3ee', mode: 'day' });
    const aTier = Prog ? Prog.getAssistantTier().tier : 1;
    const readyUp = Prog ? Prog.canAscend() : false;
    const hasHalo = Prog ? Prog.hasCompanionHalo() : false;
    const sevEl = document.getElementById('sev1Banner');
    const isSev1 = !!(sevEl && !sevEl.hidden);

    const bob = Math.sin(time * 2.6) * 1.4 - (ariaCelebrate > 0 ? Math.abs(Math.sin(time * 14)) * 5 : 0);
    const ax = 224;
    const ay = 34 + bob;

    // Companion Halo (+100% Founder / Lv.10 Affection Aura!)
    if (hasHalo) {
      const aGlow = 0.16 + Math.sin(time * 3.4) * 0.08;
      ctx.fillStyle = `rgba(232, 121, 249, ${aGlow})`;
      ctx.fillRect(Math.floor(ax - 3), Math.floor(ay - 3), 30, 42);
      px(ax + 6, ay - 5, 12, 2, 'rgba(244, 114, 182, 0.85)');
    }

    // Founder Devoted Soulmate: subtle warm rose-gold aura & tiny floating pixel heart
    const resOn = !!(Prog && Prog.isResonanceActive && Prog.isResonanceActive());
    if (isDevoted()) {
      const dGlow = (resOn ? 0.28 : 0.16) + Math.sin(time * (resOn ? 7 : 3)) * 0.08;
      ctx.fillStyle = `rgba(244, 114, 182, ${dGlow})`;
      ctx.fillRect(Math.floor(ax - 4), Math.floor(ay - 4), 32, 44);
      if (resOn) {
        // 💖 Heart-Sync Resonance Mode: glowing rose-gold energy links to AI Hover-Bot & Code Bot!
        const bAlpha = 0.65 + Math.sin(time * 9) * 0.25;
        ctx.fillStyle = `rgba(244, 114, 182, ${bAlpha})`;
        ctx.fillRect(Math.floor(ax - 24), Math.floor(ay + 20), 22, 3);
        ctx.fillRect(Math.floor(ax + 26), Math.floor(ay + 20), 18, 3);
        const spL = ax - 24 + ((Math.floor(time * 48)) % 22);
        const spR = ax + 26 + ((Math.floor(time * 48)) % 18);
        px(spL, ay + 20, 3, 3, '#fde047');
        px(spR, ay + 20, 3, 3, '#fde047');
      }
      if (!readyUp && !isSev1) {
        const hx = ax + 10;
        const hy = ay - 11 + Math.sin(time * 3.5) * 1.5;
        px(hx, hy, 2, 2, '#f472b6');
        px(hx + 3, hy, 2, 2, '#f472b6');
        px(hx, hy + 1, 5, 2, '#fb7185');
        px(hx + 1, hy + 3, 3, 1, '#f472b6');
        px(hx + 2, hy + 4, 1, 1, '#fde047');
      }
    }

    // Tier 10 (Lv.300+): Cosmic Galaxy Aura + Twinkling Starfield + Prism Ring!
    if (aTier >= 10) {
      const prismHue = Math.floor((time * 65) % 360);
      ctx.fillStyle = `hsla(${prismHue}, 90%, 65%, 0.14)`;
      ctx.fillRect(Math.floor(ax - 12), Math.floor(ay - 10), 48, 54);
      // Twinkling galaxy stars around the Trio
      for (let i = 0; i < 6; i++) {
        const ang = time * 1.4 + i * 1.05;
        const sx = ax + 12 + Math.cos(ang) * 26;
        const sy = ay + 16 + Math.sin(ang) * 18;
        const col = i % 2 === 0 ? '#fde047' : `hsl(${(prismHue + i * 50) % 360}, 95%, 72%)`;
        px(sx, sy, 2, 2, col);
      }
      // Prism base ring
      px(ax - 2, ay + 38, 28, 2, `hsla(${prismHue}, 95%, 70%, 0.75)`);
    }

    // Tier 8+ (Lv.200+): Orbiting Data Satellites + Trio Energy Sync Beams!
    if (aTier >= 8) {
      const beamAlpha = 0.25 + Math.sin(time * 5) * 0.15;
      ctx.fillStyle = `rgba(56, 189, 248, ${beamAlpha})`;
      ctx.fillRect(Math.floor(ax - 22), Math.floor(ay + 22), 20, 2); // Link to AI Hover-Bot
      ctx.fillStyle = `rgba(232, 121, 249, ${beamAlpha})`;
      ctx.fillRect(Math.floor(ax + 26), Math.floor(ay + 22), 18, 2); // Link to Code Bot

      const orbX1 = ax + 12 + Math.cos(time * 2.8) * 19;
      const orbY1 = ay + 14 + Math.sin(time * 2.8) * 8;
      const orbX2 = ax + 12 + Math.cos(time * 2.8 + Math.PI) * 19;
      const orbY2 = ay + 14 + Math.sin(time * 2.8 + Math.PI) * 8;
      px(orbX1, orbY1, 3, 3, '#38bdf8');
      px(orbX1 + 1, orbY1 + 1, 1, 1, '#ffffff');
      px(orbX2, orbY2, 3, 3, '#e879f9');
      px(orbX2 + 1, orbY2 + 1, 1, 1, '#ffffff');
    }

    // Tier 9+ (Lv.250+): 4-Layer Multiverse Wings + Floating Holographic Crown!
    if (aTier >= 9) {
      const wf1 = Math.sin(time * 4.2) * 2.5;
      const wf2 = Math.cos(time * 4.2) * 2;
      // Outer violet-magenta wings
      px(ax - 12, ay + 10 + wf1, 12, 14, 'rgba(192, 132, 252, 0.55)');
      px(ax + 24, ay + 10 + wf1, 12, 14, 'rgba(192, 132, 252, 0.55)');
      // Inner cyan-gold wings
      px(ax - 8, ay + 16 + wf2, 8, 10, 'rgba(56, 189, 248, 0.72)');
      px(ax + 24, ay + 16 + wf2, 8, 10, 'rgba(56, 189, 248, 0.72)');
      // Floating holographic diamond crown
      const cy = ay - 10 + Math.sin(time * 3.8) * 1.5;
      px(ax + 9, cy, 6, 2, '#facc15');
      px(ax + 11, cy - 2, 2, 2, '#38bdf8');
    } else if (aTier >= 7) {
      const wingFlap = Math.sin(time * 4) * 2;
      px(ax - 7, ay + 14 + wingFlap, 7, 12, 'rgba(56, 189, 248, 0.55)');
      px(ax + 24, ay + 14 + wingFlap, 7, 12, 'rgba(56, 189, 248, 0.55)');
      px(ax + 5, ay - 7, 14, 2, '#facc15');
    }

    if (readyUp) {
      const glow = 0.35 + Math.sin(time * 6) * 0.25;
      ctx.fillStyle = `rgba(250, 204, 21, ${glow})`;
      ctx.fillRect(Math.floor(ax - 4), Math.floor(ay - 4), 32, 42);
      const fy = ay - 13 + Math.sin(time * 5) * 2;
      px(ax + 5, fy, 14, 9, '#facc15');
      px(ax + 11, fy + 2, 2, 5, '#0b0e14');
      px(ax + 9, fy + 3, 6, 2, '#0b0e14');
    } else if (isSev1) {
      // Red alert '!' during SEV-1 Production Outage
      const fy = ay - 12 + Math.sin(time * 12) * 1.5;
      px(ax + 9, fy, 6, 8, '#f85149');
      px(ax + 11, fy + 1, 2, 4, '#ffffff');
      px(ax + 11, fy + 6, 2, 1, '#ffffff');
    }

    // Back hair
    px(ax + 2, ay + 2, 20, 22, outfit.hair);
    px(ax + 4, ay, 16, 4, outfit.hair);

    // Auto-Wardrobe 32-bit Headgear: Raincoat Hood / Focus Headband / Night Star Clip
    if (outfit.mode === 'rain') {
      px(ax + 2, ay - 2, 20, 5, '#facc15');
      px(ax + 1, ay + 2, 3, 10, '#eab308');
      px(ax + 20, ay + 2, 3, 10, '#eab308');
    } else if (outfit.mode === 'focus') {
      px(ax + 3, ay + 1, 18, 2, '#3fb950');
      px(ax + 10, ay, 4, 2, '#bbf7d0');
    } else if (outfit.mode === 'night') {
      px(ax + 16, ay + 2, 3, 3, '#fde047');
    }

    // Accessory 1: RGB Cat-Ear Headset
    if (eq.cat_ears) {
      const rgb = `hsl(${Math.floor((time * 110) % 360)}, 90%, 62%)`;
      px(ax + 3, ay - 1, 18, 2, '#1e293b');
      px(ax + 4, ay - 5, 4, 4, '#1e293b');
      px(ax + 5, ay - 4, 2, 2, rgb);
      px(ax + 16, ay - 5, 4, 4, '#1e293b');
      px(ax + 17, ay - 4, 2, 2, rgb);
    }

    // Accessory 3: Tech Queen Golden Crown
    if (eq.crown) {
      px(ax + 6, ay - 4, 12, 4, '#facc15');
      px(ax + 6, ay - 7, 3, 3, '#facc15');
      px(ax + 11, ay - 8, 2, 4, '#fde047');
      px(ax + 15, ay - 7, 3, 3, '#facc15');
      px(ax + 11, ay - 3, 2, 2, '#ec4899');
    }

    // Face
    px(ax + 5, ay + 5, 14, 12, '#fde4cf');
    px(ax + 4, ay + 3, 16, 4, outfit.hair);
    px(ax + 4, ay + 6, 2, 7, outfit.hair);
    px(ax + 18, ay + 6, 2, 7, outfit.hair);

    // Live Expressions (Blush/Love ^ ^ vs SEV-1 worried vs normal blinking)
    const happyMood = ariaMoodTimer > 0 && (ariaMood === 'blush' || ariaMood === 'love');
    const blinking = (Math.floor(time * 1.4) % 7 === 0) && (time % 0.7 < 0.12);
    if (happyMood) {
      // Happy curved ^ ^ eyes + rosy blush!
      px(ax + 7, ay + 9, 3, 1, '#0f172a');
      px(ax + 6, ay + 10, 1, 1, '#0f172a');
      px(ax + 10, ay + 10, 1, 1, '#0f172a');
      px(ax + 14, ay + 9, 3, 1, '#0f172a');
      px(ax + 13, ay + 10, 1, 1, '#0f172a');
      px(ax + 17, ay + 10, 1, 1, '#0f172a');
      px(ax + 5, ay + 12, 4, 2, '#fb7185');
      px(ax + 15, ay + 12, 4, 2, '#fb7185');
    } else if (blinking) {
      px(ax + 7, ay + 10, 3, 1, '#0f172a');
      px(ax + 14, ay + 10, 3, 1, '#0f172a');
      px(ax + 6, ay + 12, 2, 1, '#fda4af');
      px(ax + 16, ay + 12, 2, 1, '#fda4af');
    } else {
      px(ax + 7, ay + 9, 3, 3, '#0f172a');
      px(ax + 8, ay + 9, 1, 1, '#ffffff');
      px(ax + 14, ay + 9, 3, 3, '#0f172a');
      px(ax + 15, ay + 9, 1, 1, '#ffffff');
      px(ax + 6, ay + 12, 2, 1, '#fda4af');
      px(ax + 16, ay + 12, 2, 1, '#fda4af');
    }

    // Accessory 2: Cyber Blue-Light Glasses
    if (eq.glasses) {
      px(ax + 6, ay + 8, 5, 4, 'rgba(56, 189, 248, 0.35)');
      px(ax + 13, ay + 8, 5, 4, 'rgba(56, 189, 248, 0.35)');
      px(ax + 6, ay + 8, 5, 1, '#38bdf8');
      px(ax + 13, ay + 8, 5, 1, '#38bdf8');
      px(ax + 11, ay + 9, 2, 1, '#38bdf8');
    }

    // SEV-1 blue sweat drop
    if (isSev1) {
      px(ax + 17, ay + 6, 2, 3, '#38bdf8');
    }

    // Smile / Expression mouth
    px(ax + 10, ay + 14, 4, isSev1 ? 2 : 1, isSev1 ? '#f85149' : '#be123c');

    // Headset
    px(ax + 19, ay + 8, 3, 5, aTier >= 5 ? '#facc15' : '#e2e8f0');
    px(ax + 18, ay + 12, 4, 1, outfit.accent);

    // Stylish Tech Blazer + Holographic Tablet (or warm tea when raining!)
    px(ax + 5, ay + 18, 14, 16, outfit.dress);
    px(ax + 9, ay + 18, 6, 6, '#f8fafc');
    px(ax + 11, ay + 20, 2, 8, outfit.accent);
    px(ax + 2, ay + 19, 3, 10, outfit.dress);
    px(ax + 19, ay + 19, 3, 10, outfit.dress);

    const rt = Prog ? Prog.getRealTimeInfo() : null;
    if ((rt && rt.weather && rt.weather.id === 'rain') || (ariaIdlePose && isDevoted())) {
      // Cozy warm teacup during rain or 90s idle thinking pose!
      px(ax, ay + 24, 5, 5, ariaIdlePose ? '#f472b6' : '#f59e0b');
      px(ax + 2, ay + 21 - (Math.floor(time * 3) % 3), 1, 2, 'rgba(255,255,255,0.75)');
      if (ariaIdlePose) {
        // Gentle golden thinking sparkle beside Aria
        const spY = ay + 4 + Math.sin(time * 4) * 1.5;
        px(ax - 3, spY, 2, 2, '#fde047');
      }
    } else {
      px(ax - 1, ay + 23, 7, 6, '#0f172a');
      px(ax, ay + 24, 5, 4, pulse > 0.1 ? '#3fb950' : outfit.accent);
    }

    px(ax + 7, ay + 34, 4, 4, '#1e293b');
    px(ax + 13, ay + 34, 4, 4, '#1e293b');
  }

  // RIGHT ROBOT: Code Bot with 5 Evolution Forms (Mk.I -> Mk.V), Accessories & Rocket Squad Mission Launch!
  function drawCodeBot(tier) {
    const Bots = window.VibeCode.BotsUI;
    const away = !!(Bots && Bots.isBotOnMission && Bots.isBotOnMission('code'));
    const launch = Bots && Bots.getLaunchAnim ? Bots.getLaunchAnim('code') : 0;
    const mk = Bots && Bots.getBotMark ? Bots.getBotMark('code').mk : 1;
    const bx = 266;

    // Away on Squad Mission: pulsing radar pad
    if (away && launch <= 0) {
      const rPulse = 0.35 + Math.sin(time * 5 + 1) * 0.25;
      px(bx + 3, 66, 20, 3, `rgba(63, 185, 80, ${rPulse})`);
      px(bx + 8, 60, 10, 6, '#1e293b');
      px(bx + 11, 56, 4, 4, '#3fb950');
      px(bx + 12, 52 - (Math.floor(time * 8) % 6), 2, 2, '#facc15');
      return;
    }

    const blastOffset = launch > 0 ? Math.pow(1.6 - launch, 2) * 58 : 0;
    const by = 40 + Math.sin(time * 3.2) * 3.5 - pulse * 5 - blastOffset;
    const acc = (window.VibeCode.State.data.bots && window.VibeCode.State.data.bots.codeAcc) || 'none';

    // Rocket takeoff flames!
    if (launch > 0) {
      px(bx + 8, by + 28, 10, 9, '#f97316');
      px(bx + 10, by + 30, 6, 11, '#fde047');
    }

    // Mk.V (Lv.30): Glowing Titan shoulder armor + electric Crit arcs
    if (mk >= 5) {
      px(bx - 3, by + 4, 4, 12, '#38bdf8');
      px(bx + 25, by + 4, 4, 12, '#38bdf8');
      if (pulse > 0.1 || Math.floor(time * 6) % 3 === 0) {
        px(bx - 5, by + 2, 2, 6, '#fde047');
        px(bx + 29, by + 2, 2, 6, '#fde047');
      }
    }

    if (acc === 'wizard') {
      px(bx + 1, by - 4, 24, 3, '#6d28d9');
      px(bx + 5, by - 10, 16, 6, '#7c3aed');
      px(bx + 9, by - 14, 8, 4, '#8b5cf6');
      px(bx + 5, by - 5, 16, 2, '#facc15');
    } else if (acc === 'headphones') {
      const rgb = `hsl(${Math.floor((time * 70) % 360)}, 90%, 60%)`;
      px(bx + 3, by - 4, 20, 2, '#1e293b');
      px(bx - 2, by + 3, 3, 10, '#1e293b');
      px(bx - 2, by + 5, 2, 6, rgb);
      px(bx + 25, by + 3, 3, 10, '#1e293b');
      px(bx + 26, by + 5, 2, 6, rgb);
    } else if (tier >= 3) {
      px(bx + 7, by - 6, 14, 4, '#facc15');
      px(bx + 7, by - 8, 3, 3, '#facc15');
      px(bx + 13, by - 9, 3, 4, '#facc15');
      px(bx + 18, by - 8, 3, 3, '#facc15');
    }

    px(bx, by, 26, 21, mk >= 5 ? '#f8fafc' : '#e2e8f0');
    px(bx + 2, by - 2, 22, 2, '#e2e8f0');
    px(bx + 2, by + 21, 22, 2, '#cbd5e1');
    px(bx + 4, by + 3, 18, 11, '#0f172a');

    // Mk.II+ (Lv.5+): Animated twin mechanical typing arms!
    if (mk >= 2) {
      const armT = Math.sin(time * 16) * 2;
      px(bx - 3, by + 13 + armT, 3, 6, '#94a3b8');
      px(bx + 26, by + 13 - armT, 3, 6, '#94a3b8');
    }

    if (acc === 'shades') {
      px(bx + 5, by + 6, 7, 4, '#020617');
      px(bx + 14, by + 6, 7, 4, '#020617');
      px(bx + 12, by + 7, 2, 2, '#facc15');
      px(bx + 6, by + 7, 2, 1, '#38bdf8');
      px(bx + 15, by + 7, 2, 1, '#38bdf8');
      px(bx + 10, by + 11, 6, 2, '#3fb950');
    } else if (mk >= 3 && (pulse > 0.1 || (Bots && Bots.isOverdriveActive && Bots.isOverdriveActive()))) {
      // Mk.III+ Dynamic LED expression (^ ^ hyped face!)
      px(bx + 7, by + 7, 4, 1, '#fde047');
      px(bx + 6, by + 8, 1, 2, '#fde047');
      px(bx + 11, by + 8, 1, 2, '#fde047');
      px(bx + 15, by + 7, 4, 1, '#fde047');
      px(bx + 14, by + 8, 1, 2, '#fde047');
      px(bx + 19, by + 8, 1, 2, '#fde047');
      px(bx + 10, by + 11, 6, 2, '#3fb950');
    } else {
      const eyeCol = pulse > 0.1 ? '#3fb950' : '#38bdf8';
      px(bx + 7, by + 6, 4, 4, eyeCol);
      px(bx + 15, by + 6, 4, 4, eyeCol);
      px(bx + 10, by + 11, 6, 2, eyeCol);
    }

    px(bx + 5, by + 16, 3, 3, '#22c55e');
    px(bx + 10, by + 16, 3, 3, '#94a3b8');
    px(bx + 15, by + 16, 3, 3, '#94a3b8');
    px(bx + 6, by + 23, 5, 5, '#94a3b8');
    px(bx + 15, by + 23, 5, 5, '#94a3b8');

    // Mk.IV+ (Lv.20+): RGB hover-jet thruster flames under boots!
    if (mk >= 4) {
      const jetCol = `hsl(${Math.floor((time * 120) % 360)}, 95%, 62%)`;
      const jf = 2 + (Math.floor(time * 14) % 3);
      px(bx + 7, by + 28, 3, jf, jetCol);
      px(bx + 16, by + 28, 3, jf, jetCol);
    }
  }

  // ⚡ TRIO OVERDRIVE SYNC BAR & CLICKABLE CANVAS BANNER + CONVERGING BEAMS!
  function drawTrioOverdriveLayer() {
    const Bots = window.VibeCode.BotsUI;
    if (!Bots) return;
    const b = Bots.ensureBots();
    const odActive = Bots.isOverdriveActive();
    const odReady = Bots.isOverdriveReady();

    // Converging Fusion Beams when TRIO OVERDRIVE is firing!
    if (odActive) {
      const pHue = Math.floor((time * 140) % 360);
      ctx.fillStyle = `hsla(${pHue}, 95%, 65%, 0.22)`;
      ctx.fillRect(178, 16, 124, 62);
      px(204, 48, 22, 4, '#38bdf8');
      px(246, 48, 22, 4, '#e879f9');
      const sp = Math.floor(time * 60) % 20;
      px(204 + sp, 47, 4, 6, '#fde047');
      px(266 - sp, 47, 4, 6, '#fde047');
      const pct = Math.max(0, Math.min(1, (b.overdriveTimer || 0) / 20));
      px(178, 4, 120, 6, '#0f172a');
      px(179, 5, Math.floor(118 * pct), 4, `hsl(${pHue}, 95%, 62%)`);
    } else if (odReady) {
      const pulseB = Math.sin(time * 8) > 0;
      px(178, 3, 122, 13, pulseB ? '#facc15' : '#e879f9');
      px(179, 4, 120, 11, '#0b0e14');
      ctx.fillStyle = pulseB ? '#fde047' : '#f472b6';
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('⚡ TRIO OVERDRIVE!', 239, 12);
    }

    // Crisp 3px Trio Sync bar right along the bottom edge under the Trio (y=99)
    const syncFrac = odActive ? Math.max(0, (b.overdriveTimer || 0) / 20) : Math.min(1, (b.syncPct || 0) / 100);
    px(178, 99, 122, 3, '#1e293b');
    if (syncFrac > 0) {
      const barCol = odActive ? '#fde047' : (odReady ? '#f472b6' : '#38bdf8');
      px(178, 99, Math.max(2, Math.floor(122 * syncFrac)), 3, barCol);
    }
  }

  let mobileFrameAcc = 0;

  function render(dt) {
    if (!ctx || document.hidden) return;
    if (window.VibeCode.State.data.deskCollapsed && !document.body.classList.contains('focus-view-active')) return;

    // Skip expensive canvas painting when hidden behind a modal or inactive mobile tab!
    const modal = document.getElementById('modalOverlay');
    if (modal && !modal.hidden) return;
    const isNarrow = window.innerWidth < 960;
    if (isNarrow && !document.body.classList.contains('focus-view-active')) {
      const codeTab = document.getElementById('tab-code');
      if (codeTab && !codeTab.classList.contains('active')) return;
    }

    time += dt;
    pulse = Math.max(0, pulse - dt * 5);
    aiPulse = Math.max(0, aiPulse - dt * 4);
    ariaCelebrate = Math.max(0, ariaCelebrate - dt);
    if (ariaMoodTimer > 0) {
      ariaMoodTimer = Math.max(0, ariaMoodTimer - dt);
      if (ariaMoodTimer <= 0) ariaMood = 'normal';
    }

    // Throttle pixel-art redraws to ~24fps on mobile to cut GPU/CPU usage by 60%+
    if (isNarrow) {
      mobileFrameAcc += dt;
      if (mobileFrameAcc < 0.042) return;
      mobileFrameAcc = 0;
    }

    // Living Behavior Observer: 90s Idle Cozy Tea Gaze Pose & Resonance floating hearts
    if (isDevoted()) {
      idleSec += dt;
      if (idleSec >= 90 && !ariaIdlePose) {
        ariaIdlePose = true;
        const el = document.getElementById('botBubble');
        if (el) {
          const en = window.VibeCode.State.data.lang === 'en';
          const u = window.VibeCode.AriaExtras.getDevotedCallName();
          el.textContent = en
            ? `Stuck on an algorithm or daydreaming, ${u}? 💖`
            : `Đang bí thuật toán hay nghĩ gì mà thẫn thờ thế ${u}? 💖`;
        }
      }
      if (window.VibeCode.Progression && window.VibeCode.Progression.isResonanceActive && window.VibeCode.Progression.isResonanceActive()) {
        resonanceHeartAcc += dt;
        if (resonanceHeartAcc >= 0.75) {
          resonanceHeartAcc = 0;
          spawnAriaHearts(2);
        }
      }

      // 90% Merge PR Sprint Cheer (once per Sprint)
      const sData = window.VibeCode.State.data;
      const eco = window.VibeCode.Economy;
      const pres = window.VibeCode.Prestige;
      if (eco && pres && eco.getUnlockedStage() >= 4 && cheeredPrSprint !== sData.sprint) {
        const prPct = pres.getProgressPct();
        if (prPct >= 90 && prPct < 100) {
          cheeredPrSprint = sData.sprint;
          triggerAriaMood('love', 3.5);
          const en = sData.lang === 'en';
          const u = window.VibeCode.AriaExtras.getDevotedCallName();
          const line = en
            ? `Only 10% left to ship Sprint v${sData.sprint}.0, ${u} — you've got this 💖`
            : `Còn 10% nữa thôi là ship Sprint v${sData.sprint}.0 rồi ${u} ơi — cố lên 💖`;
          const el = document.getElementById('botBubble');
          if (el) el.textContent = line;
          if (window.VibeCode.Logs) window.VibeCode.Logs.appendLine('TRACE', `💖 ${line}`, false);
        }
      }

      // Late-Night Care Pulse (23:30 - 04:00, every 12m of active coding -> free -10% Debt & warm tea)
      const nowD = new Date();
      const hr = nowD.getHours();
      const mn = nowD.getMinutes();
      const isVeryLate = (hr === 23 && mn >= 30) || hr < 4;
      if (isVeryLate && idleSec < 60) {
        lateNightCareAcc += dt;
        if (lateNightCareAcc >= 720) {
          lateNightCareAcc = 0;
          if (eco && eco.reduceTechDebt) eco.reduceTechDebt(10);
          triggerAriaMood('love', 4);
          const en = sData.lang === 'en';
          const u = window.VibeCode.AriaExtras.getDevotedCallName();
          const el = document.getElementById('botBubble');
          if (el) {
            el.textContent = en
              ? `It's late ${u} — brewed warm tea (-10% Debt), please rest soon 🌙💖`
              : `Khuya rồi đó ${u}, em pha trà ấm dọn -10% Debt rồi — nhớ ngủ sớm nha 🌙💖`;
          }
        }
      }
    }

    const rank = window.VibeCode.Economy.getCurrentRank();
    const tier = rank.deskTier || 0;

    ctx.clearRect(0, 0, 320, 104);
    drawSkyAndWall(tier);
    drawDeskAndGear(tier);
    drawAiHoverBot();
    drawAria();
    drawCodeBot(tier);

    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 90 * dt;
      sp.life -= dt;
      if (sp.life <= 0) sparks.splice(i, 1);
      else px(sp.x, sp.y, 3, 3, sp.color);
    }

    // Floating pixel hearts from Aria!
    for (let i = hearts.length - 1; i >= 0; i--) {
      const ht = hearts[i];
      ht.x += ht.vx * dt;
      ht.y += ht.vy * dt;
      ht.life -= dt;
      if (ht.life <= 0) {
        hearts.splice(i, 1);
      } else {
        px(ht.x, ht.y, 2, 2, ht.color);
        px(ht.x + 3, ht.y, 2, 2, ht.color);
        px(ht.x, ht.y + 1, 5, 2, ht.color);
        px(ht.x + 1, ht.y + 3, 3, 1, ht.color);
        px(ht.x + 2, ht.y + 4, 1, 1, ht.color);
      }
    }

    drawTrioOverdriveLayer();

    quoteTimer += dt;
    if (quoteTimer >= 9) {
      quoteTimer = 0;
      const el = document.getElementById('botBubble');
      if (el) {
        const ready = window.VibeCode.Progression && window.VibeCode.Progression.canAscend();
        if (ready) {
          const aName = (window.VibeCode.State.data.assistant && window.VibeCode.State.data.assistant.name) || 'Aria';
          el.textContent = window.VibeCode.State.data.lang === 'en'
            ? `⚡ Click ${aName} to Ascend!`
            : `⚡ Bấm ${aName} để Chuyển Cấp!`;
        } else if (Math.random() < 0.38) {
          playTrioBanter(el);
        } else if (isDevoted() && Math.random() < 0.55) {
          el.textContent = window.VibeCode.AriaExtras.getDevotedBubbleQuote();
        } else {
          el.textContent = pickBotQuote();
        }
      }
    }
  }

  function refreshQuote() {
    const el = document.getElementById('botBubble');
    if (!el) return;
    const ready = window.VibeCode.Progression && window.VibeCode.Progression.canAscend();
    if (ready) {
      const aName = (window.VibeCode.State.data.assistant && window.VibeCode.State.data.assistant.name) || 'Aria';
      el.textContent = window.VibeCode.State.data.lang === 'en'
        ? `⚡ Click ${aName} to Ascend!`
        : `⚡ Bấm ${aName} để Chuyển Cấp!`;
    } else if (isDevoted() && Math.random() < 0.5) {
      el.textContent = window.VibeCode.AriaExtras.getDevotedBubbleQuote();
    } else {
      el.textContent = pickBotQuote();
    }
  }

  return { init, triggerTap, triggerCelebrate, triggerGoldenHearts, triggerAriaMood, refreshQuote, render };
})();
