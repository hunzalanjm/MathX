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


@pytest.mark.parametrize("variable", ["x", "X", "y", "Y", "z", "Z"])
def test_solver_preserves_upper_and_lowercase_variable_identity(variable):
    result = solve_algebra("algebra", "solve", f"{variable} + 1 = 3")
    assert result["exact"] == f"{variable} = 2"
    assert result["variables"] == [variable]
    assert result["verification"]["status"] == "passed"


def test_two_variable_linear_system_has_verified_exact_solution():
    result = solve_algebra("algebra", "solve", "2x + 3y = 12\nx + y = 5")
    assert result["status"] == "solved"
    assert result["exact"] == "x = 3, y = 2"
    assert result["variables"] == ["x", "y"]
    assert result["verification"]["status"] == "passed"


def test_three_variable_linear_system_has_verified_exact_solution():
    result = solve_algebra("algebra", "solve", "x + y + z = 10;2x - y + z = 5;x + 2y - z = 3")
    assert result["status"] == "solved"
    assert result["exact"] == "x = 11/7, y = 23/7, z = 36/7"
    assert result["verification"]["status"] == "passed"


def test_underdetermined_and_inconsistent_systems_are_distinguished():
    underdetermined = solve_algebra("algebra", "solve", "x + y = 5")
    inconsistent = solve_algebra("algebra", "solve", "x + y = 1\nx + y = 2")
    assert underdetermined["status"] == "infinite_solutions"
    assert underdetermined["verification"]["status"] == "passed"
    assert inconsistent["status"] == "no_solution"


def test_nonlinear_multivariable_system_can_return_a_verified_parametric_family():
    result = solve_algebra("algebra", "solve", "x^2 + y^2 = 1")
    assert result["status"] == "infinite_solutions"
    assert result["verification"]["status"] == "passed"


@pytest.mark.parametrize(("operation", "expression", "expected"), [
    ("simplify", "2x + 3y + x - y", "3*x + 2*y"),
    ("factorize", "x^2 + 2*x*y + y^2", "(x + y)**2"),
    ("expand", "(x + y)^2", "x**2 + 2*x*y + y**2"),
])
def test_algebra_expression_operations_support_multiple_variables(operation, expression, expected):
    result = solve_algebra("algebra", operation, expression)
    assert result["exact"] == expected
    assert result["verification"]["status"] == "passed"


@pytest.mark.parametrize(("mode", "operation", "expression"), [
    ("linear", None, "x^2 + 1 = 0"),
    ("quadratic", None, "x + 1 = 0"),
    ("polynomial", None, "x^2 + 1 = 0"),
    ("algebra", "simplify", "__import__('os')"),
    ("algebra", "factorize", "x=2"),
])
def test_invalid_or_unsupported_solver_input_is_rejected(mode, operation, expression):
    with pytest.raises(MathInputError):
        solve_algebra(mode, operation, expression)


def test_solver_rejects_unresolved_nonlinear_system(monkeypatch):
    import app.services.algebra_solver as algebra_solver

    monkeypatch.setattr(algebra_solver.sp, "solve", lambda *args, **kwargs: [])
    with pytest.raises(MathInputError, match="could not establish"):
        solve_algebra("algebra", "solve", "sin(x) + y = 1")
