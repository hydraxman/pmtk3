import './style.css';
import type { ChapterGuide } from './content';
import type { PublicCatalog, PublicDemo, PublicDetail, PublicImage } from './types';

const main = document.querySelector<HTMLElement>('#main')!;
const lightbox = document.querySelector<HTMLElement>('#lightbox')!;
const lbMedia = document.querySelector<HTMLElement>('#lb-media')!;
const lbTitle = document.querySelector<HTMLElement>('#lb-title')!;
const lbIndex = document.querySelector<HTMLElement>('#lb-index')!;
const lbRaw = document.querySelector<HTMLAnchorElement>('#lb-raw')!;
const lbPrev = document.querySelector<HTMLButtonElement>('#lb-prev')!;
const lbNext = document.querySelector<HTMLButtonElement>('#lb-next')!;
const lbClose = document.querySelector<HTMLButtonElement>('#lb-close')!;

let catalog: PublicCatalog, current = '', query = '', mode = 'all', page = 0, generation = 0;
let figureLayout: 'grid' | 'single' = 'grid';
let lbImages: PublicImage[] = [], lbPos = 0, lbTrigger: HTMLElement | null = null;
const pageSize = 24;

const escape = (value: string | number) => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!));
const chapterUrl = (key: string) => `#/chapter/${encodeURIComponent(key)}`;
const demoUrl = (id: string) => `#/demo/${encodeURIComponent(id)}`;
const kindLabel = (entry: PublicDemo) => entry.kind === 'original' ? '原版 · Octave' : entry.kind === 'reproduction' ? '独立复现 · TypeScript' : '辅助函数';
const statusNames: Record<string, string> = { success: '成功', failed: '运行失败', timeout: '超时', blocked: '安全策略阻止', unsupported: '平台不支持', helper: '辅助文件' };

const acronyms = new Set([
  'HMM', 'PCA', 'SVD', 'MCMC', 'EM', 'GP', 'GPR', 'SVM', 'CRF', 'MRF', 'DGM', 'KL', 'VB', 'MAP', 'MLE', 'ML',
  'LDA', 'QDA', 'RBM', 'MLP', 'ARS', 'RBF', 'ICA', 'CCA', 'GMM', 'PMTK', 'BIC', 'AIC', 'ELBO', 'QMR', 'BP',
  'EP', 'SGD', 'KNN', 'OLS', 'NN', 'GLM', 'ROC', 'CV', 'BFGS', 'IRLS', 'LARS', 'NMF', 'FA', 'PPCA', 'DBN',
  'CNN', 'VQ', 'ERM', 'MC', 'MI', 'PDF', 'CDF', 'IID', 'MSE', 'L1', 'L2', '1D', '2D', '3D', '4D', 'MH', 'IS',
  'LBFGS', 'HMC', 'ARD', 'KCCA', 'KPCA', 'LSA', 'LSI', 'PLSA', 'DAG', 'CPD', 'BN', 'SSM', 'LDS', 'KF', 'BEST',
]);

function chapterLabel(key: string) { return catalog.chapters.find(chapter => chapter.key === key)?.title ?? key; }

function humanize(id: string) {
  const cleaned = id
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]{2,})(demo|fig)\b/gi, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/_/g, ' ')
    .replace(/([a-zA-Z])(\d+[dD]?\b)/g, '$1 $2')
    .replace(/\b(?:demo|fig)\b/gi, ' ');
  return cleaned.split(/\s+/).filter(Boolean).map(word => {
    const upper = word.toUpperCase();
    if (acronyms.has(upper)) return upper;
    if (/^[a-z]/.test(word)) return word[0].toUpperCase() + word.slice(1);
    return word;
  }).join(' ');
}

function formatMetricKey(key: string) {
  return key.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').split(/\s+/).filter(Boolean).map(word => {
    const upper = word.toUpperCase();
    if (acronyms.has(upper)) return upper;
    return word[0].toUpperCase() + word.slice(1);
  }).join(' ');
}

function tags(entry: PublicDemo) {
  return `<span class="badge ${entry.kind}">${kindLabel(entry)}</span>${entry.chapters.map(key =>
    `<a class="chapter-tag" href="${chapterUrl(key)}">第 ${key} 章 · ${escape(chapterLabel(key))}</a>`).join('')}`;
}

function updateActive(key: string) {
  document.querySelectorAll('#chapter-nav a').forEach(link => {
    if (link.getAttribute('href') === (key ? chapterUrl(key) : '#/')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function openLightbox(images: PublicImage[], index: number, trigger?: HTMLElement | null) {
  lbImages = images;
  lbPos = (index + images.length) % images.length;
  lbTrigger = trigger ?? null;
  renderLightbox();
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
  lbClose.focus();
}

function closeLightbox() {
  if (lightbox.hidden) return;
  lightbox.hidden = true;
  lbMedia.innerHTML = '';
  document.body.style.overflow = '';
  lbTrigger?.focus();
}

function renderLightbox() {
  const item = lbImages[lbPos];
  if (!item) return;
  lbMedia.innerHTML = `<img id="lb-img" src="${item.url}" alt="${escape(item.title)}">`;
  lbTitle.textContent = item.title;
  lbIndex.textContent = `${lbPos + 1} / ${lbImages.length}`;
  lbRaw.href = item.url;
  const multiple = lbImages.length > 1;
  lbPrev.hidden = !multiple;
  lbNext.hidden = !multiple;
}

lbClose.addEventListener('click', closeLightbox);
lightbox.querySelector('.lightbox-backdrop')!.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', () => { lbPos = (lbPos - 1 + lbImages.length) % lbImages.length; renderLightbox(); });
lbNext.addEventListener('click', () => { lbPos = (lbPos + 1) % lbImages.length; renderLightbox(); });
document.addEventListener('keydown', event => {
  if (lightbox.hidden) return;
  if (event.key === 'Escape') closeLightbox();
  else if (event.key === 'ArrowLeft' && lbImages.length > 1) { lbPos = (lbPos - 1 + lbImages.length) % lbImages.length; renderLightbox(); }
  else if (event.key === 'ArrowRight' && lbImages.length > 1) { lbPos = (lbPos + 1) % lbImages.length; renderLightbox(); }
});

function cover(entry: PublicDemo) {
  return entry.thumbnail ? `<img src="${entry.thumbnail.url}" alt="${escape(entry.thumbnail.title)}" loading="lazy" decoding="async">` :
    `<div class="no-image"><span aria-hidden="true">{ }</span><strong>${entry.runnable ? '无图形输出' : '辅助函数脚本'}</strong></div>`;
}

function card(entry: PublicDemo) {
  const title = entry.kind === 'reproduction' ? entry.title : humanize(entry.id);
  const desc = entry.description || (entry.chapters.length ? `第 ${entry.chapters[0]} 章 · ${chapterLabel(entry.chapters[0])}` : '源码与运行记录');
  return `<article class="demo-card"><a class="card-image${entry.thumbnail ? '' : ' is-empty'}" href="${demoUrl(entry.id)}" aria-label="打开 ${escape(entry.id)}">${cover(entry)}
    <span class="image-count">${entry.imageCount ? `${entry.imageCount} 张图` : '无图'}</span></a>
    <div class="card-body"><div class="card-meta"><span class="badge ${entry.kind}">${kindLabel(entry)}</span><span class="card-chapter">${entry.chapters.length ? `第 ${entry.chapters.join('、')} 章` : '未归类'}</span></div>
    <h3><a href="${demoUrl(entry.id)}">${escape(title)}</a></h3>
    <code>${escape(entry.id)}</code>
    <p>${escape(desc)}</p>
    <div class="card-bottom"><a href="${demoUrl(entry.id)}" aria-label="查看 ${escape(entry.id)}">查看详情 →</a></div></div></article>`;
}

function guideMarkup(guide: ChapterGuide, context: 'chapter' | 'detail' | 'recommended' = 'chapter') {
  const tag = context === 'recommended' ? '相关主题参考' : context === 'detail' ? '所属章节要点' : '本章要点';
  const heading = context === 'chapter' ? '核心概念' : guide.number ? `第 ${guide.number} 章 · ${guide.title}` : guide.title;
  return `<section class="math-guide"><div class="guide-intro"><p class="section-tag">${tag}</p><h2>${escape(heading)}</h2><p>${escape(guide.summary)}</p></div>
    <div class="formula-box"><span class="formula-label">代表公式</span><div class="formula" role="math" aria-label="${escape(guide.formula)}">${escape(guide.formula)}</div><p>${escape(guide.symbols)}</p></div>
    <div class="read-chart"><h3>读图要点</h3><p>${escape(guide.intuition)}</p><ul>${guide.lookFor.map(note => `<li>${escape(note)}</li>`).join('')}</ul><p class="prereq">预备知识：${escape(guide.prerequisites)}</p></div></section>`;
}

function hero(key: string) {
  const guide = catalog.chapters.find(chapter => chapter.key === key);
  if (guide) return `<header class="chapter-hero"><p class="section-tag">第 ${String(guide.number).padStart(2, '0')} 章 · ${escape(guide.english)}</p>
    <h1>${escape(guide.title)}</h1><p class="lead">${escape(guide.subtitle)}</p><div class="hero-meta"><span>${guide.count} 个官方目录案例</span></div></header>${guideMarkup(guide)}`;
  if (key === 'unmapped') return `<header class="chapter-hero"><p class="section-tag">补充归档</p><h1>未归类实验</h1><p class="lead">以下 ${catalog.stats.unmapped} 份源文件在原项目 bookDemos 目录中没有对应章节记录。详情页附带的主题说明仅供阅读参考，不代表教材章节归属。</p></header>`;
  const spotlight = catalog.entries.find(entry => entry.id === 'mixGaussVbDemoFaithful' && entry.thumbnail) ?? catalog.entries.find(entry => entry.thumbnail)!;
  return `<section class="hero"><div class="hero-copy"><p class="section-tag">PMTK3 · 静态实验归档</p><h1>概率机器学习<br><span>PMTK3 实验与图示</span></h1>
    <p class="lead">收录 PMTK3 中的 ${catalog.stats.runnable} 个独立实验，按《Machine Learning: A Probabilistic Perspective》章节索引，提供 Octave 实际运行图表、${catalog.stats.reproductions} 个 TypeScript 独立复现与简要公式笔记。</p>
    <div class="hero-actions"><a class="button primary" href="#/chapter/2">按章节浏览 →</a><a class="button light" href="#experiments" id="explore">浏览全部实验</a></div>
    <dl class="stats-inline" aria-label="图谱统计">
      <div><dt>独立实验</dt><dd><strong>${catalog.stats.runnable}</strong><span>${catalog.stats.originalSuccesses} 原版 + ${catalog.stats.reproductions} 复现</span></dd></div>
      <div><dt>覆盖章节</dt><dd><strong>${catalog.stats.chapterCount}</strong><span>对应原项目目录</span></dd></div>
      <div><dt>计算图表</dt><dd><strong>${catalog.stats.uniqueImages.toLocaleString()}</strong><span>按内容去重</span></dd></div>
      <div><dt>书中映射</dt><dd><strong>${catalog.stats.mapped}</strong><span>另 ${catalog.stats.unmapped} 项独立归档</span></dd></div>
    </dl></div>
    <a class="hero-visual" href="${demoUrl(spotlight.id)}">
      <div class="visual-top"><span>${escape(spotlight.id)}</span><span>第 11 章 · 混合模型与 EM 算法</span></div>
      <div class="visual-frame">${cover(spotlight)}</div>
      <div class="visual-caption"><span>Old Faithful 变分贝叶斯混合高斯聚类</span><span>打开实验 →</span></div>
    </a></section>
    <section class="learning-path"><div class="section-head"><h2>常用章节入口</h2><a class="text-link" href="#/chapter/1">从第 1 章开始 →</a></div><div class="path-links">${['2', '5', '7', '11', '17', '28'].map(item =>
      `<a href="${chapterUrl(item)}"><span>Ch ${item}</span><strong>${escape(chapterLabel(item))}</strong></a>`).join('')}</div></section>`;
}

function filtered() {
  const search = query.trim().toLocaleLowerCase();
  const list = catalog.entries.filter(entry => (current === 'unmapped' ? !entry.chapters.length : !current || entry.chapters.includes(current)) &&
    (mode === 'all' ? entry.runnable : mode === 'helper' ? !entry.runnable : entry.kind === mode) &&
    (!search || `${entry.id} ${entry.title} ${humanize(entry.id)} ${entry.description} ${entry.chapters.map(chapterLabel).join(' ')} ${catalog.guides.find(guide => guide.key === entry.guide)?.title}`.toLocaleLowerCase().includes(search)));
  return list.sort((a, b) => Number(b.imageCount > 0) - Number(a.imageCount > 0) || a.id.localeCompare(b.id));
}

function renderCards() {
  const items = filtered(), pages = Math.max(1, Math.ceil(items.length / pageSize));
  page = Math.min(page, pages - 1);
  document.querySelector('#result-count')!.textContent = `${items.length} 个案例`;
  document.querySelector('#cards')!.innerHTML = items.length ? items.slice(page * pageSize, (page + 1) * pageSize).map(card).join('') :
    '<div class="empty"><h3>没有找到匹配的实验</h3><p>可以尝试更换关键词，或切换筛选类型。</p><button id="reset" class="button light">重置筛选</button></div>';
  document.querySelector('#pagination')!.innerHTML = pages > 1 ? `<button class="button light" id="previous" ${page === 0 ? 'disabled' : ''}>← 上一页</button><span>第 ${page + 1} / ${pages} 页</span><button class="button light" id="next" ${page === pages - 1 ? 'disabled' : ''}>下一页 →</button>` : '';
  document.querySelector('#previous')?.addEventListener('click', () => { page--; renderCards(); document.querySelector('#experiments')?.scrollIntoView(); });
  document.querySelector('#next')?.addEventListener('click', () => { page++; renderCards(); document.querySelector('#experiments')?.scrollIntoView(); });
  document.querySelector('#reset')?.addEventListener('click', () => { query = ''; mode = 'all'; renderCatalog(); });
}

function renderCatalog() {
  const heading = current === 'unmapped' ? '未归类实验列表' : current ? '本章实验' : '全部实验';
  main.innerHTML = `${hero(current)}<section id="experiments" class="experiments"><div class="section-title"><h2>${heading}</h2><span id="result-count" aria-live="polite"></span></div>
    <div class="filters"><label class="search"><span class="search-icon" aria-hidden="true">⌕</span><input type="search" id="search" aria-label="搜索实验" placeholder="按名称、方法或章节搜索…" value="${escape(query)}"><kbd>/</kbd></label>
    <label class="type-filter"><span>类型</span><select id="mode" aria-label="筛选内容类型"><option value="all">全部独立案例</option><option value="original">原版 · Octave</option><option value="reproduction">独立复现 · TypeScript</option><option value="helper">辅助函数</option></select></label></div>
    <div class="cards" id="cards"></div><nav id="pagination" class="pagination" aria-label="实验列表翻页"></nav></section>`;
  (document.querySelector('#mode') as HTMLSelectElement).value = mode;
  document.querySelector('#search')!.addEventListener('input', event => { query = (event.target as HTMLInputElement).value; page = 0; renderCards(); });
  document.querySelector('#mode')!.addEventListener('change', event => { mode = (event.target as HTMLSelectElement).value; page = 0; renderCards(); });
  document.querySelector('#explore')?.addEventListener('click', event => { event.preventDefault(); document.querySelector('#experiments')?.scrollIntoView({ behavior: 'smooth' }); });
  renderCards();
}

async function renderDetail(id: string, token: number) {
  const summary = catalog.entries.find(entry => entry.id === id);
  if (!summary) throw new Error('没有找到对应的实验案例。');
  main.innerHTML = '<p class="loading" role="status">正在加载实验与图表…</p>';
  const response = await fetch(summary.detail);
  if (!response.ok) throw new Error(`案例数据读取失败（HTTP ${response.status}）。`);
  const detail: PublicDetail = await response.json();
  if (token !== generation) return;
  const guide = catalog.guides.find(item => item.key === detail.guide)!;
  const sourceUrl = `${catalog.repository}/blob/${catalog.sourceCommit}/${detail.source.split('/').map(encodeURIComponent).join('/')}`;
  const back = detail.chapters.length ? chapterUrl(detail.chapters[0]) : chapterUrl('unmapped');
  const title = detail.kind === 'original' ? humanize(detail.id) : detail.title;
  document.title = `${detail.id} · PMTK3 实验图谱`;
  const effectiveSingle = detail.images.length === 1 || figureLayout === 'single';

  main.innerHTML = `<a class="back-link" href="${back}">← 返回${detail.chapters.length ? `第 ${detail.chapters[0]} 章` : '未归类实验'}</a>
    <header class="detail-hero">
      <div class="tag-row">${tags(detail)}</div>
      <h1>${escape(title)}</h1>
      <div class="detail-sub"><code>${escape(detail.id)}</code><a class="source-link" href="${sourceUrl}" target="_blank" rel="noreferrer">查看源码 ↗</a></div>
      ${detail.description ? `<p class="lead">${escape(detail.description)}</p>` : ''}
    </header>
    ${detail.chapters.length ? '' : '<p class="notice">该文件未列入原项目官方章节目录，下方数学主题说明仅供学习参考。</p>'}
    <section class="figures-section">
      <div class="section-title">
        <h2>实验输出图表</h2>
        <div class="figure-toolbar">
          <span class="figure-count">${detail.images.length} 张图</span>
          ${detail.images.length > 1 ? `<div class="layout-toggle" role="group" aria-label="图表排列方式">
            <button type="button" data-layout="grid" class="${!effectiveSingle ? 'active' : ''}">双列</button>
            <button type="button" data-layout="single" class="${effectiveSingle ? 'active' : ''}">单列大图</button>
          </div>` : ''}
        </div>
      </div>
      ${detail.images.length ? '<p class="collection-note">点击任意图片可放大预览并左右切换。</p>' : ''}
      <div id="figures" class="figure-grid${effectiveSingle ? ' is-single' : ''}"></div>
      <button id="more-images" class="button light">加载更多图片</button>
      ${detail.images.length ? '' : '<div class="empty"><span class="empty-symbol" aria-hidden="true">{ }</span><h3>该实验无图形输出</h3><p>此脚本以数值打印、检验结果或数据结构为主，可查看对应源码了解计算过程。</p></div>'}
    </section>
    ${detail.reproduction ? `<section class="repro-notes">
      <p class="section-tag">独立复现说明</p>
      <h2>复现实现与差异</h2>
      <p><strong>计算方法：</strong>${escape(detail.reproduction.method)}</p>
      <p>原版 MATLAB / Octave 状态：${escape(statusNames[detail.status] ?? detail.status)}。本页图表由独立 TypeScript 实现计算（种子 ${detail.reproduction.seed}），用于替代运行失败或受限的原脚本。</p>
      <details open><summary>与原实现的差异（数据、方法与规模）</summary><ul>${detail.reproduction.differences.map(note => `<li>${escape(note)}</li>`).join('')}</ul></details>
      <div class="metrics">${Object.entries(detail.reproduction.metrics).map(([key, value]) =>
        `<div><span>${escape(formatMetricKey(key))}</span><strong>${escape(typeof value === 'number' ? Number(value.toPrecision(6)) : value)}</strong></div>`).join('')}</div>
      <details><summary>数值校验（${detail.reproduction.checks.length} 项通过）</summary><ul>${detail.reproduction.checks.map(check => `<li>${escape(check.name)}${check.detail ? ` — ${escape(check.detail)}` : ''}</li>`).join('')}</ul></details>
    </section>` :
      `<p class="provenance">${detail.kind === 'original' ? `来自原版代码的实际 Octave 输出 · 耗时 ${detail.attempt?.seconds?.toFixed(2) ?? '—'} 秒 · 记录于 ${escape(detail.attempt?.finishedAt.slice(0, 10) ?? '')}` : '辅助函数文件，供其他实验脚本调用，不单独作为演示运行。'}</p>`}
    ${guideMarkup(guide, detail.chapters.length ? 'detail' : 'recommended')}
    <details class="evidence"><summary>源码与校验信息</summary><p>代码提交：<a href="${catalog.repository}/commit/${catalog.sourceCommit}" target="_blank" rel="noreferrer">${catalog.sourceCommit.slice(0, 12)}</a></p><p>源文件 SHA-256：<code>${detail.sourceSha256}</code></p><p>元数据文件：<a href="${detail.detail}" target="_blank" rel="noreferrer">JSON ↗</a></p></details>`;

  const figuresEl = document.querySelector<HTMLElement>('#figures')!;
  let shown = 0;
  const appendImages = () => {
    const next = detail.images.slice(shown, shown + 12);
    figuresEl.insertAdjacentHTML('beforeend', next.map((image, index) => {
      const idx = shown + index;
      return `<figure>
        <a href="${image.url}" data-index="${idx}" target="_blank" rel="noreferrer"><img src="${image.url}" loading="lazy" decoding="async" alt="${escape(image.title)}"></a>
        <figcaption><span class="fig-num">图 ${String(idx + 1).padStart(2, '0')}</span><strong>${escape(image.title)}</strong><small>${image.kind === 'original' ? 'Octave 实际输出' : 'TypeScript 复现计算'}</small></figcaption></figure>`;
    }).join(''));
    shown += next.length;
    (document.querySelector('#more-images') as HTMLButtonElement).hidden = shown >= detail.images.length;
  };
  appendImages();
  document.querySelector('#more-images')!.addEventListener('click', appendImages);
  figuresEl.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('figure a[data-index]');
    if (!link) return;
    event.preventDefault();
    openLightbox(detail.images, Number(link.dataset.index), link);
  });
  main.querySelectorAll<HTMLButtonElement>('.layout-toggle button').forEach(btn => {
    btn.addEventListener('click', () => {
      figureLayout = btn.dataset.layout === 'single' ? 'single' : 'grid';
      figuresEl.classList.toggle('is-single', figureLayout === 'single');
      main.querySelectorAll('.layout-toggle button').forEach(other => other.classList.toggle('active', other === btn));
    });
  });
}

function renderAbout() {
  main.innerHTML = `<header class="chapter-hero"><p class="section-tag">项目说明</p><h1>关于本站</h1><p class="lead">本站是《Machine Learning: A Probabilistic Perspective》配套代码库 PMTK3 的静态浏览界面，整理了各章节实验输出与独立学习笔记，不是该书的电子版。</p></header>
    <section class="about-grid">
      <article><h2>章节划分依据</h2><p>${catalog.stats.mapped} 个案例的章节归属直接取自原项目 <code>docs/demoOutput/bookDemos</code> 目录，共 ${catalog.stats.chapterCount} 个章节组。原发布目录未收录第 9、20、22 章的示例分区，本站保持原样呈现。</p><p>其余 ${catalog.stats.unmapped} 份源文件单独归入“未归类实验”。详情页中给出的主题导读仅为编辑整理，不代表教材章节归属。</p></article>
      <article><h2>中文导读与公式说明</h2><p>各章节的中文要点、代表公式、符号解释与读图提示均为独立整理的学习笔记，不复制或翻译书中段落、页图或正文内容。</p><p><a href="https://probml.github.io/pml-book/book0.html" target="_blank" rel="noreferrer">前往作者主页查看原书信息 ↗</a></p></article>
      <article><h2>图表来源与复现范围</h2><p>${catalog.stats.originalSuccesses} 个案例为源码哈希匹配的 Octave 实际运行截图；${catalog.stats.reproductions} 个运行失败、超时或受限的案例由独立 TypeScript 实现替代生成，并在对应详情页列出数据与方法差异。所有图片按 SHA-256 去重。</p><p>不使用历史旧图充当当前运行结果；无图脚本与原版运行状态均如实保留。</p></article>
      <article><h2>许可与致谢</h2><p>PMTK3 原项目由 Kevin Murphy、Matt Dunham 及贡献者共同开发，采用 <a href="./license.txt">MIT 许可</a>，第三方依赖保留各自原始许可。本站仅发布静态图表与精简元数据，不含原始数据集或本地运行库。</p><p><a href="https://github.com/probml/pmtk3" target="_blank" rel="noreferrer">上游 PMTK3 仓库 ↗</a> · <a href="${catalog.repository}" target="_blank" rel="noreferrer">本仓库与复现源码 ↗</a></p></article>
    </section>
    <section class="publication-note"><h2>当前构建信息</h2><p>构建时间：${escape(catalog.generatedAt)}<br>源码提交：<a href="${catalog.repository}/commit/${catalog.sourceCommit}" target="_blank" rel="noreferrer">${catalog.sourceCommit.slice(0, 12)}</a><br>收录范围：${catalog.stats.sources} 份源文件 · ${catalog.stats.runnable} 个独立实验 · ${catalog.stats.uniqueImages} 张去重图表</p><p><a href="./publication.json" target="_blank" rel="noreferrer">查看构建清单（publication.json）↗</a></p><p>本站为只读静态页面；如需调整参数、修改随机种子或本地重跑 Octave 脚本，请克隆仓库使用本地实验室。</p></section>`;
}

async function route() {
  closeLightbox();
  const token = ++generation;
  const [kind, encoded] = location.hash.replace(/^#\/?/, '').split('/');
  query = ''; mode = 'all'; page = 0;
  document.querySelector('#chapter-nav')!.classList.remove('open');
  document.querySelector('#menu-toggle')!.setAttribute('aria-expanded', 'false');
  document.title = 'PMTK3 · 概率机器学习实验图谱';
  try {
    const id = encoded ? decodeURIComponent(encoded) : '';
    if (kind === 'demo') { current = ''; updateActive(''); await renderDetail(id, token); }
    else if (kind === 'about') { updateActive(''); renderAbout(); }
    else {
      if (kind && kind !== 'chapter') throw new Error('没有找到这个页面。');
      current = kind === 'chapter' ? id : '';
      if (current && current !== 'unmapped' && !catalog.chapters.some(chapter => chapter.key === current)) throw new Error('没有找到这个章节。');
      updateActive(current); renderCatalog();
    }
  } catch (error) {
    if (token === generation) main.innerHTML = `<div class="empty" role="alert"><h1>页面无法加载</h1><p>${escape(error instanceof Error ? error.message : '读取失败')}</p><a class="button primary" href="#/">返回首页</a></div>`;
  }
  if (token === generation) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
}

async function start() {
  const response = await fetch('./catalog.json');
  if (!response.ok) throw new Error(`目录读取失败（HTTP ${response.status}），请刷新重试。`);
  catalog = await response.json();
  if (catalog.schema !== 1 || !Array.isArray(catalog.entries)) throw new Error('目录数据格式不兼容。');
  document.querySelector('#total-badge')!.textContent = String(catalog.stats.runnable);
  document.querySelector('#chapters')!.innerHTML = catalog.chapters.map(chapter =>
    `<a href="${chapterUrl(chapter.key)}"><span class="chapter-number">${String(chapter.number).padStart(2, '0')}</span><span class="chapter-title">${escape(chapter.title)}</span><small>${chapter.count}</small></a>`).join('');
  window.addEventListener('hashchange', () => void route());
  await route();
}

document.querySelector('#menu-toggle')!.addEventListener('click', () => {
  const open = document.querySelector('#chapter-nav')!.classList.toggle('open');
  document.querySelector('#menu-toggle')!.setAttribute('aria-expanded', String(open));
});
document.querySelector('.skip')!.addEventListener('click', event => {
  event.preventDefault(); main.focus(); main.scrollIntoView();
});
document.addEventListener('keydown', event => {
  if (!lightbox.hidden) return;
  if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes((event.target as HTMLElement).tagName)) {
    const input = document.querySelector<HTMLInputElement>('#search');
    if (input) { event.preventDefault(); input.focus(); }
  }
});
void start().catch((error: unknown) => {
  main.innerHTML = `<div class="empty" role="alert"><h1>目录加载失败</h1><p>${escape(error instanceof Error ? error.message : '请稍后重试')}</p><button class="button primary" id="reload">重新加载</button></div>`;
  document.querySelector('#reload')!.addEventListener('click', () => location.reload());
});
