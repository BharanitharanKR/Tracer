/**
 * A Tracer tool type is a pre-defined tool json that pre-configures
 * a tool for a specific use case.
 *
 * They are represented using the openAIChatCompletionsToolDefinitionSchema schema.
 */

import z from "zod";

import { openAIChatCompletionsToolDefinitionSchema } from "@tracer/schemas/toolSchemas";

export const TracerToolEditorTypeSchema = z.union([
  z.literal("json"),
  z.literal("categorical_choice"),
]);

export type TracerToolEditorType = z.infer<typeof TracerToolEditorTypeSchema>;

export const CategoricalChoiceToolTypeSchema =
  openAIChatCompletionsToolDefinitionSchema.extend({
    function: openAIChatCompletionsToolDefinitionSchema.shape.function.extend({
      parameters: z.object({
        type: z.literal("object"),
        properties: z.partialRecord(
          z.union([z.literal("label"), z.literal("explanation")]),
          z.union([
            z.object({
              type: z.literal("string"),
              enum: z.array(z.string()),
              description: z.string(),
            }),
            z.object({
              type: z.literal("string"),
              description: z.string(),
            }),
          ])
        ),
        required: z.array(z.string()),
      }),
    }),
  });

export type CategoricalChoiceToolType = z.infer<
  typeof CategoricalChoiceToolTypeSchema
>;

export const CategoricalChoiceToolTypeJSONSchema = z.toJSONSchema(
  CategoricalChoiceToolTypeSchema
);

// export const TracerToolTypeSchema = z.union([CategoricalChoiceToolTypeSchema]);
