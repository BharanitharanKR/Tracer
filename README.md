# Tracer

Tracer is an open-source AI observability and evaluation platform. It provides:

- **Tracing**: trace your LLM application's runtime with OpenTelemetry / OpenInference instrumentation.
- **Evaluation**: score responses and retrievals with LLM-as-a-judge and code evaluators.
- **Datasets and experiments**: version example sets and compare prompt, model and retrieval changes.
- **Playground and prompt management**: iterate on prompts, compare models and replay traced LLM calls.
- **MCP server**: query traces, datasets and experiments from MCP clients via the `/mcp` endpoint.

> **Fork notice.** Tracer is a modified version of [Arize Phoenix](https://github.com/Arize-ai/phoenix)
> (upstream commit `050a1f0`), © Arize AI, Inc., licensed under the Elastic License 2.0.
> The product was renamed from Phoenix to Tracer. See [NOTICE](NOTICE) for the full list of changes.

## Quick start (from source)

Tracer's packages are not published to PyPI or npm, so install from this repository. Requirements: Python 3.11+, [uv](https://docs.astral.sh/uv/), Node.js 24+ and pnpm.

```bash
make setup          # Python deps (uv sync) + Node deps + workspace builds
make dev            # backend + frontend with hot reload
# or, backend only:
uv run tracer serve # UI at http://localhost:6006
```

Send traces from your app with the OpenTelemetry helper:

```python
from tracer.otel import register

tracer_provider = register(project_name="my-app", auto_instrument=True)
```

Configuration uses `TRACER_*` environment variables (for example `TRACER_PORT`, `TRACER_SQL_DATABASE_URL`, `TRACER_COLLECTOR_ENDPOINT`). See [docs/tracer/self-hosting/configuration.mdx](docs/tracer/self-hosting/configuration.mdx).

## Packages

| Package | Location | Language |
| --- | --- | --- |
| `tracer` (server, `import tracer`) | [src/tracer](src/tracer) | Python |
| `tracer-otel` | [packages/tracer-otel](packages/tracer-otel) | Python |
| `tracer-client` | [packages/tracer-client](packages/tracer-client) | Python |
| `tracer-evals` | [packages/tracer-evals](packages/tracer-evals) | Python |
| `tracer-otel`, `tracer-client`, `tracer-evals`, `tracer-cli`, `tracer-config`, `tracer-testing` | [js/packages](js/packages) | TypeScript |
| Web UI | [js/app](js/app) | TypeScript / React |

The SQLite extension package in [packages/phoenix-sqlean](packages/phoenix-sqlean) is used unchanged and is installed from PyPI as `arize-phoenix-sqlean`.

## Development

See [DEVELOPMENT.md](DEVELOPMENT.md). Common commands:

```bash
make test        # Python + TypeScript tests
make typecheck   # mypy + tsc
make lint        # ruff + oxlint
```

## License

This software is licensed under the terms of the Elastic License 2.0 (ELv2). See [LICENSE](LICENSE).
Portions of this code are patent protected; see [IP_NOTICE](IP_NOTICE). Under ELv2 you may not provide
the software to third parties as a hosted or managed service.
