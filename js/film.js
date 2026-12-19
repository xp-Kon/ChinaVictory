/* 卷二 ·《百秒百年》—— 100 秒 9 篇章 Canvas 动态影像 + 本地原创管弦配乐（HTMLAudioElement） */
(function () {
  'use strict';

  const W = 1280, H = 720, DURATION = 100;
  const SHORT_YEARS = ['1927', '1927', '1929', '1934—36', '1937—45', '1949', '1950—53', '2012—22', '2027'];

  let canvas, ctx, stage, wrapEl;
  let chapters = [];
  let dpr = 1, scale = 1, offX = 0, offY = 0;
  let time = 0, playing = false, ended = false, muted = false, rafId = 0, lastTs = 0;
  let curChapter = -1;
  let audio = null, audioSourceReady = false, audioSourceLoading = false, audioObjectUrl = '';
  let dragging = false, uiLast = 0, lastAudioSync = 0;
  let bgLayers = [], photoFrame = null, photoLayers = [], lastCanvasSig = '';
  let qPlanT = -1, qPlan = [];
  const REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const els = {};

  /* ---------- 工具 ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeOut(t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 3); }
  function assetUrl(src) {
    return src && window.CV_ASSET_URL ? window.CV_ASSET_URL(src) : src;
  }
  function assetFallback(src) {
    return window.CV_ASSET_FALLBACK_URL ? window.CV_ASSET_FALLBACK_URL(src) : '';
  }
  function assetSources(src) {
    const primary = assetUrl(src);
    if (!primary) return [];
    const fallbacks = window.CV_ASSET_FALLBACK_URLS
      ? window.CV_ASSET_FALLBACK_URLS(primary)
      : [assetFallback(primary)];
    return [primary].concat(fallbacks).filter(function (url, index, list) {
      return !!url && list.indexOf(url) === index;
    });
  }
  function setAssetImage(img, src) {
    const sources = assetSources(src);
    const token = (img._assetSourceToken || 0) + 1;
    img._assetSourceToken = token;
    let sourceIndex = 0;
    img.onerror = function () {
      if (img._assetSourceToken !== token) return;
      sourceIndex += 1;
      if (sourceIndex < sources.length) img.src = sources[sourceIndex];
      else img.onerror = null;
    };
    if (sources.length) img.src = sources[0];
    else img.removeAttribute('src');
  }
  function makeRand(seed) {
    let s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  const starField = (function () {
    const r = makeRand(91), a = [];
    for (let i = 0; i < 150; i++) a.push({ x: r() * W, y: r() * H * 0.78, r: 0.6 + r() * 2, p: r() * Math.PI * 2, s: 0.4 + r() * 1.8 });
    return a;
  })();

  const starGroups = (function () {
    if (!window.Path2D) return null;
    const groups = [];
    for (let g = 0; g < 6; g++) {
      groups.push({ path: new Path2D(), sum: 0, count: 0, phase: (g + 0.5) * Math.PI / 3 });
    }
    starField.forEach(function (s) {
      const g = groups[Math.min(5, Math.floor(s.p / (Math.PI * 2) * 6))];
      g.path.moveTo(s.x + s.r, s.y);
      g.path.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      g.sum += s.s;
      g.count++;
    });
    groups.forEach(function (g) { g.speed = g.count ? g.sum / g.count : 1; });
    return groups;
  })();

  const snowField = (function () {
    const r = makeRand(2026), a = [];
    for (let i = 0; i < 95; i++) a.push({ x: r() * W, y: r() * H, r: 1.2 + r() * 2.8, sp: 26 + r() * 62, ph: r() * 6.28, a: 0.25 + r() * 0.55 });
    return a;
  })();

  const snowGroups = [0, 1, 2, 3].map(function () { return { items: [], a: 0 }; });
  snowField.forEach(function (f) {
    const g = snowGroups[Math.min(3, Math.floor((f.a - 0.25) / 0.55 * 4))];
    g.items.push(f);
    g.a += f.a;
  });
  snowGroups.forEach(function (g) { if (g.items.length) g.a /= g.items.length; });

  const emberField = (function () {
    const r = makeRand(1927), a = [];
    for (let i = 0; i < 48; i++) a.push({ x: r() * W, sp: 0.04 + r() * 0.12, ph: r(), r: 1.4 + r() * 2.4, a: 0.35 + r() * 0.55 });
    return a;
  })();
  const emberPositions = new Float32Array(emberField.length * 2);
  const emberBuckets = [[], [], [], []];
  const emberAlphaSums = [0, 0, 0, 0];

  /* ---------- 氛围粒子（仅环境光点，不含任何代码绘制的具象形状） ---------- */
  function drawStars(c, t, intensity) {
    c.save();
    c.fillStyle = '#f6e3b4';
    if (starGroups) {
      starGroups.forEach(function (g) {
        c.globalAlpha = (0.3 + 0.7 * Math.abs(Math.sin(t * g.speed + g.phase))) * intensity;
        c.fill(g.path);
      });
      c.restore();
      return;
    }
    for (let i = 0; i < starField.length; i++) {
      const s = starField[i];
      c.globalAlpha = (0.3 + 0.7 * Math.abs(Math.sin(t * s.s + s.p))) * intensity;
      c.beginPath(); c.arc(s.x, s.y, s.r, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  function drawSnow(c, t, intensity) {
    c.save();
    c.fillStyle = '#f5efe2';
    snowGroups.forEach(function (group) {
      if (!group.items.length) return;
      c.globalAlpha = group.a * intensity;
      c.beginPath();
      group.items.forEach(function (f) {
        const y = ((f.y + t * f.sp) % (H + 30)) - 15;
        const x = ((f.x + Math.sin(t * 0.8 + f.ph) * 26) % W + W) % W;
        c.moveTo(x + f.r, y);
        c.arc(x, y, f.r, 0, Math.PI * 2);
      });
      c.fill();
    });
    c.restore();
  }

  function drawEmbers(c, t, intensity) {
    for (let b = 0; b < emberBuckets.length; b++) {
      emberBuckets[b].length = 0;
      emberAlphaSums[b] = 0;
    }
    for (let i = 0; i < emberField.length; i++) {
      const e = emberField[i];
      const cyc = (t * e.sp + e.ph) % 1;
      emberPositions[i * 2] = ((e.x + Math.sin(t * 0.8 + e.ph * 9) * 34) % W + W) % W;
      emberPositions[i * 2 + 1] = H - cyc * H * 0.75;
      const b = Math.min(3, Math.floor(cyc * 4));
      emberBuckets[b].push(i);
      emberAlphaSums[b] += e.a;
    }
    c.save();
    c.fillStyle = '#ffbe6e';
    emberBuckets.forEach(function (bucket, b) {
      if (!bucket.length) return;
      c.globalAlpha = (1 - (b + 0.5) / 4) * intensity * (emberAlphaSums[b] / bucket.length);
      c.beginPath();
      bucket.forEach(function (i) {
        const x = emberPositions[i * 2];
        const y = emberPositions[i * 2 + 1];
        const r = emberField[i].r;
        c.moveTo(x + r, y);
        c.arc(x, y, r, 0, Math.PI * 2);
      });
      c.fill();
    });
    c.restore();
  }

  /* ---------- 九个篇章：真实史料照片 Ken Burns 蒙太奇 ----------
     画面全部由各节点的史料图集（Wikimedia Commons 公共领域 / CC 许可）驱动，
     Canvas 仅负责背景色调、氛围粒子与文字，不再绘制任何具象形状。 */
  const SCENE_CONF = [
    { bg: ['#420c18', '#1c070d', '#070305'], radial: true,  stars: 0.85, snow: 0,   embers: 0.8 },
    { bg: ['#321216', '#180a0f', '#070405'], radial: true,  stars: 0.45, snow: 0,   embers: 0.6 },
    { bg: ['#241c30', '#160c16', '#080508'], radial: false, stars: 0.8,  snow: 0.8, embers: 0 },
    { bg: ['#2a1220', '#170913', '#09050a'], radial: false, stars: 0.85, snow: 0.9, embers: 0 },
    { bg: ['#3a0a12', '#25080d', '#0c0407'], radial: false, stars: 0,    snow: 0,   embers: 0.8 },
    { bg: ['#5a1216', '#3a0d12', '#14060a'], radial: false, stars: 0.35, snow: 0,   embers: 0.5 },
    { bg: ['#12243a', '#0b1420', '#06080d'], radial: false, stars: 0.75, snow: 0.9, embers: 0 },
    { bg: ['#081624', '#050c16', '#020408'], radial: false, stars: 1,    snow: 0,   embers: 0 },
    { bg: ['#2e0b16', '#41101a', '#150609'], radial: false, stars: 0.6,  snow: 0,   embers: 0.5 }
  ];

  function paintBg(c, conf) {
    let g;
    if (conf.radial) {
      g = c.createRadialGradient(640, 320, 40, 640, 320, 780);
    } else {
      g = c.createLinearGradient(0, 0, 0, H);
    }
    conf.bg.forEach(function (col, i) { g.addColorStop(i / (conf.bg.length - 1), col); });
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }

  const sceneBgCache = [];
  function prepareBg(idx, conf) {
    if (sceneBgCache[idx]) return;
    const layer = document.createElement('canvas');
    layer.width = W;
    layer.height = H;
    paintBg(layer.getContext('2d'), conf);
    sceneBgCache[idx] = layer;
  }
  function drawBg(c, idx, conf) {
    prepareBg(idx, conf);
    c.drawImage(sceneBgCache[idx], 0, 0);
  }

  /* ---------- 统一帧绘制 ---------- */
  function paintHeader(c, idx) {
    const ch = chapters[idx];
    c.save();
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
    c.fillStyle = 'rgba(232,195,106,0.88)';
    c.font = '500 20px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    c.fillText('0' + (idx + 1) + ' / 09  ·  ' + ch.title, 84, 102);

    const grad = c.createLinearGradient(84, 0, 660, 0);
    grad.addColorStop(0, '#fff3cf');
    grad.addColorStop(1, '#e8c36a');
    c.fillStyle = grad;
    c.shadowColor = 'rgba(0,0,0,0.55)';
    c.shadowBlur = 18;
    c.font = '800 74px "Noto Serif CJK SC", "Songti SC", serif';
    c.fillText(ch.year, 80, 188);
    c.restore();

    c.save();
    c.textAlign = 'right';
    c.textBaseline = 'alphabetic';
    c.fillStyle = 'rgba(245,239,226,0.5)';
    c.font = '400 18px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    c.fillText('1927 — 2027', 1196, 82);
    c.restore();
  }

  const headerCache = [];
  function prepareHeader(idx) {
    if (idx < 0 || idx >= chapters.length || headerCache[idx]) return;
    const layer = document.createElement('canvas');
    layer.width = W * 2;
    layer.height = 230 * 2;
    const g = layer.getContext('2d');
    g.scale(2, 2);
    paintHeader(g, idx);
    headerCache[idx] = layer;
  }
  function drawHeader(c, idx) {
    prepareHeader(idx);
    c.drawImage(headerCache[idx], 0, 0, W, 230);
  }

  function deferTask(fn) {
    if (window.requestIdleCallback) window.requestIdleCallback(fn, { timeout: 500 });
    else window.setTimeout(fn, 40);
  }

  /* ---------- 史料照片蒙太奇（Wikimedia Commons 公共领域 / CC 许可，逐张署名） ----------
     按篇章惰性加载：仅加载当前/前后篇章所需照片，首屏不预拉全部 51 张 */
  let photoSets = [];

  function filmBgSrc(src) {
    return (src || '')
      .replace(/(^|\/)assets\/photos\//, '$1assets/film-bg/')
      .replace(/\.(?:jpe?g|png|webp)(?:\?.*)?$/i, '.webp');
  }

  function photoFallbackSrc(src) {
    const match = /^(.*)\.webp(\?.*)?$/i.exec(src || '');
    return match ? match[1] + '.jpg' + (match[2] || '') : '';
  }

  function filmThumbSrc(src) {
    return (src || '').replace(/(^|\/)assets\/photos\//, '$1assets/photos/thumbs/');
  }

  function photoSources(src) {
    const fallback = photoFallbackSrc(src);
    const list = fallback && fallback !== src ? [src, fallback] : [src];
    const out = [];
    list.forEach(function (item) {
      assetSources(item).forEach(function (url) {
        if (url && out.indexOf(url) < 0) out.push(url);
      });
    });
    return out;
  }

  function preloadPhotos() {
    const nodes = (window.CV_DATA.nodes || []).filter(function (n) { return !!n.film; });
    photoSets = nodes.map(function (n) {
      const items = (n.gallery && n.gallery.length ? n.gallery : (n.photo ? [n.photo] : []));
      return items.map(function (it) { return { meta: it, img: null, ready: false }; });
    });
  }

  function loadPhotoImage(img, sources, done, fail) {
    const list = (sources || []).filter(Boolean);
    let sourceIndex = 0;
    let timer = 0;
    let generation = 0;
    let finished = false;
    function clearTimer() { if (timer) { clearTimeout(timer); timer = 0; } }
    function finish(ok, loaded) {
      if (finished) return;
      finished = true;
      clearTimer();
      img.onload = null;
      img.onerror = null;
      if (ok) done(loaded);
      else fail();
    }
    function next() {
      clearTimer();
      if (finished) return;
      if (sourceIndex >= list.length) { finish(false); return; }
      const current = ++generation;
      img.onload = function () {
        if (finished || current !== generation) return;
        clearTimer();
        if (img.decode) {
          img.decode().then(function () { finish(true, img); }, function () { finish(true, img); });
        } else {
          finish(true, img);
        }
      };
      img.onerror = function () {
        if (finished || current !== generation) return;
        clearTimer();
        sourceIndex += 1;
        next();
      };
      img.src = list[sourceIndex];
      timer = setTimeout(function () {
        if (finished || current !== generation) return;
        sourceIndex += 1;
        next();
      }, 5000);
    }
    next();
  }

  function ensurePhoto(set, i) {
    const it = set && set[i];
    if (!it) return;
    if (it.img && !it.failed) return;
    if (it.loading) return;
    if (it.failed && it.failedAt && Date.now() - it.failedAt < 4000) return;

    const src = (it.meta && it.meta.src) || '';
    const fullSources = photoSources(src);
    const previewSources = photoSources(filmThumbSrc(src));
    const token = {};
    it.loadToken = token;
    it.loading = true;
    it.failed = false;

    if (!it.bgImg) {
      const bgImg = new Image();
      bgImg.decoding = 'async';
      setAssetImage(bgImg, filmBgSrc(src));
      it.bgImg = bgImg;
    }

    function alive() { return it.loadToken === token; }
    function markReady(img) {
      if (!alive()) return;
      it.img = img;
      it.loading = false;
      it.failed = false;
      it.failedAt = 0;
      it.ready = true;
      if (canvas && ctx) draw(time);
    }
    function markFailed() {
      if (!alive()) return;
      it.loading = false;
      it.ready = false;
      it.failed = true;
      it.failedAt = Date.now();
      if (canvas && ctx) draw(time);
    }

    /* 480px 缩略图先解码显示；1280px 原尺寸在后台低优先级加载完成后无缝替换。 */
    function upgradeToFull() {
      if (!alive()) return;
      const full = new Image();
      full.decoding = 'async';
      full.fetchPriority = 'low';
      it.fullImg = full;
      loadPhotoImage(full, fullSources, function (loaded) {
        if (!alive()) return;
        it.img = loaded;
        it.ready = true;
        it.loading = false;
        it.fullLoaded = true;
        if (canvas && ctx) draw(time);
      }, function () {
        if (!alive()) return;
        it.fullImg = null;
        it.loading = false;
        if (!it.img) markFailed();
      });
    }

    const preview = new Image();
    preview.decoding = 'async';
    it.previewImg = preview;
    loadPhotoImage(preview, previewSources, function (loaded) {
      markReady(loaded);
      upgradeToFull();
    }, function () {
      if (!alive()) return;
      const full = new Image();
      full.decoding = 'async';
      it.fullImg = full;
      loadPhotoImage(full, fullSources, function (loaded) {
        markReady(loaded);
        it.fullLoaded = true;
        it.loading = false;
      }, markFailed);
    });
  }

  let warmedChapter = -1, warmedFull = false, filmActivated = false;
  /* 逐张空闲预载：避免一次创建多张大图导致解码峰值（播放起播/切章卡顿的来源之一） */
  const warmQueue = [];
  let warmScheduled = false;
  function drainWarmQueue() {
    warmScheduled = false;
    const job = warmQueue.shift();
    if (!job) return;
    if (job.type === 'photo') {
      job.item.queued = false;
      ensurePhoto(job.set, job.index);
    } else if (job.type === 'header') {
      prepareHeader(job.index);
    } else if (job.type === 'bg') {
      prepareBg(job.index, job.conf);
    } else if (job.type === 'final') {
      prepareFinalTitle();
    }
    if (warmQueue.length) scheduleWarmQueue();
  }
  function scheduleWarmQueue() {
    if (warmScheduled || !warmQueue.length) return;
    warmScheduled = true;
    if (window.requestIdleCallback) window.requestIdleCallback(drainWarmQueue, { timeout: 300 });
    else window.setTimeout(drainWarmQueue, 30);
  }
  function enqueueWarm(job) {
    warmQueue.push(job);
    scheduleWarmQueue();
  }

  function preloadChapter(idx, full, deferAll) {
    const set = photoSets[idx] || [];
    const count = full ? set.length : Math.min(3, set.length);
    for (let i = 0; i < count; i++) {
      const it = set[i];
      if (!it || it.img) continue;
      if (!deferAll && (i < 2 || full)) { it.queued = false; ensurePhoto(set, i); continue; }
      if (it.queued) continue;
      it.queued = true;
      enqueueWarm({ type: 'photo', set: set, index: i, item: it });
    }
  }

  function warmAround(idx, full) {
    if (!filmActivated && !playing) return;
    if (idx < 0) return;
    if (warmedChapter === idx && (!full || warmedFull)) return;
    const changed = warmedChapter !== idx;
    warmedChapter = idx;
    warmedFull = !!full || (warmedFull && !changed);
    if (changed) releaseOldPhotos(idx);
    preloadChapter(idx, warmedFull);
    if (changed && idx + 1 < photoSets.length) preloadChapter(idx + 1, false, true);
    if (changed) {
      prepareHeader(idx);
      const next = idx + 1;
      deferTask(function () {
        enqueueWarm({ type: 'header', index: next });
        if (next < chapters.length) enqueueWarm({ type: 'bg', index: next, conf: SCENE_CONF[next] || SCENE_CONF[0] });
        if (next >= 7) enqueueWarm({ type: 'final' });
        Object.keys(headerCache).forEach(function (key) {
          if (Math.abs(Number(key) - idx) > 1) delete headerCache[key];
        });
      });
    }
  }

  /* 释放至少落后两个篇章的已解码位图，避免整段连播时内存与解码缓存持续累积 */
  function releaseOldPhotos(idx) {
    for (let si = 0; si < idx - 1; si++) {
      const set = photoSets[si] || [];
      set.forEach(function (it) {
        if (!it.img) return;
        it.ready = false;
        it.loading = false;
        it.failed = false;
        it.failedAt = 0;
        it.queued = false;
        it.loadToken = null;
        it.fullLoaded = false;
        if (it.previewImg) it.previewImg.src = '';
        if (it.fullImg) it.fullImg.src = '';
        it.previewImg = null;
        it.fullImg = null;
        it.img.src = '';
        it.img = null;
        if (it.bgImg) {
          it.bgImg.src = '';
          it.bgImg = null;
        }
      });
    }
  }

  function setFilmBgLayer(layer, item, opacity) {
    if (!layer) return;
    const src = item ? filmBgSrc(item.meta.src) : '';
    const alpha = item ? clamp(opacity, 0, 1) : 0;
    if (layer._filmSrc !== src) {
      layer._filmSrc = src;
      if (src) setAssetImage(layer, src);
      else {
        layer.onerror = null;
        layer.removeAttribute('src');
      }
    }
    const value = alpha.toFixed(3);
    if (layer._filmOpacity !== value) {
      layer._filmOpacity = value;
      layer.style.opacity = value;
    }
  }

  function syncFilmBackground(entries) {
    if (!bgLayers.length) return;
    const ready = entries.filter(function (entry) { return entry.item && entry.item.ready; });
    if (!ready.length) {
      setFilmBgLayer(bgLayers[0], null, 0);
      setFilmBgLayer(bgLayers[1], null, 0);
      return;
    }
    const previous = ready.length > 1 ? ready[0] : null;
    const current = ready[ready.length - 1];
    if (previous) {
      setFilmBgLayer(bgLayers[0], previous.item, 1);
      setFilmBgLayer(bgLayers[1], current.item, current.alpha);
    } else {
      const currentSrc = filmBgSrc(current.item.meta.src);
      if (bgLayers[1] && bgLayers[1]._filmSrc === currentSrc) {
        setFilmBgLayer(bgLayers[0], null, 0);
        setFilmBgLayer(bgLayers[1], current.item, current.alpha);
      } else {
        setFilmBgLayer(bgLayers[0], current.item, current.alpha);
        setFilmBgLayer(bgLayers[1], null, 0);
      }
    }
  }

  function setFilmPhotoLayer(layer, item, zoomP, panDir, opacity) {
    if (!layer) return;
    const source = item && item.img;
    const alpha = item && item.ready && source && source.naturalWidth ? clamp(opacity, 0, 1) : 0;
    const value = alpha.toFixed(3);
    if (layer._filmOpacity !== value) {
      layer._filmOpacity = value;
      layer.style.opacity = value;
    }
    if (!alpha) return;

    /* 直接复用预载且已 decode 的 Image：避免显示层按 src 重新解码产生掉帧 */
    if (layer._filmImg !== source) {
      layer._filmImg = source;
      layer._filmSrc = item.meta.src;
      while (layer.firstChild) layer.removeChild(layer.firstChild);
      source.className = 'film-photo';
      source.alt = item.meta.alt || '';
      layer.appendChild(source);
      const iw = source.naturalWidth, ih = source.naturalHeight;
      const fit = Math.min(W / iw, H / ih);
      const fw = iw * fit, fh = ih * fit;
      layer._filmWidth = fw;
      layer.style.left = (((W - fw) / 2) / W * 100).toFixed(4) + '%';
      layer.style.top = ((((H - fh) / 2) + 6) / H * 100).toFixed(4) + '%';
      layer.style.width = (fw / W * 100).toFixed(4) + '%';
      layer.style.height = (fh / H * 100).toFixed(4) + '%';
      layer._filmTransform = '';
    }

    const zoom = clamp(zoomP, 0, 1);
    const scaleValue = 0.965 + 0.035 * zoom;
    const drift = panDir * (zoom - 0.5) * 8;
    const dx = drift / Math.max(layer._filmWidth || W, 1) * 100;
    const transform = 'translate3d(' + dx.toFixed(4) + '%,0,0) scale(' + scaleValue.toFixed(4) + ')';
    if (layer._filmTransform !== transform) {
      layer._filmTransform = transform;
      layer.style.transform = transform;
    }
  }

  function syncFilmPhotos(entries) {
    if (!photoLayers.length) return;
    const ready = entries.filter(function (entry) { return entry.item && entry.item.ready; });
    if (!ready.length) {
      setFilmPhotoLayer(photoLayers[0], null, 0, 1, 0);
      setFilmPhotoLayer(photoLayers[1], null, 0, 1, 0);
      return;
    }
    const previous = ready.length > 1 ? ready[0] : null;
    const current = ready[ready.length - 1];
    if (previous) {
      setFilmPhotoLayer(photoLayers[0], previous.item, 1, previous.pan, 1);
      setFilmPhotoLayer(photoLayers[1], current.item, current.zoom, current.pan, current.alpha);
    } else {
      const currentSrc = current.item.meta.src;
      if (photoLayers[1] && photoLayers[1]._filmSrc === currentSrc) {
        setFilmPhotoLayer(photoLayers[0], null, 0, 1, 0);
        setFilmPhotoLayer(photoLayers[1], current.item, current.zoom, current.pan, current.alpha);
      } else {
        setFilmPhotoLayer(photoLayers[0], current.item, current.zoom, current.pan, current.alpha);
        setFilmPhotoLayer(photoLayers[1], null, 0, 1, 0);
      }
    }
  }

  function drawPhotoLabel(c, item, alpha) {
    const meta = item && item.meta;
    if (!meta) return;
    const label = (meta.role && meta.role !== '实景影像') ? meta.role : ('实景影像 · ' + (meta.place || ''));
    c.save();
    c.globalAlpha = alpha;
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
    c.font = '600 21px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    c.fillStyle = 'rgba(4,2,4,0.86)';
    c.fillText(label, 85, 233);
    c.fillStyle = 'rgba(232,195,106,0.96)';
    c.fillText(label, 84, 232);
    c.restore();
  }

  /* 全篇章史料照片蒙太奇：每章按图集顺序逐张缓推、交叉淡入淡出 */
  function planMontage(idx, localSec, dur) {
    const set = photoSets[idx] || [];
    if (!set.length) return [];
    const seg = dur / set.length;
    const cur = Math.min(Math.floor(localSec / seg), set.length - 1);
    /* 惰性加载：当前张、前一张（交叉淡入需要）与下一张提前预载 */
    ensurePhoto(set, cur);
    if (cur > 0) ensurePhoto(set, cur - 1);
    if (cur + 1 < set.length) ensurePhoto(set, cur + 1);
    const cross = Math.min(0.8, seg * 0.5);
    const segT = localSec - cur * seg;
    const fadeIn = cur === 0 ? 1 : clamp(segT / cross, 0, 1);
    const entries = [];
    if (cur > 0 && fadeIn < 1) {
      entries.push({ item: set[cur - 1], zoom: 1, pan: cur % 2 ? 1 : -1, alpha: 1 - fadeIn });
    }
    entries.push({
      item: set[cur],
      zoom: clamp(segT / Math.max(seg - cross, 0.01), 0, 1),
      pan: cur % 2 ? -1 : 1,
      alpha: fadeIn
    });
    return entries;
  }

  /* ---------- 篇章印章（转场时短时绘制，静态质感层由 CSS 合成） ---------- */
  let finalTitleCache = null;
  function prepareFinalTitle() {
    if (finalTitleCache) return;
    const layer = document.createElement('canvas');
    layer.width = W * 2;
    layer.height = 290 * 2;
    const g = layer.getContext('2d');
    g.scale(2, 2);
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.fillStyle = '#fff5df';
    g.shadowColor = 'rgba(0,0,0,0.6)';
    g.shadowBlur = 22;
    g.font = '900 64px "Noto Serif CJK SC", "Songti SC", serif';
    g.fillText('一条路，走到百年', 640, 208);
    g.shadowBlur = 0;
    g.fillStyle = '#e8c36a';
    g.font = '500 26px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    g.fillText('1927 — 2027 · 建军一百年奋斗目标 · 青春接力', 640, 260);
    finalTitleCache = layer;
  }
  function drawFinalTitle(c, alpha) {
    prepareFinalTitle();
    c.save();
    c.globalAlpha = alpha;
    c.drawImage(finalTitleCache, 0, 0, W, 290);
    c.restore();
  }

  function drawSeal(c, ch, alpha, zoom) {
    c.save();
    c.globalAlpha = alpha * 0.92;
    c.translate(1052, 340);
    c.rotate(-0.09);
    c.scale(zoom, zoom);
    c.fillStyle = 'rgba(158,18,34,0.88)';
    c.strokeStyle = 'rgba(232,195,106,0.85)';
    c.lineWidth = 4;
    c.beginPath();
    const s = 128, r = 10;
    c.moveTo(-s / 2 + r, -s / 2);
    c.lineTo(s / 2 - r, -s / 2); c.quadraticCurveTo(s / 2, -s / 2, s / 2, -s / 2 + r);
    c.lineTo(s / 2, s / 2 - r); c.quadraticCurveTo(s / 2, s / 2, s / 2 - r, s / 2);
    c.lineTo(-s / 2 + r, s / 2); c.quadraticCurveTo(-s / 2, s / 2, -s / 2, s / 2 - r);
    c.lineTo(-s / 2, -s / 2 + r); c.quadraticCurveTo(-s / 2, -s / 2, -s / 2 + r, -s / 2);
    c.closePath();
    c.fill(); c.stroke();
    c.fillStyle = '#fff3df';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '700 46px "Noto Serif CJK SC", "Songti SC", serif';
    const chars = (ch.title || '').split('');
    if (chars.length >= 2) {
      c.fillText(chars[0], 0, -26);
      c.fillText(chars[1], 0, 30);
    } else {
      c.fillText(ch.title, 0, 0);
    }
    c.restore();
  }

  function draw(t) {
    if (!canvas || !ctx) return;
    const idx = chapterIndex(t);
    const ch = chapters[idx];
    const localSec = t - ch.start;
    const dur = ch.end - ch.start;
    const conf = SCENE_CONF[idx] || SCENE_CONF[0];
    warmAround(idx, playing);

    /* 虚化底图与前景照片均由合成层缓推、交叉淡化；Canvas 只保留文字与转场 */
    const montagePlan = planMontage(idx, localSec, dur);
    /* 合成层按 30fps 量化更新：观感不变，样式写入与图片重采样频率减半 */
    const tq = Math.floor(t * 30) / 30;
    if (tq !== qPlanT) {
      qPlanT = tq;
      const qIdx = chapterIndex(tq);
      const qCh = chapters[qIdx];
      qPlan = planMontage(qIdx, tq - qCh.start, qCh.end - qCh.start);
    }
    syncFilmBackground(qPlan);
    syncFilmPhotos(qPlan);
    const hasReadyPhoto = montagePlan.some(function (entry) { return entry.item.ready; });

    const photoLabels = montagePlan.filter(function (entry) {
      return entry.item.ready && entry.alpha > 0;
    });

    const remain = ch.end - t;
    const edge = 0.5;
    let blackA = 0;
    if (localSec < edge && t > 0.02) blackA = 1 - localSec / edge;
    if (remain < edge) blackA = Math.max(blackA, 1 - remain / edge);
    const finalP = clamp(localSec / Math.max(dur, 0.01), 0, 1);
    const finalA = idx === 8 && finalP > 0.56 ? clamp((finalP - 0.56) / 0.22, 0, 1) : 0;

    /* Canvas 文字/遮罩按可见步进量化，避免交叉淡化期间每个 vsync 都整套重绘 */
    const labelQ = function (a) { return Math.round(clamp(a, 0, 1) * 20) / 20; };
    const alphaQ = function (a) { return Math.round(clamp(a, 0, 1) * 50) / 50; };
    const sealSec = Math.floor(localSec * 30) / 30;
    const finalQ = alphaQ(finalA);
    const blackQ = alphaQ(blackA);

    let sig = canvas.width + 'x' + canvas.height + '|' + idx;
    if (!hasReadyPhoto) sig += '|ambient:' + (Math.floor(t * 30) / 30).toFixed(3);
    else {
      photoLabels.forEach(function (label) {
        sig += '|label:' + label.item.meta.src + ':' + labelQ(label.alpha).toFixed(2);
      });
    }
    if (localSec < 1.5 && !REDUCE) sig += '|seal:' + sealSec.toFixed(3);
    if (finalA > 0) sig += '|final:' + finalQ.toFixed(2);
    if (blackA > 0) sig += '|black:' + blackQ.toFixed(2);
    if (sig === lastCanvasSig) return;
    lastCanvasSig = sig;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * offX, dpr * offY);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();

    if (!hasReadyPhoto) {
      drawBg(ctx, idx, conf);
      if (conf.stars) drawStars(ctx, t, conf.stars);
      if (conf.snow) drawSnow(ctx, t, conf.snow);
      if (conf.embers) drawEmbers(ctx, t, conf.embers);
    }

    photoLabels.forEach(function (label) {
      const a = labelQ(label.alpha);
      if (a > 0) drawPhotoLabel(ctx, label.item, a);
    });

    // 篇章印章转场
    if (localSec < 1.5 && !REDUCE) {
      const sp = clamp(sealSec, 0, 1.5) / 1.5;
      const aIn = clamp(sp / 0.22, 0, 1) * (sp > 0.8 ? clamp((1 - sp) / 0.2, 0, 1) : 1);
      if (aIn > 0) drawSeal(ctx, ch, aIn, 1 + (1 - easeOut(clamp(sp / 0.3, 0, 1))) * 0.45);
    }

    drawHeader(ctx, idx);

    // 终章标题
    if (finalQ > 0) drawFinalTitle(ctx, finalQ);

    // 场景切换淡入淡出
    if (blackQ > 0) {
      ctx.fillStyle = 'rgba(5,3,5,' + blackQ.toFixed(2) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  function chapterIndex(t) {
    for (let i = chapters.length - 1; i >= 0; i--) {
      if (t >= chapters[i].start) return i;
    }
    return 0;
  }

  /* ---------- 界面同步 ---------- */
  function fmt(sec) {
    sec = Math.max(0, Math.floor(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function updateUI(t, force) {
    if (!els.fill) return;
    const now = performance.now();
    if (!force && now - uiLast < 90) return;
    uiLast = now;
    const ratio = clamp(t / DURATION, 0, 1);
    els.fill.style.width = (ratio * 100).toFixed(2) + '%';
    els.time.textContent = fmt(t) + ' / 01:40';
    els.track.setAttribute('aria-valuenow', Math.round(ratio * 100));
    const idx = chapterIndex(t);
    if (idx !== curChapter || force) {
      curChapter = idx;
      const ch = chapters[idx];
      els.subtitle.textContent = ch.caption;
      els.subtitle.classList.add('is-on');
      els.chapterBtns.forEach(function (b, i) {
        b.classList.toggle('is-active', i === idx);
      });
    }
  }

  /* ---------- 音频：本地原创管弦配乐 film-bgm.mp3（HTMLAudioElement，不使用 Web Audio） ----------
     配乐由 tools/gen-music.py 离线合成，随工程打包；九篇章从暗夜星火、远征抗争到涅槃新生与雄伟终章。 */
  function setAudioClock(t) {
    if (!audio || audio.readyState < 1) return;
    try { audio.currentTime = clamp(t, 0, DURATION); } catch (e) {}
  }

  function playPreparedAudio() {
    if (!audio || !audioSourceReady || !playing) return;
    audio.muted = muted;
    try {
      const p = audio.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  function finishAudioSource(src, autoplay) {
    if (!audio || !src) {
      audioSourceLoading = false;
      return;
    }
    const resolved = assetUrl(src);
    audio.src = resolved;
    audio.load();
    audioSourceReady = true;
    audioSourceLoading = false;
    if (autoplay) playPreparedAudio();
  }

  /* 配乐只在首次播放/拖动时加载。GitHub Pages 支持 Range，直接流式播放；
     仅本机无 Range 的简易静态服务器先取 Blob，保证本地也能任意拖动定位。 */
  function prepareFilmAudio() {
    if (!audio) return false;
    if (audioSourceReady) return true;
    if (audioSourceLoading) return false;
    const src = assetUrl(audio.dataset.src || audio.getAttribute('src'));
    if (!src) return false;
    audioSourceLoading = true;
    audio.preload = 'auto';
    const localHttp = /^https?:$/.test(location.protocol)
      && /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(location.hostname);
    if (localHttp && window.fetch) {
      fetch(src).then(function (r) {
        if (!r.ok) throw new Error('audio fetch failed');
        return r.blob();
      }).then(function (blob) {
        if (audioObjectUrl) URL.revokeObjectURL(audioObjectUrl);
        audioObjectUrl = URL.createObjectURL(blob);
        finishAudioSource(audioObjectUrl, true);
      }).catch(function () {
        finishAudioSource(src, true);
      });
      return false;
    }
    finishAudioSource(src, false);
    return true;
  }

  /* ---------- 显式交互反馈 ---------- */
  let feedbackTimer = 0;
  function showFeedback(sym) {
    if (!els.feedback) return;
    els.feedback.textContent = sym;
    els.feedback.classList.add('is-on');
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(function () {
      els.feedback.classList.remove('is-on');
    }, 620);
  }

  function filmInView() {
    const sec = document.getElementById('film');
    if (!sec) return false;
    const r = sec.getBoundingClientRect();
    return r.top < window.innerHeight * 0.62 && r.bottom > window.innerHeight * 0.38;
  }

  /* ---------- 播放控制 ---------- */
  function updatePlayUI() {
    if (!els.play) return;
    els.play.textContent = playing ? '⏸ 暂停' : '▶ 播放';
    els.bigplay.classList.toggle('is-hidden', playing);
    if (els.peek) els.peek.classList.toggle('is-hidden', playing);
    if (els.endcard) els.endcard.classList.toggle('is-hidden', !ended);
    if (!playing) {
      els.bigplay.textContent = ended ? '↻ 重播《百秒百年》' : (time > 0.05 ? '▶ 继续播放' : '▶ 播放《百秒百年》');
    }
  }

  function tick(ts) {
    if (!playing) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min((ts - lastTs) / 1000, 0.12);
    lastTs = ts;
    time = Math.min(DURATION, time + dt);
    if (time >= DURATION) {
      playing = false;
      ended = true;
      draw(DURATION);
      updateUI(DURATION, true);
      updatePlayUI();
      if (audio) { try { audio.pause(); setAudioClock(DURATION); } catch (e) {} }
      document.dispatchEvent(new CustomEvent('cv:filmstop', { detail: { reason: 'ended' } }));
      // 结尾字幕
      els.subtitle.textContent = '一条路，走到百年 —— 1927—2027';
      els.subtitle.classList.add('is-on');
      return;
    }
    /* 仅在音频已真正开始播放后，低频校正较大的音画漂移；
       播放起播/缓冲阶段绝不能每帧重置 currentTime，否则会反复 seek 导致无声 */
    if (audio && !audio.paused && !audio.seeking && audio.readyState >= 3) {
      const nowMs = performance.now();
      if (nowMs - lastAudioSync > 1500) {
        lastAudioSync = nowMs;
        if (Math.abs(audio.currentTime - time) > 0.55) setAudioClock(time);
      }
    }
    draw(time);
    updateUI(time);
    rafId = requestAnimationFrame(tick);
  }

  function play() {
    if (playing) return;
    /* 播放《百秒百年》前暂停页面内其他音视频，避免声音叠加 */
    document.querySelectorAll('audio, video').forEach(function (m) {
      if (m && !m.paused) {
        try { m.pause(); } catch (e) {}
      }
    });
    if (ended || time >= DURATION) { time = 0; ended = false; curChapter = -1; }
    playing = true;
    filmActivated = true;
    warmAround(chapterIndex(time), true);
    lastTs = 0;
    lastAudioSync = 0;
    document.dispatchEvent(new CustomEvent('cv:filmstart'));
    updatePlayUI();
    if (audio) {
      prepareFilmAudio();
      if (audioSourceReady) {
        setAudioClock(time);
        playPreparedAudio();
      }
    }
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }

  function pause() {
    if (!playing) return;
    playing = false;
    cancelAnimationFrame(rafId);
    if (audio) { try { audio.pause(); } catch (e) {} }
    updatePlayUI();
    document.dispatchEvent(new CustomEvent('cv:filmstop', { detail: { reason: 'pause' } }));
  }

  function toggle() { if (playing) pause(); else play(); }

  function seek(t) {
    const wasPlaying = playing;
    time = clamp(t, 0, DURATION);
    ended = false;
    if (time >= DURATION) {
      ended = true; playing = false; cancelAnimationFrame(rafId);
      if (audio) { try { audio.pause(); } catch (e) {} }
      if (wasPlaying) document.dispatchEvent(new CustomEvent('cv:filmstop', { detail: { reason: 'ended' } }));
    }
    curChapter = -1;
    lastAudioSync = performance.now();
    draw(time);
    updateUI(time, true);
    updatePlayUI();
    /* 拖动进度时同步配乐时间，避免音乐与画面错位 */
    if (audio) {
      if (playing) prepareFilmAudio();
      if (audioSourceReady) {
        setAudioClock(time);
        if (playing) playPreparedAudio();
      }
    }
  }

  function toggleMute() {
    muted = !muted;
    els.mute.textContent = '声音：' + (muted ? '关' : '开');
    if (audio) {
      try { audio.muted = muted; } catch (e) {}
    }
  }

  function setFauxFull(on) {
    if (!wrapEl) return;
    wrapEl.classList.toggle('is-faux-full', on);
    const sec = document.getElementById('film');
    if (sec) sec.classList.toggle('is-faux-host', on);
    if (on) document.body.classList.add('modal-open');
    else if (!document.querySelector('.modal:not([hidden])')) document.body.classList.remove('modal-open');
    els.full.textContent = on ? '退出全屏' : '全屏';
    setTimeout(resize, 60);
  }

  function toggleFull() {
    const target = wrapEl || stage;
    if (wrapEl && wrapEl.classList.contains('is-faux-full')) { setFauxFull(false); return; }
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(function () {});
      return;
    }
    if (target.requestFullscreen) {
      target.requestFullscreen().then(function () {
        els.full.textContent = '退出全屏';
      }).catch(function () {
        setFauxFull(true);
      });
    } else if (target.webkitRequestFullscreen) {
      try { target.webkitRequestFullscreen(); els.full.textContent = '退出全屏'; }
      catch (e) { setFauxFull(true); }
    } else {
      setFauxFull(true);
    }
  }

  /* ---------- 初始化 ---------- */
  function resize() {
    if (!canvas || !stage) return;
    const rect = stage.getBoundingClientRect();
    const cw = Math.max(1, rect.width), ch = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    scale = Math.min(cw / W, ch / H);
    offX = (cw - W * scale) / 2;
    offY = (ch - H * scale) / 2;
    lastCanvasSig = '';
    if (photoFrame) {
      photoFrame.style.left = offX + 'px';
      photoFrame.style.top = offY + 'px';
      photoFrame.style.width = W * scale + 'px';
      photoFrame.style.height = H * scale + 'px';
    }
    draw(time);
  }

  function buildChaptersUI() {
    els.marks.textContent = '';
    els.chapterBtns = [];
    chapters.forEach(function (ch, i) {
      if (i > 0) {
        const mark = document.createElement('i');
        mark.style.left = ((ch.start / DURATION) * 100).toFixed(2) + '%';
        els.marks.appendChild(mark);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      const b = document.createElement('b');
      b.textContent = SHORT_YEARS[i] || ch.year;
      const sp = document.createElement('span');
      sp.textContent = ch.title;
      btn.appendChild(b);
      btn.appendChild(sp);
      btn.addEventListener('click', function () {
        seek(ch.start + 0.02);
        if (!playing) play();
      });
      els.chaptersWrap.appendChild(btn);
      els.chapterBtns.push(btn);
    });
  }

  function bindTrack() {
    function posToRatio(clientX) {
      const rect = els.track.getBoundingClientRect();
      return clamp((clientX - rect.left) / rect.width, 0, 1);
    }
    function posToTime(clientX) {
      return posToRatio(clientX) * DURATION;
    }
    function showTip(clientX) {
      if (!els.tip) return;
      const ratio = posToRatio(clientX);
      els.tip.textContent = fmt(ratio * DURATION);
      els.tip.style.left = (ratio * 100).toFixed(2) + '%';
      els.tip.classList.add('is-on');
    }
    function hideTip() {
      if (els.tip) els.tip.classList.remove('is-on');
    }
    els.track.addEventListener('pointerdown', function (e) {
      dragging = true;
      try { els.track.setPointerCapture(e.pointerId); } catch (err) {}
      seek(posToTime(e.clientX));
      showTip(e.clientX);
    });
    els.track.addEventListener('pointermove', function (e) {
      showTip(e.clientX);
      if (!dragging) return;
      seek(posToTime(e.clientX));
    });
    els.track.addEventListener('pointerup', function (e) {
      dragging = false;
      if (e.pointerType !== 'mouse') hideTip();
    });
    els.track.addEventListener('pointercancel', function () { dragging = false; hideTip(); });
    els.track.addEventListener('pointerleave', function () { if (!dragging) hideTip(); });
    els.track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); seek(time + 2); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); seek(time - 2); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); }
    });
  }

  /* ---------- 暂停时查看本帧史料 ---------- */
  function openCurrentPhoto() {
    const idx = chapterIndex(time);
    const ch = chapters[idx];
    const set = photoSets[idx] || [];
    if (!ch || !set.length) return;
    const seg = (ch.end - ch.start) / set.length;
    const cur = Math.min(Math.floor((time - ch.start) / seg), set.length - 1);
    const it = set[cur];
    if (!it || !it.img || !it.img.complete) {
      if (it) ensurePhoto(set, cur);
      if (window.CV_TOAST) window.CV_TOAST('本帧史料正在加载，请稍候再试');
      return;
    }
    if (window.CV_LIGHTBOX) window.CV_LIGHTBOX.open([it.meta], 0);
  }

  /* ---------- 观影纪念卡 ---------- */
  function endStar(ctx, cx, cy, R, r) {
    const rot = -Math.PI / 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? R : r;
      const a = rot + (i * Math.PI) / 5;
      const x = cx + rad * Math.cos(a), y = cy + rad * Math.sin(a);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function endWrap(ctx, text, maxWidth) {
    const lines = [];
    let line = '';
    for (let i = 0; i < text.length; i++) {
      const test = line + text[i];
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = text[i]; }
      else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawEndCard(canvas) {
    const ctx = canvas.getContext('2d');
    const W = 1080, H = 1350;
    ctx.clearRect(0, 0, W, H);
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#2e0a13'); bg.addColorStop(0.55, '#180810'); bg.addColorStop(1, '#0c0508');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W / 2, 280, 10, W / 2, 280, 620);
    glow.addColorStop(0, 'rgba(232,195,106,0.26)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(232,195,106,0.7)'; ctx.lineWidth = 3; ctx.strokeRect(44, 44, W - 88, H - 88);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e8c36a';
    ctx.font = '500 30px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    ctx.fillText('1 9 2 7   —   2 0 2 7', W / 2, 136);
    ctx.save();
    ctx.shadowColor = 'rgba(232,195,106,0.85)'; ctx.shadowBlur = 36;
    ctx.fillStyle = '#efcf82'; endStar(ctx, W / 2, 216, 44, 17.6); ctx.fill();
    ctx.restore();
    ctx.save();
    const tg = ctx.createLinearGradient(220, 0, 860, 0);
    tg.addColorStop(0, '#fff5df'); tg.addColorStop(0.5, '#f1d488'); tg.addColorStop(1, '#d2a55a');
    ctx.fillStyle = tg;
    ctx.font = '900 84px "Noto Serif CJK SC", "Songti SC", serif';
    ctx.fillText('《百秒百年》观影纪念', W / 2, 330);
    ctx.restore();
    ctx.fillStyle = 'rgba(245,239,226,0.9)';
    ctx.font = '400 32px "Noto Serif CJK SC", "Songti SC", serif';
    endWrap(ctx, '你已随这 100 秒的百年之路，从南昌城头走到 2027 年的青春接力。', 800).forEach(function (ln, i) {
      ctx.fillText(ln, W / 2, 420 + i * 50);
    });
    // 九个篇章
    const chaptersList = (window.CV_DATA.nodes || []).filter(function (n) { return !!n.film; });
    ctx.font = '500 28px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    chaptersList.forEach(function (n, i) {
      const col = i % 3, row = Math.floor(i / 3);
      const x = 190 + col * 250, y = 560 + row * 92;
      ctx.fillStyle = 'rgba(232,195,106,0.9)';
      ctx.fillText(n.film.year, x, y);
      ctx.fillStyle = 'rgba(245,239,226,0.85)';
      ctx.font = '400 24px "Noto Sans CJK SC", "PingFang SC", sans-serif';
      ctx.fillText(n.film.title, x, y + 40);
      ctx.font = '500 28px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    });
    const d = new Date();
    ctx.fillStyle = 'rgba(245,239,226,0.55)';
    ctx.font = '400 26px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    ctx.fillText(d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 · 一条路，走到百年', W / 2, 940);
    // AI 标识
    ctx.save();
    ctx.fillStyle = 'rgba(8,4,6,0.4)';
    ctx.strokeStyle = 'rgba(232,195,106,0.42)'; ctx.lineWidth = 2;
    ctx.beginPath();
    const bx = 110, by = 1180, bw = 860, bh = 98, rr = 18;
    ctx.moveTo(bx + rr, by); ctx.lineTo(bx + bw - rr, by);
    ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + rr);
    ctx.lineTo(bx + bw, by + bh - rr); ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - rr, by + bh);
    ctx.lineTo(bx + rr, by + bh); ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - rr);
    ctx.lineTo(bx, by + rr); ctx.quadraticCurveTo(bx, by, bx + rr, by);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f6e3b4';
    ctx.font = '600 54px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    ctx.fillText('本作品含人工智能辅助创作内容', W / 2, by + 49);
    ctx.restore();
  }

  function openEndCard() {
    let modal = document.getElementById('endcardModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.className = 'modal poster-modal';
      modal.id = 'endcardModal';
      modal.hidden = true;
      const mask = document.createElement('div');
      mask.className = 'modal-mask';
      mask.addEventListener('click', function () { window.CV_MODAL.close('endcardModal'); });
      const card = document.createElement('div');
      card.className = 'modal-card poster-card';
      const close = document.createElement('button');
      close.className = 'modal-close'; close.type = 'button';
      close.setAttribute('aria-label', '关闭'); close.textContent = '×';
      close.addEventListener('click', function () { window.CV_MODAL.close('endcardModal'); });
      const h = document.createElement('h3'); h.textContent = '观影纪念卡';
      const prev = document.createElement('div'); prev.className = 'poster-preview';
      const img = document.createElement('img'); img.id = 'endcardImg'; img.alt = '百秒百年观影纪念卡';
      prev.appendChild(img);
      const tip = document.createElement('p'); tip.className = 'poster-tip'; tip.textContent = '手机端可长按图片保存；电脑端点击下方按钮下载。';
      const actions = document.createElement('div'); actions.className = 'form-actions poster-actions';
      const dl = document.createElement('a'); dl.className = 'btn btn-gold'; dl.id = 'endcardDownload';
      dl.setAttribute('download', '百秒百年观影纪念卡.png'); dl.href = '#'; dl.textContent = '下载纪念卡 PNG';
      const back = document.createElement('button'); back.type = 'button'; back.className = 'btn btn-ghost';
      back.textContent = '返回'; back.addEventListener('click', function () { window.CV_MODAL.close('endcardModal'); });
      actions.appendChild(dl); actions.appendChild(back);
      card.appendChild(close); card.appendChild(h); card.appendChild(prev); card.appendChild(tip); card.appendChild(actions);
      modal.appendChild(mask); modal.appendChild(card);
      document.body.appendChild(modal);
    }
    const canvas = document.createElement('canvas');
    canvas.width = 1080; canvas.height = 1350;
    drawEndCard(canvas);
    const url = window.CV_WALL && window.CV_WALL.exportPng
      ? window.CV_WALL.exportPng(canvas)
      : canvas.toDataURL('image/png');
    document.getElementById('endcardImg').src = url;
    document.getElementById('endcardDownload').href = url;
    window.CV_MODAL.open('endcardModal');
  }

  /* ---------- 进度条波形（离线预计算 JSON，不使用 Web Audio） ---------- */
  let waveData = null;
  function drawWave() {
    if (!els.wave || !waveData || !els.track) return;
    const w = els.track.clientWidth, h = els.track.clientHeight;
    if (!w || !h) return;
    els.wave.width = Math.round(w * Math.min(window.devicePixelRatio || 1, 2));
    els.wave.height = Math.round(h * Math.min(window.devicePixelRatio || 1, 2));
    const c = els.wave.getContext('2d');
    const dw = els.wave.width / waveData.length;
    c.clearRect(0, 0, els.wave.width, els.wave.height);
    c.fillStyle = 'rgba(232,195,106,0.55)';
    waveData.forEach(function (v, i) {
      const bh = Math.max(2, v * (els.wave.height - 4));
      c.fillRect(i * dw, (els.wave.height - bh) / 2, Math.max(1, dw * 0.72), bh);
    });
  }

  function init() {
    canvas = document.getElementById('filmCanvas');
    bgLayers = Array.from(document.querySelectorAll('.film-bg-layer'));
    photoFrame = document.getElementById('filmPhotos');
    photoLayers = Array.from(document.querySelectorAll('.film-photo-layer'));
    els.stage = document.getElementById('filmStage');
    stage = els.stage;
    wrapEl = document.querySelector('.film-shell');
    els.subtitle = document.getElementById('filmSubtitle');
    els.bigplay = document.getElementById('filmBigPlay');
    els.play = document.getElementById('filmPlay');
    els.track = document.getElementById('filmTrack');
    els.fill = document.getElementById('filmFill');
    els.marks = document.getElementById('filmMarks');
    els.time = document.getElementById('filmTime');
    els.mute = document.getElementById('filmMute');
    els.full = document.getElementById('filmFull');
    els.feedback = document.getElementById('filmFeedback');
    els.tip = document.getElementById('filmTip');
    els.wave = document.getElementById('filmWave');
    els.peek = document.getElementById('filmPeek');
    els.endcard = document.getElementById('filmEndCard');
    els.chaptersWrap = document.getElementById('filmChapters');
    if (!canvas || !els.track) return;
    /* 加载离线预计算的配乐波形（失败时静默降级，不影响播放） */
    if (window.fetch) {
      const waveUrls = assetSources('assets/media/film-wave.json');
      const loadWave = function (index) {
        if (index >= waveUrls.length) return Promise.reject(new Error('wave unavailable'));
        return fetch(waveUrls[index]).then(function (r) {
          if (!r.ok) throw new Error('wave fetch failed');
          return r.json();
        }).catch(function () {
          return loadWave(index + 1);
        });
      };
      loadWave(0).then(function (d) {
        if (d && Array.isArray(d.v)) { waveData = d.v; drawWave(); }
      }).catch(function () {});
    }
    if (els.peek) els.peek.addEventListener('click', function (e) { e.stopPropagation(); openCurrentPhoto(); });
    if (els.endcard) els.endcard.addEventListener('click', function (e) { e.stopPropagation(); openEndCard(); });
    audio = document.getElementById('filmAudio');
    if (audio) {
      audio.preload = 'none';
      audio.volume = 0.90;
      audio.muted = muted;
      audio.addEventListener('error', function () {
        const fallback = assetFallback(audio.currentSrc || audio.src || '');
        if (!fallback) return;
        audio.src = fallback;
        audio.load();
        if (playing) playPreparedAudio();
      });
      audio.addEventListener('loadedmetadata', function () {
        if (!playing) return;
        lastAudioSync = 0;
        setAudioClock(time);
        playPreparedAudio();
      });
      audio.addEventListener('canplay', function () {
        if (!playing) return;
        if (Math.abs(audio.currentTime - time) > 0.55) setAudioClock(time);
        if (audio.paused) playPreparedAudio();
      });
    }
    ctx = canvas.getContext('2d');
    chapters = (window.CV_DATA.nodes || []).map(function (n) { return n.film; }).filter(Boolean);
    if (!chapters.length) return;

    buildChaptersUI();
    preloadPhotos();
    resize();
    bindTrack();
    updatePlayUI();
    updateUI(0, true);

    els.bigplay.addEventListener('click', play);
    els.play.addEventListener('click', toggle);
    els.mute.addEventListener('click', toggleMute);
    els.full.addEventListener('click', toggleFull);

    /* 显式交互：点击画面播放 / 暂停，双击画面全屏 */
    els.stage.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('button, a')) return;
      toggle();
      showFeedback(playing ? '❚❚' : '▶');
    });
    els.stage.addEventListener('dblclick', function (e) {
      if (e.target && e.target.closest && e.target.closest('button, a')) return;
      e.preventDefault();
      toggleFull();
    });

    if (window.ResizeObserver) {
      new ResizeObserver(function () { resize(); drawWave(); }).observe(stage);
      new ResizeObserver(function () { drawWave(); }).observe(els.track);
    } else {
      window.addEventListener('resize', function () { resize(); drawWave(); });
    }
    /* 影片进入视口即空闲预载当前篇章与相邻篇章，避免用户按播放后才集中解码 */
    if (window.IntersectionObserver) {
      const sec = document.getElementById('film');
      if (sec) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            filmActivated = true;
            if (!playing) warmAround(chapterIndex(time), false);
          });
        }, { rootMargin: '240px 0px', threshold: 0.05 }).observe(sec);
      }
    }
    document.addEventListener('fullscreenchange', function () {
      if (!document.fullscreenElement && els.full) els.full.textContent = '全屏';
      setTimeout(resize, 60);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (wrapEl && wrapEl.classList.contains('is-faux-full')) setFauxFull(false);
        return;
      }
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (document.querySelector('.modal:not([hidden])')) return;
      const active = !!document.fullscreenElement || (wrapEl && wrapEl.classList.contains('is-faux-full')) || filmInView();
      if (!active) return;
      if (t && t.id === 'filmTrack' && (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        toggle();
        showFeedback(playing ? '❚❚' : '▶');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seek(time - 2);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        seek(time + 2);
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleMute();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFull();
      }
    });

    // 切到后台自动暂停，避免声音在后台空放；不再因轻微滚动而中断
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && playing) pause();
    });

    /* 深链：#film@1935 / #film@03 直接定位到对应篇章开始播放 */
    if (/^#film@/.test(location.hash)) {
      const key = decodeURIComponent(location.hash.slice(6));
      let target = -1;
      chapters.forEach(function (ch, i) {
        if (String(ch.year).indexOf(key) >= 0 || String(i + 1) === key || ch.title === key) target = i;
      });
      if (target >= 0) {
        setTimeout(function () {
          seek(chapters[target].start + 0.02);
          play();
          const el = document.getElementById('film');
          if (el) el.scrollIntoView({ block: 'start' });
        }, 380);
      }
    }

  }

  function getState() {
    return {
      playing: playing,
      time: time,
      ended: ended,
      muted: muted,
      chapter: chapterIndex(time),
      audioState: audio ? (audio.paused ? 'paused' : 'running') : 'none',
      audioPaused: audio ? audio.paused : true,
      audioTime: audio ? audio.currentTime : 0,
      audioReadyState: audio ? audio.readyState : 0,
      audioMuted: audio ? audio.muted : false,
      masterGain: audio ? (audio.muted ? 0 : audio.volume) : 0,
      audioLevel: audio && !audio.paused && !audio.muted ? 1 : 0,
      photos: photoSets.map(function (set) {
        const loaded = set.filter(function (it) { return it.img && it.img.complete && it.img.naturalWidth > 0; }).length;
        return { total: set.length, loaded: loaded };
      })
    };
  }

  window.CV_FILM = { init: init, play: play, pause: pause, seek: seek, getState: getState };
})();
