# Деплой на VERF — важно про структуру

## Главная ошибка → 404

В GitHub файлы должны лежать **в корне репозитория**, так:

```
favourite-fc/          ← репозиторий
  main.py              ← СРАЗУ здесь, не внутри папки
  requirements.txt
  Dockerfile
  backend/
  webapp/
  ...
```

НЕ так:

```
favourite-fc/
  favourite_manager/   ← лишняя папка = 404
    main.py
```

## Как залить правильно

### Способ A — через сайт GitHub
1. New repository → `favourite-fc`
2. **Add file → Upload files**
3. Открой архив на компьютере, зайди **внутрь** папки и загрузи **все файлы и папки** (main.py, backend, webapp…)
4. Commit

### Способ B — ZIP в VERF
В кабинете VERF есть вкладка **ZIP-архив** — загрузи `verf_upload.zip` (файлы уже в корне).

## После деплоя

1. Открой URL проекта
2. Проверка: `https://твой-url/health` → должно быть `{"status":"ok"}`
3. Если `/health` работает, а `/` нет — напиши
4. Если и `/health` 404 — приложение не запустилось: смотри **логи** в кабинете VERF

## Переменные окружения

```
SECRET_KEY=случайная_строка_32_символа_минимум
ADMIN_EMAIL=admin@mail.ru
ADMIN_PASSWORD=пароль
WEBAPP_URL=https://твой-поддомен.verfdeploy.ru
ALLOWED_ORIGINS=https://твой-поддомен.verfdeploy.ru
```

## Поддержка VERF
https://t.me/houetoon — можно спросить, видит ли платформа main.py
