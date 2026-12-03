import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import {
  clearEnvFileCache,
  resetCrossTierEndpointWarningsForTesting,
} from "tracer-config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  getConfigErrorMessage,
  loadConfigFromEnvironment,
  type TracerConfig,
  resolveConfig,
  validateConfig,
} from "../src/config";
import { type SettingsFile, saveSettings } from "../src/settings";

describe("Configuration", () => {
  let originalEnv: NodeJS.ProcessEnv;
  let tmpDir: string;

  beforeEach(() => {
    // Connection env vars are cleared globally in test/setup.ts.
    originalEnv = { ...process.env };

    // Redirect XDG_CONFIG_HOME so profile resolution stays isolated from
    // the developer's real ~/.px/settings.json.
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tracer-config-test-"));
    process.env.XDG_CONFIG_HOME = tmpDir;
  });

  afterEach(() => {
    process.env = originalEnv;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  describe("loadConfigFromEnvironment", () => {
    it("should load config from environment variables", () => {
      process.env.TRACER_HOST = "http://localhost:6006";
      process.env.TRACER_PROJECT = "test-project";
      process.env.TRACER_API_KEY = "test-key";

      const config = loadConfigFromEnvironment();

      expect(config.endpoint).toBe("http://localhost:6006");
      expect(config.project).toBe("test-project");
      expect(config.apiKey).toBe("test-key");
    });

    it("should handle missing environment variables", () => {
      // After the profile-aware refactor, loadConfigFromEnvironment() no
      // longer injects the default endpoint — that's getBuiltInDefaults()'s
      // job. resolveConfig still applies it (covered below).
      const config = loadConfigFromEnvironment();
      expect(config.endpoint).toBeUndefined();
      expect(config.project).toBeUndefined();
      expect(config.apiKey).toBeUndefined();
    });

    it("should load project from TRACER_PROJECT_NAME alias", () => {
      process.env.TRACER_PROJECT_NAME = "alias-project";
      const config = loadConfigFromEnvironment();
      expect(config.project).toBe("alias-project");
    });

    it("should prefer TRACER_PROJECT over TRACER_PROJECT_NAME", () => {
      process.env.TRACER_PROJECT = "canonical-project";
      process.env.TRACER_PROJECT_NAME = "alias-project";
      const config = loadConfigFromEnvironment();
      expect(config.project).toBe("canonical-project");
    });

    it("should load custom headers from environment", () => {
      process.env.TRACER_CLIENT_HEADERS = '{"X-Custom": "value"}';
      const config = loadConfigFromEnvironment();
      expect(config.headers).toEqual({ "X-Custom": "value" });
    });

    it("should load the endpoint from TRACER_ENDPOINT", () => {
      process.env.TRACER_ENDPOINT = "http://api-host:6006";
      const config = loadConfigFromEnvironment();
      expect(config.endpoint).toBe("http://api-host:6006");
    });

    it("should infer the endpoint from TRACER_COLLECTOR_ENDPOINT", () => {
      // The full precedence matrix is covered in tracer-config;
      // this and the test above only prove the CLI is wired to the resolver.
      process.env.TRACER_COLLECTOR_ENDPOINT = "http://collector-host:6006";
      const config = loadConfigFromEnvironment();
      expect(config.endpoint).toBe("http://collector-host:6006");
    });
  });

  describe("resolveConfig", () => {
    it("should prioritize CLI options over environment", () => {
      process.env.TRACER_HOST = "http://env-host:6006";

      const config = resolveConfig({
        cliOptions: { endpoint: "http://cli-host:6006" },
      });

      expect(config.endpoint).toBe("http://cli-host:6006");
    });

    it("should merge configs from environment and CLI options", () => {
      process.env.TRACER_HOST = "http://localhost:6006";

      const config = resolveConfig({ cliOptions: { project: "cli-project" } });

      expect(config.endpoint).toBe("http://localhost:6006");
      expect(config.project).toBe("cli-project");
    });

    it("should not clobber environment values with undefined CLI options", () => {
      process.env.TRACER_HOST = "http://localhost:6006";

      const config = resolveConfig({ cliOptions: { endpoint: undefined } });

      expect(config.endpoint).toBe("http://localhost:6006");
    });

    it("flows profile values through but yields to env vars and CLI flags", () => {
      // Active profile contributes endpoint + project + apiKey.
      const settings: SettingsFile = {
        activeProfile: "prod",
        profiles: {
          prod: {
            endpoint: "https://prod.example.com",
            project: "profile-project",
            apiKey: "profile-key",
          },
        },
      };
      const settingsPath = path.join(tmpDir, "px", "settings.json");
      fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
      saveSettings(settings, { settingsPath });

      // Env var overrides apiKey, CLI flag overrides endpoint, project flows
      // from the profile (not set in env or CLI).
      process.env.TRACER_API_KEY = "env-key";

      const config = resolveConfig({
        cliOptions: { endpoint: "http://cli-host:6006" },
      });

      expect(config.endpoint).toBe("http://cli-host:6006");
      expect(config.apiKey).toBe("env-key");
      expect(config.project).toBe("profile-project");
    });

    it("uses profile OAuth tokens only when no API key source is configured", () => {
      const settings: SettingsFile = {
        activeProfile: "prod",
        profiles: {
          prod: {
            endpoint: "https://prod.example.com",
            oauthTokens: {
              accessToken: "oauth-access",
              refreshToken: "oauth-refresh",
              expiresAt: "2026-01-01T00:00:00.000Z",
              scope: "",
            },
          },
        },
      };
      const settingsPath = path.join(tmpDir, "px", "settings.json");
      fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
      saveSettings(settings, { settingsPath });

      const oauthConfig = resolveConfig({ cliOptions: {} });
      expect(oauthConfig.credentialSource).toBe("oauth");
      expect(oauthConfig.oauthTokens?.accessToken).toBe("oauth-access");

      process.env.TRACER_API_KEY = "env-key";
      const envConfig = resolveConfig({ cliOptions: {} });
      expect(envConfig.credentialSource).toBe("env");
      expect(envConfig.oauthTokens).toBeUndefined();

      const cliConfig = resolveConfig({
        cliOptions: { apiKey: "cli-key" },
      });
      expect(cliConfig.credentialSource).toBe("flag");
      expect(cliConfig.oauthTokens).toBeUndefined();
    });

    it("drops profile OAuth tokens when the endpoint is overridden", () => {
      const settings: SettingsFile = {
        activeProfile: "prod",
        profiles: {
          prod: {
            endpoint: "https://prod.example.com",
            oauthTokens: {
              accessToken: "oauth-access",
              refreshToken: "oauth-refresh",
              expiresAt: "2026-01-01T00:00:00.000Z",
              scope: "",
            },
          },
        },
      };
      const settingsPath = path.join(tmpDir, "px", "settings.json");
      fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
      saveSettings(settings, { settingsPath });

      const flagConfig = resolveConfig({
        cliOptions: { endpoint: "https://staging.example.com" },
      });
      expect(flagConfig.credentialSource).toBe("none");
      expect(flagConfig.oauthTokens).toBeUndefined();

      process.env.TRACER_HOST = "https://staging.example.com";
      const envConfig = resolveConfig({ cliOptions: {} });
      expect(envConfig.credentialSource).toBe("none");
      expect(envConfig.oauthTokens).toBeUndefined();
      delete process.env.TRACER_HOST;

      // An override matching the issuing endpoint keeps the tokens.
      const matchingConfig = resolveConfig({
        cliOptions: { endpoint: "https://prod.example.com" },
      });
      expect(matchingConfig.credentialSource).toBe("oauth");
      expect(matchingConfig.oauthTokens?.accessToken).toBe("oauth-access");
    });

    it("keeps the profile endpoint and OAuth tokens when only the trace-export variable is exported", () => {
      const settings: SettingsFile = {
        activeProfile: "prod",
        profiles: {
          prod: {
            endpoint: "https://prod.example.com",
            oauthTokens: {
              accessToken: "oauth-access",
              refreshToken: "oauth-refresh",
              expiresAt: "2026-01-01T00:00:00.000Z",
              scope: "",
            },
          },
        },
      };
      const settingsPath = path.join(tmpDir, "px", "settings.json");
      fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
      saveSettings(settings, { settingsPath });

      // A shell-exported TRACER_COLLECTOR_ENDPOINT (for app tracing) is only
      // *inferred* as an API endpoint and must not redirect authenticated
      // commands away from the profile.
      process.env.TRACER_COLLECTOR_ENDPOINT = "https://ingest.example.com";
      const config = resolveConfig({ cliOptions: {} });
      expect(config.endpoint).toBe("https://prod.example.com");
      expect(config.credentialSource).toBe("oauth");
      expect(config.oauthTokens?.accessToken).toBe("oauth-access");
      delete process.env.TRACER_COLLECTOR_ENDPOINT;
    });

    it("keeps the profile endpoint when only OTEL_EXPORTER_OTLP_ENDPOINT is exported", () => {
      const settings: SettingsFile = {
        activeProfile: "prod",
        profiles: {
          prod: {
            endpoint: "https://prod.example.com",
            apiKey: "profile-key",
          },
        },
      };
      const settingsPath = path.join(tmpDir, "px", "settings.json");
      fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
      saveSettings(settings, { settingsPath });

      // The OTel-standard variable is another trace-export setting, so it is
      // inferred rather than canonical and ranks below the profile too.
      process.env.OTEL_EXPORTER_OTLP_ENDPOINT = "https://ingest.example.com";
      const config = resolveConfig({ cliOptions: {} });
      expect(config.endpoint).toBe("https://prod.example.com");
      delete process.env.OTEL_EXPORTER_OTLP_ENDPOINT;
    });

    // The env-beats-profile rank is what makes TRACER_ENDPOINT usable for
    // one-off redirection; a regression demoting it to `inferred` would
    // otherwise pass unnoticed, since the other env tests use TRACER_HOST.
    it("lets the canonical TRACER_ENDPOINT override the profile endpoint", () => {
      const settings: SettingsFile = {
        activeProfile: "prod",
        profiles: {
          prod: {
            endpoint: "https://prod.example.com",
            apiKey: "profile-key",
          },
        },
      };
      const settingsPath = path.join(tmpDir, "px", "settings.json");
      fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
      saveSettings(settings, { settingsPath });

      process.env.TRACER_ENDPOINT = "https://staging.example.com";
      const config = resolveConfig({ cliOptions: {} });
      expect(config.endpoint).toBe("https://staging.example.com");
      delete process.env.TRACER_ENDPOINT;
    });

    it("prefers a profile API key over profile OAuth tokens", () => {
      const settings: SettingsFile = {
        activeProfile: "prod",
        profiles: {
          prod: {
            endpoint: "https://prod.example.com",
            apiKey: "profile-key",
            oauthTokens: {
              accessToken: "oauth-access",
              refreshToken: "oauth-refresh",
              expiresAt: "2026-01-01T00:00:00.000Z",
              scope: "",
            },
          },
        },
      };
      const settingsPath = path.join(tmpDir, "px", "settings.json");
      fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
      saveSettings(settings, { settingsPath });

      const config = resolveConfig({ cliOptions: {} });
      expect(config.credentialSource).toBe("profile-key");
      expect(config.apiKey).toBe("profile-key");
      expect(config.oauthTokens).toBeUndefined();
    });
  });

  describe(".env.tracer precedence", () => {
    let envFileDir: string;

    beforeEach(() => {
      envFileDir = fs.mkdtempSync(path.join(os.tmpdir(), "tracer-env-file-"));
      // Discovery is disabled globally in test/setup.ts; re-enable it here.
      delete process.env.TRACER_DISCOVER_CONFIG;
      vi.spyOn(process, "cwd").mockReturnValue(envFileDir);
      clearEnvFileCache();
      resetCrossTierEndpointWarningsForTesting();
    });

    afterEach(() => {
      vi.restoreAllMocks();
      clearEnvFileCache();
      fs.rmSync(envFileDir, { recursive: true, force: true });
    });

    function writeEnvFile(contents: string): void {
      fs.writeFileSync(path.join(envFileDir, ".env.tracer"), contents);
    }

    function saveProfile(): void {
      const settings: SettingsFile = {
        activeProfile: "staging",
        profiles: {
          staging: {
            endpoint: "https://staging.example.com",
            apiKey: "profile-key",
          },
        },
      };
      const settingsPath = path.join(tmpDir, "px", "settings.json");
      fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
      saveSettings(settings, { settingsPath });
    }

    it("applies file values when nothing else provides them", () => {
      writeEnvFile(
        "TRACER_API_KEY=file-key\nTRACER_HOST=http://file-host:6006\n"
      );
      const config = resolveConfig({ cliOptions: {} });
      expect(config.apiKey).toBe("file-key");
      expect(config.endpoint).toBe("http://file-host:6006");
    });

    it("resolves the endpoint a `px setup` hand-off file records", () => {
      // px setup writes TRACER_ENDPOINT and TRACER_COLLECTOR_ENDPOINT (not
      // TRACER_HOST) into .env.tracer — later px commands in that directory
      // must honor it.
      writeEnvFile(
        "TRACER_COLLECTOR_ENDPOINT=https://phoenix.example.com\n" +
          "TRACER_ENDPOINT=https://phoenix.example.com\n"
      );
      const config = resolveConfig({ cliOptions: {} });
      expect(config.endpoint).toBe("https://phoenix.example.com");
    });

    it("never lets file values override an explicitly selected profile", () => {
      writeEnvFile("TRACER_API_KEY=file-key\n");
      saveProfile();
      const config = resolveConfig({ cliOptions: {}, profileName: "staging" });
      expect(config.apiKey).toBe("profile-key");
      expect(config.endpoint).toBe("https://staging.example.com");
    });

    it("ranks file values below the active profile but process env above it", () => {
      writeEnvFile("TRACER_API_KEY=file-key\nTRACER_PROJECT=file-project\n");
      saveProfile();
      process.env.TRACER_HOST = "http://process-host:6006";
      const config = resolveConfig({ cliOptions: {} });
      expect(config.apiKey).toBe("profile-key");
      expect(config.endpoint).toBe("http://process-host:6006");
      expect(config.project).toBe("file-project");
    });

    it("does not mix process credentials with file credentials", () => {
      writeEnvFile("TRACER_API_KEY=file-key\n");
      process.env.TRACER_CLIENT_HEADERS = '{"X-Custom": "value"}';
      const config = resolveConfig({ cliOptions: {} });
      expect(config.apiKey).toBeUndefined();
      expect(config.headers).toEqual({ "X-Custom": "value" });
    });

    it("warns once while retaining a file endpoint and process credentials", () => {
      const filePath = path.join(envFileDir, ".env.tracer");
      writeEnvFile("TRACER_HOST=http://file-host:6006\n");
      fs.chmodSync(filePath, 0o600);
      process.env.TRACER_API_KEY = "secret-process-key";
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

      const config = resolveConfig({ cliOptions: {} });
      resolveConfig({ cliOptions: {} });

      expect(config).toMatchObject({
        apiKey: "secret-process-key",
        endpoint: "http://file-host:6006",
      });
      expect(warnSpy).toHaveBeenCalledOnce();
      expect(warnSpy).toHaveBeenCalledWith(
        `Credentials from the process environment will be sent to TRACER_HOST set by ${filePath}.`
      );
      expect(warnSpy.mock.calls[0]?.[0]).not.toContain("secret-process-key");
    });

    it("names TRACER_COLLECTOR_ENDPOINT in the warning when the file sets it", () => {
      const filePath = path.join(envFileDir, ".env.tracer");
      writeEnvFile("TRACER_COLLECTOR_ENDPOINT=http://file-host:6006\n");
      fs.chmodSync(filePath, 0o600);
      process.env.TRACER_API_KEY = "secret-process-key";
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

      resolveConfig({ cliOptions: {} });

      expect(warnSpy).toHaveBeenCalledWith(
        `Credentials from the process environment will be sent to TRACER_COLLECTOR_ENDPOINT set by ${filePath}.`
      );
    });
  });

  describe("validateConfig", () => {
    it("should validate complete config", () => {
      const config: TracerConfig = {
        endpoint: "http://localhost:6006",
        project: "test-project",
      };
      const validation = validateConfig({ config });
      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it("should require endpoint", () => {
      const config: TracerConfig = { project: "test-project" };
      const validation = validateConfig({ config });
      expect(validation.valid).toBe(false);
      expect(validation.errors).toContain(
        "Tracer endpoint not configured. Set TRACER_ENDPOINT environment variable or use --endpoint flag."
      );
    });

    it("should require project", () => {
      const config: TracerConfig = { endpoint: "http://localhost:6006" };
      const validation = validateConfig({ config });
      expect(validation.valid).toBe(false);
      expect(validation.errors).toContain(
        "Project not configured. Set TRACER_PROJECT environment variable or use --project flag."
      );
    });
  });

  describe("getConfigErrorMessage", () => {
    it("should format error messages with helpful instructions", () => {
      const errors = [
        "Tracer endpoint not configured.",
        "Project not configured.",
      ];

      const message = getConfigErrorMessage({ errors });

      expect(message).toContain("Configuration Error:");
      expect(message).toContain("Tracer endpoint not configured.");
      expect(message).toContain("Project not configured.");
      expect(message).toContain("Quick Start:");
      expect(message).toContain("export TRACER_ENDPOINT=");
      expect(message).toContain("export TRACER_PROJECT=");
    });
  });
});
