import { Suspense } from "react";
import { useLoaderData } from "react-router";
import invariant from "tiny-invariant";

import { Flex } from "@tracer/components";
import { TableSkeleton } from "@tracer/components/table";
import { useOwnedPreloadedQuery } from "@tracer/hooks";
import type { evaluatorsPageLoaderQuery } from "@tracer/pages/evaluators/__generated__/evaluatorsPageLoaderQuery.graphql";
import { EvaluatorsFilterBar } from "@tracer/pages/evaluators/EvaluatorsFilterBar";
import { EvaluatorsFilterProvider } from "@tracer/pages/evaluators/EvaluatorsFilterProvider";
import type { EvaluatorsPageLoaderType } from "@tracer/pages/evaluators/evaluatorsPageLoader";
import { evaluatorsPageLoaderGql } from "@tracer/pages/evaluators/evaluatorsPageLoader";
import { GlobalEvaluatorsTable } from "@tracer/pages/evaluators/GlobalEvaluatorsTable";

export const EvaluatorsPage = () => {
  const loaderData = useLoaderData<EvaluatorsPageLoaderType>();
  invariant(loaderData, "loaderData is required");
  const query = useOwnedPreloadedQuery<evaluatorsPageLoaderQuery>({
    query: evaluatorsPageLoaderGql,
    queryRef: loaderData,
  });
  return (
    <EvaluatorsFilterProvider>
      <Flex direction="column" height="100%">
        <EvaluatorsFilterBar />
        <Suspense fallback={<TableSkeleton rowCount="fill" />}>
          <GlobalEvaluatorsTable query={query} />
        </Suspense>
      </Flex>
    </EvaluatorsFilterProvider>
  );
};
