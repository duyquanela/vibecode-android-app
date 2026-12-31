// Live Syntax-Highlighted Code Editor: Vibe Tap Mode + 🎯 Real Typing Mode (WPM/Accuracy) + ▶ Run Sandbox + Custom File
window.VibeCode = window.VibeCode || {};

window.VibeCode.Editor = (function () {
  let charPos = 0;
  let fullText = '';
  let currentLang = 'javascript';
  let fileReadyToRun = false;
  let consoleTimer = null;

  // Real Typing Mode telemetry (+ Flow Combo streak!)
  let typingTimestamps = []; // timestamps of correct chars in last 12s
  let totalHits = 0;
  let totalMisses = 0;
  let realStreak = 0;
  let lineHadError = false;
  let missFlash = false;
  let missTimer = null;

  let codeEl, fileEl, floatLayer, writeBtn, modeBtn, statsEl, runBtn, consoleEl, customBtn;

  function S() { return window.VibeCode.State.data; }
  function isRealMode() { return S().typingMode === 'real'; }

  function getPack(langKey) {
    const snips = window.VibeCode.Snippets;
    if (langKey === 'custom') {
      const saved = window.VibeCode.Storage && window.VibeCode.Storage.getCustomSnippet();
      const base = snips.custom;
      if (saved && saved.trim()) {
        const lines = saved.replace(/\r\n/g, '\n').split('\n').slice(0, 40);
        return { ...base, lines };
      }
      return base;
    }
    return snips[langKey] || snips.javascript;
  }

  function loadLanguage(langKey) {
    currentLang = langKey || 'javascript';
    const pack = getPack(currentLang);
    fullText = pack.lines.join('\n');
    charPos = isRealMode() ? 0 : Math.min(fullText.length, 24);
    fileReadyToRun = false;
    lineHadError = false;
    if (fileEl) fileEl.textContent = pack.file;
    if (customBtn) customBtn.hidden = currentLang !== 'custom';
    if (runBtn) runBtn.hidden = true;
    renderCode();
    updateModeUi();
  }

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function highlightLine(line) {
    if (/^\s*(\/\/|#|<!--|--)/.test(line)) {
      return `<span class="syn-cmt">${escapeHtml(line)}</span>`;
    }
    const tokenRe = /("(?:\\.|[^"])*"|'(?:\\.|[^'])*'|`(?:\\.|[^`])*`)|\b(const|let|var|function|async|await|return|if|else|export|default|class|def|import|from|interface|type|SELECT|FROM|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT|pub|struct|impl|fn|mut)\b|\b(\d+(?:\.\d+)?)\b/g;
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
    if (runBtn) runBtn.hidden = !fileReadyToRun;
  }

  function renderCode() {
    if (!codeEl) return;
    if (!isRealMode()) {
      const visible = fullText.slice(0, charPos);
      const lines = visible.split('\n');
      const startIdx = Math.max(0, lines.length - 6);
      const slice = lines.slice(startIdx);
      const html = slice.map((ln, idx) => {
        const num = startIdx + idx + 1;
        const isLast = idx === slice.length - 1;
        return `<span class="ln">${num}</span>${highlightLine(ln)}${isLast ? '<span class="cursor-block"></span>' : ''}`;
      }).join('\n');
      codeEl.innerHTML = html;
      return;
    }

    // Real Typing Mode: show typed prefix highlighted + ghost target char + dimmed upcoming lines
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
      rem -= (len + 1); // +1 for '\n'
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
        if (restPart.length > 0) {
          const nextCh = escapeHtml(restPart[0]);
          const afterCh = escapeHtml(restPart.slice(1));
          const cls = missFlash ? 'ghost-next miss' : 'ghost-next';
          out.push(`<span class="ln">${num}</span>${highlightLine(typedPart)}<span class="${cls}">${nextCh}</span><span class="ghost-rest">${afterCh}</span>`);
        } else if (i < allLines.length - 1) {
          const cls = missFlash ? 'ghost-next miss' : 'ghost-next';
          out.push(`<span class="ln">${num}</span>${highlightLine(typedPart)}<span class="${cls}">↵</span>`);
        } else {
          out.push(`<span class="ln">${num}</span>${highlightLine(typedPart)}<span class="cursor-block"></span>`);
        }
      } else {
        out.push(`<span class="ln">${num}</span><span class="ghost-rest">${escapeHtml(ln)}</span>`);
      }
    }
    codeEl.innerHTML = out.join('\n');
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
    if (!fileReadyToRun) return;
    const s = S();
    const en = s.lang === 'en';
    const eco = window.VibeCode.Economy;
    const bn = window.VibeCode.BigNum;
    const pack = getPack(currentLang);

    const breakMult = (window.VibeCode.PomodoroUI && window.VibeCode.PomodoroUI.getBreakBonusMult)
      ? window.VibeCode.PomodoroUI.getBreakBonusMult() : 1;
    const bonusLines = Math.max(20, Math.floor(eco.getTapPower() * 15 * breakMult));
    const bonusCommits = Math.ceil(3 * breakMult);

    eco.addLines(bonusLines);
    s.commits += bonusCommits;
    eco.reduceTechDebt(5);
    s.stats.filesRun = (s.stats.filesRun || 0) + 1;
    if (eco.recordActivity) eco.recordActivity(2);

    fileReadyToRun = false;
    charPos = isRealMode() ? 0 : Math.min(fullText.length, 16);
    lineHadError = false;
    if (runBtn) runBtn.hidden = true;
    renderCode();

    if (consoleEl) {
      const outLines = (pack.runOutput || ['$ run', '✓ Exit code 0']).slice();
      outLines.push(`⚡ Clean Compile: +${bn.format(bonusLines)} Lines • +${bonusCommits}₡ • -5% Debt`);
      if (window.VibeCode.AriaExtras && window.VibeCode.AriaExtras.isDevotedMode && window.VibeCode.AriaExtras.isDevotedMode()) {
        const aName = (s.assistant && s.assistant.name) || 'Aria';
        outLines.push(`// ✨ Compiled with 100% trust & love — ${aName} 💖`);
      }
      consoleEl.innerHTML = outLines.map(l => `<div>${escapeHtml(l)}</div>`).join('');
      consoleEl.hidden = false;
      clearTimeout(consoleTimer);
      consoleTimer = setTimeout(() => { if (consoleEl) consoleEl.hidden = true; }, 4500);
    }

    if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
    if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerTap(true);
    if (window.VibeCode.Views) {
      window.VibeCode.Views.showToast(en
        ? `▶ Clean Compile! +${bn.format(bonusLines)} Lines • +${bonusCommits}₡`
        : `▶ Biên dịch mượt! +${bn.format(bonusLines)} Lines • +${bonusCommits}₡`);
      window.VibeCode.Views.updateHudOnly();
    }
  }

  function markFileReady() {
    fileReadyToRun = true;
    if (runBtn) runBtn.hidden = false;
  }

  function advanceCode(gained, isCrit, isAutoTap) {
    if (isRealMode() && isAutoTap) {
      // Auto-taps still award LOC & floating text without scrambling manual Real Typing cursor!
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
      realStreak += 1;
      typingTimestamps.push(Date.now());
      const st = getTypingStats();
      if (st.wpm > (S().stats.bestWpm || 0) && typingTimestamps.length >= 10) {
        S().stats.bestWpm = st.wpm;
      }

      const flowMult = getFlowMult();
      const speedMult = ((st.wpm >= 45 && st.acc >= 92) ? 3.0 : 2.2) * flowMult;
      const finishedCleanLine = (expected === '\n' && !lineHadError);

      charPos += 1;
      if (expected === '\n') {
        // Smart auto-indent: skip leading spaces on the next line smoothly!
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

      renderCode();
      updateModeUi();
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
    if (isRealMode()) {
      // Clicking WRITE_CODE() in Real mode still works smoothly (advances 1 char cleanly)
      charPos = Math.min(fullText.length, charPos + 3);
      if (charPos >= fullText.length) markFileReady();
      renderCode();
      spawnFloat(res.gained, res.isCrit, false);
      if (window.VibeCode.DeskCanvas) window.VibeCode.DeskCanvas.triggerTap(res.isCrit);
      const flowStep = realStreak >= 50 ? 6 : (realStreak >= 40 ? 5 : (realStreak >= 30 ? 4 : (realStreak >= 20 ? 3 : (realStreak >= 15 ? 2 : (realStreak >= 8 ? 1 : 0)))));
      if (window.VibeCode.Audio) window.VibeCode.Audio.keyClick(res.isCrit, flowStep);
    } else {
      advanceCode(res.gained, res.isCrit, false);
    }
    if (window.VibeCode.Views) window.VibeCode.Views.updateHudOnly();
  }

  function openCustomFileModal() {
    const en = S().lang === 'en';
    const current = (window.VibeCode.Storage && window.VibeCode.Storage.getCustomSnippet())
      || window.VibeCode.Snippets.custom.lines.join('\n');
    window.VibeCode.Views.openModal(en ? '📝 Edit My Custom Code File' : '📝 Chỉnh Sửa File Code Của Bạn', `
      <div style="font-size:11px;color:var(--text-dim)">
        ${en
          ? 'Paste your own code snippet or study notes (up to 40 lines). Pair with <strong>🎯 Real Typing Mode</strong> to practice while playing!'
          : 'Dán đoạn code dự án hoặc ghi chú học tập của riêng bạn (tối đa 40 dòng). Kết hợp với <strong>🎯 Real Typing Mode</strong> để vừa luyện gõ vừa chơi!'}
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
      window.VibeCode.Views.showToast(en ? '📝 Custom file loaded!' : '📝 Đã nạp file code của bạn!');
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
    charPos = isRealMode() ? 0 : Math.min(fullText.length, 24);
    window.VibeCode.Storage.save();
    renderCode();
    updateModeUi();
    if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
    if (window.VibeCode.Views) {
      window.VibeCode.Views.showToast(isRealMode()
        ? (en ? '🎯 Real Typing Mode ON — Type exact code for x2.2–x3.0 Tap!' : '🎯 Đã bật Gõ Code Thật — Gõ chuẩn nhận x2.2–x3.0 Tap!')
        : (en ? '⚡ Vibe Tap Mode ON — Press any key to code!' : '⚡ Đã bật Gõ Tự Do — Bấm phím bất kỳ để gõ code!'));
    }
  }

  function init() {
    codeEl = document.getElementById('codeOutput');
    fileEl = document.getElementById('editorFilename');
    floatLayer = document.getElementById('floatLayer');
    writeBtn = document.getElementById('btnWriteCode');
    modeBtn = document.getElementById('btnTypingMode');
    statsEl = document.getElementById('editorStats');
    runBtn = document.getElementById('btnRunCode');
    consoleEl = document.getElementById('editorConsole');
    customBtn = document.getElementById('btnEditCustom');

    loadLanguage(S().codeLang || 'javascript');

    if (writeBtn) writeBtn.addEventListener('click', handleUserTap);
    if (modeBtn) {
      modeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleTypingMode();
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

    const editorBody = document.getElementById('editorBody');
    if (editorBody) editorBody.addEventListener('click', handleUserTap);

    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const overlay = document.getElementById('modalOverlay');
      if (overlay && !overlay.hidden) return;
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

  return { init, loadLanguage, advanceCode, toggleTypingMode, runCompletedFile, openCustomFileModal, getTypingStats };
})();
