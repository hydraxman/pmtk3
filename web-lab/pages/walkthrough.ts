import type { PublicDetail } from './types';

// Inclusive, 1-based ranges in demos/<id>.m. The checksum covers every line,
// not just the call site: a repeated function name is not a safe jump target.
type Step = [first: number, last: number, checksum: number, label: string, note: string];
const reviews: Record<string, { chapter: string; steps: Step[] }> = {
  knnClassifyDemo: { chapter: '1', steps: [
    [86, 93, 0x25f82a9d, '让近邻投票',
      '逐个试 K。`knnFit` 保存训练样本，`knnPredict` 按平方距离找邻居并投票。测试误差是错分点数除以测试集大小。'],
    [96, 105, 0x95f21148, '比较两种错误率',
      '把同一个模型用回训练集。蓝方块是训练误差，红叉是测试误差；K 很小时，训练点本身也能给自己投票。'],
    [112, 121, 0x40376e87, '用训练集做五折验证',
      '`lossFn` 对错分指示量取平均。`cvEstimate` 轮换留出折，返回误差均值 mu 和标准误 se，选 K 不需要查看测试标签。'],
    [144, 150, 0xc3494c87, '读懂蓝色竖线',
      '这里用 1/K 衡量复杂度。`oneStdErrorRule` 在最低误差加一个标准误的范围内优先选更简单的大 K，竖线不一定穿过最低点。'],
  ] },
  centralLimitDemo: { chapter: '2', steps: [
    [10, 16, 0xf708d587, '区分样本量与重复次数',
      '每个 N 都做十万次实验，分成 20 个直方图区间。标题里的 N 是每次参与平均的数目，分别为 1、5、10。'],
    [24, 25, 0x7c6ef9ed, '沿行计算样本均值',
      '`betarnd` 生成 Beta(1,5) 随机数，`mean(...,2)` 把每行压成一个均值。中心仍是 1/6，方差缩为单次抽样的 1/N。'],
    [26, 29, 0xf9bef3d1, '看偏斜怎样减弱',
      '`hist` 数的是各区间里的均值。柱高除以平均每箱次数，1 表示与平均次数相同。比较形状与宽度，不要把柱高直接读成概率。'],
  ] },
  binomialBetaPosteriorDemo: { chapter: '3', steps: [
    [7, 15, 0x87e1be5d, '固定比例，改变证据量',
      '4 次成功、1 次失败与 40 次成功、10 次失败的成功率都是 0.8。两组数据分别配 Beta(2,2) 和均匀先验。'],
    [27, 35, 0x75ea64b6, '把计数加到先验上',
      '共轭更新给出 Beta(a + 成功数, b + 失败数)。`post` 用指定先验，`lik` 从 (1,1) 起算，得到归一化的似然曲线。'],
    [38, 48, 0x58d474d9, '辨认三条密度曲线',
      '`betaLogprob` 给出对数密度，取指数后再画。红线是先验，黑点线是似然，蓝点划线是后验；均匀先验下后两条重合。'],
  ] },
  naiveBayesBowDemo: { chapter: '3', steps: [
    [20, 24, 0x545a408c, '用词的出现与缺席分类',
      '`naiveBayesFit` 对每类的二元词频做加一平滑。`naiveBayesPredict` 将各词出现或缺席的对数概率与对数类先验相加，取最高分。'],
    [30, 35, 0xd248bb89, '读条件概率柱高',
      '`theta(c,:)` 的第 j 根柱是 P(词 j 出现 | 类别 c)。一篇文档可以同时含多个词，所以这些柱高不必加起来等于 1。'],
    [39, 45, 0x447c101d, '找各类的常用词',
      '按每行 theta 降序排列，用下标 `ndx` 回查词表。某词即使排在两类的前五名，也未必能帮你区分类别。'],
    [53, 57, 0x9dd09523, '换成互信息排序',
      '`mutualInfoClassFeaturesBinary` 计算 I(词是否出现；类别)。比较打印出的两份词表：能减少类别不确定性的词才会在这里靠前。'],
  ] },
  sensorFusion2d: { chapter: '4', steps: [
    [10, 19, 0x3940f2e1, '改变两个传感器的精度',
      '每次调用 `helper` 都保留同一对读数。先让噪声一样大，再增大第一组方差，最后让两个传感器各自在不同方向上更准。'],
    [25, 31, 0xffb2d937, '叠加观测，合并精度',
      '`blkdiag` 把独立噪声拼成分块矩阵。`gaussSoftCondition` 将先验精度与两份观测精度相加，再求逆得到后验协方差。'],
    [34, 38, 0x0954008f, '看黑色椭圆偏向哪里',
      '`gaussPlot2d` 用红、绿表示两份观测，用黑色表示融合结果。沿某个方向，观测方差越小，黑色中心就越靠近该读数。'],
  ] },
  discrimAnalysisDboundariesDemo: { chapter: '4', steps: [
    [8, 12, 0xeb48aced, '共享协方差得到直线',
      '两个类别有不同的均值，却共用 `SigmaPooled`。比较高斯对数得分时，关于 x 的二次项相消，等分线就是直线。'],
    [14, 17, 0xf8c56786, '让二次项保留下来',
      '先验和均值不变，`cat` 把两份不同的协方差叠在一起。逆协方差之差不再为零，二次判别的边界可以弯曲。'],
    [25, 28, 0xeea3bdab, '三类之间逐对比较',
      '第二、三类仍用单位矩阵，只有第一类沿一个方向拉长。于是同一个模型中，某些类别之间是直线边界，另一些是曲线。'],
    [35, 42, 0xcaca1167, '分清分类线与等密度线',
      '`mixGaussSample` 只生成散点；网格分类由 `discrimAnalysisPredict` 用预设参数完成。`plotContour` 另画各类密度，不是在拟合分类线。'],
  ] },
  coinsModelSelDemo: { chapter: '5', steps: [
    [8, 13, 0x48fc3acc, '枚举五次抛掷',
      '`ind2subv` 枚举 2⁵ 条有顺序的正反面序列，逐条数正面 Nh 和反面 Nt。这里没有按 theta = 0.7 随机抽样。'],
    [14, 19, 0x9a529801, '把未知概率积分掉',
      '`betaln` 的差取指数得到 B(1+Nh,1+Nt)/B(1,1)，即单条序列的边际似然。它不同于把正面率固定在 Nh/N 后计算的似然。'],
    [22, 31, 0xedb56e27, '用公平硬币作基准',
      '按 Nh 重排后，同样正面数的序列排在一起，曲线出现平台。水平线 p₀ = 2⁻⁵ 是公平硬币产生任一指定序列的概率。'],
    [40, 44, 0x37df473b, '用比值比较模型',
      '`exp(logBF)` 把对数证据差还原为贝叶斯因子。纵值大于 1 时，这条序列在允许偏置的模型下更可能出现。'],
  ] },
  linregPolyVsRegDemo: { chapter: '6', steps: [
    [49, 60, 0xecd6847d, '沿对数网格扫描惩罚',
      '对同一组多项式特征改变 λ。这里仅指定 lambda，`linregFit` 使用 L2 惩罚；训练与测试曲线分别来自两组残差平方的平均值。'],
    [123, 132, 0xb4c78969, '用留出折估计误差',
      '固定 λ 后，把拟合、预测和均方误差交给 `cvEstimate`。它只用训练集做五折验证；这里实际传入的 randomizeOrder 是 false。'],
    [189, 196, 0x7995dcf0, '把岭惩罚换成先验精度',
      '噪声精度 β = 1/σ²，权重先验精度 α = βλ。`linregFitBayes` 对权重积分，第二个返回值 logev 是对数证据。'],
    [221, 228, 0x8500dff2, '比较两种选择标准',
      '黑线是缩放后的负对数证据，红线来自对数验证误差。比较低谷而非高度；虽然轴标签写 λ，这段传给 plot 的是 `log(alphas)`。'],
  ] },
  linregPostPredDemo: { chapter: '7', steps: [
    [20, 27, 0x87bcbd47, '先把权重当成已知量',
      '`degexpand` 构造特征，`linregFit` 给出点估计。`linregPredict` 返回的 v 在各测试点相同，只反映估计的噪声方差。'],
    [46, 48, 0x9a978687, '加入权重的不确定性',
      '`linregFitBayes` 采用高斯先验和已知噪声精度 β。`linregPredictBayes` 的预测方差为 1/β + xᵀVₙx，多出权重后验贡献。'],
    [55, 61, 0x61739a12, '读一倍标准差的误差棒',
      '每隔五个测试点画一次 `errorbar`，上下各延伸 √v。留意远离训练点时的长度变化，这里没有乘 1.96。'],
    [65, 75, 0x73f92ec7, '抽十组权重画函数',
      '`gaussSample` 从 N(wₙ,Vₙ) 抽权重，每次替换 tmp.w 后画一整条预测线。线与线的分散来自权重变化，没有再给每个点加噪声。'],
  ] },
  logregLaplaceGirolamiDemo: { chapter: '8', steps: [
    [59, 62, 0x0622b03b, '给每组权重打分',
      '矩阵 W 每行是一组候选权重，f 是它们对所有样本的线性得分。伯努利对数似然加上高斯对数先验得到 `Log_Joint`。'],
    [87, 93, 0xc8d0de3c, '在权重网格上找峰',
      '等高线画的是负的未归一化对数后验。`max(Log_Joint)` 标出网格上的峰值；横纵轴是两项权重，不是样本坐标。'],
    [101, 108, 0x569abbbb, '用局部高斯逼近后验',
      '`logregFitBayes` 在 laplace 模式下求 MAP 和由曲率得到的协方差 C。比较高斯椭圆与原后验等高线，尤其是离峰较远处。'],
    [131, 138, 0x9b100e6d, '从权重回到分类边界',
      '每次从 N(wMAP,C) 抽一组权重，计算 σ(Xw)，再画概率为 0.5 的线。100 条线的分散程度体现边界位置的不确定性。'],
  ] },
  visualizeAlarmNetwork: { chapter: '10', steps: [
    [5, 6, 0x609e653e, '从文件读取父子关系',
      '`parseAlarmData` 把文件中的父子关系写成 G(父,子) = 1。图的结构已经给定，这里没有从样本学习边。'],
    [7, 8, 0x1ddb0672, '顺着箭头读条件分布',
      '在缺少 dynamicprops 的 Octave 环境中，`plotGraphvizStatic` 按有向图绘制。指向节点 i 的箭头给出局部因子 P(xᵢ | 父节点) 的条件。'],
    [23, 28, 0x77213de8, '对齐标签与矩阵下标',
      '`camelCaseNames` 另列一份便于排版的节点名，顺序与 G 的下标对应。图中相邻不代表有依赖，判断直接相连要看箭头。'],
  ] },
  mixGaussDemoFaithful: { chapter: '11', steps: [
    [13, 18, 0x8080ff1c, '统一喷泉数据的尺度',
      '实际选中 faithful 分支。`standardizeCols` 让喷发时长和等待时间各自中心化并按标准差缩放，图中坐标不再是原始分钟数。'],
    [30, 35, 0x473f5aa6, '辨认第零轮的起点',
      '两个中心加上随机扰动，协方差均为 0.1I，混合权重相等。首次调用 `plotfn` 给每个点手动分配各半权重，还没做 E 步。'],
    [39, 46, 0xafa6c9ff, '跟进真正的 EM 循环',
      '`mixGaussFit` 委托 `emAlgo` 迭代：E 步算归属概率，M 步据此更新各分量参数。折线虽标 average，实际记录的是对数似然之和加先验项。'],
    [49, 61, 0xf4648a88, '用颜色读软归属',
      '回调把 `ess.weights` 的两列放进红、蓝通道。紫色表示两个分量的责任度接近；`gaussPlot2d` 用 μ 和 Σ 画出各自的椭圆。'],
  ] },
  pcaDemo2d: { chapter: '12', steps: [
    [14, 15, 0x5de54d7d, '只保留第一主成分',
      '`pcaPmtk` 先中心化再求主轴 W 和投影坐标 Z。只用第一列做外积，再加回均值 μ，就得到一维重建。'],
    [19, 22, 0x582c924d, '区分方向与长度',
      '黑实线、绿虚线分别沿 W 的第一、第二列。这里用 6 和 4 人为指定线段半长，不能把长度比当作解释方差比。'],
    [27, 35, 0x0409947a, '量出重建残差',
      '直接指定保留一维。蓝圈是原始点，红加号是重建点，连接线的长度平方相加就是 PCA 最小化的重建误差。'],
    [37, 39, 0x99af16b8, '把潜坐标映回平面',
      '取潜坐标 −5 和 5，按 Z₂Wᵀ + μ 映回原空间。这两个端点确定穿过重建点的黑线。'],
  ] },
  lassoPathProstate: { chapter: '13', steps: [
    [8, 12, 0xe422d01b, '确定约束半径的上限',
      '先用左除求无惩罚最小二乘解 wOLS。`tmax` 是它的 L1 范数；当半径 τ 达到这个值，约束就允许原来的解。'],
    [15, 20, 0x1e68bbbc, '沿 LARS 的转折点读路径',
      '`lars` 在 lasso 模式求路径。wLars 每行是一步，每列是一项系数。横轴是算法步数，观察各条线何时离开零。'],
    [26, 34, 0x490e2520, '用约束问题复算各步',
      '逐行取 τ = Σ|wⱼ|。`minConf_PQN` 最小化平方误差，投影函数先用 `projectRandom2C` 处理绝对值，再还原符号，保证 ‖w‖₁ ≤ τ。'],
    [83, 95, 0x073c8507, '换成惩罚强度作横轴',
      '`linregFit` 直接求带 λ‖w‖₁ 的解。图中横轴是 log(λ)，往右惩罚增强，和放宽 τ 的方向相反；别把两张图的步数对齐。'],
  ] },
  ridgePathProstate: { chapter: '13', steps: [
    [12, 16, 0x7bebf9af, '从强惩罚走向零惩罚',
      '`logspace` 从 10⁴ 降到 1，再单独加上 λ = 0 作为最小二乘参照。矩阵 w 每行存一组系数。'],
    [17, 20, 0xe52a8ad6, '追踪连续收缩的系数',
      '只传 lambda 时 `linregFit` 使用 L2 惩罚；这里不添加常数列。与 L1 相比，平方惩罚通常让系数平滑缩小，而不直接压到零。'],
    [21, 28, 0xa8e684eb, '把 λ 换成有效自由度',
      '`linregDofL2` 从中心化设计矩阵的奇异值计算 Σ sⱼ²/(sⱼ²+λ)。横轴 dof 越大，收缩越弱；每条线是一列回归权重。'],
  ] },
  svmCgammaDemo: { chapter: '14', steps: [
    [17, 26, 0x3656fc0c, '固定核宽度，改变惩罚',
      '对四个 γ 分别扫描 C。径向基核 exp(−γ‖x−x′‖²) 在 γ 大时更局部。每条曲线的五折验证和绘图由 `svmFit` 调用的选参程序完成。'],
    [30, 39, 0xf6e1d5b9, '联合搜索两个超参数',
      '两个长度为 10 的对数网格组成 100 对参数。`useSErule` 关闭，标题报告按平均验证误差选出的 C 和 γ，不是测试集得分。'],
    [46, 53, 0x0bb463e4, '把误差向量还原成地形',
      '`gridSpace` 列举参数对，`reshape` 将 CVmu 放回同形网格。沿等高线移动时平均验证误差相同，低谷的宽度反映选参敏感度。'],
  ] },
  gprDemoChangeHparams: { chapter: '15', steps: [
    [11, 14, 0xcd23ae2f, '生成一组相关观测',
      '平方指数核与白噪声核相加得到协方差 K。用 `chol` 返回的上三角因子的转置乘标准正态向量，生成协方差为 K 的 y。'],
    [18, 20, 0x30e94d72, '读懂三组对数参数',
      '`hyps` 每行依次存长度尺度、信号标准差和噪声标准差的对数。长度尺度从 0.3 到 3 时，远处的观测也能影响局部预测。'],
    [23, 26, 0xb16450ab, '扣除观测噪声',
      '`gpr` 计算预测均值和方差。第三个参数是 log(σₙ)，所以要减去 exp(2 log σₙ) 才得到潜在函数的方差。'],
    [29, 33, 0xc620fcf0, '沿灰带看函数的不确定性',
      '按正序取上界、倒序取下界，`fill` 围出 μ ± 2√S2 的区域。黑线是均值，黑十字是带噪观测，不必全落在灰带里。'],
  ] },
  mlpPriorsDemo: { chapter: '16', steps: [
    [17, 25, 0xc02ec18f, '一次只改变一种先验',
      '`params0` 给出两层权重与偏置的高斯精度。其余四组每次只把一项除以 10，对应标准差放大 √10 倍。'],
    [33, 38, 0xf6176ce7, '设置网络与输入网格',
      '`mlpprior` 把四个精度分给含 12 个隐藏单元的网络。各组都在相同的区间 [−1,1] 上比较十个函数样本。'],
    [43, 47, 0xfa4ae515, '先抽权重，再画函数',
      '每次 `mlpinit` 从先验重抽参数，再用 `mlpfwd` 做前向计算。每条黑线对应一个网络，不是同一网络训练中的十次迭代。'],
    [66, 71, 0x625f2a56, '从标题判断变化来源',
      '标题实际使用 `ttl` 中的精度，不是 ttl2 中的标准差。找到 ab2 较小的一组，观察输出层偏置如何让整条曲线上下移动。'],
  ] },
  casinoDemo: { chapter: '17', steps: [
    [24, 31, 0x2c4e98a2, '分清点数与换骰概率',
      '发射矩阵 `obsModel` 给出两种骰子掷出 6 的概率：1/6 和 1/2。转移矩阵对角线的 0.95、0.90 表示下一次继续使用同一颗骰子的概率。'],
    [50, 56, 0xd8269233, '解码整条最优路径',
      '这里用已知参数组装 model，而不是前面拟合的 modelEM。`hmmMap` 调用 Viterbi，找使整条状态序列后验概率最大的路径。'],
    [62, 64, 0x346fbf79, '逐时刻比较滤波与平滑',
      '`hmmInferNodes` 做前向后向推断。alpha 只用截至 t 的点数，gamma 用整段观测；分别逐列取最大值，不保证得到 Viterbi 路径。'],
    [108, 118, 0x14b7640b, '对照灰底看切换位置',
      '`die-1` 用灰底标出真的偏骰区间。曲线取 alpha 或 gamma 的偏骰那一行，读的是概率而非硬判决。比较灰区边缘，看看未来观测如何改变判断。'],
  ] },
  kalmanTrackingDemo: { chapter: '18', steps: [
    [11, 21, 0x8f5df03f, '用四维状态描述二维运动',
      'F 把速度加到位置上，H 只取位置。当前分支中过程噪声协方差 Q = 0.001I，观测噪声协方差 R = I，读数比运动模型更嘈杂。'],
    [34, 38, 0x9fa05786, '从带噪位置反推轨迹',
      '`ldsSample` 生成真值 x 和观测 y。`kalmanFilter` 用增益乘观测残差来修正预测；`kalmanSmoother` 再从末时刻反推，让先前位置也利用后续读数。'],
    [40, 44, 0xfbb25d29, '核对误差的定义',
      '只比较两个位置分量。变量名虽有 mse，实际算的是所有位置误差的平方和再开根号，没有除以时间步数，也没有计入速度误差。'],
    [61, 65, 0x6cd6a5ea, '看清蓝色椭圆的比例',
      '绿圈为观测，红叉连线为滤波均值。`gaussPlot2d` 收到的是位置协方差的 0.1 倍，蓝色椭圆经过缩放，不能直接当作原尺度的置信区域。'],
  ] },
  gibbsDemoIsing: { chapter: '19', steps: [
    [39, 48, 0x1da44ea7, '控制相邻像素的一致性',
      '实际循环取 J = 0.5、1.44、5，每种用两个随机种子调用本地 `gibbs`。正耦合越强，同号邻居对当前像素的影响越大。'],
    [55, 60, 0x0914b095, '按行列比较黑白图案',
      '`subplot2` 用行区分随机种子、列区分 J。横向比较同色区域大小，纵向看随机性；一幅图是一次采样的构型，不是像素概率。'],
    [68, 72, 0x43a0e674, '从独立随机符号开始',
      '初始像素等概率取 ±1。循环中的一次 iter 只尝试更新一个格点，不是遍历全图；中间画面显示同一条链的演化。'],
    [77, 89, 0xe58c6bcd, '按邻域条件概率重抽',
      '随机挑一点，去掉越界邻居，令 wi 为其余邻居之和。抽到 +1 的概率是 `sigmoid(2*J*wi)`；邻居恰好抵消时仍各有一半机会。'],
  ] },
  mixGaussVbDemoFaithful: { chapter: '21', steps: [
    [11, 15, 0x22e35965, '给六个候选分量分配数据',
      '对标准化的喷泉数据从 K = 6 开始。`mixGaussBayesFit` 内部交替更新责任度与参数后验，用有效样本数 Nₖ 更新 αₖ = α₀ + Nₖ。'],
    [17, 21, 0x9055766d, '辨认变分目标',
      '名字虽叫 loglikHist，这里记录的是对数证据下界 ELBO，而不是普通 EM 的对数似然。曲线趋平表示相邻两次的下界变化变小。'],
    [32, 38, 0xebfdc86f, '区分小权重与删除分量',
      '回调用 αₖ/Σα 计算平均混合权重。低于 0.001 只跳过该椭圆和编号；红色中心已在循环前画出，`continue` 没有删除模型参数。'],
    [41, 51, 0x96f7099b, '对照柱高与椭圆',
      '仅当迭代到 1、15 或 94 时才进入这段。`bar(alpha)` 画的是未归一化的 α；比较同一轮各柱的相对高度，才能对应椭圆的权重。'],
  ] },
  rejectionSamplingDemo: { chapter: '23', steps: [
    [5, 6, 0x2e95acc8, '选一个容易比较的分布',
      '目标 Gamma 的形状 α = 5.7、速率 λ = 2。`floor` 取整数形状 k = 5，提议分布的速率再降为 λ−1，让右尾衰减得慢一些。'],
    [7, 8, 0x2e32b7bd, '求密度比的最大值',
      'p(x)/q(x) 正比于 x 的 (α−k) 次方乘 exp(−x)，峰值在 x = α−k。两次 `gampdf` 在这里相除得到包络常数 M，第三个参数是尺度。'],
    [10, 13, 0x773c4766, '检查红线能否罩住蓝线',
      '蓝实线是 p，红点线是 Mq。两线相切处接受概率 p/(Mq) 为 1。这段只画包络，没有生成候选样本或执行接受检验。'],
  ] },
  sampleCdf: { chapter: '23', steps: [
    [2, 5, 0x964ad489, '准备样本和阈值网格',
      '`randn` 给出十万个标准正态样本，y 从 −4 到 4 每隔 0.1 取一个阈值。网格间距限制了反查分位数的精度。'],
    [6, 11, 0x21a5a36b, '找首次超过半数的位置',
      '`cdf(k)` 是小于阈值的样本数，除以样本总数才是经验比例。变量 u 保存首次超过半数时的网格下标，不是均匀随机数。'],
    [14, 19, 0x730f50e0, '沿红箭头反查中位数',
      '从一半总数的高度水平走到蓝线，再垂直落到横轴，得到 `y(u)`。这演示了如何从累计概率反查分位数。'],
  ] },
  mcmcGmmDemo: { chapter: '24', steps: [
    [9, 17, 0xb30df8cb, '设定双峰目标',
      '两个高斯中心在 −20 和 20，权重为 0.3 和 0.7。`mixGaussLogprob` 提供目标对数密度；步长表中的 0 是切到 Gibbs 的标记。'],
    [41, 51, 0x60c47518, '区分两种走法',
      '非零步长定义对称提议 x′ = x + σϵ。零值分支则让 `gibbsSample` 交替抽取位置 x 和分量编号 q，只保留位置列用来比较。'],
    [60, 70, 0xa833bd13, '检查链是否困在一处',
      '`metropolisHastings` 按 min(1,p(x′)/p(x)) 接受对称提议。`plotConvDiagnostics` 画多条轨迹及自相关；步子太小难跨峰，太大又常被拒绝。'],
    [81, 88, 0x0cf85434, '对照理论密度与直方图',
      '红线是取指数还原的目标密度。蓝线把各箱计数按样本数和近似箱宽缩放，检查轨迹在两个峰附近停留的比例是否合理。'],
  ] },
  gibbsGaussDemo: { chapter: '24', steps: [
    [3, 9, 0x0bfb0b57, '看强相关形成的窄带',
      '两个坐标的方差都是 1，相关系数为 0.99。`gaussPlot2d` 画出的联合高斯椭圆沿对角线拉长。'],
    [11, 16, 0xca21dc8e, '固定第二个坐标',
      '令 x₂ = 0.7，则 x₁ 的条件均值为 0.99 × 0.7，条件方差为 1−0.99²。绿色密度经过缩放和下移，便于放在图底部。'],
    [18, 27, 0xc2a4241e, '核对轨迹的来源',
      '`blueSeq` 是手写的八对坐标，统一除以 3。它们用来说明一次只改一个坐标，并不是现场从上面的条件高斯抽出的样本。'],
    [30, 32, 0xd1ab1254, '沿蓝色折线逐步走',
      '每次连相邻两点，得到交替的水平段和竖直段。结合窄条件分布想一想：沿长轴移动一段距离，为什么可能需要很多次更新？'],
  ] },
  spectralClusteringDemo: { chapter: '25', steps: [
    [17, 24, 0x6d484d1b, '先在原坐标上聚类',
      '`kmeansElkan` 从两个预设中心出发，按到中心的距离分组。看红蓝分界是否切断同一个圆环或同一条螺旋。'],
    [27, 33, 0x3759fc43, '把距离转成邻接强度',
      '用内积展开两两平方距离，再以 σ = 0.1 构造高斯相似度 A。D 的对角元是度的平方根的倒数，所以 L = DAD 是归一化相似度矩阵。'],
    [36, 39, 0xaee7a5d6, '换到谱坐标再分组',
      '`eigs` 提取两个特征向量，按行除以长度得到 Y。第二次 k 均值比较的是 Y 中的点，不再直接比较原平面上的距离。'],
    [40, 44, 0xfa724f9b, '把标签映回原平面',
      '`mincenter` 决定组别，但 `plotData` 仍画原始 data。比较同一条曲线是否保持同色，不必要求两次聚类的红蓝编号相同。'],
  ] },
  chowliuTreeDemo: { chapter: '26', steps: [
    [6, 13, 0xe48d0c88, '把词之间的依赖连成树',
      '转置后每行是一篇文档。`treegmFit` 计算各对词的互信息，再对负互信息求最小生成树，等价于让树上互信息总和最大。'],
    [16, 23, 0xa1412036, '给每篇文档打分',
      '`treegmLogprob` 计算训练文档在树模型下的对数概率。Octave 会跳过 drawNetwork；直方图的横轴是文档得分，不是边权。'],
    [26, 31, 0xfe6ec765, '检查高低分文档的词',
      '对 ll 降序排列后，`chosen` 取前五项和靠近末尾的两项。再从原矩阵回查出现的词，分数低表示这种词组合在模型下较少见。'],
    [35, 40, 0x3a162c8b, '用同一顺序比较两条线',
      '红线是每行的词指示量之和，蓝点线是对数概率。两者都按 `ndx` 重排，所以蓝线下降是排序的结果，并非训练过程。'],
  ] },
  bleiLDAperplexityPlot: { chapter: '27', steps: [
    [3, 5, 0x2a2f9727, '辨认不随主题数变化的基线',
      'x 列出七种主题数。单一词频模型只有一套词分布，`unigram` 的困惑度固定为 5800；混合模型则随主题数改变。'],
    [6, 7, 0x6a9f66d1, '核对数值的来源',
      'LDA 和 pLSI 的困惑度是直接写入的数组。困惑度是每词平均负对数概率取指数，越低越好；脚本本身没有训练主题模型。'],
    [11, 14, 0xa52f70ee, '在相同主题数下比较',
      '绿星是 LDA，黑叉是 pLSI。沿同一个 x 比较纵值，例如 100 个主题时对应 3100 和 4250；连线只是连接已列出的点。'],
    [17, 20, 0xae07d867, '用图例区分四个模型',
      '按图例找到红色的混合一元模型。它的困惑度在 50 个主题后回升，说明增加主题数并不保证表中的预测指标持续改善。'],
  ] },
  mnist1NNdemo: { chapter: '28', steps: [
    [18, 24, 0x8c8f07db, '把图像变成像素向量',
      '当前分支取六万张训练图和一千张测试图。`reshape` 后转置，每行含 28 × 28 个像素。这是原始像素上的近邻基线，没有训练神经网络。'],
    [39, 49, 0xe82fb923, '预存平方和并分批',
      '先按行求 ‖x‖²，后面计算距离时反复使用。测试数恰好是 1000，因此走五批的分支，避免一次存下全部距离。'],
    [55, 57, 0x62d6fef4, '取每行最近的训练样本',
      '`sqDistance` 用 ‖x‖² + ‖z‖² − 2xᵀz 计算平方距离。按行取最小值的列下标，直接复制对应的训练标签，无需求平方根。'],
    [61, 63, 0xaeb88acc, '从打印值读分类误差',
      '对预测与真值不等的指示量取均值，再乘 100 打印百分比。这里的输出是错误率和耗时，没有绘图步骤。'],
  ] },
};

// FNV-1a over the reviewed text (ignore CRLF and trailing spaces, as in
// the public export). A drift check, not a substitute for sourceSha256.
function blockChecksum(lines: string[]): number {
  const text = lines.map(line => line.trimEnd()).join('\n');
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  }
  return hash >>> 0;
}

function formatNote(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

export function renderWalkthrough(detail: PublicDetail): string {
  if (detail.kind !== 'original' || detail.status !== 'success' || !detail.sourceCode ||
      !Object.hasOwn(reviews, detail.id)) return '';
  const review = reviews[detail.id];
  if (!detail.chapters.includes(review.chapter) || detail.source !== `demos/${detail.id}.m`) return '';

  // Match the source panel's numbering, not sourceLines (the full file).
  // The export can stop mid-line. Never shorten a block to fit the preview.
  const lines = detail.sourceCode.split('\n');
  const steps: Step[] = [];
  for (const step of review.steps) {
    const [first, last, expected] = step;
    if (last > lines.length || blockChecksum(lines.slice(first - 1, last)) !== expected) {
      if (detail.sourceTruncated && last >= lines.length) break;
      return '';
    }
    steps.push(step);
  }
  if (!steps.length) return '';

  return `<section class="walkthrough" aria-label="算法源码导读">
    <div class="walkthrough-head">
      <h3>算法源码导读</h3>
      <p>选择步骤，跳到对应源码并高亮整段。${detail.sourceTruncated ? '本页源码已截断，只标注完整可见的代码段。' : ''}</p>
    </div>
    <ol class="walkthrough-steps">${steps.map(([first, last, , label, note], index) => `
      <li><button type="button" class="walkthrough-step" aria-controls="source-code-body"
          data-walk-start="${first}" data-walk-end="${last}">
        <span class="walkthrough-title"><span class="walkthrough-number">${index + 1}</span> ${formatNote(label)}</span>
        <span class="walkthrough-note">${formatNote(note)}</span>
        <span class="walkthrough-range">第 ${first}–${last} 行 <span aria-hidden="true">↘</span></span>
      </button></li>`).join('')}
    </ol>
  </section>`;
}

export function mountWalkthrough(root: HTMLElement): void {
  const guide = root.querySelector<HTMLElement>('.walkthrough');
  const bench = root.querySelector<HTMLElement>('#detail-workbench');
  const panel = bench?.querySelector<HTMLElement>('.code-panel');
  const body = panel?.querySelector<HTMLElement>('#source-code-body');
  if (!guide || !bench || !panel || !body || panel.querySelector('.walkthrough-back')) return;

  // In the stacked layout many figures can separate the guide and the code.
  const back = root.ownerDocument.createElement('button');
  back.type = 'button';
  back.className = 'walkthrough-back';
  back.hidden = true;
  body.before(back);
  const buttons = guide.querySelectorAll<HTMLButtonElement>('.walkthrough-step');
  const rows = Array.from(body.querySelectorAll<HTMLElement>('.code-line[data-line]'));
  buttons.forEach(button => {
    button.addEventListener('click', () => {
      const start = Number(button.dataset.walkStart);
      const end = Number(button.dataset.walkEnd);
      const block = rows.slice(start - 1, end);
      if (!block.length || block.length !== end - start + 1 ||
          block.some((row, i) => Number(row.dataset.line) !== start + i)) return;

      // Let main.ts update its layout preference and the figure toolbar too.
      if (!bench.classList.contains('is-split')) {
        root.querySelector<HTMLButtonElement>('button[data-split="on"]')?.click();
      }
      body.classList.remove('only-plot');
      const filter = panel.querySelector<HTMLButtonElement>('#filter-plot-lines');
      filter?.setAttribute('aria-pressed', 'false');
      filter?.classList.remove('active');

      buttons.forEach(other => other.removeAttribute('aria-current'));
      button.setAttribute('aria-current', 'step');
      // Reuse the panel's selection so its ordinary row/figure jumps clear ours.
      body.querySelectorAll('.is-jump-flash').forEach(row => row.classList.remove('is-jump-flash'));
      block.forEach(row => row.classList.add('is-jump-flash'));
      back.textContent = `↑ 返回导读 · 步骤 ${button.querySelector('.walkthrough-title')?.textContent} · 第 ${start}–${end} 行`;
      back.hidden = false;
      back.onclick = () => {
        button.focus({ preventScroll: true });
        button.scrollIntoView({ behavior: 'instant', block: 'center' });
      };

      // Scroll the page and the nested code scroller independently. offsetTop
      // need not be relative to the code body (especially on narrow screens).
      const first = block[0];
      first.tabIndex = -1;
      first.focus({ preventScroll: true });
      panel.scrollIntoView({ behavior: 'instant', block: 'start' });
      body.scrollLeft = 0;
      body.scrollTop += first.getBoundingClientRect().top - body.getBoundingClientRect().top - 12;
      first.scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'nearest' });
    });
  });
}
