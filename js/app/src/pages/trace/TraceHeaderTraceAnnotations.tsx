import { graphql, useFragment, useLazyLoadQuery } from "react-relay";

import { TraceAnnotationSummaryGroupStacks } from "@tracer/components/annotation/TraceAnnotationSummaryGroup";
import { useProjectAnnotationConfigsByName } from "@tracer/components/annotation/useProjectAnnotationConfigsByName";
import type { TraceHeaderTraceAnnotationsFragment$key } from "@tracer/pages/trace/__generated__/TraceHeaderTraceAnnotationsFragment.graphql";

import type { TraceHeaderTraceAnnotationsQuery } from "./__generated__/TraceHeaderTraceAnnotationsQuery.graphql";

export function TraceHeaderTraceAnnotations({ traceId }: { traceId: string }) {
  const query = useLazyLoadQuery<TraceHeaderTraceAnnotationsQuery>(
    graphql`
      query TraceHeaderTraceAnnotationsQuery($traceId: ID!) {
        trace: node(id: $traceId) {
          ... on Trace {
            ...TraceHeaderTraceAnnotationsFragment
          }
        }
      }
    `,
    { traceId },
    {
      fetchPolicy: "store-and-network",
    }
  );
  const trace = useFragment<TraceHeaderTraceAnnotationsFragment$key>(
    graphql`
      fragment TraceHeaderTraceAnnotationsFragment on Trace {
        project {
          ...ProjectAnnotationConfigsByNameFragment
        }
        ...TraceAnnotationSummaryGroup
      }
    `,
    query.trace
  );
  const annotationConfigsByName = useProjectAnnotationConfigsByName(
    trace.project
  );
  return (
    <TraceAnnotationSummaryGroupStacks
      trace={trace}
      annotationConfigsByName={annotationConfigsByName}
      leadingDivider
      renderEmptyState={() => null}
    />
  );
}
