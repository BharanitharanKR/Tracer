import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  ENV_TRACER_API_KEY,
  ENV_TRACER_BASE_URL,
  ENV_TRACER_CLIENT_HEADERS,
  ENV_TRACER_COLLECTOR_ENDPOINT,
  ENV_TRACER_ENDPOINT,
  ENV_TRACER_PROJECT,
  ENV_TRACER_PROJECT_NAME,
  getBaseUrlFromEnvironment,
  getCredentialsFromEnvironment,
  getCredentialsFromEnvironmentWithSource,
  getIntFromEnvironment,
  getProjectFromEnvironment,
  getStrFromEnvironment,
  getStrFromEnvironmentWithSource,
  getTraceExportEndpointFromEnvironment,
  resetCrossTierEndpointWarningsForTesting,
  warnIfUsingFileEndpointWithCredentials,
} from "./env";
import {
  ENV_TRACER_DISCOVER_CONFIG,
  findEnvFile,
  parseEnvFile,
  TRACER_ENV_FILE_NAME,
  clearEnvFileCache,
  readEnvFileValue,
} from "./envFile";

const MANAGED_ENV_KEYS = [
  ENV_TRACER_API_KEY,
  ENV_TRACER_CLIENT_HEADERS,
  ENV_TRACER_COLLECTOR_ENDPOINT,
  ENV_TRACER_ENDPOINT,
  ENV_TRACER_BASE_URL,
  "TRACER_HOST",
  ENV_TRACER_PROJECT,
  "TRACER_PROJECT_NAME",
  "TRACER_PORT",
  ENV_TRACER_DISCOVER_CONFIG,
];

describe("envFile", () => {
  let tempDir: string;
  const originalEnv: Partial<Record<string, string>> = {};

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "tracer-env-file-"));
    for (const key of MANAGED_ENV_KEYS) {
      originalEnv[key] = process.env[key];
      delete process.env[key];
    }
    // Run "from" the temp dir so a developer's real .env.tracer (anywhere
    // above the repo) cannot leak into assertions.
    vi.spyOn(process, "cwd").mockReturnValue(tempDir);
    clearEnvFileCache();
    resetCrossTierEndpointWarningsForTesting();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    for (const key of MANAGED_ENV_KEYS) {
      if (originalEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = originalEnv[key];
      }
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  function writeEnvFile(directory: string, contents: string): string {
    const filePath = path.join(directory, TRACER_ENV_FILE_NAME);
    fs.writeFileSync(filePath, contents);
    return filePath;
  }

  describe("parseEnvFile", () => {
    it.each([
      // Simple assignment
      ["TRACER_API_KEY=abc", { TRACER_API_KEY: "abc" }],
      // Comments and blank lines are skipped
      ["# comment\n\nTRACER_API_KEY=abc\n", { TRACER_API_KEY: "abc" }],
      // Optional export prefix
      ["export TRACER_API_KEY=abc", { TRACER_API_KEY: "abc" }],
      // Quoted values are unwrapped
      ['TRACER_API_KEY="abc"', { TRACER_API_KEY: "abc" }],
      ["TRACER_API_KEY='abc'", { TRACER_API_KEY: "abc" }],
      // Whitespace around key and value is stripped
      ["  TRACER_API_KEY = abc  ", { TRACER_API_KEY: "abc" }],
      // Values may contain '='
      ["TRACER_CLIENT_HEADERS=x=1,y=2", { TRACER_CLIENT_HEADERS: "x=1,y=2" }],
      // Non-TRACER keys are ignored (allowlist)
      ["OTHER_KEY=abc\nTRACER_API_KEY=def", { TRACER_API_KEY: "def" }],
      // Windows line endings are handled
      [
        "TRACER_API_KEY=abc\r\nTRACER_PROJECT=proj\r\n",
        {
          TRACER_API_KEY: "abc",
          TRACER_PROJECT: "proj",
        },
      ],
      // Old Mac line endings are handled
      [
        "TRACER_API_KEY=abc\rTRACER_PROJECT=proj\r",
        { TRACER_API_KEY: "abc", TRACER_PROJECT: "proj" },
      ],
      // A leading byte order mark is stripped
      ["\uFEFFTRACER_API_KEY=abc", { TRACER_API_KEY: "abc" }],
      // Empty values are ignored
      ["TRACER_API_KEY=", {}],
      ["TRACER_API_KEY=''", {}],
      // Malformed lines are skipped
      ["TRACER_API_KEY", {}],
      ["TRACER BAD KEY=abc", {}],
    ])("parses %j", (contents, expected) => {
      expect(parseEnvFile(contents as string)).toEqual(expected);
    });
  });

  describe("findEnvFile", () => {
    it("returns undefined when no file exists", () => {
      expect(findEnvFile({ startDir: tempDir })).toBeUndefined();
    });

    it("finds a file in the start directory", () => {
      const filePath = writeEnvFile(tempDir, "TRACER_API_KEY=abc\n");
      expect(findEnvFile({ startDir: tempDir })).toBe(filePath);
    });

    it("walks up to parent directories", () => {
      const filePath = writeEnvFile(tempDir, "TRACER_API_KEY=abc\n");
      const nestedDir = path.join(tempDir, "a", "b");
      fs.mkdirSync(nestedDir, { recursive: true });
      expect(findEnvFile({ startDir: nestedDir })).toBe(filePath);
    });

    it("prefers the nearest file", () => {
      writeEnvFile(tempDir, "TRACER_API_KEY=parent\n");
      const nestedDir = path.join(tempDir, "nested");
      fs.mkdirSync(nestedDir);
      const nearestPath = writeEnvFile(nestedDir, "TRACER_API_KEY=nested\n");
      expect(findEnvFile({ startDir: nestedDir })).toBe(nearestPath);
    });

    it("warns when ignoring files not owned by the current user", () => {
      if (
        process.platform === "win32" ||
        typeof process.getuid !== "function"
      ) {
        return;
      }
      writeEnvFile(tempDir, "TRACER_API_KEY=untrusted\n");
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      const currentUid = process.getuid();
      vi.spyOn(process, "getuid").mockReturnValue(currentUid + 1);
      expect(findEnvFile({ startDir: tempDir })).toBeUndefined();
      expect(warnSpy).toHaveBeenCalledOnce();
      expect(warnSpy.mock.calls[0]?.[0]).toContain(
        "file must be a regular file owned by the current user"
      );
    });
  });

  describe("readEnvFileValue", () => {
    it("reads a TRACER_-prefixed value from the discovered file", () => {
      writeEnvFile(tempDir, "TRACER_API_KEY=file-key\n");
      expect(readEnvFileValue(ENV_TRACER_API_KEY)).toBe("file-key");
    });

    // `.env.tracer` is a Tracer hand-off artifact, not a general dotenv
    // loader — the same rule the Python client applies. The OTel-standard
    // variables are still honored from the process environment; see the
    // endpoint resolution conformance table.
    it("ignores keys without the TRACER_ prefix", () => {
      writeEnvFile(tempDir, "OTEL_EXPORTER_OTLP_ENDPOINT=http://x:4318\n");
      expect(readEnvFileValue("OTEL_EXPORTER_OTLP_ENDPOINT")).toBeUndefined();
      expect(getBaseUrlFromEnvironment()).toBeUndefined();
    });

    it("treats an unavailable working directory as no discovered file", () => {
      vi.spyOn(process, "cwd").mockImplementation(() => {
        throw new Error("working directory is unavailable");
      });

      expect(readEnvFileValue(ENV_TRACER_API_KEY)).toBeUndefined();
    });

    it("ignores files that exceed the read limit", () => {
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      writeEnvFile(tempDir, `TRACER_API_KEY=${"x".repeat(64 * 1024)}\n`);

      expect(readEnvFileValue(ENV_TRACER_API_KEY)).toBeUndefined();
      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining("file exceeds 65536 bytes")
      );
    });

    it.each(["false", "0", "no", "off", "FALSE", " False "])(
      "returns undefined when discovery is disabled via %j",
      (optOut) => {
        writeEnvFile(tempDir, "TRACER_API_KEY=file-key\n");
        process.env[ENV_TRACER_DISCOVER_CONFIG] = optOut;
        expect(readEnvFileValue(ENV_TRACER_API_KEY)).toBeUndefined();
      }
    );

    it("warns once (per file) when the file is readable by others", () => {
      if (process.platform === "win32") {
        return;
      }
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      const filePath = writeEnvFile(tempDir, "TRACER_API_KEY=secret-value\n");
      fs.chmodSync(filePath, 0o644);
      expect(readEnvFileValue(ENV_TRACER_API_KEY)).toBe("secret-value");
      expect(readEnvFileValue(ENV_TRACER_API_KEY)).toBe("secret-value");
      expect(warnSpy).toHaveBeenCalledTimes(1);
      const warningMessage = warnSpy.mock.calls[0]?.[0] as string;
      expect(warningMessage).toContain("accessible by other users");
      expect(warningMessage).not.toContain("secret-value");
    });

    it("does not warn for an owner-only file", () => {
      if (process.platform === "win32") {
        return;
      }
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      const filePath = writeEnvFile(tempDir, "TRACER_API_KEY=file-key\n");
      fs.chmodSync(filePath, 0o600);
      expect(readEnvFileValue(ENV_TRACER_API_KEY)).toBe("file-key");
      expect(warnSpy).not.toHaveBeenCalled();
    });
  });

  describe("environment getter fallback", () => {
    it("getStrFromEnvironment falls back to the file when the env var is unset", () => {
      writeEnvFile(tempDir, "TRACER_API_KEY=file-key\n");
      expect(getStrFromEnvironment(ENV_TRACER_API_KEY)).toBe("file-key");
    });

    it("process env wins over the file", () => {
      writeEnvFile(tempDir, "TRACER_API_KEY=file-key\n");
      process.env[ENV_TRACER_API_KEY] = "env-key";
      expect(getStrFromEnvironment(ENV_TRACER_API_KEY)).toBe("env-key");
    });

    it("getIntFromEnvironment falls back to the file", () => {
      writeEnvFile(tempDir, "TRACER_PORT=16006\n");
      expect(getIntFromEnvironment("TRACER_PORT")).toBe(16006);
    });

    it("getProjectFromEnvironment falls back to the file", () => {
      writeEnvFile(tempDir, "TRACER_PROJECT=file-project\n");
      expect(getProjectFromEnvironment()).toBe("file-project");
    });

    it("resolves both process project aliases before file values", () => {
      writeEnvFile(tempDir, "TRACER_PROJECT=file-project\n");
      process.env[ENV_TRACER_PROJECT_NAME] = "process-project";
      expect(getProjectFromEnvironment()).toBe("process-project");
    });
  });

  describe("credential group", () => {
    it("uses file credentials when no process credential is set", () => {
      writeEnvFile(tempDir, "TRACER_API_KEY=file-key\n");
      expect(getCredentialsFromEnvironment()).toEqual({
        apiKey: "file-key",
        headers: undefined,
      });
    });

    it("reports the source that supplied a credential group", () => {
      const filePath = writeEnvFile(tempDir, "TRACER_API_KEY=file-key\n");
      expect(getCredentialsFromEnvironmentWithSource()).toEqual({
        apiKey: "file-key",
        headers: undefined,
        source: { filePath, kind: "env-file" },
      });
    });

    it("process client headers suppress a file API key", () => {
      writeEnvFile(tempDir, "TRACER_API_KEY=file-key\n");
      process.env[ENV_TRACER_CLIENT_HEADERS] = '{"X-Custom": "value"}';
      const credentials = getCredentialsFromEnvironment();
      expect(credentials.apiKey).toBeUndefined();
      expect(credentials.headers).toEqual({ "X-Custom": "value" });
    });

    it("a process API key suppresses file client headers", () => {
      writeEnvFile(
        tempDir,
        'TRACER_CLIENT_HEADERS={"X-File": "value"}\nTRACER_API_KEY=file-key\n'
      );
      process.env[ENV_TRACER_API_KEY] = "process-key";
      const credentials = getCredentialsFromEnvironment();
      expect(credentials.apiKey).toBe("process-key");
      expect(credentials.headers).toBeUndefined();
    });
  });

  describe("cross-tier endpoint warning", () => {
    it("states the final credential source, endpoint variable, and file once", () => {
      const filePath = writeEnvFile(
        tempDir,
        "TRACER_COLLECTOR_ENDPOINT=http://file-host:6006\n"
      );
      process.env[ENV_TRACER_API_KEY] = "secret-process-key";
      const endpoint = getStrFromEnvironmentWithSource(
        ENV_TRACER_COLLECTOR_ENDPOINT
      );
      const credentials = getCredentialsFromEnvironmentWithSource();
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

      for (let index = 0; index < 2; index++) {
        warnIfUsingFileEndpointWithCredentials({
          credentialSource:
            credentials.source?.kind === "process"
              ? "the process environment"
              : undefined,
          endpointSource: endpoint.source,
          endpointVariable: ENV_TRACER_COLLECTOR_ENDPOINT,
        });
      }

      expect(warnSpy).toHaveBeenCalledOnce();
      expect(warnSpy).toHaveBeenCalledWith(
        `Credentials from the process environment will be sent to ${ENV_TRACER_COLLECTOR_ENDPOINT} set by ${filePath}.`
      );
      expect(warnSpy.mock.calls[0]?.[0]).not.toContain("secret-process-key");
    });
  });

  /**
   * The cross-tier section of the endpoint resolution conformance table (the
   * process-environment rows live in `endpointConformance.test.ts`, which owns
   * the table's documentation). Each row pins what a discovered `.env.tracer`
   * resolves to alongside a process environment.
   */
  describe("endpoint resolution conformance table: cross-tier rows", () => {
    it("does not let a process collector variable mask the file's API endpoint", () => {
      writeEnvFile(tempDir, "TRACER_ENDPOINT=http://from-file:6006\n");
      process.env[ENV_TRACER_COLLECTOR_ENDPOINT] = "http://from-process:6006";
      expect(getBaseUrlFromEnvironment()).toBe("http://from-file:6006");
    });

    it("still lets a process API endpoint win over the file", () => {
      writeEnvFile(tempDir, "TRACER_ENDPOINT=http://from-file:6006\n");
      process.env[ENV_TRACER_ENDPOINT] = "http://from-process:6006";
      expect(getBaseUrlFromEnvironment()).toBe("http://from-process:6006");
    });

    // TRACER_BASE_URL is a compatibility fallback, not a statement of where
    // Tracer lives: a stale export of it is exactly the situation `px setup`
    // writes a file to fix, so it must not claim the tier.
    it("does not let a process TRACER_BASE_URL mask the file's API endpoint", () => {
      writeEnvFile(tempDir, "TRACER_ENDPOINT=http://from-file:6006\n");
      process.env[ENV_TRACER_BASE_URL] = "http://from-process:6006";
      expect(getBaseUrlFromEnvironment()).toBe("http://from-file:6006");
    });

    it("does not let a process TRACER_BASE_URL mask the file's collector endpoint", () => {
      writeEnvFile(
        tempDir,
        "TRACER_COLLECTOR_ENDPOINT=http://from-file:6006\n"
      );
      process.env[ENV_TRACER_BASE_URL] = "http://from-process:6006";
      expect(getBaseUrlFromEnvironment()).toBe("http://from-file:6006");
    });

    it("still honors a process TRACER_BASE_URL when the file names no endpoint", () => {
      writeEnvFile(tempDir, "TRACER_API_KEY=file-key\n");
      process.env[ENV_TRACER_BASE_URL] = "http://from-process:6006";
      expect(getBaseUrlFromEnvironment()).toBe("http://from-process:6006");
    });

    it("does not let a process TRACER_ENDPOINT mask the file's collector endpoint for trace export", () => {
      writeEnvFile(
        tempDir,
        "TRACER_COLLECTOR_ENDPOINT=http://from-file:6006\n"
      );
      process.env[ENV_TRACER_ENDPOINT] = "http://from-process:6006";
      const endpoint = getTraceExportEndpointFromEnvironment();
      expect(endpoint.value).toBe("http://from-file:6006");
      expect(endpoint.envKey).toBe(ENV_TRACER_COLLECTOR_ENDPOINT);
      expect(endpoint.source).toMatchObject({ kind: "env-file" });
    });

    it("still lets a process collector endpoint win over the file for trace export", () => {
      writeEnvFile(
        tempDir,
        "TRACER_COLLECTOR_ENDPOINT=http://from-file:6006\n"
      );
      process.env[ENV_TRACER_COLLECTOR_ENDPOINT] = "http://from-process:6006";
      expect(getTraceExportEndpointFromEnvironment().value).toBe(
        "http://from-process:6006"
      );
    });

    it("treats an empty process value as unset so the file tier is consulted", () => {
      writeEnvFile(tempDir, "TRACER_ENDPOINT=http://from-file:6006\n");
      process.env[ENV_TRACER_ENDPOINT] = "";
      expect(getBaseUrlFromEnvironment()).toBe("http://from-file:6006");
      expect(getTraceExportEndpointFromEnvironment().value).toBe(
        "http://from-file:6006"
      );
    });
  });

  describe("clearEnvFileCache", () => {
    it("picks up a file created after the first (cached) lookup", () => {
      expect(readEnvFileValue(ENV_TRACER_API_KEY)).toBeUndefined();
      writeEnvFile(tempDir, "TRACER_API_KEY=late-key\n");
      expect(readEnvFileValue(ENV_TRACER_API_KEY)).toBeUndefined();
      clearEnvFileCache();
      expect(readEnvFileValue(ENV_TRACER_API_KEY)).toBe("late-key");
    });
  });
});
