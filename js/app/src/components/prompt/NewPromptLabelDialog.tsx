import {
  Alert,
  Dialog,
  DialogCloseButton,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@tracer/components";
import type { LabelParams } from "@tracer/components/label";
import { NewLabelForm } from "@tracer/components/label";
import { usePromptLabelMutations } from "@tracer/components/prompt/usePromptLabelMutations";

type NewPromptLabelDialogProps = {
  onCompleted: () => void;
};
export function NewPromptLabelDialog(props: NewPromptLabelDialogProps) {
  const { onCompleted } = props;
  const { addLabelMutation, isSubmitting, error } = usePromptLabelMutations();
  const onSubmit = (label: LabelParams) => {
    addLabelMutation(label, onCompleted);
  };
  return (
    <Dialog>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Prompt Label</DialogTitle>
          <DialogCloseButton />
        </DialogHeader>
        {error ? (
          <Alert banner variant="danger">
            {error}
          </Alert>
        ) : null}
        <NewLabelForm onSubmit={onSubmit} isSubmitting={isSubmitting} />
      </DialogContent>
    </Dialog>
  );
}
