import { DATASETS_TABLE_STORAGE_KEY } from "@tracer/constants/storageConstants";
import { createTablePreferencesContext } from "@tracer/contexts/createTablePreferencesContext";

export const {
  Provider: DatasetsTableProvider,
  useTablePreferences: useDatasetsTableContext,
} = createTablePreferencesContext({
  name: "datasetsTableStore",
  storageKey: DATASETS_TABLE_STORAGE_KEY,
});
