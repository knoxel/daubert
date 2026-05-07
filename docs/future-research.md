# Future Research Directions

## Legal Evaluation Benchmarks

Develop a corpus of anonymized or synthetic forensic AI explanation records annotated by attorneys, forensic scientists, and evidence scholars. Use it to measure whether VeriDict scoring aligns with expert admissibility concerns.

## Domain-Specific Daubert Profiles

Different forensic domains have different failure modes. Future profiles should define required disclosures for fingerprints, bloodstain interpretation, ballistics, wound classification, facial reconstruction summaries, and DNA probability explanations.

## Explanation Faithfulness

VeriDict currently evaluates the provided explanation. Future work should compare explanations against model internals, logs, feature attributions, and reproducibility artifacts to detect post-hoc rationalization.

## Calibration and Uncertainty

Research should evaluate whether reported confidence scores are calibrated across evidence quality, demographic groups, acquisition devices, and lab conditions.

## Cross-Examination Simulation

Adversarial questioning can be expanded with legal strategy models, jurisdiction-specific evidentiary doctrine, and structured response evaluation.

## Courtroom Readability

Future readability work should combine general readability metrics with legal comprehension studies, expert testimony constraints, and judge-facing terminology simplification.

## Governance

Research should define audit logs, model cards, chain-of-custody metadata, provenance requirements, and reporting standards for AI-generated forensic evidence explanations.
