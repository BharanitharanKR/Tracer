from tracer.exceptions import TracerException


class InvalidParquetMetadataError(TracerException):
    pass


class IncompatibleLibraryVersionError(TracerException):
    pass
