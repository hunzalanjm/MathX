import math

import pytest

from app.services.math_engine import (
    MathInputError,
    detect_graph_type,
    evaluate_calculation,
    generate_graphs,
    parse_expression,
)


def test_calculator_operator_precedence_and_implicit_multiplication():
    result = evaluate_calculation("2x + 3 * (4 - 1)")
    assert result["exact"] == "2*x + 9"
    assert evaluate_calculation("2 * (3 + 4)")["approximate"] == "14"


def test_calculator_scientific_functions_and_degrees():
    assert evaluate_calculation("factorial(5)")["approximate"] == "120"
    assert evaluate_calculation("ncr(5, 2)")["approximate"] == "10"
    assert evaluate_calculation("npr(5, 2)")["approximate"] == "20"
    assert math.isclose(float(evaluate_calculation("sin(90)", "degrees")["approximate"]), 1.0, abs_tol=1e-12)
    assert math.isclose(float(evaluate_calculation("asin(1)", "degrees")["approximate"]), 90.0, abs_tol=1e-12)
    assert math.isclose(float(evaluate_calculation("percent(50)", "radians")["approximate"]), 0.5, abs_tol=1e-12)


@pytest.mark.parametrize("expression", [
    "__import__('os').system('whoami')",
    "open('secret.txt')",
    "x.__class__",
    "2 ** 1001",
    "factorial(501)",
])
def test_parser_rejects_code_and_excessive_operations(expression):
    with pytest.raises(MathInputError):
        parse_expression(expression)


def test_undefined_calculation_is_rejected():
    with pytest.raises(MathInputError):
        evaluate_calculation("1 / 0")


@pytest.mark.parametrize(("expression", "expected"), [
    ("y = x^2", "function_2d"),
    ("x^2 + y^2 = 25", "implicit_2d"),
    ("z = x^2 + y^2", "surface_3d"),
    ("r = 2 * sin(3 * theta)", "polar"),
    ("x(t)=cos(t); y(t)=sin(t)", "parametric_2d"),
    ("x(t)=cos(t); y(t)=sin(t); z(t)=t", "parametric_3d"),
])
def test_graph_type_detection(expression, expected):
    assert detect_graph_type(expression).graph_type == expected


def test_function_graph_returns_samples_and_exact_roots():
    response = generate_graphs({
        "equations": [{"id": "q", "expression": "y=x^2-4", "color": "#0577D1"}],
        "x_min": -5, "x_max": 5, "y_min": -5, "y_max": 5,
        "sample_count": 101, "surface_count": 21, "parameters": {}, "angle_mode": "radians",
    })
    graph = response["graphs"][0]
    assert graph["graph_type"] == "function_2d"
    assert len(graph["x"]) == len(graph["y"]) == 101
    assert [root["exact"] for root in graph["analysis"]["roots"]] == ["-2", "2"]
    assert graph["analysis"]["y_intercept"]["exact"] == "-4"


def test_graph_parameter_controls_update_sample_values():
    response = generate_graphs({
        "equations": [{"id": "p", "expression": "y=a*x^2", "color": "#0577D1"}],
        "x_min": -1, "x_max": 1, "y_min": -1, "y_max": 2,
        "sample_count": 21, "surface_count": 21, "parameters": {"a": 2}, "angle_mode": "radians",
    })
    graph = response["graphs"][0]
    assert graph["parameters"] == ["a"]
    assert graph["y"][-1] == pytest.approx(2)


def test_implicit_and_surface_graph_data_are_bounded_grids():
    shared = {"x_min": -2, "x_max": 2, "y_min": -2, "y_max": 2,
              "sample_count": 21, "surface_count": 21, "parameters": {}, "angle_mode": "radians"}
    implicit = generate_graphs({**shared, "equations": [{"id": "c", "expression": "x^2+y^2=1", "color": "#0577D1"}]})["graphs"][0]
    surface = generate_graphs({**shared, "equations": [{"id": "s", "expression": "z=x^2+y^2", "color": "#0577D1"}]})["graphs"][0]
    assert len(implicit["z"]) == 21 and len(implicit["z"][0]) == 21
    assert len(surface["z"]) == 21 and len(surface["z"][0]) == 21
    assert surface["analysis"]["sampled_z_range"]["min"] == 0


def test_invalid_graph_is_reported_per_equation():
    response = generate_graphs({
        "equations": [{"id": "bad", "expression": "__import__('os')", "color": "#0577D1"}],
        "x_min": -10, "x_max": 10, "y_min": -10, "y_max": 10,
        "sample_count": 21, "surface_count": 21, "parameters": {}, "angle_mode": "radians",
    })
    assert response["graphs"][0]["error"]
