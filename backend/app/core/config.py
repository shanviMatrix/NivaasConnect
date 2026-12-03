from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict
from psycopg.conninfo import make_conninfo


class Settings(BaseSettings):
    app_name: str = "NivaasConnect API"
    app_env: str = "development"
    api_v1_prefix: str = "/api/v1"

    db_host: str = "localhost"
    db_port: int = 5432
    db_name: str = "nivaasconnect_db"
    db_user: str = "nivaasconnect_user"
    db_password: str = ""

    jwt_secret: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 30

    # The access token is sent to browsers as an httpOnly cookie, so page
    # JavaScript can never read it. Set auth_cookie_secure=true when the API
    # is served over HTTPS (production). samesite="none" requires secure=true.
    auth_cookie_name: str = "nivaas_access_token"
    auth_cookie_secure: bool = False
    auth_cookie_samesite: Literal["lax", "strict", "none"] = "lax"

    cors_origins: list[str] = ["http://localhost:5173"]

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        env_prefix="NIVAAS_",
        extra="ignore",
    )

    @property
    def database_conninfo(self) -> str:
        return make_conninfo(
            host=self.db_host,
            port=self.db_port,
            dbname=self.db_name,
            user=self.db_user,
            password=self.db_password,
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
