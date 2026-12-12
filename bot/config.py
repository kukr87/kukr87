import os
from typing import List


class Settings:
    bot_token: str = os.getenv("BOT_TOKEN", "")
    webapp_url: str = os.getenv("WEBAPP_URL", "https://example.bothost.ru")
    admin_ids: List[int] = []

    def __init__(self):
        raw = os.getenv("ADMIN_IDS", "")
        if raw:
            try:
                self.admin_ids = [int(x.strip()) for x in raw.split(",") if x.strip()]
            except ValueError:
                self.admin_ids = []


settings = Settings()