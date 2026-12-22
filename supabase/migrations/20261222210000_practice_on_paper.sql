-- Prática feita no caderno, fora do app. A pessoa só marca que fez: não há texto guardado.

alter table public.practice_sessions
  add column on_paper boolean not null default false;

-- Feita no papel, a prática não guarda textos.
alter table public.practice_sessions
  add constraint practice_sessions_on_paper_entries check (not on_paper or cardinality(entries) = 0);

grant insert (on_paper) on public.practice_sessions to authenticated;
