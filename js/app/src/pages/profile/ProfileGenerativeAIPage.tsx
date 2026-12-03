import { Flex } from "@tracer/components";
import {
  AIQuerySettingsCard,
  BrowserModelCard,
} from "@tracer/components/filter";

export function ProfileGenerativeAIPage() {
  return (
    <Flex direction="column" gap="size-200">
      <AIQuerySettingsCard />
      <BrowserModelCard />
    </Flex>
  );
}
