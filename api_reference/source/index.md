---
myst:
  html_meta:
    "description lang=en": |
      Top-level documentation for tracer,
      with links to the rest of the site..
html_theme.sidebar_secondary.remove: true
---

# Tracer Python Reference

Welcome to Tracer's Python reference. This reference details Tracer's Python API and how to use its various features. To get a complete guide on how to use Tracer, including tutorials, quickstarts, and concept explanations, see the [complete documentation](https://arize.com/docs/phoenix).

## Sub-Packages

The `tracer` package includes the entire Tracer platform. However if you have deployed the Tracer platform, there are light-weight Python packages that can be used in conjunction with the platform.

- **[tracer-otel](https://phoenix-otel.readthedocs.io/)** - Provides a lightweight wrapper around OpenTelemetry primitives with Tracer-aware defaults
- **[tracer-client](https://phoenix-client.readthedocs.io/)** - Lightweight client for interacting with the Tracer server via its OpenAPI REST interface

- **[tracer-evals](https://phoenix-evals.readthedocs.io/)** - Tooling to evaluate LLM applications including RAG relevance, answer relevance, and more
