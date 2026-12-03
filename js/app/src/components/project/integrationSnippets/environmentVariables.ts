import { BASE_URL } from "@tracer/config";
import type { EnvVar } from "@tracer/pages/project/integrationDefinitions";

import { HOSTED_TRACER_URL } from "../hosting";

export function getEnvironmentVariables({
  isAuthEnabled,
  isHosted,
  apiKey,
  extraEnvVars,
}: {
  isAuthEnabled: boolean;
  isHosted: boolean;
  apiKey?: string;
  extraEnvVars?: readonly EnvVar[];
}): string {
  const apiKeyValue = apiKey || "<your-api-key>";
  let vars: string;
  if (isHosted) {
    vars = `TRACER_CLIENT_HEADERS='api_key=${apiKeyValue}'\nTRACER_COLLECTOR_ENDPOINT='${HOSTED_TRACER_URL}'`;
  } else if (isAuthEnabled) {
    vars = `TRACER_API_KEY='${apiKeyValue}'\nTRACER_COLLECTOR_ENDPOINT='${BASE_URL}'`;
  } else {
    vars = `TRACER_COLLECTOR_ENDPOINT='${BASE_URL}'`;
  }
  if (extraEnvVars?.length) {
    vars += "\n" + extraEnvVars.map((v) => `${v.name}='${v.value}'`).join("\n");
  }
  return vars;
}
