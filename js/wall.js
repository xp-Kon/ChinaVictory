/* 卷三 · 青春寄语墙：本地存储、上墙展示、生成寄语海报 */
(function () {
  'use strict';

  const STORE_KEY = 'cv' + '_wishes_' + 'v1';
  const LIKE_KEY = 'cv' + '_likes_' + 'v1';
  const CLOSING_PUNCT = '，。！？、；：”’）》』】…—,.!?;:)';

  let wishes = [];
  let els = {};
  let filter = 'all';
  let likedSet = new Set();

  function loadLikes() {
    try {
      const arr = JSON.parse(localStorage.getItem(LIKE_KEY) || '[]');
      likedSet = new Set(Array.isArray(arr) ? arr : []);
    } catch (e) { likedSet = new Set(); }
  }
  function saveLikes() {
    try { localStorage.setItem(LIKE_KEY, JSON.stringify(Array.from(likedSet))); } catch (e) {}
  }

  function toast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { t.classList.remove('is-on'); }, 2200);
  }
  window.CV_TOAST = toast;

  function today() {
    const d = new Date();
    const p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  function loadLocal() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (w) {
        return w && typeof w.text === 'string' && typeof w.name === 'string';
      }).slice(0, 80);
    } catch (e) {
      return [];
    }
  }

  function saveLocal() {
    try {
      const mine = wishes.filter(function (w) { return w.mine; }).slice(0, 50).map(function (w) {
        return { id: w.id, name: w.name, role: w.role, text: w.text, date: w.date, mine: true };
      });
      localStorage.setItem(STORE_KEY, JSON.stringify(mine));
    } catch (e) { /* 忽略隐私模式或存储已满 */ }
  }

  function buildWishList() {
    loadLikes();
    const seeds = (window.CV_DATA.seedMessages || []).map(function (m, i) {
      const base = 6 + ((i * 7 + 5) % 19);
      const id = 'seed-' + i;
      return { id: id, name: m.name, role: m.role, text: m.text, date: m.date, mine: false, likes: base + (likedSet.has(id) ? 1 : 0) };
    });
    const local = loadLocal().map(function (w, i) {
      const id = w.id || 'local-' + i;
      return { id: id, name: w.name, role: w.role || '大学生', text: w.text, date: w.date || today(), mine: true, likes: (likedSet.has(id) ? 1 : 0) };
    });
    // 本地（自己写的）排在前面，其余种子按原顺序
    wishes = local.concat(seeds);
  }

  function createCard(wish, animate) {
    const card = document.createElement('article');
    card.className = 'wish-card' + (wish.mine ? ' is-mine' : '');
    card.dataset.id = wish.id;
    if (animate === false) card.style.animation = 'none';

    const quote = document.createElement('div');
    quote.className = 'wish-quote';
    const p = document.createElement('p');
    p.className = 'wish-text';
    p.textContent = wish.text;
    quote.appendChild(p);

    const meta = document.createElement('div');
    meta.className = 'wish-meta';
    const who = document.createElement('div');
    who.className = 'wish-who';
    const role = document.createElement('span');
    role.className = 'wish-role';
    role.textContent = wish.role;
    const name = document.createElement('span');
    name.className = 'wish-name';
    name.textContent = wish.name + (wish.mine ? '（我）' : '');
    who.appendChild(role);
    who.appendChild(name);
    const date = document.createElement('span');
    date.className = 'wish-date';
    date.textContent = wish.date;
    meta.appendChild(who);
    meta.appendChild(date);

    const actions = document.createElement('div');
    actions.className = 'wish-actions';
    const like = document.createElement('button');
    like.type = 'button';
    like.className = 'wish-like' + (likedSet.has(wish.id) ? ' is-liked' : '');
    like.setAttribute('aria-pressed', likedSet.has(wish.id) ? 'true' : 'false');
    like.setAttribute('aria-label', '为这条寄语献花');
    const icon = document.createElement('i');
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '❀';
    const label = document.createElement('span');
    if (typeof wish.likes !== 'number') wish.likes = 0;
    label.textContent = '献花 ' + wish.likes;
    like.appendChild(icon);
    like.appendChild(label);
    like.addEventListener('click', function (e) {
      e.stopPropagation();
      const on = !likedSet.has(wish.id);
      if (on) {
        likedSet.add(wish.id);
        wish.likes += 1;
      } else {
        likedSet.delete(wish.id);
        wish.likes = Math.max(0, wish.likes - 1);
      }
      saveLikes();
      like.classList.toggle('is-liked', on);
      like.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (typeof wish.likes !== 'number') wish.likes = 0;
    label.textContent = '献花 ' + wish.likes;
      like.classList.remove('is-pop');
      void like.offsetWidth;
      like.classList.add('is-pop');
      toast(on ? '已为这条寄语献花' : '已收回献花');
    });
    actions.appendChild(like);

    card.appendChild(quote);
    card.appendChild(meta);
    card.appendChild(actions);
    return card;
  }

  function renderWall() {
    const grid = els.grid;
    if (!grid) return;
    grid.textContent = '';
    let list = wishes.slice();
    if (filter === 'mine') list = list.filter(function (w) { return w.mine; });
    else if (filter === 'hot') {
      list.sort(function (a, b) { return b.likes - a.likes; });
    }
    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'wall-empty';
      empty.textContent = filter === 'mine' ? '你还没有上墙寄语，写下第一条吧。' : '暂时还没有寄语。';
      grid.appendChild(empty);
    } else {
      const frag = document.createDocumentFragment();
      list.forEach(function (w) { frag.appendChild(createCard(w, true)); });
      grid.appendChild(frag);
    }
    if (els.total) {
      const suffix = filter === 'all' ? '' : ' · 当前显示 ' + list.length + ' 条';
      els.total.textContent = '共 ' + wishes.length + ' 条寄语' + suffix;
    }
  }

  function setFilter(next) {
    filter = next;
    if (els.tabs) {
      els.tabs.querySelectorAll('button[data-filter]').forEach(function (b) {
        const on = b.getAttribute('data-filter') === filter;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }
    renderWall();
  }

  function validate(silent) {
    const name = els.name.value.trim();
    const text = els.text.value.trim();
    const role = els.role.value || '大学生';
    let err = '';
    if (!name) err = '请先填写昵称（1—12 字）';
    else if (name.length > 12) err = '昵称请控制在 12 字以内';
    else if (!text) err = '请写下你的寄语';
    else if (text.length < 10) err = '寄语再长一点吧（至少 10 字，当前 ' + text.length + ' 字）';
    else if (text.length > 80) err = '寄语请控制在 80 字以内（当前 ' + text.length + ' 字）';
    if (err) {
      if (!silent) {
        els.hint.textContent = err;
        els.hint.classList.remove('is-ok');
      }
      return null;
    }
    return { id: 'mine-' + Date.now(), name: name, role: role, text: text, date: today(), mine: true, likes: 0 };
  }

  function onSubmit(e) {
    e.preventDefault();
    const wish = validate(false);
    if (!wish) {
      if (els.text.value.trim().length && els.text.value.trim().length < 10) els.text.focus();
      return;
    }
    wishes.unshift(wish);
    saveLocal();
    renderWall();
    els.text.value = '';
    updateCounter();
    els.hint.textContent = '寄语已上墙，感谢你的参与！';
    els.hint.classList.add('is-ok');
    toast('寄语已上墙');
    const first = els.grid.firstElementChild;
    if (first && first.scrollIntoView) {
      // 移动端表单位于寄语墙上方，让新卡片进入视野
      if (window.matchMedia('(max-width: 900px)').matches) {
        first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }

  function updateCounter() {
    const len = els.text.value.trim().length;
    els.count.textContent = len + ' / 80';
    els.count.style.color = len > 80 ? '#ff9c8f' : '';
  }

  /* ---------- 海报绘制 ---------- */
  function starPath(ctx, cx, cy, R, r, rotDeg) {
    const rot = ((rotDeg === undefined ? -90 : rotDeg) * Math.PI) / 180;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? R : r;
      const a = rot + (i * Math.PI) / 5;
      const x = cx + rad * Math.cos(a);
      const y = cy + rad * Math.sin(a);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function wrapCanvasText(ctx, text, maxWidth) {
    const lines = [];
    let line = '';
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '\n') { lines.push(line); line = ''; continue; }
      const test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line && CLOSING_PUNCT.indexOf(ch) === -1) {
        lines.push(line);
        line = ch;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function drawPoster(wish) {
    const canvas = document.getElementById('posterCanvas');
    const ctx = canvas.getContext('2d');
    const W = 1080, H = 1440;
    ctx.clearRect(0, 0, W, H);

    // 背景
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#360912');
    bg.addColorStop(0.5, '#1c0810');
    bg.addColorStop(1, '#0d0508');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 光晕
    const glow = ctx.createRadialGradient(W / 2, 250, 10, W / 2, 250, 620);
    glow.addColorStop(0, 'rgba(232,195,106,0.30)');
    glow.addColorStop(0.55, 'rgba(200,16,46,0.14)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 星点
    const r = rng(2027);
    for (let i = 0; i < 90; i++) {
      const x = r() * W, y = r() * H, rad = 0.8 + r() * 2.2;
      ctx.fillStyle = 'rgba(246,227,180,' + (0.12 + r() * 0.4).toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // 边框
    ctx.strokeStyle = 'rgba(232,195,106,0.75)';
    ctx.lineWidth = 3;
    ctx.strokeRect(44, 44, W - 88, H - 88);
    ctx.strokeStyle = 'rgba(232,195,106,0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(58, 58, W - 116, H - 116);

    // 顶部年份
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e8c36a';
    ctx.font = '500 30px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    spacedText(ctx, '1927 — 2027', W / 2, 138, 8);

    // 金色五角星
    ctx.save();
    ctx.shadowColor = 'rgba(232,195,106,0.85)';
    ctx.shadowBlur = 42;
    ctx.fillStyle = '#efcf82';
    starPath(ctx, W / 2, 226, 50, 20, -90);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#fff3cf';
    starPath(ctx, W / 2, 226, 34, 13.5, -90);
    ctx.fill();

    // 标题
    ctx.save();
    const titleGrad = ctx.createLinearGradient(190, 0, 890, 0);
    titleGrad.addColorStop(0, '#fff5df');
    titleGrad.addColorStop(0.5, '#f1d488');
    titleGrad.addColorStop(1, '#d2a55a');
    ctx.fillStyle = titleGrad;
    ctx.font = '900 76px "Noto Serif CJK SC", "Songti SC", serif';
    ctx.fillText('建军百年 · 青春寄语', W / 2, 348);
    ctx.restore();

    // 分隔线
    ctx.strokeStyle = 'rgba(232,195,106,0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(240, 428);
    ctx.lineTo(520, 428);
    ctx.moveTo(560, 428);
    ctx.lineTo(840, 428);
    ctx.stroke();
    ctx.fillStyle = '#e8c36a';
    starPath(ctx, W / 2, 428, 10, 4, -90);
    ctx.fill();

    // 寄语正文
    const textFont = '500 52px "Noto Serif CJK SC", "Songti SC", "SimSun", serif';
    ctx.font = textFont;
    const lines = wrapCanvasText(ctx, wish.text, 820);
    const lineH = 88;
    const blockH = lines.length * lineH;
    const centerY = 720;
    let startY = centerY - blockH / 2 + lineH / 2;
    if (startY < 500) startY = 500;

    // 引号装饰
    ctx.save();
    ctx.fillStyle = 'rgba(232,195,106,0.26)';
    ctx.font = '700 170px "Noto Serif CJK SC", serif';
    ctx.textAlign = 'left';
    ctx.fillText('“', 108, 510);
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff8ec';
    ctx.font = textFont;
    lines.forEach(function (line, i) {
      ctx.fillText(line, 130, startY + i * lineH);
    });

    // 署名
    const signY = Math.min(startY + lines.length * lineH + 52, 1080);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#e8c36a';
    ctx.font = '500 38px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    ctx.fillText('—— ' + wish.name + ' · ' + wish.role, W - 130, signY);
    ctx.fillStyle = 'rgba(245,239,226,0.5)';
    ctx.font = '400 26px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    ctx.fillText(wish.date, W - 130, signY + 58);

    // 底部
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e8c36a';
    ctx.font = '700 38px "Noto Serif CJK SC", "Songti SC", serif';
    spacedText(ctx, '一条路，走到百年', W / 2, 1198, 4);
    ctx.fillStyle = 'rgba(245,239,226,0.62)';
    ctx.font = '400 22px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    ctx.fillText('中国人民解放军建军100周年主题交互作品 · 数智新技艺赛道', W / 2, 1244);

    // 人工智能生成合成内容显式标识（图片适当位置、显著可辨；字高按最短边 5% 设置）
    ctx.save();
    ctx.fillStyle = 'rgba(8,4,6,0.4)';
    ctx.strokeStyle = 'rgba(232,195,106,0.42)';
    ctx.lineWidth = 2;
    roundRect(ctx, 110, 1274, 860, 98, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f6e3b4';
    ctx.font = '600 54px "Noto Sans CJK SC", "PingFang SC", sans-serif';
    ctx.fillText('本作品含人工智能辅助创作内容', W / 2, 1342);
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  /* ---------- PNG 隐式标识：在图片文件 tEXt 元数据中写入 AIGC 字段 ---------- */
  const AIGC_META = {
    AIGC: {
      Label: '1',
      ContentProducer: 'ChinaVictory H5 Author',
      ProduceID: 'CV-H5-1927-2027-20261216',
      ReservedCode1: 'AI-assisted code and copy editing; no AI-generated images/audio/video',
      ContentPropagator: '',
      PropagateID: '',
      ReservedCode2: ''
    }
  };

  const CRC_TABLE = (function () {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function addPngAigcMetadata(dataUrl) {
    try {
      const parts = dataUrl.split(',');
      if (parts.length < 2) return dataUrl;
      const bin = atob(parts[1]);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      // PNG 签名后首个数据块必须为 IHDR
      const ihdrLen = ((bytes[8] << 24) | (bytes[9] << 16) | (bytes[10] << 8) | bytes[11]) >>> 0;
      const insertAt = 8 + 12 + ihdrLen;
      const enc = new TextEncoder();
      const typeBytes = enc.encode('tEXt');
      const textBytes = enc.encode('AIGC\u0000' + JSON.stringify(AIGC_META));
      const crcInput = new Uint8Array(4 + textBytes.length);
      crcInput.set(typeBytes, 0);
      crcInput.set(textBytes, 4);
      const chunk = new Uint8Array(12 + textBytes.length);
      const dv = new DataView(chunk.buffer);
      dv.setUint32(0, textBytes.length);
      chunk.set(typeBytes, 4);
      chunk.set(textBytes, 8);
      dv.setUint32(8 + textBytes.length, crc32(crcInput));
      const out = new Uint8Array(bytes.length + chunk.length);
      out.set(bytes.subarray(0, insertAt), 0);
      out.set(chunk, insertAt);
      out.set(bytes.subarray(insertAt), insertAt + chunk.length);
      let s = '';
      const STEP = 0x8000;
      for (let i = 0; i < out.length; i += STEP) {
        s += String.fromCharCode.apply(null, out.subarray(i, Math.min(out.length, i + STEP)));
      }
      return 'data:image/png;base64,' + btoa(s);
    } catch (e) {
      return dataUrl;
    }
  }

  function spacedText(ctx, text, cx, y, gap) {
    const chars = text.split('');
    let total = 0;
    const widths = chars.map(function (c) { const w = ctx.measureText(c).width; total += w; return w; });
    total += gap * (chars.length - 1);
    let x = cx - total / 2;
    ctx.textAlign = 'left';
    chars.forEach(function (c, i) {
      ctx.fillText(c, x, y);
      x += widths[i] + gap;
    });
    ctx.textAlign = 'center';
  }

  function onPoster() {
    const wish = validate(false);
    if (!wish) return;
    drawPoster(wish);
    const canvas = document.getElementById('posterCanvas');
    const dataUrl = addPngAigcMetadata(canvas.toDataURL('image/png'));
    const img = document.getElementById('posterImg');
    const dl = document.getElementById('posterDownload');
    img.src = dataUrl;
    dl.href = dataUrl;
    dl.download = '青春寄语_' + wish.name.replace(/[\\/:*?"<>|\s]/g, '_') + '.png';
    window.CV_MODAL.open('posterModal');
  }

  function init() {
    els = {
      form: document.getElementById('wishForm'),
      name: document.getElementById('wishName'),
      role: document.getElementById('wishRole'),
      text: document.getElementById('wishText'),
      count: document.getElementById('wishCount'),
      hint: document.getElementById('wishHint'),
      submit: document.getElementById('wishSubmit'),
      posterBtn: document.getElementById('wishPoster'),
      grid: document.getElementById('wallGrid'),
      total: document.getElementById('wishTotal'),
      tabs: document.getElementById('wallTabs')
    };
    if (!els.form) return;

    // 身份选项
    (window.CV_DATA.roles || []).forEach(function (r) {
      const opt = document.createElement('option');
      opt.value = r;
      opt.textContent = r;
      els.role.appendChild(opt);
    });

    buildWishList();
    renderWall();

    els.form.addEventListener('submit', onSubmit);
    els.posterBtn.addEventListener('click', onPoster);
    if (els.tabs) {
      els.tabs.addEventListener('click', function (e) {
        const b = e.target.closest ? e.target.closest('button[data-filter]') : null;
        if (!b) return;
        setFilter(b.getAttribute('data-filter'));
      });
    }
    els.text.addEventListener('input', function () {
      updateCounter();
      if (els.hint.classList.contains('is-ok')) {
        els.hint.textContent = '';
        els.hint.classList.remove('is-ok');
      }
    });
    els.name.addEventListener('input', function () {
      if (els.hint.textContent) els.hint.textContent = '';
    });
    els.role.addEventListener('change', function () {
      if (els.hint.textContent) els.hint.textContent = '';
    });
  }

  window.CV_WALL = { init: init, toast: toast };
})();
