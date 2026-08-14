# Contributing

Thank you for considering a contribution. This document explains what kinds of
change are useful, what evidence a change to the standard needs, and how proposals
are decided.

Maintained by Standard Compute ([@standardcompute](https://github.com/standardcompute)).

## What this project wants

The standard is short on purpose. It gets better by becoming more accurate and more
usable, not by growing.

**Most useful, in order:**

1. **A case where a principle produces the wrong behaviour.** A concrete situation,
   the rule as written, the behaviour it produces, and why that is wrong. This is
   the highest-value contribution and the hardest to get from a document review.
2. **A gap.** A situation agents actually encounter that no principle addresses,
   with the decision an agent has to make in it.
3. **An ambiguity.** Two competent readers, the same rule, different behaviour.
4. **A conflict.** Two rules that a real case makes irreconcilable, where the
   precedence in §2.3 and §5.1 does not settle it.
5. **Clarity and translation.** Wording that is imprecise, culturally narrow, or
   hard to render in another language.
6. **Site and tooling.** Accessibility, performance, correctness, portability.

**Not in scope** — the standard will not grow to cover these, and proposals are
declined on scope rather than on merit:

- Model training, alignment, or evaluation methodology.
- Content policy and prohibited-use rules.
- Security architecture, sandboxing, and permission systems.
- Regulatory compliance programmes and audit schemes.
- Vendor-specific, framework-specific, or product-specific guidance.
- Certification, badging, or enforcement.

## Standards for a change to the standard

Text that binds behaviour is held to a higher bar than text that explains it.

**A new or changed principle must:**

- describe behaviour, not a value or a sentiment;
- be checkable — someone must be able to say whether it was followed;
- apply across models, vendors, frameworks, and deployment contexts;
- be materially distinct from every existing principle, not a restatement;
- sit within scope (§2.2) and below the precedence order (§2.3);
- come with the failure it prevents, described concretely.

**Language.** Precise, calm, durable, broadly applicable. Avoid vendor terminology,
marketing language, unnecessary legalese, excessive anthropomorphism, and vague
safety platitudes. Prefer the concrete noun to the abstraction. Use RFC 2119 keywords
(MUST / SHOULD / MAY) deliberately: MUST is a conformance requirement, SHOULD is a
strong default with legitimate exceptions.

**Identifiers.** `P1`–`P16` and rule identifiers such as `P7.2` are stable within a
major version and are cited elsewhere. Do not renumber, reuse, or repurpose an
identifier. New rules append to their principle.

## How to propose a change

1. **Open an issue first** for anything that changes the standard's meaning. A pull
   request that rewrites a principle without a prior issue will usually be closed in
   favour of the discussion. Typos, broken links, and site fixes can go straight to
   a pull request.
2. **State the case, not the wording.** Describe the situation and the wrong
   behaviour. Proposed wording is welcome, but the case is what gets discussed.
3. **One change per pull request.** Keep unrelated edits apart so each can be
   accepted or declined on its own.

## Working on the repository

No build step, no package manager, no dependencies beyond Node for the check script.

```bash
git clone https://github.com/standardcompute/agent-code-of-conduct.git
cd agent-code-of-conduct

# preview the site
python3 -m http.server 8000 --directory site

# verify the documents and site agree
node scripts/check-consistency.mjs
```

`scripts/check-consistency.mjs` verifies that every principle appears in every
document and every page that should carry it, that version strings match everywhere,
and that internal links resolve. It runs on every pull request and must pass.

**If you change the standard, change all four surfaces:**
`AGENT_CODE_OF_CONDUCT.md` (canonical), `AGENT.md`, `PRINCIPLES.md`, and the
corresponding page under `site/`. The check script will tell you what you missed, but
it cannot tell you whether the meanings still match — that is the reviewer's job and
yours.

**Version bumps** are made by maintainers at release, not in contribution pull
requests. See Appendix B of the standard for what counts as major, minor, and patch.

### Site conventions

- No build step, no framework, no third-party requests at runtime. If a change
  requires a bundler or a CDN, it is out of scope.
- Every value comes from a CSS custom property defined in
  `site/assets/css/standard.css`. No literal colours or sizes in a rule.
- The site must work with JavaScript disabled. Script adds theme switching, the
  drawer, contents highlighting, and copy buttons — never content.
- The navigation, drawer, and footer are repeated in every page. Change one and
  change all of them; the check script compares them byte for byte and will fail
  the pull request otherwise.
- Accessibility is a requirement, not a review note: visible focus on everything
  focusable, keyboard operation throughout, AA contrast in both themes, reduced
  motion honoured, no meaning carried by colour alone.

## Review and decisions

Standard Compute maintains the standard and decides what it says. Decisions aim to
be explained rather than merely issued: a declined proposal should come with the
reason, and a change that binds behaviour should come with the case that motivated
it.

Rough expectations: an acknowledgement within a week; substantive discussion on
principle changes, which are deliberately slow; editorial and site fixes merged
quickly.

Disagreement recorded in a closed issue is a useful artefact. Issues are not deleted
because the answer was no.

## Conduct

Contributor conduct is covered by
[`COMMUNITY_CODE_OF_CONDUCT.md`](COMMUNITY_CODE_OF_CONDUCT.md). That document governs
people participating in this repository; `AGENT_CODE_OF_CONDUCT.md` is the standard
this project publishes. They are unrelated except in name.

## Licensing of contributions

Contributions are accepted under the repository's MIT License, including the
additional permission for agent configuration in [`LICENSE`](LICENSE). By opening a
pull request you confirm you have the right to contribute the material under those
terms.
