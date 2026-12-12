"""
Заглушка API для будущего движка.
Можно расширять под реальную логику матчей, трансферов и т.д.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI(title="Favourite API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class Player(BaseModel):
    id: int
    name: str
    position: str
    age: int
    rating: int
    form: int


class Club(BaseModel):
    name: str
    balance: int
    division: str
    season: int


@app.get("/")
def root():
    return {"app": "Favourite", "status": "ok"}


@app.get("/club")
def get_club() -> Club:
    return Club(
        name="Favourite FC",
        balance=12_450_000,
        division="Дивизион 1",
        season=1
    )


@app.get("/squad", response_model=List[Player])
def get_squad():
    return [
        Player(id=1, name="Алексей Воронов", position="GK", age=28, rating=78, form=7),
        Player(id=2, name="Игорь Соколов", position="CB", age=31, rating=75, form=6),
        Player(id=3, name="Роман Фёдоров", position="ST", age=29, rating=79, form=8),
    ]


@app.get("/health")
def health():
    return {"status": "healthy"}


# Запуск: uvicorn backend.api:app --reload --port 8000