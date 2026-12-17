import { embedMany } from 'ai'
import { mistral } from '@ai-sdk/mistral'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { knowledgeDocs, type KnowledgeDoc } from './corpus'

const MATCH_COUNT = 4

let supabase: SupabaseClient | null | undefined

function getSupabase(): SupabaseClient | null {
  if (supabase !== undefined) return supabase
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  supabase =
    url && key
      ? createClient(url, key, { auth: { persistSession: false } })
      : null
  return supabase
}

export type RetrievalMode = 'vector' | 'full'

export interface RetrievalResult {
  docs: readonly KnowledgeDoc[]
  mode: RetrievalMode
}

interface KnowledgeRow {
  id: string
}

function isKnowledgeRow(row: unknown): row is KnowledgeRow {
  return (
    typeof row === 'object' &&
    row !== null &&
    'id' in row &&
    typeof row.id === 'string'
  )
}

export async function retrieveContext(query: string): Promise<RetrievalResult> {
  const client = getSupabase()
  if (!client || !process.env.MISTRAL_API_KEY) {
    return { docs: knowledgeDocs, mode: 'full' }
  }
  try {
    const { embeddings } = await embedMany({
      model: mistral.embedding('mistral-embed'),
      values: [query],
    })
    const { data, error } = await client.rpc('match_portfolio_knowledge', {
      query_embedding: embeddings[0],
      match_count: MATCH_COUNT,
    })
    if (error) throw error
    const rows: unknown[] = Array.isArray(data) ? data : []
    const docs = rows
      .filter(isKnowledgeRow)
      .map((row) => knowledgeDocs.find((doc) => doc.id === row.id))
      .filter((doc): doc is KnowledgeDoc => doc !== undefined)
    if (docs.length === 0) {
      return { docs: knowledgeDocs, mode: 'full' }
    }
    return { docs, mode: 'vector' }
  } catch {
    return { docs: knowledgeDocs, mode: 'full' }
  }
}
