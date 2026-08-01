# ai-engineering-framework

A personal, reusable library of agents, instructions, prompts, and templates for spec-driven development — install it into any project via [APM (Agent Package Manager)](https://microsoft.github.io/apm/) instead of rewriting coding standards and role prompts from scratch each time.

## Pipeline

```
Orchestrator → Solutions Engineer → Software Engineer → QA Engineer
```

- **Orchestrator** — coordinates the pipeline, doesn't write code or specs itself.
- **Solutions Engineer** — turns a request into `requirements.md` + `design.md`.
- **Software Engineer** — turns the design into `tasks.md` + implementation via TDD.
- **QA Engineer** — validates the implementation against `requirements.md`.

Each stage writes to `.specs/{task-slug}/` in the consuming project, so the spec trail is a visible, reviewable artifact — not just chat history.

## What's included

```
.apm/
  agents/
    orchestrator.agent.md
    solutions-engineer.agent.md
    software-engineer.agent.md
    qa-engineer.agent.md
  instructions/
    coding-standards.instructions.md
  prompts/
    sdd.prompt.md
  templates/
    requirements.md
    design.md
    tasks.md
```

## Using this in a project

1. Install APM: `brew tap microsoft/apm && brew install apm`
2. In your project's `apm.yml`, add this as a dependency:

```yaml
name: my-project
version: 1.0.0
targets: [claude, copilot]
dependencies:
  apm:
    - yourname/ai-engineering-framework#v0.1.0
```

3. Run `apm install` — this compiles the agents/instructions/prompts into your project's harness directories (`.claude/`, `.github/`, etc.).
4. Invoke `@orchestrator` (or run the `sdd` prompt) to kick off spec-driven development on a new feature.

## Status

Early / personal use — v0.1.0. Coding standards are a starter set and will evolve as this gets used on real projects.

## License

MIT — see [LICENSE](LICENSE).
