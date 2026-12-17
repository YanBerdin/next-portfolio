import { createHash } from 'node:crypto'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const WINDOW_SECONDS = 600
const MAX_REQUESTS = 20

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

export function hashIp(ip: string): string {
  return createHash('sha256')
    .update(`${ip}:${process.env.CHAT_RATE_LIMIT_SALT ?? 'portfolio-chat'}`)
    .digest('hex')
}

export async function checkRateLimit(ipHash: string): Promise<boolean> {
  const client = getSupabase()
  if (!client) return true
  try {
    const { data, error } = await client.rpc('register_chat_request', {
      p_ip_hash: ipHash,
      p_window_seconds: WINDOW_SECONDS,
      p_max_requests: MAX_REQUESTS,
    })
    if (error) return true
    return Number(data) <= MAX_REQUESTS
  } catch {
    return true
  }
}
