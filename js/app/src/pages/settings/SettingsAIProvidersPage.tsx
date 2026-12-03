import { usePreloadedQuery } from "react-relay";
import { useLoaderData } from "react-router";

import { Flex } from "@tracer/components";
import { AIQuerySettingsCard } from "@tracer/components/filter";
import { AIProviderSettingsCard } from "@tracer/pages/settings/AIProviderSettingsCard";
import { CustomProvidersCard } from "@tracer/pages/settings/CustomProvidersCard";
import { GenerativeProvidersCard } from "@tracer/pages/settings/GenerativeProvidersCard";
import {
  settingsAIProvidersPageLoaderQuery,
  type SettingsAIProvidersLoaderData,
} from "@tracer/pages/settings/settingsAIProvidersPageLoader";

import type { settingsAIProvidersPageLoaderQuery as SettingsAIProvidersPageLoaderQuery } from "./__generated__/settingsAIProvidersPageLoaderQuery.graphql";

export function SettingsAIProvidersPage() {
  const loaderData = useLoaderData<SettingsAIProvidersLoaderData>();
  const data = usePreloadedQuery<SettingsAIProvidersPageLoaderQuery>(
    settingsAIProvidersPageLoaderQuery,
    loaderData.queryRef
  );
  return (
    <Flex direction="column" gap="size-200">
      <GenerativeProvidersCard query={data} />
      <CustomProvidersCard query={data} />
      <AIProviderSettingsCard />
      <AIQuerySettingsCard />
    </Flex>
  );
}
