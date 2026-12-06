"""Validated, non-secret application configuration."""

import os
from urllib.parse import urlsplit


DEFAULT_FRONTEND_ORIGINS = (
    "http://localhost:3000",
    "http://localhost:3002",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3002",
    "https://math-x-iota.vercel.app",
)


def _normalize_origin(value: str) -> str:
    candidate = value.strip().rstrip("/")
    parsed = urlsplit(candidate)
    if (
        parsed.scheme not in {"http", "https"}
        or not parsed.hostname
        or parsed.username is not None
        or parsed.password is not None
        or parsed.path
        or parsed.query
        or parsed.fragment
    ):
        raise ValueError(f"Invalid frontend origin in FRONTEND_ORIGINS: {value!r}")
    try:
        port = parsed.port
    except ValueError as error:
        raise ValueError(f"Invalid frontend origin in FRONTEND_ORIGINS: {value!r}") from error
    host = parsed.hostname.lower()
    if ":" in host:
        host = f"[{host}]"
    default_port = (parsed.scheme == "http" and port == 80) or (parsed.scheme == "https" and port == 443)
    return f"{parsed.scheme}://{host}{f':{port}' if port and not default_port else ''}"


def get_frontend_origins() -> list[str]:
    configured = [
        part for part in os.getenv("FRONTEND_ORIGINS", "").split(",") if part.strip()
    ]
    single = os.getenv("FRONTEND_ORIGIN", "").strip()
    environment = os.getenv("MATHX_ENVIRONMENT", "development").strip().lower()
    defaults = ("https://math-x-iota.vercel.app",) if environment == "production" else DEFAULT_FRONTEND_ORIGINS
    values = [*defaults, *configured]
    if single:
        values.append(single)
    return list(dict.fromkeys(_normalize_origin(value) for value in values))
