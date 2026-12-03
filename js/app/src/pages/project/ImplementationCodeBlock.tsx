import { PythonBlockWithCopy } from "@tracer/components/code/PythonBlockWithCopy";
import { TypeScriptBlockWithCopy } from "@tracer/components/code/TypeScriptBlockWithCopy";
import type { ProgrammingLanguage } from "@tracer/types/code";

export function ImplementationCodeBlock({
  language,
  code,
}: {
  language: ProgrammingLanguage;
  code: string;
}) {
  if (language === "Python") {
    return <PythonBlockWithCopy value={code} />;
  }
  return <TypeScriptBlockWithCopy value={code} />;
}
