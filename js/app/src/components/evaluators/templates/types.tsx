import type { ClassificationEvaluatorAnnotationConfig } from "@tracer/types";

export type LLMEvaluatorTemplate = Readonly<{
  systemPrompt: string;
  userPrompt: string;
  outputConfigs: readonly ClassificationEvaluatorAnnotationConfig[];
}>;
