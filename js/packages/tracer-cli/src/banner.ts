import { type TracerConfig, resolveConfig } from "./config";
import { writeOutput } from "./io";
import { getCliVersionStatus } from "./version";

const LOGO_LINES = [
  "░█▀█░█░█░█▀█░█▀▀░█▀█░▀█▀░█░█",
  "░█▀▀░█▀█░█░█░█▀▀░█░█░░█░░▄▀▄",
  "░▀░░░▀░▀░▀▀▀░▀▀▀░▀░▀░▀▀▀░▀░▀",
];
const TAGLINE = "CLI for interacting with your tracer server";

/**
 * Text shown below the Tracer logo.
 */
export interface BannerInfoLinesOptions {
  serverUrl: string;
  project: string;
  hasApiKey: boolean;
  currentVersion: string;
  latestVersion?: string;
  hasUpdate?: boolean;
}

/**
 * Build the informational text displayed below the Tracer logo.
 */
export function getBannerInfoLines({
  serverUrl,
  project,
  hasApiKey,
  currentVersion,
  latestVersion,
  hasUpdate,
}: BannerInfoLinesOptions): string[] {
  return [
    `Server:  ${serverUrl}`,
    `Project: ${project}`,
    ...(hasApiKey ? [`API Key: set`] : []),
    `Version: v${currentVersion}`,
    ...(hasUpdate && latestVersion
      ? [`Update:  v${latestVersion} available. Run px self update`]
      : []),
  ];
}

/**
 * Render the full banner with the logo first and metadata below it.
 */
export function renderBanner({ infoLines }: { infoLines: string[] }): string {
  return [...LOGO_LINES, "", TAGLINE, "", ...infoLines].join("\n");
}

/**
 * Print the Tracer CLI banner with connection and update info aligned to the right of the logo.
 */
export async function printBanner(): Promise<void> {
  // The banner is informational and must never abort `px` startup. Swallow
  // config-resolution errors (e.g. a stale activeProfile) and fall back to
  // empty fields; the real command invocation will surface the error cleanly.
  let config: TracerConfig = {};
  try {
    config = resolveConfig({ cliOptions: {} });
  } catch {
    // ignore — banner is informational
  }
  const versionStatus = await getCliVersionStatus();
  const infoLines = getBannerInfoLines({
    serverUrl: config.endpoint ?? "not set",
    project: config.project ?? "not set",
    hasApiKey: Boolean(config.apiKey),
    currentVersion: versionStatus.currentVersion,
    latestVersion: versionStatus.latestVersion,
    hasUpdate: versionStatus.hasUpdate,
  });

  writeOutput({ message: renderBanner({ infoLines }) });
  writeOutput({ message: "" });
}
