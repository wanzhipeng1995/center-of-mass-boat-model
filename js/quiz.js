/* 练习题：10 道（简单 4 / 中档 4 / 难 2） */
(function () {
  'use strict';
  const host = U.$('#quizHost');
  const LV = { easy: ['简单', 8], mid: ['中档', 12], hard: ['难', 10] };
  const Q = [
    /* ---------- 简单：概念 ---------- */
    {
      lv: 'easy', type: 'mc', q: '关于质心，下列说法正确的是：',
      opts: ['质心一定在物体的内部', '质量分布均匀、形状规则的物体，质心在其几何中心', '把物体倒过来放置，质心相对于物体的位置会改变', '质心就是物体上质量最大的那一点'], ans: 1,
      exp: '质心由物体的<b>质量分布</b>决定，与放置方式、有没有受力无关（C 错）；它是质量分布的“平均位置”，不是质量最大的点（D 错），也不一定在物体上，如圆环、弯曲的杆（A 错）。均匀规则物体由对称性可知质心在几何中心，B 对。'
    },
    {
      lv: 'easy', type: 'mc', q: '一个静止在光滑水平桌面上的物体，内部发生爆炸，碎片沿桌面向四面八方飞出。爆炸后这些碎片组成的系统的质心：',
      opts: ['向某一方向做匀加速运动', '向碎片飞得最快的方向运动', '仍然保持静止', '做匀速圆周运动'], ans: 2,
      exp: '爆炸力是系统内力，成对出现，不改变系统总动量；水平方向没有外力，总动量仍为零，由 Σ F外 = M a<sub>C</sub> = 0 知质心加速度为零，原来静止就保持静止。（碎片各自飞得很复杂，但质心不动。）'
    },
    {
      lv: 'easy', type: 'mc', q: '光滑水平面上放一根质量均匀的木棒，分别在“棒的中点”和“棒的一端”各施加一个大小相同、方向垂直于棒的水平力 F（只作用一小段时间）。关于棒的质心加速度，正确的是：',
      opts: ['作用在端点时，质心加速度更大', '作用在中点时，质心加速度更大', '两种情况质心加速度相同，都等于 F/m', '作用在端点时质心加速度为零'], ans: 2,
      exp: '质心运动定理：质心的加速度只由合外力和总质量决定，a<sub>C</sub> = F/m，与外力的作用点无关。作用点不在质心时，还会产生力矩使棒转动，但不改变质心的运动。'
    },
    {
      lv: 'easy', type: 'mc', q: '静止在水面上的小船，人从船尾走到船头（不计水的阻力）。下列说法正确的是：',
      opts: ['人走得越快，船后退得越多', '人对地的位移与船对地的位移大小之比等于质量之比 m人∶M船', '人走到船头停下时，船也立即停下', '人走动时船对地没有位移'], ans: 2,
      exp: '系统水平方向动量守恒（质心不动）：m人v人 = M船v船，即 m人x人 = M船x船，所以位移之比等于质量的<b>反比</b>（B 错），与走得快慢无关（A 错）；人停下时总动量为零，船也停（C 对）；船要后退（D 错）。'
    },
    /* ---------- 中档 ---------- */
    {
      lv: 'mid', type: 'num', unit: 'm', ans: 1 / 3, q: '质量 M = 200 kg 的小船静止在平静水面上，船头站着质量 60 kg 的甲，船尾站着质量 40 kg 的乙，两人相距 5 m。现两人同时（走法不限）交换位置，不计水的阻力，求这一过程中船相对地面移动的距离（单位：m，保留两位小数）。',
      tryit: () => { Boat.set({ mode: 'swap', M: 200, m1: 40, m2: 60, D: 5, v0: 0 }); Boat.restart(); return 'boat'; },
      sol: {
        mom: '取向船头为正，设船对地位移为 x。船尾乙（40 kg）走向船头，对地位移 5 + x；船头甲（60 kg）走向船尾，对地位移 −5 + x。<br>水平方向动量守恒，累积得：200x + 40(5 + x) + 60(−5 + x) = 0，<br>即 300x = 100，x = 1/3 m ≈ <b>0.33 m</b>，向船头方向。',
        com: '质心不动。把“互换”看成：两人各有 40 kg 完全对称地互换，对质量分布没有影响；<b>净效果相当于多出来的 60 − 40 = 20 kg 的人从船头走到船尾 5 m</b>，其余（船 200 kg + 2×40 kg）质量 280 kg 看作“船”。<br>人船模型：x = 20×5/(280 + 20) = <b>1/3 m ≈ 0.33 m</b>，向船头方向。'
      }
    },
    {
      lv: 'mid', type: 'num', unit: 'm', ans: 12.5, q: '质量 M = 200 kg 的气球下端挂着一架质量不计的绳梯，质量 m = 50 kg 的人站在绳梯顶端（紧靠气球），整体静止悬在离地 H = 10 m 的空中。现在人沿绳梯向下爬。为了使人能安全地爬到地面上，绳梯至少应多长？（单位：m）',
      tryit: () => { Equiv.select('balloon', { M: 200, m: 50, H: 10, Ld: 12.5 }); return 'equiv'; },
      sol: {
        mom: '系统所受浮力与重力平衡，竖直方向合外力为零，动量守恒。设人下降 h人、气球上升 h球：M h球 = m h人。<br>人要到达地面：h人 = H = 10 m，则 h球 = mH/M = 50×10/200 = 2.5 m。<br>绳梯长度 ≥ h人 + h球 = 10 + 2.5 = <b>12.5 m</b>。',
        com: '系统质心高度不变。初态质心在 10 m 处（人与气球都在 10 m 附近）。末态人在 0，设气球上升 h：200(10 + h) + 50×0 = 250×10，h = 2.5 m。人相对气球走了 10 + 2.5，故绳梯至少 <b>12.5 m</b>。'
      }
    },
    {
      lv: 'mid', type: 'num', unit: 'm', ans: 0.1, q: '质量 M = 3 kg 的半圆形光滑槽静止在光滑水平面上，槽半径 R = 0.4 m。质量 m = 1 kg 的小球从槽的左端边缘无初速释放。当小球滑到槽的最低点时，槽相对地面向左移动的距离是多少？（单位：m）',
      tryit: () => { Equiv.select('trough', { M: 3, m: 1, R: 0.4 }); return 'equiv'; },
      sol: {
        mom: '水平方向动量守恒：M v槽 = m v球，累积得 M x槽 = m x球。<br>球从边缘到最低点，相对槽水平位移为 R，故 x球 + x槽 = R。<br>解得 x槽 = mR/(M + m) = 1×0.4/4 = <b>0.1 m</b>（向左）。',
        com: '水平方向质心不动。球相对槽向右走了 R = 0.4 m，这就是“人船模型”：人（球）质量 1 kg，船（槽）质量 3 kg，走了 0.4 m。<br>船的位移 = m·R/(M + m) = <b>0.1 m</b>。（球对地位移 0.3 m，与槽位移之比 3∶1 等于质量反比。）'
      }
    },
    {
      lv: 'mid', type: 'num', unit: 'm', ans: 2, q: '光滑冰面上，甲（连同冰车 60 kg）和乙（连同冰车 40 kg）沿同一直线以相同速度 v₀ = 2 m/s 向右滑行，甲在前、乙在后，相距 10 m。两人用绳互相拉拽使两车靠近，经 3 s 两车恰好相遇。求相遇处相对甲的初始位置向前多远？（单位：m）',
      sol: {
        mom: '总动量守恒：60v甲 + 40v乙 = (60 + 40)×2 = 200 kg·m/s，但拉力大小、两人各自速度都在变，不能直接用速度求位移。必须把动量守恒对时间累积成“位移形式”：60x甲 + 40x乙 = 200t = 600（x 为各自对地位移，千万别漏掉 v₀t 这一项）。<br>相遇条件：10 + x甲 = x乙。联立得 100x甲 + 400 = 600，x甲 = <b>2 m</b>，即相遇处在甲初位置前 2 m。',
        com: '拉力是内力，质心不受影响，以 v₀ = 2 m/s 匀速运动。<br>初始质心：以乙为原点，甲在 10 m，x<sub>C</sub> = (60×10 + 40×0)/100 = 6 m。3 s 后质心在 6 + 2×3 = 12 m。两车相遇时都在质心处，即 12 m，而甲初始在 10 m，所以相遇处在甲初位置前 <b>2 m</b>。'
      }
    },
    /* ---------- 难 ---------- */
    {
      lv: 'hard', type: 'num', unit: 'm', ans: 4, q: '光滑水平地面上，质量 M = 200 kg 的平板车静止，质量 m = 50 kg 的人站在车的尾部。现对车施加水平向右的恒力 F = 100 N，同时人相对车以 u = 1 m/s 的速度匀速向右（车头方向）走，经 T = 5 s（人仍在车上）。求这段时间内车相对地面的位移。（单位：m）',
      sol: {
        mom: '对“车 + 人”系统应用动量定理：外力只有 F（地面光滑），Ft = p。<br>设车速为 v，人对地速度 v + u：Ft = Mv + m(v + u)，得 v(t) = (Ft − mu)/(M + m) = (100t − 50)/250 = 0.4t − 0.2。<br>车位移 x = ∫₀⁵ v dt = 0.2×25 − 0.2×5 = 5 − 1 = <b>4 m</b>。<br><span class="muted">（要注意人相对车的速度突然从 0 变成 u，车在 t=0 时速度跳到 −0.2 m/s，积分才对。）</span>',
        com: '质心运动定理：外力 F 作用在系统上，a<sub>C</sub> = F/(M + m) = 0.4 m/s²，质心位移 ½a<sub>C</sub>T² = 5 m。<br>人相对车向前走了 uT = 5 m，质量比：车比质心“退”了 m·5/(M + m) = 50×5/250 = 1 m。<br>车位移 = 质心位移 − 1 = 5 − 1 = <b>4 m</b>。<br>一句话：<b>车 = 质心的匀加速运动 + 人船模型的退后</b>。'
      }
    },
    {
      lv: 'hard', type: 'num', unit: 'm', ans: 1320, q: '质量 3 kg 的炮弹从地面以 v₀ = 100 m/s 斜向上发射，与水平方向夹角 53°（sin53° = 0.8，cos53° = 0.6，g = 10 m/s²，不计空气阻力）。炮弹在最高点爆炸成质量 1 kg 和 2 kg 的两块，两块都沿水平方向飞出，且 1 kg 的一块落在发射点同侧（炮弹飞行的方向）后方、距发射点 240 m 处。求 2 kg 的一块落地点到发射点的水平距离。（单位：m）',
      sol: {
        mom: '最高点：水平速度 v<sub>x</sub> = v₀cos53° = 60 m/s，上升时间 t = 8 s，到最高点水平距离 480 m，高度 320 m，下落时间也是 8 s。<br>1 kg 碎片落点距发射点 240 m：在 480 m 的正下方“后退”了 240 m，所以爆炸后水平速度 v₁ = −240/8 = −30 m/s。<br>爆炸水平动量守恒：3×60 = 1×(−30) + 2v₂ ⟹ v₂ = 105 m/s。<br>2 kg 碎片落点：480 + 105×8 = <b>1320 m</b>。',
        com: '爆炸力是内力，质心的运动不受影响，仍按原抛物线运动，且两块落地前（竖直速度都为零，同时落地）质心一直在原抛物线上。两块同时落地时，质心恰到原落点：x<sub>C</sub> = 2×480 = 960 m。<br>3×960 = 1×240 + 2×x₂ ⟹ x₂ = (2880 − 240)/2 = <b>1320 m</b>。<br>不需要求爆炸速度，一步到位。<br><span class="muted">（条件：两块同时落地，落地前质心一直只受重力。）</span>'
      }
    }
  ];

  let score = 0, done = 0;
  const state = Q.map(() => null);
  const head = U.h('div', { class: 'quizbar' });
  head.innerHTML = '<span class="score" id="qzScore"></span>';
  host.appendChild(head);
  U.btn(head, '重新作答', () => { state.fill(null); build(); }, 'ghost');
  const list = U.h('div'); host.appendChild(list);

  function updScore() {
    const pts = Q.reduce((s, q, i) => s + (state[i] && state[i].ok ? LV[q.lv][1] : 0), 0);
    const n = state.filter(Boolean).length;
    U.$('#qzScore').innerHTML = `共 10 题（简单 4 · 中档 4 · 难 2），已答 ${n} 题，得分 <b>${pts}</b>/100（简单 8 分、中档 12 分、难 10 分）`;
  }
  function build() {
    list.innerHTML = '';
    Q.forEach((q, i) => {
      const card = U.h('div', { class: 'q' });
      card.innerHTML = `<div class="qh"><span class="qn">${i + 1}.</span><span class="lv ${q.lv}">${LV[q.lv][0]}</span><span class="qt">${q.q}</span></div>`;
      if (window.QFIG && QFIG[i]) { const fg = U.h('div', { class: 'qfig' }); fg.innerHTML = QFIG[i](); card.appendChild(fg); }
      const body = U.h('div', { class: 'qbody' }); card.appendChild(body);
      const fb = U.h('div', { class: 'fb' }); card.appendChild(fb);
      const show = (ok, extra) => {
        fb.classList.add('show');
        let h = `<div class="res ${ok ? 'ok' : 'no'}">${ok ? '✔ 回答正确' : '✘ 回答错误'}${extra || ''}</div>`;
        if (q.type === 'mc') h += `<p>${q.exp}</p>`;
        else h += `<div class="cols"><div><h5>动量（定理）法</h5><p>${q.sol.mom}</p></div><div><h5>质心视角</h5><p>${q.sol.com}</p></div></div>`;
        fb.innerHTML = h;
      };
      if (q.type === 'mc') {
        const opts = U.h('div', { class: 'opts' });
        q.opts.forEach((t, k) => {
          const b = U.h('button', { class: 'opt', type: 'button' }, `${'ABCD'[k]}. ${t}`);
          b.onclick = () => {
            if (state[i]) return;
            state[i] = { ok: k === q.ans, k };
            [...opts.children].forEach((x, n) => { if (n === q.ans) x.classList.add('right'); else if (n === k) x.classList.add('wrong'); });
            show(k === q.ans); updScore();
          };
          opts.appendChild(b);
        });
        body.appendChild(opts);
      } else {
        const row = U.h('div', { class: 'ansrow' });
        row.innerHTML = `<span>答案：</span><input type="text" inputmode="decimal" placeholder="输入数值"> <span>${q.unit}</span>`;
        const inp = row.querySelector('input');
        const sub = U.btn(row, '提交', () => {
          if (state[i]) return;
          const v = parseFloat(inp.value.replace(/[^0-9eE.+\-]/g, ''));
          if (isNaN(v)) { inp.focus(); return; }
          const ok = Math.abs(v - q.ans) <= Math.max(0.02 * Math.abs(q.ans), 0.005);
          state[i] = { ok, v }; inp.disabled = true; sub.disabled = true;
          show(ok, ok ? '' : `（正确答案 ≈ ${U.fmt(q.ans, q.ans < 1 ? 3 : 1)} ${q.unit}）`); updScore();
        });
        const peek = U.btn(row, '看答案', () => { if (state[i]) return; state[i] = { ok: false, v: null }; inp.disabled = true; sub.disabled = true; show(false, `（答案 ${U.fmt(q.ans, q.ans < 1 ? 3 : 1)} ${q.unit}）`); updScore(); }, 'ghost');
        body.appendChild(row);
        if (q.tryit) { U.btn(row, '到演示里验证 ↑', () => { const w = q.tryit(); const id = w === 'boat' ? 'boat' : 'equiv'; document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 'ghost'); }
      }
      list.appendChild(card);
      if (state[i]) { /* 重新渲染已答状态 */ }
    });
    updScore();
  }
  build();
})();
