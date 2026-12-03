import z from "zod";

import type { PromptToolFunction } from "../../../types/prompts";
import { schemaMatches } from "../../../utils/schemaMatches";

/**
 * The Tracer tool definition schema
 */
export const tracerToolFunctionDefinitionSchema =
  schemaMatches<PromptToolFunction>()(
    z.object({
      type: z.literal("function"),
      function: z.object({
        name: z.string(),
        description: z.string().optional(),
        parameters: z.record(z.string(), z.unknown()).optional(),
        strict: z.boolean().optional(),
      }),
    })
  );

export type TracerToolDefinition = z.infer<
  typeof tracerToolFunctionDefinitionSchema
>;
