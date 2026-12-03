import type { UIMessage } from "ai";

import type { components } from "@tracer/api/__generated__/v1";

export type TracerAssistantMessageMetadata =
  components["schemas"]["TracerAssistantMessageMetadata"];

export type TracerUserMessageMetadata =
  components["schemas"]["TracerUserMessageMetadata"];

export type AgentMessageMetadata = NonNullable<
  components["schemas"]["TracerUIMessage"]["metadata"]
>;

/** Wire schema of the transient `data-session-summary` stream chunk. */
type SessionSummaryChunk = components["schemas"]["SessionSummaryChunk"];
type TranscriptPersistedChunk =
  components["schemas"]["TranscriptPersistedChunk"];
type AgentErrorChunk = components["schemas"]["AgentErrorChunk"];

/**
 * Payloads of the custom `data-*` chunks the backend chat route streams
 * alongside the message. Keys are the chunk type without the `data-` prefix.
 */
type AgentUIDataTypes = {
  error: AgentErrorChunk["data"];
  "session-summary": SessionSummaryChunk["data"];
  "transcript-persisted": TranscriptPersistedChunk["data"];
};

/**
 * AI SDK `UIMessage` parameterized with the backend's wire schemas, sourced
 * from the generated OpenAPI types.
 */
export type AgentUIMessage = UIMessage<AgentMessageMetadata, AgentUIDataTypes>;

/** A single part of an {@link AgentUIMessage}. */
export type AgentUIMessagePart = AgentUIMessage["parts"][number];

/** Narrow a message's metadata to the assistant shape. */
export function getAssistantMessageMetadata(
  message: AgentUIMessage
): TracerAssistantMessageMetadata | undefined {
  const tracerMetadata = message.metadata?.tracer;
  return tracerMetadata?.type === "assistant" ? tracerMetadata : undefined;
}

/** Whether a user-role transcript message is a durable compaction point. */
export function isCompactionMessage(message: AgentUIMessage): boolean {
  const tracerMetadata = message.metadata?.tracer;
  return (
    message.role === "user" &&
    tracerMetadata?.type === "user" &&
    tracerMetadata.isCompactionMessage === true
  );
}

/** Return the text content stored in a durable compaction message. */
export function getCompactionSummary(message: AgentUIMessage): string {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("\n");
}
