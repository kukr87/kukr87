"""
Точка входа для Bothost.
Запускает веб-сервер (FastAPI + статика webapp) на 0.0.0.0 и порту из PORT.
Бот Telegram запускается в фоне (polling).
"""

import os
import asyncio
import logging
from pathlib import Path

import uvicorn
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.middleware.cors import CORSMiddleware

# ---------- FastAPI app ----------
app = FastAPI(title="Favourite", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Путь к папке webapp
BASE_DIR = Path(__file__).resolve().parent
WEBAPP_DIR = BASE_DIR / "webapp"
INDEX_FILE = WEBAPP_DIR / "index.html"


# ---------- API ----------
@app.get("/health")
async def health():
    return {"status": "ok", "app": "Favourite"}


@app.get("/api/club")
async def api_club():
    return {
        "name": "Favourite FC",
        "balance": 12_450_000,
        "division": "Дивизион 1",
        "season": 1,
    }


@app.get("/api/squad")
async def api_squad():
    return [
        {"id": 1, "name": "Алексей Воронов", "position": "GK", "age": 28, "rating": 78, "form": 7},
        {"id": 2, "name": "Игорь Соколов", "position": "CB", "age": 31, "rating": 75, "form": 6},
        {"id": 3, "name": "Роман Фёдоров", "position": "ST", "age": 29, "rating": 79, "form": 8},
    ]


# ---------- Статика и главная страница ----------
# Сначала монтируем статику
if (WEBAPP_DIR / "css").exists():
    app.mount("/css", StaticFiles(directory=WEBAPP_DIR / "css"), name="css")
if (WEBAPP_DIR / "js").exists():
    app.mount("/js", StaticFiles(directory=WEBAPP_DIR / "js"), name="js")
if (WEBAPP_DIR / "assets").exists():
    app.mount("/assets", StaticFiles(directory=WEBAPP_DIR / "assets"), name="assets")


@app.get("/")
async def root():
    """Главная страница Mini App"""
    if INDEX_FILE.exists():
        return FileResponse(INDEX_FILE)
    return HTMLResponse("<h1>Favourite</h1><p>index.html не найден</p>", status_code=500)


# Catch-all: любые неизвестные пути тоже отдают index.html
# (удобно если Telegram открывает с хэшем или лишним путём)
@app.get("/{full_path:path}")
async def catch_all(full_path: str):
    # Не перехватываем API и статику
    if full_path.startswith(("api/", "css/", "js/", "assets/", "health")):
        return HTMLResponse("Not Found", status_code=404)

    if INDEX_FILE.exists():
        return FileResponse(INDEX_FILE)
    return HTMLResponse("Not Found", status_code=404)


# ---------- Telegram-бот в фоне ----------
async def start_bot():
    token = os.getenv("BOT_TOKEN")
    if not token:
        logging.warning("BOT_TOKEN не задан — бот не запускается")
        return

    try:
        from aiogram import Bot, Dispatcher
        from aiogram.client.default import DefaultBotProperties
        from aiogram.enums import ParseMode
        from bot.handlers import start_router

        bot = Bot(
            token=token,
            default=DefaultBotProperties(parse_mode=ParseMode.HTML)
        )
        dp = Dispatcher()
        dp.include_router(start_router)

        logging.info("Telegram-бот запущен (polling)")
        await dp.start_polling(bot)
    except Exception as e:
        logging.error(f"Ошибка запуска бота: {e}")


@app.on_event("startup")
async def on_startup():
    asyncio.create_task(start_bot())


# ---------- Запуск сервера ----------
if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)

    port = int(os.getenv("PORT", 8000))

    # Обязательно host="0.0.0.0"
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        log_level="info",
    )