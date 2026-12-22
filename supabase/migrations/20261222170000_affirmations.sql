-- Afirmações da pessoa: escritas por ela (text) ou salvas da biblioteca do app (library_key, ex.: "love.1").
-- As da biblioteca guardam só a chave, para o texto acompanhar o idioma do app.

create table public.affirmations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  text text check (text is null or char_length(trim(text)) between 1 and 300),
  library_key text check (library_key is null or library_key ~ '^[a-z_]+\.[1-9]$'),
  created_at timestamptz not null default now(),
  constraint affirmations_text_or_library check ((text is null) <> (library_key is null)),
  constraint affirmations_library_unique unique (user_id, library_key)
);

create index affirmations_user_id_idx on public.affirmations (user_id, created_at);

alter table public.affirmations enable row level security;

create policy "affirmations: ler as próprias"
  on public.affirmations for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "affirmations: criar as próprias"
  on public.affirmations for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "affirmations: apagar as próprias"
  on public.affirmations for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.affirmations from anon, authenticated;
grant select, delete on public.affirmations to authenticated;
grant insert (text, library_key) on public.affirmations to authenticated;

-- No máximo 50 afirmações por pessoa.
create function public.enforce_affirmations_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.affirmations a where a.user_id = new.user_id) >= 50 then
    raise exception 'affirmations_limit' using errcode = 'check_violation',
      hint = 'Cada pessoa pode ter no máximo 50 afirmações.';
  end if;
  return new;
end;
$$;

create trigger affirmations_limit
  before insert on public.affirmations
  for each row execute function public.enforce_affirmations_limit();
