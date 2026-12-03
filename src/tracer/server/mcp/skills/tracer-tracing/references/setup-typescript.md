# TypeScript Setup

Setup Tracer tracing in TypeScript/JavaScript with `tracer-otel`.

## Metadata

| Attribute | Value |
|-----------|-------|
| Priority | Critical - required for all tracing |
| Setup Time | <5 min |

## Quick Start

```bash
npm install tracer-otel
```

```typescript
import { register } from "tracer-otel";
register({ projectName: "my-app" });
```

Connects to `http://localhost:6006` by default.

## Configuration

```typescript
import { register } from "tracer-otel";

register({
  projectName: "my-app",
  url: "http://localhost:6006",
  apiKey: process.env.TRACER_API_KEY,
  batch: true
});
```

**Environment variables:**

```bash
export TRACER_API_KEY="your-api-key"
export TRACER_COLLECTOR_ENDPOINT="http://localhost:6006"
export TRACER_PROJECT="my-app"  # TRACER_PROJECT_NAME is a supported alias
```

`register()` also accepts `sampler?: Sampler` (default
`ParentBasedSampler({ root: AlwaysOnSampler })`) and `spanLimits?: SpanLimits`.
Set sampling and limits there: OpenTelemetry JS 3 ignores `OTEL_TRACES_SAMPLER*`,
`OTEL_SPAN_*`, `OTEL_ATTRIBUTE_*`, and `OTEL_BSP_*`, and `register()` warns once
per variable that is set without the matching option. See `production-typescript.md`.

`TRACER_PROJECT` is the canonical project-name variable and takes precedence;
`TRACER_PROJECT_NAME` is a supported alias. If both are set to different
values, `TRACER_PROJECT` wins and a one-time warning naming both is logged.

### Credential File Discovery (`.env.tracer`)

When a setting is not passed to `register()` or set in the process environment,
`tracer-otel` looks for a `.env.tracer` file in the current working
directory — walking up toward the filesystem root and stopping at the first
match — and reads `TRACER_`-prefixed keys from it (dotenv format):

```bash
# .env.tracer
TRACER_COLLECTOR_ENDPOINT=http://localhost:6006
TRACER_API_KEY=your-api-key
```

Explicit arguments and environment variables always win — the file never
overrides anything already set. Set `TRACER_DISCOVER_CONFIG=false` to disable
discovery.

## Custom Span Processors

`register()` accepts `spanProcessors?: SpanProcessor[]`, which **replaces** the
default Tracer exporter setup rather than adding to it. For these setups you do
not need to install the underlying OTel/OpenInference packages:

- The package root re-exports `OTLPTraceExporter` and `ensureCollectorEndpoint`.
- The **ESM-only** subpath `tracer-otel/vercel` re-exports
  `@arizeai/openinference-vercel` — `OpenInferenceSimpleSpanProcessor`,
  `OpenInferenceBatchSpanProcessor`, `isOpenInferenceSpan`, and types.

```typescript
import {
  ensureCollectorEndpoint,
  OTLPTraceExporter,
  register,
} from "tracer-otel";
import {
  isOpenInferenceSpan,
  OpenInferenceSimpleSpanProcessor,
} from "tracer-otel/vercel";

register({
  projectName: "my-agent",
  spanProcessors: [
    new OpenInferenceSimpleSpanProcessor({
      exporter: new OTLPTraceExporter({
        url: ensureCollectorEndpoint("http://localhost:6006"),
      }),
      // Export only AI spans, re-rooting any left orphaned by the filter
      spanFilter: isOpenInferenceSpan,
      reparentOrphanedSpans: true,
    }),
  ],
});
```

`ensureCollectorEndpoint()` normalizes a Tracer base URL into the OTLP traces
endpoint, so pass the same URL you would give `register({ url })`.

The package root also exports `BatchSpanProcessor` and `SimpleSpanProcessor`.
They take an options object — `new BatchSpanProcessor({ exporter })` — and throw a
`TypeError` when given an exporter positionally. Batch tuning goes in the same
object:

```typescript
import {
  BatchSpanProcessor,
  ensureCollectorEndpoint,
  OTLPTraceExporter,
  register,
} from "tracer-otel";

register({
  spanProcessors: [
    new BatchSpanProcessor({
      exporter: new OTLPTraceExporter({
        url: ensureCollectorEndpoint("http://localhost:6006"),
        headers: { authorization: `Bearer ${process.env.TRACER_API_KEY}` },
      }),
      scheduledDelayMillis: 1000,
    }),
  ],
});
```

**The `/vercel` subpath has no CommonJS build** — `@arizeai/openinference-vercel`
is ESM-only, which is why these re-exports are not on the package root. From CJS,
use `LazyOpenInferenceSpanProcessor` (exported from the root), which loads the
processors via dynamic `import()` and buffers spans recorded before the load
resolves:

```typescript
new LazyOpenInferenceSpanProcessor({ exporter, batch });  // batch: boolean
```

If the module cannot be loaded at all (e.g. a bundler stripped dynamic imports),
it falls back to the plain OTel batch/simple processors and emits a diagnostic
warning: spans still reach Tracer, but AI SDK telemetry is not translated to
OpenInference. This is the processor `register()` uses by default.

## ESM vs CommonJS

**CommonJS (automatic):**

```javascript
const { register } = require("tracer-otel");
register({ projectName: "my-app" });

const OpenAI = require("openai");
```

**ESM (manual instrumentation required):**

```typescript
import { register, registerInstrumentations } from "tracer-otel";
import { OpenAIInstrumentation } from "@arizeai/openinference-instrumentation-openai";
import OpenAI from "openai";

register({ projectName: "my-app" });

const instrumentation = new OpenAIInstrumentation();
instrumentation.manuallyInstrument(OpenAI);
registerInstrumentations({ instrumentations: [instrumentation] });
```

**Why:** ESM imports are hoisted, so `manuallyInstrument()` is needed.

## Framework Integration

**Next.js (App Router):**

```typescript
// instrumentation.ts
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { register } = await import("tracer-otel");
    register({ projectName: "my-nextjs-app" });
  }
}
```

**Express.js:**

```typescript
import { register } from "tracer-otel";

register({ projectName: "my-express-app" });

const app = express();
```

## Flushing Spans Before Exit

**CRITICAL:** Spans may not be exported if still queued in the processor when your process exits. Call `provider.shutdown()` to explicitly flush before exit.

**Standard pattern:**

```typescript
const provider = register({
  projectName: "my-app",
  batch: true,
});

async function main() {
  await doWork();
  await provider.shutdown();  // Flush spans before exit
}

main().catch(async (error) => {
  console.error(error);
  await provider.shutdown();  // Flush on error too
  process.exit(1);
});
```

**Alternative:**

```typescript
// Use batch: false for immediate export (no shutdown needed)
register({
  projectName: "my-app",
  batch: false,
});
```

For production patterns including graceful termination, see `production-typescript.md`.

## Verification

1. Open Tracer UI: `http://localhost:6006`
2. Run your application
3. Check for traces in your project

**Enable diagnostic logging:**

```typescript
import { DiagLogLevel, register } from "tracer-otel";

register({
  projectName: "my-app",
  diagLogLevel: DiagLogLevel.DEBUG,
});
```

## Troubleshooting

**No traces:**
- Verify `TRACER_COLLECTOR_ENDPOINT` is correct
- Set `TRACER_API_KEY` for Tracer Cloud
- For ESM: Ensure `manuallyInstrument()` is called
- **With `batch: true`:** Call `provider.shutdown()` before exit to flush queued spans (see Flushing Spans section)

**Traces missing:**
- With `batch: true`: Call `await provider.shutdown()` before process exit to flush queued spans
- Alternative: Set `batch: false` for immediate export (no shutdown needed)

**Missing attributes:**
- Check instrumentation is registered (ESM requires manual setup)
- See `instrumentation-auto-typescript.md`

## See Also

- **Auto-instrumentation:** `instrumentation-auto-typescript.md`
- **Manual instrumentation:** `instrumentation-manual-typescript.md`
- **API docs:** https://arize-ai.github.io/phoenix/
