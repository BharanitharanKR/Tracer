# Tracer plugin

A [Codex plugin](https://developers.openai.com/codex/plugins) in the portable [Agent Plugins](https://agent-plugins.org) format. It registers the Tracer [remote MCP server](https://arize.com/docs/phoenix/integrations/mcp#remote-mcp-server) and installs all five public Tracer skills: `tracer-cli`, `tracer-error-analysis`, `tracer-evals`, `tracer-harbor`, and `tracer-tracing`. Codex can then explore traces, sessions, datasets, experiments, and evaluations in your Tracer instance. This is the recommended way to connect Codex to Tracer. See [Connect Your Coding Agent](https://arize.com/docs/phoenix/integrations/developer-tools/coding-agents). The `tracer-cli` skill also needs the optional `px` CLI.

## How it connects

Plugin MCP URLs cannot contain environment variables, so the plugin registers a small stdio launcher, `scripts/tracer-mcp`, instead of a fixed URL. The launcher reads your environment and bridges to `<TRACER_ENDPOINT>/mcp` with [`mcp-remote`](https://www.npmjs.com/package/mcp-remote) via `npx`.

| Variable | Effect |
| -------- | ------ |
| `TRACER_ENDPOINT` | Base URL of your Tracer instance, for example `https://phoenix.example.com`. Defaults to `http://localhost:6006`. |
| `TRACER_API_KEY` | Optional. When set, requests carry it as a bearer token and no browser login is needed. The launcher passes `mcp-remote` an unexpanded `${TRACER_API_KEY}` reference that it resolves from its environment, so the key never appears in the process arguments. Otherwise Codex opens a browser window to sign in with your Tracer account on first use. |

These are the same variables the `px` CLI reads. Export them in the shell you launch Codex from. Codex forwards only the variables the plugin declares, which is why both are listed in `mcp.json` and `.mcp.json`.

Requires Node.js, and Tracer 19.0.0 or later, which serves `/mcp`.

## Files

| File | Purpose |
| ---- | ------- |
| `plugin.json`, `mcp.json` | Portable manifest and MCP server declaration. |
| `.codex-plugin/plugin.json`, `.mcp.json` | Codex overlay that turns the `${VAR}` entries in `mcp.json` into forwarded environment variables. Codex reads the portable files first; the overlay adds `env_vars` and points Codex at `skills/`. |
| `skills/` | Copies of the public Tracer skills in the repository's `skills/` folder, written by `make skills`. Edit the skills there, not here. They're copies, not symlinks, because Codex drops symlinks that point outside the plugin when it installs it. |
| `scripts/tracer-mcp` | The stdio launcher. |

## Install locally

From the repository root:

```bash
codex plugin marketplace add .
codex plugin add tracer@tracer
```

Run `/mcp` inside Codex to confirm the `tracer` server is connected.
