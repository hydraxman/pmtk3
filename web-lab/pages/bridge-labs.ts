import type { ChapterGuide } from './content';
import { bridgeChapters } from './curriculum';

export const bridgeLabs = [
  { chapter: '9', id: 'glm', title: '线性得分怎样变成均值？' },
  { chapter: '20', id: 'elimination', title: '把四条路径折成两条消息' },
  { chapter: '22', id: 'ep', title: '只知道比赛赢了，怎样更新分差？' },
];

const lessons: Record<string, Pick<ChapterGuide, 'title' | 'formula' | 'summary' | 'intuition' | 'lookFor' | 'prerequisites'>> = {
  '9': {
    title: '广义线性模型与指数族', formula: 'g(μ) = η = xᵀβ，μ = E[Y | x]',
    summary: '在单位离散尺度的一参数指数族里，log p(y|θ) = yθ − A(θ) + log h(y)。对归一化条件求导得 E[Y] = A′(θ)。令自然参数 θ 等于线性得分 η，就是典范链接。',
    intuition: '泊松分布里 A(θ) = exp(θ)，所以均值是 exp(η)。伯努利分布里 A(θ) = log(1 + exp θ)，求导正好得到 sigmoid。',
    lookFor: ['把 η 调到负数。温度可以低于零，概率和人数不行。', '变换的是条件均值。泊松回归没有先对观测人数取对数，零客流也可以使用。'],
    prerequisites: '条件期望、对数、逻辑回归',
  },
  '20': {
    title: '图模型的精确推断', formula: 'p(c) = ∑b p(c | b) ∑a p(b | a) p(a)',
    summary: '把联合分布写成小因子之积，利用乘法对加法的分配律，把不含待消变量的因子移到求和号外。在链上反复执行，正是第 17 章的前向递推。',
    intuition: '消去甲不是令甲等于最可能的状态，而是把它的两种可能都算进去。两条颜色相同的路径，到了乙站就能合并。',
    lookFor: ['若两种甲站状态到乙站的转移概率相同，甲站的初始晚点率还重要吗？', '若有一条从甲直达丙的额外依赖，乙站原来的两行消息还够用吗？'],
    prerequisites: '全概率公式、条件独立、因子分解',
  },
  '22': {
    title: '进阶变分推断：从有环传播到期望传播', formula: '腔分布正比于 q 除以旧因子；倾斜分布正比于腔分布乘真实因子',
    summary: '在简化的胜负模型里，先移除本场比赛的旧近似。若余下信息给出分差 X ∼ N(m,1)，一场胜利只告诉我们 X > 0。用这一条件截断高斯，得到倾斜分布。',
    intuition: '令 λ = φ(m)/Φ(m)，其中 φ 和 Φ 分别是标准正态密度与分布函数。截断后的均值为 m + λ，方差为 1 − λ(m + λ)。用高斯匹配这两个矩，就是一次局部投影。',
    lookFor: ['把 m 调成负值，看看爆冷之后均值要向右移动多远。', '虚线在零左边仍有面积。这是高斯近似带来的误差，不是已知获胜后仍然会输。'],
    prerequisites: '高斯分布、条件密度和 KL 散度',
  },
};

export function bridgeGuide(key: string): ChapterGuide & { count: number } {
  const bridge = bridgeChapters[key];
  const lesson = lessons[key];
  return { ...lesson, key, number: Number(key), english: bridge.english, subtitle: bridge.note, symbols: lesson.formula, count: 0 };
}

export const bridgeExamples: Record<string, [string, string][]> = {
  '9': [['logregBinaryDemo', '给二分类换一组基函数'], ['poissonPlotDemo', '第 2 章 · 泊松计数的形状']],
  '20': [['mrf2ChainInferDemo', '在链上做精确推断'], ['casinoDemo', '第 17 章 · 前向消息与平滑']],
  '22': [['trueskillPlot', '胜负消息的两个修正函数'], ['trueskillDemo', '从胜负关系估计实力'], ['alarmBelPropDemo', '比较有环消息的更新次序']],
};

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
const links = [
  { name: '高斯 · 气温', fn: (x: number) => x, formula: 'μ = η', unit: '℃', change: 'η 每增加 1，均值升高 1℃。' },
  { name: '伯努利 · 下雨', fn: (x: number) => 1 / (1 + Math.exp(-x)), formula: 'μ = 1/(1 + exp(−η))', unit: '', change: 'η 每增加 1，雨与不雨的赔率乘以 e。' },
  { name: '泊松 · 客流', fn: Math.exp, formula: 'μ = exp(η)', unit: ' 人/小时', change: 'η 每增加 1，平均客流就乘以 e。' },
];

export function relay(late: number, persists: number) {
  const paths = [1 - late, late].flatMap((a, i) => {
    const b = i ? persists : 0.1;
    return [a * (1 - b), a * b];
  });
  const b = [paths[0] + paths[2], paths[1] + paths[3]];
  const direct = paths.reduce((s, ab, i) => s + ab * (i % 2 ? 0.8 : 0.05), 0);
  return { paths, b, direct, message: b[0] * 0.05 + b[1] * 0.8 };
}

const density = (x: number) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);

export function winUpdate(m: number) {
  // Symmetry and Simpson quadrature, m within [-2, 2].
  const h = m / 100;
  let integral = density(0) + density(m);
  for (let i = 1; i < 100; i++) integral += (i % 2 ? 4 : 2) * density(i * h);
  const prob = 0.5 + integral * h / 3;
  const shift = density(m) / prob;
  return { prob, mean: m + shift, variance: 1 - shift * (m + shift) };
}

function plot(left: number, right: number, low: number, high: number, curves: ((x: number) => number)[], mark: number, label: string) {
  const sx = (x: number) => 42 + 412 * (x - left) / (right - left);
  const sy = (y: number) => 184 - 157 * (y - low) / (high - low);
  return `<svg viewBox="0 0 480 222" role="img" aria-label="${label}">
    ${[high, (high + low) / 2, low].map(y => `<path d="M42 ${sy(y)}H454" stroke="#dce4de"/><text x="34" y="${sy(y) + 5}" text-anchor="end">${+y.toFixed(1)}</text>`).join('')}
    <path d="M${sx(0)} 23V184M42 ${sy(0)}H454" stroke="#91a99d"/>
    ${[left, 0, right].map(x => `<text x="${sx(x)}" y="206" text-anchor="middle">${x}</text>`).join('')}
    ${curves.map((fn, j) => `<polyline fill="none" stroke="${['#146b58', '#be5b2f', '#8c9c97'][j]}" stroke-width="${j === 2 ? 1.8 : 3}" stroke-dasharray="${j ? '6 4' : 'none'}" points="${Array.from({ length: 241 }, (_, i) => {
      const x = left + (right - left) * i / 240;
      return `${sx(x).toFixed(2)},${sy(fn(x)).toFixed(2)}`;
    }).join(' ')}"/>`).join('')}
    <path d="M${sx(mark)} 184V${sy(curves[0](mark))}" stroke="#b4703c" stroke-dasharray="4 4"/>
    <circle cx="${sx(mark)}" cy="${sy(curves[0](mark))}" r="5" fill="#b95a2f" stroke="white"/></svg>`;
}

export function renderBridgeLab(chapter: string) {
  const lab = bridgeLabs.find(l => l.chapter === chapter);
  if (!lab) return '';
  const range = (title: string, start: number, min: number, max: number, step: number) =>
    `<label><span>${title} <output></output></span><input type="range" min="${min}" max="${max}" step="${step}" value="${start}" aria-label="${title}"></label>`;
  const controls = chapter === '9'
    ? `<div class="bc-switch">${links.map((l, i) => `<button type="button" aria-pressed="${i === 2}">${l.name}</button>`).join('')}</div>${range('线性得分 η', 0, -2, 2, 0.05)}`
    : chapter === '20'
      ? `${range('甲站晚到率', 0.3, 0, 1, 0.05)}${range('甲晚到时，乙也晚到的概率', 0.7, 0, 1, 0.05)}<p>甲准时，乙晚到率为 10%。乙准时，丙晚到率为 5%；乙晚到，丙晚到率升至 80%。</p>`
      : `${range('赛前分差均值 m', 0, -2, 2, 0.1)}<p>假设分差标准差为 1。你只知道这场赢了，没有看见比分。把均值向左拖，模拟一次爆冷。</p>`;
  return `<section class="ilab-card bc-lab" data-bridge-lab="${lab.id}">
    <p class="section-tag">第 ${chapter} 章 · 手算与验证</p><h3>${lab.title}</h3>
    <div class="bc-grid"><div class="bc-controls">${controls}</div><div class="bc-chart"></div></div>
    <div class="bc-answer" aria-live="polite"></div></section>`;
}

export function mountBridgeLabs(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('[data-bridge-lab]').forEach(card => {
    const sliders = [...card.querySelectorAll('input')];
    const buttons = [...card.querySelectorAll('button')];
    const chart = card.querySelector<HTMLElement>('.bc-chart')!;
    const result = card.querySelector<HTMLElement>('.bc-answer')!;
    const draw = () => {
      const [x, y] = sliders.map(input => {
        const v = input.valueAsNumber;
        input.closest('label')!.querySelector('output')!.value = sliders.length === 2 ? pct(v) : v.toFixed(2);
        return v;
      });
      if (card.dataset.bridgeLab === 'glm') {
        const i = buttons.findIndex(btn => btn.getAttribute('aria-pressed') === 'true');
        const l = links[i];
        chart.innerHTML = plot(-2, 2, i ? 0 : -2, [2, 1, 8][i], [l.fn], x, `${l.name}的逆链接曲线`) +
          '<small>横轴：线性得分 η　纵轴：条件均值 μ（各图刻度不同）</small>';
        result.innerHTML = `<strong>${l.formula} = ${l.fn(x).toFixed(3)}${l.unit}</strong>　${l.change}`;
      } else if (card.dataset.bridgeLab === 'elimination') {
        const { paths, b, direct, message } = relay(x, y);
        chart.innerHTML = `<table><caption>甲、乙两站的联合概率</caption><thead><tr><th>四条路径</th><th>乙准时</th><th>乙晚到</th></tr></thead>
          <tbody>${['甲准时', '甲晚到'].map((label, i) => `<tr><th>${label}</th><td>${pct(paths[2 * i])}</td><td>${pct(paths[2 * i + 1])}</td></tr>`).join('')}
          <tr><th>按列求和 ↓</th><td>${pct(b[0])}</td><td>${pct(b[1])}</td></tr></tbody></table>`;
        result.innerHTML = `<strong>丙站晚到：${pct(message)}</strong>　${pct(b[0])} × 5% + ${pct(b[1])} × 80%<br>逐条路径枚举也得到 ${pct(direct)}。把第二个滑块调到 10%，再移动第一个滑块试试。`;
      } else {
        const { prob, mean, variance } = winUpdate(x);
        const sd = Math.sqrt(variance);
        const post = (v: number) => v < 0 ? 0 : density(v - x) / prob;
        chart.innerHTML = plot(-4, 6, 0, Math.max(post(Math.max(x, 0)), density(0) / sd) * 1.1,
          [post, v => density((v - mean) / sd) / sd, v => density(v - x)], mean, '胜利条件下的分差密度与高斯近似') +
          '<small>分差 →　灰线：赛前　绿线：获胜后　橙虚线：矩匹配高斯</small>';
        result.innerHTML = `<strong>赛前胜率 ${pct(prob)}　更新后均值 ${mean.toFixed(3)}，方差 ${variance.toFixed(3)}</strong><br>绿线和橙线有相同的均值、方差。留意零左边：只有绿线在那里严格为零。`;
      }
    };
    sliders.forEach(s => s.addEventListener('input', draw));
    buttons.forEach(btn => btn.addEventListener('click', () => {
      buttons.forEach(other => other.setAttribute('aria-pressed', String(other === btn)));
      draw();
    }));
    draw();
  });
}
