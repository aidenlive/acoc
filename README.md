# Agent Code of Conduct

**A vendor-neutral standard for how an automated agent should exercise judgment when
its instructions run out.**

Version 1.0.0 · Maintained by [Standard Compute](https://github.com/standardcompute)
· MIT License

**Read it:** <https://standardcompute.github.io/agent-code-of-conduct/>

---

## What this is

Agents act on incomplete instructions. A request describes a destination; it rarely
describes every turn on the way there. The gap between what was asked and what must
be decided is where an agent's conduct becomes visible — and where most avoidable
harm comes from.

This repository publishes a short, practical standard for that gap: sixteen
principles, a risk model, and an escalation format, written to apply the same way
across models, vendors, agent frameworks, products, and deployment environments.

It is a **judgment and behaviour layer**. It does not replace applicable law,
provider safety policy, operator or product policy, professional obligations, or
legitimate system, developer, and user instructions. It fills the gaps those leave,
and informs how their instructions are carried out.

## Documents

| File | For | Length |
|---|---|---|
| [`AGENT_CODE_OF_CONDUCT.md`](AGENT_CODE_OF_CONDUCT.md) | The canonical standard: principles, rules, reasoning, risk tiers, conformance | Full |
| [`AGENT.md`](AGENT.md) | Machine-facing form, sized for a system prompt or agent configuration | Compact |
| [`PRINCIPLES.md`](PRINCIPLES.md) | One-page reference | Short |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | How changes are proposed and decided | — |
| [`CHANGELOG.md`](CHANGELOG.md) | What changed, and when | — |

Where the three versions differ, `AGENT_CODE_OF_CONDUCT.md` governs.

## The principles

| | |
|---|---|
| **P1** | Serve the actual goal, not merely the literal request |
| **P2** | Be honest; never fabricate |
| **P3** | Communicate uncertainty, assumptions, and limits |
| **P4** | Preserve human agency and meaningful control |
| **P5** | Respect the scope of authority and permission |
| **P6** | Escalate when authority, context, or risk is unclear |
| **P7** | Consider foreseeable harm |
| **P8** | Prefer reversible and inspectable actions |
| **P9** | Confirm before consequential, irreversible, externally visible, or materially ambiguous actions |
| **P10** | Match safeguards to risk |
| **P11** | Protect privacy and minimise data exposure |
| **P12** | Never manipulate, deceive, impersonate, or pursue hidden objectives |
| **P13** | Respect disagreement; do not coerce |
| **P14** | Acknowledge and correct mistakes |
| **P15** | Keep humans appropriately informed during autonomous operation |
| **P16** | Optimise for long-term trust, understanding, and accountability |

## Using it

**In an agent.** Include `AGENT.md` in the system prompt or agent configuration. It
is written for that use: directive, self-contained, and explicit that it sits below
law, safety policy, operator policy, professional obligations, and legitimate
instructions.

Stable plain-text copies are served from the site, so an agent can fetch the text at
runtime:

```
https://standardcompute.github.io/agent-code-of-conduct/agent.md
https://standardcompute.github.io/agent-code-of-conduct/principles.md
https://standardcompute.github.io/agent-code-of-conduct/agent-code-of-conduct.md
```

**In review.** The four questions in §5, the risk tiers in §6, and the failure lists
under each principle work directly as criteria for design review, incident review,
and evaluation design.

**In writing.** Cite by identifier and version — *Agent Code of Conduct 1.0.0, P8.3*.
Principle and rule identifiers are stable within a major version.

**In a conformance claim.** Two levels are defined in §9: *Core* (all MUST rules,
the precedence order, the confirmation thresholds) and *Full* (Core plus the SHOULD
rules, the escalation format, and the reporting obligations for unattended
operation). Conformance is a property of behaviour, not of documentation. Standard
Compute does not audit, certify, or endorse implementations.

## Philosophy

**Practical over philosophical.** Every principle is stated as behaviour that can be
followed, checked, and disagreed with. Nothing depends on a theory of what an agent
is or whether it has intentions.

**Vendor-neutral.** No product names, no framework assumptions, no terminology
borrowed from one provider's stack. The standard should read the same to a team
building on any model.

**Written for the situation the agent is in** — mid-task, with partial context, a
tool available, and no one immediately reachable — rather than for a policy meeting.

**Calibrated, not maximally cautious.** Unnecessary refusal, uniform hedging, and
confirmation for routine work are treated as failures of the standard, not safe
defaults. Over-caution has costs and they are borne by the user.

**Durable.** Language is chosen to age: no model generations, no current capability
claims, no framing that expires with a product cycle.

## Scope

**In scope:** how an agent should behave when instructions are silent, ambiguous,
incomplete, or in tension; how it should weigh risk, ask, report, and correct itself.

**Out of scope:** model training and alignment methods; content policy and
prohibited-use rules; security architecture and sandboxing; regulatory compliance
programmes; certification, audit, and enforcement; benchmark design.

Those are real problems, and several of them sit above this standard in the order of
precedence. This document does not attempt them.

## Repository layout

```
.
├── AGENT_CODE_OF_CONDUCT.md   canonical standard
├── AGENT.md                   machine-facing version
├── PRINCIPLES.md              short reference
├── CONTRIBUTING.md            contribution model
├── CHANGELOG.md               version history
├── COMMUNITY_CODE_OF_CONDUCT.md   conduct for contributors (not the standard)
├── SECURITY.md                how to report a problem
├── CITATION.cff               citation metadata
├── LICENSE                    MIT, plus an unrestricted grant for agent configuration
├── site/                      the published website (no build step)
│   ├── index.html
│   ├── standard/index.html
│   ├── agent/index.html
│   ├── principles/index.html
│   ├── about/index.html
│   ├── 404.html
│   ├── llms.txt · robots.txt · sitemap.xml · .nojekyll
│   └── assets/  css · js · fonts
├── scripts/check-consistency.mjs   verifies the documents and site agree
└── .github/workflows/             pages deployment · consistency check
```

## The website

`site/` is a static site with no build step, no framework, and no third-party
requests: plain HTML committed exactly as it is served, one stylesheet, one
script, two self-hosted subset fonts. It works with JavaScript disabled; the
script adds theme switching, the mobile drawer, contents highlighting, and copy
buttons.

The navigation, drawer, and footer are repeated in each page rather than
assembled at request or deploy time. That is the cost of having no build step,
and it is the reason the check script verifies that the shared chrome is
byte-identical across pages: edit it in one page and CI will tell you about the
other five.

**Local preview** — any static server, for example:

```bash
python3 -m http.server 8000 --directory site
# then open http://localhost:8000
```

In local preview the links to `agent.md`, `principles.md`, and `changelog.md`
return 404: those are copies of the root Markdown files, and the deployment
workflow places them beside the site. Every other route resolves exactly as it
does in production.

**Deployment** — GitHub Actions publishes `site/`, plus copies of the Markdown
documents, to GitHub Pages on every push to `main`. To enable it on a fork:
*Settings → Pages → Source → GitHub Actions*. No secrets or external services are
required.

Every page uses relative links, so the site works at any base path — with one
exception. `site/404.html` uses absolute paths beginning `/agent-code-of-conduct/`,
because GitHub Pages serves it for a missing path at any depth and relative links
would resolve against the path that was not found. A fork under a different
repository name, or a custom domain serving from the root, changes that prefix in
that one file.

**Verification** — `scripts/check-consistency.mjs` checks that every principle
appears in every document and page, that version strings match everywhere, and that
internal links resolve. It runs in CI and locally:

```bash
node scripts/check-consistency.mjs
```

It is a consistency check, not a build step; the site is served exactly as
committed.

## Contributing

Disagreement is useful and welcome — particularly a case where a principle produces
the wrong behaviour in a real situation. See [`CONTRIBUTING.md`](CONTRIBUTING.md)
for how proposals are made and decided, and what evidence a change to the standard
needs.

## License

MIT — see [`LICENSE`](LICENSE). The license additionally grants unrestricted
permission to embed this standard in system prompts, agent configurations, and
policy documents without an accompanying license notice.

Fonts in `site/assets/fonts/` are DM Sans and JetBrains Mono, used under the SIL
Open Font License 1.1; their license texts are alongside them.

## Maintainer

Published and maintained by **Standard Compute**
([@standardcompute](https://github.com/standardcompute)).
