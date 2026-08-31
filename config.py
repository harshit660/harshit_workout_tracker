import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    harper_url: str = os.getenv("HARPER_URL", "http://127.0.0.1:9925")
    harper_username: str = os.getenv("HARPER_USERNAME", "HDB_ADMIN")
    harper_password: str = os.getenv("HARPER_PASSWORD", "")
    harper_schema: str = os.getenv("HARPER_SCHEMA", "fitness")
    harper_table: str = os.getenv("HARPER_TABLE", "workouts")
    app_port: int = int(os.getenv("PORT", "5000"))


settings = Settings()
