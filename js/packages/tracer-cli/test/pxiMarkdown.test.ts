import { describe, expect, it } from "vitest";

import {
  formatMarkdownForTerminal,
  resolveTracerMarkdownHref,
} from "../src/pxi/markdown";

const ESCAPE_CHARACTER = String.fromCharCode(27);
const ANSI_ESCAPE_PATTERN = new RegExp(`${ESCAPE_CHARACTER}\\[[0-9;]*m`, "g");

function stripAnsi(text: string): string {
  return text.replace(ANSI_ESCAPE_PATTERN, "");
}

describe("formatMarkdownForTerminal", () => {
  describe("resolveTracerMarkdownHref", () => {
    it("resolves root-relative links against a local Tracer endpoint", () => {
      expect(
        resolveTracerMarkdownHref({
          href: "/settings/data",
          tracerBaseUrl: "http://localhost:6006",
        })
      ).toBe("http://localhost:6006/settings/data");
    });

    it("preserves a custom Tracer base path for root-relative links", () => {
      expect(
        resolveTracerMarkdownHref({
          href: "/settings/data",
          tracerBaseUrl: "https://example.com/phoenix",
        })
      ).toBe("https://example.com/phoenix/settings/data");
    });

    it("resolves relative links against the Tracer base path", () => {
      expect(
        resolveTracerMarkdownHref({
          href: "settings/data",
          tracerBaseUrl: "https://example.com/phoenix",
        })
      ).toBe("https://example.com/phoenix/settings/data");
      expect(
        resolveTracerMarkdownHref({
          href: "./settings/data",
          tracerBaseUrl: "https://example.com/phoenix",
        })
      ).toBe("https://example.com/phoenix/settings/data");
    });

    it("preserves query strings and hashes", () => {
      expect(
        resolveTracerMarkdownHref({
          href: "/projects/1?tab=traces#span",
          tracerBaseUrl: "https://example.com/phoenix/",
        })
      ).toBe("https://example.com/phoenix/projects/1?tab=traces#span");
    });

    it("leaves external and special links unchanged", () => {
      const unchangedHrefs = [
        "https://external.example/path",
        "http://external.example/path",
        "mailto:support@example.com",
        "tel:+15555555555",
        "//cdn.example.com/file",
        "#section",
      ];

      for (const href of unchangedHrefs) {
        expect(
          resolveTracerMarkdownHref({
            href,
            tracerBaseUrl: "https://example.com/phoenix",
          })
        ).toBe(href);
      }
    });

    it("leaves links unchanged when the Tracer base URL is invalid", () => {
      expect(
        resolveTracerMarkdownHref({
          href: "/settings/data",
          tracerBaseUrl: "not a url",
        })
      ).toBe("/settings/data");
    });
  });

  it("formats markdown pipe tables as terminal tables", () => {
    const formatted = formatMarkdownForTerminal({
      text: [
        "Here are the projects:",
        "",
        "| Name | Traces |",
        "| --- | ---: |",
        "| default | 12 |",
        "| staging | 3 |",
      ].join("\n"),
      maxWidth: 80,
    });

    const strippedAnsi = stripAnsi(formatted);

    expect(strippedAnsi).toContain("Here are the projects:");
    expect(strippedAnsi).toContain("┌");
    expect(strippedAnsi).toContain("│ Name");
    expect(strippedAnsi).toContain("│ default");
    expect(strippedAnsi).not.toContain("| --- |");
  });

  it("renders markdown lists without raw markdown markers", () => {
    const formatted = formatMarkdownForTerminal({
      text: "- one\n- two",
      maxWidth: 80,
    });

    expect(formatted).toContain("one");
    expect(formatted).toContain("two");
    expect(formatted).not.toContain("- one");
  });

  it("renders Tracer-relative markdown links as absolute terminal links", () => {
    const formatted = stripAnsi(
      formatMarkdownForTerminal({
        text: "[Data retention](/settings/data)",
        maxWidth: 80,
        tracerBaseUrl: "https://example.com/phoenix",
      })
    );

    expect(formatted).toContain("Data retention");
    expect(formatted).toContain("https://example.com/phoenix/settings/data");
    expect(formatted).not.toContain("](/settings/data)");
  });

  it("renders Tracer-relative markdown links inside tables as absolute terminal links", () => {
    const formatted = formatMarkdownForTerminal({
      text: [
        "| Trace | Status |",
        "| --- | --- |",
        "| [246bd1ec…](/tracing/traces/246bd1ece51db84035aeb1d9f37268bd) | OK |",
      ].join("\n"),
      maxWidth: 160,
      tracerBaseUrl: "http://localhost:6006",
    });
    const strippedAnsi = stripAnsi(formatted);

    expect(strippedAnsi).toContain(
      "246bd1ec… (http://localhost:6006/tracing/traces/246bd1ece51db84035aeb1d9f37268bd)"
    );
    expect(strippedAnsi).toContain("246bd1ec…");
    expect(strippedAnsi).not.toContain("[246bd1ec…]");
    expect(strippedAnsi).not.toContain("](/tracing/traces/");
  });

  it("does not rewrite links inside fenced code blocks", () => {
    const formatted = stripAnsi(
      formatMarkdownForTerminal({
        text: ["```md", "[Data retention](/settings/data)", "```"].join("\n"),
        maxWidth: 80,
        tracerBaseUrl: "https://example.com/phoenix",
      })
    );

    expect(formatted).toContain("[Data retention](/settings/data)");
    expect(formatted).not.toContain(
      "https://example.com/phoenix/settings/data"
    );
  });
});
