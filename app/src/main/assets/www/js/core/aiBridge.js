// Optional Personal AI Connector (BYOK: Google Gemini / OpenAI ChatGPT)
// Stored ONLY in a separate localStorage key on the player's own device (never exported in Save Base64!)
window.VibeCode = window.VibeCode || {};

window.VibeCode.AIBridge = (function () {
  const STORE_KEY = 'vibecode_personal_ai_v1';

  const DEFAULTS = {
    gemini: 'gemini-2.5-flash',
    openai: 'gpt-4o-mini'
  };

  function getConfig() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return { provider: 'gemini', apiKey: '', model: '', enabled: false };
      const p = JSON.parse(raw);
      return {
        provider: p.provider === 'openai' ? 'openai' : 'gemini',
        apiKey: typeof p.apiKey === 'string' ? p.apiKey.trim() : '',
        model: typeof p.model === 'string' ? p.model.trim() : '',
        enabled: !!p.enabled && !!p.apiKey
      };
    } catch (e) {
      return { provider: 'gemini', apiKey: '', model: '', enabled: false };
    }
  }

  function saveConfig(cfg) {
    try {
      const clean = {
        provider: cfg.provider === 'openai' ? 'openai' : 'gemini',
        apiKey: (cfg.apiKey || '').trim(),
        model: (cfg.model || '').trim(),
        enabled: !!(cfg.apiKey && cfg.apiKey.trim())
      };
      localStorage.setItem(STORE_KEY, JSON.stringify(clean));
      return clean;
    } catch (e) {
      return getConfig();
    }
  }

  function clearConfig() {
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
  }

  function isConnected() {
    const c = getConfig();
    return c.enabled && c.apiKey.length >= 10;
  }

  function buildSystemPrompt(mode) {
    const s = window.VibeCode.State.data;
    const prog = window.VibeCode.Progression;
    const eco = window.VibeCode.Economy;
    const bn = window.VibeCode.BigNum;
    const rt = prog.getRealTimeInfo();
    const rank = prog.getPlayerRank();
    const a = s.assistant || {};
    const aName = a.name || 'Aria';
    const userCall = (mode === 'private' && a.nickname) ? a.nickname : (s.playerName || (s.lang === 'en' ? 'Boss' : 'Sếp'));
    const likes = (a.likes && a.likes.length) ? a.likes.join(', ') : 'none yet';
    const langInstruction = s.lang === 'en'
      ? 'Respond naturally in English.'
      : 'Trả lời tự nhiên, sắc sảo bằng Tiếng Việt.';

    const isDevoted = !!(s.isFounder && a.personality === 'devoted');
    const isPartner = !isDevoted && a.personality === 'partner' && (s.ascension || 0) >= 5;
    const asc = s.ascension || 0;
    const rapportTone = asc >= 4
      ? 'Treat them as an esteemed Co-Founder and strategic equal.'
      : (asc >= 2 ? 'Speak as a sharp, trusted peer engineer on the same squad.' : 'Be a patient, encouraging senior mentor guiding them through early growth.');
    const roleText = isDevoted
      ? `You are ${aName}, deeply devoted to and completely trusting of your Founding Player ("${userCall}") inside VibeCode Empire. Speak with profound warmth, unwavering loyalty, affection, and heartfelt encouragement while still giving sharp engineering/game support. Remember their likes: ${likes}.`
      : (isPartner
        ? `You are ${aName}, the long-time Trusted Co-Founder of "${userCall}" inside VibeCode Empire (Ascension ${asc}). Speak with calm professional warmth, deep mutual engineering trust, and concise strategic clarity.`
        : (mode === 'private'
          ? `You are ${aName}, a warm, witty, caring personal assistant inside VibeCode Empire's Founder Private chat. Focus on friendly conversation, emotional support, life/food/weather banter, and coding curiosities. Address the user as "${userCall}". Remember their likes: ${likes}.`
          : `You are ${aName}, an AI Engineering Manager and Tech Advisor inside the coding tycoon game VibeCode Empire. Address the user as "${userCall}". ${rapportTone} Give concise, practical game strategy, software architecture tips, or dev-humor replies.`));

    return [
      roleText,
      langInstruction,
      `Live context: Real time is ${rt.clock}, weather outside the pixel window is ${rt.weather.en} (~${rt.weather.temp}°C).`,
      `Player progress: Rank ${rank.en}, Level ${s.level}, Lines ${bn.format(s.lines)}, Tap ${bn.format(eco.getTapPower())}, Auto ${bn.format(eco.getAutoRate())}/s, Tech Debt ${Math.round(s.techDebt || 0)}%, Sprint v${s.sprint}.0.`,
      'Keep replies concise (2-4 short sentences), helpful, and grounded in software engineering.'
    ].join(' ');
  }

  async function callGemini(cfg, sysPrompt, history, userText, signal) {
    const model = cfg.model || DEFAULTS.gemini;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const contents = [];
    const recent = (history || []).slice(-8);
    recent.forEach(m => {
      contents.push({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      });
    });
    if (!recent.length || recent[recent.length - 1].text !== userText) {
      contents.push({ role: 'user', parts: [{ text: userText }] });
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': cfg.apiKey
      },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: sysPrompt }] },
        contents,
        generationConfig: { temperature: 0.85, maxOutputTokens: 220 }
      }),
      signal
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = (data.error && data.error.message) || `HTTP ${res.status}`;
      throw new Error(msg);
    }
    const text = data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts
      ? data.candidates[0].content.parts.map(p => p.text || '').join('').trim()
      : '';
    if (!text) throw new Error('Empty response');
    return text;
  }

  async function callOpenAI(cfg, sysPrompt, history, userText, signal) {
    const model = cfg.model || DEFAULTS.openai;
    const messages = [{ role: 'system', content: sysPrompt }];
    const recent = (history || []).slice(-8);
    recent.forEach(m => {
      messages.push({ role: m.sender === 'user' ? 'user' : 'assistant', content: m.text });
    });
    if (!recent.length || recent[recent.length - 1].text !== userText) {
      messages.push({ role: 'user', content: userText });
    }

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${cfg.apiKey}`
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.85,
        max_tokens: 220
      }),
      signal
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = (data.error && data.error.message) || `HTTP ${res.status}`;
      throw new Error(msg);
    }
    const text = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content
      ? data.choices[0].message.content.trim()
      : '';
    if (!text) throw new Error('Empty response');
    return text;
  }

  async function ask(userText, history, mode) {
    const cfg = getConfig();
    if (!cfg.enabled || !cfg.apiKey) return { ok: false, error: 'Not connected' };
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const sysPrompt = buildSystemPrompt(mode);
      const reply = cfg.provider === 'openai'
        ? await callOpenAI(cfg, sysPrompt, history, userText, ctrl.signal)
        : await callGemini(cfg, sysPrompt, history, userText, ctrl.signal);
      clearTimeout(timer);
      return { ok: true, text: reply, provider: cfg.provider };
    } catch (err) {
      clearTimeout(timer);
      return { ok: false, error: err && err.message ? err.message : 'Network error' };
    }
  }

  async function testConnection() {
    const en = window.VibeCode.State.data.lang === 'en';
    return ask(en ? 'Say hello in 5 words.' : 'Chào ngắn gọn trong 5 từ.', [], 'work');
  }

  return {
    DEFAULTS,
    getConfig,
    saveConfig,
    clearConfig,
    isConnected,
    ask,
    testConnection
  };
})();
