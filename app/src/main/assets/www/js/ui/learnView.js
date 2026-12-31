// Tab Learn: 5 Career Paths, Zig-Zag Lesson Map + Mini-Quiz, Visual SVG Skill Tree (+Respec) & PNG Certificates
window.VibeCode = window.VibeCode || {};

window.VibeCode.LearnView = (function () {
  let sub = 'path'; // 'path' | 'tree' | 'certs'

  function S() { return window.VibeCode.State.data; }
  function Eco() { return window.VibeCode.Economy; }
  function BN() { return window.VibeCode.BigNum; }
  function Views() { return window.VibeCode.Views; }
  function Courses() { return window.VibeCode.Courses; }

  function ringSvg(pct, color) {
    const r = 18;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - pct / 100);
    return `
      <svg class="ring-svg" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r="${r}" fill="none" stroke="var(--border)" stroke-width="4"/>
        <circle cx="22" cy="22" r="${r}" fill="none" stroke="${color || 'var(--purple)'}" stroke-width="4"
          stroke-dasharray="${c}" stroke-dashoffset="${offset}" stroke-linecap="round"
          transform="rotate(-90 22 22)"/>
        <text x="22" y="25" text-anchor="middle" fill="var(--text)" font-size="10" font-weight="800">${pct}%</text>
      </svg>
    `;
  }

  function getPathStats(path) {
    const done = path.lessons.filter(l => S().completedLessons[l.id]).length;
    const total = path.lessons.length;
    const pct = Math.round((done / total) * 100);
    return { done, total, pct };
  }

  function openLessonQuiz(path, lesson) {
    const s = S();
    const en = s.lang === 'en';
    const qText = en ? lesson.qEn : lesson.qVi;
    const opts = (en && Array.isArray(lesson.optsEn)) ? lesson.optsEn : lesson.opts;
    const expRaw = en ? (lesson.expEn || '') : (lesson.expVi || '');
    const expText = expRaw.replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const html = `
      <div style="font-size:11px;color:var(--purple);font-weight:700">${path.nameEn} • ${lesson.title}</div>
      <p style="font-weight:700;font-size:13px">${qText}</p>
      <pre class="mini-code-box">${lesson.code.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
      <div class="quiz-opts">
        ${opts.map((opt, idx) => `
          <button class="quiz-opt-btn" data-q-ans="${idx}">${opt.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</button>
        `).join('')}
      </div>
    `;
    Views().openModal(`🎓 ${lesson.title}`, html);

    document.querySelectorAll('[data-q-ans]').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = parseInt(btn.dataset.qAns, 10);
        if (chosen === lesson.ans) {
          const res = Eco().completeLesson(path.id, lesson.id);
          if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
          const permTxt = res.isFirst
            ? (en ? ' • 🧠 +3% Global Knowledge (permanent!)' : ' • 🧠 +3% Kiến thức Toàn cục (vĩnh viễn!)')
            : '';
          Views().openModal(en ? '✅ Correct!' : '✅ Chính Xác!', `
            <p style="color:var(--green);font-weight:700">
              +${BN().format(res.rewardLines)} Lines • +${res.rewardCommits}₡ • 🔥 Streak +1 • ⚡ ${en ? 'Study' : 'Học'} x1.35 (3m)${permTxt}
            </p>
            ${expText ? `<div class="aria-box" style="font-size:11.5px">💡 <strong>${en ? 'Takeaway' : 'Ghi nhớ'}:</strong> ${expText}</div>` : ''}
            ${res.certUnlocked
              ? `<div class="pr-warn"><strong>🏅 ${en ? 'UNLOCKED CERTIFICATE:' : 'ĐÃ MỞ KHÓA CHỨNG CHỈ:'} ${path.nameEn.toUpperCase()}!</strong><span>+5🪙 Tech Coins & +${path.id === 'fullstack' ? 35 : 25}% ${en ? 'permanent global bonus!' : 'toàn cục vĩnh viễn!'}</span></div>`
              : ''}
            <button class="merge-btn" id="btnQuizOk">${en ? 'Continue' : 'Tiếp tục'}</button>
          `);
          document.getElementById('btnQuizOk').addEventListener('click', () => Views().closeModal());
          Views().renderAll();
        } else {
          if (window.VibeCode.Audio) window.VibeCode.Audio.errorBuzz();
          btn.classList.add('wrong');
          btn.disabled = true;
          Views().showToast(en ? '❌ Not quite — try another answer!' : '❌ Chưa đúng — thử đáp án khác nhé!');
        }
      });
    });
  }

  function renderPathSub() {
    const s = S();
    const en = s.lang === 'en';
    const paths = Courses().PATHS;
    const active = Eco().getActivePathObj();
    const st = getPathStats(active);
    const totalDone = Object.keys(s.completedLessons || {}).length;

    return `
      <div class="learn-top-strip">
        <div class="learn-pill">📚 <strong>${totalDone}/25</strong> ${en ? 'Lessons' : 'Bài học'}</div>
        <div class="learn-pill">🧠 <strong>+${totalDone * 3}%</strong> ${en ? 'Know.' : 'Kiến thức'}</div>
        <div class="learn-pill">🏅 <strong>${Object.keys(s.certificates || {}).length}/${paths.length}</strong> Certs</div>
      </div>

      <div class="info-card">
        <h3><span>🧭 ${en ? 'CAREER PATHS (Select Path)' : 'LỘ TRÌNH NGHỀ (Chọn nhánh)'}</span><span>Active Buff</span></h3>
        <div class="path-grid">
          ${paths.map(p => {
            const ps = getPathStats(p);
            const isAct = p.id === active.id;
            return `
              <div class="path-card ${isAct ? 'active' : ''}" data-select-path="${p.id}" style="border-color:${isAct ? p.color : 'var(--border)'}">
                <div class="path-badges">${p.icons.map(ic => `<span class="tech-tag">${ic}</span>`).join('')}</div>
                <div class="path-name">${en ? p.nameEn : p.nameVi}</div>
                <div class="path-buff">${en ? p.buffDescEn : p.buffDescVi}</div>
                <div class="path-prog-row">
                  <div class="ticket-bar" style="flex:1"><div class="ticket-fill" style="width:${ps.pct}%;background:${p.color}"></div></div>
                  <span>${ps.done}/${ps.total}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="info-card">
        <div class="zigzag-banner">
          <div>
            <div style="font-size:10px;color:var(--text-dim)">${en ? 'ACTIVE LEARNING MAP (+3% Global / lesson)' : 'BẢN ĐỒ HỌC TẬP (+3% Toàn cục / bài)'}</div>
            <strong style="font-size:15px">${active.nameEn}</strong>
          </div>
          ${ringSvg(st.pct, active.color)}
        </div>
        <div class="zigzag-map">
          ${active.lessons.map((les, i) => {
            const done = !!s.completedLessons[les.id];
            const prevDone = i === 0 || !!s.completedLessons[active.lessons[i - 1].id];
            const align = i % 2 === 0 ? 'left' : 'right';
            return `
              <div class="zz-row zz-${align}">
                <button class="zz-node ${done ? 'done' : (prevDone ? 'open' : 'locked')}"
                  data-lesson-path="${active.id}" data-lesson-id="${les.id}"
                  ${prevDone ? '' : 'disabled'}>
                  <span class="zz-check">${done ? '✓' : (prevDone ? '▶' : '🔒')}</span>
                  <span class="zz-lbl">${i + 1}. ${les.title}</span>
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderTreeSub() {
    const s = S();
    const en = s.lang === 'en';
    const eco = Eco();
    const nodes = window.VibeCode.ExtraData.SKILL_TREE;
    const spentCoins = eco.getTechSpentCoins ? eco.getTechSpentCoins() : 0;
    const freeRespec = s.respecUsedSprint !== s.sprint;

    const colX = [52, 150, 248];
    const rowY = [36, 102, 168, 234, 300, 366];

    const byId = {};
    nodes.forEach(n => { byId[n.id] = n; });

    const linesSvg = nodes.map(n => {
      if (!n.parent || !byId[n.parent]) return '';
      const p = byId[n.parent];
      const unlocked = eco.isSkillUnlocked(n);
      const active = eco.techLv(n.id) > 0;
      const stroke = active ? '#3fb950' : (unlocked ? '#58a6ff' : '#2a3347');
      return `<line x1="${colX[p.col]}" y1="${rowY[p.row]}" x2="${colX[n.col]}" y2="${rowY[n.row]}"
        stroke="${stroke}" stroke-width="${active ? 3 : 2}" stroke-dasharray="${unlocked ? 'none' : '4 4'}"/>`;
    }).join('');

    return `
      <div class="info-card">
        <h3>
          <span style="display:inline-flex;align-items:center;gap:5px">
            ◈ SYSTEM KERNEL — TECH STACK
            <button type="button" class="hint-dot-btn" data-hint-toggle="hint-tech-tree" title="${en ? 'How Tech Stack works' : 'Gợi ý Tech Stack'}">?</button>
          </span>
          <span style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap;flex-shrink:0">
            <span style="white-space:nowrap">🪙 ${s.coins}</span>
            <button id="btnRespecTree" class="btn-sec" style="white-space:nowrap;padding:3px 7px;font-size:10px" ${spentCoins > 0 ? '' : 'disabled'}>
              🔄 ${en ? 'Respec' : 'Tẩy'} (${freeRespec ? (en ? 'Free' : '0₡') : '15₡'})
            </button>
          </span>
        </h3>
        <div id="hint-tech-tree" class="hint-pop" hidden>
          ${en
            ? 'Tap nodes to upgrade permanently with Tech Coins (🪙). Kept across Merge PR! Free Respec once per Sprint.'
            : 'Chạm từng nút để nâng cấp vĩnh viễn bằng Tech Coins (🪙). Giữ nguyên sau Merge PR! Miễn phí tẩy điểm 1 lần/Sprint.'}
        </div>
        ${(() => {
          const presets = (s.techPresets && typeof s.techPresets === 'object') ? s.techPresets : {};
          const slots = [
            { id: 'afk', icon: '🌙', label: en ? 'AFK Build' : 'Build AFK' },
            { id: 'active', icon: '⚡', label: en ? 'Active Build' : 'Build Cày' }
          ];
          return `
            <div class="preset-bar">
              ${slots.map(sl => {
                const snap = presets[sl.id];
                const cnt = snap ? Object.values(snap).reduce((a, b) => a + b, 0) : 0;
                return `
                  <div class="preset-slot">
                    <span class="preset-lbl">${sl.icon} ${sl.label}${cnt > 0 ? ` <small>(${cnt}lv)</small>` : ''}</span>
                    <div style="display:flex;gap:3px">
                      <button type="button" class="mini-btn" data-save-preset="${sl.id}" ${spentCoins > 0 ? '' : 'disabled'} title="${en ? 'Save current build' : 'Lưu build hiện tại'}">💾</button>
                      <button type="button" class="mini-btn" data-load-preset="${sl.id}" ${cnt > 0 ? '' : 'disabled'} title="${en ? 'Load preset (auto-respecs)' : 'Nạp build (tự tẩy điểm)'}">▶</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `;
        })()}
        <div class="skill-tree-stage">
          <svg class="tree-svg" viewBox="0 0 300 412" preserveAspectRatio="none">${linesSvg}</svg>
          ${nodes.map(n => {
            const lv = eco.techLv(n.id);
            const unlocked = eco.isSkillUnlocked(n);
            const maxed = lv >= n.maxLv;
            const cost = eco.getTechNodeCost(n);
            const canBuy = unlocked && !maxed && s.coins >= cost;
            const leftPct = (colX[n.col] / 300) * 100;
            const topPct = (rowY[n.row] / 412) * 100;
            return `
              <button class="tree-node ${lv > 0 ? 'owned' : ''} ${canBuy ? 'can-buy' : ''} ${!unlocked ? 'locked' : ''}"
                style="left:${leftPct}%;top:${topPct}%"
                data-tree-node="${n.id}"
                title="${en ? n.descEn : n.descVi}">
                <span class="tn-ico">${unlocked ? n.icon : '🔒'}</span>
                <span class="tn-name">${n.name}</span>
                <span class="tn-meta">v${lv}.0 • ${maxed ? 'MAX' : `🪙${cost}`}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function downloadCertificatePng(path) {
    const s = S();
    const en = s.lang === 'en';
    const cert = s.certificates[path.id];
    if (!cert) return;

    const c = document.createElement('canvas');
    c.width = 900;
    c.height = 600;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 900, 600);
    grad.addColorStop(0, '#0b1020');
    grad.addColorStop(1, '#1a1f36');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 900, 600);

    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, 852, 552);
    ctx.strokeStyle = path.color;
    ctx.lineWidth = 2;
    ctx.strokeRect(38, 38, 824, 524);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#d4af37';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('VIBECODE EMPIRE ACADEMY', 450, 95);

    ctx.fillStyle = '#e6edf3';
    ctx.font = 'bold 42px monospace';
    ctx.fillText('PROFESSIONAL CERTIFICATE', 450, 155);

    ctx.fillStyle = '#8b949e';
    ctx.font = '20px monospace';
    ctx.fillText('THIS CERTIFIES THAT', 450, 215);

    ctx.fillStyle = '#58a6ff';
    ctx.font = 'bold 48px monospace';
    ctx.fillText((s.playerName || 'Dev Tycoon').toUpperCase(), 450, 282);

    ctx.fillStyle = '#e6edf3';
    ctx.font = '22px monospace';
    ctx.fillText('has mastered all challenges in the Career Path:', 450, 340);

    ctx.fillStyle = path.color;
    ctx.font = 'bold 36px monospace';
    ctx.fillText(path.nameEn.toUpperCase(), 450, 398);

    ctx.fillStyle = '#3fb950';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`RANK: ${Eco().getCurrentRank().en}  •  SPRINT v${s.sprint}.0  •  DATE: ${cert.date}`, 450, 465);

    ctx.fillStyle = '#8b949e';
    ctx.font = '15px monospace';
    ctx.fillText('Signed by Code Bot & AI Overseer  •  100% Verified Offline', 450, 528);

    const dataUrl = c.toDataURL('image/png');
    Views().openModal(`🏅 ${path.nameEn}`, `
      <img src="${dataUrl}" alt="Certificate" style="width:100%;border-radius:8px;border:1px solid var(--border)"/>
      <a href="${dataUrl}" download="VibeCode-${path.id}-Certificate.png" class="merge-btn" style="text-align:center;text-decoration:none;display:block">
        ↓ ${en ? 'Download Certificate (PNG)' : 'Tải Ảnh Chứng Chỉ (PNG)'}
      </a>
    `);
  }

  function renderCertsSub() {
    const s = S();
    const en = s.lang === 'en';
    const paths = Courses().PATHS;
    return `
      <div class="info-card">
        <h3><span>🏅 PROFESSIONAL CERTIFICATES</span><span>+25% Global / Cert</span></h3>
        <div class="cards-list">
          ${paths.map(p => {
            const st = getPathStats(p);
            const unlocked = !!s.certificates[p.id];
            return `
              <div class="upg-card">
                <div class="upg-ico" style="border-color:${unlocked ? '#d4af37' : 'var(--border)'};background:${unlocked ? 'rgba(212,175,55,0.16)' : 'var(--bg-elev)'}">
                  ${unlocked ? '🛡️' : '🔒'}
                </div>
                <div class="upg-body">
                  <div class="upg-name">${p.nameEn}</div>
                  <div class="upg-eff">
                    ${unlocked
                      ? (en ? `✓ Issued (${s.certificates[p.id].date})` : `✓ Đã cấp (${s.certificates[p.id].date})`)
                      : (en ? `${st.done}/${st.total} lessons completed` : `${st.done}/${st.total} bài hoàn thành`)}
                  </div>
                </div>
                ${unlocked
                  ? `<button class="act-btn" data-dl-cert="${p.id}">↓ PNG</button>`
                  : ringSvg(st.pct, p.color)}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function render() {
    const el = document.getElementById('learnView');
    if (!el) return;
    const en = S().lang === 'en';
    el.innerHTML = `
      <div class="subtabs" id="learnSubtabs">
        <button class="subtab ${sub === 'path' ? 'active' : ''}" data-lsub="path">📚 ${en ? 'Learn Path' : 'Lộ Trình'}</button>
        <button class="subtab ${sub === 'tree' ? 'active' : ''}" data-lsub="tree">◈ Tech Stack</button>
        <button class="subtab ${sub === 'certs' ? 'active' : ''}" data-lsub="certs">🏅 ${en ? 'Certificates' : 'Chứng Chỉ'}</button>
      </div>
      ${sub === 'path' ? renderPathSub() : (sub === 'tree' ? renderTreeSub() : renderCertsSub())}
    `;
  }

  function openTreeNodeModal(nodeId) {
    const s = S();
    const en = s.lang === 'en';
    const eco = Eco();
    const n = window.VibeCode.ExtraData.SKILL_TREE.find(x => x.id === nodeId);
    if (!n) return;
    const lv = eco.techLv(n.id);
    const unlocked = eco.isSkillUnlocked(n);
    const maxed = lv >= n.maxLv;
    const cost = eco.getTechNodeCost(n);
    const canBuy = unlocked && !maxed && s.coins >= cost;
    const coinUnit = en ? (cost === 1 ? 'Tech Coin' : 'Tech Coins') : 'Tech Coins';

    Views().openModal(`${n.icon} ${n.name} (v${lv}.0 / ${n.maxLv})`, `
      <p>${en ? n.descEn : n.descVi}</p>
      ${!unlocked ? `<p style="color:var(--red)">🔒 ${en ? 'Unlock parent node v1.0 first!' : 'Cần mở khóa nút cha cấp v1.0 trước!'}</p>` : ''}
      <button id="btnBuyTreeNode" class="merge-btn" ${canBuy ? '' : 'disabled'}>
        ${maxed ? 'MAX LEVEL' : `${en ? 'Upgrade' : 'Nâng cấp'} (🪙 ${cost} ${coinUnit})`}
      </button>
    `);
    document.getElementById('btnBuyTreeNode').addEventListener('click', () => {
      if (eco.buyTechNode(n.id)) {
        if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
        Views().showToast(`◈ ${en ? 'Upgraded' : 'Đã nâng'} ${n.name} v${eco.techLv(n.id)}.0!`);
        Views().closeModal();
        Views().renderAll();
      }
    });
  }

  function openRespecModal() {
    const s = S();
    const en = s.lang === 'en';
    const eco = Eco();
    const refund = eco.getTechSpentCoins();
    if (refund <= 0) return;
    const isFree = s.respecUsedSprint !== s.sprint;
    const coinUnit = en ? (refund === 1 ? 'Tech Coin' : 'Tech Coins') : 'Tech Coins';

    Views().openModal(`🔄 ${en ? 'Respec Tech Stack' : 'Tẩy Điểm Tech Stack'}`, `
      <p>${en
        ? `Refund all <strong>🪙 ${refund} ${coinUnit}</strong> spent on Tech Stack so you can try a new build?`
        : `Hoàn trả toàn bộ <strong>🪙 ${refund} ${coinUnit}</strong> đã nâng trong Tech Stack để thử lối build mới?`}</p>
      <div class="aria-box" style="font-size:11px">
        ${isFree
          ? (en ? '✨ Cost: <strong>FREE</strong> (1 free respec per Sprint!)' : '✨ Chi phí: <strong>MIỄN PHÍ</strong> (tặng 1 lần mỗi Sprint!)')
          : (en ? '₡ Cost: <strong>15 Commits</strong>' : '₡ Chi phí: <strong>15 Commits</strong>')}
      </div>
      <div class="review-actions">
        <button id="btnCancelRespec" class="btn-sec">${en ? 'Cancel' : 'Hủy'}</button>
        <button id="btnConfirmRespec" class="merge-btn">${en ? 'Confirm Respec' : 'Xác nhận Tẩy'}</button>
      </div>
    `);
    document.getElementById('btnCancelRespec').addEventListener('click', () => Views().closeModal());
    document.getElementById('btnConfirmRespec').addEventListener('click', () => {
      const res = eco.respecTechStack();
      if (res.ok) {
        if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
        Views().closeModal();
        Views().renderAll();
        Views().showToast(en ? `🔄 Refunded +${res.refunded}🪙 Tech Coins!` : `🔄 Đã hoàn trả +${res.refunded}🪙 Tech Coins!`);
      } else if (res.reason === 'commits') {
        Views().showToast(en ? 'Need 15₡ Commits to Respec!' : 'Cần 15₡ Commits để tẩy điểm!');
      }
    });
  }

  function init() {
    const el = document.getElementById('learnView');
    if (!el) return;
    el.addEventListener('click', (e) => {
      const subBtn = e.target.closest('[data-lsub]');
      if (subBtn) { sub = subBtn.dataset.lsub; render(); return; }

      const pathCard = e.target.closest('[data-select-path]');
      if (pathCard) {
        S().activePath = pathCard.dataset.selectPath;
        if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
        Views().showToast(S().lang === 'en' ? '🧭 Switched Career Path!' : '🧭 Đã chuyển Lộ Trình Nghề!');
        Views().renderAll();
        return;
      }

      const lesBtn = e.target.closest('[data-lesson-id]');
      if (lesBtn) {
        const p = Courses().PATHS.find(x => x.id === lesBtn.dataset.lessonPath);
        const l = p && p.lessons.find(x => x.id === lesBtn.dataset.lessonId);
        if (p && l) openLessonQuiz(p, l);
        return;
      }

      if (e.target.closest('#btnRespecTree')) {
        openRespecModal();
        return;
      }

      const saveP = e.target.closest('[data-save-preset]');
      if (saveP) {
        const en = S().lang === 'en';
        const res = Eco().saveTechPreset(saveP.dataset.savePreset);
        if (res.ok) {
          if (window.VibeCode.Audio) window.VibeCode.Audio.buy();
          Views().showToast(en ? `💾 Saved Tech Stack preset (${res.nodes} nodes)!` : `💾 Đã lưu bộ build (${res.nodes} nút)!`);
          render();
        }
        return;
      }

      const loadP = e.target.closest('[data-load-preset]');
      if (loadP) {
        const en = S().lang === 'en';
        const res = Eco().applyTechPreset(loadP.dataset.loadPreset);
        if (res.ok) {
          if (window.VibeCode.Audio) window.VibeCode.Audio.mergeFanfare();
          Views().showToast(en ? `⚡ Loaded preset (${res.boughtLevels} levels applied)!` : `⚡ Đã nạp bộ build (${res.boughtLevels} cấp)!`);
          Views().renderAll();
        } else if (res.reason === 'commits') {
          Views().showToast(en ? 'Need 15₡ Commits to Respec & switch preset!' : 'Cần 15₡ Commits để tẩy & đổi bộ build!');
        }
        return;
      }

      const treeNode = e.target.closest('[data-tree-node]');
      if (treeNode) { openTreeNodeModal(treeNode.dataset.treeNode); return; }

      const dlBtn = e.target.closest('[data-dl-cert]');
      if (dlBtn) {
        const p = Courses().PATHS.find(x => x.id === dlBtn.dataset.dlCert);
        if (p) downloadCertificatePng(p);
      }
    });
  }

  return { init, render };
})();
