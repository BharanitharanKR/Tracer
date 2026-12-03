import { Suspense } from "react";

import {
  Dialog,
  DialogCloseButton,
  Flex,
  IDBadge,
  LinkButton,
} from "@tracer/components";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTitleExtra,
} from "@tracer/components/core/dialog";
import { TraceDetails, TraceDetailsSkeleton } from "@tracer/pages/trace";

export function TraceDetailsDialog({
  traceId,
  projectId,
  title,
}: {
  traceId: string;
  projectId: string;
  title: string;
}) {
  return (
    <Dialog>
      <DialogContent>
        <DialogHeader>
          <Flex direction="row" gap="size-100" alignItems="center" minWidth={0}>
            <DialogTitle>{title}</DialogTitle>
            <IDBadge id={traceId} tooltipText="Copy Trace ID" />
          </Flex>
          <DialogTitleExtra>
            <LinkButton
              size="S"
              to={`/projects/${projectId}/traces/${encodeURIComponent(traceId)}`}
              target="_blank"
            >
              View Trace in Project
            </LinkButton>
            <DialogCloseButton />
          </DialogTitleExtra>
        </DialogHeader>
        <Suspense fallback={<TraceDetailsSkeleton />}>
          <TraceDetails traceId={traceId} projectId={projectId} />
        </Suspense>
      </DialogContent>
    </Dialog>
  );
}
