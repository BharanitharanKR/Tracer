import React from "react";

import type { TextProps } from "@tracer/components";
import { Text } from "@tracer/components";
import { formatFloat } from "@tracer/utils/numberFormatUtils";

import { AnnotationScoreText } from "./AnnotationScoreText";

export const MeanScore = ({
  value,
  fallback = "--",
  optimizationValue,
  ...props
}: {
  value?: number | null;
  fallback?: React.ReactNode;
  optimizationValue?: number | null;
} & Omit<TextProps, "children">) => {
  if (value == null || typeof value !== "number" || isNaN(value)) {
    return (
      <Text {...props} fontFamily="mono">
        {fallback}
      </Text>
    );
  }
  return (
    <Text {...props}>
      <AnnotationScoreText
        elementType="span"
        fontFamily="mono"
        optimizationValue={optimizationValue}
        size={props.size}
      >
        <span aria-label="mean score">μ</span>&nbsp;
        {formatFloat(value)}
      </AnnotationScoreText>
    </Text>
  );
};
