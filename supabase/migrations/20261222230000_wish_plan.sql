-- Plano de cada objetivo (contraste mental, o "WOOP"): o que pode atrapalhar e o que fazer quando acontecer.
-- Mais quem a pessoa está se tornando e, quando o objetivo se realiza, o que mudou nela. Tudo opcional.

alter table public.wishes
  add column obstacle text check (obstacle is null or char_length(trim(obstacle)) between 1 and 300),
  add column plan text check (plan is null or char_length(trim(plan)) between 1 and 300),
  add column identity text check (identity is null or char_length(trim(identity)) between 1 and 300),
  add column reflection text check (reflection is null or char_length(trim(reflection)) between 1 and 1000);

-- O insert já vale para a tabela toda; o update é por coluna.
grant update (obstacle, plan, identity, reflection) on public.wishes to authenticated;
