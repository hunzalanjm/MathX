"""Restricted symbolic algebra API routes."""

from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.algebra_solver import solve_algebra
from app.services.math_engine import MathInputError

router = APIRouter(prefix="/api/v1/solver", tags=["solver"])


class SolverRequest(BaseModel):
    mode: Literal["linear", "quadratic", "polynomial", "algebra"]
    operation: Literal["simplify", "factorize", "expand", "solve"] | None = None
    expression: str = Field(min_length=1, max_length=300)


@router.post("/solve")
def solve(request: SolverRequest) -> dict[str, object]:
    try:
        return solve_algebra(request.mode, request.operation, request.expression)
    except MathInputError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
    except Exception as error:
        raise HTTPException(status_code=500, detail="The algebra operation could not be completed.") from error
