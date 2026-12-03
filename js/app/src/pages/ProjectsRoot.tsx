import { Outlet } from "react-router";

import { TimeRangeProvider } from "@tracer/components/datetime";

export function ProjectsRoot() {
  return (
    <TimeRangeProvider>
      <Outlet />
    </TimeRangeProvider>
  );
}
