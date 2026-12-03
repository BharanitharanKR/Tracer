class TracerException(Exception):
    pass


class TracerEvaluationNameIsMissing(TracerException):
    pass


class TracerMigrationError(TracerException):
    pass
