// Zero-dependency, CSP-safe recursive-descent math parser & step-by-step plotting DSL.
// Never uses eval() or new Function() so strict `script-src 'self'` CSP remains intact.

export type MathFn = (x: number) => number;

export interface DrawOp {
  kind:
    | 'curve'
    | 'point'
    | 'secant'
    | 'tangent'
    | 'deriv'
    | 'area'
    | 'seq'
    | 'vector'
    | 'hist_binom'
    | 'line';
  lineNo: number;
  label?: string;
  style?: 'solid' | 'dashed';
  color?: string;
  fn?: MathFn;
  x?: number;
  y?: number;
  x2?: number;
  y2?: number;
  h?: number;
  a?: number;
  b?: number;
  n?: number;
  p?: number;
  seqValues?: number[];
  limit?: number;
  note?: string;
}

export interface StepSnapshot {
  lineNo: number;
  raw: string;
  note: string;
  vars: Record<string, number>;
  ops: DrawOp[];
}

export interface ExecutionTrace {
  lines: string[];
  steps: StepSnapshot[];
  error?: { lineNo: number; message: string };
}

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  PI: Math.PI,
  e: Math.E,
  E: Math.E,
};

const BUILTINS: Record<string, (...args: number[]) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  exp: Math.exp,
  ln: Math.log,
  log: (x: number, base?: number) => (base === undefined ? Math.log(x) : Math.log(x) / Math.log(base)),
  log10: Math.log10,
  log2: Math.log2,
  sqrt: Math.sqrt,
  abs: Math.abs,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
  min: Math.min,
  max: Math.max,
  pow: Math.pow,
  sign: Math.sign,
  sigmoid: (x: number) => 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, x)))),
};

type TokType = 'num' | 'id' | 'str' | 'op' | 'lp' | 'rp' | 'comma' | 'eof';
interface Token {
  type: TokType;
  val: string;
}

function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === '#' || (ch === '/' && src[i + 1] === '/')) break;
    if (ch === '"' || ch === "'") {
      const q = ch;
      let j = i + 1, s = '';
      while (j < src.length && src[j] !== q) { s += src[j]; j++; }
      if (j >= src.length) throw new Error('字符串缺少闭合引号');
      out.push({ type: 'str', val: s });
      i = j + 1;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let j = i;
      while (j < src.length && /[0-9.]/.test(src[j])) j++;
      const numStr = src.slice(i, j);
      if (Number.isNaN(Number(numStr))) throw new Error(`无效数字: ${numStr}`);
      out.push({ type: 'num', val: numStr });
      i = j;
      continue;
    }
    if (/[A-Za-z_\u0370-\u03ff]/.test(ch)) {
      let j = i;
      while (j < src.length && /[A-Za-z0-9_\u0370-\u03ff]/.test(src[j])) j++;
      out.push({ type: 'id', val: src.slice(i, j) });
      i = j;
      continue;
    }
    if (ch === '*' && src[i + 1] === '*') { out.push({ type: 'op', val: '^' }); i += 2; continue; }
    if ('+-*/^'.includes(ch)) { out.push({ type: 'op', val: ch }); i++; continue; }
    if (ch === '(') { out.push({ type: 'lp', val: '(' }); i++; continue; }
    if (ch === ')') { out.push({ type: 'rp', val: ')' }); i++; continue; }
    if (ch === ',') { out.push({ type: 'comma', val: ',' }); i++; continue; }
    throw new Error(`无法识别的字符: "${ch}"`);
  }
  out.push({ type: 'eof', val: '' });
  return out;
}

type ExprNode =
  | { k: 'num'; v: number }
  | { k: 'var'; name: string }
  | { k: 'unary'; op: '+' | '-'; arg: ExprNode }
  | { k: 'bin'; op: string; l: ExprNode; r: ExprNode }
  | { k: 'call'; name: string; args: ExprNode[] };

function parseExpression(src: string): ExprNode {
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const take = () => toks[p++];

  function parseAdd(): ExprNode {
    let left = parseMul();
    while (peek().type === 'op' && (peek().val === '+' || peek().val === '-')) {
      const op = take().val;
      left = { k: 'bin', op, l: left, r: parseMul() };
    }
    return left;
  }

  function parseMul(): ExprNode {
    let left = parseUnary();
    while (true) {
      if (peek().type === 'op' && (peek().val === '*' || peek().val === '/')) {
        const op = take().val;
        left = { k: 'bin', op, l: left, r: parseUnary() };
      } else if (peek().type === 'id' || peek().type === 'lp') {
        // Support natural math implicit multiplication like 2x or 3(x-1)
        left = { k: 'bin', op: '*', l: left, r: parseUnary() };
      } else {
        break;
      }
    }
    return left;
  }

  function parseUnary(): ExprNode {
    if (peek().type === 'op' && (peek().val === '+' || peek().val === '-')) {
      const op = take().val as '+' | '-';
      return { k: 'unary', op, arg: parseUnary() };
    }
    return parsePow();
  }

  function parsePow(): ExprNode {
    const base = parsePrimary();
    if (peek().type === 'op' && peek().val === '^') {
      take();
      return { k: 'bin', op: '^', l: base, r: parseUnary() };
    }
    return base;
  }

  function parsePrimary(): ExprNode {
    const t = peek();
    if (t.type === 'num') { take(); return { k: 'num', v: Number(t.val) }; }
    if (t.type === 'id') {
      take();
      if (peek().type === 'lp') {
        take();
        const args: ExprNode[] = [];
        if (peek().type !== 'rp') {
          args.push(parseAdd());
          while (peek().type === 'comma') { take(); args.push(parseAdd()); }
        }
        if (peek().type !== 'rp') throw new Error(`函数 ${t.val}(...) 缺少右括号`);
        take();
        return { k: 'call', name: t.val, args };
      }
      return { k: 'var', name: t.val };
    }
    if (t.type === 'lp') {
      take();
      const inner = parseAdd();
      if (peek().type !== 'rp') throw new Error('括号未闭合');
      take();
      return inner;
    }
    throw new Error(`表达式语法错误，靠近 "${t.val || '行尾'}"`);
  }

  const root = parseAdd();
  if (peek().type !== 'eof') throw new Error(`多余的符号: "${peek().val}"`);
  return root;
}

function evalNode(
  node: ExprNode,
  vars: Record<string, number>,
  fns: Record<string, { param: string; body: ExprNode; closure: Record<string, number> }>,
  depth = 0
): number {
  if (depth > 24) throw new Error('表达式嵌套过深');
  switch (node.k) {
    case 'num': return node.v;
    case 'var': {
      if (node.name in vars) return vars[node.name];
      if (node.name in CONSTANTS) return CONSTANTS[node.name];
      throw new Error(`未定义变量 "${node.name}"`);
    }
    case 'unary': {
      const v = evalNode(node.arg, vars, fns, depth + 1);
      return node.op === '-' ? -v : v;
    }
    case 'bin': {
      const l = evalNode(node.l, vars, fns, depth + 1);
      const r = evalNode(node.r, vars, fns, depth + 1);
      if (node.op === '+') return l + r;
      if (node.op === '-') return l - r;
      if (node.op === '*') return l * r;
      if (node.op === '/') return l / r;
      if (node.op === '^') return Math.pow(l, r);
      throw new Error(`未知运算符 ${node.op}`);
    }
    case 'call': {
      const vals = node.args.map(a => evalNode(a, vars, fns, depth + 1));
      if (node.name in BUILTINS) return BUILTINS[node.name](...vals);
      if (node.name in fns) {
        const def = fns[node.name];
        const local = { ...def.closure, ...vars, [def.param]: vals[0] ?? 0 };
        return evalNode(def.body, local, fns, depth + 1);
      }
      throw new Error(`未定义函数 "${node.name}"`);
    }
  }
}

function splitTopLevelArgs(argStr: string): string[] {
  const args: string[] = [];
  let depth = 0, quote = '', cur = '';
  for (let i = 0; i < argStr.length; i++) {
    const ch = argStr[i];
    if (quote) {
      cur += ch;
      if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    else if (ch === ',' && depth === 0) { args.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) args.push(cur.trim());
  return args;
}

function unquote(s: string | undefined): string {
  if (!s) return '';
  const t = s.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) return t.slice(1, -1);
  return t;
}

const PALETTE = ['#1f6b56', '#c2632b', '#2b5b8c', '#77569e', '#b03a5b'];

export function executeMathProgram(code: string): ExecutionTrace {
  const rawLines = code.replace(/\r\n?/g, '\n').split('\n');
  const vars: Record<string, number> = {};
  const fns: Record<string, { param: string; body: ExprNode; closure: Record<string, number> }> = {};
  const ops: DrawOp[] = [];
  const steps: StepSnapshot[] = [];
  let curveIdx = 0;

  const makeCallable = (fnName: string): MathFn => {
    const name = fnName.trim();
    if (name in fns) {
      const def = fns[name];
      const capturedVars = { ...vars };
      const capturedFns = { ...fns };
      return (x: number) => evalNode(def.body, { ...def.closure, ...capturedVars, [def.param]: x }, capturedFns);
    }
    if (name in BUILTINS) return (x: number) => BUILTINS[name](x);
    const expr = parseExpression(name);
    const capturedVars = { ...vars };
    const capturedFns = { ...fns };
    return (x: number) => evalNode(expr, { ...capturedVars, x }, capturedFns);
  };

  for (let idx = 0; idx < rawLines.length; idx++) {
    const lineNo = idx + 1;
    const raw = rawLines[idx];
    const stripped = raw.replace(/(#|\/\/).*$/, '').trim();
    if (!stripped) continue;

    try {
      // 1. Function definition: f(x) = ...
      const fnDef = stripped.match(/^([A-Za-z_]\w*)\s*\(\s*([A-Za-z_]\w*)\s*\)\s*=\s*(.+)$/);
      if (fnDef) {
        const [, fnName, param, rhs] = fnDef;
        const body = parseExpression(rhs);
        fns[fnName] = { param, body, closure: { ...vars } };
        steps.push({
          lineNo, raw,
          note: `定义函数 ${fnName}(${param}) = ${rhs}`,
          vars: { ...vars },
          ops: [...ops],
        });
        continue;
      }

      // 2. Variable assignment: a = ...
      const assign = stripped.match(/^([A-Za-z_\u0370-\u03ff][A-Za-z0-9_\u0370-\u03ff]*)\s*=\s*(.+)$/);
      if (assign) {
        const [, varName, rhs] = assign;
        const val = evalNode(parseExpression(rhs), vars, fns);
        if (!Number.isFinite(val)) throw new Error(`${varName} 计算结果不是有限实数`);
        vars[varName] = val;
        steps.push({
          lineNo, raw,
          note: `变量 ${varName} ← ${Number(val.toPrecision(5))}`,
          vars: { ...vars },
          ops: [...ops],
        });
        continue;
      }

      // 3. Drawing command: cmd(arg1, arg2, ...)
      const cmdMatch = stripped.match(/^([A-Za-z_]\w*)\s*\((.*)\)$/);
      if (!cmdMatch) throw new Error('无法解析该行语句（请使用赋值、函数定义或绘图指令）');
      const [, cmd, argStr] = cmdMatch;
      const args = splitTopLevelArgs(argStr);
      const evalNum = (expr: string) => evalNode(parseExpression(expr), vars, fns);

      if (cmd === 'plot') {
        if (!args[0]) throw new Error('plot() 需要传入函数名或表达式');
        const fn = makeCallable(args[0]);
        const label = unquote(args[1]) || args[0];
        const style = unquote(args[2]) === 'dashed' ? 'dashed' : 'solid';
        const color = style === 'dashed' ? '#7b8981' : PALETTE[curveIdx++ % PALETTE.length];
        ops.push({ kind: 'curve', lineNo, fn, label, style, color });
        steps.push({ lineNo, raw, note: `绘制曲线 ${label}`, vars: { ...vars }, ops: [...ops] });
      } else if (cmd === 'point') {
        const px = evalNum(args[0] ?? '0');
        const py = evalNum(args[1] ?? '0');
        const label = unquote(args[2]) || `(${px.toFixed(2)}, ${py.toFixed(2)})`;
        ops.push({ kind: 'point', lineNo, x: px, y: py, label, color: '#c2632b' });
        steps.push({ lineNo, raw, note: `标出点 ${label} = (${px.toFixed(2)}, ${py.toFixed(2)})`, vars: { ...vars }, ops: [...ops] });
      } else if (cmd === 'line') {
        const x1 = evalNum(args[0] ?? '0'), y1 = evalNum(args[1] ?? '0');
        const x2 = evalNum(args[2] ?? '1'), y2 = evalNum(args[3] ?? '1');
        const label = unquote(args[4]) || '参考线';
        ops.push({ kind: 'line', lineNo, x: x1, y: y1, x2, y2, label, style: 'dashed', color: '#8a9890' });
        steps.push({ lineNo, raw, note: `绘制辅助线 ${label}`, vars: { ...vars }, ops: [...ops] });
      } else if (cmd === 'secant') {
        const fn = makeCallable(args[0]);
        const x0 = evalNum(args[1] ?? '0');
        const h = evalNum(args[2] ?? '1');
        if (Math.abs(h) < 1e-6) throw new Error('割线步长 h 不能为 0');
        const slope = (fn(x0 + h) - fn(x0)) / h;
        vars.slope = slope;
        ops.push({ kind: 'secant', lineNo, fn, x: x0, h, label: `割线斜率 = ${slope.toFixed(3)}`, color: '#c2632b' });
        steps.push({ lineNo, raw, note: `绘制割线（h=${h.toFixed(2)}，斜率 ${slope.toFixed(3)}）`, vars: { ...vars }, ops: [...ops] });
      } else if (cmd === 'tangent') {
        const fn = makeCallable(args[0]);
        const x0 = evalNum(args[1] ?? '0');
        const eps = 1e-4;
        const slope = (fn(x0 + eps) - fn(x0 - eps)) / (2 * eps);
        vars.f_prime = slope;
        ops.push({ kind: 'tangent', lineNo, fn, x: x0, label: `切线 f'(${x0.toFixed(2)}) = ${slope.toFixed(3)}`, color: '#143832' });
        steps.push({ lineNo, raw, note: `绘制 x=${x0.toFixed(2)} 处切线，导数 f'(x₀) = ${slope.toFixed(3)}`, vars: { ...vars }, ops: [...ops] });
      } else if (cmd === 'deriv') {
        const fn = makeCallable(args[0]);
        const label = unquote(args[1]) || `${args[0]}'(x)`;
        const eps = 1e-4;
        const df: MathFn = (x: number) => (fn(x + eps) - fn(x - eps)) / (2 * eps);
        ops.push({ kind: 'deriv', lineNo, fn: df, label, color: '#2b5b8c' });
        steps.push({ lineNo, raw, note: `绘制导函数曲线 ${label}`, vars: { ...vars }, ops: [...ops] });
      } else if (cmd === 'area') {
        const fn = makeCallable(args[0]);
        const a = evalNum(args[1] ?? '0');
        const b = evalNum(args[2] ?? '2');
        const n = Math.max(1, Math.min(80, Math.round(evalNum(args[3] ?? '10'))));
        const dx = (b - a) / n;
        let riemann = 0;
        for (let k = 0; k < n; k++) riemann += fn(a + (k + 0.5) * dx) * dx;
        // High-resolution Simpson reference integral
        const m = 120, dm = (b - a) / m;
        let exact = fn(a) + fn(b);
        for (let k = 1; k < m; k++) exact += (k % 2 === 0 ? 2 : 4) * fn(a + k * dm);
        exact = (exact * dm) / 3;
        vars.riemann = riemann;
        vars.integral = exact;
        ops.push({ kind: 'area', lineNo, fn, a, b, n, label: `n=${n} 矩形和 = ${riemann.toFixed(3)}` });
        steps.push({ lineNo, raw, note: `划分 ${n} 个矩形：黎曼和 ${riemann.toFixed(3)}（参考积分 ${exact.toFixed(3)}）`, vars: { ...vars }, ops: [...ops] });
      } else if (cmd === 'vector') {
        const vx = evalNum(args[0] ?? '1');
        const vy = evalNum(args[1] ?? '1');
        const label = unquote(args[2]) || 'v';
        const ox = args[3] ? evalNum(args[3]) : 0;
        const oy = args[4] ? evalNum(args[4]) : 0;
        const color = PALETTE[curveIdx++ % PALETTE.length];
        ops.push({ kind: 'vector', lineNo, x: ox, y: oy, x2: ox + vx, y2: oy + vy, label, color });
        steps.push({ lineNo, raw, note: `画出向量 ${label} = (${vx.toFixed(2)}, ${vy.toFixed(2)})，模长 ${Math.hypot(vx, vy).toFixed(2)}`, vars: { ...vars }, ops: [...ops] });
      } else if (cmd === 'seq') {
        const fn = makeCallable(args[0]);
        const n = Math.max(2, Math.min(40, Math.round(evalNum(args[1] ?? '12'))));
        const limit = args[2] ? evalNum(args[2]) : undefined;
        const vals: number[] = [];
        for (let k = 1; k <= n; k++) vals.push(fn(k));
        vars.a_last = vals[vals.length - 1];
        vars.S_n = vals.reduce((acc, v) => acc + v, 0);
        ops.push({ kind: 'seq', lineNo, seqValues: vals, limit, label: `前 ${n} 项数列` });
        steps.push({ lineNo, raw, note: `计算数列前 ${n} 项：末项 a_${n} = ${vars.a_last.toFixed(4)}，前 n 项和 S_${n} = ${vars.S_n.toFixed(3)}`, vars: { ...vars }, ops: [...ops] });
      } else if (cmd === 'hist_binom') {
        const n = Math.max(2, Math.min(60, Math.round(evalNum(args[0] ?? '16'))));
        const p = Math.max(0.05, Math.min(0.95, evalNum(args[1] ?? '0.5')));
        vars.mean = n * p;
        vars.std = Math.sqrt(n * p * (1 - p));
        ops.push({ kind: 'hist_binom', lineNo, n, p, label: `B(${n}, ${p.toFixed(2)})` });
        steps.push({ lineNo, raw, note: `绘制二项分布 B(${n}, ${p.toFixed(2)}) 及正态逼近（期望 ${vars.mean.toFixed(2)}，标准差 ${vars.std.toFixed(2)}）`, vars: { ...vars }, ops: [...ops] });
      } else {
        throw new Error(`未知绘图指令 "${cmd}()"`);
      }
    } catch (err) {
      return { lines: rawLines, steps, error: { lineNo, message: err instanceof Error ? err.message : '解析失败' } };
    }
  }

  return { lines: rawLines, steps };
}

export interface BoardConfig {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  targetFn?: MathFn;
  targetLabel?: string;
  targetPoints?: [number, number][];
}

function logFact(n: number): number {
  let s = 0;
  for (let i = 2; i <= n; i++) s += Math.log(i);
  return s;
}

export function renderMathBoardSvg(ops: DrawOp[], cfg: BoardConfig): string {
  const W = 640, H = 360, L = 48, R = 616, T = 30, B = 320;
  const sx = (v: number) => L + ((v - cfg.xMin) / (cfg.xMax - cfg.xMin)) * (R - L);
  const sy = (v: number) => B - ((v - cfg.yMin) / (cfg.yMax - cfg.yMin)) * (B - T);

  // Subtle coordinate grid
  const xStep = (cfg.xMax - cfg.xMin) <= 10 ? 1 : (cfg.xMax - cfg.xMin) <= 24 ? 2 : 5;
  const yStep = (cfg.yMax - cfg.yMin) <= 10 ? 1 : (cfg.yMax - cfg.yMin) <= 24 ? 2 : 5;
  const grid: string[] = [];
  for (let xv = Math.ceil(cfg.xMin / xStep) * xStep; xv <= cfg.xMax + 1e-9; xv += xStep) {
    const gx = sx(xv);
    const isAxis = Math.abs(xv) < 1e-6;
    grid.push(`<line x1="${gx.toFixed(1)}" y1="${T}" x2="${gx.toFixed(1)}" y2="${B}" stroke="${isAxis ? '#8c9990' : '#eaede6'}" stroke-width="${isAxis ? 1.4 : 1}"/>`);
    if (Math.round(xv * 10) % 10 === 0) {
      grid.push(`<text x="${gx.toFixed(1)}" y="${B + 16}" text-anchor="middle" class="ilab-tick">${Math.round(xv)}</text>`);
    }
  }
  for (let yv = Math.ceil(cfg.yMin / yStep) * yStep; yv <= cfg.yMax + 1e-9; yv += yStep) {
    const gy = sy(yv);
    const isAxis = Math.abs(yv) < 1e-6;
    grid.push(`<line x1="${L}" y1="${gy.toFixed(1)}" x2="${R}" y2="${gy.toFixed(1)}" stroke="${isAxis ? '#8c9990' : '#eaede6'}" stroke-width="${isAxis ? 1.4 : 1}"/>`);
    grid.push(`<text x="${L - 8}" y="${(gy + 4).toFixed(1)}" text-anchor="end" class="ilab-tick">${Number(yv.toFixed(2))}</text>`);
  }

  const sampleCurve = (fn: MathFn, color: string, dash: boolean, sw: number) => {
    const segs: string[] = [];
    let cur: string[] = [];
    const N = 220;
    for (let i = 0; i <= N; i++) {
      const xv = cfg.xMin + ((cfg.xMax - cfg.xMin) * i) / N;
      const yv = fn(xv);
      if (!Number.isFinite(yv) || yv < cfg.yMin - (cfg.yMax - cfg.yMin) * 2 || yv > cfg.yMax + (cfg.yMax - cfg.yMin) * 2) {
        if (cur.length > 1) segs.push(`<polyline points="${cur.join(' ')}" fill="none" stroke="${color}" stroke-width="${sw}"${dash ? ' stroke-dasharray="6 4"' : ''} clip-path="url(#dsl-clip)"/>`);
        cur = [];
      } else {
        cur.push(`${sx(xv).toFixed(1)},${sy(yv).toFixed(1)}`);
      }
    }
    if (cur.length > 1) segs.push(`<polyline points="${cur.join(' ')}" fill="none" stroke="${color}" stroke-width="${sw}"${dash ? ' stroke-dasharray="6 4"' : ''} clip-path="url(#dsl-clip)"/>`);
    return segs.join('');
  };

  const layers: string[] = [];
  const legendItems: { color: string; text: string }[] = [];

  // Optional challenge target overlay
  if (cfg.targetFn) {
    layers.push(sampleCurve(cfg.targetFn, '#c2632b', true, 2.2));
    legendItems.push({ color: '#c2632b', text: cfg.targetLabel ?? '目标虚线' });
  }
  if (cfg.targetPoints) {
    for (const [tx, ty] of cfg.targetPoints) {
      layers.push(`<circle cx="${sx(tx).toFixed(1)}" cy="${sy(ty).toFixed(1)}" r="7" fill="none" stroke="#c2632b" stroke-width="2" stroke-dasharray="3 2" clip-path="url(#dsl-clip)"/>`);
    }
  }

  for (const op of ops) {
    if (op.kind === 'curve' && op.fn) {
      layers.push(sampleCurve(op.fn, op.color ?? '#1f6b56', op.style === 'dashed', op.style === 'dashed' ? 1.8 : 2.6));
      if (op.label) legendItems.push({ color: op.color ?? '#1f6b56', text: op.label });
    } else if (op.kind === 'deriv' && op.fn) {
      layers.push(sampleCurve(op.fn, op.color ?? '#2b5b8c', true, 2.2));
      if (op.label) legendItems.push({ color: op.color ?? '#2b5b8c', text: op.label });
    } else if (op.kind === 'line' && op.x !== undefined && op.y !== undefined && op.x2 !== undefined && op.y2 !== undefined) {
      layers.push(`<line x1="${sx(op.x).toFixed(1)}" y1="${sy(op.y).toFixed(1)}" x2="${sx(op.x2).toFixed(1)}" y2="${sy(op.y2).toFixed(1)}" stroke="${op.color ?? '#8a9890'}" stroke-width="1.5" stroke-dasharray="5 4" clip-path="url(#dsl-clip)"/>`);
      if (op.label) legendItems.push({ color: op.color ?? '#8a9890', text: op.label });
    } else if (op.kind === 'area' && op.fn && op.a !== undefined && op.b !== undefined && op.n !== undefined) {
      const dx = (op.b - op.a) / op.n;
      const y0 = sy(0);
      for (let k = 0; k < op.n; k++) {
        const xl = op.a + k * dx, xr = xl + dx;
        const ym = op.fn(xl + dx / 2);
        if (!Number.isFinite(ym)) continue;
        const top = Math.min(y0, sy(ym)), h = Math.abs(sy(ym) - y0);
        layers.push(`<rect x="${sx(xl).toFixed(1)}" y="${top.toFixed(1)}" width="${Math.max(1, sx(xr) - sx(xl) - 0.8).toFixed(1)}" height="${h.toFixed(1)}" fill="rgba(31,107,86,0.2)" stroke="#1f6b56" stroke-width="0.9" clip-path="url(#dsl-clip)"/>`);
      }
      if (op.label) legendItems.push({ color: '#1f6b56', text: op.label });
    } else if (op.kind === 'secant' && op.fn && op.x !== undefined && op.h !== undefined) {
      const x1 = op.x, y1 = op.fn(x1), x2 = x1 + op.h, y2 = op.fn(x2);
      const slope = (y2 - y1) / op.h;
      const ya = y1 + slope * (cfg.xMin - x1), yb = y1 + slope * (cfg.xMax - x1);
      layers.push(
        `<line x1="${sx(cfg.xMin).toFixed(1)}" y1="${sy(ya).toFixed(1)}" x2="${sx(cfg.xMax).toFixed(1)}" y2="${sy(yb).toFixed(1)}" stroke="#c2632b" stroke-width="2" stroke-dasharray="6 3" clip-path="url(#dsl-clip)"/>`,
        `<circle cx="${sx(x1).toFixed(1)}" cy="${sy(y1).toFixed(1)}" r="4.8" fill="#c2632b" stroke="#fff" stroke-width="1.4"/>`,
        `<circle cx="${sx(x2).toFixed(1)}" cy="${sy(y2).toFixed(1)}" r="4.8" fill="#c2632b" stroke="#fff" stroke-width="1.4"/>`
      );
      if (op.label) legendItems.push({ color: '#c2632b', text: op.label });
    } else if (op.kind === 'tangent' && op.fn && op.x !== undefined) {
      const x1 = op.x, y1 = op.fn(x1), eps = 1e-4;
      const slope = (op.fn(x1 + eps) - op.fn(x1 - eps)) / (2 * eps);
      const ya = y1 + slope * (cfg.xMin - x1), yb = y1 + slope * (cfg.xMax - x1);
      layers.push(
        `<line x1="${sx(cfg.xMin).toFixed(1)}" y1="${sy(ya).toFixed(1)}" x2="${sx(cfg.xMax).toFixed(1)}" y2="${sy(yb).toFixed(1)}" stroke="#143832" stroke-width="2.4" clip-path="url(#dsl-clip)"/>`,
        `<circle cx="${sx(x1).toFixed(1)}" cy="${sy(y1).toFixed(1)}" r="5.2" fill="#143832" stroke="#fff" stroke-width="1.5"/>`
      );
      if (op.label) legendItems.push({ color: '#143832', text: op.label });
    } else if (op.kind === 'point' && op.x !== undefined && op.y !== undefined) {
      const px = sx(op.x), py = sy(op.y);
      layers.push(
        `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" fill="${op.color ?? '#c2632b'}" stroke="#fff" stroke-width="1.5"/>`,
        `<text x="${(px + 8).toFixed(1)}" y="${(py - 8).toFixed(1)}" font-size="12" font-weight="600" fill="#182620">${op.label ?? ''}</text>`
      );
    } else if (op.kind === 'vector' && op.x !== undefined && op.y !== undefined && op.x2 !== undefined && op.y2 !== undefined) {
      const col = op.color ?? '#1f6b56';
      const x1 = sx(op.x), y1 = sy(op.y), x2 = sx(op.x2), y2 = sy(op.y2);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      layers.push(
        `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="2.6" marker-end="url(#vec-arr)" clip-path="url(#dsl-clip)"/>`,
        `<text x="${(mx + 8).toFixed(1)}" y="${(my - 6).toFixed(1)}" font-size="12.5" font-weight="600" fill="${col}">${op.label ?? ''}</text>`
      );
      if (op.label) legendItems.push({ color: col, text: op.label });
    } else if (op.kind === 'seq' && op.seqValues) {
      const y0 = sy(0);
      if (op.limit !== undefined) {
        layers.push(`<line x1="${L}" y1="${sy(op.limit).toFixed(1)}" x2="${R}" y2="${sy(op.limit).toFixed(1)}" stroke="#c2632b" stroke-width="1.6" stroke-dasharray="5 4"/>`);
        legendItems.push({ color: '#c2632b', text: `极限 L = ${op.limit}` });
      }
      op.seqValues.forEach((v, i) => {
        const px = sx(i + 1), py = sy(v);
        layers.push(
          `<line x1="${px.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="#a8beb0" stroke-width="1.6" clip-path="url(#dsl-clip)"/>`,
          `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.2" fill="#1f6b56" stroke="#fff" stroke-width="1.2" clip-path="url(#dsl-clip)"/>`
        );
      });
      legendItems.push({ color: '#1f6b56', text: op.label ?? '数列项 aₙ' });
    } else if (op.kind === 'hist_binom' && op.n !== undefined && op.p !== undefined) {
      const n = op.n, p = op.p;
      const mean = n * p, sd = Math.sqrt(n * p * (1 - p));
      const logN = logFact(n);
      const y0 = sy(0);
      const barW = Math.max(4, ((R - L) / (cfg.xMax - cfg.xMin)) * 0.72);
      for (let k = 0; k <= n; k++) {
        const prob = Math.exp(logN - logFact(k) - logFact(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
        const px = sx(k), py = sy(prob);
        layers.push(`<rect x="${(px - barW / 2).toFixed(1)}" y="${py.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(0, y0 - py).toFixed(1)}" rx="2" fill="rgba(31,107,86,0.28)" stroke="#1f6b56" stroke-width="1" clip-path="url(#dsl-clip)"/>`);
      }
      const normPdf: MathFn = (x: number) => Math.exp(-0.5 * ((x - mean) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
      layers.push(sampleCurve(normPdf, '#c2632b', false, 2.4));
      legendItems.push({ color: '#1f6b56', text: `二项分布 B(${n}, ${p.toFixed(2)})` });
      legendItems.push({ color: '#c2632b', text: `正态逼近 N(${mean.toFixed(1)}, ${sd.toFixed(2)}²)` });
    }
  }

  const legend = legendItems.slice(0, 4).map((item, i) =>
    `<tspan x="${L + i * 145}" y="18" fill="${item.color}">● ${item.text.slice(0, 18)}</tspan>`
  ).join('');

  return `<svg class="ilab-svg dsl-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="交互函数坐标系">
    <defs>
      <clipPath id="dsl-clip"><rect x="${L}" y="${T}" width="${R - L}" height="${B - T}"/></clipPath>
      <marker id="vec-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1 1.5 L9 5 L1 8.5 z" fill="#182620"/>
      </marker>
    </defs>
    <rect x="${L}" y="${T}" width="${R - L}" height="${B - T}" fill="#ffffff" stroke="#d5dcd2"/>
    <g pointer-events="none">${grid.join('')}${layers.join('')}</g>
    <text class="ilab-legend">${legend}</text>
    <g class="dsl-hover" pointer-events="none"></g>
    <rect x="${L}" y="${T}" width="${R - L}" height="${B - T}" fill="transparent" class="dsl-hit" style="cursor:crosshair"/>
  </svg>`;
}
