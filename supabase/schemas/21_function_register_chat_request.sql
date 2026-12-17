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

revoke execute on function public.register_chat_request(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.register_chat_request(text, integer, integer)
  to service_role;
