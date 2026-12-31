// Private Vault for Aria's 🔒 Private Chat:
// 1. Salted PIN Hash (never stores raw PIN)
// 2. AES-GCM 256-bit Encryption (Web Crypto PBKDF2) with salted fallback for file://
// 3. Incognito / Ephemeral mode (RAM-only, auto-wipes on close!)
window.VibeCode = window.VibeCode || {};

window.VibeCode.PrivateVault = (function () {
  const VAULT_KEY = 'vibecode_private_vault_v1';
  const META_KEY  = 'vibecode_private_meta_v1';
  const DEVICE_PEPPER = 'VC#AriaVault$2026!';

  let unlockedPin = null;   // Held strictly in RAM while drawer is open & unlocked
  let incognito = false;    // When true, nothing is written to localStorage and RAM wipes on close

  function getMeta() {
    try {
      const raw = localStorage.getItem(META_KEY);
      if (!raw) return { hasPin: false, salt: '', pinHash: '', incognito: false };
      const p = JSON.parse(raw);
      return {
        hasPin: !!p.hasPin && !!p.pinHash,
        salt: p.salt || '',
        pinHash: p.pinHash || '',
        incognito: !!p.incognito
      };
    } catch (e) {
      return { hasPin: false, salt: '', pinHash: '', incognito: false };
    }
  }

  function saveMeta(m) {
    try { localStorage.setItem(META_KEY, JSON.stringify(m)); } catch (e) {}
  }

  function randB64(len) {
    const b = new Uint8Array(len);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(b);
    else for (let i = 0; i < len; i++) b[i] = Math.floor(Math.random() * 256);
    let s = '';
    for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s);
  }

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function bytesToB64(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function hasSubtle() {
    return !!(window.crypto && window.crypto.subtle);
  }

  async function hashPin(pin, salt) {
    const input = `${salt}:${pin}:${DEVICE_PEPPER}`;
    if (hasSubtle()) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
      return bytesToB64(new Uint8Array(buf));
    }
    // Fallback deterministic 64-bit hash for file:// without subtle
    let h1 = 0x811c9dc5, h2 = 0x9e3779b9;
    for (let i = 0; i < input.length; i++) {
      const c = input.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193);
      h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
    }
    return `${(h1 >>> 0).toString(16)}_${(h2 >>> 0).toString(16)}`;
  }

  async function deriveAesKey(secret, saltB64) {
    const keyMat = await window.crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret + ':' + DEVICE_PEPPER),
      'PBKDF2',
      false,
      ['deriveKey']
    );
    return window.crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: b64ToBytes(saltB64), iterations: 40000, hash: 'SHA-256' },
      keyMat,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  function fallbackXor(bytes, keyStr) {
    const out = new Uint8Array(bytes.length);
    let seed = 0x5f3759df;
    for (let i = 0; i < keyStr.length; i++) seed = Math.imul(seed ^ keyStr.charCodeAt(i), 0x27d4eb2d);
    for (let i = 0; i < bytes.length; i++) {
      seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
      out[i] = bytes[i] ^ ((seed >>> ((i & 3) * 8)) & 255);
    }
    return out;
  }

  function activeSecret(meta) {
    return unlockedPin || (meta.salt || 'local_default_vault');
  }

  async function saveEncryptedMessages(list) {
    const meta = getMeta();
    if (incognito || meta.incognito) {
      // Incognito: never persist to disk!
      return;
    }
    try {
      if (!meta.salt) {
        meta.salt = randB64(12);
        saveMeta(meta);
      }
      const plainBytes = new TextEncoder().encode(JSON.stringify(list || []));
      if (hasSubtle()) {
        const iv = new Uint8Array(12);
        window.crypto.getRandomValues(iv);
        const key = await deriveAesKey(activeSecret(meta), meta.salt);
        const ct = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plainBytes);
        localStorage.setItem(VAULT_KEY, JSON.stringify({
          alg: 'AES-GCM',
          iv: bytesToB64(iv),
          ct: bytesToB64(new Uint8Array(ct))
        }));
      } else {
        const iv = randB64(8);
        const ct = fallbackXor(plainBytes, activeSecret(meta) + ':' + iv);
        localStorage.setItem(VAULT_KEY, JSON.stringify({
          alg: 'XOR',
          iv,
          ct: bytesToB64(ct)
        }));
      }
    } catch (e) {}
  }

  async function loadEncryptedMessages() {
    const meta = getMeta();
    if (incognito || meta.incognito) return [];
    try {
      const raw = localStorage.getItem(VAULT_KEY);
      if (!raw) return [];
      const box = JSON.parse(raw);
      if (box.alg === 'AES-GCM' && hasSubtle()) {
        const key = await deriveAesKey(activeSecret(meta), meta.salt);
        const pt = await window.crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: b64ToBytes(box.iv) },
          key,
          b64ToBytes(box.ct)
        );
        return JSON.parse(new TextDecoder().decode(pt)) || [];
      } else if (box.alg === 'XOR') {
        const pt = fallbackXor(b64ToBytes(box.ct), activeSecret(meta) + ':' + box.iv);
        return JSON.parse(new TextDecoder().decode(pt)) || [];
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  function hasPin() {
    return getMeta().hasPin;
  }

  function isLocked() {
    return hasPin() && unlockedPin === null;
  }

  function lock() {
    unlockedPin = null;
  }

  async function unlock(pin) {
    const meta = getMeta();
    if (!meta.hasPin) return true;
    const h = await hashPin(String(pin || '').trim(), meta.salt);
    if (h === meta.pinHash) {
      unlockedPin = String(pin).trim();
      return true;
    }
    return false;
  }

  async function setPin(newPin, currentMessages) {
    const clean = String(newPin || '').trim();
    if (!/^\d{4,6}$/.test(clean)) return false;
    const meta = getMeta();
    meta.salt = randB64(12);
    meta.pinHash = await hashPin(clean, meta.salt);
    meta.hasPin = true;
    saveMeta(meta);
    unlockedPin = clean;
    await saveEncryptedMessages(currentMessages || []);
    return true;
  }

  async function removePin(currentMessages) {
    const meta = getMeta();
    meta.hasPin = false;
    meta.pinHash = '';
    meta.salt = randB64(12);
    saveMeta(meta);
    unlockedPin = null;
    await saveEncryptedMessages(currentMessages || []);
  }

  function wipeVaultAndResetPin() {
    try {
      localStorage.removeItem(VAULT_KEY);
      localStorage.removeItem(META_KEY);
    } catch (e) {}
    unlockedPin = null;
    incognito = false;
  }

  function clearMessagesOnly() {
    try { localStorage.removeItem(VAULT_KEY); } catch (e) {}
  }

  function isIncognito() {
    return incognito || getMeta().incognito;
  }

  function setIncognito(flag) {
    incognito = !!flag;
    const meta = getMeta();
    meta.incognito = incognito;
    saveMeta(meta);
    if (incognito) clearMessagesOnly();
  }

  // Strip any legacy plaintext privateHistory out of main state immediately on boot
  function scrubLegacyPlaintext() {
    const s = window.VibeCode.State && window.VibeCode.State.data;
    if (s && s.assistant && Array.isArray(s.assistant.privateHistory) && s.assistant.privateHistory.length > 0) {
      s.assistant.privateHistory = [];
      if (window.VibeCode.Storage) window.VibeCode.Storage.save();
    }
  }

  return {
    hasPin,
    isLocked,
    lock,
    unlock,
    setPin,
    removePin,
    wipeVaultAndResetPin,
    clearMessagesOnly,
    saveEncryptedMessages,
    loadEncryptedMessages,
    isIncognito,
    setIncognito,
    scrubLegacyPlaintext
  };
})();
