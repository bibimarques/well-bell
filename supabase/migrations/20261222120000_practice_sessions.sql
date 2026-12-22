-- Práticas feitas nos exercícios dos métodos. Guarda o que a pessoa escreveu para o Diário mostrar depois.

create type public.practice_method as enum ('method369', 'scripting', 'gratitude', 'visualization', 'mirror');

create table public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  method public.practice_method not null,
  -- Objetivo usado na prática. Se o objetivo for apagado, a prática continua no histórico.
  wish_id uuid references public.wishes (id) on delete set null,
  -- Textos escritos (369: cada repetição; scripting: o texto; gratidão: cada item). Visualização fica vazia.
  entries text[] not null default '{}' check (
    cardinality(entries) <= 20 and char_length(array_to_string(entries, '')) <= 10000
  ),
  -- Dia da prática no fuso do aparelho.
  practiced_on date not null,
  created_at timestamptz not null default now()
);

create index practice_sessions_user_day_idx on public.practice_sessions (user_id, practiced_on desc);

alter table public.practice_sessions enable row level security;

create policy "practice_sessions: ler as próprias"
  on public.practice_sessions for select to authenticated
  using ((select auth.uid()) = user_id);

-- O objetivo, quando informado, também precisa ser da própria pessoa.
create policy "practice_sessions: criar as próprias"
  on public.practice_sessions for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and (
      wish_id is null
      or exists (select 1 from public.wishes w where w.id = wish_id and w.user_id = (select auth.uid()))
    )
  );

create policy "practice_sessions: apagar as próprias"
  on public.practice_sessions for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Sem update: uma prática registrada não muda.
revoke all on public.practice_sessions from anon, authenticated;
grant select, delete on public.practice_sessions to authenticated;
grant insert (method, wish_id, entries, practiced_on) on public.practice_sessions to authenticated;
