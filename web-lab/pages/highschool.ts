import { executeMathProgram, renderMathBoardSvg, type BoardConfig, type DrawOp, type ExecutionTrace, type MathFn } from './math-dsl';

export interface HsParamSlider {
  varName: string;
  label: string;
  min: number;
  max: number;
  step: number;
}

export interface HsChallenge {
  prompt: string;
  hint: string;
  targetFn?: MathFn;
  targetLabel?: string;
  targetPoints?: [number, number][];
  check: (trace: ExecutionTrace) => { passed: boolean; feedback: string };
}

export interface HsLesson {
  id: string;
  number: string;
  title: string;
  gradeTag: string;
  summary: string;
  intuition: string;
  formulaHtml: string;
  bridgeChapter: string;
  bridgeNote: string;
  board: Omit<BoardConfig, 'targetFn' | 'targetLabel' | 'targetPoints'>;
  sliders: HsParamSlider[];
  code: string;
  challenge: HsChallenge;
}

export const hsLessons: HsLesson[] = [
  {
    id: 'quadratic',
    number: '01',
    title: '函数图像与二次抛物线',
    gradeTag: '高一 · 函数',
    summary: '把二次函数写成顶点式 f(x) = a(x − h)² + k，就能一眼看清开口方向、宽窄和平移规律，不再死记硬背。',
    intuition: '参数 a 控制开口方向与胖瘦，h 控制左右平移，k 控制上下平移；顶点永远稳稳落在 (h, k)。',
    formulaHtml: '<span class="m-fn">f</span>(<var>x</var>) = <var>a</var>(<var>x</var> &minus; <var>h</var>)<sup>2</sup> + <var>k</var>',
    bridgeChapter: '7',
    bridgeNote: '最小二乘法的误差曲面本质就是一个多维二次抛物面，找最小值就是找顶点。',
    board: { xMin: -5, xMax: 5, yMin: -4, yMax: 6 },
    sliders: [
      { varName: 'a', label: '开口系数 a', min: -2, max: 2, step: 0.1 },
      { varName: 'h', label: '横向顶点 h', min: -3, max: 3, step: 0.2 },
      { varName: 'k', label: '纵向顶点 k', min: -3, max: 4, step: 0.2 },
    ],
    code: `# 1. 设定二次函数参数
a = 0.8
h = 1.0
k = -1.5
# 2. 先画标准基准抛物线 y = x^2
base(x) = x^2
plot(base, "基准 x²", "dashed")
# 3. 定义并绘制平移缩放后的抛物线
f(x) = a * (x - h)^2 + k
plot(f, "当前 f(x)")
# 4. 标出顶点与对称轴
point(h, k, "顶点(h,k)")
line(h, -4, h, 6, "对称轴 x=h")`,
    challenge: {
      prompt: '调整代码或滑块中的 a、h、k，让你的抛物线穿过橙色虚线目标（开口向下、顶点在 (-1, 3)）。',
      hint: '提示：开口向下说明 a < 0，顶点在 (-1, 3) 对应 h = -1, k = 3，试试 a = -0.5。',
      targetFn: x => -0.5 * (x + 1) ** 2 + 3,
      targetLabel: '目标抛物线',
      targetPoints: [[-1, 3], [1, 1], [-3, 1]],
      check: trace => {
        const last = trace.steps.at(-1);
        const curve = last?.ops.find(op => op.kind === 'curve' && op.style !== 'dashed' && op.fn);
        if (!curve?.fn) return { passed: false, feedback: '请先执行包含 plot(f) 的代码。' };
        const pts: [number, number][] = [[-1, 3], [1, 1], [-3, 1]];
        const err = pts.reduce((s, [x, y]) => s + Math.abs(curve.fn!(x) - y), 0) / pts.length;
        return err < 0.18
          ? { passed: true, feedback: `完全命中！平均误差仅 ${err.toFixed(3)}，已掌握二次函数顶点式变换。` }
          : { passed: false, feedback: `当前与 3 个靶心平均纵向误差为 ${err.toFixed(2)}（需 < 0.18）。` };
      },
    },
  },
  {
    id: 'explog',
    number: '02',
    title: '指数爆炸与对数压缩',
    gradeTag: '高一 · 指对函数',
    summary: '指数函数 y = aˣ 增长极快，对数函数 y = logₐ(x) 则是它的反函数——两者关于直线 y = x 完全镜像对称。',
    intuition: '在机器学习里，把一堆很小概率的连乘取 ln，既能防止数值下溢，又把乘法变成加法。',
    formulaHtml: '<var>y</var> = <var>a</var><sup><var>x</var></sup> &nbsp;&harr;&nbsp; <var>x</var> = <span class="m-fn">log</span><sub><var>a</var></sub>(<var>y</var>)',
    bridgeChapter: '2',
    bridgeNote: '信息熵 −p log p、对数似然与 Softmax 指数归一化全部建立在指对函数性质之上。',
    board: { xMin: -4, xMax: 6, yMin: -4, yMax: 6 },
    sliders: [
      { varName: 'a', label: '底数 a', min: 1.2, max: 3.5, step: 0.1 },
      { varName: 'x0', label: '观察点 x₀', min: -1, max: 2.0, step: 0.1 },
    ],
    code: `# 1. 设置底数 a 与观察点 x0
a = 2.0
x0 = 1.5
# 2. 画出镜像对称轴 y = x
diag(x) = x
plot(diag, "对称轴 y=x", "dashed")
# 3. 画出指数函数与它的反函数对数
f(x) = a^x
g(x) = log(x, a)
plot(f, "指数 a^x")
plot(g, "对数 log_a(x)")
# 4. 对比互为反函数的一对对称点
y0 = f(x0)
point(x0, y0, "P(x0, a^x0)")
point(y0, x0, "P'(a^x0, x0)")`,
    challenge: {
      prompt: '将底数 a 调整为自然常数附近（≈ 2.7），并找到让 eˣ 恰好经过 (1, e) 附近的参数组合。',
      hint: '把底数 a 调到 2.7（自然常数 e ≈ 2.718），并把观察点 x0 调到 1.0。',
      targetPoints: [[1, Math.E], [Math.E, 1]],
      check: trace => {
        const v = trace.steps.at(-1)?.vars ?? {};
        const okA = Math.abs((v.a ?? 0) - Math.E) < 0.12;
        const okX = Math.abs((v.x0 ?? 0) - 1) < 0.12;
        return okA && okX
          ? { passed: true, feedback: `命中！自然指数 eˣ 在 x=1 处取 e≈2.72，与对数点 (e, 1) 关于 y=x 严格对称。` }
          : { passed: false, feedback: `当前 a=${(v.a ?? 0).toFixed(2)}, x0=${(v.x0 ?? 0).toFixed(2)}（目标：a≈2.7, x0=1.0）。` };
      },
    },
  },
  {
    id: 'trig',
    number: '03',
    title: '三角函数与正弦波形变换',
    gradeTag: '高一 · 三角函数',
    summary: '任何周期波动都可以用 A·sin(ωx + φ) + k 描述：振幅 A 管高低，角频率 ω 管疏密，初相 φ 管左右错位。',
    intuition: '周期 T = 2π / ω：ω 变成 2 倍，波形在横轴上被压缩成原来一半宽，单位区间内多震荡一倍。',
    formulaHtml: '<span class="m-fn">f</span>(<var>x</var>) = <var>A</var><span class="m-fn">sin</span>(<var>&omega;x</var> + <var>&phi;</var>) + <var>k</var><span class="m-sep">,</span><var>T</var> = <span class="m-frac sm"><span class="m-num">2<var>&pi;</var></span><span class="m-den"><var>&omega;</var></span></span>',
    bridgeChapter: '14',
    bridgeNote: '周期核函数与傅里叶特征分解把复杂信号拆解成不同频率 ω 的正余弦叠加。',
    board: { xMin: -6.5, xMax: 6.5, yMin: -3.5, yMax: 3.5 },
    sliders: [
      { varName: 'A', label: '振幅 A', min: 0.4, max: 2.8, step: 0.1 },
      { varName: 'w', label: '角频率 ω', min: 0.5, max: 3.0, step: 0.1 },
      { varName: 'phi', label: '初相 φ', min: -3.1, max: 3.1, step: 0.1 },
      { varName: 'k', label: '上下偏移 k', min: -1.5, max: 1.5, step: 0.1 },
    ],
    code: `# 1. 设定波形参数
A = 1.6
w = 1.5
phi = 0.6
k = 0.0
T = 2 * pi / w
# 2. 先画出标准 sin(x) 作为参照
ref(x) = sin(x)
plot(ref, "基准 sin(x)", "dashed")
# 3. 画出变换后的正弦波
f(x) = A * sin(w * x + phi) + k
plot(f, "A·sin(ωx+φ)+k")
# 4. 标出第一个波峰位置
x_peak = (pi / 2 - phi) / w
point(x_peak, A + k, "波峰")`,
    challenge: {
      prompt: '调整 A、w、phi、k，让你的曲线贴合橙色虚线目标波（双倍振幅、双倍频率、向下平移 0.5）。',
      hint: '提示：目标函数是 2·sin(2x) − 0.5，即 A = 2, w = 2, phi = 0, k = -0.5。',
      targetFn: x => 2 * Math.sin(2 * x) - 0.5,
      targetLabel: '目标 2sin(2x)-0.5',
      check: trace => {
        const last = trace.steps.at(-1);
        const curve = last?.ops.find(op => op.kind === 'curve' && op.style !== 'dashed' && op.fn);
        if (!curve?.fn) return { passed: false, feedback: '请运行 plot(f)。' };
        let err = 0;
        for (let i = -10; i <= 10; i++) {
          const x = i * 0.4;
          err += Math.abs(curve.fn(x) - (2 * Math.sin(2 * x) - 0.5));
        }
        err /= 21;
        return err < 0.15
          ? { passed: true, feedback: `波形精准贴合（平均误差 ${err.toFixed(3)}）！` }
          : { passed: false, feedback: `当前波形与目标平均偏差 ${err.toFixed(2)}（需 < 0.15）。` };
      },
    },
  },
  {
    id: 'derivative',
    number: '04',
    title: '导数：从割线一步步逼近切线',
    gradeTag: '高二 · 导数',
    summary: '不要把导数只当成背公式：先连起 (x₀, f(x₀)) 与 (x₀+h, f(x₀+h)) 得到割线，再一步步把步长 h 缩到 0，割线旋转停下的瞬间就是切线。',
    intuition: '单步执行下面的代码，亲眼看割线斜率如何收敛到精确导数 f\'(x₀)，以及整条导函数曲线如何对应原函数的升降。',
    formulaHtml: '<span class="m-fn">f</span>&prime;(<var>x</var><sub>0</sub>) = <span class="m-fn">lim</span><sub><var>h</var>&rarr;0</sub> <span class="m-frac sm"><span class="m-num"><span class="m-fn">f</span>(<var>x</var><sub>0</sub>+<var>h</var>) &minus; <span class="m-fn">f</span>(<var>x</var><sub>0</sub>)</span><span class="m-den"><var>h</var></span></span>',
    bridgeChapter: '8',
    bridgeNote: '机器学习的梯度下降（θ ← θ − α∇L）与反向传播，每一步都是在沿导数反方向往谷底走。',
    board: { xMin: -3.5, xMax: 4.5, yMin: -3.5, yMax: 5.5 },
    sliders: [
      { varName: 'x0', label: '切点位置 x₀', min: -2.0, max: 2.5, step: 0.1 },
      { varName: 'h', label: '割线步长 h', min: 0.05, max: 2.0, step: 0.05 },
    ],
    code: `# 1. 定义三次函数 f(x)
f(x) = 0.25 * x^3 - x + 1
plot(f, "原函数 f(x)")
# 2. 选定观察点 x0 与割线间距 h
x0 = 1.0
h = 1.4
# 3. 画出割线（平均变化率）
secant(f, x0, h)
# 4. 画出 x0 处精确切线（瞬时变化率）
tangent(f, x0)
# 5. 叠加整条导函数曲线 f'(x)
deriv(f, "导函数 f'(x)")`,
    challenge: {
      prompt: '把 x0 移动到函数 f(x) = 0.25x³ − x + 1 的右侧极小值点（切线变成水平线，f\'(x₀) ≈ 0），并将割线步长 h 缩到 0.2 以内。',
      hint: '求导 f\'(x) = 0.75x² − 1 = 0 ⇒ 右侧极值点 x₀ = √(4/3) ≈ 1.15，且 h ≤ 0.2。',
      targetPoints: [[Math.sqrt(4 / 3), 0.25 * (4 / 3) * Math.sqrt(4 / 3) - Math.sqrt(4 / 3) + 1]],
      check: trace => {
        const v = trace.steps.at(-1)?.vars ?? {};
        const fp = Math.abs(v.f_prime ?? 99);
        const hOk = Math.abs(v.h ?? 99) <= 0.22;
        const rightSide = (v.x0 ?? 0) > 0;
        return rightSide && fp < 0.12 && hOk
          ? { passed: true, feedback: `极值定位成功！在 x₀≈${(v.x0 ?? 0).toFixed(2)} 处导数 f'(x₀)=${(v.f_prime ?? 0).toFixed(3)}≈0，切线水平。` }
          : { passed: false, feedback: `当前 x₀=${(v.x0 ?? 0).toFixed(2)}，导数 f'(x₀)=${(v.f_prime ?? 0).toFixed(3)}，h=${(v.h ?? 0).toFixed(2)}（需右侧极值 f'≈0 且 h≤0.2）。` };
      },
    },
  },
  {
    id: 'integral',
    number: '05',
    title: '定积分：用细矩形切出曲边面积',
    gradeTag: '高二 · 定积分',
    summary: '曲边梯形没有初等面积公式，办法是把区间 [a, b] 切成 n 条细竖条矩形再相加；当 n 越来越大，锯齿消失，矩形和收敛到精确积分。',
    intuition: '拖动分割数 n 从 4 增加到 40，观察右侧变量表里的 riemann（矩形和）如何一点点贴近 integral（精确积分）。',
    formulaHtml: '<span class="m-op">&int;<sub><var>a</var></sub><sup><var>b</var></sup></span> <span class="m-fn">f</span>(<var>x</var>) d<var>x</var> = <span class="m-fn">lim</span><sub><var>n</var>&rarr;&infin;</sub> <span class="m-op sm">&sum;<sub><var>k</var>=1</sub><sup><var>n</var></sup></span> <span class="m-fn">f</span>(<var>x</var><sub><var>k</var></sub>)&Delta;<var>x</var>',
    bridgeChapter: '5',
    bridgeNote: '连续概率密度曲线下的面积就是事件概率；贝叶斯后验预测 p(y*|D) = ∫ p(y*|θ)p(θ|D)dθ 本质就是积分加权。',
    board: { xMin: -1, xMax: 4.5, yMin: -0.6, yMax: 3.6 },
    sliders: [
      { varName: 'a', label: '左端点 a', min: 0, max: 1.5, step: 0.1 },
      { varName: 'b', label: '右端点 b', min: 1.8, max: 3.8, step: 0.1 },
      { varName: 'n', label: '矩形数量 n', min: 2, max: 48, step: 1 },
    ],
    code: `# 1. 定义被积函数（正半轴钟形曲线）
f(x) = 2.4 * exp(-0.45 * (x - 1.8)^2) + 0.3
plot(f, "曲线 f(x)")
# 2. 设置积分区间 [a, b] 与切分份数 n
a = 0.4
b = 3.2
n = 6
# 3. 画出 n 个中点黎曼矩形并计算面积
area(f, a, b, n)`,
    challenge: {
      prompt: '把区间设为 [0.5, 3.5]，增加矩形数 n 直到黎曼和与精确积分的误差小于 0.003。',
      hint: '设置 a = 0.5, b = 3.5，逐步增大 n（20 以上误差会急剧缩小）。',
      check: trace => {
        const v = trace.steps.at(-1)?.vars ?? {};
        const boundsOk = Math.abs((v.a ?? 0) - 0.5) < 0.06 && Math.abs((v.b ?? 0) - 3.5) < 0.06;
        const diff = Math.abs((v.riemann ?? 0) - (v.integral ?? 99));
        return boundsOk && diff < 0.003 && (v.n ?? 0) >= 16
          ? { passed: true, feedback: `高精度收敛！n=${v.n} 时黎曼和 ${(v.riemann ?? 0).toFixed(4)} 与积分误差仅 ${diff.toFixed(5)}。` }
          : { passed: false, feedback: `当前 [a,b]=[${(v.a ?? 0).toFixed(1)}, ${(v.b ?? 0).toFixed(1)}]，n=${v.n ?? 0}，误差 ${diff.toFixed(4)}（需 [0.5, 3.5] 且误差 < 0.003）。` };
      },
    },
  },
  {
    id: 'vector',
    number: '06',
    title: '平面向量、加法与点积投影',
    gradeTag: '高一 · 平面向量',
    summary: '向量既有长度又有方向。平行四边形法则直观展示向量相加，而点积 a·b = |a||b|cosθ 精确刻画两个方向的相似程度。',
    intuition: '点积大于 0 说明夹角为锐角（同向），等于 0 说明严格垂直（正交），小于 0 说明夹角为钝角（反向）。',
    formulaHtml: '<var>a</var> &middot; <var>b</var> = <var>a</var><sub>1</sub><var>b</var><sub>1</sub> + <var>a</var><sub>2</sub><var>b</var><sub>2</sub> = |<var>a</var>||<var>b</var>|<span class="m-fn">cos</span><var>&theta;</var>',
    bridgeChapter: '12',
    bridgeNote: '机器学习把每个样本看作高维向量，PCA 正交投影与余弦相似度全部源自向量点积。',
    board: { xMin: -4, xMax: 6, yMin: -3, yMax: 5 },
    sliders: [
      { varName: 'ax', label: '向量 a 横坐标', min: -3, max: 4, step: 0.2 },
      { varName: 'ay', label: '向量 a 纵坐标', min: -2, max: 4, step: 0.2 },
      { varName: 'bx', label: '向量 b 横坐标', min: -3, max: 4, step: 0.2 },
      { varName: 'by', label: '向量 b 纵坐标', min: -2, max: 4, step: 0.2 },
    ],
    code: `# 1. 设定向量 a 与 b 的坐标
ax = 3.0
ay = 1.0
bx = 1.0
by = 2.6
# 2. 分别从原点画出向量 a 与 b
vector(ax, ay, "a")
vector(bx, by, "b")
# 3. 按三角形法则画出合成向量 a + b
vector(ax + bx, ay + by, "a + b")
# 4. 计算点积与夹角余弦 cos(theta)
dot = ax * bx + ay * by
cos_theta = dot / (sqrt(ax^2 + ay^2) * sqrt(bx^2 + by^2))`,
    challenge: {
      prompt: '保持向量 a = (3, 1) 不变，调整向量 b 的坐标使 a 与 b 严格正交（垂直，点积 dot = 0 且 b 非零）。',
      hint: '满足 3·bx + 1·by = 0 即可，比如 bx = -1, by = 3 或 bx = 1, by = -3。',
      check: trace => {
        const v = trace.steps.at(-1)?.vars ?? {};
        const aOk = Math.abs((v.ax ?? 0) - 3) < 0.05 && Math.abs((v.ay ?? 0) - 1) < 0.05;
        const bLen = Math.hypot(v.bx ?? 0, v.by ?? 0);
        const dot = Math.abs(v.dot ?? 99);
        return aOk && bLen > 0.5 && dot < 0.15
          ? { passed: true, feedback: `正交达成！a·b = ${(v.dot ?? 0).toFixed(2)}，cos θ = ${(v.cos_theta ?? 0).toFixed(3)}，两向量夹角 90°。` }
          : { passed: false, feedback: `当前 a=(${(v.ax ?? 0).toFixed(1)}, ${(v.ay ?? 0).toFixed(1)})，a·b=${(v.dot ?? 0).toFixed(2)}（需保持 a=(3,1) 且 dot ≈ 0）。` };
      },
    },
  },
  {
    id: 'sequence',
    number: '07',
    title: '数列、等比衰减与极限收敛',
    gradeTag: '高二 · 数列与极限',
    summary: '数列是定义在正整数上的离散函数。公比 |q| < 1 的等比数列会指数衰减趋近于 0，它的前 n 项和也会稳稳收敛到一个有限极限。',
    intuition: '试试把公比 q 调成负数（如 −0.7），你会看到数列在正负之间交替震荡衰减，像弹簧阻尼一样趋近于零。',
    formulaHtml: '<var>a</var><sub><var>n</var></sub> = <var>a</var><sub>1</sub><var>q</var><sup><var>n</var>&minus;1</sup><span class="m-sep">,</span><var>S</var><sub>&infin;</sub> = <span class="m-frac sm"><span class="m-num"><var>a</var><sub>1</sub></span><span class="m-den">1 &minus; <var>q</var></span></span>',
    bridgeChapter: '11',
    bridgeNote: 'EM 算法、梯度下降与马尔可夫链都是离散迭代数列，分析收敛速度正是数列极限思维的直接应用。',
    board: { xMin: 0, xMax: 21, yMin: -3.2, yMax: 5.2 },
    sliders: [
      { varName: 'a1', label: '首项 a₁', min: 1.0, max: 4.5, step: 0.2 },
      { varName: 'q', label: '公比 q', min: -0.9, max: 1.1, step: 0.05 },
      { varName: 'N', label: '展示项数 N', min: 6, max: 20, step: 1 },
    ],
    code: `# 1. 设定等比数列首项 a1、公比 q 与项数 N
a1 = 4.0
q = 0.75
N = 16
# 2. 定义通项公式 a(n) = a1 * q^(n - 1)
a(n) = a1 * q^(n - 1)
# 3. 绘制离散点列，并标出极限参考线 L = 0
seq(a, N, 0)
# 4. 理论无穷级数和（|q| < 1 时有效）
S_inf = a1 / (1 - q)`,
    challenge: {
      prompt: '调整公比 q，制造一个“正负交替震荡、且在第 16 项时振幅衰减到 0.2 以内”的等比数列。',
      hint: '交替震荡要求 q < 0，且 |q| < 0.82（试试 q = -0.75）。',
      check: trace => {
        const v = trace.steps.at(-1)?.vars ?? {};
        const q = v.q ?? 0;
        const last = Math.abs(v.a_last ?? 99);
        return q < -0.15 && q > -0.95 && last < 0.2 && (v.N ?? 0) >= 12
          ? { passed: true, feedback: `震荡收敛达成！公比 q=${q.toFixed(2)}，末项已衰减至 ${last.toFixed(4)}。` }
          : { passed: false, feedback: `当前 q=${q.toFixed(2)}，末项 |a_N|=${last.toFixed(3)}（需 q < -0.15 且 |a_N| < 0.2）。` };
      },
    },
  },
  {
    id: 'binomial',
    number: '08',
    title: '二项分布、期望与正态逼近',
    gradeTag: '高二/高三 · 概率统计',
    summary: '独立重复做 n 次成功率 p 的试验，成功次数服从二项分布 B(n, p)。随着试验次数 n 增大，离散柱状图会神奇地贴合连续的钟形正态曲线。',
    intuition: '这就是高中概率直通现代概率机器学习的入口——看完这一章，你可以无缝进入本站 MLAPP 第 2 章「概率基础」。',
    formulaHtml: '<span class="m-fn">P</span>(<var>X</var>=<var>k</var>) = <span class="m-fn">C</span><sub><var>n</var></sub><sup><var>k</var></sup> <var>p</var><sup><var>k</var></sup>(1&minus;<var>p</var>)<sup><var>n</var>&minus;<var>k</var></sup><span class="m-sep">,</span><var>&mu;</var> = <var>np</var>',
    bridgeChapter: '2',
    bridgeNote: '直通 MLAPP 第 2 章（中心极限定理）与第 3 章（Beta–二项共轭贝叶斯更新）。',
    board: { xMin: 0, xMax: 42, yMin: 0, yMax: 0.28 },
    sliders: [
      { varName: 'n', label: '试验次数 n', min: 6, max: 40, step: 1 },
      { varName: 'p', label: '单次成功率 p', min: 0.1, max: 0.9, step: 0.05 },
    ],
    code: `# 1. 设定重复试验次数 n 与成功率 p
n = 24
p = 0.5
# 2. 理论期望与方差
E_X = n * p
Var_X = n * p * (1 - p)
# 3. 绘制二项分布柱状图 + 正态钟形逼近曲线
hist_binom(n, p)`,
    challenge: {
      prompt: '调整试验次数 n 和成功率 p，使二项分布的期望峰正好落在 18 附近（17.5–18.5）且分布呈明显右偏或左偏（p ≥ 0.7 或 p ≤ 0.3）。',
      hint: '例如令 n = 24, p = 0.75（期望 np = 18，且 p ≥ 0.7）。',
      check: trace => {
        const v = trace.steps.at(-1)?.vars ?? {};
        const mean = v.mean ?? 0, p = v.p ?? 0.5;
        return Math.abs(mean - 18) <= 0.6 && (p >= 0.7 || p <= 0.3)
          ? { passed: true, feedback: `闯关成功！B(${v.n}, ${p.toFixed(2)}) 期望 np=${mean.toFixed(1)}，且可清晰观察偏态下的正态逼近。` }
          : { passed: false, feedback: `当前期望 np=${mean.toFixed(1)}，p=${p.toFixed(2)}（需期望 ≈ 18 且 p ≥ 0.7 或 p ≤ 0.3）。` };
      },
    },
  },
];

const HS_STORAGE_KEY = 'pmtk3-hs-cleared-v1';

function loadCleared(): Set<string> {
  try {
    const raw = localStorage.getItem(HS_STORAGE_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function saveCleared(set: Set<string>) {
  try {
    localStorage.setItem(HS_STORAGE_KEY, JSON.stringify([...set]));
  } catch { /* ignore */ }
}

const esc = (v: string | number) => String(v).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));

function replaceVarInCode(code: string, varName: string, newVal: number): string {
  const re = new RegExp(`^(\\s*${varName}\\s*=\\s*)([^#\\n]+)`, 'm');
  if (re.test(code)) return code.replace(re, `$1${newVal}`);
  return `${varName} = ${newVal}\n${code}`;
}

function readVarFromCode(code: string, varName: string): number | null {
  const re = new RegExp(`^\\s*${varName}\\s*=\\s*([-+]?[0-9]*\\.?[0-9]+)`, 'm');
  const m = code.match(re);
  return m ? Number(m[1]) : null;
}

export function renderHighSchoolPage(): string {
  return `<div class="hs-page">
    <header class="chapter-hero hs-hero">
      <p class="section-tag">高中数学 · 代码步进先修体系（8 章）</p>
      <h1>从高中函数到概率学习</h1>
      <p class="lead">按高中数学知识顺序设计 8 节交互课程：每一节都可以<strong>逐行步进执行代码</strong>，一边看变量更新，一边看函数图像、切线、面积与分布一步步长出来，再无缝衔接 MLAPP 对应章节。</p>
    </header>
    <div id="hs-stepper" class="hs-stepper" role="tablist" aria-label="高中数学 8 章目录"></div>
    <div id="hs-stage"></div>
  </div>`;
}

export function mountHighSchoolPage(root: HTMLElement, initialLessonId?: string) {
  const stepperEl = root.querySelector<HTMLElement>('#hs-stepper')!;
  const stageEl = root.querySelector<HTMLElement>('#hs-stage')!;
  const cleared = loadCleared();
  let activeIdx = Math.max(0, hsLessons.findIndex(l => l.id === initialLessonId));
  let playTimer: number | undefined;

  const stopPlay = () => {
    if (playTimer !== undefined) { clearInterval(playTimer); playTimer = undefined; }
  };

  const renderStepper = () => {
    stepperEl.innerHTML = hsLessons.map((l, idx) => {
      const done = cleared.has(l.id);
      return `<button type="button" role="tab" aria-selected="${idx === activeIdx}" class="hs-tab${idx === activeIdx ? ' active' : ''}${done ? ' is-done' : ''}" data-hs-idx="${idx}">
        <span class="hs-tab-num">${done ? '✓' : l.number}</span>
        <strong>${esc(l.title)}</strong>
        <small>${esc(l.gradeTag)}</small>
      </button>`;
    }).join('');
    stepperEl.querySelectorAll<HTMLButtonElement>('.hs-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        stopPlay();
        activeIdx = Number(btn.dataset.hsIdx);
        renderStepper();
        renderLesson();
      });
    });
  };

  const renderLesson = () => {
    const lesson = hsLessons[activeIdx];
    let currentCode = lesson.code;
    let trace = executeMathProgram(currentCode);
    let stepIdx = Math.max(0, trace.steps.length - 1);
    let showChallenge = false;

    const sliderControls = lesson.sliders.map(sl => {
      const val = readVarFromCode(currentCode, sl.varName) ?? sl.min;
      return `<label class="hs-slider">
        <span><span>${esc(sl.label)}</span><output data-hs-out="${sl.varName}">${val}</output></span>
        <input type="range" data-hs-var="${sl.varName}" min="${sl.min}" max="${sl.max}" step="${sl.step}" value="${val}">
      </label>`;
    }).join('');

    stageEl.innerHTML = `<article class="hs-lesson">
      <div class="hs-lesson-head">
        <div>
          <div class="hs-meta-row">
            <span class="hs-pill">HS-${lesson.number} · ${esc(lesson.gradeTag)}</span>
            <a class="hs-bridge-pill" href="#/chapter/${lesson.bridgeChapter}">衔接 MLAPP 第 ${lesson.bridgeChapter} 章 →</a>
          </div>
          <h2>${esc(lesson.title)}</h2>
          <p class="hs-summary">${esc(lesson.summary)}</p>
        </div>
        <div class="hs-formula-card">
          <div class="formula-box-head">
            <span class="formula-label">核心公式</span>
            <a class="formula-sym-link" href="#/symbols">查符号读法 ↗</a>
          </div>
          <div class="formula hs-formula" role="math">${lesson.formulaHtml}</div>
          <p class="hs-intuition">${esc(lesson.intuition)}</p>
        </div>
      </div>

      <div class="hs-sliders-bar" aria-label="快捷参数联动">${sliderControls}</div>

      <div class="hs-workbench">
        <div class="hs-code-col">
          <div class="hs-toolbar">
            <div class="hs-step-controls">
              <button type="button" class="code-btn" id="hs-prev" title="后退一步">◀ 上一步</button>
              <button type="button" class="code-btn" id="hs-next" title="前进一步">下一步 ▶</button>
              <button type="button" class="button primary sm" id="hs-play">逐行演示 ▶</button>
              <button type="button" class="code-btn" id="hs-all">全部运行</button>
              <button type="button" class="code-btn" id="hs-reset">重置</button>
            </div>
            <span class="hs-step-badge" id="hs-step-badge"></span>
          </div>

          <div class="hs-step-banner" id="hs-step-banner" aria-live="polite"></div>

          <div class="hs-code-view" id="hs-code-lines" aria-label="逐行执行高亮视图"></div>

          <details class="hs-editor-drawer">
            <summary>自由改写代码（支持修改公式、系数或新增绘图语句）</summary>
            <textarea id="hs-textarea" class="hs-textarea" spellcheck="false" rows="10" aria-label="自由编辑数学代码">${esc(currentCode)}</textarea>
            <div class="hs-editor-actions">
              <button type="button" class="button primary sm" id="hs-apply">运行改写后的代码</button>
              <span class="hs-editor-tip">支持指令：<code>plot(f)</code> · <code>point(x,y)</code> · <code>secant(f,x0,h)</code> · <code>tangent(f,x0)</code> · <code>deriv(f)</code> · <code>area(f,a,b,n)</code> · <code>vector(x,y)</code> · <code>seq(a,N)</code></span>
            </div>
          </details>

          <div class="hs-vars-panel">
            <span class="hs-vars-title">当前步骤变量监视器</span>
            <div class="hs-vars-grid" id="hs-vars-grid"></div>
          </div>
        </div>

        <div class="hs-plot-col">
          <div class="hs-plot-head">
            <span>实时坐标画布（悬停读取坐标）</span>
            <span class="hs-hover-readout" id="hs-hover-readout">x = — , y = —</span>
          </div>
          <div class="hs-board" id="hs-board"></div>

          <div class="hs-challenge-box" id="hs-challenge-box">
            <div class="hs-ch-top">
              <strong>🎯 本节微挑战（目标拟合闯关）</strong>
              <button type="button" class="code-btn" id="hs-toggle-ch" aria-pressed="false">显示目标靶线</button>
            </div>
            <p class="hs-ch-prompt">${esc(lesson.challenge.prompt)}</p>
            <div class="hs-ch-status" id="hs-ch-status"></div>
            <details class="hs-ch-hint"><summary>看一点提示</summary><p>${esc(lesson.challenge.hint)}</p></details>
          </div>

          <div class="hs-bridge-box">
            <strong>如何通向概率机器学习？</strong>
            <p>${esc(lesson.bridgeNote)} <a href="#/chapter/${lesson.bridgeChapter}">前往 MLAPP 第 ${lesson.bridgeChapter} 章 →</a></p>
          </div>
        </div>
      </div>

      <nav class="chapter-pager hs-pager" aria-label="高中数学章节切换">
        ${activeIdx > 0 ? `<button type="button" class="pager-link" id="hs-prev-ch"><span>← 上一节</span><strong>HS-${hsLessons[activeIdx - 1].number} · ${esc(hsLessons[activeIdx - 1].title)}</strong></button>` : '<span></span>'}
        <a class="pager-center" href="#/roadmap">进阶到 MLAPP 28 章图谱</a>
        ${activeIdx < hsLessons.length - 1 ? `<button type="button" class="pager-link is-next" id="hs-next-ch"><span>下一节 →</span><strong>HS-${hsLessons[activeIdx + 1].number} · ${esc(hsLessons[activeIdx + 1].title)}</strong></button>` : `<a class="pager-link is-next" href="#/chapter/2"><span>进入大学进阶 →</span><strong>MLAPP 第 2 章 · 概率基础</strong></a>`}
      </nav>
    </article>`;

    const stepBadge = stageEl.querySelector<HTMLElement>('#hs-step-badge')!;
    const stepBanner = stageEl.querySelector<HTMLElement>('#hs-step-banner')!;
    const codeLinesEl = stageEl.querySelector<HTMLElement>('#hs-code-lines')!;
    const varsGridEl = stageEl.querySelector<HTMLElement>('#hs-vars-grid')!;
    const boardEl = stageEl.querySelector<HTMLElement>('#hs-board')!;
    const hoverEl = stageEl.querySelector<HTMLElement>('#hs-hover-readout')!;
    const chStatusEl = stageEl.querySelector<HTMLElement>('#hs-ch-status')!;
    const textareaEl = stageEl.querySelector<HTMLTextAreaElement>('#hs-textarea')!;
    const playBtn = stageEl.querySelector<HTMLButtonElement>('#hs-play')!;
    const prevBtn = stageEl.querySelector<HTMLButtonElement>('#hs-prev')!;
    const nextBtn = stageEl.querySelector<HTMLButtonElement>('#hs-next')!;
    const toggleChBtn = stageEl.querySelector<HTMLButtonElement>('#hs-toggle-ch')!;

    const syncSliders = () => {
      for (const sl of lesson.sliders) {
        const val = readVarFromCode(currentCode, sl.varName);
        if (val !== null) {
          const inp = stageEl.querySelector<HTMLInputElement>(`input[data-hs-var="${sl.varName}"]`);
          const out = stageEl.querySelector<HTMLElement>(`output[data-hs-out="${sl.varName}"]`);
          if (inp) inp.value = String(val);
          if (out) out.textContent = String(val);
        }
      }
    };

    const renderView = () => {
      const totalSteps = trace.steps.length;
      stepIdx = Math.max(0, Math.min(stepIdx, Math.max(0, totalSteps - 1)));
      const curStep = trace.steps[stepIdx];
      const activeLine = curStep?.lineNo ?? -1;

      prevBtn.disabled = stepIdx <= 0;
      nextBtn.disabled = stepIdx >= totalSteps - 1;
      stepBadge.textContent = totalSteps ? `第 ${stepIdx + 1} / ${totalSteps} 步` : '0 步';

      if (trace.error) {
        stepBanner.className = 'hs-step-banner is-error';
        stepBanner.textContent = `第 ${trace.error.lineNo} 行语法错误：${trace.error.message}`;
      } else if (curStep) {
        stepBanner.className = 'hs-step-banner';
        stepBanner.innerHTML = `<strong>执行第 ${curStep.lineNo} 行：</strong>${esc(curStep.note)}`;
      } else {
        stepBanner.className = 'hs-step-banner';
        stepBanner.textContent = '代码区暂无可执行语句。';
      }

      // Line-by-line interactive code listing (click any executable line to jump to that step)
      const lineToStep = new Map<number, number>();
      trace.steps.forEach((s, i) => lineToStep.set(s.lineNo, i));
      codeLinesEl.innerHTML = trace.lines.map((line, i) => {
        const ln = i + 1;
        const sIdx = lineToStep.get(ln);
        const isCurrent = ln === activeLine;
        const isExecuted = sIdx !== undefined && sIdx <= stepIdx;
        const isComment = line.trim().startsWith('#');
        const cls = [
          'hs-code-row',
          isCurrent ? 'is-active' : '',
          isExecuted ? 'is-done' : '',
          isComment ? 'is-comment' : '',
          sIdx !== undefined ? 'is-clickable' : '',
        ].filter(Boolean).join(' ');
        return `<div class="${cls}"${sIdx !== undefined ? ` data-jump-step="${sIdx}"` : ''}><span class="ln">${ln}</span><span class="lc">${esc(line || ' ')}</span></div>`;
      }).join('');

      // Variables watch grid
      const varEntries = Object.entries(curStep?.vars ?? {});
      varsGridEl.innerHTML = varEntries.length
        ? varEntries.map(([k, v]) => `<div><span>${esc(k)}</span><strong>${Number(v.toPrecision(5))}</strong></div>`).join('')
        : '<span class="hs-vars-empty">当前步骤尚无数值变量</span>';

      // Coordinate board SVG
      const ops: DrawOp[] = curStep?.ops ?? [];
      const cfg: BoardConfig = {
        ...lesson.board,
        targetFn: showChallenge ? lesson.challenge.targetFn : undefined,
        targetLabel: showChallenge ? lesson.challenge.targetLabel : undefined,
        targetPoints: showChallenge ? lesson.challenge.targetPoints : undefined,
      };
      boardEl.innerHTML = renderMathBoardSvg(ops, cfg);

      // Hover coordinate crosshair
      const svg = boardEl.querySelector<SVGSVGElement>('svg');
      const hit = boardEl.querySelector<SVGRectElement>('.dsl-hit');
      const hoverG = boardEl.querySelector<SVGGElement>('.dsl-hover');
      const primaryFn = [...ops].reverse().find(op => op.kind === 'curve' && op.style !== 'dashed' && op.fn)?.fn;
      if (svg && hit && hoverG) {
        const W = 640, H = 360, L = 48, R = 616, T = 30, B = 320;
        hit.addEventListener('pointermove', event => {
          const rect = svg.getBoundingClientRect();
          const mx = ((event as PointerEvent).clientX - rect.left) * (W / rect.width);
          const my = ((event as PointerEvent).clientY - rect.top) * (H / rect.height);
          const xv = cfg.xMin + ((mx - L) / (R - L)) * (cfg.xMax - cfg.xMin);
          const yv = cfg.yMax - ((my - T) / (B - T)) * (cfg.yMax - cfg.yMin);
          let readout = `x = ${xv.toFixed(2)}, y = ${yv.toFixed(2)}`;
          let dotSvg = '';
          if (primaryFn) {
            const fx = primaryFn(xv);
            if (Number.isFinite(fx) && fx >= cfg.yMin && fx <= cfg.yMax) {
              const fy = B - ((fx - cfg.yMin) / (cfg.yMax - cfg.yMin)) * (B - T);
              dotSvg = `<circle cx="${mx.toFixed(1)}" cy="${fy.toFixed(1)}" r="4.5" fill="#1f6b56" stroke="#fff" stroke-width="1.5"/>`;
              readout += ` · f(x) = ${fx.toFixed(2)}`;
            }
          }
          hoverG.innerHTML = `<line x1="${mx.toFixed(1)}" y1="${T}" x2="${mx.toFixed(1)}" y2="${B}" stroke="rgba(24,38,32,0.22)" stroke-dasharray="3 3"/>${dotSvg}`;
          hoverEl.textContent = readout;
        });
        hit.addEventListener('pointerleave', () => { hoverG.innerHTML = ''; hoverEl.textContent = 'x = — , y = —'; });
      }

      // Challenge evaluation
      const checkRes = lesson.challenge.check(trace);
      if (checkRes.passed && !cleared.has(lesson.id)) {
        cleared.add(lesson.id);
        saveCleared(cleared);
        renderStepper();
      }
      chStatusEl.className = `hs-ch-status${checkRes.passed ? ' is-pass' : ''}`;
      chStatusEl.textContent = checkRes.passed ? `✓ ${checkRes.feedback}` : checkRes.feedback;
    };

    const recompile = (jumpEnd = true) => {
      trace = executeMathProgram(currentCode);
      if (jumpEnd) stepIdx = Math.max(0, trace.steps.length - 1);
      else stepIdx = Math.min(stepIdx, Math.max(0, trace.steps.length - 1));
      textareaEl.value = currentCode;
      syncSliders();
      renderView();
    };

    // Bind events
    stageEl.querySelectorAll<HTMLInputElement>('input[data-hs-var]').forEach(inp => {
      inp.addEventListener('input', () => {
        stopPlay();
        playBtn.textContent = '逐行演示 ▶';
        const vName = inp.dataset.hsVar!;
        currentCode = replaceVarInCode(currentCode, vName, Number(inp.value));
        recompile(true);
      });
    });

    codeLinesEl.addEventListener('click', event => {
      const row = (event.target as HTMLElement).closest<HTMLElement>('[data-jump-step]');
      if (!row) return;
      stopPlay();
      playBtn.textContent = '逐行演示 ▶';
      stepIdx = Number(row.dataset.jumpStep);
      renderView();
    });

    prevBtn.addEventListener('click', () => { stopPlay(); playBtn.textContent = '逐行演示 ▶'; stepIdx = Math.max(0, stepIdx - 1); renderView(); });
    nextBtn.addEventListener('click', () => { stopPlay(); playBtn.textContent = '逐行演示 ▶'; stepIdx = Math.min(trace.steps.length - 1, stepIdx + 1); renderView(); });
    stageEl.querySelector('#hs-all')!.addEventListener('click', () => { stopPlay(); playBtn.textContent = '逐行演示 ▶'; stepIdx = Math.max(0, trace.steps.length - 1); renderView(); });
    stageEl.querySelector('#hs-reset')!.addEventListener('click', () => { stopPlay(); playBtn.textContent = '逐行演示 ▶'; currentCode = lesson.code; recompile(true); });
    stageEl.querySelector('#hs-apply')!.addEventListener('click', () => { stopPlay(); playBtn.textContent = '逐行演示 ▶'; currentCode = textareaEl.value; recompile(true); });

    toggleChBtn.addEventListener('click', () => {
      showChallenge = !showChallenge;
      toggleChBtn.classList.toggle('active', showChallenge);
      toggleChBtn.setAttribute('aria-pressed', String(showChallenge));
      toggleChBtn.textContent = showChallenge ? '隐藏目标靶线' : '显示目标靶线';
      renderView();
    });

    playBtn.addEventListener('click', () => {
      if (playTimer !== undefined) {
        stopPlay();
        playBtn.textContent = '逐行演示 ▶';
        return;
      }
      stepIdx = 0;
      playBtn.textContent = '暂停演示 ⏸';
      renderView();
      playTimer = window.setInterval(() => {
        if (!document.body.contains(stageEl)) { stopPlay(); return; }
        if (stepIdx >= trace.steps.length - 1) {
          stopPlay();
          playBtn.textContent = '逐行演示 ▶';
          return;
        }
        stepIdx++;
        renderView();
      }, 850);
    });

    stageEl.querySelector('#hs-prev-ch')?.addEventListener('click', () => {
      stopPlay(); activeIdx = Math.max(0, activeIdx - 1); renderStepper(); renderLesson(); window.scrollTo(0, 0);
    });
    stageEl.querySelector('#hs-next-ch')?.addEventListener('click', () => {
      stopPlay(); activeIdx = Math.min(hsLessons.length - 1, activeIdx + 1); renderStepper(); renderLesson(); window.scrollTo(0, 0);
    });

    renderView();
  };

  renderStepper();
  renderLesson();
}
