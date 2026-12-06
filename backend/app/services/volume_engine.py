"""Triple-integral calculations for supported solids in MathX Volume Lab."""

from __future__ import annotations

import math
from typing import Any, Literal

import numpy as np
import sympy as sp

VolumeSolid = Literal["sphere", "cone", "ice_cream_cone"]
CoordinateMethod = Literal["cartesian", "spherical"]
MAX_DIMENSION = 1000.0


class VolumeInputError(ValueError):
    """A solid or one of its dimensions is invalid or unsupported."""


def _positive(value: float | None, label: str, required: bool = True) -> sp.Rational | None:
    if value is None:
        if required:
            raise VolumeInputError(f"Enter a positive {label}.")
        return None
    number = float(value)
    if not math.isfinite(number) or number <= 0 or number > MAX_DIMENSION:
        raise VolumeInputError(f"{label.title()} must be greater than 0 and at most {MAX_DIMENSION:g}.")
    return sp.Rational(str(value))


def _integrate_cartesian(solid: VolumeSolid, radius: sp.Expr, height: sp.Expr | None, cap_height: sp.Expr | None) -> tuple[sp.Expr, list[str], list[str]]:
    z = sp.Symbol("z", real=True)
    r, h, t = radius, height, cap_height
    if solid == "sphere":
        cross_section = sp.pi * (r**2 - z**2)
        value = sp.integrate(cross_section, (z, -r, r))
        bounds = ["-R ≤ z ≤ R", "-√(R² − z²) ≤ y ≤ √(R² − z²)", "-√(R² − z² − y²) ≤ x ≤ √(R² − z² − y²)"]
        steps = ["At each z, the cross-section is a disk of radius √(R² − z²).", "Integrating 1 over that disk gives area π(R² − z²).", "Integrate π(R² − z²) from z = −R to z = R."]
        return sp.simplify(value), bounds, steps

    assert h is not None
    if solid == "cone":
        cross_section = sp.pi * (r * z / h) ** 2
        value = sp.integrate(cross_section, (z, 0, h))
        bounds = ["0 ≤ z ≤ h", "−rz/h ≤ y ≤ rz/h", "−√((rz/h)² − y²) ≤ x ≤ √((rz/h)² − y²)"]
        steps = ["At height z, the cone's circular cross-section has radius rz/h.", "Integrating 1 over that disk gives area π(rz/h)².", "Integrate π(rz/h)² from z = 0 to z = h."]
        return sp.simplify(value), bounds, steps

    assert t is not None
    cap_radius = (r**2 + t**2) / (2 * t)
    cap_center = h + t - cap_radius
    cone_area = sp.pi * (r * z / h) ** 2
    cap_area = sp.pi * (cap_radius**2 - (z - cap_center) ** 2)
    value = sp.integrate(cone_area, (z, 0, h)) + sp.integrate(cap_area, (z, h, h + t))
    bounds = [
        "Cone: 0 ≤ z ≤ h; −rz/h ≤ y ≤ rz/h; −√((rz/h)² − y²) ≤ x ≤ √((rz/h)² − y²)",
        "Cap: h ≤ z ≤ h+t; −√(R² − (z−c)²) ≤ y ≤ √(R² − (z−c)²); −√(R² − (z−c)² − y²) ≤ x ≤ √(R² − (z−c)² − y²)",
        "R = (r²+t²)/(2t), c = h+t−R, so the cap base radius is r.",
    ]
    steps = ["Integrate the cone's circular slices from z = 0 to z = h.", "Integrate the spherical-cap slices from z = h to z = h+t.", "Add the two component integrals; the shared circular face has zero volume."]
    return sp.simplify(value), bounds, steps


def _integrate_spherical(solid: VolumeSolid, radius: sp.Expr, height: sp.Expr | None, cap_height: sp.Expr | None) -> tuple[sp.Expr, list[str], list[str]]:
    rho, phi, theta = sp.symbols("rho phi theta", positive=True)
    jacobian = rho**2 * sp.sin(phi)
    if solid == "sphere":
        value = sp.integrate(jacobian, (rho, 0, radius), (phi, 0, sp.pi), (theta, 0, 2 * sp.pi))
        bounds = ["0 ≤ ρ ≤ R", "0 ≤ φ ≤ π", "0 ≤ θ ≤ 2π"]
        steps = ["Use x = ρ sinφ cosθ, y = ρ sinφ sinθ, z = ρ cosφ.", "The spherical Jacobian is ρ² sinφ.", "Integrate ρ² sinφ over the full sphere bounds."]
        return sp.simplify(value), bounds, steps

    assert height is not None
    if solid == "cone":
        alpha = sp.atan(radius / height)
        plane_bound = height / sp.cos(phi)
        inner_plane = sp.integrate(jacobian, (rho, 0, plane_bound))
        value = sp.integrate(inner_plane, (phi, 0, alpha), (theta, 0, 2 * sp.pi))
        bounds = [f"0 ≤ θ ≤ 2π; 0 ≤ φ ≤ α; 0 ≤ ρ ≤ h/cosφ", "α = atan(r/h); dV = ρ² sinφ dρ dφ dθ"]
        steps = ["Use x = ρ sinφ cosθ, y = ρ sinφ sinθ, z = ρ cosφ.", "The cone occupies 0 ≤ φ ≤ α, where α = atan(r/h).", "Within this angular range, each ray ends at the base plane z = h, so ρ ≤ h/cosφ.", "Integrate ρ² sinφ with these bounds."]
        return sp.simplify(value), bounds, steps

    assert cap_height is not None
    cap_radius = (radius**2 + cap_height**2) / (2 * cap_height)
    phi_max = sp.acos((cap_radius - cap_height) / cap_radius)
    cap_value = sp.integrate(jacobian, (rho, 0, cap_radius), (phi, 0, phi_max), (theta, 0, 2 * sp.pi))
    cone_value, cone_bounds, cone_steps = _integrate_spherical("cone", radius, height, None)
    bounds = cone_bounds + [f"Cap (spherical coordinates centered at its sphere center): 0 ≤ ρ ≤ R, 0 ≤ φ ≤ acos((R−t)/R), 0 ≤ θ ≤ 2π", "R = (r²+t²)/(2t); cap base plane is z = h"]
    steps = cone_steps + ["For the scoop, shift the spherical origin to the cap's sphere center.", "Integrate ρ² sinφ from 0 to the cap angle acos((R−t)/R), then add the cone integral."]
    return sp.simplify(cone_value + cap_value), bounds, steps


def _surface_grid(solid: VolumeSolid, radius: float, height: float | None, cap_height: float | None) -> list[dict[str, Any]]:
    angles = np.linspace(0, 2 * math.pi, 41)
    if solid == "sphere":
        phis = np.linspace(0, math.pi, 31)
        theta, phi = np.meshgrid(angles, phis)
        return [{"name": "Sphere surface", "color": "#0577D1", "x": (radius * np.sin(phi) * np.cos(theta)).tolist(),
                 "y": (radius * np.sin(phi) * np.sin(theta)).tolist(), "z": (radius * np.cos(phi)).tolist()}]

    assert height is not None
    zs = np.linspace(0, height, 25)
    theta, z = np.meshgrid(angles, zs)
    radial = radius * z / height
    surfaces = [{"name": "Cone side", "color": "#0577D1", "x": (radial * np.cos(theta)).tolist(),
                 "y": (radial * np.sin(theta)).tolist(), "z": z.tolist()},
                {"name": "Cone base", "color": "#0465b5", "x": (np.linspace(0, radius, 16)[:, None] * np.cos(angles)[None, :]).tolist(),
                 "y": (np.linspace(0, radius, 16)[:, None] * np.sin(angles)[None, :]).tolist(), "z": np.zeros((16, len(angles))).tolist()}]
    if solid == "ice_cream_cone":
        assert cap_height is not None
        cap_radius = (radius**2 + cap_height**2) / (2 * cap_height)
        cap_center = height + cap_height - cap_radius
        max_phi = math.acos((cap_radius - cap_height) / cap_radius)
        phi = np.linspace(0, max_phi, 20)
        theta, phi_grid = np.meshgrid(angles, phi)
        surfaces.append({"name": "Spherical cap surface", "color": "#e88923", "x": (cap_radius * np.sin(phi_grid) * np.cos(theta)).tolist(),
                         "y": (cap_radius * np.sin(phi_grid) * np.sin(theta)).tolist(),
                         "z": (cap_center + cap_radius * np.cos(phi_grid)).tolist()})
    return surfaces


def calculate_volume(solid: VolumeSolid, method: CoordinateMethod, radius_value: float, height_value: float | None = None, cap_height_value: float | None = None) -> dict[str, Any]:
    radius = _positive(radius_value, "radius")
    height = _positive(height_value, "height", required=solid != "sphere")
    cap_height = _positive(cap_height_value, "scoop height", required=solid == "ice_cream_cone")
    assert radius is not None
    if solid == "sphere" and (height is not None or cap_height is not None):
        raise VolumeInputError("A sphere uses only the radius dimension.")
    if solid == "cone" and cap_height is not None:
        raise VolumeInputError("Scoop height is only used for an ice-cream cone.")

    try:
        if method == "cartesian":
            exact, bounds, integral_steps = _integrate_cartesian(solid, radius, height, cap_height)
            comparison_exact, _, _ = _integrate_spherical(solid, radius, height, cap_height)
        else:
            exact, bounds, integral_steps = _integrate_spherical(solid, radius, height, cap_height)
            comparison_exact, _, _ = _integrate_cartesian(solid, radius, height, cap_height)
    except (NotImplementedError, ValueError, TypeError, ArithmeticError) as error:
        raise VolumeInputError("The selected integral could not be evaluated for these dimensions.") from error
    exact = sp.simplify(exact)

    if solid == "sphere":
        formula = sp.Rational(4, 3) * sp.pi * radius**3
        formula_text = "4πR³/3"
    elif solid == "cone":
        assert height is not None
        formula = sp.pi * radius**2 * height / 3
        formula_text = "πr²h/3"
    else:
        assert height is not None and cap_height is not None
        cap_radius = (radius**2 + cap_height**2) / (2 * cap_height)
        formula = sp.pi * radius**2 * height / 3 + sp.pi * cap_height**2 * (3 * cap_radius - cap_height) / 3
        formula_text = "πr²h/3 + πt²(3R−t)/3, R=(r²+t²)/(2t)"
    verified = sp.simplify(exact - formula) == 0
    if not verified:
        raise VolumeInputError("The computed integral did not match the independent solid-volume formula.")
    comparison_exact = sp.simplify(comparison_exact)
    methods_match = sp.simplify(exact - comparison_exact) == 0
    if not methods_match:
        raise VolumeInputError("Cartesian and spherical integrations did not agree for this solid.")
    approximate = float(sp.N(exact, 16))
    if not math.isfinite(approximate):
        raise VolumeInputError("The volume is outside the supported numeric range.")

    dimensions: dict[str, float] = {"radius": float(radius)}
    if height is not None:
        dimensions["height"] = float(height)
    if cap_height is not None:
        dimensions["cap_height"] = float(cap_height)
        dimensions["spherical_radius"] = float((radius**2 + cap_height**2) / (2 * cap_height))
    if solid == "sphere":
        region = "x² + y² + z² ≤ R²"
    elif solid == "cone":
        region = "0 ≤ z ≤ h and x² + y² ≤ (rz/h)²"
    else:
        region = "Cone 0 ≤ z ≤ h, x²+y² ≤ (rz/h)²; plus cap h ≤ z ≤ h+t inside its sphere of radius R, with matching base radius r."

    return {
        "solid": solid,
        "method": method,
        "dimensions": dimensions,
        "region": region,
        "bounds": bounds,
        "bounds_source": "Generated automatically from the selected solid and dimensions.",
        "integration_order": "dx dy dz" if method == "cartesian" else "dρ dφ dθ",
        "volume_element": "dV = dx dy dz" if method == "cartesian" else "dV = ρ² sin(φ) dρ dφ dθ",
        "jacobian": "1" if method == "cartesian" else "ρ² sin(φ)",
        "integral_steps": integral_steps,
        "integral_latex": r"\iiint_{\text{region}} 1\,dV",
        "exact": sp.sstr(exact),
        "latex": sp.latex(exact),
        "approximate": f"{approximate:.14g}",
        "formula": formula_text,
        "verification": {"checked": True, "status": "passed", "method": "SymPy symbolically compared the evaluated integral with the independent geometric formula.", "formula_exact": sp.sstr(formula), "formula_latex": sp.latex(formula)},
        "coordinate_comparison": {
            "checked": True,
            "matches": methods_match,
            "cartesian_exact": sp.sstr(exact if method == "cartesian" else comparison_exact),
            "spherical_exact": sp.sstr(exact if method == "spherical" else comparison_exact),
            "cartesian_latex": sp.latex(exact if method == "cartesian" else comparison_exact),
            "spherical_latex": sp.latex(exact if method == "spherical" else comparison_exact),
            "approximate": f"{float(sp.N(comparison_exact, 16)):.14g}",
            "method": "Both coordinate-specific iterated integrals were evaluated by SymPy and compared symbolically.",
        },
        "visualization": {"surfaces": _surface_grid(solid, float(radius), float(height) if height is not None else None,
                                                        float(cap_height) if cap_height is not None else None), "is_surface_model": True},
    }
