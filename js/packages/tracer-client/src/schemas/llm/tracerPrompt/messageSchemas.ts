import z from "zod";

import type { PromptChatMessage } from "../../../types/prompts";
import { schemaMatches } from "../../../utils/schemaMatches";
import { tracerContentPartSchema } from "./messagePartSchemas";

/**
 *
 * Prompt Message Schemas
 *
 */

export const tracerMessageRoleSchema = z.enum([
  "system",
  "developer",
  "user",
  "assistant",
  "model",
  "ai",
  "tool",
]);

export type TracerMessageRole = z.infer<typeof tracerMessageRoleSchema>;

export const tracerMessageSchema = schemaMatches<PromptChatMessage>()(
  z.object({
    role: tracerMessageRoleSchema,
    content: z.union([z.string(), tracerContentPartSchema.array()]),
  })
);

export type TracerMessage = z.infer<typeof tracerMessageSchema>;

export const tracerMessagesSchema = z.array(tracerMessageSchema);
