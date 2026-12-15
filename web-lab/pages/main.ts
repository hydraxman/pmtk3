import './style.css';
import './methods.css';
import './distributions.css';
import './walkthrough.css';
import './course.css';
import { bridgeExamples, bridgeGuide } from './bridge-labs';
import { closeLesson, labs, mountLabs, mountLesson, mountRiver, openLesson, quizState, riverScene, type Responses } from './course';
import { contentsUrl, fieldNotes, figuresUrl } from './field-notes';
import { mountDistributionsPage, renderDistributionsPage } from './distributions';
import { mountWalkthrough, renderWalkthrough } from './walkthrough';
import { readingNotes } from './reading-notes';
import { mountMethodLabs } from './methods';
import { isBackdropEnabled, setBackdropEnabled, SpectralTilesBackdrop } from './backdrop';
import type { ChapterGuide } from './content';
import {
  bridgeChapters, chapterCurriculum, chapterSymbols,
  extraFormulaHtml, featuredByChapter, featuredDemos, learningStages, methodComparisons,
} from './curriculum';
import { mountHighSchoolPage, renderHighSchoolPage } from './highschool';
import { graduateSeminars, mountSeminarWidgets, renderSeminarsPage, renderSeminarWidget, seminarForChapter } from './guided-lessons';
import { bindRoadmapEvents, renderChapterFlowMini, renderRoadmapWidget } from './roadmap-svg';
import { mountSymbolsPage, renderSymbolsPage } from './symbols';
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
let chapters: PublicCatalog['chapters'];
const notes = new Map([...featuredDemos, ...readingNotes].map(note => [note.id, note]));
let figureLayout: 'grid' | 'single' = 'grid';
let detailSplit = true;
let lbImages: PublicImage[] = [], lbPos = 0, lbTrigger: HTMLElement | null = null;
const pageSize = 24;

// Local-only reading progress (no network requests).
const STORAGE_KEY = 'pmtk3-atlas-progress-v1';
const progress = { visited: new Set<string>(), completed: new Set<string>(), lastChapter: '' };
const answers: Responses = {};
const passed = () => new Set(chapters.map(ch => ch.key).filter(k => quizState(k, answers).passed));
const pending = () => chapters.filter(ch => quizState(ch.key, answers).missed);
function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as { visited?: string[]; completed?: string[]; lastChapter?: string; answers?: Responses };
    for (const [k, scene] of Object.entries(fieldNotes)) {
      for (const step of ['predict', 'transfer'] as const) {
        const id = `${k}:${step}`;
        const n = parsed.answers?.[id];
        if (n !== undefined && Number.isInteger(n) && scene[step].choices[n]) answers[id] = n;
      }
    }
    parsed.visited?.forEach(k => progress.visited.add(String(k)));
    parsed.completed?.forEach(k => progress.completed.add(String(k)));
    if (parsed.lastChapter) progress.lastChapter = String(parsed.lastChapter);
  } catch { /* ignore storage unavailable */ }
}
function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      visited: [...progress.visited],
      completed: [...progress.completed],
      lastChapter: progress.lastChapter,
      answers,
    }));
  } catch { /* ignore storage unavailable */ }
}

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

function chapterLabel(key: string) {
  return chapters.find(chapter => chapter.key === key)?.title ?? key;
}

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

// Lightweight client-side MATLAB / Octave syntax highlighter with plot-line tagging.
const ML_KEYWORDS = new Set([
  'function', 'end', 'for', 'if', 'else', 'elseif', 'while', 'switch', 'case', 'otherwise',
  'return', 'break', 'continue', 'try', 'catch', 'clear', 'close', 'hold', 'global',
]);
const ML_PLOT_CALLS = /\b(figure|subplot|plot|plot3|scatter|imagesc|imshow|contour|contourf|surf|mesh|bar|hist|histogram|title|xlabel|ylabel|legend|colorbar|colormap|drawNetwork|seqlogoPmtk|biplotPmtk|plotDecisionBoundary|printPmtkFigure)\b/;

function highlightMatlabLine(line: string): { html: string; isPlot: boolean } {
  const trimmed = line.trim();
  const isPlot = !trimmed.startsWith('%') && ML_PLOT_CALLS.test(line);
  let out = '';
  let i = 0;
  const n = line.length;
  while (i < n) {
    const ch = line[i];
    if (ch === '%') {
      out += `<span class="tok-com">${escape(line.slice(i))}</span>`;
      break;
    }
    if (ch === "'" && (i === 0 || !/[A-Za-z0-9_)\]]/.test(line[i - 1]))) {
      let j = i + 1;
      while (j < n) {
        if (line[j] === "'" && line[j + 1] === "'") { j += 2; continue; }
        if (line[j] === "'") { j++; break; }
        j++;
      }
      out += `<span class="tok-str">${escape(line.slice(i, j))}</span>`;
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let j = i + 1;
      while (j < n && /[A-Za-z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      if (ML_KEYWORDS.has(word)) out += `<span class="tok-kw">${escape(word)}</span>`;
      else if (ML_PLOT_CALLS.test(word)) out += `<span class="tok-plot">${escape(word)}</span>`;
      else out += escape(word);
      i = j;
      continue;
    }
    if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_]/.test(line[i - 1]))) {
      let j = i + 1;
      while (j < n && /[0-9.eE+-]/.test(line[j])) {
        if ((line[j] === '+' || line[j] === '-') && line[j - 1] !== 'e' && line[j - 1] !== 'E') break;
        j++;
      }
      out += `<span class="tok-num">${escape(line.slice(i, j))}</span>`;
      i = j;
      continue;
    }
    out += escape(ch);
    i++;
  }
  return { html: out || ' ', isPlot };
}

function renderSourcePanel(detail: PublicDetail, sourceUrl: string) {
  if (!detail.sourceCode) return '';
  const lines = detail.sourceCode.split('\n');
  const rows = lines.map((line, idx) => {
    const { html, isPlot } = highlightMatlabLine(line);
    return `<div class="code-line${isPlot ? ' is-plot-line' : ''}" data-line="${idx + 1}" data-plot="${isPlot ? '1' : '0'}"><span class="ln">${idx + 1}</span><span class="lc">${html}</span></div>`;
  }).join('');
  const plotCount = lines.filter(l => !l.trim().startsWith('%') && ML_PLOT_CALLS.test(l)).length;
  return `<aside class="code-panel" aria-label="关键源代码对照">
    <div class="code-panel-head">
      <div class="code-file-meta">
        <span class="code-file-name">${escape(detail.source)}</span>
        <span class="code-file-stats">${detail.sourceLines ?? lines.length} 行${plotCount ? ` · ${plotCount} 行绘图` : ''}</span>
      </div>
      <div class="code-panel-actions">
        ${plotCount ? '<button type="button" class="code-btn" id="filter-plot-lines" aria-pressed="false">仅看绘图行</button>' : ''}
        <button type="button" class="code-btn" id="copy-source">复制</button>
        <a class="code-btn" href="${sourceUrl}" target="_blank" rel="noreferrer">GitHub ↗</a>
      </div>
    </div>
    <div class="code-body" id="source-code-body">${rows}</div>
    ${detail.sourceTruncated ? `<div class="code-panel-foot">已展示前 ${lines.length} 行（共 ${detail.sourceLines} 行）· <a href="${sourceUrl}" target="_blank" rel="noreferrer">查看完整源码 ↗</a></div>` : ''}
  </aside>`;
}

function figureCodeAnchors(sourceCode: string | undefined): number[] {
  if (!sourceCode) return [];
  const lines = sourceCode.split('\n');
  const prints: number[] = [], figs: number[] = [], plots: number[] = [];
  lines.forEach((line, i) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('%')) return;
    if (/\bprintPmtkFigure\b/.test(line)) prints.push(i + 1);
    if (/\bfigure\b\s*(\(|;|%|$)/.test(line)) figs.push(i + 1);
    if (ML_PLOT_CALLS.test(line)) plots.push(i + 1);
  });
  if (prints.length) return prints;
  if (figs.length) return figs;
  return plots;
}

function tags(entry: PublicDemo) {
  return `<span class="badge ${entry.kind}">${kindLabel(entry)}</span>${entry.chapters.map(key =>
    `<a class="chapter-tag" href="${chapterUrl(key)}">第 ${key} 章 · ${escape(chapterLabel(key))}</a>`).join('')}`;
}

function renderSidebarChapters() {
  const total = chapters.length;
  const doneCount = passed().size;
  let bar = document.querySelector<HTMLElement>('#sidebar-progress');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'sidebar-progress';
    bar.className = 'sidebar-progress';
    document.querySelector('#chapters')!.before(bar);
  }
  bar.innerHTML = `<div class="sp-row"><span>自测通过</span><strong>${doneCount} / ${total} 章</strong></div>
    <progress class="sp-track" value="${doneCount}" max="${total}" aria-label="自测通过章节"></progress>
    <div class="sp-row"><span>已读 ${progress.completed.size} 章</span><a href="#/roadmap">待订正 ${pending().length} 章 →</a></div>`;

  document.querySelector('#chapters')!.innerHTML = chapters.map(chapter => {
    const { passed: done, missed, solved } = quizState(chapter.key, answers);
    const hasLab = labs.some(l => l.chapter === chapter.key);
    const status = done ? '✓' : missed ? '订正' : solved ? '1/2' : progress.completed.has(chapter.key) ? '已读' : progress.visited.has(chapter.key) ? '·' : '';
    return `<a href="${chapterUrl(chapter.key)}" class="${done ? 'is-done' : missed ? 'needs-work' : ''}">
      <span class="chapter-number">${String(chapter.number).padStart(2, '0')}</span>
      <span class="chapter-title">${escape(bridgeChapters[chapter.key]?.shortTitle ?? chapter.title)}${hasLab ? '<i class="lab-pip" title="含交互调参">⚡</i>' : ''}</span>
      <small>${status} ${chapter.count || '理论'}</small></a>`;
  }).join('');
}

function updateActive(routeHref: string) {
  document.querySelectorAll('#chapter-nav a').forEach(link => {
    if (link.getAttribute('href') === routeHref) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.querySelectorAll('.topbar nav a').forEach(link => {
    const href = link.getAttribute('href') ?? '';
    const match = href === routeHref || (href === '#/' && routeHref === '#/');
    if (match) link.setAttribute('aria-current', 'page');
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
  const featured = notes.get(entry.id);
  const title = featured?.zhTitle ?? (entry.kind === 'reproduction' ? entry.title : humanize(entry.id));
  const desc = featured?.takeaway ?? (entry.description || (entry.chapters.length ? `第 ${entry.chapters[0]} 章 · ${chapterLabel(entry.chapters[0])}` : '源码与运行记录'));
  return `<article class="demo-card"><a class="card-image${entry.thumbnail ? '' : ' is-empty'}" href="${demoUrl(entry.id)}" aria-label="打开 ${escape(entry.id)}">${cover(entry)}
    <span class="image-count">${entry.imageCount ? `${entry.imageCount} 张图` : '无图'}</span></a>
    <div class="card-body"><div class="card-meta"><span class="badge ${entry.kind}">${kindLabel(entry)}</span><span class="card-chapter">${entry.chapters.length ? `第 ${entry.chapters.join('、')} 章` : '未归类'}</span></div>
    <h3><a href="${demoUrl(entry.id)}">${escape(title)}</a></h3>
    <code>${escape(entry.id)}</code>
    <p>${escape(desc)}</p>
    <div class="card-bottom">${featured ? '<span class="featured-pill">读图指南</span>' : '<span></span>'}<a href="${demoUrl(entry.id)}" aria-label="查看 ${escape(entry.id)}">图码对照 →</a></div></div></article>`;
}

function bindSymbolHighlights(container: HTMLElement) {
  const pairs = container.querySelectorAll<HTMLElement>('[data-sym]');
  if (!pairs.length) return;
  const setSym = (sym: string | null) => {
    pairs.forEach(el => el.classList.toggle('is-sym-active', sym !== null && el.dataset.sym === sym));
  };
  pairs.forEach(el => {
    el.addEventListener('mouseenter', () => setSym(el.dataset.sym ?? null));
    el.addEventListener('mouseleave', () => setSym(null));
    el.addEventListener('focus', () => setSym(el.dataset.sym ?? null));
    el.addEventListener('blur', () => setSym(null));
    el.addEventListener('click', () => setSym(el.dataset.sym ?? null));
  });
}

function guideMarkup(guide: ChapterGuide, context: 'chapter' | 'detail' | 'recommended' = 'chapter') {
  const meta = chapterCurriculum[guide.key];
  const symbols = chapterSymbols[guide.key];
  const formulaMarkup = meta?.formulaHtml ?? extraFormulaHtml[guide.key] ?? escape(guide.formula);
  const tag = context === 'recommended' ? '相关主题参考' : context === 'detail' ? '所属章节要点' : '本章要点';
  const heading = context === 'chapter' ? guide.subtitle : guide.number ? `第 ${guide.number} 章 · ${guide.title}` : guide.title;

  const symbolChips = symbols
    ? `<div class="symbol-chips" aria-label="公式符号联动解释">${symbols.map(s =>
        `<span class="sym-chip" data-sym="${s.id}" tabindex="0"><code>${escape(s.token)}</code><span>${escape(s.meaning)}</span></span>`
      ).join('')}</div>`
    : `<p>${escape(guide.symbols)}</p>`;

  return `<section class="math-guide">
    <div class="guide-intro">
      <p class="section-tag">${tag}</p>
      <h2>${escape(heading)}</h2>
      ${meta ? `<p class="guide-why">${escape(meta.why)}</p>` : ''}
      <p>${escape(guide.summary)}</p>
      ${meta ? `<div class="guide-pitfall"><strong>常见误区与边界：</strong>${escape(meta.pitfall)}</div>` : ''}
    </div>
    <div class="formula-box">
      <div class="formula-box-head">
        <span class="formula-label">代表公式${symbols ? ' · 点按符号看释义' : ''}</span>
        <a class="formula-sym-link" href="#/symbols">不认识符号？查读法 ↗</a>
      </div>
      <div class="formula" role="math" aria-label="${escape(guide.formula)}">${formulaMarkup}</div>
      ${symbolChips}
    </div>
    <div class="read-chart">
      <h3>读图要点</h3>
      <p>${escape(guide.intuition)}</p>
      <ul>${guide.lookFor.map(note => `<li>${escape(note)}</li>`).join('')}</ul>
      <div class="read-chart-foot">
        <p class="prereq">预备知识：${escape(guide.prerequisites)}</p>
        ${meta && context === 'chapter' ? `<details class="checkpoint-box"><summary>看图思考题：${escape(meta.checkpoint.q)}</summary><p>${escape(meta.checkpoint.a)}</p></details>` : ''}
      </div>
    </div>
  </section>`;
}

function featuredSectionMarkup(chapterKey: string) {
  const notes = featuredByChapter(chapterKey);
  if (!notes.length) return '';
  const cards = notes.map((note, idx) => {
    const entry = catalog.entries.find(item => item.id === note.id);
    if (!entry) return '';
    return `<article class="featured-card">
      <a class="featured-media" href="${demoUrl(entry.id)}" aria-label="打开精选实验 ${escape(entry.id)}">${cover(entry)}<span class="image-count">${entry.imageCount} 张图</span></a>
      <div class="featured-body">
        <div class="featured-head"><span class="featured-step">精选 ${String(idx + 1).padStart(2, '0')}</span><code>${escape(entry.id)}</code></div>
        <h3><a href="${demoUrl(entry.id)}">${escape(note.zhTitle)}</a></h3>
        <dl class="read-three">
          <div><dt>看什么</dt><dd>${escape(note.focus)}</dd></div>
          <div><dt>盯哪里</dt><dd>${escape(note.observe)}</dd></div>
          <div><dt>一句话结论</dt><dd>${escape(note.takeaway)}</dd></div>
        </dl>
        <div class="featured-foot"><a class="button light sm" href="${demoUrl(entry.id)}">查看图码对照 →</a></div>
      </div>
    </article>`;
  }).filter(Boolean).join('');
  if (!cards) return '';
  return `<section class="featured-section" aria-label="本章核心精选实验">
    <div class="section-title"><h2>一起读图</h2><span>打开图片，对照实验源码</span></div>
    <div class="featured-list">${cards}</div>
  </section>`;
}

function reviewList() {
  const list = pending();
  return list.length ? `<nav class="review-list" aria-label="待订正的题目"><strong>再想一遍</strong>${list.map(({ key }) =>
    `<a href="${chapterUrl(key)}/${quizState(key, answers).missed}">第 ${key} 章 · ${escape(fieldNotes[key].title)} →</a>`).join('')}</nav>` : '';
}

function hero(key: string) {
  const guide = chapters.find(chapter => chapter.key === key);
  if (guide) {
    const meta = chapterCurriculum[key];
    const stage = meta ? learningStages.find(s => s.id === meta.stage) : undefined;
    const isDone = progress.completed.has(key);
    const live = labs.filter(l => l.chapter === key);
    const scene = fieldNotes[key];
    const bridge = bridgeChapters[key];
    const seminar = graduateSeminars.find(s => s.primaryChapter === key);
    const relatedSem = !seminar ? seminarForChapter(key) : undefined;
    return `<header class="chapter-hero">
      <div class="chapter-hero-top">
        <p class="section-tag">${stage ? `${escape(stage.shortTitle)} · ` : ''}第 ${String(guide.number).padStart(2, '0')} 章 · ${escape(guide.english)}</p>
        <button type="button" id="toggle-complete" class="done-toggle${isDone ? ' is-done' : ''}" aria-pressed="${isDone}">${isDone ? '✓ 已读' : '标记已读'}</button>
      </div>
      <h1>${escape(guide.title)}</h1>
      <nav class="course-links" aria-label="本章内容">
        ${live.length ? '<button data-scroll="chapter-ilab">动手实验 ↓</button>' : ''}
        <button data-scroll="chapter-formula">公式与读图</button>
        ${seminar ? '<button data-scroll="chapter-seminar">分步推导</button>' : ''}
        <button data-scroll="chapter-test">章末自测</button>
        <button data-scroll="experiments">${bridge ? '延伸案例' : `${guide.count} 个目录实验`}</button>
        <a href="${contentsUrl}#page=${scene.toc}" target="_blank" rel="noreferrer">原书目录 §${scene.section} ↗</a>
      </nav>
    </header>
    ${openLesson(key)}
    ${live.length ? `<div id="chapter-ilab">${live.map(l => l.render()).join('')}</div>` : ''}
    <div id="chapter-formula">${guideMarkup(guide, 'chapter')}</div>
    <nav class="course-links cross-links" aria-label="对照阅读">
      ${scene.figure ? `<a href="${demoUrl(scene.figure[1])}">初版图 ${scene.figure[0]} 对应脚本 · ${scene.figure[1]} →</a>` : ''}
      ${['2', '3', '4', '5', '9', '27'].includes(key) ? '<a href="#/distributions">分布与共轭关系 →</a>' : ''}
      ${relatedSem ? `<a href="#/seminars/${relatedSem.id}">精讲 · ${escape(relatedSem.title)} →</a>` : ''}
      ${key === '28' ? '<a href="#/demo/shuffledDigitsDemo">回看第 1 章 · 重排像素 →</a>' : ''}
      ${live.map(l => `<a href="#/lab/${l.id}">${escape(l.title)} ↗</a>`).join('')}
    </nav>
    ${seminar ? `<div id="chapter-seminar">${renderSeminarWidget(seminar, false)}</div>` : ''}
    ${featuredSectionMarkup(key)}
    ${closeLesson(key)}
    ${renderChapterFlowMini(key)}`;
  }
  if (key === 'unmapped') return `<header class="chapter-hero"><p class="section-tag">补充归档</p><h1>未归类实验</h1><p class="lead">以下 ${catalog.stats.unmapped} 份源文件在原项目 bookDemos 目录中没有对应章节记录。详情页附带的主题说明仅供阅读参考，不代表教材章节归属。</p></header>`;
  const resumeCh = chapters.find(c => c.key === progress.lastChapter);
  return `<section class="hero course-cover"><div class="hero-copy"><p class="section-tag">Kevin P. Murphy　·　MLAPP 中文学习笔记</p><h1>概率机器学习<br><span>PMTK3 实验与图示</span></h1>
    <p class="lead">清晨山上起了雾，今天下雨的可能性有多大？多一条线索，该把原来的判断改多少？从这些问题出发，读到贝叶斯推断、图模型和深度学习。</p>
    <div class="hero-actions"><a class="button primary" href="${chapterUrl(resumeCh?.key ?? '1')}">${resumeCh ? `继续第 ${resumeCh.key} 章 · ${escape(resumeCh.title)}` : '从第 1 章读起'} →</a><a class="button light" href="#/distributions">查分布图谱</a><button type="button" class="button light" data-scroll="experiments">找实验</button></div>
    <dl class="stats-inline" aria-label="图谱统计">
      <div><dt>主线课程</dt><dd><strong>${chapters.length}</strong><span>章</span></dd></div>
      <div><dt>交互实验</dt><dd><strong>${labs.length}</strong><span>个</span></dd></div>
      <div><dt>读图笔记</dt><dd><strong>${notes.size}</strong><span>篇</span></dd></div>
      <div><dt>实验图表</dt><dd><strong>${catalog.stats.uniqueImages.toLocaleString()}</strong><span>张</span></dd></div>
    </dl></div>
    ${riverScene()}</section>
    ${reviewList()}
    ${renderRoadmapWidget({ catalog, visited: progress.visited, completed: passed(), compact: true })}`;
}

function filtered() {
  const search = query.trim().toLocaleLowerCase();
  const list = catalog.entries.filter(entry => (current === 'unmapped' ? !entry.chapters.length : !current || entry.chapters.includes(current)) &&
    (mode === 'all' ? entry.runnable : mode === 'helper' ? !entry.runnable : entry.kind === mode) &&
    (!search || `${entry.id} ${entry.title} ${humanize(entry.id)} ${notes.get(entry.id)?.zhTitle ?? ''} ${entry.description} ${entry.chapters.map(chapterLabel).join(' ')} ${catalog.guides.find(guide => guide.key === entry.guide)?.title}`.toLocaleLowerCase().includes(search)));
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

function relatedUnmappedMarkup(chapterKey: string) {
  if (!chapterKey || chapterKey === 'unmapped') return '';
  const related = catalog.entries
    .filter(e => !e.chapters.length && e.guide === chapterKey && e.imageCount > 0 && e.runnable)
    .sort((a, b) => Number(b.kind === 'reproduction') - Number(a.kind === 'reproduction') || b.imageCount - a.imageCount || a.id.localeCompare(b.id))
    .slice(0, 6);
  if (!related.length) return '';
  const officialVisual = catalog.entries.filter(e => e.chapters.includes(chapterKey) && e.imageCount > 0).length;
  const openByDefault = officialVisual <= 3;
  const grid = related.map(entry => {
    const title = entry.kind === 'reproduction' ? entry.title : humanize(entry.id);
    return `<article class="related-card">
      <a class="related-media" href="${demoUrl(entry.id)}" aria-label="打开延伸实验 ${escape(entry.id)}">${cover(entry)}<span class="image-count">${entry.imageCount} 张图</span></a>
      <div class="related-body">
        <span class="badge ${entry.kind}">${kindLabel(entry)}</span>
        <h3><a href="${demoUrl(entry.id)}">${escape(title)}</a></h3>
        <code>${escape(entry.id)}</code>
        <p>${escape(entry.description || '编辑推荐的同主题可视化实验')}</p>
      </div>
    </article>`;
  }).join('');
  return `<section class="related-section" aria-label="延伸视觉实验对照">
    <details${openByDefault ? ' open' : ''}>
      <summary>
        <span class="related-sum-left"><strong>延伸视觉实验（来自未归类源码 · 编辑推荐对照）</strong><small>不计入官方 bookDemos 章节统计，便于直观理解本章概念</small></span>
        <span class="related-count">${related.length} 个推荐</span>
      </summary>
      <div class="related-grid">${grid}</div>
    </details>
  </section>`;
}

function chapterPagerMarkup(chapterKey: string) {
  if (!chapterKey || chapterKey === 'unmapped') return '';
  const idx = chapters.findIndex(c => c.key === chapterKey);
  if (idx < 0) return '';
  const prev = chapters[idx - 1];
  const next = chapters[idx + 1];
  return `<nav class="chapter-pager" aria-label="章节前后翻页">
    ${prev ? `<a class="pager-link" href="${chapterUrl(prev.key)}"><span>← 上一章</span><strong>第 ${prev.key} 章 · ${escape(prev.title)}</strong></a>` : '<span></span>'}
    <a class="pager-center" href="#/roadmap">返回学习路径</a>
    ${next ? `<a class="pager-link is-next" href="${chapterUrl(next.key)}"><span>下一章 →</span><strong>第 ${next.key} 章 · ${escape(next.title)}</strong></a>` : '<span></span>'}
  </nav>`;
}

function renderCatalog() {
  const refreshProgress = () => {
    saveProgress();
    renderSidebarChapters();
    updateActive(chapterUrl(current));
  };
  if (current && current !== 'unmapped') {
    progress.visited.add(current);
    progress.lastChapter = current;
    document.title = `第 ${current} 章 · ${chapterLabel(current)} · MLAPP`;
    refreshProgress();
  }
  const heading = current === 'unmapped' ? '未归类实验列表' : current ? '本章官方目录实验' : '全部实验';
  const extras = bridgeExamples[current];
  const index = extras ? `<section id="experiments" class="experiments">
    <h2>延伸案例</h2><p>原项目 bookDemos 没有第 ${current} 章的独立目录。下面是对照阅读的脚本，不计入本章实验数。</p>
    <div class="cards">${extras.map(([id, label]) => `<div><h3>${label}</h3>${card(catalog.entries.find(e => e.id === id)!)}</div>`).join('')}</div></section>`
    : `<section id="experiments" class="experiments"><div class="section-title"><h2>${heading}</h2><span id="result-count" aria-live="polite"></span></div>
    ${!current ? `<p class="collection-note">${catalog.stats.originalSuccesses} 个原版 Octave 实验，${catalog.stats.reproductions} 个独立 TypeScript 复现。图号见<a href="${figuresUrl}" target="_blank" rel="noreferrer">原书初版索引 ↗</a>。</p>` : ''}
    <div class="filters"><label class="search"><span class="search-icon" aria-hidden="true">⌕</span><input type="search" id="search" aria-label="搜索实验" placeholder="按名称、中文主题、方法或章节搜索…" value="${escape(query)}"><kbd>/</kbd></label>
    <label class="type-filter"><span>类型</span><select id="mode" aria-label="筛选内容类型"><option value="all">全部独立案例</option><option value="original">原版 · Octave</option><option value="reproduction">独立复现 · TypeScript</option><option value="helper">辅助函数</option></select></label></div>
    <div class="cards" id="cards"></div><nav id="pagination" class="pagination" aria-label="实验列表翻页"></nav></section>
    ${relatedUnmappedMarkup(current)}`;
  main.innerHTML = `${hero(current)}${index}${chapterPagerMarkup(current)}`;
  if (!extras) {
    main.querySelector<HTMLSelectElement>('#mode')!.value = mode;
    main.querySelector('#search')!.addEventListener('input', event => { query = (event.target as HTMLInputElement).value; page = 0; renderCards(); });
    main.querySelector('#mode')!.addEventListener('change', event => { mode = (event.target as HTMLSelectElement).value; page = 0; renderCards(); });
    renderCards();
  }
  if (!current) mountRiver(main);
  else if (current !== 'unmapped') mountLesson(main, current, answers, refreshProgress);
  document.querySelector('#toggle-complete')?.addEventListener('click', () => {
    if (!current || current === 'unmapped') return;
    if (progress.completed.has(current)) progress.completed.delete(current);
    else progress.completed.add(current);
    refreshProgress();
    const btn = document.querySelector<HTMLButtonElement>('#toggle-complete')!;
    const done = progress.completed.has(current);
    btn.classList.toggle('is-done', done);
    btn.setAttribute('aria-pressed', String(done));
    btn.textContent = done ? '✓ 已读' : '标记已读';
  });
  bindRoadmapEvents(main, catalog);
  bindSymbolHighlights(main);
  mountSeminarWidgets(main);
  mountLabs(main);
}

function renderRoadmapPage() {
  document.title = '学习路径与课程体系 · PMTK3 实验图谱';
  const countMap = new Map(catalog.chapters.map(ch => [ch.key, ch.count]));
  const stagesHtml = learningStages.map(stage => {
    const chCards = stage.chapters.map(k => {
      const bridge = bridgeChapters[k];
      const count = countMap.get(k) ?? 0;
      const { passed: done, missed } = quizState(k, answers);
      const lab = labs.some(l => l.chapter === k);
      return `<a class="syllabus-item${done ? ' is-done' : ''}${bridge ? ' is-bridge' : ''}" href="${chapterUrl(k)}">
        <div class="syl-top"><span class="syl-num">第 ${k} 章</span><span class="syl-tag">${done ? '✓ 通过 · ' : missed ? '待订正 · ' : ''}${lab ? '交互 · ' : ''}${bridge ? '理论课' : `${count} 例`}</span></div>
        <strong>${escape(chapterLabel(k))}</strong>
        <p>${escape(fieldNotes[k].title)}</p>
      </a>`;
    }).join('');
    return `<article class="stage-block">
      <div class="stage-block-head">
        <div><span class="stage-pill">STAGE 0${stage.order}</span><h3>${escape(stage.title)}</h3></div>
        <p class="stage-q">${escape(stage.question)}</p>
      </div>
      <p class="stage-desc">${escape(stage.summary)}</p>
      <div class="syllabus-grid">${chCards}</div>
    </article>`;
  }).join('');

  const tablesHtml = methodComparisons.map(tbl => `<article class="cmp-card">
    <div class="cmp-head"><h3>${escape(tbl.title)}</h3><p>${escape(tbl.subtitle)}</p></div>
    <div class="cmp-table-wrap"><table class="cmp-table">
      <thead><tr>${tbl.columns.map(col => `<th>${escape(col)}</th>`).join('')}</tr></thead>
      <tbody>${tbl.rows.map(r => `<tr>
        <td><a class="cmp-link" href="${chapterUrl(r.chapter)}">${escape(r.method)}</a></td>
        <td>${escape(r.assumption)}</td>
        <td>${escape(r.strength)}</td>
        <td>${escape(r.tradeoff)}</td>
      </tr>`).join('')}</tbody>
    </table></div>
  </article>`).join('');

  main.innerHTML = `<header class="chapter-hero">
      <p class="section-tag">MLAPP 课程体系总览</p>
      <h1>概率机器学习学习路径</h1>
      <p class="lead">全书 28 章，每章两题。两题都答对才计入通过，标记已读只作书签。记录保存在当前浏览器里。</p>
    </header>
    ${reviewList()}
    ${renderRoadmapWidget({ catalog, visited: progress.visited, completed: passed(), compact: false })}
    <section class="syllabus-section">
      <div class="section-title"><h2>五阶段课程大纲</h2><span>点击任意章节卡片进入导读与图码对照</span></div>
      <div class="stages-stack">${stagesHtml}</div>
    </section>
    <section class="cmp-section">
      <div class="section-title"><h2>跨章横向对照：同题不同解</h2><span>对比不同模型家族的假设、优势与局限</span></div>
      <div class="cmp-stack">${tablesHtml}</div>
    </section>`;
  bindRoadmapEvents(main, catalog);
}

function renderLabPage() {
  document.title = '交互实验 · PMTK3 实验图谱';
  main.innerHTML = `<header class="chapter-hero">
      <p class="section-tag">MLAPP · ${labs.length} 个交互实验</p>
      <h1>交互式概率模型实验</h1>
      <p class="lead">试着每次只改一个条件。先猜曲线会往哪边走，再看计算结果。</p>
    </header>
    <div class="lab-toc">${labs.map(item =>
      `<button type="button" class="lab-toc-chip" data-jump-lab="${item.id}"><span>Ch ${item.chapter}</span><strong>${escape(item.title)}</strong></button>`
    ).join('')}</div>
    <div class="ilab-stack">${labs.map(item =>
      `<div id="lab-${item.id}">${item.render()}<div class="ilab-chapter-link"><a href="${chapterUrl(item.chapter)}">回到第 ${item.chapter} 章 →</a></div></div>`
    ).join('')}</div>`;
  main.querySelectorAll<HTMLButtonElement>('[data-jump-lab]').forEach(btn => {
    btn.addEventListener('click', () => {
      jumpTo('lab', btn.dataset.jumpLab!);
    });
  });
  mountLabs(main);
}

async function renderDetail(id: string, token: number) {
  const summary = catalog.entries.find(entry => entry.id === id);
  if (!summary) throw new Error('没有找到对应的实验案例。');
  main.innerHTML = '<p class="loading" role="status">正在加载实验、图表与源码…</p>';
  const response = await fetch(summary.detail);
  if (!response.ok) throw new Error(`案例数据读取失败（HTTP ${response.status}）。`);
  const detail: PublicDetail = await response.json();
  if (token !== generation) return;
  const guide = catalog.guides.find(item => item.key === detail.guide)!;
  const featured = notes.get(detail.id);
  const sourceUrl = `${catalog.repository}/blob/${catalog.sourceCommit}/${detail.source.split('/').map(encodeURIComponent).join('/')}`;
  const back = detail.chapters.length ? chapterUrl(detail.chapters[0]) : chapterUrl('unmapped');
  const title = featured?.zhTitle ?? (detail.kind === 'original' ? humanize(detail.id) : detail.title);
  document.title = `${detail.id} · PMTK3 实验图谱`;
  const hasCode = Boolean(detail.sourceCode);
  const splitActive = hasCode && detailSplit && detail.images.length > 0;
  const effectiveSingle = splitActive || detail.images.length === 1 || figureLayout === 'single';

  main.innerHTML = `<a class="back-link" href="${back}">← 返回${detail.chapters.length ? `第 ${detail.chapters[0]} 章` : '未归类实验'}</a>
    <header class="detail-hero">
      <div class="tag-row">${tags(detail)}</div>
      <h1>${escape(title)}</h1>
      <div class="detail-sub"><code>${escape(detail.id)}</code><a class="source-link" href="${sourceUrl}" target="_blank" rel="noreferrer">在 GitHub 查看源码 ↗</a></div>
      ${detail.description ? `<p class="lead">${escape(detail.description)}</p>` : ''}
    </header>
    ${featured ? `<section class="detail-reading-guide" aria-label="读图指南">
      <p class="section-tag">读图指南</p>
      <dl class="read-three is-horizontal">
        <div><dt>看什么</dt><dd>${escape(featured.focus)}</dd></div>
        <div><dt>盯哪里</dt><dd>${escape(featured.observe)}</dd></div>
        <div><dt>一句话结论</dt><dd>${escape(featured.takeaway)}</dd></div>
      </dl>
    </section>` : ''}
    ${detail.chapters.length ? '' : '<p class="notice">该文件未列入原项目官方章节目录，下方数学主题说明仅供学习参考。</p>'}
    <section class="figures-section">
      <div class="section-title">
        <h2>${hasCode ? '图表与源码对照' : '实验输出图表'}</h2>
        <div class="figure-toolbar">
          <span class="figure-count">${detail.images.length} 张图</span>
          ${hasCode && detail.images.length > 0 ? `<div class="layout-toggle" role="group" aria-label="源码对照视图">
            <button type="button" data-split="on" class="${splitActive ? 'active' : ''}">图码对照</button>
            <button type="button" data-split="off" class="${!splitActive ? 'active' : ''}">仅看大图</button>
          </div>` : ''}
          ${detail.images.length > 1 ? `<div class="layout-toggle" id="grid-toggle" role="group" aria-label="图表排列方式">
            <button type="button" data-layout="grid" class="${!effectiveSingle ? 'active' : ''}">双列</button>
            <button type="button" data-layout="single" class="${effectiveSingle ? 'active' : ''}">单列大图</button>
          </div>` : ''}
        </div>
      </div>
      ${detail.kind === 'reproduction' ? '<p class="notice">图表由独立 TypeScript 复现生成。旁边的 .m 文件是原版参考代码，并非这些图的生成代码。</p>' : detail.images.length ? '<p class="collection-note">点图可放大。图下的行号仅按绘图语句顺序估算，不是逐图执行记录。</p>' : ''}
      ${renderWalkthrough(detail)}
      <div class="detail-workbench${splitActive ? ' is-split' : ''}" id="detail-workbench">
        <div class="workbench-figures">
          <div id="figures" class="figure-grid${effectiveSingle ? ' is-single' : ''}"></div>
          <button id="more-images" class="button light">加载更多图片</button>
          ${detail.images.length ? '' : '<div class="empty"><span class="empty-symbol" aria-hidden="true">{ }</span><h3>该实验无图形输出</h3><p>此脚本以数值打印、检验结果或数据结构为主，可直接对照下方源代码了解计算过程。</p></div>'}
        </div>
        ${renderSourcePanel(detail, sourceUrl)}
      </div>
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
  const workbenchEl = document.querySelector<HTMLElement>('#detail-workbench')!;
  const anchors = detail.kind === 'original' ? figureCodeAnchors(detail.sourceCode) : [];
  let shown = 0;
  const appendImages = () => {
    const next = detail.images.slice(shown, shown + 12);
    figuresEl.insertAdjacentHTML('beforeend', next.map((image, index) => {
      const idx = shown + index;
      const targetLine = anchors.length ? anchors[Math.min(anchors.length - 1, Math.floor((idx * anchors.length) / Math.max(1, detail.images.length)))] : 0;
      return `<figure>
        <a href="${image.url}" data-index="${idx}" target="_blank" rel="noreferrer"><img src="${image.url}" loading="lazy" decoding="async" alt="${escape(image.title)}"></a>
        <figcaption><span class="fig-num">图 ${String(idx + 1).padStart(2, '0')}</span><strong>${escape(image.title)}</strong><small>${image.kind === 'original' ? 'Octave 实际输出' : 'TypeScript 复现计算'}</small>${targetLine ? `<button type="button" class="fig-code-jump" data-jump-line="${targetLine}" title="按绘图调用次序估算，仅供参考">绘图参考 · ${targetLine} 行 →</button>` : ''}</figcaption></figure>`;
    }).join(''));
    shown += next.length;
    (document.querySelector('#more-images') as HTMLButtonElement).hidden = shown >= detail.images.length;
  };
  appendImages();
  document.querySelector('#more-images')!.addEventListener('click', appendImages);
  figuresEl.addEventListener('click', event => {
    const jumpBtn = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-jump-line]');
    if (jumpBtn) {
      const lineNo = jumpBtn.dataset.jumpLine!;
      const codeBody = document.querySelector<HTMLElement>('#source-code-body');
      const filterBtn = document.querySelector<HTMLButtonElement>('#filter-plot-lines');
      if (codeBody?.classList.contains('only-plot') && filterBtn) {
        codeBody.classList.remove('only-plot');
        filterBtn.setAttribute('aria-pressed', 'false');
        filterBtn.classList.remove('active');
      }
      const lineEl = codeBody?.querySelector<HTMLElement>(`.code-line[data-line="${lineNo}"]`);
      if (lineEl && codeBody) {
        codeBody.querySelectorAll('.is-jump-flash').forEach(el => el.classList.remove('is-jump-flash'));
        lineEl.classList.add('is-jump-flash');
        codeBody.scrollTo({ top: Math.max(0, lineEl.offsetTop - codeBody.clientHeight / 3), behavior: 'smooth' });
        if (window.innerWidth <= 1180) document.querySelector('.code-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('figure a[data-index]');
    if (!link) return;
    event.preventDefault();
    openLightbox(detail.images, Number(link.dataset.index), link);
  });

  document.querySelector<HTMLElement>('#source-code-body')?.addEventListener('click', event => {
    const row = (event.target as HTMLElement).closest<HTMLElement>('.code-line');
    if (!row) return;
    const active = row.classList.contains('is-jump-flash');
    document.querySelectorAll('#source-code-body .is-jump-flash').forEach(el => el.classList.remove('is-jump-flash'));
    if (!active) row.classList.add('is-jump-flash');
  });

  main.querySelectorAll<HTMLButtonElement>('button[data-split]').forEach(btn => {
    btn.addEventListener('click', () => {
      detailSplit = btn.dataset.split === 'on';
      workbenchEl.classList.toggle('is-split', detailSplit);
      const isSingle = detailSplit || detail.images.length === 1 || figureLayout === 'single';
      figuresEl.classList.toggle('is-single', isSingle);
      main.querySelectorAll<HTMLButtonElement>('button[data-split]').forEach(other => other.classList.toggle('active', other === btn));
      main.querySelectorAll<HTMLButtonElement>('button[data-layout]').forEach(other =>
        other.classList.toggle('active', other.dataset.layout === (isSingle ? 'single' : 'grid')));
    });
  });

  main.querySelectorAll<HTMLButtonElement>('button[data-layout]').forEach(btn => {
    btn.addEventListener('click', () => {
      figureLayout = btn.dataset.layout === 'single' ? 'single' : 'grid';
      if (figureLayout === 'grid' && detailSplit) {
        detailSplit = false;
        workbenchEl.classList.remove('is-split');
        main.querySelectorAll<HTMLButtonElement>('button[data-split]').forEach(other =>
          other.classList.toggle('active', other.dataset.split === 'off'));
      }
      figuresEl.classList.toggle('is-single', figureLayout === 'single');
      main.querySelectorAll<HTMLButtonElement>('button[data-layout]').forEach(other => other.classList.toggle('active', other === btn));
    });
  });

  document.querySelector<HTMLButtonElement>('#copy-source')?.addEventListener('click', async event => {
    const btn = event.currentTarget as HTMLButtonElement;
    try {
      await navigator.clipboard.writeText(detail.sourceCode ?? '');
      btn.textContent = '已复制 ✓';
      setTimeout(() => { btn.textContent = '复制'; }, 1600);
    } catch {
      btn.textContent = '复制失败';
    }
  });

  document.querySelector<HTMLButtonElement>('#filter-plot-lines')?.addEventListener('click', event => {
    const btn = event.currentTarget as HTMLButtonElement;
    const onlyPlot = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(onlyPlot));
    btn.classList.toggle('active', onlyPlot);
    document.querySelector('#source-code-body')?.classList.toggle('only-plot', onlyPlot);
  });

  mountWalkthrough(main);
  bindSymbolHighlights(main);
}

function renderAbout() {
  main.innerHTML = `<header class="chapter-hero"><p class="section-tag">项目说明</p><h1>关于本站</h1><p class="lead">本站是《Machine Learning: A Probabilistic Perspective》配套代码库 PMTK3 的静态可视化学习站，整理了各章节实验输出、源码对照与独立学习笔记，不是该书的电子版。</p></header>
    <section class="about-grid">
      <article><h2>章节划分依据</h2><p>${catalog.stats.mapped} 个案例的章节归属取自原项目 <code>docs/demoOutput/bookDemos</code> 目录，共 ${catalog.stats.chapterCount} 个章节组。第 9、20、22 章没有独立目录，本站为这三章补写了理论课和交互实验。其余 ${catalog.stats.unmapped} 份源文件列在“未归类实验”。</p><p>章节主题按作者的<a href="${contentsUrl}">公开目录</a>核对。初版图号对应的脚本名取自<a href="${figuresUrl}">作者图表索引</a>，不代表本站输出与书中图片完全一致，也不改变项目的目录归属。</p></article>
      <article><h2>中文导读与公式说明</h2><p>各章节的中文要点、代表公式、符号解释、思考题与读图提示均为独立整理的学习笔记，不复制或翻译书中段落、页图或正文内容。</p><p><a href="https://probml.github.io/pml-book/book0.html" target="_blank" rel="noreferrer">前往作者主页查看原书信息 ↗</a></p></article>
      <article><h2>图表来源与复现范围</h2><p>${catalog.stats.originalSuccesses} 个案例为源码哈希匹配的 Octave 实际运行截图；${catalog.stats.reproductions} 个运行失败、超时或受限的案例由独立 TypeScript 实现替代生成，并在对应详情页列出数据与方法差异。所有图片按 SHA-256 去重。</p><p>不使用历史旧图充当当前运行结果；无图脚本与原版运行状态均如实保留。交互实验采用双精度 TypeScript 在本地浏览器运行。</p></article>
      <article><h2>许可与致谢</h2><p>PMTK3 原项目由 Kevin Murphy、Matt Dunham 及贡献者共同开发，采用 <a href="./license.txt">MIT 许可</a>，第三方依赖保留各自原始许可。本站仅发布静态图表、源码对照与精简元数据，不含原始数据集或本地运行库。</p><p><a href="https://github.com/probml/pmtk3" target="_blank" rel="noreferrer">上游 PMTK3 仓库 ↗</a> · <a href="${catalog.repository}" target="_blank" rel="noreferrer">本仓库与复现源码 ↗</a></p></article>
    </section>
    <section class="publication-note"><h2>当前构建信息</h2><p>构建时间：${escape(catalog.generatedAt)}<br>源码提交：<a href="${catalog.repository}/commit/${catalog.sourceCommit}" target="_blank" rel="noreferrer">${catalog.sourceCommit.slice(0, 12)}</a><br>收录范围：${catalog.stats.sources} 份源文件 · ${catalog.stats.runnable} 个独立实验 · ${catalog.stats.uniqueImages} 张去重图表</p><p><a href="./publication.json" target="_blank" rel="noreferrer">查看构建清单（publication.json）↗</a></p><p>本站为只读静态页面；如需在本地重跑 Octave 脚本或自定义实验，请克隆仓库使用本地实验室。</p></section>`;
}

function jumpTo(kind: 'lab' | 'seminars', id: string) {
  history.replaceState(null, '', `#/${kind}/${id}`);
  document.getElementById(`${kind === 'lab' ? 'lab' : 'sem'}-${id}`)?.scrollIntoView();
}

main.addEventListener('click', event => {
  const target = (event.target as Element).closest<HTMLElement>('[data-scroll]')?.dataset.scroll;
  const section = target && document.getElementById(target);
  if (section) {
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
    section.scrollIntoView();
  }
});

async function route() {
  closeLightbox();
  const token = ++generation;
  const [kind, encoded, step] = location.hash.replace(/^#\/?/, '').split('/');
  query = ''; mode = 'all'; page = 0;
  document.querySelector('#chapter-nav')!.classList.remove('open');
  document.querySelector('#menu-toggle')!.setAttribute('aria-expanded', 'false');
  document.title = 'PMTK3 · 概率机器学习实验图谱';
  try {
    const id = encoded ? decodeURIComponent(encoded) : '';
    if (kind === 'demo') { current = ''; updateActive(''); await renderDetail(id, token); }
    else if (kind === 'highschool') { current = ''; updateActive('#/highschool'); document.title = '高中数学代码步进先修课 · PMTK3 实验图谱'; main.innerHTML = renderHighSchoolPage(); mountHighSchoolPage(main, id || undefined); }
    else if (kind === 'seminars') {
      current = ''; updateActive('#/seminars'); document.title = '研究生交互式深度精讲 · PMTK3 实验图谱';
      main.innerHTML = renderSeminarsPage();
      mountSeminarWidgets(main);
      mountMethodLabs(main);
      main.querySelectorAll<HTMLButtonElement>('[data-jump-sem]').forEach(btn => {
        btn.addEventListener('click', () => jumpTo('seminars', btn.dataset.jumpSem!));
      });
    }
    else if (kind === 'roadmap') { current = ''; updateActive('#/roadmap'); renderRoadmapPage(); }
    else if (kind === 'lab') { current = ''; updateActive('#/lab'); renderLabPage(); }
    else if (kind === 'distributions') { current = ''; updateActive('#/distributions'); document.title = '概率分布与共轭关系 · MLAPP'; main.innerHTML = renderDistributionsPage(); mountDistributionsPage(main); }
    else if (kind === 'symbols') { current = ''; updateActive('#/symbols'); document.title = '数学符号与读法指南 · PMTK3 实验图谱'; main.innerHTML = renderSymbolsPage(); mountSymbolsPage(main); }
    else if (kind === 'about') { current = ''; updateActive('#/about'); renderAbout(); }
    else {
      if (kind && kind !== 'chapter') throw new Error('没有找到这个页面。');
      current = kind === 'chapter' ? id : '';
      if (current && current !== 'unmapped' && !chapters.some(chapter => chapter.key === current)) throw new Error('没有找到这个章节。');
      updateActive(current ? chapterUrl(current) : '#/');
      renderCatalog();
    }
  } catch (error) {
    if (token === generation) main.innerHTML = `<div class="empty" role="alert"><h1>页面无法加载</h1><p>${escape(error instanceof Error ? error.message : '读取失败')}</p><a class="button primary" href="#/">返回首页</a></div>`;
  }
  if (token === generation) {
    const target = kind === 'lab' ? `lab-${encoded}` : kind === 'seminars' ? `sem-${encoded}` : kind === 'chapter' && step ? `question-${step}` : '';
    const el = target ? document.getElementById(target) : null;
    main.focus({ preventScroll: true });
    if (el) el.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

async function start() {
  loadProgress();
  const response = await fetch('./catalog.json');
  if (!response.ok) throw new Error(`目录读取失败（HTTP ${response.status}），请刷新重试。`);
  catalog = await response.json();
  if (catalog.schema !== 1 || !Array.isArray(catalog.entries)) throw new Error('目录数据格式不兼容。');
  chapters = [...catalog.chapters, ...Object.keys(bridgeChapters).map(bridgeGuide)].sort((a, b) => Number(a.key) - Number(b.key));
  document.querySelector('#seminar-count')!.textContent = `${graduateSeminars.length}讲`;
  document.querySelector('#total-badge')!.textContent = String(catalog.stats.runnable);
  renderSidebarChapters();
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
const bgCanvas = document.querySelector<HTMLCanvasElement>('#spectral-bg');
const fxBtn = document.querySelector<HTMLButtonElement>('#fx-toggle');
if (bgCanvas) {
  const backdrop = new SpectralTilesBackdrop(bgCanvas);
  const syncBtn = (on: boolean) => {
    if (!fxBtn) return;
    fxBtn.setAttribute('aria-pressed', String(on));
    fxBtn.classList.toggle('is-off', !on);
    fxBtn.textContent = on ? '✦ 动效' : '✧ 静态';
  };
  let enabled = isBackdropEnabled();
  syncBtn(enabled);
  fxBtn?.addEventListener('click', () => {
    enabled = !enabled;
    setBackdropEnabled(enabled);
    syncBtn(enabled);
    if (enabled) backdrop.start();
    else backdrop.stop();
  });
}

void start().catch((error: unknown) => {
  main.innerHTML = `<div class="empty" role="alert"><h1>目录加载失败</h1><p>${escape(error instanceof Error ? error.message : '请稍后重试')}</p><button class="button primary" id="reload">重新加载</button></div>`;
  document.querySelector('#reload')!.addEventListener('click', () => location.reload());
});
