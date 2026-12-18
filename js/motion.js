/* 质心运动：内力不改变质心运动；外力决定质心加速度 */
(function () {
  'use strict';
  const host = U.$('#motionHost');
  host.innerHTML = '<div class="grid2 wide-left"><div class="card fig" id="mtFig"></div><div class="card" id="mtSide"></div></div>';
  const fig = U.$('#mtFig'), side = U.$('#mtSide'), F = U.fmt;
  const c = U.canvas(fig, 900, 420), ctx = c.ctx;
  const TT = 5, DT = 1 / 120;
  const play = U.player(fig, { T: TT });
  const infoBox = U.h('div', { class: 'readout' }); fig.appendChild(infoBox);

  const O = { inner: 'spring', ext: 'none', vx: 0, vy: 0, follow: false };
  const masses = [1, 2, 3], cols = ['#2d5fa8', '#d0782b', '#2f8a4c'];
  let fr = [];   // 帧：{p:[[x,y]*3], t}
  const G = 3;   // 演示用重力加速度 m/s²
  const FEXT = 6; // 恒力（作用在质点 1 上）

  function simulate() {
    const M = 6;
    // 初始位置：三角形
    let pos = O.inner === 'spring' ? [[0, 0], [2.2, 0.2], [0.9, 1.9]] : [[0.1, 0], [0.4, 0.05], [0.2, 0.3]];
    // 相对质心的“内部”初速（总动量为零）
    let base = O.inner === 'spring' ? [[-0.9, 1.4], [0.9, -0.2], [-0.2, -0.8]] : [[-4.2, -1.4], [1.3, 3.2], [1.0, -0.6]];
    const bc = base.reduce((s, v, i) => [s[0] + masses[i] * v[0] / M, s[1] + masses[i] * v[1] / M], [0, 0]);
    base = base.map(v => [v[0] - bc[0], v[1] - bc[1]]);
    let vel = base.map(v => [v[0] + O.vx, v[1] + O.vy]);
    const rest = [[0, 1], [1, 2], [0, 2]].map(([a, b]) => Math.hypot(pos[a][0] - pos[b][0], pos[a][1] - pos[b][1]));
    const k = 24;
    fr = [];
    const accel = () => {
      const a = pos.map(() => [0, 0]);
      if (O.inner === 'spring') [[0, 1], [1, 2], [0, 2]].forEach(([i, j], n) => {
        const dx = pos[j][0] - pos[i][0], dy = pos[j][1] - pos[i][1], d = Math.hypot(dx, dy) || 1e-9, f = k * (d - rest[n]);
        a[i][0] += f * dx / d / masses[i]; a[i][1] += f * dy / d / masses[i]; a[j][0] -= f * dx / d / masses[j]; a[j][1] -= f * dy / d / masses[j];
      });
      if (O.ext === 'gravity') a.forEach(q => { q[1] -= G; });
      if (O.ext === 'force') a[0][0] += FEXT / masses[0];
      return a;
    };
    let a = accel();
    for (let t = 0; t <= TT + 1e-9; t += DT) {
      fr.push({ p: pos.map(q => q.slice()), t });
      for (let i = 0; i < 3; i++) { pos[i][0] += vel[i][0] * DT + 0.5 * a[i][0] * DT * DT; pos[i][1] += vel[i][1] * DT + 0.5 * a[i][1] * DT * DT; }
      const a2 = accel();
      for (let i = 0; i < 3; i++) { vel[i][0] += 0.5 * (a[i][0] + a2[i][0]) * DT; vel[i][1] += 0.5 * (a[i][1] + a2[i][1]) * DT; }
      a = a2;
    }
    fr.forEach(f => { f.c = [0, 1].map(d => f.p.reduce((s, q, i) => s + masses[i] * q[d], 0) / M); });
    // 视图：按整个运动范围自适应
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    fr.forEach(f => {
      const off = O.follow ? f.c : [0, 0];
      f.p.concat([f.c]).forEach(q => { x0 = Math.min(x0, q[0] - off[0]); x1 = Math.max(x1, q[0] - off[0]); y0 = Math.min(y0, q[1] - off[1]); y1 = Math.max(y1, q[1] - off[1]); });
    });
    const pad = 1.2; x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
    const s = Math.min(60, (c.w - 60) / (x1 - x0), (c.h - 90) / (y1 - y0));
    view = { s, ox: (c.w - s * (x1 - x0)) / 2 - s * x0, oy: (c.h - 40 + (c.h - 40 - 30 - s * (y1 - y0))) / 2 - 0 };
    view.oy = 30 + (c.h - 70 - s * (y1 - y0)) / 2 + s * y1;
  }
  let view = { s: 40, ox: 100, oy: 300 };

  function draw() {
    ctx.clearRect(0, 0, c.w, c.h); ctx.fillStyle = '#fbfaf6'; ctx.fillRect(0, 0, c.w, c.h);
    const i = Math.min(fr.length - 1, Math.round(play.u * TT / DT)), f = fr[i];
    const off = O.follow ? f.c : [0, 0];
    const S = q => [view.ox + (q[0] - off[0]) * view.s, view.oy - (q[1] - off[1]) * view.s];
    // 网格
    const gs = view.s >= 30 ? 1 : 2;
    for (let gx = Math.floor(-view.ox / view.s + off[0] - 1); gx < (c.w - view.ox) / view.s + off[0] + 1; gx += 1) { if (gx % gs) continue; const [a] = S([gx, 0]); U.line(ctx, a, 0, a, c.h, '#efebe0', 1); }
    for (let gy = Math.floor((view.oy - c.h) / view.s + off[1] - 1); gy < view.oy / view.s + off[1] + 1; gy += 1) { if (gy % gs) continue; const [, b] = S([0, gy]); U.line(ctx, 0, b, c.w, b, '#efebe0', 1); }
    // 轨迹
    const trail = (idx, col, w, dash) => {
      ctx.beginPath(); for (let n = 0; n <= i; n += 3) { const q = idx < 0 ? fr[n].c : fr[n].p[idx]; const sq = S([q[0] + 0, q[1] + 0]); const o2 = O.follow ? [fr[n].c[0] - f.c[0], fr[n].c[1] - f.c[1]] : [0, 0]; const pt = [view.ox + (q[0] - (O.follow ? fr[n].c[0] : 0)) * view.s, view.oy - (q[1] - (O.follow ? fr[n].c[1] : 0)) * view.s]; n ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1]); }
      ctx.strokeStyle = col; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]);
    };
    [0, 1, 2].forEach(k => trail(k, cols[k] + '88', 1.4, [3, 3]));
    trail(-1, '#d0382b', 3);
    // 弹簧 / 连线
    if (O.inner === 'spring') [[0, 1], [1, 2], [0, 2]].forEach(([a, b]) => { const A = S(f.p[a]), B = S(f.p[b]); U.line(ctx, A[0], A[1], B[0], B[1], 'rgba(120,120,140,.55)', 2); });
    f.p.forEach((q, k) => { const [x, y] = S(q); U.dot(ctx, x, y, 7 + 4 * Math.sqrt(masses[k]), cols[k], '#fff'); U.text(ctx, masses[k] + 'kg', x, y + 4, { size: 11, col: '#fff', bold: true }); });
    // 外力箭头
    if (O.ext === 'force') { const [x, y] = S(f.p[0]); U.arrow(ctx, x - 7 - 40, y, x - 9, y, '#222', 3.5, 12); U.text(ctx, `F = ${FEXT} N`, x - 50, y - 12, { size: 12, col: '#222', bold: true }); }
    if (O.ext === 'gravity') f.p.forEach((q, k) => { const [x, y] = S(q); U.arrow(ctx, x, y + 14 + 4 * Math.sqrt(masses[k]), x, y + 14 + 4 * Math.sqrt(masses[k]) + masses[k] * 8, '#222', 2, 8); });
    // 质心
    const [cx, cy] = S(f.c); U.line(ctx, cx - 11, cy, cx + 11, cy, '#d0382b', 2.5); U.line(ctx, cx, cy - 11, cx, cy + 11, '#d0382b', 2.5); U.dot(ctx, cx, cy, 5, '#d0382b', '#fff');
    U.text(ctx, '质心 C', cx + 12, cy - 10, { size: 13, col: '#d0382b', bold: true, align: 'left', halo: true });
    // 读数
    const j = Math.min(fr.length - 1, i + 6), j0 = Math.max(0, i - 6), vcx = (fr[j].c[0] - fr[j0].c[0]) / ((j - j0) * DT || 1), vcy = (fr[j].c[1] - fr[j0].c[1]) / ((j - j0) * DT || 1);
    const Fx = O.ext === 'force' ? FEXT : 0, Fy = O.ext === 'gravity' ? -G * 6 : 0;
    const exp = O.ext === 'none' ? '合外力 = 0 → 质心' + (O.vx === 0 && O.vy === 0 ? '保持静止' : '做匀速直线运动') : O.ext === 'gravity' ? 'ΣF = Mg（向下）→ 质心做抛体运动（加速度 g）' : `ΣF = ${FEXT} N（只作用在 1 号球上）→ 质心加速度 a<sub>C</sub> = ${FEXT}/6 = ${F(FEXT / 6, 2)} m/s²`;
    infoBox.innerHTML = `t = ${F(f.t, 2)} s　质心速度 v<sub>C</sub> = (${F(vcx, 2)}, ${F(vcy, 2)}) m/s　　总动量 p = M·v<sub>C</sub> = (${F(6 * vcx, 1)}, ${F(6 * vcy, 1)}) kg·m/s<br>${exp}。各质点的运动很复杂，但<b>质心</b>只由外力决定。`;
  }
  side.innerHTML = '<h3>内力不改变质心的运动状态</h3><p>三个质点（1、2、3 kg）组成系统，内部有弹簧弹力或爆炸力（内力，成对出现，Σ内力 = 0）。红线是质心的轨迹，虚线是各质点轨迹。</p>';
  const mk = (title, items, key) => {
    side.appendChild(U.h('div', { class: 'cap' }, title));
    return U.seg(side, items, O[key], k => { O[key] = k; reset(); });
  };
  mk('内力类型', [['spring', '弹簧相连（振动+转动）'], ['boom', '爆炸（碎片飞散）']], 'inner');
  mk('外力', [['none', '无外力'], ['gravity', '重力'], ['force', '恒力 F（仅推 1 号）']], 'ext');
  U.slider(side, { label: '初速 v₀ₓ', min: -2, max: 2, step: 0.5, value: 0, unit: 'm/s', onInput: v => { O.vx = v; reset(); } });
  U.slider(side, { label: '初速 v₀ᵧ', min: -2, max: 2, step: 0.5, value: 0, unit: 'm/s', onInput: v => { O.vy = v; reset(); } });
  U.check(side, '随质心运动的视角（质心参考系）', false, v => { O.follow = v; reset(); });
  const q = U.h('div', { class: 'cap' }, '快速场景'); side.appendChild(q);
  const row = U.h('div', { class: 'opts' }); side.appendChild(row);
  const preset = (txt, o, sl) => U.btn(row, txt, () => { Object.assign(O, o); sync(); reset(); }, 'ghost');
  const sliders = side.querySelectorAll('input[type=range]');
  function sync() { /* 刷新滑块与分段按钮显示 */
    const segs = side.querySelectorAll('.seg');
    [['inner', ['spring', 'boom']], ['ext', ['none', 'gravity', 'force']]].forEach(([k, arr], n) => segs[n].querySelectorAll('button').forEach((b, m) => b.classList.toggle('on', arr[m] === O[k])));
    const rs = side.querySelectorAll('label.sl input'); rs[0].value = O.vx; rs[1].value = O.vy; rs.forEach(r => r.dispatchEvent(new Event('input')));
  }
  preset('① 静止系统，内部爆炸', { inner: 'boom', ext: 'none', vx: 0, vy: 0, follow: false });
  preset('② 匀速漂移的系统', { inner: 'spring', ext: 'none', vx: 1.5, vy: 0.5, follow: false });
  preset('③ 炮弹在空中爆炸', { inner: 'boom', ext: 'gravity', vx: 1.5, vy: 2, follow: false });
  side.appendChild(U.h('div', { class: 'derive' }, '<p><b>质心运动定理</b>：Σ<b>F</b><sub>外</sub> = M<b>a</b><sub>C</sub>。</p><p>• 不受外力（或合外力为零）：<b>a</b><sub>C</sub> = 0，质心原来静止就一直静止，原来运动就做匀速直线运动 —— 无论内部如何振动、爆炸。<br>• 内力总是成对出现，对质心运动无贡献。<br>• 勾选“随质心运动的视角”：红十字固定不动，这就是质心参考系。</p>'));
  function reset() { simulate(); play.set(0); play.playing = false; draw(); setTimeout(() => play.restart(), 30); }
  play.onChange = draw;
  U.loop(c, dt => play.tick(dt));
  simulate(); draw();
  window.Motion = { restart: () => play.restart() };
})();
