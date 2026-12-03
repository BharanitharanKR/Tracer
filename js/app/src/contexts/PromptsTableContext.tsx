import { PROMPTS_TABLE_STORAGE_KEY } from "@tracer/constants/storageConstants";
import { createTablePreferencesContext } from "@tracer/contexts/createTablePreferencesContext";

export const {
  Provider: PromptsTableProvider,
  useTablePreferences: usePromptsTableContext,
} = createTablePreferencesContext({
  name: "promptsTableStore",
  storageKey: PROMPTS_TABLE_STORAGE_KEY,
});
