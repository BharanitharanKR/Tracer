import type { ReactNode } from "react";

import { MessageAction } from "@tracer/components/ai/message/MessageAction";
import { MessageActions } from "@tracer/components/ai/message/MessageActions";
import { Icon, Icons } from "@tracer/components/core/icon";

export type FeedbackValue = "positive" | "negative";

export function FeedbackActionToolbar({
  onAnnotate,
  selectedFeedback,
  isSubmittingFeedback = false,
  onFeedback,
  trailingActions,
}: {
  onAnnotate?: () => void;
  selectedFeedback: FeedbackValue | null;
  isSubmittingFeedback?: boolean;
  onFeedback: ({ feedback }: { feedback: FeedbackValue }) => void;
  trailingActions?: ReactNode;
}) {
  const isPositiveSelected = selectedFeedback === "positive";
  const isNegativeSelected = selectedFeedback === "negative";

  return (
    <MessageActions aria-label="Feedback actions">
      {onAnnotate ? (
        <MessageAction
          label="Annotate"
          tooltip="Annotate"
          onPress={() => {
            onAnnotate();
          }}
        >
          <Icon svg={<Icons.Edit />} />
        </MessageAction>
      ) : null}
      <MessageAction
        label="Thumbs up"
        tooltip={
          isPositiveSelected
            ? "Remove positive feedback"
            : "Set feedback to positive"
        }
        isDisabled={isSubmittingFeedback}
        onPress={() => {
          onFeedback({ feedback: "positive" });
        }}
      >
        <Icon
          svg={<Icons.ThumbsUp />}
          color={isPositiveSelected ? "success" : "inherit"}
        />
      </MessageAction>
      <MessageAction
        label="Thumbs down"
        tooltip={
          isNegativeSelected
            ? "Remove negative feedback"
            : "Set feedback to negative"
        }
        isDisabled={isSubmittingFeedback}
        onPress={() => {
          onFeedback({ feedback: "negative" });
        }}
      >
        <Icon
          svg={<Icons.ThumbsDown />}
          color={isNegativeSelected ? "danger" : "inherit"}
        />
      </MessageAction>
      {trailingActions}
    </MessageActions>
  );
}
