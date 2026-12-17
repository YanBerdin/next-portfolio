import fs from 'node:fs'
import path from 'node:path'

const KNOWLEDGE_DOC_TYPES = [
  'profil',
  'parcours',
  'compétences',
  'projet',
  'projets',
  'note',
] as const

export type KnowledgeDocType = (typeof KNOWLEDGE_DOC_TYPES)[number]

export interface KnowledgeDoc {
  id: string
  title: string
  type: KnowledgeDocType
  tags: readonly string[]
  url?: string
  repoUrl?: string
  technologies: readonly string[]
  content: string
}

const KNOWLEDGE_DIR = path.join(process.cwd(), 'data', 'knowledge')

function parseFrontmatter(raw: string): {
  data: Record<string, string>
  content: string
} {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw)
  if (!match) return { data: {}, content: raw.trim() }
  const data: Record<string, string> = {}
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':')
    if (idx > 0) data[line.slice(0, idx).trim()] = line.slice(idx + 1).trim()
  }
  return { data, content: raw.slice(match[0].length).trim() }
}

function toList(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function toDocType(value: string | undefined): KnowledgeDocType {
  return KNOWLEDGE_DOC_TYPES.find((type) => type === value) ?? 'note'
}

function loadDocs(): KnowledgeDoc[] {
  try {
    const files = fs
      .readdirSync(KNOWLEDGE_DIR)
      .filter((file) => file.endsWith('.md'))
      .sort()
    return files.map((file) => {
      const { data, content } = parseFrontmatter(
        fs.readFileSync(path.join(KNOWLEDGE_DIR, file), 'utf8')
      )
      const fallbackId = path.basename(file, '.md')
      return {
        id: data.id || fallbackId,
        title: data.title || fallbackId,
        type: toDocType(data.type),
        tags: toList(data.tags),
        url: data.url || undefined,
        repoUrl: data.repo_url || undefined,
        technologies: toList(data.technologies),
        content,
      }
    })
  } catch {
    return []
  }
}

export const knowledgeDocs: readonly KnowledgeDoc[] = loadDocs()

export function buildCorpusContext(docs: readonly KnowledgeDoc[]): string {
  return docs
    .map((doc) => {
      const meta = [
        `id: ${doc.id}`,
        doc.url ? `url: ${doc.url}` : null,
        doc.repoUrl ? `repo: ${doc.repoUrl}` : null,
        doc.technologies.length
          ? `technologies: ${doc.technologies.join(', ')}`
          : null,
      ]
        .filter(Boolean)
        .join(' | ')
      return `## ${doc.title}\n[${meta}]\n\n${doc.content}`
    })
    .join('\n\n---\n\n')
}
