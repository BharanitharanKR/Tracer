import z from "zod";

import type { PromptToolChoice } from "../../../types/prompts";
import { schemaMatches } from "../../../utils/schemaMatches";

/**
 * Tracer's tool choice schema
 */
export const tracerToolChoiceSchema = schemaMatches<PromptToolChoice>()(
  z.union([
    z.object({
      type: z.literal("none"),
    }),
    z.object({
      type: z.literal("zero_or_more"),
    }),
    z.object({
      type: z.literal("one_or_more"),
    }),
    z.object({
      type: z.literal("specific_function"),
      function_name: z.string(),
    }),
  ])
);

export type TracerToolChoice = z.infer<typeof tracerToolChoiceSchema>;
