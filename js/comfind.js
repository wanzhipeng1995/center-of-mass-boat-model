/* 质心的确定：质点系合并法 / 规则均匀物体 / 悬挂法 / 非均匀杆（支点法） */
(function () {
  'use strict';
  const host = U.$('#findHost');
  host.innerHTML = '<div class="typebar" id="fdBar"></div><div id="fdBody"></div>';
  const bar = U.$('#fdBar'), body = U.$('#fdBody');
  const F = U.fmt;
  const tabs = {};
  const panes = {};
  const names = [['pts', '质点系：加权平均 / 合并法'], ['shape', '均匀物体：对称、割补、积分'], ['hang', '悬挂法（实验方法）'], ['rod', '非均匀物体：密度不均']];
  names.forEach(([k, t], i) => {
    const b = U.h('button', null, `<span class="no">${i + 1}</span>${t}`);
    b.onclick = () => show(k); bar.appendChild(b); tabs[k] = b;
    const p = U.h('div', { class: 'pane' }); body.appendChild(p); panes[k] = p;
  });
  const redraws = {};
  function show(k) {
    for (const x in panes) { panes[x].style.display = x === k ? '' : 'none'; tabs[x].classList.toggle('on', x === k); }
    redraws[k] && redraws[k]();
  }

  /* ============ 1. 质点系 ============ */
  (function () {
    const p = panes.pts;
    p.innerHTML = '<div class="grid2 wide-left"><div class="card fig"></div><div class="card side0"></div></div>';
    const fig = p.querySelector('.fig'), side = p.querySelector('.side0');
    const c = U.canvas(fig, 900, 400), ctx = c.ctx;
    const pts = [{ x: 3, y: 2, m: 2, col: '#2d5fa8' }, { x: 11, y: 6.2, m: 1, col: '#d0782b' }, { x: 16, y: 2.4, m: 3, col: '#2f8a4c' }];
    let merge = 'none', drag = -1;
    const sc = 44, ox = 36, oy = 372;
    const W = (x, y) => [ox + x * sc, oy - y * sc];
    const rad = m => 7 + 5 * Math.sqrt(m);
    const comOf = arr => { const M = arr.reduce((s, q) => s + q.m, 0); return { m: M, x: arr.reduce((s, q) => s + q.m * q.x, 0) / M, y: arr.reduce((s, q) => s + q.m * q.y, 0) / M }; };
    function draw() {
      ctx.clearRect(0, 0, c.w, c.h); ctx.fillStyle = '#fbfaf6'; ctx.fillRect(0, 0, c.w, c.h);
      for (let x = 0; x <= 20; x++) { const [a, b] = W(x, 0), [, t] = W(x, 8.2); U.line(ctx, a, b, a, t, x % 5 ? '#ece8dd' : '#d9d3c2', 1); if (x % 2 === 0) U.text(ctx, x, a, b + 14, { size: 10, col: '#9a937e' }); }
      for (let y = 0; y <= 8; y++) { const [a, b] = W(0, y), [e] = W(20.4, y); U.line(ctx, a, b, e, b, y % 5 ? '#ece8dd' : '#d9d3c2', 1); if (y % 2 === 0 && y) U.text(ctx, y, a - 10, b + 4, { size: 10, col: '#9a937e' }); }
      const com = comOf(pts), [cx, cy] = W(com.x, com.y);
      if (merge !== 'none') {
        const pair = merge === '12' ? [0, 1] : merge === '23' ? [1, 2] : [0, 2], third = 3 - pair[0] - pair[1];
        const g = comOf([pts[pair[0]], pts[pair[1]]]), [gx, gy] = W(g.x, g.y);
        const A = W(pts[pair[0]].x, pts[pair[0]].y), B = W(pts[pair[1]].x, pts[pair[1]].y), Cc = W(pts[third].x, pts[third].y);
        U.line(ctx, A[0], A[1], B[0], B[1], '#9aa3b5', 2, [6, 4]);
        U.dot(ctx, gx, gy, 6, '#fff', '#7b52b5');
        U.text(ctx, `G（质量 ${pts[pair[0]].m + pts[pair[1]].m}）`, gx, gy - 12, { size: 12, col: '#7b52b5', bold: true, halo: true });
        U.line(ctx, gx, gy, Cc[0], Cc[1], '#7b52b5', 2, [6, 4]);
      }
      pts.forEach((q, i) => {
        const [x, y] = W(q.x, q.y); U.dot(ctx, x, y, rad(q.m), q.col, '#fff');
        U.text(ctx, `m${'₁₂₃'[i]}=${q.m}`, x, y - rad(q.m) - 6, { size: 13, col: q.col, bold: true, halo: true });
        U.text(ctx, `(${F(q.x, 1)}, ${F(q.y, 1)})`, x, y + rad(q.m) + 14, { size: 11, col: '#6b7486' });
      });
      U.line(ctx, cx - 11, cy, cx + 11, cy, '#d0382b', 2.5); U.line(ctx, cx, cy - 11, cx, cy + 11, '#d0382b', 2.5);
      U.dot(ctx, cx, cy, 5, '#d0382b', '#fff');
      U.text(ctx, `质心 C (${F(com.x, 2)}, ${F(com.y, 2)})`, cx + 12, cy - 10, { size: 13, col: '#d0382b', bold: true, align: 'left', halo: true });
      info();
    }
    const infoBox = U.h('div', { class: 'readout' }); fig.appendChild(infoBox);
    function info() {
      const com = comOf(pts), M = com.m;
      infoBox.innerHTML = `x<sub>C</sub> = Σmx/Σm = (${pts.map(q => q.m + '×' + F(q.x, 1)).join(' + ')})/${M} = <b>${F(com.x, 3)}</b>　　y<sub>C</sub> = (${pts.map(q => q.m + '×' + F(q.y, 1)).join(' + ')})/${M} = <b>${F(com.y, 3)}</b>`;
    }
    side.innerHTML = '<h3>质点系的质心</h3><p>质心是质量分布的“加权平均位置”：<b>r<sub>C</sub> = Σ m<sub>i</sub> r<sub>i</sub> / Σ m<sub>i</sub></b>。拖动三个质点，观察质心如何移动；质量大的点“拉”质心更近。</p>';
    pts.forEach((q, i) => U.slider(side, { label: `质量 m${'₁₂₃'[i]}`, min: 1, max: 8, step: 1, value: q.m, unit: 'kg', onInput: v => { q.m = v; draw(); } }));
    side.appendChild(U.h('p', { class: 'mt' }, '<b>合并法</b>：任意先挑两个质点，把它们等效成位于其质心、质量为二者之和的一个质点，再与第三个质点合并，结果相同。'));
    U.seg(side, [['none', '不显示'], ['12', '先合并 1、2'], ['23', '先合并 2、3'], ['13', '先合并 1、3']], merge, k => { merge = k; draw(); });
    side.appendChild(U.h('p', { class: 'tip' }, '每一次合并都满足“<b>m<sub>a</sub>·r<sub>a</sub> = m<sub>b</sub>·r<sub>b</sub></b>”（r 为到质心的距离），即后文的杠杆规则。'));
    c.cv.addEventListener('pointerdown', e => {
      const [mx, my] = c.pos(e); let best = -1, bd = 1e9;
      pts.forEach((q, i) => { const [x, y] = W(q.x, q.y), d = Math.hypot(mx - x, my - y); if (d < bd && d < rad(q.m) + 12) { bd = d; best = i; } });
      if (best >= 0) { drag = best; c.cv.setPointerCapture(e.pointerId); }
    });
    c.cv.addEventListener('pointermove', e => {
      if (drag < 0) return; const [mx, my] = c.pos(e);
      pts[drag].x = U.clamp((mx - ox) / sc, 0.3, 20); pts[drag].y = U.clamp((oy - my) / sc, 0.3, 8); draw();
    });
    c.cv.addEventListener('pointerup', () => { drag = -1; });
    redraws.pts = draw; draw();
  })();

  /* ============ 2. 规则均匀物体 ============ */
  (function () {
    const p = panes.shape;
    p.innerHTML = '<div class="grid2 wide-left"><div class="card fig"></div><div class="card side0"></div></div>';
    const fig = p.querySelector('.fig'), side = p.querySelector('.side0');
    const c = U.canvas(fig, 900, 400), ctx = c.ctx;
    const infoBox = U.h('div', { class: 'readout' }); fig.appendChild(infoBox);
    let cur = 'rect';
    let tri = [[300, 330], [620, 350], [430, 90]], drag = -1;
    const SH = {
      rect: { name: '矩形板（对称法）', s: [['宽', 120, 520, 10, 360], ['高', 60, 300, 10, 200]] },
      tri: { name: '三角形板（中线交点）', s: [] },
      semi: { name: '半圆盘', s: [['半径 R', 60, 190, 5, 150]] },
      L: { name: 'L 形板（分割法）', s: [['臂宽 t', 30, 100, 5, 60], ['水平臂长 W', 200, 420, 10, 300]] },
      hole: { name: '带圆孔的圆盘（割补法）', s: [['孔半径 r', 20, 90, 5, 55], ['孔心偏离 d', 0, 140, 5, 80]] },
      arc: { name: '半圆环线', s: [['半径 R', 60, 190, 5, 140]] },
      ring: { name: '圆环', s: [['半径 R', 60, 190, 5, 140]] }
    };
    const val = [0, 0];
    const typ = U.h('div', { class: 'typebar sm' }); side.appendChild(typ);
    const tb = {};
    Object.keys(SH).forEach(k => { const b = U.h('button', null, SH[k].name); b.onclick = () => pick(k); typ.appendChild(b); tb[k] = b; });
    const sHost = U.h('div'); side.appendChild(sHost);
    const exp = U.h('div', { class: 'derive' }); side.appendChild(exp);
    const sls = [];
    function pick(k) {
      cur = k; for (const x in tb) tb[x].classList.toggle('on', x === k);
      sHost.innerHTML = ''; sls.length = 0;
      SH[k].s.forEach((o, i) => { val[i] = o[4]; sls.push(U.slider(sHost, { label: o[0], min: o[1], max: o[2], step: o[3], value: o[4], fmt: v => v + ' px', onInput: v => { val[i] = v; draw(); } })); });
      draw();
    }
    const mark = (x, y, txt, col) => { col = col || '#d0382b'; U.line(ctx, x - 11, y, x + 11, y, col, 2.5); U.line(ctx, x, y - 11, x, y + 11, col, 2.5); U.dot(ctx, x, y, 5, col, '#fff'); if (txt) U.text(ctx, txt, x + 12, y - 10, { size: 13, col, bold: true, align: 'left', halo: true }); };
    function draw() {
      ctx.clearRect(0, 0, c.w, c.h); ctx.fillStyle = '#fbfaf6'; ctx.fillRect(0, 0, c.w, c.h);
      const cx = 450, cy = 200; let note = '', formula = '';
      ctx.fillStyle = '#cfe0f3'; ctx.strokeStyle = '#2d5fa8'; ctx.lineWidth = 2;
      if (cur === 'rect') {
        const w = val[0], h = val[1];
        ctx.fillRect(cx - w / 2, cy - h / 2, w, h); ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
        U.line(ctx, cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, '#7b52b5', 1.5, [6, 4]); U.line(ctx, cx + w / 2, cy - h / 2, cx - w / 2, cy + h / 2, '#7b52b5', 1.5, [6, 4]);
        U.line(ctx, cx, cy - h / 2, cx, cy + h / 2, '#2f8a4c', 1.5, [3, 4]); U.line(ctx, cx - w / 2, cy, cx + w / 2, cy, '#2f8a4c', 1.5, [3, 4]);
        mark(cx, cy, '质心');
        note = '<b>对称法</b>：质量均匀、形状有对称中心 / 对称轴时，质心在对称中心或对称轴上；矩形的质心就是两条对角线（也是两条对称轴）的交点。';
        formula = '质心在几何中心，距任一边为边长的一半。';
      } else if (cur === 'tri') {
        ctx.beginPath(); tri.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fill(); ctx.stroke();
        const g = [(tri[0][0] + tri[1][0] + tri[2][0]) / 3, (tri[0][1] + tri[1][1] + tri[2][1]) / 3];
        for (let i = 0; i < 3; i++) { const a = tri[(i + 1) % 3], b = tri[(i + 2) % 3]; U.line(ctx, tri[i][0], tri[i][1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, '#7b52b5', 1.5, [6, 4]); }
        tri.forEach(q => U.dot(ctx, q[0], q[1], 7, '#fff', '#2d5fa8'));
        mark(g[0], g[1], '质心');
        note = '<b>分割法</b>：把三角形板看成许多平行于底边的细条，每个细条的质心在其中点，所有中点连成中线，所以质心在中线上；三条中线的交点即质心，它把每条中线分成 2∶1。<br><span class="muted">（拖动三个顶点验证）</span>';
        formula = `质心坐标 = 三个顶点坐标的平均：(${F(g[0], 0)}, ${F(g[1], 0)})；到底边的距离 = 高 / 3。`;
      } else if (cur === 'semi') {
        const R = val[0], ccx = cx, ccy = cy + 60;
        ctx.beginPath(); ctx.arc(ccx, ccy, R, Math.PI, 0, false); ctx.closePath(); ctx.fill(); ctx.stroke();
        const yc = ccy - 4 * R / (3 * Math.PI);
        U.line(ctx, ccx, ccy, ccx, yc, '#2f8a4c', 2); U.text(ctx, `4R/3π = ${F(4 * R / (3 * Math.PI), 1)} px ≈ 0.424R`, ccx + 40, (ccy + yc) / 2 + 4, { size: 12, col: '#2f8a4c', bold: true, align: 'left' });
        mark(ccx, yc, '质心'); U.dot(ctx, ccx, ccy, 3, '#333');
        note = '<b>积分法</b>：对半圆盘按质量元求加权平均，得到质心距直径边 <b>4R/(3π)</b>。高中只需记住结论或了解“可以用积分求”。';
        formula = 'y<sub>C</sub> = ∫y dm / ∫dm = 4R/(3π) ≈ 0.424R（半圆盘）。';
      } else if (cur === 'L') {
        const t = val[0], Wd = val[1], Ht = 260, x0 = cx - Wd / 2, y0 = cy + Ht / 2 - 20;
        // 竖直臂 x:[0,t], y:[0,Ht]；水平臂 x:[t,Wd], y:[0,t]
        const r1 = { x: 0, y: 0, w: t, h: Ht }, r2 = { x: t, y: 0, w: Wd - t, h: t };
        const R = r => ({ x: x0 + r.x, y: y0 - r.y - r.h, w: r.w, h: r.h });
        const A1 = r1.w * r1.h, A2 = r2.w * r2.h;
        const c1 = [r1.x + r1.w / 2, r1.y + r1.h / 2], c2 = [r2.x + r2.w / 2, r2.y + r2.h / 2];
        const gx = (A1 * c1[0] + A2 * c2[0]) / (A1 + A2), gy = (A1 * c1[1] + A2 * c2[1]) / (A1 + A2);
        [[r1, '#cfe0f3'], [r2, '#f7dcc0']].forEach(([r, col]) => { const q = R(r); ctx.fillStyle = col; ctx.fillRect(q.x, q.y, q.w, q.h); ctx.strokeStyle = '#55607a'; ctx.strokeRect(q.x, q.y, q.w, q.h); });
        const p1 = [x0 + c1[0], y0 - c1[1]], p2 = [x0 + c2[0], y0 - c2[1]], pg = [x0 + gx, y0 - gy];
        U.line(ctx, p1[0], p1[1], p2[0], p2[1], '#7b52b5', 1.5, [6, 4]);
        mark(p1[0], p1[1], '', '#2d5fa8'); mark(p2[0], p2[1], '', '#d0782b'); mark(pg[0], pg[1], '质心');
        U.text(ctx, `A₁=${A1}`, p1[0] - 14, p1[1], { size: 12, col: '#2d5fa8', bold: true, align: 'right' }); U.text(ctx, `A₂=${A2}`, p2[0], p2[1] + 22, { size: 12, col: '#d0782b', bold: true });
        note = '<b>分割法</b>：把 L 形板分成两个矩形，各自质心在几何中心；整体质心是两个“质点”（质量 ∝ 面积）的加权平均，落在两质心连线上，且 <b>A₁·r₁ = A₂·r₂</b>。';
        formula = `x<sub>C</sub> = (A₁x₁ + A₂x₂)/(A₁+A₂) = ${F(gx, 1)} px，y<sub>C</sub> = ${F(gy, 1)} px（以 L 形左下角为原点）。`;
      } else if (cur === 'hole') {
        const R = 150, r = val[0], d = Math.min(val[1], R - r), ccx = cx - 20, ccy = cy;
        ctx.beginPath(); ctx.arc(ccx, ccy, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fbfaf6'; ctx.beginPath(); ctx.arc(ccx + d, ccy, r, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#2d5fa8'; ctx.stroke();
        const xg = -(r * r * d) / (R * R - r * r);
        U.dot(ctx, ccx, ccy, 3, '#333'); mark(ccx + xg, ccy, '质心');
        U.line(ctx, ccx, ccy + R + 14, ccx + xg, ccy + R + 14, '#d0382b', 2); U.text(ctx, `${F(xg, 1)} px`, ccx + xg / 2, ccy + R + 30, { size: 12, col: '#d0382b', bold: true });
        note = '<b>割补法（负质量法）</b>：把挖去的小圆补回去，则完整圆盘的质心在圆心O。完整盘 = 带孔盘 + 补上的圆盘，补上的圆盘视为质量 +r²（面积比例），带孔盘的质心满足 (R²−r²)·x + r²·d = 0。';
        formula = `x<sub>C</sub> = −r²d/(R²−r²) = −${r}²×${F(d, 0)}/(${R}²−${r}²) = ${F(xg, 2)} px（偏向孔的反方向）。`;
      } else if (cur === 'arc') {
        const R = val[0], ccx = cx, ccy = cy + 80;
        ctx.strokeStyle = '#2d5fa8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(ccx, ccy, R, Math.PI, 0, false); ctx.stroke();
        const yc = ccy - 2 * R / Math.PI;
        U.line(ctx, ccx - R - 20, ccy, ccx + R + 20, ccy, '#9aa3b5', 1.2, [5, 4]); mark(ccx, yc, '质心（不在物体上！）');
        note = '<b>质心不一定在物体上</b>：质量分布决定质心位置。半圆形细线的质心落在圆心与弧顶之间的“空处”，距圆心 2R/π。';
        formula = `y<sub>C</sub> = 2R/π = ${F(2 * R / Math.PI, 1)} px ≈ 0.637R。`;
      } else {
        const R = val[0];
        ctx.strokeStyle = '#2d5fa8'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
        mark(cx, cy, '质心（圆心，在环的空处）');
        note = '<b>对称法</b>：圆环关于圆心对称，质心在圆心 —— 圆环上并没有物质。';
        formula = '质心在圆心，不在物体上。';
      }
      exp.innerHTML = `<p>${note}</p>`;
      infoBox.innerHTML = formula;
    }
    c.cv.addEventListener('pointerdown', e => {
      if (cur !== 'tri') return; const [x, y] = c.pos(e);
      let b = -1, bd = 1e9; tri.forEach((q, i) => { const d = Math.hypot(x - q[0], y - q[1]); if (d < bd && d < 24) { bd = d; b = i; } });
      if (b >= 0) { drag = b; c.cv.setPointerCapture(e.pointerId); }
    });
    c.cv.addEventListener('pointermove', e => { if (drag < 0) return; const [x, y] = c.pos(e); tri[drag] = [U.clamp(x, 20, 880), U.clamp(y, 20, 380)]; draw(); });
    c.cv.addEventListener('pointerup', () => { drag = -1; });
    redraws.shape = () => draw();
    pick('rect');
  })();

  /* ============ 3. 悬挂法 ============ */
  (function () {
    const p = panes.hang;
    p.innerHTML = '<div class="grid2 wide-left"><div class="card fig"></div><div class="card side0"></div></div>';
    const fig = p.querySelector('.fig'), side = p.querySelector('.side0');
    const c = U.canvas(fig, 900, 520), ctx = c.ctx;
    const poly = [[0, 55], [70, 5], [160, 22], [240, 0], [285, 70], [215, 125], [250, 190], [160, 215], [100, 160], [35, 185], [8, 110]];
    let A = 0, cx = 0, cy = 0;
    for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], f = a[0] * b[1] - b[0] * a[1]; A += f; cx += (a[0] + b[0]) * f; cy += (a[1] + b[1]) * f; }
    A /= 2; cx /= 6 * A; cy /= 6 * A;
    const centroid = [cx, cy];
    const anchor = [450, 245];
    const S = { p: [140, 105], T: [450, 250], phi: 0, w: 0, hung: false, lines: [], still: 0, recorded: true, showTrue: false };
    const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
    const toWorld = q => { const r = rot([q[0] - S.p[0], q[1] - S.p[1]], S.phi); return [S.T[0] + r[0], S.T[1] + r[1]]; };
    const toBody = w => { const r = rot([w[0] - S.T[0], w[1] - S.T[1]], -S.phi); return [r[0] + S.p[0], r[1] + S.p[1]]; };
    const inPoly = q => { let ins = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > q[1]) !== (yj > q[1]) && q[0] < (xj - xi) * (q[1] - yi) / (yj - yi) + xi) ins = !ins; } return ins; };
    const phiEq = () => { const r = [centroid[0] - S.p[0], centroid[1] - S.p[1]]; return Math.PI / 2 - Math.atan2(r[1], r[0]); };
    function intersect() {
      if (S.lines.length < 2) return null;
      const [a, b] = S.lines.slice(-2), d = a.d[0] * b.d[1] - a.d[1] * b.d[0];
      if (Math.abs(d) < 0.15) return null;
      const w = [b.p[0] - a.p[0], b.p[1] - a.p[1]], t = (w[0] * b.d[1] - w[1] * b.d[0]) / d;
      return [a.p[0] + a.d[0] * t, a.p[1] + a.d[1] * t];
    }
    function update(dt) {
      if (!S.hung) return;
      const eq = phiEq();
      let dd = ((S.phi - eq + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      const n = 4;
      for (let i = 0; i < n; i++) {
        const h = dt / n; dd = ((S.phi - eq + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
        S.w += (-30 * Math.sin(dd) - 2.4 * S.w) * h; S.phi += S.w * h;
      }
      S.T[0] += (anchor[0] - S.T[0]) * Math.min(1, dt * 5); S.T[1] += (anchor[1] - S.T[1]) * Math.min(1, dt * 5);
      dd = ((S.phi - eq + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      if (Math.abs(S.w) < 0.04 && Math.abs(dd) < 0.03) S.still += dt; else S.still = 0;
      if (S.still > 0.5 && !S.recorded) {
        const r = [centroid[0] - S.p[0], centroid[1] - S.p[1]], L = Math.hypot(r[0], r[1]) || 1;
        S.lines.push({ p: S.p.slice(), d: [r[0] / L, r[1] / L] }); S.recorded = true; status();
      }
    }
    function draw() {
      ctx.clearRect(0, 0, c.w, c.h); ctx.fillStyle = '#fbfaf6'; ctx.fillRect(0, 0, c.w, c.h);
      // 铅垂线
      if (S.hung) {
        U.line(ctx, S.T[0], S.T[1], S.T[0], c.h - 8, '#2d5fa8', 1.4, [7, 5]);
        U.dot(ctx, S.T[0], c.h - 14, 6, '#2d5fa8');
        U.text(ctx, '铅垂线', S.T[0] + 10, c.h - 24, { size: 12, col: '#2d5fa8', align: 'left' });
      }
      const wp = poly.map(toWorld);
      ctx.beginPath(); wp.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath();
      ctx.fillStyle = 'rgba(207,224,243,.95)'; ctx.fill(); ctx.strokeStyle = '#2d5fa8'; ctx.lineWidth = 2; ctx.stroke();
      // 板上已画的线（在板坐标内，裁剪到板内）
      ctx.save(); ctx.beginPath(); wp.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.clip();
      S.lines.forEach((l, i) => {
        const a = toWorld([l.p[0] - l.d[0] * 600, l.p[1] - l.d[1] * 600]), b = toWorld([l.p[0] + l.d[0] * 600, l.p[1] + l.d[1] * 600]);
        U.line(ctx, a[0], a[1], b[0], b[1], i % 2 ? '#d0782b' : '#7b52b5', 2);
      });
      ctx.restore();
      const g = intersect();
      if (g) { const q = toWorld(g); U.dot(ctx, q[0], q[1], 6, '#d0382b', '#fff'); U.text(ctx, '质心（两线交点）', q[0] + 10, q[1] - 8, { size: 13, col: '#d0382b', bold: true, align: 'left', halo: true }); }
      if (S.showTrue) { const q = toWorld(centroid); U.line(ctx, q[0] - 9, q[1], q[0] + 9, q[1], '#2f8a4c', 2); U.line(ctx, q[0], q[1] - 9, q[0], q[1] + 9, '#2f8a4c', 2); U.text(ctx, '理论质心', q[0] + 10, q[1] + 16, { size: 12, col: '#2f8a4c', bold: true, align: 'left', halo: true }); }
      if (S.hung) { const pw = toWorld(S.p); U.dot(ctx, pw[0], pw[1], 5, '#333', '#fff'); }
      if (!S.hung) U.text(ctx, '点击薄板上的任意一点，用针把它挂起来', 450, 500, { size: 14, col: '#6b7486' });
    }
    function status() {
      const n = S.lines.length;
      msg.innerHTML = n === 0 ? (S.hung ? '板正在摆动，静止后沿铅垂线在板上画线…' : '第 1 步：点击板上某点悬挂。')
        : n === 1 ? '已画出第 1 条线：质心在这条线上。<b>第 2 步：</b>点击板上另一个点（尽量离第一点远、方向不同）再次悬挂。'
          : `已画出 ${n} 条线：它们的交点就是质心 ✔。可继续悬挂第三个点来验证三线共点，或点击“显示理论质心”对比。`;
    }
    side.innerHTML = '<h3>悬挂法：测不规则薄板的质心</h3><p>薄板被悬挂后处于平衡时，<b>重力的作用线必过悬点</b>（二力平衡：拉力与重力共线），也就是质心一定在过悬点的铅垂线上。换一个悬点再做一次，两条线的交点就是质心。</p>';
    const msg = U.h('div', { class: 'readout' }); side.appendChild(msg);
    const row = U.h('div', { class: 'opts' }); side.appendChild(row);
    U.btn(row, '清除重来', () => { Object.assign(S, { hung: false, p: [140, 105], T: [450, 250], phi: 0, w: 0, lines: [], still: 0, recorded: true }); S.showTrue = false; chk.querySelector('input').checked = false; status(); }, 'ghost');
    const chk = U.check(row, '显示理论质心（积分计算）', false, v => { S.showTrue = v; });
    side.appendChild(U.h('p', { class: 'tip' }, '为什么：悬点处的拉力 T 与重力 mg 要合力矩为零 ⟹ 二者在同一直线上 ⟹ 质心（重力的等效作用点）在悬点正下方。'));
    c.cv.addEventListener('pointerdown', e => {
      const w = c.pos(e), q = toBody(w);
      if (!inPoly(q)) return;
      S.p = q; S.T = w; S.hung = true; S.recorded = false; S.still = 0; S.w += 0.8; status();
    });
    U.loop(c, dt => { update(dt); draw(); });
    redraws.hang = () => { draw(); };
    status();
  })();

  /* ============ 4. 非均匀杆 ============ */
  (function () {
    const p = panes.rod;
    p.innerHTML = '<div class="grid2 wide-left"><div class="card fig"></div><div class="card side0"></div></div>';
    const fig = p.querySelector('.fig'), side = p.querySelector('.side0');
    const c = U.canvas(fig, 900, 400), ctx = c.ctx;
    const infoBox = U.h('div', { class: 'readout' }); fig.appendChild(infoBox);
    const L = 1; let k = 0.8, xp = 0.5, th = 0, dragging = false;
    const x0 = 90, wpx = 720, yr = 190, N = 90;
    const dens = s => 1 + k * s;
    const xc = () => (3 + 2 * k) / (3 * (2 + k));
    function draw() {
      ctx.clearRect(0, 0, c.w, c.h); ctx.fillStyle = '#fbfaf6'; ctx.fillRect(0, 0, c.w, c.h);
      // 密度曲线
      const gy = 372, gh = 70;
      U.line(ctx, x0, gy, x0 + wpx, gy, '#9a937e', 1);
      ctx.beginPath(); ctx.moveTo(x0, gy);
      for (let i = 0; i <= 60; i++) { const s = i / 60; ctx.lineTo(x0 + s * wpx, gy - dens(s) / 2 * gh * 0.9); }
      ctx.lineTo(x0 + wpx, gy); ctx.closePath(); ctx.fillStyle = 'rgba(45,95,168,.18)'; ctx.fill();
      ctx.beginPath(); for (let i = 0; i <= 60; i++) { const s = i / 60, y = gy - dens(s) / 2 * gh * 0.9; i ? ctx.lineTo(x0 + s * wpx, y) : ctx.moveTo(x0 + s * wpx, y); } ctx.strokeStyle = '#2d5fa8'; ctx.lineWidth = 2; ctx.stroke();
      U.text(ctx, '线密度 λ(x) = λ₀(1 + k·x/L)', x0 + 6, gy - gh - 2, { size: 12, col: '#2d5fa8', align: 'left' });
      // 杆（绕支点旋转）
      const px = x0 + xp * wpx;
      ctx.save(); ctx.translate(px, yr); ctx.rotate(th); ctx.translate(-px, -yr);
      const bw = wpx / N;
      for (let i = 0; i < N; i++) {
        const s = (i + 0.5) / N, dmin = Math.min(dens(0), dens(1)), dmax = Math.max(dens(0), dens(1));
        const tt = dmax - dmin < 1e-6 ? 0.5 : (dens(s) - dmin) / (dmax - dmin);
        const g = Math.round(215 - 140 * tt);
        ctx.fillStyle = `rgb(${g},${Math.round(g * 0.82)},${Math.round(g * 0.6)})`;
        ctx.fillRect(x0 + i * bw, yr - 14, bw + 0.6, 28);
      }
      ctx.strokeStyle = '#4a3b27'; ctx.lineWidth = 1.5; ctx.strokeRect(x0, yr - 14, wpx, 28);
      const cxp = x0 + xc() * wpx;
      U.line(ctx, cxp, yr - 24, cxp, yr + 36, '#d0382b', 2, [4, 3]); U.dot(ctx, cxp, yr, 6, '#d0382b', '#fff');
      U.arrow(ctx, cxp, yr + 6, cxp, yr + 88, '#d0382b', 3, 11); U.text(ctx, '重力（作用在质心）', cxp + 8, yr + 100, { size: 12, col: '#d0382b', bold: true, align: 'left', halo: true });
      ctx.restore();
      // 支点
      ctx.fillStyle = '#6b7486'; ctx.beginPath(); ctx.moveTo(px, yr + 16); ctx.lineTo(px - 22, yr + 68); ctx.lineTo(px + 22, yr + 68); ctx.closePath(); ctx.fill();
      U.text(ctx, '支点（可拖动）', px, yr + 86, { size: 12, col: '#6b7486', bold: true });
      U.text(ctx, '密度大（深）', x0 + (k > 0 ? wpx : 0) + (k > 0 ? -4 : 4), yr - 28, { size: 11, col: '#6a5230', align: k > 0 ? 'right' : 'left' });
      // 力矩计算
      const torque = (() => { let tl = 0, tr = 0; const n = 400; for (let i = 0; i < n; i++) { const s = (i + 0.5) / n, m = dens(s) / n, d = s - xp; if (d < 0) tl += m * -d; else tr += m * d; } return [tl, tr]; })();
      const bal = Math.abs(xc() - xp) < 0.012;
      infoBox.innerHTML = `质心 x<sub>C</sub> = ∫xλdx / ∫λdx = <b>${F(xc(), 3)}L</b>　　支点 x<sub>p</sub> = ${F(xp, 3)}L<br>支点左侧重力矩 ${F(torque[0], 3)}　右侧重力矩 ${F(torque[1], 3)}　→ ${bal ? '<span class="ok">基本平衡：支点在质心上 ✔</span>' : (torque[1] > torque[0] ? '右端下沉' : '左端下沉')}`;
    }
    function step(dt) {
      const target = U.clamp((xc() - xp) * 4, -0.32, 0.32);
      th += (target - th) * Math.min(1, dt * 6); draw();
    }
    side.innerHTML = '<h3>密度不均匀的杆</h3><p>密度不均匀时，几何中心不再是质心。把杆分成许多小段，每段当作质点，再做加权平均：<b>x<sub>C</sub> = Σm<sub>i</sub>x<sub>i</sub> / Σm<sub>i</sub></b>（段无限小时就是积分）。</p><p>拖动三角支点：只有支点恰好在质心下方时，杆才能水平平衡。</p>';
    U.slider(side, { label: '密度梯度 k', min: -0.9, max: 0.9, step: 0.05, value: k, fmt: v => F(v, 2), onInput: v => { k = v; } });
    side.appendChild(U.h('p', { class: 'tip' }, 'k>0：右端密度更大，质心右移；k<0 左移；k=0 为均匀杆，质心在中点。<br>线密度 λ = λ₀(1+kx/L) 时，x<sub>C</sub> = (3+2k)L / [3(2+k)]。'));
    const press = e => { const [mx] = c.pos(e); xp = U.clamp((mx - x0) / wpx, 0.02, 0.98); dragging = true; c.cv.setPointerCapture(e.pointerId); };
    c.cv.addEventListener('pointerdown', press);
    c.cv.addEventListener('pointermove', e => { if (dragging) { const [mx] = c.pos(e); xp = U.clamp((mx - x0) / wpx, 0.02, 0.98); } });
    c.cv.addEventListener('pointerup', () => { dragging = false; });
    U.loop(c, step);
    redraws.rod = draw;
  })();

  show('pts');
})();
