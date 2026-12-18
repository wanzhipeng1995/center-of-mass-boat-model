/* 练习题配图（内联 SVG，仅示意，未按比例） */
(function () {
  'use strict';
  const FONT = 'font-family="system-ui,\'Microsoft YaHei\',sans-serif"';
  const svg = (w, h, body, cap) =>
    `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${w}px;display:block;margin:0 auto" role="img" ${FONT} font-size="13">` +
    `<defs><marker id="qa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>` +
    body + (cap ? `<text x="${w / 2}" y="${h - 4}" text-anchor="middle" fill="#8a8470" font-size="12">${cap}</text>` : '') + '</svg>';
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" fill="${o.c || '#333'}" font-size="${o.s || 13}" ${o.b ? 'font-weight="700"' : ''}>${s}</text>`;
  const L = (x1, y1, x2, y2, c = '#333', w = 2, d) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"${d ? ` stroke-dasharray="${d}"` : ''}/>`;
  const A = (x1, y1, x2, y2, c = '#c0392b', w = 2.5) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" marker-end="url(#qa)"/>`;
  const DIM = (x1, x2, y, s, c = '#555') => L(x1, y, x2, y, c, 1.2) + L(x1, y - 5, x1, y + 5, c, 1.2) + L(x2, y - 5, x2, y + 5, c, 1.2) + T((x1 + x2) / 2, y - 6, s, { c, s: 12 });
  // 站立的小人（脚底在 y，头顶约 y-50）
  const P = (x, y, c, lab) =>
    `<circle cx="${x}" cy="${y - 42}" r="8" fill="${c}"/>` + L(x, y - 34, x, y - 14, c, 5) + L(x, y - 14, x - 6, y, c, 4) + L(x, y - 14, x + 6, y, c, 4) + L(x, y - 30, x - 8, y - 20, c, 3) + L(x, y - 30, x + 8, y - 20, c, 3) +
    (lab ? T(x, y - 56, lab, { c, b: 1, s: 12 }) : '');
  const BOAT = (x1, x2, y) => `<path d="M${x1} ${y} H${x2} L${x2 - 22} ${y + 26} H${x1 + 22} Z" fill="#8b6234"/>`;
  const WATER = (w, y) => `<rect x="0" y="${y}" width="${w}" height="38" fill="#cfe4f3"/>` + L(0, y, w, y, '#7fb0d6', 1.5);
  const GROUND = (w, y) => `<rect x="0" y="${y}" width="${w}" height="14" fill="#e8dfc9"/>` + L(0, y, w, y, '#8a7a55', 1.5);

  const F = {};

  /* Q2：爆炸（俯视图） */
  F[1] = () => svg(560, 190,
    `<rect x="4" y="6" width="552" height="150" rx="8" fill="#faf8f1" stroke="#ddd5bf"/>` +
    T(20, 26, '光滑水平桌面（俯视图）', { a: 'start', c: '#8a8470', s: 12 }) +
    `<rect x="90" y="75" width="70" height="46" rx="4" fill="#9aa5bd" stroke="#556" stroke-width="2"/>` + T(125, 103, '静止', { c: '#fff', b: 1 }) + T(125, 150, '爆炸前', { c: '#555' }) +
    `<path d="M200 98 H250" stroke="#555" stroke-width="3" marker-end="url(#qa)" fill="none" style="color:#555"/>` + T(225, 90, '爆炸', { c: '#555', s: 12 }) +
    [[0, '#2d5fa8'], [72, '#d17a2c'], [144, '#2e8b57'], [216, '#8e44ad'], [288, '#c0392b']].map(([deg, c], k) => {
      const r = (deg + 20) * Math.PI / 180, cx = 400, cy = 70, d = 38 + (k % 2) * 6;
      return `<circle cx="${cx + 20 * Math.cos(r)}" cy="${cy + 20 * Math.sin(r)}" r="10" fill="${c}"/>` + A(cx + 20 * Math.cos(r), cy + 20 * Math.sin(r), cx + (20 + d) * Math.cos(r), cy + (20 + d) * Math.sin(r), c, 2.5);
    }).join('') + T(400, 150, '爆炸后：碎片飞向各方向', { c: '#555' }),
    '问：碎片系统的质心如何运动？');

  /* Q3：木棒，力作用在中点 / 一端（俯视图） */
  F[2] = () => {
    const rod = (cx, tag, fy) =>
      `<rect x="${cx - 7}" y="30" width="14" height="110" rx="3" fill="#d9c9a3" stroke="#8a7a55" stroke-width="2"/>` +
      `<circle cx="${cx}" cy="85" r="4" fill="#c0392b"/>` + T(cx + 12, 80, '质心', { a: 'start', c: '#c0392b', s: 11 }) +
      A(cx - 90, fy, cx - 9, fy) + T(cx - 90, fy - 8, 'F', { a: 'start', c: '#c0392b', b: 1 }) + T(cx, 166, tag, { c: '#333' });
    return svg(560, 192,
      `<rect x="4" y="6" width="552" height="150" rx="8" fill="#faf8f1" stroke="#ddd5bf"/>` + T(20, 26, '光滑水平面（俯视图），均匀木棒，质量 m', { a: 'start', c: '#8a8470', s: 12 }) +
      rod(160, '(a) 力 F 作用在棒的中点', 85) + rod(420, '(b) 力 F 作用在棒的一端', 40));
  };

  /* Q4：单人船 */
  F[3] = () => svg(560, 170,
    `<rect width="560" height="170" fill="#eef5fb"/>` + WATER(560, 110) + BOAT(140, 420, 100) +
    P(190, 100, '#2d5fa8', '人 m') + A(215, 52, 370, 52, '#2d5fa8') + T(292, 44, '人从船尾走向船头', { c: '#2d5fa8', s: 12 }) +
    T(150, 148, '船尾', { c: '#555' }) + T(410, 148, '船头', { c: '#555' }) + T(280, 124, '船 M', { c: '#fff', b: 1 }),
    '静止的船，不计水的阻力');

  /* Q5：两人互换 */
  F[4] = () => svg(560, 215,
    `<rect width="560" height="215" fill="#eef5fb"/>` + WATER(560, 115) + BOAT(90, 470, 105) +
    P(160, 105, '#d17a2c', '乙 40 kg') + P(400, 105, '#2d5fa8', '甲 60 kg') +
    DIM(160, 400, 30, '相距 5 m') +
    `<path d="M180 66 Q280 40 380 66" fill="none" stroke="#d17a2c" stroke-width="2" marker-end="url(#qa)" style="color:#d17a2c"/>` +
    `<path d="M380 76 Q280 100 180 76" fill="none" stroke="#2d5fa8" stroke-width="2" marker-end="url(#qa)" style="color:#2d5fa8"/>` +
    T(280, 128, '船 M = 200 kg', { c: '#fff', b: 1 }) + T(100, 158, '船尾', { c: '#555' }) + T(460, 158, '船头', { c: '#555' }),
    '两人互换位置（水平方向，不计水的阻力）');

  /* Q6：气球绳梯 */
  F[5] = () => svg(560, 270,
    `<rect width="560" height="270" fill="#e6f1fa"/>` + GROUND(560, 232) +
    `<ellipse cx="200" cy="62" rx="48" ry="42" fill="#e8574a"/>` + T(200, 66, 'M = 200 kg', { c: '#fff', b: 1, s: 12 }) +
    `<rect x="190" y="102" width="20" height="9" fill="#8b6234"/>` +
    L(193, 111, 193, 190, '#7a5a30', 2.5) + L(207, 111, 207, 190, '#7a5a30', 2.5) +
    [0, 1, 2, 3, 4, 5, 6, 7].map(k => L(193, 118 + k * 10, 207, 118 + k * 10, '#7a5a30', 2)).join('') +
    `<circle cx="228" cy="114" r="7" fill="#2d5fa8"/>` + L(228, 121, 228, 141, '#2d5fa8', 4) + L(228, 141, 222, 154, '#2d5fa8', 3.5) + L(228, 141, 234, 154, '#2d5fa8', 3.5) +
    T(262, 118, '人 m = 50 kg', { a: 'start', c: '#2d5fa8', b: 1, s: 12 }) +
    L(100, 118, 100, 232, '#555', 1.2) + L(94, 118, 106, 118, '#555', 1.2) + L(94, 232, 106, 232, '#555', 1.2) + T(52, 178, 'H = 10 m', { c: '#555', s: 12 }) +
    L(60, 118, 340, 118, '#aaa', 1, '4 3') +
    T(400, 126, '开始时人在绳梯顶端，', { a: 'start', c: '#555', s: 12 }) + T(400, 146, '气球与人静止在空中', { a: 'start', c: '#555', s: 12 }) +
    T(400, 182, '人沿绳梯向下爬', { a: 'start', c: '#2d5fa8', s: 12 }) + A(380, 168, 380, 215, '#2d5fa8') +
    T(400, 212, '问：绳梯至少多长？', { a: 'start', c: '#c0392b', b: 1 }), '示意图，未按比例');

  /* Q7：半圆槽 */
  F[6] = () => svg(560, 230,
    `<rect width="560" height="230" fill="#faf8f1"/>` + GROUND(560, 186) +
    `<path d="M150 56 A130 130 0 0 0 410 56 L392 56 A112 112 0 0 1 168 56 Z" fill="#8b6234" stroke="#5a3d1a" stroke-width="1.5"/>` +
    `<circle cx="159" cy="44" r="11" fill="#2d5fa8"/>` + T(159, 22, '小球 m = 1 kg', { c: '#2d5fa8', b: 1, s: 12 }) +
    `<circle cx="280" cy="157" r="11" fill="none" stroke="#2d5fa8" stroke-width="2" stroke-dasharray="4 3"/>` +
    `<path d="M168 56 Q190 140 266 154" fill="none" stroke="#2d5fa8" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#qa)" style="color:#2d5fa8"/>` +
    T(280, 100, '槽 M = 3 kg', { c: '#5a3d1a', b: 1 }) +
    `<circle cx="280" cy="56" r="3" fill="#555"/>` + L(280, 56, 410, 56, '#555', 1.2, '4 3') + T(346, 48, 'R = 0.4 m', { c: '#555', s: 12 }) +
    T(280, 218, '光滑水平面；槽、球均光滑，球从左边缘无初速释放', { c: '#8a8470', s: 12 }));

  /* Q8：冰面 */
  F[7] = () => svg(560, 190,
    `<rect width="560" height="190" fill="#eef4fa"/>` + L(0, 128, 560, 128, '#9fb8d0', 2) +
    `<rect x="0" y="128" width="560" height="34" fill="#dce9f4"/>` +
    P(110, 112, '#d17a2c', '乙 40 kg（含冰车）') + P(400, 112, '#2d5fa8', '甲 60 kg（含冰车）') +
    `<rect x="94" y="112" width="32" height="8" rx="3" fill="#555"/><rect x="384" y="112" width="32" height="8" rx="3" fill="#555"/>` +
    L(122, 76, 392, 76, '#6b4a22', 2.5) + T(257, 68, '绳', { c: '#6b4a22', s: 12 }) +
    A(80, 30, 140, 30, '#2e8b57') + T(160, 34, 'v₀ = 2 m/s', { a: 'start', c: '#2e8b57', b: 1, s: 12 }) +
    A(370, 30, 430, 30, '#2e8b57') + T(450, 34, 'v₀ = 2 m/s', { a: 'start', c: '#2e8b57', b: 1, s: 12 }) +
    DIM(110, 400, 156, '相距 10 m') + T(280, 184, '光滑冰面，二者开始时同向匀速滑行（向右），后拉绳靠近', { c: '#8a8470', s: 12 }));

  /* Q9：平板车 + 人 + 恒力 */
  F[8] = () => svg(560, 185,
    `<rect width="560" height="185" fill="#faf8f1"/>` + GROUND(560, 140) +
    `<rect x="110" y="106" width="300" height="20" rx="3" fill="#b58a52" stroke="#6b4a22" stroke-width="2"/>` +
    `<circle cx="150" cy="132" r="9" fill="#444"/><circle cx="370" cy="132" r="9" fill="#444"/>` +
    P(150, 106, '#2d5fa8', '人 m = 50 kg') + A(150, 36, 215, 36, '#2d5fa8') + T(222, 40, 'u = 1 m/s（相对车）', { a: 'start', c: '#2d5fa8', b: 1, s: 12 }) +
    T(300, 120, '车 M = 200 kg', { c: '#fff', b: 1, s: 12 }) +
    A(500, 116, 414, 116, '#c0392b', 3) + T(500, 104, 'F = 100 N', { c: '#c0392b', b: 1 }) +
    T(120, 100, '尾', { c: '#555', s: 11 }) + T(402, 100, '头', { c: '#555', s: 11 }) +
    T(280, 172, '光滑水平地面；车开始静止，人站在车尾；F 作用 5 s 的同时人相对车匀速向车头走', { c: '#8a8470', s: 12 }));

  /* Q10：炮弹 */
  F[9] = () => svg(560, 255,
    `<rect width="560" height="255" fill="#faf8f1"/>` + GROUND(560, 196) +
    `<path d="M120 196 Q290 -10 460 196" fill="none" stroke="#555" stroke-width="1.8" stroke-dasharray="5 4"/>` +
    A(120, 196, 160, 144, '#c0392b', 3) + T(166, 160, 'v₀ = 100 m/s', { a: 'start', c: '#c0392b', b: 1, s: 12 }) +
    `<path d="M158 196 A38 38 0 0 0 150 177" fill="none" stroke="#c0392b" stroke-width="1.5"/>` + T(172, 190, '53°', { a: 'start', c: '#c0392b', s: 12 }) +
    `<circle cx="290" cy="62" r="7" fill="#e8574a"/>` + T(290, 44, '最高点：水平爆炸', { c: '#e8574a', b: 1, s: 12 }) +
    A(284, 64, 232, 64, '#2d5fa8', 2.5) + T(232, 82, '1 kg', { c: '#2d5fa8', b: 1, s: 12 }) +
    A(296, 64, 348, 64, '#2e8b57', 2.5) + T(350, 82, '2 kg', { a: 'start', c: '#2e8b57', b: 1, s: 12 }) +
    `<circle cx="196" cy="196" r="5" fill="#2d5fa8"/>` + `<circle cx="470" cy="196" r="5" fill="#2e8b57"/>` +
    T(120, 190, 'O', { c: '#333', b: 1, s: 12 }) +
    DIM(120, 196, 226, '240 m', '#2d5fa8') + T(470, 226, 'x = ?', { c: '#c0392b', b: 1 }),
    '1 kg 的一块落在发射点同侧、爆炸点后方（示意图，未按比例）');


  /* ===== 题库扩充：新增配图 ===== */
  /* 悬挂薄板 */
  F.hang = () => svg(560, 230,
    `<rect width="560" height="230" fill="#faf8f1"/><rect x="170" y="8" width="220" height="12" fill="#e6e0d2"/>` + T(280, 18, '天花板', { c: '#8a7f66', s: 11 }) +
    L(280, 20, 280, 52, '#555', 1.5) + `<circle cx="280" cy="52" r="4" fill="#333"/>` + T(300, 44, '悬点', { a: 'start', c: '#555', s: 12 }) +
    `<polygon points="214,60 330,52 352,96 330,150 292,176 226,160 196,108" fill="#cfe0f4" stroke="#2d5fa8" stroke-width="2"/>` +
    L(280, 52, 280, 212, '#2d5fa8', 1.6, '5 4') + T(298, 206, '悬线的延长线', { a: 'start', c: '#2d5fa8', s: 12 }) +
    T(150, 110, '形状不规则的均匀薄板', { c: '#555', s: 12 }), '静止悬挂');

  /* 质点系 + 质心速度 */
  F.vcm = () => svg(560, 190,
    `<rect width="560" height="190" fill="#faf8f1"/>` +
    L(60, 150, 500, 150, '#bbb', 1) + T(520, 154, '东 →', { c: '#555', s: 12 }) +
    `<circle cx="180" cy="86" r="14" fill="#2d5fa8"/>` + T(180, 91, '1', { c: '#fff', b: 1, s: 12 }) +
    `<circle cx="262" cy="56" r="18" fill="#d17a2c"/>` + T(262, 61, '2', { c: '#fff', b: 1, s: 12 }) +
    `<circle cx="248" cy="118" r="22" fill="#2e8b57"/>` + T(248, 123, '3', { c: '#fff', b: 1, s: 12 }) +
    L(194, 82, 246, 62, '#999', 2, '4 3') + L(194, 92, 228, 108, '#999', 2, '4 3') + L(260, 74, 252, 96, '#999', 2, '4 3') +
    T(60, 34, '质点之间有相互作用（碰撞、弹簧等）', { a: 'start', c: '#777', s: 12 }) +
    `<circle cx="236" cy="96" r="4" fill="#c0392b"/>` + L(240, 98, 322, 122, '#c0392b', 1.2) + T(326, 128, '质心 C', { a: 'start', c: '#c0392b', s: 12 }) +
    A(300, 96, 420, 96, '#c0392b', 3) + T(430, 100, 'v_C = 3 m/s（向东）', { a: 'start', c: '#c0392b', b: 1, s: 12 }) +
    T(280, 180, '三个质点组成的系统，不受外力（图为示意）', { c: '#8a8470', s: 12 }));

  /* 哑铃：杠杆比 */
  F.dumbbell = () => svg(560, 170,
    `<rect width="560" height="170" fill="#faf8f1"/>` + L(110, 90, 450, 90, '#7a6a48', 5) +
    `<circle cx="110" cy="90" r="16" fill="#2d5fa8"/>` + T(110, 95, '1 kg', { c: '#fff', b: 1, s: 11 }) +
    `<circle cx="450" cy="90" r="26" fill="#2e8b57"/>` + T(450, 95, '3 kg', { c: '#fff', b: 1, s: 12 }) +
    T(280, 70, '质心 C 在杆上某处，r₁、r₂ 为 C 到两球球心的距离', { c: '#c0392b', s: 12 }) +
    T(280, 130, '轻杆连接两个小球（杆的质量不计）', { c: '#8a8470', s: 12 }));

  /* 两个等质量的人互换 */
  F.boatEq = () => svg(560, 205,
    `<rect width="560" height="205" fill="#eef5fb"/>` + WATER(560, 112) + BOAT(90, 470, 102) +
    P(160, 102, '#d17a2c', '乙 50 kg') + P(400, 102, '#2d5fa8', '甲 50 kg') +
    `<path d="M180 62 Q280 36 380 62" fill="none" stroke="#d17a2c" stroke-width="2" marker-end="url(#qa)" style="color:#d17a2c"/>` +
    `<path d="M380 72 Q280 96 180 72" fill="none" stroke="#2d5fa8" stroke-width="2" marker-end="url(#qa)" style="color:#2d5fa8"/>` +
    T(280, 125, '船 M', { c: '#fff', b: 1 }) + T(100, 156, '船尾', { c: '#555' }) + T(460, 156, '船头', { c: '#555' }),
    '两人质量相同，互换位置（静止的船，不计水的阻力）');

  /* 单人，船长 L */
  F.boat1 = () => svg(560, 205,
    `<rect width="560" height="205" fill="#eef5fb"/>` + WATER(560, 112) + BOAT(100, 460, 102) +
    P(150, 102, '#2d5fa8', '人 m = 60 kg') + A(175, 54, 400, 54, '#2d5fa8') + T(288, 46, '走到船头', { c: '#2d5fa8', s: 12 }) +
    DIM(100, 460, 28, '船长 L = 4 m（人从船尾走到船头）') + T(280, 128, '船 M = 140 kg', { c: '#fff', b: 1 }) +
    T(110, 156, '船尾', { c: '#555' }) + T(450, 156, '船头', { c: '#555' }), '静止的船，不计水的阻力');

  /* 小车摆球 */
  F.cartpend = () => svg(560, 230,
    `<rect width="560" height="230" fill="#faf8f1"/>` + GROUND(560, 196) +
    `<rect x="200" y="164" width="160" height="26" rx="3" fill="#b58a52" stroke="#6b4a22" stroke-width="2"/>` +
    `<circle cx="228" cy="193" r="8" fill="#444"/><circle cx="332" cy="193" r="8" fill="#444"/>` +
    L(280, 164, 280, 34, '#6b4a22', 5) + L(262, 34, 298, 34, '#6b4a22', 5) +
    L(280, 34, 192, 111, '#333', 1.8) + `<circle cx="192" cy="111" r="11" fill="#2d5fa8"/>` +
    L(280, 34, 368, 111, '#999', 1.6, '4 3') + `<circle cx="368" cy="111" r="11" fill="none" stroke="#2d5fa8" stroke-width="2" stroke-dasharray="4 3"/>` +
    L(280, 34, 280, 130, '#bbb', 1, '3 3') + `<path d="M280 70 A36 36 0 0 0 253 63" fill="none" stroke="#c0392b" stroke-width="1.5"/>` + T(262, 86, '60°', { c: '#c0392b', s: 12 }) +
    T(150, 98, '球 m = 1 kg', { c: '#2d5fa8', b: 1, s: 12 }) + T(280, 183, '车 M = 3 kg', { c: '#fff', b: 1, s: 11 }) + T(318, 70, '摆长 l = 1 m', { a: 'start', c: '#555', s: 12 }) +
    A(205, 130, 350, 130, '#2d5fa8', 1.8) + T(280, 224, '球从一侧最高点摆到另一侧最高点；光滑地面，车原来静止', { c: '#8a8470', s: 12 }));

  /* 斜劈 */
  F.wedge = () => svg(560, 236,
    `<rect width="560" height="236" fill="#faf8f1"/>` + GROUND(560, 176) +
    `<polygon points="170,176 170,66 410,176" fill="#b58a52" stroke="#6b4a22" stroke-width="2"/>` +
    `<g transform="translate(198 80) rotate(24.6)"><rect x="-16" y="-28" width="32" height="28" fill="#2d5fa8" stroke="#fff" stroke-width="1.5"/></g>` +
    T(104, 58, '滑块 m = 2 kg', { c: '#2d5fa8', b: 1, s: 12 }) + A(236, 70, 296, 97, '#2d5fa8', 2) +
    T(236, 160, '斜劈 M = 4 kg', { c: '#fff', b: 1, s: 12 }) + DIM(170, 410, 204, '底边水平宽 b = 1.5 m') +
    T(470, 100, '滑块从斜面顶端', { a: 'start', c: '#555', s: 12 }) + T(470, 120, '滑到斜面底端', { a: 'start', c: '#555', s: 12 }), '一切接触面光滑');

  /* 弹簧连接两物块 + 恒力 */
  F.springF = () => svg(560, 165,
    `<rect width="560" height="165" fill="#faf8f1"/>` + GROUND(560, 118) +
    `<rect x="130" y="76" width="56" height="42" fill="#2d5fa8" stroke="#1d3f73" stroke-width="2"/>` + T(158, 102, '1 kg', { c: '#fff', b: 1 }) +
    `<polyline fill="none" stroke="#555" stroke-width="2.5" points="186,97 200,97 208,83 222,111 236,83 250,111 264,83 278,111 292,83 300,97 316,97"/>` +
    `<rect x="316" y="66" width="72" height="52" fill="#d17a2c" stroke="#8a4f12" stroke-width="2"/>` + T(352, 98, '2 kg', { c: '#fff', b: 1 }) +
    A(80, 40, 150, 40, '#2e8b57') + T(160, 44, '二者此时都以 v₀ = 1 m/s 向右', { a: 'start', c: '#2e8b57', s: 12 }) +
    A(470, 92, 392, 92, '#c0392b', 3) + T(470, 82, 'F = 6 N', { c: '#c0392b', b: 1 }),
    '光滑水平面；轻弹簧；恒力 F 作用在 2 kg 物块上（开始时弹簧为原长）');

  /* 匀速行驶的船上互换 */
  F.boatmove = () => svg(560, 215,
    `<rect width="560" height="215" fill="#eef5fb"/>` + WATER(560, 120) + BOAT(100, 460, 110) +
    P(170, 110, '#d17a2c', '乙 40 kg') + P(390, 110, '#2d5fa8', '甲 60 kg') + DIM(170, 390, 30, '相距 5 m') +
    A(480, 70, 540, 70, '#2e8b57', 3) + T(510, 60, 'v₀ = 1.5 m/s', { c: '#2e8b57', b: 1, s: 12 }) +
    A(462, 156, 524, 156, '#c0392b', 3) + T(494, 176, '牵引力 F', { c: '#c0392b', s: 12 }) +
    A(98, 156, 36, 156, '#555', 3) + T(68, 176, '阻力 f', { c: '#555', s: 12 }) +
    T(280, 133, '船 M = 200 kg', { c: '#fff', b: 1 }), '匀速行驶中两人交换位置（F、f 恒定、大小相等）');

  /* 炮弹：一块自由下落 */
  F.shell37 = () => svg(560, 255,
    `<rect width="560" height="255" fill="#faf8f1"/>` + GROUND(560, 200) +
    `<path d="M70 200 Q220 -10 370 200" fill="none" stroke="#555" stroke-width="1.8" stroke-dasharray="5 4"/>` +
    A(70, 200, 110, 152, '#c0392b', 3) + T(116, 166, 'v₀ = 50 m/s', { a: 'start', c: '#c0392b', b: 1, s: 12 }) +
    `<path d="M108 200 A38 38 0 0 0 99 181" fill="none" stroke="#c0392b" stroke-width="1.5"/>` + T(122, 194, '37°', { a: 'start', c: '#c0392b', s: 12 }) +
    `<circle cx="220" cy="48" r="7" fill="#e8574a"/>` + T(220, 28, '最高点：爆炸成质量相等的两块', { c: '#e8574a', b: 1, s: 12 }) +
    A(214, 56, 214, 118, '#2d5fa8', 2.5) + T(198, 98, '一块速度为零', { a: 'end', c: '#2d5fa8', s: 12 }) + T(198, 114, '自由下落', { a: 'end', c: '#2d5fa8', s: 12 }) +
    A(228, 50, 310, 50, '#2e8b57', 2.5) + T(320, 54, '另一块水平飞出', { a: 'start', c: '#2e8b57', s: 12 }) +
    `<circle cx="220" cy="200" r="5" fill="#2d5fa8"/>` + `<circle cx="470" cy="200" r="5" fill="#2e8b57"/>` +
    T(56, 214, 'O', { c: '#333', b: 1, s: 12 }) + T(470, 224, 'x = ?', { c: '#c0392b', b: 1 }) + L(70, 218, 470, 218, '#888', 1, '3 3'),
    '示意图，未按比例（两块同时落地）');

  window.QFIG = F;
})();
