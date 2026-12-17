create table if not exists public.chat_rate_limit (
  ip_hash text primary key,
  window_start timestamptz not null,
  request_count integer not null default 0
);

alter table public.chat_rate_limit enable row level security;

revoke all on public.chat_rate_limit from anon, authenticated;
