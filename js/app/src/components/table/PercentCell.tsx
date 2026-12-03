import { isNumberOrNull } from "@tracer/typeUtils";
import { percentFormatter } from "@tracer/utils/numberFormatUtils";

import type { CellContext } from "./tableFeatures";

/**
 * A table cell that nicely formats the value of a percent.
 */
export function PercentCell<TData extends object, TValue>({
  getValue,
}: CellContext<TData, TValue>) {
  const value = getValue();
  if (!isNumberOrNull(value)) {
    throw new Error("IntCell only supports number or null values.");
  }
  return (
    <span title={value != null ? String(value) : ""}>
      {percentFormatter(value)}
    </span>
  );
}
