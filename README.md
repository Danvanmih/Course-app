# SuperGameShop

Учебное SPA-приложение «Игровой магазин» для лабораторного практикума React + TypeScript + Supabase.

**Автор:** Пахтусов Даниил Александрович  
**Группа:** ФТ24ДР62ПИ1

## Возможности

- регистрация и вход через Supabase Auth, личные маршруты закрыты для гостя;
- создание, просмотр, изменение и удаление своих игр;
- название платформы загружается вместе с игрой одним запросом;
- поиск по названию и фильтры по статусу и платформе выполняет база данных;
- сводка по каталогу, которую считает собственный Node API;
- отдельные экраны для пустого каталога, отсутствия совпадений и ошибки запроса.

## Модель данных и доступ

| Таблица | Гость (`anon`) | Пользователь (`authenticated`) |
|---|---|---|
| `platforms` | только `SELECT` | только `SELECT` |
| `games` | нет доступа | все операции, но только со своими строками |

Владельца строки назначает база (`owner_id default auth.uid()`), доступ ограничивают четыре политики RLS.

Связь `games.platform_id -> platforms.id`: `ON UPDATE CASCADE`, `ON DELETE RESTRICT`. Платформу, у которой есть игры, удалить нельзя: сначала нужно удалить или перенести эти игры.

## Путь запроса

- создание игры: React -> `POST /api/games` -> Supabase;
- сводка: React -> `GET /api/summary` -> Supabase;
- список, карточка, изменение и удаление: React -> Supabase под RLS.

Сервер проверяет токен пользователя и обращается к базе от его имени, `service_role` не используется.

## База данных

SQL-файлы выполняются в SQL Editor строго по порядку:

1. `supabase/migrations/202611300001_initial_schema.sql`
2. `supabase/seed.sql`
3. `supabase/migrations/202612211758_games_owner_policies.sql`
4. `supabase/migrations/202612281530_games_platform_relation.sql`

Если проект уже был на ЛР 6, нужен только последний файл.

В Supabase Dashboard проверьте: Authentication -> Sign In / Providers -> Email включён; в URL Configuration разрешён адрес `http://localhost:5173`.

## Запуск

Нужен Node.js версии из `.node-version`. Backend и frontend запускаются в двух терминалах.

```bash
cd backend
npm ci
cp .env.example .env         # заполнить URL и publishable key своего проекта
npm run dev                  # http://localhost:3000
```

```bash
cd frontend
npm ci
cp .env.example .env.local   # заполнить URL и publishable key своего проекта
npm run dev                  # http://localhost:5173
```

| Файл | Переменные |
|---|---|
| `backend/.env` | `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `FRONTEND_ORIGIN`, `PORT` |
| `frontend/.env.local` | `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_API_BASE_URL` |

Backend и frontend должны использовать один и тот же проект Supabase. После изменения переменных `VITE_` перезапустите Vite.

## Проверка

```bash
cd backend && npm run typecheck && npm test
cd frontend && npm run lint && npm run build && npm run preview
```

Собранный сервер запускает `npm start`. Папка `backend/dist` создаётся командой `npm run build` и в Git не хранится.

Файлы `.env`, `.env.local`, пароли, токены и ключ `service_role` в Git не добавляются.

## Публикация

Сервисы описаны в `render.yaml`, пошаговая инструкция и таблица адресов: [docs/deployment.md](docs/deployment.md).

Описание API: [docs/api.md](docs/api.md).

История этапов и сценарии проверки: [docs/progress.md](docs/progress.md).
