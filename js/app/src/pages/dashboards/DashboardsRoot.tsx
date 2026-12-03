import { TimeRangeProvider } from "@tracer/components/datetime";

import { DashboardsPage } from "./DashboardsPage";

export function DashboardsRoot() {
  return (
    <TimeRangeProvider>
      <DashboardsPage />
    </TimeRangeProvider>
  );
}
