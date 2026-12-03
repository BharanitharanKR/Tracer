import type { LLMEvaluator } from "tracer-evals";

import type { AnnotatorKind } from "../../types/annotations";
import type { Evaluator } from "../../types/experiments";
import { fromTracerLLMEvaluator } from "./fromTracerLLMEvaluator";
import { isCriteriaClassificationEvaluator } from "./isCriteriaClassificationEvaluator";

const ANNOTATOR_KINDS = new Set<AnnotatorKind>(
  Object.keys({
    LLM: true,
    CODE: true,
    HUMAN: true,
    DECISION: true,
    AGENT: true,
  } satisfies Record<AnnotatorKind, true>) as AnnotatorKind[]
);

function isAnnotatorKind(value: unknown): value is AnnotatorKind {
  return (
    typeof value === "string" && ANNOTATOR_KINDS.has(value as AnnotatorKind)
  );
}

/**
 * A type guard for LLMEvaluator classes.
 * Note: this is not fool proof, and may need to be updated as tracer-evals evolves.
 */
function isTracerLLMEvaluator(
  evaluator: unknown
): evaluator is LLMEvaluator<Record<string, unknown>> {
  if (
    typeof evaluator !== "object" ||
    evaluator === null ||
    !("evaluate" in evaluator) ||
    typeof evaluator.evaluate !== "function" ||
    !("name" in evaluator) ||
    typeof evaluator.name !== "string" ||
    !("kind" in evaluator) ||
    typeof evaluator.kind !== "string" ||
    evaluator.kind !== "LLM"
  ) {
    return false;
  }

  // Check if it's a class instance (not a plain object)
  // Tracer evaluators are class instances, plain evaluators are objects
  const isClassInstance =
    evaluator.constructor !== Object && evaluator.constructor !== undefined;

  // If it's a class instance, it's definitely a tracer evaluator
  if (isClassInstance) {
    return true;
  }

  // Otherwise, it's a plain Evaluator object, not a tracer evaluator
  return false;
}

/**
 * A type guard for Evaluator objects.
 * Note: this is not fool proof, and may need to be updated as the package evolves
 */
function isExperimentEvaluator(evaluator: unknown): evaluator is Evaluator {
  return (
    typeof evaluator === "object" &&
    evaluator !== null &&
    "evaluate" in evaluator &&
    typeof evaluator.evaluate === "function" &&
    "name" in evaluator &&
    typeof evaluator.name === "string" &&
    "kind" in evaluator &&
    isAnnotatorKind(evaluator.kind)
  );
}

/**
 * A function that normalizes evaluators to be runnable by experiments. This is a best effort to support a variety of evaluator types.
 */
export function getExperimentEvaluators(evaluators: unknown[]): Evaluator[] {
  return evaluators.map((evaluator) => {
    if (isCriteriaClassificationEvaluator(evaluator)) {
      throw new Error(
        `Evaluator "${evaluator.name}" produces one evaluation per criterion; pass it to runExperiment, evaluateExperiment or resumeEvaluation instead.`
      );
    }
    // Check tracer evaluators first, as they are more specific
    if (isTracerLLMEvaluator(evaluator)) {
      return fromTracerLLMEvaluator(evaluator);
    }
    if (isExperimentEvaluator(evaluator)) {
      return evaluator;
    }
    throw new Error(`Unsupported evaluator: ${JSON.stringify(evaluator)}`);
  });
}
