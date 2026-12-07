import { betaBernoulli, emDemo, hmmDemo, pcaDemo, regressionDemo, sprinkler, type AdapterId, type Evidence } from '../shared/numerics';

export interface InteractiveLabMeta {
  id: AdapterId;
  chapter: string;
  title: string;
  subtitle: string;
  prompt: string;
}

export const interactiveLabs: InteractiveLabMeta[] = [
  { id: 'beta', chapter: '3', title: 'Beta–二项共轭更新', subtitle: '拖动先验与抛硬币观测次数，看后验密度如何收缩', prompt: '试试把先验 α, β 调大，再增加观测次数，观察先验与数据之间的拉力。' },
  { id: 'regression', chapter: '7', title: '多项式拟合与岭回归 λ', subtitle: '调整多项式次数与 L2 正则化强度，观察过拟合被压平的过程', prompt: '先调高次数到 6、λ=0 看震荡过拟合，再缓慢增大 λ 观察曲线如何回归平滑。' },
  { id: 'sprinkler', chapter: '10', title: 'Sprinkler 贝叶斯网络推理', subtitle: '点击节点设定观测证据，亲眼观察 V 结构中的“解释消除”效应', prompt: '先设「草地湿润 = 是」看下雨概率上升，再设「洒水器开 = 是」观察下雨概率回落。' },
  { id: 'em', chapter: '11', title: '高斯混合模型 EM 逐轮步进', subtitle: '按轮次推进 E 步与 M 步，观察双峰密度贴合与对数似然单调上升', prompt: '从第 0 轮拖到第 30 轮，或缩小“均值间距”观察两分量交叠时的软分配行为。' },
  { id: 'pca', chapter: '12', title: '二维 PCA 主成分旋转与降维', subtitle: '改变点云倾角与次轴展宽，观察第一主轴、方差占比与一维投影重建', prompt: '增大“次轴展宽”直到接近主轴，观察 PC1 解释方差比例下降至 50% 附近。' },
  { id: 'hmm', chapter: '17', title: 'HMM 前向-后向平滑 vs Viterbi', subtitle: '修改状态持续概率与 0/1 观测序列，对比逐时刻后验概率与最优路径', prompt: '试试在观测序列中间夹入单个噪声翻转（如 0001000），观察高持续概率下模型如何平滑纠错。' },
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

export function renderInteractiveBox(id: AdapterId): string {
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
    const id = card.dataset.ilab as AdapterId;
    const mount = card.querySelector<HTMLElement>('.ilab-mount');
    if (!mount) return;
    if (id === 'beta') renderBeta(mount);
    else if (id === 'regression') renderRegression(mount);
    else if (id === 'sprinkler') renderSprinkler(mount);
    else if (id === 'em') renderEm(mount);
    else if (id === 'pca') renderPca(mount);
    else if (id === 'hmm') renderHmm(mount);
  });
}
