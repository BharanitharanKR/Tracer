import { PythonBlock, TypeScriptBlock } from "@tracer/components/code";
import type { ProgrammingLanguage } from "@tracer/types/code";
import { assertUnreachable } from "@tracer/typeUtils";

export function CodeBlock({
  language,
  value,
}: {
  language: ProgrammingLanguage;
  value: string;
}) {
  switch (language) {
    case "Python":
      return <PythonBlock value={value} basicSetup={{ lineNumbers: true }} />;
    case "TypeScript":
      return (
        <TypeScriptBlock value={value} basicSetup={{ lineNumbers: true }} />
      );
    default:
      return assertUnreachable(language);
  }
}
