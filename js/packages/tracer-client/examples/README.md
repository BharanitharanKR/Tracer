# Running tracer-client Examples

To run the TypeScript examples in this directory, you need to have `tsx` installed globally. `tsx` allows you to run TypeScript files directly without compiling them first.

## Install tsx globally

```sh
pnpm install tsx -g
```

## Run an example

You can run any example TypeScript file using `tsx` like this:

```sh
tsx <example-file>.ts
```

For example, to run `run_experiment.ts`:

```sh
tsx run_experiment.ts
```

## Run the eval-test examples

The vitest examples live in [`vitest/`](./vitest) and use the
`tracer-client/vitest` submodule with the
`vitest/tracer.vitest.config.ts` config.

- `01-basics` … `08-acceptance-scorecard` — a numbered tour of the full API
  (annotations, `test.each`, repetitions, skip / dry-run / focus, reference-key
  aliases, and acceptance criteria with `direction`). These run **fully offline**
  against a deterministic stand-in app (`app.ts` / `evaluators.ts`) — no API keys.
- `sql.eval.ts` — the same flow backed by a real OpenAI call when `OPENAI_API_KEY`
  is set (otherwise it falls back to the offline stand-in).

The examples import the package's built entrypoints (e.g.
`tracer-client/vitest/reporter`, which the package maps to `dist/`),
so build the package once first — in a fresh checkout `dist/` does not exist yet:

```sh
cd js/packages/tracer-client
pnpm build
```

Then run the whole suite locally without syncing anything to Tracer:

```sh
cd js/packages/tracer-client
TRACER_TEST_TRACKING=false pnpm exec vitest run \
  --config examples/vitest/tracer.vitest.config.ts
```

To track results to a Tracer server, drop `TRACER_TEST_TRACKING=false` and set
`TRACER_ENDPOINT` / `TRACER_API_KEY`. Run a single file by appending its path
(e.g. `examples/vitest/01-basics.eval.ts`). Run from the package root so
`pnpm exec` can resolve the workspace package and dependencies.
