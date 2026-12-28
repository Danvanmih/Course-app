# API SuperGameShop

Базовый адрес локально: `http://localhost:3000`. Успешный ответ сводки приходит в поле `data`, ошибка любого маршрута - в поле `error`:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Текст ошибки" } }
```

| Код | `error.code` | Когда |
|---|---|---|
| 400 | `VALIDATION_ERROR` | битый JSON или неверные поля |
| 404 | `NOT_FOUND` | неизвестный маршрут или вид сводки |
| 413 | `PAYLOAD_TOO_LARGE` | тело больше 100 КБ |
| 500 | `INTERNAL_ERROR` | непредвиденная ошибка |

## GET /api/health

Ответ 200: `{ "status": "ok" }`.

## POST /api/summary/games

Временный маршрут ЛР 8: считает показатели по присланным данным, ничего не сохраняет и не обращается к базе. В ЛР 9 его заменит серверная сводка по данным Supabase.

Тело, не больше 500 записей:

```json
{
  "items": [
    { "status": "available", "releaseDate": "2024-05-05" },
    { "status": "preorder", "releaseDate": "2020-01-01" }
  ]
}
```

- `status`: `available`, `preorder` или `out_of_stock`;
- `releaseDate`: существующая дата `YYYY-MM-DD`.

Ответ 200:

```json
{ "data": { "total": 2, "availableShare": 50, "overduePreorders": 1 } }
```

- `total` - всего игр;
- `availableShare` - доля игр в наличии, в процентах, до одного знака;
- `overduePreorders` - предзаказы, дата выхода которых уже прошла. Сегодняшняя дата (UTC) не считается прошедшей.

## Проверка вручную

```bash
curl -i http://localhost:3000/api/health
curl -i -X POST http://localhost:3000/api/summary/games -H "Content-Type: application/json" -d "{\"items\":[]}"
curl -i -X POST http://localhost:3000/api/summary/games -H "Content-Type: application/json" -d "{oops"
curl -i -X POST http://localhost:3000/api/summary/books -H "Content-Type: application/json" -d "{\"items\":[]}"
```

Ожидаемые коды: 200, 200, 400, 404.
