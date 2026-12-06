"""Restricted symbolic and numerical math services.

Expressions are tokenized and interpreted from a small Python AST allowlist. No
Python source supplied by a client is evaluated or executed.
"""

from __future__ import annotations

import ast
import io
import math
import re
import tokenize
from dataclasses import dataclass
from typing import Any, Literal

import numpy as np
import sympy as sp

AngleMode = Literal["radians", "degrees"]
MAX_EXPRESSION_LENGTH = 300
MAX_AST_NODES = 100
MAX_PLOT_SAMPLES = 401
MAX_SURFACE_SAMPLES = 61
MAX_PLOT_MAGNITUDE = 1e12

_VARIABLE_NAMES = {"x", "y", "z", "t", "theta", "r", "X", "Y", "Z"}
_PARAMETER_NAMES = {"a", "b", "c", "k", "m", "n", "p", "q"}
_SYMBOLS = {
    name: sp.Symbol(name, real=True)
    for name in _VARIABLE_NAMES | _PARAMETER_NAMES
}
_CONSTANTS = {"pi": sp.pi, "e": sp.E, "E": sp.E}


class MathInputError(ValueError):
    """An expression is malformed or outside the supported math grammar."""


def _log(*args: sp.Expr) -> sp.Expr:
    if len(args) == 1:
        return sp.log(args[0], 10)
    if len(args) == 2:
        return sp.log(args[0], args[1])
    raise MathInputError("log accepts one value or a value and base.")


def _root(value: sp.Expr, degree: sp.Expr = sp.Integer(2)) -> sp.Expr:
    return value ** (sp.Integer(1) / degree)


def _npr(n: sp.Expr, r: sp.Expr) -> sp.Expr:
    return sp.factorial(n) / sp.factorial(n - r)


def _percent(value: sp.Expr) -> sp.Expr:
    return value / 100


def _functions(angle_mode: AngleMode) -> dict[str, Any]:
    if angle_mode == "degrees":
        sin = lambda x: sp.sin(x * sp.pi / 180)
        cos = lambda x: sp.cos(x * sp.pi / 180)
        tan = lambda x: sp.tan(x * sp.pi / 180)
        asin = lambda x: sp.asin(x) * 180 / sp.pi
        acos = lambda x: sp.acos(x) * 180 / sp.pi
        atan = lambda x: sp.atan(x) * 180 / sp.pi
        atan2 = lambda y, x: sp.atan2(y, x) * 180 / sp.pi
    else:
        sin, cos, tan = sp.sin, sp.cos, sp.tan
        asin, acos, atan, atan2 = sp.asin, sp.acos, sp.atan, sp.atan2

    return {
        "sin": sin, "cos": cos, "tan": tan,
        "asin": asin, "acos": acos, "atan": atan, "atan2": atan2,
        "sinh": sp.sinh, "cosh": sp.cosh, "tanh": sp.tanh,
        "asinh": sp.asinh, "acosh": sp.acosh, "atanh": sp.atanh,
        "sec": lambda x: 1 / cos(x), "csc": lambda x: 1 / sin(x),
        "cot": lambda x: 1 / tan(x),
        "sqrt": sp.sqrt, "cbrt": sp.real_root, "root": _root,
        "log": _log, "ln": sp.log, "exp": sp.exp,
        "abs": sp.Abs, "factorial": sp.factorial,
        "percent": _percent,
        "ncr": sp.binomial, "npr": _npr,
        "mod": sp.Mod, "floor": sp.floor, "ceil": sp.ceiling,
    }


_BINARY_OPERATORS = {
    ast.Add: lambda left, right: left + right,
    ast.Sub: lambda left, right: left - right,
    ast.Mult: lambda left, right: left * right,
    ast.Div: lambda left, right: left / right,
    ast.Pow: lambda left, right: left ** right,
    ast.Mod: lambda left, right: sp.Mod(left, right),
}
_UNARY_OPERATORS = {ast.UAdd: lambda value: value, ast.USub: lambda value: -value}
_FUNCTION_NAMES = set(_functions("radians"))


def _normalize(expression: str) -> str:
    expression = expression.strip()
    if not expression or len(expression) > MAX_EXPRESSION_LENGTH:
        raise MathInputError("Enter a non-empty expression of at most 300 characters.")
    replacements = {
        "π": "pi", "×": "*", "·": "*", "÷": "/", "−": "-",
        "√(": "sqrt(", "²": "**2", "³": "**3",
    }
    for source, target in replacements.items():
        expression = expression.replace(source, target)
    expression = expression.replace("^", "**")

    try:
        tokens = [
            token for token in tokenize.generate_tokens(io.StringIO(expression).readline)
            if token.type not in {
                tokenize.ENCODING, tokenize.ENDMARKER, tokenize.NEWLINE,
                tokenize.NL, tokenize.INDENT, tokenize.DEDENT,
            }
        ]
    except (tokenize.TokenError, IndentationError) as error:
        raise MathInputError("The expression has invalid syntax.") from error

    normalized: list[str] = []
    for index, token in enumerate(tokens):
        current = token.string
        if normalized and index:
            previous_token = tokens[index - 1]
            previous = previous_token.string
            left_ends_value = previous_token.type in (tokenize.NUMBER, tokenize.NAME) or previous in {
                ")", "]",
            }
            right_starts_value = token.type in (tokenize.NUMBER, tokenize.NAME) or current in {
                "(",
            }
            is_function_call = previous_token.type == tokenize.NAME and previous in _FUNCTION_NAMES and current == "("
            if left_ends_value and right_starts_value and not is_function_call:
                normalized.append("*")
        normalized.append(current)
    return "".join(normalized)


def _interpret(node: ast.AST, angle_mode: AngleMode, depth: int = 0) -> sp.Expr:
    if depth > 30:
        raise MathInputError("Expression nesting is too deep.")
    functions = _functions(angle_mode)

    if isinstance(node, ast.Constant) and type(node.value) in (int, float):
        if isinstance(node.value, float) and not math.isfinite(node.value):
            raise MathInputError("Numbers must be finite.")
        return sp.Rational(str(node.value)) if isinstance(node.value, float) else sp.Integer(node.value)
    if isinstance(node, ast.Name):
        if node.id in _SYMBOLS:
            return _SYMBOLS[node.id]
        if node.id in _CONSTANTS:
            return _CONSTANTS[node.id]
        raise MathInputError(f"'{node.id}' is not a supported symbol or function.")
    if isinstance(node, ast.BinOp) and type(node.op) in _BINARY_OPERATORS:
        left = _interpret(node.left, angle_mode, depth + 1)
        right = _interpret(node.right, angle_mode, depth + 1)
        if isinstance(node.op, ast.Pow) and right.is_number:
            try:
                exponent_value = float(right)
            except (TypeError, ValueError, OverflowError):
                exponent_value = 0
            if abs(exponent_value) > 1000:
                raise MathInputError("Exponents must be between -1000 and 1000.")
        return _BINARY_OPERATORS[type(node.op)](left, right)
    if isinstance(node, ast.UnaryOp) and type(node.op) in _UNARY_OPERATORS:
        return _UNARY_OPERATORS[type(node.op)](_interpret(node.operand, angle_mode, depth + 1))
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
        function = functions.get(node.func.id)
        if function is None or node.keywords:
            raise MathInputError("That function is not supported.")
        args = [_interpret(argument, angle_mode, depth + 1) for argument in node.args]
        if node.func.id == "factorial" and args and isinstance(args[0], sp.Integer) and int(args[0]) > 500:
            raise MathInputError("Factorials are limited to 500.")
        try:
            return function(*args)
        except (TypeError, ValueError, ZeroDivisionError) as error:
            raise MathInputError("Check the number of arguments and the function domain.") from error
    raise MathInputError("Only numbers, supported math symbols, operators, and functions are allowed.")


def parse_expression(expression: str, angle_mode: AngleMode = "radians") -> sp.Expr:
    """Parse a bounded math expression without executing client-provided code."""
    try:
        tree = ast.parse(_normalize(expression), mode="eval")
    except (SyntaxError, ValueError) as error:
        if isinstance(error, MathInputError):
            raise
        raise MathInputError("The expression has invalid syntax.") from error
    if sum(1 for _ in ast.walk(tree)) > MAX_AST_NODES:
        raise MathInputError("The expression is too complex.")
    try:
        return _interpret(tree.body, angle_mode)
    except MathInputError:
        raise
    except (ArithmeticError, TypeError, ValueError, OverflowError) as error:
        raise MathInputError("The expression is undefined or outside its function domain.") from error


def _approximate(expression: sp.Expr) -> str | None:
    if expression.free_symbols:
        return None
    try:
        value = complex(sp.N(expression, 16))
    except (ArithmeticError, TypeError, ValueError, OverflowError):
        return None
    if not math.isfinite(value.real) or not math.isfinite(value.imag):
        return None
    if abs(value.imag) < 1e-13:
        return f"{value.real:.14g}"
    sign = "+" if value.imag >= 0 else "-"
    return f"{value.real:.12g} {sign} {abs(value.imag):.12g}i"


def evaluate_calculation(expression: str, angle_mode: AngleMode = "radians") -> dict[str, Any]:
    parsed = parse_expression(expression, angle_mode)
    simplified = sp.simplify(parsed)
    exact = sp.sstr(simplified)
    if len(exact) > 5000:
        raise MathInputError("The exact result is too large to display.")
    approximate = _approximate(simplified)
    if not simplified.free_symbols and approximate is None:
        raise MathInputError("The expression is undefined or does not have a finite result.")
    return {
        "expression": expression.strip(),
        "exact": exact,
        "approximate": approximate,
        "latex": sp.latex(simplified),
    }


def _substitute_parameters(expression: sp.Expr, values: dict[str, float]) -> tuple[sp.Expr, list[str]]:
    parameters = sorted(str(symbol) for symbol in expression.free_symbols if str(symbol) in _PARAMETER_NAMES)
    defaults = {"a": 1, "b": 1, "c": 0, "k": 1, "m": 1, "n": 1, "p": 1, "q": 1}
    substitutions = {
        _SYMBOLS[name]: sp.Float(values.get(name, defaults[name]))
        for name in parameters
    }
    return expression.subs(substitutions), parameters


@dataclass
class ParsedGraph:
    graph_type: str
    expression: str
    parsed: sp.Expr | None = None
    variable: sp.Symbol | None = None
    parameter_names: list[str] | None = None
    parametric: dict[str, sp.Expr] | None = None
    error: str | None = None


def _parse_parametric(text: str, angle_mode: AngleMode, parameter_values: dict[str, float]) -> ParsedGraph | None:
    components: dict[str, sp.Expr] = {}
    time_symbol: str | None = None
    for part in text.split(";"):
        match = re.fullmatch(r"\s*([xyz])\s*\(\s*([a-z]+)\s*\)\s*=\s*(.+?)\s*", part, re.I)
        if not match:
            return None
        coordinate, parameter, formula = match.groups()
        coordinate, parameter = coordinate.lower(), parameter.lower()
        if time_symbol is not None and parameter != time_symbol:
            raise MathInputError("Use the same parameter in each parametric equation.")
        time_symbol = parameter
        components[coordinate] = parse_expression(formula, angle_mode)
    if not {"x", "y"}.issubset(components) or set(components) - {"x", "y", "z"}:
        raise MathInputError("Parametric graphs need x(t) and y(t), with z(t) optional.")
    assert time_symbol is not None
    time = _SYMBOLS.get(time_symbol)
    if time is None:
        raise MathInputError("Use x, y, or t as the parametric variable.")
    parameter_names = sorted({str(s) for expr in components.values() for s in expr.free_symbols if str(s) in _PARAMETER_NAMES})
    defaults = {"a": 1, "b": 1, "c": 0, "k": 1, "m": 1, "n": 1, "p": 1, "q": 1}
    for key in parameter_names:
        components = {name: formula.subs(_SYMBOLS[key], sp.Float(parameter_values.get(key, defaults[key]))) for name, formula in components.items()}
    return ParsedGraph("parametric_3d" if "z" in components else "parametric_2d", text, parametric=components, variable=time, parameter_names=parameter_names)


def detect_graph_type(expression: str, angle_mode: AngleMode = "radians", parameter_values: dict[str, float] | None = None) -> ParsedGraph:
    parameter_values = parameter_values or {}
    text = expression.strip()
    if not text or len(text) > MAX_EXPRESSION_LENGTH:
        raise MathInputError("Enter a non-empty equation of at most 300 characters.")
    parametric = _parse_parametric(text, angle_mode, parameter_values)
    if parametric:
        return parametric

    if text.count("=") > 1:
        raise MathInputError("Enter one equation, or separate parametric equations with semicolons.")
    left: str | None = None
    right: str
    if "=" in text:
        left, right = (part.strip() for part in text.split("=", 1))
        if not left or not right:
            raise MathInputError("Complete both sides of the equation.")
    else:
        right = text

    if left and left.lower() == "r":
        parsed, parameters = _substitute_parameters(parse_expression(right, angle_mode), parameter_values)
        return ParsedGraph("polar", text, parsed=parsed, variable=_SYMBOLS["theta"], parameter_names=parameters)

    parsed = parse_expression(right, angle_mode) if left else parse_expression(right, angle_mode)
    if left and left.lower() == "z":
        parsed, parameters = _substitute_parameters(parsed, parameter_values)
        return ParsedGraph("surface_3d", text, parsed=parsed, parameter_names=parameters)
    if left and left.lower() == "y":
        if _SYMBOLS["y"] in parsed.free_symbols:
            implicit = parse_expression(f"({left})-({right})", angle_mode)
            implicit, parameters = _substitute_parameters(implicit, parameter_values)
            return ParsedGraph("implicit_2d", text, parsed=implicit, parameter_names=parameters)
        parsed, parameters = _substitute_parameters(parsed, parameter_values)
        return ParsedGraph("function_2d", text, parsed=parsed, variable=_SYMBOLS["x"], parameter_names=parameters)
    if left and left.lower() == "x":
        if _SYMBOLS["x"] in parsed.free_symbols:
            implicit = parse_expression(f"({left})-({right})", angle_mode)
            implicit, parameters = _substitute_parameters(implicit, parameter_values)
            return ParsedGraph("implicit_2d", text, parsed=implicit, parameter_names=parameters)
        parsed, parameters = _substitute_parameters(parsed, parameter_values)
        return ParsedGraph("function_2d", text, parsed=parsed, variable=_SYMBOLS["y"], parameter_names=parameters)

    if left:
        parsed = parse_expression(f"({left})-({right})", angle_mode)
    variables = parsed.free_symbols & {_SYMBOLS[name] for name in _VARIABLE_NAMES}
    if variables.issubset({_SYMBOLS["x"]}):
        parsed, parameters = _substitute_parameters(parsed, parameter_values)
        return ParsedGraph("function_2d", text, parsed=parsed, variable=_SYMBOLS["x"], parameter_names=parameters)
    if variables.issubset({_SYMBOLS["y"]}):
        parsed, parameters = _substitute_parameters(parsed, parameter_values)
        return ParsedGraph("function_2d", text, parsed=parsed, variable=_SYMBOLS["y"], parameter_names=parameters)
    if {_SYMBOLS["x"], _SYMBOLS["y"]}.issubset(variables) and _SYMBOLS["z"] not in variables:
        parsed, parameters = _substitute_parameters(parsed, parameter_values)
        return ParsedGraph("implicit_2d", text, parsed=parsed, parameter_names=parameters)
    if _SYMBOLS["z"] in variables:
        raise MathInputError("Use z = f(x, y) for a 3D surface, or choose a supported parametric form.")
    raise MathInputError("Use x in a 2D function, x and y in an implicit equation, or z = f(x, y) for a surface.")


def _numeric_function(expression: sp.Expr, variables: list[sp.Symbol], angle_mode: AngleMode):
    modules: list[Any] = [{
        "Abs": np.abs,
        "ceiling": np.ceil,
        "floor": np.floor,
    }, "numpy"]
    try:
        return sp.lambdify(variables, expression, modules=modules, cse=True, dummify=True)
    except (TypeError, ValueError, SyntaxError) as error:
        raise MathInputError("This equation cannot be sampled numerically.") from error


def _safe_array(values: Any, shape: tuple[int, ...]) -> np.ndarray:
    try:
        array = np.broadcast_to(np.asarray(values, dtype=float), shape).astype(float, copy=True)
    except (TypeError, ValueError, OverflowError):
        raise MathInputError("The equation did not produce numeric graph data.")
    array[~np.isfinite(array)] = np.nan
    array[np.abs(array) > MAX_PLOT_MAGNITUDE] = np.nan
    return array


def _json_number(value: float) -> float | None:
    return float(value) if math.isfinite(float(value)) else None


def _json_vector(values: np.ndarray) -> list[float | None]:
    return [_json_number(value) for value in values]


def _json_matrix(values: np.ndarray) -> list[list[float | None]]:
    return [_json_vector(row) for row in values]


def _evaluate_grid(expression: sp.Expr, variables: list[sp.Symbol], grids: list[np.ndarray], angle_mode: AngleMode) -> np.ndarray:
    function = _numeric_function(expression, variables, angle_mode)
    with np.errstate(all="ignore"):
        try:
            values = function(*grids)
        except (ArithmeticError, TypeError, ValueError, OverflowError, ZeroDivisionError):
            values = np.full(grids[0].shape, np.nan)
    return _safe_array(values, grids[0].shape)


def _scan_roots(expression: sp.Expr, variable: sp.Symbol, low: float, high: float, samples: int, angle_mode: AngleMode) -> list[dict[str, Any]]:
    try:
        polynomial = sp.Poly(expression, variable)
        if 0 < polynomial.degree() <= 8:
            exact_roots = []
            for root in sp.solve(polynomial.as_expr(), variable):
                if root.is_real is False or root.is_finite is False:
                    continue
                numeric_root = float(sp.N(root, 15))
                if low - 1e-8 <= numeric_root <= high + 1e-8:
                    is_approximate = bool(root.atoms(sp.Float))
                    exact_roots.append({
                        "value": round(numeric_root, 8),
                        "exact": None if is_approximate else sp.sstr(root),
                        "approximate": is_approximate,
                    })
            if not any(root["approximate"] for root in exact_roots):
                return exact_roots
    except (sp.PolynomialError, TypeError, ValueError, OverflowError):
        pass

    if sp.simplify(expression) == 0:
        return []
    xs = np.linspace(low, high, min(samples, 401))
    values = _evaluate_grid(expression, [variable], [xs], angle_mode)
    roots: list[float] = []
    scale = max(1.0, float(np.nanmax(np.abs(values))) if np.isfinite(values).any() else 1.0)
    for index, value in enumerate(values):
        if np.isfinite(value) and abs(value) <= 1e-8 * scale:
            roots.append(float(xs[index]))
        if index + 1 >= len(xs) or not (np.isfinite(value) and np.isfinite(values[index + 1])):
            continue
        next_value = values[index + 1]
        if value == 0 or value * next_value >= 0:
            continue
        left, right, left_value = float(xs[index]), float(xs[index + 1]), float(value)
        for _ in range(45):
            middle = (left + right) / 2
            middle_value = _evaluate_grid(expression, [variable], [np.asarray([middle])], angle_mode)[0]
            if not np.isfinite(middle_value):
                break
            if abs(middle_value) <= 1e-11 * scale:
                left = right = middle
                break
            if left_value * middle_value <= 0:
                right = middle
            else:
                left, left_value = middle, float(middle_value)
        candidate = (left + right) / 2
        residual = _evaluate_grid(expression, [variable], [np.asarray([candidate])], angle_mode)[0]
        # Reject sign changes at poles and discontinuities unless the residual is small.
        if np.isfinite(residual) and abs(residual) <= 1e-6 * scale:
            roots.append(candidate)
    roots.sort()
    unique: list[float] = []
    for root in roots:
        if not unique or abs(root - unique[-1]) > 1e-4:
            unique.append(root)
    return [{"value": round(root, 8), "exact": None, "approximate": True} for root in unique[:20]]


def _function_analysis(expression: sp.Expr, variable: sp.Symbol, low: float, high: float, samples: int, angle_mode: AngleMode) -> dict[str, Any]:
    roots = _scan_roots(expression, variable, low, high, samples, angle_mode)
    y_intercept_expr = sp.simplify(expression.subs(variable, 0))
    y_intercept = None
    if not y_intercept_expr.free_symbols:
        y_intercept = {"exact": sp.sstr(y_intercept_expr), "approximate": _approximate(y_intercept_expr)}

    derivative = sp.diff(expression, variable)
    critical_roots = [] if sp.simplify(derivative) == 0 else _scan_roots(derivative, variable, low, high, samples, angle_mode)
    second_derivative = sp.diff(derivative, variable)
    critical_points: list[dict[str, Any]] = []
    for root in critical_roots:
        x_value = root["value"]
        y_value = _evaluate_grid(expression, [variable], [np.asarray([x_value])], angle_mode)[0]
        second_value = _evaluate_grid(second_derivative, [variable], [np.asarray([x_value])], angle_mode)[0]
        if not np.isfinite(y_value):
            continue
        classification = "critical point"
        if np.isfinite(second_value) and second_value < -1e-6:
            classification = "local maximum"
        elif np.isfinite(second_value) and second_value > 1e-6:
            classification = "local minimum"
        critical_points.append({"x": x_value, "y": round(float(y_value), 8), "kind": classification, "approximate": True})

    xs = np.linspace(low, high, min(samples, 401))
    ys = _evaluate_grid(expression, [variable], [xs], angle_mode)
    finite = ys[np.isfinite(ys)]
    sampled_range = None if not finite.size else {
        "min": round(float(np.min(finite)), 8),
        "max": round(float(np.max(finite)), 8),
        "approximate": True,
    }
    return {"roots": roots, "x_intercepts": roots, "y_intercept": y_intercept,
            "critical_points": critical_points, "sampled_range": sampled_range}


def _graph_one(
    graph_id: str,
    expression: str,
    color: str,
    x_min: float,
    x_max: float,
    y_min: float,
    y_max: float,
    sample_count: int,
    surface_count: int,
    parameters: dict[str, float],
    angle_mode: AngleMode,
) -> dict[str, Any]:
    parsed = detect_graph_type(expression, angle_mode, parameters)
    base = {"id": graph_id, "expression": expression, "color": color,
            "graph_type": parsed.graph_type, "parameters": parsed.parameter_names or [],
            "analysis": {"kind": parsed.graph_type}}
    xs = np.linspace(x_min, x_max, sample_count)
    ys = np.linspace(y_min, y_max, sample_count)

    if parsed.graph_type == "function_2d":
        assert parsed.parsed is not None and parsed.variable is not None
        variable = parsed.variable
        axis = xs if variable == _SYMBOLS["x"] else ys
        values = _evaluate_grid(parsed.parsed, [variable], [axis], angle_mode)
        x_values, y_values = (axis, values) if variable == _SYMBOLS["x"] else (values, axis)
        return {**base, "x": _json_vector(x_values), "y": _json_vector(y_values),
                "analysis": {"kind": "explicit function", **_function_analysis(parsed.parsed, variable, float(axis[0]), float(axis[-1]), sample_count, angle_mode)}}

    if parsed.graph_type == "implicit_2d":
        assert parsed.parsed is not None
        xx, yy = np.meshgrid(xs, ys)
        values = _evaluate_grid(parsed.parsed, [_SYMBOLS["x"], _SYMBOLS["y"]], [xx, yy], angle_mode)
        x_intercepts = _scan_roots(parsed.parsed.subs(_SYMBOLS["y"], 0), _SYMBOLS["x"], x_min, x_max, sample_count, angle_mode)
        y_intercepts = _scan_roots(parsed.parsed.subs(_SYMBOLS["x"], 0), _SYMBOLS["y"], y_min, y_max, sample_count, angle_mode)
        return {**base, "x": _json_vector(xs), "y": _json_vector(ys), "z": _json_matrix(values),
                "analysis": {"kind": "implicit curve", "x_intercepts": x_intercepts, "y_intercepts": y_intercepts, "approximate": True}}

    if parsed.graph_type == "surface_3d":
        assert parsed.parsed is not None
        surface_x = np.linspace(x_min, x_max, surface_count)
        surface_y = np.linspace(y_min, y_max, surface_count)
        xx, yy = np.meshgrid(surface_x, surface_y)
        values = _evaluate_grid(parsed.parsed, [_SYMBOLS["x"], _SYMBOLS["y"]], [xx, yy], angle_mode)
        finite = values[np.isfinite(values)]
        range_result = None if not finite.size else {"min": round(float(np.min(finite)), 8), "max": round(float(np.max(finite)), 8), "approximate": True}
        return {**base, "x": _json_vector(surface_x), "y": _json_vector(surface_y), "z": _json_matrix(values),
                "analysis": {"kind": "3D surface", "sampled_z_range": range_result}}

    if parsed.graph_type == "polar":
        assert parsed.parsed is not None and parsed.variable is not None
        theta = np.linspace(0, 360 if angle_mode == "degrees" else 2 * np.pi, sample_count)
        radius = _evaluate_grid(parsed.parsed, [parsed.variable], [theta], angle_mode)
        polar_angle = np.deg2rad(theta) if angle_mode == "degrees" else theta
        x_values, y_values = radius * np.cos(polar_angle), radius * np.sin(polar_angle)
        return {**base, "x": _json_vector(x_values), "y": _json_vector(y_values), "analysis": {"kind": "polar curve", "approximate": True}}

    if parsed.graph_type in {"parametric_2d", "parametric_3d"}:
        assert parsed.parametric is not None and parsed.variable is not None
        parameter = np.linspace(x_min, x_max, sample_count)
        coordinates = {
            name: _evaluate_grid(formula, [parsed.variable], [parameter], angle_mode)
            for name, formula in parsed.parametric.items()
        }
        result: dict[str, Any] = {**base, "x": _json_vector(coordinates["x"]),
                                  "y": _json_vector(coordinates["y"]),
                                  "analysis": {"kind": "parametric curve", "parameter_domain": [x_min, x_max], "approximate": True}}
        if "z" in coordinates:
            result["z"] = _json_vector(coordinates["z"])
        return result

    raise MathInputError("That graph type is not supported.")


def generate_graphs(request: dict[str, Any]) -> dict[str, Any]:
    angle_mode: AngleMode = request["angle_mode"]
    equations = request["equations"]
    graphs = []
    for equation in equations:
        try:
            graph = _graph_one(
                graph_id=equation["id"], expression=equation["expression"], color=equation["color"],
                x_min=request["x_min"], x_max=request["x_max"],
                y_min=request["y_min"], y_max=request["y_max"],
                sample_count=request["sample_count"], surface_count=request["surface_count"],
                parameters=request["parameters"], angle_mode=angle_mode,
            )
            graphs.append(graph)
        except MathInputError as error:
            graphs.append({"id": equation["id"], "expression": equation["expression"],
                           "color": equation["color"], "error": str(error), "graph_type": "unsupported"})
    return {"graphs": graphs, "domain": {"x": [request["x_min"], request["x_max"]],
                                           "y": [request["y_min"], request["y_max"]],
                                           "angle_mode": angle_mode}}
