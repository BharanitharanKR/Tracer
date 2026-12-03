import {
  Button,
  Icon,
  Icons,
  Tooltip,
  TooltipArrow,
  TooltipTrigger,
} from "@tracer/components";
import { usePlaygroundContext } from "@tracer/contexts/PlaygroundContext";
import type { ChatMessage, PlaygroundNormalizedInstance } from "@tracer/store";
import { generateMessageId } from "@tracer/store";
import { convertMessageToolCallsToProvider } from "@tracer/store/playground/playgroundStoreUtils";
import { safelyParseJSON } from "@tracer/utils/jsonUtils";

import type { PartialOutputToolCall } from "./PlaygroundToolCall";
import { getChatRole } from "./playgroundUtils";

export const PlaygroundOutputMoveButton = ({
  instance,
  output,
  toolCalls,
  cleanupOutput,
  isDisabled,
}: {
  instance: PlaygroundNormalizedInstance;
  output?: string | ChatMessage[] | null | undefined;
  toolCalls: PartialOutputToolCall[];
  cleanupOutput: () => void;
  isDisabled: boolean;
}) => {
  const instanceId = instance.id;
  const addMessage = usePlaygroundContext((state) => state.addMessage);
  return (
    <TooltipTrigger delay={500}>
      <Button
        size="S"
        isDisabled={isDisabled}
        leadingVisual={<Icon svg={<Icons.PlusCircle />} />}
        aria-label="Move the output message to the end of the prompt"
        onPress={() => {
          if (instance.template.__type !== "chat") {
            return;
          }
          const messages = Array.isArray(output)
            ? output
            : output
              ? [
                  {
                    id: generateMessageId(),
                    role: getChatRole("ai"),
                    content: output,
                  },
                ]
              : [];
          if (toolCalls.length > 0) {
            messages.push({
              id: generateMessageId(),
              role: getChatRole("ai"),
              toolCalls: convertMessageToolCallsToProvider({
                provider: instance.model.provider,
                toolCalls: toolCalls.map((tc) => ({
                  ...tc,
                  function: {
                    ...tc.function,
                    arguments:
                      safelyParseJSON(tc.function.arguments)?.json ??
                      tc.function.arguments,
                  },
                })),
              }),
            });
          }
          addMessage({
            playgroundInstanceId: instanceId,
            messages,
          });
          cleanupOutput();
        }}
      >
        Prompt
      </Button>
      <Tooltip>
        <TooltipArrow />
        Move the output message to the end of the prompt
      </Tooltip>
    </TooltipTrigger>
  );
};
