export type NavSection =
  | 'dashboard'
  | 'courses'
  | 'workspace'
  | 'quiz'
  | 'analytics'
  | 'study-plan'
  | 'settings';

export type CourseStatusTone = 'golden' | 'success' | 'warning';

export interface Course {
  id: string;
  code: string;
  title: string;
  instructor: string;
  term: string;
  mastery: number;
  pdfCount: number;
  conceptsMastered: number;
  conceptsTotal: number;
  tone: CourseStatusTone;
  weeklyHours: number;
  keyTopics: { name: string; mastery: number }[];
}

export interface DocumentPage {
  pageNumber: number;
  heading: string;
  body: string[];
  formula?: string;
  keyTakeaway: string;
}

export interface StudyDocument {
  id: string;
  filename: string;
  title: string;
  courseId: string;
  courseCode: string;
  status: 'Ready' | 'Indexing';
  lastOpened: string;
  currentPage: number;
  totalPages: number;
  lastSessionNote?: string;
  pages: DocumentPage[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizItem {
  id: string;
  title: string;
  courseId: string;
  courseCode: string;
  priority?: 'High Priority' | 'Medium' | 'Standard';
  estimatedMinutes: number;
  masteryBefore: number;
  completed: boolean;
  lastScore?: number;
  questions: QuizQuestion[];
}

export interface StudyPlanItem {
  id: string;
  title: string;
  subtitle: string;
  courseCode: string;
  dayLabel: string;
  timeSlot: string;
  durationMinutes: number;
  priority: 'High Priority' | 'Medium' | 'Standard';
  completed: boolean;
  targetSection: 'quiz' | 'workspace' | 'courses';
  targetDocId?: string;
  targetQuizId?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
  targetSection: NavSection;
}

export interface WeeklyDayActivity {
  dayShort: string;
  dayFull: string;
  hours: number;
  percent: number;
  highlight?: 'primary' | 'golden';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface StudentProfile {
  name: string;
  firstName: string;
  initials: string;
  program: string;
  semester: string;
  email: string;
  weeklyGoalHours: number;
  studyReminderEnabled: boolean;
  citationStyle: 'Compact Inline' | 'Academic Footnotes';
}

export const INITIAL_PROFILE: StudentProfile = {
  name: 'Clara Moreau',
  firstName: 'Clara',
  initials: 'CM',
  program: 'M.Sc. Computer Science',
  semester: 'Fall Semester',
  email: 'c.moreau@athenia.edu',
  weeklyGoalHours: 16,
  studyReminderEnabled: true,
  citationStyle: 'Compact Inline',
};

export const INITIAL_COURSES: Course[] = [
  {
    id: 'cs-229',
    code: 'CS 229',
    title: 'Machine Learning & Neural Networks',
    instructor: 'Prof. H. Takahashi',
    term: 'Fall 2026',
    mastery: 78,
    pdfCount: 12,
    conceptsMastered: 14,
    conceptsTotal: 18,
    tone: 'golden',
    weeklyHours: 5.2,
    keyTopics: [
      { name: 'Backpropagation & Jacobian Flow', mastery: 82 },
      { name: 'Vanishing & Exploding Gradients', mastery: 58 },
      { name: 'Convex Regularization (L1 / L2)', mastery: 89 },
      { name: 'Transformer Self-Attention', mastery: 84 },
    ],
  },
  {
    id: 'math-240',
    code: 'MATH 240',
    title: 'Linear Algebra & Optimization',
    instructor: 'Prof. E. Lindqvist',
    term: 'Fall 2026',
    mastery: 84,
    pdfCount: 9,
    conceptsMastered: 11,
    conceptsTotal: 13,
    tone: 'success',
    weeklyHours: 3.4,
    keyTopics: [
      { name: 'Singular Value Decomposition (SVD)', mastery: 88 },
      { name: 'Eckart-Young Low-Rank Theorem', mastery: 79 },
      { name: 'Lagrange Duality & KKT Conditions', mastery: 86 },
      { name: 'Spectral Conditioning', mastery: 83 },
    ],
  },
  {
    id: 'stat-310',
    code: 'STAT 310',
    title: 'Probability & Bayesian Inference',
    instructor: 'Prof. M. Deschamps',
    term: 'Fall 2026',
    mastery: 62,
    pdfCount: 11,
    conceptsMastered: 6,
    conceptsTotal: 11,
    tone: 'warning',
    weeklyHours: 3.6,
    keyTopics: [
      { name: 'Conjugate Priors & Exponential Families', mastery: 48 },
      { name: 'Bayesian Decision Theory & Risk', mastery: 64 },
      { name: 'Variational Inference (ELBO)', mastery: 59 },
      { name: 'Markov Chain Monte Carlo Mixing', mastery: 76 },
    ],
  },
  {
    id: 'cs-242',
    code: 'CS 242',
    title: 'Distributed Systems',
    instructor: 'Prof. R. Patel',
    term: 'Fall 2026',
    mastery: 91,
    pdfCount: 7,
    conceptsMastered: 8,
    conceptsTotal: 9,
    tone: 'success',
    weeklyHours: 2.1,
    keyTopics: [
      { name: 'Raft Leader Election & Safety', mastery: 94 },
      { name: 'Vector Clocks & Causal Order', mastery: 90 },
      { name: 'Two-Phase Commit Fault Recovery', mastery: 88 },
    ],
  },
];

export const INITIAL_DOCUMENTS: StudyDocument[] = [
  {
    id: 'doc-lec08',
    filename: 'Lecture_08_Backpropagation_and_Gradient_Flow.pdf',
    title: 'Lecture 08: Backpropagation & Gradient Flow',
    courseId: 'cs-229',
    courseCode: 'CS 229',
    status: 'Ready',
    lastOpened: '2 hours ago',
    currentPage: 12,
    totalPages: 28,
    lastSessionNote:
      'Last session: Asked Athenia about Jacobian chain rule stability · 2 hours ago',
    pages: [
      {
        pageNumber: 12,
        heading: '3.2 Reverse-Mode Differentiation & Jacobian Products',
        body: [
          'For a deep composition of L affine-nonlinear layers h^(l) = sigma(W^(l) h^(l-1) + b^(l)), forward-mode automatic differentiation propagates directional derivatives along input dimension d_0, requiring O(d_0) passes. Reverse-mode backpropagation instead computes vector-Jacobian products (VJPs) from scalar loss L backward.',
          'At layer l, the upstream sensitivity delta^(l) = dL/dz^(l) satisfies the recurrence delta^(l) = (W^(l+1)^T delta^(l+1)) elementwise-times sigma\'(z^(l)). When the singular values of W^(l) or activation derivatives sigma\'(z^(l)) repeatedly fall below 1, the product of L Jacobians shrinks exponentially with depth.',
          'Residual skip connections h^(l) = h^(l-1) + F(h^(l-1)) transform the Jacobian into I + dF/dh^(l-1), keeping eigenvalues bounded near unity so gradients flow cleanly across deep computational graphs.',
        ],
        formula: 'dL / dh^(0) = (Prod_{l=1}^{L} J_l)^T (dL / dh^(L)),   where J_l = diag(sigma\'(z^(l))) W^(l)',
        keyTakeaway:
          'Stability hinges on keeping the spectral norm ||J_l||_2 close to 1 across depth, via orthogonal initialization, normalization layers, or residual identity pathways.',
      },
      {
        pageNumber: 13,
        heading: '3.3 Vanishing Gradients in Saturating Activations',
        body: [
          'Classical sigmoid units sigma(z) = 1 / (1 + e^-z) have maximum derivative sigma\'(0) = 0.25. Across 10 layers with unit-variance weights, the expected gradient magnitude contracts by a factor of at least 4^-10.',
          'ReLU activations preserve unit slope for positive pre-activations, eliminating exponential contraction along active paths, though dead neurons can emerge if large negative updates push bias terms below zero.',
        ],
        formula: 'max_z |sigma\'_sigmoid(z)| = 0.25  vs.  sigma\'_ReLU(z) = 1_{z > 0}',
        keyTakeaway:
          'Pre-activation scaling (He initialization: Var(W) = 2 / n_in) compensates for the 50% ReLU gating probability to maintain forward and backward variance.',
      },
      {
        pageNumber: 18,
        heading: '4.1 Gradient Clipping & Norm Preservation (Unread)',
        body: [
          'When recurrent steps or deep unrolled loops encounter steep loss cliffs, exploding gradients destabilize SGD steps. Global norm clipping rescales g <- g * min(1, tau / ||g||_2) without altering step direction.',
          'LayerNorm and RMSNorm decouple gradient scale from weight norm growth by normalizing pre-activations across feature dimensions at every step.',
        ],
        formula: 'g_clipped = (tau / max(tau, ||g||_2)) * g',
        keyTakeaway:
          'Norm clipping caps step size along steep curvature walls while preserving unbiased gradient direction inside the trust region.',
      },
    ],
  },
  {
    id: 'doc-bayesian',
    filename: 'Ch04_Bayesian_Decision_Theory.pdf',
    title: 'Ch. 04: Bayesian Decision Theory & Conjugate Priors',
    courseId: 'stat-310',
    courseCode: 'STAT 310',
    status: 'Ready',
    lastOpened: 'Yesterday',
    currentPage: 7,
    totalPages: 22,
    lastSessionNote: 'Reviewed Beta-Binomial posterior update rules · Yesterday',
    pages: [
      {
        pageNumber: 7,
        heading: '4.2 Conjugate Priors in the Exponential Family',
        body: [
          'A prior family P is conjugate to a likelihood p(x | theta) if the resulting posterior p(theta | x) belongs to the same parametric family P. Conjugacy converts Bayesian updating into closed-form algebraic hyperparameter addition.',
          'For Beta(alpha, beta) prior and Binomial(n, theta) likelihood with k successes, the posterior is Beta(alpha + k, beta + n - k). The prior parameters act directly as pseudo-counts of prior observations.',
          'Similarly, a Normal-Inverse-Gamma prior is conjugate to a Gaussian likelihood with unknown mean and variance, enabling sequential posterior updates without numerical quadrature.',
        ],
        formula: 'p(theta | D) proportional to theta^(alpha + k - 1) (1 - theta)^(beta + n - k - 1)',
        keyTakeaway:
          'Conjugate priors yield exact analytical posteriors and interpretable pseudo-count strength (alpha + beta) relative to sample size n.',
      },
      {
        pageNumber: 8,
        heading: '4.3 Posterior Predictive & Bayes Risk',
        body: [
          'Under squared-error loss L(theta, a) = (theta - a)^2, the Bayes optimal action minimizing expected posterior risk is the posterior mean E[theta | D]. Under 0-1 loss, it is the posterior mode (MAP estimate).',
        ],
        formula: 'a*_Bayes(x) = argmin_a Integral L(theta, a) p(theta | x) d theta',
        keyTakeaway:
          'Loss geometry determines the summary statistic extracted from the posterior: mean for L2, median for L1, mode for 0-1.',
      },
    ],
  },
  {
    id: 'doc-svd',
    filename: 'SVD_and_Low_Rank_Approximation.pdf',
    title: 'SVD and Low-Rank Matrix Approximation',
    courseId: 'math-240',
    courseCode: 'MATH 240',
    status: 'Indexing',
    lastOpened: 'Just now',
    currentPage: 1,
    totalPages: 19,
    lastSessionNote: 'Uploaded for indexing · Just now',
    pages: [
      {
        pageNumber: 1,
        heading: '1.1 Eckart-Young-Mirsky Theorem',
        body: [
          'Any real m x n matrix A admits a singular value decomposition A = U Sigma V^T where U and V are orthogonal and Sigma = diag(sigma_1, ..., sigma_r) with sigma_1 >= sigma_2 >= ... >= sigma_r > 0.',
          'Truncating to the top k singular triplets yields A_k = Sum_{i=1}^{k} sigma_i u_i v_i^T, which is the unique optimal rank-k approximation in both Frobenius and spectral norms.',
        ],
        formula: 'min_{rank(B) <= k} ||A - B||_F = sqrt(Sum_{i=k+1}^{r} sigma_i^2)',
        keyTakeaway:
          'The approximation error in Frobenius norm equals the Euclidean tail energy of the discarded singular values.',
      },
    ],
  },
  {
    id: 'doc-raft',
    filename: 'Lecture_05_Raft_Consensus_and_Log_Replication.pdf',
    title: 'Lecture 05: Raft Consensus & Log Replication',
    courseId: 'cs-242',
    courseCode: 'CS 242',
    status: 'Ready',
    lastOpened: '3 days ago',
    currentPage: 14,
    totalPages: 24,
    lastSessionNote: 'Completed safety proof walkthrough · 3 days ago',
    pages: [
      {
        pageNumber: 14,
        heading: '5.4 Leader Completeness & Commit Rules',
        body: [
          'Raft enforces Leader Completeness by restricting election votes: a candidate cannot win an election unless its log is at least as up-to-date as any majority quorum, determined by last log term then last log index.',
          'A leader never commits log entries from previous terms merely by counting replicas; it only advances commitIndex for entries from its current term, which indirectly commits prior entries via the Log Matching Property.',
        ],
        formula: 'Quorum intersection: |Q_1| + |Q_2| > N  =>  Q_1 intersect Q_2 != empty',
        keyTakeaway:
          'Current-term commit rule prevents Figure 8 stale-overwrite anomalies across split elections.',
      },
    ],
  },
];

export const INITIAL_QUIZZES: QuizItem[] = [
  {
    id: 'quiz-conjugate-priors',
    title: 'Conjugate Priors & Bayesian Updating',
    courseId: 'stat-310',
    courseCode: 'STAT 310',
    priority: 'High Priority',
    estimatedMinutes: 15,
    masteryBefore: 48,
    completed: false,
    questions: [
      {
        id: 'cp-1',
        prompt:
          'You place a Beta(2, 3) prior on a coin bias theta and observe 7 heads in 10 independent flips. What is the posterior distribution p(theta | D)?',
        options: ['Beta(9, 6)', 'Beta(7, 3)', 'Beta(9, 13)', 'Beta(5, 6)'],
        correctIndex: 0,
        explanation:
          'With k = 7 successes and n - k = 3 failures, the Beta-Binomial posterior adds k to alpha (2 + 7 = 9) and n - k to beta (3 + 3 = 6).',
      },
      {
        id: 'cp-2',
        prompt:
          'In the Beta(alpha, beta) prior, how is the quantity (alpha + beta) interpreted before observing data?',
        options: [
          'The variance of the likelihood function',
          'The effective prior sample size (pseudo-counts)',
          'The Kullback-Leibler divergence to the uniform distribution',
          'The maximum likelihood normalization constant',
        ],
        correctIndex: 1,
        explanation:
          'Because posterior parameters sum prior alpha, beta with observed successes and failures, alpha + beta acts as the effective weight of prior pseudo-observations.',
      },
      {
        id: 'cp-3',
        prompt:
          'Which prior family is conjugate to a Multinomial likelihood with K categories?',
        options: [
          'Inverse-Wishart distribution',
          'Poisson-Gamma distribution',
          'Dirichlet distribution',
          'Student-t distribution',
        ],
        correctIndex: 2,
        explanation:
          'The Dirichlet(alpha_1, ..., alpha_K) distribution generalizes the Beta distribution to K-dimensional probability simplexes and updates by adding category counts.',
      },
      {
        id: 'cp-4',
        prompt:
          'For a Poisson(lambda) likelihood, which prior ensures closed-form conjugacy?',
        options: [
          'Gamma(alpha, beta)',
          'Normal(mu, sigma^2)',
          'Uniform(0, 1)',
          'Cauchy(0, 1)',
        ],
        correctIndex: 0,
        explanation:
          'A Gamma(alpha, beta) prior pairs with Poisson(lambda) to produce a Gamma(alpha + Sum x_i, beta + n) posterior.',
      },
      {
        id: 'cp-5',
        prompt:
          'Under squared-error loss L(theta, a) = (theta - a)^2, which point summary of the posterior minimizes expected posterior risk?',
        options: [
          'Posterior mode (MAP)',
          'Posterior median',
          'Posterior mean E[theta | D]',
          'Maximum likelihood estimate',
        ],
        correctIndex: 2,
        explanation:
          'Differentiating E[(theta - a)^2 | D] with respect to a and setting to zero yields a* = E[theta | D].',
      },
    ],
  },
  {
    id: 'quiz-backprop',
    title: 'Backpropagation & Gradient Flow',
    courseId: 'cs-229',
    courseCode: 'CS 229',
    priority: 'Medium',
    estimatedMinutes: 12,
    masteryBefore: 74,
    completed: true,
    lastScore: 80,
    questions: [
      {
        id: 'bp-1',
        prompt:
          'Why does a residual block h^(l) = h^(l-1) + F(h^(l-1)) mitigate vanishing gradients?',
        options: [
          'It sets all weight matrices to zero during backward passes',
          'Its Jacobian includes an identity term I + dF/dh^(l-1), preserving a direct gradient highway',
          'It replaces matrix multiplication with scalar addition',
          'It forces every activation derivative to equal 0.25',
        ],
        correctIndex: 1,
        explanation:
          'The additive identity path guarantees that even if dF/dh is small, the derivative contains the identity matrix I so upstream gradients pass unimpeded.',
      },
      {
        id: 'bp-2',
        prompt:
          'For a scalar loss L(f(x)) where x in R^1000 and output is 1-dimensional, why is reverse-mode AD preferred over forward-mode AD?',
        options: [
          'Reverse-mode computes the full gradient with respect to x in a single backward sweep',
          'Forward-mode cannot differentiate nonlinear activations',
          'Reverse-mode requires zero memory for intermediate activations',
          'Forward-mode only works on integer tensors',
        ],
        correctIndex: 0,
        explanation:
          'Reverse-mode AD scales with output dimension (1 scalar loss), computing all 1000 partial derivatives in O(1) backward pass.',
      },
      {
        id: 'bp-3',
        prompt:
          'What is the maximum value of the logistic sigmoid derivative sigma\'(z)?',
        options: ['1.0', '0.5', '0.25', '0.1'],
        correctIndex: 2,
        explanation:
          'At z = 0, sigma(0) = 0.5 and sigma\'(0) = sigma(0)(1 - sigma(0)) = 0.25.',
      },
    ],
  },
  {
    id: 'quiz-svd',
    title: 'SVD & Eckart-Young Approximation',
    courseId: 'math-240',
    courseCode: 'MATH 240',
    priority: 'Standard',
    estimatedMinutes: 10,
    masteryBefore: 84,
    completed: true,
    lastScore: 88,
    questions: [
      {
        id: 'svd-1',
        prompt:
          'According to the Eckart-Young-Mirsky theorem, what is ||A - A_k||_2 (spectral norm error) for the optimal rank-k truncation A_k?',
        options: ['sigma_1', 'sigma_k', 'sigma_{k+1}', 'Sum of all singular values'],
        correctIndex: 2,
        explanation:
          'In spectral (operator 2-) norm, the best rank-k approximation leaves the largest discarded singular value sigma_{k+1} as the residual norm.',
      },
      {
        id: 'svd-2',
        prompt:
          'If A = U Sigma V^T, what do the columns of V correspond to?',
        options: [
          'Eigenvectors of A A^T',
          'Eigenvectors of A^T A (right singular vectors)',
          'Inverse diagonal entries of Sigma',
          'Nullspace basis of U',
        ],
        correctIndex: 1,
        explanation:
          'Since A^T A = V Sigma^2 V^T, the columns of V form an orthonormal eigenbasis of A^T A.',
      },
    ],
  },
];

export const INITIAL_STUDY_PLAN: StudyPlanItem[] = [
  {
    id: 'plan-1',
    title: 'Revise Conjugate Priors',
    subtitle: 'Low mastery (48%) across 5 quiz observations.',
    courseCode: 'STAT 310',
    dayLabel: 'Today',
    timeSlot: '16:30 – 16:45',
    durationMinutes: 15,
    priority: 'High Priority',
    completed: false,
    targetSection: 'quiz',
    targetQuizId: 'quiz-conjugate-priors',
  },
  {
    id: 'plan-2',
    title: 'Summarize Vanishing Gradients',
    subtitle: 'Pages 18–24 of Lecture 08 remain unread.',
    courseCode: 'CS 229',
    dayLabel: 'Today',
    timeSlot: '17:00 – 17:20',
    durationMinutes: 20,
    priority: 'Medium',
    completed: false,
    targetSection: 'workspace',
    targetDocId: 'doc-lec08',
  },
  {
    id: 'plan-3',
    title: 'Verify SVD Low-Rank Proofs',
    subtitle: 'Review Eckart-Young Frobenius tail derivation.',
    courseCode: 'MATH 240',
    dayLabel: 'Tomorrow',
    timeSlot: '10:00 – 10:30',
    durationMinutes: 30,
    priority: 'Standard',
    completed: true,
    targetSection: 'workspace',
    targetDocId: 'doc-svd',
  },
  {
    id: 'plan-4',
    title: 'Raft Commit Safety Walkthrough',
    subtitle: 'Check quorum intersection conditions for leader election.',
    courseCode: 'CS 242',
    dayLabel: 'Friday',
    timeSlot: '14:00 – 14:25',
    durationMinutes: 25,
    priority: 'Standard',
    completed: false,
    targetSection: 'workspace',
    targetDocId: 'doc-raft',
  },
];

export const WEEKLY_ACTIVITY: WeeklyDayActivity[] = [
  { dayShort: 'M', dayFull: 'Monday', hours: 1.6, percent: 45 },
  { dayShort: 'T', dayFull: 'Tuesday', hours: 2.4, percent: 70 },
  { dayShort: 'W', dayFull: 'Wednesday', hours: 2.9, percent: 85, highlight: 'primary' },
  { dayShort: 'T', dayFull: 'Thursday', hours: 1.9, percent: 55 },
  { dayShort: 'F', dayFull: 'Friday', hours: 3.2, percent: 92, highlight: 'golden' },
  { dayShort: 'S', dayFull: 'Saturday', hours: 1.0, percent: 30 },
  { dayShort: 'S', dayFull: 'Sunday', hours: 1.3, percent: 40 },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'STAT 310 mastery review ready',
    detail: 'Conjugate Priors dropped to 48%. A 5-question targeted quiz is prepared.',
    time: '18m ago',
    read: false,
    targetSection: 'quiz',
  },
  {
    id: 'notif-2',
    title: 'PDF indexing complete',
    detail: 'Lecture_08_Backpropagation_and_Gradient_Flow.pdf indexed across 28 pages.',
    time: '2h ago',
    read: false,
    targetSection: 'workspace',
  },
  {
    id: 'notif-3',
    title: 'Weekly study milestone',
    detail: 'You reached 14h 20m of your 16h weekly target.',
    time: 'Yesterday',
    read: true,
    targetSection: 'analytics',
  },
];

export const INITIAL_WORKSPACE_CHAT: Record<string, ChatMessage[]> = {
  'doc-lec08': [
    {
      id: 'msg-1',
      role: 'user',
      content: 'Why do Jacobian chain rule products become unstable across deep layers?',
      timestamp: '2 hours ago',
    },
    {
      id: 'msg-2',
      role: 'assistant',
      content:
        'In reverse-mode backpropagation, the gradient at input `h^(0)` multiplies `L` layer Jacobians `J_l = diag(sigma\'(z^(l))) W^(l)`.\n\n- **Vanishing regime**: If the largest singular value of `J_l` is consistently `< 1` (for example, `sigma\'_sigmoid <= 0.25`), the product shrinks exponentially (`c^L -> 0`).\n- **Exploding regime**: If singular values exceed `1`, norms blow up exponentially (`c^L -> inf`).\n- **Stabilization**: Residual skip connections add an identity term `I + dF/dh`, anchoring eigenvalues near `1`.\n\nWould you like to derive the variance preservation condition for He initialization next?',
      timestamp: '2 hours ago',
    },
  ],
};
