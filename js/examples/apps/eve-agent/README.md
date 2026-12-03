# Vercel Eve Agent Tracing

A minimal [Vercel Eve](https://eve.dev/) agent traced with
`tracer-otel`. Eve auto-discovers
[`agent/instrumentation.ts`](./agent/instrumentation.ts) at server startup;
its `register()` call handles the provider and global wiring, with an
OpenInference span processor passed via `spanProcessors` that keeps only AI
spans (Eve's workflow-engine internals are filtered out). Every turn then
lands in Tracer as one clean trace: the `ai.eve.turn` root, each model step,
and the [`get_weather`](./agent/tools/get_weather.ts) tool call.

See the [Vercel Eve integration docs](https://arize.com/docs/phoenix/integrations/typescript/vercel/eve-tracing)
for a full walkthrough of reading Eve traces in Tracer.

## Prerequisites

- Node.js >= 24 (required by Eve's CLI)
- A running Tracer instance (defaults to `http://localhost:6006`)
- `OPENAI_API_KEY` set in your environment (the agent uses a direct
  `@ai-sdk/openai` model; swap [`agent/agent.ts`](./agent/agent.ts) to a
  gateway model id to use the Vercel AI Gateway)

## Run

```shell
# From the js/ directory
pnpm install
# Build the workspace-linked tracer-otel package
pnpm --filter tracer-otel build

export OPENAI_API_KEY=sk-...
pnpm --filter eve-agent dev
```

`eve dev` opens an interactive terminal UI and serves the agent's HTTP channel
on `http://127.0.0.1:2000` — send a message like "What's the weather in
Brooklyn?" in the terminal UI, or over HTTP:

```shell
curl -X POST http://127.0.0.1:2000/eve/v1/session \
  -H 'content-type: application/json' \
  -d '{"message":"What is the weather in Brooklyn?"}'
```

Open [http://localhost:6006](http://localhost:6006) to see the trace in the
`eve-agent` project.

## Configuration

| Environment variable         | Description                          | Default                 |
| ---------------------------- | ------------------------------------ | ----------------------- |
| `OPENAI_API_KEY`             | OpenAI API key                       | required                |
| `TRACER_COLLECTOR_ENDPOINT` | Tracer OTLP endpoint                | `http://localhost:6006` |
| `TRACER_API_KEY`            | Tracer API key (if auth is enabled) | none                    |
| `TRACER_PROJECT_NAME`       | Tracer project to send traces to    | the agent name          |
