# SuperGameShop

Учебное SPA-приложение «Игровой магазин» для лабораторного практикума React + TypeScript + Supabase.

**Автор:** Пахтусов Даниил Александрович  
**Группа:** ФТ24ДР62ПИ1

## Лабораторная работа №5

В ЛР №5 справочник платформ перенесён из локального JSON в Supabase. Основные игры пока остаются локальными в `useState`, поэтому после F5 пользовательские изменения сбрасываются. Постоянным на этом этапе становится только справочник `platforms`.

### Схема данных

| Таблица | Назначение | Ключ | Связь | Доступ из браузера |
|---|---|---|---|---|
| `platforms` | справочник игровых платформ | `id` | на него ссылается `games.platform_id` | только `SELECT` |
| `games` | будущие личные записи игр | `id` | `platform_id -> platforms.id`, `owner_id -> auth.users.id` | закрыта до ЛР №6 |

В `platforms` хранятся стабильный `id` и отображаемое `name`. В локальной игре сохраняется `platform` с id платформы, а пользователю показывается `name`.

## Что добавлено

- `supabase/migrations/202611300001_initial_schema.sql` — таблицы, PK, FK, CHECK, RLS, права и политика чтения;
- `supabase/seed.sql` — воспроизводимое заполнение платформ;
- `frontend/src/lib/supabase.ts` — единый Supabase-клиент;
- `frontend/src/services/platforms.ts` — запрос `platforms`, проверка ответа и структуры;
- `frontend/src/hooks/usePlatforms.ts` — loading/error/success, повторный запрос и отмена устаревшего запроса;
- `frontend/.env.example` — имена переменных окружения без секретных значений;
- форма создания и редактирования использует `id` из Supabase, но показывает `name`;
- добавлена кнопка «Обновить справочник».

Старый `frontend/public/data/platforms.json` удалён и больше не используется как fallback.

## Настройка Supabase

1. Создать учебный проект Supabase.
2. В SQL Editor выполнить файл:

```text
supabase/migrations/202611300001_initial_schema.sql
```

3. Затем выполнить:

```text
supabase/seed.sql
```

4. В `frontend` создать `.env.local` по образцу `.env.example`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
```

Используется только publishable key. Secret key, `service_role` и пароль базы во frontend и Git не помещаются.

## Запуск

Рекомендуемая версия Node.js указана в `.node-version`.

```bash
cd frontend
npm ci
npm run dev
```

## Проверка сборки

```bash
npm run build
npm run preview
```

## Что показать на защите

1. SQL-миграцию: `platforms`, `games`, PK, FK, CHECK и RLS.
2. `seed.sql` и строки таблицы `platforms` в Supabase.
3. `frontend/.env.example` без настоящих ключей.
4. `src/lib/supabase.ts` — один клиент на приложение.
5. `src/services/platforms.ts` — `.from('platforms').select('id, name').order('name')`.
6. В DevTools -> Network запрос к домену Supabase.
7. В форме `option value` хранит `id`, а текстом отображается `name`.
8. Изменить `name` в SQL Editor, нажать «Обновить справочник» и увидеть новое имя без изменения id.
9. Показать error, empty и повторный запрос без потери введённых полей.
10. Объяснить, что таблица `games` закрыта до ЛР №6, а CRUD игр пока остаётся локальным.
