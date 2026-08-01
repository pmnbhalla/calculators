"""Entry point for cPanel's "Setup Python App" (Phusion Passenger).

On hosts where "Setup Python App" auto-manages this file itself, this
content gets overwritten and doesn't matter -- point the "Application
startup file" field at "application.py" instead (see the docstring
there for why). On hosts that use this file as-is, this just re-exports
the real `application` object from application.py, so both conventions
work without duplicating logic.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from application import application  # noqa: E402,F401
