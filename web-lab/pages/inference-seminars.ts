import type { GraduateSeminar } from './guided-lessons';

export const inferenceSeminars: GraduateSeminar[] = [
  {
    id: 'sampling', order: '07', primaryChapter: '6', chapters: ['5', '6'],
    title: '95% 说的是哪一次随机？', subtitle: '把样本均值的波动，换成区间覆盖真值的频率。',
    levelTag: '第 6 章 · 抽样分布', estMinutes: 6,
    steps: [
      {
        id: 'sampling-1', heading: '把会动的量圈出来',
        body: [
          '独立地从 N(μ, σ²) 抽 n 个样本，σ 已知。均值的方差是 n 个方差相加，再除以 n²。因此，样本量翻到四倍，均值的标准差变为 {{blank:se}}。',
          '把样本均值减去真值，再除以标准误，得到标准正态量 Z。它落在 ±1.96 之间的概率约为 95%。把这个不等式中的 μ 留在中间：',
        ],
        formulaHtml: 'P<sub>μ</sub>( X̄ − 1.96 σ/√n ≤ μ ≤ X̄ + 1.96 σ/√n ) ≈ 0.95',
        blanks: [{ id: 'se', options: ['原来的一半', '原来的四分之一', '不变'], hint: '方差缩到四分之一，标准差要开平方。' }],
      },
      {
        id: 'sampling-2', heading: '如果秤总是少报 2 克呢？',
        body: [
          '把每次读数都减去 2 克，仍按原公式制区间。n 越大，区间越窄，中心却越来越接近 μ−2。此时，对真实 μ 的覆盖率趋向 {{blank:bias}}。',
          '贝叶斯可信区间换了条件：给定先验、模型和这次数据，计算参数落在区间内的后验概率。即使两类区间端点恰好相同，解释也不同。',
        ],
        blanks: [{ id: 'bias', options: ['0', '95%', '100%'], hint: '区间半宽趋于零，固定的 2 克误差没有随之缩小。' }],
        takeaway: '估计量可以靠收缩降低均方误差。若仍想报告覆盖率，则要重新分析收缩后的抽样分布。',
      },
    ],
  },
  {
    id: 'kernel-duality', order: '08', primaryChapter: '15', chapters: ['7', '14', '15'],
    title: '一条回归曲线，两种算法', subtitle: '从第 7 章的权重后验，经第 14 章的内积，走到第 15 章的高斯过程。',
    levelTag: '第 7、14、15 章 · 对偶表示', estMinutes: 9,
    steps: [
      {
        id: 'dual-1', heading: '先从权重出发',
        body: [
          '设 Φ 有 n 行、d 列，权重 w ∼ N(0,τ²I)，观测 y = Φw + ε，独立噪声 ε ∼ N(0,σ²I)，τ、σ 都为正。把负对数后验乘以 2σ²，去掉常数，剩下 ‖y−Φw‖² + λ‖w‖²，其中 λ = {{blank:lambda}}。',
          '对 w 求导并令其为零。由于后验是高斯，众数也是均值，解的是 d 阶线性系统。',
        ],
        formulaHtml: '(ΦᵀΦ + λI) m = Φᵀy',
        blanks: [{ id: 'lambda', options: ['σ²/τ²', 'τ²/σ²', 'στ'], hint: '先验的平方项系数为 1/(2τ²)。' }],
      },
      {
        id: 'dual-2', heading: '把内积挪到另一侧',
        body: [
          '将 (ΦᵀΦ + λI)Φᵀ 展开，再提取左边的 Φᵀ，得到 Φᵀ(ΦΦᵀ + λI)。分别在两边乘上相应的逆，便得到下面的恒等式。若 d 远大于 n，通常优先解 {{blank:side}} 的系统。',
        ],
        formulaHtml: '(ΦᵀΦ + λI)⁻¹ Φᵀ = Φᵀ (ΦΦᵀ + λI)⁻¹',
        blanks: [{ id: 'side', options: ['右侧 n 阶', '左侧 d 阶'], hint: 'ΦΦᵀ 的行、列都按观测编号。' }],
      },
      {
        id: 'dual-3', heading: '连预测方差也能对上吗？',
        body: [
          '取 K = τ²ΦΦᵀ，k∗ = τ²Φφ∗，k∗∗ = τ²φ∗ᵀφ∗。对训练读数和测试位置潜在函数值的联合高斯做条件化，得到均值与方差：',
        ],
        formulaHtml: 'k∗ᵀ (K + σ²I)⁻¹y　；　k∗∗ − k∗ᵀ (K + σ²I)⁻¹ k∗',
        takeaway: '两种算法使用同一个核与先验才会重合。预测一次新的带噪读数还须把 σ² 加回方差。实现时解方程，不显式求逆。',
      },
    ],
  },
  {
    id: 'smoother', order: '09', primaryChapter: '18', chapters: ['4', '17', '18'],
    title: '从一条新读数，到一整段轨迹', subtitle: '先求预测误差与新息的联合高斯，再看下一时刻怎样修正上一步。',
    levelTag: '第 18 章 · 卡尔曼与 RTS', estMinutes: 9,
    steps: [
      {
        id: 'kf-1', heading: '先猜，再量，两者相差多少？',
        body: [
          '直接观测位置 z = x + ν。给定过去，预测误差 e = x−m⁻ 的协方差是 P⁻，独立测量误差的协方差是 R。新息 z−m⁻ = e + ν 的协方差是 {{blank:innovation}}，它与 e 的互协方差是 P⁻。',
          '套用第 4 章的高斯条件均值和 Schur 补。增益 K 的大小取决于两个误差来源的相对大小。',
        ],
        formulaHtml: 'K = P⁻(P⁻ + R)⁻¹<br>m = m⁻ + K(z − m⁻)　；　P = P⁻ − KP⁻',
        blanks: [{ id: 'innovation', options: ['P⁻ + R', 'P⁻ − R', 'P⁻R'], hint: '两个独立误差相加，协方差也相加。' }],
      },
      {
        id: 'kf-2', heading: '用明天的消息改写今天',
        body: [
          '从最后一帧向前走。记 Pₜ 为滤波协方差，F 为转移矩阵。给定截至 t 的读数，当前和下一状态的互协方差为 PₜFᵀ。将下一步平滑均值与预测均值的偏差，沿增益 Jₜ 传回来。',
          '回放到最后一帧，平滑和滤波 {{blank:end}}。若每一帧都相同，还可能是状态之间几乎没有联系。',
        ],
        formulaHtml: 'Jₜ = PₜFᵀ(P⁻ₜ₊₁)⁻¹<br>mˢₜ = mₜ + Jₜ(mˢₜ₊₁ − m⁻ₜ₊₁)',
        blanks: [{ id: 'end', options: ['完全相同', '平滑方差一定更小'], hint: '最后时刻没有未来信息，向后递推就从滤波分布出发。' }],
        takeaway: '实验用 F = I 加已知位移。滤波回答“现在在哪儿”，平滑回答“事后看，当时在哪儿”。线上预测不能偷看后面的读数。',
      },
    ],
  },
  {
    id: 'ess', order: '10', primaryChapter: '23', chapters: ['2', '23', '24'],
    title: '一千份问卷，怎么只剩几份的分量？', subtitle: '用两个正态分布算清维度对重要性权重的影响。',
    levelTag: '第 23 章 · 重要性采样', estMinutes: 8,
    steps: [
      {
        id: 'is-1', heading: '先问样本来自哪里',
        body: [
          '要算 Eₚ[h]，手里却只有来自 q 的独立样本。在积分里乘除 q，得到 E_q[wh]，其中 w = p/q。前提是 q 覆盖所有对积分有贡献的区域。',
          '若只知道未归一化的目标密度，可将权重除以权重和。所得比值估计在通常可积条件下一致，但有限样本下 {{blank:ratio}}。',
        ],
        formulaHtml: 'Wᵢ = wᵢ / ∑ⱼ wⱼ　；　ESS = 1 / ∑ᵢ Wᵢ²',
        blanks: [{ id: 'ratio', options: ['可能有偏', '总是无偏'], hint: '随机分子与随机分母之比的期望，一般不是两个期望的比。' }],
      },
      {
        id: 'is-2', heading: '每一维只错一点',
        body: [
          '设 q 为 d 维标准正态，p 将每个坐标的均值移到 δ。展开平方项，log w = δ∑xⱼ − dδ²/2，故 E_q[w] = 1。用正态矩母函数可得 E_q[w²] = exp(dδ²)。',
          '固定维数，令 N 趋于无穷，ESS/N 趋近 {{blank:limit}}。把 δ 设为 0.5，d 设为 20，极限占比仅约 0.67%。',
        ],
        blanks: [{ id: 'limit', options: ['exp(−dδ²)', '1/d', 'exp(dδ²)'], hint: '把权重和与平方和都写成样本均值，得到 E[w]² / E[w²]。' }],
        takeaway: '这里衡量权重是否集中。第 24 章的 MCMC 有效样本量衡量序列相关性。两者都不保证已经发现遗漏的峰。',
      },
    ],
  },
  {
    id: 'topics', order: '11', primaryChapter: '27', chapters: ['3', '11', '27'],
    title: '从一袋词反推主题', subtitle: '先生成一段校园见闻，再把词的主题标签遮住。',
    levelTag: '第 27 章 · LDA', estMinutes: 8,
    steps: [
      {
        id: 'lda-1', heading: '一篇文章里可以同时有食堂和球场',
        body: [
          '混合一元模型为整篇文章选一个主题。LDA 为每篇文章抽一份比例 θ，再为每个词位抽主题 z 和词 w。假设文章一半讲运动、一半讲用餐，两个主题说到“同学”的概率分别为 0.2、0.1。',
          '在不知道当前主题时，读到“同学”的概率为 {{blank:word}}。',
        ],
        formulaHtml: 'p(w = v | θ, φ) = ∑ₖ θₖ φₖᵥ',
        blanks: [{ id: 'word', options: ['0.15', '0.3', '0.02'], hint: '按每个主题在文中的比例加权，再对主题求和。' }],
      },
      {
        id: 'lda-2', heading: '反过来猜一个词位的主题',
        body: [
          '以对称 Dirichlet 先验 α、β 为例，积分消去 θ 和 φ。记 nᵈₖ 为文档 d 中主题 k 的次数，nₖᵥ 为主题 k 发出词 v 的次数，nₖ 为该主题总次数，V 为词表大小。重新给一个词位抽主题前，计数要 {{blank:exclude}}。',
          '下式第一项偏向本文常见的主题，第二项偏向常用这个词的主题。各候选权重求出后还要归一化。',
        ],
        formulaHtml: 'p(zᵢ = k | z₋ᵢ, w) ∝ (nᵈₖ + α) (nₖᵥ + β) / (nₖ + Vβ)',
        blanks: [{ id: 'exclude', options: ['扣掉该词位原来的贡献', '把该词在全文都扣掉', '重复计入该词位'], hint: '条件只包含其他词位的主题标签。' }],
        takeaway: '这一步是折叠 Gibbs 推断。实验做的是反方向的生成，使用有偏好的词先验，标签是模拟时已知的，不是从课文训练出来的。',
      },
    ],
  },
];
