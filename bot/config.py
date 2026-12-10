from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    bot_token: str
    webapp_url: str = "https://example.com"
    admin_ids: List[int] = []

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()