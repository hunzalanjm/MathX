"""Bounded numeric plotting and analysis API routes."""

import math
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.math_engine import generate_graphs

router = APIRouter(prefix="/api/v1/graphing", tags=["graphing"])


class GraphEquation(BaseModel):
    id: str = Field(min_length=1, max_length=40)
    expression: str = Field(min_length=1, max_length=300)
    color: str = Field(pattern=r"^#[0-9a-fA-F]{6}$")


class GraphRequest(BaseModel):
    equations: list[GraphEquation] = Field(min_length=1, max_length=8)
    x_min: float = Field(default=-10, ge=-1000, le=1000)
    x_max: float = Field(default=10, ge=-1000, le=1000)
    y_min: float = Field(default=-10, ge=-1000, le=1000)
    y_max: float = Field(default=10, ge=-1000, le=1000)
    sample_count: int = Field(default=241, ge=21, le=401)
    surface_count: int = Field(default=51, ge=21, le=61)
    angle_mode: Literal["radians", "degrees"] = "radians"
    parameters: dict[str, float] = Field(default_factory=dict)


@router.post("/plot")
def plot(request: GraphRequest) -> dict[str, object]:
    if not (request.x_min < request.x_max and request.y_min < request.y_max):
        raise HTTPException(status_code=422, detail="Each minimum must be smaller than its maximum.")
    if request.x_max - request.x_min > 500 or request.y_max - request.y_min > 500:
        raise HTTPException(status_code=422, detail="Each graph range may span at most 500 units.")
    if len(request.parameters) > 8:
        raise HTTPException(status_code=422, detail="At most 8 parameter values can be supplied.")
    for name, value in request.parameters.items():
        if name not in {"a", "b", "c", "k", "m", "n", "p", "q"} or not math.isfinite(value) or abs(value) > 1000:
            raise HTTPException(status_code=422, detail="Graph parameters must use supported names and finite values from -1000 to 1000.")

    payload = request.model_dump()
    payload["equations"] = [equation.model_dump() for equation in request.equations]
    try:
        return generate_graphs(payload)
    except Exception as error:
        raise HTTPException(status_code=500, detail="Graph data could not be generated.") from error
