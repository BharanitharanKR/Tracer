---
type: regex
target: {source: file, path: run_eval_experiment.py}
match: contains
---
from tracer\.client(\.experiments)? import
