// Mathigon-inspired progressive interactive seminar engine elevated to graduate-level MLAPP rigor.
// Supports: progressive step unlock, inline fill-in-the-blank choices with mathematical diagnostics,
// hover target cross-highlighting, click-to-peek graduate glossary popovers, live parameter SVG diagrams,
// concept classification buckets, and derivation step ordering.

export interface GlossaryItem {
  id: string;
  term: string;
  en: string;
  def: string;
  formula?: string;
  chapter: string;
}

export const graduateGlossary: Record<string, GlossaryItem> = {
  jensen: {
    id: 'jensen', term: 'Jensen 不等式', en: "Jensen's inequality", chapter: '21',
    def: '对任意凹函数（如 log），期望的函数不小于函数的期望：log E[X] ≥ E[log X]。这是构造 EM 与变分推断证据下界 ELBO 的核心不等式。',
    formula: 'log E_q[p(x,z)/q(z)] ≥ E_q[log(p(x,z)/q(z))]',
  },
  schur: {
    id: 'schur', term: 'Schur 补', en: 'Schur complement', chapter: '4',
    def: '分块正定协方差矩阵求逆后自然出现的结构 Σ₁|₂ = Σ₁₁ − Σ₁₂Σ₂₂⁻¹Σ₂₁。它保证给定观测后，多元高斯的精确条件协方差严格不大于原边缘协方差。',
    formula: 'Σ₁|₂ = Σ₁₁ − Σ₁₂ Σ₂₂⁻¹ Σ₂₁',
  },
  evidence: {
    id: 'evidence', term: '边际似然（模型证据）', en: 'Marginal likelihood / Evidence', chapter: '5',
    def: '对模型参数 θ 按先验分布积分得到的观测数据概率 p(D|M) = ∫ p(D|θ)p(θ|M)dθ。它自动对过复杂的参数空间施加体积惩罚（贝叶斯奥卡姆剃刀）。',
    formula: 'p(D | M) = ∫ p(D | θ, M) p(θ | M) dθ',
  },
  kl: {
    id: 'kl', term: 'KL 散度', en: 'Kullback–Leibler divergence', chapter: '21',
    def: '衡量分布 q 相对分布 p 的非对称信息损失 KL(q‖p) = E_q[log(q/p)] ≥ 0，当且仅当 q = p 时为零。反向 KL(q‖p) 偏好锁定单峰，正向 KL(p‖q) 偏好覆盖全支撑。',
    formula: 'KL(q ‖ p) = ∫ q(z) log [q(z) / p(z)] dz ≥ 0',
  },
  mahalanobis: {
    id: 'mahalanobis', term: '马氏距离', en: 'Mahalanobis distance', chapter: '4',
    def: '经协方差矩阵逆 Σ⁻¹ 白化加权后的距离 Δ² = (x−μ)ᵀΣ⁻¹(x−μ)。它消除了量纲与相关性影响，使等距点恰好构成多元高斯的等高椭球。',
    formula: 'Δ(x, μ) = √((x − μ)ᵀ Σ⁻¹ (x − μ))',
  },
  dsep: {
    id: 'dsep', term: 'd-分离', en: 'd-separation', chapter: '10',
    def: '判断有向无环图（DAG）中两组变量条件独立性的图论准则：链式与分叉路径在观测中间节点时被阻断，而 V 结构（共同子节点）恰恰在观测到子节点或其后代时被打通。',
  },
  detailed_balance: {
    id: 'detailed_balance', term: '细致平衡条件', en: 'Detailed balance', chapter: '24',
    def: '若马尔可夫链转移核 T 满足 π(x)T(x→x′) = π(x′)T(x′→x)，则从 x 流向 x′ 的概率通量与反向通量处处抵消，必保证 π 是该链的平稳分布。',
    formula: 'π(x) T(x → x′) = π(x′) T(x′ → x)',
  },
  subgradient: {
    id: 'subgradient', term: '次梯度', en: 'Subgradient', chapter: '13',
    def: '把导数推广到不可微凸函数（如 |w| 在 0 点）的工具：在尖点处所有支撑切线的斜率集合（对 |w| 在 0 点为 [−1, +1]）。只要 0 落入次梯度集合，即达全局最优。',
  },
  vanishing: {
    id: 'vanishing', term: '梯度消失与残差流', en: 'Vanishing gradients & residual flow', chapter: '28',
    def: '深层网络反向传播需连乘各层雅可比矩阵 ∏ ∂h⁽ᵏ⁾/∂h⁽ᵏ⁻¹⁾；若激活导数上限 < 1（如 σ′ ≤ 0.25），梯度按层数指数衰减。残差连接引入恒等项 I + ∂F/∂h，打通梯度高速通道。',
  },
  conjugate: {
    id: 'conjugate', term: '共轭先验', en: 'Conjugate prior', chapter: '3',
    def: '若先验分布与似然函数结合后，后验分布仍属于与先验相同的参数族（如 Beta–二项、Gaussian–Gaussian、Dirichlet–多项），则称先验与似然共轭，更新有闭式解。',
  },
};

export interface InlineBlank {
  id: string;
  options: string[]; // First option is always correct; UI shuffles deterministically
  hint: string;
}

export interface BucketExercise {
  title: string;
  buckets: [string, string];
  items: { text: string; bucket: 0 | 1; why: string }[];
}

export interface OrderExercise {
  title: string;
  items: { id: string; text: string }[]; // Correct order
}

export type SeminarVisualId =
  | 'occam-evidence'
  | 'cov-eig-transform'
  | 'l1-l2-geometry'
  | 'elbo-tightness'
  | 'dsep-triads'
  | 'deep-grad-flow';

export interface SeminarStep {
  id: string;
  heading: string;
  // Supports inline markup: {{blank:id}}, [[gloss:id|显示文字]], {{target:key|显示文字}}
  body: string[];
  formulaHtml?: string;
  blanks?: InlineBlank[];
  visual?: SeminarVisualId;
  buckets?: BucketExercise;
  ordering?: OrderExercise;
  takeaway?: string;
}

export interface GraduateSeminar {
  id: string;
  order: string;
  chapters: string[];
  primaryChapter: string;
  title: string;
  subtitle: string;
  levelTag: string;
  estMinutes: number;
  steps: SeminarStep[];
}

export const graduateSeminars: GraduateSeminar[] = [
  {
    id: 'bayesian-occam',
    order: '01',
    chapters: ['2', '5'],
    primaryChapter: '5',
    title: '贝叶斯模型选择与奥卡姆剃刀',
    subtitle: '为什么更复杂的模型在训练似然上永远占优，却在边际似然（模型证据）上落败？',
    levelTag: 'Ch 2 & 5 · 贝叶斯统计',
    estMinutes: 6,
    steps: [
      {
        id: 'occ-1',
        heading: '最大似然的盲区：永远偏爱最复杂的模型',
        body: [
          '设我们观测到一组带噪数据 D，正在比较三个嵌套模型：简单模型 M₁（1 次直线）、适中模型 M₂（3 次曲线）和过复杂模型 M₃（9 次高阶多项式）。',
          '如果我们只比较最大似然 max_θ p(D | θ, M)，随着自由度增加，训练残差单调下降，因此最大似然必然选出 {{blank:b1}}。',
        ],
        blanks: [
          { id: 'b1', options: ['最复杂的 M₃', '适中的 M₂', '最简单的 M₁'], hint: '嵌套模型族中，高阶模型把低阶模型作为特例包含在内，因此最大似然只会单调不减。' },
        ],
        takeaway: '最大似然只看参数空间里“最好的那一个点”，完全忽略了为找到这个点付出的参数空间体积代价。',
      },
      {
        id: 'occ-2',
        heading: '边际似然：把“整个参数空间”纳入积分',
        body: [
          '贝叶斯模型比较不看单点峰值，而是计算 [[gloss:evidence|边际似然（模型证据）]] p(D | M) = ∫ p(D | θ, M) p(θ | M) dθ。',
          '把所有可能的数据集 D 排在横轴上（见右侧交互图），因为概率分布必须满足归一化约束 ∑_D p(D | M) = 1，所以一个模型能解释的数据集范围越广，它分配给其中**某一个具体数据集 D₀** 的概率密度就越 {{blank:b2}}。',
        ],
        formulaHtml: '<span class="m-fn">p</span>(<var>D</var> | <var>M</var>) = <span class="m-op">&int;</span> <span class="m-fn">p</span>(<var>D</var> | <var>&theta;</var>, <var>M</var>) <span class="m-fn">p</span>(<var>&theta;</var> | <var>M</var>) d<var>&theta;</var>',
        blanks: [
          { id: 'b2', options: ['被稀释变低', '同步升高', '保持不变'], hint: '三条曲线下的总面积都必须严格等于 1（概率守恒定律）。' },
        ],
        visual: 'occam-evidence',
      },
      {
        id: 'occ-3',
        heading: '拉普拉斯近似看清“奥卡姆因子”的数学分解',
        body: [
          '在后验众数 θ_MAP 附近对对数证据做二阶泰勒展开，可将 log p(D | M) 拆成两项：第一项是 {{target:fit|最优拟合对数似然}}，第二项称为 {{target:occam|奥卡姆惩罚因子}}，正比于参数后验体积与先验体积之比 log(V_post / V_prior)。',
          '由于观测数据总是把参数收缩到先验空间的一小块区域内，V_post < V_prior，因此奥卡姆因子恒为 {{blank:b3}}，自动扣减多余参数维度。',
        ],
        formulaHtml: '<span class="m-fn">log p</span>(<var>D</var>|<var>M</var>) &approx; <span class="m-fn">log p</span>(<var>D</var>|<var>&theta;</var><sub>MAP</sub>) + <span class="m-fn">log</span><span class="m-frac sm"><span class="m-num"><var>V</var><sub>post</sub></span><span class="m-den"><var>V</var><sub>prior</sub></span></span>',
        blanks: [
          { id: 'b3', options: ['负数（惩罚项）', '正数（奖励项）', '恒等于零'], hint: 'V_post / V_prior < 1，取对数后必为负值；维度 d 越高，每多一维就多乘一个小于 1 的收缩比。' },
        ],
        takeaway: '无需划分交叉验证集，贝叶斯边际似然天然在“拟合精度”与“参数空间收缩代价”之间达成平衡。',
      },
      {
        id: 'occ-4',
        heading: '研究生概念辨析：按估计框架归类',
        body: ['把下面 6 个核心概念准确归入「点估计（MLE / MAP）」或「全贝叶斯积分推断」两个桶中：'],
        buckets: {
          title: '点击卡片选择它所属的推断范式',
          buckets: ['点估计（MLE / MAP）', '全贝叶斯积分推断'],
          items: [
            { text: '只返回单一最优参数 θ̂，忽略参数方差', bucket: 0, why: 'MLE 与 MAP 均通过优化寻找单点解。' },
            { text: '预测分布 p(y*|D) 对整个后验 p(θ|D) 积分', bucket: 1, why: '后验预测将参数不确定性自然传递到新样本预测区间。' },
            { text: 'MAP 在非线性重参数化下众数位置会漂移', bucket: 0, why: '变量变换引入雅可比行列式，密度峰值不具重参数化不变性。' },
            { text: '用边际似然 p(D|M) 实现内置奥卡姆剃刀', bucket: 1, why: '模型证据需要对整个参数空间按先验积分。' },
            { text: '无需验证集即可在解析共轭族下直接比较模型', bucket: 1, why: '共轭族（如 Beta-二项、高斯线性回归）边际似然有闭式解。' },
            { text: '等价于带 L2/L1 正则化的经验风险最小化', bucket: 0, why: '高斯先验下的 MAP 等价于岭回归，拉普拉斯先验下的 MAP 等价于 Lasso。' },
          ],
        },
      },
    ],
  },
  {
    id: 'gaussian-geometry',
    order: '02',
    chapters: ['4', '12'],
    primaryChapter: '4',
    title: '协方差矩阵的线性几何与 Schur 补',
    subtitle: '从特征分解看椭球拉伸旋转，并直观证明高斯条件推断为何必然压缩方差',
    levelTag: 'Ch 4 & 12 · 矩阵与高斯模型',
    estMinutes: 7,
    steps: [
      {
        id: 'gau-1',
        heading: '对称正定协方差矩阵的谱分解：先拉伸，再旋转',
        body: [
          '任意 d 维对称正定协方差矩阵 Σ 均可正交对角化为 Σ = U Λ Uᵀ。这意味着生成多元高斯样本 x = μ + U Λ^(1/2) z（z ~ N(0, I)）只需两步几何变换：',
          '先把标准各向同性单位圆沿坐标轴按特征值平方根 {{target:eig|√λ₁, √λ₂ 拉伸}} 成轴对齐椭圆，再由正交矩阵 {{target:rot|U 旋转角度 θ}}。',
          '请拖动下方交互图中的 λ₁、λ₂ 与旋转角 θ，确认当 λ₁ = λ₂ 时旋转角 θ 对分布形状 {{blank:g1}}。',
        ],
        formulaHtml: '<var>&Sigma;</var> = <var>U</var><var>&Lambda;</var><var>U</var><sup>T</sup><span class="m-sep">,</span><var>&Delta;</var><sup>2</sup> = (<var>x</var>&minus;<var>&mu;</var>)<sup>T</sup><var>&Sigma;</var><sup>&minus;1</sup>(<var>x</var>&minus;<var>&mu;</var>)',
        blanks: [
          { id: 'g1', options: ['完全不起作用（球形各向同性）', '仍会倾斜椭圆主轴', '使协方差矩阵奇异'], hint: '当 λ₁ = λ₂ = σ² 时，U (σ²I) Uᵀ = σ² U Uᵀ = σ²I，旋转矩阵 U 完全抵消。' },
        ],
        visual: 'cov-eig-transform',
      },
      {
        id: 'gau-2',
        heading: '马氏距离与白化变换：让椭球退回标准圆',
        body: [
          '在 [[gloss:mahalanobis|马氏距离]] 中出现的是精度矩阵 Σ⁻¹ = U Λ⁻¹ Uᵀ。长轴方向方差 λ₁ 很大，求逆后权重 1/λ₁ 反而很小。',
          '因此，在相同欧氏距离下，沿**高方差长轴**偏离中心点，在统计意义上比沿**低方差短轴**偏离更 {{blank:g2}}。',
        ],
        blanks: [
          { id: 'g2', options: ['常见（马氏距离更小）', '异常（马氏距离更大）', '完全等价'], hint: '除以大标准差 √λ₁ 后归一化偏离量更小，对应更高的概率密度。' },
        ],
        takeaway: 'PCA 选的是最大特征值方向（保留最多变化），而异常检测看的是最小特征值方向的偏离（马氏距离惩罚最严）。',
      },
      {
        id: 'gau-3',
        heading: '分块高斯的 Schur 补：观测信息必然压缩不确定性',
        body: [
          '将联合高斯向量拆成未知块 x₁ 与观测块 x₂，利用 [[gloss:schur|Schur 补]] 可得精确条件协方差 Σ₁|₂ = Σ₁₁ − Σ₁₂ Σ₂₂⁻¹ Σ₂₁。',
          '因为 Σ₂₂⁻¹ 正定，二次型 Σ₁₂ Σ₂₂⁻¹ Σ₂₁ 必为半正定矩阵，这意味着：观测到任何相关变量 x₂ 后，对 x₁ 的条件方差 {{blank:g3}}，且该新方差竟然**不依赖于具体观测数值 x₂**！',
        ],
        formulaHtml: '<var>&Sigma;</var><sub>1|2</sub> = <var>&Sigma;</var><sub>11</sub> &minus; <var>&Sigma;</var><sub>12</sub><var>&Sigma;</var><sub>22</sub><sup>&minus;1</sup><var>&Sigma;</var><sub>21</sub> &preceq; <var>&Sigma;</var><sub>11</sub>',
        blanks: [
          { id: 'g3', options: ['单调不增（严格缩小或保持）', '可能随观测值增大', '总是变成零'], hint: '减去一个半正定矩阵在 Loewner 序下必满足 Σ₁|₂ ⪯ Σ₁₁。' },
        ],
        takeaway: '这一性质直接驱动了卡尔曼滤波（Ch 18）与高斯过程回归（Ch 15）的闭式后验协方差更新。',
      },
    ],
  },
  {
    id: 'l1-l2-geometry',
    order: '03',
    chapters: ['7', '8', '13'],
    primaryChapter: '13',
    title: '正则化的约束几何：L1 为何天然稀疏？',
    subtitle: '把拉格朗日惩罚还原为范数约束球，一眼看透 Lasso 尖角与 Ridge 圆弧的几何差别',
    levelTag: 'Ch 7 & 13 · 稀疏与正则化',
    estMinutes: 6,
    steps: [
      {
        id: 'reg-1',
        heading: '惩罚形式与约束形式的拉格朗日等价',
        body: [
          '最小化 ‖y − Xw‖₂² + λ‖w‖_p^p 在凸优化中与“在范数球 ‖w‖_p ≤ t 内最小化残差椭圆 ‖y − Xw‖₂²”完全等价。',
          '在二维权重平面 (w₁, w₂) 上，最小二乘的等高线是以 OLS 解 w_OLS 为中心的一圈圈同心椭圆；随着惩罚强度 λ 增大，约束球半径 t 会不断 {{blank:r1}}。',
        ],
        blanks: [
          { id: 'r1', options: ['向原点收缩', '向外扩张', '绕原点旋转'], hint: 'λ 越大对权重大小限制越严，等价于可行域半径 t 越小。' },
        ],
      },
      {
        id: 'reg-2',
        heading: '对比 L1 菱形尖角 vs L2 圆形光边界',
        body: [
          '在右侧交互图中拖动约束半径 t，对比 {{target:l1|L1 菱形可行域（|w₁|+|w₂|≤t）}} 与 {{target:l2|L2 圆形可行域（w₁²+w₂²≤t²）}} 首次撞上蓝色损失椭圆的切点位置。',
          '由于 L1 菱形的顶点尖锐地突出在坐标轴上，损失椭圆极容易先撞上顶点，使某一维权重恰好变成 {{blank:r2}}；而 L2 圆周处处光滑，切点几乎总落在象限内部。',
        ],
        formulaHtml: '<span class="m-fn">min</span> &#8214;<var>y</var>&minus;<var>Xw</var>&#8214;<sub>2</sub><sup>2</sup> &nbsp;s.t.&nbsp; &#8214;<var>w</var>&#8214;<sub>1</sub> &le; <var>t</var> &nbsp;vs.&nbsp; &#8214;<var>w</var>&#8214;<sub>2</sub><sup>2</sup> &le; <var>t</var><sup>2</sup>',
        blanks: [
          { id: 'r2', options: ['精确的 0（实现特征选择）', '无限大', '与 w_OLS 完全相等'], hint: '落在 w₁=0 或 w₂=0 坐标轴顶点上，对应变量即被彻底剔除出模型。' },
        ],
        visual: 'l1-l2-geometry',
      },
      {
        id: 'reg-3',
        heading: '次梯度视角与高维共线性陷阱',
        body: [
          '从解析优化角度看，L1 在原点不可微，必须用 [[gloss:subgradient|次梯度]] 写出软阈值算子（soft-thresholding）：只要特征与残差的相关度低于阈值 λ，权重就被直接压零。',
          '同时，如果两个真实相关特征高度共线（x₁ ≈ x₂），纯粹的 L1 惩罚往往随机选出其中一个而把另一个归零；将其与 L2 结合形成 **Elastic Net** 可同时保留稀疏性与组稳定性。',
        ],
        buckets: {
          title: '概念归类：L1（Lasso）vs L2（Ridge）特性对比',
          buckets: ['L1 正则化（Lasso）', 'L2 正则化（Ridge）'],
          items: [
            { text: '对应贝叶斯中的拉普拉斯先验（原点尖峰）', bucket: 0, why: 'Laplace(0, b) 负对数密度正比于 |w|。' },
            { text: '对应贝叶斯中的高斯先验，存在闭式矩阵解', bucket: 1, why: 'ŵ = (XᵀX + λI)⁻¹Xᵀy 直接解析可解。' },
            { text: '约束域为高维正交多胞体，顶点落在坐标轴上', bucket: 0, why: '尖角几何导致稀疏解。' },
            { text: '按比例成组收缩共线特征的权重，不轻易丢弃', bucket: 1, why: '严格凸二次惩罚偏好将权重均分给相关特征。' },
          ],
        },
      },
    ],
  },
  {
    id: 'elbo-variational',
    order: '04',
    chapters: ['11', '21'],
    primaryChapter: '21',
    title: 'EM 与变分推断：ELBO 恒等式与紧界',
    subtitle: '一行恒等式同时打通 EM 算法和现代变分推断（含 VAE）的核心数学原理',
    levelTag: 'Ch 11 & 21 · 变分推断',
    estMinutes: 8,
    steps: [
      {
        id: 'vi-1',
        heading: '为什么潜变量模型的对数似然算不动？',
        body: [
          '面对含潜变量 z 的概率模型，观测对数似然 log p(x) = log ∫ p(x, z) dz 把“求和/积分”套在了对数里面，导致各项强烈耦合，难以直接求导。',
          '解决思路是引入任意辅助变分分布 q(z)，利用 [[gloss:jensen|Jensen 不等式]] 把 log 移到积分内部，得到一个可计算的下界——证据下界 ELBO(q)。',
        ],
        formulaHtml: '<span class="m-fn">log p</span>(<var>x</var>) = <span class="m-fn">ELBO</span>(<var>q</var>) + <span class="m-fn">KL</span>(<var>q</var>(<var>z</var>) &#8214; <var>p</var>(<var>z</var>|<var>x</var>))',
      },
      {
        id: 'vi-2',
        heading: '核心恒等式：ELBO 与 KL 散度此消彼长',
        body: [
          '注意恒等式左侧的 log p(x) 只取决于观测数据 x 和模型参数 θ，与你选什么辅助分布 q(z) **完全无关**！',
          '在右侧交互图中拖动变分分布 q 的均值与宽度：因为 [[gloss:kl|KL(q ‖ p)]] 恒大于等于 0，所以在固定参数 θ 时，最大化 ELBO(q) 与最小化 KL(q ‖ p(z|x)) 是 {{blank:v1}}。',
        ],
        blanks: [
          { id: 'v1', options: ['完全等价的', '相互矛盾的', '毫无关系的'], hint: '两者之和恒等于常数 log p(x)，一个升高多少，另一个就精确降低多少！' },
        ],
        visual: 'elbo-tightness',
      },
      {
        id: 'vi-3',
        heading: 'EM 只是“精确变分推断”的特例',
        body: [
          '在 EM 算法的 E 步中，如果我们允许 q 取遍所有可能分布，把 q 直接设为精确后验 q*(z) = p(z | x, θ_old)，此时 KL 散度降为 {{blank:v2}}，下界 ELBO 在当前参数处与真实对数似然紧紧相切！',
          '而在复杂模型（如大型 Ising 场或深层 VAE）中精确后验算不动，于是退一步把 q 限制在平均场高斯族里最大化 ELBO——这就是变分推断。',
        ],
        blanks: [
          { id: 'v2', options: ['0（下界完全贴紧）', '正无穷', 'log p(x)'], hint: '当 q = p 时，KL(q‖p) = E_q[log(p/p)] = 0。' },
        ],
      },
      {
        id: 'vi-4',
        heading: '排一排：严格证明 EM 观测对数似然单调不减的四步逻辑',
        body: ['按严密数学推导顺序，点击或上下移动排列 EM 单调性证明的 4 个核心步骤：'],
        ordering: {
          title: '将下列 4 步排成正确的证明顺序（由第 1 步到第 4 步）',
          items: [
            { id: 's1', text: 'E 步：固定 θ⁽ᵗ⁾，令 q⁽ᵗ⁾(z) = p(z | x, θ⁽ᵗ⁾)，使 KL 散度归零，ELBO(q⁽ᵗ⁾, θ⁽ᵗ⁾) = log p(x | θ⁽ᵗ⁾)' },
            { id: 's2', text: 'M 步：固定 q⁽ᵗ⁾，优化参数得 θ⁽ᵗ⁺¹⁾ = argmax_θ ELBO(q⁽ᵗ⁾, θ)，因此 ELBO(q⁽ᵗ⁾, θ⁽ᵗ⁺¹⁾) ≥ ELBO(q⁽ᵗ⁾, θ⁽ᵗ⁾)' },
            { id: 's3', text: '非负性：对任意分布与参数恒有 KL(q⁽ᵗ⁾ ‖ p(z|x, θ⁽ᵗ⁺¹⁾)) ≥ 0，故 log p(x | θ⁽ᵗ⁺¹⁾) ≥ ELBO(q⁽ᵗ⁾, θ⁽ᵗ⁺¹⁾)' },
            { id: 's4', text: '串联不等式得证：log p(x | θ⁽ᵗ⁺¹⁾) ≥ ELBO(q⁽ᵗ⁾, θ⁽ᵗ⁺¹⁾) ≥ ELBO(q⁽ᵗ⁾, θ⁽ᵗ⁾) = log p(x | θ⁽ᵗ⁾)' },
          ],
        },
      },
    ],
  },
  {
    id: 'dsep-mcmc',
    order: '05',
    chapters: ['10', '19', '24'],
    primaryChapter: '10',
    title: '图模型 d-分离与 MCMC 细致平衡',
    subtitle: '亲手切换三种基本有向图结构检验条件独立性，并对比变分与 MCMC 推断选型',
    levelTag: 'Ch 10 & 24 · 图模型与采样',
    estMinutes: 7,
    steps: [
      {
        id: 'gm-1',
        heading: '有向图的三种基本原子结构（d-分离准则）',
        body: [
          '复杂贝叶斯网络里的任意路径都可以拆解成三种三节点原子结构：链式（A → B → C）、分叉（A ← B → C）和汇合 V 结构（A → B ← C）。',
          '在右侧交互图中切换结构并点击中间节点 B 设定“已观测 / 未观测”。观察最反直觉的 V 结构（如洒水器 → 草湿 ← 下雨）：未观测草湿时两原因独立，一旦观测到草湿，两原因变得 {{blank:m1}}（解释消除效应）。',
        ],
        blanks: [
          { id: 'm1', options: ['条件相关（路径被打通）', '更加独立（路径被阻断）', '先验概率归零'], hint: '知道草地湿了，再发现洒水器开着，下雨的后验概率立刻下降——说明两原因在给定结果下负相关。' },
        ],
        visual: 'dsep-triads',
      },
      {
        id: 'gm-2',
        heading: '当图模型出现稠密环路：MCMC 的细致平衡构造',
        body: [
          '当图含大量环路或连续非共轭后验时，精确消元树宽爆炸。Metropolis–Hastings 不直接算难算的配分函数 Z，而是设计转移概率 T(x→x′) 满足 [[gloss:detailed_balance|细致平衡条件]] π(x)T(x→x′) = π(x′)T(x′→x)。',
          '接受率只涉及密度比值 π(x′)/π(x) = [p̃(x′)/Z] / [p̃(x)/Z]，其中的归一化常数 Z 在分子分母中 {{blank:m2}}！',
        ],
        formulaHtml: '<var>&pi;</var>(<var>x</var>)<var>T</var>(<var>x</var>&rarr;<var>x</var>&prime;) = <var>&pi;</var>(<var>x</var>&prime;)<var>T</var>(<var>x</var>&prime;&rarr;<var>x</var>)',
        blanks: [
          { id: 'm2', options: ['精确消去', '被平方放大', '需要二次近似'], hint: '这就是 MCMC 能对几乎任意未归一化后验采样的核心魔术。' },
        ],
      },
      {
        id: 'gm-3',
        heading: '实战选型：变分推断（VI）vs MCMC 采样',
        body: ['把下面 6 个工程与统计特征归类到更符合的近似推断家族中：'],
        buckets: {
          title: '变分推断 vs MCMC 核心特性对比',
          buckets: ['变分推断（VI）', 'MCMC 采样'],
          items: [
            { text: '把积分问题转化为确定性优化问题，易结合小批量 SGD 扩展到大数据', bucket: 0, why: '随机变分推断（SVI）可高效处理百万级样本。' },
            { text: '在样本量趋于无穷时渐近无偏，可逼近任意复杂多峰后验', bucket: 1, why: '只要链满足遍历性与细致平衡，平稳分布即精确后验。' },
            { text: '平均场近似通常会系统性低估后验方差与变量相关性', bucket: 0, why: '最小化反向 KL(q‖p) 具有锁定单峰、低估支撑宽度的倾向。' },
            { text: '样本存在自相关，需要借助有效样本量 ESS 与 R̂ 诊断混合性', bucket: 1, why: '相关样本的信息量小于独立同分布样本。' },
          ],
        },
      },
    ],
  },
  {
    id: 'deep-grad-flow',
    order: '06',
    chapters: ['16', '28'],
    primaryChapter: '28',
    title: '深度表示、链式法则与梯度消失机制',
    subtitle: '用交互式深层梯度流实验，从微积分链式法则看透 Sigmoid 梯度消失与 ResNet 残差高速路',
    levelTag: 'Ch 28 · 深度学习理论',
    estMinutes: 7,
    steps: [
      {
        id: 'dl-1',
        heading: '深层网络反向传播的本质：连乘雅可比矩阵',
        body: [
          '对于 L 层前馈网络 h⁽ˡ⁾ = φ(W⁽ˡ⁾h⁽ˡ⁻¹⁾ + b⁽ˡ⁾)，第 1 层的参数梯度需要把从输出层 L 传回来的误差连乘 L−1 次：∂h⁽ᴸ⁾/∂h⁽¹⁾ = ∏ ∂h⁽ᵏ⁾/∂h⁽ᵏ⁻¹⁾。',
          '标准 Sigmoid 函数导数 σ′(z) = σ(z)(1 − σ(z)) 的全局最大值只有 {{blank:d1}}。哪怕权重尺度为 1，反向传播经过 10 层后，信号也会被乘上 0.25¹⁰ ≈ 10⁻⁶ 而几乎彻底消失！',
        ],
        formulaHtml: '<span class="m-frac sm"><span class="m-num">&part;<var>L</var></span><span class="m-den">&part;<var>h</var><sup>(1)</sup></span></span> = <span class="m-frac sm"><span class="m-num">&part;<var>L</var></span><span class="m-den">&part;<var>h</var><sup>(<var>L</var>)</sup></span></span> <span class="m-op sm">&prod;<sub><var>k</var>=2</sub><sup><var>L</var></sup></span> <span class="m-fn">&phi;</span>&prime;(<var>z</var><sup>(<var>k</var>)</sup>) <var>W</var><sup>(<var>k</var>)</sup>',
        blanks: [
          { id: 'd1', options: ['0.25（在 z=0 处取得）', '1.0', '0.5'], hint: 'σ(0) = 0.5，故 σ′(0) = 0.5 × (1 − 0.5) = 0.25。' },
        ],
      },
      {
        id: 'dl-2',
        heading: '实时观察：激活函数与残差连接如何改变深层梯度流',
        body: [
          '在右侧交互图中增加网络深度 L（从 4 层拉到 24 层），切换激活函数并开启 **残差连接（ResNet）**。',
          '残差块改为 h⁽ˡ⁾ = h⁽ˡ⁻¹⁾ + F(h⁽ˡ⁻¹⁾) 后，单层导数多出一个恒等项 {{target:id|1 + ∂F/∂h}}；即便深层分支导数很小，梯度仍能沿 {{blank:d2}} 无损直达浅层！',
        ],
        blanks: [
          { id: 'd2', options: ['恒等捷径（Skip Connection）', '更高的学习率', '更小的批量大小'], hint: '展开 ∏(1 + F′) 总包含一个常数项 1，直接把顶层梯度传到底层。' },
        ],
        visual: 'deep-grad-flow',
        takeaway: '从 Sigmoid → ReLU → He 初始化 → ResNet 残差流，现代深度学习的每一次架构突破，数学上都在守护前向方差与反向梯度范数的尺度稳定。',
      },
    ],
  },
];

export const seminarForChapter = (chapterKey: string) =>
  graduateSeminars.find(s => s.primaryChapter === chapterKey) ??
  graduateSeminars.find(s => s.chapters.includes(chapterKey));

const esc = (v: string | number) => String(v).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));

function renderProse(text: string, blanks: InlineBlank[] = [], stepSeed: number): string {
  // Replace {{blank:id}}, [[gloss:id|label]], {{target:key|label}}
  let html = esc(text);
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  html = html.replace(/\[\[gloss:([a-z_]+)\|([^\]]+)\]\]/g, (_, id: string, label: string) =>
    `<button type="button" class="gloss-term" data-gloss="${id}">${label}</button>`
  );

  html = html.replace(/\{\{target:([a-z0-9_-]+)\|([^}]+)\}\}/g, (_, key: string, label: string) =>
    `<span class="target-term" data-target="${key}" tabindex="0">${label}</span>`
  );

  html = html.replace(/\{\{blank:([a-z0-9_-]+)\}\}/g, (_, id: string) => {
    const b = blanks.find(x => x.id === id);
    if (!b) return '___';
    // Deterministic shuffle so correct answer isn't always first
    const indexed = b.options.map((opt, idx) => ({ opt, correct: idx === 0 }));
    const shift = (stepSeed + id.charCodeAt(id.length - 1)) % indexed.length;
    const rotated = indexed.slice(shift).concat(indexed.slice(0, shift));
    return `<span class="inline-blank" data-blank="${id}">
      <span class="blank-pills" role="group" aria-label="选择填空答案">${rotated.map(item =>
        `<button type="button" class="blank-opt" data-correct="${item.correct ? '1' : '0'}">${esc(item.opt)}</button>`
      ).join('')}</span>
      <span class="blank-fb" aria-live="polite"></span>
    </span>`;
  });
  return html;
}

// -----------------------------------------------------------------------------
// Live Graduate SVG Visuals for Seminars

function mountSeminarVisual(container: HTMLElement, kind: SeminarVisualId) {
  if (kind === 'occam-evidence') {
    let complexity = 0.45;
    container.innerHTML = `<div class="sem-vis-box">
      <div class="sem-vis-ctrl"><label>当前观测数据复杂度 D₀ <output id="occ-out">中等</output><input type="range" id="occ-sl" min="0.1" max="0.9" step="0.02" value="${complexity}"></label></div>
      <div id="occ-svg"></div>
    </div>`;
    const svgBox = container.querySelector('#occ-svg')!;
    const out = container.querySelector('#occ-out')!;
    const draw = () => {
      const W = 520, H = 230, L = 38, R = 500, T = 26, B = 192;
      const xs = Array.from({ length: 121 }, (_, i) => i / 120);
      const g = (x: number, m: number, s: number) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
      const m1 = xs.map(x => g(x, 0.22, 0.08));
      const m2 = xs.map(x => g(x, 0.46, 0.16));
      const m3 = xs.map(x => g(x, 0.62, 0.34));
      const ymax = Math.max(...m1) * 1.1;
      const sx = (v: number) => L + v * (R - L);
      const sy = (v: number) => B - (v / ymax) * (B - T);
      const poly = (arr: number[], col: string) =>
        `<polyline points="${xs.map((x, i) => `${sx(x).toFixed(1)},${sy(arr[i]).toFixed(1)}`).join(' ')}" fill="none" stroke="${col}" stroke-width="2.4"/>`;
      const p1 = g(complexity, 0.22, 0.08), p2 = g(complexity, 0.46, 0.16), p3 = g(complexity, 0.62, 0.34);
      const winner = p1 >= p2 && p1 >= p3 ? 'M₁ 胜出（简单模型）' : p2 >= p3 ? 'M₂ 胜出（适中模型）' : 'M₃ 胜出（复杂模型）';
      out.textContent = winner;
      svgBox.innerHTML = `<svg class="ilab-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="贝叶斯奥卡姆剃刀示意图">
        <path d="M${L},${T} V${B} H${R}" fill="none" stroke="#9aa69e" stroke-width="1"/>
        ${poly(m1, '#2b5b8c')}${poly(m2, '#1f6b56')}${poly(m3, '#c2632b')}
        <line x1="${sx(complexity).toFixed(1)}" y1="${T}" x2="${sx(complexity).toFixed(1)}" y2="${B}" stroke="#182620" stroke-width="1.6" stroke-dasharray="4 3"/>
        <circle cx="${sx(complexity).toFixed(1)}" cy="${sy(p1).toFixed(1)}" r="4.5" fill="#2b5b8c"/>
        <circle cx="${sx(complexity).toFixed(1)}" cy="${sy(p2).toFixed(1)}" r="4.5" fill="#1f6b56"/>
        <circle cx="${sx(complexity).toFixed(1)}" cy="${sy(p3).toFixed(1)}" r="4.5" fill="#c2632b"/>
        <text x="${L + 8}" y="16" class="ilab-legend"><tspan fill="#2b5b8c">━━ M₁ 简单</tspan><tspan dx="12" fill="#1f6b56">━━ M₂ 适中</tspan><tspan dx="12" fill="#c2632b">━━ M₃ 复杂</tspan></text>
        <text x="${(L + R) / 2}" y="${H - 8}" text-anchor="middle" class="ilab-axis">所有可能数据集空间 D（面积均恒为 1）</text>
      </svg>`;
    };
    container.querySelector<HTMLInputElement>('#occ-sl')!.addEventListener('input', e => {
      complexity = Number((e.target as HTMLInputElement).value);
      draw();
    });
    draw();
  } else if (kind === 'cov-eig-transform') {
    const st = { l1: 2.2, l2: 0.65, deg: 35 };
    container.innerHTML = `<div class="sem-vis-box">
      <div class="sem-vis-ctrl sem-3col">
        <label>λ₁ <output data-k="l1">${st.l1}</output><input type="range" data-k="l1" min="0.4" max="3.0" step="0.1" value="${st.l1}"></label>
        <label>λ₂ <output data-k="l2">${st.l2}</output><input type="range" data-k="l2" min="0.2" max="2.5" step="0.05" value="${st.l2}"></label>
        <label>旋转角 θ <output data-k="deg">${st.deg}°</output><input type="range" data-k="deg" min="-90" max="90" step="5" value="${st.deg}"></label>
      </div>
      <div id="cov-svg"></div>
    </div>`;
    const svgBox = container.querySelector('#cov-svg')!;
    const draw = () => {
      const W = 520, H = 220, cx = 260, cy = 114, sc = 46;
      const th = (st.deg * Math.PI) / 180, c = Math.cos(th), s = Math.sin(th);
      const r1 = Math.sqrt(st.l1), r2 = Math.sqrt(st.l2);
      const pts: string[] = [];
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const ux = r1 * Math.cos(a), uy = r2 * Math.sin(a);
        const rx = c * ux - s * uy, ry = s * ux + c * uy;
        pts.push(`${(cx + rx * sc).toFixed(1)},${(cy - ry * sc).toFixed(1)}`);
      }
      const u1x = cx + c * r1 * sc, u1y = cy - s * r1 * sc;
      const u2x = cx - s * r2 * sc, u2y = cy - c * r2 * sc;
      const rho = ((st.l1 - st.l2) * s * c) / Math.sqrt((st.l1 * c * c + st.l2 * s * s) * (st.l1 * s * s + st.l2 * c * c));
      svgBox.innerHTML = `<svg class="ilab-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="协方差矩阵特征分解椭圆变换">
        <line x1="30" y1="${cy}" x2="490" y2="${cy}" stroke="#e5e8df"/><line x1="${cx}" y1="16" x2="${cx}" y2="204" stroke="#e5e8df"/>
        <circle cx="${cx}" cy="${cy}" r="${sc}" fill="none" stroke="#9aa69e" stroke-dasharray="4 4"/>
        <polygon points="${pts.join(' ')}" fill="rgba(31,107,86,0.14)" stroke="#1f6b56" stroke-width="2.2" data-vis-target="rot"/>
        <line x1="${cx}" y1="${cy}" x2="${u1x.toFixed(1)}" y2="${u1y.toFixed(1)}" stroke="#c2632b" stroke-width="2.6" data-vis-target="eig"/>
        <line x1="${cx}" y1="${cy}" x2="${u2x.toFixed(1)}" y2="${u2y.toFixed(1)}" stroke="#2b5b8c" stroke-width="2.4" data-vis-target="eig"/>
        <text x="20" y="18" class="ilab-legend"><tspan fill="#9aa69e">--- 标准圆 I</tspan><tspan dx="12" fill="#1f6b56">━━ 变换后椭球 Σ</tspan><tspan dx="12" fill="#c2632b">━━ √λ₁u₁</tspan><tspan dx="12" fill="#49574f">相关系数 ρ=${rho.toFixed(2)}</tspan></text>
      </svg>`;
    };
    container.querySelectorAll<HTMLInputElement>('input[data-k]').forEach(inp => {
      inp.addEventListener('input', () => {
        const k = inp.dataset.k as keyof typeof st;
        st[k] = Number(inp.value);
        container.querySelector(`output[data-k="${k}"]`)!.textContent = inp.value + (k === 'deg' ? '°' : '');
        draw();
      });
    });
    draw();
  } else if (kind === 'l1-l2-geometry') {
    let t = 1.15;
    container.innerHTML = `<div class="sem-vis-box">
      <div class="sem-vis-ctrl"><label>约束半径 t（越小正则化 λ 越强）<output id="reg-out">${t}</output><input type="range" id="reg-sl" min="0.5" max="2.2" step="0.05" value="${t}"></label></div>
      <div id="reg-svg"></div>
    </div>`;
    const svgBox = container.querySelector('#reg-svg')!;
    const out = container.querySelector('#reg-out')!;
    const draw = () => {
      const W = 520, H = 230, cx1 = 140, cx2 = 380, cy = 126, sc = 36;
      const ols = { x: 1.5, y: 2.2 };
      const drawPanel = (cx: number, mode: 'l1' | 'l2') => {
        const sx = (v: number) => cx + v * sc, sy = (v: number) => cy - v * sc;
        // Find numeric optimum on constraint boundary
        let bestX = 0, bestY = 0, bestLoss = Infinity;
        for (let i = 0; i <= 180; i++) {
          const a = (i / 180) * Math.PI * 2;
          let wx: number, wy: number;
          if (mode === 'l2') { wx = t * Math.cos(a); wy = t * Math.sin(a); }
          else { const ca = Math.cos(a), sa = Math.sin(a), denom = Math.abs(ca) + Math.abs(sa); wx = (t * ca) / denom; wy = (t * sa) / denom; }
          const dx = wx - ols.x, dy = wy - ols.y;
          const loss = 1.4 * dx * dx - 1.1 * dx * dy + 0.7 * dy * dy;
          if (loss < bestLoss) { bestLoss = loss; bestX = wx; bestY = wy; }
        }
        const shape = mode === 'l1'
          ? `<polygon points="${sx(t)},${sy(0)} ${sx(0)},${sy(t)} ${sx(-t)},${sy(0)} ${sx(0)},${sy(-t)}" fill="rgba(31,107,86,0.18)" stroke="#1f6b56" stroke-width="2" data-vis-target="l1"/>`
          : `<circle cx="${cx}" cy="${cy}" r="${(t * sc).toFixed(1)}" fill="rgba(43,91,140,0.16)" stroke="#2b5b8c" stroke-width="2" data-vis-target="l2"/>`;
        const ellipses = [0.45, 1.0, 1.8].map(r => {
          const scale = Math.sqrt(Math.max(0.08, bestLoss) * r);
          const pts: string[] = [];
          for (let i = 0; i <= 48; i++) {
            const a = (i / 48) * Math.PI * 2;
            const ex = ols.x + scale * (0.95 * Math.cos(a) + 0.42 * Math.sin(a));
            const ey = ols.y + scale * (0.48 * Math.cos(a) - 1.15 * Math.sin(a));
            pts.push(`${sx(ex).toFixed(1)},${sy(ey).toFixed(1)}`);
          }
          return `<polygon points="${pts.join(' ')}" fill="none" stroke="#c2632b" stroke-width="${r === 1 ? 1.8 : 1}" opacity="${r === 1 ? 0.9 : 0.4}"/>`;
        }).join('');
        const zeroTag = Math.abs(bestX) < 0.08 ? 'w₁ = 0（稀疏!）' : `w=(${bestX.toFixed(2)}, ${bestY.toFixed(2)})`;
        return `<line x1="${cx - 105}" y1="${cy}" x2="${cx + 105}" y2="${cy}" stroke="#d9dfd5"/><line x1="${cx}" y1="24" x2="${cx}" y2="212" stroke="#d9dfd5"/>
          ${shape}${ellipses}
          <circle cx="${sx(ols.x).toFixed(1)}" cy="${sy(ols.y).toFixed(1)}" r="3.5" fill="#c2632b"/>
          <circle cx="${sx(bestX).toFixed(1)}" cy="${sy(bestY).toFixed(1)}" r="5" fill="#182620" stroke="#fff" stroke-width="1.5"/>
          <text x="${cx}" y="18" text-anchor="middle" class="ilab-legend" fill="#182620">${mode === 'l1' ? 'L1 菱形（Lasso）' : 'L2 圆形（Ridge）'} · ${zeroTag}</text>`;
      };
      svgBox.innerHTML = `<svg class="ilab-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="L1菱形与L2圆形正则化约束几何对比">${drawPanel(cx1, 'l1')}${drawPanel(cx2, 'l2')}</svg>`;
    };
    container.querySelector<HTMLInputElement>('#reg-sl')!.addEventListener('input', e => {
      t = Number((e.target as HTMLInputElement).value);
      out.textContent = t.toFixed(2);
      draw();
    });
    draw();
  } else if (kind === 'elbo-tightness') {
    const st = { mu: -1.1, sd: 0.75 };
    container.innerHTML = `<div class="sem-vis-box">
      <div class="sem-vis-ctrl sem-2col">
        <label>近似均值 μ_q <output data-k="mu">${st.mu}</output><input type="range" data-k="mu" min="-2.6" max="2.6" step="0.1" value="${st.mu}"></label>
        <label>近似标准差 σ_q <output data-k="sd">${st.sd}</output><input type="range" data-k="sd" min="0.3" max="2.2" step="0.05" value="${st.sd}"></label>
      </div>
      <div id="elbo-svg"></div>
    </div>`;
    const svgBox = container.querySelector('#elbo-svg')!;
    const draw = () => {
      const W = 520, H = 224, L = 34, R = 334, T = 26, B = 190;
      const xs = Array.from({ length: 121 }, (_, i) => -4 + (8 * i) / 120);
      const dx = 8 / 120;
      const truePost = (x: number) =>
        0.55 * Math.exp(-0.5 * ((x + 1.4) / 0.55) ** 2) / (0.55 * Math.sqrt(2 * Math.PI)) +
        0.45 * Math.exp(-0.5 * ((x - 1.5) / 0.65) ** 2) / (0.65 * Math.sqrt(2 * Math.PI));
      const qPdf = (x: number) => Math.exp(-0.5 * ((x - st.mu) / st.sd) ** 2) / (st.sd * Math.sqrt(2 * Math.PI));
      let kl = 0;
      const pVals = xs.map(truePost), qVals = xs.map(qPdf);
      for (let i = 0; i < xs.length; i++) {
        if (qVals[i] > 1e-9) kl += qVals[i] * Math.log(qVals[i] / Math.max(1e-12, pVals[i])) * dx;
      }
      kl = Math.max(0, kl);
      const logPx = -1.2;
      const elbo = logPx - kl;
      const ymax = Math.max(0.55, ...pVals, ...qVals) * 1.15;
      const sx = (v: number) => L + ((v + 4) / 8) * (R - L);
      const sy = (v: number) => B - (v / ymax) * (B - T);

      // Right bar: constant log p(x) decomposed into ELBO + KL
      const BX = 374, BW = 110;
      const totalH = 148;
      const klFrac = Math.min(0.88, kl / 3.2);
      const klH = totalH * klFrac;
      const elboH = totalH - klH;

      svgBox.innerHTML = `<svg class="ilab-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="ELBO与KL散度守恒关系图">
        <path d="M${L},${T} V${B} H${R}" fill="none" stroke="#9aa69e"/>
        <polyline points="${xs.map((x, i) => `${sx(x).toFixed(1)},${sy(pVals[i]).toFixed(1)}`).join(' ')}" fill="none" stroke="#182620" stroke-width="2.2"/>
        <polyline points="${xs.map((x, i) => `${sx(x).toFixed(1)},${sy(qVals[i]).toFixed(1)}`).join(' ')}" fill="none" stroke="#1f6b56" stroke-width="2.4" stroke-dasharray="5 3"/>
        <text x="${L + 4}" y="16" class="ilab-legend"><tspan fill="#182620">━━ 真实双峰后验 p</tspan><tspan dx="10" fill="#1f6b56">--- 高斯近似 q</tspan></text>
        <text x="${(L + R) / 2}" y="${H - 8}" text-anchor="middle" class="ilab-axis">潜变量 z</text>

        <rect x="${BX}" y="${T + 14}" width="${BW}" height="${klH.toFixed(1)}" fill="#f7dec8" stroke="#c2632b"/>
        <rect x="${BX}" y="${(T + 14 + klH).toFixed(1)}" width="${BW}" height="${elboH.toFixed(1)}" fill="#d9ece2" stroke="#1f6b56"/>
        <text x="${BX + BW / 2}" y="${T + 8}" text-anchor="middle" class="ilab-tick">恒定 log p(x) = ${logPx.toFixed(1)}</text>
        <text x="${BX + BW / 2}" y="${(T + 14 + klH / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#8f4313">KL = ${kl.toFixed(2)}</text>
        <text x="${BX + BW / 2}" y="${(T + 14 + klH + elboH / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#154d38">ELBO = ${elbo.toFixed(2)}</text>
      </svg>`;
    };
    container.querySelectorAll<HTMLInputElement>('input[data-k]').forEach(inp => {
      inp.addEventListener('input', () => {
        const k = inp.dataset.k as keyof typeof st;
        st[k] = Number(inp.value);
        container.querySelector(`output[data-k="${k}"]`)!.textContent = inp.value;
        draw();
      });
    });
    draw();
  } else if (kind === 'dsep-triads') {
    const st = { mode: 'v' as 'chain' | 'fork' | 'v', obsB: false };
    container.innerHTML = `<div class="sem-vis-box">
      <div class="sem-vis-ctrl sem-row-bar">
        <div class="ilab-seg">
          <button type="button" data-tri="chain">链式 A→B→C</button>
          <button type="button" data-tri="fork">分叉 A←B→C</button>
          <button type="button" data-tri="v" class="active">V结构 A→B←C</button>
        </div>
        <button type="button" class="code-btn" id="tri-obs">点击观测节点 B：当前未观测</button>
      </div>
      <div id="tri-svg"></div>
    </div>`;
    const svgBox = container.querySelector('#tri-svg')!;
    const obsBtn = container.querySelector<HTMLButtonElement>('#tri-obs')!;
    const draw = () => {
      const open = st.mode === 'v' ? st.obsB : !st.obsB;
      obsBtn.classList.toggle('active', st.obsB);
      obsBtn.textContent = st.obsB ? '节点 B：已观测（点击取消）' : '节点 B：未观测（点击观测）';
      const arr = (x1: number, y1: number, x2: number, y2: number) =>
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${open ? '#c2632b' : '#8d9b92'}" stroke-width="${open ? 2.6 : 1.8}" marker-end="url(#dsep-arr)"/>`;
      const edges = st.mode === 'chain' ? `${arr(124, 96, 224, 96)}${arr(296, 96, 396, 96)}`
        : st.mode === 'fork' ? `${arr(226, 84, 126, 128)}${arr(294, 84, 394, 128)}`
        : `${arr(126, 68, 226, 118)}${arr(394, 68, 294, 118)}`;
      const pos = st.mode === 'chain' ? { a: [90, 96], b: [260, 96], c: [430, 96] }
        : st.mode === 'fork' ? { a: [94, 138], b: [260, 68], c: [426, 138] }
        : { a: [94, 58], b: [260, 132], c: [426, 58] };
      const statusText = open ? '信息通道打通：A 与 C 相关（依赖）' : '信息通道阻断：A ⊥ C（条件独立）';
      svgBox.innerHTML = `<svg class="ilab-svg" viewBox="0 0 520 194" width="520" height="194" role="img" aria-label="d-分离三节点结构演示">
        <defs><marker id="dsep-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1 L7 4 L1 7 z" fill="${open ? '#c2632b' : '#8d9b92'}"/></marker></defs>
        ${edges}
        <circle cx="${pos.a[0]}" cy="${pos.a[1]}" r="26" fill="#ffffff" stroke="#1f6b56" stroke-width="2"/>
        <circle cx="${pos.b[0]}" cy="${pos.b[1]}" r="26" fill="${st.obsB ? '#c2632b' : '#ffffff'}" stroke="${st.obsB ? '#8f4313' : '#182620'}" stroke-width="2"/>
        <circle cx="${pos.c[0]}" cy="${pos.c[1]}" r="26" fill="#ffffff" stroke="#1f6b56" stroke-width="2"/>
        <text x="${pos.a[0]}" y="${pos.a[1] + 5}" text-anchor="middle" font-weight="700" fill="#182620">A</text>
        <text x="${pos.b[0]}" y="${pos.b[1] + 5}" text-anchor="middle" font-weight="700" fill="${st.obsB ? '#fff' : '#182620'}">B</text>
        <text x="${pos.c[0]}" y="${pos.c[1] + 5}" text-anchor="middle" font-weight="700" fill="#182620">C</text>
        <text x="260" y="182" text-anchor="middle" font-size="13.5" font-weight="600" fill="${open ? '#b04b18' : '#1f6b56'}">${statusText}</text>
      </svg>`;
    };
    container.querySelectorAll<HTMLButtonElement>('[data-tri]').forEach(btn => {
      btn.addEventListener('click', () => {
        st.mode = btn.dataset.tri as typeof st.mode;
        container.querySelectorAll('[data-tri]').forEach(o => o.classList.toggle('active', o === btn));
        draw();
      });
    });
    obsBtn.addEventListener('click', () => { st.obsB = !st.obsB; draw(); });
    draw();
  } else if (kind === 'deep-grad-flow') {
    const st = { depth: 14, act: 'sigmoid' as 'sigmoid' | 'tanh' | 'relu', resnet: false };
    container.innerHTML = `<div class="sem-vis-box">
      <div class="sem-vis-ctrl sem-row-bar">
        <label>层数 L=<output id="dl-l">${st.depth}</output><input type="range" id="dl-sl" min="4" max="24" step="1" value="${st.depth}"></label>
        <div class="ilab-seg">
          <button type="button" data-gact="sigmoid" class="active">Sigmoid</button>
          <button type="button" data-gact="tanh">Tanh</button>
          <button type="button" data-gact="relu">ReLU</button>
        </div>
        <button type="button" class="code-btn" id="dl-res">残差连接：关</button>
      </div>
      <div id="dl-svg"></div>
    </div>`;
    const svgBox = container.querySelector('#dl-svg')!;
    const resBtn = container.querySelector<HTMLButtonElement>('#dl-res')!;
    const draw = () => {
      const gain = st.act === 'sigmoid' ? 0.24 : st.act === 'tanh' ? 0.62 : 0.94;
      const factor = st.resnet ? (0.88 + 0.16 * gain) : gain;
      const norms: number[] = [];
      for (let l = 1; l <= st.depth; l++) {
        norms.push(Math.pow(factor, st.depth - l));
      }
      const W = 520, H = 210, L = 48, R = 500, T = 26, B = 172;
      const bw = Math.max(8, ((R - L) / st.depth) * 0.72);
      const bars = norms.map((v, i) => {
        const x = L + ((i + 0.5) / st.depth) * (R - L) - bw / 2;
        const h = Math.max(2, Math.min(1, v) * (B - T));
        const col = v < 0.05 ? '#c2632b' : '#1f6b56';
        return `<rect x="${x.toFixed(1)}" y="${(B - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${col}" opacity="0.82"/>`;
      }).join('');
      resBtn.classList.toggle('active', st.resnet);
      resBtn.textContent = st.resnet ? '残差连接：开 ✓' : '残差连接：关';
      svgBox.innerHTML = `<svg class="ilab-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="深层网络各层反向传播梯度范数图">
        <path d="M${L},${T} V${B} H${R}" fill="none" stroke="#9aa69e"/>
        ${bars}
        <text x="${L + 6}" y="16" class="ilab-legend" fill="#182620">浅层第 1 层剩余梯度比例：${(norms[0] * 100).toExponential(1)}%</text>
        <text x="${(L + R) / 2}" y="${H - 8}" text-anchor="middle" class="ilab-axis">网络层编号 1（浅层） → ${st.depth}（输出层）</text>
      </svg>`;
    };
    container.querySelector<HTMLInputElement>('#dl-sl')!.addEventListener('input', e => {
      st.depth = Number((e.target as HTMLInputElement).value);
      container.querySelector('#dl-l')!.textContent = String(st.depth);
      draw();
    });
    container.querySelectorAll<HTMLButtonElement>('[data-gact]').forEach(btn => {
      btn.addEventListener('click', () => {
        st.act = btn.dataset.gact as typeof st.act;
        container.querySelectorAll('[data-gact]').forEach(o => o.classList.toggle('active', o === btn));
        draw();
      });
    });
    resBtn.addEventListener('click', () => { st.resnet = !st.resnet; draw(); });
    draw();
  }
}

export function renderSeminarWidget(seminar: GraduateSeminar, expandedAll = false): string {
  const stepsHtml = seminar.steps.map((step, idx) => {
    const unlocked = expandedAll || idx === 0;
    const paras = step.body.map(p => `<p class="sem-prose">${renderProse(p, step.blanks, idx)}</p>`).join('');
    const formula = step.formulaHtml ? `<div class="sem-formula"><div class="formula" role="math">${step.formulaHtml}</div></div>` : '';
    const visual = step.visual ? `<div class="sem-visual" data-sem-vis="${step.visual}"></div>` : '';
    const buckets = step.buckets ? `<div class="sem-buckets" data-buckets-step="${step.id}">
      <p class="sem-ex-title">${esc(step.buckets.title)}</p>
      <div class="sem-bucket-list">${step.buckets.items.map((it, i) => `
        <div class="sem-b-row" data-answer="${it.bucket}">
          <span class="sem-b-text">${esc(it.text)}</span>
          <div class="sem-b-btns">
            <button type="button" class="code-btn" data-pick="0">${esc(step.buckets!.buckets[0])}</button>
            <button type="button" class="code-btn" data-pick="1">${esc(step.buckets!.buckets[1])}</button>
          </div>
          <small class="sem-b-why" hidden>${esc(it.why)}</small>
        </div>`).join('')}</div>
    </div>` : '';
    const ordering = step.ordering ? `<div class="sem-order" data-order-step="${step.id}">
      <p class="sem-ex-title">${esc(step.ordering.title)}</p>
      <div class="sem-order-list"></div>
      <div class="sem-order-foot"><button type="button" class="button primary sm sem-order-check">检验推导顺序</button><span class="sem-order-fb"></span></div>
    </div>` : '';
    const takeaway = step.takeaway ? `<div class="sem-takeaway"><strong>要点小结：</strong>${esc(step.takeaway)}</div>` : '';
    const nextBtn = idx < seminar.steps.length - 1
      ? `<div class="sem-step-next"><button type="button" class="button primary sm sem-continue" data-unlock="${idx + 1}">继续下一步推导（${idx + 2}/${seminar.steps.length}）→</button></div>`
      : '';

    return `<section class="sem-step${unlocked ? ' is-open' : ''}" data-step-idx="${idx}">
      <div class="sem-step-head"><span class="sem-step-num">STEP 0${idx + 1}</span><h4>${esc(step.heading)}</h4></div>
      <div class="sem-step-body">${paras}${formula}${visual}${buckets}${ordering}${takeaway}${nextBtn}</div>
    </section>`;
  }).join('');

  return `<section class="seminar-card" data-seminar="${seminar.id}">
    <div class="seminar-head">
      <div>
        <p class="section-tag">研究生交互精讲 · ${esc(seminar.levelTag)} · 约 ${seminar.estMinutes} 分钟</p>
        <h3>${esc(seminar.title)}</h3>
        <p class="seminar-sub">${esc(seminar.subtitle)}</p>
      </div>
      <button type="button" class="code-btn sem-expand-all" aria-pressed="${expandedAll}">${expandedAll ? '折叠为步进模式' : '展开全部步骤'}</button>
    </div>
    <div class="sem-progress"><span class="sem-prog-text">进度：第 1 / ${seminar.steps.length} 步</span><div class="sp-track"><i style="width:${Math.round(100 / seminar.steps.length)}%"></i></div></div>
    <div class="sem-steps">${stepsHtml}</div>
    <div class="gloss-popover" id="gloss-pop-${seminar.id}" hidden role="dialog" aria-label="术语释义"></div>
  </section>`;
}

export function mountSeminarWidgets(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('.seminar-card[data-seminar]').forEach(card => {
    const seminar = graduateSeminars.find(s => s.id === card.dataset.seminar);
    if (!seminar) return;

    const stepEls = [...card.querySelectorAll<HTMLElement>('.sem-step')];
    const progText = card.querySelector<HTMLElement>('.sem-prog-text')!;
    const progBar = card.querySelector<HTMLElement>('.sem-progress .sp-track i')!;
    const expandBtn = card.querySelector<HTMLButtonElement>('.sem-expand-all')!;
    const glossPop = card.querySelector<HTMLElement>('.gloss-popover')!;
    let unlockedMax = 0;

    const syncProgress = () => {
      const openCount = stepEls.filter(el => el.classList.contains('is-open')).length;
      progText.textContent = `进度：已展开 ${openCount} / ${stepEls.length} 步`;
      progBar.style.width = `${Math.round((openCount / stepEls.length) * 100)}%`;
    };

    // Mount live visuals
    card.querySelectorAll<HTMLElement>('[data-sem-vis]').forEach(el => {
      mountSeminarVisual(el, el.dataset.semVis as SeminarVisualId);
    });

    // Progressive unlock buttons
    card.querySelectorAll<HTMLButtonElement>('.sem-continue').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextIdx = Number(btn.dataset.unlock);
        unlockedMax = Math.max(unlockedMax, nextIdx);
        stepEls[nextIdx]?.classList.add('is-open');
        btn.hidden = true;
        syncProgress();
        stepEls[nextIdx]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    expandBtn.addEventListener('click', () => {
      const expanding = expandBtn.getAttribute('aria-pressed') !== 'true';
      expandBtn.setAttribute('aria-pressed', String(expanding));
      expandBtn.textContent = expanding ? '折叠为步进模式' : '展开全部步骤';
      stepEls.forEach((el, idx) => el.classList.toggle('is-open', expanding || idx <= unlockedMax));
      card.querySelectorAll<HTMLButtonElement>('.sem-continue').forEach((btn, idx) => {
        btn.hidden = expanding || idx < unlockedMax;
      });
      syncProgress();
    });

    // Inline fill-in-the-blank interaction
    card.querySelectorAll<HTMLElement>('.inline-blank').forEach(wrap => {
      const blankId = wrap.dataset.blank!;
      const stepEl = wrap.closest<HTMLElement>('.sem-step');
      const step = seminar.steps[Number(stepEl?.dataset.stepIdx ?? 0)];
      const meta = step?.blanks?.find(b => b.id === blankId);
      const fb = wrap.querySelector<HTMLElement>('.blank-fb')!;
      wrap.querySelectorAll<HTMLButtonElement>('.blank-opt').forEach(opt => {
        opt.addEventListener('click', () => {
          const isOk = opt.dataset.correct === '1';
          if (isOk) {
            wrap.classList.add('is-solved');
            opt.classList.add('is-correct');
            wrap.querySelectorAll<HTMLButtonElement>('.blank-opt').forEach(o => { if (o !== opt) o.hidden = true; });
            fb.className = 'blank-fb is-ok';
            fb.textContent = ' ✓';
          } else {
            opt.classList.add('is-wrong');
            fb.className = 'blank-fb is-err';
            fb.textContent = ` ✗ ${meta?.hint ?? '再思考一下'}`;
          }
        });
      });
    });

    // Hover target cross-highlighting
    card.querySelectorAll<HTMLElement>('.target-term').forEach(term => {
      const key = term.dataset.target!;
      const toggle = (on: boolean) => {
        card.querySelectorAll(`[data-vis-target="${key}"]`).forEach(el => el.classList.toggle('is-vis-hl', on));
      };
      term.addEventListener('mouseenter', () => toggle(true));
      term.addEventListener('mouseleave', () => toggle(false));
      term.addEventListener('focus', () => toggle(true));
      term.addEventListener('blur', () => toggle(false));
    });

    // Click-to-peek Graduate Glossary Popovers
    card.querySelectorAll<HTMLButtonElement>('.gloss-term').forEach(btn => {
      btn.addEventListener('click', () => {
        const g = graduateGlossary[btn.dataset.gloss!];
        if (!g) return;
        glossPop.innerHTML = `<div class="gp-head"><strong>${esc(g.term)}</strong><span>${esc(g.en)}</span><button type="button" class="gp-close" aria-label="关闭术语卡">✕</button></div>
          <p>${esc(g.def)}</p>
          ${g.formula ? `<code class="gp-formula">${esc(g.formula)}</code>` : ''}
          <div class="gp-foot"><a href="#/chapter/${g.chapter}">对应 MLAPP 第 ${g.chapter} 章 →</a></div>`;
        glossPop.hidden = false;
        glossPop.querySelector('.gp-close')!.addEventListener('click', () => { glossPop.hidden = true; });
      });
    });

    // Bucket classification interaction
    card.querySelectorAll<HTMLElement>('.sem-b-row').forEach(row => {
      const answer = row.dataset.answer!;
      const why = row.querySelector<HTMLElement>('.sem-b-why')!;
      row.querySelectorAll<HTMLButtonElement>('[data-pick]').forEach(btn => {
        btn.addEventListener('click', () => {
          const ok = btn.dataset.pick === answer;
          row.classList.toggle('is-ok', ok);
          row.classList.toggle('is-err', !ok);
          row.querySelectorAll<HTMLButtonElement>('[data-pick]').forEach(o => o.classList.toggle('active', o === btn));
          why.hidden = false;
          why.textContent = (ok ? '✓ 正确：' : '✗ 再想想：') + why.textContent!.replace(/^[✓✗]\s*(正确：|再想想：)/, '');
        });
      });
    });

    // Derivation step ordering interaction
    card.querySelectorAll<HTMLElement>('.sem-order').forEach(orderBox => {
      const step = seminar.steps.find(s => s.id === orderBox.dataset.orderStep);
      if (!step?.ordering) return;
      const correctIds = step.ordering.items.map(i => i.id);
      // Deterministic scrambled start: [2, 0, 3, 1]
      const current = [step.ordering.items[2], step.ordering.items[0], step.ordering.items[3], step.ordering.items[1]].filter(Boolean);
      const listEl = orderBox.querySelector<HTMLElement>('.sem-order-list')!;
      const fbEl = orderBox.querySelector<HTMLElement>('.sem-order-fb')!;

      const drawOrder = () => {
        listEl.innerHTML = current.map((it, idx) => `<div class="sem-ord-item">
          <span class="sem-ord-pos">${idx + 1}</span>
          <span class="sem-ord-txt">${esc(it.text)}</span>
          <div class="sem-ord-move">
            <button type="button" class="code-btn" data-up="${idx}" ${idx === 0 ? 'disabled' : ''} aria-label="上移">↑</button>
            <button type="button" class="code-btn" data-dn="${idx}" ${idx === current.length - 1 ? 'disabled' : ''} aria-label="下移">↓</button>
          </div>
        </div>`).join('');
        listEl.querySelectorAll<HTMLButtonElement>('[data-up]').forEach(b => b.addEventListener('click', () => {
          const i = Number(b.dataset.up);
          [current[i - 1], current[i]] = [current[i], current[i - 1]];
          drawOrder();
        }));
        listEl.querySelectorAll<HTMLButtonElement>('[data-dn]').forEach(b => b.addEventListener('click', () => {
          const i = Number(b.dataset.dn);
          [current[i + 1], current[i]] = [current[i], current[i + 1]];
          drawOrder();
        }));
      };
      drawOrder();

      orderBox.querySelector<HTMLButtonElement>('.sem-order-check')!.addEventListener('click', () => {
        const matched = current.every((it, idx) => it.id === correctIds[idx]);
        fbEl.className = `sem-order-fb ${matched ? 'is-ok' : 'is-err'}`;
        fbEl.textContent = matched
          ? '✓ 证明严密无误！E 步贴紧 → M 步抬高下界 → 非负 KL 抬高真似然 → 串联单调性。'
          : '✗ 顺序还不对：先看 E 步如何让下界贴紧，再做 M 步优化，最后利用 KL ≥ 0 完成串联。';
      });
    });

    syncProgress();
  });
}

export function renderSeminarsPage(): string {
  return `<header class="chapter-hero">
      <p class="section-tag">MATHIGON 渐进式推导 × 研究生概率机器学习</p>
      <h1>研究生交互式深度精讲</h1>
      <p class="lead">借鉴 Mathigon 的渐进解锁、行内推导填空、术语气泡词典与概念归类交互，将 MLAPP 最核心的 6 个硬核理论模块转化为可一步步亲手推演与验证的互动讲义。</p>
    </header>
    <div class="lab-toc">${graduateSeminars.map(s =>
      `<button type="button" class="lab-toc-chip" data-jump-sem="${s.id}"><span>精讲 ${s.order}</span><strong>${esc(s.title)}</strong></button>`
    ).join('')}</div>
    <div class="seminar-stack">${graduateSeminars.map(s => `<div id="sem-${s.id}">${renderSeminarWidget(s, false)}</div>`).join('')}</div>`;
}
