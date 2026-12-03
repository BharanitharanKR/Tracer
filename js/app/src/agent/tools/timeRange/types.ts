import type { TimeRangeKey } from "@tracer/components/datetime/types";

export type SetTimeRangeInput = {
  timeRangeKey: TimeRangeKey;
  startTime?: string;
  endTime?: string;
};
