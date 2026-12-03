import { describe, expect, it } from "vitest";

import { buildUserMessageMetadata } from "../userMessageMetadata";

describe("buildUserMessageMetadata", () => {
  it("stamps the browser clock with an offset datetime and IANA timezone", () => {
    const { tracer } = buildUserMessageMetadata();

    if (tracer?.type !== "user") {
      throw new Error("expected user metadata under the tracer namespace");
    }
    expect(tracer.currentDateTime).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:?\d{2})$/
    );
    expect(tracer.timeZone).toBeTruthy();
  });
});
