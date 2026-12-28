# SuperGameShop

Учебное SPA-приложение «Игровой магазин» для лабораторного практикума React + TypeScript + Supabase.

**Автор:** Пахтусов Даниил Александрович  
**Группа:** ФТ24ДР62ПИ1

## Возможности

- регистрация и вход через Supabase Auth, личные маршруты закрыты для гостя;
- создание, просмотр, изменение и удаление своих игр;
- название платформы загружается вместе с игрой одним запросом;
- поиск по названию и фильтры по статусу и платформе выполняет база данных;
- отдельные экраны для пустого каталога, отсутствия совпадений и ошибки запроса.

## Модель данных и доступ

| Таблица | Гость (`anon`) | Пользователь (`authenticated`) |
|---|---|---|
| `platforms` | только `SELECT` | только `SELECT` |
| `games` | нет доступа | все операции, но только со своими строками |

Владельца строки назначает база (`owner_id default auth.uid()`), доступ ограничивают четыре политики RLS.

Связь `games.platform_id -> platforms.id`: `ON UPDATE CASCADE`, `ON DELETE RESTRICT`. Платформу, у которой есть игры, удалить нельзя: сначала нужно удалить или перенести эти игры.

## База данных

SQL-файлы выполняются в SQL Editor строго по порядку:

1. `supabase/migrations/202611300001_initial_schema.sql`
2. `supabase/seed.sql`
3. `supabase/migrations/202612211758_games_owner_policies.sql`
4. `supabase/migrations/202612281530_games_platform_relation.sql`

Если проект уже был на ЛР 6, нужен только последний файл.

В Supabase Dashboard проверьте: Authentication -> Sign In / Providers -> Email включён; в URL Configuration разрешён адрес `http://localhost:5173`.

## Запуск

Нужен Node.js версии из `.node-version`.

```bash
cd frontend
npm ci
cp .env.example .env.local   # заполнить URL и publishable key своего проекта
npm run dev
```

Проверка сборки: `npm run build`, затем `npm run preview`.

Файл `.env.local`, пароли, токены и ключ `service_role` в Git не добавляются.

История этапов и сценарии проверки: [docs/progress.md](docs/progress.md).
