-- Diário (anotações e conquistas) e Vision Board (fotos da própria pessoa, no Storage privado).

-- =========================================================================
-- journal_entries
-- =========================================================================
create type public.journal_kind as enum ('note', 'win');

create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind public.journal_kind not null,
  text text not null check (char_length(trim(text)) between 1 and 5000),
  -- Dia da anotação no fuso do aparelho.
  entry_on date not null,
  created_at timestamptz not null default now()
);

create index journal_entries_user_day_idx on public.journal_entries (user_id, entry_on desc);

alter table public.journal_entries enable row level security;

create policy "journal_entries: ler as próprias"
  on public.journal_entries for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "journal_entries: criar as próprias"
  on public.journal_entries for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "journal_entries: apagar as próprias"
  on public.journal_entries for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.journal_entries from anon, authenticated;
grant select, delete on public.journal_entries to authenticated;
grant insert (kind, text, entry_on) on public.journal_entries to authenticated;

-- =========================================================================
-- Vision Board: arquivos em vision-board/<user_id>/<arquivo>
-- =========================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vision-board', 'vision-board', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/heic']);

create policy "vision-board: ler os próprios arquivos"
  on storage.objects for select to authenticated
  using (bucket_id = 'vision-board' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "vision-board: enviar para a própria pasta"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'vision-board' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "vision-board: apagar os próprios arquivos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'vision-board' and (storage.foldername(name))[1] = (select auth.uid())::text);

create table public.vision_board_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  image_path text not null check (char_length(image_path) <= 300),
  caption text check (caption is null or char_length(trim(caption)) between 1 and 120),
  created_at timestamptz not null default now()
);

create index vision_board_items_user_idx on public.vision_board_items (user_id, created_at);

alter table public.vision_board_items enable row level security;

create policy "vision_board_items: ler os próprios"
  on public.vision_board_items for select to authenticated
  using ((select auth.uid()) = user_id);

-- A foto precisa estar na pasta da própria pessoa.
create policy "vision_board_items: criar os próprios"
  on public.vision_board_items for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and split_part(image_path, '/', 1) = (select auth.uid())::text
  );

create policy "vision_board_items: atualizar os próprios"
  on public.vision_board_items for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "vision_board_items: apagar os próprios"
  on public.vision_board_items for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.vision_board_items from anon, authenticated;
grant select, delete on public.vision_board_items to authenticated;
grant insert (image_path, caption) on public.vision_board_items to authenticated;
grant update (caption) on public.vision_board_items to authenticated;

-- No máximo 12 fotos no painel.
create function public.enforce_vision_board_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.vision_board_items v where v.user_id = new.user_id) >= 12 then
    raise exception 'vision_board_limit' using errcode = 'check_violation',
      hint = 'O Vision Board tem no máximo 12 fotos.';
  end if;
  return new;
end;
$$;

create trigger vision_board_limit
  before insert on public.vision_board_items
  for each row execute function public.enforce_vision_board_limit();
