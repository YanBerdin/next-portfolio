import { embedMany } from 'ai'
import { mistral } from '@ai-sdk/mistral'
import { createClient } from '@supabase/supabase-js'
import { knowledgeDocs } from '../lib/chat/corpus'

async function main() {
  const apiKey = process.env.MISTRAL_API_KEY
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!apiKey) {
    console.error('MISTRAL_API_KEY manquante.')
    process.exit(1)
  }
  if (!url || !key) {
    console.error('SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY requises.')
    process.exit(1)
  }
  if (knowledgeDocs.length === 0) {
    console.error('Aucun document trouvé dans data/knowledge/.')
    process.exit(1)
  }

  console.log(`Ingestion de ${knowledgeDocs.length} documents…`)

  const { embeddings } = await embedMany({
    model: mistral.embedding('mistral-embed'),
    values: knowledgeDocs.map((doc) => `${doc.title}\n\n${doc.content}`),
  })

  const supabase = createClient(url, key, { auth: { persistSession: false } })

  const rows = knowledgeDocs.map((doc, index) => ({
    id: doc.id,
    title: doc.title,
    doc_type: doc.type,
    tags: doc.tags,
    content: doc.content,
    embedding: embeddings[index],
    updated_at: new Date().toISOString(),
  }))

  const { error } = await supabase
    .from('portfolio_knowledge')
    .upsert(rows, { onConflict: 'id' })

  if (error) {
    console.error(`Échec de l'upsert : ${error.message}`)
    process.exit(1)
  }

  console.log(`OK : ${rows.length} documents indexés (mistral-embed, 1024 d).`)
}

main().catch((error: unknown): void => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
