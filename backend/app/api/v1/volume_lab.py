"""Triple-integral volume API routes."""

from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.volume_engine import VolumeInputError, calculate_volume

router = APIRouter(prefix="/api/v1/volume-lab", tags=["volume-lab"])


class VolumeRequest(BaseModel):
    solid: Literal["sphere", "cone", "ice_cream_cone"]
    method: Literal["cartesian", "spherical"] = "spherical"
    radius: float = Field(gt=0, le=1000, allow_inf_nan=False)
    height: float | None = Field(default=None, gt=0, le=1000, allow_inf_nan=False)
    cap_height: float | None = Field(default=None, gt=0, le=1000, allow_inf_nan=False)


@router.post("/calculate")
def volume(request: VolumeRequest) -> dict[str, object]:
    try:
        return calculate_volume(request.solid, request.method, request.radius, request.height, request.cap_height)
    except VolumeInputError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
    except Exception as error:
        raise HTTPException(status_code=500, detail="The volume integral could not be completed.") from error
