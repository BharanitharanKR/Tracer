const TRACER_DOCS_ROOT = "https://arize.com/docs/phoenix";

/**
 * Tracer documentation links used by the application UI.
 *
 * Keep documentation URLs in this registry so they can be audited and checked
 * for broken links in CI without searching through component source files.
 */
export const TRACER_DOCUMENTATION_LINKS = {
  accessControl: `${TRACER_DOCS_ROOT}/settings/access-control-rbac`,
  annotationConfigs: `${TRACER_DOCS_ROOT}/tracing/how-to-tracing/feedback-and-annotations/annotating-in-the-ui`,
  apiKeys: `${TRACER_DOCS_ROOT}/settings/api-keys`,
  codingAgentPlugins: `${TRACER_DOCS_ROOT}/integrations/developer-tools/coding-agents#plugins`,
  customAiProviders: `${TRACER_DOCS_ROOT}/settings/custom-ai-providers`,
  dataRetention: `${TRACER_DOCS_ROOT}/settings/data-retention`,
  datasetLabels: `${TRACER_DOCS_ROOT}/release-notes/10-2025/10-08-2025-dataset-labels`,
  modelCostTracking: `${TRACER_DOCS_ROOT}/tracing/how-to-tracing/cost-tracking`,
  remoteMcpServer: `${TRACER_DOCS_ROOT}/integrations/remote-mcp`,
  promptLabels: `${TRACER_DOCS_ROOT}/release-notes/09-2025/09-15-2025-prompt-labels`,
  providers: `${TRACER_DOCS_ROOT}/prompt-engineering/how-to-prompts/configure-ai-providers`,
  pxi: `${TRACER_DOCS_ROOT}/pxi`,
  sandboxes: `${TRACER_DOCS_ROOT}/settings/sandboxes`,
  secrets: `${TRACER_DOCS_ROOT}/settings/secrets`,
} as const;

type DocumentationTopicDefinition = {
  href: string;
  label: string;
};

/**
 * Documentation topics exposed by the shared documentation help component.
 *
 * Each topic owns its accessible label and URL so call sites cannot pair a
 * valid topic with the wrong documentation page.
 */
export const DOCUMENTATION_TOPICS = {
  aiProviderSettings: {
    href: TRACER_DOCUMENTATION_LINKS.providers,
    label: "AI provider settings",
  },
  aiProviders: {
    href: TRACER_DOCUMENTATION_LINKS.providers,
    label: "AI providers",
  },
  annotationConfigs: {
    href: TRACER_DOCUMENTATION_LINKS.annotationConfigs,
    label: "annotation configs",
  },
  apiKeys: {
    href: TRACER_DOCUMENTATION_LINKS.apiKeys,
    label: "API keys",
  },
  customAiProviders: {
    href: TRACER_DOCUMENTATION_LINKS.customAiProviders,
    label: "custom AI providers",
  },
  dataRetention: {
    href: TRACER_DOCUMENTATION_LINKS.dataRetention,
    label: "data retention",
  },
  datasetLabels: {
    href: TRACER_DOCUMENTATION_LINKS.datasetLabels,
    label: "dataset labels",
  },
  defaultRetentionPolicy: {
    href: TRACER_DOCUMENTATION_LINKS.dataRetention,
    label: "the default retention policy",
  },
  modelPricing: {
    href: TRACER_DOCUMENTATION_LINKS.modelCostTracking,
    label: "model pricing",
  },
  promptLabels: {
    href: TRACER_DOCUMENTATION_LINKS.promptLabels,
    label: "prompt labels",
  },
  pxi: {
    href: TRACER_DOCUMENTATION_LINKS.pxi,
    label: "PXI",
  },
  sandboxConfigurations: {
    href: TRACER_DOCUMENTATION_LINKS.sandboxes,
    label: "sandbox configurations",
  },
  sandboxProviders: {
    href: TRACER_DOCUMENTATION_LINKS.sandboxes,
    label: "sandbox providers",
  },
  secrets: {
    href: TRACER_DOCUMENTATION_LINKS.secrets,
    label: "secrets",
  },
  userAccess: {
    href: TRACER_DOCUMENTATION_LINKS.accessControl,
    label: "user access",
  },
} as const satisfies Record<string, DocumentationTopicDefinition>;

export type DocumentationTopic = keyof typeof DOCUMENTATION_TOPICS;
