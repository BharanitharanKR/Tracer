import { css } from "@emotion/react";
import { Suspense, useState } from "react";
import { Outlet, useLoaderData, useParams, useRevalidator } from "react-router";
import invariant from "tiny-invariant";

import {
  Button,
  Flex,
  Heading,
  Icon,
  Icons,
  LazyTabPanel,
  PageHeader,
  Skeleton,
  Tab,
  TabList,
  Tabs,
  View,
} from "@tracer/components";
import { Counter } from "@tracer/components/core/counter";
import { Truncate } from "@tracer/components/core/utility/Truncate";
import { EditBuiltInDatasetEvaluatorSlideover } from "@tracer/components/dataset/EditBuiltInDatasetEvaluatorSlideover";
import { EditCodeDatasetEvaluatorSlideover } from "@tracer/components/dataset/EditCodeDatasetEvaluatorSlideover";
import { EditLLMDatasetEvaluatorSlideover } from "@tracer/components/dataset/EditLLMDatasetEvaluatorSlideover";
import {
  ConnectedTimeRangeSelector,
  TimeRangeProvider,
} from "@tracer/components/datetime";
import { TopNavActions } from "@tracer/components/nav";
import { TableSkeleton } from "@tracer/components/table";
import { useOwnedPreloadedQuery } from "@tracer/hooks";
import type { datasetEvaluatorDetailsLoaderQuery } from "@tracer/pages/dataset/evaluators/__generated__/datasetEvaluatorDetailsLoaderQuery.graphql";
import { BuiltInDatasetEvaluatorDetails } from "@tracer/pages/dataset/evaluators/BuiltInDatasetEvaluatorDetails";
import { CodeDatasetEvaluatorDetails } from "@tracer/pages/dataset/evaluators/CodeDatasetEvaluatorDetails";
import {
  CodeDatasetEvaluatorVersions,
  CodeDatasetEvaluatorVersionsSkeleton,
} from "@tracer/pages/dataset/evaluators/CodeDatasetEvaluatorVersions";
import type { datasetEvaluatorDetailsLoader } from "@tracer/pages/dataset/evaluators/datasetEvaluatorDetailsLoader";
import { datasetEvaluatorDetailsLoaderGQL } from "@tracer/pages/dataset/evaluators/datasetEvaluatorDetailsLoader";
import { DatasetEvaluatorSpans } from "@tracer/pages/dataset/evaluators/DatasetEvaluatorSpans";
import { LLMDatasetEvaluatorDetails } from "@tracer/pages/dataset/evaluators/LLMDatasetEvaluatorDetails";

const mainCSS = css`
  display: flex;
  overflow: hidden;
  flex-direction: column;
  height: 100%;
  .tabs {
    flex: 1 1 auto;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    div[role="tablist"] {
      flex: none;
    }
  }
`;

export function DatasetEvaluatorDetailsPage() {
  const loaderData = useLoaderData<typeof datasetEvaluatorDetailsLoader>();
  invariant(loaderData, "loaderData is required");
  const data = useOwnedPreloadedQuery<datasetEvaluatorDetailsLoaderQuery>({
    query: datasetEvaluatorDetailsLoaderGQL,
    queryRef: loaderData.queryRef,
  });

  return (
    <TimeRangeProvider>
      <TopNavActions>
        <ConnectedTimeRangeSelector size="S" />
      </TopNavActions>
      <Suspense fallback={<DatasetEvaluatorDetailsPageSkeleton />}>
        <DatasetEvaluatorDetailsPageContent data={data} />
      </Suspense>
    </TimeRangeProvider>
  );
}

const DETAILS_SECTION_SKELETON_HEIGHT = 240;

/**
 * A loading placeholder for the evaluator details page: the header's title
 * and description, the tab list, and the configuration sections.
 */
function DatasetEvaluatorDetailsPageSkeleton() {
  return (
    <main css={mainCSS} role="status" aria-label="loading">
      <View padding="size-200" flex="none">
        <Flex direction="column" gap="size-50">
          <Skeleton height={24} width={320} />
          <Skeleton height={16} width={480} />
        </Flex>
      </View>
      <View paddingX="size-200" flex="none">
        <Skeleton height={32} width={320} />
      </View>
      <View padding="size-200">
        <Flex
          direction="column"
          gap="size-300"
          maxWidth={1600}
          marginStart="auto"
          marginEnd="auto"
        >
          <Skeleton
            height={DETAILS_SECTION_SKELETON_HEIGHT}
            borderRadius="medium"
          />
          <Skeleton
            height={DETAILS_SECTION_SKELETON_HEIGHT}
            borderRadius="medium"
          />
        </Flex>
      </View>
    </main>
  );
}

function DatasetEvaluatorDetailsPageContent({
  data,
}: {
  data: datasetEvaluatorDetailsLoaderQuery["response"];
}) {
  const { datasetId } = useParams();
  invariant(datasetId, "datasetId is required");
  const datasetEvaluator = data.dataset.datasetEvaluator;
  invariant(datasetEvaluator, "datasetEvaluator is required");
  const evaluator = datasetEvaluator.evaluator;
  const [isEditSlideoverOpen, setIsEditSlideoverOpen] = useState(false);
  const { revalidate } = useRevalidator();

  const isLLMEvaluator = evaluator.__typename === "LLMEvaluator";
  const isBuiltInEvaluator = evaluator.__typename === "BuiltInEvaluator";
  const isCodeEvaluator = evaluator.__typename === "CodeEvaluator";
  const versionsCount =
    evaluator.__typename === "CodeEvaluator" ? evaluator.versionCount : 0;

  return (
    <main css={mainCSS}>
      <PageHeader
        title={
          <Heading level={1}>
            <Truncate
              maxWidth="100%"
              title={`Evaluator: ${datasetEvaluator.name}`}
            >{`Evaluator: ${datasetEvaluator.name}`}</Truncate>
          </Heading>
        }
        subTitle={datasetEvaluator.description}
        extra={
          <Button
            variant="primary"
            onPress={() => setIsEditSlideoverOpen(true)}
            leadingVisual={<Icon svg={<Icons.Edit />} />}
          >
            Edit
          </Button>
        }
      />
      <Tabs defaultSelectedKey="configuration">
        <TabList>
          <Tab id="configuration">Configuration</Tab>
          {isCodeEvaluator && (
            <Tab id="versions">
              Versions <Counter variant="quiet" count={versionsCount ?? null} />
            </Tab>
          )}
          <Tab id="spans">Spans</Tab>
        </TabList>
        <LazyTabPanel id="configuration">
          <View width="100%" overflow="auto" height="100%">
            <View padding="size-200">
              <Flex
                direction="column"
                gap="size-300"
                maxWidth={1600}
                marginStart="auto"
                marginEnd="auto"
              >
                {isLLMEvaluator && (
                  <LLMDatasetEvaluatorDetails
                    datasetEvaluatorRef={datasetEvaluator}
                  />
                )}
                {isBuiltInEvaluator && (
                  <BuiltInDatasetEvaluatorDetails
                    datasetEvaluatorRef={datasetEvaluator}
                  />
                )}
                {isCodeEvaluator && (
                  <CodeDatasetEvaluatorDetails
                    datasetEvaluatorRef={datasetEvaluator}
                    sandboxBackends={data.sandboxBackends}
                  />
                )}
              </Flex>
            </View>
          </View>
        </LazyTabPanel>
        {isCodeEvaluator && (
          <LazyTabPanel id="versions">
            <Suspense fallback={<CodeDatasetEvaluatorVersionsSkeleton />}>
              <CodeDatasetEvaluatorVersions
                datasetEvaluatorId={datasetEvaluator.id}
              />
            </Suspense>
          </LazyTabPanel>
        )}
        <LazyTabPanel id="spans">
          <Suspense
            fallback={<TableSkeleton hasToolbar isSelectable rowCount="fill" />}
          >
            <DatasetEvaluatorSpans projectId={datasetEvaluator.project.id} />
          </Suspense>
        </LazyTabPanel>
      </Tabs>
      {isLLMEvaluator && (
        <EditLLMDatasetEvaluatorSlideover
          datasetEvaluatorId={datasetEvaluator.id}
          datasetId={datasetId}
          isOpen={isEditSlideoverOpen}
          onOpenChange={setIsEditSlideoverOpen}
          onUpdate={() => revalidate()}
        />
      )}
      {isBuiltInEvaluator && (
        <EditBuiltInDatasetEvaluatorSlideover
          datasetEvaluatorId={datasetEvaluator.id}
          datasetId={datasetId}
          isOpen={isEditSlideoverOpen}
          onOpenChange={setIsEditSlideoverOpen}
          onUpdate={() => revalidate()}
        />
      )}
      {isCodeEvaluator && (
        <EditCodeDatasetEvaluatorSlideover
          datasetEvaluatorId={datasetEvaluator.id}
          datasetId={datasetId}
          isOpen={isEditSlideoverOpen}
          onOpenChange={setIsEditSlideoverOpen}
          onUpdate={() => revalidate()}
        />
      )}
      <Suspense>
        <Outlet />
      </Suspense>
    </main>
  );
}
