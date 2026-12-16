/* 主程序：封面动效、交互长卷、滚动导航、创作说明弹层 */
(function () {
  'use strict';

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

    block('实景图片、历史音视频来源与许可', function (div) {
      const p = document.createElement('p');
      p.style.marginBottom = '8px';
      p.textContent = st.photoNote || '';
      div.appendChild(p);
      const ul = document.createElement('ul');
      ul.className = 'photo-credit-list';
      const seen = {};
      (window.CV_DATA.nodes || []).forEach(function (n) {
        (n.gallery || (n.photo ? [n.photo] : [])).forEach(function (ph) {
          if (seen[ph.sourceUrl]) return;
          seen[ph.sourceUrl] = true;
          const li = document.createElement('li');
          li.textContent = ph.caption + '　作者：' + ph.artist + '　许可：';
          const la = document.createElement('a');
          la.href = ph.licenseUrl;
          la.target = '_blank';
          la.rel = 'noopener';
          la.textContent = ph.license;
          li.appendChild(la);
          li.appendChild(document.createTextNode('　'));
          const sa = document.createElement('a');
          sa.href = ph.sourceUrl;
          sa.target = '_blank';
          sa.rel = 'noopener';
          sa.textContent = '来源页 ↗';
          li.appendChild(sa);
          ul.appendChild(li);
        });
      });
      (window.CV_DATA.media || []).forEach(function (m) {
        const li = document.createElement('li');
        li.textContent = m.title + '　作者：' + m.artist + '　许可：';
        const la = document.createElement('a');
        la.href = m.licenseUrl;
        la.target = '_blank';
        la.rel = 'noopener';
        la.textContent = m.license;
        li.appendChild(la);
        li.appendChild(document.createTextNode('　'));
        const sa = document.createElement('a');
        sa.href = m.sourceUrl;
        sa.target = '_blank';
        sa.rel = 'noopener';
        sa.textContent = '来源页 ↗';
        li.appendChild(sa);
        ul.appendChild(li);
      });
      div.appendChild(ul);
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

  /* ============ 灯箱（查看大图与完整署名，支持上一张 / 下一张） ============ */
  let lbState = null;

  function renderLightbox() {
    const box = document.getElementById('lightboxModal');
    if (!box || !lbState) return;
    const item = lbState.items[lbState.idx];
    const img = box.querySelector('img');
    const cap = box.querySelector('.lightbox-cap');
    const count = box.querySelector('.lightbox-count');
    img.src = item.src;
    img.alt = item.alt || '';
    cap.textContent = (item.caption || '') + '　图：' + (item.artist || '') + ' / Wikimedia Commons · ' + item.license;
    count.textContent = (lbState.idx + 1) + ' / ' + lbState.items.length;
    const navs = box.querySelectorAll('.gallery-nav');
    navs.forEach(function (n) { n.style.display = lbState.items.length > 1 ? '' : 'none'; });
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
      body.appendChild(img);
      body.appendChild(count);
      body.appendChild(prev);
      body.appendChild(next);
      card.appendChild(close);
      card.appendChild(body);
      card.appendChild(cap);
      box.appendChild(mask);
      box.appendChild(card);
      document.body.appendChild(box);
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

    nodes.forEach(function (n, i) {
      const art = document.createElement('article');
      art.className = 'node';
      art.id = n.id;

      /* 真实史料图集（Wikimedia Commons 公共领域 / CC 许可，逐张署名），
         替代早期版本的代码生成 SVG 插画 */
      const artDiv = document.createElement('div');
      artDiv.className = 'node-art';
      const items = (n.gallery && n.gallery.length ? n.gallery : (n.photo ? [n.photo] : []));
      if (items.length) {
        let cur = 0;
        const frame = document.createElement('div');
        frame.className = 'gallery-main';
        const img = document.createElement('img');
        img.src = items[0].src;
        img.alt = items[0].alt || items[0].caption || '';
        img.loading = 'lazy';
        img.decoding = 'async';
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
          c2.appendChild(document.createTextNode('图：'));
          const who = document.createElement('a');
          who.href = it.sourceUrl;
          who.target = '_blank';
          who.rel = 'noopener';
          who.textContent = (it.artist || '') + ' / Wikimedia Commons';
          c2.appendChild(who);
          c2.appendChild(document.createTextNode(' · '));
          const lic = document.createElement('a');
          lic.href = it.licenseUrl;
          lic.target = '_blank';
          lic.rel = 'noopener';
          lic.textContent = it.license;
          c2.appendChild(lic);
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
            ti.src = it.src;
            ti.alt = '';
            ti.loading = 'lazy';
            ti.decoding = 'async';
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
        title.appendChild(document.createTextNode(parts[0] + ' '));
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

      /* 显式交互：为当前历史坐标点亮一盏星火（本地持久化） */
      let railItem = null;
      const litBtn = document.createElement('button');
      litBtn.type = 'button';
      litBtn.className = 'node-lit';
      function renderLit() {
        const on = litSet.has(n.id);
        litBtn.classList.toggle('is-on', on);
        litBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        litBtn.textContent = on ? '★ 已点亮' : '☆ 点亮坐标';
        art.classList.toggle('is-lit', on);
        if (railItem) railItem.classList.toggle('is-lit', on);
        updateLitCount();
      }
      litBtn.addEventListener('click', function () {
        const on = !litSet.has(n.id);
        if (on) litSet.add(n.id); else litSet.delete(n.id);
        try { localStorage.setItem(LIT_KEY, JSON.stringify(Array.from(litSet))); } catch (e) {}
        renderLit();
        litBtn.classList.remove('is-pop');
        void litBtn.offsetWidth;
        litBtn.classList.add('is-pop');
        if (window.CV_TOAST) {
          if (on) {
            const remain = nodes.length - litSet.size;
            window.CV_TOAST(remain > 0 ? '已点亮「' + n.tag + '」，还有 ' + remain + ' 个坐标待点亮' : nodes.length + ' 个历史坐标已全部点亮 ★');
          } else {
            window.CV_TOAST('已取消点亮「' + n.tag + '」');
          }
        }
      });
      txt.appendChild(litBtn);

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
          card.appendChild(v);
        } else {
          const a = document.createElement('audio');
          a.controls = true;
          a.preload = 'none';
          a.src = m.src;
          card.appendChild(a);
        }
        const mc = document.createElement('figcaption');
        const mc1 = document.createElement('span');
        mc1.className = 'photo-cap';
        mc1.textContent = m.caption;
        mc.appendChild(mc1);
        const mc2 = document.createElement('span');
        mc2.className = 'photo-credit';
        mc2.appendChild(document.createTextNode('音视频：'));
        const who = document.createElement('a');
        who.href = m.sourceUrl;
        who.target = '_blank';
        who.rel = 'noopener';
        who.textContent = m.artist + ' / Wikimedia Commons';
        mc2.appendChild(who);
        mc2.appendChild(document.createTextNode(' · '));
        const lic = document.createElement('a');
        lic.href = m.licenseUrl;
        lic.target = '_blank';
        lic.rel = 'noopener';
        lic.textContent = m.license;
        mc2.appendChild(lic);
        if (m.note) {
          mc2.appendChild(document.createTextNode('（' + m.note + '）'));
        }
        mc.appendChild(mc2);
        card.appendChild(mc);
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
          ti.src = g0.src;
          ti.alt = '';
          ti.loading = 'lazy';
          ti.decoding = 'async';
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
    function setActive(i) {
      if (i === activeIdx || i < 0 || i >= nodeEls.length) return;
      activeIdx = i;
      visited.add(i);
      nodeEls.forEach(function (el, k) { el.classList.toggle('is-active', k === i); });
      railBtns.forEach(function (el, k) {
        el.classList.toggle('is-active', k === i);
        el.classList.toggle('is-visited', visited.has(k));
      });
      if (railProgress) railProgress.style.height = (((i + 0.5) / nodeEls.length) * 100).toFixed(1) + '%';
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
      if (window.CV_FILM && window.CV_FILM.getState) {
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
    const KEY = 'cv' + '_bgm_' + 'v1';
    let enabled = true;
    try {
      if (localStorage.getItem(KEY) === 'off') enabled = false;
    } catch (e) {}
    let gestureBound = false;

    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0.42;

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
        btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      }
      if (label) label.textContent = enabled ? '背景音乐：开' : '背景音乐：关';
    }

    function bindFirstGesture() {
      if (gestureBound) return;
      gestureBound = true;
      const onGesture = function () {
        document.removeEventListener('pointerdown', onGesture, true);
        document.removeEventListener('keydown', onGesture, true);
        document.removeEventListener('touchstart', onGesture, true);
        setTimeout(function () {
          if (enabled && audio.paused && !otherPlaying()) attemptPlay();
        }, 80);
      };
      document.addEventListener('pointerdown', onGesture, true);
      document.addEventListener('keydown', onGesture, true);
      document.addEventListener('touchstart', onGesture, true);
    }

    function attemptPlay() {
      if (!enabled || document.hidden || otherPlaying()) { updateUI(); return; }
      try {
        const p = audio.play();
        if (p && p.catch) {
          p.catch(function () {
            bindFirstGesture();
            updateUI();
          });
        }
      } catch (e) {
        bindFirstGesture();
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
        enabled = !enabled;
        try { localStorage.setItem(KEY, enabled ? 'on' : 'off'); } catch (e) {}
        if (enabled) {
          if (otherPlaying()) {
            if (window.CV_TOAST) window.CV_TOAST('当前音视频结束后将自动恢复背景音乐');
          } else {
            attemptPlay();
          }
        } else {
          audio.pause();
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

    audio.addEventListener('play', updateUI);
    audio.addEventListener('pause', updateUI);
    window.CV_BGM = {
      audio: audio,
      isEnabled: function () { return enabled; },
      pause: holdForMedia
    };
    updateUI();
    if (enabled) attemptPlay();
  }

  /* ============ 滚动进度与导航高亮 ============ */
  function initScrollFX() {
    const topBar = document.getElementById('topProgress');
    const backTop = document.getElementById('backTop');
    const navLinks = Array.prototype.slice.call(document.querySelectorAll('.topnav a'));
    const sectionIds = ['scroll', 'film', 'wall'];
    const visitedSections = new Set();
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
      if (current) visitedSections.add(current);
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

  /* ============ 启动 ============ */
  function init() {
    initModals();
    buildStatement();
    initHero();
    initScrollSection();
    initScrollFX();
    initMediaExclusivity();
    initBgm();
    if (window.CV_WALL) window.CV_WALL.init();
    if (window.CV_FILM) window.CV_FILM.init();

    const loader = document.getElementById('loader');
    if (loader) {
      setTimeout(function () {
        loader.classList.add('is-done');
        setTimeout(function () { loader.remove(); }, 800);
      }, 450);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
