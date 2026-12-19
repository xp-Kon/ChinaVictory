/* 《一条路，走到百年》离线 Service Worker
 * 策略：核心壳预缓存；页面与静态资源立即读缓存并后台更新。
 * GitHub Pages 环境同时缓存多个 jsDelivr 边缘节点上的同版本资源；本地环境只走本地同源文件。 */
const VER = 'cv-v2.0.39';
const CDN_ROOTS = [
  'https://gcore.jsdelivr.net/gh/xp-Kon/ChinaVictory@v2.0.39/',
  'https://testingcf.jsdelivr.net/gh/xp-Kon/ChinaVictory@v2.0.39/',
  'https://fastly.jsdelivr.net/gh/xp-Kon/ChinaVictory@v2.0.39/',
  'https://cdn.jsdelivr.net/gh/xp-Kon/ChinaVictory@v2.0.39/'
];
const USE_CDN = self.location.hostname === 'xp-kon.github.io';
const LOCAL_ROOT = new URL('./', self.location.href).href;
const RES_ROOT = USE_CDN ? CDN_ROOTS[0] : LOCAL_ROOT;
const CORE_PATHS = [
  'css/style.css?v=2.0.39',
  'favicon.svg',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'js/webp-map.js?v=2.0.39',
  'js/vendor/qrcode.js?v=2.0.39',
  'js/data.js?v=2.0.39',
  'js/wall.js?v=2.0.39',
  'js/film.js?v=2.0.39',
  'js/main.js?v=2.0.39',
  'assets/bg-ornament.svg?v=2.0.39',
  'assets/bg-grain.svg?v=2.0.39',
  'assets/media/film-wave.json'
];
const CORE = [
  './',
  './index.html'
].concat(CORE_PATHS.map(function (path) { return RES_ROOT + path; }));

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VER).then(function (c) {
      return Promise.all(CORE.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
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
  var remoteAsset = CDN_ROOTS.some(function (root) {
    return req.url.indexOf(root) === 0;
  });

  /* 只接管站内同源资源和固定版本的 jsDelivr 静态资源 */
  if (url.origin !== location.origin && !remoteAsset) return;
  /* Range 请求由浏览器直接与源站协商，避免把 206 分段响应当作完整资源缓存 */
  if (req.headers.has('range')) return;

  // 页面导航：缓存优先并后台更新；首次访问仍需等待 GitHub Pages 返回 HTML
  if (req.mode === 'navigate') {
    var navCache = caches.open(VER);
    var network = fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(VER).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () { return null; });
    e.waitUntil(network.then(function () {}));
    e.respondWith(navCache.then(function (cache) {
      return cache.match(req).then(function (hit) {
        if (hit) return hit;
        return network.then(function (res) {
          if (res && res.ok) return res;
          return cache.match('./index.html').then(function (fallback) {
            return fallback || res || Response.error();
          });
        });
      });
    }));
    return;
  }

  function networkRequest() {
    /* CDN 支持 CORS；统一取可检查状态的 200 响应，便于严格只缓存完整资源 */
    if (remoteAsset && req.mode === 'no-cors') {
      return new Request(req.url, { mode: 'cors', credentials: 'omit' });
    }
    return req;
  }

  // 其他静态资源：缓存优先并后台更新
  var cachePromise = caches.open(VER);
  var hitPromise = cachePromise.then(function (cache) { return cache.match(req); });
  var netPromise = cachePromise.then(function (cache) {
    return fetch(networkRequest()).then(function (res) {
      if (res && res.status === 200) cache.put(req, res.clone());
      return res;
    });
  });
  e.waitUntil(netPromise.catch(function () {}));
  e.respondWith(hitPromise.then(function (hit) {
    return hit || netPromise;
  }));
});
