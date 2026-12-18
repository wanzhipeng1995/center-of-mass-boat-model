/* 公共工具：画布、滑块、分段按钮、播放器、绘图辅助 */
(function () {
  'use strict';
  const U = (window.U = {});
  U.$ = (s, r) => (r || document).querySelector(s);
  U.h = (tag, attrs, html) => {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'style') e.style.cssText = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    if (html != null) e.innerHTML = html;
    return e;
  };
  U.fmt = (x, n) => {
    n = n == null ? 2 : n;
    let s = (+x).toFixed(n);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    if (s === '-0') s = '0';
    return s;
  };
  U.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  U.lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- 画布 ---------- */
  U.canvas = (host, w, h) => {
    const cv = document.createElement('canvas');
    cv.className = 'cv';
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = w * dpr; cv.height = h * dpr;
    cv.style.aspectRatio = w + ' / ' + h;
    host.appendChild(cv);
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const c = { cv, ctx, w, h };
    c.pos = e => {
      const r = cv.getBoundingClientRect();
      return [(e.clientX - r.left) * w / r.width, (e.clientY - r.top) * h / r.height];
    };
    return c;
  };

  /* 统一调度：只对可见画布调用 fn(dt) */
  const tickers = [];
  U.loop = (c, fn) => {
    const t = { fn, vis: true };
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { t.vis = es[0].isIntersecting; }).observe(c.cv);
    tickers.push(t);
  };
  U.step = (n, dt) => { for (let i = 0; i < n; i++) for (const t of tickers) t.fn(dt); };   // 手动快进（调试用）
  let last = performance.now();
  (function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    for (const t of tickers) if (t.vis) t.fn(dt);
    requestAnimationFrame(frame);
  })(last);

  /* ---------- 控件 ---------- */
  U.slider = (host, o) => {
    const row = U.h('label', { class: 'sl' });
    row.innerHTML = `<span class="n">${o.label}</span><input type="range" min="${o.min}" max="${o.max}" step="${o.step}" value="${o.value}"><span class="v"></span>`;
    const inp = row.querySelector('input'), v = row.querySelector('.v');
    const fmt = o.fmt || (x => U.fmt(x, 2) + (o.unit ? ' ' + o.unit : ''));
    const upd = () => { v.textContent = fmt(+inp.value); };
    inp.addEventListener('input', () => { upd(); o.onInput && o.onInput(+inp.value); });
    upd(); host.appendChild(row);
    return { el: row, inp, get: () => +inp.value, set: x => { inp.value = x; upd(); }, setRange: (a, b) => { inp.min = a; inp.max = b; upd(); } };
  };
  U.seg = (host, items, cur, cb) => {
    const box = U.h('div', { class: 'seg' });
    const btns = {};
    items.forEach(([k, t]) => {
      const b = U.h('button', { type: 'button' }, t);
      b.onclick = () => { set(k); cb(k); };
      box.appendChild(b); btns[k] = b;
    });
    const set = k => { for (const x in btns) btns[x].classList.toggle('on', x === k); };
    set(cur); host.appendChild(box);
    return { el: box, set };
  };
  U.btn = (host, text, cb, cls) => {
    const b = U.h('button', { type: 'button', class: 'btn ' + (cls || '') }, text);
    b.onclick = cb; host.appendChild(b); return b;
  };
  U.check = (host, label, val, cb) => {
    const l = U.h('label', { class: 'chk' }, `<input type="checkbox" ${val ? 'checked' : ''}> ${label}`);
    l.querySelector('input').addEventListener('change', e => cb(e.target.checked));
    host.appendChild(l); return l;
  };

  /* 播放器：u ∈ [0,1] */
  U.player = (host, o) => {
    const box = U.h('div', { class: 'player' });
    const st = { u: 0, playing: false, speed: 1, T: o.T || 6, onChange: () => {} };
    const bp = U.btn(box, '▶ 播放', () => {
      if (st.u >= 1) set(0);
      st.playing = !st.playing; bp.textContent = st.playing ? '⏸ 暂停' : '▶ 播放';
    });
    U.btn(box, '↺ 重置', () => { st.playing = false; bp.textContent = '▶ 播放'; set(0); }, 'ghost');
    const sp = U.h('label', { class: 'speed' }, '速度 <input type="range" min="0.25" max="3" step="0.25" value="1">');
    sp.querySelector('input').addEventListener('input', e => { st.speed = +e.target.value; });
    box.appendChild(sp);
    const scrub = U.h('input', { type: 'range', min: 0, max: 1000, value: 0, class: 'scrub' });
    scrub.addEventListener('input', () => { st.playing = false; bp.textContent = '▶ 播放'; set(scrub.value / 1000); });
    box.appendChild(scrub);
    const set = u => { st.u = U.clamp(u, 0, 1); scrub.value = Math.round(st.u * 1000); st.onChange(st.u); };
    st.set = set;
    st.tick = dt => {
      if (!st.playing) return;
      set(st.u + dt * st.speed / st.T);
      if (st.u >= 1) { st.playing = false; bp.textContent = '▶ 重播'; }
    };
    st.restart = () => { set(0); st.playing = true; bp.textContent = '⏸ 暂停'; };
    host.appendChild(box);
    return st;
  };

  /* ---------- 绘图 ---------- */
  U.arrow = (ctx, x1, y1, x2, y2, col, w, head) => {
    w = w || 2; head = head || 9;
    const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 1) return;
    ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
    const hh = Math.min(head, L * 0.6);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * hh * 0.7, y2 - Math.sin(a) * hh * 0.7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - hh * Math.cos(a - 0.4), y2 - hh * Math.sin(a - 0.4));
    ctx.lineTo(x2 - hh * Math.cos(a + 0.4), y2 - hh * Math.sin(a + 0.4));
    ctx.closePath(); ctx.fill(); ctx.restore();
  };
  U.line = (ctx, x1, y1, x2, y2, col, w, dash) => {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w || 1; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
  };
  U.dot = (ctx, x, y, r, fill, stroke) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
  };
  U.text = (ctx, s, x, y, o) => {
    o = o || {};
    ctx.save();
    ctx.font = `${o.italic ? 'italic ' : ''}${o.bold ? 'bold ' : ''}${o.size || 14}px ${o.italic ? '"Times New Roman",serif' : '"PingFang SC","Microsoft YaHei",sans-serif'}`;
    ctx.fillStyle = o.col || '#222'; ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'alphabetic';
    if (o.halo) { ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
    ctx.fillText(s, x, y); ctx.restore();
  };
  U.person = (ctx, x, fy, H, col, ph) => {
    const sw = ph == null ? H * 0.06 : Math.sin(ph) * H * 0.13;
    const hip = fy - H * 0.45, sh = fy - H * 0.8, hy = fy - H * 0.9;
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.lineWidth = Math.max(3, H * 0.065);
    const L = (a, b, c, d) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); };
    L(x, hip, x + sw, fy); L(x, hip, x - sw, fy); L(x, hip, x, sh);
    L(x, sh + H * 0.02, x - sw * 0.9, hip + H * 0.04); L(x, sh + H * 0.02, x + sw * 0.9, hip + H * 0.04);
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, hy, H * 0.13, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  };
  /* 水平方括号标注位移：from→to 在 y 处 */
  U.dim = (ctx, x1, x2, y, label, col) => {
    col = col || '#c0392b';
    U.line(ctx, x1, y - 6, x1, y + 6, col, 1.5); U.line(ctx, x2, y - 6, x2, y + 6, col, 1.5);
    if (Math.abs(x2 - x1) > 3) U.arrow(ctx, x1, y, x2, y, col, 2, 8);
    U.text(ctx, label, (x1 + x2) / 2, y - 9, { col, size: 13, bold: true, halo: true });
  };
})();
