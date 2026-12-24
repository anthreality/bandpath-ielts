create table public.progress (
  user_id uuid primary key references auth.users on delete cascade,
  xp int not null default 0,
  done jsonb not null default '{}'
);
alter table public.progress enable row level security;
create policy "milik sendiri" on public.progress for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update on public.progress to authenticated;

-- Kuota AI: 20 per hari, jeda minimal 5 detik (hari dihitung UTC).
create table public.ai_usage (
  user_id uuid primary key references auth.users on delete cascade,
  day date not null default current_date,
  used int not null default 0,
  last_at timestamptz not null default 'epoch'
);
alter table public.ai_usage enable row level security; -- tanpa policy: hanya lewat fungsi
create function public.use_ai_quota() returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return false; end if;
  insert into public.ai_usage (user_id) values (auth.uid()) on conflict do nothing;
  update public.ai_usage set
    used = case when day = current_date then used + 1 else 1 end,
    day = current_date, last_at = now()
  where user_id = auth.uid() and (day < current_date or used < 20)
    and last_at < now() - interval '5 seconds';
  return found;
end $$;
revoke execute on function public.use_ai_quota() from public, anon;
grant execute on function public.use_ai_quota() to authenticated;
