import strawberry

from tracer.server.api.mutations.agent_session_mutations import AgentSessionMutationMixin
from tracer.server.api.mutations.annotation_config_mutations import AnnotationConfigMutationMixin
from tracer.server.api.mutations.api_key_mutations import ApiKeyMutationMixin
from tracer.server.api.mutations.chat_mutations import (
    ChatCompletionMutationMixin,
)
from tracer.server.api.mutations.dataset_label_mutations import DatasetLabelMutationMixin
from tracer.server.api.mutations.dataset_mutations import DatasetMutationMixin
from tracer.server.api.mutations.dataset_split_mutations import DatasetSplitMutationMixin
from tracer.server.api.mutations.document_annotations_mutations import (
    DocumentAnnotationMutationMixin,
)
from tracer.server.api.mutations.evaluator_mutations import EvaluatorMutationMixin
from tracer.server.api.mutations.experiment_mutations import ExperimentMutationMixin
from tracer.server.api.mutations.generative_model_custom_provider_mutations import (
    GenerativeModelCustomProviderMutationMixin,
)
from tracer.server.api.mutations.model_mutations import ModelMutationMixin
from tracer.server.api.mutations.oauth2_grant_mutations import OAuth2GrantMutationMixin
from tracer.server.api.mutations.project_annotations_mutations import (
    ProjectAnnotationMutationMixin,
)
from tracer.server.api.mutations.project_mutations import ProjectMutationMixin
from tracer.server.api.mutations.project_session_annotations_mutations import (
    ProjectSessionAnnotationMutationMixin,
)
from tracer.server.api.mutations.project_trace_retention_policy_mutations import (
    ProjectTraceRetentionPolicyMutationMixin,
)
from tracer.server.api.mutations.prompt_label_mutations import PromptLabelMutationMixin
from tracer.server.api.mutations.prompt_mutations import PromptMutationMixin
from tracer.server.api.mutations.prompt_version_tag_mutations import PromptVersionTagMutationMixin
from tracer.server.api.mutations.sandbox_config_mutations import SandboxConfigMutationMixin
from tracer.server.api.mutations.secret_mutations import SecretMutationMixin
from tracer.server.api.mutations.span_annotations_mutations import SpanAnnotationMutationMixin
from tracer.server.api.mutations.system_settings_mutations import SystemSettingsMutationMixin
from tracer.server.api.mutations.trace_annotations_mutations import TraceAnnotationMutationMixin
from tracer.server.api.mutations.trace_mutations import TraceMutationMixin
from tracer.server.api.mutations.user_mutations import UserMutationMixin


@strawberry.type
class Mutation(
    AgentSessionMutationMixin,
    AnnotationConfigMutationMixin,
    ApiKeyMutationMixin,
    ChatCompletionMutationMixin,
    DatasetLabelMutationMixin,
    DatasetMutationMixin,
    DatasetSplitMutationMixin,
    DocumentAnnotationMutationMixin,
    EvaluatorMutationMixin,
    ExperimentMutationMixin,
    GenerativeModelCustomProviderMutationMixin,
    ModelMutationMixin,
    OAuth2GrantMutationMixin,
    ProjectAnnotationMutationMixin,
    ProjectMutationMixin,
    ProjectTraceRetentionPolicyMutationMixin,
    PromptMutationMixin,
    PromptVersionTagMutationMixin,
    PromptLabelMutationMixin,
    SandboxConfigMutationMixin,
    SecretMutationMixin,
    SpanAnnotationMutationMixin,
    SystemSettingsMutationMixin,
    ProjectSessionAnnotationMutationMixin,
    TraceAnnotationMutationMixin,
    TraceMutationMixin,
    UserMutationMixin,
):
    pass
