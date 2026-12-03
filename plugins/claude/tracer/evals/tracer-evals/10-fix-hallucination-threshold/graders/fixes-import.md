---
type: regex
target: {source: file, path: hallucination_check.py}
match: contains
---
from tracer\.evals\.metrics import|ClassificationEvaluator
