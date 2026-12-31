// Pure Web Audio API Retro 32-Bit SFX + Procedural Offline Lo-Fi & Rain Soundscape
// Mobile & iOS Safari hardened: AudioSession playback, silent <audio> unlock, async resume, and mobile speaker loudness
window.VibeCode = window.VibeCode || {};

window.VibeCode.Audio = (function () {
  let ctx = null;
  let masterOut = null;
  let htmlUnlockEl = null;
  let unlocked = false;

  // Ambient soundscape nodes
  let rainNode = null;
  let rainGain = null;
  let lofiTimer = null;
  let musicBoxTimer = null;
  let chordStep = 0;
  let mbStep = 0;

  // Founding Player Exclusive: 32-Bit Anime Music Box Melody (16-note gentle loop, Hz)
  const MUSIC_BOX_MELODY = [
    523.25, 659.25, 783.99, 987.77,
    880.00, 783.99, 659.25, 587.33,
    523.25, 587.33, 659.25, 880.00,
    783.99, 659.25, 587.33, 523.25
  ];
  const MUSIC_BOX_BASS = [174.61, 196.00, 164.81, 220.00]; // F3 -> G3 -> E3 -> A3

  // Tiny 44-byte valid silent PCM WAV to switch iOS hardware channel to Media Playback
  const SILENT_WAV = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

  // Chill jazz-lofi chord progression (Hz): Dm9 -> G13 -> Cmaj9 -> A7b9
  const CHORDS = [
    [146.83, 220.00, 261.63, 329.63], // Dm9
    [196.00, 246.94, 329.63, 392.00], // G13
    [130.81, 196.00, 246.94, 293.66], // Cmaj9
    [110.00, 196.00, 261.63, 311.13]  // A7b9
  ];

  function setupMaster(c) {
    if (masterOut) return masterOut;
    // Soft compressor + master gain so mobile speakers sound loud & clear without clipping
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    comp.attack.value = 0.005;
    comp.release.value = 0.15;

    const gain = c.createGain();
    gain.gain.value = 1.15;
    comp.connect(gain);
    gain.connect(c.destination);
    masterOut = comp;
    return masterOut;
  }

  function unlock() {
    // 1. Tell iOS 17+ Safari / PWA to play audio even when side Silent Switch is ON
    try {
      if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
        navigator.audioSession.type = 'playback';
      }
    } catch (e) {}

    // 2. Play silent HTML5 <audio> pulse inside user gesture (unlocks iOS < 17 media channel)
    if (!unlocked) {
      try {
        if (!htmlUnlockEl) {
          htmlUnlockEl = new Audio(SILENT_WAV);
          htmlUnlockEl.setAttribute('playsinline', '');
          htmlUnlockEl.volume = 0.01;
        }
        const p = htmlUnlockEl.play();
        if (p && p.catch) p.catch(() => {});
      } catch (e) {}
    }

    // 3. Create & resume AudioContext synchronously within user gesture
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      setupMaster(ctx);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    // 4. Play 1-sample silent buffer in Web Audio to guarantee iOS unlock
    if (!unlocked && ctx) {
      try {
        const b = ctx.createBuffer(1, 1, 22050);
        const s = ctx.createBufferSource();
        s.buffer = b;
        s.connect(ctx.destination);
        s.start(0);
        unlocked = true;
      } catch (e) {}
    }
    return ctx;
  }

  function ensureCtx() {
    if (!window.VibeCode.State.data.soundOn) return null;
    return unlock();
  }

  function withRunningCtx(fn) {
    const c = ensureCtx();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().then(() => {
        if (window.VibeCode.State.data.soundOn) fn(c);
      }).catch(() => {});
    } else {
      fn(c);
    }
  }

  // Auto-unlock audio on the user's very first touch/click anywhere in the app
  function bindAutoUnlock() {
    const once = () => {
      if (window.VibeCode.State && window.VibeCode.State.data.soundOn) {
        unlock();
        if (window.VibeCode.State.data.ambientMode && window.VibeCode.State.data.ambientMode !== 'off') {
          syncAmbient();
        }
      }
      window.removeEventListener('pointerdown', once, true);
      window.removeEventListener('touchstart', once, true);
      window.removeEventListener('keydown', once, true);
    };
    window.addEventListener('pointerdown', once, true);
    window.addEventListener('touchstart', once, true);
    window.addEventListener('keydown', once, true);
  }
  bindAutoUnlock();

  function tone(freq, dur, type, vol, slideTo) {
    withRunningCtx((c) => {
      const out = setupMaster(c);
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
      const v = Math.min(0.45, (vol || 0.14));
      gain.gain.setValueAtTime(v, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    });
  }

  // --- PROCEDURAL RAIN GENERATOR (100% Offline Filtered Brown/Pink Noise) ---
  function startRain(c) {
    if (rainNode) return;
    const out = setupMaster(c);
    const len = c.sampleRate * 3;
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.045 * white) / 1.045;
      data[i] = last * 3.2;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1100;
    bp.Q.value = 0.4;

    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3200;

    const g = c.createGain();
    g.gain.setValueAtTime(0.001, c.currentTime);
    g.gain.linearRampToValueAtTime(0.24, c.currentTime + 0.6);

    src.connect(bp);
    bp.connect(lp);
    lp.connect(g);
    g.connect(out);
    src.start();
    rainNode = src;
    rainGain = g;
  }

  function stopRain() {
    if (rainNode) {
      try { rainNode.stop(); rainNode.disconnect(); } catch (e) {}
      rainNode = null;
    }
    if (rainGain) {
      try { rainGain.disconnect(); } catch (e) {}
      rainGain = null;
    }
  }

  // --- PROCEDURAL 32-BIT LO-FI CHORDS ---
  function playLofiBar() {
    const s = window.VibeCode.State.data;
    if (!s.soundOn || (s.ambientMode !== 'lofi' && s.ambientMode !== 'both')) return;
    withRunningCtx((c) => {
      const out = setupMaster(c);
      const now = c.currentTime;
      const chord = CHORDS[chordStep % CHORDS.length];
      chordStep += 1;

      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1450;
      lp.connect(out);

      chord.forEach((f, idx) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f * (1 + (Math.random() - 0.5) * 0.004), now);
        const t0 = now + idx * 0.045;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.085, t0 + 0.12);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.25);
        osc.connect(g);
        g.connect(lp);
        osc.start(t0);
        osc.stop(t0 + 2.3);
      });

      // Warm lo-fi kick on beat 1 & 3
      [0, 1.2].forEach(offset => {
        const k = c.createOscillator();
        const kg = c.createGain();
        k.type = 'sine';
        k.frequency.setValueAtTime(105, now + offset);
        k.frequency.exponentialRampToValueAtTime(42, now + offset + 0.14);
        kg.gain.setValueAtTime(0.22, now + offset);
        kg.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.16);
        k.connect(kg);
        kg.connect(out);
        k.start(now + offset);
        k.stop(now + offset + 0.18);
      });
    });
  }

  function startLofi() {
    if (lofiTimer) return;
    playLofiBar();
    lofiTimer = setInterval(playLofiBar, 2400);
  }

  function stopLofi() {
    if (lofiTimer) {
      clearInterval(lofiTimer);
      lofiTimer = null;
    }
  }

  // --- FOUNDING PLAYER EXCLUSIVE: 💖 ARIA'S 32-BIT MUSIC BOX ---
  function playMusicBoxNote() {
    const s = window.VibeCode.State.data;
    if (!s.soundOn || s.ambientMode !== 'musicbox' || !s.isFounder) return;
    withRunningCtx((c) => {
      const out = setupMaster(c);
      const now = c.currentTime;
      const idx = mbStep % MUSIC_BOX_MELODY.length;
      const freq = MUSIC_BOX_MELODY[idx];
      mbStep += 1;

      // Crystalline music-box tine (fundamental + gentle 2x shimmer overtone)
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 1.4);

      const hi = c.createOscillator();
      const hg = c.createGain();
      hi.type = 'sine';
      hi.frequency.setValueAtTime(freq * 2, now);
      hg.gain.setValueAtTime(0.0001, now);
      hg.gain.linearRampToValueAtTime(0.025, now + 0.01);
      hg.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      hi.connect(hg);
      hg.connect(out);
      hi.start(now);
      hi.stop(now + 0.6);

      // Warm soft felt-piano bass root every 4 notes
      if (idx % 4 === 0) {
        const bf = MUSIC_BOX_BASS[Math.floor(idx / 4) % MUSIC_BOX_BASS.length];
        const b = c.createOscillator();
        const bg = c.createGain();
        b.type = 'triangle';
        b.frequency.setValueAtTime(bf, now);
        bg.gain.setValueAtTime(0.0001, now);
        bg.gain.linearRampToValueAtTime(0.065, now + 0.08);
        bg.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
        b.connect(bg);
        bg.connect(out);
        b.start(now);
        b.stop(now + 2.5);
      }
    });
  }

  function startMusicBox() {
    if (musicBoxTimer) return;
    playMusicBoxNote();
    musicBoxTimer = setInterval(playMusicBoxNote, 680);
  }

  function stopMusicBox() {
    if (musicBoxTimer) {
      clearInterval(musicBoxTimer);
      musicBoxTimer = null;
    }
  }

  function syncAmbient() {
    const s = window.VibeCode.State.data;
    if (s.ambientMode === 'musicbox' && !s.isFounder) s.ambientMode = 'off';
    const mode = s.soundOn ? (s.ambientMode || 'off') : 'off';
    if (mode === 'off') {
      stopRain();
      stopLofi();
      stopMusicBox();
      return;
    }
    withRunningCtx((c) => {
      const cur = s.soundOn ? (s.ambientMode || 'off') : 'off';
      if (cur === 'rain' || cur === 'both') startRain(c); else stopRain();
      if (cur === 'lofi' || cur === 'both') startLofi(); else stopLofi();
      if (cur === 'musicbox' && s.isFounder) startMusicBox(); else stopMusicBox();
    });
  }

  function cycleAmbient() {
    const s = window.VibeCode.State.data;
    const order = s.isFounder ? ['off', 'rain', 'lofi', 'both', 'musicbox'] : ['off', 'rain', 'lofi', 'both'];
    const idx = order.indexOf(s.ambientMode || 'off');
    s.ambientMode = order[(idx + 1) % order.length];
    if (s.ambientMode !== 'off' && !s.soundOn) s.soundOn = true;
    unlock();
    syncAmbient();
    if (s.ambientMode === 'musicbox') warmChime();
    else if (s.ambientMode !== 'off') confirmChime();
    window.VibeCode.Storage.save();
    return s.ambientMode;
  }

  function haptic(pattern) {
    try {
      const s = window.VibeCode.State && window.VibeCode.State.data;
      if (!s || !s.soundOn) return;
      if (navigator && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (e) {}
  }

  function confirmChime() {
    tone(587.33, 0.08, 'triangle', 0.18, 880);
  }

  const FLOW_NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];

  function keyClick(isCrit, comboStep) {
    const s = window.VibeCode.State && window.VibeCode.State.data;
    const prof = (s && s.keyProfile) || 'tactile';
    if (prof === 'thocky') {
      const low = 132 + Math.random() * 24;
      tone(low, 0.048, 'sine', 0.24, low * 0.52);
      tone(480 + Math.random() * 120, 0.015, 'triangle', 0.055, 240);
    } else if (prof === 'clicky') {
      const mid = 255 + Math.random() * 55;
      tone(mid, 0.030, 'triangle', 0.17, mid * 0.5);
      tone(2050 + Math.random() * 550, 0.014, 'square', 0.085, 1100);
    } else {
      const pitch = 210 + Math.random() * 65;
      tone(pitch, 0.036, 'triangle', 0.18, pitch * 0.5);
      tone(1450 + Math.random() * 420, 0.016, 'square', 0.065, 720);
    }
    if (comboStep && comboStep > 0) {
      const note = FLOW_NOTES[Math.min(FLOW_NOTES.length - 1, comboStep - 1)];
      tone(note, 0.055, 'sine', 0.075, note * 1.03);
    }
    if (isCrit) {
      haptic(8);
      setTimeout(() => tone(680, 0.12, 'triangle', 0.24, 1020), 22);
    }
  }

  function buy() {
    haptic(6);
    tone(440, 0.08, 'triangle', 0.20, 660);
    setTimeout(() => tone(660, 0.10, 'triangle', 0.18, 880), 55);
  }

  function bugFix(streak) {
    haptic(12);
    const mult = 1 + Math.min(8, Math.max(0, streak || 0)) * 0.04;
    tone(520 * mult, 0.09, 'sawtooth', 0.16, 880 * mult);
    setTimeout(() => tone(880 * mult, 0.13, 'triangle', 0.20, 1180 * mult), 65);
  }

  function alarm() {
    haptic([24, 30, 24]);
    tone(740, 0.15, 'sawtooth', 0.18, 520);
    setTimeout(() => tone(740, 0.15, 'sawtooth', 0.18, 520), 180);
  }

  function errorBuzz() {
    haptic([20, 25, 20]);
    tone(190, 0.17, 'sawtooth', 0.18, 120);
  }

  function keyMiss() {
    tone(145, 0.05, 'sawtooth', 0.11, 95);
  }

  function pomodoroBell() {
    haptic([15, 35, 20]);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => tone(f, 0.35, 'sine', 0.22), idx * 140);
    });
  }

  function mergeFanfare() {
    haptic([15, 35, 20]);
    [440, 554, 659, 880].forEach((f, idx) => {
      setTimeout(() => tone(f, 0.20, 'triangle', 0.22), idx * 75);
    });
  }

  function warmChime() {
    [523.25, 659.25, 783.99, 987.77].forEach((f, idx) => {
      setTimeout(() => tone(f, 0.26, 'sine', 0.14), idx * 65);
    });
  }

  return {
    unlock,
    haptic,
    confirmChime,
    warmChime,
    keyClick,
    keyMiss,
    pomodoroBell,
    buy,
    bugFix,
    alarm,
    errorBuzz,
    mergeFanfare,
    syncAmbient,
    cycleAmbient
  };
})();
