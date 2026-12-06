"""Small-process, per-client sliding-window limiter for public math APIs."""

from collections import defaultdict, deque
from threading import Lock
from time import monotonic


class RequestRateLimiter:
    def __init__(self, limit: int, window_seconds: int) -> None:
        if limit < 1 or window_seconds < 1:
            raise ValueError("Rate limit and window must be positive.")
        self.limit = limit
        self.window_seconds = window_seconds
        self._requests: dict[str, deque[float]] = defaultdict(deque)
        self._lock = Lock()

    def allow(self, client_key: str, now: float | None = None) -> bool:
        timestamp = monotonic() if now is None else now
        cutoff = timestamp - self.window_seconds
        with self._lock:
            requests = self._requests[client_key]
            while requests and requests[0] <= cutoff:
                requests.popleft()
            if len(requests) >= self.limit:
                return False
            requests.append(timestamp)
            if len(self._requests) > 10000:
                stale = [key for key, values in self._requests.items() if not values or values[-1] <= cutoff]
                for key in stale:
                    self._requests.pop(key, None)
            return True
