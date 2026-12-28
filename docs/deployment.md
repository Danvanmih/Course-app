# Публикация

Хостинг: Render. Backend - Web Service, frontend - Static Site, база и Auth - Supabase. Оба сервиса описаны в `render.yaml`. Перед началом проверьте условия бесплатного тарифа: Render может попросить подтвердить карту, а бесплатный Web Service засыпает без запросов, и первый запрос после паузы идёт дольше.

## Адреса

| Что | Адрес |
|---|---|
| Frontend | заполнить после публикации |
| API health | заполнить после публикации |

## 1. Supabase

Выполнить SQL-файлы по порядку из README (миграции ЛР 5-7 и seed). Демонстрационные игры и пользователей вручную не добавлять.

## 2. Сервисы

В Render: New -> Blueprint, выбрать этот репозиторий и ветку. Render прочитает `render.yaml` и спросит значения переменных.

| Сервис | Переменная | Значение |
|---|---|---|
| API | `SUPABASE_URL` | URL проекта |
| API | `SUPABASE_PUBLISHABLE_KEY` | publishable key |
| API | `FRONTEND_ORIGIN` | адрес frontend, например `https://super-game-shop.onrender.com` |
| Frontend | `VITE_SUPABASE_URL` | тот же URL проекта |
| Frontend | `VITE_SUPABASE_PUBLISHABLE_KEY` | тот же publishable key |
| Frontend | `VITE_API_BASE_URL` | адрес API без `/api` в конце |

`PORT` задаёт Render. В `FRONTEND_ORIGIN` не должно быть пути и слеша в конце: иначе сервер не запустится и напишет причину в журнал. Ключи `sb_secret_...` и `service_role` не нужны нигде.

Если имя сервиса занято, Render добавит к адресу суффикс. Тогда исправьте `FRONTEND_ORIGIN` и `VITE_API_BASE_URL` на настоящие адреса. Переменные `VITE_` попадают в код при сборке, поэтому после их изменения frontend нужно собрать заново.

Без Blueprint те же настройки вводятся вручную:

| | API (Web Service) | Frontend (Static Site) |
|---|---|---|
| Root Directory | `backend` | `frontend` |
| Build Command | `npm ci --include=dev && npm run build` | `npm ci --include=dev && npm run build` |
| Start / Publish | `npm start` | `dist` |
| Дополнительно | Health Check Path `/api/health` | Rewrite `/*` -> `/index.html` |

## 3. Supabase Auth

Authentication -> URL Configuration:

- Site URL: адрес frontend;
- Redirect URLs: `<адрес frontend>/**` и для разработки `http://localhost:5173/**`.

Подтверждение email ради проверки не отключать.

## 4. Проверка

Автоматическая, без входа:

```bash
node scripts/smoke.mjs https://адрес-frontend https://адрес-api
```

Вручную, в приватном окне и затем с телефона:

1. Открыть `<frontend>/games/new` напрямую: откроется страница входа, а не 404.
2. Зарегистрироваться, подтвердить email, войти.
3. Добавить игру: в Network есть `POST` на адрес API с кодом 201.
4. Обновить страницу карточки, изменить игру, применить два фильтра и сбросить их.
5. Открыть сводку: `GET /api/summary` с кодом 200, показатели совпадают со списком.
6. Войти вторым аккаунтом: игр первого нет.
7. Удалить игру, выйти, открыть личный адрес: снова нужен вход.

## Частые проблемы

| Признак | Что проверить |
|---|---|
| 502 у API | журнал Render: переменные, `npm start`, наличие `dist` |
| Ошибка CORS | `FRONTEND_ORIGIN` точно совпадает с адресом в браузере |
| 404 при обновлении страницы | правило Rewrite `/*` -> `/index.html` |
| Запросы идут на localhost | исправить `VITE_API_BASE_URL` и пересобрать frontend |
| Письмо ведёт на localhost | Site URL и Redirect URLs в Supabase |
| 401 при верном входе | оба сервиса используют один проект Supabase, время на устройстве верное |
