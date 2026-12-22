-- Well Bell — schema inicial (Fase 1)
-- profiles, wishes, meditations, phrases, todas com RLS: cada usuária só acessa as próprias linhas.

-- =========================================================================
-- Tipos
-- =========================================================================
create type public.plan_type as enum ('free', 'premium');
create type public.wish_status as enum ('active', 'manifested');
create type public.meditation_status as enum ('generating', 'ready', 'error');

-- =========================================================================
-- profiles
-- =========================================================================
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text check (name is null or char_length(name) <= 80),
  language text not null default 'en' check (language in ('pt-BR', 'en', 'es')),
  timezone text not null default 'UTC',
  phrases_per_day smallint not null default 3 check (phrases_per_day between 1 and 10),
  -- Faixas de horário para as frases, ex.: [{"start": "08:00", "end": "10:00"}]
  time_windows jsonb not null default '[]'::jsonb check (jsonb_typeof(time_windows) = 'array'),
  plan public.plan_type not null default 'free',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: ler o próprio"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles: atualizar o próprio"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Sem policy de insert/delete: o profile nasce pelo trigger e some junto com o auth.users.
-- `plan` e `created_at` não podem ser alterados pelo app (só pelo backend, com service_role).
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (name, language, timezone, phrases_per_day, time_windows) on public.profiles to authenticated;

-- Cria o profile no cadastro. Aceita name, language e timezone em raw_user_meta_data (options.data no signUp).
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta_language text := new.raw_user_meta_data ->> 'language';
begin
  insert into public.profiles (id, name, language, timezone)
  values (
    new.id,
    nullif(left(trim(new.raw_user_meta_data ->> 'name'), 80), ''),
    case when meta_language in ('pt-BR', 'en', 'es') then meta_language else 'en' end,
    coalesce(nullif(new.raw_user_meta_data ->> 'timezone', ''), 'UTC')
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =========================================================================
-- wishes
-- =========================================================================
create table public.wishes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  text text not null check (char_length(trim(text)) between 1 and 500),
  status public.wish_status not null default 'active',
  manifested_at timestamptz,
  created_at timestamptz not null default now()
);

create index wishes_user_id_idx on public.wishes (user_id);

alter table public.wishes enable row level security;

create policy "wishes: ler os próprios"
  on public.wishes for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "wishes: criar os próprios"
  on public.wishes for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "wishes: atualizar os próprios"
  on public.wishes for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "wishes: apagar os próprios"
  on public.wishes for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.wishes from anon, authenticated;
grant select, insert, delete on public.wishes to authenticated;
grant update (text, status, manifested_at) on public.wishes to authenticated;

-- No máximo 3 desejos ativos por pessoa.
create function public.enforce_active_wishes_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'active' and (
    select count(*) from public.wishes w
    where w.user_id = new.user_id and w.status = 'active' and w.id <> new.id
  ) >= 3 then
    raise exception 'active_wishes_limit' using errcode = 'check_violation',
      hint = 'Cada pessoa pode ter no máximo 3 desejos ativos.';
  end if;
  return new;
end;
$$;

create trigger wishes_active_limit
  before insert or update of status on public.wishes
  for each row execute function public.enforce_active_wishes_limit();

-- manifested_at acompanha o status automaticamente.
create function public.sync_wish_manifested_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'manifested' and new.manifested_at is null then
    new.manifested_at := now();
  elsif new.status = 'active' then
    new.manifested_at := null;
  end if;
  return new;
end;
$$;

create trigger wishes_sync_manifested_at
  before insert or update of status, manifested_at on public.wishes
  for each row execute function public.sync_wish_manifested_at();

-- =========================================================================
-- meditations (geradas pelo backend na Fase 2; o app só lê)
-- =========================================================================
create table public.meditations (
  id uuid primary key default gen_random_uuid(),
  wish_id uuid not null references public.wishes (id) on delete cascade,
  status public.meditation_status not null default 'generating',
  script_json jsonb,
  audio_path text,
  duration_sec integer check (duration_sec is null or duration_sec > 0),
  language text not null check (language in ('pt-BR', 'en', 'es')),
  created_at timestamptz not null default now()
);

create index meditations_wish_id_idx on public.meditations (wish_id);

alter table public.meditations enable row level security;

create policy "meditations: ler as dos próprios desejos"
  on public.meditations for select to authenticated
  using (
    exists (
      select 1 from public.wishes w
      where w.id = meditations.wish_id and w.user_id = (select auth.uid())
    )
  );

revoke all on public.meditations from anon, authenticated;
grant select on public.meditations to authenticated;

-- =========================================================================
-- phrases (geradas pelo backend; o app só lê)
-- =========================================================================
create table public.phrases (
  id uuid primary key default gen_random_uuid(),
  wish_id uuid not null references public.wishes (id) on delete cascade,
  text text not null check (char_length(trim(text)) > 0),
  language text not null check (language in ('pt-BR', 'en', 'es')),
  used_at timestamptz
);

create index phrases_wish_id_idx on public.phrases (wish_id);

alter table public.phrases enable row level security;

create policy "phrases: ler as dos próprios desejos"
  on public.phrases for select to authenticated
  using (
    exists (
      select 1 from public.wishes w
      where w.id = phrases.wish_id and w.user_id = (select auth.uid())
    )
  );

revoke all on public.phrases from anon, authenticated;
grant select on public.phrases to authenticated;
