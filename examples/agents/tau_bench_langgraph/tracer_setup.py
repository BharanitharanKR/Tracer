# mypy: ignore-errors
"""
Tracer + OpenInference instrumentation setup for LangChain/LangGraph.

Initializes OpenTelemetry tracing with OpenInference and connects
to a local Tracer instance for trace collection. Uses the LangChain
instrumentor which auto-instruments both LangChain and LangGraph.
"""

import os

from openinference.instrumentation.langchain import LangChainInstrumentor
from openinference.semconv.resource import ResourceAttributes
from opentelemetry import trace as trace_api
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk import trace as trace_sdk
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace.export import SimpleSpanProcessor

# Tracer default OTLP endpoint (local). Override with TRACER_COLLECTOR_ENDPOINT
# to send traces to Tracer Cloud (e.g. https://app.phoenix.arize.com/s/<space>).
TRACER_OTLP_ENDPOINT = "http://localhost:6006/v1/traces"
TRACER_UI_URL_DEFAULT = "http://localhost:6006"
TRACER_PROJECT_NAME = "tau-bench-langgraph"


def _resolve_endpoint(default: str) -> str:
    """Resolve OTLP traces endpoint, preferring TRACER_COLLECTOR_ENDPOINT env var.

    Falls back to TRACER_ENDPOINT (the Tracer base URL) so a single variable can
    configure both the UI link and trace export. Appends `/v1/traces` if the value
    points at a base URL.
    """
    env_endpoint = os.environ.get("TRACER_COLLECTOR_ENDPOINT") or os.environ.get(
        "TRACER_ENDPOINT"
    )
    if not env_endpoint:
        return default
    env_endpoint = env_endpoint.rstrip("/")
    if env_endpoint.endswith("/v1/traces"):
        return env_endpoint
    return f"{env_endpoint}/v1/traces"


def tracer_ui_url() -> str:
    """Return the Tracer UI base URL (without the OTLP `/v1/traces` suffix).

    Prefers TRACER_ENDPOINT, then TRACER_COLLECTOR_ENDPOINT, then the local default.
    """
    base = (
        os.environ.get("TRACER_ENDPOINT")
        or os.environ.get("TRACER_COLLECTOR_ENDPOINT")
        or TRACER_UI_URL_DEFAULT
    ).rstrip("/")
    if base.endswith("/v1/traces"):
        base = base[: -len("/v1/traces")]
    return base


def setup_instrumentation(
    endpoint: str | None = None,
    project_name: str = TRACER_PROJECT_NAME,
) -> trace_sdk.TracerProvider:
    """Set up OpenInference instrumentation for LangChain/LangGraph.

    Configures a TracerProvider that exports spans to Tracer via OTLP.
    Instruments LangChain so all LLM calls, tool executions, and LangGraph
    node transitions produce spans automatically.

    Reads TRACER_COLLECTOR_ENDPOINT and TRACER_API_KEY from the environment
    when not explicitly overridden, so the same code targets local Tracer or
    Tracer Cloud depending on configuration.

    Args:
        endpoint: OTLP HTTP endpoint for Tracer. If None, resolves from the
                  environment or falls back to local.
        project_name: Tracer project name to attach to emitted traces.

    Returns:
        The configured TracerProvider.
    """
    resolved_endpoint = endpoint or _resolve_endpoint(TRACER_OTLP_ENDPOINT)
    headers: dict[str, str] = {}
    api_key = os.environ.get("TRACER_API_KEY")
    if api_key:
        headers["authorization"] = f"Bearer {api_key}"

    resource = Resource.create({ResourceAttributes.PROJECT_NAME: project_name})
    tracer_provider = trace_sdk.TracerProvider(resource=resource)
    exporter = OTLPSpanExporter(endpoint=resolved_endpoint, headers=headers or None)
    tracer_provider.add_span_processor(SimpleSpanProcessor(exporter))
    # Share one provider for both auto-instrumented and manual spans.
    if type(trace_api.get_tracer_provider()).__name__ == "ProxyTracerProvider":
        trace_api.set_tracer_provider(tracer_provider)

    LangChainInstrumentor().instrument(tracer_provider=tracer_provider)

    return tracer_provider
