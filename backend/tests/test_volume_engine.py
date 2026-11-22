import math

import pytest

from app.services.volume_engine import VolumeInputError, calculate_volume


@pytest.mark.parametrize(("solid", "kwargs", "expected"), [
    ("sphere", {"radius_value": 2}, "32*pi/3"),
    ("cone", {"radius_value": 3, "height_value": 4}, "12*pi"),
    ("ice_cream_cone", {"radius_value": 2, "height_value": 4, "cap_height_value": 2}, "32*pi/3"),
])
@pytest.mark.parametrize("method", ["cartesian", "spherical"])
def test_supported_solids_are_integrated_and_checked(solid, kwargs, expected, method):
    result = calculate_volume(solid, method, **kwargs)
    assert result["exact"] == expected
    assert result["verification"]["checked"] is True
    assert result["verification"]["status"] == "passed"
    assert result["coordinate_comparison"]["checked"] is True
    assert result["coordinate_comparison"]["matches"] is True
    assert result["coordinate_comparison"]["cartesian_exact"] == expected
    assert result["coordinate_comparison"]["spherical_exact"] == expected
    assert "Generated automatically" in result["bounds_source"]
    assert result["integration_order"]
    assert result["visualization"]["surfaces"]
    assert math.isfinite(float(result["approximate"]))


def test_ice_cream_cap_uses_matching_cone_base_radius():
    result = calculate_volume("ice_cream_cone", "spherical", 2, 4, 2)
    assert result["dimensions"]["spherical_radius"] == 2
    assert any("spherical coordinates centered" in bound for bound in result["bounds"])


@pytest.mark.parametrize(("solid", "method", "radius", "height", "cap_height"), [
    ("sphere", "cartesian", 0, None, None),
    ("sphere", "cartesian", 2, 3, None),
    ("cone", "cartesian", 2, None, None),
    ("cone", "cartesian", 2, 3, 1),
    ("ice_cream_cone", "spherical", 2, 3, None),
    ("ice_cream_cone", "spherical", 2, 3, -1),
])
def test_invalid_dimensions_and_geometry_are_rejected(solid, method, radius, height, cap_height):
    with pytest.raises(VolumeInputError):
        calculate_volume(solid, method, radius, height, cap_height)
