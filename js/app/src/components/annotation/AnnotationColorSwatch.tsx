import { ColorSwatch } from "@tracer/components/color/ColorSwatch";
import type { SizingProps } from "@tracer/components/core/types";
import { useWordColor } from "@tracer/hooks/useWordColor";

export function AnnotationColorSwatch({
  annotationName,
  ...sizingProps
}: {
  annotationName: string;
} & SizingProps) {
  const color = useWordColor(annotationName);
  return <ColorSwatch color={color} {...sizingProps} />;
}
