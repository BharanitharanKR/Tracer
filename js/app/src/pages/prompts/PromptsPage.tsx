import { useLoaderData } from "react-router";
import invariant from "tiny-invariant";

import { PromptsTableProvider } from "@tracer/contexts/PromptsTableContext";
import { useOwnedPreloadedQuery } from "@tracer/hooks";
import type { promptsLoaderQuery } from "@tracer/pages/prompts/__generated__/promptsLoaderQuery.graphql";
import { PromptsFilterProvider } from "@tracer/pages/prompts/PromptsFilterProvider";
import type { PromptsLoaderType } from "@tracer/pages/prompts/promptsLoader";
import { promptsLoaderGql } from "@tracer/pages/prompts/promptsLoader";

import { PromptsTable } from "./PromptsTable";

export function PromptsPage() {
  const loaderData = useLoaderData<PromptsLoaderType>();
  invariant(loaderData, "loaderData is required");
  const data = useOwnedPreloadedQuery<promptsLoaderQuery>({
    query: promptsLoaderGql,
    queryRef: loaderData,
  });

  return (
    <PromptsFilterProvider>
      <PromptsTableProvider>
        <PromptsTable query={data} />
      </PromptsTableProvider>
    </PromptsFilterProvider>
  );
}
