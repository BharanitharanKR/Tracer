/**
 * Tracer Tracing Instrumentation Setup
 *
 * This file configures OpenTelemetry to send traces to Tracer.
 * Import this file at the top of your application to enable tracing.
 */

import { register } from "tracer-otel";

// Set OpenTelemetry attribute value length limit BEFORE any imports
// This must be set before OpenTelemetry initializes to prevent truncation
if (!process.env.OTEL_ATTRIBUTE_VALUE_LENGTH_LIMIT) {
  process.env.OTEL_ATTRIBUTE_VALUE_LENGTH_LIMIT = "25000";
}

// Register with Tracer - this handles all the OpenTelemetry boilerplate
export const provider = register({
  projectName: process.env.TRACER_PROJECT_NAME || "langchain-travel-agent",
  // Optional: set batch to false for immediate span delivery during development
  batch: false,
});

console.log("✅ Tracer tracing enabled");
console.log(
  `   Project: ${process.env.TRACER_PROJECT_NAME || "langchain-travel-agent"}`
);
console.log("");
