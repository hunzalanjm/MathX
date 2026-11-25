"""MathX FastAPI application entry point."""

import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.calculator import router as calculator_router
from app.api.v1.graphing import router as graphing_router
from app.api.v1.solver import router as solver_router
from app.api.v1.volume_lab import router as volume_lab_router

app = FastAPI(title="MathX API", version="0.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3002",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3002",
        "https://math-x-iota.vercel.app",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(calculator_router)
app.include_router(graphing_router)
app.include_router(solver_router)
app.include_router(volume_lab_router)


@app.get("/health", tags=["health"])
def health() -> dict[str, str]:
    return {"status": "ok"}
