import pytest

from tracer.server.utils import get_root_path, prepend_root_path, strip_root_path


class TestGetRootPath:
    """Tests for extracting root path from ASGI scope."""

    @pytest.mark.parametrize(
        "scope_root_path,expected",
        [
            ("/app/tracer", "/app/tracer"),
            ("", ""),
            (None, ""),
            ("/app/tracer/", "/app/tracer"),
            ("app/tracer", "/app/tracer"),
            ("/app/tracer///", "/app/tracer"),
            ("/", ""),
        ],
    )
    def test_get_root_path_extraction(self, scope_root_path: str, expected: str) -> None:
        """Should extract and normalize root path from scope, stripping trailing slashes."""
        scope = {"root_path": scope_root_path}
        result = get_root_path(scope)
        assert result == expected


class TestPrependRootPath:
    """Tests for prepending root path to URLs with normalization."""

    @pytest.mark.parametrize(
        "root_path,input_path,expected_result",
        [
            # No root path cases
            ("", "/login", "/login"),
            ("", "login", "/login"),
            (None, "/login", "/login"),
            # Standard root path cases
            ("/app/tracer", "/login", "/app/tracer/login"),
            ("/app/tracer", "login", "/app/tracer/login"),
            # Path normalization cases
            ("app/tracer", "/login", "/app/tracer/login"),
            ("app/tracer", "login", "/app/tracer/login"),
            ("/app/tracer/", "/login", "/app/tracer/login"),
            # Edge cases
            ("/app/tracer///", "/login", "/app/tracer/login"),
            ("/", "/login", "/login"),
            ("app/tracer///", "reset-password", "/app/tracer/reset-password"),
            # Root path "/" cases (no trailing slash in result)
            ("/app/tracer", "/", "/app/tracer"),
            ("", "/", "/"),
            (None, "/", "/"),
            # Empty string input cases
            ("/app/tracer", "", "/app/tracer"),
            ("", "", "/"),
            (None, "", "/"),
            # Trailing slash in input path (should be stripped)
            ("/app/tracer", "login/", "/app/tracer/login"),
            ("/app/tracer", "/login/", "/app/tracer/login"),
            ("", "login/", "/login"),
            ("/app/tracer", "abc/def/", "/app/tracer/abc/def"),
            ("/app/tracer", "/login///", "/app/tracer/login"),
            ("", "login///", "/login"),
        ],
    )
    def test_prepend_root_path_scenarios(
        self, root_path: str, input_path: str, expected_result: str
    ) -> None:
        """Should prepend root path to input path with proper normalization."""
        scope = {"root_path": root_path}
        result = prepend_root_path(scope, input_path)
        assert result == expected_result


class TestStripRootPath:
    """Tests for removing the root path prefix from request paths."""

    @pytest.mark.parametrize(
        "root_path,input_path,expected_result",
        [
            # No root path cases
            ("", "/login", "/login"),
            (None, "/login", "/login"),
            ("/", "/login", "/login"),
            # Standard root path cases
            ("/app/tracer", "/app/tracer/login", "/login"),
            ("/app/tracer", "/app/tracer/oauth2/authorize", "/oauth2/authorize"),
            # Exact match yields "/"
            ("/app/tracer", "/app/tracer", "/"),
            # Root path normalization cases
            ("app/tracer", "/app/tracer/login", "/login"),
            ("/app/tracer/", "/app/tracer/login", "/login"),
            # Prefix must match a full path segment
            ("/app/tracer", "/app/tracerfoo", "/app/tracerfoo"),
            # Paths outside the root path are unchanged
            ("/app/tracer", "/other", "/other"),
            ("/app/tracer", "/", "/"),
        ],
    )
    def test_strip_root_path_scenarios(
        self, root_path: str, input_path: str, expected_result: str
    ) -> None:
        """Should remove the root path prefix only when it matches a full segment."""
        scope = {"root_path": root_path}
        result = strip_root_path(scope, input_path)
        assert result == expected_result

    @pytest.mark.parametrize(
        "root_path,input_path",
        [
            ("/app/tracer", "/login"),
            ("/app/tracer", "/oauth2/authorize"),
            ("", "/login"),
        ],
    )
    def test_strip_inverts_prepend(self, root_path: str, input_path: str) -> None:
        """strip_root_path should undo prepend_root_path for normalized paths."""
        scope = {"root_path": root_path}
        assert strip_root_path(scope, prepend_root_path(scope, input_path)) == input_path
