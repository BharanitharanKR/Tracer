from typing import Optional

import strawberry
from strawberry.scalars import JSON

from tracer.db.types.annotation_configs import OptimizationDirection
from tracer.server.api.types.PromptVersionTemplate import PromptMessage


@strawberry.type
class ClassificationEvaluatorConfig:
    name: str
    description: Optional[str] = None
    optimization_direction: OptimizationDirection
    messages: list[PromptMessage]
    choices: JSON
