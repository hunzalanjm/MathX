"""MathX FastAPI application entry point."""

import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1.calculator import router as calculator_router
from app.api.v1.graphing import router as graphing_router
from app.api.v1.solver import router as solver_router
from app.api.v1.volume_lab import router as volume_lab_router
from app.core.config import get_frontend_origins
from app.core.rate_limit import RequestRateLimiter

app = FastAPI(title="MathX API", version="0.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_frontend_origins(),
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

_rate_limiter = RequestRateLimiter(
    limit=int(os.getenv("API_RATE_LIMIT_PER_MINUTE", "120")),
    window_seconds=60,
)


@app.middleware("http")
async def rate_limit_requests(request, call_next):
    client_ip = request.client.host if request.client else "unknown"
    if not _rate_limiter.allow(client_ip):
        return JSONResponse(
            status_code=429,
            content={"detail": "Too many requests. Please wait and try again."},
            headers={"Retry-After": "60"},
        )
    return await call_next(request)

app.include_router(calculator_router)
app.include_router(graphing_router)
app.include_router(solver_router)
app.include_router(volume_lab_router)


@app.get("/health", tags=["health"])
def health() -> dict[str, str]:
    return {"status": "ok"}
