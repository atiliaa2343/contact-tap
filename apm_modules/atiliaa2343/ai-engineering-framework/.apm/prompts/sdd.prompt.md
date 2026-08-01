---
mode: agent
description: "Run the full spec-driven development pipeline for a new feature: orchestrator -> solutions engineer -> software engineer -> qa engineer."
---

# Spec-Driven Development

Given a feature request, run it through the full pipeline:

1. **Orchestrator**: open `.specs/{task-slug}/`, sequence the stages below.
2. **Solutions Engineer**: produce `requirements.md` and `design.md`.
3. **Software Engineer**: produce `tasks.md`, implement via TDD.
4. **QA Engineer**: validate against `requirements.md`, produce `qa-report.md`.

Stop and ask for confirmation after `design.md` is written, and again after `qa-report.md` is written, before proceeding to the next stage.
