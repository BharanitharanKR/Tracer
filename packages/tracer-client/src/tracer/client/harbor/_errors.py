from __future__ import annotations

__all__ = ["HarborPluginError"]


class HarborPluginError(RuntimeError):
    """Raised when the Tracer plugin cannot record a Harbor job."""
