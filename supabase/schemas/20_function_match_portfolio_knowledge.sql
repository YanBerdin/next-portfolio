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
