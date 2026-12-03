import type z from "zod";

import { toolCallPartSchema } from "./messagePartSchemas";

export const tracerToolCallSchema = toolCallPartSchema;

export type TracerToolCall = z.infer<typeof tracerToolCallSchema>;
