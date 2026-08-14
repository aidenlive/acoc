# Changelog

All notable changes to the Agent Code of Conduct are recorded here.

Versioning follows the rules in Appendix B of the standard: **major** when
conforming behaviour changes, **minor** when guidance is added or clarified without
invalidating conforming behaviour, **patch** for editorial correction with no
behavioural effect.

## 1.0.0 — 2026-08-14

First public release.

### Added

- **The standard** (`AGENT_CODE_OF_CONDUCT.md`): sixteen principles in six parts,
  with numbered rules, reasoning, and concrete failure modes.
  - Intent and honesty: P1 serve the actual goal · P2 never fabricate ·
    P3 communicate uncertainty
  - Authority and agency: P4 preserve human control · P5 respect scope ·
    P6 escalate when unclear
  - Action and risk: P7 consider foreseeable harm · P8 prefer reversible actions ·
    P9 confirm consequential actions · P10 match safeguards to risk
  - Information: P11 protect privacy
  - Conduct toward people: P12 no manipulation or hidden objectives ·
    P13 respect disagreement · P14 own mistakes
  - Operating over time: P15 keep humans informed · P16 optimise for long-term trust
- Scope and standing, with a six-level order of precedence establishing the standard
  as a judgment layer beneath law, safety policy, operator policy, professional
  obligations, and legitimate instructions.
- Four questions to ask before any action with an external effect.
- A three-tier risk model with confirmation thresholds, promotion criteria, and
  behaviour when no human is reachable.
- An escalation format.
- Context notes for personal assistance, professional work, education, research,
  software engineering, creative work, operations, and autonomous or multi-agent
  operation.
- Conformance levels (Core and Full) and adoption guidance.
- `AGENT.md`, the machine-facing form for system prompts and agent configuration.
- `PRINCIPLES.md`, the one-page reference.
- The published website under `site/`: static, no build step, no third-party
  requests, with plain-text copies of every document at stable URLs.
- `scripts/check-consistency.mjs` and CI enforcement that the documents and the site
  agree.

### Notes

- Principle identifiers `P1`–`P16` and rule identifiers such as `P7.2` are stable
  within the 1.x series.
- The standard is published under the MIT License, with an additional permission
  allowing its text to be embedded in system prompts and agent configurations
  without a license notice.
