-- Rotina de práticas: quais exercícios a pessoa quer fazer e em que parte do dia.
-- Formato: [{"method": "method369", "period": "morning"}, ...]. Os lembretes entram na fase de notificações.

alter table public.profiles
  add column routine jsonb not null default '[]'::jsonb
    check (jsonb_typeof(routine) = 'array' and jsonb_array_length(routine) <= 10);

grant update (routine) on public.profiles to authenticated;
