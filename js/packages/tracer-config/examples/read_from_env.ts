/* eslint-disable no-console */
/**
 * Prints the Tracer configuration resolved from the environment.
 *
 * Values come from process environment variables, falling back to the nearest
 * `.env.tracer` file — discovered by walking up from the current working
 * directory. Process values always win; set `TRACER_DISCOVER_CONFIG=false`
 * to disable file discovery.
 *
 * Try it from the package root:
 *
 * ```bash
 * printf 'TRACER_COLLECTOR_ENDPOINT=http://localhost:6006\nTRACER_PROJECT=demo\n' > .env.tracer
 * chmod 600 .env.tracer
 * npx tsx examples/read_from_env.ts
 * rm .env.tracer
 * ```
 */

import { getEnvironmentConfig } from "../src";

console.log(getEnvironmentConfig());
