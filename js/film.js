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
  let audio = null, dragging = false, uiLast = 0, lastAudioSync = 0;
  const REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const els = {};

  /* ---------- 工具 ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeOut(t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 3); }
  function makeRand(seed) {
    let s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  const starField = (function () {
    const r = makeRand(91), a = [];
    for (let i = 0; i < 150; i++) a.push({ x: r() * W, y: r() * H * 0.78, r: 0.6 + r() * 2, p: r() * Math.PI * 2, s: 0.4 + r() * 1.8 });
    return a;
  })();

  const snowField = (function () {
    const r = makeRand(2026), a = [];
    for (let i = 0; i < 95; i++) a.push({ x: r() * W, y: r() * H, r: 1.2 + r() * 2.8, sp: 26 + r() * 62, ph: r() * 6.28, a: 0.25 + r() * 0.55 });
    return a;
  })();

  const emberField = (function () {
    const r = makeRand(1927), a = [];
    for (let i = 0; i < 48; i++) a.push({ x: r() * W, sp: 0.04 + r() * 0.12, ph: r(), r: 1.4 + r() * 2.4, a: 0.35 + r() * 0.55 });
    return a;
  })();

  /* ---------- 氛围粒子（仅环境光点，不含任何代码绘制的具象形状） ---------- */
  function drawStars(c, t, intensity) {
    c.save();
    c.fillStyle = '#f6e3b4';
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
    for (let i = 0; i < snowField.length; i++) {
      const f = snowField[i];
      const y = ((f.y + t * f.sp) % (H + 30)) - 15;
      const x = ((f.x + Math.sin(t * 0.8 + f.ph) * 26) % W + W) % W;
      c.globalAlpha = f.a * intensity;
      c.beginPath(); c.arc(x, y, f.r, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  function drawEmbers(c, t, intensity) {
    c.save();
    for (let i = 0; i < emberField.length; i++) {
      const e = emberField[i];
      const cyc = (t * e.sp + e.ph) % 1;
      const y = H - cyc * H * 0.75;
      const x = ((e.x + Math.sin(t * 0.8 + e.ph * 9) * 34) % W + W) % W;
      c.fillStyle = 'rgba(255,190,110,' + ((1 - cyc) * e.a * intensity).toFixed(2) + ')';
      c.beginPath(); c.arc(x, y, e.r, 0, Math.PI * 2); c.fill();
    }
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

  function drawBg(c, conf) {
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

  /* ---------- 统一帧绘制 ---------- */
  function drawHeader(c, idx) {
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

  /* ---------- 史料照片蒙太奇（Wikimedia Commons 公共领域 / CC 许可，逐张署名） ----------
     按篇章惰性加载：仅加载当前/前后篇章所需照片，首屏不预拉全部 51 张 */
  let photoSets = [];

  function preloadPhotos() {
    const nodes = (window.CV_DATA.nodes || []).filter(function (n) { return !!n.film; });
    photoSets = nodes.map(function (n) {
      const items = (n.gallery && n.gallery.length ? n.gallery : (n.photo ? [n.photo] : []));
      return items.map(function (it) { return { meta: it, img: null }; });
    });
  }

  function ensurePhoto(set, i) {
    const it = set && set[i];
    if (!it || it.img) return;
    const img = new Image();
    img.decoding = 'async';
    img.crossOrigin = 'anonymous'; /* 照片来自 jsDelivr CDN（带 ACAO:*），避免污染 canvas 导致纪念卡导出失败 */
    /* 图片异步加载完成后重绘当前帧，避免初始画面黑屏 */
    img.addEventListener('load', function () {
      if (canvas && ctx) draw(time);
    });
    it.img = img;
    img.src = it.meta.src;
  }

  function drawPhotoKB(c, item, zoomP, panDir, alpha) {
    const img = item && item.img, meta = item && item.meta;
    if (!img || !img.complete || !img.naturalWidth) return;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    c.save();
    c.globalAlpha = alpha;

    /* 背景：同一图片的高斯模糊铺底（保持画面满屏，不裁切前景） */
    const bgScale = Math.max(W / iw, H / ih) * 1.16;
    const bw = iw * bgScale, bh = ih * bgScale;
    c.save();
    try { c.filter = 'blur(26px) brightness(0.42) saturate(0.8)'; } catch (e) {}
    c.drawImage(img, (W - bw) / 2, (H - bh) / 2, bw, bh);
    try { c.filter = 'none'; } catch (e) {}
    c.restore();

    /* 前景：完整图片等比 contain，任何时刻不裁切（避免伟人肖像、历史人物被切掉） */
    const fit = Math.min(W / iw, H / ih) * (0.965 + 0.035 * zoomP);
    const fw = iw * fit, fh = ih * fit;
    const drift = panDir * (zoomP - 0.5) * 8;
    const fx = (W - fw) / 2 + drift;
    const fy = (H - fh) / 2 + 6;
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.65)';
    c.shadowBlur = 28;
    c.drawImage(img, fx, fy, fw, fh);
    c.restore();

    // 暖红压暗 + 上下渐变，保证标题与字幕清晰
    const tint = c.createLinearGradient(0, 0, W, H);
    tint.addColorStop(0, 'rgba(18,5,9,0.34)');
    tint.addColorStop(0.45, 'rgba(28,8,12,0.08)');
    tint.addColorStop(1, 'rgba(10,4,6,0.42)');
    c.fillStyle = tint;
    c.fillRect(0, 0, W, H);
    const topG = c.createLinearGradient(0, 0, 0, 250);
    topG.addColorStop(0, 'rgba(6,3,5,0.78)');
    topG.addColorStop(1, 'rgba(6,3,5,0)');
    c.fillStyle = topG;
    c.fillRect(0, 0, W, 250);
    const botG = c.createLinearGradient(0, H - 220, 0, H);
    botG.addColorStop(0, 'rgba(6,3,5,0)');
    botG.addColorStop(1, 'rgba(6,3,5,0.82)');
    c.fillStyle = botG;
    c.fillRect(0, H - 220, W, 220);

    // 逐张署名
    const label = (meta.role && meta.role !== '实景影像') ? meta.role : ('实景影像 · ' + (meta.place || ''));
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
    c.shadowColor = 'rgba(0,0,0,0.85)';
    c.shadowBlur = 10;
    c.fillStyle = 'rgba(232,195,106,0.96)';
    c.font = '600 21px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    c.fillText(label, 84, 232);
    c.shadowBlur = 0;
    c.restore();
  }

  /* 全篇章史料照片蒙太奇：每章按图集顺序逐张缓推、交叉淡入淡出 */
  function drawMontage(c, idx, localSec, dur) {
    const set = photoSets[idx] || [];
    if (!set.length) return;
    const seg = dur / set.length;
    const cur = Math.min(Math.floor(localSec / seg), set.length - 1);
    /* 惰性加载：当前张、前一张（交叉淡入需要）与下一张提前预载 */
    ensurePhoto(set, cur);
    if (cur > 0) ensurePhoto(set, cur - 1);
    if (cur + 1 < set.length) ensurePhoto(set, cur + 1);
    const cross = Math.min(0.8, seg * 0.5);
    const segT = localSec - cur * seg;
    const fadeIn = cur === 0 ? 1 : clamp(segT / cross, 0, 1);
    if (cur > 0 && fadeIn < 1) {
      drawPhotoKB(c, set[cur - 1], 1, cur % 2 ? 1 : -1, 1 - fadeIn);
    }
    drawPhotoKB(c, set[cur], clamp(segT / Math.max(seg - cross, 0.01), 0, 1), cur % 2 ? -1 : 1, fadeIn);
  }

  /* ---------- 年代质感层：胶片颗粒、偶发划痕与篇章印章（纯氛围与文字排版） ---------- */
  const grainTiles = (function () {
    const tiles = [];
    try {
      for (let k = 0; k < 4; k++) {
        const c = document.createElement('canvas');
        c.width = 160; c.height = 90;
        const g = c.getContext('2d');
        const id = g.createImageData(160, 90);
        for (let i = 0; i < id.data.length; i += 4) {
          const v = Math.floor(Math.random() * 255);
          id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
          id.data[i + 3] = 255;
        }
        g.putImageData(id, 0, 0);
        tiles.push(c);
      }
    } catch (e) {}
    return tiles;
  })();

  function drawGrainAndScratch(c, t) {
    if (REDUCE || !grainTiles.length) return;
    const tile = grainTiles[Math.floor(t * 12) % grainTiles.length];
    c.save();
    c.globalAlpha = 0.045;
    for (let gy = 0; gy < H; gy += 90) {
      for (let gx = 0; gx < W; gx += 160) {
        c.drawImage(tile, gx, gy);
      }
    }
    c.restore();
    if (Math.random() < 0.09) {
      c.save();
      c.globalAlpha = 0.05 + Math.random() * 0.04;
      c.fillStyle = Math.random() > 0.5 ? '#f6efe2' : '#0a0508';
      const x = Math.random() * W;
      c.fillRect(x, 0, 1 + Math.random(), H);
      c.restore();
    }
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

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#050305';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * offX, dpr * offY);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();

    const ch = chapters[idx];
    const localSec = t - ch.start;
    const dur = ch.end - ch.start;
    const conf = SCENE_CONF[idx] || SCENE_CONF[0];

    // 篇章背景色调与氛围粒子
    drawBg(ctx, conf);
    if (conf.stars) drawStars(ctx, t, conf.stars);
    if (conf.snow) drawSnow(ctx, t, conf.snow);
    if (conf.embers) drawEmbers(ctx, t, conf.embers);

    // 真实史料照片蒙太奇（全篇章驱动）
    drawMontage(ctx, idx, localSec, dur);

    // 年代质感：胶片颗粒与偶发划痕
    drawGrainAndScratch(ctx, t);

    // 篇章印章转场
    if (localSec < 1.5 && !REDUCE) {
      const sp = localSec / 1.5;
      const aIn = clamp(sp / 0.22, 0, 1) * (sp > 0.8 ? clamp((1 - sp) / 0.2, 0, 1) : 1);
      if (aIn > 0) drawSeal(ctx, ch, aIn, 1 + (1 - easeOut(clamp(sp / 0.3, 0, 1))) * 0.45);
    }

    // 暗角（呼吸感）
    const vg = ctx.createRadialGradient(640, 360, 230 + (REDUCE ? 0 : Math.sin(t * 0.6) * 12), 640, 360, 780);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.46)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    // 字幕底部压暗
    const bg = ctx.createLinearGradient(0, 540, 0, H);
    bg.addColorStop(0, 'rgba(0,0,0,0)');
    bg.addColorStop(1, 'rgba(0,0,0,0.72)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 540, W, 180);

    drawHeader(ctx, idx);

    // 终章标题
    const p = clamp(localSec / Math.max(dur, 0.01), 0, 1);
    if (idx === 8 && p > 0.56) {
      const a = clamp((p - 0.56) / 0.22, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#fff5df';
      ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 22;
      ctx.font = '900 64px "Noto Serif CJK SC", "Songti SC", serif';
      ctx.fillText('一条路，走到百年', 640, 208);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#e8c36a';
      ctx.font = '500 26px "Noto Sans CJK SC", "PingFang SC", sans-serif';
      ctx.fillText('1927 — 2027 · 建军一百年奋斗目标 · 青春接力', 640, 260);
      ctx.restore();
    }

    // 场景切换淡入淡出
    const remain = ch.end - t;
    const edge = 0.5;
    let blackA = 0;
    if (localSec < edge && t > 0.02) blackA = 1 - localSec / edge;
    if (remain < edge) blackA = Math.max(blackA, 1 - remain / edge);
    if (blackA > 0) {
      ctx.fillStyle = 'rgba(5,3,5,' + blackA.toFixed(3) + ')';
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
    if (!audio) return;
    try { audio.currentTime = clamp(t, 0, DURATION); } catch (e) {}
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
    lastTs = 0;
    lastAudioSync = 0;
    document.dispatchEvent(new CustomEvent('cv:filmstart'));
    updatePlayUI();
    if (audio) {
      setAudioClock(time);
      audio.muted = muted;
      try {
        const p = audio.play();
        if (p && p.catch) p.catch(function () {});
      } catch (e) {}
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
      setAudioClock(time);
      if (playing) {
        try {
          const p = audio.play();
          if (p && p.catch) p.catch(function () {});
        } catch (e) {}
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
      fetch('assets/media/film-wave.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        if (d && Array.isArray(d.v)) { waveData = d.v; drawWave(); }
      }).catch(function () {});
    }
    if (els.peek) els.peek.addEventListener('click', function (e) { e.stopPropagation(); openCurrentPhoto(); });
    if (els.endcard) els.endcard.addEventListener('click', function (e) { e.stopPropagation(); openEndCard(); });
    audio = document.getElementById('filmAudio');
    if (audio) {
      audio.preload = 'auto';
      audio.volume = 0.90;
      audio.muted = muted;
      /* 部分本地静态服务器不支持 Range 请求，拖动进度会失效；
         在 http(s) 下先把配乐完整取回为 Blob URL，保证离线/本地服务也能任意定位 */
      if (window.fetch && /^https?:$/.test(location.protocol)) {
        const originalSrc = audio.currentSrc || audio.src;
        fetch(originalSrc).then(function (r) {
          if (!r.ok) throw new Error('audio fetch failed');
          return r.blob();
        }).then(function (blob) {
          if (!audio) return;
          const url = URL.createObjectURL(blob);
          audio.src = url;
          audio.load();
          const resume = function () {
            audio.removeEventListener('canplay', resume);
            lastAudioSync = 0;
            setAudioClock(time);
            if (playing) {
              try {
                const p = audio.play();
                if (p && p.catch) p.catch(function () {});
              } catch (e) {}
            }
          };
          audio.addEventListener('canplay', resume);
        }).catch(function () {});
      } else {
        audio.addEventListener('loadedmetadata', function () {
          if (playing && time > 0.5 && audio.currentTime === 0) setAudioClock(time);
        });
      }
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
