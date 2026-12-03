import { clearTracerConnectionEnvForTesting } from "tracer-config";
import { beforeEach, describe, expect, it, vi } from "vitest";

const exporterState = vi.hoisted(() => ({
  url: undefined as string | undefined,
}));

vi.mock("@opentelemetry/exporter-trace-otlp-proto", () => ({
  OTLPTraceExporter: class {
    constructor(options: { url?: string }) {
      exporterState.url = options.url;
    }

    export(): void {}

    shutdown(): Promise<void> {
      return Promise.resolve();
    }
  },
}));

import {
  getDefaultSpanProcessor,
  resetTraceExportSourceLogForTesting,
} from "../src/register";

/**
 * # Endpoint resolution conformance table
 *
 * The same rows asserted in `tracer-config` (which owns the table's
 * documentation) and `tracer-client`, here pinning the column this
 * package decides: the URL spans are actually POSTed to. A row that disagrees
 * across packages or languages is the drift this table exists to catch.
 */
export interface EndpointConformanceRow {
  /** Human-readable environment description; also the test name. */
  name: string;
  /** Process environment variables set for the row. */
  env: Record<string, string>;
  /** Resolved API base URL, or `undefined` when no variable supplies one. */
  apiBaseUrl?: string;
  /** Raw value trace export resolved, before the OTLP path is applied. */
  traceExportEndpoint?: string;
  /** How the resolved trace-export value is treated. */
  traceExportShape?: "base-or-full" | "fully-qualified";
  /** Final OTLP export URL, including the localhost default. */
  traceExportUrl: string;
}

const DEFAULT_TRACE_EXPORT_URL = "http://localhost:6006/v1/traces";

export const ENDPOINT_RESOLUTION_CONFORMANCE_TABLE: EndpointConformanceRow[] = [
  {
    name: "nothing set",
    env: {},
    apiBaseUrl: undefined,
    traceExportEndpoint: undefined,
    traceExportUrl: DEFAULT_TRACE_EXPORT_URL,
  },
  {
    name: "TRACER_ENDPOINT only",
    env: { TRACER_ENDPOINT: "http://api" },
    apiBaseUrl: "http://api",
    traceExportEndpoint: "http://api",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://api/v1/traces",
  },
  {
    name: "TRACER_COLLECTOR_ENDPOINT only",
    env: { TRACER_COLLECTOR_ENDPOINT: "http://col" },
    apiBaseUrl: "http://col",
    traceExportEndpoint: "http://col",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://col/v1/traces",
  },
  {
    name: "TRACER_ENDPOINT and TRACER_COLLECTOR_ENDPOINT",
    env: {
      TRACER_ENDPOINT: "http://api",
      TRACER_COLLECTOR_ENDPOINT: "http://col",
    },
    apiBaseUrl: "http://api",
    traceExportEndpoint: "http://col",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://col/v1/traces",
  },
  {
    name: "TRACER_BASE_URL only",
    env: { TRACER_BASE_URL: "http://base" },
    apiBaseUrl: "http://base",
    traceExportEndpoint: undefined,
    traceExportUrl: DEFAULT_TRACE_EXPORT_URL,
  },
  {
    name: "TRACER_BASE_URL and TRACER_COLLECTOR_ENDPOINT",
    env: {
      TRACER_BASE_URL: "http://base",
      TRACER_COLLECTOR_ENDPOINT: "http://col",
    },
    apiBaseUrl: "http://col",
    traceExportEndpoint: "http://col",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://col/v1/traces",
  },
  {
    name: "TRACER_BASE_URL and TRACER_ENDPOINT",
    env: { TRACER_BASE_URL: "http://base", TRACER_ENDPOINT: "http://api" },
    apiBaseUrl: "http://api",
    traceExportEndpoint: "http://api",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://api/v1/traces",
  },
  {
    name: "TRACER_COLLECTOR_ENDPOINT carrying the OTLP path",
    env: { TRACER_COLLECTOR_ENDPOINT: "http://col/v1/traces" },
    apiBaseUrl: "http://col",
    traceExportEndpoint: "http://col/v1/traces",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://col/v1/traces",
  },
  {
    name: "OTEL_EXPORTER_OTLP_ENDPOINT only",
    env: { OTEL_EXPORTER_OTLP_ENDPOINT: "http://otlp" },
    apiBaseUrl: "http://otlp",
    traceExportEndpoint: "http://otlp",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://otlp/v1/traces",
  },
  {
    name: "TRACER_COLLECTOR_ENDPOINT outranks OTEL_EXPORTER_OTLP_ENDPOINT",
    env: {
      TRACER_COLLECTOR_ENDPOINT: "http://col",
      OTEL_EXPORTER_OTLP_ENDPOINT: "http://otlp",
    },
    apiBaseUrl: "http://col",
    traceExportEndpoint: "http://col",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://col/v1/traces",
  },
  {
    name: "TRACER_ENDPOINT and OTEL_EXPORTER_OTLP_ENDPOINT split the concerns",
    env: {
      TRACER_ENDPOINT: "http://api",
      OTEL_EXPORTER_OTLP_ENDPOINT: "http://otlp",
    },
    apiBaseUrl: "http://api",
    traceExportEndpoint: "http://otlp",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://otlp/v1/traces",
  },
  {
    name: "OTEL_EXPORTER_OTLP_ENDPOINT outranks TRACER_BASE_URL",
    env: {
      OTEL_EXPORTER_OTLP_ENDPOINT: "http://otlp",
      TRACER_BASE_URL: "http://base",
    },
    apiBaseUrl: "http://otlp",
    traceExportEndpoint: "http://otlp",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://otlp/v1/traces",
  },
  {
    name: "OTEL_EXPORTER_OTLP_ENDPOINT carrying the OTLP path",
    env: { OTEL_EXPORTER_OTLP_ENDPOINT: "http://otlp/v1/traces" },
    apiBaseUrl: "http://otlp",
    traceExportEndpoint: "http://otlp/v1/traces",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://otlp/v1/traces",
  },
  {
    name: "OTEL_EXPORTER_OTLP_TRACES_ENDPOINT is exported to verbatim",
    env: { OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: "http://otlp/custom/traces" },
    apiBaseUrl: undefined,
    traceExportEndpoint: "http://otlp/custom/traces",
    traceExportShape: "fully-qualified",
    traceExportUrl: "http://otlp/custom/traces",
  },
  {
    name: "TRACER_COLLECTOR_ENDPOINT outranks OTEL_EXPORTER_OTLP_TRACES_ENDPOINT",
    env: {
      TRACER_COLLECTOR_ENDPOINT: "http://col",
      OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: "http://otlp/custom/traces",
    },
    apiBaseUrl: "http://col",
    traceExportEndpoint: "http://col",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://col/v1/traces",
  },
  {
    name: "OTEL_EXPORTER_OTLP_TRACES_ENDPOINT outranks TRACER_ENDPOINT",
    env: {
      TRACER_ENDPOINT: "http://api",
      OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: "http://otlp/custom/traces",
    },
    apiBaseUrl: "http://api",
    traceExportEndpoint: "http://otlp/custom/traces",
    traceExportShape: "fully-qualified",
    traceExportUrl: "http://otlp/custom/traces",
  },
  {
    name: "OTEL_EXPORTER_OTLP_TRACES_ENDPOINT outranks OTEL_EXPORTER_OTLP_ENDPOINT",
    env: {
      OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: "http://otlp/custom/traces",
      OTEL_EXPORTER_OTLP_ENDPOINT: "http://otlp",
    },
    apiBaseUrl: "http://otlp",
    traceExportEndpoint: "http://otlp/custom/traces",
    traceExportShape: "fully-qualified",
    traceExportUrl: "http://otlp/custom/traces",
  },
  {
    name: "an empty TRACER_ENDPOINT counts as unset",
    env: { TRACER_ENDPOINT: "" },
    apiBaseUrl: undefined,
    traceExportEndpoint: undefined,
    traceExportUrl: DEFAULT_TRACE_EXPORT_URL,
  },
  {
    name: "an empty TRACER_ENDPOINT falls through to TRACER_COLLECTOR_ENDPOINT",
    env: { TRACER_ENDPOINT: "", TRACER_COLLECTOR_ENDPOINT: "http://col" },
    apiBaseUrl: "http://col",
    traceExportEndpoint: "http://col",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://col/v1/traces",
  },
  {
    name: "an empty TRACER_COLLECTOR_ENDPOINT falls through to TRACER_ENDPOINT",
    env: { TRACER_COLLECTOR_ENDPOINT: "", TRACER_ENDPOINT: "http://api" },
    apiBaseUrl: "http://api",
    traceExportEndpoint: "http://api",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://api/v1/traces",
  },
  {
    name: "a whitespace-only TRACER_ENDPOINT falls through to TRACER_HOST",
    env: { TRACER_ENDPOINT: "   ", TRACER_HOST: "http://legacy" },
    apiBaseUrl: "http://legacy",
    traceExportEndpoint: undefined,
    traceExportUrl: DEFAULT_TRACE_EXPORT_URL,
  },
  {
    name: "a bare TRACER_HOST bind address with TRACER_PORT",
    env: { TRACER_HOST: "0.0.0.0", TRACER_PORT: "7007" },
    apiBaseUrl: "http://127.0.0.1:7007",
    traceExportEndpoint: undefined,
    traceExportUrl: DEFAULT_TRACE_EXPORT_URL,
  },
  {
    name: "a bare TRACER_HOST without a port",
    env: { TRACER_HOST: "tracer.internal" },
    apiBaseUrl: "http://tracer.internal:6006",
    traceExportEndpoint: undefined,
    traceExportUrl: DEFAULT_TRACE_EXPORT_URL,
  },
  {
    name: "TRACER_COLLECTOR_ENDPOINT outranks the legacy TRACER_HOST",
    env: {
      TRACER_HOST: "http://legacy",
      TRACER_COLLECTOR_ENDPOINT: "http://col",
    },
    apiBaseUrl: "http://col",
    traceExportEndpoint: "http://col",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://col/v1/traces",
  },
  {
    name: "a trailing slash after the OTLP path",
    env: { TRACER_COLLECTOR_ENDPOINT: "http://col/v1/traces/" },
    apiBaseUrl: "http://col",
    traceExportEndpoint: "http://col/v1/traces/",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://col/v1/traces",
  },
  {
    name: "a doubled separator before the OTLP path",
    env: { TRACER_COLLECTOR_ENDPOINT: "http://col//v1/traces" },
    apiBaseUrl: "http://col",
    traceExportEndpoint: "http://col//v1/traces",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://col/v1/traces",
  },
  {
    name: "a query string after the OTLP path",
    env: { TRACER_COLLECTOR_ENDPOINT: "http://col/v1/traces?tenant=a" },
    apiBaseUrl: "http://col?tenant=a",
    traceExportEndpoint: "http://col/v1/traces?tenant=a",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://col/v1/traces?tenant=a",
  },
  {
    // URL paths are case-sensitive, so an upper-case path is somebody's real
    // route rather than the OTLP one: it is neither stripped nor treated as
    // already carrying the traces path.
    name: "an upper-case /V1/traces path is left alone",
    env: { TRACER_COLLECTOR_ENDPOINT: "http://col/V1/traces" },
    apiBaseUrl: "http://col/V1/traces",
    traceExportEndpoint: "http://col/V1/traces",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://col/V1/traces/v1/traces",
  },
  {
    name: "a path prefix before the OTLP path is preserved",
    env: { TRACER_COLLECTOR_ENDPOINT: "http://col/api/v1/traces" },
    apiBaseUrl: "http://col/api",
    traceExportEndpoint: "http://col/api/v1/traces",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://col/api/v1/traces",
  },
  {
    name: "a trailing slash on TRACER_ENDPOINT is kept for API access",
    env: { TRACER_ENDPOINT: "http://api/" },
    apiBaseUrl: "http://api/",
    traceExportEndpoint: "http://api/",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://api/v1/traces",
  },
  {
    // TRACER_ENDPOINT is defined as a base URL, so a suffixed value is a
    // mistake that is honored as written rather than silently rewritten.
    name: "an OTLP path on TRACER_ENDPOINT is not stripped",
    env: { TRACER_ENDPOINT: "http://api/v1/traces" },
    apiBaseUrl: "http://api/v1/traces",
    traceExportEndpoint: "http://api/v1/traces",
    traceExportShape: "base-or-full",
    traceExportUrl: "http://api/v1/traces",
  },
];

/** Every variable any row sets, so one row cannot leak into the next. */
const CONFORMANCE_TABLE_ENV_KEYS = [
  ...new Set(
    ENDPOINT_RESOLUTION_CONFORMANCE_TABLE.flatMap((row) => Object.keys(row.env))
  ),
];

describe("endpoint resolution conformance table", () => {
  beforeEach(() => {
    process.env.TRACER_DISCOVER_CONFIG = "false";
    clearTracerConnectionEnvForTesting();
    for (const envKey of CONFORMANCE_TABLE_ENV_KEYS) {
      delete process.env[envKey];
    }
    exporterState.url = undefined;
    resetTraceExportSourceLogForTesting();
    // Resolving below TRACER_COLLECTOR_ENDPOINT logs which variable won; the
    // message itself is asserted in register.test.ts.
    vi.spyOn(console, "info").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  for (const row of ENDPOINT_RESOLUTION_CONFORMANCE_TABLE) {
    it(`exports traces to the URL resolved from ${row.name}`, () => {
      Object.assign(process.env, row.env);
      getDefaultSpanProcessor({ batch: false });
      expect(exporterState.url).toBe(row.traceExportUrl);
    });
  }
});
