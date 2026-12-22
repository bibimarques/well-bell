-- Troca de hábitos: um hábito para deixar e outro para colocar no lugar, com a marcação de cada dia.

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- Objetivo ligado ao hábito (opcional). Se o objetivo for apagado, o hábito continua.
  wish_id uuid references public.wishes (id) on delete set null,
  -- O hábito que a pessoa quer deixar é opcional: às vezes é só um hábito novo.
  leave text check (leave is null or char_length(trim(leave)) between 1 and 120),
  adopt text not null check (char_length(trim(adopt)) between 1 and 120),
  created_at timestamptz not null default now()
);

create index habits_user_idx on public.habits (user_id);

alter table public.habits enable row level security;

create policy "habits: ler os próprios"
  on public.habits for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "habits: criar os próprios"
  on public.habits for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and (
      wish_id is null
      or exists (select 1 from public.wishes w where w.id = wish_id and w.user_id = (select auth.uid()))
    )
  );

create policy "habits: apagar os próprios"
  on public.habits for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.habits from anon, authenticated;
grant select, delete on public.habits to authenticated;
grant insert (wish_id, leave, adopt) on public.habits to authenticated;

-- No máximo 3 hábitos por pessoa: poucos de cada vez funcionam melhor.
create function public.enforce_habits_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.habits h where h.user_id = new.user_id) >= 3 then
    raise exception 'habits_limit' using errcode = 'check_violation',
      hint = 'Cada pessoa pode ter no máximo 3 hábitos.';
  end if;
  return new;
end;
$$;

create trigger habits_limit
  before insert on public.habits
  for each row execute function public.enforce_habits_limit();

-- Um registro por hábito e por dia em que a pessoa fez a troca.
create table public.habit_checks (
  habit_id uuid not null references public.habits (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- Dia no fuso do aparelho.
  checked_on date not null,
  created_at timestamptz not null default now(),
  primary key (habit_id, checked_on)
);

create index habit_checks_user_day_idx on public.habit_checks (user_id, checked_on desc);

alter table public.habit_checks enable row level security;

create policy "habit_checks: ler os próprios"
  on public.habit_checks for select to authenticated
  using ((select auth.uid()) = user_id);

-- O hábito marcado também precisa ser da própria pessoa.
create policy "habit_checks: criar os próprios"
  on public.habit_checks for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.habits h where h.id = habit_id and h.user_id = (select auth.uid()))
  );

create policy "habit_checks: apagar os próprios"
  on public.habit_checks for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.habit_checks from anon, authenticated;
grant select, delete on public.habit_checks to authenticated;
grant insert (habit_id, checked_on) on public.habit_checks to authenticated;
