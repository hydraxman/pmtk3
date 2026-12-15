const series = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const dot = (a: number[], b: number[]) => sum(a.map((x, i) => x * b[i]));
const z95 = 1.959963984540054;

function randomStream(seed: number) {
  // Mulberry32, with open-interval uniforms for logarithms and fractional powers.
  function uniform() {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296;
  }
  const normal = () => Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform());

  // Marsaglia–Tsang for Gamma(shape, 1), boosting small shapes first.
  function gamma(shape: number): number {
    if (shape < 1) return gamma(shape + 1) * uniform() ** (1 / shape);
    const d = shape - 1 / 3;
    for (;;) {
      const x = normal(), v = (1 + x / Math.sqrt(9 * d)) ** 3;
      if (v > 0 && Math.log(uniform()) < x * x / 2 + d * (1 - v + Math.log(v))) return d * v;
    }
  }
  function dirichlet(shapes: number[]) {
    const draws = shapes.map(gamma), total = sum(draws);
    return draws.map(x => x / total);
  }
  function categorical(probabilities: number[]) {
    let u = uniform();
    for (let i = 0; i < probabilities.length - 1; i++) {
      u -= probabilities[i];
      if (u < 0) return i;
    }
    return probabilities.length - 1;
  }
  return { normal, dirichlet, categorical };
}

// 6 · Known-σ intervals for the raw mean; shrinkage affects only the point estimator.
const quantiles: Record<number, number> = { 90: 1.6448536269514722, 95: z95, 99: 2.5758293035489004 };
const fillMean = 250, historicMean = 248, fillSD = 8;
function risk(n: number, lambda: number) {
  const bias = lambda * (historicMean - fillMean);
  const variance = (1 - lambda) ** 2 * fillSD ** 2 / n;
  return { bias, variance, mse: bias ** 2 + variance };
}

export function repeatedSampling(n: number, confidence: number, repeats: number, lambda: number, seed: number) {
  const rng = randomStream(seed), se = fillSD / Math.sqrt(n), half = quantiles[confidence] * se;
  const intervals = series(repeats, () => {
    const mean = fillMean + se * rng.normal();
    const lo = mean - half, hi = mean + half;
    return { mean, lo, hi, covered: lo <= fillMean && fillMean <= hi };
  });
  const errors = intervals.map(({ mean }) => (1 - lambda) * mean + lambda * historicMean - fillMean);
  const bias = sum(errors) / repeats;
  const variance = sum(errors.map(e => (e - bias) ** 2)) / repeats;
  const mse = dot(errors, errors) / repeats;
  return {
    intervals, half, hits: intervals.filter(i => i.covered).length, bias, variance, mse,
    theory: risk(n, lambda), optimum: se ** 2 / (se ** 2 + (historicMean - fillMean) ** 2),
  };
}

type Matrix = number[][];
const transpose = (a: Matrix) => a[0].map((_, j) => a.map(row => row[j]));
const mv = (a: Matrix, x: number[]) => a.map(row => dot(row, x));
function multiply(a: Matrix, b: Matrix) {
  const columns = transpose(b);
  return a.map(row => columns.map(col => dot(row, col)));
}
const add = (a: number[], b: number[], scale = 1) => a.map((v, i) => v + scale * b[i]);
const plus = (a: Matrix, b: Matrix, scale = 1) => a.map((row, i) => add(row, b[i], scale));

function cholesky(a: Matrix) {
  const l = a.map(row => row.map(() => 0));
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j <= i; j++) {
      let v = a[i][j];
      for (let k = 0; k < j; k++) v -= l[i][k] * l[j][k];
      l[i][j] = i === j ? Math.sqrt(v) : v / l[j][j];
    }
  }
  return l;
}

// Reuse one factorization for all right-hand sides instead of forming the inverse.
function solver(a: Matrix) {
  const l = cholesky(a);
  return (rhs: number[]) => {
    const x = rhs.slice();
    for (let i = 0; i < x.length; i++) {
      for (let j = 0; j < i; j++) x[i] -= l[i][j] * x[j];
      x[i] /= l[i][i];
    }
    for (let i = x.length - 1; i >= 0; i--) {
      for (let j = i + 1; j < x.length; j++) x[i] -= l[j][i] * x[j];
      x[i] /= l[i][i];
    }
    return x;
  };
}

// 15 · Two independent conditionings of the same finite-feature Gaussian model.
const hours = [9, 10, 12, 13, 15, 16, 18, 19];
const visitors = [-2, -1.3, 0.6, 1.1, 2.3, 1.8, 0.9, -0.9];

export function dualPosterior(degree: number, tau: number, sigma: number) {
  const features = (hour: number) => series(degree + 1, j => ((hour - 14) / 6) ** j);
  const phi = hours.map(features), columns = transpose(phi);
  const prior = tau ** 2, noise = sigma ** 2;
  const precision = columns.map((u, i) => columns.map((v, j) => dot(u, v) / noise + (i === j ? 1 / prior : 0)));
  const solveW = solver(precision);
  const meanW = solveW(mv(columns, visitors).map(v => v / noise));
  const weights = meanW.map((mean, i) => ({
    mean, variance: solveW(meanW.map((_, j) => Number(i === j)))[i],
  }));

  const covariance = phi.map((u, i) => phi.map((v, j) => prior * dot(u, v) + (i === j ? noise : 0)));
  const solveF = solver(covariance), alpha = solveF(visitors);
  function predict(hour: number) {
    const p = features(hour);
    const k = phi.map(row => prior * dot(row, p));
    return {
      hour,
      weight: { mean: dot(p, meanW), variance: dot(p, solveW(p)) },
      func: { mean: dot(k, alpha), variance: prior * dot(p, p) - dot(k, solveF(k)) },
    };
  }
  return { weights, predict };
}

// 18 · Planar position with a known displacement u_t, F = H = I.
const steps = 36;
const processCov = (q: number) => [[q, 0.45 * q], [0.45 * q, q]];
const sensorCov = (r: number) => [[r, 0], [0, 2 * r]];
interface Reading { motion: number[]; observation: number[] }
interface Gaussian { mean: number[]; cov: Matrix }

export function cartReadings(seed: number) {
  const { normal } = randomStream(seed);
  const pair = () => [normal(), normal()];
  const process = cholesky(processCov(0.12)), sensor = cholesky(sensorCov(1));
  let truth = pair();
  return series(steps, i => {
    const motion = i < 12 ? [1, 0] : i < 22 ? [0, 1] : [-1, 0];
    truth = add(add(truth, motion), mv(process, pair()));
    return { motion, truth, observation: add(truth, mv(sensor, pair())) };
  });
}

export function kalmanRTS(readings: Reading[], q: number, r: number) {
  const Q = processCov(q), R = sensorCov(r);
  let current: Gaussian = { mean: [0, 0], cov: [[1, 0], [0, 1]] };
  const forward = readings.map(({ motion, observation }) => {
    const mean = add(current.mean, motion), cov = plus(current.cov, Q);
    const gain = cov.map(solver(plus(cov, R)));
    current = {
      mean: add(mean, mv(gain, add(observation, mean, -1))),
      cov: multiply(gain, R), // K R = (I − K) P⁻ for H = I
    };
    return { prior: { mean, cov }, filtered: current };
  });
  const smoothed = forward.map(step => step.filtered);
  for (let i = forward.length - 2; i >= 0; i--) {
    const { filtered } = forward[i], { prior } = forward[i + 1], next = smoothed[i + 1];
    const j = filtered.cov.map(solver(prior.cov));
    smoothed[i] = {
      mean: add(filtered.mean, mv(j, add(next.mean, prior.mean, -1))),
      cov: plus(filtered.cov, multiply(multiply(j, plus(next.cov, prior.cov, -1)), transpose(j))),
    };
  }
  return forward.map(({ filtered }, i) => ({ filtered, smoothed: smoothed[i] }));
}

// 23 · Draw whole vectors in sample order so both d and N can use nested samples.
const dimensions = 64;
export function importanceSampling(d: number, shift: number, n: number, seed: number) {
  const { normal } = randomStream(seed);
  const totals = series(dimensions, () => new Float64Array(n));
  for (let i = 0; i < n; i++) {
    let total = 0;
    for (const row of totals) row[i] = total += normal();
  }
  let weights: number[] = [];
  const curve = totals.map((row, j) => {
    // The shared −(j+1)δ²/2 cancels on normalization.
    const logs = row.map(v => v * shift), max = Math.max(...logs);
    const scaled = Array.from(logs, v => Math.exp(v - max));
    const total = sum(scaled);
    if (j + 1 === d) weights = scaled.map(w => w / total);
    return Math.max(1, Math.min(n, total * total / dot(scaled, scaled)));
  });
  const estimate = sum(weights.map((w, i) => w * totals[d - 1][i] / d));
  return { curve, weights, estimate, ess: curve[d - 1] };
}

// 27 · Independent streams keep the corpus topics fixed when changing documents.
const topics = ['自习', '运动', '用餐'];
const words = ['书架', '笔记', '座位', '球场', '跑步', '队友', '面条', '食堂', '排队', '同学'];
export function sampleDocument(alpha: number, eta: number, doc: number, length: number, seed: number) {
  const corpus = randomStream(seed);
  const phi = topics.map((_, k) => corpus.dirichlet(words.map((_, j) =>
    eta * (Math.floor(j / 3) === k || j === 9 ? 6 : 1) / 30)));
  const key = seed ^ Math.imul(doc, 0x9e3779b9);
  const theta = randomStream(key).dirichlet(topics.map(() => alpha));
  const rng = randomStream(key ^ 0x85ebca6b);
  const tokens = series(length, () => {
    const topic = rng.categorical(theta);
    return { topic, word: rng.categorical(phi[topic]) };
  });
  return { phi, theta, tokens };
}

type Settings = Record<string, number>;
const fixed = (v: number, places = 2) => v.toFixed(places).replace(/^-0(\.0+)?$/, '0$1');
function pct(fraction: number) {
  if (fraction > 0 && fraction < 0.0005) return '＜0.1%';
  if (fraction < 1 && fraction > 0.9995) return '＞99.9%';
  return `${fixed(100 * fraction, 1)}%`;
}
const tick = (v: number) => String(+fixed(v, 1));
const ticks = (lo: number, hi: number, n = 4) => series(n + 1, i => lo + (hi - lo) * i / n);
const svg = (label: string, body: string, height = 244) =>
  `<svg class="ml-svg" role="img" aria-label="${label}" viewBox="0 0 360 ${height}">${body}</svg>`;
const text = (x: number, y: number, label: string, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}">${label}</text>`;
const path = (cls: string, d: string) => `<path class="ml-line ${cls}" d="${d}"/>`;
const point = (x: number, y: number, cls: string, r = 3.8) =>
  `<circle class="ml-point ${cls}" cx="${fixed(x)}" cy="${fixed(y)}" r="${r}"/>`;
const left = 45, right = 338, top = 14, bottom = 198;

function axes(xs: number[], ys: number[], xlabel: string, xLabel = tick, yLabel = tick) {
  const x = (v: number) => left + (right - left) * (v - xs[0]) / (xs.at(-1)! - xs[0]);
  const y = (v: number) => bottom - (bottom - top) * (v - ys[0]) / (ys.at(-1)! - ys[0]);
  const grid = ys.map(v => path('ml-gridline', `M${left} ${y(v)}H${right}`) + text(left - 7, y(v) + 4, yLabel(v), 'end')).join('')
    + xs.map(v => text(x(v), bottom + 19, xLabel(v))).join('') + text((left + right) / 2, 239, xlabel);
  const line = (pairs: number[][], cls: string) =>
    path(cls, 'M' + pairs.map(([a, b]) => `${fixed(x(a))},${fixed(y(b))}`).join(' '));
  const cursor = (v: number) => path('ml-cursor', `M${x(v)} ${top}V${bottom}`);
  return { x, y, grid, line, cursor };
}

const chart = (title: string, body: string, caption: string) =>
  `<figure class="ml-chart"><h4>${title}</h4>${svg(title, body)}<figcaption>${caption}</figcaption></figure>`;
const panels = (a: string, b: string) => `<div class="ml-panels">${a}${b}</div>`;
const key = (cls: string, label: string) => `<span class="ml-key ${cls}">${label}</span>`;
function stats(...rows: [string, string][]) {
  return `<dl class="ml-stats">${rows.map(([name, value]) =>
    `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
}

function coverageView({ n, confidence, repeats, lambda, seed }: Settings) {
  const result = repeatedSampling(n, confidence, repeats, lambda, seed);
  const visible = result.intervals.slice(0, 36);
  // Fix the scale across n and confidence settings using the widest possible intervals.
  const maxZ = Math.max(...visible.map(v => Math.abs(v.mean - fillMean) * Math.sqrt(n) / fillSD));
  const extent = 2 * Math.ceil((maxZ + quantiles[99]) * fillSD / 4);
  const a = axes([1, 8, 15, 22, 29, 36], ticks(fillMean - extent, fillMean + extent), '重复抽样序号');
  const intervals = visible.map(({ mean, lo, hi, covered }, i) => {
    const x = a.x(i + 1), y = a.y(mean);
    return path(covered ? 'ml-green' : 'ml-rust', `M${x} ${a.y(lo)}V${a.y(hi)}`)
      + (covered ? point(x, y, 'ml-green', 2.7) : path('ml-rust', `M${x - 3} ${y}h6`));
  }).join('');

  const curve = ticks(0, 1, 100).map(l => ({ l, ...risk(n, l) }));
  const b = axes(ticks(0, 1, 5), ticks(0, Math.max(4, fillSD ** 2 / n)), '向旧均值收缩的比例 λ');
  const { theory } = result;
  return stats(['实际覆盖率', pct(result.hits / repeats)], ['覆盖次数', `${result.hits} / ${repeats}`],
    ['区间半宽', `${fixed(result.half)} mL`], ['理论最优 λ', fixed(result.optimum, 3)])
    + panels(
      chart('前 36 次的均值置信区间 · mL', a.grid + intervals + a.line([[1, fillMean], [36, fillMean]], 'ml-ink ml-dash'),
        `${key('ml-green', '● 覆盖')} ${key('ml-rust', '＋ 未覆盖')} 虚线是真值 250。`),
      chart('点估计的理论风险 · mL²', b.grid + b.cursor(lambda)
        + b.line(curve.map(v => [v.l, v.bias ** 2]), 'ml-rust ml-dash')
        + b.line(curve.map(v => [v.l, v.variance]), 'ml-blue ml-dots')
        + b.line(curve.map(v => [v.l, v.mse]), 'ml-green')
        + point(b.x(lambda), b.y(theory.mse), 'ml-green', 5),
      `${key('ml-green', '━ 均方误差')} ${key('ml-rust', '┄ 偏差²')} ${key('ml-blue', '··· 方差')}`))
    + `<p class="ml-note">本批点估计的偏差为 ${fixed(result.bias, 3)} mL。用 ${repeats} 次结果计算，偏差² ${fixed(result.bias ** 2, 3)} ＋ 方差 ${fixed(result.variance, 3)} ≈ 均方误差 ${fixed(result.mse, 3)} mL²；理论值为 ${fixed(theory.mse, 3)} mL²。区间仍以未收缩的样本均值为中心。</p>`;
}

function dualView({ degree, tau, sigma, hour }: Settings) {
  const { weights, predict } = dualPosterior(degree, tau, sigma);
  const at = predict(hour), grid = ticks(8, 20, 96).map(predict);
  const delta = Math.max(...grid.flatMap(({ weight, func }) =>
    [Math.abs(weight.mean - func.mean), Math.abs(weight.variance - func.variance)]));
  const maxW = Math.ceil(Math.max(...weights.map(w => Math.abs(w.mean) + z95 * Math.sqrt(w.variance))));
  const a = axes(ticks(0, degree, Math.min(4, degree)).map(Math.round), ticks(-maxW, maxW), '系数下标 j（0 为截距）');
  const coefficients = weights.map(({ mean, variance }, j) => {
    const half = z95 * Math.sqrt(variance);
    return path('ml-green', `M${a.x(j)} ${a.y(mean - half)}V${a.y(mean + half)}`)
      + point(a.x(j), a.y(mean), 'ml-green', 5);
  }).join('');
  const upper = grid.map(({ hour: h, weight: w }) => [h, w.mean + z95 * Math.sqrt(w.variance)]);
  const lower = grid.map(({ hour: h, weight: w }) => [h, w.mean - z95 * Math.sqrt(w.variance)]);
  const min = Math.floor(Math.min(...lower.map(p => p[1]), ...visitors));
  const max = Math.ceil(Math.max(...upper.map(p => p[1]), ...visitors));
  const b = axes(ticks(8, 20), ticks(min, max), '时刻 h（小时）');
  const mvPair = (p: { mean: number; variance: number }) => `${fixed(p.mean, 4)} / ${fixed(p.variance, 4)}`;
  return stats([`权重解 · ${degree + 1} 阶 · 均值 / 方差`, mvPair(at.weight)], [`函数解 · ${hours.length} 阶 · 均值 / 方差`, mvPair(at.func)],
    ['全图最大绝对差', delta.toExponential(2)])
    + panels(
      chart('权重后验 · 每个系数的边际分布', a.grid + a.line([[0, 0], [degree, 0]], 'ml-cursor') + coefficients,
        '圆点是后验均值，竖线是各自的 95% 可信区间。'),
      chart('潜在客流偏差 f(h) · 十人', b.grid + b.line(upper.concat(lower.reverse()), 'ml-band ml-green')
        + b.cursor(hour) + b.line(grid.map(p => [p.hour, p.weight.mean]), 'ml-green ml-thick')
        + b.line(grid.map(p => [p.hour, p.func.mean]), 'ml-rust ml-dash')
        + hours.map((h, i) => point(b.x(h), b.y(visitors[i]), 'ml-hollow')).join('')
        + point(b.x(hour), b.y(at.func.mean), 'ml-rust', 5),
      `${key('ml-green', '━ 权重解')} ${key('ml-rust', '┄ 函数解')} 空心点是观测，阴影是逐点 95% 可信带。`))
    + `<p class="ml-note">上方读数对应 ${hour} 时。两条曲线重合是因为核来自同一组特征。全图比较了 97 个时刻的均值和方差。若预测一次新的实测客流，还要在方差上加 σ² = ${fixed(sigma ** 2)}。</p>`;
}

// Joint 95% contours: the squared Mahalanobis radius has a χ²(2) law.
const radius = Math.sqrt(-2 * Math.log(0.05));
function contour({ mean, cov }: Gaussian) {
  const l = cholesky(cov);
  return ticks(0, 2 * Math.PI, 60).map(t => add(mean, mv(l, [radius * Math.cos(t), radius * Math.sin(t)])));
}
function area({ cov: p }: Gaussian) {
  return Math.PI * radius ** 2 * Math.sqrt(p[0][0] * p[1][1] - p[0][1] * p[1][0]);
}

function kalmanView({ q, r, time, seed }: Settings) {
  const data = cartReadings(seed), track = kalmanRTS(data, q, r);
  const { filtered, smoothed } = track[time - 1];
  const positions = data.flatMap(d => [d.truth, d.observation]);
  // Equal map scales and fixed bounds throughout playback, including the ellipses.
  for (const state of track) {
    for (const { mean, cov } of [state.filtered, state.smoothed]) {
      const extent = mean.map((_, j) => radius * Math.sqrt(cov[j][j]));
      positions.push(add(mean, extent), add(mean, extent, -1));
    }
  }
  const ranges = transpose(positions).map(v => [Math.min(...v), Math.max(...v)]);
  const [dx, dy] = ranges.map(([lo, hi]) => hi - lo);
  const scale = Math.max(dx / (right - left), dy / (bottom - top)) * 1.08;
  const [xs, ys] = ranges.map(([lo, hi], i) => {
    const span = scale * (i === 0 ? right - left : bottom - top);
    return ticks((lo + hi - span) / 2, (lo + hi + span) / 2);
  });
  const a = axes(xs, ys, '东向位置（米）');
  const marker = ([x, y]: number[], cls: string, size: number) => point(a.x(x), a.y(y), cls, size);
  const areas = track.map(s => [area(s.filtered), area(s.smoothed)]);
  const b = axes([1, 8, 15, 22, 29, steps], ticks(0, Math.ceil(Math.max(...areas.flat()))), '时刻 t');
  const location = (v: number[]) => v.map(x => fixed(x, 1)).join(', ');
  return stats([`t = ${time} · 定位读数`, location(data[time - 1].observation)], ['滤波位置', location(filtered.mean)],
    ['平滑位置', location(smoothed.mean)], ['真实位置', location(data[time - 1].truth)])
    + panels(
      chart('配送车轨迹 · 纵轴向北（米）', a.grid
        + a.line(data.map(d => d.truth), 'ml-ink ml-dots')
        + data.map((d, i) => marker(d.observation, 'ml-hollow', i + 1 === time ? 5 : 2.3)).join('')
        + a.line(contour(filtered), 'ml-green ml-contour') + a.line(contour(smoothed), 'ml-rust ml-contour ml-dash')
        + a.line(track.slice(0, time).map(s => s.filtered.mean), 'ml-green')
        + a.line(track.slice(0, time).map(s => s.smoothed.mean), 'ml-rust ml-dash')
        + marker(filtered.mean, 'ml-green', 5) + marker(smoothed.mean, 'ml-rust', 3.5),
      `${key('ml-green', '━ 滤波')} ${key('ml-rust', '┄ RTS 平滑')} 点线是真实路线，空心点为全部读数。`),
      chart('联合 95% 可信椭圆面积 · m²', b.grid + b.cursor(time)
        + b.line(areas.map(([v], i) => [i + 1, v]), 'ml-green')
        + b.line(areas.map(([, v], i) => [i + 1, v]), 'ml-rust ml-dash')
        + point(b.x(time), b.y(area(filtered)), 'ml-green', 5) + point(b.x(time), b.y(area(smoothed)), 'ml-rust'),
      `当前 ${key('ml-green', `滤波 ${fixed(area(filtered))}`)}，${key('ml-rust', `平滑 ${fixed(area(smoothed))}`)}。面积越小，模型越确信。`))
    + `<p class="ml-note">滤波只用前 ${time} 次读数；固定区间平滑在回放前已用完全部 ${steps} 次。${time === steps ? '到达终点，没有未来数据可补充，两者完全一致。' : '平滑能缩小后验不确定性，但不保证每一步都更接近真实位置。'} 滑块只改变模型的假设，不重画观测。</p>`;
}

function importanceView({ d, shift, n, seed }: Settings) {
  const { curve, weights, ess, estimate } = importanceSampling(d, shift, n, seed);
  const sorted = weights.slice().sort((a, b) => b - a);
  let mass = 0;
  const cumulative = sorted.map((w, i) => {
    mass += w;
    return [(i + 1) / n, mass];
  });
  const half = 1 + cumulative.findIndex(([, v]) => v >= 0.5 - 1e-12);
  const depth = Math.ceil(Math.log10(n));
  const a = axes([1, 16, 32, 48, dimensions], ticks(-depth, 0, depth), '维数 d', tick, v => `${+(100 * 10 ** v).toPrecision(1)}%`);
  // The large-N line is linear on log axes; stop it at the bottom of the frame.
  const slope = -(shift ** 2) / Math.LN10;
  const end = slope === 0 ? dimensions : Math.min(dimensions, -depth / slope);
  const b = axes(ticks(0, 1), ticks(0, 1), '按权重从大到小取前 k / N', v => `${100 * v}%`, v => `${100 * v}%`);
  return stats(['有效样本量 ESS', `${fixed(ess, 1)} / ${n}`], ['ESS 占比', pct(ess / n)],
    ['最大单点权重', pct(sorted[0])], ['估计均值 / 真值', `${fixed(estimate, 3)} / ${fixed(shift)}`])
    + panels(
      chart('ESS 占比 · 对数纵轴', a.grid + a.cursor(d)
        + a.line(curve.map((e, i) => [i + 1, Math.log10(e / n)]), 'ml-green')
        + a.line([[1, slope], [end, slope * end]], 'ml-rust ml-dash')
        + point(a.x(d), a.y(Math.log10(ess / n)), 'ml-green', 5),
      `${key('ml-green', '━ 本次抽样')} ${key('ml-rust', '┄ 大样本极限')} 每多一维就保留原坐标，再加入一项评分。`),
      chart(`d = ${d} · 累计归一化权重`, b.grid
        + b.line([[0, 0], ...cumulative, [1, 0]], 'ml-band ml-green')
        + b.line([[0, 0], ...cumulative], 'ml-green')
        + b.line([[0, 0], [1, 1]], 'ml-rust ml-dash')
        + point(b.x(half / n), b.y(cumulative[half - 1][1]), 'ml-green', 5),
      `前 <strong>${half}</strong> 个样本就占了至少一半权重。虚线表示人人等权。`))
    + `<p class="ml-note">用加权平均估计每人各项评分的均值。${shift === 0 ? '两组分布相同，每个样本的权重都是 1/N。' : '维数增大时，少数样本可能主导结果。换一批样本再看：有限样本的 ESS 不一定逐维下降，也不能直接当作估计精度。'}</p>`;
}

  interface Control {
    key: string;
    label: string;
    initial: number;
    min: number;
    max: number;
    step: number;
    options?: number[];
  }
  function range(key: string, label: string, initial: number, min: number, max: number, step = 1): Control {
    return { key, label, initial, min, max, step };
  }
  interface Method {
    chapter: string;
    title: string;
    id: string;
    subtitle: string;
    prompt: string;
    controls: Control[];
    seeded: boolean;
    playback?: string;
    explanation: string[];
    view: (values: Settings) => string;
  }

  const methods: Method[] = [
    {
      chapter: '6', id: 'coverage', title: '置信区间的覆盖率与偏差–方差权衡',
      subtitle: '校园咖啡机每杯灌装量服从正态分布，真实均值 250 mL，标准差 8 mL。每次抽查 n 杯，重复 B 次。',
      prompt: '先增大 n，区间会变窄，覆盖率也会提高吗？再把点估计拉向旧标准 248 mL，找出均方误差最低的位置。',
      seeded: true, view: coverageView,
      controls: [
        range('n', '每次抽查杯数 n', 16, 4, 100),
        range('repeats', '重复次数 B', 1000, 100, 5000, 100),
        { ...range('confidence', '置信水平', 95, 90, 99), options: [90, 95, 99] },
        range('lambda', '收缩比例 λ', 0.4, 0, 1, 0.01),
      ],
      explanation: [
        '已知 σ。独立抽样时，样本均值恰好服从 N(μ, σ²/n)，所以直接从这个分布抽 B 个均值。每个区间为 x̄ ± z σ/√n，z 取标准正态分布的双侧临界值（95% 时约 1.96）。',
        '95% 指重复使用这套规则时约有 95% 的区间覆盖固定的 μ，不是说已经算出的某个区间有 95% 的概率包含 μ。改变 n 时沿用同一批标准正态数，所以区间宽度改变，命中的序号不变。点「换一批」可看不同样本的波动。',
        '点估计 T = (1−λ)x̄ + 248λ。偏差为 −2λ，方差为 (1−λ)²·64/n。均方误差 MSE = 偏差² + 方差，在 λ = 64/(64+4n) 处最小。模拟方差以 B 为分母，分解对这批结果也成立。',
      ],
    },
    {
      chapter: '15', id: 'duality', title: '贝叶斯线性回归：权重空间与函数空间',
      subtitle: '图书馆记录了 8 个时刻的客流相对日均值的偏差。先推断多项式系数，或直接推断各时刻的函数值，预测会有区别吗？',
      prompt: '移动预测时刻，对照两种解的均值和方差。再把次数从 1 调到 9，哪边需要求解的线性系统更小？',
      seeded: false, view: dualView,
      controls: [
        range('degree', '多项式次数', 3, 1, 9),
        range('tau', '先验标准差 τ', 2, 0.5, 5, 0.5),
        range('sigma', '噪声标准差 σ', 0.4, 0.1, 2, 0.1),
        range('hour', '预测时刻 h', 14, 8, 20, 0.5),
      ],
      explanation: [
        '记 x = (h−14)/6，φ(h) = (1, x, …, xᵈ)ᵀ，Φ 的每一行是一个观测时刻的 φᵀ。设 w ∼ N(0, τ²I)，y | w ∼ N(Φw, σ²I)。要推断的是 f(h) = φᵀw，不含观测噪声。',
        '权重空间：A = I/τ² + ΦᵀΦ/σ²，w 的后验均值 m = A⁻¹Φᵀy/σ²，协方差 A⁻¹。投影到预测时刻，得到均值 φᵀm、方差 φᵀA⁻¹φ。',
        '函数空间：同一个先验诱导出核 k(h,h′) = τ²φ(h)ᵀφ(h′)。令 C = τ²ΦΦᵀ + σ²I，k* = τ²Φφ。高斯条件分布的均值为 k*ᵀC⁻¹y，方差为 τ²φᵀφ − k*ᵀC⁻¹k*。两边分别做 Cholesky 分解求解，微小差异来自浮点舍入。',
      ],
    },
    {
      chapter: '18', id: 'kalman-rts', title: '二维卡尔曼滤波与 RTS 平滑',
      subtitle: '校园配送车按里程计指令向东、向北再向西行驶。定位有误差，车轮也会打滑。行驶中估计的位置，和到站后回看的位置有何不同？',
      prompt: '播放轨迹，在转弯处暂停。增大 R 让模型少信定位，再增大 Q 让它少信里程计。观察两种位置估计和椭圆面积。',
      seeded: true, playback: 'time', view: kalmanView,
      controls: [
        range('q', '过程噪声 Q · q', 0.12, 0.01, 0.8, 0.01),
        range('r', '定位噪声 R · r', 1, 0.1, 6, 0.1),
        range('time', '时刻 t', 12, 1, steps),
      ],
      explanation: [
        '位置按（东，北）记，单位为米。x₀ ∼ N(0,I)，xₜ = xₜ₋₁ + uₜ + εₜ，zₜ = xₜ + νₜ。前 12 步向东、接着 10 步向北、最后 14 步向西，每步指令 uₜ 长 1 米。',
        '两种噪声独立，均为零均值高斯白噪声。Q = q [[1, 0.45], [0.45, 1]]，R = r diag(1, 2)，单位 m²。生成数据固定用 q = 0.12、r = 1。椭圆边界满足 (x−m)ᵀP⁻¹(x−m) = χ²₂(0.95) ≈ 5.991。',
        '向前滤波：m⁻ = mₜ₋₁ + uₜ，P⁻ = Pₜ₋₁ + Q。增益 K = P⁻(P⁻ + R)⁻¹，更新 mₜ = m⁻ + K(zₜ − m⁻)，Pₜ = (I−K)P⁻。',
        'RTS 从最后一步的滤波结果往回算。记下一步的预测为 m′、P′，J = Pₜ(P′)⁻¹。用下一步平滑结果修正当前估计：mₜˢ = mₜ + J(mₜ₊₁ˢ − m′)，Pₜˢ = Pₜ + J(Pₜ₊₁ˢ − P′)Jᵀ。',
      ],
    },
    {
      chapter: '23', id: 'importance', title: '重要性采样：维数、权重退化与 ESS',
      subtitle: '只有早班学生的食堂问卷，却想估计晚班学生的平均评分。假设每项标准化评分在早班均值为 0，在晚班均值为 δ，两组方差均为 1，各项独立。',
      prompt: '先把 δ 设为 0，再调回 0.45。从 1 项加到 64 项时，多少份问卷承担了一半的总权重？',
      seeded: true, view: importanceView,
      controls: [
        range('d', '评分项数 d', 16, 1, dimensions),
        range('shift', '各项均值差 δ', 0.45, 0, 1, 0.05),
        range('n', '问卷数 N', 1000, 100, 2000, 100),
      ],
      explanation: [
        '提议分布 q = N(0,I)，目标分布 p = N(δ·1,I)。从 q 独立抽 N 份问卷。对第 i 份，ℓᵢ = log(p/q) = δ Σⱼ xᵢⱼ − dδ²/2。计算 exp(ℓᵢ − max ℓ) 后除以总和，得到归一化权重 Wᵢ。',
        '自归一化估计为 Σᵢ Wᵢ (Σⱼ xᵢⱼ/d)，目标期望为 δ。有效样本量 ESS = 1/Σᵢ Wᵢ²。等权时为 N，权重几乎都在一份问卷上时接近 1。',
        '因为 E_q[p/q] = 1，E_q[(p/q)²] = exp(dδ²)，固定 d 时，N 趋于无穷才有 ESS/N → exp(−dδ²)。有限样本的占比不会低于 1/N；虚线低于绘图区时截断。',
      ],
    },
    {
      chapter: '27', id: 'lda', title: 'LDA 生成过程：从文档到主题再到词',
      subtitle: '模拟校园论坛短帖。每篇帖子可以聊多个主题；生成每个词时，先选一个主题，再从这个主题的词表中抽词。',
      prompt: '逐词播放，看看「同学」能否来自不同主题。把 α 调小，再切换文档，比较不同帖子的主题比例。',
      seeded: true, playback: 'length', view: ldaView,
      controls: [
        range('doc', '文档编号', 1, 1, 10),
        range('alpha', '主题先验 α', 0.7, 0.1, 5, 0.1),
        range('eta', '词先验总浓度 η', 60, 10, 150, 5),
        range('length', '已生成词数', 14, 1, 60),
      ],
      explanation: [
        '语料层：为每个主题抽一次 φₖ ∼ Dir(η bₖ)，所有帖子共享。为方便解释，先验给本主题的三个词和「同学」各 6 份，其余六个词各 1 份，除以 30 得 bₖ。η 越大，词概率通常越接近这组比例。',
        '文档层：每篇独立抽 θ ∼ Dir(α, α, α)。α 小时概率更容易集中在少数主题上。两种 Dirichlet 抽样都用独立的单位尺度 Gamma 随机数除以它们的总和。',
        '词层：对每个位置 i，先抽 zᵢ ∼ Cat(θ)，再抽 wᵢ ∼ Cat(φ_zᵢ)。Cat 表示按概率从有限个选项中抽一个。给定这些分布后，各位置独立，所以生成的是词袋，不要求组成通顺的句子。',
      ],
    },
  ];

  export const methodLabs = methods.map(({ chapter, title, id, subtitle }) => ({ chapter, title, id, subtitle }));

  function controlHtml({ key, label, initial, min, max, step, options }: Control) {
    if (options) {
      return `<label class="ml-control">${label}<select data-field="${key}">${options.map(v =>
        `<option value="${v}"${v === initial ? ' selected' : ''}>${v}%</option>`).join('')}</select></label>`;
    }
    return `<label class="ml-control"><span>${label}<b aria-hidden="true" data-value="${key}">${initial}</b></span>
      <input type="range" data-field="${key}" min="${min}" max="${max}" step="${step}" value="${initial}"></label>`;
  }

  const initialSeed = 42;
  const button = (action: string, title: string) => `<button type="button" data-action="${action}">${title}</button>`;

  export function renderMethodLab(chapter: string): string {
    const method = methods.find(m => m.chapter === chapter);
    if (!method) return '';
    const { id, title, subtitle, prompt, controls, playback, seeded, explanation } = method;
    const values = Object.fromEntries(controls.map(c => [c.key, c.initial]));
    return `<section class="ilab-card method-lab" data-method="${id}" aria-label="${title}" lang="zh-CN">
      <header class="ml-head"><span>第 ${chapter} 章</span><h3>${title}</h3></header>
      <p class="ml-intro">${subtitle}</p>
      <p class="ml-prompt"><strong>试一试</strong>${prompt}</p>
      <div class="ml-controls">${controls.map(controlHtml).join('')}</div>
      <div class="ml-toolbar">
        ${playback ? `<div class="ml-transport">${button('prev', '上一步')}${button('play', '播放')}${button('next', '下一步')}</div>` : ''}
        ${seeded ? `<span class="ml-seed">种子 <b>${initialSeed}</b></span>${button('sample', '换一批')}` : ''}
        ${button('reset', '复位')}
      </div>
      <div class="ml-result">${method.view({ ...values, seed: initialSeed })}</div>
      <details class="ml-details"><summary>模型假设与计算步骤</summary>${explanation.map(s => `<p>${s}</p>`).join('')}</details>
    </section>`;
  }

  const mounted = new WeakSet<HTMLElement>();
  function bindMethod(card: HTMLElement, method: Method) {
    const output = card.querySelector<HTMLElement>('.ml-result')!;
    const fields = Array.from(card.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-field]'));
    const seedLabel = card.querySelector('.ml-seed b');
    const play = card.querySelector<HTMLButtonElement>('[data-action="play"]');
    const position = fields.find(f => f.dataset.field === method.playback) as HTMLInputElement | undefined;
    let seed = initialSeed;
    let timer: number | undefined;

    function stop() {
      if (timer === undefined) return;
      window.clearInterval(timer);
      timer = undefined;
      window.removeEventListener('hashchange', stop);
      window.removeEventListener('pagehide', stop);
      document.removeEventListener('visibilitychange', stop);
      if (play) play.textContent = '播放';
    }
    function update() {
      const values: Settings = { seed };
      for (const field of fields) {
        const key = field.dataset.field!;
        values[key] = Number(field.value);
        const readout = card.querySelector(`[data-value="${key}"]`);
        if (readout) readout.textContent = field.value;
      }
      if (seedLabel) seedLabel.textContent = String(seed);
      if (position && play) {
        const last = position.value === position.max;
        if (last) stop();
        play.textContent = last ? '重播' : timer === undefined ? '播放' : '暂停';
        card.querySelector<HTMLButtonElement>('[data-action="prev"]')!.disabled = position.value === position.min;
        card.querySelector<HTMLButtonElement>('[data-action="next"]')!.disabled = last;
      }
      output.innerHTML = method.view(values);
    }
    function start(field: HTMLInputElement) {
      if (field.value === field.max) field.value = field.min;
      window.addEventListener('hashchange', stop);
      window.addEventListener('pagehide', stop);
      document.addEventListener('visibilitychange', stop);
      timer = window.setInterval(() => {
        // Seminar steps may be hidden or replaced without a route change.
        if (!card.isConnected || !card.getClientRects().length) return stop();
        field.stepUp();
        update();
      }, 700);
    }

    card.addEventListener('input', () => { stop(); update(); });
    card.addEventListener('click', event => {
      const action = (event.target as Element).closest<HTMLButtonElement>('button[data-action]')?.dataset.action;
      if (!action) return;
      const wasPlaying = timer !== undefined;
      stop();
      if (action === 'reset') {
        seed = initialSeed;
        fields.forEach((field, i) => { field.value = String(method.controls[i].initial); });
      } else if (action === 'sample') {
        seed++;
      } else if (position) {
        if (action === 'prev') position.stepDown();
        if (action === 'next') position.stepUp();
        if (action === 'play' && !wasPlaying) start(position);
      }
      update();
    });
  }

  export function mountMethodLabs(root: HTMLElement): void {
    root.querySelectorAll<HTMLElement>('.method-lab[data-method]').forEach(card => {
      if (mounted.has(card)) return;
      const method = methods.find(m => m.id === card.dataset.method);
      if (!method) return;
      bindMethod(card, method);
      mounted.add(card);
    });
  }

function ldaView({ alpha, eta, doc, length, seed }: Settings) {
  const { phi, theta, tokens } = sampleDocument(alpha, eta, doc, length, seed);
  const { topic, word } = tokens.at(-1)!;
  const counts = topics.map((_, k) => tokens.filter(t => t.topic === k).length);
  const color = (k: number) => ['ml-green', 'ml-blue', 'ml-rust'][k];
  function bar(y: number, p: number, cls: string) {
    return `<rect class="ml-track" x="66" y="${y}" width="226" height="12" rx="3"/>
      <rect class="ml-bar ${cls}" x="66" y="${y}" width="${226 * p}" height="12" rx="3"/>`
      + text(352, y + 11, pct(p), 'end');
  }
  const topicBars = theta.map((p, k) => {
    const y = 14 + k * 78;
    return text(55, y + 12, `${k + 1} ${topics[k]}`, 'end') + bar(y, p, color(k))
      + text(55, y + 37, `${counts[k]} 次`, 'end') + bar(y + 25, counts[k] / length, 'ml-sample');
  }).join('');
  const wordBars = words.map((w, j) => {
    const y = 8 + 24 * j;
    return text(55, y + 11, (j === word ? '▸ ' : '') + w, 'end')
      + bar(y, phi[topic][j], j === word ? color(topic) : 'ml-sample');
  }).join('');
  const marginal = dot(theta, phi.map(p => p[word]));
  return `<div class="ml-chain" aria-label="当前生成路径">
      <strong>文档 ${doc} · 第 ${length} 词</strong><span>→ ${pct(theta[topic])}</span>
      <strong class="${color(topic)}">主题 ${topic + 1} · ${topics[topic]}</strong><span>→ ${pct(phi[topic][word])}</span>
      <strong class="${color(topic)}">「${words[word]}」</strong></div>`
    + panels(
      chart(`文档 ${doc} 的主题比例 θ`, topicBars, '每组上条是抽到的主题概率，下条是目前的主题频率。两者不必相等。'),
      chart(`主题「${topics[topic]}」的词分布 φ`, wordBars, '箭头指向本次抽中的词。每个主题都可能生成词表中的任一词。'))
    + `<div class="ml-tokens" aria-label="已生成的词和主题编号">${tokens.map(t =>
      `<span class="${color(t.topic)}">${words[t.word]}<sub>${t.topic + 1}</sub></span>`).join('')}</div>
      <p class="ml-note">下标为抽到的主题编号。当前这条路径的概率是 θ<sub>k</sub>φ<sub>kw</sub> = ${pct(theta[topic] * phi[topic][word])}。不限定主题时，把三条路径相加，得到「${words[word]}」在本篇的概率 ${pct(marginal)}。这是生成过程，不是从词反推主题。</p>`;
}
