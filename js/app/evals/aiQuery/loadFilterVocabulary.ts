import type { SessionFilterVocabularyTerm } from "@tracer/pages/project/sessionFilterDSL";
import type { TraceFilterVocabularyTerm } from "@tracer/pages/project/traceFilterDSL";

type FilterVocabulary = {
  session: readonly SessionFilterVocabularyTerm[];
  trace: readonly TraceFilterVocabularyTerm[];
};

type FilterVocabularyResponse = {
  data?: {
    project?: {
      sessionFilterVocabulary?: readonly SessionFilterVocabularyTerm[];
      traceFilterVocabulary?: readonly TraceFilterVocabularyTerm[];
    } | null;
  };
  errors?: ReadonlyArray<{ message: string }>;
};

const DEFAULT_PROJECT_NAME = "default";

const query = `
  query AIQueryEvalFilterVocabulary($name: String!) {
    project: getProjectByName(name: $name) {
      sessionFilterVocabulary {
        name
        type
        description
        category
        iterableName
      }
      traceFilterVocabulary {
        name
        type
        description
        category
        iterableName
      }
    }
  }
`;

let vocabularyPromise: Promise<FilterVocabulary> | undefined;

export function loadFilterVocabulary(): Promise<FilterVocabulary> {
  // A rejection is not cached: a transient fetch failure in one suite should
  // not doom every later suite in the same run to the stale error.
  vocabularyPromise ??= fetchFilterVocabulary().catch((error) => {
    vocabularyPromise = undefined;
    throw error;
  });
  return vocabularyPromise;
}

async function fetchFilterVocabulary(): Promise<FilterVocabulary> {
  const tracerHost = process.env.TRACER_HOST ?? "http://localhost:6006";
  const projectName =
    process.env.TRACER_EVAL_VOCABULARY_PROJECT ?? DEFAULT_PROJECT_NAME;
  const headers = new Headers({ "Content-Type": "application/json" });
  const apiKey = process.env.TRACER_API_KEY;
  if (apiKey) {
    headers.set("Authorization", `Bearer ${apiKey}`);
  }
  // Appended rather than resolved with `new URL("/graphql", host)`, which
  // would drop the path prefix of a subpath-deployed Tracer.
  const graphqlUrl = `${tracerHost.replace(/\/+$/, "")}/graphql`;
  const response = await fetch(graphqlUrl, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables: { name: projectName } }),
  });
  if (!response.ok) {
    throw new Error(
      `Could not load filter vocabulary from Tracer: ${response.status} ${response.statusText}`
    );
  }
  const payload = (await response.json()) as FilterVocabularyResponse;
  if (payload.errors?.length) {
    throw new Error(
      `Could not load filter vocabulary from Tracer: ${payload.errors.map(({ message }) => message).join("; ")}`
    );
  }
  const project = payload.data?.project;
  if (!project) {
    throw new Error(
      `AI query filter evals require a Tracer project named "${projectName}" (set TRACER_EVAL_VOCABULARY_PROJECT to target a different one).`
    );
  }
  return {
    session: project.sessionFilterVocabulary ?? [],
    trace: project.traceFilterVocabulary ?? [],
  };
}
