/**
 * Tracer Tracing Tutorial - Instrumentation Setup
 *
 * This file configures OpenTelemetry to send traces to Tracer.
 * Import this file at the top of each tutorial script to enable tracing.
 */

import { register } from "tracer-otel";

// Register with Tracer - this handles all the OpenTelemetry boilerplate
export const provider = register({
  projectName: "support-bot",
  // Optional: set batch to false for immediate span delivery during development
  batch: false,
});

console.log("✅ Tracer tracing enabled");
console.log(`   Project: support-bot`);
console.log("");
