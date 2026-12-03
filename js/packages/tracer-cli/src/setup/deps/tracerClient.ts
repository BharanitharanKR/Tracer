/**
 * The Tracer API capability: a factory for typed clients, so steps never
 * construct one from ambient config. Tests inject a fake transport beneath
 * the same real client.
 */

import type { TracerClient } from "tracer-client";

import { createTracerClient } from "../../client";

export interface TracerClientArgs {
  /** Normalized origin, no trailing slash. */
  endpoint: string;
  /** Omitted for the unauthenticated auth probe. */
  apiKey?: string;
}

export type TracerClientFactory = (args: TracerClientArgs) => TracerClient;

/**
 * `apiUrl` is the hidden `--api-url` dev override: it reroutes setup's own
 * API traffic while user-facing values — hand-off files, px profile, traces
 * URLs — keep the endpoint the user chose.
 */
export function createTracerClientFactory({
  apiUrl,
}: {
  apiUrl?: string;
} = {}): TracerClientFactory {
  return ({ endpoint, apiKey }) =>
    createTracerClient({
      config: { endpoint: apiUrl ?? endpoint, apiKey },
    });
}
