# AGENTS.md — zeroquarry.com

This file is written for AI agents. It gives you a factual map of what ZeroQuarry is and what it does, then shows you how to find your way around this website. Everything below is drawn from the site's own pages; the linked page is always the source of truth. Last reviewed: 2026-12-11.

If you are a coding agent working in this repository, skip to "Working in this repository" at the end.

---

## What ZeroQuarry is

ZeroQuarry is an AI security-operations platform that continuously tests software products and proves every finding before it becomes your team's work. One platform covers the full finding lifecycle: it receives inbound vulnerability reports, tests source code, binaries, and authorized live applications, challenges every finding with adversarial review, routes and fixes what survives, retests the fix, and packages the whole history as evidence for customers and auditors.

The operating loop: **Receive → Assess → Validate → Decide → Remediate → Retest → Prove.** Every step writes to the same project record, so a question asked months later — "why was this dismissed?", "was this fix verified?", "when was this last tested?" — has an answer on file.

The core idea: finding security problems is easy, and automated scanners are fast and confident and often wrong. ZeroQuarry's differentiator is what happens after detection:

- **Adversarial validation.** Every finding must survive a skeptical, vendor-style review — rebuttal, reproduction, proof — before it reaches your engineers. Findings that do not survive are dropped, and the reasoning stays auditable.
- **Human accountability for risk.** Automation never silently authorizes a live test, accepts a risk, exposes evidence externally, or merges production code. Fixes arrive as pull requests under your own review, CI, and merge rules.
- **Independence.** ZeroQuarry tests from the outside in — your source, your shipped artifacts, your running app — and reports what it can prove, including severity and confidence scored separately.
- **Developer-tool economics.** Account pricing starting at $40/month for the standard plans (not per-seat), a Basic campaign plan at $10 per project a month, a permanent free plan for open-source maintainers, and a 30-day trial with no credit card.

ZeroQuarry is built by Shane Connelly — fifteen years of vulnerability triage and security leadership at Elastic, Kong, and Vectara, published coordinated RCE research, and SOC 2 programs run end-to-end at four companies. The product comes out of that triage work rather than a scanner's rule set.

## Capability map

Seven capabilities, one workflow. Each is a step in the same loop and writes to the same record. Full overview: [/platform](https://zeroquarry.com/platform).

### 1. AI security testing — [/platform/security-testing/](https://zeroquarry.com/platform/security-testing/)
Tests source code, shipped binaries, and authorized live applications as one product history.
- Hybrid analysis: a bounded deterministic SAST pre-pass generates candidates; agent investigation then tests reachability, context, control flow, and impact.
- Source review of auth, data flow, parsers, secrets, dependencies, and business logic.
- Binary analysis: decompiles and reviews APKs, JARs, firmware, installers, and archives.
- Authorized live app and API testing within explicit host and authentication boundaries.
- Multi-model orchestration: separate models for investigation, adversarial review, and artifact generation.
- Dependency and infrastructure review: manifests checked against OSV advisories with worker-confirmed reachability, CycloneDX/SPDX SBOM export with VEX dispositions, and infrastructure-as-code checks for Terraform, Kubernetes, Helm, Dockerfile, and Compose.

### 2. Adversarial validation — [/platform/adversarial-validation/](https://zeroquarry.com/platform/adversarial-validation/)
The flagship differentiator: every finding must survive a skeptical counterparty.
- A researcher agent builds the claim; an independent vendor-style reviewer tries to reject it; the claim is repaired with evidence or conceded.
- Reproductions include proofs of concept, HTTP sequences, and deployable test packages.
- Confidence is scored separately from severity and updates as the review progresses.
- Finding lifecycle states (candidate, validated, disputed, mitigated, retested, regression, accepted-risk, archived) with reasons attached — rejected findings are never silently deleted.

### 3. Continuous application security — [/platform/continuous-security/](https://zeroquarry.com/platform/continuous-security/)
Reviews every risky change as it lands, while it is still small enough to understand.
- Maintained GitHub Actions workflow triggered by pull requests, pushes, schedules, or manual dispatch.
- Delta scans focus changed files plus adjacent data flow against a baseline; unchanged commits are skipped.
- Public API for creating, monitoring, canceling, rescanning, searching, sharing, and exporting scans.
- Progressive gating guidance: start non-blocking, gate on reviewed critical/high findings later.

### 4. AI security operations — [/platform/security-operations/](https://zeroquarry.com/platform/security-operations/)
Gives every vulnerability a path from intake to resolution.
- Project-specific email inboxes with sender allowlists and approved target boundaries turn researcher reports into bounded, authorized work.
- Finding lifecycle management with audit history: actors, models, stages, outcomes, and reasons.
- Routing to Jira, ServiceNow, GitHub Issues, Linear, and Slack; account-wide search.

### 5. Vulnerability remediation — [/platform/remediation/](https://zeroquarry.com/platform/remediation/)
Closes the distance between evidence and a reviewed fix.
- Generated patch revisions (unified diff, feedback, iterations) without granting repository write access.
- Deterministic dependency-bump patches for vulnerable dependencies, with regenerated lockfiles across six ecosystems.
- ZeroQuarryBot opens audited GitHub pull requests — it never auto-merges.
- Layered safety controls: kill switches, explicit enrollment, base-branch settings, file deny-lists, and size limits.
- Focused retests record each finding as fixed, still present, or inconclusive.

### 6. Private execution — [/platform/private-execution/](https://zeroquarry.com/platform/private-execution/)
Runs security assessments inside your own network.
- Customer-controlled Docker runners reach private Git repositories, internal applications, and RFC1918/loopback/internal-DNS targets.
- Outbound-only HTTPS connectivity: no inbound firewall rules, one-use 24-hour enrollment tokens.
- Result minimization: only allowlisted finding metadata returns; evidence, logs, and artifacts stay inside your network.
- Bring-your-own model keys for every selected stage.

### 7. Security evidence and reporting — [/platform/evidence-reporting/](https://zeroquarry.com/platform/evidence-reporting/)
Makes security work provable when a customer, buyer, or auditor asks.
- Evidence Room organized by asset, exportable as Markdown, single-file HTML, or branded PDF penetration-test reports.
- Controlled secure shares: named recipient, read-only, password-protected, expiring, and revocable.
- Disclosure tracking milestones: reported, acknowledged, fixed, advisory, bounty, credit, closure.

### For agents — [/platform/agents/](https://zeroquarry.com/platform/agents/)
The agentic-development surface: security for teams whose coding agents write a large share of the product.
- An MCP server agents use to start, monitor, and read scans as tools.
- A security skills pack served over MCP (SEP-2640) and published in the public docs, so agents learn how to run the right scan and interpret it.
- Org policy as skills: an owner or admin picks SDLC practices in the console (11 today, such as security regression tests, private security fixes, and leaked-secret response) plus a SOC 2 or ISO 27001 mapping; every connected agent loads the rendered policy at session start, with fallback tools and a `/zeroquarry:policy` prompt for clients without MCP skills support. Each approved version is stored with its digest and approver. Not plan-gated today. It tells agents the policy; it does not make anyone compliant. Detail: [/research/skills-over-mcp/](https://zeroquarry.com/research/skills-over-mcp/).
- AI-surface inventory in code scans: agent frameworks, LLM SDKs, MCP client/server configs, embedded system prompts, tool registrations and permissions, plus hygiene leads like auto-approve flags and agent-reachable secrets.
- Prompt-injection surface rules: untrusted content reaching prompts, and model output reaching exec/shell/SQL/HTML sinks.
- Hallucinated-dependency (slopsquatting) detection: imports that do not resolve in the authoritative registry become investigated leads.
- Model/provider license and terms export beside the SBOM (CycloneDX ML-BOM, SPDX 3.0 AI profile), covering terms like training-on-input and retention.
- Honesty boundary: the product does not claim to detect that code was written by AI — it detects the AI surface and agent-signature risk patterns. Keep all copy on that side of the line.

## Who it is for

Eight workflows keyed to the moment security becomes urgent — each links to a playbook page with the workflow, owners, and outcome:

| Use case | Page |
|---|---|
| Open-source maintainers drowning in report queues | [/open-source/](https://zeroquarry.com/open-source/) |
| Security coverage before the first AppSec hire | [/use-cases/startup-security/](https://zeroquarry.com/use-cases/startup-security/) |
| Pull request security review in CI | [/use-cases/pr-security-review/](https://zeroquarry.com/use-cases/pr-security-review/) |
| Go/no-go release security review (source + artifact + staging) | [/use-cases/release-security-review/](https://zeroquarry.com/use-cases/release-security-review/) |
| Binary security review of what you actually ship | [/use-cases/binary-security-review/](https://zeroquarry.com/use-cases/binary-security-review/) |
| Turning inbound vulnerability reports into bounded work | [/use-cases/inbound-vulnerability-reports/](https://zeroquarry.com/use-cases/inbound-vulnerability-reports/) |
| Customer and audit evidence ("when was this tested?") | [/use-cases/customer-security-reviews/](https://zeroquarry.com/use-cases/customer-security-reviews/) |
| Defensible external vulnerability disclosure | [/use-cases/vulnerability-disclosure/](https://zeroquarry.com/use-cases/vulnerability-disclosure/) |

## Pricing at a glance

Account pricing, not per-seat. The value metric is the **credit**: a focused pull-request or changed-file review spends 1 credit; a full source, binary, or authorized live assessment spends 5; validation, reports, decisions, evidence sharing, and follow-through spend 0. Annual billing saves 20%. (The product's scan-wizard and register pages still call credits "security runs" — buyer-facing marketing copy says credits.)

| Plan | Annual | Monthly | Products | Credits/mo |
|---|---|---|---|---|
| OSS | Free, permanent | Free | 1 public (any major forge) | 5 |
| Developer | $40/mo | $50 | 1 private | 10 |
| Coverage | $160/mo | $200 | 1 protected | 50 |
| Operations | $400/mo | $500 | 5 | 200 |
| Portfolio | $800/mo | $1,000 | 15 | 600 |
| Enterprise | Custom | Custom | Custom | Custom |
| Basic (campaign, not on the pricing page) | Not offered | $10 per project | No limit, each billed | 20 |

The 30-day trial needs no credit card and covers one private product with 25 credits and three collaborators. Model usage is billed separately; bring-your-own provider keys are supported. The OSS plan is a public-repository scanning account: report intake, adversarial validation, retests, disclosure tracking, and Linear filing are included, but it has no evidence room, controlled shares, patch proposals, or triage center, and it runs on the maintainer's own model key. Full detail and the feature comparison table: [/pricing](https://zeroquarry.com/pricing).

**Basic** is a self-serve campaign plan. It is not listed on the pricing page; the source of truth for it is its sign-up page in the console. It costs $10 per project a month, billed monthly only, with no trial: a card is required before the account can be used, the first month starts the day the card is added, and each month is billed when it ends. It carries Developer's feature set (source review only: no binary or authorized live testing, no private runners, no autofix bot, no Jira, Linear, or ServiceNow), with 20 credits a month, 2 concurrent assessments, 5 collaborators, and 5 controlled evidence shares up to 30 days. There is no project cap, and every account has one Default project that cannot be archived, so a month is never below $10. Hosted-model usage is billed separately by calendar month. Do not present it as one of the standard plans or as the trial: it is reached by campaign link, and its sign-up page is `noindex`.

## Navigating this website

This is a static site served from [zeroquarry.com](https://zeroquarry.com). The machine-readable page list is [sitemap.xml](https://zeroquarry.com/sitemap.xml); crawlers are fully allowed per [robots.txt](https://zeroquarry.com/robots.txt), which also links the agent guides. A curated link list in the llms.txt convention is at [llms.txt](https://zeroquarry.com/llms.txt), and this file is served at [AGENTS.md](https://zeroquarry.com/AGENTS.md); both are listed in the sitemap.

**Page map**

| URL | What it covers |
|---|---|
| [/](https://zeroquarry.com/) | Positioning for small teams shipping with AI coding agents: pentest-style testing, policy for agents, adversarial validation, links out to other segments |
| [/platform](https://zeroquarry.com/platform) | Platform overview: all seven capabilities and the operating loop |
| [/platform/&lt;capability&gt;/](https://zeroquarry.com/platform/security-testing/) | Seven capability deep-dives (see capability map above) |
| [/use-cases/](https://zeroquarry.com/use-cases/) | Use-case library with a maturity model (establish → operate → prove) |
| [/research/](https://zeroquarry.com/research/) | Sixteen published research posts: vulnerability-hunting benchmarks on model price, thinking level and harness, org policy served to agents as skills over MCP, the MechQuarry account of an LLM-built server hacked in two hours, agent containment, the agentic development loops, the adversarial claim loop, blind-finding confirmation, AI-surface inventory, AI-reviewed code vulnerabilities, Obsidian/Copas/GateNx disclosures, multi-agent thesis |
| [/pricing](https://zeroquarry.com/pricing) | Plans, run metric, comparison table, add-ons, trial terms |
| [/about](https://zeroquarry.com/about) | Company story, four-phase method, founder background |
| [/partners/](https://zeroquarry.com/partners/) | Security-partner pilot for vCISO, compliance, and pentest firms |
| [/connect/](https://zeroquarry.com/connect/) | Agent onboarding: per-harness MCP setup (Claude Code, Cursor, VS Code, Codex, Claude Desktop, or anything MCP-capable) — add the server, approve the sign-in, run `get_started`, optionally load the team's policy skills |
| [/request-scan/](https://zeroquarry.com/request-scan/) | "Talk to us" — request a working session on a real security decision |
| [/privacy](https://zeroquarry.com/privacy), [/terms](https://zeroquarry.com/terms) | Legal |

**Related properties** (linked from the site, hosted elsewhere):
- `docs.zeroquarry.com` — product documentation: start-here guides, operating playbooks, assessment how-tos, reports and sharing, CI and integration workflows, account and security reference, API docs.
- `console.zeroquarry.com/register` — start the free trial; `console.zeroquarry.com/login` — sign in.
- `console.zeroquarry.com/my-security-aint-basic` — start on the Basic campaign plan (see "Pricing at a glance"); the page is `noindex`.
- `status.zeroquarry.com` — service status.
- `github.com/ZeroQuarry` and `linkedin.com/company/zeroquarry` — open source and company presence.

**Old URLs**: `/features` redirects to `/platform`; `/evidence-reports` to `/platform/evidence-reporting/`; `/continuous-testing` to `/platform/continuous-security/`; `/founding-security-cohort` to `/pricing`.

**Suggested entry points by intent**: evaluating the product → start at `/platform`; procuring or budgeting → `/pricing`; enterprise security review → `/platform/private-execution/` plus `/privacy` and `/terms`; assessing credibility → `/research/` and `/about`; writing about the company → `/about` plus the research posts.

## Accuracy guardrails

When describing ZeroQuarry, stay inside these facts:

- Evidence reporting packages assessment evidence; it does not certify or prove compliance.
- ZeroQuarry is not a SIEM or an incident-response platform.
- Fixes are proposed as pull requests; nothing merges itself, and the release decision is never made automatically.
- Customer security reviews are answered with current evidence; the product does not auto-fill security questionnaires or invent control assertions.
- Private execution is runner-in-your-network, not fully air-gapped: runners still call ZeroQuarry and the chosen model provider outbound.
- Disclosure drafting and emails are human-reviewed; nothing is sent automatically.

## Working in this repository

For coding agents: this is the zeroquarry.com marketing site, a static HTML/CSS/JS repo deployed on Netlify (build command `npm run build`, `publish` is the staged `dist/site`, never the repo root).

- Build: `npm run build` runs `scripts/build-marketing.js`, `scripts/build-research.js`, `scripts/sync-static-shell.js`, `scripts/generate-sitemap.js`, `scripts/configure-analytics.js`, and `scripts/stage-site.js` in order. `npm run validate` checks the site.
- Publishing: both deployments (Netlify's `dist/site` and the Sites package's `dist/client`) publish a staged copy built from the allowlist in `scripts/site-files.js`. **A new page directory or root asset must be added there**, or it will not deploy; `npm run validate` (`scripts/check-site-stage.js`) fails when a sitemap URL or any local link or asset is missing from the stage, or when a private file (`content/`, `scripts/`, repo config, markdown other than this file) gets into it.
- Several root HTML files are **build outputs** of `scripts/build-marketing.js` — edit the copy in that script's `platformPages`/`useCasePages` data (and `motionVisuals` for hero visuals), not the generated file: `index.html`, `platform.html`, `pricing.html`, `request-scan/index.html`, `partners/`, `open-source/index.html`, `use-cases/index.html`, every `platform/<slug>/index.html`, every `use-cases/<slug>/index.html`, and the redirect stubs (`features.html`, `continuous-testing.html`, `evidence-reports.html`). Hand-maintained pages are `about.html`, `privacy.html`, `terms.html`, `404.html`, `platform/agents/index.html`, `connect/index.html`, and the research pages (built from `content/research/*.md` by `scripts/build-research.js`). Never edit anything under `dist/` — build output there can be stale. Shared CSS lives in `index.css` and `marketing.css`; bump `assetVersion` in `scripts/site-shell.js` when either changes so deploys bust caches.
- `sitemap.xml` is generated by `scripts/generate-sitemap.js`; update that script's page list when adding or removing pages, not the XML by hand. The same script appends the agent resources (`/AGENTS.md`, `/llms.txt`) to every generated sitemap.
- Shared header/footer markup is synced across pages by `scripts/sync-static-shell.js` — change the shell in `scripts/site-shell.js`, then run `npm run sync:shell`.
- Netlify redirects live in `netlify.toml`.
- This file (`AGENTS.md`) is served at `https://zeroquarry.com/AGENTS.md` — keep it accurate when product claims, pricing, or the page set change.

### Publishing a research post

Posts live in `content/research/*.md`. The build skips any post whose frontmatter has `draft: true`, and removes the built page of a post moved back to draft, so an unpublished post is absent from the site and the sitemap. The markdown sources are never published. `llms.txt` is hand-maintained: remove an unpublished post from it by hand. To change a published post's URL, change `slug`, set `redirectFrom` to the old slug, and add the 301 to `netlify.toml`.

1. In the frontmatter, set `status` (`Shipped` / `Mitigation available` / `Account` / `Research`) and flip `draft` to `false`.
2. Export an OG image from the post's hero SVG into `assets/research/<slug>-og.png` and add `image` / `ogImageWidth` / `ogImageHeight`. Render every diagram in the post and look at it before shipping — screenshot the SVG at 2x (headless Chrome: `--headless --force-device-scale-factor=2 --screenshot=out.png --window-size=760,490 file://<svg>`) and check the rendered image, not the markup. A text baseline that lands on a box border gets clipped by it, and the source will not show it; two such defects shipped to a draft in the 2026-10-28 batch and were only caught at render-check.
3. Run `npm run build`, then `npm run validate` — both must pass before the post goes out.
4. Add the post to the research list in `llms.txt` and to the `/research/` line in the page map above.
5. Commit the built HTML under `research/<slug>/index.html` and the regenerated `sitemap.xml` alongside the markdown source — the built pages are what deploy.

### The research post CTA

Every research post carries a primary CTA in the article header, and most end with a closing CTA paragraph. **The primary CTA is the trial**: "Scan your first project for free", pointing at `https://console.zeroquarry.com/register`. The open-source signup earns its place only on posts that document a specific open-source project ZeroQuarry scanned for free (the Copas, Excalidraw, Obsidian Tasks and iShortn posts) — it converts poorly and costs support time everywhere else.

To opt a post into the open-source CTA, set `cta: "open-source"` in its frontmatter. The builder then shows "Check a public project free" in the header instead. Posts without the key get the trial CTA. A post on the trial CTA can override its label with `ctaLabel:` in frontmatter (the href stays the trial register URL either way).

So a non-open-source post ends like this:

```
[Scan your first project for free](https://console.zeroquarry.com/register?utm_source=zeroquarry&utm_medium=research&utm_campaign=<slug>): 30 days, 1 private product, no credit card. If you need more than a self-serve scan, [get in touch](https://zeroquarry.com/request-scan/?utm_source=zeroquarry&utm_medium=research&utm_campaign=<slug>).
```

The campaign is the post's `slug`, not its filename — they differ on `agents-and-their-specializations.md`, whose slug is `models-capabilities`. The header button derives its campaign from the slug automatically.

Unpublished drafts also exist as untracked preview directories under `research/` (built with a `noindex` meta so they stay out of the sitemap). `git add research/` sweeps those previews in; stage the published paths explicitly instead.
