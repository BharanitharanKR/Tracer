import { register } from "tracer-otel";

// Tracer base URL; register() appends the OTLP /v1/traces path.
const ENDPOINT = process.env.TRACER_ENDPOINT ?? process.env.TRACER_HOST;
const PROJECT_NAME = "experiments-tutorial-ts";

if (!ENDPOINT) {
  // eslint-disable-next-line no-console
  console.warn("⚠️  TRACER_ENDPOINT not set, tracing will not be enabled");
} else {
  register({
    url: ENDPOINT,
    projectName: PROJECT_NAME,
    apiKey: process.env.TRACER_API_KEY,
    batch: false,
  });
}
