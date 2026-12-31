// LocalStorage persistence, Compact Encrypted Save (VC2-) with Tamper Check & Offline Productivity
window.VibeCode = window.VibeCode || {};

window.VibeCode.Storage = (function () {
  const KEY = 'vibecode_empire_save_v1';
  const SECRET_PEPPER = 'VC2#Emp1re$32Bit!Safe';

  function save() {
    try {
      const s = window.VibeCode.State.data;
      s.lastSavedAt = Date.now();
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch (e) {}
  }

  function mergeDeep(target, source) {
    if (!source || typeof source !== 'object') return target;
    Object.keys(target).forEach(k => {
      if (source[k] === undefined) return;
      if (target[k] && typeof target[k] === 'object' && !Array.isArray(target[k])) {
        target[k] = Object.assign({}, target[k], source[k]);
      } else {
        target[k] = source[k];
      }
    });
    return target;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { loaded: false, offlineSec: 0 };
      const parsed = JSON.parse(raw);
      const fresh = window.VibeCode.State.data;
      mergeDeep(fresh, parsed);

      // Refund any Commits previously locked in retired VibeStock / VC / IPO assets
      if (fresh.stocks && typeof fresh.stocks === 'object') {
        const st = fresh.stocks;
        let refund = 0;
        Object.keys(st.holdings || {}).forEach(sym => {
          const h = st.holdings[sym];
          if (h && h.qty > 0) refund += Math.ceil(h.qty * Math.max(10, h.avg || 25));
        });
        Object.keys(st.cryptoHoldings || {}).forEach(sym => {
          const h = st.cryptoHoldings[sym];
          if (h && h.qty > 0) refund += Math.ceil(h.qty * Math.max(6, h.avg || 15));
        });
        const bondCosts = { gov: 25, reit: 100, ai: 350 };
        Object.keys(bondCosts).forEach(bid => {
          const cnt = (st.bonds && st.bonds[bid]) || 0;
          if (cnt > 0) refund += cnt * bondCosts[bid];
        });
        (st.positions || []).forEach(p => { refund += Math.max(0, Math.floor(p.margin || 0)); });
        (st.vcDeals || []).forEach(d => { refund += Math.max(0, Math.floor(d.cost || 0)); });
        if ((st.ariaFund || 0) > 0) refund += Math.floor(st.ariaFund);
        Object.keys(st.ariaHoldings || {}).forEach(sym => {
          const h = st.ariaHoldings[sym];
          if (h && h.qty > 0) refund += Math.ceil(h.qty * Math.max(10, h.avg || 20));
        });
        if (refund > 0) {
          fresh.commits = (fresh.commits || 0) + refund;
          st.holdings = {};
          st.cryptoHoldings = {};
          st.bonds = { gov: 0, reit: 0, ai: 0 };
          st.positions = [];
          st.vcDeals = [];
          st.ariaFund = 0;
          st.ariaHoldings = {};
          st.ariaAutoTrade = false;
          st.ipoTicker = null;
        }
      }

      const now = Date.now();
      const elapsedSec = Math.max(0, Math.floor((now - (fresh.lastSavedAt || now)) / 1000));
      const offLv = (fresh.techLevels && fresh.techLevels.offline_prod) || 0;
      const capSec = Math.min(48, 8 + offLv * 4) * 3600;
      const offlineSec = Math.min(elapsedSec, capSec);
      fresh.lastSavedAt = now;
      return { loaded: true, offlineSec };
    } catch (e) {
      return { loaded: false, offlineSec: 0 };
    }
  }

  // --- COMPACT PACK / UNPACK (strips transient bloat & zero values) ---
  function stripZero(obj) {
    const out = {};
    if (!obj) return out;
    Object.keys(obj).forEach(k => {
      const v = obj[k];
      if (v && v !== 0) out[k] = typeof v === 'number' ? Math.round(v * 100) / 100 : v;
    });
    return out;
  }

  function packState(s) {
    const a = s.assistant || {};
    return {
      v: 2,
      n: s.playerName,
      lg: s.lang,
      th: s.theme,
      cl: s.codeLang,
      tm: s.typingMode || 'vibe',
      l: Math.floor(s.lines || 0),
      rl: Math.floor(s.runLines || 0),
      tl: Math.floor(s.totalLines || 0),
      c: Math.floor(s.commits || 0),
      g: Math.floor(s.coins || 0),
      sk: s.streak || 1,
      lv: s.level || 1,
      ex: Math.floor(s.exp || 0),
      as: s.ascension || 0,
      fd: s.isFounder ? 1 : 0,
      sp: s.sprint || 1,
      mc: s.mergesCount || 0,
      sc: s.sprintContract || 'balanced',
      pr: Array.isArray(s.shippedProducts) ? s.shippedProducts : [],
      au2: Math.floor(s.activeUsers || 0),
      td: Math.round((s.techDebt || 0) * 10) / 10,
      us: s.unlockedStage || 0,
      sa: s.showAllPanels ? 1 : 0,
      ru: s.respecUsedSprint || 0,
      bs: s.backlogShipped || 0,
      ft: s.ftueStep || 0,
      h: s.hearts ?? 3,
      ap: s.activePath || 'frontend',
      ls: Object.keys(s.completedLessons || {}),
      ce: s.certificates || {},
      mi: s.milestoneIdx || 0,
      ma: s.milestoneAutoBonus || 0,
      cm: Object.keys(s.claimedMinors || {}),
      cs: Object.keys(s.claimedStories || {}),
      ac: Object.keys(s.achievements || {}),
      ml: Object.keys((s.stats && s.stats.matchedLangs) || {}),
      cc: Object.keys(s.claimedCheckpoints || {}),
      tu: stripZero(s.tapLevels),
      au: stripZero(s.autoLevels),
      tk: stripZero(s.techLevels),
      vb: stripZero(s.vibeBought),
      vc: stripZero(s.vibeCount),
      bi: stripZero(s.boostInv),
      st: [
        s.stats.taps || 0,
        s.stats.crits || 0,
        s.stats.bugsFixed || 0,
        s.stats.reviewsPassed || 0,
        s.stats.sev1Saved || 0,
        Math.floor(s.stats.playSeconds || 0),
        Math.round(s.stats.bestWpm || 0),
        s.stats.filesRun || 0,
        s.stats.pomodoroDone || 0,
        Math.round(s.stats.focusMinutes || 0),
        s.stats.cleanMerges || 0,
        s.stats.bestBugRush || 0
      ],
      ai: [
        a.name || 'Aria',
        a.outfit || 'cyan',
        a.affection || 10,
        a.nickname || '',
        Array.isArray(a.likes) ? a.likes : [],
        (a.autoShip ? 1 : 0) |
        (a.autoFixBug ? 2 : 0) |
        (a.autoUpgrade ? 4 : 0) |
        (a.autoVibe ? 8 : 0) |
        (a.autoVibePrompt ? 16 : 0) |
        (a.autoCoffee ? 32 : 0) |
        (a.autoRefactor ? 64 : 0) |
        (a.autoSev1 ? 128 : 0) |
        (a.autoAscend ? 256 : 0),
        Object.keys(a.accessories || {}),
        Object.keys(a.equipped || {}).filter(k => a.equipped[k])
      ],
      bt: s.bots ? [
        s.bots.aiLv || 0,
        s.bots.aiColor || 'cyan',
        s.bots.codeLv || 0,
        s.bots.codeAcc || 'none',
        s.bots.aiName || 'AI Hover-Bot',
        s.bots.aiChip || 'saas',
        s.bots.codeName || 'Code Bot',
        s.bots.codeChip || 'turbo',
        Math.round(s.bots.syncPct || 0),
        s.bots.aiMission || null,
        s.bots.codeMission || null
      ] : [0, 'cyan', 0, 'none', 'AI Hover-Bot', 'saas', 'Code Bot', 'turbo', 0, null, null],
      vk: s.stocks ? [
        s.stocks.holdings || {},
        Math.round(s.stocks.realizedProfit || 0),
        s.stocks.tradesCount || 0,
        s.stocks.dividendsEarned || 0,
        s.stocks.cryptoHoldings || {},
        s.stocks.bonds || { gov: 0, reit: 0, ai: 0 },
        Array.isArray(s.stocks.positions) ? s.stocks.positions : [],
        Array.isArray(s.stocks.vcDeals) ? s.stocks.vcDeals : [],
        s.stocks.ipoTicker || null,
        Math.floor(s.stocks.ariaFund || 0),
        s.stocks.ariaAutoTrade ? 1 : 0,
        s.stocks.ariaHoldings || {}
      ] : [{}, 0, 0, 0, {}, { gov: 0, reit: 0, ai: 0 }, [], [], null, 0, 0, {}],
      ax: [
        a.personality || 'caring',
        a.autoWardrobe === false ? 0 : 1,
        a.goldenHearts || 0,
        a.affSpent || 0,
        Object.keys(a.roomItems || {}),
        a.dailyWish || null,
        Array.isArray(a.memories) ? a.memories.slice(0, 12) : [],
        Array.isArray(a.reminders) ? a.reminders.filter(r => !r.fired).slice(0, 10) : [],
        a.wellnessOn === false ? 0 : 1,
        a.lastGoodnightDate || '',
        Math.round((a.voiceRate || 1.02) * 100) / 100,
        Math.round((a.voicePitch || 1.1) * 100) / 100
      ]
    };
  }

  function unpackState(p) {
    const arrToMap = (arr) => {
      const m = {};
      if (Array.isArray(arr)) arr.forEach(k => { m[k] = true; });
      return m;
    };
    const st = Array.isArray(p.st) ? p.st : [];
    const ai = Array.isArray(p.ai) ? p.ai : [];
    const bt = Array.isArray(p.bt) ? p.bt : [];
    const flags = ai[5] ?? 3;
    return {
      version: 2,
      playerName: p.n || 'Dev Tycoon',
      lang: p.lg || 'vi',
      theme: p.th || 'github-dark',
      codeLang: p.cl || 'javascript',
      typingMode: p.tm === 'real' ? 'real' : 'vibe',
      lines: Number(p.l) || 0,
      runLines: Number(p.rl) || 0,
      totalLines: Number(p.tl) || 0,
      commits: Number(p.c) || 0,
      coins: Number(p.g) || 0,
      streak: Number(p.sk) || 1,
      level: Number(p.lv) || 1,
      exp: Number(p.ex) || 0,
      ascension: Number(p.as) || 0,
      isFounder: !!p.fd,
      sprint: Number(p.sp) || 1,
      mergesCount: Number(p.mc) || 0,
      sprintContract: p.sc || 'balanced',
      shippedProducts: Array.isArray(p.pr) ? p.pr : [],
      activeUsers: Number(p.au2) || 0,
      techDebt: Number(p.td) || 0,
      unlockedStage: Number(p.us) || 0,
      showAllPanels: !!p.sa,
      respecUsedSprint: Number(p.ru) || 0,
      backlogShipped: Number(p.bs) || 0,
      ftueStep: Number(p.ft) || 0,
      hearts: p.h !== undefined ? Number(p.h) : 3,
      activePath: p.ap || 'frontend',
      completedLessons: arrToMap(p.ls),
      certificates: p.ce || {},
      milestoneIdx: Number(p.mi) || 0,
      milestoneAutoBonus: Number(p.ma) || 0,
      claimedMinors: arrToMap(p.cm),
      claimedStories: arrToMap(p.cs),
      achievements: arrToMap(p.ac),
      claimedCheckpoints: arrToMap(p.cc),
      tapLevels: p.tu || {},
      autoLevels: p.au || {},
      techLevels: p.tk || {},
      vibeBought: p.vb || {},
      vibeCount: p.vc || {},
      boostInv: p.bi || {},
      stats: {
        taps: st[0] || 0,
        crits: st[1] || 0,
        bugsFixed: st[2] || 0,
        reviewsPassed: st[3] || 0,
        sev1Saved: st[4] || 0,
        vibePrompts: 0,
        playSeconds: st[5] || 0,
        bestWpm: st[6] || 0,
        filesRun: st[7] || 0,
        pomodoroDone: st[8] || 0,
        focusMinutes: st[9] || 0,
        cleanMerges: st[10] || 0,
        bestBugRush: st[11] || 0,
        matchedLangs: arrToMap(p.ml)
      },
      assistant: {
        name: ai[0] || 'Aria',
        outfit: ai[1] || 'cyan',
        affection: ai[2] || 10,
        nickname: ai[3] || '',
        likes: Array.isArray(ai[4]) ? ai[4] : [],
        privateHistory: [],
        accessories: arrToMap(ai[6]),
        equipped: arrToMap(ai[7]),
        patCd: 0,
        rpsCd: 0,
        bobaBoostTimer: 0,
        voiceReply: false,
        autoShip: !!(flags & 1),
        autoFixBug: !!(flags & 2),
        autoUpgrade: !!(flags & 4),
        autoVibe: !!(flags & 8),
        autoVibePrompt: !!(flags & 16),
        autoCoffee: !!(flags & 32),
        autoRefactor: !!(flags & 64),
        autoSev1: !!(flags & 128),
        autoAscend: !!(flags & 256),
        coffeeCd: 0,
        coffeeBuffTimer: 0,
        coffeeBuffMult: 2,
        personality: (Array.isArray(p.ax) && p.ax[0]) || 'caring',
        autoWardrobe: (Array.isArray(p.ax) && p.ax[1] !== undefined) ? !!p.ax[1] : true,
        goldenHearts: (Array.isArray(p.ax) && Number(p.ax[2])) || 0,
        affSpent: (Array.isArray(p.ax) && Number(p.ax[3])) || 0,
        roomItems: (Array.isArray(p.ax) && arrToMap(p.ax[4])) || {},
        dailyWish: (Array.isArray(p.ax) && p.ax[5]) || null,
        memories: (Array.isArray(p.ax) && Array.isArray(p.ax[6])) ? p.ax[6] : [],
        reminders: (Array.isArray(p.ax) && Array.isArray(p.ax[7])) ? p.ax[7] : [],
        wellnessOn: (Array.isArray(p.ax) && p.ax[8] !== undefined) ? !!p.ax[8] : true,
        wellnessSec: 0,
        lastGoodnightDate: (Array.isArray(p.ax) && p.ax[9]) || '',
        voiceRate: (Array.isArray(p.ax) && Number(p.ax[10])) || 1.02,
        voicePitch: (Array.isArray(p.ax) && Number(p.ax[11])) || 1.1
      },
      bots: {
        aiLv: Number(bt[0]) || 0,
        aiColor: bt[1] || 'cyan',
        codeLv: Number(bt[2]) || 0,
        codeAcc: bt[3] || 'none',
        aiName: bt[4] || 'AI Hover-Bot',
        aiChip: bt[5] || 'saas',
        codeName: bt[6] || 'Code Bot',
        codeChip: bt[7] || 'turbo',
        syncPct: Number(bt[8]) || 0,
        overdriveTimer: 0,
        aiMission: (bt[9] && typeof bt[9] === 'object') ? bt[9] : null,
        codeMission: (bt[10] && typeof bt[10] === 'object') ? bt[10] : null
      },
      stocks: {
        holdings: (Array.isArray(p.vk) && p.vk[0] && typeof p.vk[0] === 'object') ? p.vk[0] : {},
        realizedProfit: (Array.isArray(p.vk) && Number(p.vk[1])) || 0,
        tradesCount: (Array.isArray(p.vk) && Number(p.vk[2])) || 0,
        dividendsEarned: (Array.isArray(p.vk) && Number(p.vk[3])) || 0,
        cryptoHoldings: (Array.isArray(p.vk) && p.vk[4] && typeof p.vk[4] === 'object') ? p.vk[4] : {},
        bonds: (Array.isArray(p.vk) && p.vk[5] && typeof p.vk[5] === 'object') ? p.vk[5] : { gov: 0, reit: 0, ai: 0 },
        positions: (Array.isArray(p.vk) && Array.isArray(p.vk[6])) ? p.vk[6] : [],
        vcDeals: (Array.isArray(p.vk) && Array.isArray(p.vk[7])) ? p.vk[7] : [],
        ipoTicker: (Array.isArray(p.vk) && p.vk[8] && typeof p.vk[8] === 'object') ? p.vk[8] : null,
        ariaFund: (Array.isArray(p.vk) && Number(p.vk[9])) || 0,
        ariaAutoTrade: !!(Array.isArray(p.vk) && p.vk[10]),
        ariaHoldings: (Array.isArray(p.vk) && p.vk[11] && typeof p.vk[11] === 'object') ? p.vk[11] : {},
        ariaLogs: []
      }
    };
  }

  // --- COMPRESSION (Deflate-Raw native stream) + SALTED STREAM CIPHER + 64-BIT INTEGRITY TAG ---
  function bytesToBase64Url(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToBytes(str) {
    let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  // 64-bit keyed integrity hash (two independent 32-bit FNV/xorshift accumulators)
  function computeTag8(salt, payload) {
    let h1 = 0x811c9dc5 ^ (salt[0] | (salt[1] << 8) | (salt[2] << 16) | (salt[3] << 24));
    let h2 = 0x9e3779b9 ^ (salt[3] | (salt[2] << 8) | (salt[1] << 16) | (salt[0] << 24));
    for (let i = 0; i < SECRET_PEPPER.length; i++) {
      const c = SECRET_PEPPER.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193);
      h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
    }
    for (let i = 0; i < payload.length; i++) {
      const b = payload[i];
      h1 = Math.imul(h1 ^ b, 0x01000193);
      h2 = Math.imul((h2 ^ (b + (i & 255))), 0xc2b2ae35);
      h2 = (h2 << 13) | (h2 >>> 19);
    }
    const tag = new Uint8Array(8);
    for (let i = 0; i < 4; i++) {
      tag[i] = (h1 >>> (i * 8)) & 255;
      tag[4 + i] = (h2 >>> (i * 8)) & 255;
    }
    return tag;
  }

  // Keystream XOR obfuscation derived from 4-byte random salt + secret pepper
  function xorStream(data, salt) {
    const out = new Uint8Array(data.length);
    let seed = (salt[0] | (salt[1] << 8) | (salt[2] << 16) | (salt[3] << 24)) ^ 0x5f3759df;
    for (let i = 0; i < SECRET_PEPPER.length; i++) {
      seed = Math.imul(seed ^ SECRET_PEPPER.charCodeAt(i), 0x27d4eb2d);
    }
    for (let i = 0; i < data.length; i++) {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      out[i] = data[i] ^ ((seed >>> ((i & 3) * 8)) & 255);
    }
    return out;
  }

  async function compressBytes(bytes) {
    if (typeof CompressionStream === 'undefined') return { flag: 0, data: bytes };
    try {
      const cs = new CompressionStream('deflate-raw');
      const writer = cs.writable.getWriter();
      writer.write(bytes);
      writer.close();
      const buf = await new Response(cs.readable).arrayBuffer();
      const comp = new Uint8Array(buf);
      return comp.length < bytes.length ? { flag: 1, data: comp } : { flag: 0, data: bytes };
    } catch (e) {
      return { flag: 0, data: bytes };
    }
  }

  async function decompressBytes(bytes, flag) {
    if (flag === 0) return bytes;
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const buf = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(buf);
  }

  async function exportCompact() {
    save();
    const packed = packState(window.VibeCode.State.data);
    const rawBytes = new TextEncoder().encode(JSON.stringify(packed));
    const { flag, data } = await compressBytes(rawBytes);

    // Random 4-byte salt (unique ciphertext every export!)
    const salt = new Uint8Array(4);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(salt);
    } else {
      for (let i = 0; i < 4; i++) salt[i] = Math.floor(Math.random() * 256);
    }

    const plainFrame = new Uint8Array(1 + data.length);
    plainFrame[0] = flag;
    plainFrame.set(data, 1);

    const cipher = xorStream(plainFrame, salt);
    const tag = computeTag8(salt, cipher);

    // Wire format: [4-byte salt][8-byte integrity tag][ciphertext]
    const packet = new Uint8Array(4 + 8 + cipher.length);
    packet.set(salt, 0);
    packet.set(tag, 4);
    packet.set(cipher, 12);
    return 'VC2-' + bytesToBase64Url(packet);
  }

  async function importCompact(code) {
    try {
      const trimmed = (code || '').trim();
      if (!trimmed) return { ok: false, reason: 'empty' };

      // New secure compact format: VC2-...
      if (trimmed.startsWith('VC2-')) {
        const packet = base64UrlToBytes(trimmed.slice(4));
        if (packet.length < 14) return { ok: false, reason: 'corrupt' };
        const salt = packet.slice(0, 4);
        const tag = packet.slice(4, 12);
        const cipher = packet.slice(12);
        const expected = computeTag8(salt, cipher);
        for (let i = 0; i < 8; i++) {
          if (tag[i] !== expected[i]) return { ok: false, reason: 'tampered' };
        }
        const plainFrame = xorStream(cipher, salt);
        const flag = plainFrame[0];
        const rawBytes = await decompressBytes(plainFrame.slice(1), flag);
        const packed = JSON.parse(new TextDecoder().decode(rawBytes));
        if (!packed || packed.v !== 2) return { ok: false, reason: 'corrupt' };

        const restored = unpackState(packed);
        window.VibeCode.State.reset();
        mergeDeep(window.VibeCode.State.data, restored);
        window.VibeCode.Economy.ensureBacklog();
        save();
        return { ok: true };
      }

      // Backward compatibility for legacy v1 Base64 saves
      const json = decodeURIComponent(escape(atob(trimmed)));
      const parsed = JSON.parse(json);
      if (typeof parsed.lines !== 'number' || typeof parsed.sprint !== 'number') {
        return { ok: false, reason: 'corrupt' };
      }
      window.VibeCode.State.reset();
      mergeDeep(window.VibeCode.State.data, parsed);
      save();
      return { ok: true };
    } catch (e) {
      return { ok: false, reason: 'corrupt' };
    }
  }

  const CUSTOM_CODE_KEY = 'vibecode_custom_snippet_v1';

  function getCustomSnippet() {
    try {
      return localStorage.getItem(CUSTOM_CODE_KEY) || '';
    } catch (e) { return ''; }
  }

  function saveCustomSnippet(text) {
    try {
      localStorage.setItem(CUSTOM_CODE_KEY, String(text || '').slice(0, 3200));
    } catch (e) {}
  }

  function wipe() {
    try { localStorage.removeItem(KEY); } catch (e) {}
    window.VibeCode.State.reset();
    save();
  }

  return {
    save,
    load,
    exportCompact,
    importCompact,
    exportBase64: exportCompact,
    importBase64: importCompact,
    getCustomSnippet,
    saveCustomSnippet,
    wipe
  };
})();
