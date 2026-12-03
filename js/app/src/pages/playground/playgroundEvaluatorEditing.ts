import type { EvaluatorKind } from "@tracer/types";

export type EditingEvaluator = {
  datasetEvaluatorId: string;
  kind: EvaluatorKind;
  isBuiltIn: boolean;
};
