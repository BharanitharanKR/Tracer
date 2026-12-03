import { useMemo } from "react";

import { usePreferencesContext } from "@tracer/contexts";
import {
  createDateFormatter,
  createFullTimeFormatter,
  createTimeOfDayFormatter,
  createShortDateTimeFormatter,
  createShortTimeFormatter,
  createTimeRangeFormatter,
} from "@tracer/utils/timeFormatUtils";
import { getLocale, getTimeZone } from "@tracer/utils/timeUtils";

/**
 * Hook that returns time formatters based on the user's timezone preference
 */
export function useTimeFormatters() {
  const displayTimezone = usePreferencesContext(
    (state) => state.displayTimezone
  );

  return useMemo(() => {
    const timeZone = displayTimezone ?? getTimeZone();
    return {
      fullTimeFormatter: createFullTimeFormatter({
        locale: getLocale(),
        timeZone,
      }),
      shortTimeFormatter: createShortTimeFormatter({
        locale: getLocale(),
        timeZone,
      }),
      timeOfDayFormatter: createTimeOfDayFormatter({
        locale: getLocale(),
        timeZone,
      }),
      shortDateTimeFormatter: createShortDateTimeFormatter({
        locale: getLocale(),
        timeZone,
      }),
      timeRangeFormatter: createTimeRangeFormatter({
        locale: getLocale(),
        timeZone,
      }),
      dateFormatter: createDateFormatter({
        locale: getLocale(),
        timeZone,
      }),
    };
  }, [displayTimezone]);
}
