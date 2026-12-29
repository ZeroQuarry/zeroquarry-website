---
title: "A security expert shipped an AI-agent firewall. ZeroQuarry found 5 ways around it."
ctaLabel: "Scan your product for free today"
slug: "gatenx-vulnerabilities"
date: "2026-12-30"
author: "Shane Connelly"
status: "Mitigation available"
description: "GateNx is a local security gateway for AI agents, built by a GenAI security specialist with a written threat model and a public benchmark methodology. ZeroQuarry scanned it the day after launch, a human replicated the findings that evening, and 5 high-severity advisories are now published and fixed."
ogTitle: "A security expert shipped an AI-agent firewall. ZeroQuarry found 5 ways around it."
ogDescription: "GateNx launched as a prompt-injection firewall for AI agents. ZeroQuarry's next-day scan found 5 high-severity bypasses, all fixed within 12 days."
image: "/assets/research/gatenx-vulnerabilities-og.png"
featuredSummary: "GateNx launched December 17 as a local firewall for AI agents, built by a GenAI security specialist with a written threat model and published benchmarks. ZeroQuarry scanned it the next day, a human replicated the findings that evening, and 5 high-severity advisories shipped within 12 days of launch."
disclosureDetail: "All 5 advisories are published on the GateNx repository and fixed in v0.3.0 and v0.3.1. This writeup stays at advisory-level detail: no payloads and no step-by-step exploitation."
disclosureClass: "Inspection and containment bypass"
disclosureSurface: "GateNx local AI-agent gateway"
disclosurePosture: "Disclosure-safe"
tags:
  - gatenx
  - prompt-injection
  - responsible-disclosure
  - open-source
---

There's an OWASP GenAI Security Project that I'm part of, and every so often interesting research and security tools pop up in it. On December 17, one of the offensive security and appsec specialists in the group posted a new open-source project: [GateNx](https://github.com/fthomasella/gatenx), a local security gateway for autonomous AI agents.

![Slack message from December 17 in the OWASP GenAI Security Project group, announcing GateNx: a local-first security gateway for autonomous AI agents, describing its Layer 1 HTTPS scanner, Layer 2 LLM gateway, and contextual decision pipeline, with benchmark results and CLI usage.](/assets/research/gatenx-slack-launch.png)

The pitch, shortened only a little: 1 local Python process, a stdlib-only core, zero code changes to the agents it protects, and zero stored API keys. Layer 1 is an HTTPS MITM (man-in-the-middle) scanner plus a reverse shield that runs a deterministic inbound artifact shield, in under 2 milliseconds, before downloaded files ever touch disk, along with 3-stage text inspection of everything that flows through. Layer 2 is an LLM gateway that natively speaks OpenAI Chat, OpenAI Responses, and Anthropic /v1/messages, inspects MCP tool definitions, and runs passive outbound audits. Ambiguous cases escalate to a local model over Ollama rather than trusting regexes or a single neural classifier, because a classifier alone stripped 88% of the legitimate pentest output in the author's own test corpus.

And the author is the right person to have built it: 2 years of running bug bounty with autonomous agents, a real internal proxy that got rebuilt after surviving real false positives, a documented threat model (indirect prompt injection, MCP tool poisoning, and execution traps in downloaded files like poisoned `.git/config` hooks, pickles, and Zip-Slip archives), and the full benchmark methodology published in the repo.

I keep an eye on tools like this for 3 reasons:

1. ZeroQuarry is a GenAI tool, and I'm always looking for new GenAI defense ideas that would help the platform or our customers, especially ones that come from working security professionals.
2. My own background is heavy in open source, and I've made it part of ZeroQuarry's mission to help open source maintainers improve the security of their products, even when it means losing money on it myself.
3. With the rapid rise of GenAI has come a rapid rise in GenAI tooling, and that tooling is now the fastest-growing category of rapidly exploited vulnerabilities.

So on December 18, the day after the launch post, I pointed a ZeroQuarry scan at GateNx. A human (me) reviewed and replicated the findings later that day. I reported 5 vulnerabilities privately through GitHub security advisories on December 19. The first fixes shipped December 24; the final hardening release and all 5 public advisories landed December 29.

## TL;DR

- GateNx launched publicly on December 17, 2026.
- ZeroQuarry scanned it on December 18, and I replicated the findings by hand that evening.
- 5 high-severity advisories came out of the initial scan, with CVSS 4.0 base scores from 7.1 to 8.8.
- None of the 5 is a bug you'd catch by reading a single function. Every one is a way to get around the gateway's inspection.
- Fixes shipped in v0.3.0 (December 24) and v0.3.1 (December 29), and the advisories are published with the maintainer's own remediation notes.
- The scan cost $9.07 in model tokens.
- If you deployed GateNx at launch, update to v0.3.1. If you're curious what this says about the state of shipping software in general, keep reading.

[Protect an open source project free](https://zeroquarry.com/open-source/)

## Published security advisories

ZeroQuarry found the following vulnerabilities in an initial scan, reported them privately, and the maintainer published them once the fixes shipped:

| Advisory | What it does | CVSS 4.0 | Fixed in |
| --- | --- | --- | --- |
| [GHSA-m634-gf28-9c78](https://github.com/fthomasella/gatenx/security/advisories/GHSA-m634-gf28-9c78) | Gateway containment bypassed on unrecognized API paths and non-object JSON request bodies | 7.1 | v0.3.1 |
| [GHSA-8cr9-jcfv-wjxg](https://github.com/fthomasella/gatenx/security/advisories/GHSA-8cr9-jcfv-wjxg) | Anthropic document blocks with base64 or url sources silently skip gateway inspection | 7.1 | v0.3.1 |
| [GHSA-c994-xvrh-8g65](https://github.com/fthomasella/gatenx/security/advisories/GHSA-c994-xvrh-8g65) | Unauthenticated dashboard API, including settings writes and forensic logs, reachable by peer containers and local agents | 8.8 | v0.3.1 |
| [GHSA-5g9v-m82c-2rfh](https://github.com/fthomasella/gatenx/security/advisories/GHSA-5g9v-m82c-2rfh) | Quadratic regex backtracking (ReDoS) freezes the single-process proxy | 7.1 | v0.3.1 |
| [GHSA-gfrp-px9p-rqr9](https://github.com/fthomasella/gatenx/security/advisories/GHSA-gfrp-px9p-rqr9) | Large-body truncation and scan-window gaps let prompt injections fast-path as a pass | 7.1 | v0.3.0, hardened in v0.3.1 |

## Why this is worth reading if you'll never run GateNx

What I think is interesting here is that the developer of the product is a GenAI security expert working explicitly on a GenAI security product, and yet these vulnerabilities slipped through. This isn't to say anything about the quality of the author, who had gone to the trouble of building out a threat model for the tool and stated that they had reviewed the security of the product before publishing. Rather, I think it goes to the state of building software today: it's very easy to put out code, there are a lot of places where GenAI has gaps and people need to build tooling around them, and it's very easy to end up with security gaps as a result.

Consider what that implies for everyone who isn't a GenAI security expert. If a specialist, shipping a security control, with a written threat model and a security review behind it, puts out v0.2.2 with 5 high-severity fail-open paths, then the reasonable default assumption about launch week for everyone else is: there are real issues in there, and nobody has looked yet. We keep running into the same shape of thing. In [what happened when an LLM-built app met internet scanners in 2 hours](/research/mechquarry-hacked-in-two-hours/), the exposure came from shipping fast without adversarial eyes on the result. In [the vulnerabilities ZeroQuarry found in AI-reviewed code](/research/security-vulnerabilities-in-ai-reviewed-code/), code that had already passed an AI code review still carried cross-tenant takeover chains and SSRF. And in [the Excalidraw plugin scan](/research/excalidraw-vulnerabilities/) and the [Obsidian Tasks RCE](/research/obsidian-tasks-rce/), the serious findings were product-context issues that no rule-based scanner was going to produce.

Most of the software being shipped right now has the GateNx property: it compiles, it passes its tests, the docs are good, and there are doors nobody has checked.

## 1 day to find, 12 to fix

The dates are all on GitHub now, so there's nothing left in the timeline that's private:

- December 12: the repository is created.
- December 17: v0.2.2, the initial public release, and the launch post to the OWASP GenAI Security Project.
- December 18: ZeroQuarry runs the scan; a human (me) reviews and replicates the findings the same day.
- December 19: 5 vulnerabilities reported privately through GitHub security advisories.
- December 24: v0.3.0 ships the first batch of fixes.
- December 29: v0.3.1, the security hardening release, and all 5 advisories go public.
- December 30: this writeup.

![Timeline of the GateNx disclosure: the repo is created December 12, the initial public release and OWASP launch post land December 17, ZeroQuarry scans and a human replicates the findings on December 18, 5 private advisories are filed December 19, v0.3.0 ships the first fixes December 24, v0.3.1 and the public advisories land December 29, and this writeup publishes December 30.](/assets/research/gatenx-timeline.svg)

12 days from public launch to every finding fixed, disclosed, and credited. That's the loop working, and I'll come back to why that matters below.

## The API landscape is almost standard, but not quite

The first pair, [GHSA-m634-gf28-9c78](https://github.com/fthomasella/gatenx/security/advisories/GHSA-m634-gf28-9c78) and [GHSA-8cr9-jcfv-wjxg](https://github.com/fthomasella/gatenx/security/advisories/GHSA-8cr9-jcfv-wjxg), are the sort of things that get past a lot of security scanners because the code itself, in both cases, isn't technically incorrect or vulnerable. It's only vulnerable because the landscape of GenAI APIs is almost standard, but not quite standard enough to rely on.

The gateway's entire Layer 2 inspection pipeline was gated on the request looking like something the gateway recognizes: a known path (`/chat/completions`, `/responses`, `/messages`) and a known body shape (a JSON object with a messages array). Requests that didn't match were forwarded to the provider anyway. That's a fail-open design, and the client controls both conditions. The space of "unrecognized but perfectly valid" requests is not small: `POST /v1/completions`, `POST /v1/embeddings`, Ollama's `/api/chat` and `/api/generate`, and `/v1/chat/completions` with a JSON array body instead of an object. Anthropic accepts base64-encoded documents; some compatible servers accept shapes others reject. An attacker who has poisoned an agent's tool configuration (the exact attack GateNx exists to stop) doesn't have to defeat the scanner at all. They just point the agent at a door the scanner doesn't watch, and the request sails through uninspected and unlogged.

The second one is subtler. To inspect Anthropic message content, the gateway extracts the text from each content block. Anthropic document blocks have 3 source types: `text`, `base64`, and `url`. The extraction handled only 1 of the 3; the `text` source was read, while `base64` and `url` sources were silently dropped. A message whose only content is such a block produces an empty segment list, so the scanner sees nothing, logs nothing, and the request looks clean. An attacker can deliver an arbitrary prompt-injection payload inside a base64-encoded document, or inside a url-sourced document that the provider fetches from a host the attacker controls, and the gateway passes it through without ever knowing a document was there. No line of that code is wrong. The bug is the gap between what the Anthropic API can carry and what the code knows it can carry.

![How the bypasses work: recognized request shapes (OpenAI Chat object bodies, Responses, Anthropic Messages) pass through the Layer 2 gateway and get scanned. Unrecognized shapes -- /v1/completions, /v1/embeddings, Ollama /api/chat and /api/generate, array bodies, Anthropic base64 or url document blocks -- are forwarded to the provider with no inspection at all. The gateway fails open.](/assets/research/gatenx-gateway-bypass.svg)

This is one of the things that makes ZeroQuarry and some other AI code scanning tools genuinely different from what came before: traditional static code analysis tools will never find this type of vulnerability, because finding it requires knowing that these other endpoints and content shapes exist in the first place. It's not a property of the code; it's a property of the ecosystem the code lives in. When ZeroQuarry performs a scan, it reads the documentation and comments to understand the intended security boundaries, so the fact that the author documented the supported endpoints made it very easy for ZeroQuarry to identify where the security boundary was broken: those documents were the first place it looked. That ecosystem knowledge is deliberate on our side; we've been mapping what we call the AI surface (the SDKs, providers, embedded prompts, and tool registrations in a codebase) precisely because it's what a scanner needs and what rule-based tools don't have. More on that in [the attack surface your SBOM can't see](/research/ai-surface/).

There's also a design lesson here that applies well beyond GateNx: a control gate has to fail closed. If your inspection only covers the request shapes you know about, then every new endpoint, every new provider, and every new content type is a silent bypass. The maintainer's fix in v0.3.1 does exactly the right thing; unrecognized shapes now get contained instead of forwarded.

## The dashboard that trusted its neighbors

The second example is [GHSA-c994-xvrh-8g65](https://github.com/fthomasella/gatenx/security/advisories/GHSA-c994-xvrh-8g65), the highest-scored of the 5 at 8.8. I mention this one not because the code or attack vector is particularly exotic, but because of what it represents.

The dashboard's only authorization check was supposed to restrict access to localhost. The implementation read a `TRUST_DOCKER_BRIDGE` flag (on by default in the shipped docker-compose file, which also binds the dashboard to 0.0.0.0), and when that flag was set, the allowlist widened from loopback to Python's `ipaddress.is_private` -- which is every private block: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, the link-local 169.254.0.0/16 where cloud metadata services live, and IPv6 unique-local addresses. So an unauthenticated API, including `POST /api/settings` and the forensic logs, was reachable from any peer container on the Docker bridge, any other local agent, and anything that could reach the host on a private network. The tool whose whole job is containing untrusted agents was exposing an unauthenticated control endpoint to the containers running the untrusted agents.

The reason I dwell on this class: SSRF and network-boundary bugs like it are some of the most common vulnerabilities we're seeing in AI-written, AI-edited, and AI-reviewed code. There are several ZeroQuarry scans I can't discuss due to client privacy, but in nearly every large network-interfacing product in recent scans, ZeroQuarry has found an SSRF. Even if you don't choose to use ZeroQuarry, I'd highly recommend just running a simple prompt with your agent of choice:

> Review the code for potential SSRF vulnerabilities. Consider this is a network-deployed app and look at the places where there are outbound network connections that could be abused. Consider the breadth of potential internal network blocks, public cloud deployment management IPs, and container administration hosts/ports.

That prompt would have found the GateNx dashboard issue. It's free, and it takes a few minutes.

## The other 2: a blind spot and a freeze switch

The remaining advisories are worth a paragraph each, because instead of routing around the scanner, they attack the scanner itself.

[GHSA-gfrp-px9p-rqr9](https://github.com/fthomasella/gatenx/security/advisories/GHSA-gfrp-px9p-rqr9): the neural classifier only ever saw the first ~21.5 KB of a document plus the last 4 KB, the signature scan only saw the first 50 KB, and 1 call path truncated its input at 32,000 characters. Park a prompt injection in the middle of a large page and none of those components ever read it; the pipeline returned a verdict of pass without the final judgment model ever being consulted. A web page is an attacker-controlled document, so a scanner whose verdicts only cover the head and tail of what it was asked to scan is a scanner confidently answering questions about text it didn't read. The maintainer's fix in v0.3.0 and v0.3.1 removed the truncation, expanded the windows, and disabled the fast path whenever content exceeded what was scanned, which is the right shape of fix: when coverage is incomplete, the verdict must not be "clean."

[GHSA-5g9v-m82c-2rfh](https://github.com/fthomasella/gatenx/security/advisories/GHSA-5g9v-m82c-2rfh): several detection regexes anchored a greedy `\s*` at line start while compiled with `re.MULTILINE`. Since `\s` matches `\n`, at every line start the engine consumed the whole run of newlines, failed the match, backtracked 1 character at a time, and retried at the next line start: quadratic work for a body of newlines, executed on the Python GIL (the global interpreter lock), inside a single-process threaded HTTP server. A 16 KB response body cost about 32 seconds of CPU. A 97-byte gzip-encoded body, decompressed by the scanner itself before inspection, cost over 55 seconds. A 1 MB body extrapolates to roughly 38 hours. 1 unauthenticated request from any server an agent visits can freeze the entire gateway, including the inspection of everyone else's traffic. Denial of service against the security control is a genuinely useful attack: you don't defeat the guard, you make it unable to watch while something else happens.

## The economics of looking

Overall, scanning GateNx cost $9.07 in tokens, using DeepSeek v4.1 Flash 1214. The same scan would have cost roughly $100 in API costs with frontier models. That gap is the whole argument of [nobody should pay for cybersecurity models from frontier labs](/research/nobody-should-pay-for-cybersecurity-models-from-frontier-labs/): in our benchmarking, open-weight models running at max thinking effort sit at or near frontier recall for a small fraction of the per-run cost, and a scanner that only has to be right eventually is a good place to spend cheap tokens.

This is why I keep stating that open-weight models matter so much to the security community: the same budget that buys a weekly ZeroQuarry scan of a project like GateNx buys a quarterly scan with frontier-model services like Daybreak or Mythos. For the record, $9.07 a week is about $472 a year, and $100 a quarter is $400; roughly the same spend, 13 times the looks at the code. Most software is [unwatched for 11 months a year](/research/security-scanning-cadence/) for exactly this reason, and the exploit window lives in those gaps.

![2 coverage timelines for roughly the same annual budget: a frontier-model scan at roughly $100 each gives 4 scans a year with about 3 months dark between them, while DeepSeek v4.1 Flash through ZeroQuarry at $9.07 a scan gives 52 weekly scans a year for about $472. Same budget, 13 times the coverage.](/assets/research/gatenx-cost-cadence.svg)

## What good disclosure looks like

The author was extremely responsive and easy to work with: 5 private reports on December 19, the first fixes 5 days later, the final release and public advisories 10 days later. The advisories also credit @marceloyb's independent reports alongside mine, which is the honest way to publish someone else's bug reports.

This is the type of security fix loop I think most projects aspire to: there will always be vulnerabilities, but having them go through a security scan and remediation that costs a few cups of coffee is excellent time/value for money, and why I'm scanning a lot of open source security products.

## If you maintain an open-source project

ZeroQuarry is [free for open-source projects](https://zeroquarry.com/open-source/): an ongoing account for 1 public repository, with scanning, adversarial validation of every finding, retests, and disclosure tracking included. The GateNx scan on this page, the human review, and the private reports are that loop in action. It runs on your own model key, and as the numbers above show, the model bill for looking at your repo is closer to a coffee than a consult.

If you maintain something in the GenAI tooling space specifically (MCP servers, agent harnesses, gateways, anything in that fastest-growing exploited category), assume the default state is "nobody has looked yet," and fix that before someone less friendly does.

## Scanning your own product

The same engine that found these 5 issues scans commercial products every day. [Scan your first project for free](https://console.zeroquarry.com/register?utm_source=zeroquarry&utm_medium=research&utm_campaign=gatenx-vulnerabilities): 30 days, 1 private product, no credit card. On an ongoing basis it works as a continuous [pull request security review](/use-cases/pr-security-review/) in CI, so the find, validate, fix, and retest loop runs on every risky change instead of once at launch. [Plans](/pricing) start at $40 a month per account, not per seat, and if a self-serve scan isn't enough for what you're protecting, [get in touch](https://zeroquarry.com/request-scan/?utm_source=zeroquarry&utm_medium=research&utm_campaign=gatenx-vulnerabilities).
