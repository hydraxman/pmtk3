import { bridgeChapters, chapterCurriculum, chapterInteractiveLab, learningStages, learningTracks } from './curriculum';
import type { PublicCatalog } from './types';

interface NodePos {
  key: string;
  x: number;
  y: number;
  w: number;
  h: number;
  stageIndex: number;
  bridge: boolean;
}

// 4px-grid editorial layout (1160 x 636 viewBox): 5 horizontal MLAPP stage lanes,
// all 28 textbook chapters (25 published demo chapters + 3 dashed bridge chapters 9/20/22).
// 1px hairline borders, zero drop shadows, single focal accent.
const VIEW_W = 1160;
const LANE_X = 20;
const LANE_W = 1120;
const LABEL_W = 176;
const LANE_H = 108;
const LANE_GAP = 16;
const TOP_PAD = 20;
const NODE_H = 56;

function computeLayout() {
  const nodes = new Map<string, NodePos>();
  const lanes = learningStages.map((stage, sIdx) => {
    const y = TOP_PAD + sIdx * (LANE_H + LANE_GAP);
    const count = stage.chapters.length;
    const areaX = LANE_X + LABEL_W + 16;
    const areaW = LANE_W - LABEL_W - 32;
    const gap = 12;
    const rawW = Math.floor((areaW - gap * (count - 1)) / count);
    const nodeW = Math.min(180, Math.floor(rawW / 4) * 4);
    const totalW = count * nodeW + (count - 1) * gap;
    const startX = areaX + Math.floor((areaW - totalW) / 8) * 4;
    const nodeY = y + Math.floor((LANE_H - NODE_H) / 8) * 4;

    stage.chapters.forEach((key, i) => {
      nodes.set(key, {
        key,
        x: startX + i * (nodeW + gap),
        y: nodeY,
        w: nodeW,
        h: NODE_H,
        stageIndex: sIdx,
        bridge: key in bridgeChapters,
      });
    });

    return { stage, x: LANE_X, y, w: LANE_W, h: LANE_H };
  });

  const viewH = TOP_PAD + learningStages.length * LANE_H + (learningStages.length - 1) * LANE_GAP + 20;
  return { lanes, nodes, viewH };
}

function edgePath(from: NodePos, to: NodePos): string {
  if (from.stageIndex === to.stageIndex) {
    const y = from.y + from.h / 2;
    if (to.x > from.x) {
      const x1 = from.x + from.w;
      const x2 = to.x;
      if (x2 - x1 <= 20) return `M${x1} ${y} L${x2} ${y}`;
      const arcY = from.y - 12;
      const mx = (x1 + x2) / 2;
      return `M${from.x + from.w / 2} ${from.y} Q${mx} ${arcY - 10} ${to.x + to.w / 2} ${to.y}`;
    }
  }
  const x1 = from.x + from.w / 2;
  const y1 = from.y + from.h;
  const x2 = to.x + to.w / 2;
  const y2 = to.y;
  const dy = y2 - y1;
  const c = Math.max(24, Math.min(84, dy * 0.45));
  return `M${x1} ${y1} C${x1} ${y1 + c}, ${x2} ${y2 - c}, ${x2} ${y2}`;
}

const escape = (v: string | number) => String(v).replace(/[&<>"']/g, ch =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));

function nodeTitle(key: string) {
  return chapterCurriculum[key]?.shortTitle ?? bridgeChapters[key]?.shortTitle ?? `第 ${key} 章`;
}

function nodePrereqs(key: string) {
  return chapterCurriculum[key]?.prereqs ?? bridgeChapters[key]?.prereqs ?? [];
}

export interface RoadmapOptions {
  catalog: PublicCatalog;
  visited: Set<string>;
  completed: Set<string>;
  compact?: boolean;
}

export function renderRoadmapWidget({ catalog, visited, completed, compact = false }: RoadmapOptions): string {
  const { lanes, nodes, viewH } = computeLayout();
  const countMap = new Map(catalog.chapters.map(ch => [ch.key, ch.count]));

  const edges: { from: string; to: string; d: string; sameLane: boolean; bridge: boolean }[] = [];
  for (const [toKey, to] of nodes.entries()) {
    for (const fromKey of nodePrereqs(toKey)) {
      const from = nodes.get(fromKey);
      if (!from) continue;
      edges.push({
        from: fromKey,
        to: toKey,
        d: edgePath(from, to),
        sameLane: from.stageIndex === to.stageIndex,
        bridge: from.bridge || to.bridge,
      });
    }
  }

  const trackButtons = learningTracks.map((track, idx) =>
    `<button type="button" class="track-pill${idx === 0 ? ' active' : ''}" data-track="${track.id}" aria-pressed="${idx === 0}">${escape(track.name)}</button>`
  ).join('');

  const svgLanes = lanes.map(({ stage, x, y, w, h }) => {
    const activeCount = stage.chapters.filter(k => !(k in bridgeChapters)).length;
    return `<g class="rm-lane" data-stage="${stage.id}">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="rm-lane-bg"/>
      <line x1="${x + LABEL_W}" y1="${y + 12}" x2="${x + LABEL_W}" y2="${y + h - 12}" class="rm-lane-div"/>
      <text x="${x + 16}" y="${y + 34}" class="rm-lane-num">STAGE 0${stage.order}</text>
      <text x="${x + 16}" y="${y + 58}" class="rm-lane-title">${escape(stage.title)}</text>
      <text x="${x + 16}" y="${y + 80}" class="rm-lane-sub">${activeCount} 个实验章</text>
    </g>`;
  }).join('');

  const svgEdges = edges.map(edge =>
    `<path class="rm-edge${edge.sameLane ? ' is-intra' : ''}${edge.bridge ? ' is-bridge-edge' : ''}" data-from="${edge.from}" data-to="${edge.to}" d="${edge.d}" marker-end="url(#rm-arrow)"/>`
  ).join('');

  const svgNodes = [...nodes.values()].map(node => {
    const isBridge = node.bridge;
    const title = nodeTitle(node.key);
    const count = countMap.get(node.key) ?? 0;
    const isDone = !isBridge && completed.has(node.key);
    const isSeen = !isBridge && visited.has(node.key);
    const hasLab = !isBridge && node.key in chapterInteractiveLab;
    const stateCls = isBridge ? ' is-bridge' : isDone ? ' is-done' : isSeen ? ' is-seen' : '';
    const chNum = `CH ${String(node.key).padStart(2, '0')}`;
    const rightMeta = isBridge ? '教材衔接' : `${isDone ? '✓ ' : ''}${hasLab ? '⚡ ' : ''}${count}例`;
    const aria = isBridge
      ? `原书第 ${node.key} 章 ${escape(title)}（教材理论衔接，原目录无独立演示）`
      : `第 ${node.key} 章 ${escape(title)}，${count} 个实验${hasLab ? '，含交互调参' : ''}`;
    return `<g class="rm-node${stateCls}" data-key="${node.key}"${isBridge ? ' data-bridge="true"' : ''} tabindex="0" role="${isBridge ? 'button' : 'link'}" aria-label="${aria}">
      <rect x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" rx="8" class="rm-node-box"/>
      <text x="${node.x + 10}" y="${node.y + 21}" class="rm-node-code">${chNum}</text>
      <text x="${node.x + node.w - 10}" y="${node.y + 21}" text-anchor="end" class="rm-node-count">${rightMeta}</text>
      <text x="${node.x + 10}" y="${node.y + 42}" class="rm-node-name">${escape(title)}</text>
    </g>`;
  }).join('');

  const defaultTrack = learningTracks[0];
  return `<section class="roadmap-shell${compact ? ' is-compact' : ''}" aria-label="MLAPP 28 章概率机器学习学习路径图">
    <div class="roadmap-top">
      <div>
        <p class="section-tag">MLAPP 知识体系与学习路径</p>
        <h2>5 个阶段，串起全书 28 章的知识脉络</h2>
      </div>
      <div class="roadmap-top-right">
        ${compact ? '<a class="text-link" href="#/roadmap">查看完整课程大纲与方法对比 →</a>' : `<span class="progress-chip">已学进度 <strong>${completed.size}</strong> / ${catalog.chapters.length} 章</span>`}
      </div>
    </div>
    <div class="track-bar" role="group" aria-label="选择推荐学习路线">
      ${trackButtons}
    </div>
    <div class="track-summary" id="rm-track-summary">
      <p><strong>${escape(defaultTrack.audience)}：</strong>${escape(defaultTrack.goal)}</p>
      <a class="track-start" id="rm-track-start" href="#/chapter/${defaultTrack.chapters[0]}">从第 ${defaultTrack.chapters[0]} 章开始 →</a>
    </div>
    <div class="roadmap-canvas-wrap">
      <svg class="roadmap-svg" viewBox="0 0 ${VIEW_W} ${viewH}" width="${VIEW_W}" height="${viewH}" role="img" aria-label="MLAPP 28章知识依赖图">
        <defs>
          <marker id="rm-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M1 1.2 L7 4 L1 6.8 z" fill="currentColor"/>
          </marker>
        </defs>
        <g class="rm-lanes">${svgLanes}</g>
        <g class="rm-edges">${svgEdges}</g>
        <g class="rm-nodes">${svgNodes}</g>
      </svg>
    </div>
    <div class="roadmap-inspector" id="rm-inspector" aria-live="polite">
      <div class="rm-insp-main">
        <span class="rm-insp-badge">交互提示</span>
        <p>悬停或聚焦任意章节节点，查看<strong>先修依赖、下游延伸与核心问题</strong>；虚线框（第 9、20、22 章）标示原书理论衔接位，带 ⚡ 标记的章节内置可调参交互实验。</p>
      </div>
      <div class="rm-insp-legend">
        <span><i class="lg-dot is-active"></i>当前 / 路线</span>
        <span><i class="lg-dot is-pre"></i>先修</span>
        <span><i class="lg-dot is-next"></i>下游</span>
        <span><i class="lg-dot is-done"></i>已学</span>
        <span><i class="lg-dot is-bridge"></i>教材衔接</span>
      </div>
    </div>
  </section>`;
}

export function renderChapterFlowMini(key: string): string {
  const meta = chapterCurriculum[key];
  if (!meta) return '';
  const prereqs = meta.prereqs;
  const nexts = Object.keys(chapterCurriculum).filter(k => chapterCurriculum[k].prereqs.includes(key));
  const linkChip = (k: string, role: string) =>
    `<a class="flow-chip ${role}" href="#/chapter/${encodeURIComponent(k)}"><span>Ch ${k}</span><strong>${escape(nodeTitle(k))}</strong></a>`;
  return `<div class="chapter-flow" aria-label="章节前后关联">
    <div class="flow-col">
      <span class="flow-label">先修基础</span>
      <div class="flow-items">${prereqs.length ? prereqs.map(k => linkChip(k, 'is-pre')).join('') : '<span class="flow-none">直接入门 · 无硬性前置</span>'}</div>
    </div>
    <span class="flow-arrow" aria-hidden="true">→</span>
    <div class="flow-col is-current">
      <span class="flow-label">当前章节</span>
      <div class="flow-items"><span class="flow-chip is-self"><span>Ch ${key}</span><strong>${escape(meta.shortTitle)}</strong></span></div>
    </div>
    <span class="flow-arrow" aria-hidden="true">→</span>
    <div class="flow-col">
      <span class="flow-label">后续延伸</span>
      <div class="flow-items">${nexts.length ? nexts.slice(0, 4).map(k => linkChip(k, 'is-next')).join('') : '<span class="flow-none">综合应用章节</span>'}</div>
    </div>
  </div>`;
}

export function bindRoadmapEvents(root: HTMLElement, catalog: PublicCatalog) {
  const shell = root.querySelector<HTMLElement>('.roadmap-shell');
  if (!shell) return;

  const trackMap = new Map(learningTracks.map(t => [t.id, t]));
  const guideMap = new Map(catalog.chapters.map(c => [c.key, c]));
  const trackSummary = shell.querySelector<HTMLElement>('#rm-track-summary')!;
  const inspector = shell.querySelector<HTMLElement>('#rm-inspector')!;
  const nodeEls = [...shell.querySelectorAll<SVGGElement>('.rm-node')];
  const edgeEls = [...shell.querySelectorAll<SVGPathElement>('.rm-edge')];

  const allKeys = [...Object.keys(chapterCurriculum), ...Object.keys(bridgeChapters)];
  const downstream = new Map<string, string[]>();
  for (const key of allKeys) {
    for (const pre of nodePrereqs(key)) {
      const list = downstream.get(pre) ?? [];
      list.push(key);
      downstream.set(pre, list);
    }
  }

  let activeTrack = 'all';
  let focusedKey: string | null = null;

  function applyState() {
    const track = trackMap.get(activeTrack) ?? learningTracks[0];
    const trackSet = new Set(track.chapters);
    const filtering = activeTrack !== 'all';

    if (focusedKey) {
      const prereqList = nodePrereqs(focusedKey);
      const nextList = downstream.get(focusedKey) ?? [];
      const prereqSet = new Set(prereqList);
      const nextSet = new Set(nextList);

      for (const el of nodeEls) {
        const k = el.dataset.key!;
        el.classList.toggle('is-focus', k === focusedKey);
        el.classList.toggle('is-prereq', prereqSet.has(k));
        el.classList.toggle('is-next', nextSet.has(k));
        el.classList.toggle('is-in-track', filtering && trackSet.has(k));
        el.classList.toggle('is-dim', k !== focusedKey && !prereqSet.has(k) && !nextSet.has(k));
      }
      for (const edge of edgeEls) {
        const from = edge.dataset.from!, to = edge.dataset.to!;
        const isPreEdge = to === focusedKey;
        const isNextEdge = from === focusedKey;
        edge.classList.toggle('is-hl-pre', isPreEdge);
        edge.classList.toggle('is-hl-next', isNextEdge);
        edge.classList.toggle('is-hl-track', false);
        edge.classList.toggle('is-dim', !isPreEdge && !isNextEdge);
      }

      const prereqText = prereqList.length
        ? prereqList.map(k => `Ch ${k} ${nodeTitle(k)}`).join('、')
        : '零前置，可直接起步';
      const nextText = nextList.length
        ? nextList.map(k => `Ch ${k} ${nodeTitle(k)}`).join('、')
        : '综合应用终点';

      const bridge = bridgeChapters[focusedKey];
      if (bridge) {
        inspector.innerHTML = `<div class="rm-insp-detail">
          <div class="rm-insp-head">
            <span class="rm-insp-badge is-bridge">原书第 ${focusedKey} 章 · ${escape(bridge.shortTitle)}</span>
            <span class="rm-insp-count">教材理论衔接</span>
          </div>
          <p class="rm-insp-why">${escape(bridge.note)}</p>
          <div class="rm-insp-deps">
            <span><strong>先修：</strong>${escape(prereqText)}</span>
            <span><strong>延伸：</strong>${escape(nextText)}</span>
          </div>
        </div>
        <a class="button light sm" href="#/about">查看章节映射说明 →</a>`;
        return;
      }

      const meta = chapterCurriculum[focusedKey];
      const ch = guideMap.get(focusedKey);
      const lab = chapterInteractiveLab[focusedKey];
      if (meta && ch) {
        inspector.innerHTML = `<div class="rm-insp-detail">
          <div class="rm-insp-head">
            <span class="rm-insp-badge">第 ${focusedKey} 章 · ${escape(ch.title)}</span>
            <span class="rm-insp-count">${ch.count} 个实验${lab ? ' · 含交互调参 ⚡' : ''}</span>
          </div>
          <p class="rm-insp-why">${escape(meta.why)}</p>
          <div class="rm-insp-deps">
            <span><strong>先修：</strong>${escape(prereqText)}</span>
            <span><strong>延伸：</strong>${escape(nextText)}</span>
          </div>
        </div>
        <a class="button primary sm" href="#/chapter/${encodeURIComponent(focusedKey)}">进入第 ${focusedKey} 章 →</a>`;
      }
      return;
    }

    for (const el of nodeEls) {
      const k = el.dataset.key!;
      el.classList.remove('is-focus', 'is-prereq', 'is-next');
      el.classList.toggle('is-in-track', filtering && trackSet.has(k));
      el.classList.toggle('is-dim', filtering && !trackSet.has(k));
    }
    for (const edge of edgeEls) {
      const from = edge.dataset.from!, to = edge.dataset.to!;
      const inTrack = filtering && trackSet.has(from) && trackSet.has(to);
      edge.classList.remove('is-hl-pre', 'is-hl-next');
      edge.classList.toggle('is-hl-track', inTrack);
      edge.classList.toggle('is-dim', filtering && !inTrack);
    }

    inspector.innerHTML = `<div class="rm-insp-main">
      <span class="rm-insp-badge">交互提示</span>
      <p>悬停或聚焦任意章节节点，查看<strong>先修依赖、下游延伸与核心问题</strong>；虚线框（第 9、20、22 章）标示原书理论衔接位，带 ⚡ 标记的章节内置可调参交互实验。</p>
    </div>
    <div class="rm-insp-legend">
      <span><i class="lg-dot is-active"></i>当前 / 路线</span>
      <span><i class="lg-dot is-pre"></i>先修</span>
      <span><i class="lg-dot is-next"></i>下游</span>
      <span><i class="lg-dot is-done"></i>已学</span>
      <span><i class="lg-dot is-bridge"></i>教材衔接</span>
    </div>`;
  }

  shell.querySelectorAll<HTMLButtonElement>('.track-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTrack = btn.dataset.track ?? 'all';
      focusedKey = null;
      shell.querySelectorAll<HTMLButtonElement>('.track-pill').forEach(other => {
        const active = other === btn;
        other.classList.toggle('active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      const track = trackMap.get(activeTrack) ?? learningTracks[0];
      trackSummary.innerHTML = `<p><strong>${escape(track.audience)}：</strong>${escape(track.goal)}</p>
        <a class="track-start" id="rm-track-start" href="#/chapter/${encodeURIComponent(track.chapters[0])}">从第 ${track.chapters[0]} 章开始 →</a>`;
      applyState();
    });
  });

  for (const el of nodeEls) {
    const key = el.dataset.key!;
    const isBridge = el.dataset.bridge === 'true';
    el.addEventListener('mouseenter', () => { focusedKey = key; applyState(); });
    el.addEventListener('focus', () => { focusedKey = key; applyState(); });
    el.addEventListener('click', () => {
      if (isBridge) { focusedKey = key; applyState(); }
      else location.hash = `#/chapter/${encodeURIComponent(key)}`;
    });
    el.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (isBridge) { focusedKey = key; applyState(); }
        else location.hash = `#/chapter/${encodeURIComponent(key)}`;
      }
    });
  }

  shell.querySelector('.roadmap-svg')!.addEventListener('mouseleave', () => {
    focusedKey = null;
    applyState();
  });
}
