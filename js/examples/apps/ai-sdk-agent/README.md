# AI SDK v7 Agent Tracing

A minimal [Vercel AI SDK](https://ai-sdk.dev/) v7 agent traced with
`tracer-otel`. Importing [`instrumentation.ts`](./instrumentation.ts)
registers Tracer telemetry; [`agent.ts`](./agent.ts) then runs a
`ToolLoopAgent` with a single weather tool — the agent span, each LLM step,
and the tool call all show up as one trace in Tracer.

## Version compatibility

| Vercel AI SDK | tracer-otel |
| ------------- | --------------------- |
| v7+           | 2.x (this example)    |
| v6 and older  | 1.x                   |

AI SDK v7 requires Node.js 22.12 or newer.

## Prerequisites

- Node.js >= 22.12
- A running Tracer instance (defaults to `http://localhost:6006`)
- `OPENAI_API_KEY` set in your environment

## Run

```shell
# From the js/ directory
pnpm install
# Build the workspace-linked tracer-otel package
pnpm --filter tracer-otel build

export OPENAI_API_KEY=sk-...
pnpm --filter ai-sdk-agent start
```

Open [http://localhost:6006](http://localhost:6006) to see the trace in the
`ai-sdk-agent` project.

## Configuration

| Environment variable         | Description                          | Default                 |
| ---------------------------- | ------------------------------------ | ----------------------- |
| `OPENAI_API_KEY`             | OpenAI API key                       | required                |
| `TRACER_COLLECTOR_ENDPOINT` | Tracer OTLP endpoint                | `http://localhost:6006` |
| `TRACER_API_KEY`            | Tracer API key (if auth is enabled) | none                    |
