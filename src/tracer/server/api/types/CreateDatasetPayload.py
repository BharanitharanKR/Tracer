import strawberry

from tracer.server.api.types.Dataset import Dataset


@strawberry.type
class CreateDatasetPayload:
    dataset: Dataset
