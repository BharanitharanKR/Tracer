# Mastra Agent with Tracer Tracing

A movie recommendation agent built with Mastra and traced with Tracer.

## Setup

### 1. Setup Tracer

Get started with Tracer here: https://arize.com/docs/phoenix/get-started

If running locally, Tracer will be available at `http://localhost:6006`.

### 2. Install Dependencies

```bash
npm install
```

This will install all required dependencies including:

- `@ai-sdk/openai` - OpenAI SDK for AI SDK
- `@mastra/core` - Mastra core framework
- `@mastra/arize` - Tracer Tracing integration
- `zod` - Schema validation
- `dotenv` - Environment variable management
- `tracer-evals` - Tracer Evals TS Library
- `tracer-client/spans` - Tracer Client library

### 3. Configure Environment

Create a `.env` file in the root directory:

```bash
# OpenAI API Key
OPENAI_API_KEY=your-openai-api-key-here

# Tracer Configuration — same Tracer, one variable per concern
TRACER_ENDPOINT=http://localhost:6006
TRACER_COLLECTOR_ENDPOINT=http://localhost:6006/v1/traces
TRACER_PROJECT_NAME=mastra-project
```

The eval script calls the Tracer API on `TRACER_ENDPOINT`, the server's base URL.
`TRACER_COLLECTOR_ENDPOINT` is the exact URL traces are sent to — Mastra's
`ArizeExporter` POSTs to it verbatim, so it carries the OTLP `/v1/traces` path and
`src/mastra/index.ts` passes it straight through.

If you are using an instance with authentication enabled, also set
`TRACER_API_KEY=your-api-key` and point both variables at that instance:
`TRACER_ENDPOINT=https://phoenix.example.com` and
`TRACER_COLLECTOR_ENDPOINT=https://phoenix.example.com/v1/traces`.

## Running the Agent

Start the Mastra dev server:

```bash
npm run dev
```

Navigate to the Mastra Playground to interact with the movie recommendation agent.

## Viewing Traces

Once you've run the agent, open Tracer. You'll see all agent runs, tool calls, and model interactions traced and visualized.

## Running Evals

Once you're ready to run Evals, run this from the example directory:

```bash
npm run eval
```

## Project Structure

```
src/
  mastra/
    agents/
      movie-agent.ts           # Movie recommendation agent
    tools/
      movie-selector-tool.ts   # Finds movies by genre
      reviewer-tool.ts         # Reviews and rates movies
      preview-summarizer-tool.ts # Summarizes movies
    index.ts                   # Mastra configuration with Tracer tracing
  eval/
    evals.ts                   # Tool Correctness & Goal Completion evals
```

## What's Included

- **Movie Recommendation Agent**: An agent that recommends movies using three tools:
  - MovieSelector: Finds movies by genre
  - Reviewer: Reviews and sorts movies by rating
  - PreviewSummarizer: Provides movie summaries
- **Tracer Tracing**: All agent interactions are automatically traced and sent to Tracer
- **Tracer Evals**: Run Tool Correctness & Agent Goal Completion Evals using Tracer Evals TS
