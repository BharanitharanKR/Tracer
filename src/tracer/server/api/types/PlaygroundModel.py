import strawberry
from strawberry.types import Info

from tracer.server.api.context import Context
from tracer.server.api.types.GenerativeProvider import GenerativeProviderKey
from tracer.server.api.types.ModelInterface import ModelInterface


@strawberry.type
class PlaygroundModel(ModelInterface):
    name_value: strawberry.Private[str]
    provider_key_value: strawberry.Private[GenerativeProviderKey]

    @strawberry.field
    async def name(self, info: Info[Context, None]) -> str:
        return self.name_value

    @strawberry.field
    async def provider_key(self, info: Info[Context, None]) -> GenerativeProviderKey:
        return self.provider_key_value
