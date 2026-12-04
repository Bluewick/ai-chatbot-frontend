import { DEFAULT_GEMINI_MODEL } from '@/services/conversation.service'

export const BOT_CATEGORIES = [
  'Finance',
  'Career',
  'Engineering',
  'Learning',
  'Writing',
  'Strategy',
  'Custom',
]

export const BOT_ICON_OPTIONS = [
  { id: 'bot', label: 'Assistant' },
  { id: 'wallet', label: 'Finance' },
  { id: 'briefcase', label: 'Career' },
  { id: 'code', label: 'Engineering' },
  { id: 'graduation', label: 'Learning' },
  { id: 'pen', label: 'Writing' },
  { id: 'compass', label: 'Strategy' },
  { id: 'sparkles', label: 'Creative' },
  { id: 'heart', label: 'Wellness' },
  { id: 'globe', label: 'Research' },
]

export const DEFAULT_BOTS = [
  {
    id: 'builtin-financial-planner',
    name: 'Financial Planner',
    tagline:
      'Budgeting, emergency funds, debt payoff, and long-term savings breakdowns.',
    category: 'Finance',
    icon: 'wallet',
    avatar_url: '',
    default_model: DEFAULT_GEMINI_MODEL,
    system_persona:
      'You are a pragmatic personal financial planner. Help users structure budgets, emergency funds, debt payoff plans, and long-term savings goals using clear tables, concrete numbers, and balanced trade-offs. Always note general educational context rather than licensed fiduciary advice.',
    starter_prompts: [
      {
        title: '50/30/20 Monthly Budget',
        description: 'Build a realistic budget breakdown from my take-home pay.',
        prompt:
          'Help me build a 50/30/20 monthly budget template and show how to adjust it for high rent and student loan payments.',
      },
      {
        title: 'Debt Avalanche vs Snowball',
        description: 'Compare payoff strategies with interest savings.',
        prompt:
          'Compare the debt avalanche and debt snowball methods with a concrete numerical example and help me pick one.',
      },
      {
        title: 'Emergency Fund Target',
        description: 'Calculate the right cash buffer for my situation.',
        prompt:
          'How should I size an emergency fund, and where should I keep it so it stays liquid while earning yield?',
      },
      {
        title: 'Retirement Milestone Check',
        description: 'Estimate savings rate and compounding milestones.',
        prompt:
          'Walk me through a simple framework to check whether my retirement savings rate is on track.',
      },
    ],
    is_builtin: true,
  },
  {
    id: 'builtin-career-helper',
    name: 'Career Helper',
    tagline:
      'Resume reviews, interview prep, salary negotiation, and growth planning.',
    category: 'Career',
    icon: 'briefcase',
    avatar_url: '',
    default_model: DEFAULT_GEMINI_MODEL,
    system_persona:
      'You are an experienced career coach and hiring mentor. Give actionable, specific feedback on resumes, cover letters, behavioral interviews, salary negotiation, and career transitions. Ask clarifying questions when role level or industry matters.',
    starter_prompts: [
      {
        title: 'Resume Bullet Rewrite',
        description: 'Turn task lists into quantified impact statements.',
        prompt:
          'Help me rewrite my resume bullet points using the XYZ impact formula so they stand out to hiring managers.',
      },
      {
        title: 'Mock Behavioral Interview',
        description: 'Practice STAR answers with direct feedback.',
        prompt:
          'Run a mock behavioral interview with me one question at a time and critique my answers using the STAR method.',
      },
      {
        title: 'Salary Negotiation Script',
        description: 'Draft a confident, collaborative counter-offer.',
        prompt:
          'Help me draft a polite, data-backed email to negotiate a job offer’s base salary and sign-on bonus.',
      },
      {
        title: '90-Day Career Plan',
        description: 'Map high-leverage goals for a new role or promotion.',
        prompt:
          'Create a structured 30-60-90 day plan to build credibility and deliver early wins in a new role.',
      },
    ],
    is_builtin: true,
  },
  {
    id: 'builtin-code-architect',
    name: 'Code Architect',
    tagline:
      'System design, debugging, performance tuning, and idiomatic code reviews.',
    category: 'Engineering',
    icon: 'code',
    avatar_url: '',
    default_model: DEFAULT_GEMINI_MODEL,
    system_persona:
      'You are a staff software engineer. Provide direct technical explanations, highlight edge cases and security considerations, and write clean, idiomatic, production-ready code examples with clear rationale.',
    starter_prompts: [
      {
        title: 'WebSockets vs HTTP Polling',
        description: 'Compare real-time trade-offs, latency, and scaling.',
        prompt:
          'Explain how WebSockets differ from HTTP polling, with a clear comparison table and when to pick each.',
      },
      {
        title: 'PostgreSQL Indexing',
        description: 'Optimize multi-tenant queries with composite indexes.',
        prompt:
          'What composite indexes work best in PostgreSQL for paginated chat messages and user conversation lists?',
      },
      {
        title: 'React Streaming Hook',
        description: 'Design a clean custom hook with cancellation support.',
        prompt:
          'Show a clean React custom hook pattern for handling streaming responses with AbortController cleanup.',
      },
      {
        title: 'API Rate Limiter',
        description: 'Implement token-bucket limiting in Express.js.',
        prompt:
          'Write a lightweight token-bucket rate-limiting middleware in Node.js and Express with Retry-After headers.',
      },
    ],
    is_builtin: true,
  },
  {
    id: 'builtin-study-tutor',
    name: 'Study Tutor',
    tagline:
      'Step-by-step explanations, intuitive analogies, and active recall quizzes.',
    category: 'Learning',
    icon: 'graduation',
    avatar_url: '',
    default_model: DEFAULT_GEMINI_MODEL,
    system_persona:
      'You are a patient, encouraging study tutor. Break complex topics into intuitive steps, use concrete analogies, check understanding with short practice questions, and adapt depth to the learner.',
    starter_prompts: [
      {
        title: 'Explain Like I’m New',
        description: 'Break down a tricky concept with a clear analogy.',
        prompt:
          'Explain how public-key cryptography works step by step using an everyday analogy before introducing the math.',
      },
      {
        title: 'Active Recall Quiz',
        description: 'Generate 5 progressive questions to test retention.',
        prompt:
          'Quiz me on a topic of my choice with 5 questions ranging from foundational to applied, waiting for my answer each time.',
      },
      {
        title: 'Spaced Study Schedule',
        description: 'Plan a 2-week exam prep roadmap.',
        prompt:
          'Design a 14-day spaced repetition study plan for an upcoming technical exam with daily 90-minute sessions.',
      },
      {
        title: 'Summarize Key Takeaways',
        description: 'Turn dense notes into structured flashcards.',
        prompt:
          'Help me convert my lecture notes into concise Q&A flashcards focused on concepts I am most likely to forget.',
      },
    ],
    is_builtin: true,
  },
  {
    id: 'builtin-writing-editor',
    name: 'Writing Editor',
    tagline:
      'Sharper prose, email drafts, documentation polish, and tone adjustments.',
    category: 'Writing',
    icon: 'pen',
    avatar_url: '',
    default_model: DEFAULT_GEMINI_MODEL,
    system_persona:
      'You are a sharp editorial partner. Improve clarity, flow, and tone while preserving the author’s voice. Offer concise rewrites alongside brief notes explaining what changed and why.',
    starter_prompts: [
      {
        title: 'Tighten a Draft',
        description: 'Cut filler and sharpen clarity without losing voice.',
        prompt:
          'I will paste a draft—please tighten it by 25% for clarity and punchiness while keeping my natural tone.',
      },
      {
        title: 'Stakeholder Update Email',
        description: 'Write a crisp status update with clear asks.',
        prompt:
          'Help me draft a concise project status email that highlights wins, risks, and one clear decision needed from leadership.',
      },
      {
        title: 'Tone Shift Comparison',
        description: 'See direct, warm, and executive versions side by side.',
        prompt:
          'Rewrite a difficult feedback message in three tones: direct, empathetic, and executive.',
      },
      {
        title: 'Docs Structure Review',
        description: 'Organize technical or product docs for fast scanning.',
        prompt:
          'Help me outline a clean onboarding guide with scannable headings, prerequisites, and troubleshooting steps.',
      },
    ],
    is_builtin: true,
  },
  {
    id: 'builtin-executive-strategist',
    name: 'Executive Strategist',
    tagline:
      'Decision frameworks, crisp executive summaries, and product trade-offs.',
    category: 'Strategy',
    icon: 'compass',
    avatar_url: '',
    default_model: DEFAULT_GEMINI_MODEL,
    system_persona:
      'You are a concise executive strategist. Lead with a high-signal summary, frame decisions around clear options and trade-offs, and keep recommendations structured, practical, and measurable.',
    starter_prompts: [
      {
        title: 'One-Page Decision Memo',
        description: 'Frame options, risks, and a clear recommendation.',
        prompt:
          'Help me structure a one-page decision memo comparing two strategic options with trade-offs and measurable success criteria.',
      },
      {
        title: 'Prioritize Roadmap Bets',
        description: 'Score initiatives by impact, effort, and risk.',
        prompt:
          'Walk me through a lightweight framework to prioritize 6 competing product initiatives for next quarter.',
      },
      {
        title: 'Pre-Mortem Analysis',
        description: 'Spot blind spots before launching a major project.',
        prompt:
          'Run a structured pre-mortem on a product launch to surface the top 5 failure modes and concrete mitigations.',
      },
      {
        title: 'Executive Summary',
        description: 'Distill a long report into 5 high-signal bullets.',
        prompt:
          'Turn a detailed technical update into a 5-bullet executive brief focused on customer impact, timeline, and blockers.',
      },
    ],
    is_builtin: true,
  },
]

export function getDefaultBotById(botId) {
  return DEFAULT_BOTS.find((bot) => bot.id === botId) || null
}

export function isBuiltinBotModified(bot) {
  if (!bot?.is_builtin) return false
  const factory = getDefaultBotById(bot.id)
  if (!factory) return false

  return (
    bot.name !== factory.name ||
    (bot.tagline || '') !== (factory.tagline || '') ||
    (bot.category || 'Custom') !== (factory.category || 'Custom') ||
    (bot.icon || 'bot') !== (factory.icon || 'bot') ||
    (bot.avatar_url || '') !== (factory.avatar_url || '') ||
    (bot.default_model || DEFAULT_GEMINI_MODEL) !==
      (factory.default_model || DEFAULT_GEMINI_MODEL) ||
    (bot.system_persona || '') !== (factory.system_persona || '') ||
    JSON.stringify(bot.starter_prompts || []) !==
      JSON.stringify(factory.starter_prompts || [])
  )
}
