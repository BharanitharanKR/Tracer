import { ConnectedMarkdownBlock } from "@tracer/components/markdown";
import { assertUnreachable } from "@tracer/typeUtils";

import { ReadonlyJSONBlock } from "../ReadonlyJSONBlock";
import type { SpanIOValue } from "./types";

/**
 * Renders a span input / output value according to its mime type — JSON gets a
 * readonly JSON block, text gets a markdown block.
 */
export function MimeTypeCodeBlock({ value, mimeType }: SpanIOValue) {
  switch (mimeType) {
    case "json":
      return <ReadonlyJSONBlock>{value}</ReadonlyJSONBlock>;
    case "text":
      return <ConnectedMarkdownBlock>{value}</ConnectedMarkdownBlock>;
    default:
      return assertUnreachable(mimeType);
  }
}
