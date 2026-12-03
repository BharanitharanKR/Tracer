import { useMemo } from "react";

import { useEvaluatorStore } from "@tracer/contexts/EvaluatorContext";
import { usePlaygroundContext } from "@tracer/contexts/PlaygroundContext";
import { PlaygroundTemplate } from "@tracer/pages/playground/PlaygroundTemplate";
import { extractPathsFromDatasetExamples } from "@tracer/utils/objectUtils";

export const EvaluatorChatTemplate = () => {
  const instances = usePlaygroundContext((state) => state.instances);
  const instanceId = instances[0].id;
  const example = useEvaluatorStore((state) => state.evaluatorMappingSource);
  const availablePaths = useMemo(() => {
    return extractPathsFromDatasetExamples(
      [
        {
          input: example.input,
          taskOutput: example.output,
          reference: example.reference,
          metadata: example.metadata,
        },
      ],
      null
    );
  }, [example]);
  return (
    <PlaygroundTemplate
      playgroundInstanceId={instanceId}
      availablePaths={availablePaths}
      disablePromptSave
      disableResponseFormat
      disableNewTool
      disableTools
      disableAlphabeticIndex
      disableEphemeralRouting
    />
  );
};
