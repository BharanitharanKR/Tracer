import httpx

DEFAULT_TIMEOUT = httpx.Timeout(timeout=600.0, connect=5.0)
DEFAULT_MAX_RETRIES = 2
DEFAULT_CONNECTION_LIMITS = httpx.Limits(max_connections=1000, max_keepalive_connections=100)

ENV_OTEL_EXPORTER_OTLP_ENDPOINT = "OTEL_EXPORTER_OTLP_ENDPOINT"

# Tracer environment variables
ENV_TRACER_PORT = "TRACER_PORT"
ENV_TRACER_GRPC_PORT = "TRACER_GRPC_PORT"
ENV_TRACER_HOST = "TRACER_HOST"
ENV_TRACER_COLLECTOR_ENDPOINT = "TRACER_COLLECTOR_ENDPOINT"
# Canonical base URL for API access. When it is unset the base URL is inferred
# from the trace-export variable above; the inference does not run the other
# way, so this variable alone never configures trace export.
ENV_TRACER_ENDPOINT = "TRACER_ENDPOINT"
# Undocumented compatibility fallback for the API base URL, honored *below*
# ENV_TRACER_COLLECTOR_ENDPOINT. This name appeared in the client docs for
# years but was never read by any code, so a value set from those docs silently
# did nothing; ranking it below the collector variable lets those
# configurations start working without retargeting anyone who set both. Do not
# document it or use it in new configuration.
ENV_TRACER_BASE_URL = "TRACER_BASE_URL"
ENV_TRACER_CLIENT_HEADERS = "TRACER_CLIENT_HEADERS"
ENV_TRACER_API_KEY = "TRACER_API_KEY"
# Canonical project-name variable, used in docs.
ENV_TRACER_PROJECT = "TRACER_PROJECT"
# Supported alias for ENV_TRACER_PROJECT (the name the Python SDKs historically
# read). ENV_TRACER_PROJECT takes precedence when both are set.
ENV_TRACER_PROJECT_NAME = "TRACER_PROJECT_NAME"
# Set to "false" (or "0" / "no" / "off") to disable .env.tracer file discovery.
# Read from the process environment only.
ENV_TRACER_DISCOVER_CONFIG = "TRACER_DISCOVER_CONFIG"

# Name of the credential hand-off file discovered at (or above) the working directory.
TRACER_ENV_FILE_NAME = ".env.tracer"

HOST = "0.0.0.0"
PORT = 6006
