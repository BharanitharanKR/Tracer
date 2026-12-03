from importlib.metadata import version

from .client import AsyncClient, Client

__version__ = version("tracer-client")

__all__ = [
    "AsyncClient",
    "Client",
]
