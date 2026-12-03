import strawberry
from strawberry.scalars import JSON

from tracer.db.types.prompts import PromptTemplateFormat
from tracer.server.api.redaction import Redacted


@strawberry.input
class PromptTemplateOptions:
    variables: Redacted[JSON]
    format: PromptTemplateFormat
