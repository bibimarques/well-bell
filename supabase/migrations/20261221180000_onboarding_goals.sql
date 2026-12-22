-- Well Bell — onboarding novo: objetivos por área da vida e compromisso de dias.
-- A tabela continua se chamando `wishes`; no app ela aparece como "objetivos".

-- =========================================================================
-- Área da vida de cada objetivo
-- =========================================================================
create type public.life_area as enum (
  'love',
  'career',
  'money',
  'health',
  'peace',
  'self_love',
  'creativity',
  'relationships'
);

-- Nulo nos objetivos criados antes desta migration.
alter table public.wishes add column area public.life_area;

-- O insert já vale para a tabela toda; o update é por coluna.
grant update (area) on public.wishes to authenticated;

-- =========================================================================
-- Compromisso de dias de meditação
-- =========================================================================
alter table public.profiles
  add column commitment_days smallint check (commitment_days is null or commitment_days in (7, 21, 30)),
  add column commitment_started_on date;

grant update (commitment_days, commitment_started_on) on public.profiles to authenticated;
