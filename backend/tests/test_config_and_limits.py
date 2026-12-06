import pytest

from app.core.config import get_frontend_origins
from app.core.rate_limit import RequestRateLimiter


def test_cors_origins_are_normalized_and_explicit(monkeypatch):
    monkeypatch.setenv("FRONTEND_ORIGINS", " https://example.com/ ,http://localhost:3000")
    monkeypatch.delenv("FRONTEND_ORIGIN", raising=False)
    origins = get_frontend_origins()
    assert "https://example.com" in origins
    assert origins.count("http://localhost:3000") == 1
    assert "https://math-x-iota.vercel.app" in origins


@pytest.mark.parametrize("origin", ["*", "https://example.com/path", "https://user@example.com", "file://example.com"])
def test_cors_rejects_wildcards_and_non_origin_urls(monkeypatch, origin):
    monkeypatch.setenv("FRONTEND_ORIGINS", origin)
    monkeypatch.delenv("FRONTEND_ORIGIN", raising=False)
    with pytest.raises(ValueError):
        get_frontend_origins()


def test_production_defaults_exclude_local_origins(monkeypatch):
    monkeypatch.setenv("MATHX_ENVIRONMENT", "production")
    monkeypatch.delenv("FRONTEND_ORIGINS", raising=False)
    monkeypatch.delenv("FRONTEND_ORIGIN", raising=False)
    origins = get_frontend_origins()
    assert origins == ["https://math-x-iota.vercel.app"]


def test_rate_limiter_enforces_a_sliding_window_per_client():
    limiter = RequestRateLimiter(limit=2, window_seconds=60)
    assert limiter.allow("client-a", now=1)
    assert limiter.allow("client-a", now=2)
    assert not limiter.allow("client-a", now=3)
    assert limiter.allow("client-b", now=3)
    assert limiter.allow("client-a", now=62)
