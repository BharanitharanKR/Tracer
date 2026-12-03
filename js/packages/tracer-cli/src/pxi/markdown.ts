import { Marked, type Token } from "marked";
import { markedTerminal } from "marked-terminal";

/**
 * Render assistant markdown for the terminal.
 *
 * Wraps `marked` + `marked-terminal` to turn markdown into ANSI-styled text
 * that fits the current terminal width. It also rewrites relative links against
 * the Tracer base URL so links the agent emits (e.g. `/projects/123`) become
 * clickable absolute URLs pointing at the right Tracer instance.
 */

// There is only ever one terminal width in play at a time, so a single cached
// renderer is enough to avoid re-registering the marked-terminal extension on
// every render. Rebuild it only when the width actually changes (e.g. resize),
// which keeps this bounded instead of accumulating an entry per resize.
let cachedRenderer: { width: number; renderer: Marked } | null = null;

/**
 * Whether an href should be left untouched: fragment (`#`), protocol-relative
 * (`//`), or already carrying a scheme (`https:`, `mailto:`, …). Only truly
 * relative paths get resolved against the Tracer base URL.
 */
function isAbsoluteOrSpecialHref(href: string): boolean {
  return (
    href.startsWith("#") ||
    href.startsWith("//") ||
    /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(href)
  );
}

function getTracerBaseUrl(tracerBaseUrl?: string): URL | null {
  const trimmedBaseUrl = tracerBaseUrl?.trim();
  if (!trimmedBaseUrl) {
    return null;
  }
  try {
    return new URL(trimmedBaseUrl);
  } catch {
    return null;
  }
}

function getOrigin(url: URL): string {
  return `${url.protocol}//${url.host}`;
}

function getNormalizedBasePath(url: URL): string {
  return url.pathname === "/" ? "" : url.pathname.replace(/\/+$/, "");
}

/**
 * Resolve a markdown link/image href against the Tracer base URL.
 *
 * Absolute, fragment, and protocol-relative hrefs pass through unchanged, as
 * does any href when no (valid) base URL is configured. Root-relative paths
 * (`/foo`) are joined onto the base URL's path prefix so a Tracer deployed
 * under a sub-path still produces correct links; other relative paths resolve
 * against the base path as usual.
 */
export function resolveTracerMarkdownHref({
  href,
  tracerBaseUrl,
}: {
  href: string;
  tracerBaseUrl?: string;
}): string {
  const trimmedHref = href.trim();
  if (!trimmedHref || isAbsoluteOrSpecialHref(trimmedHref)) {
    return href;
  }

  const baseUrl = getTracerBaseUrl(tracerBaseUrl);
  if (!baseUrl) {
    return href;
  }

  const origin = getOrigin(baseUrl);
  const basePath = getNormalizedBasePath(baseUrl);
  if (trimmedHref.startsWith("/")) {
    return new URL(`${basePath}${trimmedHref}`, origin).toString();
  }

  return new URL(trimmedHref, `${origin}${basePath}/`).toString();
}

function absolutizeMarkdownLinkToken({
  token,
  tracerBaseUrl,
}: {
  token: Token;
  tracerBaseUrl?: string;
}) {
  if (token.type !== "link" && token.type !== "image") {
    return;
  }
  token.href = resolveTracerMarkdownHref({
    href: token.href,
    tracerBaseUrl,
  });
}

/**
 * Get a `marked` renderer configured for the given terminal width, reusing the
 * cached one when the width is unchanged (see {@link cachedRenderer}). Text
 * reflow is disabled so the agent's own line breaks are preserved.
 */
function getMarkedRenderer(width: number): Marked {
  if (cachedRenderer?.width === width) {
    return cachedRenderer.renderer;
  }
  const renderer = new Marked();
  renderer.use(
    markedTerminal(Number.isFinite(width) ? { width, reflowText: false } : {})
  );
  cachedRenderer = { width, renderer };
  return renderer;
}

function renderMarkdownBlock({
  text,
  maxWidth,
  tracerBaseUrl,
}: {
  text: string;
  maxWidth: number;
  tracerBaseUrl?: string;
}): string {
  if (text.trim() === "") {
    return "";
  }
  const renderer = getMarkedRenderer(maxWidth);
  // The marked-terminal extension renders synchronously, so `parse` returns a
  // string (marked's types don't narrow this from the `async: false` option).
  const rendered = renderer.parse(text, {
    async: false,
    walkTokens: (token) => {
      absolutizeMarkdownLinkToken({ token, tracerBaseUrl });
    },
  }) as string;
  return rendered.replace(/\n+$/, "");
}

/**
 * Render markdown to terminal-styled text. The main entry point for callers:
 * defaults `maxWidth` to the current terminal column count and absolutizes
 * relative links against `tracerBaseUrl` when provided.
 */
export function formatMarkdownForTerminal({
  text,
  maxWidth = process.stdout.columns ?? Infinity,
  tracerBaseUrl,
}: {
  text: string;
  maxWidth?: number;
  tracerBaseUrl?: string;
}): string {
  return renderMarkdownBlock({ text, maxWidth, tracerBaseUrl });
}
