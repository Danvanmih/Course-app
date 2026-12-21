# SuperGameShop

Учебное SPA-приложение «Игровой магазин» для лабораторного практикума React + TypeScript + Supabase.

**Автор:** Пахтусов Даниил Александрович  
**Группа:** ФТ24ДР62ПИ1

## Лабораторная работа №6

В ЛР №6 добавлены Supabase Auth и постоянное хранение личных игр. Пользователь регистрируется или входит по email и паролю, после чего видит только собственные записи. CRUD игр выполняется через таблицу `games` в Supabase и сохраняется после перезагрузки и повторного входа.

Публичный справочник `platforms` из ЛР №5 продолжает загружаться из Supabase без авторизации.

### Модель доступа

| Таблица | `anon` | `authenticated` |
|---|---|---|
| `platforms` | только `SELECT` | только `SELECT` |
| `games` | нет доступа | `SELECT`, `INSERT`, `UPDATE`, `DELETE` только своих строк |

У каждой строки `games` есть `owner_id`. Его значение по умолчанию задаётся через `auth.uid()`. Четыре отдельные RLS-политики разрешают пользователю читать, создавать, изменять и удалять только строки, где `owner_id` совпадает с id текущего пользователя.

## Что добавлено в ЛР №6

- `supabase/migrations/202612211758_games_owner_policies.sql` — default для `owner_id`, права роли `authenticated` и четыре owner-RLS политики;
- `frontend/src/hooks/useAuth.ts` — состояния `checking`, `guest`, `authenticated`, восстановление и отслеживание сессии;
- `frontend/src/components/RequireAuth.tsx` — защита личных маршрутов;
- `frontend/src/pages/AuthPage.tsx` — регистрация и вход по email/паролю;
- `frontend/src/services/games.ts` — постоянный CRUD игр через Supabase;
- формы создания и редактирования ожидают асинхронное сохранение и блокируют повторную отправку;
- после выхода или смены аккаунта личный список очищается;
- демонстрационные игры ЛР №2 больше не используются как источник данных;
- фильтр, карточка, маршруты, отмена и справочник платформ предыдущих лабораторных сохранены.

## Порядок применения Supabase

Для нового проекта:

1. Выполнить `supabase/migrations/202611300001_initial_schema.sql`.
2. Выполнить `supabase/seed.sql`.
3. Выполнить `supabase/migrations/202612211758_games_owner_policies.sql`.

После ЛР №6 `games.owner_id` получает default `auth.uid()`, роль `authenticated` получает CRUD-права, а RLS оставляет пользователю только его строки.

## Настройка Authentication

В Supabase Dashboard перед демонстрацией:

1. Убедиться, что Email provider включён.
2. Проверить фактическое состояние **Confirm email**. Код поддерживает оба варианта: если после `signUp` сессии нет, показывается просьба подтвердить email.
3. В URL Configuration добавить фактический адрес Vite в разрешённые Redirect URLs, обычно:

```text
http://localhost:5173
```

Регистрация передаёт `window.location.origin` как `emailRedirectTo`, поэтому фактический origin должен быть разрешён.

## Переменные окружения

Создать `frontend/.env.local` по образцу `frontend/.env.example`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
```

`.env.local`, пароли, access/refresh tokens, secret key и `service_role` не коммитятся.

## Запуск

```bash
cd frontend
npm ci
npm run dev
```

Проверка сборки:

```bash
npm run build
npm run preview
```

## Что показать на защите

1. Новую миграцию и четыре политики `games select/insert/update/delete own`.
2. Регистрацию/вход и три состояния Auth.
3. `RequireAuth`: гость с личного URL уходит на `/auth`.
4. `services/games.ts`: CRUD идёт через Supabase, `owner_id` клиент не отправляет.
5. Аккаунт A создаёт игру, обновляет страницу и снова её видит.
6. После выхода список очищается и личный URL требует вход.
7. Аккаунт B не видит игры A.
8. Попытка подменить `owner_id` отклоняется RLS.
9. Публичный справочник платформ и первый фильтр продолжают работать.
