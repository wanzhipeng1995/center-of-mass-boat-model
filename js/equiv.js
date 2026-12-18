/* 等效人船模型：半圆槽、斜面劈、气球绳梯、冰面拉绳、小车摆球 */
(function () {
  'use strict';
  const host = U.$('#equivHost');
  host.innerHTML = '<div class="typebar" id="eqBar"></div><div class="grid2 wide-left"><div class="card fig" id="eqFig"></div><div class="card" id="eqSide"></div></div>';
  const fig = U.$('#eqFig'), side = U.$('#eqSide');
  const c = U.canvas(fig, 900, 400), ctx = c.ctx;
  const play = U.player(fig, { T: 5 });
  const mapBox = U.h('div', { class: 'readout' });
  fig.appendChild(mapBox);
  const F = U.fmt;

  /* 通用：地面、虚线幽灵、底部位移标注 */
  const ground = (y, ox, sc, cam) => {
    ctx.fillStyle = '#efe9da'; ctx.fillRect(0, y, c.w, c.h - y);
    U.line(ctx, 0, y, c.w, y, '#8a7f66', 2);
  };
  const bg = () => { ctx.clearRect(0, 0, c.w, c.h); ctx.fillStyle = '#f6f9fc'; ctx.fillRect(0, 0, c.w, c.h); };

  const models = [
    /* ---------------- 半圆槽 ---------------- */
    {
      id: 'trough', name: '半圆槽上的滑块',
      params: [{ k: 'M', label: '槽质量 M', min: 0.5, max: 10, step: 0.5, v: 3, unit: 'kg' }, { k: 'm', label: '球质量 m', min: 0.25, max: 5, step: 0.25, v: 1, unit: 'kg' }, { k: 'R', label: '半径 R', min: 0.4, max: 1.4, step: 0.05, v: 0.8, unit: 'm' }],
      map: '人 ↔ 小球　船 ↔ 槽　人在船上走过的距离 D ↔ 球相对槽的水平位移 2R',
      draw(P, u) {
        const sc = 105, floor = 330, th = -Math.PI / 2 + Math.PI * u;
        const Xc = -P.m * P.R * (Math.sin(th) + 1) / (P.M + P.m);
        const X0 = 450, cx = X0 + Xc * sc, cx0 = X0, cy = floor - P.R * sc;
        ground(floor);
        const bowl = (x, dash) => {
          ctx.save(); ctx.lineWidth = 0.13 * sc; ctx.lineCap = 'butt';
          ctx.strokeStyle = dash ? 'rgba(122,99,71,.35)' : '#8b6234';
          if (dash) ctx.setLineDash([6, 5]);
          ctx.beginPath(); ctx.arc(x, cy, P.R * sc + 0.065 * sc, 0, Math.PI, false); ctx.stroke(); ctx.restore();
        };
        bowl(cx0, true); bowl(cx, false);
        U.line(ctx, cx - P.R * sc - 12, cy, cx + P.R * sc + 12, cy, 'rgba(0,0,0,.25)', 1, [3, 3]);
        const bx = cx + P.R * sc * Math.sin(th), by = cy + P.R * sc * Math.cos(th);
        const r = 7 + 5 * Math.cbrt(P.m / 1);
        U.dot(ctx, bx, by, r, '#2d5fa8', '#fff');
        const Xcm = X0 + ((P.M * 0 + P.m * (-P.R)) / (P.M + P.m)) * sc;
        U.line(ctx, Xcm, 40, Xcm, floor, '#d0382b', 1.6, [6, 5]); U.dot(ctx, Xcm, 52, 5, '#d0382b', '#fff');
        U.text(ctx, '系统质心的水平位置（不动）', Xcm + 8, 56, { size: 12, col: '#d0382b', bold: true, align: 'left', halo: true });
        U.text(ctx, `槽 M=${P.M}kg`, cx, floor + 20, { size: 13, col: '#8b6234', bold: true });
        U.dim(ctx, cx0, cx, floor + 58, `Δx槽 = ${F(Xc, 3)} m`, '#8b6234');
        U.text(ctx, `球 m=${P.m}kg`, bx, by - r - 6, { size: 12, col: '#2d5fa8', bold: true });
      },
      info(P) {
        const d = P.m * 2 * P.R / (P.M + P.m);
        return `球相对槽水平走过 2R = ${F(2 * P.R, 2)} m。系统水平动量守恒 ⟹ <b>M·x槽 = m·x球</b>，且 x球 + x槽 = 2R（相对位移）：<br>
        槽的位移 = <b>m·2R/(M+m) = ${F(d, 3)} m</b>（方向与球相反），球对地位移 = 2MR/(M+m) = ${F(2 * P.R - d, 3)} m。`;
      }
    },
    /* ---------------- 斜面劈 ---------------- */
    {
      id: 'wedge', name: '光滑斜面上的滑块',
      params: [{ k: 'M', label: '斜劈质量 M', min: 0.5, max: 10, step: 0.5, v: 4, unit: 'kg' }, { k: 'm', label: '滑块质量 m', min: 0.25, max: 5, step: 0.25, v: 1, unit: 'kg' }, { k: 'b', label: '斜面水平宽 b', min: 1, max: 3, step: 0.1, v: 2.4, unit: 'm' }, { k: 'h', label: '斜面高 h', min: 0.6, max: 2, step: 0.1, v: 1.4, unit: 'm' }],
      map: '人 ↔ 滑块　船 ↔ 斜劈　D ↔ 滑块相对斜劈的水平位移 b（与高度 h 无关）',
      draw(P, u) {
        const sc = 105, floor = 330, X0 = 450 - P.b * sc / 2;
        const dx = -P.m * P.b * u / (P.M + P.m);
        const wedge = (off, dash) => {
          const x = X0 + off * sc;
          ctx.beginPath(); ctx.moveTo(x, floor); ctx.lineTo(x + P.b * sc, floor); ctx.lineTo(x, floor - P.h * sc); ctx.closePath();
          if (dash) { ctx.setLineDash([6, 5]); ctx.strokeStyle = 'rgba(122,99,71,.5)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]); }
          else { ctx.fillStyle = '#b08a56'; ctx.fill(); ctx.strokeStyle = '#6e4a24'; ctx.lineWidth = 2; ctx.stroke(); }
        };
        ground(floor); wedge(0, true); wedge(dx, false);
        const x = X0 + dx * sc;
        const px = x + P.b * sc * u, py = floor - P.h * sc * (1 - u);
        const ang = Math.atan2(P.h, P.b); // 斜面向右下
        ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
        const bw = 18 + 8 * Math.cbrt(P.m), bh = 14 + 5 * Math.cbrt(P.m);
        ctx.fillStyle = '#2d5fa8'; ctx.fillRect(-bw / 2, -bh, bw, bh); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.strokeRect(-bw / 2, -bh, bw, bh);
        ctx.restore();
        const Xcm = X0 + ((P.m * 0) / (P.M + P.m)) * sc + (P.b / 3 * P.M) / (P.M + P.m) * sc * 0; // 仅示意
        const cmx = X0 + (P.M * (P.b / 3) + P.m * 0) / (P.M + P.m) * sc;
        U.line(ctx, cmx, 40, cmx, floor, '#d0382b', 1.6, [6, 5]); U.dot(ctx, cmx, 52, 5, '#d0382b', '#fff');
        U.text(ctx, '系统质心的水平位置（不动）', cmx + 8, 56, { size: 12, col: '#d0382b', bold: true, align: 'left', halo: true });
        U.dim(ctx, X0, X0 + dx * sc, floor + 36, `Δx劈 = ${F(dx, 3)} m`, '#8b6234');
        U.text(ctx, `滑块 m=${P.m}kg`, px, py - bh - 14, { size: 12, col: '#2d5fa8', bold: true });
      },
      info(P) {
        const d = P.m * P.b / (P.M + P.m);
        return `滑块相对斜劈水平走过 b = ${F(P.b, 2)} m。水平方向无外力 ⟹ <b>M·x劈 = m·x块</b>，x块 + x劈 = b：<br>
        斜劈位移 = <b>m·b/(M+m) = ${F(d, 3)} m</b>（向左），滑块对地水平位移 = M·b/(M+m) = ${F(P.b - d, 3)} m。`;
      }
    },
    /* ---------------- 气球绳梯 ---------------- */
    {
      id: 'balloon', name: '气球与绳梯',
      params: [{ k: 'M', label: '气球质量 M', min: 100, max: 400, step: 10, v: 200, unit: 'kg' }, { k: 'm', label: '人质量 m', min: 30, max: 90, step: 5, v: 50, unit: 'kg' }, { k: 'H', label: '人离地高度 H', min: 4, max: 10, step: 0.5, v: 10, unit: 'm' }, { k: 'Ld', label: '绳梯长度 L', min: 6, max: 20, step: 0.5, v: 12.5, unit: 'm' }],
      map: '把“人在船上走水平方向”换成“人在气球绳梯上走竖直方向”：竖直方向系统所受合外力为零（浮力 = 总重力）',
      draw(P, u) {
        const sc = 13, g = 366;
        const rMax = P.H * (P.M + P.m) / P.M;                     // 人刚好落地所需相对位移
        const r = Math.min(P.Ld * u, rMax);
        const yb = P.H + P.m * r / (P.M + P.m), yp = yb - r;         // 气球底部高度、人高度
        const Y = h => g - h * sc;
        ctx.fillStyle = '#e4f1fb'; ctx.fillRect(0, 0, c.w, c.h);
        const bx = 450, balloonR = 38;
        // 初始气球位置虚线
        const yb0 = P.H;
        ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(bx, Y(yb0) - balloonR - 14, balloonR, balloonR * 1.15, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        // 绳梯
        const topY = Y(yb), botY = Y(yb - P.Ld);
        ctx.strokeStyle = '#7a6347'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(bx - 7, topY); ctx.lineTo(bx - 7, botY); ctx.moveTo(bx + 7, topY); ctx.lineTo(bx + 7, botY); ctx.stroke();
        for (let y = topY; y < botY; y += 12) U.line(ctx, bx - 7, y, bx + 7, y, '#7a6347', 1);
        // 气球
        ctx.fillStyle = '#e8574a'; ctx.beginPath(); ctx.ellipse(bx, topY - balloonR - 14, balloonR, balloonR * 1.15, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#8b6234'; ctx.fillRect(bx - 12, topY - 14, 24, 14);
        U.text(ctx, `气球 M=${P.M}kg`, bx, topY - balloonR - 10, { size: 12, col: '#fff', bold: true });
        // 地面与人
        ground(g);
        U.person(ctx, bx + 18, Y(yp) + 4, 40, '#2d5fa8', null);
        U.text(ctx, `人 m=${P.m}kg`, bx + 52, Y(yp) - 12, { size: 12, col: '#2d5fa8', bold: true, align: 'left' });
        // 质心高度线（固定）
        const hcm = (P.M * P.H + P.m * P.H) / (P.M + P.m);
        U.line(ctx, 40, Y(hcm), 330, Y(hcm), '#d0382b', 1.5, [6, 5]); U.text(ctx, '系统质心高度（不变）', 44, Y(hcm) - 6, { size: 12, col: '#d0382b', bold: true, align: 'left', halo: true });
        // 位移标注
        const dyB = yb - P.H, dyP = yp - P.H;
        U.text(ctx, `气球上升 ${F(dyB, 2)} m`, 640, 50, { size: 13, col: '#c0392b', bold: true, align: 'left' });
        U.text(ctx, `人下降 ${F(-dyP, 2)} m`, 640, 72, { size: 13, col: '#2d5fa8', bold: true, align: 'left' });
        const hit = yp <= 1e-6;
        U.text(ctx, hit ? '人已着地' : (P.Ld * u >= P.Ld - 1e-6 ? `绳梯用完，人离地 ${F(yp, 2)} m（够不着！）` : '人沿绳梯下滑中…'), 640, 94, { size: 13, col: hit ? '#2f8a4c' : '#6b7486', bold: true, align: 'left' });
      },
      info(P) {
        const Lmin = P.H * (P.M + P.m) / P.M;
        return `竖直方向系统合外力为零，质心高度不变：<b>M·h气球 = m·h人</b>，h气球 + h人 = 梯子被用掉的长度。人要落地：h人 = H，则 h气球 = mH/M，<br>
        绳梯至少 <b>L = H + mH/M = H(M+m)/M = ${F(Lmin, 2)} m</b>。当前 L = ${F(P.Ld, 1)} m：${P.Ld >= Lmin - 1e-9 ? '<span class="ok">够长，人可安全着地</span>' : '<span class="bad">不够长，人到梯端时离地 ' + F(P.H - P.M * P.Ld / (P.M + P.m), 2) + ' m</span>'}。`;
      }
    },
    /* ---------------- 冰面拉绳 ---------------- */
    {
      id: 'rope', name: '冰面上两人拉绳相遇',
      params: [{ k: 'm1', label: '左边人 m₁', min: 20, max: 100, step: 5, v: 60, unit: 'kg' }, { k: 'm2', label: '右边人 m₂', min: 20, max: 100, step: 5, v: 40, unit: 'kg' }, { k: 'd', label: '初始间距 d', min: 3, max: 10, step: 0.5, v: 8, unit: 'm' }],
      map: '两人在光滑冰面上互拉，绳的拉力是内力：质心不动，相遇点就在质心处。位移与质量成反比 —— 即“杠杆规则”',
      draw(P, u) {
        const sc = 78, fy = 300, mt = P.m1 + P.m2;
        const a1 = P.m2 * P.d / mt, a2 = P.m1 * P.d / mt;       // 各自总位移
        const x1 = 450 - P.d / 2 * sc + a1 * u * sc, x2 = 450 + P.d / 2 * sc - a2 * u * sc;
        ctx.fillStyle = '#dfeaf2'; ctx.fillRect(0, fy, c.w, c.h - fy);
        U.line(ctx, 0, fy, c.w, fy, '#8aa9c0', 2);
        for (let i = 0; i < 12; i++) U.line(ctx, i * 80 + 20, fy + 14, i * 80 + 60, fy + 14, 'rgba(255,255,255,.7)', 2);
        const xc = 450 - P.d / 2 * sc + a1 * sc;
        U.line(ctx, xc, 40, xc, fy, '#d0382b', 1.6, [6, 5]); U.dot(ctx, xc, 52, 5, '#d0382b', '#fff');
        U.text(ctx, '质心 C（相遇点）', xc + 8, 56, { size: 12, col: '#d0382b', bold: true, align: 'left', halo: true });
        U.line(ctx, x1 + 6, fy - 62, x2 - 6, fy - 62, '#7a6347', 2.5);
        const h1 = 80 * (0.85 + 0.15 * Math.cbrt(P.m1 / 60)), h2 = 80 * (0.85 + 0.15 * Math.cbrt(P.m2 / 60));
        U.person(ctx, x1, fy - 6, h1, '#2d5fa8', null); U.person(ctx, x2, fy - 6, h2, '#d0782b', null);
        U.text(ctx, `m₁=${P.m1}kg`, x1, fy + 34, { size: 12, col: '#2d5fa8', bold: true }); U.text(ctx, `m₂=${P.m2}kg`, x2, fy + 34, { size: 12, col: '#d0782b', bold: true });
        const x10 = 450 - P.d / 2 * sc, x20 = 450 + P.d / 2 * sc;
        U.dim(ctx, x10, x1, fy + 64, `x₁ = ${F(a1 * u, 2)} m`, '#2d5fa8'); U.dim(ctx, x20, x2, fy + 90, `x₂ = ${F(a2 * u, 2)} m`, '#d0782b');
      },
      info(P) {
        const mt = P.m1 + P.m2;
        return `互拉过程中 m₁x₁ = m₂x₂ 且 x₁ + x₂ = d：<br><b>x₁ = m₂d/(m₁+m₂) = ${F(P.m2 * P.d / mt, 2)} m，x₂ = m₁d/(m₁+m₂) = ${F(P.m1 * P.d / mt, 2)} m</b>（轻者走得远）。`;
      }
    },
    /* ---------------- 小车摆球 ---------------- */
    {
      id: 'cart', name: '小车上的摆球',
      params: [{ k: 'M', label: '小车质量 M', min: 0.5, max: 8, step: 0.5, v: 3, unit: 'kg' }, { k: 'm', label: '摆球质量 m', min: 0.25, max: 4, step: 0.25, v: 1, unit: 'kg' }, { k: 'l', label: '摆长 l', min: 0.5, max: 1.5, step: 0.05, v: 1, unit: 'm' }, { k: 'a', label: '释放角 θ₀', min: 20, max: 80, step: 5, v: 60, unit: '°' }],
      map: '人 ↔ 摆球　船 ↔ 小车　D ↔ 球相对车的水平位移 2l·sinθ₀',
      draw(P, u) {
        const sc = 120, floor = 330, th0 = P.a * Math.PI / 180;
        const th = -th0 * Math.cos(Math.PI * u);
        const Xc = -P.m * P.l * (Math.sin(th) + Math.sin(th0)) / (P.M + P.m);
        const X0 = 450, cx = X0 + Xc * sc;
        ground(floor);
        const cart = (x, dash) => {
          ctx.beginPath(); ctx.rect(x - 70, floor - 42, 140, 26);
          if (dash) { ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(122,99,71,.5)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]); }
          else { ctx.fillStyle = '#b08a56'; ctx.fill(); ctx.strokeStyle = '#6e4a24'; ctx.lineWidth = 2; ctx.stroke(); U.dot(ctx, x - 40, floor - 14, 11, '#444'); U.dot(ctx, x + 40, floor - 14, 11, '#444'); }
        };
        cart(X0, true); cart(cx, false);
        const py = floor - 42 - 150;
        U.line(ctx, cx, floor - 42, cx, py, '#6e4a24', 4);
        U.line(ctx, cx - 28, py, cx + 28, py, '#6e4a24', 4);
        const bx = cx + P.l * sc * Math.sin(th), by = py + P.l * sc * Math.cos(th);
        U.line(ctx, cx, py, bx, by, '#333', 1.8);
        const r = 6 + 5 * Math.cbrt(P.m); U.dot(ctx, bx, by, r, '#2d5fa8', '#fff');
        const Xcm = X0 + (P.m * (-P.l * Math.sin(th0))) / (P.M + P.m) * sc;
        U.line(ctx, Xcm, 40, Xcm, floor, '#d0382b', 1.6, [6, 5]); U.dot(ctx, Xcm, 52, 5, '#d0382b', '#fff');
        U.text(ctx, '系统质心的水平位置（不动）', Xcm + 8, 56, { size: 12, col: '#d0382b', bold: true, align: 'left', halo: true });
        U.dim(ctx, X0, cx, floor + 40, `Δx车 = ${F(Xc, 3)} m`, '#8b6234');
      },
      info(P) {
        const th0 = P.a * Math.PI / 180, D = 2 * P.l * Math.sin(th0), d = P.m * D / (P.M + P.m);
        return `球释放时与车相对静止，摆到另一侧最高点时又与车相对静止（总动量为零）。球相对车的水平位移 D = 2l·sinθ₀ = ${F(D, 3)} m，<br>
        小车位移 = <b>m·D/(M+m) = ${F(d, 3)} m</b>（方向与球相反）。注意：摆球除重力外还受绳的拉力，但这些对“小车+球”系统是内力，水平方向动量仍守恒。`;
      }
    }
  ];

  let cur = models[0], P = {};
  const bar = U.$('#eqBar');
  const btns = {};
  models.forEach((m, i) => {
    const b = U.h('button', null, `<span class="no">${i + 1}</span>${m.name}`);
    b.onclick = () => select(m.id);
    bar.appendChild(b); btns[m.id] = b;
  });
  side.innerHTML = '<h3>参数</h3><div id="eqParams"></div><div class="derive" id="eqDerive"></div>';
  const pHost = U.$('#eqParams'), dHost = U.$('#eqDerive');

  function draw() { bg(); cur.draw(P, play.u); }
  function refresh() {
    dHost.innerHTML = `<h4>用质心 / 动量守恒求解</h4><p>${cur.info(P)}</p>
      <p class="tip">结论与运动快慢、路径形状、中途是否停顿都无关 —— 只要系统在该方向合外力为零、初速为零。动画中的运动快慢只是示意。</p>`;
    mapBox.innerHTML = '<b>与人船模型的对应：</b>' + cur.map;
    draw();
  }
  function select(id, vals) {
    cur = models.find(m => m.id === id);
    for (const k in btns) btns[k].classList.toggle('on', k === id);
    P = {}; pHost.innerHTML = '';
    cur.params.forEach(pr => {
      P[pr.k] = vals && vals[pr.k] != null ? vals[pr.k] : pr.v;
      U.slider(pHost, { label: pr.label, min: pr.min, max: pr.max, step: pr.step, value: P[pr.k], unit: pr.unit, onInput: v => { P[pr.k] = v; play.set(0); refresh(); } });
    });
    play.set(0); refresh();
  }
  play.onChange = draw;
  U.loop(c, dt => play.tick(dt));
  select('trough');
  window.Equiv = { select: (id, vals) => { select(id, vals); play.restart(); } };
})();
