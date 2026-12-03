# Tracer for Cursor

This directory makes the Tracer repository a [Cursor plugin](https://cursor.com/docs/plugins). Installing it gives Cursor the Tracer [remote MCP server](https://arize.com/docs/phoenix/integrations/mcp#remote-mcp-server), the [docs MCP](https://arize.com/docs/phoenix/integrations/mcp#phoenix-docs-mcp), and all five public Tracer skills, so Cursor can debug traces, look up current docs, run evals, and instrument apps against your Tracer instance.

## What you get

| Component | What it is |
| --------- | ---------- |
| `tracer` MCP server | Streamable HTTP to `<TRACER_ENDPOINT>/mcp`. Defaults to a local Tracer at `http://localhost:6006`. Authenticates with OAuth in the browser on first use. |
| `tracer-docs` MCP server | Search over the Tracer docs. No auth, no configuration. |
| `tracer-cli` skill | Fetch traces, inspect datasets and experiments, query GraphQL with the `px` CLI. Needs `px` installed. |
| `tracer-error-analysis` skill | Read sampled traces and group failures into categories that pick eval targets. |
| `tracer-evals` skill | Build and run evaluators. |
| `tracer-harbor` skill | Configure and interpret Harbor agent evaluations in Tracer. |
| `tracer-tracing` skill | Instrument apps with OpenInference. |

The skills are the public skills in [`skills/`](../skills/), referenced directly from the manifest. `make skills` writes the `skills` list in `plugin.json`; do not edit it by hand.

## Requirements

- **Tracer 19.0.0 or later.** Older servers do not serve `/mcp`.
- **The Tracer CLI, for the `tracer-cli` skill only.** The plugin doesn't install `px`. To use that skill, [install the CLI](https://arize.com/docs/phoenix/integrations/developer-tools/cli#install), which needs Node.js, or let the skill run it through `npx`. The plugin variable below configures the MCP server only, so also export `TRACER_ENDPOINT` in your shell. If your Tracer has auth enabled, export `TRACER_API_KEY` too. See [Find your Tracer endpoint](https://arize.com/docs/phoenix/integrations/developer-tools/coding-agents#find-your-phoenix-endpoint).

## Configure

1. Install the plugin. It isn't in Cursor's public marketplace, so an admin adds it to a team marketplace by importing this repository under **Dashboard → Plugins & MCPs → Team Marketplaces**. Then install it from **Customize**. To install it locally, see below.
2. If your Tracer is not at `http://localhost:6006`, set **Tracer endpoint** to your base URL with no trailing slash, for example `https://phoenix.example.com`. Cursor exposes plugin variables under **Dashboard → Plugins → Configure**; on a team marketplace an admin sets the value once for everyone.
3. Use a Tracer MCP tool once and complete the login in the browser.

If you can't set plugin variables, or you need an API key for headless or CI use, skip the plugin's `tracer` server and add it to `~/.cursor/mcp.json` yourself. The plugin has no slot for an API key. Omit `headers` to sign in through the browser instead:

```json
{
  "mcpServers": {
    "tracer": {
      "url": "https://phoenix.example.com/mcp",
      "headers": { "Authorization": "Bearer <your-api-key>" }
    }
  }
}
```

**Already added these servers by hand?** The plugin registers `tracer` and `tracer-docs` under the same names the docs and `px setup` use. Remove your manual entries from `~/.cursor/mcp.json` or `.cursor/mcp.json` to avoid two copies of each server.

## Local development

Cursor does not load symlinked local plugins ([cursor/plugins#35](https://github.com/cursor/plugins/issues/35)), so copy the plugin instead. From this repository:

```bash
dest=~/.cursor/plugins/local/tracer
rm -rf "$dest" && mkdir -p "$dest"
cp -R .cursor-plugin "$dest/"
cp -RL skills "$dest/"
```

Then run **Developer: Reload Window** and confirm **Tracer** appears under Customize with both MCP servers and every skill listed in `plugin.json`. Re-run the copy after editing the manifest or a skill.

## Publishing

The repository root is the plugin (single-plugin layout, no `marketplace.json`). Submit `Arize-ai/phoenix` at [cursor.com/marketplace/publish](https://cursor.com/marketplace/publish). With the Cursor GitHub App installed and Auto Refresh on, pushes to `main` republish the plugin.

## Maintenance notes

- The docs MCP URL is also hardcoded in `js/packages/tracer-cli/src/setup/agents/registry.ts`, `src/tracer/server/agents/capabilities/docs_mcp.py`, and `docs/tracer/integrations/mcp.mdx`. Change them together.
- The `tracer` and `tracer-docs` server names mirror `TRACER_MCP_SERVER_NAME` and `DOCS_MCP_SERVER_NAME` in the CLI. Keep them in sync so a plugin install and a `px setup` install never diverge.
- Run `make skills` after adding, renaming or retargeting a skill in `skills/`; it rewrites the `skills` array of `plugin.json`.
