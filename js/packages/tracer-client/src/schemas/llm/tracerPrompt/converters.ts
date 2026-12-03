import { assertUnreachable } from "../../../utils/assertUnreachable";
import { safelyStringifyJSON } from "../../../utils/safelyStringifyJSON";
import { jsonSchemaZodSchema } from "../../jsonSchema";
import type { OpenAIChatPartText } from "../openai/messagePartSchemas";
import type { OpenAIMessage } from "../openai/messageSchemas";
import type { OpenAIResponseFormat } from "../openai/responseFormatSchema";
import type { OpenAIToolCall } from "../openai/toolCallSchemas";
import type { OpenaiToolChoice } from "../openai/toolChoiceSchemas";
import type { OpenAIToolDefinition } from "../openai/toolSchemas";
import type { ToolCallPart, ToolResultPart } from "./messagePartSchemas";
import {
  asToolResultPart,
  tracerContentPartSchema,
} from "./messagePartSchemas";
import { tracerMessageSchema } from "./messageSchemas";
import { tracerResponseFormatSchema } from "./responseFormatSchema";
import { tracerToolCallSchema } from "./toolCallSchemas";
import { tracerToolChoiceSchema } from "./toolChoiceSchemas";
import { tracerToolFunctionDefinitionSchema } from "./toolSchemas";

/*
 * Conversion Functions
 *
 * These follow a hub-and-spoke model where OpenAI is the hub format.
 * All conversions between different formats go through OpenAI as an intermediate step.
 */

export const tracerMessagePartToOpenAI = tracerContentPartSchema.transform(
  (part) => {
    const type = part.type;
    switch (type) {
      case "text":
        return {
          type: "text",
          text: part.text,
        } satisfies OpenAIChatPartText;
      case "tool_call":
        return null;
      case "tool_result":
        return null;
      default:
        return assertUnreachable(type);
    }
  }
);

/**
 * Spoke → Hub: Convert a Prompt message to OpenAI format
 */
export const tracerMessageToOpenAI = tracerMessageSchema.transform(
  (prompt) => {
    const content =
      typeof prompt.content == "string"
        ? [{ type: "text", text: prompt.content }]
        : prompt.content;
    // Special handling for TOOL role messages
    if (prompt.role === "tool") {
      const toolResult = content
        .map((part) => asToolResultPart(part))
        .find((part): part is ToolResultPart => !!part);

      if (!toolResult) {
        throw new Error("TOOL role message must have a ToolResultContentPart");
      }

      return {
        role: "tool",
        content:
          typeof toolResult.tool_result === "string"
            ? toolResult.tool_result
            : safelyStringifyJSON(toolResult.tool_result).json || "",
        tool_call_id: toolResult.tool_call_id,
      } satisfies OpenAIMessage;
    }

    // Handle other roles
    const role = prompt.role;
    switch (role) {
      case "system":
      case "developer":
        return {
          role: "system",
          content: content
            .map((part) => tracerMessagePartToOpenAI.parse(part))
            .filter(
              (part): part is OpenAIChatPartText =>
                part !== null && part.type === "text"
            ),
        } satisfies OpenAIMessage;
      case "user":
        return {
          role: "user",
          content: content
            .map((part) => tracerMessagePartToOpenAI.parse(part))
            .filter(
              (part): part is OpenAIChatPartText =>
                part !== null && part.type === "text"
            ),
        } satisfies OpenAIMessage;
      case "assistant":
      case "ai":
      case "model":
        return {
          role: "assistant",
          content: content
            .map((part) => tracerMessagePartToOpenAI.parse(part))
            .filter(
              (part): part is OpenAIChatPartText =>
                part !== null && part.type === "text"
            ),
          tool_calls: content.some((part) => part.type === "tool_call")
            ? content
                .filter(
                  (part): part is ToolCallPart => part.type === "tool_call"
                )
                .map((part) => tracerToolCallToOpenAI.parse(part))
                .filter((part): part is OpenAIToolCall => part !== null)
            : undefined,
        } satisfies OpenAIMessage;
      default:
        return assertUnreachable(role);
    }
  }
);

export const tracerResponseFormatToOpenAI =
  tracerResponseFormatSchema.transform(
    (tracer): OpenAIResponseFormat => ({
      type: "json_schema",
      json_schema: {
        name: tracer.json_schema.name,
        description: tracer.json_schema.description,
        schema: jsonSchemaZodSchema.parse(tracer.json_schema.schema),
        ...(tracer.json_schema.strict !== undefined && {
          strict: tracer.json_schema.strict,
        }),
      },
    })
  );

export const tracerToolCallToOpenAI = tracerToolCallSchema.transform(
  (prompt): OpenAIToolCall => ({
    type: "function",
    id: prompt.tool_call_id,
    function: {
      ...prompt.tool_call,
      arguments:
        typeof prompt.tool_call.arguments === "string"
          ? prompt.tool_call.arguments
          : (safelyStringifyJSON(prompt.tool_call.arguments).json ?? ""),
    },
  })
);

export const tracerToolDefinitionToOpenAI =
  tracerToolFunctionDefinitionSchema.transform(
    (tracer): OpenAIToolDefinition => ({
      type: "function",
      function: {
        name: tracer.function.name,
        description: tracer.function.description,
        parameters: jsonSchemaZodSchema.parse(tracer.function.parameters),
      },
    })
  );

export const tracerToolChoiceToOpenAI = tracerToolChoiceSchema.transform(
  (tracer): OpenaiToolChoice => {
    switch (tracer.type) {
      case "none":
        return "none";
      case "zero_or_more":
        return "auto";
      case "one_or_more":
        return "required";
      case "specific_function":
        return { type: "function", function: { name: tracer.function_name } };
      default:
        return assertUnreachable(tracer);
    }
  }
);
