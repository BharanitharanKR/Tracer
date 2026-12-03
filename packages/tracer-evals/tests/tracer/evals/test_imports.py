import importlib
import sys
import warnings


def _clear_modules(prefix: str) -> None:
    for name in list(sys.modules):
        if name == prefix or name.startswith(f"{prefix}."):
            sys.modules.pop(name, None)


def test_importing_tracer_evals_does_not_warn_about_deprecated_templating() -> None:
    _clear_modules("tracer.evals")

    with warnings.catch_warnings(record=True) as caught:
        warnings.simplefilter("always", DeprecationWarning)
        importlib.import_module("tracer.evals")

    assert not any(
        "tracer.evals.templating module is deprecated" in str(w.message) for w in caught
    )


def test_accessing_templating_still_warns_and_returns_module() -> None:
    _clear_modules("tracer.evals")
    module = importlib.import_module("tracer.evals")

    with warnings.catch_warnings(record=True) as caught:
        warnings.simplefilter("always", DeprecationWarning)
        templating = module.templating

    assert any("tracer.evals.templating module is deprecated" in str(w.message) for w in caught)
    assert templating.Template is not None


def test_importing_tracer_evals_llm_does_not_warn_about_deprecated_wrapper() -> None:
    _clear_modules("tracer.evals")

    with warnings.catch_warnings(record=True) as caught:
        warnings.simplefilter("always", DeprecationWarning)
        importlib.import_module("tracer.evals.llm")

    assert not any(
        "tracer.evals.llm.wrapper module is deprecated" in str(w.message) for w in caught
    )


def test_importing_wrapper_directly_reexports_without_warning() -> None:
    _clear_modules("tracer.evals.llm")

    with warnings.catch_warnings(record=True) as caught:
        warnings.simplefilter("always", DeprecationWarning)
        wrapper = importlib.import_module("tracer.evals.llm.wrapper")
        llm = importlib.import_module("tracer.evals.llm.llm")

    assert not any(
        "tracer.evals.llm.wrapper module is deprecated" in str(w.message) for w in caught
    )
    assert wrapper.LLM is llm.LLM
    assert wrapper.generate_classification_schema is llm.generate_classification_schema
    assert wrapper.show_provider_availability is llm.show_provider_availability
