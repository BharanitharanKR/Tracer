"""
Templating module - DEPRECATED

This module has been moved to tracer.evals.llm.prompts.
All imports from this module will continue to work but will issue deprecation warnings.

Please update your imports to use tracer.evals.llm.prompts instead.
"""

import warnings

# Re-export everything from the new location for backward compatibility
from tracer.evals.llm.prompts import (
    FormatterFactory,
    FStringFormatter,
    MustacheFormatter,
    Template,
    TemplateFormat,
    TemplateFormatter,
    detect_template_format,
)

# Issue deprecation warning when module is imported
warnings.warn(
    "The tracer.evals.templating module is deprecated and will be removed in a future version. "
    "Please use tracer.evals.llm.prompts instead.",
    DeprecationWarning,
    stacklevel=2,
)

__all__ = [
    "FormatterFactory",
    "FStringFormatter",
    "MustacheFormatter",
    "Template",
    "TemplateFormat",
    "TemplateFormatter",
    "detect_template_format",
]
