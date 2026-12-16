/* 卷二 ·《百秒百年》—— 100 秒 9 篇章 Canvas 动态影像 + Web Audio 原创环境声 */
(function () {
  'use strict';

  const W = 1280, H = 720, DURATION = 100;
  const SHORT_YEARS = ['1927', '1927', '1929', '1934—36', '1937—45', '1949', '1950—53', '2012—22', '2027'];

  let canvas, ctx, stage, wrapEl;
  let chapters = [];
  let dpr = 1, scale = 1, offX = 0, offY = 0;
  let time = 0, playing = false, ended = false, muted = false, rafId = 0, lastTs = 0;
  let curChapter = -1;
  let audio = null, dragging = false, uiLast = 0;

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

  /* ---------- 史料照片蒙太奇（Wikimedia Commons 公共领域 / CC 许可，逐张署名） ---------- */
  let photoSets = [];

  function preloadPhotos() {
    const nodes = (window.CV_DATA.nodes || []).filter(function (n) { return !!n.film; });
    photoSets = nodes.map(function (n) {
      const items = (n.gallery && n.gallery.length ? n.gallery : (n.photo ? [n.photo] : []));
      return items.map(function (it) {
        const img = new Image();
        img.decoding = 'async';
        /* 图片异步加载完成后重绘当前帧，避免初始画面黑屏 */
        img.addEventListener('load', function () {
          if (!playing && canvas && ctx) draw(time);
        });
        img.src = it.src;
        return { img: img, meta: it };
      });
    });
  }

  function drawPhotoKB(c, item, zoomP, panDir, alpha) {
    const img = item.img, meta = item.meta;
    if (!img.complete || !img.naturalWidth) return;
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
    c.textAlign = 'right';
    c.fillStyle = 'rgba(245,239,226,0.84)';
    c.font = '400 15px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    c.fillText('图：' + meta.artist + ' / Wikimedia Commons / ' + meta.license, 1200, 118);
    c.shadowBlur = 0;
    c.restore();
  }

  /* 全篇章史料照片蒙太奇：每章按图集顺序逐张缓推、交叉淡入淡出 */
  function drawMontage(c, idx, localSec, dur) {
    const set = photoSets[idx] || [];
    if (!set.length) return;
    const seg = dur / set.length;
    const cross = Math.min(0.8, seg * 0.5);
    const cur = Math.min(Math.floor(localSec / seg), set.length - 1);
    const segT = localSec - cur * seg;
    const fadeIn = cur === 0 ? 1 : clamp(segT / cross, 0, 1);
    if (cur > 0 && fadeIn < 1) {
      drawPhotoKB(c, set[cur - 1], 1, cur % 2 ? 1 : -1, 1 - fadeIn);
    }
    drawPhotoKB(c, set[cur], clamp(segT / Math.max(seg - cross, 0.01), 0, 1), cur % 2 ? -1 : 1, fadeIn);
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

    // 暗角
    const vg = ctx.createRadialGradient(640, 360, 230, 640, 360, 780);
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
      if (playing && audio && !muted) chime(idx);
    }
  }

  /* ---------- 音频：《百年》原创管弦配乐（Web Audio 实时合成，零外部音频） ----------
     结构：九篇章随史实推进配器——弦乐铺底 + 低音弦乐 + 竖琴分解 + 长笛/圆号主题旋律
     + 定音鼓/军鼓/大鼓 + 钟琴与镲片；合成混响营造厅堂空间感。 */
  const MASTER_VOL = 0.82;

  function midiToFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* 主题动机（12 拍，D 小调）：A-D-C-A | G-A-F | F-G-A-C | D-C-A-G */
  const THEME = [
    [0, 69, 1.5], [1.5, 74, 1], [2.5, 72, 0.5], [3, 69, 1], [4, 67, 0.5], [4.5, 69, 0.5], [5, 65, 1],
    [6, 65, 0.5], [6.5, 67, 0.5], [7, 69, 0.5], [7.5, 72, 0.5], [8, 74, 1.5], [9.5, 72, 0.5], [10, 69, 1], [11, 67, 1]
  ];
  /* 终章（D 大调，8 秒）：A-D-F# | E-D | B-D-E | E-C#-D | D */
  const FINALE_THEME = [
    [0, 69, 0.75], [0.75, 74, 0.75], [1.5, 78, 1.0], [2.5, 76, 0.5], [3, 74, 0.75],
    [3.75, 71, 0.75], [4.5, 74, 0.75], [5.25, 76, 0.75], [6, 73, 0.5], [6.5, 74, 1.5]
  ];

  const CHORD_LIB = {
    Dm: { bass: 38, notes: [62, 65, 69, 74] },
    Bb: { bass: 34, notes: [58, 62, 65, 70] },
    F:  { bass: 41, notes: [57, 60, 65, 69] },
    C:  { bass: 36, notes: [55, 60, 64, 67] },
    Gm: { bass: 43, notes: [55, 58, 62, 67] },
    A:  { bass: 45, notes: [57, 61, 64, 69] },
    G:  { bass: 43, notes: [55, 59, 62, 67] },
    Bm: { bass: 35, notes: [59, 62, 66, 71] },
    D:  { bass: 38, notes: [57, 62, 66, 69] }
  };

  /* 九篇章编曲：和弦进行（名称, 时值秒）、主奏乐器、织体与打击强度 */
  const SCORE_SECTIONS = [
    { chords: [['Dm', 2.75], ['Bb', 2.75], ['F', 2.75], ['C', 2.75]], lead: 'flute',  intensity: 1.0 },
    { chords: [['Dm', 2.75], ['Gm', 2.75], ['Bb', 2.75], ['A', 2.75]], lead: 'flute',  intensity: 1.2 },
    { chords: [['F', 2.75], ['C', 2.75], ['Dm', 2.75], ['Bb', 2.75]], lead: 'flute',  intensity: 1.35 },
    { chords: [['Dm', 2.6], ['F', 2.6], ['C', 2.6], ['Gm', 2.6], ['A', 2.6]], lead: 'horn', intensity: 1.8 },
    { chords: [['Bb', 3], ['F', 3], ['Gm', 3], ['A', 3]], lead: 'horn', intensity: 2.4 },
    { chords: [['F', 2.75], ['C', 2.75], ['Dm', 2.75], ['Bb', 2.75]], lead: 'horn', intensity: 2.5 },
    { chords: [['Dm', 2.75], ['Gm', 2.75], ['Bb', 2.75], ['A', 2.75]], lead: 'hornlow', intensity: 1.9 },
    { chords: [['Bb', 3], ['F', 3], ['C', 3], ['D', 3]], lead: 'horn', intensity: 3.0 },
    { chords: [['D', 2.5], ['G', 2.5], ['A', 1.5], ['D', 1.5]], lead: 'finale', intensity: 3.2 }
  ];

  /* 生成整首配乐的事件表（时间轴 0—100 秒） */
  function buildScore() {
    const ev = [];
    const nodes = window.CV_DATA.nodes || [];
    const bounds = nodes.map(function (n) { return n.film; });
    if (!bounds.length) return ev;
    SCORE_SECTIONS.forEach(function (sec, si) {
      const b = bounds[si];
      if (!b) return;
      const t0 = b.start, dur = b.end - b.start;
      /* 铺底弦乐与低音弦乐：反拍渐入 */
      let chordT = 0;
      sec.chords.forEach(function (pair, ci) {
        const name = pair[0], len = pair[1];
        const ch = CHORD_LIB[name];
        if (!ch) { chordT += len; return; }
        const abs = t0 + chordT;
        ev.push({ t: abs, k: 'pad', notes: ch.notes, dur: len + 0.6, level: 0.55 + sec.intensity * 0.16 });
        ev.push({ t: abs, k: 'bass', midi: ch.bass, dur: len + 0.4, level: 0.7 + sec.intensity * 0.12 });
        if (sec.intensity >= 1.3) {
          ev.push({ t: abs, k: 'lowstr', midi: ch.bass + 12, dur: len + 0.3, level: 0.55 + sec.intensity * 0.1 });
        }
        /* 竖琴/钢琴分解和弦 */
        if (sec.intensity >= 1.0 && sec.lead !== 'finale') {
          const stepCount = sec.intensity >= 2.2 ? 8 : 6;
          const step = len / stepCount;
          const seq = [0, 1, 2, 3, 2, 1, 3, 2];
          for (let k = 0; k < stepCount; k++) {
            const idx = seq[k % seq.length] % ch.notes.length;
            const note = ch.notes[idx] + (k >= 4 && sec.intensity >= 2.2 ? 12 : 0);
            ev.push({ t: abs + k * step, k: 'arp', midi: note, dur: step * 1.9, vel: (k % 4 === 0 ? 0.95 : 0.62) * (0.8 + sec.intensity * 0.1) });
          }
        }
        /* 定音鼓：每小节强拍滚奏；大鼓 */
        if (sec.intensity >= 1.8) {
          ev.push({ t: abs, k: 'timp', midi: ch.bass + 12, vel: 0.55 + sec.intensity * 0.12, dur: len * 0.5 });
        }
        if (sec.intensity >= 2.3) {
          ev.push({ t: abs + len * 0.5, k: 'timp', midi: ch.bass + 12, vel: 0.4, dur: len * 0.35 });
          ev.push({ t: abs + len * 0.75, k: 'timp', midi: ch.bass + 12, vel: 0.34, dur: len * 0.25 });
        }
        if (sec.intensity >= 2.0) {
          ev.push({ t: abs, k: 'taiko', vel: 0.5 + sec.intensity * 0.08 });
          ev.push({ t: abs + len * 0.5, k: 'taiko', vel: 0.36 });
        }
        /* 钟琴点缀 */
        if (ci === 0 || (sec.intensity >= 2.3 && ci % 2 === 1)) {
          ev.push({ t: abs + 0.02, k: 'glock', midi: ch.notes[ch.notes.length - 1] + 12, vel: 0.34 + sec.intensity * 0.06 });
        }
        chordT += len;
      });

      /* 军鼓滚奏：第 5、8 篇章进入前铺垫 */
      if (sec.intensity >= 2.3) {
        ev.push({ t: t0, k: 'snareRoll', dur: 0.9, vel: 0.5 });
        if (b.end - t0 > 10) ev.push({ t: t0 + dur * 0.55, k: 'snareRoll', dur: 0.7, vel: 0.42 });
      }
      if (sec.intensity >= 2.5) {
        ev.push({ t: t0, k: 'swell', dur: 1.6, vel: 0.9 });
      }
      /* 篇章转场钟声/镲片 */
      ev.push({ t: t0, k: 'bell', midi: si === 8 ? 74 : 69, vel: 0.55 });

      /* 主题旋律：按篇章时长等比例展开；终章使用 D 大调收束动机 */
      if (sec.lead === 'finale') {
        FINALE_THEME.forEach(function (n) {
          ev.push({ t: t0 + (n[0] / 8) * dur, k: 'lead', inst: 'horn', midi: n[1], dur: Math.max(0.4, (n[2] / 8) * dur * 0.95), vel: 0.9 });
          ev.push({ t: t0 + (n[0] / 8) * dur, k: 'lead', inst: 'flute', midi: n[1] + 12, dur: Math.max(0.35, (n[2] / 8) * dur * 0.9), vel: 0.42 });
        });
        ev.push({ t: t0 + dur - 0.02, k: 'bell', midi: 86, vel: 0.7 });
        ev.push({ t: t0, k: 'swell', dur: 2.2, vel: 1.0 });
      } else {
        const inst = sec.lead === 'hornlow' ? 'horn' : sec.lead;
        THEME.forEach(function (n) {
          const when = t0 + (n[0] / 12) * dur;
          const d = (n[2] / 12) * dur * 0.94;
          ev.push({ t: when, k: 'lead', inst: inst, midi: n[1] - (sec.lead === 'hornlow' ? 12 : 0), dur: Math.max(0.35, d), vel: 0.72 + sec.intensity * 0.08 });
          if (sec.intensity >= 2.4) {
            ev.push({ t: when, k: 'lead', inst: 'flute', midi: n[1] + 12, dur: Math.max(0.3, d * 0.9), vel: 0.34 });
          }
        });
      }
    });
    ev.sort(function (a, b) { return a.t - b.t; });
    return ev;
  }

  function makeNoiseBuffer(ac) {
    const len = Math.floor(ac.sampleRate * 2);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    let s = 12345;
    for (let i = 0; i < len; i++) {
      s = (s * 1664525 + 1013904223) >>> 0;
      d[i] = s / 2147483648 - 1;
    }
    return buf;
  }

  function makeImpulse(ac, seconds, decay) {
    const rate = ac.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = ac.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let s = 9781 + c * 307;
      for (let i = 0; i < len; i++) {
        s = (s * 1664525 + 1013904223) >>> 0;
        const n = s / 2147483648 - 1;
        d[i] = n * Math.pow(1 - i / len, decay);
      }
    }
    return buf;
  }

  function ensureAudio() {
    if (audio) return audio;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      const ac = new AC();
      const master = ac.createGain();
      master.gain.value = 0;
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 20;
      comp.ratio.value = 3.2;
      comp.attack.value = 0.008;
      comp.release.value = 0.28;
      const analyser = ac.createAnalyser();
      analyser.fftSize = 256;
      master.connect(comp);
      comp.connect(analyser);
      analyser.connect(ac.destination);

      /* 合成厅堂混响 */
      const conv = ac.createConvolver();
      conv.buffer = makeImpulse(ac, 3.0, 2.6);
      const revOut = ac.createGain();
      revOut.gain.value = 0.9;
      conv.connect(revOut);
      revOut.connect(master);

      const noise = makeNoiseBuffer(ac);

      audio = {
        ac: ac, master: master, analyser: analyser, conv: conv, noise: noise,
        events: buildScore(),
        runBus: null, dryBus: null, revSend: null,
        anchorCtx: 0, anchorTime: 0, evIdx: 0,
        scheduler: 0, suspendTimer: 0
      };
      return audio;
    } catch (e) {
      return null;
    }
  }

  /* 建立/切换播放锚点（从指定时间开始调度，用于播放与拖动进度） */
  function anchorAudio(fromTime) {
    if (!audio) return;
    const ac = audio.ac;
    try {
      if (audio.runBus) {
        const oldRun = audio.runBus, oldDry = audio.dryBus, oldSend = audio.revSend;
        try {
          oldRun.gain.setTargetAtTime(0, ac.currentTime, 0.04);
          oldDry.gain.setTargetAtTime(0, ac.currentTime, 0.04);
          oldSend.gain.setTargetAtTime(0, ac.currentTime, 0.04);
        } catch (e) {}
        setTimeout(function () {
          try { oldRun.disconnect(); oldDry.disconnect(); oldSend.disconnect(); } catch (e) {}
        }, 260);
      }
      const runBus = ac.createGain();
      runBus.gain.value = 1;
      const dryBus = ac.createGain();
      dryBus.gain.value = 1;
      const revSend = ac.createGain();
      revSend.gain.value = 0.42;
      runBus.connect(masterOf(audio));
      runBus.connect(revSend);
      revSend.connect(audio.conv);
      dryBus.connect(masterOf(audio));
      audio.runBus = runBus;
      audio.dryBus = dryBus;
      audio.revSend = revSend;
      audio.anchorCtx = ac.currentTime + 0.07;
      audio.anchorTime = Math.max(0, fromTime);
      const events = audio.events;
      let lo = 0, hi = events.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (events[mid].t < audio.anchorTime) lo = mid + 1; else hi = mid;
      }
      audio.evIdx = lo;
    } catch (e) {}
  }
  function masterOf(a) { return a.master; }

  /* ---------- 各乐器合成 ---------- */
  function schedulePad(notes, when, dur, level) {
    const ac = audio.ac, dest = audio.runBus;
    const lvl = (level || 1) * 0.5;
    notes.forEach(function (m, i) {
      const f = midiToFreq(m);
      const pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
      const g = ac.createGain();
      const filt = ac.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(1200 + lvl * 700, when);
      filt.frequency.linearRampToValueAtTime(1800 + lvl * 600, when + dur * 0.5);
      const peak = 0.048 * lvl * (0.85 + 0.15 * (i % 2));
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(peak, when + Math.min(1.1, dur * 0.4));
      g.gain.setValueAtTime(peak, when + Math.max(0.5, dur - 0.9));
      g.gain.linearRampToValueAtTime(0.0001, when + dur + 0.7);
      [['sawtooth', -6, 0.45], ['triangle', 7, 0.55]].forEach(function (cfg) {
        const o = ac.createOscillator();
        o.type = cfg[0];
        o.frequency.value = f;
        o.detune.value = cfg[1];
        const og = ac.createGain();
        og.gain.value = cfg[2];
        o.connect(og); og.connect(filt);
        o.start(when);
        o.stop(when + dur + 0.8);
      });
      filt.connect(g);
      if (pan) {
        pan.pan.value = (i - (notes.length - 1) / 2) * 0.16;
        g.connect(pan); pan.connect(dest);
      } else {
        g.connect(dest);
      }
    });
  }

  function scheduleBass(midi, when, dur, level) {
    const ac = audio.ac, dest = audio.runBus;
    const f = midiToFreq(midi);
    const g = ac.createGain();
    const peak = 0.11 * (level || 1);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + 0.25);
    g.gain.setValueAtTime(peak, when + Math.max(0.3, dur - 0.4));
    g.gain.linearRampToValueAtTime(0.0001, when + dur + 0.5);
    const o1 = ac.createOscillator(); o1.type = 'sine'; o1.frequency.value = f;
    const o2 = ac.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 2;
    const g2 = ac.createGain(); g2.gain.value = 0.18;
    o1.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(dest);
    o1.start(when); o2.start(when);
    o1.stop(when + dur + 0.6); o2.stop(when + dur + 0.6);
  }

  function scheduleLowStr(midi, when, dur, level) {
    const ac = audio.ac, dest = audio.runBus;
    const f = midiToFreq(midi);
    const g = ac.createGain();
    const filt = ac.createBiquadFilter();
    filt.type = 'lowpass'; filt.frequency.value = 520; filt.Q.value = 0.7;
    const peak = 0.042 * (level || 1);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + Math.min(0.6, dur * 0.35));
    g.gain.setValueAtTime(peak, when + Math.max(0.3, dur - 0.5));
    g.gain.linearRampToValueAtTime(0.0001, when + dur + 0.4);
    [['sawtooth', -4], ['sawtooth', 5]].forEach(function (cfg) {
      const o = ac.createOscillator();
      o.type = cfg[0]; o.frequency.value = f; o.detune.value = cfg[1];
      o.connect(filt); o.start(when); o.stop(when + dur + 0.5);
    });
    filt.connect(g); g.connect(dest);
  }

  function scheduleArp(midi, when, dur, vel) {
    const ac = audio.ac, dest = audio.runBus;
    const f = midiToFreq(midi);
    const g = ac.createGain();
    const peak = 0.085 * (vel || 0.7);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(0.45, dur));
    const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
    const o2 = ac.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2;
    const g2 = ac.createGain(); g2.gain.setValueAtTime(0.32, when); g2.gain.exponentialRampToValueAtTime(0.001, when + 0.35);
    o.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(dest);
    o.start(when); o2.start(when);
    o.stop(when + Math.max(0.6, dur + 0.15)); o2.stop(when + 0.5);
  }

  function scheduleLead(inst, midi, when, dur, vel) {
    const ac = audio.ac, dest = audio.runBus;
    const f = midiToFreq(midi);
    const g = ac.createGain();
    const filt = ac.createBiquadFilter();
    const peak = (inst === 'flute' ? 0.075 : 0.085) * (vel || 0.8);
    filt.type = 'lowpass';
    filt.frequency.value = inst === 'flute' ? 2600 : 1250;
    filt.Q.value = inst === 'flute' ? 0.6 : 1.1;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + (inst === 'flute' ? 0.06 : 0.11));
    g.gain.setValueAtTime(peak * 0.92, when + Math.max(0.15, dur - 0.12));
    g.gain.linearRampToValueAtTime(0.0001, when + dur + 0.18);
    const lfo = ac.createOscillator();
    lfo.frequency.value = inst === 'flute' ? 4.8 : 5.2;
    const lfoG = ac.createGain();
    lfoG.gain.value = inst === 'flute' ? 4 : 6;
    lfo.connect(lfoG);
    const o1 = ac.createOscillator();
    o1.type = inst === 'flute' ? 'sine' : 'sawtooth';
    o1.frequency.value = f;
    lfoG.connect(o1.detune);
    const o2 = ac.createOscillator();
    o2.type = 'triangle';
    o2.frequency.value = f;
    o2.detune.value = inst === 'flute' ? 3 : -4;
    const g2 = ac.createGain();
    g2.gain.value = inst === 'flute' ? 0.35 : 0.5;
    o1.connect(filt); o2.connect(g2); g2.connect(filt);
    filt.connect(g); g.connect(dest);
    lfo.start(when); o1.start(when); o2.start(when);
    lfo.stop(when + dur + 0.3); o1.stop(when + dur + 0.3); o2.stop(when + dur + 0.3);
  }

  function scheduleGlock(midi, when, vel) {
    const ac = audio.ac, dest = audio.runBus;
    const f = midiToFreq(midi);
    const g = ac.createGain();
    const peak = 0.075 * (vel || 0.5);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 2.2);
    const o1 = ac.createOscillator(); o1.type = 'sine'; o1.frequency.value = f;
    const o2 = ac.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2.76;
    const g2 = ac.createGain(); g2.gain.value = 0.22;
    o1.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(dest);
    o1.start(when); o2.start(when);
    o1.stop(when + 2.3); o2.stop(when + 2.3);
  }

  function scheduleBell(midi, when, vel) {
    const ac = audio.ac, dest = audio.runBus;
    const f = midiToFreq(midi);
    const g = ac.createGain();
    const peak = 0.09 * (vel || 0.5);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 3.0);
    [1, 2.0, 3.02, 4.15].forEach(function (ratio, k) {
      const o = ac.createOscillator();
      o.type = 'sine';
      o.frequency.value = f * ratio;
      const og = ac.createGain();
      og.gain.value = 1 / (k + 1.4);
      o.connect(og); og.connect(g);
      o.start(when); o.stop(when + 3.1);
    });
    g.connect(dest);
  }

  function scheduleTimp(midi, when, vel, dur) {
    const ac = audio.ac, dest = audio.dryBus;
    const f = midiToFreq(midi);
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f * 1.6, when);
    o.frequency.exponentialRampToValueAtTime(f, when + 0.06);
    const peak = 0.16 * (vel || 0.5);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(0.35, (dur || 0.5) + 0.25));
    o.connect(g); g.connect(dest);
    o.start(when); o.stop(when + Math.max(0.5, (dur || 0.5) + 0.4));
  }

  function scheduleTaiko(when, vel) {
    const ac = audio.ac, dest = audio.dryBus;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(120, when);
    o.frequency.exponentialRampToValueAtTime(48, when + 0.16);
    const peak = 0.12 * (vel || 0.5);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.55);
    o.connect(g); g.connect(dest);
    o.start(when); o.stop(when + 0.6);
  }

  function scheduleSnare(when, vel) {
    const ac = audio.ac, dest = audio.dryBus;
    const src = ac.createBufferSource();
    src.buffer = audio.noise;
    src.loop = true;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 0.8;
    const hp = ac.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 900;
    const g = ac.createGain();
    const peak = 0.055 * (vel || 0.5);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.11);
    src.connect(hp); hp.connect(bp); bp.connect(g); g.connect(dest);
    src.start(when); src.stop(when + 0.16);
  }

  function scheduleSnareRoll(when, dur, vel) {
    const ac = audio.ac, dest = audio.dryBus;
    const src = ac.createBufferSource();
    src.buffer = audio.noise;
    src.loop = true;
    const hp = ac.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 1100;
    const g = ac.createGain();
    const peak = 0.05 * (vel || 0.5);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak * 0.35, when + dur * 0.5);
    g.gain.linearRampToValueAtTime(peak, when + dur * 0.94);
    g.gain.linearRampToValueAtTime(0.0001, when + dur + 0.12);
    src.connect(hp); hp.connect(g); g.connect(dest);
    src.start(when); src.stop(when + dur + 0.16);
  }

  function scheduleSwell(when, dur, vel) {
    const ac = audio.ac, dest = audio.dryBus;
    const src = ac.createBufferSource();
    src.buffer = audio.noise;
    src.loop = true;
    const hp = ac.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 3800;
    const g = ac.createGain();
    const peak = 0.035 * (vel || 0.6);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + dur * 0.86);
    g.gain.linearRampToValueAtTime(0.0001, when + dur + 0.35);
    src.connect(hp); hp.connect(g); g.connect(dest);
    src.start(when); src.stop(when + dur + 0.4);
  }

  function scheduleEvent(ev, when) {
    switch (ev.k) {
      case 'pad': schedulePad(ev.notes, when, ev.dur, ev.level); break;
      case 'bass': scheduleBass(ev.midi, when, ev.dur, ev.level); break;
      case 'lowstr': scheduleLowStr(ev.midi, when, ev.dur, ev.level); break;
      case 'arp': scheduleArp(ev.midi, when, ev.dur, ev.vel); break;
      case 'lead': scheduleLead(ev.inst, ev.midi, when, ev.dur, ev.vel); break;
      case 'glock': scheduleGlock(ev.midi, when, ev.vel); break;
      case 'bell': scheduleBell(ev.midi, when, ev.vel); break;
      case 'timp': scheduleTimp(ev.midi, when, ev.vel, ev.dur); break;
      case 'taiko': scheduleTaiko(when, ev.vel); break;
      case 'snareRoll': scheduleSnareRoll(when, ev.dur, ev.vel); break;
      case 'swell': scheduleSwell(when, ev.dur, ev.vel); break;
    }
  }

  function scheduleAhead() {
    if (!audio || !playing) return;
    try {
      const ac = audio.ac;
      const lookahead = 0.45;
      /* 媒体时间轴位置：锚点媒体时间 + 上下文已流逝时间 */
      const mediaNow = audio.anchorTime + (ac.currentTime - audio.anchorCtx);
      const until = mediaNow + lookahead;
      const events = audio.events;
      let guard = 0;
      while (audio.evIdx < events.length && guard < 24) {
        const ev = events[audio.evIdx];
        if (ev.t > until) break;
        if (ev.t >= mediaNow - 0.06) {
          const when = audio.anchorCtx + (ev.t - audio.anchorTime);
          if (when >= ac.currentTime - 0.03) scheduleEvent(ev, Math.max(when, ac.currentTime + 0.005));
        }
        audio.evIdx++;
        guard++;
      }
    } catch (e) { /* 忽略调度异常 */ }
  }

  function setAudioPlaying(on) {
    if (!audio) return;
    const ac = audio.ac;
    clearTimeout(audio.suspendTimer);
    try {
      if (on) {
        const p = ac.resume();
        if (p && p.catch) p.catch(function () {});
        anchorAudio(time);
        audio.master.gain.cancelScheduledValues(ac.currentTime);
        audio.master.gain.setValueAtTime(audio.master.gain.value, ac.currentTime);
        audio.master.gain.linearRampToValueAtTime(muted ? 0 : MASTER_VOL, ac.currentTime + 0.35);
        if (!audio.scheduler) {
          scheduleAhead();
          audio.scheduler = setInterval(scheduleAhead, 90);
        }
      } else {
        audio.master.gain.cancelScheduledValues(ac.currentTime);
        audio.master.gain.setValueAtTime(audio.master.gain.value, ac.currentTime);
        audio.master.gain.linearRampToValueAtTime(0, ac.currentTime + 0.25);
        if (audio.scheduler) {
          clearInterval(audio.scheduler);
          audio.scheduler = 0;
        }
        audio.suspendTimer = setTimeout(function () {
          if (!playing && audio) {
            try { ac.suspend(); } catch (e) {}
          }
        }, 320);
      }
    } catch (e) { /* 忽略音频异常 */ }
  }

  /* 篇章切换提示：轻柔钟声 + 弦乐泛音 */
  function chime(idx) {
    if (!audio || muted) return;
    try {
      const ac = audio.ac;
      const t0 = ac.currentTime + 0.02;
      const scale = [69, 72, 74, 77, 76, 79, 81, 79];
      scheduleGlock(scale[idx % scale.length], t0, 0.42);
      if (idx === 8) scheduleBell(86, t0 + 0.08, 0.55);
      if (idx >= 4 && idx !== 6) scheduleSwell(t0, 1.1, 0.35);
    } catch (e) { /* 忽略音频异常 */ }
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
      setAudioPlaying(false);
      document.dispatchEvent(new CustomEvent('cv:filmstop', { detail: { reason: 'ended' } }));
      // 结尾字幕
      els.subtitle.textContent = '一条路，走到百年 —— 1927—2027';
      els.subtitle.classList.add('is-on');
      return;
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
    document.dispatchEvent(new CustomEvent('cv:filmstart'));
    updatePlayUI();
    const a = ensureAudio();
    if (a) setAudioPlaying(true);
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }

  function pause() {
    if (!playing) return;
    playing = false;
    cancelAnimationFrame(rafId);
    setAudioPlaying(false);
    updatePlayUI();
    document.dispatchEvent(new CustomEvent('cv:filmstop', { detail: { reason: 'pause' } }));
  }

  function toggle() { if (playing) pause(); else play(); }

  function seek(t) {
    const wasPlaying = playing;
    time = clamp(t, 0, DURATION);
    ended = false;
    if (time >= DURATION) {
      ended = true; playing = false; cancelAnimationFrame(rafId); setAudioPlaying(false);
      if (wasPlaying) document.dispatchEvent(new CustomEvent('cv:filmstop', { detail: { reason: 'ended' } }));
    }
    curChapter = -1;
    draw(time);
    updateUI(time, true);
    updatePlayUI();
    /* 播放中拖动进度：重新锚定配乐调度，避免音乐与画面错位 */
    if (playing && audio) {
      try { anchorAudio(time); } catch (e) {}
    }
  }

  function toggleMute() {
    muted = !muted;
    els.mute.textContent = '声音：' + (muted ? '关' : '开');
    if (audio) {
      try {
        const ac = audio.ac;
        audio.master.gain.cancelScheduledValues(ac.currentTime);
        audio.master.gain.setValueAtTime(audio.master.gain.value, ac.currentTime);
        audio.master.gain.linearRampToValueAtTime(muted ? 0 : MASTER_VOL, ac.currentTime + 0.15);
      } catch (e) { /* 忽略音频异常 */ }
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
    els.chaptersWrap = document.getElementById('filmChapters');
    if (!canvas || !els.track) return;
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
      new ResizeObserver(function () { resize(); }).observe(stage);
    } else {
      window.addEventListener('resize', resize);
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

    // 某些浏览器在首次手势后 AudioContext 仍为 suspended，再次点击画面时恢复
    document.addEventListener('pointerdown', function () {
      if (playing && audio && !muted && audio.ac.state === 'suspended') {
        try { audio.ac.resume(); } catch (e) {}
      }
    }, { passive: true });
  }

  function getState() {
    let level = 0;
    if (audio && audio.analyser) {
      try {
        const buf = new Uint8Array(audio.analyser.fftSize);
        audio.analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128;
          sum += v * v;
        }
        level = Math.sqrt(sum / buf.length);
      } catch (e) { level = 0; }
    }
    return {
      playing: playing,
      time: time,
      ended: ended,
      muted: muted,
      chapter: chapterIndex(time),
      audioState: audio ? audio.ac.state : 'none',
      masterGain: audio ? audio.master.gain.value : 0,
      audioLevel: Number(level.toFixed(4)),
      photos: photoSets.map(function (set) { return set.length > 0 && set.every(function (it) { return it.img.complete && it.img.naturalWidth > 0; }); })
    };
  }

  window.CV_FILM = { init: init, play: play, pause: pause, seek: seek, getState: getState };
})();
