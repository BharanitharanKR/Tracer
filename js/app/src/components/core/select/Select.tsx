import { css } from "@emotion/react";
import type { Ref } from "react";
import type { SelectProps as AriaSelectProps } from "react-aria-components";
import { Select as AriaSelect } from "react-aria-components";

import { SizeProvider } from "@tracer/components/core/contexts/SizeContext";
import { selectCSS } from "@tracer/components/core/select/styles";
import type {
  SizingProps,
  StylableProps,
} from "@tracer/components/core/types";

import { fieldBaseCSS } from "../field/styles";

export interface SelectProps<
  T extends object = object,
  M extends "single" | "multiple" = "single",
>
  extends AriaSelectProps<T, M>, SizingProps, StylableProps {}

function Select<T extends object, M extends "single" | "multiple">({
  ref,
  ...props
}: SelectProps<T, M> & { ref?: Ref<HTMLDivElement> }) {
  const { size = "M", ...otherProps } = props;
  return (
    <SizeProvider size={size}>
      <AriaSelect
        data-size={size}
        className="select"
        ref={ref}
        css={css(fieldBaseCSS, selectCSS)}
        {...otherProps}
      />
    </SizeProvider>
  );
}

export { Select };
