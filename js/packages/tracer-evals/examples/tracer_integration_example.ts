/* eslint-disable no-console */
import { openai } from "@ai-sdk/openai";
import { createOrGetDataset } from "tracer-client/datasets";
import {
  asExperimentEvaluator,
  runExperiment,
} from "tracer-client/experiments";

import { createFaithfulnessEvaluator } from "../src";

const model = openai("gpt-6-luna");

async function main() {
  const dataset = await createOrGetDataset({
    name: "tracer-evals-integration-example",
    description: "A small dataset for TypeScript package docs",
    examples: [
      {
        input: {
          question: "Is Tracer open source?",
          context: "Tracer is open source.",
        },
        output: {
          answer: "Tracer is open source.",
        },
      },
    ],
  });

  const faithfulness = createFaithfulnessEvaluator({
    model,
  });

  const experiment = await runExperiment({
    experimentName: "tracer-evals-integration-example",
    dataset,
    task: async ({ question, context }) =>
      `${question} Answer using only this context: ${context}`,
    evaluators: [
      asExperimentEvaluator({
        name: "faithfulness",
        kind: "LLM",
        evaluate: async ({ input, output }) => {
          const question =
            typeof input.question === "string" ? input.question : "";
          const context =
            typeof input.context === "string" ? input.context : "";

          return faithfulness.evaluate({
            input: question,
            context,
            output:
              typeof output === "string" ? output : JSON.stringify(output),
          });
        },
      }),
    ],
  });

  console.log(experiment.id);
}

main().catch(console.error);
