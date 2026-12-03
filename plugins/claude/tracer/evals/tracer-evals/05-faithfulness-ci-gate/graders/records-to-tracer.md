---
type: regex
target: {source: file, path: test_faithfulness.py}
match: contains
---
@pytest\.mark\.tracer|run_experiment\s*\(
