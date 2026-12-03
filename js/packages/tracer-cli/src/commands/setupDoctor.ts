/**
 * `px setup doctor` — diagnose why `px` cannot work with a Tracer server.
 *
 * The checks run in dependency order — config, connectivity, version, auth —
 * and each failure skips the checks after it, so the first failed check is the
 * one to fix.
 */

import {
  HttpError,
  type SemanticVersion,
  formatVersion,
  parseSemanticVersion,
} from "tracer-client";
import { assertUnreachable } from "tracer-client/utils/assertUnreachable";
import { Command, Option } from "commander";

import {
  type FetchViewerResult,
  fetchViewerForStatus,
  getExitCodeForViewerResult,
} from "../auth/viewer";
import { createTracerClient } from "../client";
import {
  DEFAULT_TRACER_ENDPOINT,
  type TracerConfig,
  resolveConfig,
} from "../config";
import { ExitCode } from "../exitCodes";
import { writeOutput } from "../io";
import {
  ProfileResolutionError,
  SettingsFileError,
  getSettingsPath,
  loadSettings,
} from "../settings";
import { redactForDisplay } from "../setup/util/redact";
import { ENDPOINT_REQUIREMENT, isEndpointUrl } from "../validation/endpoint";
import {
  type DoctorCheck,
  type DoctorCheckName,
  type OutputFormat,
  formatDoctorOutput,
} from "./formatSetup";
import type { ConnectionOptions } from "./options";
import { exitWithError } from "./setupErrors";

/** The typed mirror of the flags `px setup doctor` registers. */
interface SetupDoctorOptions extends ConnectionOptions {
  /**
   * `--profile <name>`: Named profile to diagnose instead of the stored active
   * profile.
   *
   * @example "staging"
   */
  profile?: string;
  /**
   * `--format <format>`: `pretty` (default) prints a checklist; `json` and
   * `raw` print `{ checks: [{ name, status, message, fix }] }`.
   *
   * @example "raw"
   */
  format?: OutputFormat;
}

/**
 * A check's printed result, plus the exit code it implies. The exit code is
 * kept out of {@link DoctorCheck} so it never appears in the JSON output.
 */
interface DoctorCheckOutcome {
  check: DoctorCheck;
  /** `ExitCode.SUCCESS` unless the check failed. */
  exitCode: ExitCode;
}

function skipCheck({
  name,
  reason,
}: {
  name: DoctorCheckName;
  reason: string;
}): DoctorCheckOutcome {
  return {
    check: { name, status: "skip", message: `Skipped: ${reason}` },
    exitCode: ExitCode.SUCCESS,
  };
}

/**
 * Validate the settings file, resolve the selected profile, and check the
 * resolved endpoint. Returns the config only when every step succeeded.
 */
function checkConfig({
  options,
}: {
  options: SetupDoctorOptions;
}): DoctorCheckOutcome & {
  config?: TracerConfig & { endpoint: string };
} {
  try {
    loadSettings({ strict: true });
  } catch (error) {
    if (error instanceof SettingsFileError) {
      return {
        check: {
          name: "config",
          status: "fail",
          message: error.message,
          fix: `Correct ${getSettingsPath()}, or move it aside to start from empty settings`,
        },
        exitCode: ExitCode.INVALID_ARGUMENT,
      };
    }
    throw error;
  }

  let config: TracerConfig;
  try {
    config = resolveConfig({
      cliOptions: { endpoint: options.endpoint, apiKey: options.apiKey },
      profileName: options.profile,
    });
  } catch (error) {
    if (error instanceof ProfileResolutionError) {
      return {
        check: {
          name: "config",
          status: "fail",
          message: error.message,
          fix: "Pass a profile listed by `px profile list` to --profile",
        },
        exitCode: ExitCode.INVALID_ARGUMENT,
      };
    }
    throw error;
  }

  const endpoint = config.endpoint ?? DEFAULT_TRACER_ENDPOINT;
  if (!isEndpointUrl(endpoint)) {
    return {
      check: {
        name: "config",
        status: "fail",
        message: `Endpoint "${endpoint}" ${ENDPOINT_REQUIREMENT}`,
        fix: "Set a valid endpoint with --endpoint, TRACER_ENDPOINT, or the profile",
      },
      exitCode: ExitCode.INVALID_ARGUMENT,
    };
  }

  const profileSuffix = config.profileName
    ? ` (profile: ${config.profileName})`
    : "";
  return {
    check: {
      name: "config",
      status: "pass",
      message: `Using ${endpoint}${profileSuffix}`,
    },
    exitCode: ExitCode.SUCCESS,
    config: { ...config, endpoint },
  };
}

const REQUEST_TIMEOUT_MS = 10_000;

type ServerProbe =
  | { kind: "unreachable"; detail: string }
  | { kind: "httpError"; status: number }
  | { kind: "unexpectedBody" }
  | { kind: "tracer"; version: SemanticVersion };

/**
 * Fetch the server version without credentials: Tracer serves this route to
 * anonymous callers, so only a failing or non-Tracer server rejects it. The
 * configured headers are still sent, since a proxy in front of Tracer may
 * require them.
 */
async function probeServer({
  config,
}: {
  config: TracerConfig & { endpoint: string };
}): Promise<ServerProbe> {
  const client = createTracerClient({
    config: { endpoint: config.endpoint, headers: config.headers },
  });
  try {
    const { data } = await client.GET("/tracer_version", {
      parseAs: "text",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    const version = parseSemanticVersion(data ?? "");
    return version ? { kind: "tracer", version } : { kind: "unexpectedBody" };
  } catch (error) {
    if (error instanceof HttpError) {
      return { kind: "httpError", status: error.status };
    }
    // Node's fetch reports only "fetch failed"; the cause names the socket
    // error (ECONNREFUSED, ENOTFOUND) that tells the user what to fix.
    const cause =
      error instanceof Error &&
      error.cause instanceof Error &&
      error.cause.message
        ? `: ${error.cause.message}`
        : "";
    return {
      kind: "unreachable",
      detail: redactForDisplay(`${String(error)}${cause}`),
    };
  }
}

function checkConnectivity({
  probe,
  endpoint,
}: {
  probe: ServerProbe;
  endpoint: string;
}): DoctorCheckOutcome {
  if (probe.kind === "unreachable") {
    return {
      check: {
        name: "connectivity",
        status: "fail",
        message: `Could not reach ${endpoint}: ${probe.detail}`,
        fix: "Start the Tracer server, or point px at it with --endpoint or TRACER_ENDPOINT",
      },
      exitCode: ExitCode.NETWORK_ERROR,
    };
  }
  return {
    check: {
      name: "connectivity",
      status: "pass",
      message: `Reached ${endpoint}`,
    },
    exitCode: ExitCode.SUCCESS,
  };
}

function checkVersion({
  probe,
}: {
  probe: Exclude<ServerProbe, { kind: "unreachable" }>;
}): DoctorCheckOutcome {
  switch (probe.kind) {
    case "tracer":
      return {
        check: {
          name: "version",
          status: "pass",
          message: `Tracer server ${formatVersion(probe.version)}`,
        },
        exitCode: ExitCode.SUCCESS,
      };
    case "httpError":
      if (probe.status === 429 || probe.status >= 500) {
        return {
          check: {
            name: "version",
            status: "fail",
            message: `The server returned HTTP ${probe.status}`,
            fix: "Check the Tracer server's logs and health, then retry",
          },
          exitCode: ExitCode.FAILURE,
        };
      }
      return failNotTracer({ detail: `HTTP ${probe.status}` });
    case "unexpectedBody":
      return failNotTracer({ detail: "unexpected response body" });
    default:
      return assertUnreachable(probe);
  }
}

function failNotTracer({ detail }: { detail: string }): DoctorCheckOutcome {
  return {
    check: {
      name: "version",
      status: "fail",
      message: `The server did not answer as Tracer (${detail})`,
      fix: "Use the Tracer server's base URL as the endpoint, and set any headers a proxy needs with TRACER_CLIENT_HEADERS",
    },
    exitCode: ExitCode.NETWORK_ERROR,
  };
}

function describeAuthResult({
  result,
  config,
}: {
  result: FetchViewerResult;
  config: TracerConfig;
}): DoctorCheck {
  switch (result.status) {
    case "success":
      return {
        name: "auth",
        status: "pass",
        message:
          result.user.auth_method === "ANONYMOUS"
            ? "Authentication not required (anonymous access)"
            : `Authenticated as ${result.user.username}`,
      };
    case "auth_error":
      return {
        name: "auth",
        status: "fail",
        message:
          config.credentialSource === "none"
            ? "The server requires authentication, and no credentials are configured"
            : "The server rejected the credentials",
        fix: "Run `px auth login`, or pass a valid API key with --api-key or TRACER_API_KEY",
      };
    case "not_found":
      return {
        name: "auth",
        status: "skip",
        message: "Skipped: this server version cannot verify credentials",
      };
    case "network_error":
    case "unknown_error":
      return {
        name: "auth",
        status: "fail",
        message: `Could not verify credentials: ${redactForDisplay(result.message)}`,
      };
    default:
      return assertUnreachable(result);
  }
}

async function checkAuth({
  config,
}: {
  config: TracerConfig;
}): Promise<DoctorCheckOutcome> {
  const result = await fetchViewerForStatus({
    config,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  return {
    check: describeAuthResult({ result, config }),
    exitCode: getExitCodeForViewerResult(result),
  };
}

async function runDoctorChecks({
  options,
}: {
  options: SetupDoctorOptions;
}): Promise<DoctorCheckOutcome[]> {
  const configOutcome = checkConfig({ options });
  const { config } = configOutcome;
  if (!config) {
    return [
      configOutcome,
      skipCheck({ name: "connectivity", reason: "config check failed" }),
      skipCheck({ name: "version", reason: "config check failed" }),
      skipCheck({ name: "auth", reason: "config check failed" }),
    ];
  }

  const probe = await probeServer({ config });
  const connectivityOutcome = checkConnectivity({
    probe,
    endpoint: config.endpoint,
  });
  if (probe.kind === "unreachable") {
    return [
      configOutcome,
      connectivityOutcome,
      skipCheck({ name: "version", reason: "connectivity check failed" }),
      skipCheck({ name: "auth", reason: "connectivity check failed" }),
    ];
  }

  const versionOutcome = checkVersion({ probe });
  if (probe.kind !== "tracer") {
    return [
      configOutcome,
      connectivityOutcome,
      versionOutcome,
      skipCheck({ name: "auth", reason: "version check failed" }),
    ];
  }

  return [
    configOutcome,
    connectivityOutcome,
    versionOutcome,
    await checkAuth({ config }),
  ];
}

async function setupDoctorHandler(options: SetupDoctorOptions): Promise<void> {
  const format = options.format ?? "pretty";
  let outcomes: DoctorCheckOutcome[];
  try {
    outcomes = await runDoctorChecks({ options });
  } catch (error) {
    exitWithError(error, format);
  }
  writeOutput({
    message: formatDoctorOutput({
      output: { checks: outcomes.map((outcome) => outcome.check) },
      format,
    }),
  });

  const firstFailedOutcome = outcomes.find(
    (outcome) => outcome.exitCode !== ExitCode.SUCCESS
  );
  if (firstFailedOutcome) {
    process.exit(firstFailedOutcome.exitCode);
  }
}

export function createSetupDoctorCommand(): Command {
  return new Command("doctor")
    .description(
      "Check config, server connectivity, server version, and authentication"
    )
    .option("--endpoint <url>", "Tracer API endpoint")
    .option("--api-key <key>", "Tracer API key for authentication")
    .option("--profile <name>", "Profile to check")
    .addOption(
      new Option("--format <format>", "Output format")
        .choices(["pretty", "json", "raw"])
        .default("pretty")
    )
    .action(setupDoctorHandler)
    .addHelpText(
      "after",
      `
Examples:
  px setup doctor
  px setup doctor --profile staging
  px setup doctor --format raw

Exit codes (from the first failed check):
  0  Every check passed or was skipped
  1  A server error (HTTP 5xx or 429), including while verifying credentials
  3  Invalid settings file, unknown --profile, or invalid endpoint
  4  Credentials are missing or were rejected
  5  The server could not be reached, or did not answer as Tracer
`
    );
}
