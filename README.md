# Favourite — Football Manager (Telegram Mini App)

Оригинальный футбольный менеджер для Telegram.  
Чёрно-золотой дизайн, левое меню + верхняя панель.

**Платформа:** Bothost  
**Язык:** Python 3.10+  
**Стек:** FastAPI + Uvicorn + Aiogram 3

## Важно для Bothost

Точка входа: **`main.py`** (в корне проекта)

Сервер обязательно слушает:
- `host="0.0.0.0"`
- порт из переменной окружения `PORT` (по умолчанию 8000)

Если получите **502 Bad Gateway** — проверьте:
1. В панели Bothost указан тот же порт, что и в коде (обычно 8000)
2. Включён домен / поддомен
3. Точка входа = `main.py`

## Структура

```
favourite_manager/
├── main.py                 ← ТОЧКА ВХОДА (веб-сервер + бот)
├── requirements.txt
├── .env.example
├── README.md
├── bot/
│   ├── config.py
│   ├── main.py
│   └── handlers/
│       └── start.py
├── webapp/
│   ├── index.html
│   ├── css/style.css
│   ├── js/app.js
│   └── assets/
└── backend/
    └── api.py
```

## Переменные окружения (в панели Bothost)

| Переменная    | Описание                          | Пример                      |
|---------------|-----------------------------------|-----------------------------|
| BOT_TOKEN     | Токен бота от @BotFather          | 123456:ABC-DEF...           |
| WEBAPP_URL    | Полный URL вашего домена Bothost  | https://mybot.bothost.ru    |
| PORT          | Порт (обычно ставит Bothost)      | 8000                        |
| ADMIN_IDS     | ID админов через запятую (опц.)   | 123456789                   |

## Как задеплоить на Bothost

1. Загрузи ZIP или подключи Git
2. В настройках бота:
   - **Главный файл (точка входа):** `main.py`
   - **Порт:** `8000`
   - Включи «Использовать домен»
3. Добавь переменные окружения: `BOT_TOKEN` и `WEBAPP_URL`
4. В @BotFather → Bot Settings → Menu Button / Web App укажи тот же URL
5. Перезапусти бота

После запуска по адресу `https://твой-поддомен.bothost.ru` должна открыться страница Favourite.

## Локальный запуск

```bash
pip install -r requirements.txt
export BOT_TOKEN=...
export WEBAPP_URL=http://localhost:8000
python main.py
```

Открой http://localhost:8000

## Разделы приложения

- Главная
- Состав
- Матчи
- Турнирная таблица
- Трансферы
- Финансы
- Стадион
- Настройки

Все данные сейчас демо. Движок можно развивать дальше.
