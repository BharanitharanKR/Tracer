import { DEFAULT_TRACER_BASE_URL } from "tracer-config";

/**
 * The base URL that mock handlers are registered against by default. This
 * matches the default base URL of `tracer-client`, so tests that
 * point the client at a local Tracer server work without extra wiring.
 */
export const DEFAULT_MOCK_BASE_URL = DEFAULT_TRACER_BASE_URL;
