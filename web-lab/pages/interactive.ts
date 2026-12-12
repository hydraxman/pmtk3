import { betaBernoulli, emDemo, hmmDemo, normal, pcaDemo, regressionDemo, seededRandom, sprinkler, type Evidence } from '../shared/numerics';
import type { InteractiveLabId } from './curriculum';

export interface InteractiveLabMeta {
  id: InteractiveLabId;
  chapter: string;
  title: string;
  subtitle: string;
  prompt: string;
}

export const interactiveLabs: InteractiveLabMeta[] = [
  { id: 'beta', chapter: '3', title: 'Beta–二项共轭更新', subtitle: '拖动先验与抛硬币观测次数，看后验密度如何收缩', prompt: '试试把先验 α, β 调大，再增加观测次数，观察先验与数据之间的拉力。' },
  { id: 'gaussian', chapter: '4', title: '二维高斯条件切片', subtitle: '调节相关系数 ρ 并点击左图移动观测切线 x₂，实时看条件分布均值偏移与方差收缩', prompt: '把相关性 ρ 调到 0.85，再上下拖动切线 x₂，对比右侧虚线边缘分布与实线条件分布的宽度变化。' },
  { id: 'regression', chapter: '7', title: '多项式拟合与岭回归 λ', subtitle: '调整多项式次数与 L2 正则化强度，观察过拟合被压平的过程', prompt: '先调高次数到 6、λ=0 看震荡过拟合，再缓慢增大 λ 观察曲线如何回归平滑。' },
  { id: 'logistic', chapter: '8', title: '逻辑回归决策边界与 L2 置信度', subtitle: '实时牛顿迭代求解二维逻辑回归，观察正则化 λ 如何柔化过自信概率等高线', prompt: '把 L2 正则化 λ 从 0.02 拖到 6，看 0.5 边界附近 p=0.1 与 p=0.9 等高线的间距如何拉宽。' },
  { id: 'sprinkler', chapter: '10', title: 'Sprinkler 贝叶斯网络推理', subtitle: '点击节点设定观测证据，亲眼观察 V 结构中的“解释消除”效应', prompt: '先设「草地湿润 = 是」看下雨概率上升，再设「洒水器开 = 是」观察下雨概率回落。' },
  { id: 'em', chapter: '11', title: '高斯混合模型 EM 逐轮步进', subtitle: '按轮次推进 E 步与 M 步，观察双峰密度贴合与对数似然单调上升', prompt: '从第 0 轮拖到第 30 轮，或缩小“均值间距”观察两分量交叠时的软分配行为。' },
  { id: 'pca', chapter: '12', title: '二维 PCA 主成分旋转与降维', subtitle: '改变点云倾角与次轴展宽，观察第一主轴、方差占比与一维投影重建', prompt: '增大“次轴展宽”直到接近主轴，观察 PC1 解释方差比例下降至 50% 附近。' },
  { id: 'gp', chapter: '15', title: '高斯过程后验与函数采样', subtitle: '直接点击画布添加/移除观测点，调节核长度尺度 ℓ 与观测噪声 σ_n', prompt: '点击空白处新增数据点观察置信带瞬间收缩；将 ℓ 调小看函数变曲折且空白区迅速回落先验。' },
  { id: 'hmm', chapter: '17', title: 'HMM 前向-后向平滑 vs Viterbi', subtitle: '修改状态持续概率与 0/1 观测序列，对比逐时刻后验概率与最优路径', prompt: '试试在观测序列中间夹入单个噪声翻转（如 0001000），观察高持续概率下模型如何平滑纠错。' },
  { id: 'mcmc', chapter: '24', title: 'Metropolis–Hastings 步长诊断', subtitle: '在双峰混合分布上对比过小、适中与过大提议步长的轨迹、接受率与自相关', prompt: '切换下方 3 个步长预设，观察“步长过小困在单峰”与“步长过大频繁拒绝停滞”的两种病态。' },
];

const fmt = (v: number, digits = 3) => Number.isFinite(v) ? v.toFixed(digits) : '—';
const esc = (v: string | number) => String(v).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));

function sliderHtml(id: string, label: string, min: number, max: number, step: number, value: number, suffix = '') {
  return `<label class="ilab-slider"><span class="ilab-slider-top"><span>${esc(label)}</span><output data-for="${id}">${value}${suffix}</output></span>
    <input type="range" data-ctrl="${id}" min="${min}" max="${max}" step="${step}" value="${value}">
    <span class="ilab-slider-bounds"><span>${min}${suffix}</span><span>${max}${suffix}</span></span></label>`;
}

function statsHtml(rows: [string, string][]) {
  return `<div class="ilab-stats">${rows.map(([k, v]) => `<div><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('')}</div>`;
}

function svgFrame(w: number, h: number, body: string, label: string) {
  return `<svg class="ilab-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;
}

function renderBeta(root: HTMLElement) {
  const state = { a: 2, b: 2, heads: 7, tails: 3 };
  root.innerHTML = `<div class="ilab-grid">
    <div class="ilab-controls">
      ${sliderHtml('a', '先验 α（伪正面）', 0.5, 15, 0.5, state.a)}
      ${sliderHtml('b', '先验 β（伪反面）', 0.5, 15, 0.5, state.b)}
      ${sliderHtml('heads', '观测正面次数', 0, 60, 1, state.heads)}
      ${sliderHtml('tails', '观测反面次数', 0, 60, 1, state.tails)}
      <p class="ilab-footnote">纯前端双精度实时计算 · 虚线为先验、实线阴影为后验</p>
    </div>
    <div class="ilab-stage"><div class="ilab-plot"></div><div class="ilab-metrics"></div></div>
  </div>`;

  const plotEl = root.querySelector('.ilab-plot')!;
  const metricsEl = root.querySelector('.ilab-metrics')!;

  const update = () => {
    const res = betaBernoulli(state.a, state.b, state.heads, state.tails);
    const W = 640, H = 300, L = 52, R = 616, T = 28, B = 252;
    const finiteVals = [...res.prior, ...res.posterior].filter(v => Number.isFinite(v) && v < 40);
    const ymax = Math.max(2, Math.max(...finiteVals) * 1.12);
    const sx = (v: number) => L + v * (R - L);
    const sy = (v: number) => B - Math.min(ymax, v) / ymax * (B - T);

    const priorPts = res.x.map((v, i) => `${sx(v).toFixed(1)},${sy(res.prior[i]).toFixed(1)}`).join(' ');
    const postPts = res.x.map((v, i) => `${sx(v).toFixed(1)},${sy(res.posterior[i]).toFixed(1)}`).join(' ');
    const areaPts = `${sx(res.x[0]).toFixed(1)},${B} ${postPts} ${sx(res.x.at(-1)!).toFixed(1)},${B}`;
    const meanX = sx(res.mean).toFixed(1);

    const grid = [0, 0.25, 0.5, 0.75, 1].map(t => {
      const gx = sx(t).toFixed(1);
      const gy = (B - t * (B - T)).toFixed(1);
      return `<line x1="${L}" y1="${gy}" x2="${R}" y2="${gy}" stroke="#e4e7de" stroke-width="1"/>
        <text x="${L - 8}" y="${Number(gy) + 4}" text-anchor="end" class="ilab-tick">${(t * ymax).toFixed(1)}</text>
        <text x="${gx}" y="${B + 18}" text-anchor="middle" class="ilab-tick">${t.toFixed(2)}</text>`;
    }).join('');

    plotEl.innerHTML = svgFrame(W, H, `
      ${grid}
      <path d="M${L},${T} V${B} H${R}" fill="none" stroke="#9aa69e" stroke-width="1"/>
      <polygon points="${areaPts}" fill="rgba(31,107,86,0.14)"/>
      <polyline points="${priorPts}" fill="none" stroke="#8b9990" stroke-width="2" stroke-dasharray="6 4"/>
      <polyline points="${postPts}" fill="none" stroke="#1f6b56" stroke-width="2.5"/>
      <line x1="${meanX}" y1="${T}" x2="${meanX}" y2="${B}" stroke="#c2632b" stroke-width="1.5" stroke-dasharray="3 3"/>
      <text x="${L + 8}" y="16" class="ilab-legend"><tspan fill="#8b9990">--- 先验 Beta(${state.a}, ${state.b})</tspan><tspan dx="18" fill="#1f6b56">━━ 后验 Beta(${res.alpha}, ${res.beta})</tspan><tspan dx="18" fill="#c2632b">┆ 后验均值 ${fmt(res.mean)}</tspan></text>
      <text x="${(L + R) / 2}" y="${H - 8}" text-anchor="middle" class="ilab-axis">正面概率 θ</text>`, 'Beta先验与后验密度图');

    metricsEl.innerHTML = statsHtml([
      ['后验分布', `Beta(${res.alpha}, ${res.beta})`],
      ['下一次正面预测概率', fmt(res.predictive, 3)],
      ['后验标准差', fmt(Math.sqrt(res.variance), 4)],
    ]);
  };

  root.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach(inp => {
    inp.addEventListener('input', () => {
      const k = inp.dataset.ctrl as keyof typeof state;
      state[k] = Number(inp.value);
      root.querySelector(`output[data-for="${k}"]`)!.textContent = inp.value;
      update();
    });
  });
  update();
}

function renderRegression(root: HTMLElement) {
  const state = { degree: 5, lambda: 0.2, noise: 0.35 };
  root.innerHTML = `<div class="ilab-grid">
    <div class="ilab-controls">
      ${sliderHtml('degree', '多项式次数 d', 1, 6, 1, state.degree)}
      ${sliderHtml('lambda', 'L2 岭惩罚 λ', 0, 8, 0.1, state.lambda)}
      ${sliderHtml('noise', '观测噪声 σ', 0, 0.9, 0.05, state.noise)}
      <p class="ilab-footnote">40 个固定样本（种子 42）· 岭惩罚仅收缩斜率，不惩罚截距</p>
    </div>
    <div class="ilab-stage"><div class="ilab-plot"></div><div class="ilab-metrics"></div></div>
  </div>`;

  const plotEl = root.querySelector('.ilab-plot')!;
  const metricsEl = root.querySelector('.ilab-metrics')!;

  const update = () => {
    const res = regressionDemo(42, state.noise, state.degree, state.lambda);
    const W = 640, H = 300, L = 52, R = 616, T = 28, B = 252;
    const allY = [...res.y, ...res.truth, ...res.prediction];
    const ymin = Math.min(-1.6, ...allY) - 0.15;
    const ymax = Math.max(2.6, ...allY) + 0.15;
    const sx = (v: number) => L + (v + 1) / 2 * (R - L);
    const sy = (v: number) => B - (v - ymin) / (ymax - ymin) * (B - T);

    const grid = [0, 0.25, 0.5, 0.75, 1].map(t => {
      const gy = (B - t * (B - T)).toFixed(1);
      const yv = ymin + t * (ymax - ymin);
      const xv = -1 + t * 2;
      return `<line x1="${L}" y1="${gy}" x2="${R}" y2="${gy}" stroke="#e4e7de" stroke-width="1"/>
        <text x="${L - 8}" y="${Number(gy) + 4}" text-anchor="end" class="ilab-tick">${yv.toFixed(1)}</text>
        <text x="${sx(xv).toFixed(1)}" y="${B + 18}" text-anchor="middle" class="ilab-tick">${xv.toFixed(1)}</text>`;
    }).join('');

    const dots = res.x.map((v, i) => `<circle cx="${sx(v).toFixed(1)}" cy="${sy(res.y[i]).toFixed(1)}" r="3.6" fill="#6b7a72" opacity="0.72"/>`).join('');
    const truthPts = res.grid.map((v, i) => `${sx(v).toFixed(1)},${sy(res.truth[i]).toFixed(1)}`).join(' ');
    const predPts = res.grid.map((v, i) => `${sx(v).toFixed(1)},${sy(res.prediction[i]).toFixed(1)}`).join(' ');
    const wNorm = Math.hypot(...res.coefficients.slice(1));

    plotEl.innerHTML = svgFrame(W, H, `
      ${grid}
      <path d="M${L},${T} V${B} H${R}" fill="none" stroke="#9aa69e" stroke-width="1"/>
      ${dots}
      <polyline points="${truthPts}" fill="none" stroke="#c2632b" stroke-width="2" stroke-dasharray="5 4"/>
      <polyline points="${predPts}" fill="none" stroke="#1f6b56" stroke-width="2.6"/>
      <text x="${L + 8}" y="16" class="ilab-legend"><tspan fill="#6b7a72">● 观测样本</tspan><tspan dx="16" fill="#c2632b">--- 真实曲线</tspan><tspan dx="16" fill="#1f6b56">━━ ${state.lambda > 0 ? '岭回归拟合' : 'OLS 最小二乘'}</tspan></text>
      <text x="${(L + R) / 2}" y="${H - 8}" text-anchor="middle" class="ilab-axis">输入特征 x</text>`, '多项式与岭回归拟合图');

    metricsEl.innerHTML = statsHtml([
      ['训练 RMSE', fmt(res.rmse, 3)],
      ['权重范数 ‖w₁:d‖₂', fmt(wNorm, 3)],
      ['截距 w₀（不惩罚）', fmt(res.coefficients[0], 3)],
    ]);
  };

  root.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach(inp => {
    inp.addEventListener('input', () => {
      const k = inp.dataset.ctrl as keyof typeof state;
      state[k] = Number(inp.value);
      root.querySelector(`output[data-for="${k}"]`)!.textContent = inp.value;
      update();
    });
  });
  update();
}

function renderSprinkler(root: HTMLElement) {
  const evidence: Evidence = { wet: true };
  let cloudPrior = 0.5;
  const labels: Record<'cloudy' | 'sprinkler' | 'rain' | 'wet', string> = {
    cloudy: '阴天 Cloudy',
    sprinkler: '洒水器 Sprinkler',
    rain: '下雨 Rain',
    wet: '草地湿润 WetGrass',
  };
  const keys = ['cloudy', 'sprinkler', 'rain', 'wet'] as const;

  root.innerHTML = `<div class="ilab-grid">
    <div class="ilab-controls">
      <div class="ilab-evidence-list">
        ${keys.map(k => `<div class="ilab-ev-row"><span>${labels[k]}</span>
          <div class="ilab-seg" role="group" aria-label="${labels[k]} 证据">
            <button type="button" data-node="${k}" data-val="none">未知</button>
            <button type="button" data-node="${k}" data-val="true">是</button>
            <button type="button" data-node="${k}" data-val="false">否</button>
          </div></div>`).join('')}
      </div>
      ${sliderHtml('cloud', '阴天先验 P(Cloudy)', 0.05, 0.95, 0.05, cloudPrior)}
      <p class="ilab-footnote">精确枚举 16 种联合状态 · 对比先验虚线与当前后验条</p>
    </div>
    <div class="ilab-stage"><div class="ilab-plot"></div><div class="ilab-metrics"></div></div>
  </div>`;

  const plotEl = root.querySelector('.ilab-plot')!;
  const metricsEl = root.querySelector('.ilab-metrics')!;

  const update = () => {
    for (const k of keys) {
      const cur = evidence[k] === undefined ? 'none' : String(evidence[k]);
      root.querySelectorAll<HTMLButtonElement>(`button[data-node="${k}"]`).forEach(btn => {
        btn.classList.toggle('active', btn.dataset.val === cur);
      });
    }
    let res: ReturnType<typeof sprinkler>;
    try {
      res = sprinkler(evidence, cloudPrior, 0.01);
    } catch {
      plotEl.innerHTML = '<p class="ilab-footnote">当前证据组合概率为零，请调整状态。</p>';
      return;
    }

    const pos = {
      cloudy: { x: 224, y: 20, w: 192, h: 64 },
      sprinkler: { x: 56, y: 118, w: 204, h: 64 },
      rain: { x: 380, y: 118, w: 204, h: 64 },
      wet: { x: 218, y: 216, w: 204, h: 64 },
    };
    const edges = [
      `M300,84 L184,118`,
      `M340,84 L456,118`,
      `M184,182 L292,216`,
      `M456,182 L348,216`,
    ];

    const nodesSvg = keys.map(k => {
      const p = pos[k];
      const post = res.posterior[k];
      const prior = res.prior[k];
      const obs = evidence[k];
      const barW = p.w - 24;
      const fill = obs !== undefined ? '#c2632b' : '#1f6b56';
      const tag = obs === true ? '观测=是' : obs === false ? '观测=否' : `P=${(post * 100).toFixed(1)}%`;
      return `<g class="ilab-bn-node${obs !== undefined ? ' is-obs' : ''}" data-click-node="${k}">
        <rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="8" fill="${obs !== undefined ? '#fbf3e6' : '#ffffff'}" stroke="${obs !== undefined ? '#c2632b' : '#b7c4ba'}" stroke-width="1.2"/>
        <text x="${p.x + 12}" y="${p.y + 22}" class="ilab-bn-name">${labels[k]}</text>
        <text x="${p.x + p.w - 12}" y="${p.y + 22}" text-anchor="end" class="ilab-bn-val" fill="${fill}">${tag}</text>
        <rect x="${p.x + 12}" y="${p.y + 36}" width="${barW}" height="10" rx="4" fill="#eaede5"/>
        <rect x="${p.x + 12}" y="${p.y + 36}" width="${(barW * post).toFixed(1)}" height="10" rx="4" fill="${fill}"/>
        <line x1="${(p.x + 12 + barW * prior).toFixed(1)}" y1="${p.y + 33}" x2="${(p.x + 12 + barW * prior).toFixed(1)}" y2="${p.y + 49}" stroke="#5b6860" stroke-width="1.5" stroke-dasharray="2 2"/>
      </g>`;
    }).join('');

    plotEl.innerHTML = svgFrame(640, 300, `
      <defs><marker id="bn-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1 L7 4 L1 7 z" fill="#7c8a81"/></marker></defs>
      ${edges.map(d => `<path d="${d}" fill="none" stroke="#7c8a81" stroke-width="1.4" marker-end="url(#bn-arr)"/>`).join('')}
      ${nodesSvg}`, 'Sprinkler 贝叶斯网络后验推理图');

    metricsEl.innerHTML = statsHtml([
      ['P(下雨 | 证据)', `${(res.posterior.rain * 100).toFixed(1)}%（先验 ${(res.prior.rain * 100).toFixed(1)}%）`],
      ['P(洒水器 | 证据)', `${(res.posterior.sprinkler * 100).toFixed(1)}%（先验 ${(res.prior.sprinkler * 100).toFixed(1)}%）`],
      ['证据联合概率', fmt(res.evidenceProbability, 4)],
    ]);
  };

  root.querySelectorAll<HTMLButtonElement>('.ilab-seg button').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.node as typeof keys[number];
      const v = btn.dataset.val;
      if (v === 'none') delete evidence[k];
      else evidence[k] = v === 'true';
      update();
    });
  });
  root.querySelector<HTMLInputElement>('input[data-ctrl="cloud"]')!.addEventListener('input', e => {
    cloudPrior = Number((e.target as HTMLInputElement).value);
    root.querySelector('output[data-for="cloud"]')!.textContent = String(cloudPrior);
    update();
  });
  update();
}

function renderEm(root: HTMLElement) {
  const state = { separation: 3.0, iter: 12 };
  let timer: number | undefined;
  root.innerHTML = `<div class="ilab-grid">
    <div class="ilab-controls">
      ${sliderHtml('separation', '真实双峰间距', 0.8, 5.5, 0.1, state.separation)}
      ${sliderHtml('iter', 'EM 迭代轮数', 0, 40, 1, state.iter)}
      <div class="ilab-btn-row"><button type="button" class="button light sm" data-action="step">单步 +1</button><button type="button" class="button primary sm" data-action="play">播放迭代 ▶</button></div>
      <p class="ilab-footnote">220 个混合高斯样本（种子 42）· 右下曲线显示观测对数似然单调不减</p>
    </div>
    <div class="ilab-stage"><div class="ilab-plot"></div><div class="ilab-metrics"></div></div>
  </div>`;

  const plotEl = root.querySelector('.ilab-plot')!;
  const metricsEl = root.querySelector('.ilab-metrics')!;
  const iterInput = root.querySelector<HTMLInputElement>('input[data-ctrl="iter"]')!;
  const iterOut = root.querySelector<HTMLElement>('output[data-for="iter"]')!;
  const playBtn = root.querySelector<HTMLButtonElement>('button[data-action="play"]')!;

  const update = () => {
    const full = emDemo(42, state.separation, 40);
    const fit = full.history[state.iter];
    const W = 640, H = 300, L = 48, R = 412, T = 28, B = 252;
    const bins = 30, lo = -6, hi = 6, bw = (hi - lo) / bins;
    const counts = Array(bins).fill(0) as number[];
    full.data.forEach(v => { const idx = Math.floor((v - lo) / bw); if (idx >= 0 && idx < bins) counts[idx]++; });
    const histY = counts.map(c => c / (full.data.length * bw));
    const curves = fit.means.map((mu, k) => full.x.map(v =>
      fit.weights[k] * Math.exp(-0.5 * (v - mu) ** 2 / fit.variances[k]) / Math.sqrt(2 * Math.PI * fit.variances[k])));
    const mix = full.x.map((_, i) => curves[0][i] + curves[1][i]);
    const ymax = Math.max(0.35, ...histY, ...mix) * 1.15;
    const sx = (v: number) => L + (v - lo) / (hi - lo) * (R - L);
    const sy = (v: number) => B - v / ymax * (B - T);

    const bars = histY.map((h, i) => {
      const bx = sx(lo + i * bw), bx2 = sx(lo + (i + 1) * bw);
      const by = sy(h);
      return `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${Math.max(1, bx2 - bx - 1).toFixed(1)}" height="${(B - by).toFixed(1)}" fill="#dfe5dc"/>`;
    }).join('');
    const c1 = full.x.map((v, i) => `${sx(v).toFixed(1)},${sy(curves[0][i]).toFixed(1)}`).join(' ');
    const c2 = full.x.map((v, i) => `${sx(v).toFixed(1)},${sy(curves[1][i]).toFixed(1)}`).join(' ');
    const cm = full.x.map((v, i) => `${sx(v).toFixed(1)},${sy(mix[i]).toFixed(1)}`).join(' ');

    // Right mini-panel: log-likelihood progression
    const RL = 456, RR = 620, RT = 46, RB = 252;
    const lls = full.history.map(h => h.likelihood);
    const lmin = Math.min(...lls), lmax = Math.max(...lls);
    const lspan = Math.max(1e-6, lmax - lmin);
    const lx = (it: number) => RL + it / 40 * (RR - RL);
    const ly = (v: number) => RB - (v - lmin) / lspan * (RB - RT);
    const llPts = full.history.map(h => `${lx(h.iteration).toFixed(1)},${ly(h.likelihood).toFixed(1)}`).join(' ');

    plotEl.innerHTML = svgFrame(W, H, `
      <path d="M${L},${T} V${B} H${R}" fill="none" stroke="#9aa69e" stroke-width="1"/>
      ${bars}
      <polyline points="${c1}" fill="none" stroke="#1f6b56" stroke-width="2.2"/>
      <polyline points="${c2}" fill="none" stroke="#c2632b" stroke-width="2.2"/>
      <polyline points="${cm}" fill="none" stroke="#182620" stroke-width="1.8" stroke-dasharray="4 3"/>
      <text x="${L + 4}" y="16" class="ilab-legend"><tspan fill="#1f6b56">━━ 分量 1</tspan><tspan dx="12" fill="#c2632b">━━ 分量 2</tspan><tspan dx="12" fill="#182620">--- 混合密度</tspan></text>
      <text x="${(L + R) / 2}" y="${H - 8}" text-anchor="middle" class="ilab-axis">观测值 x（第 ${state.iter} 轮）</text>
      <path d="M${RL},${RT} V${RB} H${RR}" fill="none" stroke="#9aa69e" stroke-width="1"/>
      <polyline points="${llPts}" fill="none" stroke="#1f6b56" stroke-width="2"/>
      <circle cx="${lx(state.iter).toFixed(1)}" cy="${ly(fit.likelihood).toFixed(1)}" r="4.5" fill="#c2632b"/>
      <text x="${(RL + RR) / 2}" y="28" text-anchor="middle" class="ilab-legend" fill="#3a4a42">对数似然 log p(D)</text>
      <text x="${(RL + RR) / 2}" y="${H - 8}" text-anchor="middle" class="ilab-axis">迭代轮数</text>`, 'EM算法拟合混合高斯与对数似然曲线');

    metricsEl.innerHTML = statsHtml([
      ['当前对数似然', fmt(fit.likelihood, 2)],
      ['拟合均值 μ₁ / μ₂', `${fmt(fit.means[0], 2)} / ${fmt(fit.means[1], 2)}`],
      ['混合权重 π₁ / π₂', `${fmt(fit.weights[0], 2)} / ${fmt(fit.weights[1], 2)}`],
    ]);
  };

  root.querySelector<HTMLInputElement>('input[data-ctrl="separation"]')!.addEventListener('input', e => {
    state.separation = Number((e.target as HTMLInputElement).value);
    root.querySelector('output[data-for="separation"]')!.textContent = String(state.separation);
    update();
  });
  iterInput.addEventListener('input', () => {
    state.iter = Number(iterInput.value);
    iterOut.textContent = String(state.iter);
    update();
  });
  root.querySelector<HTMLButtonElement>('button[data-action="step"]')!.addEventListener('click', () => {
    state.iter = (state.iter + 1) % 41;
    iterInput.value = String(state.iter);
    iterOut.textContent = String(state.iter);
    update();
  });
  playBtn.addEventListener('click', () => {
    if (timer !== undefined) {
      clearInterval(timer); timer = undefined; playBtn.textContent = '播放迭代 ▶'; return;
    }
    if (state.iter >= 40) state.iter = 0;
    playBtn.textContent = '暂停 ⏸';
    timer = window.setInterval(() => {
      if (!document.body.contains(root)) { clearInterval(timer); return; }
      state.iter++;
      iterInput.value = String(state.iter);
      iterOut.textContent = String(state.iter);
      update();
      if (state.iter >= 40) { clearInterval(timer); timer = undefined; playBtn.textContent = '播放迭代 ▶'; }
    }, 140);
  });
  update();
}

function renderPca(root: HTMLElement) {
  const state = { angle: 35, spread: 0.45 };
  root.innerHTML = `<div class="ilab-grid">
    <div class="ilab-controls">
      ${sliderHtml('angle', '点云旋转倾角', -85, 85, 5, state.angle, '°')}
      ${sliderHtml('spread', '次轴展宽 σ₂', 0.1, 1.65, 0.05, state.spread)}
      <p class="ilab-footnote">140 个二维样本（种子 42）· 绿点为一维主成分投影重建</p>
    </div>
    <div class="ilab-stage"><div class="ilab-plot"></div><div class="ilab-metrics"></div></div>
  </div>`;

  const plotEl = root.querySelector('.ilab-plot')!;
  const metricsEl = root.querySelector('.ilab-metrics')!;

  const update = () => {
    const res = pcaDemo(42, state.angle, state.spread, 140, 'population');
    const W = 640, H = 300, cx = 320, cy = 152, scale = 32;
    const sx = (v: number) => cx + v * scale;
    const sy = (v: number) => cy - v * scale;

    const rays = res.points.map((p, i) => {
      const r = res.reconstructed[i];
      return `<line x1="${sx(p[0]).toFixed(1)}" y1="${sy(p[1]).toFixed(1)}" x2="${sx(r[0]).toFixed(1)}" y2="${sy(r[1]).toFixed(1)}" stroke="#dce3d9" stroke-width="1"/>`;
    }).join('');
    const pts = res.points.map(p => `<circle cx="${sx(p[0]).toFixed(1)}" cy="${sy(p[1]).toFixed(1)}" r="3" fill="#7c8b83" opacity="0.65"/>`).join('');
    const recon = res.reconstructed.map(r => `<circle cx="${sx(r[0]).toFixed(1)}" cy="${sy(r[1]).toFixed(1)}" r="2.2" fill="#1f6b56" opacity="0.75"/>`).join('');

    const axes = res.eigenvectors.map((v, k) => {
      const len = 2.1 * Math.sqrt(Math.max(0, res.eigenvalues[k]));
      const x1 = sx(res.mean[0] - len * v[0]).toFixed(1), y1 = sy(res.mean[1] - len * v[1]).toFixed(1);
      const x2 = sx(res.mean[0] + len * v[0]).toFixed(1), y2 = sy(res.mean[1] + len * v[1]).toFixed(1);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${k ? '#c2632b' : '#1f6b56'}" stroke-width="${k ? 2.2 : 2.8}"/>`;
    }).join('');

    plotEl.innerHTML = svgFrame(W, H, `
      <line x1="40" y1="${cy}" x2="600" y2="${cy}" stroke="#e4e7de" stroke-width="1"/>
      <line x1="${cx}" y1="26" x2="${cx}" y2="274" stroke="#e4e7de" stroke-width="1"/>
      ${rays}${pts}${recon}${axes}
      <text x="44" y="18" class="ilab-legend"><tspan fill="#7c8b83">● 原始点云</tspan><tspan dx="14" fill="#1f6b56">━━ PC1 主轴与投影</tspan><tspan dx="14" fill="#c2632b">━━ PC2 次轴</tspan></text>`, '二维PCA主成分投影图');

    metricsEl.innerHTML = statsHtml([
      ['PC1 方差解释率', `${(res.explained * 100).toFixed(1)}%`],
      ['特征值 λ₁', fmt(res.eigenvalues[0], 3)],
      ['特征值 λ₂', fmt(res.eigenvalues[1], 3)],
    ]);
  };

  root.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach(inp => {
    inp.addEventListener('input', () => {
      const k = inp.dataset.ctrl as keyof typeof state;
      state[k] = Number(inp.value);
      root.querySelector(`output[data-for="${k}"]`)!.textContent = inp.value + (k === 'angle' ? '°' : '');
      update();
    });
  });
  update();
}

function renderHmm(root: HTMLElement) {
  const state = { stay: 0.85, acc: 0.8, seq: '00010001110111' };
  root.innerHTML = `<div class="ilab-grid">
    <div class="ilab-controls">
      ${sliderHtml('stay', '状态自转移概率（持续性）', 0.1, 0.98, 0.02, state.stay)}
      ${sliderHtml('acc', '观测发射准确率', 0.52, 0.98, 0.02, state.acc)}
      <label class="ilab-text-field"><span>0/1 观测序列</span><input type="text" data-ctrl="seq" value="${state.seq}" maxlength="40" aria-label="0和1组成的观测序列"></label>
      <p class="ilab-footnote">平滑后验 γₜ 使用整段观测，下方方块对照 Viterbi 全局最优路径</p>
    </div>
    <div class="ilab-stage"><div class="ilab-plot"></div><div class="ilab-metrics"></div></div>
  </div>`;

  const plotEl = root.querySelector('.ilab-plot')!;
  const metricsEl = root.querySelector('.ilab-metrics')!;

  const update = () => {
    const clean = state.seq.replace(/[^01]/g, '').slice(0, 40) || '0';
    const res = hmmDemo(state.stay, state.acc, clean);
    const W = 640, H = 300, L = 52, R = 612, T = 32, B = 200;
    const n = res.observations.length;
    const sx = (i: number) => n === 1 ? (L + R) / 2 : L + i / (n - 1) * (R - L);
    const sy = (p: number) => B - p * (B - T);

    const pts = res.marginals.map((row, i) => `${sx(i).toFixed(1)},${sy(row[1]).toFixed(1)}`).join(' ');
    const dots = res.marginals.map((row, i) => {
      const cx = sx(i).toFixed(1), cy = sy(row[1]).toFixed(1);
      const obs = res.observations[i], vit = res.viterbi[i];
      return `<circle cx="${cx}" cy="${cy}" r="4" fill="#1f6b56"/>
        <text x="${cx}" y="226" text-anchor="middle" class="ilab-tick" fill="${obs ? '#c2632b' : '#5b6860'}">${obs}</text>
        <rect x="${(Number(cx) - 9).toFixed(1)}" y="240" width="18" height="18" rx="4" fill="${vit ? '#1f6b56' : '#dfe5dc'}"/>
        <text x="${cx}" y="253" text-anchor="middle" font-size="11" fill="${vit ? '#fff' : '#3a4a42'}">${vit}</text>`;
    }).join('');

    plotEl.innerHTML = svgFrame(W, H, `
      <line x1="${L}" y1="${sy(0.5).toFixed(1)}" x2="${R}" y2="${sy(0.5).toFixed(1)}" stroke="#d8ded4" stroke-dasharray="4 4"/>
      <line x1="${L}" y1="${T}" x2="${R}" y2="${T}" stroke="#eaede5"/>
      <path d="M${L},${T} V${B} H${R}" fill="none" stroke="#9aa69e" stroke-width="1"/>
      <text x="${L - 8}" y="${T + 4}" text-anchor="end" class="ilab-tick">1.0</text>
      <text x="${L - 8}" y="${sy(0.5) + 4}" text-anchor="end" class="ilab-tick">0.5</text>
      <text x="${L - 8}" y="${B + 4}" text-anchor="end" class="ilab-tick">0.0</text>
      <polyline points="${pts}" fill="none" stroke="#1f6b56" stroke-width="2.5"/>
      ${dots}
      <text x="${L - 8}" y="226" text-anchor="end" class="ilab-tick">观测</text>
      <text x="${L - 8}" y="253" text-anchor="end" class="ilab-tick">Viterbi</text>
      <text x="${L + 6}" y="18" class="ilab-legend"><tspan fill="#1f6b56">━━ 平滑后验 P(zₜ = 1 | y₁:T)</tspan></text>`, 'HMM平滑概率与Viterbi解码对比图');

    const marginalPath = res.marginals.map(r => r[1] >= 0.5 ? 1 : 0).join('');
    const vitPath = res.viterbi.join('');
    metricsEl.innerHTML = statsHtml([
      ['序列对数似然', fmt(res.logLikelihood, 2)],
      ['Viterbi 最优路径', vitPath],
      ['平滑阈值路径', marginalPath === vitPath ? '与 Viterbi 一致' : marginalPath],
    ]);
  };

  root.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach(inp => {
    inp.addEventListener('input', () => {
      const k = inp.dataset.ctrl as 'stay' | 'acc';
      state[k] = Number(inp.value);
      root.querySelector(`output[data-for="${k}"]`)!.textContent = inp.value;
      update();
    });
  });
  root.querySelector<HTMLInputElement>('input[data-ctrl="seq"]')!.addEventListener('input', e => {
    state.seq = (e.target as HTMLInputElement).value;
    update();
  });
  update();
}

function renderGaussian(root: HTMLElement) {
  const state = { rho: 0.78, s1: 1.2, s2: 1.1, x2: 1.2 };
  root.innerHTML = `<div class="ilab-grid">
    <div class="ilab-controls">
      ${sliderHtml('rho', '相关系数 ρ', -0.92, 0.92, 0.04, state.rho)}
      ${sliderHtml('s1', 'x₁ 标准差 σ₁', 0.5, 2.0, 0.1, state.s1)}
      ${sliderHtml('s2', 'x₂ 标准差 σ₂', 0.5, 2.0, 0.1, state.s2)}
      ${sliderHtml('x2', '观测切片 x₂', -2.8, 2.8, 0.1, state.x2)}
      <p class="ilab-footnote">也可直接在左图点击设置观测高度 x₂ · 右图对比边缘 p(x₁) 与条件 p(x₁ | x₂)</p>
    </div>
    <div class="ilab-stage"><div class="ilab-plot"></div><div class="ilab-metrics"></div></div>
  </div>`;

  const plotEl = root.querySelector('.ilab-plot')!;
  const metricsEl = root.querySelector('.ilab-metrics')!;
  const x2Input = root.querySelector<HTMLInputElement>('input[data-ctrl="x2"]')!;
  const x2Out = root.querySelector<HTMLElement>('output[data-for="x2"]')!;

  const update = () => {
    const { rho, s1, s2, x2 } = state;
    const condMean = rho * (s1 / s2) * x2;
    const condStd = s1 * Math.sqrt(Math.max(1e-6, 1 - rho * rho));
    const varReduction = (1 - condStd * condStd / (s1 * s1)) * 100;

    // Left panel: 2D ellipses on [-4, 4]^2
    const W = 640, H = 310;
    const L1 = 42, R1 = 314, T1 = 34, B1 = 266;
    const cx = (L1 + R1) / 2, cy = (T1 + B1) / 2, sc = (R1 - L1) / 8;
    const sx = (v: number) => cx + v * sc;
    const sy = (v: number) => cy - v * sc;

    // Covariance Cholesky: L = [[s1, 0], [rho*s2, s2*sqrt(1-rho^2)]]
    const l21 = rho * s2;
    const l22 = s2 * Math.sqrt(Math.max(1e-6, 1 - rho * rho));
    const ellipses = [1, 2, 2.8].map((rad, idx) => {
      const pts: string[] = [];
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const u = rad * Math.cos(a), v = rad * Math.sin(a);
        const ex = s1 * u;
        const ey = l21 * u + l22 * v;
        pts.push(`${sx(ex).toFixed(1)},${sy(ey).toFixed(1)}`);
      }
      const fill = idx === 0 ? 'rgba(31,107,86,0.14)' : idx === 1 ? 'rgba(31,107,86,0.06)' : 'none';
      return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="#1f6b56" stroke-width="${idx === 0 ? 1.8 : 1.1}" opacity="${idx === 2 ? 0.45 : 0.85}"/>`;
    }).join('');

    const sliceY = sy(x2);
    const bandL = sx(Math.max(-3.9, condMean - condStd));
    const bandR = sx(Math.min(3.9, condMean + condStd));

    // Right panel: 1D marginal vs conditional density p(x1)
    const L2 = 368, R2 = 618, T2 = 34, B2 = 266;
    const xs = Array.from({ length: 141 }, (_, i) => -4 + (8 * i) / 140);
    const pdf = (x: number, m: number, sd: number) =>
      Math.exp(-0.5 * ((x - m) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
    const margY = xs.map(v => pdf(v, 0, s1));
    const condY = xs.map(v => pdf(v, condMean, condStd));
    const ymax = Math.max(0.4, ...margY, ...condY) * 1.15;
    const rx = (v: number) => L2 + ((v + 4) / 8) * (R2 - L2);
    const ry = (v: number) => B2 - (v / ymax) * (B2 - T2);

    const margPts = xs.map((v, i) => `${rx(v).toFixed(1)},${ry(margY[i]).toFixed(1)}`).join(' ');
    const condPts = xs.map((v, i) => `${rx(v).toFixed(1)},${ry(condY[i]).toFixed(1)}`).join(' ');
    const condArea = `${rx(-4).toFixed(1)},${B2} ${condPts} ${rx(4).toFixed(1)},${B2}`;

    plotEl.innerHTML = svgFrame(W, H, `
      <rect x="${L1}" y="${T1}" width="${R1 - L1}" height="${B1 - T1}" fill="#ffffff" stroke="#d8ded4" class="gauss-hit" style="cursor:ns-resize"/>
      <g pointer-events="none">
        <line x1="${L1}" y1="${cy}" x2="${R1}" y2="${cy}" stroke="#ecefe8"/>
        <line x1="${cx}" y1="${T1}" x2="${cx}" y2="${B1}" stroke="#ecefe8"/>
        ${ellipses}
        <line x1="${L1}" y1="${sliceY.toFixed(1)}" x2="${R1}" y2="${sliceY.toFixed(1)}" stroke="#c2632b" stroke-width="1.6" stroke-dasharray="5 3"/>
        <line x1="${bandL.toFixed(1)}" y1="${sliceY.toFixed(1)}" x2="${bandR.toFixed(1)}" y2="${sliceY.toFixed(1)}" stroke="#c2632b" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="${sx(condMean).toFixed(1)}" cy="${sliceY.toFixed(1)}" r="4.5" fill="#182620"/>
      </g>
      <text x="${L1 + 6}" y="20" class="ilab-legend" fill="#182620">二维联合分布等高椭圆（点击改 x₂）</text>
      <text x="${(L1 + R1) / 2}" y="${H - 10}" text-anchor="middle" class="ilab-axis">x₁</text>
      <text x="16" y="${cy}" text-anchor="middle" class="ilab-axis">x₂</text>

      <path d="M${L2},${T2} V${B2} H${R2}" fill="none" stroke="#9aa69e" stroke-width="1"/>
      <polygon points="${condArea}" fill="rgba(194,99,43,0.16)"/>
      <polyline points="${margPts}" fill="none" stroke="#7c8b83" stroke-width="1.8" stroke-dasharray="5 4"/>
      <polyline points="${condPts}" fill="none" stroke="#c2632b" stroke-width="2.4"/>
      <line x1="${rx(condMean).toFixed(1)}" y1="${T2}" x2="${rx(condMean).toFixed(1)}" y2="${B2}" stroke="#182620" stroke-width="1.2" stroke-dasharray="2 3"/>
      <text x="${L2 + 4}" y="20" class="ilab-legend"><tspan fill="#7c8b83">--- 边缘 p(x₁)</tspan><tspan dx="12" fill="#c2632b">━━ 条件 p(x₁|x₂)</tspan></text>
      <text x="${(L2 + R2) / 2}" y="${H - 10}" text-anchor="middle" class="ilab-axis">x₁ 切片密度（x₂ = ${x2.toFixed(1)}）</text>`, '二维高斯等高椭圆与条件分布切片图');

    plotEl.querySelector('.gauss-hit')?.addEventListener('click', event => {
      const svg = plotEl.querySelector('svg')!;
      const rect = svg.getBoundingClientRect();
      const my = ((event as MouseEvent).clientY - rect.top) * (H / rect.height);
      const val = Math.max(-2.8, Math.min(2.8, Math.round(((cy - my) / sc) * 10) / 10));
      state.x2 = val;
      x2Input.value = String(val);
      x2Out.textContent = val.toFixed(1);
      update();
    });

    metricsEl.innerHTML = statsHtml([
      ['条件均值 μ₁|₂', fmt(condMean, 3)],
      ['条件标准差 σ₁|₂', `${fmt(condStd, 3)}（原 σ₁=${s1.toFixed(1)}）`],
      ['方差收缩比例 ρ²', `${varReduction.toFixed(1)}%`],
    ]);
  };

  root.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach(inp => {
    inp.addEventListener('input', () => {
      const k = inp.dataset.ctrl as keyof typeof state;
      state[k] = Number(inp.value);
      root.querySelector(`output[data-for="${k}"]`)!.textContent = inp.value;
      update();
    });
  });
  update();
}

function fitLogistic2D(points: { x1: number; x2: number; y: number }[], lambda: number) {
  let w0 = 0, w1 = 0, w2 = 0;
  const sig = (a: number) => 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, a))));
  for (let iter = 0; iter < 25; iter++) {
    let g0 = 0, g1 = lambda * w1, g2 = lambda * w2;
    let h00 = 1e-6, h01 = 0, h02 = 0, h11 = lambda + 1e-6, h12 = 0, h22 = lambda + 1e-6;
    for (const pt of points) {
      const p = sig(w0 + w1 * pt.x1 + w2 * pt.x2);
      const r = p - pt.y;
      const v = Math.max(1e-6, p * (1 - p));
      g0 += r; g1 += r * pt.x1; g2 += r * pt.x2;
      h00 += v; h01 += v * pt.x1; h02 += v * pt.x2;
      h11 += v * pt.x1 * pt.x1; h12 += v * pt.x1 * pt.x2; h22 += v * pt.x2 * pt.x2;
    }
    // 3x3 symmetric linear solve via Cramer's rule
    const det = h00 * (h11 * h22 - h12 * h12) - h01 * (h01 * h22 - h12 * h02) + h02 * (h01 * h12 - h11 * h02);
    if (!Number.isFinite(det) || Math.abs(det) < 1e-12) break;
    const d0 = (g0 * (h11 * h22 - h12 * h12) - h01 * (g1 * h22 - h12 * g2) + h02 * (g1 * h12 - h11 * g2)) / det;
    const d1 = (h00 * (g1 * h22 - h12 * g2) - g0 * (h01 * h22 - h12 * h02) + h02 * (h01 * g2 - g1 * h02)) / det;
    const d2 = (h00 * (h11 * g2 - g1 * h12) - h01 * (h01 * g2 - g1 * h02) + g0 * (h01 * h12 - h11 * h02)) / det;
    w0 -= d0; w1 -= d1; w2 -= d2;
    if (Math.hypot(d0, d1, d2) < 1e-6) break;
  }
  return { w0, w1, w2, prob: (x1: number, x2: number) => sig(w0 + w1 * x1 + w2 * x2) };
}

function renderLogistic(root: HTMLElement) {
  const state = { lambda: 0.25, sep: 1.9, thresh: 0.5 };
  root.innerHTML = `<div class="ilab-grid">
    <div class="ilab-controls">
      ${sliderHtml('lambda', 'L2 正则化强度 λ', 0.02, 10, 0.05, state.lambda)}
      ${sliderHtml('sep', '两类中心间距', 0.8, 3.4, 0.1, state.sep)}
      ${sliderHtml('thresh', '分类判定阈值 τ', 0.15, 0.85, 0.05, state.thresh)}
      <p class="ilab-footnote">牛顿法实时求解 · 背景色块深浅表示预测概率 p(y=1|x)，实线为阈值 τ 边界</p>
    </div>
    <div class="ilab-stage"><div class="ilab-plot"></div><div class="ilab-metrics"></div></div>
  </div>`;

  const plotEl = root.querySelector('.ilab-plot')!;
  const metricsEl = root.querySelector('.ilab-metrics')!;

  const update = () => {
    const rng = seededRandom(42);
    const pts: { x1: number; x2: number; y: number }[] = [];
    for (let i = 0; i < 64; i++) {
      const y = i < 32 ? 0 : 1;
      const shift = (y === 1 ? 0.5 : -0.5) * state.sep;
      pts.push({ x1: shift + 0.85 * normal(rng), x2: shift * 0.7 + 0.85 * normal(rng), y });
    }
    const model = fitLogistic2D(pts, state.lambda);
    const W = 640, H = 300, L = 48, R = 612, T = 28, B = 258;
    const minX = -3.8, maxX = 3.8, minY = -3.2, maxY = 3.2;
    const sx = (v: number) => L + ((v - minX) / (maxX - minX)) * (R - L);
    const sy = (v: number) => B - ((v - minY) / (maxY - minY)) * (B - T);

    // Probability grid background (28 x 16 cells)
    const cols = 28, rows = 16;
    const cw = (R - L) / cols, ch = (B - T) / rows;
    const cells: string[] = [];
    for (let r = 0; r < rows; r++) {
      const yv = maxY - ((r + 0.5) / rows) * (maxY - minY);
      for (let c = 0; c < cols; c++) {
        const xv = minX + ((c + 0.5) / cols) * (maxX - minX);
        const p = model.prob(xv, yv);
        const alpha = (Math.abs(p - 0.5) * 0.62).toFixed(3);
        const fill = p >= 0.5 ? `rgba(31,107,86,${alpha})` : `rgba(194,99,43,${alpha})`;
        cells.push(`<rect x="${(L + c * cw).toFixed(1)}" y="${(T + r * ch).toFixed(1)}" width="${(cw + 0.4).toFixed(1)}" height="${(ch + 0.4).toFixed(1)}" fill="${fill}"/>`);
      }
    }

    const lineForProb = (pTarget: number, stroke: string, dash: string, sw: number) => {
      const logit = Math.log(pTarget / (1 - pTarget));
      if (Math.abs(model.w2) > 1e-5) {
        const yAt = (x: number) => (logit - model.w0 - model.w1 * x) / model.w2;
        return `<line x1="${sx(minX).toFixed(1)}" y1="${sy(yAt(minX)).toFixed(1)}" x2="${sx(maxX).toFixed(1)}" y2="${sy(yAt(maxX)).toFixed(1)}" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} clip-path="url(#log-clip)"/>`;
      }
      if (Math.abs(model.w1) > 1e-5) {
        const x = (logit - model.w0) / model.w1;
        return `<line x1="${sx(x).toFixed(1)}" y1="${T}" x2="${sx(x).toFixed(1)}" y2="${B}" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} clip-path="url(#log-clip)"/>`;
      }
      return '';
    };

    const dots = pts.map(pt => `<circle cx="${sx(pt.x1).toFixed(1)}" cy="${sy(pt.x2).toFixed(1)}" r="4.2" fill="${pt.y ? '#143832' : '#c2632b'}" stroke="#fff" stroke-width="1.2"/>`).join('');
    let correct = 0, nll = 0;
    for (const pt of pts) {
      const p = Math.max(1e-9, Math.min(1 - 1e-9, model.prob(pt.x1, pt.x2)));
      if ((p >= state.thresh ? 1 : 0) === pt.y) correct++;
      nll -= pt.y ? Math.log(p) : Math.log(1 - p);
    }

    plotEl.innerHTML = svgFrame(W, H, `
      <defs><clipPath id="log-clip"><rect x="${L}" y="${T}" width="${R - L}" height="${B - T}"/></clipPath></defs>
      ${cells.join('')}
      <rect x="${L}" y="${T}" width="${R - L}" height="${B - T}" fill="none" stroke="#9aa69e" stroke-width="1"/>
      ${lineForProb(0.1, '#7c8b83', '4 4', 1.2)}
      ${lineForProb(0.9, '#7c8b83', '4 4', 1.2)}
      ${lineForProb(state.thresh, '#182620', '', 2.4)}
      ${dots}
      <text x="${L + 4}" y="17" class="ilab-legend"><tspan fill="#c2632b">● y=0</tspan><tspan dx="12" fill="#143832">● y=1</tspan><tspan dx="14" fill="#182620">━━ 边界 p=${state.thresh.toFixed(2)}</tspan><tspan dx="12" fill="#637068">--- p=0.1 / 0.9 置信带</tspan></text>
      <text x="${(L + R) / 2}" y="${H - 8}" text-anchor="middle" class="ilab-axis">特征 x₁（纵轴 x₂）</text>`, '逻辑回归二维概率等高线与分类边界图');

    metricsEl.innerHTML = statsHtml([
      ['训练集准确率', `${((correct / pts.length) * 100).toFixed(1)}%`],
      ['权重范数 ‖w‖₂', fmt(Math.hypot(model.w1, model.w2), 3)],
      ['平均交叉熵损失', fmt(nll / pts.length, 3)],
    ]);
  };

  root.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach(inp => {
    inp.addEventListener('input', () => {
      const k = inp.dataset.ctrl as keyof typeof state;
      state[k] = Number(inp.value);
      root.querySelector(`output[data-for="${k}"]`)!.textContent = inp.value;
      update();
    });
  });
  update();
}

function cholesky(A: number[][]): number[][] {
  const n = A.length;
  const L = Array.from({ length: n }, () => Array(n).fill(0) as number[]);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = A[i][j];
      for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      L[i][j] = i === j ? Math.sqrt(Math.max(1e-10, s)) : s / L[j][j];
    }
  }
  return L;
}
function solveLower(L: number[][], b: number[]): number[] {
  const n = L.length, x = Array(n).fill(0) as number[];
  for (let i = 0; i < n; i++) {
    let s = b[i];
    for (let k = 0; k < i; k++) s -= L[i][k] * x[k];
    x[i] = s / L[i][i];
  }
  return x;
}
function solveUpperT(L: number[][], b: number[]): number[] {
  const n = L.length, x = Array(n).fill(0) as number[];
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i];
    for (let k = i + 1; k < n; k++) s -= L[k][i] * x[k];
    x[i] = s / L[i][i];
  }
  return x;
}

function renderGp(root: HTMLElement) {
  const defaultPts = [
    { x: -3.2, y: -0.6 },
    { x: -1.8, y: 1.1 },
    { x: -0.4, y: 0.25 },
    { x: 1.3, y: -0.9 },
    { x: 2.9, y: 0.75 },
  ];
  let obs = defaultPts.map(p => ({ ...p }));
  const state = { ell: 1.0, noise: 0.16, sf: 1.0, seed: 42 };

  root.innerHTML = `<div class="ilab-grid">
    <div class="ilab-controls">
      ${sliderHtml('ell', 'RBF 长度尺度 ℓ', 0.25, 2.6, 0.05, state.ell)}
      ${sliderHtml('noise', '观测噪声 σ_n', 0.02, 0.75, 0.02, state.noise)}
      ${sliderHtml('sf', '先验幅值 σ_f', 0.4, 1.8, 0.1, state.sf)}
      <div class="ilab-btn-row">
        <button type="button" class="button primary sm" data-action="resample">重新采样函数</button>
        <button type="button" class="button light sm" data-action="reset">重置观测点</button>
      </div>
      <p class="ilab-footnote">点击右侧空白处<strong>新增观测点</strong>，点击已有黑点可<strong>删除</strong>（最多 16 个点）</p>
    </div>
    <div class="ilab-stage"><div class="ilab-plot"></div><div class="ilab-metrics"></div></div>
  </div>`;

  const plotEl = root.querySelector('.ilab-plot')!;
  const metricsEl = root.querySelector('.ilab-metrics')!;

  const update = () => {
    const W = 640, H = 300, L = 48, R = 616, T = 28, B = 254;
    const minX = -4, maxX = 4, minY = -2.6, maxY = 2.6;
    const sx = (v: number) => L + ((v - minX) / (maxX - minX)) * (R - L);
    const sy = (v: number) => B - ((v - minY) / (maxY - minY)) * (B - T);

    const gridN = 65;
    const xs = Array.from({ length: gridN }, (_, i) => minX + ((maxX - minX) * i) / (gridN - 1));
    const kernel = (a: number, b: number) => (state.sf ** 2) * Math.exp(-0.5 * ((a - b) / state.ell) ** 2);

    const n = obs.length;
    const mean = Array(gridN).fill(0) as number[];
    const cov: number[][] = Array.from({ length: gridN }, (_, i) =>
      Array.from({ length: gridN }, (_, j) => kernel(xs[i], xs[j]) + (i === j ? 1e-6 : 0))
    );

    let logMargLik = 0;
    if (n > 0) {
      const Kxx = Array.from({ length: n }, (_, i) =>
        Array.from({ length: n }, (_, j) => kernel(obs[i].x, obs[j].x) + (i === j ? state.noise ** 2 + 1e-6 : 0))
      );
      const Lmat = cholesky(Kxx);
      const yVec = obs.map(p => p.y);
      const alpha = solveUpperT(Lmat, solveLower(Lmat, yVec));

      const Kstar = xs.map(x => obs.map(p => kernel(x, p.x)));
      const V = Kstar.map(row => solveLower(Lmat, row));
      for (let i = 0; i < gridN; i++) {
        let m = 0;
        for (let k = 0; k < n; k++) m += Kstar[i][k] * alpha[k];
        mean[i] = m;
        for (let j = 0; j < gridN; j++) {
          let dot = 0;
          for (let k = 0; k < n; k++) dot += V[i][k] * V[j][k];
          cov[i][j] -= dot;
        }
      }
      let quad = 0, logDet = 0;
      for (let i = 0; i < n; i++) { quad += yVec[i] * alpha[i]; logDet += Math.log(Lmat[i][i]); }
      logMargLik = -0.5 * quad - logDet - 0.5 * n * Math.log(2 * Math.PI);
    }

    const std = xs.map((_, i) => Math.sqrt(Math.max(0, cov[i][i])));
    const Lpost = cholesky(cov);
    const rng = seededRandom(state.seed);
    const drawColors = ['#3b7d69', '#879d7c', '#63899b', '#b8834b', '#7b6ea8'];
    const draws = drawColors.map(color => {
      const z = Array.from({ length: gridN }, () => normal(rng));
      const pts = xs.map((x, i) => {
        let yv = mean[i];
        for (let k = 0; k <= i; k++) yv += Lpost[i][k] * z[k];
        return `${sx(x).toFixed(1)},${sy(Math.max(minY, Math.min(maxY, yv))).toFixed(1)}`;
      }).join(' ');
      return `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.35" opacity="0.65" clip-path="url(#gp-clip)"/>`;
    }).join('');

    const upper = xs.map((x, i) => `${sx(x).toFixed(1)},${sy(Math.max(minY, Math.min(maxY, mean[i] + 2 * std[i]))).toFixed(1)}`);
    const lower = xs.map((x, i) => `${sx(x).toFixed(1)},${sy(Math.max(minY, Math.min(maxY, mean[i] - 2 * std[i]))).toFixed(1)}`).reverse();
    const meanPts = xs.map((x, i) => `${sx(x).toFixed(1)},${sy(Math.max(minY, Math.min(maxY, mean[i]))).toFixed(1)}`).join(' ');
    const dots = obs.map(p => `<circle cx="${sx(p.x).toFixed(1)}" cy="${sy(p.y).toFixed(1)}" r="5" fill="#182620" stroke="#fff" stroke-width="1.5"/>`).join('');

    const gridLines = [-2, -1, 0, 1, 2].map(yv => {
      const gy = sy(yv).toFixed(1);
      return `<line x1="${L}" y1="${gy}" x2="${R}" y2="${gy}" stroke="${yv === 0 ? '#d2d8ce' : '#ecefe8'}"/>
        <text x="${L - 8}" y="${Number(gy) + 4}" text-anchor="end" class="ilab-tick">${yv}</text>`;
    }).join('');

    plotEl.innerHTML = svgFrame(W, H, `
      <defs><clipPath id="gp-clip"><rect x="${L}" y="${T}" width="${R - L}" height="${B - T}"/></clipPath></defs>
      <rect x="${L}" y="${T}" width="${R - L}" height="${B - T}" fill="#ffffff" class="gp-hit" style="cursor:crosshair"/>
      <g pointer-events="none">
        ${gridLines}
        <path d="M${L},${T} V${B} H${R}" fill="none" stroke="#9aa69e" stroke-width="1"/>
        <polygon points="${upper.concat(lower).join(' ')}" fill="rgba(31,107,86,0.14)" clip-path="url(#gp-clip)"/>
        ${draws}
        <polyline points="${meanPts}" fill="none" stroke="#1f6b56" stroke-width="2.6" clip-path="url(#gp-clip)"/>
        ${dots}
      </g>
      <text x="${L + 6}" y="17" class="ilab-legend"><tspan fill="#1f6b56">━━ 后验均值</tspan><tspan dx="14" fill="#50806e">■ ±2σ 置信带</tspan><tspan dx="14" fill="#637068">〜 5 条后验采样函数</tspan><tspan dx="14" fill="#182620">● 观测点(${n})</tspan></text>
      <text x="${(L + R) / 2}" y="${H - 8}" text-anchor="middle" class="ilab-axis">输入 x（点击画布添加或删除观测点）</text>`, '高斯过程回归后验均值、置信带与函数采样图');

    plotEl.querySelector('.gp-hit')?.addEventListener('click', event => {
      const svg = plotEl.querySelector('svg')!;
      const rect = svg.getBoundingClientRect();
      const mx = ((event as MouseEvent).clientX - rect.left) * (W / rect.width);
      const my = ((event as MouseEvent).clientY - rect.top) * (H / rect.height);
      const xVal = minX + ((mx - L) / (R - L)) * (maxX - minX);
      const yVal = maxY - ((my - T) / (B - T)) * (maxY - minY);
      const hitIdx = obs.findIndex(p => Math.hypot(sx(p.x) - mx, sy(p.y) - my) < 12);
      if (hitIdx >= 0) obs.splice(hitIdx, 1);
      else if (obs.length < 16) obs.push({ x: Math.max(minX + 0.1, Math.min(maxX - 0.1, xVal)), y: Math.max(minY + 0.1, Math.min(maxY - 0.1, yVal)) });
      update();
    });

    const avgStd = std.reduce((a, b) => a + b, 0) / std.length;
    metricsEl.innerHTML = statsHtml([
      ['观测点数 N', String(n)],
      ['对数边际似然 log p(y|X)', n ? fmt(logMargLik, 2) : '无观测（纯先验）'],
      ['平均后验标准差', fmt(avgStd, 3)],
    ]);
  };

  root.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach(inp => {
    inp.addEventListener('input', () => {
      const k = inp.dataset.ctrl as 'ell' | 'noise' | 'sf';
      state[k] = Number(inp.value);
      root.querySelector(`output[data-for="${k}"]`)!.textContent = inp.value;
      update();
    });
  });
  root.querySelector<HTMLButtonElement>('button[data-action="resample"]')!.addEventListener('click', () => {
    state.seed += 7;
    update();
  });
  root.querySelector<HTMLButtonElement>('button[data-action="reset"]')!.addEventListener('click', () => {
    obs = defaultPts.map(p => ({ ...p }));
    update();
  });
  update();
}

function renderMcmc(root: HTMLElement) {
  const state = { step: 1.6, n: 600, seed: 42 };
  root.innerHTML = `<div class="ilab-grid">
    <div class="ilab-controls">
      ${sliderHtml('step', '提议步长 σ_prop', 0.15, 7.0, 0.05, state.step)}
      ${sliderHtml('n', '采样总步数 N', 150, 1500, 50, state.n)}
      <div class="ilab-preset-row">
        <button type="button" class="code-btn" data-preset="0.25">过小 0.25</button>
        <button type="button" class="code-btn" data-preset="1.6">适中 1.6</button>
        <button type="button" class="code-btn" data-preset="6.5">过大 6.5</button>
      </div>
      <div class="ilab-btn-row"><button type="button" class="button light sm" data-action="reseed">换随机种子</button></div>
      <p class="ilab-footnote">目标为双峰混合高斯 0.5N(−2.2, 0.6²) + 0.5N(2.2, 0.6²) · 观察左右双峰探索与轨迹混合度</p>
    </div>
    <div class="ilab-stage"><div class="ilab-plot"></div><div class="ilab-metrics"></div></div>
  </div>`;

  const plotEl = root.querySelector('.ilab-plot')!;
  const metricsEl = root.querySelector('.ilab-metrics')!;
  const stepInput = root.querySelector<HTMLInputElement>('input[data-ctrl="step"]')!;
  const stepOut = root.querySelector<HTMLElement>('output[data-for="step"]')!;

  const targetPdf = (x: number) =>
    0.5 * (Math.exp(-0.5 * ((x + 2.2) / 0.6) ** 2) + Math.exp(-0.5 * ((x - 2.2) / 0.6) ** 2)) / (0.6 * Math.sqrt(2 * Math.PI));

  const update = () => {
    const rng = seededRandom(state.seed);
    const chain: number[] = [-2.0];
    let accepted = 0;
    for (let t = 1; t < state.n; t++) {
      const cur = chain[t - 1];
      const prop = cur + state.step * normal(rng);
      const ratio = targetPdf(prop) / Math.max(1e-300, targetPdf(cur));
      if (rng() < Math.min(1, ratio)) { chain.push(prop); accepted++; }
      else chain.push(cur);
    }
    const acceptRate = accepted / (state.n - 1);
    const mean = chain.reduce((a, b) => a + b, 0) / chain.length;
    const variance = chain.reduce((a, b) => a + (b - mean) ** 2, 0) / chain.length;
    let cov1 = 0;
    for (let t = 1; t < chain.length; t++) cov1 += (chain[t] - mean) * (chain[t - 1] - mean);
    const acf1 = variance > 1e-9 ? Math.max(-0.99, Math.min(0.999, cov1 / ((chain.length - 1) * variance))) : 0;
    const ess = Math.max(1, Math.round(chain.length * ((1 - acf1) / (1 + acf1))));

    // Left: Histogram vs true bimodal target
    const W = 640, H = 300;
    const L1 = 44, R1 = 310, T = 30, B = 254;
    const lo = -5, hi = 5, bins = 28, bw = (hi - lo) / bins;
    const counts = Array(bins).fill(0) as number[];
    for (const v of chain) {
      const idx = Math.floor((v - lo) / bw);
      if (idx >= 0 && idx < bins) counts[idx]++;
    }
    const histY = counts.map(c => c / (chain.length * bw));
    const xs = Array.from({ length: 121 }, (_, i) => lo + ((hi - lo) * i) / 120);
    const trueY = xs.map(targetPdf);
    const ymax = Math.max(0.42, ...histY, ...trueY) * 1.15;
    const sx1 = (v: number) => L1 + ((v - lo) / (hi - lo)) * (R1 - L1);
    const sy1 = (v: number) => B - (v / ymax) * (B - T);

    const bars = histY.map((h, i) => {
      const x0 = sx1(lo + i * bw), x1 = sx1(lo + (i + 1) * bw), y0 = sy1(h);
      return `<rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${Math.max(1, x1 - x0 - 1).toFixed(1)}" height="${(B - y0).toFixed(1)}" fill="#cfe0d6"/>`;
    }).join('');
    const truePts = xs.map((v, i) => `${sx1(v).toFixed(1)},${sy1(trueY[i]).toFixed(1)}`).join(' ');

    // Right: Trace plot x_t vs t
    const L2 = 356, R2 = 620;
    const sx2 = (i: number) => L2 + (i / (chain.length - 1)) * (R2 - L2);
    const sy2 = (v: number) => B - ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * (B - T);
    const stride = Math.max(1, Math.floor(chain.length / 420));
    const tracePts = chain.filter((_, i) => i % stride === 0).map((v, k) =>
      `${sx2(k * stride).toFixed(1)},${sy2(v).toFixed(1)}`).join(' ');

    plotEl.innerHTML = svgFrame(W, H, `
      <path d="M${L1},${T} V${B} H${R1}" fill="none" stroke="#9aa69e" stroke-width="1"/>
      ${bars}
      <polyline points="${truePts}" fill="none" stroke="#c2632b" stroke-width="2.2"/>
      <text x="${L1 + 4}" y="17" class="ilab-legend"><tspan fill="#487c6a">■ 采样直方图</tspan><tspan dx="10" fill="#c2632b">━━ 真实双峰密度</tspan></text>
      <text x="${(L1 + R1) / 2}" y="${H - 8}" text-anchor="middle" class="ilab-axis">状态值 x</text>

      <line x1="${L2}" y1="${sy2(2.2).toFixed(1)}" x2="${R2}" y2="${sy2(2.2).toFixed(1)}" stroke="#e4e7de" stroke-dasharray="3 3"/>
      <line x1="${L2}" y1="${sy2(-2.2).toFixed(1)}" x2="${R2}" y2="${sy2(-2.2).toFixed(1)}" stroke="#e4e7de" stroke-dasharray="3 3"/>
      <path d="M${L2},${T} V${B} H${R2}" fill="none" stroke="#9aa69e" stroke-width="1"/>
      <polyline points="${tracePts}" fill="none" stroke="#1f6b56" stroke-width="1.35"/>
      <text x="${L2 + 4}" y="17" class="ilab-legend" fill="#182620">采样轨迹 xₜ（虚线为两峰中心 ±2.2）</text>
      <text x="${(L2 + R2) / 2}" y="${H - 8}" text-anchor="middle" class="ilab-axis">迭代步数 t（0 → ${state.n}）</text>`, 'Metropolis-Hastings采样直方图与轨迹诊断图');

    const diagnosis = acceptRate > 0.78 ? '步长偏小（高自相关）' : acceptRate < 0.15 ? '步长过大（频繁拒绝）' : '混合较充分';
    metricsEl.innerHTML = statsHtml([
      ['提议接受率', `${(acceptRate * 100).toFixed(1)}% · ${diagnosis}`],
      ['滞后 1 阶自相关 ACF(1)', fmt(acf1, 3)],
      ['估算有效样本量 ESS', `≈ ${ess} / ${state.n}`],
    ]);
  };

  root.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach(inp => {
    inp.addEventListener('input', () => {
      const k = inp.dataset.ctrl as 'step' | 'n';
      state[k] = Number(inp.value);
      root.querySelector(`output[data-for="${k}"]`)!.textContent = inp.value;
      update();
    });
  });
  root.querySelectorAll<HTMLButtonElement>('button[data-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.step = Number(btn.dataset.preset);
      stepInput.value = String(state.step);
      stepOut.textContent = String(state.step);
      update();
    });
  });
  root.querySelector<HTMLButtonElement>('button[data-action="reseed"]')!.addEventListener('click', () => {
    state.seed += 13;
    update();
  });
  update();
}

export function renderInteractiveBox(id: InteractiveLabId): string {
  const meta = interactiveLabs.find(item => item.id === id);
  if (!meta) return '';
  return `<section class="ilab-card" data-ilab="${meta.id}">
    <div class="ilab-header">
      <div>
        <p class="section-tag">交互式直觉实验 · 浏览器实时计算</p>
        <h3>${esc(meta.title)}</h3>
        <p class="ilab-sub">${esc(meta.subtitle)}</p>
      </div>
      <span class="ilab-badge">Ch ${meta.chapter} · 实时调参</span>
    </div>
    <p class="ilab-prompt"><strong>实验任务：</strong>${esc(meta.prompt)}</p>
    <div class="ilab-mount"></div>
  </section>`;
}

export function mountInteractiveBoxes(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('.ilab-card[data-ilab]').forEach(card => {
    const id = card.dataset.ilab as InteractiveLabId;
    const mount = card.querySelector<HTMLElement>('.ilab-mount');
    if (!mount) return;
    if (id === 'beta') renderBeta(mount);
    else if (id === 'gaussian') renderGaussian(mount);
    else if (id === 'regression') renderRegression(mount);
    else if (id === 'logistic') renderLogistic(mount);
    else if (id === 'sprinkler') renderSprinkler(mount);
    else if (id === 'em') renderEm(mount);
    else if (id === 'pca') renderPca(mount);
    else if (id === 'gp') renderGp(mount);
    else if (id === 'hmm') renderHmm(mount);
    else if (id === 'mcmc') renderMcmc(mount);
  });
}
