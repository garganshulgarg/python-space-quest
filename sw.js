// Keeps a copy of the app so it works without internet. Fresh files win when online.
const CACHE = 'python-quest-v1';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'vendor/micropython.mjs', 'vendor/micropython.wasm', 'vendor/three.js',
  'src/app.js', 'src/styles.css', 'src/store.js', 'src/progress.js',
  ...['index', 'talk', 'move', 'memory', 'loops', 'choices', 'board'].map((n) => `src/curriculum/${n}.js`),
  ...['grid', 'pyfiles', 'execute', 'worker', 'runner', 'scan', 'explain', 'judge'].map((n) => `src/engine/${n}.js`),
  ...['kit', 'robot', 'island', 'chip', 'planets', 'stage'].map((n) => `src/scene/${n}.js`),
  ...['dom', 'sound', 'editor', 'buddy', 'playback', 'dialogs', 'level', 'home'].map((n) => `src/ui/${n}.js`),
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('python-quest-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(request)
    .then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy));
      }
      return response;
    })
    .catch(() => caches.match(request, { ignoreSearch: true })));
});
