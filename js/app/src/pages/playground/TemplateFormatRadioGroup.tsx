import { SegmentedControl, SegmentedControlItem } from "@tracer/components";
import type { SizingProps } from "@tracer/components/core/types";
import { TemplateFormats } from "@tracer/components/templateEditor/constants";
import { isTemplateFormat } from "@tracer/components/templateEditor/types";
import { usePlaygroundContext } from "@tracer/contexts/PlaygroundContext";

export type TemplateFormatRadioGroupProps = SizingProps & {
  /**
   * Whether to show the "None" option
   * @default true
   */
  showNoneOption?: boolean;
};

export function TemplateFormatRadioGroup({
  size,
  showNoneOption = true,
}: TemplateFormatRadioGroupProps) {
  const templateFormat = usePlaygroundContext((state) => state.templateFormat);
  const setTemplateFormat = usePlaygroundContext(
    (state) => state.setTemplateFormat
  );
  return (
    <SegmentedControl
      size={size}
      selectedKey={templateFormat}
      aria-label="Template Format"
      onSelectionChange={(format) => {
        if (typeof format === "string" && isTemplateFormat(format)) {
          setTemplateFormat(format);
        }
      }}
    >
      <SegmentedControlItem aria-label="Mustache" id={TemplateFormats.Mustache}>
        Mustache
      </SegmentedControlItem>
      <SegmentedControlItem aria-label="F-String" id={TemplateFormats.FString}>
        F-String
      </SegmentedControlItem>
      {showNoneOption && (
        <SegmentedControlItem aria-label="None" id={TemplateFormats.NONE}>
          None
        </SegmentedControlItem>
      )}
    </SegmentedControl>
  );
}
