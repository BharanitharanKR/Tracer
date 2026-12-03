import { SegmentedControl, SegmentedControlItem } from "@tracer/components";
import type { SizingProps } from "@tracer/components/core/types";
import type { ProgrammingLanguage } from "@tracer/types/code";
import { isProgrammingLanguage } from "@tracer/types/code";

export function CodeLanguageRadioGroup({
  language,
  onChange,
  size,
}: {
  language: ProgrammingLanguage;
  onChange: (language: ProgrammingLanguage) => void;
} & SizingProps) {
  return (
    <SegmentedControl
      size={size}
      selectedKey={language}
      aria-label="Code Language"
      onSelectionChange={(selectedLanguage) => {
        if (isProgrammingLanguage(selectedLanguage)) {
          onChange(selectedLanguage);
        } else {
          throw new Error(`Unknown language: ${selectedLanguage}`);
        }
      }}
    >
      <SegmentedControlItem aria-label="Python" id="Python">
        Python
      </SegmentedControlItem>
      <SegmentedControlItem aria-label="TypeScript" id="TypeScript">
        TypeScript
      </SegmentedControlItem>
    </SegmentedControl>
  );
}
