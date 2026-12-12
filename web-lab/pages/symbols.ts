export type SymbolCategory = 'greek' | 'prob' | 'linalg' | 'notation';

export interface MathSymbolEntry {
  glyph: string;
  zhRead: string;
  enName: string;
  ipa: string;
  category: SymbolCategory;
  meaning: string;
  example: string;
  chapters: string[];
}

export interface FormulaReadingDemo {
  id: string;
  chapter: string;
  title: string;
  formulaHtml: string;
  spoken: string;
  steps: { part: string; read: string; plain: string }[];
}

export const symbolCategories: { id: 'all' | SymbolCategory; label: string; desc: string }[] = [
  { id: 'all', label: '全部符号', desc: 'MLAPP 与 PMTK3 全书高频数学记号总表' },
  { id: 'greek', label: '希腊字母', desc: 'α, β, ε, θ, λ, μ, π, σ, Σ, φ 等常用大小写希腊文' },
  { id: 'prob', label: '概率与统计', desc: '条件概率、正比、独立、期望、KL 散度与估计记号' },
  { id: 'linalg', label: '线代与微积分', desc: '转置、逆矩阵、L1/L2 范数、梯度 ∇ 与求和连乘' },
  { id: 'notation', label: '阿拉伯数字与上下标约定', desc: '0–9 阿拉伯数字上下标、层级括号、黑板粗体与字体规范' },
];

export const mathSymbols: MathSymbolEntry[] = [
  // Greek letters (18 core MLAPP letters)
  { glyph: 'α', zhRead: '阿尔法', enName: 'alpha', ipa: '/ˈælfə/', category: 'greek',
    meaning: 'Beta / Dirichlet 先验超参数、优化学习率步长、HMM 前向变量 αₜ', example: 'θₜ₊₁ = θₜ − αₜ∇f(θₜ)', chapters: ['3', '17'] },
  { glyph: 'β', zhRead: '贝塔', enName: 'beta', ipa: '/ˈbeɪtə/', category: 'greek',
    meaning: 'Beta 分布第二参数、精度参数或回归权重、HMM 后向变量 βₜ', example: 'Beta(θ; α, β)', chapters: ['3', '17'] },
  { glyph: 'γ', zhRead: '伽马', enName: 'gamma', ipa: '/ˈɡæmə/', category: 'greek',
    meaning: 'RBF 核带宽参数（γ = 1/(2ℓ²)）、HMM 平滑边缘后验 γₜ(j)', example: 'k(x,x′) = exp(−γ‖x−x′‖²)', chapters: ['14', '17'] },
  { glyph: 'δ / Δ', zhRead: '德尔塔', enName: 'delta', ipa: '/ˈdeltə/', category: 'greek',
    meaning: '小写 δ 常表狄拉克冲激函数或 Viterbi 局部最大概率；大写 Δ 表差值/增量', example: 'Δx = x′ − x', chapters: ['17', '23'] },
  { glyph: 'ε', zhRead: '伊普西龙（艾普西隆）', enName: 'epsilon', ipa: '/ˈepsɪlɒn/', category: 'greek',
    meaning: '随机噪声项（回归残差、状态转移过程噪声）或极小正数阈值', example: 'y = wᵀx + ε,  ε ∼ N(0, σ²)', chapters: ['7', '18'] },
  { glyph: 'η', zhRead: '伊塔（艾塔）', enName: 'eta', ipa: '/ˈiːtə/', category: 'greek',
    meaning: '指数族自然参数、状态空间观测噪声 ηₜ、神经网络学习率', example: 'yₜ = Cxₜ + ηₜ', chapters: ['18', '28'] },
  { glyph: 'θ / Θ', zhRead: '西塔', enName: 'theta', ipa: '/ˈθiːtə/', category: 'greek',
    meaning: '模型未知参数向量（最常见参数总称）；大写 Θ 表参数空间或矩阵', example: 'p(θ | D) ∝ p(D | θ) p(θ)', chapters: ['1', '5'] },
  { glyph: 'κ', zhRead: '卡帕', enName: 'kappa', ipa: '/ˈkæpə/', category: 'greek',
    meaning: 'Normal-Inverse-Chi-Squared (NIX) 先验中均值的伪观测计数 κ₀', example: 'NIX(μ₀, κ₀, ν₀, σ₀²)', chapters: ['4', '5'] },
  { glyph: 'λ', zhRead: '拉姆达', enName: 'lambda', ipa: '/ˈlæmdə/', category: 'greek',
    meaning: '正则化惩罚强度（岭回归 / Lasso）、矩阵特征值、泊松分布速率', example: '‖y − Xw‖² + λ‖w‖₁', chapters: ['7', '12', '13'] },
  { glyph: 'μ', zhRead: '缪', enName: 'mu', ipa: '/mjuː/', category: 'greek',
    meaning: '均值或均值向量、聚类簇中心 μₖ、高斯过程后验均值 μ*', example: 'x ∼ N(μ, Σ)', chapters: ['4', '11', '25'] },
  { glyph: 'ν', zhRead: '纽', enName: 'nu', ipa: '/njuː/', category: 'greek',
    meaning: 'Student-t 或卡方/逆威沙特分布的自由度参数（控制尾部厚重程度）', example: 'T(x | μ, Σ, ν)', chapters: ['2', '4'] },
  { glyph: 'π', zhRead: '派', enName: 'pi', ipa: '/paɪ/', category: 'greek',
    meaning: '混合模型的类别先验权重 πₖ、MCMC 未归一化目标密度 π(x)、圆周率 3.14159…', example: '∑ₖ πₖ = 1', chapters: ['11', '24'] },
  { glyph: 'ρ', zhRead: '柔（若）', enName: 'rho', ipa: '/rəʊ/', category: 'greek',
    meaning: '两个随机变量的皮尔逊相关系数（取值 −1 到 +1）', example: 'Cov(x₁, x₂) = ρ σ₁ σ₂', chapters: ['4'] },
  { glyph: 'σ / Σ', zhRead: '西格玛', enName: 'sigma', ipa: '/ˈsɪɡmə/', category: 'greek',
    meaning: '小写 σ 表标准差或 Sigmoid 激活函数 σ(a)；大写 Σ 表协方差矩阵（注意区分连加号 ∑）', example: 'σ(a) = 1 / (1 + e⁻ᵃ)', chapters: ['4', '8'] },
  { glyph: 'τ', zhRead: '套（陶）', enName: 'tau', ipa: '/taʊ/', category: 'greek',
    meaning: '精度参数（方差的倒数 τ = 1/σ²）或分类判定阈值', example: 'p(y=1 | x) ≥ τ', chapters: ['4', '8'] },
  { glyph: 'φ / Φ', zhRead: '斐（弗爱）', enName: 'phi', ipa: '/faɪ/', category: 'greek',
    meaning: '特征映射/基函数 φ(x)、神经网络激活函数；大写 Φ 表标准正态累积分布函数', example: 'h⁽ˡ⁾ = φ(W⁽ˡ⁾h⁽ˡ⁻¹⁾ + b⁽ˡ⁾)', chapters: ['14', '16', '28'] },
  { glyph: 'ψ', zhRead: '普赛', enName: 'psi', ipa: '/saɪ/', category: 'greek',
    meaning: '无向图模型的团势函数 ψ_c(x_c) 或双伽马函数（变分贝叶斯推导）', example: 'p(x) = (1/Z) ∏_c ψ_c(x_c)', chapters: ['19', '21'] },
  { glyph: 'ω / Ω', zhRead: '欧米伽', enName: 'omega', ipa: '/ˈəʊmɪɡə/', category: 'greek',
    meaning: '大写 Ω 常表精度矩阵（协方差矩阵的逆 Ω = Σ⁻¹）或样本空间', example: 'Ω = Σ⁻¹（Graphical Lasso）', chapters: ['26'] },

  // Probability & statistics
  { glyph: 'p(x | y)', zhRead: '给定 y 时 x 的条件概率', enName: 'conditional probability', ipa: 'p of x given y', category: 'prob',
    meaning: '竖线“|”读作“给定 / 在……条件下”（given），右侧是已知观测证据，左侧是待推断变量', example: 'p(y=1 | x)', chapters: ['2', '3'] },
  { glyph: '∝', zhRead: '正比于', enName: 'proportional to', ipa: 'is proportional to', category: 'prob',
    meaning: '忽略与待求变量无关的归一化常数，贝叶斯推导中极常用', example: '后验 ∝ 似然 × 先验', chapters: ['2', '5'] },
  { glyph: '∼', zhRead: '服从（分布）', enName: 'distributed as', ipa: 'is distributed as', category: 'prob',
    meaning: '左侧随机变量按右侧概率分布生成采样', example: 'xᵢ ∼ N(μ, σ²)', chapters: ['2', '4'] },
  { glyph: '⊥', zhRead: '条件独立于', enName: 'independent of', ipa: 'independent of', category: 'prob',
    meaning: 'A ⊥ B | C 表示给定 C 后，A 与 B 互不提供额外信息（图模型核心记号）', example: 'x₁ ⊥ x₂ | z', chapters: ['10', '19'] },
  { glyph: 'E_q[·]', zhRead: '在分布 q 下的期望', enName: 'expectation under q', ipa: 'expectation with respect to q', category: 'prob',
    meaning: '对括号内函数按分布 q 加权平均（离散为求和、连续为积分）', example: 'ELBO(q) = E_q[log p(x,z) − log q(z)]', chapters: ['21', '23'] },
  { glyph: 'KL(q ‖ p)', zhRead: 'q 到 p 的 KL 散度', enName: 'KL divergence', ipa: 'K-L divergence of q from p', category: 'prob',
    meaning: '衡量近似分布 q 与目标分布 p 之间的信息差异；非负且不对称（KL(q‖p) ≠ KL(p‖q)）', example: 'log p(x) = ELBO(q) + KL(q ‖ p)', chapters: ['21'] },
  { glyph: 'θ̂', zhRead: '西塔帽（theta hat）', enName: 'theta hat', ipa: '/ˈθiːtə hæt/', category: 'prob',
    meaning: '字母上方加尖帽“^”表示从数据求得的点估计值（如 MLE、MAP）或预测值 ŷ', example: 'ŵ = (XᵀX + λI)⁻¹Xᵀy', chapters: ['5', '6', '7'] },

  // Linear algebra & calculus
  { glyph: '∑ / ∏', zhRead: '连加（求和）/ 连乘（求积）', enName: 'sum / product', ipa: 'summation / product', category: 'linalg',
    meaning: '∑ 对下标所有项相加；∏ 对下标所有项相乘（独立事件联合概率常用连乘）', example: 'p(D | θ) = ∏ᵢ p(xᵢ | θ)', chapters: ['2', '3'] },
  { glyph: '∫', zhRead: '积分', enName: 'integral', ipa: '/ˈɪntɪɡrəl/', category: 'linalg',
    meaning: '连续变量的“无穷细分求和”，贝叶斯边缘化与后验预测的核心运算', example: 'p(y* | D) = ∫ p(y*|θ)p(θ|D) dθ', chapters: ['2', '5'] },
  { glyph: '∇', zhRead: '纳布拉 / 梯度算子', enName: 'nabla / grad', ipa: '/ˈnæblə/', category: 'linalg',
    meaning: '对多维参数向量各分量求偏导组成的向量，指向函数上升最快的方向', example: 'θₜ₊₁ = θₜ − α∇f(θₜ)', chapters: ['8', '28'] },
  { glyph: '∂', zhRead: '偏导（partial）', enName: 'partial derivative', ipa: '/ˈpɑːʃəl/', category: 'linalg',
    meaning: '保持其他变量不变，仅对某一个自变量求导；反向传播链式法则的基础', example: '∂L / ∂W⁽ˡ⁾', chapters: ['28'] },
  { glyph: 'xᵀ / Σ⁻¹', zhRead: 'x 转置 / 西格玛逆', enName: 'transpose / inverse', ipa: 'x transpose / sigma inverse', category: 'linalg',
    meaning: '右上角 T 表示行列互换（行向量与列向量转换）；−1 表示矩阵求逆', example: 'wᵀx = ∑ⱼ wⱼxⱼ', chapters: ['4', '7'] },
  { glyph: '‖w‖₁ / ‖w‖₂', zhRead: 'w 的 L1 范数 / L2 范数', enName: 'L1 / L2 norm', ipa: 'L-one / L-two norm', category: 'linalg',
    meaning: '‖w‖₁ = ∑|wⱼ| 诱导稀疏解（Lasso）；‖w‖₂ = √(∑wⱼ²) 衡量欧氏长度（岭回归）', example: '‖y − Xw‖₂² + λ‖w‖₁', chapters: ['7', '13'] },
  { glyph: 'argmin', zhRead: '取最小值时的自变量', enName: 'argument of the minimum', ipa: 'arg-min', category: 'linalg',
    meaning: '注意与 min 区分：min 返回最小的“函数值”，argmin 返回达到最小值的“参数解”', example: 'ŵ = argmin_w L(w)', chapters: ['7', '13'] },

  // Arabic numerals, Latin typography, subscripts & superscripts
  { glyph: '0, 1, …, 9', zhRead: '阿拉伯数字（印度-阿拉伯记数法）', enName: 'Arabic numerals', ipa: 'Arabic numerals', category: 'notation',
    meaning: '现代数学通用十进制数字符号（源自古印度并经阿拉伯学者传入欧洲）。在公式中既表常量数值，也常以小号上下标区分索引、阶数与范数类型', example: 'L₁ / L₂ 范数，x₀ 初始值，0–1 概率区间', chapters: ['1', '7', '13'] },
  { glyph: 'xᵢ / xᵢⱼ', zhRead: 'x 下标 i / 第 i 个样本第 j 维', enName: 'subscript index', ipa: 'x sub i', category: 'notation',
    meaning: '右下角阿拉伯数字或小写字母表示样本编号或特征维度，不表示乘法或幂运算', example: 'rᵢₖ（样本 i 属于分量 k 的责任度）', chapters: ['1', '11'] },
  { glyph: 'h⁽ˡ⁾ vs x²', zhRead: '带括号上标（第 l 层）vs 幂次方', enName: 'parenthesized superscript', ipa: 'h layer l vs x squared', category: 'notation',
    meaning: '上标若不加括号（如 σ²、x³）表示乘方；加上小括号（如 W⁽¹⁾, h⁽ˡ⁾）表示神经网络第 l 层参数，避免与幂次混淆', example: 'h⁽²⁾ = φ(W⁽²⁾h⁽¹⁾ + b⁽²⁾)', chapters: ['28'] },
  { glyph: 'x / x / X', zhRead: '标量斜体 · 向量粗体 · 矩阵大写', enName: 'typographic convention', ipa: 'scalar, vector, matrix', category: 'notation',
    meaning: 'MLAPP 教材约定：普通小写字母表标量（x, y），加粗小写表列向量，大写字母表矩阵（X, W, Σ, K）', example: 'Xw（矩阵 X 乘向量 w）', chapters: ['1', '4', '7'] },
  { glyph: 'ℝᵈ', zhRead: 'd 维实数空间', enName: 'd-dimensional real space', ipa: 'R to the d', category: 'notation',
    meaning: '黑板粗体 ℝ（Real numbers）右上角标阿拉伯数字或字母 d，表示由 d 个实数组成的特征向量空间', example: 'x ∈ ℝᵈ（样本 x 有 d 个实数特征）', chapters: ['1', '12', '14'] },
  { glyph: 'x* / x′', zhRead: 'x 星（新测试点）/ x 撇（候选点）', enName: 'x star / x prime', ipa: 'x star / x prime', category: 'notation',
    meaning: '右上角星号 * 通常代表未见测试样本（如 y*, μ*）；撇号 ′（prime）常表示另一对比样本或 MCMC 提议新状态', example: 'k(x, x′),  a(x → x′)', chapters: ['5', '14', '15', '24'] },
];

export const formulaReadingDemos: FormulaReadingDemo[] = [
  {
    id: 'bayes', chapter: '2', title: '贝叶斯公式（第 2 章）',
    formulaHtml: '<span class="m-fn">p</span>(<var>x</var> | <var>y</var>) = <span class="m-frac"><span class="m-num"><span class="m-fn">p</span>(<var>y</var> | <var>x</var>) <span class="m-fn">p</span>(<var>x</var>)</span><span class="m-den"><span class="m-fn">p</span>(<var>y</var>)</span></span>',
    spoken: '给定 y 时 x 的后验概率，等于给定 x 时 y 的似然，乘以 x 的先验概率，再除以 y 的边缘证据概率。',
    steps: [
      { part: 'p(x | y)', read: '读作：给定 y 时 x 的概率', plain: '看到新证据 y 之后，对假设 x 的更新判断（后验）' },
      { part: 'p(y | x)', read: '读作：给定 x 时 y 的似然', plain: '如果假设 x 为真，产生当前证据 y 的可能性有多大' },
      { part: 'p(x)', read: '读作：x 的先验概率', plain: '看到数据之前，原本认为假设 x 有多可信' },
      { part: '/ p(y)', read: '读作：除以证据 p(y)', plain: '确保所有可能假设的后验概率加起来恰好等于 1' },
    ],
  },
  {
    id: 'mvn', chapter: '4', title: '多元高斯密度核心项（第 4 章）',
    formulaHtml: '<span class="m-fn">p</span>(<var>x</var>) &propto; <span class="m-fn">exp</span><span class="m-br">[</span>&minus;<span class="m-frac sm"><span class="m-num">1</span><span class="m-den">2</span></span>(<var>x</var> &minus; <var>&mu;</var>)<sup>T</sup> <var>&Sigma;</var><sup>&minus;1</sup> (<var>x</var> &minus; <var>&mu;</var>)<span class="m-br">]</span>',
    spoken: 'x 的概率密度正比于 e 的负二分之一倍，x 减缪的转置，乘以西格玛的逆，再乘以 x 减缪次方。',
    steps: [
      { part: '∝', read: '读作：正比于', plain: '省去了前面与 x 无关的归一化常数 (2π)^(-D/2)|Σ|^(-1/2)' },
      { part: '(x − μ)', read: '读作：x 减去 缪', plain: '样本点 x 偏离分布中心均值 μ 的位移向量' },
      { part: 'Σ⁻¹', read: '读作：西格玛的逆（精度矩阵）', plain: '按各个方向的方差和相关性对距离做加权缩放（马氏距离）' },
      { part: 'exp[−½ …]', read: '读作：以 e 为底的负二分之一指数', plain: '离中心越远密度呈钟形指数衰减，距离相等处形成等高椭圆' },
    ],
  },
  {
    id: 'ridge', chapter: '7', title: '岭回归目标函数（第 7 章）',
    formulaHtml: '<var>w&#770;</var> = <span class="m-fn">argmin</span><sub><var>w</var></sub> &#8214;<var>y</var> &minus; <var>Xw</var>&#8214;<sub>2</sub><sup>2</sup> + <var>&lambda;</var>&#8214;<var>w</var>&#8214;<sub>2</sub><sup>2</sup>',
    spoken: '权重估计值 w 帽，等于使 y 减 Xw 的 L2 范数平方，加上拉姆达倍 w 的 L2 范数平方达到最小的参数 w。',
    steps: [
      { part: 'ŵ', read: '读作：w 帽（w hat）', plain: '最终求解出来的最优回归系数向量' },
      { part: 'argmin_w', read: '读作：使后面式子最小的 w', plain: '寻找能让总损失最低的那组参数 w' },
      { part: '‖y − Xw‖₂²', read: '读作：y 减 Xw 的 L2 范数平方', plain: '预测值 Xw 与真实观测 y 之间的残差平方和' },
      { part: '+ λ‖w‖₂²', read: '读作：加上拉姆达倍 w 的 L2 范数平方', plain: '正则化惩罚：λ 越大，越不允许权重过大，防止过拟合' },
    ],
  },
  {
    id: 'elbo', chapter: '21', title: '变分推断证据下界 ELBO（第 21 章）',
    formulaHtml: '<span class="m-fn">ELBO</span>(<var>q</var>) = <span class="m-fn">E</span><sub><var>q</var></sub>[<span class="m-fn">log</span> <span class="m-fn">p</span>(<var>x</var>, <var>z</var>)] &minus; <span class="m-fn">E</span><sub><var>q</var></sub>[<span class="m-fn">log</span> <span class="m-fn">q</span>(<var>z</var>)]',
    spoken: '近似分布 q 的证据下界 ELBO，等于在 q 下对数联合概率 log p(x, z) 的期望，减去 q 自身对数概率的期望（即加上 q 的熵）。',
    steps: [
      { part: 'ELBO(q)', read: '读作：q 的证据下界（读作 埃尔博）', plain: '对数边际似然 log p(x) 的可计算下界，越大越接近真实后验' },
      { part: 'E_q[log p(x, z)]', read: '读作：在 q 下 log p(x, z) 的期望', plain: '鼓励近似分布 q 把概率质量集中在数据解释力高的区域' },
      { part: '− E_q[log q(z)]', read: '读作：q 的信息熵 H(q)', plain: '鼓励近似分布 q 保持适当展宽，不要退化成单点峰值' },
    ],
  },
  {
    id: 'mlp', chapter: '28', title: '多层神经网络前向层与反向传播（第 28 章）',
    formulaHtml: '<var>h</var><sup>(<var>l</var>)</sup> = <span class="m-fn">&phi;</span>(<var>W</var><sup>(<var>l</var>)</sup> <var>h</var><sup>(<var>l</var>&minus;1)</sup> + <var>b</var><sup>(<var>l</var>)</sup>)<span class="m-sep">,</span><span class="m-frac"><span class="m-num">&part;<var>L</var></span><span class="m-den">&part;<var>W</var><sup>(<var>l</var>)</sup></span></span> = <var>&delta;</var><sup>(<var>l</var>)</sup> (<var>h</var><sup>(<var>l</var>&minus;1)</sup>)<sup>T</sup>',
    spoken: '第 l 层隐表示 h 上标括号 l，等于激活函数斐作用于第 l 层权重矩阵 W 乘以上一层输出 h 加偏置 b；损失对权重的偏导等于本层误差项德尔塔乘以上一层激活的转置。',
    steps: [
      { part: 'h⁽ˡ⁾', read: '读作：第 l 层隐藏特征（上标括号不是乘方）', plain: '输入经过第 l 层非线性变换后得到的新坐标表示' },
      { part: 'φ(W⁽ˡ⁾h⁽ˡ⁻¹⁾ + b⁽ˡ⁾)', read: '读作：斐作用于 W 乘 h 加 b', plain: '先线性拉伸旋转（升维/降维），再经非线性函数 φ 弯折空间' },
      { part: '∂L / ∂W⁽ˡ⁾', read: '读作：损失 L 对第 l 层权重 W 的偏导', plain: '反向传播用链式法则把输出误差逐层传回，指导梯度下降更新权重' },
    ],
  },
];

const esc = (v: string | number) => String(v).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));

export function renderSymbolsPage(): string {
  const catTabs = symbolCategories.map((c, idx) =>
    `<button type="button" class="track-pill${idx === 0 ? ' active' : ''}" data-sym-cat="${c.id}" aria-pressed="${idx === 0}">${esc(c.label)}</button>`
  ).join('');

  const readingTabs = formulaReadingDemos.map((f, idx) =>
    `<button type="button" class="track-pill${idx === 0 ? ' active' : ''}" data-read-id="${f.id}" aria-pressed="${idx === 0}">${esc(f.title)}</button>`
  ).join('');

  return `<header class="chapter-hero">
      <p class="section-tag">前置速查专章 · 00</p>
      <h1>数学符号与读法指南</h1>
      <p class="lead">读公式卡壳往往不是数学难，而是“不认识符号、念不出来”。本专章整理 MLAPP 全书高频希腊字母、概率/线代算子以及阿拉伯数字上下标约定，附中英文读法、语音朗读与公式白话拆解。</p>
    </header>

    <section class="formula-reader" aria-label="经典公式怎么读出来">
      <div class="section-title"><h2>经典公式怎么念？逐段白话拆解</h2><span>点击切换公式，可点击朗读听整句读法</span></div>
      <div class="track-bar" role="group" aria-label="选择拆解公式">${readingTabs}</div>
      <div id="formula-reader-stage" class="reader-stage"></div>
    </section>

    <section class="symbols-directory" aria-label="数学符号速查表">
      <div class="section-title"><h2>高频数学符号速查表</h2><span id="sym-count">${mathSymbols.length} 个符号</span></div>
      <div class="filters">
        <label class="search"><span class="search-icon" aria-hidden="true">⌕</span><input type="search" id="sym-search" aria-label="搜索数学符号或读法" placeholder="搜索符号、读音（如 派 / 西塔 / epsilon）或含义…"></label>
      </div>
      <div class="track-bar" role="group" aria-label="按符号分类筛选">${catTabs}</div>
      <div class="symbols-grid" id="symbols-grid"></div>
    </section>`;
}

function speakText(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-CN';
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

export function mountSymbolsPage(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('#formula-reader-stage')!;
  const grid = root.querySelector<HTMLElement>('#symbols-grid')!;
  const countEl = root.querySelector<HTMLElement>('#sym-count')!;
  const searchInput = root.querySelector<HTMLInputElement>('#sym-search')!;
  const hasSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const renderReader = (id: string) => {
    const item = formulaReadingDemos.find(f => f.id === id) ?? formulaReadingDemos[0];
    stage.innerHTML = `<div class="reader-formula-row">
        <div class="formula reader-formula" role="math">${item.formulaHtml}</div>
        <div class="reader-actions">
          ${hasSpeech ? `<button type="button" class="button light sm" id="speak-formula">🔊 朗读整条公式</button>` : ''}
          <a class="button light sm" href="#/chapter/${item.chapter}">进入第 ${item.chapter} 章 →</a>
        </div>
      </div>
      <p class="reader-spoken"><strong>整句口语读法：</strong>${esc(item.spoken)}</p>
      <div class="reader-steps">${item.steps.map((s, i) => `
        <div class="reader-step">
          <div class="rs-top"><span class="rs-idx">0${i + 1}</span><code>${esc(s.part)}</code></div>
          <div class="rs-read">${esc(s.read)}</div>
          <p class="rs-plain">${esc(s.plain)}</p>
        </div>`).join('')}</div>`;
    stage.querySelector('#speak-formula')?.addEventListener('click', () => speakText(item.spoken));
  };

  root.querySelectorAll<HTMLButtonElement>('[data-read-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      root.querySelectorAll<HTMLButtonElement>('[data-read-id]').forEach(other => {
        const active = other === btn;
        other.classList.toggle('active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      renderReader(btn.dataset.readId!);
    });
  });
  renderReader(formulaReadingDemos[0].id);

  let cat: 'all' | SymbolCategory = 'all';
  let q = '';

  const renderGrid = () => {
    const term = q.trim().toLocaleLowerCase();
    const list = mathSymbols.filter(item =>
      (cat === 'all' || item.category === cat) &&
      (!term || `${item.glyph} ${item.zhRead} ${item.enName} ${item.ipa} ${item.meaning} ${item.example}`.toLocaleLowerCase().includes(term))
    );
    countEl.textContent = `${list.length} 个符号`;
    grid.innerHTML = list.length ? list.map((item, idx) => `<article class="sym-card">
      <div class="sym-card-head">
        <span class="sym-glyph" aria-hidden="true">${esc(item.glyph)}</span>
        <div class="sym-pron">
          <strong>${esc(item.zhRead)}</strong>
          <span>${esc(item.enName)} · <code>${esc(item.ipa)}</code></span>
        </div>
        ${hasSpeech ? `<button type="button" class="sym-speak" data-speak-idx="${idx}" aria-label="朗读 ${esc(item.enName)}" title="点击语音朗读">🔊</button>` : ''}
      </div>
      <p class="sym-meaning">${esc(item.meaning)}</p>
      <div class="sym-example"><code>${esc(item.example)}</code></div>
      <div class="sym-chapters">${item.chapters.map(ch => `<a href="#/chapter/${ch}">第 ${ch} 章</a>`).join('')}</div>
    </article>`).join('') : '<div class="empty"><h3>没有匹配的符号</h3><p>换一个拼音、英文名或含义关键词试试。</p></div>';

    grid.querySelectorAll<HTMLButtonElement>('.sym-speak').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = list[Number(btn.dataset.speakIdx)];
        if (item) speakText(`${item.zhRead}，英文 ${item.enName}`);
      });
    });
  };

  root.querySelectorAll<HTMLButtonElement>('[data-sym-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      cat = (btn.dataset.symCat as 'all' | SymbolCategory) ?? 'all';
      root.querySelectorAll<HTMLButtonElement>('[data-sym-cat]').forEach(other => {
        const active = other === btn;
        other.classList.toggle('active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      renderGrid();
    });
  });

  searchInput.addEventListener('input', () => { q = searchInput.value; renderGrid(); });
  renderGrid();
}
