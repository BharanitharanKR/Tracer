/**
 * Base local-storage keys and key prefixes used across the app.
 *
 * Every piece of UI state Tracer persists to `localStorage` is keyed from
 * here so the browser-storage inventory (see
 * `@tracer/utils/localStorageUsageUtils`) can account for, and clear, each
 * of them. Add new keys here rather than inlining literals at the call site.
 *
 * Keys marked "scoped" are resolved through `scopeStorageKeyToBasename` at
 * read/write time so co-hosted workspaces don't share them.
 */

// Preferences
export const PREFERENCES_STORAGE_KEY = "tracer-preferences";
export const THEME_STORAGE_KEY = "tracer-theme";
export const FEATURE_FLAGS_STORAGE_KEY = "tracer-feature-flags";

// Layout
/** Prefix react-resizable-panels writes `useDefaultLayout` layouts under. */
export const PANEL_LAYOUT_STORAGE_KEY_PREFIX = "react-resizable-panels:";
export const DRAWER_SIZE_STORAGE_KEY_PREFIX = "tracer-drawer-";

// Tables and views
export const PROMPTS_TABLE_STORAGE_KEY = "tracer-prompts-table";
export const DATASETS_TABLE_STORAGE_KEY = "tracer-datasets-table";
export const PROJECT_STORAGE_KEY_PREFIX = "tracer-project-";
export const TRACING_TABLE_STORAGE_KEY_PREFIX = "tracer-tracing-";
export const DATASET_STORAGE_KEY_PREFIX = "tracer-dataset-";
/**
 * Prefix for the experiments table's persisted column state. It predates the
 * `tracer-` convention and is kept as is so existing preferences
 * survive; the inventory recognizes it explicitly.
 */
export const EXPERIMENTS_TABLE_STORAGE_KEY_PREFIX =
  "tracer-experiments-column-";
export const EXPERIMENT_COMPARE_CHARTS_STORAGE_KEY =
  "tracer-experiment-compare-charts";

// Playground
export const PLAYGROUND_STORAGE_KEY = "tracer-playground";
export const CREDENTIALS_STORAGE_KEY = "tracer-credentials";

// Assistant (scoped)
export const ASSISTANT_STORAGE_BASE_KEY = "tracer-assistant";
export const AGENT_MODEL_CONFIG_STORAGE_BASE_KEY =
  "__experimental__tracer-agent-config";

// Chat (scoped)
export const CHAT_MODEL_STORAGE_BASE_KEY = "tracer-chat-model";
export const CHAT_PARAMETERS_STORAGE_BASE_KEY = "tracer-chat-parameters";

// History
export const FILTER_HISTORY_STORAGE_KEY_PREFIX =
  "tracer-filter-history-";
export const RECENTLY_VIEWED_STORAGE_KEY = "tracer-recently-viewed";

// Notices
export const DISMISSED_UPDATE_VERSION_STORAGE_KEY =
  "tracer-dismissed-update-version";
