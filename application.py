"""Real Passenger/WSGI-Passenger entry point.

Some hosts' "Setup Python App" tooling (e.g. certain cPanel/CloudLinux
builds) auto-manages and regenerates `passenger_wsgi.py` itself, using
whatever filename you put in the "Application startup file" field to
build a bootstrap loader. If that field is also set to
"passenger_wsgi.py", the host ends up generating a loader that imports
itself, causing an infinite self-import crash.

To avoid that, this file -- not `passenger_wsgi.py` -- holds the real
app-loading logic. Point your host's "Application startup file" field at
"application.py" (keep "Application Entry point" as "application"), and
leave `passenger_wsgi.py` alone so the host can auto-manage it.

If your host does NOT auto-manage `passenger_wsgi.py` and expects it to
contain the real logic directly, `passenger_wsgi.py` just imports
everything from this file, so either convention works.
"""
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
BACKEND_DIR = BASE_DIR / "backend"
sys.path.insert(0, str(BACKEND_DIR))

from app.main import app as _asgi_app  # noqa: E402

try:
    # Some Passenger installs invoke the app using the classic WSGI
    # protocol (`app(environ, start_response)`) instead of ASGI
    # (`app(scope, receive, send)`), even on modern Passenger versions.
    # FastAPI/Starlette apps are ASGI-only, so wrap with a2wsgi to work
    # under either invocation style.
    from a2wsgi import ASGIMiddleware

    application = ASGIMiddleware(_asgi_app)
except ImportError:
    application = _asgi_app
