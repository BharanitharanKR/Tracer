<h1 align="center" style="border-bottom: none">
    <div>
        <a href="https://phoenix.arize.com/?utm_medium=github&utm_content=header_img&utm_campaign=phoenix-config">
            <picture>
                <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Arize-ai/phoenix-assets/refs/heads/main/logos/Phoenix/phoenix.svg">
                <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Arize-ai/phoenix-assets/refs/heads/main/logos/Phoenix/phoenix-white.svg">
                <img alt="Tracer logo" src="https://raw.githubusercontent.com/Arize-ai/phoenix-assets/refs/heads/main/logos/Phoenix/phoenix.svg" width="100" />
            </picture>
        </a>
        <br>
        tracer-config
    </div>
</h1>

<p align="center">
    <a href="https://www.npmjs.com/package/@arizeai/phoenix-config">
        <img src="https://img.shields.io/npm/v/%40arizeai%2Fphoenix-config" alt="NPM Version">
    </a>
    <a href="https://arize-ai.github.io/phoenix/">
        <img src="https://img.shields.io/badge/docs-blue?logo=typescript&logoColor=white" alt="Documentation">
    </a>
</p>

Shared configuration parsing utilities used across `tracer-otel` and `tracer-client`. Provides typed helpers for reading Tracer environment variables.

## Installation

```bash
npm install tracer-config
```

## Environment Variables

| Variable                     | Constant                         | Description                                                                   |
| ---------------------------- | -------------------------------- | ----------------------------------------------------------------------------- |
| `TRACER_ENDPOINT`           | `ENV_TRACER_ENDPOINT`           | Tracer base URL for API access                                               |
| `TRACER_HOST`               | `ENV_TRACER_HOST`               | Tracer server bind host; read only as a legacy fallback for the API base URL |
| `TRACER_API_KEY`            | `ENV_TRACER_API_KEY`            | API key for Tracer authentication                                            |
| `TRACER_CLIENT_HEADERS`     | `ENV_TRACER_CLIENT_HEADERS`     | JSON-encoded custom headers for client requests                               |
| `TRACER_COLLECTOR_ENDPOINT` | `ENV_TRACER_COLLECTOR_ENDPOINT` | OTel collector endpoint URL                                                   |
| `TRACER_PORT`               | `ENV_TRACER_PORT`               | Tracer HTTP port (integer)                                                   |
| `TRACER_GRPC_PORT`          | `ENV_TRACER_GRPC_PORT`          | Tracer gRPC port for OpenTelemetry (integer)                                 |
| `TRACER_PROJECT`            | `ENV_TRACER_PROJECT`            | Default project name for project-scoped operations (canonical)                |
| `TRACER_PROJECT_NAME`       | `ENV_TRACER_PROJECT_NAME`       | Supported alias for `TRACER_PROJECT`                                         |
| `TRACER_LOG_LEVEL`          | `ENV_TRACER_LOG_LEVEL`          | Log verbosity: `debug`, `info`, `warn`, `error`, or `silent`                  |
| `TRACER_DISCOVER_CONFIG`    | `ENV_TRACER_DISCOVER_CONFIG`    | Set to `false` to disable `.env.tracer` file discovery                       |

## Credential File Discovery (`.env.tracer`)

When a Tracer setting is not set in the process environment, the helpers look
for a `.env.tracer` file in the current working directory — walking up toward
the filesystem root and stopping at the first match — and read
`TRACER_`-prefixed keys from it (dotenv format):

Add `.env.tracer` to your repository's ignore rules before storing credentials
in this file (the Tracer repository already ignores it).

```bash
# .env.tracer
TRACER_COLLECTOR_ENDPOINT=http://localhost:6006
TRACER_API_KEY=your-api-key
```

Process environment variables always take precedence — the file never overrides
anything already set — and keys without a `TRACER_` prefix are ignored. Related
settings are resolved as groups: when any credential (`TRACER_API_KEY`,
`TRACER_CLIENT_HEADERS`) is set in the process environment, the file is ignored
for the whole credential group, so process and file credentials are never mixed.
Set `TRACER_DISCOVER_CONFIG=false` to disable discovery entirely.

An endpoint from `.env.tracer` can still be combined with credentials supplied
explicitly or by the process environment. Consumers emit a one-time warning in
that case naming the credential source, endpoint variable, and discovered file;
credential values are never logged. Source-aware consumers should use
`getStrFromEnvironmentWithSource()` and
`getCredentialsFromEnvironmentWithSource()` rather than reconstructing the
source tier themselves.

Discovery results are cached per working directory for the lifetime of the
process (including the absence of a file). Long-running processes that create
the file after the first configuration lookup can call `clearEnvFileCache()` to
re-discover it.

## Usage

### Reading All Configuration

```typescript
import { getEnvironmentConfig } from "tracer-config";

const config = getEnvironmentConfig();
// Returns a typed object with all recognized Tracer env vars:
// {
//   TRACER_HOST: "http://localhost:6006",
//   TRACER_API_KEY: "my-key",
//   TRACER_CLIENT_HEADERS: { "X-Custom": "value" },
//   TRACER_COLLECTOR_ENDPOINT: "http://localhost:6006",
//   TRACER_PORT: 6006,
//   TRACER_GRPC_PORT: 4317,
//   TRACER_LOG_LEVEL: "info",
//   TRACER_PROJECT: "my-project",
// }
```

### Resolving the Project Name

`TRACER_PROJECT` is the canonical project-name variable; `TRACER_PROJECT_NAME`
is a supported alias. Use `getProjectFromEnvironment()` to resolve the pair with
the correct precedence (`TRACER_PROJECT` wins; a one-time warning is emitted if
both are set to conflicting values):

```typescript
import { getProjectFromEnvironment } from "tracer-config";

const project = getProjectFromEnvironment();
// Reads TRACER_PROJECT, then TRACER_PROJECT_NAME, or undefined if neither is set
```

### Reading Individual Values

```typescript
import {
  getStrFromEnvironment,
  getIntFromEnvironment,
  getHeadersFromEnvironment,
  ENV_TRACER_ENDPOINT,
  ENV_TRACER_PORT,
  ENV_TRACER_CLIENT_HEADERS,
} from "tracer-config";

// Read a string environment variable
const endpoint = getStrFromEnvironment(ENV_TRACER_ENDPOINT);
// Returns "http://localhost:6006" or undefined

// Read an integer environment variable
const port = getIntFromEnvironment(ENV_TRACER_PORT);
// Returns 6006 or undefined

// Read and parse a JSON-encoded headers object
const headers = getHeadersFromEnvironment(ENV_TRACER_CLIENT_HEADERS);
// Returns { "Authorization": "Bearer token" } or undefined
```

### Using Constants

```typescript
import {
  ENV_TRACER_ENDPOINT,
  ENV_TRACER_HOST,
  ENV_TRACER_API_KEY,
  ENV_TRACER_CLIENT_HEADERS,
  ENV_TRACER_COLLECTOR_ENDPOINT,
  ENV_TRACER_PORT,
  ENV_TRACER_GRPC_PORT,
  ENV_TRACER_PROJECT_NAME,
  ENV_TRACER_PROJECT,
  ENV_TRACER_LOG_LEVEL,
} from "tracer-config";

// Use constants instead of raw strings to avoid typos
const apiKey = process.env[ENV_TRACER_API_KEY];
```

## Types

```typescript
import type { EnvironmentConfig } from "tracer-config";
// Inferred return type of getEnvironmentConfig()
```

## Community

Join our community to connect with thousands of AI builders:

- 📚 Read the [Tracer documentation](https://arize.com/docs/phoenix).
- 🌟 Leave a star on our [GitHub](https://github.com/Arize-ai/phoenix).
- 🐞 Report bugs with [GitHub Issues](https://github.com/Arize-ai/phoenix/issues).
- 𝕏 Follow us on [𝕏](https://twitter.com/ArizePhoenix).
- 💼 Follow us on [LinkedIn](https://www.linkedin.com/showcase/113218220).
