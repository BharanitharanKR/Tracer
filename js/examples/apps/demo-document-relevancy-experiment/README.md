# TypeScript Experiments and Evals with Tracer

This is a demo application that demonstrates how to run experiments and evaluations in TypeScript with Tracer. The application uses Tracer to manage datasets, run experiments, and evaluate LLM outputs.

## Overview

The demo consists of two main files:

- `app.ts`: Contains a space knowledge application that retrieves relevant context from a knowledge base using OpenAI
- `experiment.ts`: Sets up and runs an experiment that evaluates the relevance of the retrieved context

## Required Packages

To run this demo, you'll need to install the following packages:

```bash
npm install dotenv openai @arizeai/openinference-instrumentation-openai @ai-sdk/openai tracer-client tracer-evals
```

## Setup

1. Install the required packages (see above)

2. Create a `.env` file in the root directory with your API keys:

```env
OPENAI_API_KEY=your-openai-api-key
TRACER_ENDPOINT=http://localhost:6006
# Only needed if auth is enabled on your Tracer instance
TRACER_API_KEY=your-tracer-api-key
```

## Running the Demo

To run the experiment:

```bash
npx tsx experiment.ts
```

## How It Works

1. **app.ts**: Implements a space knowledge retrieval application that:
   - Uses OpenAI's GPT-4o-mini model to retrieve relevant context from a knowledge base
   - Returns 1-3 most relevant pieces of information based on a query

2. **experiment.ts**:
   - Creates a dataset with space-related questions
   - Runs the `spaceKnowledgeApplication` function for each question in the dataset
   - Uses Tracer Evals to evaluate the retrieved context using the Retrieval Relevance evaluator
   - Sends the experiment results to Tracer for analysis

The experiment results will be available in Tracer, where you can analyze the performance of your application and view evaluation metrics.
