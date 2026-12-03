class TracerException(Exception):
    pass


class TracerContextLimitExceeded(TracerException):
    pass


class TracerTemplateMappingError(TracerException):
    pass


class TracerUnsupportedAudioFormat(TracerException):
    pass


class TracerUnsupportedImageFormat(TracerException):
    pass


class TracerDecisionRefusal(TracerException):
    """Raised when a decision model refuses to answer a classification question."""

    pass
