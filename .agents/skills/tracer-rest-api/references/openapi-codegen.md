# OpenAPI & Codegen

Run `make openapi` after any endpoint change. Generates:
- `schemas/openapi.json`
- `packages/tracer-client/src/tracer/client/__generated__/v1/__init__.py` (Python TypedDict)
- `js/packages/tracer-client/src/__generated__/api/v1.ts` (TypeScript, tracer-client)
- `js/app/src/api/__generated__/v1.ts` (TypeScript, frontend)

Commit all four with your endpoint changes. CI fails on drift if any of them is stale.

CI runs `openapi-diff` on PRs modifying the schema. **Incompatible** = removed endpoints/fields, changed types, renamed operationIds. **Compatible** = new endpoints, new optional fields, new schemas/enum values.
