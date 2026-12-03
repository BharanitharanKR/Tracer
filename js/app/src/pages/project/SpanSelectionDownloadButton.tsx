import {
  Button,
  DialogTrigger,
  Icon,
  Icons,
  ViewportModal,
  ViewportModalOverlay,
} from "@tracer/components";
import {
  SpanDownloadDialog,
  type SpanDownloadDialogProps,
} from "@tracer/components/trace/SpanDownloadDialog";

type SpanSelectionDownloadButtonProps = SpanDownloadDialogProps;

/** Opens the bulk span and trace download dialog. */
export function SpanSelectionDownloadButton(
  props: SpanSelectionDownloadButtonProps
) {
  return (
    <DialogTrigger>
      <Button
        size="M"
        aria-label="Download selection"
        leadingVisual={<Icon svg={<Icons.Download />} />}
      />
      <ViewportModalOverlay>
        <ViewportModal size="S">
          <SpanDownloadDialog {...props} />
        </ViewportModal>
      </ViewportModalOverlay>
    </DialogTrigger>
  );
}
