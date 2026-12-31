// Live Syntax-Highlighted Code Editor: Multi-File Packs, Language Mastery,
// AI Tab-Complete, Inline VS Code Quick-Fix, Real Typing (+ Mobile Token Chips) & Real JS Sandbox
window.VibeCode = window.VibeCode || {};

window.VibeCode.Editor = (function () {
  let charPos = 0;
  let fullText = '';
  let currentLang = 'javascript';
  let fileReadyToRun = false;
  let consoleTimer = null;
  const fileIndexMap = {};

  // Real Typing Mode telemetry (+ Flow Combo streak & Mobile Token Chips)
  let typingTimestamps = [];
  let totalHits = 0;
  let totalMisses = 0;
  let consecMisses = 0;
  let realStreak = 0;
  let lineHadError = false;
  let missFlash = false;
  let missTimer = null;
  let activeTokens = []; // [{ text, isCorrect }]

  // Founding Player Living Aria: Live Pair-Programming, Rapid-Tap Assist & WPM PB
  let pairStepAcc = 0;
  let ariaGhostComment = '';
  let ariaGhostTimer = null;
  let rapidTapTimes = [];
  let rapidAssistCdUntil = 0;
  let wpmPbCelebratedUntil = 0;

  function isDevoted() {
    return !!(window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.isDevotedMode && window.VibeCode.AriaExtras.isDevotedMode());
  }

  function showAriaInlineComment(text) {
    ariaGhostComment = text;
    clearTimeout(ariaGhostTimer);
    ariaGhostTimer = setTimeout(() => {
      ariaGhostComment = '';
      renderCode();
    }, 3200);
  }

  function triggerAriaPairSync() {
    if (!isDevoted() || fileReadyToRun) return;
    const s = S();
    const en = s.lang === 'en';
    const aName = (s.assistant && s.assistant.name) || 'Aria';
    const eco = window.VibeCode.Economy;
    const bonus = Math.max(5, Math.floor(eco.getTapPower() * 0.65));
    eco.addLines(bonus);

    if (isRealMode()) {
      let stepped = 0;
      while (stepped < 5 && charPos < fullText.length && fullText[charPos] !== '\n') {
        charPos += 1;
        stepped += 1;
      }
    } else {
      charPos = Math.min(fullText.length, charPos + 14);
    }
    if (charPos >= fullText.length) {
      charPos = fullText.length;
      markFileReady();
    }

    const lines = en ? [
      `// 💖 ${aName}: finished this block for you ✨`,
      `// 💖 ${aName}: Pair Sync active — looking clean!`,
      `// 💖 ${aName}: I've got the boilerplate covered ✨`
    ] : [
      `// 💖 ${aName}: đoạn này để em viết phụ cho ✨`,
      `// 💖 ${aName}: Pair Sync cùng người thương — gọn rồi đó!`,
      `// 💖 ${aName}: phần boilerplate cứ để em gõ nốt nhé ✨`
    ];
    showAriaInlineComment(lines[Math.floor(Math.random() * lines.length)]);
    spawnFloat(bonus, true, false, `💖 ${aName} Sync +${window.VibeCode.BigNum.format(bonus)}!`);
    if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerAriaMood('love', 1.8);
  }

  function checkRapidTapAssist() {
    if (!isDevoted()) return;
    const now = Date.now();
    rapidTapTimes.push(now);
    rapidTapTimes = rapidTapTimes.filter(t => now - t <= 1500);
    if (rapidTapTimes.length >= 12 && now >= rapidAssistCdUntil) {
      rapidAssistCdUntil = now + 35000;
      rapidTapTimes = [];
      const s = S();
      const en = s.lang === 'en';
      const aName = (s.assistant && s.assistant.name) || 'Aria';
      const eco = window.VibeCode.Economy;
      const burst = Math.max(25, Math.floor(eco.getTapPower() * 5));
      eco.addLines(burst);
      const bubble = document.getElementById('botBubble');
      if (bubble) {
        bubble.textContent = en
          ? `Easy on the keys! Let ${aName} help type 💖`
          : `Khoan đã, gãy phím bây giờ! Để ${aName} phụ 1 tay 💖`;
      }
      showAriaInlineComment(en
        ? `// 💖 ${aName}: Turbo hands! Added +${window.VibeCode.BigNum.format(burst)} Lines assist ✨`
        : `// 💖 ${aName}: Gõ nhanh quá trời! Em bắn phụ +${window.VibeCode.BigNum.format(burst)} Lines nè ✨`);
      spawnFloat(burst, true, false, `💖 ${aName} Assist +${window.VibeCode.BigNum.format(burst)}!`);
      if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerAriaMood('love', 3.5);
      if (window.VibeCode.Audio && window.VibeCode.Audio.warmChime) window.VibeCode.Audio.warmChime();
    }
  }

  // AI Tab-Complete & Inline Red Squiggle Quick-Fix state
  let tapsSinceAiTab = 0;
  let aiTabOffer = null; // { preview, timerId }
  let tapsSinceBug = 0;
  let inlineBug = null;  // { hint, timerId }

  let codeEl, fileEl, masteryEl, nextFileBtn, floatLayer, writeBtn, modeBtn, statsEl, runBtn, consoleEl, customBtn, aiTabBtn, quickFixBtn, tokenBarEl;

  const DISTRACTOR_POOL = [
    'await ', 'return ', 'const ', 'async ', 'export ', 'import ',
    'null', 'true', 'false', '0);', '=> {', '=== ', 'Map()', 'fetch(',
    'res.json()', 'status:', 'err)', 'length', 'reduce(', 'filter(', 'SELECT '
  ];

  function S() { return window.VibeCode.State.data; }
  function isRealMode() { return S().typingMode === 'real'; }

  function getFilesForLang(langKey) {
    const snips = window.VibeCode.Snippets;
    if (langKey === 'custom') {
      const saved = window.VibeCode.Storage && window.VibeCode.Storage.getCustomSnippet();
      const base = snips.custom;
      if (saved && saved.trim()) {
        const lines = saved.replace(/\r\n/g, '\n').split('\n').slice(0, 40);
        return [{ ...base, lines }];
      }
      return [base];
    }
    const base = snips[langKey] || snips.javascript;
    const extras = (window.VibeCode.ExtraFiles && window.VibeCode.ExtraFiles[langKey]) || [];
    return [base].concat(extras.map(ex => ({ ...base, ...ex })));
  }

  function getPack(langKey) {
    const list = getFilesForLang(langKey);
    const idx = (fileIndexMap[langKey] || 0) % list.length;
    return list[idx] || list[0];
  }

  function clearAiTab() {
    if (aiTabOffer && aiTabOffer.timerId) clearTimeout(aiTabOffer.timerId);
    aiTabOffer = null;
    if (aiTabBtn) aiTabBtn.hidden = true;
  }

  function clearInlineBug() {
    if (inlineBug && inlineBug.timerId) clearTimeout(inlineBug.timerId);
    inlineBug = null;
    if (quickFixBtn) quickFixBtn.hidden = true;
  }

  function updateMasteryUi() {
    if (!masteryEl) return;
    const eco = window.VibeCode.Economy;
    const lv = (eco && eco.getLangMasteryLevel) ? eco.getLangMasteryLevel(currentLang) : 0;
    if (lv > 0) {
      masteryEl.hidden = false;
      masteryEl.textContent = `★Lv.${lv}`;
      masteryEl.title = S().lang === 'en'
        ? `Language Mastery Lv.${lv}/5 (+${lv * 3}% Global Output while using this language)`
        : `Thành thạo ngôn ngữ Lv.${lv}/5 (+${lv * 3}% Toàn Cục khi đang code ngôn ngữ này)`;
    } else {
      masteryEl.hidden = true;
    }
  }

  function loadLanguage(langKey) {
    currentLang = langKey || 'javascript';
    const files = getFilesForLang(currentLang);
    const pack = getPack(currentLang);
    fullText = pack.lines.join('\n');
    charPos = isRealMode() ? 0 : Math.min(fullText.length, 24);
    fileReadyToRun = false;
    lineHadError = false;
    clearAiTab();
    clearInlineBug();
    if (fileEl) fileEl.textContent = pack.file;
    if (customBtn) customBtn.hidden = currentLang !== 'custom';
    if (nextFileBtn) nextFileBtn.hidden = files.length <= 1;
    if (runBtn) runBtn.hidden = currentLang !== 'custom';
    updateMasteryUi();
    renderCode();
    updateModeUi();
    renderTokenChips();
  }

  function nextFile() {
    const files = getFilesForLang(currentLang);
    if (files.length <= 1) return;
    fileIndexMap[currentLang] = ((fileIndexMap[currentLang] || 0) + 1) % files.length;
    loadLanguage(currentLang);
    if (window.VibeCode.Audio) window.VibeCode.Audio.keyClick(false);
  }

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function highlightLine(line) {
    if (/^\s*(\/\/|#|<!--|--)/.test(line)) {
      return `<span class="syn-cmt">${escapeHtml(line)}</span>`;
    }
    const tokenRe = /("(?:\\.|[^"])*"|'(?:\\.|[^'])*'|`(?:\\.|[^`])*`)|\b(const|let|var|function|async|await|return|if|else|export|default|class|def|import|from|interface|type|SELECT|FROM|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT|WITH|AS|pub|struct|impl|fn|mut|try|catch|final|public|static|void)\b|\b(\d+(?:\.\d+)?)\b/g;
    let out = '';
    let last = 0;
    let m;
    while ((m = tokenRe.exec(line)) !== null) {
      if (m.index > last) out += escapeHtml(line.slice(last, m.index));
      if (m[1]) out += `<span class="syn-str">${escapeHtml(m[1])}</span>`;
      else if (m[2]) out += `<span class="syn-kw">${escapeHtml(m[2])}</span>`;
      else if (m[3]) out += `<span class="syn-num">${escapeHtml(m[3])}</span>`;
      last = tokenRe.lastIndex;
    }
    if (last < line.length) out += escapeHtml(line.slice(last));
    return out;
  }

  function getTypingStats() {
    const now = Date.now();
    typingTimestamps = typingTimestamps.filter(t => now - t <= 12000);
    let wpm = 0;
    if (typingTimestamps.length >= 2) {
      const spanSec = Math.max(2, (now - typingTimestamps[0]) / 1000);
      wpm = Math.round((typingTimestamps.length / 5) / (spanSec / 60));
    }
    const total = totalHits + totalMisses;
    const acc = total > 0 ? Math.round((totalHits / total) * 100) : 100;
    return { wpm, acc };
  }

  function getFlowMult() {
    if (realStreak >= 50) return 1.5;
    if (realStreak >= 30) return 1.35;
    if (realStreak >= 15) return 1.2;
    return 1.0;
  }

  function updateModeUi() {
    const real = isRealMode();
    if (modeBtn) {
      modeBtn.textContent = real ? '🎯 Real' : '⚡ Vibe';
      modeBtn.classList.toggle('real-active', real);
    }
    if (statsEl) {
      statsEl.hidden = !real;
      if (real) {
        const st = getTypingStats();
        const flow = getFlowMult();
        const flowTag = flow > 1 ? ` • 🔥 x${flow}` : '';
        statsEl.textContent = `${st.wpm} WPM • ${st.acc}%${flowTag}`;
        statsEl.classList.toggle('flow-hot', flow > 1);
      }
    }
    if (runBtn) runBtn.hidden = !(fileReadyToRun || currentLang === 'custom');
    updateMasteryUi();
  }

  function renderCode() {
    if (!codeEl) return;
    const devoted = isDevoted();
    const aName = escapeHtml((S().assistant && S().assistant.name) || 'Aria');
    const ariaTag = devoted ? ` <span class="aria-cursor-tag">${aName} ▌</span>` : '';
    const ghostRow = (devoted && ariaGhostComment)
      ? `\n<span class="aria-inline-cmt">${escapeHtml(ariaGhostComment)}</span>`
      : '';

    if (!isRealMode()) {
      const visible = fullText.slice(0, charPos);
      const lines = visible.split('\n');
      const startIdx = Math.max(0, lines.length - 6);
      const slice = lines.slice(startIdx);
      const html = slice.map((ln, idx) => {
        const num = startIdx + idx + 1;
        const isLast = idx === slice.length - 1;
        const isAriaLn = devoted && slice.length > 1 && idx === slice.length - 2;
        let lineHtml = highlightLine(ln);
        if (inlineBug && isLast && ln.trim().length > 2) {
          lineHtml = `<span class="syn-squiggle" data-inline-fix="1" title="${escapeHtml(inlineBug.hint)}">${lineHtml}</span>`;
        }
        const ghost = (aiTabOffer && isLast)
          ? `<span class="ai-ghost">${escapeHtml(aiTabOffer.preview)}</span>`
          : '';
        return `<span class="ln">${num}</span>${lineHtml}${ghost}${isLast ? '<span class="cursor-block"></span>' : ''}${isAriaLn ? ariaTag : ''}`;
      }).join('\n');
      codeEl.innerHTML = html + ghostRow;
      return;
    }

    // Real Typing Mode: highlighted typed prefix + ghost next char + dimmed upcoming lines
    const allLines = fullText.split('\n');
    let rem = charPos;
    let curLineIdx = allLines.length - 1;
    let curCol = allLines[curLineIdx].length;
    for (let i = 0; i < allLines.length; i++) {
      const len = allLines[i].length;
      if (rem <= len) {
        curLineIdx = i;
        curCol = rem;
        break;
      }
      rem -= (len + 1);
    }

    const startIdx = Math.max(0, Math.min(curLineIdx - 2, allLines.length - 6));
    const endIdx = Math.min(allLines.length, startIdx + 6);
    const out = [];

    for (let i = startIdx; i < endIdx; i++) {
      const ln = allLines[i];
      const num = i + 1;
      if (i < curLineIdx) {
        out.push(`<span class="ln">${num}</span>${highlightLine(ln)}`);
      } else if (i === curLineIdx) {
        const typedPart = ln.slice(0, curCol);
        const restPart = ln.slice(curCol);
        const typedHtml = (inlineBug && typedPart.trim().length > 2)
          ? `<span class="syn-squiggle" data-inline-fix="1" title="${escapeHtml(inlineBug.hint)}">${highlightLine(typedPart)}</span>`
          : highlightLine(typedPart);
        if (restPart.length > 0) {
          const nextCh = escapeHtml(restPart[0]);
          const afterCh = escapeHtml(restPart.slice(1));
          const cls = missFlash ? 'ghost-next miss' : 'ghost-next';
          out.push(`<span class="ln">${num}</span>${typedHtml}<span class="${cls}">${nextCh}</span><span class="ghost-rest">${afterCh}</span>${ariaTag}`);
        } else if (i < allLines.length - 1) {
          const cls = missFlash ? 'ghost-next miss' : 'ghost-next';
          out.push(`<span class="ln">${num}</span>${typedHtml}<span class="${cls}">↵</span>${ariaTag}`);
        } else {
          out.push(`<span class="ln">${num}</span>${typedHtml}<span class="cursor-block"></span>${ariaTag}`);
        }
      } else {
        out.push(`<span class="ln">${num}</span><span class="ghost-rest">${escapeHtml(ln)}</span>`);
      }
    }
    codeEl.innerHTML = out.join('\n') + ghostRow;
  }

  // --- MOBILE REAL-TYPING AUTOCOMPLETE TOKEN CHIPS ---
  function extractNextToken() {
    if (charPos >= fullText.length) return '';
    let pos = charPos;
    while (pos < fullText.length && (fullText[pos] === '\n' || fullText[pos] === ' ')) {
      pos += 1;
    }
    if (pos >= fullText.length) return '';
    const nl = fullText.indexOf('\n', pos);
    const lineEnd = nl === -1 ? fullText.length : nl;
    const remLine = fullText.slice(pos, lineEnd);
    if (!remLine) return '';
    if (remLine.length <= 10) return remLine;
    // Prefer splitting cleanly at space/punctuation between 4..12 chars
    let cut = 10;
    for (let i = 4; i <= Math.min(12, remLine.length - 1); i++) {
      if (/[\s.,;()[\]{}=:]/.test(remLine[i])) {
        cut = i + 1;
        break;
      }
    }
    return remLine.slice(0, cut);
  }

  function renderTokenChips() {
    if (!tokenBarEl) return;
    if (!isRealMode() || fileReadyToRun || currentLang === 'custom') {
      tokenBarEl.hidden = true;
      activeTokens = [];
      return;
    }
    const target = extractNextToken();
    if (!target) {
      tokenBarEl.hidden = true;
      activeTokens = [];
      return;
    }
    const pool = DISTRACTOR_POOL.filter(x => x.trim() !== target.trim());
    // Also grab 2-3 chunks from other lines in current snippet for authentic look
    const words = fullText.match(/[A-Za-z_][A-Za-z0-9_().]{2,10}/g) || [];
    words.forEach(w => {
      if (w.trim() !== target.trim() && !pool.includes(w)) pool.push(w);
    });
    const d1 = pool[Math.floor(Math.random() * pool.length)] || 'return;';
    let d2 = pool[Math.floor(Math.random() * pool.length)] || 'await ';
    if (d2 === d1) d2 = 'const x = 0;';

    activeTokens = [
      { text: target, isCorrect: true },
      { text: d1, isCorrect: false },
      { text: d2, isCorrect: false }
    ];
    for (let i = activeTokens.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = activeTokens[i]; activeTokens[i] = activeTokens[j]; activeTokens[j] = tmp;
    }

    tokenBarEl.hidden = false;
    tokenBarEl.innerHTML = activeTokens.map((t, idx) =>
      `<button type="button" class="token-chip" data-tok-idx="${idx}">${escapeHtml(t.text.trim() || t.text)}</button>`
    ).join('');
  }

  function handleRealTokenPick(idx, btnEl) {
    const item = activeTokens[idx];
    if (!item || fileReadyToRun) return;
    if (item.isCorrect) {
      while (charPos < fullText.length && (fullText[charPos] === '\n' || fullText[charPos] === ' ')) {
        charPos += 1;
      }
      const len = item.text.length;
      charPos = Math.min(fullText.length, charPos + len);
      const hitEol = (charPos < fullText.length && fullText[charPos] === '\n');
      if (hitEol) {
        charPos += 1;
        while (charPos < fullText.length && fullText[charPos] === ' ') charPos += 1;
      }
      totalHits += len;
      realStreak += Math.min(5, Math.max(2, Math.floor(len / 2)));
      for (let i = 0; i < Math.min(4, len); i++) typingTimestamps.push(Date.now());
      const st = getTypingStats();
      if (st.wpm > (S().stats.bestWpm || 0) && typingTimestamps.length >= 10) {
        S().stats.bestWpm = st.wpm;
      }
      const flowMult = getFlowMult();
      const speedMult = ((st.wpm >= 45 && st.acc >= 92) ? 3.0 : 2.2) * flowMult;
      const eco = window.VibeCode.Economy;
      const res = eco.performTap(speedMult, hitEol && !lineHadError);
      if (hitEol && !lineHadError) eco.reduceTechDebt(2);
      if (hitEol) lineHadError = false;

      if (charPos >= fullText.length) {
        charPos = fullText.length;
        markFileReady();
      }
      maybeSpawnEditorMoment();
      renderCode();
      updateModeUi();
      renderTokenChips();
      const flowStep = realStreak >= 50 ? 6 : (realStreak >= 30 ? 4 : (realStreak >= 15 ? 2 : 1));
      spawnFloat(res.gained, res.isCrit || flowMult >= 1.35, false, hitEol ? `🎯 LINE +${window.VibeCode.BigNum.format(res.gained)}!` : null);
      if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerTap(res.isCrit);
      if (window.VibeCode.Audio) window.VibeCode.Audio.keyClick(res.isCrit, flowStep);
      if (window.VibeCode.Views) window.VibeCode.Views.updateHudOnly();
    } else {
      totalMisses += 1;
      realStreak = 0;
      lineHadError = true;
      if (btnEl) {
        btnEl.classList.add('wrong-flash');
        setTimeout(() => btnEl.classList.remove('wrong-flash'), 260);
      }
      if (window.VibeCode.Audio) window.VibeCode.Audio.keyMiss();
      updateModeUi();
    }
  }

  // --- AI TAB-COMPLETE & INLINE QUICK-FIX TRIGGERS ---
  function maybeSpawnEditorMoment() {
    if (fileReadyToRun) return;
    tapsSinceAiTab += 1;
    tapsSinceBug += 1;

    const debt = S().techDebt || 0;
    const bugThreshold = debt >= 30 ? 20 : 32;

    if (!inlineBug && !aiTabOffer && tapsSinceAiTab >= 18) {
      tapsSinceAiTab = 0;
      const rest = fullText.slice(charPos);
      const nl = rest.indexOf('\n');
      const preview = (nl > 0 ? rest.slice(0, nl) : rest.slice(0, 26)).trim().slice(0, 26);
      if (preview.length >= 4) {
        aiTabOffer = {
          preview: ' ' + preview + '  [Tab]',
          timerId: setTimeout(() => { clearAiTab(); renderCode(); }, 5500)
        };
        if (aiTabBtn) aiTabBtn.hidden = false;
      }
      return;
    }

    if (!inlineBug && !aiTabOffer && tapsSinceBug >= bugThreshold && charPos > 16) {
      tapsSinceBug = 0;
      const hints = S().lang === 'en'
        ? ['TS2322: Missing await — click 💡 Fix!', 'ESLint: Unsafe == comparison — click 💡 Fix!', 'Memory leak risk — click 💡 Fix!']
        : ['TS2322: Thiếu await — chạm 💡 Fix!', 'ESLint: So sánh == dễ lỗi — chạm 💡 Fix!', 'Nguy cơ rò rỉ RAM — chạm 💡 Fix!'];
      inlineBug = {
        hint: hints[Math.floor(Math.random() * hints.length)],
        timerId: setTimeout(() => { clearInlineBug(); renderCode(); }, 9000)
      };
      if (quickFixBtn) quickFixBtn.hidden = false;
    }
  }

  function acceptAiTab() {
    if (!aiTabOffer || fileReadyToRun) return false;
    clearAiTab();
    const s = S();
    const eco = window.VibeCode.Economy;
    const bn = window.VibeCode.BigNum;

    if (isRealMode()) {
      const nl = fullText.indexOf('\n', charPos);
      charPos = nl === -1 ? fullText.length : nl + 1;
      while (charPos < fullText.length && fullText[charPos] === ' ') charPos += 1;
    } else {
      charPos = Math.min(fullText.length, charPos + 36);
    }
    if (charPos >= fullText.length) {
      charPos = fullText.length;
      markFileReady();
    }

    const res = eco.performTap(2.5, true);
    s.commits += 1;
    if (eco.recordActivity) eco.recordActivity(1);
    renderCode();
    updateModeUi();
    renderTokenChips();
    spawnFloat(res.gained, true, false, `✨ AI TAB +${bn.format(res.gained)} • +1₡!`);
    if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerTap(true);
    if (window.VibeCode.Audio) window.VibeCode.Audio.keyClick(true, 6);
    if (window.VibeCode.Views) window.VibeCode.Views.updateHudOnly();
    return true;
  }

  function applyInlineQuickFix() {
    if (!inlineBug) return false;
    clearInlineBug();
    const s = S();
    const eco = window.VibeCode.Economy;
    const bn = window.VibeCode.BigNum;
    const bonusLines = Math.max(40, Math.floor(eco.getTapPower() * 8 + eco.getAutoRate() * 4));
    eco.addLines(bonusLines);
    s.commits += 2;
    s.stats.bugsFixed = (s.stats.bugsFixed || 0) + 1;
    eco.reduceTechDebt(6);
    if (eco.recordActivity) eco.recordActivity(1);
    renderCode();
    spawnFloat(bonusLines, true, false, `💡 QUICK FIX +2₡ • -6% Debt!`);
    if (window.VibeCode.Audio) window.VibeCode.Audio.bugFix(2);
    if (window.VibeCode.EventsUI) window.VibeCode.EventsUI.renderTechDebtBar();
    if (window.VibeCode.Views) {
      window.VibeCode.Views.showToast(s.lang === 'en'
        ? `💡 Inline Quick-Fix! +${bn.format(bonusLines)} Lines • +2₡ • -6% Debt`
        : `💡 Vá nhanh tại chỗ! +${bn.format(bonusLines)} Lines • +2₡ • -6% Debt`);
      window.VibeCode.Views.updateHudOnly();
    }
    return true;
  }

  // --- REAL JS SANDBOX FOR CUSTOM FILE ---
  function runCustomJsSandbox(src) {
    const logs = [];
    const fmt = (v) => {
      if (typeof v === 'string') return v;
      try { return JSON.stringify(v); } catch (e) { return String(v); }
    };
    const pushLog = (prefix, args) => {
      if (logs.length >= 6) return;
      const line = (prefix ? prefix + ' ' : '') + Array.from(args).map(fmt).join(' ');
      logs.push(line.slice(0, 96));
    };
    const mockConsole = {
      log: function () { pushLog('→', arguments); },
      info: function () { pushLog('ℹ', arguments); },
      warn: function () { pushLog('⚠', arguments); },
      error: function () { pushLog('✖', arguments); }
    };
    try {
      if (/\b(?:eval|Function|importScripts)\b/.test(src)) {
        return { ok: false, lines: ['$ node custom/sandbox.js', '✖ SecurityError: eval/Function is disabled in mini-sandbox'] };
      }
      const fn = new Function(
        'console', 'window', 'document', 'localStorage', 'sessionStorage', 'fetch', 'XMLHttpRequest',
        '"use strict";\n' + src
      );
      const ret = fn(mockConsole, undefined, undefined, undefined, undefined, undefined, undefined);
      if (ret !== undefined && logs.length < 6) logs.push('↩ ' + fmt(ret).slice(0, 96));
      if (logs.length === 0) logs.push('✓ Executed cleanly (add console.log(...) to print output!)');
      return { ok: true, lines: ['$ node custom/sandbox.js'].concat(logs) };
    } catch (err) {
      return { ok: false, lines: ['$ node custom/sandbox.js', `✖ ${err.name || 'Error'}: ${String(err.message || err).slice(0, 90)}`] };
    }
  }

  function spawnFloat(gained, isCrit, silent, customLabel) {
    if (!floatLayer) return;
    if (silent && floatLayer.childElementCount > 6) return;
    const pop = document.createElement('div');
    pop.className = 'float-pop' + (isCrit ? ' crit' : '');
    const txt = '+' + window.VibeCode.BigNum.format(gained);
    pop.textContent = customLabel || (isCrit ? `⚡ CRIT ${txt}!` : txt);
    pop.style.left = (20 + Math.random() * 60) + '%';
    pop.style.top = (42 + Math.random() * 36) + '%';
    floatLayer.appendChild(pop);
    setTimeout(() => pop.remove(), 760);
  }

  function runCompletedFile() {
    if (!fileReadyToRun && currentLang !== 'custom') return;
    const s = S();
    const en = s.lang === 'en';
    const eco = window.VibeCode.Economy;
    const bn = window.VibeCode.BigNum;
    const pack = getPack(currentLang);

    // Custom JS Sandbox can be executed anytime via ▶ Run without fake-typing first
    if (currentLang === 'custom' && !fileReadyToRun) {
      const sb = runCustomJsSandbox(fullText);
      if (consoleEl) {
        consoleEl.innerHTML = sb.lines.map(l => `<div>${escapeHtml(l)}</div>`).join('');
        consoleEl.hidden = false;
        clearTimeout(consoleTimer);
        consoleTimer = setTimeout(() => { if (consoleEl) consoleEl.hidden = true; }, 5200);
      }
      if (window.VibeCode.Audio) {
        if (sb.ok) window.VibeCode.Audio.buy();
        else window.VibeCode.Audio.errorBuzz();
      }
      return;
    }

    const breakMult = (window.VibeCode.PomodoroUI && window.VibeCode.PomodoroUI.getBreakBonusMult)
      ? window.VibeCode.PomodoroUI.getBreakBonusMult() : 1;
    const bonusLines = Math.max(20, Math.floor(eco.getTapPower() * 15 * breakMult));
    const bonusCommits = Math.ceil(3 * breakMult);

    eco.addLines(bonusLines);
    s.commits += bonusCommits;
    eco.reduceTechDebt(5);
    s.stats.filesRun = (s.stats.filesRun || 0) + 1;
    if (eco.recordActivity) eco.recordActivity(2);

    const mast = (eco.advanceLangMastery && currentLang !== 'custom')
      ? eco.advanceLangMastery(currentLang) : { leveled: false, level: 0 };

    let outLines;
    if (currentLang === 'custom') {
      const sb = runCustomJsSandbox(fullText);
      outLines = sb.lines;
    } else {
      outLines = (pack.runOutput || ['$ run', '✓ Exit code 0']).slice();
    }

    // Rotate to next file in multi-file pack cleanly!
    const files = getFilesForLang(currentLang);
    if (files.length > 1) {
      fileIndexMap[currentLang] = ((fileIndexMap[currentLang] || 0) + 1) % files.length;
    }
    const nextPack = getPack(currentLang);
    fullText = nextPack.lines.join('\n');
    if (fileEl) fileEl.textContent = nextPack.file;

    fileReadyToRun = false;
    charPos = isRealMode() ? 0 : Math.min(fullText.length, 16);
    lineHadError = false;
    clearAiTab();
    clearInlineBug();
    if (runBtn) runBtn.hidden = currentLang !== 'custom';
    updateMasteryUi();
    renderCode();
    renderTokenChips();

    if (consoleEl) {
      outLines.push(`⚡ Clean Compile: +${bn.format(bonusLines)} Lines • +${bonusCommits}₡ • -5% Debt${mast.leveled ? ` • ★Lv.${mast.level}` : ''}`);
      if (window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.isDevotedMode && window.VibeCode.AriaExtras.isDevotedMode()) {
        const aName = (s.assistant && s.assistant.name) || 'Aria';
        outLines.push(`// ✨ Compiled with 100% trust & love — ${aName} 💖`);
      }
      consoleEl.innerHTML = outLines.map(l => `<div>${escapeHtml(l)}</div>`).join('');
      consoleEl.hidden = false;
      clearTimeout(consoleTimer);
      consoleTimer = setTimeout(() => { if (consoleEl) consoleEl.hidden = true; }, 5200);
    }

    if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
    if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerTap(true);
    if (window.VibeCode.Views) {
      const mNote = mast.leveled ? ` • ★ ${pack.badge} Lv.${mast.level} (+${mast.level * 3}%)` : '';
      window.VibeCode.Views.showToast(en
        ? `▶ Clean Compile! +${bn.format(bonusLines)} Lines • +${bonusCommits}₡${mNote}`
        : `▶ Biên dịch mượt! +${bn.format(bonusLines)} Lines • +${bonusCommits}₡${mNote}`);
      window.VibeCode.Views.updateHudOnly();
    }
  }

  function markFileReady() {
    fileReadyToRun = true;
    clearAiTab();
    clearInlineBug();
    if (runBtn) runBtn.hidden = false;
    renderTokenChips();
  }

  function advanceCode(gained, isCrit, isAutoTap) {
    if (isRealMode() && isAutoTap) {
      spawnFloat(gained, isCrit, true);
      if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerTap(isCrit);
      return;
    }
    charPos += isCrit ? 18 : 9;
    if (charPos >= fullText.length) {
      charPos = fullText.length;
      if (isAutoTap) {
        charPos = 12;
      } else {
        markFileReady();
      }
    }
    if (!isAutoTap) maybeSpawnEditorMoment();
    renderCode();
    spawnFloat(gained, isCrit, isAutoTap);
    if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerTap(isCrit);
    if (!isAutoTap && window.VibeCode.Audio) window.VibeCode.Audio.keyClick(isCrit);
  }

  function handleRealKey(key) {
    if (fileReadyToRun) {
      if (key === 'Enter') runCompletedFile();
      return;
    }
    const expected = fullText[charPos];
    if (expected === undefined) {
      markFileReady();
      return;
    }

    const matched = (expected === '\n' && key === 'Enter') || (expected !== '\n' && key === expected);
    if (matched) {
      totalHits += 1;
      consecMisses = 0;
      realStreak += 1;
      typingTimestamps.push(Date.now());
      const st = getTypingStats();
      if (st.wpm > (S().stats.bestWpm || 0) && typingTimestamps.length >= 10) {
        const prevBest = S().stats.bestWpm || 0;
        S().stats.bestWpm = st.wpm;
        if (isDevoted() && prevBest >= 20 && st.wpm >= 35 && Date.now() >= wpmPbCelebratedUntil) {
          wpmPbCelebratedUntil = Date.now() + 25000;
          const aName = (S().assistant && S().assistant.name) || 'Aria';
          const u = window.VibeCode.AriaExtras.getDevotedCallName();
          const en = S().lang === 'en';
          showAriaInlineComment(en
            ? `// 💖 ${aName}: NEW RECORD ${st.wpm} WPM! You're on fire, ${u} 🔥`
            : `// 💖 ${aName}: Kỷ lục mới ${st.wpm} WPM luôn! Quá đỉnh ${u} ơi 🔥`);
          const bubble = document.getElementById('botBubble');
          if (bubble) bubble.textContent = en ? `🔥 New record ${st.wpm} WPM, ${u}! 💖` : `🔥 Phá kỷ lục ${st.wpm} WPM luôn ${u} ơi! 💖`;
          if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerGoldenHearts();
          if (window.VibeCode.Audio && window.VibeCode.Audio.warmChime) window.VibeCode.Audio.warmChime();
        }
      }

      const flowMult = getFlowMult();
      const speedMult = ((st.wpm >= 45 && st.acc >= 92) ? 3.0 : 2.2) * flowMult;
      const finishedCleanLine = (expected === '\n' && !lineHadError);

      charPos += 1;
      if (expected === '\n') {
        while (charPos < fullText.length && fullText[charPos] === ' ') {
          charPos += 1;
        }
        lineHadError = false;
      }

      const eco = window.VibeCode.Economy;
      const res = eco.performTap(speedMult, finishedCleanLine);
      if (finishedCleanLine) eco.reduceTechDebt(2);

      if (charPos >= fullText.length) {
        charPos = fullText.length;
        markFileReady();
      }

      pairStepAcc += 1;
      if (isDevoted() && pairStepAcc >= 15) {
        pairStepAcc = 0;
        triggerAriaPairSync();
      }

      maybeSpawnEditorMoment();
      renderCode();
      updateModeUi();
      renderTokenChips();
      const popLbl = finishedCleanLine
        ? `🎯 LINE CRIT +${window.VibeCode.BigNum.format(res.gained)}!`
        : (realStreak === 15 || realStreak === 30 || realStreak === 50 ? `🔥 FLOW x${flowMult}!` : null);
      spawnFloat(res.gained, res.isCrit || flowMult >= 1.35, false, popLbl);
      if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerTap(res.isCrit);
      const flowStep = realStreak >= 50 ? 6 : (realStreak >= 40 ? 5 : (realStreak >= 30 ? 4 : (realStreak >= 20 ? 3 : (realStreak >= 15 ? 2 : (realStreak >= 8 ? 1 : 0)))));
      if (window.VibeCode.Audio) window.VibeCode.Audio.keyClick(res.isCrit, flowStep);
      if (window.VibeCode.Views) window.VibeCode.Views.updateHudOnly();
    } else {
      totalMisses += 1;
      consecMisses += 1;
      if (isDevoted() && consecMisses >= 3) {
        consecMisses = 0;
        const aName = (S().assistant && S().assistant.name) || 'Aria';
        const en = S().lang === 'en';
        charPos += 1;
        if (expected === '\n') {
          while (charPos < fullText.length && fullText[charPos] === ' ') charPos += 1;
        }
        if (charPos >= fullText.length) {
          charPos = fullText.length;
          markFileReady();
        }
        showAriaInlineComment(en
          ? `// 💖 ${aName}: got that tricky key for you — keep your flow ✨`
          : `// 💖 ${aName}: kẹt phím đó rồi, để em gõ hộ giữ nhịp Flow cho nha ✨`);
        spawnFloat(0, true, false, `💖 ${aName} Fixed!`);
        if (window.VibeCode.Audio && window.VibeCode.Audio.warmChime) window.VibeCode.Audio.warmChime();
        if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerAriaMood('love', 2.2);
        renderCode();
        updateModeUi();
        renderTokenChips();
        return;
      }
      realStreak = 0;
      lineHadError = true;
      missFlash = true;
      clearTimeout(missTimer);
      missTimer = setTimeout(() => { missFlash = false; renderCode(); }, 220);
      if (window.VibeCode.Audio) window.VibeCode.Audio.keyMiss();
      renderCode();
      updateModeUi();
    }
  }

  function handleUserTap() {
    if (fileReadyToRun) {
      runCompletedFile();
      return;
    }
    const res = window.VibeCode.Economy.performTap();
    checkRapidTapAssist();
    pairStepAcc += 1;
    if (isDevoted() && pairStepAcc >= 12) {
      pairStepAcc = 0;
      triggerAriaPairSync();
    }
    if (isRealMode()) {
      charPos = Math.min(fullText.length, charPos + 3);
      if (charPos >= fullText.length) markFileReady();
      maybeSpawnEditorMoment();
      renderCode();
      renderTokenChips();
      spawnFloat(res.gained, res.isCrit, false);
      if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerTap(res.isCrit);
      if (window.VibeCode.Audio) window.VibeCode.Audio.keyClick(res.isCrit);
    } else {
      advanceCode(res.gained, res.isCrit, false);
    }
    if (window.VibeCode.Views) window.VibeCode.Views.updateHudOnly();
  }

  function openCustomFileModal() {
    const en = S().lang === 'en';
    const current = (window.VibeCode.Storage && window.VibeCode.Storage.getCustomSnippet())
      || window.VibeCode.Snippets.custom.lines.join('\n');
    window.VibeCode.Views.openModal(en ? '📝 Edit Custom JS Sandbox' : '📝 Chỉnh Sửa File Custom JS', `
      <div style="font-size:11px;color:var(--text-dim)">
        ${en
          ? 'Write or paste real JavaScript (up to 40 lines) using <code>console.log(...)</code> — press <strong>▶ Run</strong> to execute it safely in our mini-sandbox!'
          : 'Viết hoặc dán code JavaScript thật (tối đa 40 dòng) dùng <code>console.log(...)</code> — bấm <strong>▶ Run</strong> để chạy thật ngay trong mini-sandbox an toàn!'}
      </div>
      <textarea id="customCodeInput" class="modal-textarea" style="height:170px;white-space:pre">${escapeHtml(current)}</textarea>
      <div class="review-actions">
        <button id="btnCancelCustom" class="btn-sec">${en ? 'Cancel' : 'Hủy'}</button>
        <button id="btnSaveCustom" class="merge-btn">${en ? 'Save & Load' : 'Lưu & Nạp'}</button>
      </div>
    `);
    document.getElementById('btnCancelCustom').addEventListener('click', () => window.VibeCode.Views.closeModal());
    document.getElementById('btnSaveCustom').addEventListener('click', () => {
      const val = document.getElementById('customCodeInput').value;
      if (window.VibeCode.Storage) window.VibeCode.Storage.saveCustomSnippet(val);
      window.VibeCode.Views.closeModal();
      loadLanguage('custom');
      window.VibeCode.Views.showToast(en ? '📝 Custom JS loaded!' : '📝 Đã nạp file Custom JS!');
    });
  }

  function toggleTypingMode() {
    const s = S();
    const en = s.lang === 'en';
    s.typingMode = isRealMode() ? 'vibe' : 'real';
    typingTimestamps = [];
    totalHits = 0;
    totalMisses = 0;
    realStreak = 0;
    lineHadError = false;
    fileReadyToRun = false;
    clearAiTab();
    clearInlineBug();
    charPos = isRealMode() ? 0 : Math.min(fullText.length, 24);
    window.VibeCode.Storage.save();
    renderCode();
    updateModeUi();
    renderTokenChips();
    if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
    if (window.VibeCode.Views) {
      window.VibeCode.Views.showToast(isRealMode()
        ? (en ? '🎯 Real Mode ON — Type on PC or tap Token Chips below!' : '🎯 Đã bật Gõ Code Thật — Gõ phím PC hoặc chạm mảnh Code bên dưới!')
        : (en ? '⚡ Vibe Tap Mode ON — Press any key to code!' : '⚡ Đã bật Gõ Tự Do — Bấm phím bất kỳ để gõ code!'));
    }
  }

  function init() {
    codeEl = document.getElementById('codeOutput');
    fileEl = document.getElementById('editorFilename');
    masteryEl = document.getElementById('editorMastery');
    nextFileBtn = document.getElementById('btnNextFile');
    floatLayer = document.getElementById('floatLayer');
    writeBtn = document.getElementById('btnWriteCode');
    modeBtn = document.getElementById('btnTypingMode');
    statsEl = document.getElementById('editorStats');
    runBtn = document.getElementById('btnRunCode');
    consoleEl = document.getElementById('editorConsole');
    customBtn = document.getElementById('btnEditCustom');
    aiTabBtn = document.getElementById('btnAiTab');
    quickFixBtn = document.getElementById('btnQuickFix');
    tokenBarEl = document.getElementById('mobileTokenBar');

    loadLanguage(S().codeLang || 'javascript');

    if (writeBtn) writeBtn.addEventListener('click', handleUserTap);
    if (modeBtn) {
      modeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleTypingMode();
      });
    }
    if (nextFileBtn) {
      nextFileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        nextFile();
      });
    }
    if (aiTabBtn) {
      aiTabBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        acceptAiTab();
      });
    }
    if (quickFixBtn) {
      quickFixBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        applyInlineQuickFix();
      });
    }
    if (runBtn) {
      runBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        runCompletedFile();
      });
    }
    if (customBtn) {
      customBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openCustomFileModal();
      });
    }
    if (tokenBarEl) {
      tokenBarEl.addEventListener('click', (e) => {
        e.stopPropagation();
        const btn = e.target.closest('[data-tok-idx]');
        if (btn) handleRealTokenPick(parseInt(btn.dataset.tokIdx, 10), btn);
      });
    }

    const editorBody = document.getElementById('editorBody');
    if (editorBody) {
      editorBody.addEventListener('click', (e) => {
        if (e.target.closest('[data-inline-fix]')) {
          e.stopPropagation();
          applyInlineQuickFix();
          return;
        }
        handleUserTap();
      });
    }

    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const overlay = document.getElementById('modalOverlay');
      if (overlay && !overlay.hidden) return;
      if (e.key === 'Tab' && aiTabOffer) {
        e.preventDefault();
        acceptAiTab();
        return;
      }
      if (e.key.length === 1 || e.key === 'Enter') {
        if (e.key === ' ') e.preventDefault();
        if (isRealMode()) {
          handleRealKey(e.key);
        } else {
          handleUserTap();
        }
        if (writeBtn) {
          writeBtn.classList.add('pressed');
          setTimeout(() => writeBtn.classList.remove('pressed'), 70);
        }
      }
    });
  }

  return {
    init,
    loadLanguage,
    nextFile,
    advanceCode,
    toggleTypingMode,
    runCompletedFile,
    openCustomFileModal,
    acceptAiTab,
    applyInlineQuickFix,
    getTypingStats,
    getFlowMult
  };
})();
