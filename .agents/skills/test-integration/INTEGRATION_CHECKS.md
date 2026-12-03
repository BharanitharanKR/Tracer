# Integration check inventory

This is a human-maintained onboarding checklist. CI discovers runnable docs from
`scripts/testing/integration_docs/integrations.json`; routing overrides live in
`.agents/skills/test-integration/scripts/skip_config.json`.

| Status | Integration | Document | Notes |
|---|---|---|---|
| Enabled | Microsoft Agent Framework .NET | `docs/tracer/integrations/dotnet/microsoft-agent-framework/microsoft-agent-framework-tracing.mdx` | OpenAI-backed C# agent; installs documented NuGet packages, checks output, and verifies an LLM span. |
| Enabled | TypeSafe AI Python | `docs/tracer/integrations/llm-providers/typesafe/typesafe-python.mdx` | Checks output and a DECISION span; skips when `TYPESAFE_API_KEY` is missing. |
| Enabled | TypeSafe AI TypeScript | `docs/tracer/integrations/llm-providers/typesafe/typesafe-typescript.mdx` | Checks output and a DECISION span; skips when `TYPESAFE_API_KEY` is missing. |
| Enabled | Openai Python | `docs/tracer/integrations/llm-providers/openai/openai-tracing.mdx` | Checks documented output and Tracer spans. |
| Env-gated | Baseten Python | `docs/tracer/integrations/llm-providers/baseten/baseten-tracing.mdx` | Runs when required credentials/settings are configured; otherwise skips. |
| Env-gated | Cerebras Python | `docs/tracer/integrations/llm-providers/cerebras/cerebras-tracing.mdx` | Runs when required credentials/settings are configured; otherwise skips. |
| Env-gated | Deepseek Python | `docs/tracer/integrations/llm-providers/deepseek/deepseek-tracing.mdx` | Runs when required credentials/settings are configured; otherwise skips. |
| Env-gated | Fireworks Ai Python | `docs/tracer/integrations/llm-providers/fireworks-ai/fireworks-ai-tracing.mdx` | Runs when required credentials/settings are configured; otherwise skips. |
| Env-gated | Novita Ai Python | `docs/tracer/integrations/llm-providers/novita-ai/novita-ai-tracing.mdx` | Runs when required credentials/settings are configured; otherwise skips. |
| Env-gated | Xai Python | `docs/tracer/integrations/llm-providers/xai/xai-tracing.mdx` | Runs when required credentials/settings are configured; otherwise skips. |
| Env-gated | Zai Python | `docs/tracer/integrations/llm-providers/z-ai/z-ai-tracing.mdx` | Runs when required credentials/settings are configured; otherwise skips. |
| Enabled | Openai Javascript | `docs/tracer/integrations/llm-providers/openai/openai-node-js-sdk.mdx` | Checks documented output and Tracer spans. |
| Enabled | Openai Go | `docs/tracer/integrations/llm-providers/openai/openai-go-sdk.mdx` | Checks documented output and Tracer spans. |
| Enabled | Anthropic Python | `docs/tracer/integrations/llm-providers/anthropic/anthropic-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Anthropic Javascript | `docs/tracer/integrations/llm-providers/anthropic/anthropic-sdk-typescript.mdx` | Checks documented output and Tracer spans. |
| Enabled | Anthropic Go | `docs/tracer/integrations/llm-providers/anthropic/anthropic-sdk-go.mdx` | Checks documented output and Tracer spans. |
| Enabled | Groq Python | `docs/tracer/integrations/llm-providers/groq/groq-tracing.mdx` | Uses `GROQ_API_KEY`, checks output and an LLM span. |
| Enabled | Mistral Python | `docs/tracer/integrations/llm-providers/mistralai/mistralai-tracing.mdx` | Uses `MISTRAL_API_KEY`, checks output and an LLM span. |
| Enabled | Claude Agent SDK Python | `docs/tracer/integrations/python/claude-agent-sdk.mdx` | Uses `ANTHROPIC_API_KEY`, checks agent output and an AGENT span. |
| Enabled | Claude Agent SDK TypeScript | `docs/tracer/integrations/typescript/claude-agent-sdk.mdx` | Uses `ANTHROPIC_API_KEY`, checks agent output and an AGENT span. |
| Enabled | Ollama Python | `docs/tracer/integrations/llm-providers/ollama/ollama-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Ollama Javascript | `docs/tracer/integrations/llm-providers/ollama/ollama-node-js-sdk.mdx` | Checks documented output and Tracer spans. |
| Enabled | Ollama Go | `docs/tracer/integrations/llm-providers/ollama/ollama-go-sdk.mdx` | Checks documented output and Tracer spans. |
| Lint-only | Amazon Bedrock Python Lint | `docs/tracer/integrations/llm-providers/amazon-bedrock/amazon-bedrock-tracing.mdx` | Installs dependencies and syntax-checks the example. |
| Lint-only | Amazon Bedrock JavaScript Lint | `docs/tracer/integrations/llm-providers/amazon-bedrock/amazon-bedrock-sdk-js.mdx` | Matches AX policy for short-lived AWS credentials; installs dependencies and syntax-checks the example. |
| Lint-only | Qdrant Python | `docs/tracer/integrations/vector-databases/qdrant.mdx` | Installs dependencies and syntax-checks the example; CI does not provision Qdrant Cloud. |
| Lint-only | Strands Agents Python Lint | `docs/tracer/integrations/python/strands-agents/strands-agents-tracing.mdx` | Installs dependencies and syntax-checks the example. |
| Lint-only | Cohere Python Lint | `docs/tracer/integrations/llm-providers/cohere/cohere-tracing.mdx` | Installs dependencies and syntax-checks the example. |
| Lint-only | Together Python Lint | `docs/tracer/integrations/llm-providers/together/together-tracing.mdx` | Installs dependencies and syntax-checks the example. |
| Lint-only | Openrouter Python Lint | `docs/tracer/integrations/llm-providers/openrouter/openai-tracing.mdx` | Installs dependencies and syntax-checks the example. |
| Lint-only | Orcarouter Python Lint | `docs/tracer/integrations/llm-providers/orcarouter/openai-tracing.mdx` | Installs dependencies and syntax-checks the example. |
| Always skip | Guardrails Python | `docs/tracer/integrations/python/guardrails-ai/guardrails-ai-tracing.mdx` | The documented framework and instrumentor target the quarantined original Guardrails package; the guide needs a rewrite before end-to-end checks can run. |
| Enabled | Langchain Python | `docs/tracer/integrations/python/langchain/langchain-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Openai Agents Typescript | `docs/tracer/integrations/typescript/openai-agents.mdx` | Checks documented output and Tracer spans. |
| Enabled | Instructor Python | `docs/tracer/integrations/python/instructor/instructor-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Llamaindex Python | `docs/tracer/integrations/python/llamaindex/llamaindex-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Dspy Python | `docs/tracer/integrations/python/dspy/dspy-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Haystack Python | `docs/tracer/integrations/python/haystack/haystack-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Langgraph Python | `docs/tracer/integrations/python/langgraph/langgraph-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Agno Python | `docs/tracer/integrations/python/agno/agno-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Atomic Agents Python | `docs/tracer/integrations/python/atomic-agents/atomic-agents-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Autogen Agentchat Python | `docs/tracer/integrations/python/autogen/autogen-agentchat-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Autogen Python | `docs/tracer/integrations/python/autogen/autogen-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Llamaindex Workflows Python | `docs/tracer/integrations/python/llamaindex/llamaindex-workflows-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Microsoft Agent Framework Python | `docs/tracer/integrations/python/microsoft-agent-framework/microsoft-agent-framework-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Smolagents Python | `docs/tracer/integrations/python/hugging-face-smolagents/smolagents-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Beeai Python | `docs/tracer/integrations/python/beeai/beeai-tracing-python.mdx` | Checks documented output and Tracer spans. |
| Enabled | Crewai Python | `docs/tracer/integrations/python/crewai/crewai-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Litellm Python | `docs/tracer/integrations/llm-providers/litellm/litellm-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Pydantic Ai Python | `docs/tracer/integrations/python/pydantic/pydantic-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Portkey Python | `docs/tracer/integrations/python/portkey/portkey-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Beeai Typescript | `docs/tracer/integrations/typescript/beeai/beeai-tracing-js.mdx` | Checks documented output and Tracer spans. |
| Enabled | Mastra Typescript | `docs/tracer/integrations/typescript/mastra/mastra-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Vercel Ai Sdk Typescript | `docs/tracer/integrations/typescript/vercel/vercel-ai-sdk-tracing-js.mdx` | Checks documented output and Tracer spans. |
| Enabled | Ag2 Python | `docs/tracer/integrations/python/ag2/ag2-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Openai Agents Python | `docs/tracer/integrations/llm-providers/openai/openai-agents-sdk-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Langchain Typescript | `docs/tracer/integrations/typescript/langchain/langchain-js.mdx` | Checks documented output and Tracer spans. |
| Enabled | Mcp Python | `docs/tracer/integrations/python/mcp-tracing.mdx` | Checks documented output and Tracer spans. |
| Enabled | Mcp Typescript | `docs/tracer/integrations/typescript/mcp/mcp-tracing-typescript.mdx` | Checks documented output and Tracer spans. |
| Env-gated | Doubleword Python | `docs/tracer/integrations/llm-providers/doubleword/doubleword-tracing.mdx` | Runs when required credentials/settings are configured; otherwise skips. |
| Env-gated | Huggingface Inference Providers Python | `docs/tracer/integrations/llm-providers/hugging-face-inference-providers/hugging-face-inference-providers-tracing.mdx` | Runs when required credentials/settings are configured; otherwise skips. |
| Env-gated | Gravitee Python | `docs/tracer/integrations/llm-providers/gravitee/gravitee-tracing.mdx` | Runs when required credentials/settings are configured; otherwise skips. |
| Env-gated | Qwen Python | `docs/tracer/integrations/llm-providers/qwen/qwen-tracing.mdx` | Runs when required credentials/settings are configured; otherwise skips. |
| Env-gated | Truefoundry Python | `docs/tracer/integrations/llm-providers/truefoundry/truefoundry-tracing.mdx` | Runs when required credentials/settings are configured; otherwise skips. |
| Env-gated | Agentspec Python | `docs/tracer/integrations/python/agentspec/agentspec-tracing.mdx` | Runs when required credentials/settings are configured; otherwise skips. |
| Always skip | Openlit Python | `docs/tracer/integrations/python/openlit/openlit-tracing.mdx` | Routed to `always_skip` to match AX policy. |
| Env-gated | Openllmetry Python | `docs/tracer/integrations/python/openllmetry/openllmetry-tracing.mdx` | Runs when required credentials/settings are configured; otherwise skips. |
| Env-gated | Pipecat Python | `docs/tracer/integrations/python/pipecat/pipecat-tracing.mdx` | Runs when required credentials/settings are configured; otherwise skips. |
| Env-gated | Semantic Kernel Python | `docs/tracer/integrations/python/semantic-kernel/semantic-kernel-tracing.mdx` | Runs when required credentials/settings are configured; otherwise skips. |
| Lint-only | Restate Python | `docs/tracer/integrations/python/restate/restate-tracing.mdx` | Installs dependencies and syntax-checks the example. |
| Always skip | Temporal Python | `docs/tracer/integrations/python/temporal/temporal-tracing.mdx` | Requires a Temporal server and worker that CI does not provision. |
| Lint-only | Prismml Python | `docs/tracer/integrations/llm-providers/prismml/prismml-tracing.mdx` | Installs dependencies and syntax-checks the example. |
| Always skip | Vllm Python | `docs/tracer/integrations/llm-providers/vllm/vllm-tracing.mdx` | Requires a locally hosted vLLM server and model runtime. |
| Always skip | Cloudflare Ai Gateway Python | `docs/tracer/integrations/llm-providers/cloudflare-ai-gateway/cloudflare-ai-gateway-tracing.mdx` | Requires a Cloudflare AI Gateway account and configured endpoint. |
| Lint-only | Bedrock Agentcore Python | `docs/tracer/integrations/python/bedrock-agentcore/bedrock-agentcore-tracing.mdx` | Installs dependencies and syntax-checks the example. |
| Env-gated | Tanstack Ai Typescript | `docs/tracer/integrations/typescript/tanstack-ai/tanstack-ai-tracing.mdx` | Runs when required credentials/settings are configured; otherwise skips. |
| Lint-only | Eve Typescript Lint | `docs/tracer/integrations/typescript/vercel/eve-tracing.mdx` | Installs dependencies and syntax-checks the example. |
| Always skip | Antigravity | `docs/tracer/integrations/coding-agents/antigravity.mdx` | Interactive coding-agent session; no deterministic CI run. |
| Always skip | Claude Code | `docs/tracer/integrations/coding-agents/claude-code.mdx` | Requires an interactive CLI session; no deterministic CI run. |
| Always skip | Codex | `docs/tracer/integrations/coding-agents/codex.mdx` | Requires an interactive CLI session; no deterministic CI run. |
| Always skip | Copilot | `docs/tracer/integrations/coding-agents/copilot.mdx` | Requires an interactive session; no deterministic CI run. |
| Always skip | Cursor | `docs/tracer/integrations/coding-agents/cursor.mdx` | Requires an interactive IDE session; no deterministic CI run. |
| Always skip | Devin | `docs/tracer/integrations/coding-agents/devin.mdx` | Requires a Devin-managed live session. |
| Always skip | Gemini CLI | `docs/tracer/integrations/coding-agents/gemini.mdx` | Requires an interactive CLI session; no deterministic CI run. |
| Always skip | Kiro | `docs/tracer/integrations/coding-agents/kiro.mdx` | Requires an interactive IDE session; no deterministic CI run. |
| Always skip | Oh My Pi | `docs/tracer/integrations/coding-agents/oh-my-pi.mdx` | Requires an interactive terminal session; no deterministic CI run. |
| Always skip | OpenCode | `docs/tracer/integrations/coding-agents/opencode.mdx` | Requires an interactive session; no deterministic CI run. |
| Always skip | Dify | `docs/tracer/integrations/platforms/dify/dify-tracing.mdx` | UI configuration; no self-contained runnable example. |
| Always skip | Flowise | `docs/tracer/integrations/platforms/flowise/flowise-tracing.mdx` | UI configuration; no self-contained runnable example. |
| Always skip | Langflow | `docs/tracer/integrations/platforms/langflow/langflow-tracing.mdx` | UI configuration; no self-contained runnable example. |
| Always skip | Prompt Flow | `docs/tracer/integrations/platforms/prompt-flow/prompt-flow-tracing.mdx` | Configuration guide; no self-contained runnable example. |
| Always skip | NVIDIA NeMo Agent Toolkit | `docs/tracer/integrations/python/nvidia/nemo-agent-tracing.mdx` | External workflow/configuration setup; no self-contained runnable example. |
| Always skip | TrueFoundry platform | `docs/tracer/integrations/platforms/truefoundry/truefoundry-tracing.mdx` | Dashboard configuration; no self-contained runnable example. |
| Always skip | OpenRouter broadcast | `docs/tracer/integrations/llm-providers/openrouter/openrouter-broadcast.mdx` | Dashboard-side broadcast configuration; no runnable app example. |
| Always skip | n8n | `docs/tracer/integrations/platforms/n8n/n8n-tracing.mdx` | Requires a configured server and workflow. |
| Always skip | Open WebUI | `docs/tracer/integrations/platforms/openwebui/openwebui-tracing.mdx` | Requires a deployed app and collector. |
| Always skip | LiveKit Agents | `docs/tracer/integrations/python/livekit-agents/livekit-agents-tracing.mdx` | Requires live session and media traffic. |

| Enabled | Google GenAI Python | `docs/tracer/integrations/llm-providers/google-gen-ai/google-genai-tracing.mdx` | Uses `DOCS_GEMINI_API_KEY`; checks response output and a Tracer LLM span. |
| Enabled | Google ADK Python | `docs/tracer/integrations/python/google-adk/google-adk-tracing.mdx` | Uses `DOCS_GEMINI_API_KEY`; checks response output and a Tracer LLM span. |
| Enabled | Google ADK Provider Python | `docs/tracer/integrations/llm-providers/google-adk/google-adk-tracing.mdx` | Uses `DOCS_GEMINI_API_KEY`; checks response output and a Tracer LLM span. |
| Enabled | Gemini Go SDK | `docs/tracer/integrations/llm-providers/google-gen-ai/gemini-go-sdk.mdx` | Uses `DOCS_GEMINI_API_KEY`; checks response output and the emitted GenAI model attribute. |
| Enabled | Google ADK Java | `docs/tracer/integrations/java/google-adk/google-adk-tracing.mdx` | Uses `DOCS_GEMINI_API_KEY`; runs ADK with the published OpenInference Java agent and verifies an LLM span. |
Add integrations after the runner supports their language and example shape,
credentials are declared, and the verifier checks the behavior the page promises.
Keep this inventory aligned with the harness configuration.
