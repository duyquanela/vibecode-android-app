// iOS Safari & Cloudflare Pages safe Offline Service Worker for VibeCode Empire PWA
const CACHE_NAME = 'vibecode-empire-pwa-v17';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png',
  './css/themes.css',
  './css/style.css',
  './js/core/bignum.js',
  './js/core/i18n.js',
  './js/core/state.js',
  './js/core/storage.js',
  './js/core/privateVault.js',
  './js/core/aiBridge.js',
  './js/data/codeSnippets.js',
  './js/data/upgrades.js',
  './js/data/vibeSystems.js',
  './js/data/courses.js',
  './js/data/devEvents.js',
  './js/engine/progression.js',
  './js/engine/economy.js',
  './js/engine/prestige.js',
  './js/engine/loop.js',
  './js/ui/audio.js',
  './js/ui/deskCanvas.js',
  './js/ui/editor.js',
  './js/ui/logs.js',
  './js/ui/eventsUi.js',
  './js/ui/ariaExtras.js',
  './js/ui/assistantUi.js',
  './js/ui/botsUi.js',
  './js/ui/learnView.js',
  './js/ui/roadmapView.js',
  './js/ui/pomodoroUi.js',
  './js/ui/stockUi.js',
  './js/ui/views.js',
  './js/main.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Never intercept external API calls (Gemini / OpenAI)
  if (url.origin !== self.location.origin) return;

  // For HTML page navigations, use network-first to avoid iOS Safari redirect issues on Cloudflare Pages
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Network-first for code/styles so updates apply immediately on first reload; falls back to cache offline
  event.respondWith(
    fetch(req).then((resp) => {
      if (resp && resp.status === 200 && resp.type === 'basic' && !resp.redirected) {
        const clone = resp.clone();
        caches.open(CACHE_NAME).then((c) => c.put(req, clone));
      }
      return resp;
    }).catch(() => caches.match(req))
  );
});
