/* 练习题：10 道（简单 4 / 中档 4 / 难 2） */
(function () {
  'use strict';
  const host = U.$('#quizHost');
  const LV = { easy: ['简单', 8], mid: ['中档', 12], hard: ['难', 10] };
  const POOL = [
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
    },
    /* ================= 扩充题库（第二组） ================= */
    /* ---------- 简单 ---------- */
    {
      lv: 'easy', type: 'mc', fig: 'hang', q: '用细线把一块形状不规则的均匀薄板悬挂起来，静止时，悬线的延长线一定：',
      opts: ['通过板的几何中心', '通过板的质心', '通过板上最重的那一点', '与板的某条边平行'], ans: 1,
      exp: '静止时板受二力平衡：重力与线的拉力共线反向。重力的等效作用点就是<b>质心</b>，所以悬线的延长线必过质心——这就是“悬挂法”：换两个悬点，两条延长线的交点即质心。（不规则的板，几何中心没有意义，A 错。）'
    },
    {
      lv: 'easy', type: 'mc', fig: 'vcm', q: '不受外力的三个质点组成的系统，质心原来以 3 m/s 向东匀速运动。质点之间发生相互作用（碰撞、弹簧拉动等）后，系统的质心：',
      opts: ['速度变小，因为有能量损失', '仍以 3 m/s 向东匀速运动', '最终停下来', '向东做加速运动'], ans: 1,
      exp: '相互作用力都是内力，成对出现，对系统总动量没有净贡献。系统不受外力，ΣF外 = M a<sub>C</sub> = 0，质心加速度为零，保持原来的匀速直线运动。（碰撞损失的是机械能，不影响动量。）'
    },
    {
      lv: 'easy', type: 'mc', fig: 'dumbbell', q: '质量 m₁ = 1 kg、m₂ = 3 kg 的两个小球用轻杆相连，质心 C 到两球的距离分别为 r₁、r₂，则 r₁∶r₂ 为：',
      opts: ['1∶3', '3∶1', '1∶1', '1∶9'], ans: 1,
      exp: '杠杆规则：质心是“平衡点”，m₁r₁ = m₂r₂，所以 r₁∶r₂ = m₂∶m₁ = 3∶1。<b>质心靠近质量大的一端</b>。'
    },
    {
      lv: 'easy', type: 'mc', fig: 'boatEq', q: '静止在水面上的船，船头、船尾各站一人，质量相同。两人互换位置（走法任意，不计水的阻力），互换完成后，船相对原来位置：',
      opts: ['向船头方向移动了一段距离', '向船尾方向移动了一段距离', '回到原来的位置（位移为零）', '位移大小取决于两人走得快慢'], ans: 2,
      exp: '船的位移 Δx = −(m₁ − m₂)D/(M + m₁ + m₂)，m₁ = m₂ 时为 0。质心角度：两人质量相同，互换后整体质量分布与开始时完全一样，质心不动，船当然回到原处（途中船会来回晃动，但终点位移为零）。'
    },
    /* ---------- 中档 ---------- */
    {
      lv: 'mid', type: 'num', unit: 'm', ans: 1.2, fig: 'boat1', q: '质量 M = 140 kg、长 L = 4 m 的小船静止在平静水面上，质量 m = 60 kg 的人从船尾走到船头，不计水的阻力。求这一过程中船相对地面（岸）移动的距离。（单位：m）',
      sol: {
        mom: '水平方向动量守恒，累积得 M x船 + m x人 = 0（x 均对地）。<br>人对地位移 = 人对船位移 + 船位移：x人 = L + x船（取向船头为正，x船 < 0）。<br>代入：140x船 + 60(4 + x船) = 0，200x船 = −240，x船 = −1.2 m，即船向船尾方向后退 <b>1.2 m</b>。',
        com: '质心不动。人走了 L = 4 m，相当于“人船模型”：船的位移 = m·L/(M + m) = 60×4/200 = <b>1.2 m</b>（反方向）。人对地位移 = 4 − 1.2 = 2.8 m，与船位移之比 2.8∶1.2 = 7∶3 = M∶m 的反比。'
      }
    },
    {
      lv: 'mid', type: 'num', unit: 'm', ans: Math.sqrt(3) / 4, fig: 'cartpend', q: '质量 M = 3 kg 的小车静止在光滑水平面上，车上立着支架，用长 l = 1 m 的轻绳悬挂一个质量 m = 1 kg 的小球。把球拉到偏离竖直方向 60° 的位置由静止释放，球摆到另一侧同样偏离 60° 的最高点（此时车与球相对地面都瞬时静止）。求这一过程中小车相对地面移动的距离。（单位：m，保留三位小数）',
      tryit: () => { Equiv.select('cart', { M: 3, m: 1, l: 1, a: 60 }); return 'equiv'; },
      sol: {
        mom: '水平方向动量守恒：M v车 + m v球 = 0，累积得 M x车 + m x球 = 0。<br>球相对车的水平位移 = 2 l sin60° = √3 m。设球对地位移向右为 x球，车向左为 x车，则 x球 + x车 = √3，且 M x车 = m x球。<br>解得 x车 = m·√3/(M + m) = √3/4 ≈ <b>0.433 m</b>，方向与球的运动相反。',
        com: '系统水平方向质心不动。球对车的水平位移就是“人对船的位移”：2l sin60° = √3 m。<br>车的位移 = m·√3/(M + m) = √3/4 ≈ <b>0.433 m</b>（与球反向）。绳的拉力、球的机械能变化都不用管，只看质量分布。'
      }
    },
    {
      lv: 'mid', type: 'num', unit: 'm', ans: 0.5, fig: 'wedge', q: '质量 M = 4 kg 的光滑斜劈静止在光滑水平地面上，其斜面底边水平宽度 b = 1.5 m。质量 m = 2 kg 的小滑块从斜面顶端由静止滑到底端。求这一过程中斜劈相对地面移动的距离。（单位：m）',
      tryit: () => { Equiv.select('wedge', { M: 4, m: 2, b: 1.5, h: 1 }); return 'equiv'; },
      sol: {
        mom: '水平方向动量守恒（地面光滑，竖直方向有地面支持力但水平方向合外力为零）：M x劈 = m x块（大小）。<br>滑块相对斜劈的水平位移 = b，即 x块 + x劈 = b。<br>x劈 = m b/(M + m) = 2×1.5/6 = <b>0.5 m</b>（与滑块水平运动方向相反）。',
        com: '水平方向质心不动，滑块相对斜劈在水平方向走了 b = 1.5 m，把“滑块—斜劈”看成“人—船”：斜劈位移 = m b/(M + m) = <b>0.5 m</b>。<br>斜面倾角、高度都与结果无关，只有“水平相对位移”有用。'
      }
    },
    {
      lv: 'mid', type: 'num', unit: 'm', ans: 6, fig: 'springF', q: '光滑水平面上，质量 1 kg 和 2 kg 的两个物块用轻弹簧相连，原来弹簧为原长，两物块一起以 v₀ = 1 m/s 向右运动。从 t = 0 起，对 2 kg 的物块施加水平向右的恒力 F = 6 N。求 t = 2 s 内这两个物块组成的系统的质心的位移。（弹簧始终在弹性限度内，单位：m）',
      sol: {
        mom: '系统外力只有 F（弹簧弹力是内力），动量定理：Ft = p(t) − p₀，p₀ = 3×1 = 3 kg·m/s。<br>总动量 p(t) = 3 + 6t，质心速度 v<sub>C</sub> = p/(M₁ + M₂) = 1 + 2t（m/s）。<br>质心位移 = ∫₀² (1 + 2t) dt = 2 + 4 = <b>6 m</b>。',
        com: '质心运动定理：质心的加速度只与外力有关，a<sub>C</sub> = F/(1 + 2) = 2 m/s²，弹簧怎么伸缩都不影响质心。<br>x<sub>C</sub> = v₀t + ½a<sub>C</sub>t² = 1×2 + ½×2×4 = <b>6 m</b>。<br>一句话：<b>质心 = 质量为 3 kg 的一个质点受 6 N 的力</b>。'
      }
    },
    /* ---------- 难 ---------- */
    {
      lv: 'hard', type: 'num', unit: 'm', ans: 28 / 3, fig: 'boatmove', q: '质量 M = 200 kg 的船在水中以 v₀ = 1.5 m/s 沿船头方向匀速航行（牵引力 F 与水的阻力 f 恒定且大小相等）。船头站着 60 kg 的甲，船尾站着 40 kg 的乙，两人相距 5 m。某时刻起，两人在 6 s 内交换了位置（走法不限，忽略两人走动对阻力的影响）。求这 6 s 内船相对岸的位移。（单位：m，保留两位小数）',
      tryit: () => { Boat.set({ mode: 'swap', M: 200, m1: 40, m2: 60, D: 5, v0: 1.5 }); Boat.restart(); return 'boat'; },
      sol: {
        mom: '系统所受外力：牵引力 F、阻力 f，大小相等方向相反，合外力为零，总动量守恒：Σm v = (M + m₁ + m₂)v₀，对时间累积得 Σm x = Mₜ v₀ t（x 均对岸），Mₜ = 300 kg。<br>设船对岸位移为 x。甲（60 kg）走向船尾：x甲 = x − 5；乙（40 kg）走向船头：x乙 = x + 5。<br>200x + 60(x − 5) + 40(x + 5) = 300×1.5×6 = 2700 ⟹ 300x − 100 = 2700 ⟹ x = 28/3 ≈ <b>9.33 m</b>。',
        com: '合外力为零，质心匀速：6 s 内质心前进 v₀t = 9 m。<br>换到质心参考系（随质心一起运动的参考系），就是静止水面上的“两人互换”：船相对质心系向船头移动 (60 − 40)×5/300 = 1/3 m（与前面“两人互换”的题相同）。<br>船对岸位移 = 9 + 1/3 ≈ <b>9.33 m</b>。<span class="muted">（质心系的好处：先“匀速”，再“人船”，两件事分开算。）</span>'
      }
    },
    {
      lv: 'hard', type: 'num', unit: 'm', ans: 360, fig: 'shell37', q: '质量 2 kg 的炮弹从地面以 v₀ = 50 m/s 斜向上发射，与水平方向成 37°（sin37° = 0.6，cos37° = 0.8，g = 10 m/s²，不计空气阻力）。炮弹在最高点爆炸成质量相等的两块，其中一块爆炸后速度为零（竖直自由下落），另一块沿水平方向飞出，两块同时落地。求另一块落地点到发射点的水平距离。（单位：m）',
      sol: {
        mom: '最高点水平速度 v<sub>x</sub> = 50×0.8 = 40 m/s，上升时间 t = 50×0.6/10 = 3 s，最高点离发射点水平距离 40×3 = 120 m，下落时间也是 3 s。<br>爆炸水平动量守恒：2×40 = 1×0 + 1×v₂ ⟹ v₂ = 80 m/s。<br>另一块落点：120 + 80×3 = <b>360 m</b>。',
        com: '爆炸不改变质心运动。假如不爆炸，炮弹射程 R = 2×120 = 240 m；两块同时落地时，质心恰在 240 m。<br>1 kg 的一块落在 120 m 处（自由下落，水平位置不变）：1×120 + 1×x₂ = 2×240 ⟹ x₂ = <b>360 m</b>。<br>全程不用算爆炸后的速度。'
      }
    }
  ];

  /* ---- 题库抽题：每次刷新抽「没做过」的题，做完的不再出现 ---- */
  POOL.forEach((q, n) => { q.id = n; });
  const FIG_OF = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9 };   // 第一组题的配图编号（按题库序号）
  POOL.forEach(q => { if (q.fig == null && FIG_OF[q.id] != null) q.fig = FIG_OF[q.id]; });
  const NEED = { easy: 4, mid: 4, hard: 2 };
  const KEY = 'com_quiz_done_v1';
  let doneSet = new Set();
  try { doneSet = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { /* 无存储时每次都是新题 */ }
  const saveDone = () => { try { localStorage.setItem(KEY, JSON.stringify([...doneSet])); } catch (e) { /* ignore */ } };
  const shuffle = a => { a = a.slice(); for (let k = a.length - 1; k > 0; k--) { const r = Math.floor(Math.random() * (k + 1)); [a[k], a[r]] = [a[r], a[k]]; } return a; };
  let Q = [], state = [];
  const head = U.h('div', { class: 'quizbar' });
  head.innerHTML = '<span class="score" id="qzScore"></span>';
  host.appendChild(head);
  U.btn(head, '换一组新题', () => draw(), 'ghost');
  U.btn(head, '清除做题记录', () => { doneSet.clear(); saveDone(); draw(); }, 'ghost');
  const list = U.h('div'); host.appendChild(list);

  function draw() {
    Q = [];
    ['easy', 'mid', 'hard'].forEach(lv => {
      const avail = POOL.filter(q => q.lv === lv && !doneSet.has(q.id));
      Q.push(...shuffle(avail).slice(0, NEED[lv]));
    });
    state = Q.map(() => null);
    build();
  }
  function updScore() {
    const total = Q.reduce((s, q) => s + LV[q.lv][1], 0);
    const pts = Q.reduce((s, q, i) => s + (state[i] && state[i].ok ? LV[q.lv][1] : 0), 0);
    const n = state.filter(Boolean).length;
    const cnt = lv => Q.filter(q => q.lv === lv).length;
    U.$('#qzScore').innerHTML = Q.length
      ? `本组 ${Q.length} 题（简单 ${cnt('easy')} · 中档 ${cnt('mid')} · 难 ${cnt('hard')}），已答 ${n} 题，得分 <b>${pts}</b>/${total}　｜　题库进度：已做完 ${doneSet.size}/${POOL.length}（刷新页面会换成没做过的题）`
      : `题库进度：已做完 ${doneSet.size}/${POOL.length}`;
  }
  function build() {
    list.innerHTML = '';
    if (!Q.length) list.innerHTML = '<div class="q"><b>🎉 题库里的题已经全部做完了！</b><br>点上方“清除做题记录”可以重新开始。</div>';
    Q.forEach((q, i) => {
      const card = U.h('div', { class: 'q' });
      card.innerHTML = `<div class="qh"><span class="qn">${i + 1}.</span><span class="lv ${q.lv}">${LV[q.lv][0]}</span><span class="qt">${q.q}</span></div>`;
      if (window.QFIG && q.fig != null && QFIG[q.fig]) { const fg = U.h('div', { class: 'qfig' }); fg.innerHTML = QFIG[q.fig](); card.appendChild(fg); }
      const body = U.h('div', { class: 'qbody' }); card.appendChild(body);
      const fb = U.h('div', { class: 'fb' }); card.appendChild(fb);
      const show = (ok, extra) => {
        doneSet.add(q.id); saveDone();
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
  window.QUIZ_POOL = POOL;
  draw();
})();
