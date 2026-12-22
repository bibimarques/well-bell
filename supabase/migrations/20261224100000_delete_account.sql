-- Exclusão da conta pelo próprio app (exigência da App Store e do Google Play).
-- Apaga o usuário do Auth; as tabelas com user_id referenciam auth.users com "on delete cascade",
-- então perfil, objetivos, práticas, Diário, afirmações, hábitos e itens do Vision Board vão junto.
-- As fotos do Storage são apagadas pelo app antes de chamar esta função (o Storage não aceita
-- apagar arquivos direto pelo SQL).

create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not_authenticated';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
