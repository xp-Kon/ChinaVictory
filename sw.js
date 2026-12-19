/* 《一条路，走到百年》离线 Service Worker
 * 策略：核心壳预缓存；同源资源 stale-while-revalidate；页面导航网络优先、失败回退缓存。
 * 仅缓存同源 GET 请求，不拦截或混用跨域资源。 */
const VER = 'cv-v2.0.36';
const CORE = [
  './',
  './index.html',
  './css/style.css?v=2.0.36',
  './favicon.svg',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/webp-map.js?v=2.0.36',
  './js/vendor/qrcode.js?v=2.0.36',
  './js/data.js?v=2.0.36',
  './js/wall.js?v=2.0.36',
  './js/film.js?v=2.0.36',
  './js/main.js?v=2.0.36',
  './assets/bg-ornament.svg?v=2.0.36',
  './assets/bg-grain.svg?v=2.0.36',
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
      return Promise.all(keys.filter(function (k) { return k !== VER; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);

  /* 页面、脚本、样式与媒体全部同源；跨域请求交还浏览器处理 */
  if (url.origin !== location.origin) return;
  /* Range 请求由浏览器直接与源站协商，避免把 206 分段响应当作完整资源缓存 */
  if (req.headers.has('range')) return;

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
          if (res && res.status === 200) cache.put(req, res.clone());
          return res;
        }).catch(function () { return hit; });
        return hit || net;
      });
    })
  );
});
