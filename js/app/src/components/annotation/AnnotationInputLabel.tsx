import { css } from "@emotion/react";
import type { LabelProps } from "react-aria-components";

import { Label } from "@tracer/components";
import { ANNOTATION_INPUT_LABEL_WIDTH } from "@tracer/components/annotation/constants";
import { classNames } from "@tracer/utils/classNames";

export const AnnotationInputLabel = (props: LabelProps) => {
  return (
    <Label
      className={classNames("react-aria-Label", props.className)}
      css={css`
        max-width: ${ANNOTATION_INPUT_LABEL_WIDTH};
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      `}
      {...props}
    />
  );
};
