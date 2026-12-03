<h1 align="center" style="border-bottom: none">
    <div>
        <a href="https://phoenix.arize.com/?utm_medium=github&utm_content=header_img&utm_campaign=phoenix-otel">
            <picture>
                <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Arize-ai/phoenix-assets/refs/heads/main/logos/Phoenix/phoenix-white.svg">
                <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Arize-ai/phoenix-assets/refs/heads/main/logos/Phoenix/phoenix.svg">
                <img alt="Tracer logo" src="https://raw.githubusercontent.com/Arize-ai/phoenix-assets/refs/heads/main/logos/Phoenix/phoenix.svg" width="100" />
            </picture>
        </a>
        <br>
        tracer-otel
    </div>
</h1>

<p align="center">
    <a href="https://pypi.org/project/arize-phoenix-otel/">
        <img src="https://img.shields.io/pypi/v/arize-phoenix-otel" alt="PyPI Version">
    </a>
    <a href="https://arize-phoenix.readthedocs.io/projects/otel/">
        <img src="https://img.shields.io/badge/docs-blue?logo=readthedocs&logoColor=white" alt="Documentation">
    </a>
    <img referrerpolicy="no-referrer-when-downgrade" src="https://static.scarf.sh/a.png?x-pxid=8e8e8b34-7900-43fa-a38f-1f070bd48c64&page=packages/phoenix-otel/README.md" />
</p>

Provides a lightweight wrapper around OpenTelemetry primitives with Tracer-aware defaults. Tracer OTEL also gives you access to tracing decorators for common GenAI patterns.

## Features

`tracer-otel` simplifies OpenTelemetry configuration for Tracer users by providing:

- **Tracer-aware defaults** for common OpenTelemetry primitives
- **Automatic configuration** from environment variables
- **Drop-in replacements** for OTel classes with enhanced functionality
- **Simplified tracing setup** with the `register()` function
- **Tracing decorators** for GenAI patterns

## Key Benefits

- **Zero Code Changes**: Enable `auto_instrument=True` to automatically instrument AI libraries
- **Production Ready**: Built-in batching and authentication
- **Tracer Integration**: Seamless integration with Tracer Cloud and self-hosted instances
- **OpenTelemetry Compatible**: Works with existing OpenTelemetry infrastructure
- **Server Version Independent**: Versioned separately from the Tracer server — any recent `tracer-otel` works with any Tracer server version, with no version pairing to track (traces are sent over OTLP using OpenInference semantic conventions, both backward compatible)

These defaults are aware of environment variables you may have set to configure Tracer:

- `TRACER_COLLECTOR_ENDPOINT`
- `TRACER_PROJECT_NAME`
- `TRACER_CLIENT_HEADERS`
- `TRACER_API_KEY`
- `TRACER_GRPC_PORT`

## Installation

Install via `pip`:

```shell
pip install tracer-otel
```

## Quick Start

**Recommended**: Enable automatic instrumentation to trace your AI libraries with zero code changes:

```python
from tracer.otel import register

# Recommended: Automatic instrumentation + production settings
tracer_provider = register(
    auto_instrument=True,  # Auto-trace OpenAI, LangChain, LlamaIndex, etc.
    batch=True,  # Production-ready batching
    project_name="my-app",  # Organize your traces
)
```

That's it! All `openinference-*` AI libraries are now automatically traced and sent to Tracer.

**Note**: `auto_instrument=True` only works if the corresponding OpenInference instrumentation libraries are installed. For example, to automatically trace OpenAI calls, you need `openinference-instrumentation-openai` installed:

```bash
pip install openinference-instrumentation-openai
pip install openinference-instrumentation-langchain  # For LangChain
pip install openinference-instrumentation-llama-index  # For LlamaIndex
```

See the [OpenInference repository](https://github.com/Arize-ai/openinference) for the complete list of available instrumentation packages.

### Authentication

```bash
export TRACER_API_KEY="your-api-key"
```

```python
# Or pass directly to register()
tracer_provider = register(api_key="your-api-key")
```

### Endpoint Configuration

Configure where to send your traces:

**Environment Variables** (Recommended):

```bash
export TRACER_COLLECTOR_ENDPOINT="https://your-phoenix-instance.com"
export TRACER_PROJECT_NAME="my-project"
```

`register()` picks the transport from the endpoint. A URL with no path, like the one above, uses gRPC to the same host on port `4317` (`TRACER_GRPC_PORT`). A URL with a path, or a Tracer Cloud URL, uses HTTP. If the gRPC port is not reachable, for example behind a reverse proxy or an ingress, pass `protocol="http/protobuf"`.

**Direct Configuration**:

```python
# A URL with a path uses HTTP, sent to the URL as given
tracer_provider = register(endpoint="http://localhost:6006/v1/traces")

# A URL with no path uses gRPC, sent to host:port as given
tracer_provider = register(endpoint="http://localhost:4317")

# Pass protocol to choose the transport yourself
tracer_provider = register(protocol="http/protobuf")
```

## Usage Examples

### Simple Setup

```python
from tracer.otel import register

# Basic setup - sends to localhost
tracer_provider = register(auto_instrument=True)
```

### Production Configuration

```python
tracer_provider = register(
    project_name="my-production-app",
    auto_instrument=True,  # Auto-trace AI/ML libraries
    batch=True,  # Background batching for performance
    api_key="your-api-key",  # Authentication
    endpoint="https://your-phoenix-instance.com/v1/traces",
)
```

### Manual Configuration

For advanced use cases, use Tracer OTEL components directly:

```python
from tracer.otel import TracerProvider, BatchSpanProcessor, HTTPSpanExporter

tracer_provider = TracerProvider()
exporter = HTTPSpanExporter(endpoint="http://localhost:6006/v1/traces")
processor = BatchSpanProcessor(span_exporter=exporter)
tracer_provider.add_span_processor(processor)
```

### Using Decorators

```python
from tracer.otel import register

tracer_provider = register()

# Get a tracer for manual instrumentation
tracer = tracer_provider.get_tracer(__name__)


@tracer.chain
def process_data(data):
    return data + " processed"


@tracer.tool
def weather(location):
    return "sunny"
```

## Environment Variables

| Variable                     | Description          | Example                                      |
| ---------------------------- | -------------------- | -------------------------------------------- |
| `TRACER_COLLECTOR_ENDPOINT` | Where to send traces | `https://your-phoenix-instance.com`          |
| `TRACER_PROJECT_NAME`       | Project name         | `my-llm-app`                                 |
| `TRACER_API_KEY`            | Authentication key   | `your-api-key`                               |
| `TRACER_CLIENT_HEADERS`     | Custom headers       | `Authorization=Bearer token`                 |
| `TRACER_GRPC_PORT`          | gRPC port, used when `TRACER_COLLECTOR_ENDPOINT` has no path | `4317` |
| `TRACER_DISCOVER_CONFIG`    | Set to `false` to disable `.env.tracer` discovery | `false`        |

### Credential File Discovery (`.env.tracer`)

When a setting is not provided by argument or environment variable, `register()`
looks for a `.env.tracer` file in the current working directory — walking up
toward the filesystem root and stopping at the first match — and reads
`TRACER_`-prefixed keys from it (dotenv format):

```bash
# .env.tracer
TRACER_COLLECTOR_ENDPOINT=http://localhost:6006
TRACER_API_KEY=your-api-key
```

Explicit arguments and environment variables always take precedence — the file
never overrides anything already set. Set `TRACER_DISCOVER_CONFIG=false` to
disable discovery entirely.

Credentials (`TRACER_API_KEY`, `TRACER_CLIENT_HEADERS`, and
`OTEL_EXPORTER_OTLP_HEADERS`) and server location
(`TRACER_COLLECTOR_ENDPOINT`, `OTEL_EXPORTER_OTLP_ENDPOINT`, and
`TRACER_GRPC_PORT`) are each resolved as a group from one source tier. This
prevents a file-only gRPC port from rewriting a process-provided endpoint. If
explicit or process credentials are paired with an endpoint from
`.env.tracer`, Tracer OTel warns once and continues without logging credential
values.

Discovery results, including a missing file, are cached per working directory
for the process lifetime. Long-running processes can call
`tracer.otel.settings.clear_env_file_cache()` after creating or changing the
file.

## Coding Agent Skill

The Tracer repo includes a [tracer-tracing skill](https://github.com/Arize-ai/phoenix/tree/main/skills/phoenix-tracing) that teaches coding agents (Claude Code, Cursor, etc.) how to instrument LLM applications with OpenInference tracing. Install it with:

```bash
npx skills add Arize-ai/phoenix --skill tracer-tracing
```

## Documentation

- **[Full Documentation](https://arize-phoenix.readthedocs.io/projects/otel/)** - Complete API reference and guides
- **[Tracer Docs](https://arize.com/docs/phoenix)** - Detailed tracing examples and patterns
- **[OpenInference](https://github.com/Arize-ai/openinference)** - Auto-instrumentation libraries for frameworks

## Community

Join our community to connect with thousands of AI builders:

- 🌟 Leave a star on our [GitHub](https://github.com/Arize-ai/phoenix).
- 🐞 Report bugs with [GitHub Issues](https://github.com/Arize-ai/phoenix/issues).
- 𝕏 Follow us on [𝕏](https://twitter.com/ArizePhoenix).
- 💼 Follow us on [LinkedIn](https://www.linkedin.com/showcase/113218220).
- 🗺️ Check out our [roadmap](https://github.com/orgs/Arize-ai/projects/45) to see where we're heading next.
