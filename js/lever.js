/* 质心的“杠杆规则”：m₁r₁ = m₂r₂（力臂相等）；与人船、拉绳模型的联系 */
(function () {
  'use strict';
  const host = U.$('#leverHost');
  host.innerHTML = '<div class="grid2 wide-left"><div class="card fig" id="lvFig"></div><div class="card" id="lvSide"></div></div>';
  const fig = U.$('#lvFig'), side = U.$('#lvSide'), F = U.fmt;
  const c = U.canvas(fig, 900, 400), ctx = c.ctx;
  const infoBox = U.h('div', { class: 'readout' }); fig.appendChild(infoBox);
  const items = [{ x: 2, m: 3, col: '#2d5fa8' }, { x: 8.5, m: 1, col: '#d0782b' }, { x: 6, m: 2, col: '#2f8a4c', on: false }];
  let manual = false, xp = 5, th = 0, drag = -1, dragP = false;
  const x0 = 70, sc = 76, yb = 175;
  const act = () => items.filter(q => q.on !== false);
  const com = () => { const a = act(); return a.reduce((s, q) => s + q.m * q.x, 0) / a.reduce((s, q) => s + q.m, 0); };
  function draw() {
    ctx.clearRect(0, 0, c.w, c.h); ctx.fillStyle = '#fbfaf6'; ctx.fillRect(0, 0, c.w, c.h);
    const xc = com(), pv = manual ? xp : xc, px = x0 + pv * sc;
    ctx.save(); ctx.translate(px, yb); ctx.rotate(th); ctx.translate(-px, -yb);
    ctx.fillStyle = '#d9cdb2'; ctx.fillRect(x0 - 10, yb - 5, 10 * sc + 20, 10); ctx.strokeStyle = '#8a7f66'; ctx.lineWidth = 1.5; ctx.strokeRect(x0 - 10, yb - 5, 10 * sc + 20, 10);
    for (let i = 0; i <= 10; i++) { const x = x0 + i * sc; U.line(ctx, x, yb + 5, x, yb + 12, '#8a7f66', 1); U.text(ctx, i, x, yb + 24, { size: 10, col: '#8a7f66' }); }
    act().forEach(q => {
      const x = x0 + q.x * sc, r = 10 + 5 * Math.sqrt(q.m);
      ctx.fillStyle = q.col; ctx.fillRect(x - r, yb - 5 - 2 * r, 2 * r, 2 * r); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.strokeRect(x - r, yb - 5 - 2 * r, 2 * r, 2 * r);
      U.text(ctx, q.m + ' kg', x, yb - 5 - r + 4, { size: 12, col: '#fff', bold: true });
      U.arrow(ctx, x, yb + 34, x, yb + 34 + q.m * 14, '#c0392b', 2.2, 8);
    });
    // 质心标记
    const cxp = x0 + xc * sc; U.line(ctx, cxp, yb - 90, cxp, yb + 14, '#d0382b', 1.6, [5, 4]); U.dot(ctx, cxp, yb, 5, '#d0382b', '#fff');
    ctx.restore();
    ctx.fillStyle = '#6b7486'; ctx.beginPath(); ctx.moveTo(px, yb + 6); ctx.lineTo(px - 20, yb + 64); ctx.lineTo(px + 20, yb + 64); ctx.closePath(); ctx.fill();
    U.text(ctx, manual ? '支点（拖动）' : '支点 = 质心', px, yb + 82, { size: 12, col: '#6b7486', bold: true });
    // 臂长标注（水平）
    const a = act().slice().sort((u, v) => u.x - v.x);
    if (!manual) a.forEach(q => { const r = q.x - xc; U.dim(ctx, x0 + Math.min(q.x, xc) * sc, x0 + Math.max(q.x, xc) * sc, 290 + (a.indexOf(q)) * 24, `r = ${F(Math.abs(r), 2)} 单位 · m×r = ${F(q.m * Math.abs(r), 2)}`, q.col); });
    // 数值
    const tl = a.filter(q => q.x < pv).reduce((s, q) => s + q.m * (pv - q.x), 0), tr = a.filter(q => q.x >= pv).reduce((s, q) => s + q.m * (q.x - pv), 0);
    let h = `支点左侧 Σm·r = ${F(tl, 2)}　右侧 Σm·r = ${F(tr, 2)}　`;
    h += Math.abs(tl - tr) < 0.02 ? '<span class="ok">相等 → 杠杆平衡（支点在质心）</span>' : (tl > tr ? '左端下沉' : '右端下沉');
    if (a.length === 2) { const [p, q] = a; h += `<br>两质点：m₁r₁ = m₂r₂ ⟹ <b>r₁∶r₂ = m₂∶m₁</b> = ${p.m < q.m ? q.m + '∶' + p.m : q.m + '∶' + p.m}（质心靠近重的一边）`; }
    infoBox.innerHTML = h;
  }
  side.innerHTML = '<h3>质心的“杠杆规则”</h3><p>质心就是支点：把质点系放在杠杆上，在质心处支起恰好平衡，力矩平衡写成</p><p class="formula">Σ m<sub>i</sub> g r<sub>i</sub>（左）= Σ m<sub>i</sub> g r<sub>i</sub>（右）　即　m₁r₁ = m₂r₂</p><p>两质点时：<b>质心把两点连线分成与质量成反比的两段</b>：r₁ / r₂ = m₂ / m₁。</p>';
  U.slider(side, { label: '质量 m₁', min: 1, max: 6, step: 1, value: items[0].m, unit: 'kg', onInput: v => { items[0].m = v; } });
  U.slider(side, { label: '质量 m₂', min: 1, max: 6, step: 1, value: items[1].m, unit: 'kg', onInput: v => { items[1].m = v; } });
  U.check(side, '加入第三个质点（m₃ = 2 kg）', false, v => { items[2].on = v; });
  U.check(side, '手动移动支点（体验失衡）', false, v => { manual = v; if (v) xp = com(); });
  side.appendChild(U.h('div', { class: 'derive' }, `<h4>与人船模型的联系</h4>
    <p>人在船上走，人和船“互相拉”（内力），质心不动：<b>m人·x人 = M船·x船</b>，与杠杆规则同一个式子 —— 位移的比等于质量的反比。船越重，退得越少；就像杠杆上质量越大，离支点（质心）越近。</p>
    <p class="tip">拖动小方块改变位置：质心始终在离重者更近的一侧，位置改变后质心跟着改变，而红色虚线就是支点应放的位置。</p>`));
  c.cv.addEventListener('pointerdown', e => {
    const [mx, my] = c.pos(e); c.cv.setPointerCapture(e.pointerId); drag = -1; dragP = false;
    act().forEach(q => { const r = 10 + 5 * Math.sqrt(q.m); if (Math.abs(mx - (x0 + q.x * sc)) < r + 6 && my > yb - 5 - 2 * r - 8 && my < yb + 10) drag = items.indexOf(q); });
    if (drag < 0 && manual && my > yb) dragP = true;
  });
  c.cv.addEventListener('pointermove', e => { const [mx] = c.pos(e); if (drag >= 0) items[drag].x = U.clamp((mx - x0) / sc, 0, 10); else if (dragP) xp = U.clamp((mx - x0) / sc, 0.2, 9.8); });
  c.cv.addEventListener('pointerup', () => { drag = -1; dragP = false; });
  U.loop(c, dt => { const pv = manual ? xp : com(), tgt = U.clamp((com() - pv) * 0.18, -0.3, 0.3); th += (tgt - th) * Math.min(1, dt * 6); draw(); });
  draw();
})();
