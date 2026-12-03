Evals
===============
.. contents:: :local:


LLM Interfaces
------------------

LLM
~~~~~~~~~~~
.. autoclass:: tracer.evals.llm.LLM
   :members:
   :show-inheritance:


Prompt Template
~~~~~~~~~~~~~~~
.. autoclass:: tracer.evals.llm.PromptTemplate
   :members:
   :show-inheritance:


Evaluator Abstractions
----------------------

Evaluator Base
~~~~~~~~~~~~~~
.. autoclass:: tracer.evals.Evaluator
   :members:
   :show-inheritance:

LLMEvaluator
~~~~~~~~~~~~
.. autoclass:: tracer.evals.LLMEvaluator
   :members:
   :show-inheritance:

ClassificationEvaluator
~~~~~~~~~~~~~~~~~~~~~~~~
.. autoclass:: tracer.evals.ClassificationEvaluator
   :members:
   :show-inheritance:

Core Functions
--------------

create_evaluator
~~~~~~~~~~~~~~~~
.. autofunction:: tracer.evals.create_evaluator

create_classifier
~~~~~~~~~~~~~~~~~
.. autofunction:: tracer.evals.create_classifier


bind_evaluator
~~~~~~~~~~~~~~
.. autofunction:: tracer.evals.bind_evaluator

evaluate_dataframe
~~~~~~~~~~~~~~~~~~
.. autofunction:: tracer.evals.evaluators.evaluate_dataframe

async_evaluate_dataframe
~~~~~~~~~~~~~~~~~~~~~~~~
.. autofunction:: tracer.evals.evaluators.async_evaluate_dataframe


Score
-----

Score
~~~~~~
.. autoclass:: tracer.evals.Score
   :members:
   :exclude-members: name, score, label, explanation, metadata, kind, direction
   :show-inheritance:


Built-in Metrics
------------------

.. automodule:: tracer.evals.metrics
   :members:

Utilities
---------

.. automodule:: tracer.evals.utils
   :members:
   :exclude-members: InputMappingType, download_benchmark_dataset, emoji_guard
