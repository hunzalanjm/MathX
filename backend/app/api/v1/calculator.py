"""Safe calculator API routes."""

from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.math_engine import MathInputError, evaluate_calculation

router = APIRouter(prefix="/api/v1/calculator", tags=["calculator"])


class CalculationRequest(BaseModel):
    expression: str = Field(min_length=1, max_length=300)
    angle_mode: Literal["radians", "degrees"] = "radians"


@router.post("/evaluate")
def evaluate(request: CalculationRequest) -> dict[str, object]:
    try:
        return evaluate_calculation(request.expression, request.angle_mode)
    except MathInputError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
    except Exception as error:
        raise HTTPException(status_code=500, detail="The calculation could not be completed.") from error
