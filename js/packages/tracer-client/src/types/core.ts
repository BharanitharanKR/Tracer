import type { TracerClient } from "../client";
/**
 * A uniquely identifiable node in Tracer
 */
export interface Node {
  id: string;
}

export interface ClientFn {
  /**
   * An instance of the Tracer client.
   * If not provided, the client will be created using the default configuration.
   */
  client?: TracerClient;
}
