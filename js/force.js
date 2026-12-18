/* 质心是力的作用点：重力的等效作用点；任意作用点的力使质心加速度都是 F/M */
(function () {
  'use strict';
  const host = U.$('#forceHost');
  host.innerHTML = '<div class="typebar" id="fcBar"></div><div id="fcBody"></div>';
  const bar = U.$('#fcBar'), body = U.$('#fcBody'), F = U.fmt;
  const tabs = {}, panes = {}, redraws = {};
  [['grav', '重力：分散的力 → 作用于质心的合力'], ['push', '外力作用点：质心加速度与作用点无关']].forEach(([k, t], i) => {
    const b = U.h('button', null, `<span class="no">${i + 1}</span>${t}`); b.onclick = () => show(k); bar.appendChild(b); tabs[k] = b;
    const p = U.h('div', { class: 'pane' }); body.appendChild(p); panes[k] = p;
  });
  function show(k) { for (const x in panes) { panes[x].style.display = x === k ? '' : 'none'; tabs[x].classList.toggle('on', x === k); } redraws[k] && redraws[k](); }

  /* ============ A. 重力的等效作用点 ============ */
  (function () {
    const p = panes.grav;
    p.innerHTML = '<div class="grid2 wide-left"><div class="card fig"></div><div class="card side0"></div></div>';
    const fig = p.querySelector('.fig'), side = p.querySelector('.side0');
    const c = U.canvas(fig, 900, 400), ctx = c.ctx;
    const infoBox = U.h('div', { class: 'readout' }); fig.appendChild(infoBox);
    const parts = [{ x: 0.5, m: 1 }, { x: 1.6, m: 3 }, { x: 2.5, m: 1 }, { x: 3.7, m: 2 }, { x: 5.0, m: 4 }, { x: 6.2, m: 1 }, { x: 7.2, m: 2 }];
    const g = 10, x0 = 80, sc = 90, yb = 170;
    let blend = 0, xp = 4.0, th = 0, drag = -1, dragPivot = false;
    const comX = () => parts.reduce((s, q) => s + q.m * q.x, 0) / parts.reduce((s, q) => s + q.m, 0);
    function draw() {
      ctx.clearRect(0, 0, c.w, c.h); ctx.fillStyle = '#fbfaf6'; ctx.fillRect(0, 0, c.w, c.h);
      const M = parts.reduce((s, q) => s + q.m, 0), xc = comX(), px = x0 + xp * sc;
      ctx.save(); ctx.translate(px, yb); ctx.rotate(th); ctx.translate(-px, -yb);
      // 杆
      ctx.fillStyle = '#d9cdb2'; ctx.fillRect(x0 - 10, yb - 7, 8.0 * sc + 20, 14); ctx.strokeStyle = '#8a7f66'; ctx.lineWidth = 1.5; ctx.strokeRect(x0 - 10, yb - 7, 8.0 * sc + 20, 14);
      // 质点 + 箭头
      parts.forEach(q => {
        const x = x0 + q.x * sc;
        U.dot(ctx, x, yb, 6 + 3 * Math.sqrt(q.m), '#6a7aa3', '#fff'); U.text(ctx, q.m + 'kg', x, yb - 10 - 3 * Math.sqrt(q.m), { size: 11, col: '#445', bold: true });
        const len = q.m * 12, ax = U.lerp(x, x0 + xc * sc, blend);
        const stackBase = 0; // 合并时从同一点出发，叠加长度以体现合力
        U.arrow(ctx, ax, yb + 12, ax, yb + 12 + len * (1 - blend) + 0.001, 'rgba(208,56,43,' + (0.85 - 0.6 * blend) + ')', 2.2, 8);
      });
      // 合力箭头
      if (blend > 0.02) {
        const x = x0 + xc * sc;
        U.arrow(ctx, x, yb + 12, x, yb + 12 + M * 12 * blend, 'rgba(208,56,43,' + (0.3 + 0.7 * blend) + ')', 2 + 4 * blend, 13);
        U.dot(ctx, x, yb, 5, '#d0382b', '#fff');
        U.text(ctx, `合力 Mg = ${M * g} N，作用点 = 质心`, x + 12, yb + 12 + M * 12 * blend + 14, { size: 13, col: '#d0382b', bold: true, align: 'left', halo: true });
      }
      ctx.restore();
      // 支点
      ctx.fillStyle = '#6b7486'; ctx.beginPath(); ctx.moveTo(px, yb + 8); ctx.lineTo(px - 18, yb + 56); ctx.lineTo(px + 18, yb + 56); ctx.closePath(); ctx.fill();
      U.text(ctx, '支点（可拖）', px, yb + 74, { size: 12, col: '#6b7486', bold: true });
      // 力矩
      const tauSum = parts.reduce((s, q) => s + q.m * g * (q.x - xp), 0), tauRes = M * g * (xc - xp);
      infoBox.innerHTML = `对支点的力矩（顺时针为正）：分散的各重力 Σm<sub>i</sub>g(x<sub>i</sub>−x<sub>p</sub>) = <b>${F(tauSum, 1)}</b> N·单位　　作用于质心的合力 Mg(x<sub>C</sub>−x<sub>p</sub>) = <b>${F(tauRes, 1)}</b>　（两者相等）<br>质心 x<sub>C</sub> = ${F(xc, 3)}　支点 x<sub>p</sub> = ${F(xp, 3)}${Math.abs(xc - xp) < 0.05 ? '　<span class="ok">支点在质心 → 平衡</span>' : ''}`;
    }
    side.innerHTML = '<h3>质心是重力的等效作用点</h3><p>物体每个质点都受重力 m<sub>i</sub>g。这些平行力的合力大小为 Mg，<b>作用点恰好在质心</b>：效果（对任何支点的力矩，以及对运动的影响）与“所有重力集中作用在质心”完全等效。</p>';
    U.slider(side, { label: '分散 → 合成', min: 0, max: 1, step: 0.01, value: 0, fmt: v => v < 0.02 ? '分散' : v > 0.98 ? '合力' : Math.round(v * 100) + '%', onInput: v => { blend = v; } });
    side.appendChild(U.h('p', null, '可以拖动每个质点（改变质量分布）和支点。'));
    side.appendChild(U.h('p', { class: 'tip' }, '高中范围内重力加速度处处相同，质心与“重心”位置重合；若 g 随位置变化（巨大物体），重心与质心会略有不同。<br>质心还有一层更重要的意义：<b>无论各部分之间的内力如何，系统受到的合外力都等效作用在质心上，使质心获得 a = F合/M。</b>下一个演示展示这一点。'));
    function pt(e) { const [mx, my] = c.pos(e); return [mx, my]; }
    c.cv.addEventListener('pointerdown', e => {
      const [mx, my] = pt(e); c.cv.setPointerCapture(e.pointerId);
      drag = -1; dragPivot = false;
      if (my > yb + 20 && Math.abs(mx - (x0 + xp * sc)) < 40) { dragPivot = true; return; }
      parts.forEach((q, i) => { if (Math.abs(mx - (x0 + q.x * sc)) < 16 && Math.abs(my - yb) < 26) drag = i; });
      if (drag < 0 && Math.abs(my - yb) < 60) dragPivot = true;
    });
    c.cv.addEventListener('pointermove', e => {
      const [mx] = pt(e);
      if (drag >= 0) parts[drag].x = U.clamp((mx - x0) / sc, 0, 8);
      else if (dragPivot) xp = U.clamp((mx - x0) / sc, 0.1, 7.9);
    });
    c.cv.addEventListener('pointerup', () => { drag = -1; dragPivot = false; });
    U.loop(c, dt => {
      const xc = comX(), tgt = U.clamp((xc - xp) * 0.35, -0.3, 0.3);
      th += (tgt - th) * Math.min(1, dt * 6); draw();
    });
    redraws.grav = draw;
  })();

  /* ============ B. 作用点与质心加速度 ============ */
  (function () {
    const p = panes.push;
    p.innerHTML = '<div class="grid2 wide-left"><div class="card fig"></div><div class="card side0"></div></div>';
    const fig = p.querySelector('.fig'), side = p.querySelector('.side0');
    const c = U.canvas(fig, 900, 420), ctx = c.ctx;
    const play = U.player(fig, { T: 4 });
    const infoBox = U.h('div', { class: 'readout' }); fig.appendChild(infoBox);
    const Q = { e: 1.0, F: 8, qx: 1.5, qy: 0, tau: 1.2 };     // e: 重块位置；qx,qy：作用点（相对几何中心，m）
    const sc = 78, W0 = [450, 392];                             // 世界原点在屏幕上的位置（y 向上）
    const TT = 4, dt = 0.01;
    let parts, M, comOff, I, frames = [];
    function setupBody() {
      parts = [];
      for (let i = 0; i < 9; i++) parts.push({ x: -2 + i * 0.5, y: 0, m: 1 });
      parts.push({ x: Q.e, y: 0, m: 4 });
      M = parts.reduce((s, q) => s + q.m, 0);
      comOff = parts.reduce((s, q) => s + q.m * q.x, 0) / M;         // COM 相对几何中心
      parts.forEach(q => { q.x -= comOff; });                         // 改为相对质心坐标
      I = parts.reduce((s, q) => s + q.m * (q.x * q.x + q.y * q.y), 0);
    }
    function simulate() {
      setupBody();
      const q = [Q.qx - comOff, Q.qy];                                // 作用点（相对质心）
      let x = 0, y = 0.8, vx = 0, vy = 0, th = 0, w = 0; frames = [];
      for (let t = 0; t <= TT + 1e-9; t += dt) {
        frames.push({ x, y, th, w, t });
        const on = t < Q.tau, Fy = on ? Q.F : 0;
        const qw = [q[0] * Math.cos(th) - q[1] * Math.sin(th), q[0] * Math.sin(th) + q[1] * Math.cos(th)];
        const tz = qw[0] * Fy;                                        // 力沿 +y：τ = x·Fy
        w += tz / I * dt; th += w * dt; vy += Fy / M * dt; y += vy * dt; x += vx * dt;
      }
    }
    const S = (X, Y) => [W0[0] + X * sc, W0[1] - Y * sc];
    function draw() {
      ctx.clearRect(0, 0, c.w, c.h); ctx.fillStyle = '#fbfaf6'; ctx.fillRect(0, 0, c.w, c.h);
      const fi = Math.min(frames.length - 1, Math.round(play.u * TT / dt)), f = frames[fi];
      // 网格（光滑水平桌面俯视）
      for (let gx = -5; gx <= 5; gx++) { const [a] = S(gx, 0); U.line(ctx, a, 0, a, c.h, '#efebe0', 1); }
      for (let gy = 0; gy <= 5; gy++) { const [, b] = S(0, gy); U.line(ctx, 0, b, c.w, b, '#efebe0', 1); U.text(ctx, gy + ' m', 14, b - 3, { size: 10, col: '#aaa', align: 'left' }); }
      // 轨迹
      ctx.beginPath(); frames.slice(0, fi + 1).forEach((q, i) => { const [a, b] = S(q.x, q.y); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.strokeStyle = '#d0382b'; ctx.lineWidth = 2; ctx.stroke();
      const qloc = [Q.qx - comOff, Q.qy];
      ctx.beginPath(); frames.slice(0, fi + 1).forEach((q, i) => { const px = qloc[0] * Math.cos(q.th) - qloc[1] * Math.sin(q.th), py = qloc[0] * Math.sin(q.th) + qloc[1] * Math.cos(q.th); const [a, b] = S(q.x + px, q.y + py); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); });
      ctx.strokeStyle = 'rgba(45,95,168,.6)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
      // 幽灵：不旋转的物体（质心与真实一致）
      const body = (x, y, th, ghost) => {
        const [cx, cy] = S(x, y);
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(-th);
        const bx = -2.1 - comOff, by = -0.16, bw = 4.2, bh = 0.32;
        ctx.beginPath(); ctx.rect(bx * sc, -(by + bh) * sc, bw * sc, bh * sc);
        if (ghost) { ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(80,80,80,.45)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]); }
        else { ctx.fillStyle = '#d9cdb2'; ctx.fill(); ctx.strokeStyle = '#8a7f66'; ctx.lineWidth = 2; ctx.stroke(); }
        if (!ghost) {
          parts.forEach(q => { const rr = q.m > 1 ? 11 : 4; U.dot(ctx, q.x * sc, -q.y * sc, rr, q.m > 1 ? '#6a7aa3' : '#a8a08c', '#fff'); });
          U.dot(ctx, 0, 0, 5, '#d0382b', '#fff');
        } else U.dot(ctx, 0, 0, 3, 'rgba(208,56,43,.7)');
        ctx.restore();
      };
      body(f.x, f.y, 0, true);
      body(f.x, f.y, f.th, false);
      // 作用点与力
      const px = qloc[0] * Math.cos(f.th) - qloc[1] * Math.sin(f.th), py = qloc[0] * Math.sin(f.th) + qloc[1] * Math.cos(f.th);
      const [qx, qy] = S(f.x + px, f.y + py);
      U.dot(ctx, qx, qy, 6, '#2d5fa8', '#fff');
      if (f.t < Q.tau) U.arrow(ctx, qx, qy, qx, qy - Q.F * 7.5, '#2d5fa8', 4, 13);
      const [cx, cy] = S(f.x, f.y);
      U.text(ctx, '质心 C', cx + 10, cy + 22, { size: 12, col: '#d0382b', bold: true, align: 'left', halo: true });
      U.text(ctx, f.t < Q.tau ? `外力 F = ${Q.F} N 作用中…` : `外力已撤去（t=${F(Q.tau, 1)} s 后）：质心匀速，物体匀角速转动`, 14, 22, { size: 13, col: f.t < Q.tau ? '#2d5fa8' : '#6b7486', bold: true, align: 'left' });
      const tauZ = (Q.qx - comOff) * Q.F, alpha = tauZ / I;
      const vy = (frames[Math.min(frames.length - 1, fi + 1)].y - f.y) / dt;
      infoBox.innerHTML = `质心加速度 a<sub>C</sub> = F/M = ${Q.F}/${M} = <b>${F(Q.F / M, 3)}</b> m/s²　<span class="muted">(与作用点无关)</span>　当前质心速度 v<sub>C</sub> = ${F(vy, 2)} m/s<br>作用点到质心的横向距离 d = ${F(Math.abs(Q.qx - comOff), 2)} m　力矩 τ = F·d = ${F(Math.abs(tauZ), 2)} N·m　角加速度 α = τ/I<sub>C</sub> = <b>${F(Math.abs(alpha), 3)}</b> rad/s²（I<sub>C</sub> = ${F(I, 1)} kg·m²）　当前转角 ${F(f.th * 180 / Math.PI, 0)}°`;
    }
    side.innerHTML = '<h3>外力作用点与质心运动</h3><p>光滑水平桌面（俯视图），一根带重块的不均匀杆。用<b>同样大小、同样方向</b>的外力 F 推杆 1.2 s，只改变<b>作用点</b>（点击杆上任意位置）。观察：杆是否转动不同，但<b>红色质心的运动完全一样</b>。</p>';
    U.slider(side, { label: '推力 F', min: 4, max: 12, step: 1, value: Q.F, unit: 'N', onInput: v => { Q.F = v; reset(); } });
    U.slider(side, { label: '重块位置', min: -2, max: 2, step: 0.5, value: Q.e, fmt: v => F(v, 1) + ' m', onInput: v => { Q.e = v; reset(); } });
    const row = U.h('div', { class: 'opts' }); side.appendChild(row);
    U.btn(row, '作用点放到质心', () => { Q.qx = comOff; Q.qy = 0; reset(); });
    U.btn(row, '作用点放到杆端', () => { Q.qx = 2; Q.qy = 0; reset(); }, 'ghost');
    side.appendChild(U.h('p', { class: 'mt' }, '<b>质心运动定理</b>：Σ F<sub>外</sub> = M·a<sub>C</sub>。<br>① 外力的作用点只影响<b>转动</b>（力矩 τ = F·d），不影响质心怎样运动；<br>② 把整个物体看成“质量集中在质心的质点”，外力都作用在这个质点上，就能求质心的运动。'));
    side.appendChild(U.h('p', { class: 'tip' }, '虚线框是同一时刻“只平动不转动”的物体，其质心与真实物体质心重合 —— 质心走的路线就是质点在合外力作用下走的路线。'));
    c.cv.addEventListener('pointerdown', e => {
      const [mx, my] = c.pos(e); const f = frames[Math.min(frames.length - 1, Math.round(play.u * TT / dt))];
      const [cx, cy] = S(f.x, f.y);
      const dxs = (mx - cx) / sc, dys = -(my - cy) / sc;
      const lx = dxs * Math.cos(f.th) + dys * Math.sin(f.th), ly = -dxs * Math.sin(f.th) + dys * Math.cos(f.th);   // 转回物体系（相对质心）
      const gx = lx + comOff;
      if (Math.abs(gx) <= 2.2 && Math.abs(ly) <= 0.5) { Q.qx = U.clamp(gx, -2, 2); Q.qy = 0; reset(); }
    });
    function reset() { simulate(); play.set(0); play.playing = false; draw(); setTimeout(() => play.restart(), 30); }
    play.onChange = draw;
    U.loop(c, dt2 => play.tick(dt2));
    simulate(); draw();
    redraws.push = () => draw();
  })();

  show('grav');
})();
