-- TASK-CHATBOT-001 · étape 4.1 — Schéma du chatbot du portfolio.
-- Projet Supabase DÉDIÉ au chatbot : ne pas exécuter sur la base de
-- production de Rouge Cardinal.
-- Les clés utilisées côté serveur sont service_role ; RLS est activée sans
-- politique publique : seul service_role accède aux données.

create extension if not exists vector;

-- Corpus du portfolio : un document Markdown du dépôt = une ligne.
create table if not exists public.portfolio_knowledge (
  id text primary key,
  title text not null,
  doc_type text not null,
  tags text[] not null default '{}',
  content text not null,
  embedding vector(1024) not null,
  updated_at timestamptz not null default now()
);

create index if not exists portfolio_knowledge_embedding_idx
  on public.portfolio_knowledge
  using hnsw (embedding vector_cosine_ops);

create table if not exists public.chat_rate_limit (
  ip_hash text primary key,
  window_start timestamptz not null,
  request_count integer not null default 0
);

create or replace function public.match_portfolio_knowledge(
  query_embedding vector(1024),
  match_count integer default 4
)
returns table (
  id text,
  title text,
  similarity double precision
)
language sql
stable
as $$
  select
    k.id,
    k.title,
    1 - (k.embedding <=> query_embedding) as similarity
  from public.portfolio_knowledge k
  order by k.embedding <=> query_embedding
  limit match_count;
$$;

create or replace function public.register_chat_request(
  p_ip_hash text,
  p_window_seconds integer,
  p_max_requests integer
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
  v_now timestamptz := now();
begin
  insert into public.chat_rate_limit (ip_hash, window_start, request_count)
  values (p_ip_hash, v_now, 1)
  on conflict (ip_hash) do update
    set request_count = case
          when public.chat_rate_limit.window_start
               + make_interval(secs => p_window_seconds) < v_now
          then 1
          else public.chat_rate_limit.request_count + 1
        end,
        window_start = case
          when public.chat_rate_limit.window_start
               + make_interval(secs => p_window_seconds) < v_now
          then v_now
          else public.chat_rate_limit.window_start
        end
  returning request_count into v_count;

  return v_count;
end;
$$;

alter table public.portfolio_knowledge enable row level security;
alter table public.chat_rate_limit enable row level security;
