-- ЛР 7: явная связь games -> platforms и индексы под фильтры списка.

alter table public.games
  drop constraint games_platform_id_fkey;

-- Используемую платформу удалить нельзя, а смена её id переходит в games.
alter table public.games
  add constraint games_platform_id_fkey
  foreign key (platform_id) references public.platforms (id)
  on update cascade
  on delete restrict;

-- Список владельца с отбором по статусу (RLS всегда добавляет owner_id).
create index games_owner_status_idx
  on public.games (owner_id, status);

-- Фильтр по платформе и проверка внешнего ключа.
create index games_platform_id_idx
  on public.games (platform_id);
