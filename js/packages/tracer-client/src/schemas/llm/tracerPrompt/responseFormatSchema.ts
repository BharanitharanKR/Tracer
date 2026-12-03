import z from "zod";

import type { PromptResponseFormat } from "../../../types/prompts";
import { schemaMatches } from "../../../utils/schemaMatches";

/**
 * Tracer response format schema
 */
export const tracerResponseFormatSchema =
  schemaMatches<PromptResponseFormat>()(
    z.object({
      type: z.literal("json_schema"),
      json_schema: z.object({
        name: z.string(),
        description: z.string().optional(),
        schema: z.record(z.string(), z.unknown()).optional(),
        strict: z.boolean().optional(),
      }),
    })
  );

export type TracerResponseFormat = z.infer<typeof tracerResponseFormatSchema>;
