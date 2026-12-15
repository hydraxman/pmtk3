export type StageId = 'foundation' | 'supervised' | 'latent' | 'graphical' | 'inference';

export interface LearningStage {
  id: StageId;
  order: number;
  title: string;
  shortTitle: string;
  question: string;
  summary: string;
  chapters: string[];
}

export interface LearningTrack {
  id: string;
  name: string;
  audience: string;
  goal: string;
  chapters: string[];
}

export interface ChapterCurriculum {
  key: string;
  stage: StageId;
  shortTitle: string;
  prereqs: string[];
  why: string;
  pitfall: string;
  checkpoint: { q: string; a: string };
  formulaHtml: string;
}

export interface FeaturedDemoNote {
  id: string;
  chapter: string;
  zhTitle: string;
  focus: string;
  observe: string;
  takeaway: string;
}

export interface MethodComparisonTable {
  id: string;
  title: string;
  subtitle: string;
  columns: [string, string, string, string];
  rows: { chapter: string; method: string; assumption: string; strength: string; tradeoff: string }[];
}

export interface BridgeChapter {
  key: string;
  stage: StageId;
  shortTitle: string;
  english: string;
  prereqs: string[];
  note: string;
}

export const bridgeChapters: Record<string, BridgeChapter> = {
  '9': {
    key: '9', stage: 'supervised', shortTitle: '广义线性模型',
    english: 'Generalized linear models and the exponential family',
    prereqs: ['7', '8'],
    note: '一条直线如何同时描述气温、下雨的概率与茶馆的客流量？',
  },
  '20': {
    key: '20', stage: 'inference', shortTitle: '图模型精确推断',
    english: 'Exact inference for graphical models',
    prereqs: ['10', '17', '19'],
    note: '把沿途的历史合并成一条消息，哪些信息可以放心丢掉？',
  },
  '22': {
    key: '22', stage: 'inference', shortTitle: '进阶变分推断',
    english: 'More variational inference',
    prereqs: ['21'],
    note: '有环图里，怎样避免把自己传出去的消息又当作新证据？',
  },
};

export type InteractiveLabId = 'beta' | 'gaussian' | 'regression' | 'logistic' | 'sprinkler' | 'em' | 'pca' | 'kernel3d' | 'gp' | 'hmm' | 'mcmc' | 'deeplearning';

export const chapterInteractiveLab: Record<string, { id: InteractiveLabId; label: string }> = {
  '3': { id: 'beta', label: '动手调参：Beta–二项共轭更新' },
  '4': { id: 'gaussian', label: '3D 旋转切片：二维高斯条件分布' },
  '7': { id: 'regression', label: '动手调参：多项式与岭回归 λ' },
  '8': { id: 'logistic', label: '动手调参：逻辑回归边界与 L2 置信度' },
  '10': { id: 'sprinkler', label: '动手推理：Sprinkler 贝叶斯网络' },
  '11': { id: 'em', label: '动手步进：高斯混合 EM 迭代' },
  '12': { id: 'pca', label: '动手旋转：2D PCA 主成分降维' },
  '14': { id: 'kernel3d', label: '3D 升维切分：核技巧如何解开同心环' },
  '15': { id: 'gp', label: '点击加点：高斯过程后验与函数采样' },
  '17': { id: 'hmm', label: '动手解码：HMM 平滑与 Viterbi' },
  '24': { id: 'mcmc', label: '动手诊断：MCMC 步长与混合速度' },
  '28': { id: 'deeplearning', label: '3D 神经网络训练台：多层表示与反向传播' },
};

export const learningStages: LearningStage[] = [
  {
    id: 'foundation',
    order: 1,
    title: '概率与统计地基',
    shortTitle: '01 · 概率地基',
    question: '如何用数学语言表达不确定性并评估估计优劣？',
    summary: '对应 MLAPP 第 1–6 章：建立随机变量、常见离散与连续分布的直觉，并对比贝叶斯与频率学派两种统计推断框架。',
    chapters: ['1', '2', '3', '4', '5', '6'],
  },
  {
    id: 'supervised',
    order: 2,
    title: '监督预测与正则化',
    shortTitle: '02 · 监督预测',
    question: '如何从输入预测连续值或类别，同时避免过拟合？',
    summary: '对应 MLAPP 第 7–9、13–16 章：从线性与逻辑回归出发，经指数族 GLM 统一视角，延伸至 L1 稀疏、核方法、高斯过程与自适应基函数。',
    chapters: ['7', '8', '9', '13', '14', '15', '16'],
  },
  {
    id: 'latent',
    order: 3,
    title: '潜变量与无监督结构',
    shortTitle: '03 · 潜变量',
    question: '没有标签时，如何发现隐藏类别与低维规律？',
    summary: '对应 MLAPP 第 11–12、25、27 章：通过混合模型与 EM、PCA/SVD 降维、聚类及离散隐变量模型，揭示高维观测背后的低维结构。',
    chapters: ['11', '12', '25', '27'],
  },
  {
    id: 'graphical',
    order: 4,
    title: '图模型与序列动态',
    shortTitle: '04 · 图与序列',
    question: '如何刻画多变量依赖关系与随时间演化的状态？',
    summary: '对应 MLAPP 第 10、17–19、26 章：用有向图、无向场、隐马尔可夫模型与状态空间方程分解高维联合分布，并学习变量连边结构。',
    chapters: ['10', '17', '18', '19', '26'],
  },
  {
    id: 'inference',
    order: 5,
    title: '推断算法与深度表示',
    shortTitle: '05 · 推断与深度',
    question: '精确后验怎么算、算不动时如何逼近，以及怎样学习多层表示？',
    summary: '对应 MLAPP 第 20–24、28 章：从图模型精确推断过渡到变分优化、蒙特卡洛与 MCMC 近似采样，并衔接到深度多层表示。',
    chapters: ['20', '21', '22', '23', '24', '28'],
  },
];

export const learningTracks: LearningTrack[] = [
  {
    id: 'all',
    name: '全景体系',
    audience: '按原书顺序读完 28 章',
    goal: '下图按主题分组。选中一章看它的先修课，进入正文后可以按章号往下读。',
    chapters: learningStages.flatMap(stage => stage.chapters).sort((a, b) => Number(a) - Number(b)),
  },
  {
    id: 'starter',
    name: '核心入门主线',
    audience: '首次系统学习概率机器学习（9 章）',
    goal: '先打牢概率、高斯分布与偏差-方差直觉，再贯通回归、分类、混合模型 EM 与 PCA 降维。',
    chapters: ['1', '2', '4', '5', '6', '7', '8', '11', '12'],
  },
  {
    id: 'bayesian',
    name: '贝叶斯推断主线',
    audience: '聚焦后验推断、不确定性与近似计算（9 章）',
    goal: '从共轭先验更新出发，经贝叶斯回归与高斯过程，深入变分推断、蒙特卡洛与 MCMC 采样。',
    chapters: ['2', '3', '4', '5', '7', '15', '21', '23', '24'],
  },
  {
    id: 'graphical',
    name: '图模型与序列主线',
    audience: '关注结构化建模、时间序列与空间场（10 章）',
    goal: '理解有向/无向图因子分解，串联 HMM、卡尔曼滤波、图像去噪 MRF 与图结构学习。',
    chapters: ['2', '4', '10', '17', '18', '19', '20', '21', '22', '26'],
  },
  {
    id: 'nonlinear',
    name: '正则化与非线性主线',
    audience: '侧重预测建模与特征表示演进（8 章）',
    goal: '沿着 L2 岭回归 → L1 稀疏 → 核方法 → 高斯过程 → 树与神经网络看清非线性表达与泛化权衡。',
    chapters: ['6', '7', '8', '13', '14', '15', '16', '28'],
  },
];

export const chapterCurriculum: Record<string, ChapterCurriculum> = {
  '9': {
    ...bridgeChapters['9'],
    why: '第 7、8 章都先算一个线性得分 η。差别在于：得分如何变成均值？给定这个均值，观测又怎样波动？这两步分别由链接函数和条件分布回答。',
    pitfall: '泊松模型要求条件方差等于条件均值。如果同一时段的客流常常成团到达，先检查过度离散，不要只调整回归系数。',
    checkpoint: {
      q: '泊松回归里，营业半小时与两小时能直接比较人数吗？',
      a: '若单位时间到店率为 exp(xᵀβ)，时长 t 内的均值就是 t exp(xᵀβ)。取对数后多出 log t 这个偏移量，系数固定为 1。',
    },
    formulaHtml: '<span class="m-sym" data-sym="link">g(μ)</span> = <span class="m-sym" data-sym="eta">η = xᵀβ</span><span class="m-sep">,</span><span class="m-sym" data-sym="mu">μ = E[Y | x]</span>',
  },
  '20': {
    ...bridgeChapters['20'],
    why: '给定乙站状态，丙站就无须知道信是怎样到乙站的。把只依赖甲、乙的因子先相乘，对甲求和，得到只含乙的消息。这样改变运算顺序，不改变结果。',
    pitfall: '树上沿每条边来回传一次消息便可求出各节点的边缘分布。有环图仍可精确消元，但新因子的大小可能随诱导宽度指数增长。',
    checkpoint: {
      q: '四个二值叶节点连着一个中心。先消哪个变量更省空间？',
      a: '若只求某个叶子的边缘，先消其他叶子。消去叶子只给中心留一张两项表；先消中心则会把四个叶子连起来，产生 2⁴ 项的中间表。',
    },
    formulaHtml: '<span class="m-sym" data-sym="out">p(c)</span> = ∑<sub>b</sub> p(c | b) <span class="m-sym" data-sym="msg">[∑<sub>a</sub> p(b | a) p(a)]</span>',
  },
  '22': {
    ...bridgeChapters['22'],
    why: '树上的消息来自互不重叠的子树。在有环图中，照搬这套传法未必收敛。期望传播（EP）另问一个问题：若某个因子太难处理，能否保留它对均值和方差的影响？',
    pitfall: '矩匹配只保留指定统计量。高斯近似即使均值、方差都对，也可能给不可能发生的事件分配概率。EP 迭代不保证全局收敛。',
    checkpoint: {
      q: '把局部更新后的分布压成高斯，要怎样写回这个因子？',
      a: '用新高斯 q新 除以腔分布 q∖i 得到新近似因子（忽略常数）。所除的是其余因子已有的信息。高斯情形可直接相减自然参数。',
    },
    formulaHtml: '<span class="m-sym" data-sym="cavity">q<sub>∖i</sub> ∝ q / f̃<sub>i</sub></span><span class="m-sep">,</span><span class="m-sym" data-sym="tilt">p̂<sub>i</sub> ∝ f<sub>i</sub> q<sub>∖i</sub></span>',
  },
  '1': {
    key: '1', stage: 'foundation', shortTitle: '从数据到模型', prereqs: [],
    why: '先用真实案例建立机器学习的基本坐标系：区分监督与无监督任务、看懂特征维度与过拟合现象，再展开后续概率工具。',
    pitfall: '容易把训练集上的高准确率误认为模型已经学会规律；也常忽略高维空间中“距离失效”（维数灾难）对近邻方法的冲击。',
    checkpoint: {
      q: '如果把 MNIST 手写数字的所有图片按同一套固定规则打乱像素位置，kNN 分类器的准确率会大幅下降吗？',
      a: '若训练和测试共用一种排列，展平向量的欧氏距离不变。使用欧氏距离、同样预处理和并列处理规则的 kNN 会给出相同预测。局部卷积不具备这一保证。',
    },
    formulaHtml: '<span class="m-sym" data-sym="yhat"><var>ŷ</var></span> = <span class="m-sym" data-sym="fn"><span class="m-fn">f</span><sub><var>θ</var></sub>(<var>x</var>)</span><span class="m-sep">,</span><span class="m-sym" data-sym="prob"><span class="m-fn">p</span>(<var>y</var> | <var>x</var>, <var>θ</var>)</span>',
  },
  '2': {
    key: '2', stage: 'foundation', shortTitle: '概率基础', prereqs: ['1'],
    why: '数据自带噪声且样本永远有限，必须先统一联合概率、条件概率、边缘化与常见分布族的记号，后面所有模型才能落到实处。',
    pitfall: '常把连续概率密度值 p(x) 误当成“点概率”从而困惑为什么密度会大于 1；另需注意高斯的薄尾特性对异常值极其敏感。',
    checkpoint: {
      q: '在相同均值和方差下，为什么 Student-t 分布比高斯分布对离群点更稳健？',
      a: 'Student-t 分布具有更重的尾部（多项式衰减而非指数衰减），少量离群点不会产生极端负对数似然惩罚，因此拟合中心不会被大幅拉偏。',
    },
    formulaHtml: '<span class="m-sym" data-sym="post"><span class="m-fn">p</span>(<var>x</var> | <var>y</var>)</span> = <span class="m-frac"><span class="m-num"><span class="m-sym" data-sym="lik"><span class="m-fn">p</span>(<var>y</var> | <var>x</var>)</span> <span class="m-sym" data-sym="prior"><span class="m-fn">p</span>(<var>x</var>)</span></span><span class="m-den"><span class="m-sym" data-sym="ev"><span class="m-fn">p</span>(<var>y</var>)</span></span></span>',
  },
  '3': {
    key: '3', stage: 'foundation', shortTitle: '离散生成模型', prereqs: ['2'],
    why: '面对文本词袋、硬币抛掷等离散观测，先看最简明的生成式分类与 Beta-二项共轭更新，能以纯解析方式看清贝叶斯学习全流程。',
    pitfall: '朴素贝叶斯在特征强相关时会重复计入证据，导致预测概率过度自信（趋近 0 或 1），即便最终分类边界仍然可用。',
    checkpoint: {
      q: '在词袋文本分类中，如果某个词在训练集的某一类里从未出现，直接用最大似然估计会造成什么后果？',
      a: '该词条件概率会变成 0，连乘后把整篇含该词文档的后验概率直接清零；引入 Beta/Dirichlet 先验（拉普拉斯平滑）即可避免零概率陷阱。',
    },
    formulaHtml: '<span class="m-fn">p</span>(<var>y</var> | <var>x</var>) &propto; <span class="m-sym" data-sym="prior"><span class="m-fn">p</span>(<var>y</var>)</span> <span class="m-sym" data-sym="indep"><span class="m-op">&prod;<sub><var>j</var></sub></span> <span class="m-fn">p</span>(<var>x</var><sub><var>j</var></sub> | <var>y</var>)</span>',
  },
  '4': {
    key: '4', stage: 'foundation', shortTitle: '高斯模型', prereqs: ['2'],
    why: '连续多维数据最核心的解析工具就是多元正态分布——它的边缘分布、条件分布与线性变换依然封闭在高斯族内，是回归、滤波与高斯过程的基石。',
    pitfall: '维度高而样本少时，样本协方差矩阵极易奇异或特征值严重失真，此时直接求逆做判别分析（QDA）会剧烈过拟合，需要协方差收缩或共享协方差。',
    checkpoint: {
      q: '二维高斯分布中，如果两个变量协方差为 0，在等高线图上椭圆呈现什么姿态？条件分布会随观测值变化吗？',
      a: '椭圆主轴与坐标轴严格对齐（不倾斜）；对高斯分布而言，协方差为 0 等价于统计独立，因此观测其中一个变量不会改变另一个变量的均值和方差。',
    },
    formulaHtml: '<span class="m-fn">p</span>(<var>x</var>) &propto; <span class="m-fn">exp</span><span class="m-br">[</span>&minus;<span class="m-frac sm"><span class="m-num">1</span><span class="m-den">2</span></span>(<var>x</var> &minus; <span class="m-sym" data-sym="mu"><var>&mu;</var></span>)<sup>T</sup> <span class="m-sym" data-sym="sigma"><var>&Sigma;</var><sup>&minus;1</sup></span> (<var>x</var> &minus; <span class="m-sym" data-sym="mu"><var>&mu;</var></span>)<span class="m-br">]</span>',
  },
  '5': {
    key: '5', stage: 'foundation', shortTitle: '贝叶斯统计', prereqs: ['3', '4'],
    why: '点估计（MLE/MAP）只给出单个最优参数，忽略了参数本身的不确定性；本章系统展开后验预测、模型证据（边际似然）与贝叶斯决策理论。',
    pitfall: '常混淆“参数可信区间”与“新观测预测区间”，或误以为后验众数（MAP）在重参数化下保持不变（实际上 MAP 随变量变换而改变）。',
    checkpoint: {
      q: '在多项式回归的贝叶斯模型选择（边际似然）中，为什么最高次数的模型通常不会拿到最高的边际似然？',
      a: '过于复杂的模型必须把先验概率质量分散到极广的函数空间上，分配给实际观测数据的平均似然反而被稀释，这就是“贝叶斯奥卡姆剃刀”。',
    },
    formulaHtml: '<span class="m-fn">p</span>(<var>y</var>* | <var>D</var>) = <span class="m-op">&int;</span> <span class="m-sym" data-sym="lik"><span class="m-fn">p</span>(<var>y</var>* | <var>&theta;</var>)</span> <span class="m-sym" data-sym="post"><span class="m-fn">p</span>(<var>&theta;</var> | <var>D</var>)</span> d<var>&theta;</var>',
  },
  '6': {
    key: '6', stage: 'foundation', shortTitle: '频率学派统计', prereqs: ['2', '5'],
    why: '不设先验分布时，如何评估一个估计量好不好？频率学派从重复抽样视角给出偏差-方差分解、Bootstrap 误差评估与交叉验证选参原则。',
    pitfall: '95% 指在模型假设成立时，这种构造区间的方法具有 95% 的长期覆盖率。它不是看到本次区间后，给固定参数分配的后验概率。',
    checkpoint: {
      q: '随着岭回归正则化强度 λ 逐渐增大，估计量的偏差和方差分别朝哪个方向变化？',
      a: '权重被压向零，模型灵活性下降，因此偏差单调上升、方差单调下降；验证误差的最低点通常落在二者折中的中间区域。',
    },
    formulaHtml: '<span class="m-fn">MSE</span>(<var>&theta;&#770;</var>) = <span class="m-sym" data-sym="bias"><span class="m-fn">Bias</span>(<var>&theta;&#770;</var>)<sup>2</sup></span> + <span class="m-sym" data-sym="var"><span class="m-fn">Var</span>(<var>&theta;&#770;</var>)</span>',
  },
  '7': {
    key: '7', stage: 'supervised', shortTitle: '线性回归', prereqs: ['4', '5', '6'],
    why: '线性回归是最透明的监督预测模型：既能从几何投影、最小二乘优化理解，又能无缝对应到高斯似然与高斯先验（岭回归 / 贝叶斯线性回归）。',
    pitfall: '普通最小二乘默认高斯噪声，对单个异常点极其敏感（平方误差急剧放大）；此外做岭回归前若不标准化特征，惩罚尺度会失衡。',
    checkpoint: {
      q: '在贝叶斯线性回归的后验预测图中，为什么在没有训练样本的区域预测置信带会明显变宽？',
      a: '参数后验分布允许满足已有观测的多条直线/曲线同时存在，远离训练数据点时这些候选函数彼此发散，导致预测方差增大。',
    },
    formulaHtml: '<var>w&#770;</var> = <span class="m-fn">argmin</span><sub><var>w</var></sub> <span class="m-sym" data-sym="fit">&#8214;<var>y</var> &minus; <var>Xw</var>&#8214;<sub>2</sub><sup>2</sup></span> + <span class="m-sym" data-sym="reg"><var>&lambda;</var>&#8214;<var>w</var>&#8214;<sub>2</sub><sup>2</sup></span>',
  },
  '8': {
    key: '8', stage: 'supervised', shortTitle: '逻辑回归', prereqs: ['3', '7'],
    why: '线性回归的输出无界，不能直接表示类别概率；引入 sigmoid / softmax 链接函数后，我们得到直接建模条件概率 p(y|x) 的判别式线性分类器。',
    pitfall: '当两类样本完全线性可分且未加正则化时，逻辑回归的 MLE 权重会趋向无穷大，数值优化无法在有限点收敛。',
    checkpoint: {
      q: '与生成式分类（如 LDA）相比，逻辑回归放弃了建模 p(x|y)，这带来什么好处？',
      a: '不必对输入特征分布做强假设（例如各特征服从高斯或条件独立），可直接把模型容量集中在学习类别分界附近。',
    },
    formulaHtml: '<span class="m-fn">p</span>(<var>y</var>=1 | <var>x</var>) = <span class="m-sym" data-sym="sig"><span class="m-fn">&sigma;</span></span>(<span class="m-sym" data-sym="score"><var>w</var><sup>T</sup><var>x</var></span>)<span class="m-sep">,</span><span class="m-sym" data-sym="sig"><span class="m-fn">&sigma;</span>(<var>a</var>) = <span class="m-frac"><span class="m-num">1</span><span class="m-den">1 + <span class="m-fn">e</span><sup>&minus;<var>a</var></sup></span></span></span>',
  },
  '10': {
    key: '10', stage: 'graphical', shortTitle: '有向图模型', prereqs: ['2', '3'],
    why: '当变量达到几十上百维时，直接写联合概率表会产生指数爆炸；贝叶斯网络用有向无环图编码条件独立性，把联合分布拆成可计算的局部条件表。',
    pitfall: '有向边箭头只代表因式分解顺序，不自动等同于因果关系；且在观测到共同子节点（V 结构）时，原本独立的父节点会变得相关（解释消除）。',
    checkpoint: {
      q: '在 Alarm 这类多节点贝叶斯网络里，为什么增加图的稀疏性（减少父节点数）能大幅降低参数规模？',
      a: '每个离散节点的条件概率表规模随其父节点数呈指数增长；限制入度后，联合分布只需存储局部小表，总参数从指数级降为线性级。',
    },
    formulaHtml: '<span class="m-sym" data-sym="joint"><span class="m-fn">p</span>(<var>x</var><sub>1</sub>, &hellip;, <var>x</var><sub><var>n</var></sub>)</span> = <span class="m-op">&prod;<sub><var>i</var></sub></span> <span class="m-sym" data-sym="cpd"><span class="m-fn">p</span>(<var>x</var><sub><var>i</var></sub> | <span class="m-fn">pa</span>(<var>x</var><sub><var>i</var></sub>))</span>',
  },
  '11': {
    key: '11', stage: 'latent', shortTitle: '混合模型与 EM', prereqs: ['4', '5'],
    why: '单一高斯分布只能表示单峰团块，无法拟合多峰或多子群数据；引入离散潜变量形成混合模型，并用 EM 算法迭代求解缺失标签下的最大似然。',
    pitfall: '高斯混合模型的无约束 MLE 存在似然奇异性（某一分量缩到单个样本点时方差趋零、似然冲向正无穷），实际中必须加入 MAP 先验或方差下界。',
    checkpoint: {
      q: '如果用同一批数据但更换不同的随机初始化，EM 算法每次都会收敛到完全相同的聚类中心吗？',
      a: '不一定。EM 只保证每次迭代观测对数似然不下降，但目标函数非凸，不同初值常落入不同的局部最优解，通常需要多次重启取最优。',
    },
    formulaHtml: '<var>r</var><sub><var>ik</var></sub> = <span class="m-frac"><span class="m-num"><span class="m-sym" data-sym="pi"><var>&pi;</var><sub><var>k</var></sub></span> <span class="m-sym" data-sym="comp"><span class="m-fn">p</span>(<var>x</var><sub><var>i</var></sub> | <var>&theta;</var><sub><var>k</var></sub>)</span></span><span class="m-den"><span class="m-op sm">&sum;<sub><var>j</var></sub></span> <var>&pi;</var><sub><var>j</var></sub> <span class="m-fn">p</span>(<var>x</var><sub><var>i</var></sub> | <var>&theta;</var><sub><var>j</var></sub>)</span></span>',
  },
  '12': {
    key: '12', stage: 'latent', shortTitle: '潜在线性模型', prereqs: ['4', '11'],
    why: '离散潜变量把样本分进几个簇，而连续潜变量把高维数据投影到低维子空间——从经典 PCA/SVD 过渡到概率 PCA、因子分析与独立成分分析（ICA）。',
    pitfall: '普通 PCA 只保证重建方差最大，对特征尺度敏感且无法分辨非高斯独立源；因子分析与 PPCA 的关键差别在于噪声协方差是各向同性还是按维独立。',
    checkpoint: {
      q: '把一张自然图像的像素逐个随机打散，再按原尺寸排回去，为什么低秩压缩通常更难？',
      a: '原来相近的行列可能共享轮廓，打散后这类冗余往往减少。比较前 r 个奇异值的平方和占比，比例越低，同秩重建丢失的能量越多。',
    },
    formulaHtml: '<var>X</var> &approx; <span class="m-sym" data-sym="svd"><var>U</var>ᵣ <var>S</var>ᵣ <var>V</var>ᵣ<sup>T</sup></span><span class="m-sep">,</span><var>x</var> = <span class="m-sym" data-sym="load"><var>W</var><var>z</var></span> + <var>&mu;</var> + <span class="m-sym" data-sym="noise"><var>&epsilon;</var></span>',
  },
  '13': {
    key: '13', stage: 'supervised', shortTitle: '稀疏线性模型', prereqs: ['6', '7'],
    why: '高维特征中往往只有少数真正起作用；L2 岭回归只会把冗余权重缩小但很难归零，改用 L1 惩罚（Lasso）可在拟合的同时自动做特征筛选。',
    pitfall: '当一组预测特征高度共线性时，Lasso 往往任意挑出其中一个而把其余压成零，导致选出的特征子集在不同抽样下不稳定。',
    checkpoint: {
      q: '对比岭回归（L2）和 Lasso（L1）的正则化路径图，曲线在接近横轴零线时有什么肉眼可见的差异？',
      a: 'L2 路径光滑渐近趋零，几乎所有特征长期非零；L1 路径呈分段折线，系数会在有限惩罚强度处被精确截断为零，实现稀疏选择。',
    },
    formulaHtml: '<var>w&#770;</var> = <span class="m-fn">argmin</span><sub><var>w</var></sub> <span class="m-sym" data-sym="rss"><span class="m-frac sm"><span class="m-num">1</span><span class="m-den">2</span></span>&#8214;<var>y</var> &minus; <var>Xw</var>&#8214;<sub>2</sub><sup>2</sup></span> + <span class="m-sym" data-sym="l1"><var>&lambda;</var>&#8214;<var>w</var>&#8214;<sub>1</sub></span>',
  },
  '14': {
    key: '14', stage: 'supervised', shortTitle: '核方法', prereqs: ['7', '8', '9'],
    why: '线性边界分不开异或（XOR）或同心环这类非线性数据；核技巧用样本间相似度内积隐式进入高维甚至无穷维特征空间，驱动 SVM 与核岭回归。',
    pitfall: 'RBF 核的带宽 γ（或 1/ℓ²）与正则化 C 强烈耦合：γ 过大时每个样本都像孤岛，训练误差为零但测试泛化急剧崩溃。',
    checkpoint: {
      q: '在 RBF-SVM 的交叉验证热力图里，如果把带宽 γ 调得非常大，决策边界会呈现什么形状？',
      a: '核响应高度局部化，决策边界会紧贴每个训练点缩成零散小圈，呈现典型的严重过拟合形态。',
    },
    formulaHtml: '<span class="m-fn">k</span>(<var>x</var>, <var>x</var>&prime;) = <span class="m-fn">exp</span><span class="m-br">[</span>&minus;<span class="m-frac"><span class="m-num"><span class="m-sym" data-sym="dist">&#8214;<var>x</var> &minus; <var>x</var>&prime;&#8214;<sup>2</sup></span></span><span class="m-den">2<span class="m-sym" data-sym="ell"><var>&ell;</var><sup>2</sup></span></span></span><span class="m-br">]</span>',
  },
  '15': {
    key: '15', stage: 'supervised', shortTitle: '高斯过程', prereqs: ['4', '5', '14'],
    why: '把“参数上的先验”进一步推广为“整条函数上的高斯先验”，结合核函数即可在解析形式下同时给出非线性预测均值与逐点不确定性置信带。',
    pitfall: '标准精确高斯过程求解涉及 N×N 核矩阵求逆，计算复杂度为 O(N³)，样本量过大时需要稀疏诱导点或近似推断。',
    checkpoint: {
      q: '在高斯过程回归中，将核函数的长度尺度 ℓ 调小，同时保持训练点不变，后验样本函数和空白区置信带会怎么变？',
      a: '长度尺度越小，函数随输入变化越快、波动越剧烈；空白区很快脱离附近观测点的相关范围，因此均值迅速回落先验且置信带更早扩张。',
    },
    formulaHtml: '<var>&mu;</var><sub>*</sub> = <span class="m-sym" data-sym="kcross"><var>K</var><sub>*<var>X</var></sub></span>(<span class="m-sym" data-sym="kmat"><var>K</var><sub><var>XX</var></sub></span> + <span class="m-sym" data-sym="noise"><var>&sigma;</var><sup>2</sup><var>I</var></span>)<sup>&minus;1</sup><var>y</var>',
  },
  '16': {
    key: '16', stage: 'supervised', shortTitle: '自适应基函数', prereqs: ['7', '8', '14'],
    why: '固定基函数或人工选核往往受限于先验假设；决策树、提升法与多层神经网络直接从数据中学习基函数形状，能自适应拟合复杂分片与平滑非线性。',
    pitfall: '未剪枝的深决策树或过宽网络可以几乎零误差记住训练噪声；调节深度、权重衰减和早停比盲目堆容量更关键。',
    checkpoint: {
      q: '对比决策树和 RBF 核分类器在二维平面上的决策边界，几何形态有什么根本区别？',
      a: '标准决策树每次按单一坐标轴阈值切分，决策边界由水平和垂直线段拼成矩形块；RBF 核方法则产生平滑弯曲的等高线边界。',
    },
    formulaHtml: '<span class="m-fn">f</span>(<var>x</var>) = <span class="m-op">&sum;<sub><var>k</var></sub></span> <span class="m-sym" data-sym="weight"><var>w</var><sub><var>k</var></sub></span> <span class="m-sym" data-sym="basis"><span class="m-fn">&phi;</span><sub><var>k</var></sub>(<var>x</var>; <var>&theta;</var><sub><var>k</var></sub>)</span>',
  },
  '17': {
    key: '17', stage: 'graphical', shortTitle: '马尔可夫与 HMM', prereqs: ['2', '10', '11'],
    why: '独立同分布假设在语音、文本、股价等序列数据上失效；隐马尔可夫模型把混合模型沿时间轴串联，通过转移矩阵和动态规划推断隐藏状态序列。',
    pitfall: '常把“每个时刻各自后验概率最大的状态”误以为就是“整体联合概率最高的路径（Viterbi 路径）”，二者在存在非法或低概率转移时可能不一致。',
    checkpoint: {
      q: '在“偶尔作弊的赌场（Dishonest Casino）”实验里，为什么平滑（前向-后向）比滤波（仅前向）判断作弊区间更准？',
      a: '滤波只用截至当前时刻的历史掷骰结果，刚切换成作弊骰子时反应滞后；平滑同时利用了后续连续掷出 6 点的未来证据，能更准确定位切换点。',
    },
    formulaHtml: '<var>α</var>ₜ(<var>j</var>) = <span class="m-sym" data-sym="emit"><span class="m-fn">p</span>(<var>y</var>ₜ | <var>z</var>ₜ=<var>j</var>)</span> <span class="m-op">&sum;<sub><var>i</var></sub></span> <var>α</var>ₜ₋₁(<var>i</var>) <span class="m-sym" data-sym="trans"><var>A</var><sub><var>ij</var></sub></span>',
  },
  '18': {
    key: '18', stage: 'graphical', shortTitle: '状态空间模型', prereqs: ['4', '17'],
    why: '当隐藏状态不是离散类别而是连续位置、速度或漂移趋势时，将 HMM 推广到连续高斯动力学，即得到可用卡尔曼滤波与 RTS 平滑精确求解的状态空间模型。',
    pitfall: '观测噪声与过程噪声方差比例设错时，滤波要么过度信任带噪测量（轨迹抖动），要么过度依赖动力学先验（拐弯严重滞后）。',
    checkpoint: {
      q: '在二维卡尔曼目标追踪图中，滤波轨迹与带噪观测点相比有哪些直观改进？',
      a: '滤波利用恒速/平滑运动模型抑住了单步测量抖动，使估计轨迹更接近真实路径；引入未来观测做平滑后，转折处的误差会进一步缩小。',
    },
    formulaHtml: '<var>x</var><sub><var>t</var></sub> = <span class="m-sym" data-sym="dyn"><var>A</var><var>x</var><sub><var>t</var>&minus;1</sub> + <var>&epsilon;</var><sub><var>t</var></sub></span><span class="m-sep">,</span><var>y</var><sub><var>t</var></sub> = <span class="m-sym" data-sym="obs"><var>C</var><var>x</var><sub><var>t</var></sub> + <var>&eta;</var><sub><var>t</var></sub></span>',
  },
  '19': {
    key: '19', stage: 'graphical', shortTitle: '无向图模型', prereqs: ['10'],
    why: '图像像素邻域、社交网络等相互对称的约束天然没有方向；无向图模型（MRF / Ising 场）用势函数与能量定义全局偏好，天然适合空间结构建模。',
    pitfall: '配分函数 Z 需要对所有状态组合求和，网格稍大即无法精确计算，这直接催生了第 21–24 章的变分与采样近似推断。',
    checkpoint: {
      q: '在二维 Ising 模型的吉布斯采样图里，增大相邻像素耦合强度 J 会让采样出的黑白图案发生什么变化？',
      a: '相邻像素趋向保持同号，黑白杂点迅速融合成大块连通区域；当 J 超过相变临界值后，整张图会趋向被单一颜色主导。',
    },
    formulaHtml: '<span class="m-fn">p</span>(<var>x</var>) = <span class="m-frac"><span class="m-num"><span class="m-sym" data-sym="energy"><span class="m-fn">exp</span>(&minus;<span class="m-fn">E</span>(<var>x</var>))</span></span><span class="m-den"><span class="m-sym" data-sym="part"><var>Z</var></span></span></span><span class="m-sep">,</span><span class="m-sym" data-sym="part"><var>Z</var> = <span class="m-op">&sum;<sub><var>x</var></sub></span> <span class="m-fn">exp</span>(&minus;<span class="m-fn">E</span>(<var>x</var>))</span>',
  },
  '21': {
    key: '21', stage: 'inference', shortTitle: '变分推断', prereqs: ['5', '11', '20'],
    why: '复杂潜变量模型与大网格 MRF 的精确后验积分算不动；变分推断把“求积分”转化为“在易处理分布族 q 里最大化证据下界 ELBO 的优化问题”。',
    pitfall: '平均场变分最小化反向 KL(q‖p)，倾向于锁定真实后验的单个峰（mode-seeking），因此通常会系统性低估后验方差和变量间相关性。',
    checkpoint: {
      q: '对比正向 KL(p‖q) 与反向 KL(q‖p) 逼近双峰分布的等高线图，单高斯近似 q 分别停在哪里？',
      a: '正向 KL(p‖q) 为避免在 p 高密度处概率为零，会把 q 拉宽盖住两个峰（均值落在两峰之间低谷）；反向 KL(q‖p) 则只紧贴其中一个峰。',
    },
    formulaHtml: '<span class="m-fn">ELBO</span>(<var>q</var>) = <span class="m-sym" data-sym="joint"><span class="m-fn">E</span><sub><var>q</var></sub>[<span class="m-fn">log</span> <span class="m-fn">p</span>(<var>x</var>, <var>z</var>)]</span> <span class="m-sym" data-sym="ent">&minus; <span class="m-fn">E</span><sub><var>q</var></sub>[<span class="m-fn">log</span> <span class="m-fn">q</span>(<var>z</var>)]</span>',
  },
  '23': {
    key: '23', stage: 'inference', shortTitle: '蒙特卡洛推断', prereqs: ['2', '5'],
    why: '相比变分推断的有偏确定性近似，蒙特卡洛直接通过随机样本均值逼近复杂期望与积分，在样本量趋于无穷时保证渐近无偏。',
    pitfall: '拒绝采样与重要性采样在高维空间极易失效：提议分布稍有错配就会导致接受率趋近于零，或权重集中在极少数样本上。',
    checkpoint: {
      q: '在蒙特卡洛精度实验中，如果想把均值估计的标准误差缩小到原来的 1/10，需要把独立样本量扩大多少倍？',
      a: '100 倍。因为独立同分布蒙特卡洛标准误差按 σ / √N 下降，误差缩为 1/10 对应样本量扩大 10² = 100 倍。',
    },
    formulaHtml: '<span class="m-fn">E</span>[<span class="m-fn">f</span>(<var>X</var>)] &approx; <span class="m-sym" data-sym="avg"><span class="m-frac"><span class="m-num">1</span><span class="m-den"><var>N</var></span></span> <span class="m-op">&sum;<sub><var>i</var>=1</sub><sup><var>N</var></sup></span></span> <span class="m-sym" data-sym="sample"><span class="m-fn">f</span>(<var>x</var><sub><var>i</var></sub>)</span>',
  },
  '24': {
    key: '24', stage: 'inference', shortTitle: 'MCMC 采样', prereqs: ['17', '23'],
    why: '高维目标分布难以直接构造全局提议分布做独立采样；MCMC 改为构造以目标后验为平稳分布的马尔可夫链（MH、Gibbs、切片采样），只需知道未归一化密度。',
    pitfall: '样本之间存在自相关：仅靠跑很多步并不等于有效样本量高；在多峰分布上，步长不合适会让链长期困在单个峰内产生“假收敛”。',
    checkpoint: {
      q: '在二维强相关高斯分布上做 Gibbs 采样时，为什么采样轨迹会呈现出锯齿状的缓慢移动？',
      a: 'Gibbs 每次只能沿单个坐标轴做条件采样，当两维高度相关时，椭圆非常细长，每步只能在窄带内挪动很小距离，导致高度自相关。',
    },
    formulaHtml: '<span class="m-fn">a</span>(<var>x</var> &rarr; <var>x</var>&prime;) = <span class="m-fn">min</span><span class="m-br">[</span>1, <span class="m-frac"><span class="m-num"><span class="m-sym" data-sym="target"><var>&pi;</var>(<var>x</var>&prime;)</span> <span class="m-sym" data-sym="prop"><span class="m-fn">q</span>(<var>x</var> | <var>x</var>&prime;)</span></span><span class="m-den"><span class="m-sym" data-sym="target"><var>&pi;</var>(<var>x</var>)</span> <span class="m-sym" data-sym="prop"><span class="m-fn">q</span>(<var>x</var>&prime; | <var>x</var>)</span></span></span><span class="m-br">]</span>',
  },
  '25': {
    key: '25', stage: 'latent', shortTitle: '聚类', prereqs: ['11', '14'],
    why: '从参数化高斯混合拓展到非参数与几何视角：层次聚类给出多粒度合并树，谱聚类处理非凸流形簇，狄利克雷过程混合（DPM）让簇数随数据自适应增长。',
    pitfall: '聚类没有统一客观“真标签”：换一种距离度量或特征缩放方式，簇划分可能截然不同；k-means 遇到非球形环形簇会直接切碎。',
    checkpoint: {
      q: '面对两个套在一起的同心圆簇，k-means 和谱聚类分别会产生怎样的切分结果？',
      a: 'k-means 只能画直线（Voronoi）切分，会把内外两环拦腰劈开；谱聚类先用相似度图拉普拉斯做特征嵌入，能准确按连通流形把内外环分开。',
    },
    formulaHtml: '<span class="m-fn">min</span><sub><span class="m-sym" data-sym="assign"><var>c</var></span>,<span class="m-sym" data-sym="center"><var>&mu;</var></span></sub> <span class="m-op">&sum;<sub><var>i</var></sub></span> &#8214;<var>x</var><sub><var>i</var></sub> &minus; <span class="m-sym" data-sym="center"><var>&mu;</var><sub><span class="m-sym" data-sym="assign"><var>c</var><sub><var>i</var></sub></span></sub></span>&#8214;<sup>2</sup>',
  },
  '26': {
    key: '26', stage: 'graphical', shortTitle: '图结构学习', prereqs: ['10', '13', '19'],
    why: '前面章节默认图结构已知、只需估计参数；在基因调控或词共现分析里，连接关系本身未知，需要结合互信息树（Chow-Liu）与稀疏惩罚（Graphical Lasso）从数据反推图结构。',
    pitfall: '样本有限时，学出的边对正则化阈值高度敏感；此外观测相关性或偏相关网络依然不能替代干预实验来直接证明因果方向。',
    checkpoint: {
      q: '在 Graphical Lasso 精度矩阵估计中，提高 L1 惩罚参数 λ 会如何改变学出来的无向图？',
      a: '越来越多精度矩阵非对角元素被压缩为精确的 0，图上的连边数量单调减少，只保留条件相关性最强的骨架连接。',
    },
    formulaHtml: '<var>&theta;&#770;</var> = <span class="m-fn">argmin</span><sub><var>&theta;</var></sub> <span class="m-br">{</span><span class="m-sym" data-sym="nll">&minus;<var>&#8467;</var>(<var>&theta;</var>; <var>D</var>)</span> + <span class="m-sym" data-sym="sparse"><var>&lambda;</var>&#8214;<var>&theta;</var><sub>edges</sub>&#8214;<sub>1</sub></span><span class="m-br">}</span>',
  },
  '27': {
    key: '27', stage: 'latent', shortTitle: '离散潜变量模型', prereqs: ['3', '11', '12'],
    why: '将混合模型与矩阵分解推广到文档主题（LDA）与协同过滤推荐（Netflix 评分矩阵），用低维潜话题或潜因子解释大规模稀疏离散交互数据。',
    pitfall: '主题数或因子维数过高会在训练集上不断拉高似然，但在留出文档困惑度（perplexity）或测试 RMSE 上反而恶化。',
    checkpoint: {
      q: '在 LDA 主题模型中，为什么单篇文档可以同时属于多个主题，而朴素混合模型不行？',
      a: '朴素混合模型为整篇文档只分配一个隐类别；LDA 允许文档先采样一个主题比例向量，再为文档中的每个词单独采样所属主题。',
    },
    formulaHtml: '<span class="m-fn">p</span>(<var>x</var>) = <span class="m-op">&sum;<sub><var>z</var></sub></span> <span class="m-sym" data-sym="zprior"><span class="m-fn">p</span>(<var>z</var>)</span> <span class="m-sym" data-sym="zemit"><span class="m-fn">p</span>(<var>x</var> | <var>z</var>)</span>',
  },
  '28': {
    key: '28', stage: 'inference', shortTitle: '深度学习', prereqs: ['8', '16', '19'],
    why: '手工设计特征与浅层核方法在图像、语音等高维感知任务上遇到瓶颈；多层非线性网络逐级组合出层次表示，将全书的优化、正则化与能量模型汇合在一起。',
    pitfall: '官方 bookDemos 第 28 章目录仅收录了 1 个非图形基线（MNIST 1NN）；本页下方「延伸视觉实验」已汇总仓库中 RBM、深度信念网络与多层感知机的实际可视化实验供对照。',
    checkpoint: {
      q: '为什么多层网络逐层提取特征比直接在原始像素上做 1-近邻（1NN）泛化能力更强？',
      a: '原始像素空间的欧氏距离对轻微平移、缩放和形变高度敏感；多层表示通过共享局部权重和逐级抽象，学出对形变更稳健的语义空间。',
    },
    formulaHtml: '<span class="m-sym" data-sym="hid"><var>h</var><sup>(<var>l</var>)</sup></span> = <span class="m-sym" data-sym="act"><span class="m-fn">&phi;</span></span>(<span class="m-sym" data-sym="lin"><var>W</var><sup>(<var>l</var>)</sup> <var>h</var><sup>(<var>l</var>&minus;1)</sup> + <var>b</var><sup>(<var>l</var>)</sup></span>)',
  },
};

export interface SymbolGloss {
  id: string;
  token: string;
  meaning: string;
}

export const chapterSymbols: Record<string, SymbolGloss[]> = {
  '9': [
    { id: 'link', token: 'g', meaning: '链接函数，把均值映到线性得分' },
    { id: 'eta', token: 'η', meaning: '线性预测子，特征与系数的内积' },
    { id: 'mu', token: 'μ', meaning: '固定输入时观测的期望' },
  ],
  '20': [
    { id: 'out', token: 'p(c)', meaning: '丙站所求状态的边缘概率' },
    { id: 'msg', token: 'm(b)', meaning: '括号内对甲求和，给每个乙站状态留一个数' },
  ],
  '22': [
    { id: 'cavity', token: 'q∖i', meaning: '腔分布，去掉第 i 个旧近似因子' },
    { id: 'tilt', token: 'p̂ᵢ', meaning: '倾斜分布，乘回真实因子并归一化' },
  ],
  '1': [
    { id: 'yhat', token: 'ŷ', meaning: '点预测输出：回归连续值或分类类别标签' },
    { id: 'fn', token: 'f_θ(x)', meaning: '带参数 θ 的预测函数，从输入特征 x 映射到输出' },
    { id: 'prob', token: 'p(y | x, θ)', meaning: '概率预测分布：同时表达预测结果与不确定性' },
  ],
  '2': [
    { id: 'post', token: 'p(x | y)', meaning: '后验概率：观测证据 y 后对假设 x 的更新判断' },
    { id: 'lik', token: 'p(y | x)', meaning: '似然：假设 x 成立时生成观测 y 的概率' },
    { id: 'prior', token: 'p(x)', meaning: '先验概率：看到数据前对 x 的初始信念' },
    { id: 'ev', token: 'p(y)', meaning: '证据 / 归一化常数（须大于 0）' },
  ],
  '3': [
    { id: 'prior', token: 'p(y)', meaning: '类别先验概率：各类在总体中的基础占比' },
    { id: 'indep', token: '∏ⱼ p(xⱼ | y)', meaning: '条件独立连乘：朴素贝叶斯假定给定类别时各特征互不影响' },
  ],
  '4': [
    { id: 'mu', token: 'μ', meaning: '均值向量：决定分布椭圆的中心位置' },
    { id: 'sigma', token: 'Σ', meaning: '正定协方差矩阵：决定椭圆倾斜方向与展宽' },
  ],
  '5': [
    { id: 'lik', token: 'p(y* | θ)', meaning: '给定参数 θ 时对新观测 y* 的预测分布' },
    { id: 'post', token: 'p(θ | D)', meaning: '基于已观测数据 D 得到的参数后验分布' },
  ],
  '6': [
    { id: 'bias', token: 'Bias(θ̂)²', meaning: '平方偏差：估计均值与真值之间的系统性偏离' },
    { id: 'var', token: 'Var(θ̂)', meaning: '估计方差：不同重复抽样之间结果的波动幅度' },
  ],
  '7': [
    { id: 'fit', token: '‖y − Xw‖₂²', meaning: '残差平方和：衡量模型对训练观测的拟合程度' },
    { id: 'reg', token: 'λ‖w‖₂²', meaning: 'L2 正则项：λ 越大权重收缩越强，通常不惩罚截距' },
  ],
  '8': [
    { id: 'score', token: 'wᵀx', meaning: '线性判别得分：等于 0 时对应 0.5 决策超平面' },
    { id: 'sig', token: 'σ(a)', meaning: 'Sigmoid 函数：把任意实数单调压缩进 (0, 1) 概率区间' },
  ],
  '10': [
    { id: 'joint', token: 'p(x₁, …, xₙ)', meaning: '高维联合概率分布：直接枚举会呈指数爆炸' },
    { id: 'cpd', token: 'p(xᵢ | pa(xᵢ))', meaning: '局部条件概率表：每个节点仅依赖其直接父节点集合' },
  ],
  '11': [
    { id: 'pi', token: 'πₖ', meaning: '第 k 个潜分量的先验混合权重' },
    { id: 'comp', token: 'p(xᵢ | θₖ)', meaning: '样本 i 在第 k 个分量下的似然密度' },
  ],
  '12': [
    { id: 'svd', token: 'Uᵣ Sᵣ Vᵣᵀ', meaning: '截断奇异值分解：仅保留前 r 个最大奇异值主方向' },
    { id: 'load', token: 'Wz', meaning: '载荷矩阵 W 将低维连续潜变量 z 线性映射到观测空间' },
    { id: 'noise', token: 'ε', meaning: '观测噪声：PPCA 设各向同性，因子分析允许按维不同方差' },
  ],
  '13': [
    { id: 'rss', token: '½‖y − Xw‖₂²', meaning: '数据拟合项：衡量线性模型对观测响应的残差' },
    { id: 'l1', token: 'λ‖w‖₁', meaning: 'L1 稀疏惩罚：原点不可微，可将冗余特征权重精确压成 0' },
  ],
  '14': [
    { id: 'dist', token: '‖x − x′‖²', meaning: '两样本的平方欧氏距离：越近则核相似度越高' },
    { id: 'ell', token: 'ℓ', meaning: '长度尺度（带宽）：越小边界越局部曲折，越大越平滑' },
  ],
  '15': [
    { id: 'kcross', token: 'K_*X', meaning: '测试点与训练点之间的核相似度矩阵' },
    { id: 'kmat', token: 'K_XX', meaning: '训练点之间的 N×N 核协方差矩阵' },
    { id: 'noise', token: 'σ²I', meaning: '观测噪声方差对角项：决定曲线不必死穿每个噪声点' },
  ],
  '16': [
    { id: 'weight', token: 'wₖ', meaning: '输出层线性组合权重' },
    { id: 'basis', token: 'φₖ(x; θₖ)', meaning: '自适应基函数：由数据学习的决策树区域或神经网络隐单元' },
  ],
  '17': [
    { id: 'emit', token: 'p(yₜ | zₜ = j)', meaning: '发射概率：隐藏状态 j 生成当前观测 yₜ 的概率' },
    { id: 'trans', token: 'Aᵢⱼ', meaning: '状态转移概率：从上一时刻状态 i 跳到状态 j' },
  ],
  '18': [
    { id: 'dyn', token: 'Axₜ₋₁ + εₜ', meaning: '状态转移方程：描述连续隐状态随时间演化的动力学与过程噪声' },
    { id: 'obs', token: 'Cxₜ + ηₜ', meaning: '观测方程：将隐状态投影到带噪传感器测量值 yₜ' },
  ],
  '19': [
    { id: 'energy', token: 'exp(−E(x))', meaning: '玻尔兹曼未归一化权重：能量 E(x) 越低，构型越受偏好' },
    { id: 'part', token: 'Z', meaning: '配分函数（归一化常数）：对全部构型求和，大网格下难精确算' },
  ],
  '21': [
    { id: 'joint', token: 'E_q[log p(x, z)]', meaning: '期望完整对数似然：鼓励 q 贴合高概率联合区域' },
    { id: 'ent', token: '−E_q[log q(z)]', meaning: '近似分布 q 的熵：防止 q 过度坍缩为单点' },
  ],
  '23': [
    { id: 'avg', token: '(1/N) ∑', meaning: '样本平均算子：独立样本下标准误差按 σ / √N 下降' },
    { id: 'sample', token: 'f(xᵢ)', meaning: '从目标分布采出的第 i 个随机样本上的被积函数值' },
  ],
  '24': [
    { id: 'target', token: 'π(x′) / π(x)', meaning: '目标未归一化密度之比：无需计算难算的归一化常数 Z' },
    { id: 'prop', token: 'q(x | x′) / q(x′ | x)', meaning: 'Hastings 校正项：补偿非对称提议分布的偏向' },
  ],
  '25': [
    { id: 'assign', token: 'cᵢ', meaning: '样本 i 被分配到的离散簇编号' },
    { id: 'center', token: 'μₖ', meaning: '第 k 个簇的中心向量（质心）' },
  ],
  '26': [
    { id: 'nll', token: '−ℓ(θ; D)', meaning: '负对数似然（或伪似然）：衡量图模型对数据的拟合度' },
    { id: 'sparse', token: 'λ‖θ_edges‖₁', meaning: '边参数 L1 稀疏惩罚：压零弱依赖边以恢复稀疏图骨架' },
  ],
  '27': [
    { id: 'zprior', token: 'p(z)', meaning: '离散潜类别或主题比例先验分布' },
    { id: 'zemit', token: 'p(x | z)', meaning: '给定潜状态 z 时离散观测（词袋/二值特征）的生成分布' },
  ],
  '28': [
    { id: 'hid', token: 'h⁽ˡ⁾', meaning: '第 l 层学到的抽象隐层表示向量' },
    { id: 'act', token: 'φ', meaning: '逐元素非线性激活函数（如 ReLU / tanh / sigmoid）' },
    { id: 'lin', token: 'W⁽ˡ⁾h⁽ˡ⁻¹⁾ + b⁽ˡ⁾', meaning: '对上一层特征施加的仿射线性变换' },
  ],
};

export const extraFormulaHtml: Record<string, string> = {
  optimization: '<var>&theta;</var><sub><var>t</var>+1</sub> = <var>&theta;</var><sub><var>t</var></sub> &minus; <var>&alpha;</var><sub><var>t</var></sub> &nabla;<span class="m-fn">f</span>(<var>&theta;</var><sub><var>t</var></sub>)',
  computation: '(<var>f</var> * <var>g</var>)[<var>n</var>] = <span class="m-op">&sum;<sub><var>k</var></sub></span> <var>f</var>[<var>k</var>] <var>g</var>[<var>n</var> &minus; <var>k</var>]',
};

// Curated teaching spotlights across chapters (verified against official chapter mappings).
export const featuredDemos: FeaturedDemoNote[] = [
  { id: 'shuffledDigitsDemo', chapter: '1', zhTitle: '打乱像素的 MNIST 数字',
    focus: '对比同一组 9 张手写数字在“正常像素排列”与“全局固定随机打乱像素”下的图像。',
    observe: '图 1 变成人眼完全无法辨认的雪花噪点，但标签与图 2 的清晰数字一一对应。',
    takeaway: '若训练和测试共用同一个置换，展平向量的欧氏距离保持不变。欧氏 kNN 的邻居也不变。' },
  { id: 'knnClassifyDemo', chapter: '1', zhTitle: 'k 近邻决策边界随 K 的变化',
    focus: '在二维多类散点上对比不同近邻数 K 对分类边界平滑度的影响。',
    observe: 'K 很小时边界锯齿状紧贴单个样本，容易形成孤岛；K 增大后边界显著平滑但可能误吞局部少数点。',
    takeaway: '直观展现模型复杂度与偏差-方差权衡：小 K 低偏差高方差，大 K 高偏差低方差。' },
  { id: 'curseDimensionality', chapter: '1', zhTitle: '维数灾难的几何直观',
    focus: '观察随着特征维度 D 增加，想在超立方体中框住固定比例样本需要多长的边长。',
    observe: '高维下即使只覆盖 10% 的体积，每条边也必须伸展到接近整个区间长度。',
    takeaway: '高维空间里“局部邻域”不再局部，单纯靠距离找近邻会迅速失效。' },

  { id: 'centralLimitDemo', chapter: '2', zhTitle: '中心极限定理收敛过程',
    focus: '对非高斯的均匀分布样本分别取 N = 1, 2, 10 个求均值，观察均值直方图形状。',
    observe: '从 N = 1 的平顶分布到 N = 2 的三角分布，再到 N = 10 时已几乎贴合钟形高斯曲线。',
    takeaway: '大量独立微小随机效应叠加后普遍趋近正态分布，这是高斯模型广泛有效的根本原因。' },
  { id: 'robustDemo', chapter: '2', zhTitle: '高斯、Student-t 与拉普拉斯的稳健性对比',
    focus: '在正常数据里人为加入少量极端离群点，对比三种分布的极大似然拟合曲线。',
    observe: '高斯分布的中心被离群点明显拉偏且方差暴涨，而重尾的 Student-t 与拉普拉斯依然紧贴主体峰。',
    takeaway: '分布尾部的衰减速度决定了模型对异常值的敏感度。' },
  { id: 'gaussPlot2Ddemo', chapter: '2', zhTitle: '二维高斯协方差与等高线形态',
    focus: '对比全协方差、对角协方差和球形协方差三种矩阵对应的二维密度曲面与等高椭圆。',
    observe: '非对角项决定椭圆倾斜方向（相关性），对角项控制沿两轴拉伸尺度。',
    takeaway: '记住“均值定位置、协方差定形状与旋转”，就读懂了多元正态分布的几何意义。' },

  { id: 'binomialBetaPosteriorDemo', chapter: '3', zhTitle: 'Beta-二项共轭后验更新',
    focus: '对比不同强度的 Beta 先验在看到同一批二项观测数据后的后验分布变化。',
    observe: '后验峰值落在先验均值与数据频率之间，且先验伪计数越大，后验被拉向先验越明显。',
    takeaway: '共轭先验让贝叶斯更新退化为简单的“先验计数 + 观测计数”。' },
  { id: 'naiveBayesBowDemo', chapter: '3', zhTitle: '词袋朴素贝叶斯文本分类',
    focus: '查看两类新闻组文档中各个词条的条件出现概率 p(xⱼ=1 | y=c)。',
    observe: '不同类别下高频特征词分布差异明显，极少数高互信息关键词即可支撑较高分类精度。',
    takeaway: '即便词间独立假设很粗糙，生成式朴素贝叶斯在稀疏高维文本上依然高效实用。' },

  { id: 'gaussCondition2Ddemo2', chapter: '4', zhTitle: '二维高斯条件分布切片',
    focus: '给定二维相关高斯的一维观测值 x₂，观察另一维条件分布 p(x₁ | x₂) 的变化。',
    observe: '条件分布依然是高斯，但均值随相关性偏移，且条件方差严格小于原来的边缘方差。',
    takeaway: '观测相关变量不仅更新点预测，还会系统性地压缩剩余不确定性。' },
  { id: 'discrimAnalysisDboundariesDemo', chapter: '4', zhTitle: 'LDA 与 QDA 判别边界对比',
    focus: '对比各高斯类别共享协方差（LDA）与各自独立协方差（QDA）诱导出的分类边界。',
    observe: '共享协方差产生严格直线分界，独立协方差则产生二次曲线（抛物线/双曲线）分界。',
    takeaway: '边界是否弯曲完全取决于各类协方差矩阵是否相同。' },
  { id: 'sensorFusion2d', chapter: '4', zhTitle: '二维高斯传感器融合',
    focus: '把两个具有不同方向误差椭圆的传感器观测按贝叶斯规则融合。',
    observe: '融合后的后验椭圆落在两个观测的交叉重叠带，在两个方向上都比任一单传感器更窄。',
    takeaway: '高斯相乘就是按精度矩阵（协方差逆）加权融合，信息越多不确定性越小。' },

  { id: 'linregEbModelSelVsN', chapter: '5', zhTitle: '贝叶斯边际似然模型选择',
    focus: '随样本量 N 增长，比较不同次数多项式的对数边际似然（模型证据）与拟合曲线。',
    observe: '样本少时模型证据偏好简单模型；样本增多后正确次数模型胜出，过复杂模型因惩罚自动落后。',
    takeaway: '边际似然无需划分验证集即可内置复杂度惩罚，体现贝叶斯奥卡姆剃刀。' },
  { id: 'betaHPD', chapter: '5', zhTitle: '等尾可信区间 vs 最高后验密度区间',
    focus: '在偏态 Beta 后验上对比中心 95% 区间与最高后验密度（HPD）区间。',
    observe: '偏态分布下 HPD 区间更短，且区间内每一点的后验密度都高于区间外。',
    takeaway: '非对称或多峰后验下，只看均值和对称误差条会误导对高概率区域的判断。' },

  { id: 'biasVarModelComplexity3', chapter: '6', zhTitle: '岭回归中的偏差-方差分解',
    focus: '改变 L2 正则化系数 λ，在多组重复抽样数据集上绘制拟合曲线族与平均拟合。',
    observe: 'λ 很小时各次抽样曲线剧烈摆动（高方差）但平均贴近真值；λ 很大时曲线高度一致但系统性偏平（高偏差）。',
    takeaway: '这是全书最直观的偏差-方差权衡图：最优 λ 位于方差下降与偏差上升的交汇处。' },
  { id: 'linregPolyVsRegDemo', chapter: '6', zhTitle: '交叉验证与经验贝叶斯选 λ',
    focus: '同时观察训练误差、测试误差与 5 折交叉验证误差随正则化强度 λ 的 U 形变化曲线。',
    observe: '训练误差随 λ 减小单调下降，而交叉验证误差在中间呈现清晰谷底并与真实测试最优点接近。',
    takeaway: '用留出折评估泛化能有效捕捉过拟合拐点。' },

  { id: 'linregPostPredDemo', chapter: '7', zhTitle: '贝叶斯线性回归的后验预测带',
    focus: '在多项式基函数回归中观察后验均值曲线、置信带以及从参数后验采样的多条函数曲线。',
    observe: '训练点密集处预测带收窄；数据空白与外推区采样函数明显发散、置信带迅速扩张。',
    takeaway: '相比单条最小二乘曲线，贝叶斯回归明确标出了“哪里有把握、哪里在猜测”。' },
  { id: 'linregRobustDemoCombined', chapter: '7', zhTitle: '最小二乘 vs Huber 与 L1 稳健回归',
    focus: '在含离群点的回归数据上对比普通 L2 最小二乘、L1 与 Huber 损失的拟合直线。',
    observe: 'L2 直线被角落里的几个异常点大幅拽偏，而 L1/Huber 稳健直线牢牢贴住主体趋势。',
    takeaway: '损失函数在残差较大处的增长斜率决定了回归对异常值的抵抗力。' },

  { id: 'generativeVsDiscrim', chapter: '8', zhTitle: '生成式与判别式分类直觉对比',
    focus: '对照类条件密度 p(x|y) 的多峰形态与直接建模的后验条件概率 p(y|x)。',
    observe: '即使 p(x|y) 形状复杂多峰，最终决定的后验分界 p(y=1|x) 依然可能是一条简单的单调 S 曲线。',
    takeaway: '如果目标只是分类，直接建模 p(y|x) 往往比先完整拟合输入分布更省力且更稳健。' },
  { id: 'logregLaplaceGirolamiDemo', chapter: '8', zhTitle: '逻辑回归的拉普拉斯后验近似',
    focus: '对比点估计（MAP）决策边界与对参数后验积分后的贝叶斯预测概率等高线。',
    observe: '远离训练样本处，贝叶斯预测概率等高线向外散开并向 0.5 缓和，不像 MAP 那样过度自信。',
    takeaway: '引入参数不确定性会让模型在未知区域给出更克制的概率估计。' },

  { id: 'visualizeAlarmNetwork', chapter: '10', zhTitle: 'Alarm 医疗监护贝叶斯网络结构',
    focus: '观察经典 37 节点医疗报警有向无环图的局部父子连接关系。',
    observe: '每个节点只直接连接少数上游生理诱因或下游监护仪读数，整体拓扑高度稀疏。',
    takeaway: '稀疏有向图让 37 个离散变量的联合分布从天文数字参数压缩为可精确推断的局部条件表。' },

  { id: 'mixGaussDemoFaithful', chapter: '11', zhTitle: 'Old Faithful 喷泉的 EM 迭代轨迹',
    focus: '逐轮观察两个二维高斯分量的中心与协方差椭圆如何在 EM 迭代中移动并贴合双峰散点。',
    observe: '从随机交叉的初始椭圆出发，经数轮 E 步软分配与 M 步更新后迅速稳定锁定左右两团数据。',
    takeaway: '软分配让迭代平滑收敛，清楚演示了 EM 如何同时估计隐标签与分布参数。' },
  { id: 'mixGaussSingularity', chapter: '11', zhTitle: 'GMM 最大似然的奇异性陷阱',
    focus: '观察当一个高斯分量的方差缩向零并套在单个数据点上时，对数似然如何无界飙升。',
    observe: '极窄尖峰让局部密度趋近无穷，但整体拟合反而完全退化失真。',
    takeaway: '无约束 MLE 在混合高斯里病态无界，实战必须给协方差加先验（MAP）或正则下界。' },

  { id: 'pcaDemo2d', chapter: '12', zhTitle: '二维主成分投影与最小重建误差',
    focus: '将二维相关散点正交投影到第一主成分轴上，观察投影点与原始点之间的绿色残差线段。',
    observe: '第一主成分既沿数据方差最大的长轴方向，又使所有垂直投影残差平方和最小。',
    takeaway: 'PCA 的“最大投影方差”与“最小重建误差”两种推导在几何上是完全等价的。' },
  { id: 'svdImageDemo', chapter: '12', zhTitle: '图像截断 SVD 低秩重建（复现）',
    focus: '对比不同保留秩 r 下的重建画面，以及像素打乱前后奇异值谱的衰减速度。',
    observe: '正常图像仅用少量奇异值就能恢复主要轮廓，而打乱结构后奇异值谱明显变平、重建误差骤升。',
    takeaway: '低秩压缩之所以有效，源于自然数据内部存在高度冗余的结构相关性。' },

  { id: 'lassoPathProstate', chapter: '13', zhTitle: '前列腺癌数据的 Lasso 正则化路径',
    focus: '横轴从零开始增大约束半径，追踪 8 个临床特征系数依次从零“启动”进入模型的顺序。',
    observe: '各特征按解释力强弱分批离开零线，形成清晰的分段线性折线路径。',
    takeaway: '入选顺序与特征尺度、相关性和样本有关，不能直接当作重要性排名。' },
  { id: 'ridgePathProstate', chapter: '13', zhTitle: '对比 L2 岭回归的平滑收缩路径',
    focus: '在完全相同的前列腺癌数据上把 L1 换成 L2 惩罚，对照系数收缩形态。',
    observe: '随着惩罚增强，系数整体向零收缩；单条曲线也可能穿过零或暂时反向。',
    takeaway: '和 Lasso 路径并排对照，能最直观地理解 L1 与 L2 几何约束的本质差异。' },

  { id: 'kernelBinaryClassifDemo', chapter: '14', zhTitle: '同心环上的非线性核分类（复现）',
    focus: '在带噪同心环数据上对比 RBF 核 SVM、RVM 与 L2 核逻辑回归的决策边界与支持向量。',
    observe: '三者都能精准切出闭合环形边界，但支持向量（或相关向量）的数量与分布稀疏度明显不同。',
    takeaway: '核技巧把非线性问题转化为高维线性可分，而损失/先验形式决定了最终解的稀疏性。' },
  { id: 'svmCgammaDemo', chapter: '14', zhTitle: 'SVM 超参数 C 与 γ 的调参地形',
    focus: '查看二维交叉验证误差随惩罚 C 和 RBF 带宽 γ 变化的曲线与切片。',
    observe: '低误差谷底沿 C 与 γ 的对角带分布，两端均呈现明显欠拟合或过拟合抬升。',
    takeaway: '核方法性能高度依赖联合网格/贝叶斯调参，单独调一个参数容易错过最优点。' },

  { id: 'gprDemoChangeHparams', chapter: '15', zhTitle: '高斯过程长度尺度 ℓ 与噪声 σ 的影响',
    focus: '固定同一批观测点，切换不同核长度尺度 ℓ 和观测噪声方差 σ²，观察后验均值与阴影置信带。',
    observe: 'ℓ 过小时曲线剧烈锯齿拟合噪声，ℓ 过大时过于平直忽略局部起伏，σ² 则控制曲线是否强行穿过每个点。',
    takeaway: '核超参数直接编码了我们对目标函数平滑度与测量噪声的先验假设。' },
  { id: 'gprDemoNoiseFree', chapter: '15', zhTitle: '从高斯过程先验到后验的函数采样',
    focus: '对照无观测时的先验随机函数采样与加入观测点后的后验函数采样。',
    observe: '无噪观测把原本自由游走的函数束“钉”在每个数据点上，点处方差收缩为零。',
    takeaway: '把高斯过程理解成“对函数打分并保留穿过观测点的函数”，就能直觉把握非参数贝叶斯回归。' },

  { id: 'dtreeDemoIris', chapter: '16', zhTitle: 'CART 决策树剪枝与边界划分（复现）',
    focus: '对比验证集选中的合适深度树与过深未剪枝树在二维平面的轴对齐区域划分。',
    observe: '过深树为了包住个别边界噪点切出细碎窄条，验证误差反而高于剪枝后的简洁边界。',
    takeaway: '决策树天然具备非线性切分能力，但必须配合剪枝或深度约束来抑制高方差。' },
  { id: 'mlpPriorsDemo', chapter: '16', zhTitle: '神经网络权重先验尺度决定函数平滑度',
    focus: '改变隐层权重先验方差，直接从多层感知机先验里采样一维输出函数。',
    observe: '权重方差小时输出近似平滑直线，方差增大后迅速出现剧烈高频振荡。',
    takeaway: 'L2 权重衰减（高斯权重先验）本质上是在约束神经网络函数的平滑程度。' },

  { id: 'casinoDemo', chapter: '17', zhTitle: '偶尔作弊的赌场：滤波、平滑与 Viterbi',
    focus: '在 300 次掷骰序列上同时对照真实作弊区间、前向滤波概率、前后向平滑概率与 Viterbi 路径。',
    observe: '平滑曲线的灰色概率峰比单向滤波更贴合真实阴影区间，Viterbi 给出最可能的整段切换状态。',
    takeaway: '一图分清 HMM 的三大核心推断任务：在线滤波、离线平滑与全局最优解码。' },
  { id: 'hmmLillypadDemo', chapter: '17', zhTitle: '二维高斯发射 HMM 轨迹',
    focus: '观察观测点如何在三个二维高斯“荷叶”分布间按状态转移矩阵来回跳跃。',
    observe: '连续观测点往往在同一椭圆内停留多步后再跳向另一椭圆，体现自转移概率带来的时间持续性。',
    takeaway: '把静态 GMM 加上时间转移矩阵，就得到了处理连续观测序列的 HMM。' },

  { id: 'kalmanTrackingDemo', chapter: '18', zhTitle: '二维目标运动卡尔曼滤波与平滑',
    focus: '对比真实运动轨迹、带噪观测散点、卡尔曼滤波估计以及 RTS 平滑轨迹。',
    observe: '对照绿圈和红叉，找一处被后续观测修正的位置。原脚本绘图时把位置协方差乘了 0.1，蓝色椭圆不是原尺度的可信区域。',
    takeaway: '连续线性高斯动态系统中，卡尔曼方程给出均值与不确定性椭圆的精确解析递推。' },

  { id: 'gibbsDemoIsing', chapter: '19', zhTitle: 'Ising 网格场的耦合强度与相变',
    focus: '对比不同邻域耦合强度 J 下，从二维二值马尔可夫随机场中吉布斯采样出的网格构型。',
    observe: 'J 较小时呈现细碎随机噪点；增大 J 后黑白像素迅速聚成大面积光滑斑块。',
    takeaway: '局部成对势函数就能涌现出强烈的全局空间平滑先验，是图像去噪与分割的基础。' },

  { id: 'KLfwdReverseMixGauss', chapter: '21', zhTitle: '正向 KL 与反向 KL 的逼近行为对比',
    focus: '用单高斯 q 分别按 KL(p‖q)（覆盖均值）和 KL(q‖p)（锁定单峰）去逼近双峰分布 p。',
    observe: '正向 KL 把椭圆拉长横跨两峰，反向 KL 则精准收缩到其中一个峰上。',
    takeaway: '理解两种 KL 散度的不对称性，就懂了为什么平均场变分推断会低估方差且偏好单峰。' },
  { id: 'mixGaussVbDemoFaithful', chapter: '21', zhTitle: '间歇泉的六个候选分量，后来去了哪里？',
    focus: '在 Old Faithful 数据上对比变分迭代前后的高斯椭圆和柱状图。',
    observe: '柱高画的是 αₖ。把它除以所有柱高之和，才是该分量的平均混合权重。',
    takeaway: '权重低于 0.001 时脚本跳过椭圆。图上看不见，不代表模型删掉了这个分量。' },
  { id: 'isingImageDenoiseDemo', chapter: '21', zhTitle: '平均场变分 vs 吉布斯采样图像去噪',
    focus: '从强高斯噪声污染的字母 A 图像中，分别用平均场变分推断和吉布斯采样恢复原图。',
    observe: '两种推断都能在数轮迭代内迅速擦除背景雪花，清晰还原字母 A 的轮廓。',
    takeaway: '直观看见变分优化如何高效替代采样来求解大规模无向图后验。' },

  { id: 'arsDemo', chapter: '23', zhTitle: '自适应拒绝采样（复现）',
    focus: '对对数凹目标密度构造分段线性上包络，观察采样直方图与解析密度的贴合度。',
    observe: '包络随每次拒绝自动收紧，接受率快速攀升，样本分布紧密复现目标密度。',
    takeaway: '合理利用目标密度的几何性质（对数凹性）可显著缓解盲目拒绝采样的低效问题。' },
  { id: 'rejectionSamplingDemo', chapter: '23', zhTitle: 'Gamma 分布的拒绝采样包络',
    focus: '查看提议分布放大后的包络曲线与目标 Gamma 密度之间的空隙区域。',
    observe: '包络与目标曲线之间的面积越大，被浪费拒绝的候选样本比例就越高。',
    takeaway: '拒绝采样的效率完全取决于提议包络与目标密度的贴合程度。' },

  { id: 'gibbsGaussDemo', chapter: '24', zhTitle: '二维相关高斯上的 Gibbs 锯齿轨迹',
    focus: '追踪坐标轮换条件采样在细长相关高斯椭圆上的逐步行走路径。',
    observe: '轨迹呈明显的直角折线缓慢爬行，相邻样本高度相关。',
    takeaway: '高相关性会拖慢 Gibbs 混合速度，这是引入分块采样或哈密顿蒙特卡洛（HMC）的直接动机。' },
  { id: 'mcmcGmmDemo', chapter: '24', zhTitle: '不同提议步长下的 MH 采样诊断',
    focus: '在双峰一维混合高斯上对比过小、适中、过大提议步长的轨迹图、自相关与直方图。',
    observe: '步长太小困在单峰难跨越，步长太大频繁拒绝停滞，只有合适步长能在两峰间充分穿梭。',
    takeaway: '诊断 MCMC 必须同时看轨迹、接受率与自相关，不能只扫一眼边缘直方图。' },

  { id: 'spectralClusteringDemo', chapter: '25', zhTitle: '谱聚类破解非凸流形结构',
    focus: '在非球形弯曲数据上对比 k-means 与基于图拉普拉斯特征向量的谱聚类。',
    observe: '谱聚类沿局部连通结构把弯曲流形完整分离，避免欧氏中心切碎集群。',
    takeaway: '先构造局部相似度图再做谱嵌入，是处理非凸聚类形状的关键思路。' },
  { id: 'dpmGauss2dDemo', chapter: '25', zhTitle: '狄利克雷过程混合自适应聚类',
    focus: '观察坍缩吉布斯采样如何在不预先指定簇数 K 的前提下动态创建与合并二维簇。',
    observe: '采样过程根据数据自然浮现出合适数量的簇并保留簇划分的后验不确定性。',
    takeaway: '贝叶斯非参数模型让模型复杂度随数据规模自适应扩展。' },

  { id: 'ggmLassoDemo', chapter: '26', zhTitle: 'Graphical Lasso 稀疏图结构恢复',
    focus: '在细胞信号通路数据上查看 L1 稀疏精度矩阵学出的无向条件依赖网络。',
    observe: '调大 λ 后弱相关边逐步消失，只保留少数关键蛋白质之间的强条件依赖连接。',
    takeaway: '稀疏精度矩阵把“学图结构”转化为了一个可高效求解的凸优化问题。' },
  { id: 'chowliuTreeDemo', chapter: '26', zhTitle: '词共现最大似然树（Chow-Liu）',
    focus: '利用词对互信息构建新闻组词袋的最大生成树，并检验文档对数似然分布。',
    observe: '只需计算两两互信息并用最大生成树算法，就能以多项式时间求出最优树结构图模型。',
    takeaway: '树结构图模型兼顾了“结构学习可全局最优”与“推断可精确求解”两大优势。' },

  { id: 'bleiLDAperplexityPlot', chapter: '27', zhTitle: 'LDA 与其他文档模型的留出困惑度对比',
    focus: '随主题数增加，对比一元语言模型、混合一元、pLSA 与 LDA 在留出测试集上的困惑度（越低越好）。',
    observe: 'pLSA 随主题增多出现明显过拟合反弹，而带 Dirichlet 先验的 LDA 保持持续更低的留出困惑度。',
    takeaway: '在文档主题比例上引入生成先验，是 LDA 克服 pLSA 过拟合的核心原因。' },
];

export const featuredByChapter = (chapterKey: string) =>
  featuredDemos.filter(item => item.chapter === chapterKey);

export const featuredById = (id: string) =>
  featuredDemos.find(item => item.id === id);

export const methodComparisons: MethodComparisonTable[] = [
  {
    id: 'classification',
    title: '同题不同解 ①：分类边界的五次演进',
    subtitle: '从生成建模到判别边界，再到核空间与自适应表示',
    columns: ['方法与章节', '核心建模假设', '优势场景', '主要局限'],
    rows: [
      { chapter: '3', method: '朴素贝叶斯（Ch 3）', assumption: '给定类别时各特征条件独立', strength: '高维稀疏文本极快，小样本稳健', tradeoff: '特征强相关时预测概率过度自信' },
      { chapter: '4', method: '高斯判别 LDA / QDA（Ch 4）', assumption: '每类输入服从多元高斯分布', strength: '解析求解，共享协方差防过拟合', tradeoff: '对非高斯、多峰特征拟合偏弱' },
      { chapter: '8', method: '逻辑回归（Ch 8）', assumption: '直接建模线性对数几率 p(y|x)', strength: '不假设输入分布，概率输出易校准', tradeoff: '仅表达线性决策超平面' },
      { chapter: '14', method: '核方法 / SVM（Ch 14）', assumption: '隐式高维内积 + 最大间隔稀疏解', strength: '轻松刻画非线性弯曲边界', tradeoff: '大样本核矩阵开销高，需联合调 C/γ' },
      { chapter: '16', method: '决策树与神经网络（Ch 16 / 28）', assumption: '从数据端到端学习基函数表示', strength: '自动捕获交互与高维感知结构', tradeoff: '非凸优化、需强正则化与更多数据' },
    ],
  },
  {
    id: 'inference',
    title: '同题不同解 ②：后验推断的计算谱系',
    subtitle: '精确解析 → 局部近似 → 变分优化 → 随机采样的速度与精度权衡',
    columns: ['方法与章节', '核心思路', '优势场景', '主要局限'],
    rows: [
      { chapter: '5', method: '共轭解析推断（Ch 3–5）', assumption: '先验与似然同族，闭式更新', strength: '精确、零迭代、极易在线更新', tradeoff: '仅适用于少数标准指数族模型' },
      { chapter: '10', method: '图模型动态规划（Ch 10 / 17–18）', assumption: '利用树/链条件独立性消元', strength: 'HMM / 卡尔曼滤波精确且高效', tradeoff: '稠密有环图上树宽爆炸' },
      { chapter: '21', method: '变分推断 VB / EM（Ch 11 / 21）', assumption: '在简化分布族 q 内最大化 ELBO', strength: '确定性收敛快，适合大规模数据', tradeoff: '近似有偏，常低估后验方差与相关性' },
      { chapter: '23', method: '蒙特卡洛 / 重要性采样（Ch 23）', assumption: '独立抽样或加权样本逼近积分', strength: '渐近无偏，理论误差率 σ/√N 明确', tradeoff: '高维空间易出现权重退化或低接受率' },
      { chapter: '24', method: 'MCMC：MH / Gibbs（Ch 24）', assumption: '构造以目标后验为平稳分布的链', strength: '只需未归一化密度，适用复杂高维后验', tradeoff: '样本自相关，多峰混合诊断困难' },
    ],
  },
  {
    id: 'latent',
    title: '同题不同解 ③：无监督与潜变量建模',
    subtitle: '依据潜变量是离散还是连续、簇形是凸还是流形选择工具',
    columns: ['方法与章节', '潜结构形式', '优势场景', '主要局限'],
    rows: [
      { chapter: '11', method: '高斯混合与 EM（Ch 11）', assumption: '有限个离散隐类别 + 软分配', strength: '多峰密度估计，给出样本归属概率', tradeoff: '需预设 K、初值敏感、MLE 存在奇异性' },
      { chapter: '12', method: 'PCA / SVD / 因子分析（Ch 12）', assumption: '低维连续隐因子线性映射', strength: '压缩去噪、可视化与提取主方向', tradeoff: '线性子空间难以展开弯曲非线性流形' },
      { chapter: '25', method: '谱聚类 / 非参数 DPM（Ch 25）', assumption: '相似度图谱嵌入或无限簇先验', strength: '切分非凸流形或自动推断簇数量', tradeoff: '相似度图构造敏感，非参数采样耗时' },
      { chapter: '27', method: '离散潜变量 / LDA（Ch 27）', assumption: '词袋或评分矩阵的低维主题/因子', strength: '大规模稀疏文档与推荐矩阵建模', tradeoff: '潜维度解释不唯一，需留出集评估' },
    ],
  },
];
