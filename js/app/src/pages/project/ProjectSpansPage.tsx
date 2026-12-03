import { Suspense } from "react";
import type { PreloadedQuery } from "react-relay";
import { usePreloadedQuery } from "react-relay";
import { Outlet } from "react-router";

import { ErrorBoundary } from "@tracer/components/exception";
import type { ErrorBoundaryFallbackProps } from "@tracer/components/exception/types";
import { TableSkeleton } from "@tracer/components/table";
import { SpanFilterErrorFallback } from "@tracer/pages/project/SpanFilterErrorFallback";
import { DEFAULT_SPAN_FILTER_CONDITION } from "@tracer/pages/project/spanFilterRootScopeConstants";
import { SpanFiltersProvider } from "@tracer/pages/project/SpanFiltersContext";
import { SpansTable } from "@tracer/pages/project/SpansTable";
import { TableMetricsChartsPanelGroup } from "@tracer/pages/project/TableMetricsCharts";
import { TracePaginationProvider } from "@tracer/pages/trace/TracePaginationContext";
import { TracingRoot } from "@tracer/pages/TracingRoot";

import type { ProjectPageQueriesSpansQuery as ProjectPageSpansQueryType } from "./__generated__/ProjectPageQueriesSpansQuery.graphql";
import { PendingSpanFilter } from "./PendingSpanFilter";
import {
  ProjectPageQueriesSpansQuery,
  useProjectPageQueryReferenceContext,
} from "./ProjectPageQueries";
import type { SettledSpanFilterSeed } from "./spanFilterSeed";

// Module-level so the identity is stable: an inline component would remount the
// field on every render.
function SpansFilterErrorFallback({ error }: ErrorBoundaryFallbackProps) {
  const { resolveSpansSeed } = useProjectPageQueryReferenceContext();
  return (
    <SpanFilterErrorFallback error={error} onResolved={resolveSpansSeed} />
  );
}

function SpansTabContent({
  queryReference,
  seed,
}: {
  queryReference: PreloadedQuery<ProjectPageSpansQueryType>;
  seed: SettledSpanFilterSeed;
}) {
  const data = usePreloadedQuery<ProjectPageSpansQueryType>(
    ProjectPageQueriesSpansQuery,
    queryReference
  );

  return <SpansTable project={data.project} seed={seed} />;
}

export const ProjectSpansPage = () => {
  const { spansQueryReference, spansFilterSeed, resolveSpansSeed } =
    useProjectPageQueryReferenceContext();
  const hasSpansQuery =
    spansQueryReference !== null && spansFilterSeed !== null;
  // Keyed on the condition, not a counter: re-resolving the same filter must
  // not remount the editor and table. A genuinely new condition still does,
  // which is what resets the editor.
  const seedKey = spansFilterSeed
    ? `seed-${spansFilterSeed.condition}`
    : "seed-pending";
  return (
    <TracingRoot>
      <TracePaginationProvider>
        <SpanFiltersProvider
          key={seedKey}
          fallbackFilterCondition={
            spansFilterSeed?.condition ?? DEFAULT_SPAN_FILTER_CONDITION
          }
        >
          {/* Inside the provider so a resolved seed -- a new `key` -- remounts it. */}
          <ErrorBoundary fallback={SpansFilterErrorFallback}>
            <Suspense
              fallback={
                <TableMetricsChartsPanelGroup view="spans" isSkeleton>
                  <TableSkeleton hasToolbar isSelectable rowCount="fill" />
                </TableMetricsChartsPanelGroup>
              }
            >
              {hasSpansQuery ? (
                <SpansTabContent
                  queryReference={spansQueryReference}
                  seed={spansFilterSeed}
                />
              ) : spansFilterSeed === null ? (
                // Waiting on validation: the field has to be on screen, because
                // it is what validates.
                <TableMetricsChartsPanelGroup view="spans" isSkeleton>
                  <PendingSpanFilter onResolved={resolveSpansSeed} />
                </TableMetricsChartsPanelGroup>
              ) : (
                // Waiting only on the query. Showing the field here would mount
                // the toolbar, tear it down, and rebuild it inside the table.
                <TableMetricsChartsPanelGroup view="spans" isSkeleton>
                  <TableSkeleton hasToolbar isSelectable rowCount="fill" />
                </TableMetricsChartsPanelGroup>
              )}
            </Suspense>
          </ErrorBoundary>
        </SpanFiltersProvider>
        <Suspense>
          <Outlet />
        </Suspense>
      </TracePaginationProvider>
    </TracingRoot>
  );
};
