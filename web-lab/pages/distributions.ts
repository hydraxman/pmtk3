type Family = {
  name: string;
  english: string;
  role: string;
  glyph: string;
  intro: string;
  equations: string[];
  note: string;
  chapter: 2 | 3 | 4;
  demo: [id: string, title: string];
};

const chapters = { 2: '概率基础', 3: '离散数据生成模型', 4: '高斯模型' };

function bars(...heights: number[]) {
  const step = 36 / heights.length;
  return heights.map((height, i) =>
    `<rect x="${3 + step * i}" y="${24 - height}" width="${step - 2}" height="${height}" rx="1"/>`).join('');
}

// In reading order: the middle column contains priors, the others observations or predictions.
const families = {
  categorical: {
    name: '类别', english: 'Categorical', role: '离散观测 · 一次选择',
    glyph: bars(6, 19, 11, 4),
    intro: '一杯饮料选哪种甜度？一次只选一类，πⱼ 是选中第 j 类的概率。',
    equations: ['P(X = j | π) = πⱼ', 'πⱼ ≥ 0，∑ⱼ πⱼ = 1'],
    note: '若先验为 Dir(α)，观察到第 j 类后，只给 αⱼ 加 1。把类别写成只有第 j 位为 1 的向量，就得到一次试验的多项计数。',
    chapter: 2, demo: ['discreteProbDistFig', '均匀与退化的类别概率'],
  },
  dirichlet: {
    name: '狄利克雷', english: 'Dirichlet', role: '连续先验 · 概率向量',
    glyph: '<path d="M3 23 20 2 37 23Z M10 20 21 8 30 20Z"/><circle cx="22" cy="16" r="2.4"/>',
    intro: '不是为每种甜度各猜一个独立的概率，而是为总和等于 1 的整组概率 π 建模。各 αⱼ > 0。',
    equations: ['π ∼ Dir(α)，f(π) ∝ ∏ⱼ πⱼ<sup>αⱼ−1</sup>', 'π | c ∼ Dir(α + c)'],
    note: 'c 是各类的计数向量。后验中第 j 类的平均份额是 (αⱼ + cⱼ) / ∑ᵢ(αᵢ + cᵢ)。没被选过的类别仍保留正的预测概率。',
    chapter: 2, demo: ['dirichletHistogramDemo', '不同浓度下的概率向量'],
  },
  multinomial: {
    name: '多项', english: 'Multinomial', role: '离散观测 · 分组计数',
    glyph: bars(15, 9, 19, 5, 11),
    intro: '给定同一个概率向量 π，记录 n 次独立选择中每一类出现的次数，不记录顺序。',
    equations: ['cⱼ ∈ {0, 1, …}，∑ⱼ cⱼ = n', 'P(c | π) = n! ∏ⱼ (πⱼ<sup>cⱼ</sup> / cⱼ!)'],
    note: '每个分量单独看都是 Bin(n, πⱼ)，但计数之和固定，分量一般不独立。用 Dir(α) 作先验，更新时把各类计数加到对应的 αⱼ 上。',
    chapter: 3, demo: ['multinomSamplePlotDemo', '五类多项计数抽样'],
  },
  bernoulli: {
    name: '伯努利', english: 'Bernoulli', role: '离散观测 · 一次是非',
    glyph: bars(7, 19),
    intro: '一位顾客是否自带杯子？带记为 1，不带记为 0。p 是一次试验中结果为 1 的概率。',
    equations: ['X ∈ {0, 1}，0 ≤ p ≤ 1', 'P(X = x | p) = p<sup>x</sup>(1 − p)<sup>1−x</sup>'],
    note: '从 Beta(a, b) 开始，每见到一个 1 就给 a 加 1，每见到一个 0 就给 b 加 1。若给定 p 后各次独立，逐次更新与汇总后更新等价。',
    chapter: 3, demo: ['bernoulliBetaSequentialUpdate', '伯努利观测的逐次更新'],
  },
  beta: {
    name: '贝塔', english: 'Beta', role: '连续先验 · 单个概率',
    glyph: '<path d="M2 24C5 23 5 4 13 4S26 23 38 24"/>',
    intro: '顾客自带杯子的概率 p 在 0 和 1 之间。用 a, b > 0 描述对这个概率的先验认识。',
    equations: ['f(p) ∝ p<sup>a−1</sup>(1 − p)<sup>b−1</sup>', 'p | k, n ∼ Beta(a + k, b + n − k)'],
    note: 'n 位顾客中有 k 位自带杯子。下一位也自带的预测概率是后验均值 (a + k) / (a + b + n)。保持 a:b 不变时，a + b 越大，先验影响越大。',
    chapter: 3, demo: ['binomialBetaPosteriorDemo', '比较不同先验下的后验'],
  },
  binomial: {
    name: '二项', english: 'Binomial', role: '离散观测 · 固定次数',
    glyph: bars(2, 7, 16, 21, 16, 7, 2),
    intro: '在 n 次条件独立、成功概率同为 p 的试验中，只数成功次数 k。这里 n 固定，0 ≤ k ≤ n。',
    equations: ['k ∼ Bin(n, p)', 'P(k | p) = C(n, k) p<sup>k</sup>(1 − p)<sup>n−k</sup>'],
    note: '选择哪 k 次成功有 C(n, k) 种方式。它与 p 无关，所以从 Beta(a, b) 更新后仍是 Beta，两个参数分别加上成功和失败次数。',
    chapter: 2, demo: ['binomDistPlot', '二项分布的概率柱图'],
  },
  negative: {
    name: '负二项', english: 'Negative binomial', role: '离散预测 · 速率未知',
    glyph: bars(6, 14, 20, 17, 13, 8, 5, 3, 2),
    intro: '把泊松速率的不确定性也算进去。这里 NB(r, p) 数的是第 r 次成功前的失败次数（整数 r 时），也允许实数 r > 0。',
    equations: ['P(Y = k) = Γ(k + r) p<sup>r</sup>(1 − p)<sup>k</sup> / [Γ(r) k!]', 'E[Y] = r(1 − p) / p，Var[Y] = E[Y] / p'],
    note: 'k 为非负整数，0 < p < 1。若速率后验是 Gamma(a, b)（形状、率），接下来 h 个时间单位的订单数服从 NB(a, b / (b + h))。下方源码用 θ = 1 − p。',
    chapter: 2, demo: ['negBinomDemo', '负二项与二项的形状对比'],
  },
  gamma: {
    name: '伽马', english: 'Gamma', role: '连续先验 · 事件速率',
    glyph: '<path d="M2 24C5 24 5 3 11 3C18 3 15 21 38 24"/>',
    intro: '早餐摊每 10 分钟平均接几单？用 Gamma(a, b) 描述未知速率 λ > 0。a 是形状，b 是率，不是尺度；两者都为正。',
    equations: ['f(λ) ∝ λ<sup>a−1</sup> e<sup>−bλ</sup>，E[λ] = a / b', 'λ | y, t ∼ Gamma(a + y, b + t)'],
    note: '若 t 个时间单位内接到 y 单，就把单数加到形状，把时长加到率。要预测下一段的单数，还要对所有可能的 λ 加权平均。',
    chapter: 2, demo: ['gammaPlotDemo', '伽马密度的形状变化'],
  },
  poisson: {
    name: '泊松', english: 'Poisson', role: '离散观测 · 固定时长',
    glyph: bars(5, 14, 20, 18, 12, 6, 3, 1),
    intro: '在速率 λ 恒定的泊松过程中，观察 t 个时间单位的订单数。λ 是单位时间的平均单数，λt 才是这段时间的期望单数。',
    equations: ['Y | λ ∼ Pois(λt)，y = 0, 1, …', 'P(Y = y | λ) = e<sup>−λt</sup>(λt)<sup>y</sup> / y!'],
    note: '给定 λ 后，均值和方差都是 λt。以形状、率记参数，先验 Gamma(a, b) 更新为 Gamma(a + y, b + t)。图中两条极限线取 t = 1。',
    chapter: 2, demo: ['poissonPlotDemo', '不同速率下的泊松计数'],
  },
  student: {
    name: '学生 t', english: 'Student-t', role: '连续预测 · 均值与方差未知',
    glyph: '<path d="M2 22C16 21 15 4 20 4S24 21 38 22"/>',
    intro: '估计下一杯饮料的灌装误差时，若均值和方差都不确定，预测的尾部会比高斯更厚。',
    equations: ['X = m + sT，T ∼ t<sub>ν</sub>，ν, s > 0', 'Var[X] = s²ν / (ν − 2)　(ν > 2)'],
    note: 'm 是位置，s 是尺度而非标准差。若 NIX 后验参数为 (m′, κ′, ν′, s′²)，下一次观测的 t 分布自由度为 ν′，位置为 m′，尺度为 s′√(1 + 1/κ′)。',
    chapter: 2, demo: ['studentLaplacePdfPlot', '对照高斯、t 与拉普拉斯的尾部'],
  },
  nix: {
    name: '联合先验', english: 'NIX', role: '连续先验 · 均值与方差',
    glyph: '<path d="M20 24C14 24 5 16 6 9C7 0 33 0 34 9C35 16 26 24 20 24Z M20 20C15 20 8 9 20 9S25 20 20 20Z"/>',
    intro: 'NIX(m, κ, ν, s²) 同时描述高斯均值与方差。κ, ν, s² > 0。先抽方差，再按它确定均值的条件方差。',
    equations: ['σ² = νs² / Q，Q ∼ χ²<sub>ν</sub>', 'μ | σ² ∼ N(m, σ²/κ)'],
    note: '给定 μ, σ²，独立观察 n ≥ 1 杯的误差，均值为 x̄。后验仍为 NIX，κ′ = κ + n，ν′ = ν + n。',
    chapter: 4, demo: ['NIXdemo2', '比较三组 NIX 联合密度'],
  },
  gaussian: {
    name: '高斯', english: 'Gaussian', role: '连续观测 · 方差已知时也作先验',
    glyph: '<path d="M2 24C13 24 12 3 20 3S27 24 38 24"/>',
    intro: '已知灌装误差的方差 σ²，只估计均值 μ。给定 μ，各杯误差独立服从 N(μ, σ²)，先验 μ ∼ N(m, v)。第二参数均为方差。',
    equations: ['v′ = (1/v + n/σ²)<sup>−1</sup>', 'm′ = v′ (m/v + ∑ᵢ xᵢ/σ²)'],
    note: '看过 n 杯后，μ 的后验为 N(m′, v′)。精度（方差的倒数）相加，对应图中的自环。若连 σ² 也未知，改用 NIX 联合先验。',
    chapter: 4, demo: ['gaussInferParamsMean1d', '已知方差时推断高斯均值'],
  },
} satisfies Record<string, Family>;

type NodeId = keyof typeof families;
const ids = Object.keys(families) as NodeId[];
const kinds = { pair: '共轭', special: '特例', limit: '极限', predict: '后验预测' };
type Kind = keyof typeof kinds;
type Edge = {
  from: NodeId;
  to: NodeId;
  kind: Kind;
  text: string;
  path: string;
  label?: [x: number, y: number, value: string];
  tip?: [x: number, y: number];
};

// Coordinates match the four rows of native controls. Curves go around, not through, the priors.
const edges: Edge[] = [
  { from: 'dirichlet', to: 'categorical', kind: 'pair', text: '类别观测更新狄利克雷的单个分量', path: 'M355 70H285' },
  { from: 'dirichlet', to: 'multinomial', kind: 'pair', text: '多项计数逐项加到狄利克雷参数上', path: 'M645 70H715' },
  { from: 'beta', to: 'bernoulli', kind: 'pair', text: '一次伯努利观测更新贝塔先验', path: 'M355 186H285' },
  { from: 'beta', to: 'binomial', kind: 'pair', text: '二项计数更新贝塔先验', path: 'M645 186H715' },
  { from: 'gamma', to: 'poisson', kind: 'pair', text: '泊松计数更新速率的伽马先验', path: 'M645 302H715' },
  { from: 'nix', to: 'gaussian', kind: 'pair', text: '高斯的均值与方差均未知：用 NIX', path: 'M645 418H715' },
  { from: 'gaussian', to: 'gaussian', kind: 'pair', text: '方差已知：高斯先验只更新均值', path: 'M839 456V464Q839 481 868 481H951Q980 481 980 464V456', label: [910, 481, '仅 μ'] },
  { from: 'multinomial', to: 'categorical', kind: 'special', text: 'n = 1：多项计数即类别的独热编码', path: 'M860 36V30Q860 12 826 12H174Q140 12 140 30V34', label: [500, 12, 'n = 1'], tip: [140, 34] },
  { from: 'categorical', to: 'bernoulli', kind: 'special', text: '两类选一，编码为 0/1 即伯努利', path: 'M140 104V150', label: [140, 128, 'K = 2'] },
  { from: 'dirichlet', to: 'beta', kind: 'special', text: '两类狄利克雷的第一分量服从贝塔', path: 'M500 104V150', label: [500, 128, 'K = 2'] },
  { from: 'multinomial', to: 'binomial', kind: 'special', text: '两类多项中，第一类计数服从二项', path: 'M860 104V150', label: [860, 128, 'K = 2'] },
  { from: 'binomial', to: 'bernoulli', kind: 'special', text: 'n = 1：二项即伯努利', path: 'M763 220V226Q763 244 729 244H174Q140 244 140 226V222', label: [461, 244, 'n = 1'], tip: [140, 222] },
  { from: 'binomial', to: 'poisson', kind: 'limit', text: 'n → ∞ 且 np → λ：二项趋于泊松', path: 'M900 220V266', label: [900, 244, 'np → λ'] },
  { from: 'poisson', to: 'gaussian', kind: 'limit', text: 'Y ∼ Pois(λ)，λ → ∞ 时 (Y − λ)/√λ 趋于标准高斯', path: 'M860 336V382', label: [860, 360, '标准化'] },
  { from: 'student', to: 'gaussian', kind: 'limit', text: '自由度趋于无穷：标准 t 趋于标准高斯', path: 'M140 452V463Q140 481 174 481H729Q763 481 763 463V454', label: [461, 481, 'ν → ∞'], tip: [763, 454] },
  { from: 'gamma', to: 'negative', kind: 'predict', text: '对速率的伽马后验积分，得到负二项', path: 'M360 302H283' },
  { from: 'nix', to: 'student', kind: 'predict', text: '对 NIX 后验积分，得到学生 t', path: 'M360 418H283' },
];

function line(kind: Kind, path: string, vertical = false) {
  const start = kind === 'pair' ? 'marker-start="url(#df-pair)"' : '';
  const end = vertical ? '' : `marker-end="url(#df-${kind})"`;
  return `<path class="df-line df-${kind}" d="${path}" ${start} ${end}/>`;
}

function touches(edge: Edge, id: NodeId) {
  return edge.from === id || edge.to === id;
}

function drawEdges(id: NodeId) {
  // Keep labels and vertical arrowheads in CSS pixels even when the sheet is very narrow.
  const paths: string[] = [], labels: string[] = [];
  for (const edge of edges) {
    const state = touches(edge, id) ? 'df-lit' : 'df-faint';
    const vertical = edge.kind === 'special' || edge.kind === 'limit';
    paths.push(`<g class="${state}">${line(edge.kind, edge.path, vertical)}</g>`);
    if (!edge.label) continue;
    const [x, y, label] = edge.label;
    const percentY = (value: number) => `${100 * value / 496}%`;
    labels.push(`<text x="${x / 10}%" y="${percentY(y)}" dy=".34em" class="df-${edge.kind}">${label}</text>`);
    if (vertical) {
      const [endX, endY] = edge.tip ?? [x, y + 22];
      const flip = endY < y ? -1 : 1;
      labels.push(`<svg x="${endX / 10}%" y="${percentY(endY)}" width="1" height="1" overflow="visible"
        class="${state} df-${edge.kind}"><path fill="currentColor" transform="scale(1 ${flip})" d="M-5 -8 0 1 5 -8Z"/></svg>`);
    }
  }
  return `<svg class="df-wires" aria-hidden="true">
    <defs>
      <marker id="df-pair" class="df-pair" markerWidth="4" markerHeight="4" refX="2" refY="2"><circle cx="2" cy="2" r="1.7"/></marker>
      <marker id="df-special" class="df-special" markerWidth="6" markerHeight="6" refX="5.5" refY="3" orient="auto"><path d="M0 0 6 3 0 6Z"/></marker>
      <marker id="df-limit" class="df-limit" markerWidth="6" markerHeight="6" refX="5.5" refY="3" orient="auto"><path d="M0 0 6 3 0 6Z"/></marker>
      <marker id="df-predict" class="df-predict" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 6 3 0 6V4.5L3 3 0 1.5Z"/></marker>
    </defs>
    <svg width="100%" height="100%" viewBox="0 0 1000 496" preserveAspectRatio="none">${paths.join('')}</svg>
    ${labels.join('')}
  </svg>`;
}

function nodeState(id: NodeId, selected: NodeId) {
  if (id === selected) return 'active';
  return edges.some(edge => touches(edge, id) && touches(edge, selected)) ? 'near' : 'other';
}

function renderMap(selected: NodeId) {
  const nodes = ids.map(id => {
    const { name, english, glyph } = families[id];
    return `<button type="button" role="radio" data-node="${id}" data-state="${nodeState(id, selected)}"
        aria-checked="${id === selected}" tabindex="${id === selected ? 0 : -1}" aria-controls="df-entry">
      <svg viewBox="0 0 40 26" aria-hidden="true">${glyph}</svg>
      <span>${name}<small lang="en">${id === 'negative' ? 'NB' : english}</small></span>
    </button>`;
  });
  return `<div class="df-sheet">
    <div class="df-map" role="radiogroup" aria-label="选择分布" aria-describedby="df-hint">
      <div class="df-drawing">${drawEdges(selected)}</div>${nodes.join('')}
    </div>
    <div class="df-guide"><span id="df-hint">中列为先验。点选节点或用方向键切换，粗线表示直接关系。</span>
      <button type="button" class="df-read">读解 ↓</button>
    </div>
  </div>`;
}

function renderEntry(id: NodeId) {
  const { name, english, role, intro, equations, note, chapter, demo } = families[id];
  const relations = edges.filter(edge => touches(edge, id)).map(({ kind, text }) =>
    `<li><b class="df-${kind}">${kinds[kind]}</b><span>${text}</span></li>`);
  return `<p class="df-role">${role}</p>
    <h3 id="df-selected">${id === 'nix' ? '正态–尺度逆卡方' : id === 'student' ? '学生 t 分布' : `${name}分布`} <span lang="en">${english}</span></h3>
    <p>${intro}</p>
    <div class="df-math">${equations.map(formula => `<div>${formula}</div>`).join('')}</div>
    <p>${note}</p>
    ${id === 'nix' ? `<div class="df-math">
      <div>m′ = (κm + nx̄) / κ′</div>
      <div>ν′s′² = νs² + ∑ᵢ(xᵢ − x̄)² + (κn/κ′)(x̄ − m)²</div>
    </div>` : ''}
    <ul id="df-relations" aria-label="直接关系">${relations.join('')}</ul>
    <nav aria-label="延伸阅读">
      <a href="#/chapter/${chapter}"><span>第 ${chapter} 章</span>${chapters[chapter]}</a>
      <a href="#/demo/${demo[0]}" title="${demo[0]}"><span>实验</span>${demo[1]}</a>
    </nav>`;
}

const controls = [
  { id: 'prior', label: '经验折算时长', unit: '分钟', min: 10, max: 60, step: 10, value: 10 },
  { id: 'duration', label: '已观察时长', unit: '分钟', min: 10, max: 60, step: 10, value: 20 },
  { id: 'orders', label: '期间接单', unit: '单', min: 0, max: 18, step: 1, value: 14 },
  { id: 'stock', label: '下段备货', unit: '份', min: 0, max: 19, step: 1, value: 6 },
] as const;

// For integer r, P(Y > k) is also P(Bin(r + k, p) < r). Compute the small tail
// directly, rather than losing it to cancellation when nearly all orders are covered.
function predict(r: number, p: number) {
  const mass = [p ** r];
  for (let k = 1; k < 20; k++) mass.push(mass[k - 1] * (r + k - 1) / k * (1 - p));
  let term = (1 - p) ** (r + 19);
  let tail = term;
  for (let j = 1; j < r; j++) {
    term *= (r + 20 - j) / j * p / (1 - p);
    tail += term;
  }
  mass.push(tail); // Last bar pools 20 or more orders.
  const risks = [tail];
  for (let k = 19; k > 0; k--) risks.unshift(risks[0] + mass[k]);
  return { mass, risks };
}

function percent(probability: number) {
  if (probability < .0005) return '&lt;0.1%';
  if (probability > .9995) return '&gt;99.9%';
  return `${(100 * probability).toFixed(1)}%`;
}

function histogram(mass: number[], stock: number) {
  const ceiling = Math.ceil(Math.max(...mass) * 10) * 10;
  const grid = [0, 50, 100].map(y => `<line x1="0" x2="100%" y1="${y}%" y2="${y}%"/>
    <text x="-7" y="${y}%" dy=".33em" text-anchor="end">${ceiling * (1 - y / 100)}%</text>`);
  const columns = mass.map((probability, k) => {
    const x = 100 * (k + .5) / mass.length;
    const height = 100 * probability / (ceiling / 100);
    return `<rect class="${k > stock ? 'df-short' : 'df-enough'}" x="${x - 37 / mass.length}%" y="${100 - height}%"
      width="${74 / mass.length}%" height="${height}%" rx="1.5"><title>${k === 20 ? '至少 20' : k} 单：${percent(probability)}</title></rect>
      ${k % 4 === 0 ? `<text x="${x}%" y="100%" dy="1.6em" text-anchor="middle">${k === 20 ? '20+' : k}</text>` : ''}`;
  });
  const cut = 100 * (stock + 1) / mass.length;
  return `<svg class="df-plot" role="img" aria-label="下一个十分钟的订单数预测。竖线左侧至多 ${stock} 单，右侧超过备货量，末柱合并 20 单及以上。">
    ${grid.join('')}${columns.join('')}<line class="df-cut" x1="${cut}%" x2="${cut}%" y1="0" y2="100%"/>
  </svg>`;
}

function renderLab() {
  const sliders = controls.map(({ id, label, unit, min, max, step, value }) =>
    `<div><label for="df-${id}">${label}<span data-value="${id}">${value} ${unit}</span></label>
      <input type="range" id="df-${id}" min="${min}" max="${max}" step="${step}" value="${value}" aria-valuetext="${value} ${unit}"></div>`);
  return `<section class="df-lab" aria-labelledby="df-question">
    <p class="df-index">算例 02 <span>伽马先验 · 泊松计数 · 负二项预测</span></p>
    <h2 id="df-question">早餐摊下一个 10 分钟要备几份饭团？</h2>
    <p>每单一份。假设给定速率后，订单按齐次泊松过程到达。过去平均每 10 分钟接 4 单；经验折算的时长越长，这个均值在更新时的分量越重。</p>
    <div class="df-bench">
      <div class="df-controls" role="group" aria-label="调整早餐摊的记录与备货">
        ${sliders.join('')}<button class="df-reset" type="button">恢复示例</button>
      </div>
      <div class="df-results">
        <div class="df-summary" role="status" aria-atomic="true"></div>
        <figure>
          <figcaption>订单数的预测概率<span>备货足够</span><span>备货不足</span></figcaption>
          <div class="df-chart"></div>
          <p>横轴为单数，虚线右侧为缺货情形。20+ 合并了至少 20 单的概率。</p>
        </figure>
        <button type="button" class="df-suggest"></button>
      </div>
      <div class="df-steps"></div>
    </div>
  </section>`;
}

function mountLab(lab: HTMLElement) {
  const inputs = controls.map(({ id }) => lab.querySelector<HTMLInputElement>(`#df-${id}`)!);
  const suggest = lab.querySelector<HTMLButtonElement>('.df-suggest')!;
  function update() {
    const [memory, minutes, orders, stock] = inputs.map((input, i) => {
      const { id, unit } = controls[i];
      const text = `${input.value} ${unit}`;
      lab.querySelector(`[data-value="${id}"]`)!.textContent = text;
      input.setAttribute('aria-valuetext', text);
      return input.valueAsNumber;
    });
    const a = 4 * memory / 10, b = memory / 10, t = minutes / 10;
    const r = a + orders, rate = b + t;
    const { mass, risks } = predict(r, rate / (rate + 1));
    const target = risks.findIndex(risk => risk <= .1);
    lab.querySelector('.df-summary')!.innerHTML = `
      <div>预计接单<strong>${(r / rate).toFixed(2)} <small>单</small></strong></div>
      <div>缺货概率（超过 ${stock} 单）<strong>${percent(risks[stock])}</strong></div>`;
    lab.querySelector('.df-chart')!.innerHTML = histogram(mass, stock);
    lab.querySelector('.df-steps')!.innerHTML = `
      <p><b>先验</b>以 10 分钟为单位，折算 ${b} 个单位、${a} 单。<span>λ ∼ Gamma(${a}, ${b})</span></p>
      <p><b>更新</b>形状加 ${orders} 单，率加 ${t} 个单位。<span>λ | 数据 ∼ Gamma(${r}, ${rate})</span></p>
      <p><b>预测</b>再看一个单位，积分消去 λ。负二项的成功概率为率除以（率 + 1）。<span>Y | 数据 ∼ NB(${r}, ${rate}/${rate + 1})</span></p>`;
    suggest.textContent = `${stock === target ? '已取最小备货量' : '采用最小备货量'}：${target} 份（缺货概率 ≤ 10%）`;
    suggest.setAttribute('aria-disabled', String(target === stock));
    suggest.onclick = () => {
      if (target === stock) return;
      inputs[3].valueAsNumber = target;
      update();
    };
  }
  inputs.forEach(input => input.addEventListener('input', update));
  lab.querySelector('.df-reset')!.addEventListener('click', () => {
    inputs.forEach(input => { input.value = input.defaultValue; });
    update();
  });
  update();
}

const initial = 'gamma';

export function renderDistributionsPage(): string {
  const legend = (Object.keys(kinds) as Kind[]).map(kind =>
    `<li><svg width="34" height="16" aria-hidden="true">${line(kind, 'M4 8H30')}</svg>${kinds[kind]}</li>`);
  return `<article class="df-page">
    <header class="chapter-hero">
      <p class="section-tag">跨章图解 · 第 2–4 章</p>
      <h1>分布家族与共轭关系图谱</h1>
      <p class="lead">观察的是订单数，更新的却是接单速率。给定似然，如果参数的后验与先验仍属同一个分布族，就称这对先验与似然是共轭的。</p>
    </header>
    <section class="df-board" aria-labelledby="df-title">
      <div class="df-bar">
        <h2 id="df-title"><span class="df-index">图 01</span>分布关系</h2>
        <ul aria-label="连线图例">${legend.join('')}</ul>
      </div>
      ${renderMap(initial)}
      <section class="df-entry" id="df-entry" aria-labelledby="df-selected" tabindex="-1">${renderEntry(initial)}</section>
    </section>
    ${renderLab()}
  </article>`;
}

export function mountDistributionsPage(root: HTMLElement): void {
  const page = root.querySelector<HTMLElement>('.df-page');
  if (!page) return;
  const map = page.querySelector<HTMLElement>('.df-map')!;
  const nodes = Array.from(map.querySelectorAll<HTMLButtonElement>('[data-node]'));
  const entry = page.querySelector<HTMLElement>('.df-entry')!;
  nodes[ids.indexOf(initial)].setAttribute('aria-describedby', 'df-relations');

  function select(index: number) {
    const id = ids[index];
    nodes.forEach((node, i) => {
      node.dataset.state = nodeState(ids[i], id);
      node.setAttribute('aria-checked', String(i === index));
      if (i === index) node.setAttribute('aria-describedby', 'df-relations');
      else node.removeAttribute('aria-describedby');
      node.tabIndex = i === index ? 0 : -1;
    });
    map.querySelector('.df-drawing')!.innerHTML = drawEdges(id);
    entry.innerHTML = renderEntry(id);
    nodes[index].focus();
  }

  nodes.forEach((node, index) => {
    node.addEventListener('click', () => select(index));
    node.addEventListener('keydown', event => {
      const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 };
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      let next: number;
      if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = ids.length - 1;
      else if (event.key in offsets) next = (index + offsets[event.key] + ids.length) % ids.length;
      else return;
      event.preventDefault();
      select(next);
    });
  });
  page.querySelector('.df-read')!.addEventListener('click', () => {
    entry.focus({ preventScroll: true });
    entry.scrollIntoView({ block: 'start' });
  });
  mountLab(page.querySelector<HTMLElement>('.df-lab')!);
}
