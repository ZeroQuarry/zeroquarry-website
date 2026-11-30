---
title: "Your agents never took the security training: org policy as skills over MCP"
slug: "skills-over-mcp"
date: "2026-11-30"
author: "Shane Connelly"
status: "Shipped"
ogTitle: "Your agents never took the security training"
image: "/assets/research/skills-over-mcp-og.png"
ogImageWidth: 1520
ogImageHeight: 1064
draft: false
disclosure: false
description: "SOC 2 and ISO 27001 assume the engineer making a change knows the company's policy. More and more of the changes are now written by agents that have never read it. ZeroQuarry now serves your SDLC and compliance policy to every connected agent as skills over MCP, generated per account and loaded only when the work needs them."
ogDescription: "Compliance frameworks assume the engineer knows the policy. The agent writing the change has never read it. ZeroQuarry now serves your SDLC and compliance policy to every connected agent as skills over MCP."
featuredSummary: "Compliance frameworks were written for engineers who read the policy, signed the acknowledgment and sat through the training. The agents writing a growing share of your changes did none of that. ZeroQuarry now serves your SDLC and compliance policy to every connected agent as skills over MCP: generated per account from reviewed templates, loaded progressively, and reachable from clients that don't support MCP skills yet."
tags:
  - agent-security
  - sdlc
  - compliance
  - mcp
  - skills
  - agentic-development
---

**Watch the walkthrough:** [skills over MCP in ZeroQuarry](https://www.youtube.com/watch?v=_QJznt6nsKc) shows everything in this post running end to end: picking practices in the console, connecting an agent, and watching it load the policy before it touches a commit.

Every SOC 2 and ISO 27001 program I've run had the same assumption underneath it: the person making a change knows the rules. They read the secure development policy during onboarding. They signed an acknowledgment, sat through the annual security awareness training, and when they didn't know something they asked someone. The auditor checks that the policy exists, that people were told about it, and that the changes going out show it being followed.

Now a growing share of those changes is written by an agent that has never read the policy. It didn't sign anything or take the training, and it starts every session with no memory of the last one. It's fast and capable and it does what you ask. It just doesn't know what your company requires.

That's the gap we built this release for. ZeroQuarry now serves your organization's SDLC and compliance policy to every agent connected to it, as [Agent Skills](https://agentskills.io) over MCP. The skills are generated per account from what you select in the console, loaded progressively so they don't swamp the agent's context, and they reach clients that don't support MCP skills yet.

## Agents don't write secure code without specific guidance

This has been the theme of a lot of what we've published. Benchmarks keep finding that [coding agents write secure code only about 25% of the time](https://hackernoon.com/secure-code-benchmark-finds-top-coding-agents-write-secure-code-only-25percent-of-the-time). I [built a game with LLMs in a weekend and internet scanners hacked it in two hours](/research/mechquarry-hacked-in-two-hours/). The same models are strong at *finding* vulnerabilities, which seems contradictory until you notice the difference: when you ask an agent to look for security problems, it looks for them. When you ask it to build a feature, it builds the feature.

The agent usually has the general knowledge. Ask a frontier model what to do with a leaked AWS key and it'll give you a decent answer. What it lacks is *your* answer, which is the part an auditor cares about:

- Which secrets manager the replacement credential goes into
- Whether a security fix needs a ticket first, and in which tracker
- Whether vulnerability details can go in a public commit message before disclosure
- How many approvals a change to the auth code needs
- Whether every fix has to ship with a regression test
- How agent-written changes get attributed in history

None of that is generic secure-coding advice. It's company policy, it differs between companies, and the agent can't infer it from the code. If it isn't written somewhere the agent reads, the agent will make a reasonable guess. A reasonable guess is how you end up with a hotfix that names the vulnerability in its commit subject three weeks before disclosure, or a leaked key that got deleted from the file but never rotated.

## Compliance frameworks weren't written for agentic development

The frameworks aren't wrong. They're written around people. SOC 2's change management criterion (CC8.1) expects changes to be authorized, reviewed and approved. ISO 27001:2022 has controls for a secure development lifecycle (Annex A 8.25), secure coding (8.28) and change management (8.32). Both lean on *communicating* the policy to the people doing the work: SOC 2 through how the organization communicates responsibilities (CC2.2), ISO through awareness, education and training (A.6.3).

That last part is where the model breaks. The controls that make sure engineers know what to do are onboarding, training and acknowledgment, and all three happen to a human, once, and then get relied on for a year. An agent doesn't go through onboarding. A new session doesn't carry forward what the last one learned. When the engineer hands most of the implementation to an agent, the person who took the training is now supervising something that didn't.

In [our post on agentic development loops](/research/agent-development-loops/) I argued that the first fix is writing your SDLC where the agent will look: your `AGENTS.md`. That still helps, and we do it. It stops scaling once you have more than a handful of repositories. Each repo gets its own copy, the copies drift, and the person who owns the policy (security, or whoever runs compliance) usually isn't the person who owns the repository. When the policy changes, someone has to go open a pull request in forty places.

## Why skills, and why over MCP

Skills are the right shape for policy. A skill is a short document with a name and a description that tells the agent *when* it applies, plus a body the agent only reads when it does. That's how a well-run engineering org treats policy anyway. You don't recite the leaked-secret runbook at the start of every task. You follow it when a secret leaks.

Delivering them over MCP fixes the distribution problem. Any agent that uses ZeroQuarry already has an MCP connection to it, so the skills come over the same connection. There's one source, owned by whoever owns the policy, and it's current at the start of every session. Change a practice in the console and every connected agent gets the new version next session, in every repository, without anyone opening forty pull requests.

ZeroQuarry implements the MCP skills extension (SEP-2640). Every skill is served as a resource under `skill://zeroquarry/<skill-name>/...`, clients enumerate the pack with `skills/list`, and read one with `skills/get`. The pack is per account, so your agents see your org's policy skills alongside the skills that teach them how to drive ZeroQuarry itself (running a security review, checking dependencies, testing a live target).

## How the policy skills are generated

In the console, an owner or admin picks the practices the organization follows. There are eleven today:

| Practice | What the agent is told |
|---|---|
| Issues & PRs | Every security action item becomes a ticket and lands as a reviewed pull request |
| Conventional Commits | Commits follow Conventional Commits 1.0.0 and trace fixes to findings |
| Trunk-based development | Short-lived branches off main, small changes, flags for incomplete work |
| Code review & approvals | Human review before merge, owner review for sensitive paths, AI-written code disclosed |
| Threat modeling | Changes that move a trust boundary get a short threat model before code is written |
| Private security fixes | Vulnerability details stay need-to-know until disclosure |
| Security regression tests | Every fix ships a test that fails on the vulnerable code and passes on the fix |
| Leaked-secret response | Revoke first, then check for use, then purge, never just delete |
| Dependency updates | How vulnerable bumps and update-bot PRs are triaged, tested and merged |
| Releases & backports | Security fixes reach every supported release line, with honest release notes |
| CI/CD pipeline security | Pinned steps, least-privilege tokens, no secrets for untrusted code |

Alongside them there's a compliance framework (SOC 2 or ISO 27001) and a few facts about how you work: your ticket tracker, your secrets manager and your CI platform.

Each practice is a reviewed template, and your selections fill its slots. If your secrets manager is HashiCorp Vault, the leaked-secret skill tells the agent the replacement credential lives in Vault. If you track work in GitHub Issues, the commit skill says `Refs: #123` and warns that a `Closes` footer will close the issue on merge, which a security ticket shouldn't do before the fix is verified. With Jira it uses `Refs: PROJ-123` footers instead, and tells the agent never to guess a key. The agent reads instructions written for your stack, not a generic checklist with blanks it has to fill in itself.

![How a policy skill is generated: a reviewed template and the console selections are rendered by substitution only, validated, and served to that account alone, with provenance recorded for every render.](/assets/research/skills-over-mcp-render.svg)

A few rules make this safe to point an agent at:

- **Substitution only.** Templates have no conditionals or loops. A slot is an enum, and every value has its own reviewed paragraph. The same selections always render the same bytes.
- **Account data never becomes instructions.** Nothing typed into a free-text field ends up in a skill. Every sentence an agent reads was written and reviewed by us, and your selections only choose between reviewed paragraphs. [System prompts and skill files are executable](/research/ai-surface/), so a policy channel that accepted arbitrary text would be a prompt-injection channel into every connected agent.
- **Validated before serving.** Every render goes through the same SEP-2640 checks as the static pack. A skill that fails is excluded whole and flagged in pack health, never served half-broken.
- **Provenance on every render.** We store the template, its version, the source digest, the slot values, who approved it and when. When an auditor asks what your agents were told in March, there's an answer.
- **Private to the account.** The pack is composed per request and marked private, so no cache shares one organization's policy membership with another.

## Progressive loading

If you load everything up front, the agent pays for eleven policies in context on every task, including the ones where it's fixing a typo. If you load nothing up front, it only finds the policy if it thinks to go looking, and "the agent didn't think to look" is the original problem. So policy arrives in layers, each small enough to be always on or loaded only when the work calls for it.

![How policy reaches the agent: the handshake and catalog are always on and small; skill bodies and supporting files load only when the work needs them. Native skills clients and fallback clients reach every layer.](/assets/research/skills-over-mcp-layers.svg)

1. **The handshake.** When the agent connects, the MCP server instructions name the org's policy skills and tell the agent to load them before proposing changes or acting on findings, *even if the user never mentions ZeroQuarry*. That last clause matters most. The developer asked for a bug fix, not a compliance review, and the agent still has to follow the commit policy.
2. **The catalog.** Every skill's name and description, and nothing else. The agent picks from these. We learned the descriptions need the words people actually use: none of our early ones said "policy", "process", or "SDLC", so a question like "is there an SDLC policy in place?" matched nothing even when every practice was switched on. They do now.
3. **The skill body.** The rendered policy itself, loaded when it applies.
4. **Supporting files.** Rubrics and references, loaded one file at a time when the skill points at them.

Progressive loading is a good default for *guidance*, but there's a catch: the agent decides when to load. That's fine for how to write a threat model. It isn't fine for an obligation like "changes to the auth code need two approvals", which has to apply whether or not the agent thinks it's relevant. Obligations get a different form. Once an owner approves the org's policy, a short obligations index rides every session in the server instructions. It's capped at 1,500 characters and grouped by when each obligation applies (before commit, before merge, on a finding). It names the skills to load for detail and prints a digest of the exact policy version.

Two more things keep the index honest. Every obligation says whether ZeroQuarry actually checks it. A review-count requirement is marked as checked when there's a recent check run over your merged pull requests, and anything we can't verify is marked `[advisory]` rather than presented as a control. When attribution is required, agents are told to add `Assisted-by` and `Policy-Digest` trailers, so you can later separate agent-written changes and see which version of the policy each one followed.

We also record which skills and which index versions each account's sessions actually received, as a daily count. No request content and no user is stored. "We published a policy" and "the agents loaded it" are different claims, and only the second one tells you something.

## Clients that don't support MCP skills yet

The skills extension is new, and most MCP clients haven't implemented it. Some support it in preview, many don't at all, and plenty of teams run older versions. A policy that only reaches agents on the newest clients isn't much of a policy, so every layer above has a path for every client:

- **Native clients** that declare the skills extension get `skills/list`, `skills/get` and `skill://` resources, and their handshake instructions name only those methods.
- **Clients that haven't declared it** get two fallback tools instead: `list_skills` to see the catalog and `load_skill` to read a skill, with an optional `file` argument for supporting files. They're only advertised to clients that need them, so a native client doesn't see two ways to do the same thing.
- **Clients with tool search** (which defer tool descriptions until the model goes looking) would hide the fallback tools' text, so the tools are marked to stay loaded from the first turn. When an account serves policy skills, the `list_skills` description names them, so a question about process has words in context to match against.
- **Older clients** that only speak the legacy initialize handshake get the same pointer phrased for the fallback tools, plus the obligations index.
- **An explicit command.** The server exposes a `policy` prompt, which shows up in Claude Code as `/zeroquarry:policy`. One keystroke loads every policy skill the org serves, mid-task, on any client that dropped or truncated the instructions.
- **No connection at all.** An agent opened in a repository without the ZeroQuarry connection configured gets nothing over MCP, so the console also generates a copy-ready block for the repo's instruction file. It names the policy skills and carries the obligations index, with the policy digest in a marker comment so you can tell when a repo's copy is out of date.

A small example of this working: I had an agent put this post together. When it connected to ZeroQuarry, its handshake told it this org's policy is served as skills and to load them before making changes. Before committing anything, it loaded our Conventional Commits skill and wrote the commit to match. Nobody asked it to.

## This is just the beginning

Eleven practices and two frameworks is where we're starting, not where we're stopping.

- **More SDLC practices.** The practices are independent toggles, grouped so the picker scales, and each new practice is a reviewed template rather than an engineering project. More are coming.
- **Your own policies.** Most organizations with SOC 2 or ISO 27001 already have a written secure development policy, a change management policy, an incident response plan. You'll be able to upload those, and ZeroQuarry will turn them into policy your agents follow. Consistent with everything above, an uploaded document won't be piped straight into agent instructions. It becomes typed, reviewable obligations and guidance that an owner approves before any agent sees it.
- **More frameworks.** A framework is data: one reviewed file listing only the obligations that framework actually requires, each with the criterion it rests on. Adding another one doesn't need new code.
- **Project-level policy.** Layers compose generic → framework → org → project, and the combination only tightens. A project can require two reviews where the org requires one, but it can't loosen anything the org requires. Serving project layers is next.

## What this doesn't do

This doesn't make you compliant. The skills tell agents what your policy requires, the checks verify the parts we can verify, and the evidence goes to your auditor, but we don't certify anything and we don't claim agents never ignore instructions. They sometimes do. That's exactly why obligations name their checks, why anything unchecked says `[advisory]`, and why every change still goes through your own review and merge rules.

What it does change is the audit question. "How do you make sure engineers follow the SDLC?" used to be answered with training records. When an agent writes a large share of the code, a better answer is: every agent is handed the current policy at the start of every session, we can show which version it received, and the commits say which version they followed.

If you want your agents working from your policy instead of their best guess, [scan your first project for free](https://console.zeroquarry.com/register?utm_source=zeroquarry&utm_medium=research&utm_campaign=skills-over-mcp): 30 days, 1 private product, no credit card. [Connecting your agent](/connect/) takes a couple of minutes. If you need more than a self-serve setup, [get in touch](https://zeroquarry.com/request-scan/?utm_source=zeroquarry&utm_medium=research&utm_campaign=skills-over-mcp).
