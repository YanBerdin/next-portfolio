create table if not exists public.portfolio_knowledge (
  id text primary key,
  title text not null,
  doc_type text not null,
  tags text[] not null default '{}',
  content text not null,
  embedding extensions.vector(1024) not null,
  updated_at timestamptz not null default now()
);

create index if not exists portfolio_knowledge_embedding_idx
  on public.portfolio_knowledge
  using hnsw (embedding extensions.vector_cosine_ops);

alter table public.portfolio_knowledge enable row level security;

revoke all on public.portfolio_knowledge from anon, authenticated;
