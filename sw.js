/* 《一条路，走到百年》离线 Service Worker
 * 策略：核心壳预缓存；同源资源 stale-while-revalidate；页面导航网络优先、失败回退缓存。
 * 仅缓存同源 GET 请求，不拦截跨域请求。 */
const VER = 'cv-v2.0.14';
const RT = 'cv-v2.0.14-runtime';
const CORE = [
  './',
  './index.html',
  './css/style.css?v=2.0.14',
  './favicon.svg',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/webp-map.js?v=2.0.14',
  './js/vendor/qrcode.js?v=2.0.14',
  './js/data.js?v=2.0.14',
  './js/wall.js?v=2.0.14',
  './js/film.js?v=2.0.14',
  './js/main.js?v=2.0.14',
  './assets/bg-ornament.svg?v=2.0.14',
  './assets/bg-grain.svg?v=2.0.14',
  './assets/media/film-wave.json'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VER).then(function (c) {
      return c.addAll(CORE.map(function (u) { return new Request(u, { cache: 'reload' }); }));
    }).catch(function () {}).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VER && k !== RT; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);

  /* 跨域 CDN 资源（jsDelivr）：运行时缓存，保持离线可用 */
  if (url.origin !== location.origin) {
    if (/jsdelivr\.net$/.test(url.hostname) && /^(image|style|script|font)$/.test(req.destination)) {
      e.respondWith(
        caches.open(RT).then(function (cache) {
          return cache.match(req).then(function (hit) {
            if (hit) return hit;
            return fetch(req).then(function (res) {
              if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
              return res;
            }).catch(function () { return hit; });
          });
        })
      );
    }
    return;
  }

  // 页面导航：网络优先，离线回退缓存
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(VER).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || caches.match('./index.html');
        });
      })
    );
    return;
  }

  // 其他同源资源：stale-while-revalidate
  e.respondWith(
    caches.open(VER).then(function (cache) {
      return cache.match(req).then(function (hit) {
        var net = fetch(req).then(function (res) {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(function () { return hit; });
        return hit || net;
      });
    })
  );
});
