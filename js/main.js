/* 主程序：封面动效、交互长卷、滚动导航、创作说明弹层 */
(function () {
  'use strict';

  function assetUrl(src) {
    return src && window.CV_ASSET_URL ? window.CV_ASSET_URL(src) : src;
  }

  function bindAssetFallback(el) {
    if (!el || el.dataset.assetFallbackBound === '1') return;
    el.dataset.assetFallbackBound = '1';
    el.addEventListener('error', function () {
      const current = el.currentSrc || el.src || '';
      const fallback = window.CV_ASSET_FALLBACK_URL
        ? window.CV_ASSET_FALLBACK_URL(current)
        : '';
      if (!fallback || fallback === current) return;
      el.src = fallback;
      if (el.tagName === 'VIDEO' || el.tagName === 'AUDIO') el.load();
    });
  }

  /* ============ 弹层工具（供 wall.js 调用） ============ */
  const MODAL_IDS = { statement: 'statementModal', poster: 'posterModal' };
  window.CV_MODAL = {
    open: function (key) {
      const id = MODAL_IDS[key] || key;
      const el = document.getElementById(id);
      if (!el) return;
      el.hidden = false;
      document.body.classList.add('modal-open');
      const closeBtn = el.querySelector('.modal-close');
      if (closeBtn) closeBtn.focus();
    },
    close: function (key) {
      const id = MODAL_IDS[key] || key;
      const el = document.getElementById(id);
      if (!el) return;
      el.hidden = true;
      if (!document.querySelector('.modal:not([hidden])')) document.body.classList.remove('modal-open');
    }
  };

  function initModals() {
    document.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', function () {
        window.CV_MODAL.close(el.getAttribute('data-close'));
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal:not([hidden])').forEach(function (m) {
          window.CV_MODAL.close(m.id);
        });
      }
    });
    const btn1 = document.getElementById('btnStatement');
    const btn2 = document.getElementById('btnStatementFoot');
    [btn1, btn2].forEach(function (b) {
      if (b) b.addEventListener('click', function () { window.CV_MODAL.open('statement'); });
    });
  }

  function buildStatement() {
    const box = document.getElementById('statementBody');
    const st = window.CV_DATA.statement;
    if (!box || !st) return;
    box.textContent = '';

    function block(title, builder) {
      const div = document.createElement('div');
      div.className = 'stmt-block';
      const h = document.createElement('h4');
      h.textContent = title;
      div.appendChild(h);
      builder(div);
      box.appendChild(div);
    }

    block('作品信息', function (div) {
      const p = document.createElement('p');
      p.textContent = '《一条路，走到百年》——1927—2027 中国人民解放军建军100周年主题交互作品。作品由“交互长卷”“百秒百年动态影像”“青春寄语墙”三部分融合构成，对应数智新技艺赛道交互 H5 方向。';
      div.appendChild(p);
    });

    block('原创声明', function (div) {
      const p = document.createElement('p');
      p.textContent = st.origin;
      div.appendChild(p);
    });

    block('人工智能（AI）应用说明', function (div) {
      const ol = document.createElement('ol');
      st.ai.forEach(function (t) {
        const li = document.createElement('li');
        li.textContent = t;
        ol.appendChild(li);
      });
      div.appendChild(ol);
      const label = document.createElement('p');
      label.className = 'stmt-label';
      label.textContent = st.label;
      div.appendChild(label);
    });

    block('国家标志与素材合规', function (div) {
      const p = document.createElement('p');
      p.textContent = st.symbolNote || '';
      div.appendChild(p);
    });

    block('史实口径与参考来源', function (div) {
      const p = document.createElement('p');
      p.className = 'stmt-sources';
      p.textContent = st.sources.join('；') + '。';
      div.appendChild(p);
    });
  }

  /* ============ 封面 Canvas 动效 ============ */
  function initHero() {
    const canvas = document.getElementById('heroCanvas');
    const hero = document.getElementById('hero');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cw = 0, ch = 0, dpr = 1;
    let running = false;
    let rafId = 0, last = 0;

    function rng(seed) {
      let s = seed >>> 0;
      return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    }
    const r = rng(1927);
    const stars = [], embers = [];
    let bursts = [];
    for (let i = 0; i < 90; i++) {
      stars.push({ x: r(), y: r(), r: 0.6 + r() * 1.8, p: r() * 6.28, s: 0.4 + r() * 1.6 });
    }
    for (let i = 0; i < 64; i++) {
      embers.push({
        x: r(), y: r(), r: 1 + r() * 2.8, sp: 0.012 + r() * 0.03,
        dr: (r() - 0.5) * 0.02, ph: r() * 6.28, a: 0.25 + r() * 0.55,
        gold: r() > 0.35
      });
    }

    function resize() {
      const rect = hero.getBoundingClientRect();
      cw = Math.max(1, rect.width);
      ch = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      if (reduce) draw(0);
    }

    function draw(t) {
      if (!cw || !ch) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      // 星点
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const a = 0.18 + 0.62 * Math.abs(Math.sin(t * s.s + s.p));
        ctx.fillStyle = 'rgba(246,227,180,' + a.toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(s.x * cw, s.y * ch * 0.82, s.r, 0, 6.283);
        ctx.fill();
      }

      // 底部流动的红色光带
      ctx.save();
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        const yBase = ch * (0.78 + k * 0.055);
        ctx.moveTo(-40, yBase);
        for (let x = -40; x <= cw + 40; x += 36) {
          const yy = yBase + Math.sin(x * 0.008 + t * (0.5 + k * 0.16) + k * 1.7) * (22 + k * 8) * (ch / 800);
          ctx.lineTo(x, yy);
        }
        ctx.strokeStyle = k === 1 ? 'rgba(232,195,106,0.16)' : 'rgba(200,16,46,0.22)';
        ctx.lineWidth = 1.6 + k * 0.6;
        ctx.stroke();
      }
      ctx.restore();

      // 上升的余烬光点
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        const cyc = (e.y - t * e.sp) % 1;
        const yy = ((cyc + 1) % 1) * ch;
        const xx = (((e.x + Math.sin(t * 0.5 + e.ph) * 0.03 + t * e.dr) % 1) + 1) % 1 * cw;
        const fade = Math.sin(((cyc + 1) % 1) * Math.PI);
        const a = e.a * fade * 0.75;
        const col = e.gold ? '255,205,120' : '235,80,80';
        ctx.fillStyle = 'rgba(' + col + ',' + a.toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(xx, yy, e.r, 0, 6.283);
        ctx.fill();
        if (e.r > 2.2) {
          const g = ctx.createRadialGradient(xx, yy, 0, xx, yy, e.r * 5);
          g.addColorStop(0, 'rgba(' + col + ',' + (a * 0.35).toFixed(2) + ')');
          g.addColorStop(1, 'rgba(' + col + ',0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(xx, yy, e.r * 5, 0, 6.283);
          ctx.fill();
        }
      }

      // 点击星火：清晰明亮的中心闪光、扩散光环与飞散火星
      for (let bi = bursts.length - 1; bi >= 0; bi--) {
        const b = bursts[bi];
        const age = t - b.t;
        if (age < 0) { b.t = t; continue; }
        if (age > 1.55) { bursts.splice(bi, 1); continue; }
        const p = age / 1.55;
        const ease = 1 - Math.pow(1 - p, 2);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // 中心闪光：点击瞬间的高亮核心
        if (age < 0.26) {
          const fp = 1 - age / 0.26;
          const fr = 24 + fp * 72;
          const fg = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, fr);
          fg.addColorStop(0, 'rgba(255,250,224,' + (0.85 * fp).toFixed(2) + ')');
          fg.addColorStop(0.3, 'rgba(255,214,128,' + (0.5 * fp).toFixed(2) + ')');
          fg.addColorStop(1, 'rgba(255,180,70,0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(b.x, b.y, fr, 0, 6.283);
          ctx.fill();
        }

        // 双层扩散光环：细而亮的金线
        const ra = Math.pow(1 - p, 1.15);
        ctx.beginPath();
        ctx.arc(b.x, b.y, 7 + ease * 72, 0, 6.283);
        ctx.strokeStyle = 'rgba(255,226,150,' + (0.92 * ra).toFixed(2) + ')';
        ctx.lineWidth = 1.9;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4 + ease * 40, 0, 6.283);
        ctx.strokeStyle = 'rgba(255,196,96,' + (0.48 * ra).toFixed(2) + ')';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        for (let k = 0; k < b.parts.length; k++) {
          const q = b.parts[k];
          const px = b.x + q.vx * ease * 0.95;
          const py = b.y + q.vy * ease * 0.95 + 26 * age * age;
          const qa = Math.min(1, (1 - p) * 1.65);
          const gold = q.gold;
          const coreCol = gold ? '255,246,210' : '255,222,205';
          const haloCol = gold ? '255,190,80' : '255,110,80';

          // 沿速度方向的清晰拖尾
          const lagAge = Math.max(0, age - 0.05);
          const lp = lagAge / 1.55;
          const le = 1 - Math.pow(1 - lp, 2);
          const lx = b.x + q.vx * le * 0.95;
          const ly = b.y + q.vy * le * 0.95 + 26 * lagAge * lagAge;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(px, py);
          ctx.strokeStyle = 'rgba(255,228,155,' + (qa * 0.72).toFixed(2) + ')';
          ctx.lineWidth = Math.max(1.1, q.r * 0.85);
          ctx.lineCap = 'round';
          ctx.stroke();

          // 柔和光晕（收小半径，避免糊成一团）
          const hr = q.r * 2.7;
          const gr = ctx.createRadialGradient(px, py, 0, px, py, hr);
          gr.addColorStop(0, 'rgba(' + haloCol + ',' + (qa * 0.42).toFixed(2) + ')');
          gr.addColorStop(1, 'rgba(' + haloCol + ',0)');
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.arc(px, py, hr, 0, 6.283);
          ctx.fill();

          // 明亮实心星芯
          ctx.fillStyle = 'rgba(' + coreCol + ',' + qa.toFixed(2) + ')';
          ctx.beginPath();
          ctx.arc(px, py, q.r * 1.05, 0, 6.283);
          ctx.fill();

          // 十字星芒
          const fl = q.r * (3.6 - p * 1.4);
          ctx.beginPath();
          ctx.moveTo(px - fl, py);
          ctx.lineTo(px + fl, py);
          ctx.moveTo(px, py - fl);
          ctx.lineTo(px, py + fl);
          ctx.strokeStyle = 'rgba(255,232,164,' + (qa * 0.85).toFixed(2) + ')';
          ctx.lineWidth = Math.max(0.8, q.r * 0.34);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    function loop(ts) {
      if (!running) return;
      if (!last) last = ts;
      const t = ts / 1000;
      draw(t);
      rafId = requestAnimationFrame(loop);
    }

    function start() {
      if (reduce || running) return;
      running = true;
      last = 0;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(rafId);
    }

    resize();
    window.addEventListener('resize', resize);
    if (!reduce) {
      /* 指针视差：封面标题与光晕随鼠标/触控轻微偏移，增强临场感 */
      const inner = hero.querySelector('.hero-inner');
      const glowEl = hero.querySelector('.hero-glow');
      let tx = 0, ty = 0, cx = 0, cy = 0, pRaf = 0;
      function applyParallax() {
        cx += (tx - cx) * 0.12;
        cy += (ty - cy) * 0.12;
        if (inner) inner.style.transform = 'translate3d(' + (cx * 10).toFixed(2) + 'px,' + (cy * 8).toFixed(2) + 'px,0)';
        if (glowEl) glowEl.style.transform = 'translate3d(' + (-cx * 26).toFixed(2) + 'px,' + (-cy * 20).toFixed(2) + 'px,0)';
        if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) pRaf = requestAnimationFrame(applyParallax);
        else pRaf = 0;
      }
      hero.addEventListener('pointermove', function (e) {
        const rect = hero.getBoundingClientRect();
        tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        if (!pRaf) pRaf = requestAnimationFrame(applyParallax);
      }, { passive: true });
      hero.addEventListener('pointerleave', function () {
        tx = 0; ty = 0;
        if (!pRaf) pRaf = requestAnimationFrame(applyParallax);
      });

      /* 点击 / 轻触屏幕：在指针处点亮一簇星火 */
      bursts = [];
      hero.addEventListener('pointerdown', function (e) {
        if (e.target && e.target.closest && e.target.closest('a, button')) return;
        const rect = hero.getBoundingClientRect();
        const bx = e.clientX - rect.left;
        const by = e.clientY - rect.top;
        const parts = [];
        const count = 22 + Math.floor(Math.random() * 10);
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 56 + Math.random() * 148;
          parts.push({
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp - 34,
            r: 1.6 + Math.random() * 2.3,
            gold: Math.random() > 0.16
          });
        }
        if (bursts.length > 5) bursts.shift();
        bursts.push({ x: bx, y: by, t: performance.now() / 1000, parts: parts });
        if (!running) start();
      }, { passive: true });

      if (window.IntersectionObserver) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) start(); else stop();
          });
        }, { threshold: 0.02 }).observe(hero);
      } else {
        start();
      }
    }
  }

  /* ============ 灯箱（查看大图与完整署名，支持翻页 / 缩放 / 平移） ============ */
  let lbState = null;

  function photoThumbSrc(src) {
    return (src || '').replace(/(^|\/)assets\/photos\//, '$1assets/photos/thumbs/');
  }

  function setLazyPhoto(img, src) {
    img.loading = 'lazy';
    img.decoding = 'async';
    img.fetchPriority = 'low';
    bindAssetFallback(img);
    img.src = src;
  }

  function setLazyThumb(img, fallbackSrc) {
    img.loading = 'lazy';
    img.decoding = 'async';
    img.fetchPriority = 'low';
    img.addEventListener('error', function () {
      if (img.dataset.thumbFallback === '1') return;
      img.dataset.thumbFallback = '1';
      img.src = fallbackSrc;
    }, { once: true });
    bindAssetFallback(img);
    img.src = photoThumbSrc(fallbackSrc);
  }

  function armRailThumb(img, fallbackSrc) {
    img.loading = 'lazy';
    img.decoding = 'async';
    img.fetchPriority = 'low';
    let loaded = false;
    return function load() {
      if (loaded) return;
      loaded = true;
      img.addEventListener('error', function () {
        img.src = fallbackSrc;
      }, { once: true });
      bindAssetFallback(img);
      img.src = photoThumbSrc(fallbackSrc);
    };
  }

  function renderLightbox() {
    const box = document.getElementById('lightboxModal');
    if (!box || !lbState) return;
    const item = lbState.items[lbState.idx];
    const img = box.querySelector('img');
    const cap = box.querySelector('.lightbox-cap');
    const count = box.querySelector('.lightbox-count');
    const credit = box.querySelector('.lightbox-credit');
    bindAssetFallback(img);
    img.src = item.src;
    img.alt = item.alt || '';
    cap.textContent = item.caption || '';
    count.textContent = (lbState.idx + 1) + ' / ' + lbState.items.length;
    if (credit) {
      credit.textContent = '';
      const bits = [];
      if (item.artist) bits.push('作者/来源：' + item.artist);
      if (item.license) bits.push('许可：' + item.license);
      bits.forEach(function (t, i) {
        const sp = document.createElement('span');
        sp.textContent = t;
        if (i) sp.className = 'lb-credit-sep';
        credit.appendChild(sp);
      });
      if (item.licenseUrl) {
        const a = document.createElement('a');
        a.href = item.licenseUrl;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = item.sourceUrl ? '来源页与许可全文 ↗' : '许可全文 ↗';
        credit.appendChild(a);
      } else if (item.sourceUrl) {
        const a = document.createElement('a');
        a.href = item.sourceUrl;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = '来源页 ↗';
        credit.appendChild(a);
      }
    }
    const navs = box.querySelectorAll('.gallery-nav');
    navs.forEach(function (n) { n.style.display = lbState.items.length > 1 ? '' : 'none'; });
    lbResetZoom();
  }

  function lbResetZoom() {
    const box = document.getElementById('lightboxModal');
    const img = box && box.querySelector('img');
    if (!img) return;
    lbZoom.scale = 1; lbZoom.tx = 0; lbZoom.ty = 0;
    img.style.transform = '';
    img.classList.remove('is-zoomed');
  }

  const lbZoom = { scale: 1, tx: 0, ty: 0, pts: new Map(), lastDist: 0, dragging: false, sx: 0, sy: 0 };

  function lbApplyZoom(img) {
    img.classList.toggle('is-zoomed', lbZoom.scale > 1.01);
    img.style.transform = 'translate(' + lbZoom.tx.toFixed(1) + 'px,' + lbZoom.ty.toFixed(1) + 'px) scale(' + lbZoom.scale.toFixed(3) + ')';
  }

  function lbClampPan(img) {
    if (lbZoom.scale <= 1) { lbZoom.tx = 0; lbZoom.ty = 0; return; }
    const rect = img.getBoundingClientRect();
    const base = img.offsetWidth;
    const mx = Math.max(0, (rect.width / lbZoom.scale - base) / 2 + base * 0.4);
    const my = Math.max(0, (rect.height / lbZoom.scale - base) / 2 + base * 0.4);
    lbZoom.tx = Math.max(-mx * 2, Math.min(mx * 2, lbZoom.tx));
    lbZoom.ty = Math.max(-my * 2, Math.min(my * 2, lbZoom.ty));
  }

  function bindLightboxZoom(box) {
    const body = box.querySelector('.lightbox-body');
    const img = box.querySelector('img');
    if (!body || !img) return;
    body.addEventListener('wheel', function (e) {
      e.preventDefault();
      const old = lbZoom.scale;
      lbZoom.scale = Math.min(4, Math.max(1, lbZoom.scale * (e.deltaY < 0 ? 1.16 : 0.86)));
      if (old === 1 && lbZoom.scale > 1) {
        const r = body.getBoundingClientRect();
        lbZoom.tx = (e.clientX - r.left - r.width / 2) * 0.8;
        lbZoom.ty = (e.clientY - r.top - r.height / 2) * 0.8;
      }
      lbClampPan(img);
      lbApplyZoom(img);
    }, { passive: false });
    body.addEventListener('dblclick', function (e) {
      e.preventDefault();
      if (lbZoom.scale > 1) lbResetZoom();
      else { lbZoom.scale = 2.4; const r = body.getBoundingClientRect(); lbZoom.tx = (e.clientX - r.left - r.width / 2) * 1.4; lbZoom.ty = (e.clientY - r.top - r.height / 2) * 1.4; lbClampPan(img); lbApplyZoom(img); }
    });
    body.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('button, a')) return;
      lbZoom.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (lbZoom.pts.size === 1) { lbZoom.dragging = true; lbZoom.sx = e.clientX; lbZoom.sy = e.clientY; }
      if (lbZoom.pts.size === 2) {
        const ps = Array.from(lbZoom.pts.values());
        lbZoom.lastDist = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
      }
      try { body.setPointerCapture(e.pointerId); } catch (err) {}
    });
    body.addEventListener('pointermove', function (e) {
      if (!lbZoom.pts.has(e.pointerId)) return;
      lbZoom.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (lbZoom.pts.size === 2) {
        const ps = Array.from(lbZoom.pts.values());
        const d = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
        if (lbZoom.lastDist) {
          lbZoom.scale = Math.min(4, Math.max(1, lbZoom.scale * (d / lbZoom.lastDist)));
          lbClampPan(img);
          lbApplyZoom(img);
        }
        lbZoom.lastDist = d;
        lbZoom.dragging = false;
      } else if (lbZoom.dragging && lbZoom.scale > 1) {
        lbZoom.tx += e.clientX - lbZoom.sx;
        lbZoom.ty += e.clientY - lbZoom.sy;
        lbZoom.sx = e.clientX; lbZoom.sy = e.clientY;
        lbClampPan(img);
        lbApplyZoom(img);
      }
    });
    const up = function (e) {
      lbZoom.pts.delete(e.pointerId);
      if (lbZoom.pts.size < 2) lbZoom.lastDist = 0;
      if (lbZoom.pts.size === 0) lbZoom.dragging = false;
      else if (lbZoom.pts.size === 1) { const p = Array.from(lbZoom.pts.values())[0]; lbZoom.dragging = true; lbZoom.sx = p.x; lbZoom.sy = p.y; }
    };
    body.addEventListener('pointerup', up);
    body.addEventListener('pointercancel', up);
  }


  function lbNav(d) {
    if (!lbState) return;
    lbState.idx = (lbState.idx + d + lbState.items.length) % lbState.items.length;
    renderLightbox();
  }

  function openLightbox(items, idx) {
    let box = document.getElementById('lightboxModal');
    if (!box) {
      box = document.createElement('div');
      box.className = 'modal lightbox-modal';
      box.id = 'lightboxModal';
      box.hidden = true;
      const mask = document.createElement('div');
      mask.className = 'modal-mask';
      mask.setAttribute('data-close', 'lightboxModal');
      const card = document.createElement('div');
      card.className = 'lightbox-card';
      const close = document.createElement('button');
      close.className = 'modal-close';
      close.type = 'button';
      close.setAttribute('data-close', 'lightboxModal');
      close.setAttribute('aria-label', '关闭');
      close.textContent = '×';
      const body = document.createElement('div');
      body.className = 'lightbox-body';
      const img = document.createElement('img');
      img.alt = '';
      const count = document.createElement('span');
      count.className = 'lightbox-count';
      const prev = document.createElement('button');
      prev.className = 'gallery-nav prev';
      prev.type = 'button';
      prev.setAttribute('aria-label', '上一张');
      prev.textContent = '‹';
      const next = document.createElement('button');
      next.className = 'gallery-nav next';
      next.type = 'button';
      next.setAttribute('aria-label', '下一张');
      next.textContent = '›';
      const cap = document.createElement('p');
      cap.className = 'lightbox-cap';
      const credit = document.createElement('p');
      credit.className = 'lightbox-credit';
      body.appendChild(img);
      body.appendChild(count);
      body.appendChild(prev);
      body.appendChild(next);
      card.appendChild(close);
      card.appendChild(body);
      card.appendChild(cap);
      card.appendChild(credit);
      box.appendChild(mask);
      box.appendChild(card);
      document.body.appendChild(box);
      bindLightboxZoom(box);
      /* 灯箱为动态创建，需单独绑定关闭事件（initModals 时尚不存在） */
      [mask, close].forEach(function (el) {
        el.addEventListener('click', function () {
          window.CV_MODAL.close('lightboxModal');
        });
      });
      prev.addEventListener('click', function () { lbNav(-1); });
      next.addEventListener('click', function () { lbNav(1); });
      document.addEventListener('keydown', function (e) {
        if (!lbState || box.hidden) return;
        if (e.key === 'ArrowLeft') { e.preventDefault(); lbNav(-1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); lbNav(1); }
      });
    }
    lbState = { items: items, idx: idx };
    renderLightbox();
    window.CV_MODAL.open('lightboxModal');
  }

  window.CV_LIGHTBOX = { open: openLightbox };

  /* ============ 交互长卷 ============ */
  function initScrollSection() {
    const nodesWrap = document.getElementById('nodes');
    const railList = document.getElementById('railList');
    const railProgress = document.getElementById('railProgress');
    if (!nodesWrap || !window.CV_DATA) return;
    const nodes = window.CV_DATA.nodes;
    const nodeEls = [];
    const railBtns = [];
    const visited = new Set();
    const LIT_KEY = 'cv' + '_lit_' + 'v1';
    let litSet = new Set();
    try {
      const saved = JSON.parse(localStorage.getItem(LIT_KEY) || '[]');
      if (Array.isArray(saved)) litSet = new Set(saved);
    } catch (e) { /* 忽略本地存储异常 */ }
    const litCountEl = document.getElementById('litCount');
    function updateLitCount() { if (litCountEl) litCountEl.textContent = String(litSet.size); }
    updateLitCount();

    /* 统计卡片改为由数据动态计算，避免文案与数据不一致 */
    const statNodes = document.getElementById('statNodes');
    const statPhotos = document.getElementById('statPhotos');
    if (statNodes) statNodes.textContent = String(nodes.length);
    if (statPhotos) statPhotos.textContent = String(nodes.reduce(function (s, n) { return s + ((n.gallery && n.gallery.length) || (n.photo ? 1 : 0)); }, 0));

    nodes.forEach(function (n, i) {
      const art = document.createElement('article');
      art.className = 'node';
      art.id = n.id;

      /* 真实史料图集，展示内容说明，不显示资料来源描述；替代早期版本的代码生成 SVG 插画 */
      const artDiv = document.createElement('div');
      artDiv.className = 'node-art';
      const items = (n.gallery && n.gallery.length ? n.gallery : (n.photo ? [n.photo] : []));
      if (items.length) {
        let cur = 0;
        const frame = document.createElement('div');
        frame.className = 'gallery-main';
        const img = document.createElement('img');
        img.alt = items[0].alt || items[0].caption || '';
        bindAssetFallback(img);
        setLazyPhoto(img, items[0].src);
        img.addEventListener('click', function () {
          if (img.dataset.swiped === '1') { img.dataset.swiped = ''; return; }
          openLightbox(items, cur);
        });
        /* 触屏左右滑动切换史料照片 */
        let swipeX = 0, swipeY = 0, swiping = false;
        frame.addEventListener('pointerdown', function (e) {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          swipeX = e.clientX; swipeY = e.clientY; swiping = true;
        });
        frame.addEventListener('pointerup', function (e) {
          if (!swiping) return;
          swiping = false;
          const dx = e.clientX - swipeX, dy = e.clientY - swipeY;
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            img.dataset.swiped = '1';
            show(cur + (dx < 0 ? 1 : -1), true);
          }
        });
        frame.addEventListener('pointercancel', function () { swiping = false; });
        frame.addEventListener('pointerleave', function () { swiping = false; });
        frame.appendChild(img);
        const tag = document.createElement('span');
        tag.className = 'gallery-tag';
        frame.appendChild(tag);
        const count = document.createElement('span');
        count.className = 'gallery-count';
        frame.appendChild(count);
        const prevB = document.createElement('button');
        prevB.className = 'gallery-nav prev';
        prevB.type = 'button';
        prevB.setAttribute('aria-label', '上一张史料照片');
        prevB.textContent = '‹';
        prevB.addEventListener('click', function () { show(cur - 1, true); });
        const nextB = document.createElement('button');
        nextB.className = 'gallery-nav next';
        nextB.type = 'button';
        nextB.setAttribute('aria-label', '下一张史料照片');
        nextB.textContent = '›';
        nextB.addEventListener('click', function () { show(cur + 1, true); });
        frame.appendChild(prevB);
        frame.appendChild(nextB);
        const no = document.createElement('span');
        no.className = 'art-no';
        no.textContent = n.no + ' / ' + String(nodes.length).padStart(2, '0');
        frame.appendChild(no);
        artDiv.appendChild(frame);

        const cap = document.createElement('div');
        cap.className = 'gallery-cap';
        const c1 = document.createElement('span');
        c1.className = 'photo-cap';
        const c2 = document.createElement('span');
        c2.className = 'photo-credit';
        cap.appendChild(c1);
        cap.appendChild(c2);
        artDiv.appendChild(cap);

        function show(idx, animate) {
          const next = (idx + items.length) % items.length;
          cur = next;
          const it = items[cur];
          if (animate) {
            img.classList.add('is-switching');
            setTimeout(function () {
              img.src = it.src;
              img.alt = it.alt || it.caption || '';
              img.classList.remove('is-switching');
            }, 190);
          } else {
            img.src = it.src;
            img.alt = it.alt || it.caption || '';
          }
          renderMeta(it);
        }

        function renderMeta(it) {
          tag.textContent = it.role || '实景影像';
          count.textContent = (cur + 1) + ' / ' + items.length;
          c1.textContent = it.caption || '';
          c2.textContent = '';
          c2.style.display = 'none';
          thumbs.forEach(function (t, k) { t.classList.toggle('is-active', k === cur); });
        }

        let thumbs = [];
        if (items.length > 1) {
          const strip = document.createElement('div');
          strip.className = 'gallery-thumbs';
          strip.setAttribute('role', 'tablist');
          strip.setAttribute('aria-label', n.title + '史料图集');
          items.forEach(function (it, k) {
            const tb = document.createElement('button');
            tb.type = 'button';
            tb.setAttribute('aria-label', '查看第' + (k + 1) + '张：' + (it.caption || ''));
            const ti = document.createElement('img');
            ti.alt = '';
            setLazyThumb(ti, it.src);
            tb.appendChild(ti);
            tb.addEventListener('click', function () { show(k, cur !== k); });
            strip.appendChild(tb);
            thumbs.push(tb);
          });
          artDiv.appendChild(strip);
        }
        show(0, false);
        /* 键盘 ← / → 快速切换当前节点的史料图集 */
        art._galleryNav = function (d) { show(cur + d, true); };
      }

      const txt = document.createElement('div');
      txt.className = 'node-text';

      const date = document.createElement('div');
      date.className = 'node-date';
      date.textContent = n.dateLabel;

      const tag = document.createElement('span');
      tag.className = 'node-tag';
      tag.textContent = n.tag;

      const title = document.createElement('h3');
      title.className = 'node-title';
      const parts = n.title.split(' ');
      if (parts.length > 1) {
        const lead = document.createElement('span');
        lead.className = 'node-title-lead';
        lead.textContent = parts[0];
        title.appendChild(lead);
        title.appendChild(document.createTextNode(' '));
        const em = document.createElement('em');
        em.textContent = parts.slice(1).join(' ');
        title.appendChild(em);
      } else {
        title.textContent = n.title;
      }

      const body = document.createElement('p');
      body.className = 'node-body';
      body.textContent = n.text;

      const kw = document.createElement('div');
      kw.className = 'node-keywords';
      (n.keywords || []).forEach(function (k) {
        const sp = document.createElement('span');
        sp.textContent = k;
        kw.appendChild(sp);
      });

      txt.appendChild(date);
      txt.appendChild(tag);
      txt.appendChild(title);
      txt.appendChild(body);
      txt.appendChild(kw);

      /* 显式交互：为当前历史坐标点亮一盏星火（答对百年问答后点亮，本地持久化） */
      let railItem = null;
      const litBtn = document.createElement('button');
      litBtn.type = 'button';
      litBtn.className = 'node-lit';
      function renderLit() {
        const on = litSet.has(n.id);
        litBtn.classList.toggle('is-on', on);
        litBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        litBtn.textContent = on ? '★ 已点亮' : '☆ 答题点亮';
        litBtn.title = on ? '点击取消点亮' : '回答 1 道百年问答即可点亮（可跳过）';
        litBtn.setAttribute('aria-label', on ? '已点亮，点击取消点亮' : '答题点亮该历史坐标');
        art.classList.toggle('is-lit', on);
        if (railItem) railItem.classList.toggle('is-lit', on);
        updateLitCount();
      }
      function commitLit(on) {
        if (on) litSet.add(n.id); else litSet.delete(n.id);
        try { localStorage.setItem(LIT_KEY, JSON.stringify(Array.from(litSet))); } catch (e) {}
        renderLit();
        litBtn.classList.remove('is-pop');
        void litBtn.offsetWidth;
        litBtn.classList.add('is-pop');
        document.dispatchEvent(new CustomEvent('cv:litchange', { detail: { total: litSet.size, all: litSet.size === nodes.length } }));
        if (window.CV_TOAST) {
          if (on) {
            const remain = nodes.length - litSet.size;
            window.CV_TOAST(remain > 0 ? '已点亮「' + n.tag + '」，还有 ' + remain + ' 个坐标待点亮' : nodes.length + ' 个历史坐标已全部点亮 ★');
          } else {
            window.CV_TOAST('已取消点亮「' + n.tag + '」');
          }
        }
      }
      litBtn.addEventListener('click', function () {
        const on = !litSet.has(n.id);
        if (on && window.CV_QUIZ && window.CV_QUIZ.has(n.id)) {
          window.CV_QUIZ.ask(n, function () { commitLit(true); });
          return;
        }
        commitLit(on);
      });
      txt.appendChild(litBtn);

      /* 分享本坐标：复制带锚点的链接 */
      const shareBtn = document.createElement('button');
      shareBtn.type = 'button';
      shareBtn.className = 'node-share';
      shareBtn.textContent = '⇱ 分享本坐标';
      shareBtn.addEventListener('click', function () {
        const url = location.origin && location.origin !== 'null'
          ? location.origin + location.pathname + '#' + n.id
          : location.href.split('#')[0] + '#' + n.id;
        const done = function () {
          if (window.CV_TOAST) window.CV_TOAST('已复制本坐标链接：' + n.tag);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(done, function () { window.prompt('复制本坐标链接', url); });
        } else {
          window.prompt('复制本坐标链接', url);
        }
      });
      txt.appendChild(shareBtn);

      /* 真实历史音视频卡片（公有领域 / CC 许可） */
      const mediaItems = (window.CV_DATA.media || []).filter(function (m) { return m.node === n.id; });
      if (mediaItems.length) art.classList.add('has-media');
      mediaItems.forEach(function (m) {
        const card = document.createElement('figure');
        card.className = 'media-card';
        const head = document.createElement('span');
        head.className = 'media-tag';
        head.textContent = m.type === 'audio' ? '真实历史声音' : '真实历史影像';
        card.appendChild(head);
        if (m.type === 'video' && m.poster) {
          const v = document.createElement('video');
          v.controls = true;
          v.preload = 'none';
          v.poster = m.poster;
          v.src = m.src;
          bindAssetFallback(v);
          card.appendChild(v);
        } else {
          const a = document.createElement('audio');
          a.preload = 'none';
          a.src = m.src;
          bindAssetFallback(a);
          a.setAttribute('playsinline', '');
          const player = document.createElement('div');
          player.className = 'audio-player';
          player.dataset.state = 'paused';
          const toggle = document.createElement('button');
          toggle.type = 'button';
          toggle.className = 'audio-toggle';
          toggle.setAttribute('aria-label', '播放历史声音');
          toggle.innerHTML = '<span class="audio-icon-play" aria-hidden="true"></span><span class="audio-icon-pause" aria-hidden="true"></span>';
          const track = document.createElement('div');
          track.className = 'audio-track';
          track.tabIndex = 0;
          track.setAttribute('role', 'slider');
          track.setAttribute('aria-label', '历史声音播放进度');
          track.setAttribute('aria-valuemin', '0');
          track.setAttribute('aria-valuemax', '0');
          track.setAttribute('aria-valuenow', '0');
          track.setAttribute('aria-valuetext', '0 秒');
          const rail = document.createElement('span');
          rail.className = 'audio-rail';
          const fill = document.createElement('span');
          fill.className = 'audio-fill';
          const thumb = document.createElement('span');
          thumb.className = 'audio-thumb';
          const time = document.createElement('span');
          time.className = 'audio-time';
          time.textContent = '0:00 / 0:00';
          track.appendChild(rail); track.appendChild(fill); track.appendChild(thumb);
          player.appendChild(toggle); player.appendChild(track); player.appendChild(time);
          card.appendChild(a); card.appendChild(player);
          const fmt = function (v) {
            if (!isFinite(v) || v < 0) v = 0;
            const total = Math.floor(v);
            return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
          };
          const setRatio = function (ratio) {
            const pct = Math.max(0, Math.min(1, ratio || 0)) * 100;
            fill.style.width = pct + '%';
            thumb.style.left = pct + '%';
          };
          const update = function () {
            const state = a.paused ? 'paused' : 'playing';
            player.dataset.state = state;
            toggle.setAttribute('aria-label', state === 'paused' ? '播放历史声音' : '暂停历史声音');
            time.textContent = fmt(a.currentTime) + ' / ' + fmt(a.duration || 0);
            setRatio(a.currentTime / (a.duration || 1));
            const duration = Math.max(0, Math.floor(a.duration || 0));
            track.setAttribute('aria-valuemax', String(duration));
            track.setAttribute('aria-valuenow', String(Math.floor(a.currentTime || 0)));
            track.setAttribute('aria-valuetext', Math.floor(a.currentTime || 0) + ' 秒');
          };
          toggle.addEventListener('click', function () {
            if (a.paused) {
              const p = a.play();
              if (p && p.catch) p.catch(function () { update(); });
            } else a.pause();
          });
          let dragging = false;
          const seekFromEvent = function (event) {
            const rect = track.getBoundingClientRect();
            const ratio = (event.clientX - rect.left) / rect.width;
            if (a.duration && isFinite(a.duration)) {
              try { a.currentTime = Math.max(0, Math.min(1, ratio)) * a.duration; } catch (e) {}
            }
            setRatio(ratio);
          };
          track.addEventListener('pointerdown', function (event) {
            dragging = true; track.setPointerCapture(event.pointerId); seekFromEvent(event);
          });
          track.addEventListener('pointermove', function (event) { if (dragging) seekFromEvent(event); });
          track.addEventListener('pointerup', function (event) { dragging = false; track.releasePointerCapture(event.pointerId); });
          track.addEventListener('keydown', function (event) {
            if (!a.duration || !isFinite(a.duration)) return;
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            const next = event.key === 'ArrowLeft' ? a.currentTime - 2 : a.currentTime + 2;
            try { a.currentTime = Math.max(0, Math.min(a.duration, next)); } catch (e) {}
          });
          a.addEventListener('loadedmetadata', update);
          a.addEventListener('timeupdate', update);
          a.addEventListener('play', update);
          a.addEventListener('pause', update);
          a.addEventListener('ended', update);
        }
        const mc = document.createElement('figcaption');
        const mc1 = document.createElement('span');
        mc1.className = 'photo-cap';
        mc1.textContent = m.caption;
        mc.appendChild(mc1);
        // 不显示资料来源与署名描述，画面仅保留内容说明；文字稿与背景说明可展开查看
        card.appendChild(mc);
        if (m.transcript) {
          const det = document.createElement('details');
          det.className = 'media-transcript';
          const sum = document.createElement('summary');
          sum.textContent = '文字稿与背景说明';
          const tp = document.createElement('p');
          m.transcript.split('\n').forEach(function (line, i) {
            if (i) tp.appendChild(document.createElement('br'));
            tp.appendChild(document.createTextNode(line));
          });
          det.appendChild(sum);
          det.appendChild(tp);
          txt.appendChild(det);
        }
        txt.appendChild(card);
      });

      art.appendChild(artDiv);
      art.appendChild(txt);
      nodesWrap.appendChild(art);
      nodeEls.push(art);

      // 左侧时间轴
      if (railList) {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        const b = document.createElement('b');
        b.textContent = n.year;
        const sp = document.createElement('span');
        sp.textContent = n.tag;
        btn.appendChild(b);
        btn.appendChild(sp);
        /* 悬停 / 激活时滑出该节点的史料缩略图 */
        const g0 = (n.gallery && n.gallery[0]) || n.photo;
        if (g0) {
          const thumb = document.createElement('span');
          thumb.className = 'rail-thumb';
          const ti = document.createElement('img');
          ti.alt = '';
          const loadRailThumb = armRailThumb(ti, g0.src);
          btn.addEventListener('pointerenter', loadRailThumb, { passive: true });
          btn.addEventListener('focus', loadRailThumb);
          btn.addEventListener('touchstart', loadRailThumb, { passive: true });
          thumb.appendChild(ti);
          btn.appendChild(thumb);
        }
        btn.addEventListener('click', function () {
          art.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
        li.appendChild(btn);
        railList.appendChild(li);
        railBtns.push(li);
        railItem = li;
      }
      renderLit();
    });

    let activeIdx = -1;

    /* “一条路”SVG 描线：随滚动点亮路径与里程碑 */
    const roadDots = [];
    let roadLit = null;
    function buildRailRoad() {
      const aside = railList.closest('.rail');
      if (!aside || !railBtns.length) return;
      const H = railList.offsetHeight;
      const Wd = 44;
      const NS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'rail-road');
      svg.setAttribute('viewBox', '0 0 ' + Wd + ' ' + H);
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.style.top = railList.offsetTop + 'px';
      svg.style.height = H + 'px';
      const pts = railBtns.map(function (li, i) {
        return { x: Wd / 2 + Math.sin((i / Math.max(1, railBtns.length - 1)) * Math.PI * 2.1) * (Wd * 0.26), y: li.offsetTop + li.offsetHeight / 2 };
      });
      let d = 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
      for (let i = 1; i < pts.length; i++) {
        const dy = (pts[i].y - pts[i - 1].y) * 0.5;
        d += ' C ' + pts[i - 1].x.toFixed(1) + ' ' + (pts[i - 1].y + dy).toFixed(1) +
             ', ' + pts[i].x.toFixed(1) + ' ' + (pts[i].y - dy).toFixed(1) +
             ', ' + pts[i].x.toFixed(1) + ' ' + pts[i].y.toFixed(1);
      }
      const base = document.createElementNS(NS, 'path');
      base.setAttribute('d', d);
      base.setAttribute('class', 'rail-road-base');
      svg.appendChild(base);
      roadLit = document.createElementNS(NS, 'path');
      roadLit.setAttribute('d', d);
      roadLit.setAttribute('class', 'rail-road-lit');
      roadLit.setAttribute('pathLength', '1');
      svg.appendChild(roadLit);
      pts.forEach(function (p, i) {
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', p.x.toFixed(1)); c.setAttribute('cy', p.y.toFixed(1)); c.setAttribute('r', '3.2');
        c.setAttribute('class', 'rail-road-dot');
        svg.appendChild(c);
        roadDots.push(c);
      });
      aside.appendChild(svg);
      updateRoad(0);
    }
    function updateRoad(progress) {
      if (!roadLit) return;
      roadLit.style.strokeDashoffset = (1 - progress).toFixed(4);
      roadDots.forEach(function (c, i) {
        c.classList.toggle('is-passed', progress * (railBtns.length - 1) + 0.5 >= i);
      });
    }
    function syncRoadFromRail() {
      if (railProgress && roadLit) {
        const h = parseFloat(railProgress.style.height) || 0;
        updateRoad(h / 100);
      }
    }
    if (railList) buildRailRoad();
    document.dispatchEvent(new CustomEvent('cv:litchange', { detail: { total: litSet.size, all: litSet.size === nodes.length } }));
    window.addEventListener('resize', function () {
      const old = railList.closest('.rail') && railList.closest('.rail').querySelector('.rail-road');
      if (old) old.remove();
      roadDots.length = 0;
      roadLit = null;
      buildRailRoad();
    });
    function setActive(i) {
      if (i === activeIdx || i < 0 || i >= nodeEls.length) return;
      const movingBack = activeIdx >= 0 && i < activeIdx;
      activeIdx = i;
      if (movingBack) {
        /* 向上退回时，同步熄灭已退回节点之后的访问高亮 */
        Array.from(visited).forEach(function (k) { if (k > i) visited.delete(k); });
      }
      visited.add(i);
      nodeEls.forEach(function (el, k) { el.classList.toggle('is-active', k === i); });
      railBtns.forEach(function (el, k) {
        el.classList.toggle('is-active', k === i);
        el.classList.toggle('is-visited', visited.has(k));
      });
      if (railProgress) railProgress.style.height = (((i + 0.5) / nodeEls.length) * 100).toFixed(1) + '%';
      syncRoadFromRail();
      /* 侧边栏激活项自动滚动到可视区中部，避免长视口下末尾项被截断 */
      if (railList) {
        const railEl = railList.parentElement;
        const li = railBtns[i];
        if (railEl && li) {
          const target = li.offsetTop - railEl.clientHeight / 2 + li.offsetHeight / 2;
          railEl.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
        }
      }
    }

    /* 键盘 ← / → 切换当前激活节点的史料图集 */
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const t = e.target;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (document.querySelector('.modal:not([hidden])')) return;
      if (document.fullscreenElement || document.querySelector('.film-shell.is-faux-full')) return;
      const filmSec = document.getElementById('film');
      if (filmSec) {
        const fr = filmSec.getBoundingClientRect();
        if (fr.top < window.innerHeight * 0.62 && fr.bottom > window.innerHeight * 0.38) return;
      }
      if (activeIdx < 0) return;
      const activeArt = nodeEls[activeIdx];
      if (activeArt && activeArt._galleryNav) {
        e.preventDefault();
        activeArt._galleryNav(e.key === 'ArrowRight' ? 1 : -1);
      }
    });

    if (window.IntersectionObserver) {
      const revealObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('in-view');
            revealObs.unobserve(en.target);
          }
        });
      }, { threshold: 0.1 });
      nodeEls.forEach(function (el) { revealObs.observe(el); });

      const activeObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            const i = nodeEls.indexOf(en.target);
            if (i >= 0) setActive(i);
          }
        });
      }, { rootMargin: '-42% 0px -42% 0px', threshold: 0 });
      nodeEls.forEach(function (el) { activeObs.observe(el); });

      const revealEls = document.querySelectorAll('.reveal');
      const rev = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('in-view');
            rev.unobserve(en.target);
          }
        });
      }, { threshold: 0.08 });
      revealEls.forEach(function (el) { rev.observe(el); });
    } else {
      nodeEls.forEach(function (el) { el.classList.add('in-view'); });
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in-view'); });
      setActive(0);
    }
  }

  /* ============ 页面音视频互斥播放 ============ */
  function initMediaExclusivity() {
    document.addEventListener('play', function (e) {
      const target = e.target;
      if (!target || (target.tagName !== 'AUDIO' && target.tagName !== 'VIDEO')) return;
      if (target.id === 'bgmAudio') return; /* 全局背景音乐由 initBgm 单独协调 */
      document.querySelectorAll('audio, video').forEach(function (m) {
        if (m !== target && !m.paused) {
          try { m.pause(); } catch (err) {}
        }
      });
      /* 《百秒百年》的本地配乐 file 由 filmAudio 播放，不应反过来暂停影片本身 */
      if (target.id !== 'filmAudio' && window.CV_FILM && window.CV_FILM.getState) {
        try {
          if (window.CV_FILM.getState().playing) window.CV_FILM.pause();
        } catch (err) {}
      }
    }, true);
  }

  /* ============ 全局背景音乐（HTMLAudioElement，非 Web Audio） ============ */
  function initBgm() {
    const audio = document.getElementById('bgmAudio');
    const btn = document.getElementById('bgmToggle');
    const label = document.getElementById('bgmLabel');
    if (!audio) return;

    /* 进入页面默认开启并尝试自动播放；若被浏览器策略拦截，
       则在用户首次点击、触摸、按键或滚动时立即解锁播放 */
    let enabled = true;
    let blocked = false;
    let unlockBound = false;
    let sourceReady = false;

    audio.loop = true;
    audio.preload = 'none';
    audio.volume = 0.42;
    audio.muted = false;
    audio.defaultMuted = false;
    audio.setAttribute('playsinline', '');
    audio.setAttribute('webkit-playsinline', '');
    /* iOS 17+ Safari：指定播放会话类型，静音拨片开启时也能播放背景音乐 */
    try {
      if (navigator.audioSession && 'type' in navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (e) {}

    function otherPlaying() {
      const medias = document.querySelectorAll('audio, video');
      for (let i = 0; i < medias.length; i++) {
        const m = medias[i];
        if (m !== audio && !m.paused && !m.ended) return true;
      }
      if (window.CV_FILM && window.CV_FILM.getState) {
        try { if (window.CV_FILM.getState().playing) return true; } catch (e) {}
      }
      return false;
    }

    function updateUI() {
      const playing = enabled && !audio.paused;
      if (btn) {
        btn.classList.toggle('is-on', enabled);
        btn.classList.toggle('is-playing', playing);
        btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      }
      if (label) {
        if (playing) label.textContent = '背景音乐：开';
        else if (!enabled) label.textContent = '背景音乐：关';
        else label.textContent = '背景音乐：点击开启';
      }
    }

    function bindUnlock() {
      if (unlockBound) return;
      unlockBound = true;
      const unlock = function (e) {
        if (!enabled || !audio.paused) return;
        if (e && e.target && e.target.closest && e.target.closest('#bgmToggle')) return;
        if (!document.hidden && !otherPlaying()) attemptPlay();
      };
      document.addEventListener('pointerdown', unlock, true);
      document.addEventListener('touchstart', unlock, { capture: true, passive: true });
      document.addEventListener('touchend', unlock, { capture: true, passive: true });
      document.addEventListener('click', unlock, true);
      document.addEventListener('keydown', unlock, true);
      document.addEventListener('wheel', unlock, { capture: true, passive: true });
    }

    function attemptPlay() {
      if (!enabled || document.hidden || otherPlaying()) { updateUI(); return; }
      if (!sourceReady) {
        const src = assetUrl(audio.dataset.src || audio.currentSrc || audio.src);
        if (!src) { updateUI(); return; }
        sourceReady = true;
        audio.preload = 'auto';
        audio.src = src;
        audio.load();
      }
      try {
        audio.muted = false;
        const p = audio.play();
        if (p && p.then) {
          p.then(function () {
            blocked = false;
            updateUI();
          }).catch(function () {
            blocked = true;
            bindUnlock();
            updateUI();
          });
        } else {
          blocked = false;
        }
      } catch (e) {
        blocked = true;
        bindUnlock();
      }
      updateUI();
    }

    function holdForMedia() {
      if (!audio.paused) audio.pause();
      updateUI();
    }

    function resumeLater() {
      setTimeout(function () {
        if (enabled && audio.paused && !otherPlaying()) attemptPlay();
      }, 260);
    }

    if (btn) {
      btn.addEventListener('click', function () {
        /* 正在播放时点击 = 关闭；尚未播放（含被策略拦截）时点击 = 立即播放 */
        if (enabled && !audio.paused) {
          enabled = false;
          audio.pause();
        } else {
          enabled = true;
          blocked = false;
          if (otherPlaying()) {
            if (window.CV_TOAST) window.CV_TOAST('当前音视频结束后将自动恢复背景音乐');
          } else {
            attemptPlay();
          }
        }
        updateUI();
      });
    }

    /* 其他音视频 / 影片开始播放时暂停背景音乐；结束后恢复 */
    document.addEventListener('play', function (e) {
      const t = e.target;
      if (!t || t === audio) return;
      if (t.tagName === 'AUDIO' || t.tagName === 'VIDEO') holdForMedia();
    }, true);
    /* 历史音视频暂停、停止或播完后，自动恢复背景音乐 */
    const onOtherStopped = function (e) {
      const t = e.target;
      if (!t || t === audio) return;
      if (t.tagName === 'AUDIO' || t.tagName === 'VIDEO') resumeLater();
    };
    document.addEventListener('pause', onOtherStopped, true);
    document.addEventListener('ended', onOtherStopped, true);
    document.addEventListener('cv:filmstart', holdForMedia);
    document.addEventListener('cv:filmstop', resumeLater);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (!audio.paused) audio.pause(); }
      else if (enabled && audio.paused && !otherPlaying()) attemptPlay();
      updateUI();
    });

    audio.addEventListener('play', function () {
      blocked = false;
      updateUI();
    });
    audio.addEventListener('pause', updateUI);
    audio.addEventListener('playing', function () {
      blocked = false;
      updateUI();
    });
    audio.addEventListener('error', function () {
      const current = audio.currentSrc || audio.src || '';
      const fallback = window.CV_ASSET_FALLBACK_URL
        ? window.CV_ASSET_FALLBACK_URL(current)
        : '';
      if (!fallback || fallback === current) return;
      sourceReady = true;
      audio.preload = 'auto';
      audio.src = fallback;
      audio.load();
      if (enabled && !otherPlaying()) attemptPlay();
    });
    /* 微信内置浏览器 iOS 端：在 WeixinJSBridgeReady 后再次尝试播放 */
    document.addEventListener('WeixinJSBridgeReady', function () {
      if (enabled && audio.paused && !otherPlaying()) attemptPlay();
    }, false);
    window.CV_BGM = {
      audio: audio,
      isEnabled: function () { return enabled; },
      pause: holdForMedia,
      play: function () { enabled = true; blocked = false; attemptPlay(); }
    };

    updateUI();
    attemptPlay();
    bindUnlock();
    window.addEventListener('load', function () {
      if (enabled && audio.paused && !otherPlaying()) attemptPlay();
    });
    setTimeout(function () {
      if (enabled && audio.paused && !otherPlaying()) attemptPlay();
    }, 500);
  }

  /* ============ 滚动进度与导航高亮 ============ */
  function initScrollFX() {
    const topBar = document.getElementById('topProgress');
    const backTop = document.getElementById('backTop');
    const navLinks = Array.prototype.slice.call(document.querySelectorAll('.topnav a'));
    const sectionIds = ['scroll', 'film', 'wall'];
    const visitedSections = new Set();
    let lastCurrentIdx = -1;
    let ticking = false;
    if (backTop) {
      backTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    function update() {
      ticking = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (topBar) topBar.style.width = (p * 100).toFixed(2) + '%';
      if (backTop) backTop.classList.toggle('is-on', window.scrollY > window.innerHeight * 0.72);

      let current = '';
      const probe = window.innerHeight * 0.38;
      sectionIds.forEach(function (id) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= probe) current = id;
      });
      const currentIdx = sectionIds.indexOf(current);
      if (currentIdx >= 0) visitedSections.add(sectionIds[currentIdx]);
      /* 向上退回时，移除退回点之后的已访问分区 */
      if (currentIdx < lastCurrentIdx || currentIdx < 0) {
        Array.from(visitedSections).forEach(function (id) {
          if (sectionIds.indexOf(id) > currentIdx) visitedSections.delete(id);
        });
      }
      if (currentIdx >= 0) lastCurrentIdx = currentIdx;
      navLinks.forEach(function (a) {
        const href = a.getAttribute('href') || '';
        const id = href.charAt(0) === '#' ? href.slice(1) : '';
        a.classList.toggle('is-current', href === '#' + current);
        a.classList.toggle('is-visited', visitedSections.has(id));
      });
    }
    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ============ 百年问答：答对点亮坐标 ============ */
  function initQuiz() {
    const data = window.CV_DATA;
    if (!data || !data.quiz) return;
    const QUIZ_KEY = 'cv' + '_quiz_' + 'v1';
    let answered = new Set();
    try {
      const a = JSON.parse(localStorage.getItem(QUIZ_KEY) || '[]');
      if (Array.isArray(a)) answered = new Set(a);
    } catch (e) {}
    let modal = null, bodyEl = null;
    function build() {
      modal = document.createElement('div');
      modal.className = 'modal quiz-modal';
      modal.id = 'quizModal';
      modal.hidden = true;
      const mask = document.createElement('div');
      mask.className = 'modal-mask';
      mask.addEventListener('click', close);
      const card = document.createElement('div');
      card.className = 'modal-card quiz-card';
      card.setAttribute('role', 'dialog');
      card.setAttribute('aria-modal', 'true');
      const closeBtn = document.createElement('button');
      closeBtn.className = 'modal-close';
      closeBtn.type = 'button';
      closeBtn.setAttribute('aria-label', '关闭');
      closeBtn.textContent = '×';
      closeBtn.addEventListener('click', close);
      bodyEl = document.createElement('div');
      bodyEl.className = 'quiz-body';
      card.appendChild(closeBtn);
      card.appendChild(bodyEl);
      modal.appendChild(mask);
      modal.appendChild(card);
      document.body.appendChild(modal);
    }
    function close() {
      if (modal) modal.hidden = true;
      if (!document.querySelector('.modal:not([hidden])')) document.body.classList.remove('modal-open');
    }
    function open(node, q, done) {
      if (!modal) build();
      bodyEl.textContent = '';
      const kicker = document.createElement('p');
      kicker.className = 'quiz-kicker';
      kicker.textContent = '百年问答 · ' + node.year + ' · ' + node.tag;
      const qEl = document.createElement('h3');
      qEl.className = 'quiz-q';
      qEl.textContent = q.q;
      const opts = document.createElement('div');
      opts.className = 'quiz-opts';
      const hint = document.createElement('p');
      hint.className = 'quiz-hint';
      let correct = false;
      q.options.forEach(function (op, i) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'quiz-opt';
        b.textContent = String.fromCharCode(65 + i) + ' · ' + op;
        b.addEventListener('click', function () {
          if (correct) return;
          if (i === q.a) {
            correct = true;
            b.classList.add('is-right');
            answered.add(node.id);
            try { localStorage.setItem(QUIZ_KEY, JSON.stringify(Array.from(answered))); } catch (e) {}
            hint.textContent = '回答正确！' + q.explain;
            hint.classList.add('is-ok');
            setTimeout(function () { close(); done(); }, 1300);
          } else {
            b.classList.add('is-wrong');
            b.disabled = true;
            hint.textContent = '不对哦，再想一想。';
            hint.classList.remove('is-ok');
          }
        });
        opts.appendChild(b);
      });
      const skip = document.createElement('button');
      skip.type = 'button';
      skip.className = 'quiz-skip';
      skip.textContent = '跳过问答，直接点亮 →';
      skip.addEventListener('click', function () { close(); done(); });
      bodyEl.appendChild(kicker);
      bodyEl.appendChild(qEl);
      bodyEl.appendChild(opts);
      bodyEl.appendChild(hint);
      bodyEl.appendChild(skip);
      modal.hidden = false;
      document.body.classList.add('modal-open');
      const first = opts.querySelector('button');
      if (first) first.focus();
    }
    window.CV_QUIZ = {
      has: function (id) { return !!(data.quiz && data.quiz[id]); },
      ask: function (node, done, force) {
        const q = data.quiz[node.id];
        if (!q || (answered.has(node.id) && !force)) { done(); return; }
        open(node, q, done);
      }
    };
  }

  /* ============ 我的百年坐标：出生年份 → 历史节点定位 ============ */
  function initBirthmap() {
    const input = document.getElementById('birthYear');
    const go = document.getElementById('birthGo');
    const axis = document.getElementById('birthAxis');
    const result = document.getElementById('birthResult');
    if (!input || !go || !axis || !result || !window.CV_DATA) return;
    const nodes = window.CV_DATA.nodes;
    const Y0 = 1927, Y1 = 2027;
    const ranges = nodes.map(function (n) {
      const m = /(\d{4})(?:[—-](\d{4}))?/.exec(n.year || '');
      const s = m ? parseInt(m[1], 10) : Y0;
      const e = m && m[2] ? parseInt(m[2], 10) : s;
      return { node: n, s: s, e: e, mid: (s + e) / 2 };
    });
    function findNode(y) {
      let best = null, bestD = Infinity;
      ranges.forEach(function (r) {
        const d = (y >= r.s && y <= r.e) ? 0 : Math.min(Math.abs(y - r.s), Math.abs(y - r.e));
        if (d < bestD || (d === bestD && best && r.s < best.s)) { best = r; bestD = d; }
      });
      return best;
    }
    axis.innerHTML = '';
    const ticks = document.createElement('div');
    ticks.className = 'birthmap-ticks';
    ranges.forEach(function (r) {
      const t = document.createElement('i');
      t.style.left = (((r.mid - Y0) / (Y1 - Y0)) * 100).toFixed(2) + '%';
      t.title = r.node.year + ' ' + r.node.tag;
      ticks.appendChild(t);
    });
    const marker = document.createElement('span');
    marker.className = 'birthmap-marker';
    const lab = document.createElement('b');
    marker.appendChild(lab);
    axis.appendChild(ticks);
    axis.appendChild(marker);
    function show(y) {
      const r = findNode(y);
      if (!r) return;
      marker.style.left = (((y - Y0) / (Y1 - Y0)) * 100).toFixed(2) + '%';
      lab.textContent = String(y);
      result.hidden = false;
      result.innerHTML = '';
      const yr = document.createElement('b');
      yr.className = 'birthmap-year';
      yr.textContent = String(y);
      const info = document.createElement('div');
      info.className = 'birthmap-info';
      const tag = document.createElement('span');
      tag.className = 'birthmap-tag';
      tag.textContent = r.node.tag + ' · ' + r.node.year;
      const title = document.createElement('strong');
      title.textContent = r.node.title;
      const desc = document.createElement('p');
      desc.textContent = r.node.text;
      info.appendChild(tag);
      info.appendChild(title);
      info.appendChild(desc);
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'birthmap-more';
      more.textContent = '展开全文 ▾';
      more.setAttribute('aria-expanded', 'false');
      more.addEventListener('click', function () {
        const open = info.classList.toggle('is-open');
        more.textContent = open ? '收起 ▴' : '展开全文 ▾';
        more.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      info.appendChild(more);
      const jump = document.createElement('button');
      jump.type = 'button';
      jump.className = 'btn btn-ghost birthmap-jump';
      jump.textContent = '前往该坐标 →';
      jump.addEventListener('click', function () {
        const el = document.getElementById(r.node.id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      result.appendChild(yr);
      result.appendChild(info);
      result.appendChild(jump);
      try { localStorage.setItem('cv_birth', JSON.stringify({ year: y, tag: r.node.tag, id: r.node.id })); } catch (e) {}
      if (window.CV_TOAST) window.CV_TOAST('你的百年坐标：' + y + ' · ' + r.node.tag);
    }
    function submit() {
      const y = parseInt(input.value, 10);
      if (isNaN(y) || y < Y0 || y > Y1) {
        if (window.CV_TOAST) window.CV_TOAST('请输入 1927—2027 之间的年份');
        input.focus();
        return;
      }
      show(y);
    }
    go.addEventListener('click', submit);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); submit(); }
    });
    try {
      const saved = JSON.parse(localStorage.getItem('cv_birth') || 'null');
      if (saved && saved.year) { input.value = String(saved.year); show(saved.year); }
    } catch (e) {}
  }

  /* ============ 百年同行者证书 ============ */
  function initCert() {
    const btn = document.getElementById('btnCert');
    if (!btn) return;
    let celebrated = false;
    document.addEventListener('cv:litchange', function (e) {
      btn.hidden = !e.detail.all;
      if (e.detail.all && !celebrated) {
        celebrated = true;
        if (window.CV_TOAST) window.CV_TOAST('★ 全部历史坐标已点亮，可领取“百年同行者”证书');
      }
    });
    btn.addEventListener('click', openCertModal);
  }

  function certWrapText(ctx, text, maxWidth) {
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

  function certStar(ctx, cx, cy, R, r, rotDeg) {
    const rot = ((rotDeg === undefined ? -90 : rotDeg) * Math.PI) / 180;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? R : r;
      const a = rot + (i * Math.PI) / 5;
      const x = cx + rad * Math.cos(a), y = cy + rad * Math.sin(a);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function drawCert(canvas) {
    const ctx = canvas.getContext('2d');
    const W = 1080, H = 1440;
    const data = window.CV_DATA;
    const nodes = (data && data.nodes) || [];
    let litIds = [];
    try {
      const a = JSON.parse(localStorage.getItem('cv' + '_lit_' + 'v1') || '[]');
      if (Array.isArray(a)) litIds = a;
    } catch (e) {}
    const litNodes = nodes.filter(function (n) { return litIds.indexOf(n.id) >= 0; });
    let name = '';
    const nameInput = document.getElementById('wishName');
    if (nameInput && nameInput.value.trim()) name = nameInput.value.trim();
    else {
      try {
        const w = JSON.parse(localStorage.getItem('cv' + '_wishes_' + 'v1') || '[]');
        if (w.length && w[0].name) name = w[0].name;
      } catch (e) {}
    }
    if (!name) name = '一位青年同行者';
    const d = new Date();
    const dateStr = d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日';

    ctx.clearRect(0, 0, W, H);
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#2e0a13'); bg.addColorStop(0.55, '#1a0810'); bg.addColorStop(1, '#0d0508');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W / 2, 300, 10, W / 2, 300, 640);
    glow.addColorStop(0, 'rgba(232,195,106,0.28)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(232,195,106,0.75)'; ctx.lineWidth = 3; ctx.strokeRect(44, 44, W - 88, H - 88);
    ctx.strokeStyle = 'rgba(232,195,106,0.22)'; ctx.lineWidth = 1.5; ctx.strokeRect(58, 58, W - 116, H - 116);

    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e8c36a';
    ctx.font = '500 30px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    ctx.fillText('1 9 2 7   —   2 0 2 7', W / 2, 140);
    ctx.save();
    ctx.shadowColor = 'rgba(232,195,106,0.85)'; ctx.shadowBlur = 40;
    ctx.fillStyle = '#efcf82'; certStar(ctx, W / 2, 226, 48, 19, -90); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#fff3cf'; certStar(ctx, W / 2, 226, 33, 13, -90); ctx.fill();

    ctx.save();
    const tg = ctx.createLinearGradient(220, 0, 860, 0);
    tg.addColorStop(0, '#fff5df'); tg.addColorStop(0.5, '#f1d488'); tg.addColorStop(1, '#d2a55a');
    ctx.fillStyle = tg;
    ctx.font = '900 92px "Noto Serif CJK SC", "Songti SC", serif';
    ctx.fillText('百年同行者', W / 2, 348);
    ctx.restore();
    ctx.fillStyle = 'rgba(245,239,226,0.75)';
    ctx.font = '500 30px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    ctx.fillText('《一条路，走到百年》纪念证书', W / 2, 424);

    ctx.font = '400 34px "Noto Serif CJK SC", "Songti SC", serif';
    ctx.fillStyle = 'rgba(245,239,226,0.9)';
    ctx.fillText('兹证明', W / 2, 520);
    ctx.font = '700 52px "Noto Serif CJK SC", "Songti SC", serif';
    ctx.fillStyle = '#f1d488';
    ctx.fillText(name, W / 2, 596);
    ctx.font = '400 32px "Noto Serif CJK SC", "Songti SC", serif';
    ctx.fillStyle = 'rgba(245,239,226,0.9)';
    const line1 = '已沿百年长卷走过全部 ' + nodes.length + ' 个历史坐标，点亮 ' + litNodes.length + ' 益星火。';
    certWrapText(ctx, line1, 800).forEach(function (ln, i) {
      ctx.fillText(ln, W / 2, 668 + i * 52);
    });

    // 已点亮坐标列表
    const tags = litNodes.map(function (n) { return n.tag; }).join(' · ');
    ctx.font = '400 24px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    ctx.fillStyle = 'rgba(232,195,106,0.85)';
    certWrapText(ctx, tags, 860).forEach(function (ln, i) {
      ctx.fillText(ln, W / 2, 806 + i * 44);
    });

    ctx.strokeStyle = 'rgba(232,195,106,0.4)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(300, 960); ctx.lineTo(780, 960); ctx.stroke();
    ctx.fillStyle = '#e8c36a'; certStar(ctx, W / 2, 960, 9, 3.6, -90); ctx.fill();

    ctx.fillStyle = '#e8c36a';
    ctx.font = '700 34px "Noto Serif CJK SC", "Songti SC", serif';
    ctx.fillText('一条路，走到百年', W / 2, 1030);
    ctx.fillStyle = 'rgba(245,239,226,0.55)';
    ctx.font = '400 24px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    ctx.fillText('中国人民解放军建军100周年主题交互作品 · 数智新技艺赛道', W / 2, 1084);
    ctx.fillText(dateStr, W / 2, 1128);

    // AI 标识
    ctx.save();
    ctx.fillStyle = 'rgba(8,4,6,0.4)';
    ctx.strokeStyle = 'rgba(232,195,106,0.42)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(110 + 18, 1274); ctx.lineTo(970 - 18, 1274);
    ctx.quadraticCurveTo(970, 1274, 970, 1274 + 18);
    ctx.lineTo(970, 1274 + 98 - 18);
    ctx.quadraticCurveTo(970, 1274 + 98, 970 - 18, 1274 + 98);
    ctx.lineTo(110 + 18, 1274 + 98);
    ctx.quadraticCurveTo(110, 1274 + 98, 110, 1274 + 98 - 18);
    ctx.lineTo(110, 1274 + 18);
    ctx.quadraticCurveTo(110, 1274, 110 + 18, 1274);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f6e3b4';
    ctx.font = '600 54px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    ctx.fillText('本作品含人工智能辅助创作内容', W / 2, 1274 + 49);
    ctx.restore();
  }

  function openCertModal() {
    let modal = document.getElementById('certModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.className = 'modal poster-modal';
      modal.id = 'certModal';
      modal.hidden = true;
      const mask = document.createElement('div');
      mask.className = 'modal-mask';
      mask.addEventListener('click', function () { window.CV_MODAL.close('certModal'); });
      const card = document.createElement('div');
      card.className = 'modal-card poster-card';
      const close = document.createElement('button');
      close.className = 'modal-close'; close.type = 'button';
      close.setAttribute('aria-label', '关闭'); close.textContent = '×';
      close.addEventListener('click', function () { window.CV_MODAL.close('certModal'); });
      const h = document.createElement('h3'); h.textContent = '百年同行者证书';
      const prev = document.createElement('div'); prev.className = 'poster-preview';
      const img = document.createElement('img'); img.id = 'certImg'; img.alt = '百年同行者证书';
      prev.appendChild(img);
      const tip = document.createElement('p'); tip.className = 'poster-tip'; tip.textContent = '手机端可长按图片保存；电脑端点击下方按钮下载。';
      const actions = document.createElement('div'); actions.className = 'form-actions poster-actions';
      const dl = document.createElement('a'); dl.className = 'btn btn-gold'; dl.id = 'certDownload';
      dl.setAttribute('download', '百年同行者证书.png'); dl.href = '#'; dl.textContent = '下载证书 PNG';
      const back = document.createElement('button'); back.type = 'button'; back.className = 'btn btn-ghost';
      back.textContent = '返回'; back.addEventListener('click', function () { window.CV_MODAL.close('certModal'); });
      actions.appendChild(dl); actions.appendChild(back);
      card.appendChild(close); card.appendChild(h); card.appendChild(prev); card.appendChild(tip); card.appendChild(actions);
      modal.appendChild(mask); modal.appendChild(card);
      document.body.appendChild(modal);
    }
    const canvas = document.createElement('canvas');
    canvas.width = 1080; canvas.height = 1440;
    drawCert(canvas);
    const url = window.CV_WALL && window.CV_WALL.exportPng
      ? window.CV_WALL.exportPng(canvas)
      : canvas.toDataURL('image/png');
    document.getElementById('certImg').src = url;
    document.getElementById('certDownload').href = url;
    window.CV_MODAL.open('certModal');
  }

  /* ============ 启动 ============ */
  function init() {
    initModals();
    buildStatement();
    initHero();
    initScrollSection();
    initScrollFX();
    initMediaExclusivity();
    initBgm();
    initQuiz();
    initBirthmap();
    initCert();
    if (window.CV_WALL) window.CV_WALL.init();
    if (window.CV_FILM) window.CV_FILM.init();

    /* 深链：#n1 等节点锚点在节点构建完成后定位 */
    if (location.hash && /^#n\d+$/.test(location.hash)) {
      const el = document.querySelector(location.hash);
      if (el) setTimeout(function () { el.scrollIntoView({ block: 'center' }); }, 350);
    }

    /* PWA：https/http 环境下注册离线服务线程（file:// 直接打开时自动跳过） */
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    }

    const loader = document.getElementById('loader');
    if (loader) {
      setTimeout(function () {
        loader.classList.add('is-done');
        setTimeout(function () { loader.remove(); }, 800);
      }, 450);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 0); });
  } else {
    init();
  }
})();
