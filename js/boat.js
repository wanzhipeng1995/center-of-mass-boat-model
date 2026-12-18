/* 人船模型：单人 / 两人互换；地面参考系 vs 质心参考系 */
(function () {
  'use strict';
  const host = U.$('#boatHost');
  const P = { mode: 'swap', frame: 'ground', M: 200, m1: 60, m2: 40, D: 5, v0: 0, walk: 'uni', stag: false };
  const TDUR = 6; // 动画对应的真实时间（s）

  host.innerHTML = '<div class="grid2 wide-left"><div class="card fig" id="boatFig"></div><div class="card" id="boatSide"></div></div>';
  const fig = U.$('#boatFig'), side = U.$('#boatSide');
  const c = U.canvas(fig, 900, 400), ctx = c.ctx;
  const play = U.player(fig, { T: TDUR });
  const info = U.h('div', { class: 'readout', id: 'boatInfo' });
  fig.appendChild(info);

  /* 走法：u→相对位移比例 */
  const G = {
    uni: u => u,
    out: u => 1 - (1 - u) * (1 - u),
    smooth: u => u * u * (3 - 2 * u),
    stop: u => (u < 0.3 ? u / 0.3 * 0.4 : u < 0.55 ? 0.4 : 0.4 + (u - 0.55) / 0.45 * 0.6)
  };
  const g1 = u => G[P.walk](u);
  const g2 = u => (P.stag ? G[P.walk](U.clamp((u - 0.3) / 0.7, 0, 1)) : G[P.walk](u));

  const m2e = () => (P.mode === 'single' ? 0 : P.m2);
  function state(u) {
    const Mt = P.M + P.m1 + m2e(), t = u * TDUR;
    const s1 = -P.D / 2 + P.D * g1(u), s2 = P.D / 2 - P.D * g2(u);
    const Xcm0 = (P.m1 * (-P.D / 2) + m2e() * (P.D / 2)) / Mt;
    const Xcm = Xcm0 + P.v0 * t;
    const xb = Xcm - (P.m1 * s1 + m2e() * s2) / Mt;
    return { Mt, t, s1, s2, Xcm, Xcm0, xb, x1: xb + s1, x2: xb + s2 };
  }
  const vel = u => {
    const e = 1e-3, a = state(Math.max(0, u - e)), b = state(Math.min(1, u + e)), dt = (b.t - a.t) || 1;
    return { vb: (b.xb - a.xb) / dt, v1: (b.x1 - a.x1) / dt, v2: (b.x2 - a.x2) / dt };
  };

  function draw() {
    const u = play.u, S = state(u), S0 = state(0);
    const W = c.w, Hh = c.h, sc = 58, ox = 450, wl = 262, rulerY = Hh - 34;
    const cam = P.frame === 'com' ? S.Xcm - S.Xcm0 : 0;     // 相机位置（m）
    const X = x => ox + (x - cam) * sc;
    ctx.clearRect(0, 0, W, Hh);
    ctx.fillStyle = '#eaf2fa'; ctx.fillRect(0, 0, W, wl);
    ctx.fillStyle = '#a9cfea'; ctx.fillRect(0, wl, W, Hh - wl);
    // 水波
    ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 1.5;
    for (let r = 0; r < 4; r++) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 8) { const y = wl + 14 + r * 22 + Math.sin((x + r * 40 - cam * sc) / 26) * 2.2; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    }
    // 岸边标尺（固定在地面上）
    ctx.fillStyle = '#f4efe3'; ctx.fillRect(0, rulerY - 18, W, 40);
    U.line(ctx, 0, rulerY - 18, W, rulerY - 18, '#8a7f66', 1.5);
    const x0 = Math.floor(cam - ox / sc) - 1, x1 = Math.ceil(cam + (W - ox) / sc) + 1;
    for (let k = x0; k <= x1; k++) {
      const px = X(k); if (px < -10 || px > W + 10) continue;
      U.line(ctx, px, rulerY - 18, px, rulerY - 8, '#8a7f66', 1.5);
      U.text(ctx, k + ' m', px, rulerY + 8, { size: 11, col: '#6b6350' });
    }
    U.text(ctx, '岸（地面）标尺', 8, rulerY - 22, { size: 11, col: '#8a7f66', align: 'left' });

    const Lb = P.D + 1, deck = wl - 22;
    const hull = (xc, alpha, line) => {
      const l = X(xc - Lb / 2), r = X(xc + Lb / 2), bl = X(xc - Lb / 2 + 0.45), br = X(xc + Lb / 2 - 0.45), bot = wl + 26;
      ctx.beginPath(); ctx.moveTo(l - 6, deck); ctx.lineTo(r + 6, deck); ctx.lineTo(br, bot); ctx.lineTo(bl, bot); ctx.closePath();
      if (line) { ctx.setLineDash([5, 4]); ctx.strokeStyle = '#7a6347'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]); }
      else { ctx.fillStyle = `rgba(139,98,52,${alpha})`; ctx.fill(); ctx.fillStyle = `rgba(110,74,36,${alpha})`; ctx.fillRect(l - 6, deck - 3, r - l + 12, 5); }
    };
    const ghostX = S0.xb + cam;           // 质心系中，“初位置”固定在屏幕上同一处
    hull(ghostX, 1, true);                // 初位置虚线
    hull(S.xb, 1, false);
    U.text(ctx, `船  M = ${P.M} kg`, X(S.xb), wl + 17, { size: 12, col: '#fff', bold: true });

    // 人
    const dxdu = vel(u), walking = Math.abs(dxdu.v1 - dxdu.vb) > 0.02 || Math.abs(dxdu.v2 - dxdu.vb) > 0.02;
    const ph = S.t * 6;
    const ph1 = Math.abs(dxdu.v1 - dxdu.vb) > 0.02 ? ph : null, ph2 = Math.abs(dxdu.v2 - dxdu.vb) > 0.02 ? ph : null;
    const hp = 88;
    U.person(ctx, X(S.x1), deck - 3, hp * (0.86 + 0.14 * Math.cbrt(P.m1 / 60)), '#2d5fa8', ph1);
    U.text(ctx, `m₁=${P.m1}`, X(S.x1), deck - hp - 14, { size: 12, col: '#2d5fa8', bold: true });
    if (P.mode === 'swap') {
      U.person(ctx, X(S.x2), deck - 3, hp * (0.86 + 0.14 * Math.cbrt(P.m2 / 60)), '#d0782b', ph2);
      U.text(ctx, `m₂=${P.m2}`, X(S.x2), deck - hp - 14, { size: 12, col: '#d0782b', bold: true });
    }
    // 质心线
    const xc = X(S.Xcm);
    U.line(ctx, xc, 22, xc, rulerY - 18, '#d0382b', 1.6, [6, 5]);
    U.dot(ctx, xc, 34, 5, '#d0382b', '#fff');
    U.text(ctx, '系统质心 C', xc + 9, 38, { size: 12, col: '#d0382b', bold: true, align: 'left', halo: true });
    // 船位移标注
    const dispY = wl + 68;
    const dB = S.xb - cam - S0.xb;
    U.dim(ctx, X(ghostX), X(S.xb), dispY, `Δx船 = ${U.fmt(dB, 2)} m（${P.frame === 'com' ? '相对质心系' : '相对地面'}）`, '#8a5a2b');
    // 左右方向提示
    U.text(ctx, '← 船尾', 12, 22, { size: 12, col: '#6b7486', align: 'left' });
    U.text(ctx, '船头 →（向右为正）', W - 12, 22, { size: 12, col: '#6b7486', align: 'right' });
    // 参考系徽标
    ctx.fillStyle = P.frame === 'com' ? '#fbe3e0' : '#e1ebf7';
    ctx.strokeStyle = P.frame === 'com' ? '#d0382b' : '#2d5fa8'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(W - 168, 40, 158, 26, 8) : ctx.rect(W - 168, 40, 158, 26); ctx.fill(); ctx.stroke();
    U.text(ctx, P.frame === 'com' ? '质心参考系（随 C 运动）' : '地面参考系（岸上观察）', W - 89, 58, { size: 13, bold: true, col: P.frame === 'com' ? '#b02a1e' : '#1f4a8c' });
    updateInfo(u, S, dxdu);
  }

  function updateInfo(u, S, v) {
    const Mt = S.Mt, m2 = m2e(), q = P.v0;
    const dRel = -(P.m1 - m2) * P.D / Mt;                // 相对质心的船位移
    const x1g = P.D + dRel, x2g = -P.D + dRel;
    const p = (m, vv) => U.fmt(m * vv, 1);
    let html = '';
    if (P.frame === 'ground') {
      html += `<div class="rowv"><b>地面系</b>　Σp = M·v船 + m₁v₁${m2 ? ' + m₂v₂' : ''} = ${p(P.M, v.vb)} + ${p(P.m1, v.v1)}${m2 ? ' + ' + p(m2, v.v2) : ''} = <b>${U.fmt(P.M * v.vb + P.m1 * v.v1 + m2 * v.v2, 1)}</b> kg·m/s（恒定 = Mₜ·v₀ = ${U.fmt(Mt * q, 1)}）</div>`;
    } else {
      const vc = q;
      html += `<div class="rowv"><b>质心系</b>　Σp′ = M(v船−v₀) + m₁(v₁−v₀)${m2 ? ' + m₂(v₂−v₀)' : ''} = ${p(P.M, v.vb - vc)} + ${p(P.m1, v.v1 - vc)}${m2 ? ' + ' + p(m2, v.v2 - vc) : ''} = <b>${U.fmt(P.M * (v.vb - vc) + P.m1 * (v.v1 - vc) + m2 * (v.v2 - vc), 1)}</b> kg·m/s（恒为 0）</div>`;
    }
    html += `<div class="rowv">当前位置（地面）：船心 ${U.fmt(S.xb, 2)} m，人₁ ${U.fmt(S.x1, 2)} m${m2 ? '，人₂ ' + U.fmt(S.x2, 2) + ' m' : ''}；质心 ${U.fmt(S.Xcm, 2)} m</div>`;
    info.innerHTML = html;
  }

  /* ---------- 右侧：参数与推导 ---------- */
  side.innerHTML = '<h3>人船模型</h3>';
  const modeSeg = U.seg(side, [['single', '单人 船尾→船头'], ['swap', '两人互换位置']], P.mode, k => { P.mode = k; sync(); });
  const frameSeg = U.seg(side, [['ground', '地面参考系'], ['com', '质心参考系']], P.frame, k => { P.frame = k; sync(); });
  const sl = {};
  const mk = (k, label, min, max, step, unit) => {
    sl[k] = U.slider(side, { label, min, max, step, value: P[k], unit, onInput: v => { P[k] = v; sync(true); } });
  };
  mk('M', '船质量 M', 50, 400, 10, 'kg');
  mk('m1', '船尾人 m₁', 10, 100, 5, 'kg');
  mk('m2', '船头人 m₂', 10, 100, 5, 'kg');
  mk('D', '两人走过距离 D', 2, 8, 0.5, 'm');
  mk('v0', '系统初速度 v₀', 0, 0.5, 0.05, 'm/s');
  const opt = U.h('div', { class: 'opts' });
  side.appendChild(opt);
  const walkSel = U.h('label', { class: 'sl' }, '<span class="n">走法</span><select><option value="uni">匀速走</option><option value="out">先快后慢</option><option value="smooth">慢—快—慢</option><option value="stop">走走停停</option></select><span class="v"></span>');
  walkSel.querySelector('select').addEventListener('change', e => { P.walk = e.target.value; draw(); });
  opt.appendChild(walkSel);
  U.check(opt, '两人不同时出发（人₂晚一点）', false, v => { P.stag = v; draw(); });
  const derive = U.h('div', { class: 'derive', id: 'boatDerive' });
  side.appendChild(derive);

  function sync(reset) {
    modeSeg.set(P.mode); frameSeg.set(P.frame);
    sl.m2.el.style.display = P.mode === 'swap' ? '' : 'none';
    if (reset) play.set(0);
    renderDerive(); draw();
  }

  function renderDerive() {
    const m2 = m2e(), Mt = P.M + P.m1 + m2, dRel = -(P.m1 - m2) * P.D / Mt;
    const d = U.fmt(dRel, 3), x1 = U.fmt(P.D + dRel, 3), x2 = U.fmt(-P.D + dRel, 3);
    let h = '';
    if (P.frame === 'ground') {
      h += `<h4>地面系解法（动量守恒）</h4>
      <ol>
        <li>水平方向不受外力 → 动量守恒，开始时 Σp=${U.fmt(Mt * P.v0, 1)}。</li>
        <li>取 v₀=0（即扣除整体漂移）。人在船上走，不论快慢：<br><b>M·v船 + m₁v₁${m2 ? ' + m₂v₂' : ''} = 0</b>，对时间累积得位移关系<br><b>M·x船 + m₁x₁${m2 ? ' + m₂x₂' : ''} = 0</b>（x 均为对地位移）。</li>
        <li>人对地位移 = 人对船位移 + 船位移：x₁ = ${U.fmt(P.D, 1)} + x船${m2 ? `，x₂ = −${U.fmt(P.D, 1)} + x船` : ''}。</li>
        <li>代入：${P.M}·x船 + ${P.m1}(${U.fmt(P.D, 1)} + x船)${m2 ? ` + ${m2}(−${U.fmt(P.D, 1)} + x船)` : ''} = 0 ⟹ <b>x船 = −${m2 ? '(m₁−m₂)' : 'm₁'}D/Mₜ = ${d} m</b>。</li>
        <li>人₁对地 ${x1} m${m2 ? `，人₂对地 ${x2} m` : ''}。</li>
      </ol>`;
    } else {
      h += `<h4>质心系解法（质心不动）</h4>
      <ol>
        <li>系统外力为零 → 质心要么静止要么匀速；换到随质心运动的惯性系，<b>质心始终在原处</b>（图中红虚线不动，岸反而向后漂）。</li>
        <li>质心位置不变：<b>M·x船 + m₁x₁${m2 ? ' + m₂x₂' : ''} = 0</b>（各量为相对质心系的位移）。</li>
        <li>几何关系同上：x₁ = x船 + D${m2 ? '，x₂ = x船 − D' : ''}。</li>
        <li>解得 <b>x船 = −${m2 ? '(m₁−m₂)' : 'm₁'}D/Mₜ = ${d} m</b>（${dRel < 0 ? '向船尾' : dRel > 0 ? '向船头' : '不动'}）。</li>
      </ol>
      <p class="tip">一句话：<b>质量 × 位移之和 = 0</b>。人往一边走，船就往反方向退，退多少只由质量和相对位移决定，与走得快慢、中途停不停无关。</p>`;
    }
    if (P.mode === 'swap') h += `<p class="tip">两人互换：重者（${P.m1 > m2 ? 'm₁' : P.m1 < m2 ? 'm₂' : '无'}）所走方向的反方向即为船的位移方向；质量相等时船不动。</p>`;
    derive.innerHTML = h;
  }

  play.onChange = draw;
  U.loop(c, dt => play.tick(dt));
  sync(false);
  play.restart();

  window.Boat = {
    set(o) {
      Object.assign(P, o);
      ['M', 'm1', 'm2', 'D', 'v0'].forEach(k => { sl[k].set(P[k]); });
      sync(true);
    },
    restart() { play.restart(); }
  };
})();
