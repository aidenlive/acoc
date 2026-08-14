# Security

This repository publishes documents and a static website. It has no backend, no
build step, no runtime dependencies, and collects no data.

## What to report here

- A vulnerability in the published website — for example content injection through
  the page markup or scripts, or a way to make the site load or execute anything it
  does not ship.
- A compromised or altered asset in this repository.
- A supply-chain concern with the GitHub Actions workflows.

## What to report elsewhere

- **Behaviour of a specific agent or model.** This project publishes a standard; it
  does not operate agents. Report to the vendor or operator of the system.
- **A weakness in the standard itself** — a rule that produces unsafe behaviour, a
  gap an attacker could exploit, an instruction-injection pattern the standard does
  not cover. That is a substantive contribution, not a vulnerability: open a public
  issue so it can be discussed and fixed in the text.

## How to report

Open a GitHub security advisory on this repository
(*Security → Report a vulnerability*), or, if that is not available to you, open an
issue that describes the problem without including anything that would make
exploitation easier.

Expect an acknowledgement within seven days. Fixes to the site are usually same-day;
the site is small enough that there is rarely a reason to wait.

## Scope notes

Report against the deployed site at
<https://standardcompute.github.io/agent-code-of-conduct/> and the contents of the
default branch. Findings that require an attacker to already control the repository,
the GitHub account, or the user's browser are out of scope.
