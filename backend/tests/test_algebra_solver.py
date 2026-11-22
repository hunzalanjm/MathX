import pytest

from app.services.algebra_solver import solve_algebra
from app.services.math_engine import MathInputError


def test_linear_equation_has_supported_steps_and_verification():
    result = solve_algebra("linear", None, "2x + 5 = 15")
    assert result["exact"] == "x = 5"
    assert [step["label"] for step in result["steps"]] == ["Start", "Collect terms", "Isolate the variable"]
    assert result["verification"]["checked"] is True
    assert result["steps_available"] is True


def test_quadratic_returns_two_exact_roots_with_verification():
    result = solve_algebra("quadratic", None, "x^2 - 5x + 6 = 0")
    assert {root["exact"] for root in result["roots"]} == {"2", "3"}
    assert all(root["verified"] for root in result["roots"])
    assert result["steps_available"] is False


def test_quadratic_supports_complex_and_multiple_roots():
    complex_result = solve_algebra("quadratic", None, "x^2 + 1 = 0")
    assert {root["exact"] for root in complex_result["roots"]} == {"-I", "I"}
    repeated = solve_algebra("quadratic", None, "x^2 - 2x + 1 = 0")
    assert repeated["roots"][0]["multiplicity"] == 2


def test_polynomial_supports_cubic_roots():
    result = solve_algebra("polynomial", None, "x^3 - 8 = 0")
    assert len(result["roots"]) == 3
    assert all(root["verified"] for root in result["roots"])


@pytest.mark.parametrize(("operation", "expression", "expected"), [
    ("simplify", "2x + 3x", "5*x"),
    ("factorize", "x^2 - 5x + 6", "(x - 3)*(x - 2)"),
    ("expand", "(x + 2)^2", "x**2 + 4*x + 4"),
])
def test_algebra_operations_are_symbolically_verified(operation, expression, expected):
    result = solve_algebra("algebra", operation, expression)
    assert result["exact"] == expected
    assert result["verification"]["status"] == "passed"


def test_general_solve_handles_identity_and_contradiction():
    assert solve_algebra("algebra", "solve", "x = x")["status"] == "infinite_solutions"
    assert solve_algebra("algebra", "solve", "1 = 2")["status"] == "no_solution"


@pytest.mark.parametrize(("mode", "operation", "expression"), [
    ("linear", None, "x^2 + 1 = 0"),
    ("quadratic", None, "x + 1 = 0"),
    ("polynomial", None, "x^2 + 1 = 0"),
    ("algebra", "simplify", "__import__('os')"),
    ("algebra", "factorize", "x=2"),
    ("algebra", "solve", "x+y=2"),
])
def test_invalid_or_unsupported_solver_input_is_rejected(mode, operation, expression):
    with pytest.raises(MathInputError):
        solve_algebra(mode, operation, expression)
