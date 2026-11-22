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


def test_volume_lab_api():
    response = client.post("/api/v1/volume-lab/calculate", json={"solid": "sphere", "method": "spherical", "radius": 2})
    assert response.status_code == 200
    assert response.json()["exact"] == "32*pi/3"
    assert response.json()["verification"]["checked"] is True


def test_volume_lab_rejects_missing_cone_height():
    response = client.post("/api/v1/volume-lab/calculate", json={"solid": "cone", "method": "cartesian", "radius": 2})
    assert response.status_code == 422
