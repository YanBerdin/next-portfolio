alter extension vector set schema extensions;

create or replace function public.match_portfolio_knowledge(
  query_embedding extensions.vector(1024),
  match_count integer default 4
)
returns table (
  id text,
  title text,
  similarity double precision
)
language sql
stable
set search_path = ''
as $$
  select
    k.id,
    k.title,
    1 - (k.embedding operator(extensions.<=>) query_embedding) as similarity
  from public.portfolio_knowledge k
  order by k.embedding operator(extensions.<=>) query_embedding
  limit match_count;
$$;

revoke execute on function public.match_portfolio_knowledge(extensions.vector(1024), integer)
  from public, anon, authenticated;
revoke execute on function public.register_chat_request(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.match_portfolio_knowledge(extensions.vector(1024), integer)
  to service_role;
grant execute on function public.register_chat_request(text, integer, integer)
  to service_role;

revoke all on public.portfolio_knowledge from anon, authenticated;
revoke all on public.chat_rate_limit from anon, authenticated;
