import { readFile, writeFile } from 'node:fs/promises'

interface EvalQuestion {
  readonly id: number
  readonly question: string
}

interface EvalResult {
  readonly id: number
  readonly question: string
  readonly answer: string
  readonly sourceIds: readonly string[]
  readonly mode: 'vector' | 'full' | 'inconnu'
  readonly durationMs: number
  readonly status: 'ok' | 'error' | 'rate-limited'
}

const evalFileArg = process.argv.indexOf('--base')
const base =
  evalFileArg >= 0 ? process.argv[evalFileArg + 1] : 'http://localhost:3000'
const labelArg = process.argv.indexOf('--label')
const label = labelArg >= 0 ? process.argv[labelArg + 1] : 'run'
const bypassArg = process.argv.indexOf('--bypass')
const bypassSecret = bypassArg >= 0 ? process.argv[bypassArg + 1] : null
const bypassHeaders: Readonly<Record<string, string>> = bypassSecret
  ? { 'x-vercel-protection-bypass': bypassSecret }
  : {}

const docPath = 'doc/chatbot-eval-questions.md'

function parseQuestions(doc: string): readonly EvalQuestion[] {
  return doc
    .split('\n')
    .map((line): EvalQuestion | null => {
      const match = /^\|\s*(\d+)\s*\|\s*(.+?)\s*\|/.exec(line)
      if (!match) return null
      return { id: Number(match[1]), question: match[2] }
    })
    .filter((q): q is EvalQuestion => q !== null)
}

function parseHorsSujet(doc: string): readonly string[] {
  const section = doc.split('## Hors sujet')[1]?.split('##')[0] ?? ''
  return section
    .split('\n')
    .map((line) => /-\s*«\s*(.+?)\s*»/.exec(line)?.[1])
    .filter((q): q is string => typeof q === 'string')
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

interface StreamOutcome {
  readonly answer: string
  readonly sourceIds: readonly string[]
  readonly transient: boolean | null
  readonly errorText: string | null
}

async function postQuestion(question: string): Promise<StreamOutcome> {
  const response = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...bypassHeaders },
    body: JSON.stringify({
      messages: [
        {
          id: 'eval-1',
          role: 'user',
          parts: [{ type: 'text', text: question }],
        },
      ],
    }),
  })
  if (response.status === 429) {
    throw new Error('RATE_LIMITED')
  }
  if (!response.ok || response.body === null) {
    throw new Error(`HTTP ${response.status}`)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let answer = ''
  let sourceIds: readonly string[] = []
  let transient: boolean | null = null
  let errorText: string | null = null

  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const chunks = buffer.split('\n\n')
    buffer = chunks.pop() ?? ''
    for (const chunk of chunks) {
      const dataLine = chunk
        .split('\n')
        .find((line) => line.startsWith('data: '))
      if (!dataLine) continue
      const payloadText = dataLine.slice(6)
      if (payloadText === '[DONE]') continue
      const payload: unknown = JSON.parse(payloadText)
      if (!isRecord(payload)) continue
      if (payload.type === 'text-delta' && typeof payload.delta === 'string') {
        answer += payload.delta
      }
      if (payload.type === 'data-sources' && Array.isArray(payload.data)) {
        sourceIds = payload.data
          .filter(isRecord)
          .map((s) => (typeof s.id === 'string' ? s.id : ''))
          .filter((id) => id !== '')
        transient = payload.transient === true
      }
      if (payload.type === 'error' && typeof payload.errorText === 'string') {
        errorText = payload.errorText
      }
    }
  }

  return { answer, sourceIds, transient, errorText }
}

async function runQuestion(question: string): Promise<StreamOutcome> {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return await postQuestion(question)
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error)
      if (message !== 'RATE_LIMITED' || attempt === 3) throw error
      console.log('  429 reçu, attente 70 s…')
      await new Promise((resolve) => setTimeout(resolve, 70_000))
    }
  }
  throw new Error('inatteignable')
}

async function evaluate(
  list: readonly string[],
  offset: number
): Promise<readonly EvalResult[]> {
  const results: EvalResult[] = []
  for (const [index, question] of list.entries()) {
    const startedAt = Date.now()
    try {
      const outcome = await runQuestion(question)
      results.push({
        id: index + offset,
        question,
        answer: outcome.answer.trim(),
        sourceIds: outcome.sourceIds,
        mode:
          outcome.transient === null
            ? 'inconnu'
            : outcome.transient
              ? 'full'
              : 'vector',
        durationMs: Date.now() - startedAt,
        status: outcome.errorText !== null ? 'error' : 'ok',
      })
      console.log(
        `[${index + offset}] ${outcome.errorText !== null ? 'ERREUR' : 'ok'} (${Math.round((Date.now() - startedAt) / 100) / 10}s) ${question.slice(0, 60)}`
      )
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error)
      results.push({
        id: index + offset,
        question,
        answer: '',
        sourceIds: [],
        mode: 'inconnu',
        durationMs: Date.now() - startedAt,
        status: message === 'RATE_LIMITED' ? 'rate-limited' : 'error',
      })
      console.log(
        `[${index + offset}] ÉCHEC (${message}) ${question.slice(0, 60)}`
      )
    }
  }
  return results
}

async function main(): Promise<void> {
  const doc = await readFile(docPath, 'utf8')
  const questions = parseQuestions(doc)
  const horsSujet = parseHorsSujet(doc)
  if (questions.length === 0 || horsSujet.length === 0) {
    console.error(
      `Questions introuvables dans ${docPath} (${questions.length} questions, ${horsSujet.length} hors sujet).`
    )
    process.exit(1)
  }
  console.log(
    `Évaluation « ${label} » sur ${base} : ${questions.length} questions + ${horsSujet.length} hors sujet.`
  )
  const mainResults = await evaluate(
    questions.map((q) => q.question),
    1
  )
  const offTopicResults = await evaluate(horsSujet, 1000)

  const all = [...mainResults, ...offTopicResults]
  const okResults = all.filter((r) => r.status === 'ok')
  const avgSeconds =
    okResults.length > 0
      ? Math.round(
          okResults.reduce((sum, r) => sum + r.durationMs, 0) /
            okResults.length /
            100 /
            10
        ) / 10
      : 0
  const modes = new Set(okResults.map((r) => r.mode))
  const failures = all.filter((r) => r.status !== 'ok').length

  const lines: string[] = [
    `# Évaluation chatbot — ${label}`,
    '',
    `- Base : \`${base}\``,
    `- Date : ${new Date().toISOString()}`,
    `- Modes observés : ${[...modes].join(', ') || 'aucun'}`,
    `- Réponses ok : ${okResults.length}/${all.length} · Durée moyenne : ${avgSeconds} s`,
    '',
    '| # | Question | Mode | Sources | Durée (s) | Statut |',
    '|---|----------|------|---------|-----------|--------|',
    ...all.map(
      (r) =>
        `| ${r.id} | ${r.question.replaceAll('|', '\\|').slice(0, 80)} | ${r.mode} | ${r.sourceIds.join(', ') || '—'} | ${Math.round(r.durationMs / 100) / 10} | ${r.status} |`
    ),
    '',
    '## Réponses',
    '',
    ...all.flatMap((r) => [
      `### ${r.id}. ${r.question}`,
      '',
      r.answer || `_(aucune réponse — ${r.status})_`,
      '',
    ]),
  ]
  const outPath = `doc/chatbot-eval-results-${label}.md`
  await writeFile(outPath, lines.join('\n'), 'utf8')
  console.log(
    `Rapport écrit : ${outPath} (${okResults.length}/${all.length} ok, échecs : ${failures}).`
  )
}

main().catch((error: unknown): void => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
