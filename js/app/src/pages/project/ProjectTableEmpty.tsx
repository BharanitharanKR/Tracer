import { EmptyState, EmptyStateGraphic } from "@tracer/components/core/empty";
import { TableEmptyWrap } from "@tracer/components/table/TableEmptyWrap";

export function ProjectTableEmpty() {
  return (
    <TableEmptyWrap>
      <EmptyState
        graphic={<EmptyStateGraphic variant="trace" />}
        description="No traces found that match the selected filters"
      />
    </TableEmptyWrap>
  );
}
