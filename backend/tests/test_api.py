from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    assert client.get("/health").json() == {"status": "ok"}


def test_calculator_api():
    response = client.post("/api/v1/calculator/evaluate", json={"expression": "2+2"})
    assert response.status_code == 200
    assert response.json()["exact"] == "4"


def test_calculator_rejects_unsafe_expression():
    response = client.post("/api/v1/calculator/evaluate", json={"expression": "__import__('os')"})
    assert response.status_code == 422


def test_graphing_api():
    response = client.post("/api/v1/graphing/plot", json={
        "equations": [{"id": "line", "expression": "y=2*x+1", "color": "#0577D1"}],
        "x_min": -2, "x_max": 2, "sample_count": 21,
    })
    assert response.status_code == 200
    assert response.json()["graphs"][0]["graph_type"] == "function_2d"
    assert len(response.json()["graphs"][0]["x"]) == 21


def test_graphing_rejects_invalid_bounds():
    response = client.post("/api/v1/graphing/plot", json={
        "equations": [{"id": "line", "expression": "y=x", "color": "#0577D1"}],
        "x_min": 5, "x_max": -5,
    })
    assert response.status_code == 422


def test_solver_api():
    response = client.post("/api/v1/solver/solve", json={"mode": "linear", "expression": "2x + 5 = 15"})
    assert response.status_code == 200
    assert response.json()["exact"] == "x = 5"
    assert response.json()["verification"]["status"] == "passed"


def test_solver_api_accepts_a_multivariable_system():
    response = client.post("/api/v1/solver/solve", json={
        "mode": "algebra", "operation": "solve", "expression": "2x + 3y = 12\nx + y = 5",
    })
    assert response.status_code == 200
    assert response.json()["exact"] == "x = 3, y = 2"
    assert response.json()["verification"]["status"] == "passed"


def test_cors_allows_configured_local_origin_and_rejects_unknown_origin():
    allowed = client.options("/health", headers={
        "Origin": "http://localhost:3000", "Access-Control-Request-Method": "GET",
    })
    denied = client.options("/health", headers={
        "Origin": "https://not-configured.example", "Access-Control-Request-Method": "GET",
    })
    assert allowed.headers.get("access-control-allow-origin") == "http://localhost:3000"
    assert "access-control-allow-origin" not in denied.headers


def test_volume_lab_api():
    response = client.post("/api/v1/volume-lab/calculate", json={"solid": "sphere", "method": "spherical", "radius": 2})
    assert response.status_code == 200
    assert response.json()["exact"] == "32*pi/3"
    assert response.json()["verification"]["checked"] is True


def test_volume_lab_rejects_missing_cone_height():
    response = client.post("/api/v1/volume-lab/calculate", json={"solid": "cone", "method": "cartesian", "radius": 2})
    assert response.status_code == 422
