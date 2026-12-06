"""Safe algebra operations and bounded equation solving."""

from __future__ import annotations

from typing import Any, Literal

import sympy as sp

from app.services.math_engine import MathInputError, parse_expression

SolverMode = Literal["linear", "quadratic", "polynomial", "algebra"]
AlgebraOperation = Literal["simplify", "factorize", "expand", "solve"]
MAX_SOLVER_INPUT = 300
MAX_POLYNOMIAL_DEGREE = 8


def _format_number(value: sp.Expr) -> str | None:
    if value.free_symbols:
        return None
    try:
        number = complex(sp.N(value, 16))
    except (ArithmeticError, TypeError, ValueError, OverflowError):
        return None
    if abs(number.imag) < 1e-13:
        return f"{number.real:.14g}"
    sign = "+" if number.imag >= 0 else "-"
    return f"{number.real:.12g} {sign} {abs(number.imag):.12g}i"


def _split_equation(expression: str) -> tuple[sp.Expr, sp.Expr]:
    if expression.count("=") != 1:
        raise MathInputError("Enter one equation with exactly one equals sign.")
    left, right = (part.strip() for part in expression.split("=", 1))
    if not left or not right:
        raise MathInputError("Complete both sides of the equation.")
    return parse_expression(left), parse_expression(right)


def _split_system(expression: str) -> list[tuple[sp.Expr, sp.Expr]]:
    equations = [part.strip() for part in expression.replace("\r", "").replace("\n", ";").split(";") if part.strip()]
    if not equations:
        raise MathInputError("Enter at least one equation.")
    return [_split_equation(equation) for equation in equations]


def _solve_system(text: str, equations: list[tuple[sp.Expr, sp.Expr]]) -> dict[str, Any]:
    variables = sorted(set().union(*(left.free_symbols | right.free_symbols for left, right in equations)), key=lambda symbol: symbol.name)
    if not variables:
        if all(sp.simplify(left - right) == 0 for left, right in equations):
            status, exact, solutions = "infinite_solutions", "all values satisfy the system", [dict()]
        else:
            status, exact, solutions = "no_solution", "no solution", []
    else:
        reduced = [sp.expand(left - right) for left, right in equations]
        linear = True
        for equation in reduced:
            try:
                polynomial = sp.Poly(equation, *variables)
                if polynomial.total_degree() > 1:
                    linear = False
                    break
            except sp.PolynomialError:
                linear = False
                break

        try:
            if linear:
                solution_set = sp.linsolve(reduced, variables)
                if solution_set is sp.EmptySet:
                    solutions = []
                    status, exact = "no_solution", "no solution"
                else:
                    solutions = [dict(zip(variables, values)) for values in solution_set]
                    has_parameters = any(value.free_symbols for solution in solutions for value in solution.values())
                    status = "infinite_solutions" if has_parameters else "solved"
                    exact = "infinitely many solutions" if has_parameters else None
            else:
                solutions = sp.solve([sp.Eq(left, right) for left, right in equations], variables, dict=True, check=True)
                if not solutions:
                    raise MathInputError("SymPy could not establish whether this nonlinear system has no solutions or an unsupported solution family.")
                has_parameters = any(value.free_symbols for solution in solutions for value in solution.values())
                status = "infinite_solutions" if has_parameters else "solved"
                exact = "infinitely many solutions" if has_parameters else None
        except (NotImplementedError, ValueError, TypeError, sp.PolynomialError) as error:
            if isinstance(error, MathInputError):
                raise
            raise MathInputError("This system could not be solved within the supported symbolic limits.") from error

    assignments: list[dict[sp.Symbol, sp.Expr]] = []
    for solution in solutions:
        assignments.append({key: value for key, value in solution.items()})

    root_rows: list[dict[str, Any]] = []
    for solution in assignments:
        rendered = ", ".join(f"{symbol} = {sp.sstr(solution.get(symbol, symbol))}" for symbol in variables)
        rendered_latex = r";\quad ".join(f"{sp.latex(symbol)} = {sp.latex(solution.get(symbol, symbol))}" for symbol in variables)
        verified = all(sp.simplify((left - right).subs(solution)) == 0 for left, right in equations)
        root_rows.append({"exact": rendered or "all values", "latex": rendered_latex or r"\text{all values}", "approximate": None, "multiplicity": 1, "verified": bool(verified)})

    if status == "solved":
        exact = "; ".join(root["exact"] for root in root_rows)
    elif status == "infinite_solutions" and root_rows:
        exact = "; ".join(root["exact"] for root in root_rows)
    variables_text = [symbol.name for symbol in variables]
    result_latex = (r"\begin{aligned}" + r"\\".join(root["latex"] for root in root_rows) + r"\end{aligned}") if root_rows else r"\text{no solution}"
    checked = all(root["verified"] for root in root_rows) if root_rows else status == "no_solution"
    steps = [
        {"label": "System", "expression": "\n".join(text.splitlines()) if "\n" in text else text.replace(";", "\n"), "explanation": "Parsed each equation with the restricted MathX expression grammar."},
        {"label": "Solve", "expression": exact or "; ".join(root["exact"] for root in root_rows), "explanation": "Solved as a system; symbolic substitution was used to check each returned solution."},
    ]
    return {
        "expression": text, "mode": "algebra", "operation": "solve", "variables": variables_text,
        "exact": exact, "approximate": None, "latex": r";\quad ".join(f"{sp.latex(left)}={sp.latex(right)}" for left, right in equations),
        "result_latex": result_latex, "roots": root_rows, "status": status, "steps": steps,
        "steps_available": False,
        "verification": {"checked": checked, "status": "passed" if checked else "incomplete", "method": "Substituted each returned symbolic assignment into every equation." if root_rows else "The linear system was reduced to an inconsistent row."},
    }


def _variable_for(expression: sp.Expr) -> sp.Symbol:
    symbols = sorted(expression.free_symbols, key=lambda symbol: symbol.name)
    if len(symbols) != 1:
        if not symbols:
            raise MathInputError("This equation has no variable to solve for.")
        raise MathInputError("Solve one variable at a time. Enter an equation with a single variable.")
    return symbols[0]


def _linear_steps(left: sp.Expr, right: sp.Expr, variable: sp.Symbol) -> list[dict[str, str]]:
    reduced = sp.expand(left - right)
    polynomial = sp.Poly(reduced, variable)
    coefficient = polynomial.coeff_monomial(variable)
    constant = polynomial.coeff_monomial(1)
    if coefficient == 0:
        return []
    moved = sp.simplify(-constant)
    return [
        {"label": "Start", "expression": f"{sp.sstr(left)} = {sp.sstr(right)}", "explanation": "Original equation."},
        {"label": "Collect terms", "expression": f"{sp.sstr(coefficient * variable)} = {sp.sstr(moved)}", "explanation": "Move the constant terms to the right and combine like terms."},
        {"label": "Isolate the variable", "expression": f"{sp.sstr(variable)} = {sp.sstr(sp.cancel(moved / coefficient))}", "explanation": f"Divide both sides by {sp.sstr(coefficient)}."},
    ]


def _solve_equation(
    expression: str,
    left: sp.Expr,
    right: sp.Expr,
    mode: SolverMode,
) -> dict[str, Any]:
    reduced = sp.factor(left - right)
    if reduced == 0:
        return {
            "exact": "all values in the supported domain",
            "approximate": None,
            "roots": [],
            "status": "infinite_solutions",
            "steps": [{"label": "Identity", "expression": "0 = 0", "explanation": "Both sides simplify to the same expression."}],
            "verification": {"checked": True, "status": "passed", "method": "Symbolic simplification of left minus right."},
        }
    if not reduced.free_symbols:
        return {
            "exact": "no solution",
            "approximate": None,
            "roots": [],
            "status": "no_solution",
            "steps": [{"label": "Contradiction", "expression": f"0 = {sp.sstr(reduced)}", "explanation": "The equation reduces to a false equality."}],
            "verification": {"checked": True, "status": "passed", "method": "Symbolic simplification shows the equation is a nonzero constant."},
        }

    variable = _variable_for(reduced)
    try:
        polynomial = sp.Poly(reduced, variable)
    except sp.PolynomialError as error:
        if mode != "algebra":
            raise MathInputError(f"{mode.title()} mode accepts polynomial equations only.") from error
        polynomial = None

    if polynomial is not None:
        degree = polynomial.degree()
        if degree > MAX_POLYNOMIAL_DEGREE:
            raise MathInputError("Polynomial equations are limited to degree 8.")
        if mode == "linear" and degree != 1:
            raise MathInputError("Linear mode requires an equation of degree 1.")
        if mode == "quadratic" and degree != 2:
            raise MathInputError("Quadratic mode requires an equation of degree 2.")
        if mode == "polynomial" and degree < 3:
            raise MathInputError("Polynomial mode requires a degree 3 to 8 equation.")
    elif mode in {"linear", "quadratic", "polynomial"}:
        raise MathInputError(f"{mode.title()} mode accepts polynomial equations only.")

    exact_roots: dict[sp.Expr, int] = {}
    if polynomial is not None:
        try:
            exact_roots = sp.roots(polynomial.as_expr(), variable)
        except (NotImplementedError, ValueError, TypeError, sp.PolynomialError):
            exact_roots = {}
    roots: list[dict[str, Any]] = []
    if polynomial is not None and sum(exact_roots.values()) == polynomial.degree():
        for root, multiplicity in exact_roots.items():
            residual = sp.simplify(reduced.subs(variable, root))
            verified = residual == 0
            roots.append({"exact": sp.sstr(root), "latex": sp.latex(root), "approximate": _format_number(root), "multiplicity": multiplicity, "verified": bool(verified)})
    elif polynomial is not None:
        try:
            numeric_roots = polynomial.nroots(n=14, maxsteps=100)
        except (NotImplementedError, ValueError, TypeError, sp.PolynomialError) as error:
            raise MathInputError("This polynomial could not be solved within the supported degree and numeric limits.") from error
        for root in numeric_roots:
            residual = complex(sp.N(reduced.subs(variable, root), 16))
            verified = abs(residual) <= 1e-8 * max(1.0, abs(complex(sp.N(root, 16))) ** polynomial.degree())
            roots.append({"exact": None, "latex": sp.latex(root), "approximate": _format_number(root), "multiplicity": 1, "verified": bool(verified)})
    else:
        try:
            solutions = sp.solve(sp.Eq(left, right), variable, dict=False, check=True)
        except (NotImplementedError, ValueError, TypeError) as error:
            raise MathInputError("This equation form is not supported by the algebra solver.") from error
        for root in solutions:
            if isinstance(root, (sp.Tuple, list)):
                continue
            residual = sp.simplify(reduced.subs(variable, root))
            roots.append({"exact": sp.sstr(root), "latex": sp.latex(root), "approximate": _format_number(root), "multiplicity": 1, "verified": bool(residual == 0)})

    if not roots:
        # `solve` returning an empty set is meaningful only when the equation is
        # provably inconsistent; otherwise report that the solver is inconclusive.
        try:
            solution_set = sp.solveset(sp.Eq(left, right), variable, domain=sp.S.Complexes)
        except (NotImplementedError, ValueError, TypeError):
            solution_set = sp.ConditionSet(variable, sp.Eq(left, right), sp.S.Complexes)
        if solution_set == sp.S.EmptySet:
            return {"exact": "no solution", "approximate": None, "roots": [], "status": "no_solution",
                    "steps": [{"label": "Solve", "expression": f"{sp.sstr(left)} = {sp.sstr(right)}", "explanation": "No solutions were found in the complex domain."}],
                    "verification": {"checked": True, "status": "passed", "method": "SymPy confirmed the solution set is empty over the complex numbers."}}
        raise MathInputError("The solver could not determine a complete solution set for this equation.")

    verification_passed = all(root["verified"] for root in roots)
    steps = _linear_steps(left, right, variable) if polynomial is not None and polynomial.degree() == 1 else [
        {"label": "Set equal to zero", "expression": f"{sp.sstr(sp.expand(reduced))} = 0", "explanation": "Subtract the right-hand side from both sides and collect terms."},
        {"label": "Solve", "expression": ", ".join(f"{variable} = {root['exact'] or root['approximate']}" for root in roots),
         "explanation": "Roots were computed by SymPy. Detailed intermediate steps are unavailable for this equation form."},
    ]
    exact_text = "; ".join(f"{variable} = {root['exact']}" for root in roots) if all(root["exact"] is not None for root in roots) else None
    approximate_text = "; ".join(f"{variable} ≈ {root['approximate']}" for root in roots)
    return {
        "exact": exact_text,
        "approximate": approximate_text,
        "roots": roots,
        "status": "solved" if verification_passed else "verification_incomplete",
        "steps": steps,
        "steps_available": any(step["label"] == "Isolate the variable" for step in steps),
        "verification": {"checked": True, "status": "passed" if verification_passed else "incomplete",
                          "method": "Substituted each exact or numeric root into the original equation and checked the residual."},
    }


def solve_algebra(mode: SolverMode, operation: AlgebraOperation | None, expression: str) -> dict[str, Any]:
    text = expression.strip()
    if not text or len(text) > MAX_SOLVER_INPUT:
        raise MathInputError("Enter a non-empty expression of at most 300 characters.")

    if mode == "algebra" and operation is None:
        raise MathInputError("Choose Simplify, Factorize, Expand, or Solve Equation.")
    if mode != "algebra" and operation is not None:
        raise MathInputError("Choose an algebra sub-operation only in Algebra mode.")

    selected_operation: AlgebraOperation = operation or "solve"
    if selected_operation == "solve":
        if mode == "algebra" and (";" in text or "\n" in text or "\r" in text):
            return _solve_system(text, _split_system(text))
        left, right = _split_equation(text)
        reduced = sp.expand(left - right)
        variables = sorted(reduced.free_symbols, key=lambda symbol: symbol.name)
        if mode == "algebra" and len(variables) > 1:
            return _solve_system(text, [(left, right)])
        variable = _variable_for(reduced) if reduced.free_symbols else None
        result = _solve_equation(text, left, right, "algebra" if mode == "algebra" else mode)
        variables = sorted({symbol.name for symbol in (left.free_symbols | right.free_symbols)})
        exact = result["exact"]
        return {
            "expression": text,
            "mode": mode,
            "operation": selected_operation if mode == "algebra" else None,
            "variables": variables,
            "exact": exact,
            "approximate": result["approximate"],
            "latex": sp.latex(sp.Eq(left, right)),
            "result_latex": sp.latex(sp.Symbol("no solution")) if exact == "no solution" else sp.latex(sp.Symbol("all values")) if result["status"] == "infinite_solutions" else ";\\quad ".join(f"{sp.latex(variable)} = {root['latex']}" for root in result["roots"]),
            "roots": result["roots"],
            "status": result["status"],
            "steps": result["steps"],
            "steps_available": result.get("steps_available", result["status"] in {"no_solution", "infinite_solutions"}),
            "verification": result["verification"],
        }

    if "=" in text:
        raise MathInputError("Choose Solve Equation to enter an equation; this operation expects an expression.")
    parsed = parse_expression(text)
    if selected_operation == "simplify":
        answer = sp.simplify(parsed)
        step_label = "Simplified expression"
        checked = sp.simplify(parsed - answer) == 0
        verification_method = "Simplified the difference between the input and result."
    elif selected_operation == "factorize":
        answer = sp.factor(parsed)
        step_label = "Factorized expression"
        checked = sp.simplify(sp.expand(answer) - parsed) == 0
        verification_method = "Expanded the factors and compared with the original expression."
    else:
        answer = sp.expand(parsed)
        step_label = "Expanded expression"
        checked = sp.simplify(answer - parsed) == 0
        verification_method = "Simplified the difference between the expanded result and input."

    return {
        "expression": text,
        "mode": mode,
        "operation": selected_operation,
        "variables": sorted(symbol.name for symbol in parsed.free_symbols),
        "exact": sp.sstr(answer),
        "approximate": _format_number(answer),
        "latex": sp.latex(parsed),
        "result_latex": sp.latex(answer),
        "roots": [],
        "status": "solved",
        "steps": [{"label": "Input", "expression": sp.sstr(parsed), "explanation": "Parsed with the restricted MathX expression grammar."},
                  {"label": step_label, "expression": sp.sstr(answer), "explanation": "Applied the selected SymPy algebra operation."}],
        "steps_available": True,
        "verification": {"checked": True, "status": "passed" if checked else "failed", "method": verification_method},
    }
