/** A canonical skill and the spellings that should count as it. */
export interface SkillDef {
  name: string
  aliases: string[]
}

/** Curated list of tech skills. Aliases are matched case-insensitively on word boundaries. */
export const SKILLS: SkillDef[] = [
  { name: 'JavaScript', aliases: ['javascript', 'js', 'ecmascript'] },
  { name: 'TypeScript', aliases: ['typescript', 'ts'] },
  { name: 'Python', aliases: ['python'] },
  { name: 'Java', aliases: ['java'] },
  { name: 'Kotlin', aliases: ['kotlin'] },
  { name: 'Go', aliases: ['golang'] },
  { name: 'SQL', aliases: ['sql'] },
  { name: 'React', aliases: ['react', 'react.js', 'reactjs'] },
  { name: 'Next.js', aliases: ['next.js', 'nextjs', 'next js'] },
  { name: 'Vue', aliases: ['vue', 'vue.js', 'vuejs'] },
  { name: 'Node.js', aliases: ['node.js', 'nodejs', 'node'] },
  { name: 'NestJS', aliases: ['nestjs', 'nest.js'] },
  { name: 'Express', aliases: ['express', 'express.js'] },
  { name: 'FastAPI', aliases: ['fastapi'] },
  { name: 'Flask', aliases: ['flask'] },
  { name: 'Django', aliases: ['django'] },
  { name: 'REST APIs', aliases: ['rest', 'rest api', 'rest apis', 'restful'] },
  { name: 'GraphQL', aliases: ['graphql'] },
  { name: 'PostgreSQL', aliases: ['postgresql', 'postgres'] },
  { name: 'MySQL', aliases: ['mysql'] },
  { name: 'MongoDB', aliases: ['mongodb', 'mongo'] },
  { name: 'Redis', aliases: ['redis'] },
  { name: 'Docker', aliases: ['docker', 'dockerfile'] },
  { name: 'Kubernetes', aliases: ['kubernetes', 'k8s'] },
  { name: 'AWS', aliases: ['aws', 'amazon web services'] },
  { name: 'CI/CD', aliases: ['ci/cd', 'ci cd', 'github actions', 'jenkins', 'gitlab ci'] },
  { name: 'Git', aliases: ['git', 'github', 'gitlab'] },
  { name: 'Vercel', aliases: ['vercel'] },
  { name: 'Tailwind CSS', aliases: ['tailwind', 'tailwind css'] },
  { name: 'HTML/CSS', aliases: ['html', 'css', 'html5', 'css3'] },
  { name: 'WebSockets', aliases: ['websocket', 'websockets', 'socket.io'] },
  { name: 'Testing', aliases: ['unit testing', 'vitest', 'jest', 'pytest', 'testing library', 'playwright'] },
  { name: 'LLMs', aliases: ['llm', 'llms', 'large language model', 'large language models'] },
  { name: 'Prompt Engineering', aliases: ['prompt engineering', 'prompt design'] },
  { name: 'RAG', aliases: ['rag', 'retrieval augmented generation', 'retrieval-augmented generation'] },
  { name: 'LangChain', aliases: ['langchain'] },
  { name: 'OpenAI API', aliases: ['openai', 'openai api', 'gpt-4', 'chatgpt api'] },
  { name: 'Ollama', aliases: ['ollama'] },
  { name: 'Groq', aliases: ['groq'] },
  { name: 'Machine Learning', aliases: ['machine learning', 'ml'] },
  { name: 'PyTorch', aliases: ['pytorch'] },
  { name: 'TensorFlow', aliases: ['tensorflow'] },
  { name: 'Data Analysis', aliases: ['data analysis', 'data analytics', 'pandas', 'numpy'] },
  { name: 'Excel', aliases: ['excel', 'microsoft excel'] },
  { name: 'Agile', aliases: ['agile', 'scrum', 'kanban'] },
  { name: 'Accessibility', aliases: ['accessibility', 'a11y', 'wcag'] },
  { name: 'Figma', aliases: ['figma'] },
  { name: 'Linux', aliases: ['linux', 'unix', 'bash'] },
]

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

interface Matcher {
  name: string
  re: RegExp
}

const MATCHERS: Matcher[] = SKILLS.flatMap((s) =>
  s.aliases.map((a) => ({
    name: s.name,
    // Boundaries are letters, digits, +, #, or . followed by a letter (so "node.js" is not "node").
    re: new RegExp(`(?<![a-z0-9+#.])${escape(a.toLowerCase())}(?![a-z0-9+#]|\\.[a-z])`, 'i'),
  })),
)

/** Canonical skill names mentioned in a block of text, in dictionary order. */
export function extractSkills(text: string): string[] {
  const found = new Set<string>()
  const lower = text.toLowerCase()
  for (const m of MATCHERS) {
    if (!found.has(m.name) && m.re.test(lower)) found.add(m.name)
  }
  return SKILLS.map((s) => s.name).filter((n) => found.has(n))
}

