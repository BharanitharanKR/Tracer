import type { LLMEvaluator } from "tracer-evals";

import type { Evaluator } from "../../types/experiments";
import { asExperimentEvaluator } from "./asExperimentEvaluator";

/**
 * A function that acts as a bridge, converting tracer-evals to be experiment evaluator compatible
 * @param tracerEvaluator
 * @returns an experiment compatible Evaluator
 */
export function fromTracerLLMEvaluator<
  RecordType extends Record<string, unknown>,
>(tracerLLMEvaluator: LLMEvaluator<RecordType>): Evaluator {
  return asExperimentEvaluator({
    name: tracerLLMEvaluator.name,
    kind: "LLM",
    evaluate: (example) => {
      // For now blindly coerce the types
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return tracerLLMEvaluator.evaluate(example as any);
    },
  });
}
