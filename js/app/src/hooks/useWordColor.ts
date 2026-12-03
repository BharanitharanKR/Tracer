import { useMemo } from "react";

import { useTheme } from "@tracer/contexts";
import { getWordColor } from "@tracer/utils/colorUtils";

export const useWordColor = (word: string) => {
  const { theme } = useTheme();
  const color = useMemo(() => {
    return getWordColor({ word, theme });
  }, [word, theme]);
  return color;
};
