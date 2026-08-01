"""Entry point for cPanel's "Setup Python App" (Phusion Passenger).

Passenger imports this file and looks for a module-level `application`
object -- that's the exact name to enter in the cPanel form's
"Application Entry point" field, with "passenger_wsgi.py" as the
"Application startup file".

This app is ASGI (FastAPI/Starlette), not the classic WSGI interface.
Passenger 6.0+ auto-detects an ASGI callable assigned to `application`
and serves it directly -- no adapter needed. If your host's Passenger
predates 6.0 and refuses to start the app, ask them to upgrade Passenger,
or wrap `app` with an ASGI-to-WSGI adapter such as the `a2wsgi` package
(`pip install a2wsgi`, then `from a2wsgi import ASGIMiddleware` and
`application = ASGIMiddleware(app)` instead of the direct assignment
below).
"""
import sys
from pathlib import Path

# The app package lives under backend/ and its internal imports are all
# "from app.xxx import ...", i.e. it expects backend/ on sys.path -- the
# same effect --app-dir backend gives uvicorn in local/other-host runs.
BASE_DIR = Path(__file__).resolve().parent
BACKEND_DIR = BASE_DIR / "backend"
sys.path.insert(0, str(BACKEND_DIR))

from app.main import app as application  # noqa: E402
