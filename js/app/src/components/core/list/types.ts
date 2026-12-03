import type { HTMLProps } from "react";

import type { ComponentSize } from "@tracer/components/core/types";

export interface ListProps extends Omit<HTMLProps<HTMLUListElement>, "size"> {
  /**
   * The size of the list
   * @default 'M'
   */
  size?: Exclude<ComponentSize, "L">;
}
