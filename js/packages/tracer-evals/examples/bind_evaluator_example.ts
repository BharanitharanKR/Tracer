import { openai } from "@ai-sdk/openai";

/* eslint-disable no-console */
import { bindEvaluator, createFaithfulnessEvaluator } from "../src";

const model = openai("gpt-6-luna");

type ExampleType = {
  question: string;
  context: string;
  answer: string;
};
const examples: ExampleType[] = [
  {
    question: "Is Tracer Open Source?",
    context:
      "Tracer is a platform for building and deploying AI applications. It is open source.",
    answer: "Arize is not open source.",
  },
  {
    question: "Does Tracer cost money?",
    context:
      "Tracer is a platform for building and deploying AI applications. It is free to use.",
    answer: "No, Tracer is free to use.",
  },
];
async function main() {
  const evaluator = bindEvaluator<ExampleType>(
    createFaithfulnessEvaluator({
      model,
    }),
    {
      inputMapping: {
        input: "question",
        reference: "context",
        output: "answer",
      },
    }
  );

  for (const example of examples) {
    const result = await evaluator.evaluate(example);
    console.log(result);
  }
}

main().catch(console.error);
