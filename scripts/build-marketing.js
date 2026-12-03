const fs = require("fs");
const path = require("path");
const { assetVersion, siteFooter, siteNav } = require("./site-shell");

const root = path.resolve(__dirname, "..");
const siteUrl = "https://zeroquarry.com";
const socialImage = `${siteUrl}/assets/og-zeroquarry.png`;
const consoleUrl = "https://console.zeroquarry.com";
const signupUrls = {
  general: `${consoleUrl}/register`,
  startup: `${consoleUrl}/register/startup-security`,
  prReview: `${consoleUrl}/register/pr-review`,
  reportTriage: `${consoleUrl}/register/report-triage`,
  openSource: `${consoleUrl}/register/open-source`,
  customerEvidence: `${consoleUrl}/register/customer-evidence`,
};
const securityPartnerPath = "/partners/";
const securityPartnerApplication = "#partner-apply";
const signupBySlug = {
  "continuous-security": signupUrls.prReview,
  "pr-security-review": signupUrls.prReview,
  "binary-security-review": signupUrls.prReview,
  "release-security-review": signupUrls.prReview,
  "security-operations": signupUrls.reportTriage,
  "inbound-vulnerability-reports": signupUrls.reportTriage,
  "vulnerability-disclosure": signupUrls.reportTriage,
  "startup-security": signupUrls.startup,
  "customer-security-reviews": signupUrls.customerEvidence,
  "evidence-reporting": signupUrls.customerEvidence,
};

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function structuredData(items) {
  return items
    .map((item) => `<script type="application/ld+json">${JSON.stringify(item).replace(/</g, "\\u003c")}</script>`)
    .join("\n");
}

function breadcrumbData(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${siteUrl}${item.href}`,
    })),
  };
}

function faqData(faqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: String(faq.a).replace(/<[^>]*>/g, "") },
    })),
  };
}

function layout({
  title,
  description,
  canonical,
  active,
  body,
  schemas = [],
  robots = "",
  socialImageUrl = socialImage,
}) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}" />${robots ? `\n<meta name="robots" content="${escapeHtml(robots)}" />` : ""}
<link rel="canonical" href="${escapeHtml(canonical)}" />
<meta property="og:title" content="${escapeHtml(title)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<meta property="og:type" content="website" />
<meta property="og:url" content="${escapeHtml(canonical)}" />
<meta property="og:image" content="${socialImageUrl}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="${socialImageUrl}" />
<link rel="icon" type="image/png" href="/assets/favicon.png" />
<script>function __zqTheme(){var t=null;try{var q=new URLSearchParams(location.search).get("theme");var s=localStorage.getItem("zq-theme");t=q==="light"||q==="dark"?q:(s==="light"||s==="dark"?s:null)}catch(e){}document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");document.documentElement.classList.add("js")}__zqTheme()</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/index.css?v=${assetVersion}" />
<link rel="stylesheet" href="/marketing.css?v=${assetVersion}" />
<link rel="stylesheet" href="/cookie-consent.css" />
<script src="/cookie-consent.js" data-analytics-id="G-ZRT44MWJT1" data-oai-pixel-id="WqjLdm3BmjRHhvcd6Nnh1E" defer></script>
<script src="/index.js?v=${assetVersion}" defer></script>
${structuredData(schemas)}
</head>
<body>
<div class="bg-flair" aria-hidden="true"><div class="bg-grid"></div><div class="bg-glow-red"></div></div>
${siteNav(active)}
${body}
${siteFooter()}
</body>
</html>`;
}

const platformPages = [
  {
    slug: "security-testing",
    title: "AI Security Testing for Source Code, Binaries, and Live Applications | ZeroQuarry",
    description: "Find vulnerabilities in your source code, the builds you ship, and your running app, with proof attached to each finding.",
    eyebrow: "AI security testing",
    h1: "Test source, artifacts, and live behavior as <em>one product.</em>",
    lede: "ZeroQuarry's agents review your code, the build your customers download, and the running app, then tell you which issues an attacker could actually reach.",
    image: "/assets/product/report-overview.png",
    imageAlt: "ZeroQuarry security assessment report showing findings and review controls",
    proof: ["Source repositories", "Binary artifacts", "Live targets"],
    sectionLabel: "What we scan",
    sectionTitle: "Reviewing code, artifacts, and runtimes together",
    workflowTitle: "What running a test looks like",
    workflowLabel: "How you use it",
    workflowIntro: "Source, binary, and live tests all run the same way, and the results land in the same project.",
    workflowNote: `A team of AI agents does this work. <a href="/platform/agents/">Meet the agents <span aria-hidden="true">-&gt;</span></a>`,
    outcomesTitle: "What you get",
    outcomesIntro: "Coverage of the whole product, and results you can hand to someone else as they are.",
    faqTitle: "Before you point it at a real repository",
    faqIntro: "Private repositories, live targets, and how this differs from a scanner.",
    relatedTitle: "Releases and pull requests",
    finalCtaTitle: "Run the first assessment on your own product",
    finalCtaText: "Point ZeroQuarry at one repository and see what a combined source, binary, and live review turns up.",
    sectionIntro: "Vulnerabilities found in source code can disappear when they go through your build system. Some vulnerabilities only show up based on deployment infrastructure that shows up during a live pentest. ZeroQuarry keeps all of these visible together.",
    pipeline: [
      ["Third-party dependencies", "Your product runs on open-source packages you did not write. ZeroQuarry scans them for known vulnerabilities and for slopsquatting, where attackers publish malicious packages under the names AI coding assistants sometimes make up and wait for a developer to install one.", "SAST + slopsquatting"],
      ["Your source code", "ZeroQuarry's AI agents read your code the way a security reviewer would, tracing authorization, data flow, input handling, secrets, and business logic across your repositories. Every reported finding includes the evidence that shows it is real.", "AI agent review"],
      ["Your release builds", "Most teams ship through Docker, packaging scripts, or a build pipeline, and what goes in is not always what comes out. ZeroQuarry scans the artifact your customers actually receive: images, binaries, installers, and archives.", "Artifact scan"],
      ["Your deployment", "Infrastructure-as-code decides what the internet can reach and what stays closed, and ZeroQuarry scans it. The software around your product, like API gateways, load balancers, and logging systems, can block vulnerabilities (by rejecting unauthorized access) or introduce new ones (path traversal, SSRF).", "IaC scan"],
      ["Your live product", "Finally, ZeroQuarry's agents pentest the running product the way an attacker would. That shows which vulnerabilities survived all the way to something an attacker can reach, and which new ones appeared along the way.", "Live pentest"],
    ],
    workflow: [
      ["Scope", "Pick the product project and what to scan: a repository, a build, or a live app. Then add credentials and business context."],
      ["Investigate", "ZeroQuarry's AI agents map your product and follow the attack paths that matter most."],
      ["Validate", "Each finding gets a reproduction, and a second agent tries to disprove it before you see it."],
      ["Act", "Send what holds up to a fix, a ticket, or a report."],
    ],
    outcomes: [
      ["Broader product coverage", "Code, shipped builds, and the live app are tested in one place instead of three tools."],
      ["Findings you can act on", "Each one says where the problem is, how to reach it, and why it matters for your product."],
      ["History that stays with the product", "Every test, decision, and retest is filed under the product it belongs to."],
    ],
    faqs: [
      ["Is ZeroQuarry a SAST or DAST scanner?", "It covers what SAST and DAST scanners cover: your code, your APIs, and your web app. The difference is that its agents connect the layers, so an issue in the source can be followed through the build to the running app, and each finding comes with a reproduction instead of a pattern match."],
      ["Can it test private repositories?", "Yes. Accounts can configure scoped HTTPS or SSH Git credentials, and CI workflows can reference the saved credential without placing it in the scan payload."],
      ["Can ZeroQuarry test production?", `Yes. ZeroQuarry can perform a penetration test on your production APIs, websites, and apps. Read more about how we keep agents contained in <a href="/research/agent-containment/">our agent containment post</a>.`],
    ],
    related: [["/use-cases/release-security-review/", "Release security review"], ["/use-cases/pr-security-review/", "Pull request security review"], ["/platform/private-execution/", "Private execution"]],
  },
  {
    slug: "adversarial-validation",
    title: "Adversarial Vulnerability Validation and False-Positive Reduction | ZeroQuarry",
    description: "A second agent tries to disprove each finding before you see it, so what reaches your team comes with a reproduction.",
    eyebrow: "Adversarial validation",
    h1: "Make every finding survive a <em>skeptical counterparty.</em>",
    lede: "A confident AI can still be wrong. In ZeroQuarry, one agent files the finding and a separate reviewer tries to reject it. The finding only reaches you if it survives with evidence.",
    image: "/assets/product/finding-detail.png",
    imageAlt: "ZeroQuarry finding detail with validation state and decision controls",
    proof: ["Evidence-first findings", "Vendor-style challenge", "Human decision history"],
    sectionLabel: "How validation works",
    sectionTitle: "Separating real findings from noise",
    workflowTitle: "You see the whole argument, and you decide",
    workflowLabel: "How you use it",
    workflowIntro: "The argument runs on its own. Reading it, pushing on it, and deciding what happens next stay with your team.",
    outcomesTitle: "Less noise in the engineering backlog",
    outcomesIntro: "Reviewed findings with visible evidence, and a written reason attached to every decision.",
    relatedTitle: "Disclosure and remediation",
    finalCtaTitle: "See how your own findings hold up",
    finalCtaText: "Bring a finding you already have and watch the challenge process run against it.",
    sectionIntro: "A model grading another model's homework sounds like turtles all the way down. It is not, because the argument does not end in another model's opinion: it ends in something you can run against your product, and then a human decision. Here is one complete argument.",
    pipeline: [
      ["The claim", "A researcher agent files a claim: invoice update skips the tenant ownership check. It attaches the source location and a cross-tenant request sequence. Starting confidence: 0.61.", "Researcher"],
      ["The challenge", "A separate reviewer tries to reject it. First idea: the endpoint is admin-only. It checks the product and finds the role check runs after the ownership write, so the challenge fails.", "Independent review"],
      ["The rebuttal", "The researcher does not just repeat the claim. It answers with the exact code path and a runnable proof of concept that reproduces the write as a normal tenant.", "Researcher"],
      ["The verdict", "The claim is sustained and confidence rises to 0.94. If the challenge had held instead, the claim would have been revised or retracted, with the reason written down either way.", "Evidence"],
      ["The decision", "A human records the lifecycle state and owns the risk. Rejected findings are not deleted: the verdicts, rebuttals, and reasons stay on file where anyone can audit them later.", "Your decision"],
    ],
    sectionExtra: `<div class="judge-note"><h3>Why this is not turtles all the way down</h3><div class="judge-grid"><div><h4>The reviewer must reject, not grade</h4><p>A grader can lazily agree with whatever it reads. This reviewer only passes a claim by failing to break it, so agreement is never the easy path.</p></div><div><h4>Evidence, not another opinion</h4><p>Challenges are answered with things that run: proofs of concept, HTTP sequences, deployable test packages against the actual product. Where the evidence runs, the argument stops.</p></div><div><h4>A human closes the loop</h4><p>The verdict arrives as a recommendation with the whole argument attached. People record the decision, and automation never silently accepts a risk on your behalf.</p></div></div></div>`,
    workflow: [
      ["Read the argument", "Open a finding and see the full claim, challenge, and rebuttal trail instead of a bare alert with a score."],
      ["Push on it", "Ask follow-up questions, request a different reproduction, or challenge an assumption over several rounds."],
      ["Decide", "Record the lifecycle state, such as validated, disputed, accepted risk, or archived, with a written reason."],
      ["Revisit", "Retests and regressions are added to the same finding, and past disputes stay on file."],
    ],
    outcomes: [
      ["Less alert fatigue", "Engineers only see findings that held up, with the argument attached. Unsupported ones are dropped first."],
      ["Defensible decisions", "Disputes and accepted risks carry reasons that can be understood later."],
      ["Safer external sharing", "Challenge high-impact findings before they reach customers, vendors, or bounty programs."],
    ],
    related: [["/use-cases/pr-security-review/", "Pull request security review"], ["/use-cases/vulnerability-disclosure/", "Vulnerability disclosure"], ["/platform/remediation/", "Remediation"]],
  },
  {
    slug: "continuous-security",
    title: "Continuous Application Security Testing for CI/CD and Pull Requests | ZeroQuarry",
    description: "Get a security review on each pull request or on a schedule, focused on what changed since the last scan.",
    eyebrow: "Continuous application security",
    h1: "Review risk while the change is still <em>small enough to understand.</em>",
    lede: "Run a security review from GitHub Actions, the API, a schedule, or your coding agent. After the first full scan, each review looks at what changed and the code it touches.",
    image: "/assets/product/scheduled-rescan.png",
    imageAlt: "ZeroQuarry scheduled rescan controls for changed-code and full reviews",
    proof: ["PR and push triggers", "Scheduled rescans", "Changed-code focus"],
    sectionTitle: "Running review on every change without flooding CI",
    workflowTitle: "From baseline to escalated release review",
    workflowIntro: "One broad assessment first, then pull requests, schedules, API calls, and agent calls through MCP keep it current.",
    outcomesTitle: "Continuous coverage without continuous noise",
    outcomesIntro: "Faster feedback, predictable spend, and results that are still there after the CI logs expire.",
    relatedTitle: "Pull request and release review",
    finalCtaTitle: "Start with one repository and one week",
    finalCtaText: "Turn on pull request review, then decide whether the signal is worth gating on.",
    sectionIntro: "A full pentest on every commit would be wasteful. Teams need a reliable signal around high-risk changes, plus a path to deeper review when the signal warrants it.",
    capabilities: [
      ["GitHub Actions workflow", "Install a maintained workflow that dispatches repository scans on pull requests, pushes, schedules, or manual runs."],
      ["Delta scans", "Use Git history to focus the next assessment on changed files and adjacent data flow after the first baseline."],
      ["Native schedules", "Attach daily, weekly, or monthly coverage to a Git lineage, skip unchanged commits, and optionally recheck unresolved findings."],
      ["Public API", "Create, monitor, cancel, rescan, search, share, and export through the same account and tier limits as the console."],
      ["Agentic integration", "Let your agents perform security analysis directly through MCP."],
      ["Notifications and handoff", "Send completion summaries to email or Slack and move accepted findings into tickets or pull requests."],
    ],
    workflow: [
      ["Baseline", "Create the project and complete one broad source assessment for the repository."],
      ["Trigger", "Dispatch on high-risk pull requests, main-branch changes, an independent schedule, or an agent call through MCP."],
      ["Review", "Validate important results and avoid treating an unreviewed model output as a release decision."],
      ["Escalate", "Move consequential changes into a broader source, binary, or live-target release review."],
    ],
    outcomes: [
      ["Shorter feedback loops", "Catch authorization, webhook, parser, billing, and tenant-isolation regressions before context disappears."],
      ["Controlled scan spend", "Unchanged commits are skipped, duplicate findings are merged, and each review only looks at what changed."],
      ["Fixes that are actually checked", "Earlier findings are retested and marked fixed, still present, or inconclusive. A finding missing from a new scan is not treated as fixed."],
    ],
    related: [["/use-cases/pr-security-review/", "Pull request security review"], ["/use-cases/release-security-review/", "Release security review"], ["/platform/security-testing/", "Security testing"]],
  },
  {
    slug: "security-operations",
    title: "AI Security Operations: Intake, Triage, Tickets, and Audit History | ZeroQuarry",
    description: "Forward researcher reports to a project inbox and track each finding to a decision, with the reason recorded.",
    eyebrow: "AI security operations",
    h1: "Give every vulnerability a path from <em>intake to resolution.</em>",
    lede: "Reports, scans, and pull-request reviews land in one queue. Each finding is investigated, someone decides what to do, and the work goes to your engineers' tracker.",
    image: "/assets/product/integrations-overview.png",
    imageAlt: "ZeroQuarry integrations for notifications, ticketing, automation, and email intake",
    proof: ["Bounded report intake", "Finding lifecycle", "Ticket and chat integrations"],
    sectionTitle: "Where intake, decisions, and history meet",
    workflowTitle: "Receive, assess, decide, route",
    workflowIntro: "Four moves that turn an inbound claim into owned, tracked work.",
    outcomesTitle: "Capacity the team did not have before",
    outcomesIntro: "Clear ownership per finding, and far less history to reconstruct at the end of the quarter.",
    faqTitle: "Questions about running security operations here",
    faqIntro: "Where this sits next to a SIEM, and how much of the inbox you can safely automate.",
    relatedTitle: "Intake and evidence",
    finalCtaTitle: "Bring one queue under control",
    finalCtaText: "Connect your inbound reports and see intake-to-resolution on real findings.",
    sectionIntro: "When the report, the investigation, and the fix live in three tools, nobody can say later what happened.",
    capabilities: [
      ["Incoming email triage", "Forward researcher or customer security reports into project-specific inboxes with sender allowlists and approved target boundaries."],
      ["Finding status", "Every finding has a current state, such as validated, disputed, fixed, or accepted risk, and the reason it got there."],
      ["Jira and ServiceNow", "Create or prefill engineering and IT work directly from validated finding context."],
      ["GitHub Issues and Slack", "Route developer work and completion signals without requiring teams to monitor another dashboard all day."],
      ["Audit history", "See who or what changed a finding, when, and why."],
      ["Account-wide search", "Search every project, scan, finding, and disclosure in one place."],
    ],
    workflow: [
      ["Receive", "Start from a code change, schedule, manual assessment, API request, or forwarded report."],
      ["Assess", "Map the work to the owning product and the appropriate source, binary, or live target."],
      ["Decide", "Validate or dispute the claim and record the reason rather than silently dropping it."],
      ["Route", "Open the ticket or fix, then retest once it ships."],
    ],
    outcomes: [
      ["More security capacity", "Automate repeatable investigation and coordination while keeping authorization and business judgment human."],
      ["Clear accountability", "Give each important finding a current decision, a reason, and an owner in the existing system of work."],
      ["Less digging later", "When someone asks what happened to a report, the answer is on the finding."],
    ],
    faqs: [
      ["Is ZeroQuarry a SIEM or incident-response platform?", "No. ZeroQuarry focuses on product-security assessment and the operating workflow around vulnerabilities, not production threat telemetry or incident containment."],
      ["Can external email trigger arbitrary scans?", "No. Email processing requires an assigned project address, an allowed sender, approved repositories, and an explicit setting for remote targets. Only reports that pass those checks can start assessment work."],
      ["Does ZeroQuarry sync ticket status back automatically?", "Current integrations create or prefill work and preserve the creation record. The finding lifecycle remains the explicit source of truth for the security decision."],
    ],
    related: [["/use-cases/startup-security/", "Security for growing companies"], ["/use-cases/inbound-vulnerability-reports/", "Inbound vulnerability reports"], ["/platform/evidence-reporting/", "Evidence and reporting"]],
  },
  {
    slug: "remediation",
    title: "AI Vulnerability Remediation, Auto-Fix Pull Requests, and Retesting | ZeroQuarry",
    description: "Get a suggested patch or pull request for each confirmed finding, then a retest after you merge it.",
    eyebrow: "Vulnerability remediation",
    h1: "Go from a confirmed finding to <em>a reviewed fix.</em>",
    lede: "Generate security patches and stage auto-fix proposals for security problems, open pull requests through ZeroQuarryBot, or hand findings into your ticketing system. Retest the result in the same lineage.",
    image: "/assets/product/github-autofix.png",
    imageAlt: "ZeroQuarryBot installation and kill-switch controls for auto-fix pull requests",
    proof: ["Generated patch revisions", "Approval-gated GitHub PRs", "Focused retesting"],
    sectionLabel: "How a fix happens",
    sectionTitle: "From validated finding to retested fix",
    workflowTitle: "Validate, propose, review, retest",
    workflowIntro: "Security patches are generated automatically. Repository permission, approval, CI, and merge stay with you.",
    outcomesTitle: "Engineer-ready fixes, verified closed",
    outcomesIntro: "Less back and forth between a finding and a merged patch, plus proof that the fix held.",
    relatedTitle: "Retesting and evidence",
    finalCtaTitle: "Watch a finding become a merged fix",
    finalCtaText: "Take one validated finding through proposal, review, and retest inside your own repository.",
    sectionIntro: "ZeroQuarry moves a validated finding through patch generation, ticketing, and pull requests automatically. Your team approves the merge, and a retest confirms the fix held.",
    flow: [
      ["Detect", "An assessment validates a finding and attaches proof."],
      ["Generate", "ZeroQuarry drafts a patch you can revise without repository write access."],
      ["File", "Jira, ServiceNow, or a prefilled GitHub Issue when a ticket fits better."],
      ["Pull request", "ZeroQuarryBot opens an audited PR from an approved proposal."],
      ["Approve", "Your review, CI, and branch protection decide. Nothing merges without you."],
      ["Retest", "An update scan confirms fixed, still present, or inconclusive."],
    ],
    workflow: [
      ["Validate", "Confirm the vulnerability applies to the product before generating or filing remediation work."],
      ["Propose", "Generate a patch, auto-fix proposal, or ticket with source, impact, proof, and expected outcome."],
      ["Review", "Use normal engineering ownership, CI, branch protection, and code-review controls."],
      ["Retest", "Verify the risk after merge; do not infer a fix merely because a previous finding is absent from a new scan."],
    ],
    outcomes: [
      ["Engineer-ready work", "Engineers get the code path, the reproduction, and a candidate change instead of a write-up to decode."],
      ["Automation with your gates", "Fixes are generated for you, and your branch protection, CI, and reviewers still decide what merges."],
      ["Verified closure", "Differentiate “a fix was merged” from “the security risk was actually retested.”"],
    ],
    related: [["/use-cases/pr-security-review/", "Pull request security review"], ["/platform/adversarial-validation/", "Adversarial validation"], ["/platform/continuous-security/", "Continuous security"]],
  },
  {
    slug: "private-execution",
    title: "Private Security Scanning Runners for Internal Networks | ZeroQuarry",
    description: "Run scans from a Docker runner inside your network so they can reach private repositories and internal apps.",
    eyebrow: "Private execution",
    h1: "Run security assessments where your code and internal targets <em>already live.</em>",
    lede: "Private runners execute eligible source and live-target scans from Docker hosts inside networks you control. Evaluate the full workflow during the 30-day commercial trial, keep cloud and private execution explicit per project, and choose how much result detail returns to ZeroQuarry.",
    image: "/assets/product/account-private-runners.png",
    imageAlt: "ZeroQuarry private runner pool controls for internal-network security assessments",
    proof: ["Customer-controlled Docker hosts", "Outbound HTTPS only", "Minimized or standard results"],
    sectionTitle: "What runs inside your network",
    workflowTitle: "Design, enroll, authorize, operate",
    workflowIntro: "How a customer-controlled runner is set up, and exactly what it is allowed to reach.",
    outcomesTitle: "Internal coverage, on your terms",
    outcomesIntro: "It reaches internal systems a hosted scanner cannot, and you decide how much detail leaves your network.",
    faqTitle: "Questions about private runners",
    faqIntro: "Air-gapping, model keys, fallback behaviour, and how to evaluate before you commit.",
    relatedTitle: "Internal targets",
    sectionIntro: "The runner stays connected to ZeroQuarry and to the model provider you choose, so you can describe exactly what runs where instead of claiming it is fully on-premise when it is not.",
    capabilities: [
      ["Internal application testing", "Reach authorized RFC1918, loopback, link-local, and internal-DNS targets from inside the customer network while cloud workers retain SSRF protections."],
      ["Private Git source execution", "Clone Git repositories directly on the runner with scoped credentials. Browser source uploads and binary uploads do not use private execution."],
      ["Outbound-only enrollment", "Enroll a runner with a one-use, 24-hour token and make outbound HTTPS connections without opening an inbound firewall rule."],
      ["Per-project execution policy", "Allow specific pools on a project, choose a default, and let scan creators select only compatible environments."],
      ["Result minimization", "Return allowlisted finding metadata and safe locations while evidence, remediation text, logs, errors, and artifacts remain on the runner."],
      ["Operational controls", "Separate trust zones into pools, monitor health and leases, drain for maintenance, revoke immediately, and retain an account audit trail."],
    ],
    workflow: [
      ["Design", "Choose which networks it may reach, which scan types are allowed, how much detail is returned, and which models it uses."],
      ["Enroll", "Run the generated Docker command on a host that can reach your targets, your Git host, your model provider, and ZeroQuarry."],
      ["Authorize", "Allow the pool on selected projects and choose whether ZeroQuarry Cloud remains an approved alternative."],
      ["Operate", "Assign scans explicitly, monitor runner health, and review result and audit behavior without automatic cloud fallback."],
    ],
    outcomes: [
      ["Coverage of internal systems", "Assess private applications and APIs that a managed service cannot safely reach."],
      ["Less detail leaves your network", "Keep detailed evidence local when a summary is enough for triage and reporting."],
      ["Explicit deployment control", "Give security and infrastructure teams something reviewable: which networks it can reach, which providers it calls, and how to revoke it."],
    ],
    faqs: [
      ["Is a private runner fully on-premise or air-gapped?", "No. It executes scans on a customer-controlled Docker host but makes outbound HTTPS calls to ZeroQuarry and directly to the model provider you selected."],
      ["Which scans can use private runners?", "Private pools support Git-backed source scans and authorized remote targets. Source file uploads, archives uploaded through the browser, and binary uploads are not private-runner inputs."],
      ["Can a failed private job fall back to ZeroQuarry Cloud?", "No. A failed or expired attempt is retried in the same private pool. Cloud execution occurs only when a scan creator explicitly selects an allowed cloud environment."],
      ["Do private runners require bring-your-own model keys?", "Yes. Every selected scan, review, and artifact model needs an account-managed provider key so the runner can call that provider directly."],
      ["Can we evaluate private runners before buying Enterprise?", "Yes. The 30-day commercial trial includes self-serve private runner pools. Create a pool, run the generated Docker command, and evaluate a Git-backed source scan or authorized internal target before discussing Enterprise rollout terms."],
    ],
    related: [["/platform/security-testing/", "AI security testing"], ["/use-cases/release-security-review/", "Release security review"], ["/platform/evidence-reporting/", "Evidence and reporting"]],
    ctaHref: `${signupUrls.general}?utm_source=zeroquarry.com&utm_medium=owned-site&utm_campaign=private-execution-trial&utm_content=hero`,
    ctaLabel: "Start 30-day private-execution trial",
    finalCtaTitle: "Run it on your own infrastructure first",
    finalCtaText: "Set up a private runner, then test it against one internal target during the trial.",
    docsHref: "https://docs.zeroquarry.com/workflows/private-runners",
  },
  {
    slug: "evidence-reporting",
    title: "Security Evidence, Pentest Reports, and Customer Assurance | ZeroQuarry",
    description: "Send customers and auditors a pentest-style report, or an expiring link to the specific findings they asked about.",
    eyebrow: "Security evidence and reporting",
    h1: "Have the report ready <em>when someone asks.</em>",
    lede: "When a customer or auditor asks for proof, ZeroQuarry turns the security work you have already done into a report they can rely on, with disclosure records and independent third-party signatures where you need them.",
    image: "/assets/product/evidence-room.png",
    imageAlt: "ZeroQuarry Evidence Room with target-level security reports and PDF export",
    proof: ["Customer-ready reports", "Disclosure records", "Third-party signatures"],
    sectionLabel: "What you can do",
    sectionTitle: "Evidence your auditors and customers can rely on",
    workflowTitle: "Build, select, review, deliver",
    workflowIntro: "How a report or an Evidence Room export is assembled from work that already happened.",
    outcomesTitle: "Answers ready before the question arrives",
    outcomesIntro: "Faster assurance responses, with a smaller surface exposed to each recipient.",
    relatedTitle: "Customer reviews",
    finalCtaTitle: "Answer one real assurance request",
    finalCtaText: "Build a report from work you have already done and send it to a customer or auditor.",
    sectionIntro: "When a customer or auditor asks for evidence, the answers usually live in tickets, chat threads, and old scans. Rebuilding that by hand takes days and still comes out incomplete. ZeroQuarry writes the report as you work.",
    capabilities: [
      ["Generate reports for customers and auditors", "Build a customer-ready PDF from the assessments, fixes, and retests already on record: what was tested, what was found, and what happened next. Branding and disclaimers are applied for you, and a share link can expose only the findings a specific recipient needs."],
      ["Track disclosures to third parties", "When you tell a customer, vendor, or coordinator about a vulnerability, ZeroQuarry keeps every milestone: reported, acknowledged, fixed, advisory published, credit given, closed. Months later you can still answer who was told what, and when."],
      ["Independent third-party signatures", "Bring in an independent security partner to review and sign the report before it goes out, so customers and auditors see a signature from outside your team, not just your own word."],
    ],
    workflow: [
      ["Build", "Reports fill in as you test, fix, and retest. There is nothing extra to keep up."],
      ["Select", "Pick the products, reports, and findings this request is about."],
      ["Review", "Remove irrelevant or sensitive context and confirm important findings have current decisions."],
      ["Deliver", "Export a static pack or use a time-bounded share, then revoke access when the review ends."],
    ],
    outcomes: [
      ["Faster answers", "Customer, auditor, investor, and insurer requests get answered from the current state of the product."],
      ["Share only what they need", "Send the findings a recipient asked about instead of the full internal report or a login."],
      ["A story that holds up", "Each issue shows who confirmed it, who owns it, and whether the fix was retested."],
    ],
    related: [["/use-cases/customer-security-reviews/", "Customer and audit evidence"], ["/use-cases/vulnerability-disclosure/", "Vulnerability disclosure"], ["/platform/security-operations/", "Security operations"]],
  },
];

const useCasePages = [
  {
    slug: "startup-security",
    title: "Security Operations for Startups and Growing Software Companies | ZeroQuarry",
    description: "Test your product, fix what is real, and answer customer security questions before you have a security hire.",
    eyebrow: "Security for growing companies",
    h1: "Security coverage before you have <em>a security team.</em>",
    lede: "Find what is exploitable in your product, get it fixed, and answer the security questions customers and auditors ask, without an AppSec hire.",
    image: "/assets/product/report-overview.png",
    imageAlt: "ZeroQuarry security report for a growing software company",
    proof: ["Source and live testing", "Fixes as pull requests", "Reports for buyers and auditors"],
    sectionTitle: "What you get",
    workflowTitle: "Where most teams start",
    workflowIntro: "A week-by-week order that works for a team doing this for the first time.",
    outcomesTitle: "Coverage before you hire for it",
    outcomesIntro: "Something concrete to show a buyer, from work you were going to do anyway.",
    faqTitle: "Questions from a team without a security leader",
    faqIntro: "What this replaces, what it does not, and where to start if you are five people.",
    relatedTitle: "First coverage",
    finalCtaTitle: "Run your first test this week",
    finalCtaText: "Point ZeroQuarry at your main repository and see what an attacker could reach.",
    sectionIntro: "You do not need a full security program on day one. You need to know what is exploitable, get it fixed, and have something to show the next customer who asks.",
    capabilities: [
      ["Test the product", "Start with your main repository, then the running app when you are ready. Each finding comes with the code path and a reproduction."],
      ["Fix what is real", "Findings that do not hold up are dropped. The ones that do arrive with a suggested patch, and get retested after you merge."],
      ["Answer buyers and auditors", "Export a pentest-style PDF, or send a customer an expiring link to the specific findings they asked about."],
      ["Keep the decisions with people", "ZeroQuarry never authorizes a live test, accepts a risk, or merges code by itself. Someone on your team does."],
    ],
    workflow: [
      ["Week 1", "Run a full source scan on the service that holds your most important customer data."],
      ["Week 2", "Go through what it found, send fixes to engineering, and retest one of them."],
      ["Week 3", "Turn on pull-request or scheduled review for that repository."],
      ["Week 4", "Test the release build or a staging deployment, and export a report you could send a customer."],
    ],
    outcomes: [
      ["Coverage without the headcount", "Testing and follow-up run without a dedicated person. Your time goes to deciding what to fix and what to accept."],
      ["An answer for the security questionnaire", "When a buyer asks how you test and fix, show them the reports, the fixes, and the retests."],
      ["Room to grow", "Start with one product. Add more products, pull-request review, and inbound report handling when you need them."],
    ],
    faqs: [
      ["Does ZeroQuarry replace a security leader?", "It automates substantial assessment and operations work, but it does not replace business accountability, live-testing authorization, risk ownership, or production change approval."],
      ["Where should a startup begin?", "With the repository that holds the most important customer data. Take one finding all the way to a retested fix before you add more coverage."],
      ["Can this support customer security reviews?", "Yes. You can export a report, show what was fixed and retested, and share specific findings with a customer through an expiring link."],
      ["Does this get us SOC 2 or ISO 27001?", "No. ZeroQuarry does not certify compliance. It produces reports, fix history, and retest results an auditor can review as evidence of how you test and fix software."],
    ],
    related: [["/platform/security-operations/", "AI security operations"], ["/use-cases/customer-security-reviews/", "Customer and audit evidence"], ["/use-cases/release-security-review/", "Release security review"]],
  },
  {
    slug: "pr-security-review",
    title: "Pull request security scanning and automated fix PRs | ZeroQuarry",
    description: "Pull request security scanning in GitHub Actions: changed-code review, validated findings, and an automated fix pull request opened under your normal review.",
    eyebrow: "Pull request security review",
    h1: "Catch security regressions while the author still remembers <em>why the code changed.</em>",
    lede: "Trigger a ZeroQuarry source review from GitHub Actions, focus the investigation on the diff and adjacent data flow, then route validated results into tickets or reviewable fix pull requests.",
    image: "/assets/product/scheduled-rescan.png",
    imageAlt: "ZeroQuarry continuous security settings for changed-code reviews",
    proof: ["GitHub Actions", "Delta-aware review", "Non-blocking to gated rollout"],
    sectionTitle: "Making CI raise a useful security signal",
    workflowTitle: "Trigger, investigate, validate, close",
    workflowIntro: "What happens between a pull request opening and its review being resolved.",
    outcomesTitle: "Review that keeps pace with the pull requests",
    outcomesIntro: "Faster feedback for authors, fewer gates people route around, and history that outlives CI logs.",
    faqTitle: "Questions about pull request scanning",
    faqIntro: "Private repositories, duplicate triggers, and whether auto-fix branches should rescan.",
    relatedTitle: "Continuous security",
    finalCtaTitle: "Turn on review for one repository",
    finalCtaText: "Start non-blocking, learn the signal, then decide where to gate.",
    sectionIntro: "A useful PR check flags the risky changes early, keeps the report somewhere other than a CI log that expires, and only asks for a deeper review when the change warrants it.",
    capabilities: [
      ["Risk-aware triggers", "Run on authentication, authorization, billing, tenant, upload, webhook, parser, networking, and release-branch changes."],
      ["Changed-code context", "Use Git history to focus agents on the diff while allowing investigation into callers, sinks, and business boundaries around it."],
      ["Explicit scan notes", "Tell ZeroQuarry what the change is meant to do, which boundary matters, and what failure would be consequential."],
      ["Adversarial review", "Challenge critical or expensive claims before asking engineering to stop the line."],
      ["Progressive gating", "Begin with visibility, then gate on the severity and confidence threshold your team has learned to operate."],
      ["Fix and retest", "Open a ticket or a bot-created pull request, then retest the finding after merge."],
    ],
    workflow: [
      ["Trigger", "Dispatch a source scan with the repository URL, project identity, notes, and auto-delta enabled."],
      ["Investigate", "Review changed files and follow nearby data flow into the product’s sensitive boundaries."],
      ["Validate", "Confirm evidence and product context before the result becomes a merge or release decision."],
      ["Close", "Route the fix, merge through normal controls, rescan, and record a verified retest."],
    ],
    outcomes: [
      ["Faster security feedback", "Review a risky change before context is spread across later releases and unrelated refactors."],
      ["Fewer disruptive gates", "Tune policy around validated findings instead of blocking on every model suggestion."],
      ["History that outlives CI", "Scans, findings, fixes, and retests stay with the product after the CI run is gone."],
    ],
    faqs: [
      ["Can ZeroQuarry scan private GitHub repositories?", "Yes. Store a scoped Git credential in the account and reference its ID from the workflow. The generated workflow explains the setup."],
      ["What happens if the same scan is triggered twice?", "Identical in-progress Git dispatches can be deduplicated, returning the existing scan so CI can follow it instead of starting duplicate work."],
      ["Should auto-fix branches trigger another scan?", "Exclude the ZeroQuarryBot branch namespace from the scan trigger to avoid a feedback loop. The product and docs provide the branch filter."],
    ],
    related: [["/platform/continuous-security/", "Continuous application security"], ["/platform/remediation/", "AI vulnerability remediation"], ["/use-cases/release-security-review/", "Release security review"]],
  },
  {
    slug: "release-security-review",
    title: "Automated Release Security Review for SaaS, APIs, and Software | ZeroQuarry",
    description: "Check the release source, the build you ship, and staging before you promote a release.",
    eyebrow: "Release security review",
    h1: "Make the release decision from the <em>product that will ship.</em>",
    lede: "Combine source review, binary analysis, and authorized staging tests in one project so release owners can see what changed, what survived validation, and what still requires action.",
    image: "/assets/product/report-overview.png",
    imageAlt: "ZeroQuarry release security report with validated findings",
    proof: ["Source baseline", "Shipped artifact", "Staging behavior"],
    sectionTitle: "Three different security truths in one release",
    workflowTitle: "Baseline, check the artifact, exercise staging, decide",
    workflowIntro: "The four checks standing behind a go / no-go decision.",
    outcomesTitle: "A decision you can defend afterwards",
    outcomesIntro: "Coverage across the delivery chain, and a record of why the release shipped.",
    relatedTitle: "Artifact and staging review",
    finalCtaTitle: "Review the next release you ship",
    finalCtaText: "Check the artifact and staging before promotion, and keep the record.",
    sectionIntro: "The repository shows intended behavior. The artifact shows packaging and embedded content. Staging shows how identity, routing, configuration, and network controls behave together.",
    capabilities: [
      ["Source review", "Assess the release branch or commit with notes about the changed trust boundaries and customer impact."],
      ["Artifact review", "Inspect the APK, JAR, installer, firmware, archive, or packaged output that will be delivered."],
      ["Authorized staging test", "Probe runtime behavior when exploitability depends on roles, tenants, gateway behavior, or deployment configuration."],
      ["Adversarial validation", "Pressure-test consequential findings before making a release, remediation, or disclosure decision."],
      ["Release handoff", "File accepted work, generate a candidate fix, or create an explicit accepted-risk decision with reason."],
      ["Release report", "Tag the release, keep the test results for that version, and export a report for the decision."],
    ],
    workflow: [
      ["Baseline", "Review source at the release candidate and identify important changes and inherited risk."],
      ["Verify artifact", "Assess the build output for packaging, manifest, secret, update, or decompilation-visible failures."],
      ["Exercise staging", "Test only the live behaviors that require deployment context and explicit authorization."],
      ["Decide", "Resolve critical and high findings, record exceptions, and preserve the evidence supporting promotion."],
    ],
    outcomes: [
      ["A clearer go/no-go decision", "Separate validated release risk from low-confidence claims and unrelated historical noise."],
      ["Coverage across the delivery chain", "Catch failures introduced by code, build, packaging, and runtime configuration."],
      ["A record per release", "The report, findings, exceptions, and retests stay tied to the version that shipped."],
    ],
    related: [["/platform/security-testing/", "AI security testing"], ["/platform/adversarial-validation/", "Adversarial validation"], ["/use-cases/binary-security-review/", "Binary security review"]],
  },
  {
    slug: "inbound-vulnerability-reports",
    title: "Automated Vulnerability Report Intake and Security Email Triage | ZeroQuarry",
    description: "Forward a researcher's email and get back an answer: confirmed with evidence, or rejected with the reason.",
    eyebrow: "Inbound vulnerability reports",
    h1: "Turn a security researcher email into <em>automated triage.</em>",
    lede: "Just forward the e-mails you get from external pentesters and ZeroQuarry will validate or invalidate their findings automatically.",
    image: "/assets/product/email-triage.png",
    imageAlt: "ZeroQuarry email triage settings with allowlists and project routing",
    proof: ["Project-specific inboxes", "Allowed senders and targets", "Manual or automatic kickoff"],
    sectionLabel: "The mess",
    sectionTitle: "Most of it is noise. You still have to answer every one.",
    workflowTitle: "Forward the email. ZeroQuarry does the rest.",
    workflowLabel: "How it works",
    workflowIntro: "What happens between a researcher's email and a defensible answer, with the safeguards that keep an untrusted email from steering the platform.",
    outcomesTitle: "Faster triage, without losing the thread",
    outcomesIntro: "From the original email to the test it triggered, in one place.",
    relatedTitle: "Coordinated disclosure",
    finalCtaTitle: "Route the next report through it",
    finalCtaText: "Forward the next inbound claim and compare the answer with your current process.",
    sectionIntro: "Not every vulnerability email is sloppy, but a lot of it is: scanner output pasted into a template, the same header findings on repeat, and AI-generated reports that read well and fall apart the moment anyone tries to reproduce them.",
    capabilities: [
      ["The header treadmill", "SPF records, missing CSP headers, cookie flags. The same handful of scanner findings on a loop, every month, each one expecting a reply."],
      ["AI-generated report spam", "Findings that sound impressive and mean nothing: no reproduction, no impact, sometimes no real target. Writing them is free now, so they arrive by the dozen."],
      ["The obligation to respond", "You cannot quietly ignore them. Each one needs a check and a filed ticket to prove somebody looked, because the paper trail is what your auditors ask to see."],
    ],
    workflow: [
      ["Forward", "Send the report to your project's inbox. Only allowed senders are processed, so the inbox is not an open trigger."],
      ["Triage", "The model maps the claim to the repositories that project allows. Anything it cannot map safely waits for a person instead of expanding scope."],
      ["Validate", "ZeroQuarry runs the assessment and challenges the claim: confirmed with evidence, or invalidated with the reason on file."],
      ["File", "Every report gets its record: acknowledged, triaged, validated or rejected, routed to remediation or closed. The audit trail writes itself."],
    ],
    outcomes: [
      ["Faster time to technical assessment", "Reduce the manual translation between an external claim and a scoped reproduction plan."],
      ["Automation that stays scoped", "Constrain what an untrusted email can cause the platform to investigate."],
      ["Everything on one case", "The original email, the test it triggered, the decision, and the fix stay together."],
    ],
    related: [["/platform/security-operations/", "AI security operations"], ["/use-cases/vulnerability-disclosure/", "Vulnerability disclosure"], ["/platform/adversarial-validation/", "Adversarial validation"]],
  },
  {
    slug: "customer-security-reviews",
    title: "Customer Security Review and Audit Evidence Automation | ZeroQuarry",
    description: "Answer customer and auditor security requests with a current report instead of last year's pentest PDF.",
    eyebrow: "Customer and audit evidence",
    h1: "Answer “when was this tested?” with <em>current evidence.</em>",
    lede: "Every test, fix, and retest you run in ZeroQuarry is already in a report. When a buyer or auditor asks, you send the latest one, or a link to just the findings they need.",
    image: "/assets/product/evidence-room.png",
    imageAlt: "ZeroQuarry Evidence Room for customer security and audit reviews",
    proof: ["Latest evidence by asset", "Combined PDF packs", "Expiring recipient shares"],
    sectionTitle: "Evidence that is current when they ask",
    workflowTitle: "Scope, check freshness, prepare, deliver",
    workflowIntro: "How to answer a customer or auditor without rebuilding history from scratch.",
    outcomesTitle: "Shorter sales-security cycles",
    outcomesIntro: "A current report to send, and less exposed in the process.",
    faqTitle: "Questions about customer and audit evidence",
    faqIntro: "Questionnaires, export freshness, and revoking access once the review is done.",
    relatedTitle: "Evidence reporting",
    finalCtaTitle: "Answer the next questionnaire from evidence",
    finalCtaText: "Use the trial to produce current evidence instead of recycling an old pentest report.",
    sectionIntro: "The best answer to a security review shows what was tested, what was found, who decided what to do, and whether the fix was retested. ZeroQuarry already has all of that.",
    capabilities: [
      ["Asset inventory view", "Start from the actual repository, URL, upload, or path and see the latest report and finding counts."],
      ["Evidence packs", "Select the assets in scope and combine the latest reports into a branded penetration test PDF."],
      ["Narrow secure sharing", "Give a named recipient selected findings without exposing the rest of the workspace."],
      ["Finding decisions", "Distinguish candidate, validated, disputed, mitigated, retested, accepted-risk, and archived outcomes."],
      ["Audit history", "Show the actors, analysis stages, models, results, and reasons behind the assessment and decisions."],
      ["Disclosure timelines", "Provide the coordinated history for issues reported externally when that is part of the request."],
    ],
    workflow: [
      ["Scope", "Identify the products and assets the customer, auditor, investor, or insurer actually needs."],
      ["Check freshness", "Review completion dates, scan depth, important finding states, and whether the evidence meets the request."],
      ["Prepare", "Select the narrowest report, evidence pack, or finding share and remove irrelevant sensitive context."],
      ["Deliver", "Send a reviewed static artifact or expiring share and revoke access when the review ends."],
    ],
    outcomes: [
      ["Shorter sales-security cycles", "Respond with organized product evidence instead of assembling screenshots and tickets from several systems."],
      ["A smaller disclosure surface", "Give external reviewers exactly the findings and assets they are entitled to see."],
      ["More credible answers", "Show who owns each issue, what was fixed or accepted, and the retest result."],
    ],
    faqs: [
      ["Can ZeroQuarry answer security questionnaires automatically?", "ZeroQuarry provides assessment evidence and operating history that support questionnaire answers. It does not invent control assertions or decide what your organization should claim."],
      ["How current is an Evidence Room export?", "It selects the latest available report for each chosen target. Review dates and assessment depth before treating the pack as current for a specific control."],
      ["Can we revoke customer access?", "Yes. Secure finding shares have expiry, password protection, access history, and immediate revocation."],
    ],
    related: [["/platform/evidence-reporting/", "Security evidence and reporting"], ["/use-cases/startup-security/", "Security for growing companies"], ["/use-cases/release-security-review/", "Release security review"]],
  },
  {
    slug: "vulnerability-disclosure",
    title: "AI-Assisted Vulnerability Disclosure and Researcher Report Management | ZeroQuarry",
    description: "Confirm a vulnerability is real, draft the disclosure for human review, share it securely, and track it to publication.",
    eyebrow: "Vulnerability disclosure",
    h1: "Move from an external claim to a <em>defensible disclosure.</em>",
    lede: "Before a finding goes to a vendor, maintainer, or bounty program, ZeroQuarry checks that it reproduces, drafts the write-up for you to review, and tracks every step until it is published.",
    image: "/assets/product/share-create.png",
    imageAlt: "ZeroQuarry secure vulnerability finding share controls",
    proof: ["HackerOne context", "Proof and disclosure drafts", "Disclosure timeline"],
    sectionTitle: "A higher evidence bar than internal suspicion",
    workflowTitle: "Validate, strengthen, prepare, coordinate",
    workflowIntro: "The steps between an external claim and a disclosure you can stand behind.",
    outcomesTitle: "Fewer weak reports reaching the public",
    outcomesIntro: "A complete coordination record, and a higher evidence bar before anything is published.",
    faqTitle: "Questions about coordinating disclosure",
    faqIntro: "Automated emails, platform verdicts, and whether vendors can reply inside a share.",
    relatedTitle: "Inbound reports",
    finalCtaTitle: "Coordinate one disclosure end to end",
    finalCtaText: "Take an existing claim through validation, evidence, and a controlled share.",
    sectionIntro: "A vendor, researcher, or bounty program needs a claim they can reproduce, the affected versions, and a clear communication trail. Raw model output does not give them that.",
    capabilities: [
      ["Disclosure-quality evidence", "Review source, impact, reproduction, affected versions, and PoC before sending the claim outside the workspace."],
      ["Adversarial review", "Use a vendor-style challenge and researcher rebuttal to expose weak assumptions before the real counterparty does."],
      ["HackerOne eligibility context", "Label findings against common core-ineligible categories without silently deleting or downgrading them."],
      ["Draft disclosure language", "Generate a starting email or report, then review the technical claims and recipient context manually."],
      ["Controlled shares", "Deliver selected findings through password-protected, expiring, revocable read-only links."],
      ["Timeline tracking", "Record report, acknowledgement, fix, advisory, bounty, credit, notes, and closure events."],
    ],
    workflow: [
      ["Validate scope", "Confirm authorization, program rules, affected asset, and whether the issue is real in context."],
      ["Strengthen evidence", "Reproduce safely, challenge the finding, and resolve contradictory review signals."],
      ["Prepare disclosure", "Review PoC, impact, affected versions, mitigation, and the draft communication."],
      ["Coordinate", "Share narrowly, track milestones, verify the fix, and close the record when appropriate."],
    ],
    outcomes: [
      ["Fewer weak external reports", "Challenge non-exploitability, environment mismatch, scope, and evidence gaps before disclosure."],
      ["Safer coordination", "Control what leaves the account and how long the recipient can access it."],
      ["The whole disclosure in one place", "The evidence, every milestone, the fix, the retest, and the credit stay together."],
    ],
    faqs: [
      ["Does ZeroQuarry send disclosure emails automatically?", "It can generate draft language and send controlled share invitations, but disclosure claims and recipient details should be reviewed by a human before delivery."],
      ["Does HackerOne review decide whether we should disclose?", "No. It adds context about common eligibility categories. Program rules, authorization, impact, and the evidence still determine the decision."],
      ["Can vendors respond inside a share?", "Shares are read-only. Use your normal coordination channel for responses and record important milestones in the disclosure timeline."],
    ],
    related: [["/platform/adversarial-validation/", "Adversarial validation"], ["/platform/evidence-reporting/", "Evidence and reporting"], ["/use-cases/inbound-vulnerability-reports/", "Inbound vulnerability reports"]],
  },
  {
    slug: "binary-security-review",
    title: "Binary Security Testing for Applications, Mobile, and Firmware | ZeroQuarry",
    description: "Run binary security tests on uploaded APK, JAR, WAR, and firmware artifacts. Deterministic version discovery, decompilation, and binary-aware agents produce findings an engineer can check.",
    eyebrow: "Binary security review",
    h1: "Review the artifact you actually <em>ship.</em>",
    lede: "Source review stops at the repository. ZeroQuarry takes the built artifact instead - an APK, a jar from your release, a firmware image pulled from a device - and works from the bytes: deterministic component discovery first, then agents reading decompiler output, strings, manifests, and native libraries.",
    proof: ["APK, JAR, AAR, WAR, EAR", "Firmware images", "Deterministic version discovery"],
    sectionTitle: "How a binary is identified when there is no source",
    sectionIntro: "A source review reads files someone wrote. A binary review has to recover identity from the artifact itself, and most of the available ways of doing that are guesses. ZeroQuarry separates the part that can be determined from the part that has to be reasoned about.",
    workflowTitle: "From shipped artifact to evidence",
    workflowIntro: "The same pipeline as every other surface, starting from bytes rather than a repository.",
    outcomesTitle: "Why review the build, not only the repository",
    outcomesIntro: "Source review has a floor: it can only speak about the code you have. The artifact is a separate question.",
    faqTitle: "Before you upload something",
    faqIntro: "Accepted formats, how versions are identified, and what a finding looks like afterwards.",
    relatedTitle: "Where binary review sits",
    finalCtaTitle: "Upload the artifact you actually ship",
    finalCtaText: "Start with the build from your last release and check whether the components inside it are the ones you think are there.",
    capabilities: [
      ["Identified by bytes, not by filename", "Extraction is driven by what a file actually is. A firmware image with no extension and an APK renamed to .zip are unpacked the same way, because nothing here is trusted on the strength of its name."],
      ["Deterministic dependency analysis first", "Component identity is resolved before any model runs, and the result is handed to the agents as context. The investigation starts from real components instead of versions guessed out of strings."],
      ["Nested archives read in place", "Binary uploads are not unpacked to disk the way a source tree is. A WAR keeps its entries inside the archive, so ZeroQuarry reads carriers straight out of the zip and recurses into the jars under WEB-INF/lib."],
      ["Version carriers that mean something", "Maven coordinates from pom.properties, pom.xml and Gradle Module Metadata; firmware package databases from dpkg status and the Alpine apk installed-db. These are identity records, not inference."],
      ["MANIFEST.MF is deliberately not used", "Every jar ships a MANIFEST.MF and the naming is inconsistent between projects. That is exactly where wrong version matches come from, so ZeroQuarry does not read those headers as carriers."],
      ["Agents work the extracted evidence", "binwalk for firmware and embedded filesystems, jadx for reviewable Java, alongside file, strings and apktool. Agents are pointed at manifests, decompiler output, native libraries, bundled dependencies, and update or authentication flows."],
    ],
    workflow: [
      ["Upload", "Bring the built artifact rather than the repository: the APK from the store build, the jar a customer downloads, the firmware image pulled off a device."],
      ["Extract", "Content-based unpacking, firmware carving and Java decompilation produce a tree that can actually be read, including the archives nested inside the outer one."],
      ["Resolve", "Deterministic analysis records exact components and versions from high-precision carriers, and materialises them where a finding's source resolves to a real file."],
      ["Investigate", "Agents pursue attack paths across the resolved components, decompiled classes and update flows. Triage, adversarial challenge, confidence scoring and reporting then run as they do for source and live targets."],
    ],
    outcomes: [
      ["Coverage of what ships", "The build you publish is a different object from the repository you review, and it is the one your customer downloads."],
      ["Versions that can be checked", "A finding points at an identity record rather than a string match, so an engineer disputing a version can open the file and settle it instead of arguing about it."],
      ["One evidence trail", "Binary findings share the same validation, retest and report path as every other surface, so a release decision is not assembled out of two separate systems."],
    ],
    faqs: [
      ["What can I upload?", "Compiled application packages and firmware: APK, JAR, AAR, WAR and EAR archives, plain archives, and firmware images. Binary review currently takes uploaded files rather than a repository clone, and it is a licensed tier capability."],
      ["How do you know which versions are inside it?", "From carriers that are identity records: Maven coordinates in pom.properties, pom.xml and Gradle Module Metadata, and firmware package databases such as dpkg status and the Alpine apk installed-db. MANIFEST.MF headers are deliberately not parsed, because every jar ships one and the naming is where wrong version matches come from."],
      ["Do binary findings get the same validation and proofs?", "Yes. Binary findings move through the same triage, adversarial challenge, confidence scoring, proof generation and evidence packaging as any other scan mode, and can be retested against a rebuild."],
    ],
    related: [["/platform/security-testing/", "Security testing"], ["/use-cases/release-security-review/", "Release security review"], ["/use-cases/vulnerability-disclosure/", "Vulnerability disclosure"]],
  },
];

function renderCards(items, className = "capability-grid") {
  return `<div class="${className}">${items.map((item, index) => `<article class="capability-card">
    <div class="card-code">${String(index + 1).padStart(2, "0")}</div>
    <h3>${escapeHtml(item[0])}</h3>
    <p>${escapeHtml(item[1])}</p>
  </article>`).join("\n")}</div>`;
}

function renderPipeline(items) {
  return `<div class="deploy-pipeline">${items.map((item, index) => `<div class="pipeline-step">
    <small>${String(index + 1).padStart(2, "0")}</small>
    <div class="pipeline-body">
      <h3>${escapeHtml(item[0])}</h3>
      <p>${escapeHtml(item[1])}</p>
    </div>
    <span class="pipeline-tag">${escapeHtml(item[2])}</span>
  </div>`).join("\n")}</div>`;
}

function renderFlow(items) {
  return `<div class="operation-rail rail-6">${items.map((item, index) => `<div class="operation-step"><small>${String(index + 1).padStart(2, "0")}</small><h3>${escapeHtml(item[0])}</h3><p>${escapeHtml(item[1])}</p></div>`).join("")}</div>`;
}

function renderWorkflow(items) {
  return `<div class="workflow-grid">${items.map((item, index) => `<article class="workflow-card">
    <span>STEP ${String(index + 1).padStart(2, "0")}</span>
    <h3>${escapeHtml(item[0])}</h3>
    <p>${escapeHtml(item[1])}</p>
  </article>`).join("\n")}</div>`;
}

function renderFaqs(faqs) {
  return `<div class="faq-list">${faqs.map((faq) => `<details>
    <summary>${escapeHtml(faq[0])}</summary>
    <p>${faq[1]}</p>
  </details>`).join("\n")}</div>`;
}

function renderRelated(related) {
  return `<div class="related-grid">${related.map(([href, label]) => `<a class="related-card" href="${href}">
    <div class="card-code">Continue</div>
    <h3>${escapeHtml(label)}</h3>
    <span class="card-link">Explore <span aria-hidden="true">-&gt;</span></span>
  </a>`).join("\n")}</div>`;
}

const motionVisuals = {
  "platform-overview": {
    label: "How a finding moves through ZeroQuarry",
    title: "One finding, start to finish",
    detail: "Tested, challenged, fixed, retested",
    inputs: [["RECEIVE", "PR, schedule, report"], ["ASSESS", "source, binary, live"], ["VALIDATE", "proof and challenge"]],
    outputs: [["REMEDIATE", "patch, PR, ticket"], ["RETEST", "verified or regressed"], ["PROVE", "report and evidence"]],
    foot: "your team decides what to fix, accept, and merge",
    aria: "Animated flow from security intake and assessment through remediation, retesting, and evidence",
  },
  "use-case-router": {
    label: "Start from the decision in front of you",
    title: "Start with the decision",
    detail: "ZeroQuarry assembles the right security workflow",
    inputs: [["MERGE", "risky pull request"], ["SHIP", "release candidate"], ["RESPOND", "researcher or customer"]],
    outputs: [["DECISION", "evidence reviewed"], ["ACTION", "owner and fix path"], ["PROOF", "retest and report"]],
    foot: "each decision gets its own workflow, all in one account",
    aria: "Animated router mapping product-security triggers to decisions, action, and evidence",
  },
  "security-testing": {
    label: "Example: one finding across three surfaces",
    title: "Multi-surface assessment",
    detail: "Scans code, binary builds, and live deployments",
    inputs: [["SOURCE", "auth/middleware.ts"], ["BINARY", "release/app.apk"], ["LIVE", "api.product.com"]],
    outputs: [["FINDING", "cross-tenant read"], ["PROOF", "request replay"], ["SCOPE", "product / release 42"]],
    foot: "the same issue, traced from source to the live app",
    aria: "Animated assessment of source code, a release binary, and a live application producing a finding and proof",
  },
  "adversarial-validation": {
    variant: "rally",
    label: "Example: a claim challenged and sustained",
    foot: "severity says how bad; confidence says how likely the claim is to hold",
    aria: "A vulnerability claim rallies between a researcher building it and a vendor challenging it until it is sustained with confidence 0.94",
  },
  "binary-security-review": {
    variant: "binary",
    label: "Example: finding the real version inside a WAR",
    foot: "a version you can check beats a version you can only argue about",
    aria: "An uploaded APK is extracted, nested archives are read in place, version carriers are resolved from Maven and firmware package databases while MANIFEST.MF is deliberately not parsed, and an exact component version is resolved to a real file",
  },
  "continuous-security": {
    variant: "loop",
    label: "Example: the pull-request review cycle",
    foot: "one workstream, looping: ZeroQuarry to GitHub to a human decision and back",
    aria: "A security workstream loops between ZeroQuarry, GitHub, and a human reviewer, restarted by each new trigger",
  },
  "security-operations": {
    variant: "sort",
    label: "Example: four reports triaged",
    foot: "each claim is investigated before it becomes engineering work",
    aria: "Reports leave a shared inbox, pass beneath the investigating lens one by one, and turn into validated or disputed entries in the ledger",
  },
  remediation: {
    variant: "patch",
    label: "Example: a patch through your checks",
    foot: "ZeroQuarryBot proposes · you decide",
    aria: "ZeroQuarry flags JWT algorithm confusion in auth middleware, a one-line patch restricts verification to RS256, and CI, review, merge, and retest checks turn green",
  },
  "private-execution": {
    variant: "containment",
    label: "Example: a runner inside your network",
    foot: "assessment runs inside your boundary · no automatic cloud fallback",
    aria: "A runner works inside the customer network against private code and internal services, shipping only a minimized result out",
  },
  "evidence-reporting": {
    variant: "documents",
    label: "Example reports",
    foot: "reports are built from the testing you already did",
    aria: "Three generated reports, auditor, internal, and customer, settle into an evidence stack that is hashed, timestamped, and share-controlled",
  },
  "startup-security": {
    variant: "substitute",
    label: "What ZeroQuarry covers, and what you keep",
    foot: "start with one product and add more as you grow",
    aria: "ZeroQuarry covers testing, triage and fixes, and reports for a company without a pentester, AppSec engineer, or compliance owner, while risk, merge, and live-test decisions stay with the team",
  },
  "pr-security-review": {
    variant: "thread",
    label: "Example: a reviewed pull request",
    foot: "one focused review consumes one credit",
    aria: "A pull request opens, ZeroQuarry's review comments land on the two changed files that matter, and the review completes with a suggested fix",
  },
  "release-security-review": {
    variant: "gate",
    label: "Example: a release gate",
    foot: "source, artifact, and staging findings land in the same release record",
    aria: "A release candidate approaches a promotion gate: one run clears the checkpoints and is promoted, the next is held for fixes",
  },
  "inbound-vulnerability-reports": {
    variant: "email",
    label: "Example: a researcher email becomes a case",
    foot: "sender, project, target, and authorization are checked first",
    aria: "A researcher email unfolds into a numbered case with claim, target, and evidence, and a triage trail from acknowledged to fix routed",
  },
  "customer-security-reviews": {
    variant: "qa",
    label: "Example: questionnaire answers with sources",
    foot: "each answer points to the report, retest, or share behind it",
    aria: "A buyer security questionnaire answers itself, each response citing the report, retest, or share it came from",
  },
  "vulnerability-disclosure": {
    variant: "timeline",
    label: "Example: a coordinated disclosure",
    foot: "publication follows verification and the agreed coordination window",
    aria: "A disclosure timeline stamps reported, acknowledged, fix shipped, embargo lift, and publication between researcher and vendor",
  },
  "open-source": {
    variant: "issue",
    label: "Example: a scanner issue, checked",
    foot: "one bounded workflow from incoming claim to maintainer decision",
    aria: "A scanner issue card gets a verification checklist, target mapped, reproduced, PoC validated, and a maintainer verdict stamp",
  },
};

function motionShell(key, visual, inner, { scanline = false } = {}) {
  return `<div class="motion-system motion-${key}" role="img" aria-label="${escapeHtml(visual.aria)}">
    <div class="motion-head"><span>${escapeHtml(visual.label)}</span><span class="motion-live">illustrative</span></div>
    <div class="motion-canvas">
      <div class="motion-grid" aria-hidden="true"></div>${scanline ? '<div class="motion-scanline" aria-hidden="true"></div>' : ""}
      ${inner}
    </div>
    <div class="motion-foot"><span class="pulse-dot"></span><span>${escapeHtml(visual.foot)}</span></div>
  </div>`;
}

// Default choreography: inputs -> ZeroQuarry -> outputs. Security testing
// keeps this one on purpose; it is the convergence story.
function renderRouterMotion(key, visual) {
  const renderNodes = (nodes, className) => `<div class="motion-column ${className}">${nodes.map(([label, value], index) => `<div class="motion-node" style="--node-delay:${index * 1.15}s"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join("")}</div>`;
  return motionShell(key, visual, `
      ${renderNodes(visual.inputs, "motion-inputs")}
      <div class="motion-rail rail-in" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="motion-core"><small>ZEROQUARRY</small><strong>${escapeHtml(visual.title)}</strong><span>${escapeHtml(visual.detail)}</span><b>active</b></div>
      <div class="motion-rail rail-out" aria-hidden="true"><i></i><i></i><i></i></div>
      ${renderNodes(visual.outputs, "motion-outputs")}`, { scanline: true });
}

// Adversarial validation: the claim rallies between researcher and vendor,
// picking up evidence and confidence until the vendor sustains it.
function renderRallyMotion(key, visual) {
  return motionShell(key, visual, `
      <div class="mv-rally">
        <div class="rally-camp camp-red"><span>Researcher</span><strong>builds the claim</strong></div>
        <div class="rally-arena">
          <div class="rally-claim">[ZQC-281] invoice update skips the tenant ownership check</div>
          <div class="rally-mark m1">evidence attached</div>
          <div class="rally-mark m2">rebuttal answered</div>
          <div class="rally-confidence"><span>confidence</span><div class="rally-bar"><i></i></div><b><em>0.61</em><em>0.78</em><em>0.94</em></b></div>
          <div class="rally-verdict">SUSTAINED · 0.94</div>
        </div>
        <div class="rally-camp camp-blue"><span>Vendor</span><strong>tries to break it</strong></div>
      </div>`);
}

// Binary review: bytes in, an exact component version out. The visual carries
// the part that is actually unusual here -- nested archives are read in place
// rather than unpacked to disk, and MANIFEST.MF is deliberately rejected as a
// carrier because inconsistent naming in it is where wrong version matches come
// from. That refusal is the differentiator, so it is shown rather than implied.
function renderBinaryMotion(key, visual) {
  const carriers = [
    ["pom.properties", "maven"],
    ["gradle .module", "maven"],
    ["dpkg status", "firmware"],
    ["apk installed-db", "firmware"],
  ];
  return motionShell(key, visual, `
      <div class="mv-binary">
        <div class="bin-card bin-upload">
          <span class="bin-tag">Upload</span>
          <strong>portal.war</strong>
          <em>identified by bytes, not by name</em>
        </div>
        <div class="bin-card bin-walk">
          <span class="bin-tag">Extract</span>
          <div class="bin-arc">portal.war</div>
          <div class="bin-arc is-nested">WEB-INF/lib</div>
          <div class="bin-arc is-deeper">service.jar</div>
        </div>
        <div class="bin-card bin-carriers">
          <span class="bin-tag">Carriers</span>
          <ul class="bin-list">${carriers.map(([name, kind]) => `<li><span>${escapeHtml(name)}</span><b>${escapeHtml(kind)}</b></li>`).join("")}<li class="is-skipped"><span>MANIFEST.MF</span><b>not parsed</b></li></ul>
        </div>
        <div class="bin-card bin-result">
          <span class="bin-tag">Resolved</span>
          <strong>log4j-core 2.14.1</strong>
          <em>metadata/pom.properties</em>
        </div>
      </div>`);
}

// Continuous security: one workstream looping ZeroQuarry -> GitHub -> human,
// restarted by whichever trigger lands next.
function renderLoopMotion(key, visual) {
  return motionShell(key, visual, `
      <div class="mv-loop">
        <div class="loop-ring" aria-hidden="true">
          <svg viewBox="0 0 300 210" preserveAspectRatio="none"><ellipse cx="150" cy="105" rx="149" ry="104"/></svg>
          <i class="loop-packet"></i>
        </div>
        <div class="loop-node loop-zq"><span>ZeroQuarry</span><strong>triage · review · retest</strong></div>
        <div class="loop-node loop-gh"><span>GitHub</span><strong>PR checks · issues · fixes</strong></div>
        <div class="loop-node loop-human"><span>Human</span><strong>review · merge · decide</strong></div>
        <div class="loop-input in-a"><span class="loop-ico">✉</span> researcher report</div>
        <div class="loop-input in-b"><span class="loop-ico">⑂</span> PR #248 opened</div>
      </div>`);
}

// Security operations: reports queue up, get investigated one by one, and
// leave as stamped verdicts on the output ledger.
function renderSortMotion(key, visual) {
  return motionShell(key, visual, `
      <div class="mv-sort">
        <div class="sort-tray" aria-hidden="true"><i></i><i></i><span>reports in</span></div>
        <div class="sort-lens"><small>ZEROQUARRY</small><b>investigating</b><i class="lens-ring" aria-hidden="true"></i></div>
        <div class="sort-item i1 ok" style="--fy:-72px; --d:0s"><span class="face-chip">report · XSS in search</span><span class="face-verdict">✓ validated · SEC-191</span></div>
        <div class="sort-item i2 no" style="--fy:-24px; --d:3s"><span class="face-chip">scan · SQLi candidate</span><span class="face-verdict">✗ disputed · noise</span></div>
        <div class="sort-item i3 ok" style="--fy:24px; --d:6s"><span class="face-chip">report · SSRF proxy</span><span class="face-verdict">✓ validated · SEC-194</span></div>
        <div class="sort-item i4 no" style="--fy:72px; --d:9s"><span class="face-chip">issue · open redirect</span><span class="face-verdict">✗ duplicate of SEC-188</span></div>
      </div>`);
}

// Remediation: a small real diff applies itself, then the gates tick green.
function renderPatchMotion(key, visual) {
  return motionShell(key, visual, `
      <div class="mv-patch">
        <div class="patch-finding"><span class="pf-tag">ZQ-2042</span><span class="pf-text">jwt.verify() accepts HS256 + RS256 with one key — forged token reached /api/account as admin</span></div>
        <div class="patch-file"><span>auth-svc/middleware/jwt.ts</span><em>critical · patch drafted</em></div>
        <div class="patch-diff">
          <div class="dl minus">- jwt.verify(token, publicKey)</div>
          <div class="dl plus p1">+ jwt.verify(token, publicKey, { algorithms: ["RS256"] })</div>
        </div>
        <div class="patch-checks">
          <span class="chk k1"><i></i>CI</span>
          <span class="chk k2"><i></i>human review</span>
          <span class="chk k3"><i></i>merge</span>
          <span class="chk k4"><i></i>retest</span>
        </div>
      </div>`);
}

// Private execution: everything happens inside the customer boundary; only
// a minimized result ever crosses the wire.
function renderContainmentMotion(key, visual) {
  return motionShell(key, visual, `
      <div class="mv-contain">
        <div class="contain-box">
          <span class="contain-tag">customer network</span>
          <svg class="contain-gear" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 8.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2Zm9.2 5.1-2.1-.4a7.3 7.3 0 0 1-.8 1.9l1.3 1.7-1.6 1.6-1.7-1.3a7.3 7.3 0 0 1-1.9.8l-.4 2.1h-2.2l-.4-2.1a7.3 7.3 0 0 1-1.9-.8l-1.7 1.3-1.6-1.6 1.3-1.7a7.3 7.3 0 0 1-.8-1.9l-2.1-.4v-2.2l2.1-.4a7.3 7.3 0 0 1 .8-1.9L5.4 6.8 7 5.2l1.7 1.3a7.3 7.3 0 0 1 1.9-.8l.4-2.1h2.2l.4 2.1a7.3 7.3 0 0 1 1.9.8l1.7-1.3 1.6 1.6-1.3 1.7a7.3 7.3 0 0 1 .8 1.9l2.1.4v2.2Z"/></svg>
          <div class="contain-node n1">git · private</div>
          <div class="contain-node n2">app.service.internal</div>
          <div class="contain-node n3">runner</div>
        </div>
        <div class="contain-wire"><i class="pk-out"></i><i class="pk-in"></i><span>outbound results only · evidence stays local</span></div>
        <div class="contain-zq">ZEROQUARRY</div>
      </div>`);
}

// Evidence reporting: three reports arrive and settle into a fanned stack.
// Plays once on scroll-in and then rests; static fanned stack otherwise.
function renderDocumentsMotion(key, visual) {
  // Frameless on purpose: the fanned reports sit directly in the hero and
  // speak for themselves, so no panel chrome around them.
  return `<div class="mv-docs mv-docs-standalone" role="img" aria-label="${escapeHtml(visual.aria)}">
        <div class="doc-stack">
          <div class="doc doc-a"><span class="doc-tag">PDF</span><b>Auditor Report</b><i></i><i></i><i></i><em>control evidence · current</em></div>
          <div class="doc doc-b"><span class="doc-tag">PDF</span><b>Internal Report</b><i></i><i></i><i></i><em>findings · decisions · owners</em></div>
          <div class="doc doc-c"><span class="doc-tag">PDF</span><b>Customer Report</b><i></i><i></i><i></i><em>customer-ready summary</em></div>
        </div>
        <div class="doc-seal"><span>hashed</span><span>timestamped</span><span>share-controlled</span></div>
      </div>`;
}

// ---- Use-case choreographies. Each expresses the *moment* the page is
// ---- about, leaning on recognizable objects rather than node diagrams.

// PR security review: a mini PR thread — changed files scope the review,
// the bot's comments land in sequence, ending with review complete.
function renderThreadMotion(key, visual) {
  return motionShell(key, visual, `
      <div class="mv-pr">
        <div class="pr-head"><span class="pr-num">PR #248</span><span class="pr-title">Add tenant check to billing flows</span><b>7 files · 2 flagged</b></div>
        <div class="pr-files">
          <span class="pf">auth/jwt.ts</span><span class="pf hit">billing/update.ts</span><span class="pf">util/log.ts</span><span class="pf hit">api/invoice.ts</span><span class="pf">ui/receipt.tsx</span>
        </div>
        <div class="pr-thread">
          <div class="pr-comment bot"><b>zeroquarry[bot]</b><span>tenant check missing in billing/update.ts — invoice_id reaches the query without an account filter</span></div>
          <div class="pr-comment sug"><b>suggestion</b><span>scope the lookup by account_id before update</span></div>
          <div class="pr-comment sys"><b>review complete</b><span>1 validated finding · fix suggested · retest queued</span></div>
        </div>
      </div>`);
}

// Release security review: an artifact approaches a promotion gate. First
// pass clears the checkpoints and is promoted; second pass is held.
function renderGateMotion(key, visual) {
  return motionShell(key, visual, `
      <div class="mv-gate">
        <div class="gate-checks">
          <span class="gchk g1"><i></i>source = artifact</span>
          <span class="gchk g2"><i></i>signature valid</span>
          <span class="gchk g3"><i></i>staging clean</span>
        </div>
        <div class="gate-stage">
          <i class="gate-lane" aria-hidden="true"></i>
          <div class="gate-artifact"><span>v1.14.0</span><em>release candidate</em></div>
          <div class="gate-bar" aria-hidden="true"></div>
          <div class="gate-badge pass">PROMOTED ✓</div>
          <div class="gate-badge hold">HOLD · fix before promote</div>
        </div>
      </div>`);
}

// Inbound vulnerability reports: a raw email unfolds into a structured,
// numbered case with a triage status trail.
function renderEmailMotion(key, visual) {
  return motionShell(key, visual, `
      <div class="mv-email">
        <div class="email-card">
          <div class="em-head"><span>researcher@example.dev</span><span>to security@</span></div>
          <div class="em-subject">Reproduced XSS in your contact form</div>
          <div class="em-body">stored payload executes on submit — PoC and request log attached</div>
        </div>
        <div class="email-arrow" aria-hidden="true">-&gt;</div>
        <div class="case-card">
          <div class="case-num">ZQC-412</div>
          <div class="case-field"><span>claim</span><b>stored XSS · contact form</b></div>
          <div class="case-field"><span>target</span><b>app/contact · mapped to main</b></div>
          <div class="case-field"><span>evidence</span><b>PoC attached · 2 requests</b></div>
          <div class="case-status"><span class="cs s1">acknowledged</span><span class="cs s2">triaged</span><span class="cs s3">fix routed</span></div>
        </div>
      </div>`);
}

// Vulnerability disclosure: a dated coordination timeline with both
// parties, closing on publication.
function renderTimelineMotion(key, visual) {
  return motionShell(key, visual, `
      <div class="mv-timeline">
        <div class="tl-parties"><span class="tp-res">Researcher</span><span class="tp-ven">Vendor</span></div>
        <div class="tl-axis"><i class="tl-fill" aria-hidden="true"></i>
          <div class="tl-mile up m1" style="--d:0s"><span class="lb"><b>reported</b><em>Mar 04</em></span></div>
          <div class="tl-mile down m2" style="--d:2.4s"><span class="lb"><b>acknowledged</b><em>Mar 06</em></span></div>
          <div class="tl-mile up m3" style="--d:4.8s"><span class="lb"><b>fix shipped</b><em>Mar 21</em></span></div>
          <div class="tl-mile down m4" style="--d:7.2s"><span class="lb"><b>embargo lifts</b><em>Apr 15</em></span></div>
          <div class="tl-mile up m5" style="--d:9.6s"><span class="lb"><b>published</b><em>Apr 17</em></span></div>
        </div>
        <div class="tl-handshake"><span>coordinated writeup · credit shared</span></div>
      </div>`);
}

// Customer security reviews: the buyer's questions answer themselves from
// product history, each with its receipt.
function renderQaMotion(key, visual) {
  return motionShell(key, visual, `
      <div class="mv-qa">
        <div class="qa-item"><span class="q">Do you run penetration tests?</span><span class="a"><b>yes</b>pentest report ZQ-1180 · Sep<em>report</em></span></div>
        <div class="qa-item"><span class="q">How are findings remediated?</span><span class="a"><b>gated</b>patch → review → retest verified · SEC-194<em>retest</em></span></div>
        <div class="qa-item"><span class="q">Can you share evidence?</span><span class="a"><b>controlled</b>share link sent · expires in 30 days<em>share</em></span></div>
        <div class="qa-from"><span>enterprise buyer</span><span>security questionnaire</span></div>
      </div>`);
}

// Startup security: enterprise security roles get substituted, one by one,
// by ZeroQuarry coverage, while the decisions stay with the team.
function renderSubstituteMotion(key, visual) {
  return motionShell(key, visual, `
      <div class="mv-sub">
        <div class="sub-slots">
          <div class="sub-slot" style="--d:1.4s"><span class="role">pentester<em>the specialty you hire for</em></span><span class="cov"><b>ZeroQuarry</b>source and live testing</span></div>
          <div class="sub-slot" style="--d:5.6s"><span class="role">appsec engineer<em>triage and remediation queues</em></span><span class="cov"><b>ZeroQuarry</b>triage · patches · retests</span></div>
          <div class="sub-slot" style="--d:9.8s"><span class="role">compliance owner<em>evidence for every review</em></span><span class="cov"><b>ZeroQuarry</b>reports · controlled shares</span></div>
          <div class="sub-track" aria-hidden="true"><div class="sub-mover">ZeroQuarry</div></div>
        </div>
        <div class="sub-badge"><span>you still decide</span><em>risk · merges · live tests</em></div>
      </div>`);
}

// Open source maintainers: one scanner issue card gets a verification
// checklist and a maintainer verdict.
function renderIssueMotion(key, visual) {
  return motionShell(key, visual, `
      <div class="mv-issue">
        <div class="issue-card">
          <div class="is-head"><span class="is-tag">[scanner]</span><b>XSS in search params</b><em>issue #412 · open</em></div>
          <div class="is-claim">claim: reflected XSS via ?q= on /search</div>
          <div class="is-checks">
            <div class="ick k1"><i></i>target mapped · public repo, main branch</div>
            <div class="ick k2"><i></i>reproduced on main · payload reflects</div>
            <div class="ick k3"><i></i>PoC validated · 2 requests</div>
          </div>
          <div class="is-verdict">reproducible · patch suggested</div>
        </div>
      </div>`);
}

function renderMotionVisual(key) {
  const visual = motionVisuals[key] || motionVisuals["platform-overview"];
  switch (visual.variant) {
    case "rally": return renderRallyMotion(key, visual);
    case "binary": return renderBinaryMotion(key, visual);
    case "loop": return renderLoopMotion(key, visual);
    case "sort": return renderSortMotion(key, visual);
    case "patch": return renderPatchMotion(key, visual);
    case "containment": return renderContainmentMotion(key, visual);
    case "documents": return renderDocumentsMotion(key, visual);
    case "thread": return renderThreadMotion(key, visual);
    case "gate": return renderGateMotion(key, visual);
    case "email": return renderEmailMotion(key, visual);
    case "timeline": return renderTimelineMotion(key, visual);
    case "qa": return renderQaMotion(key, visual);
    case "substitute": return renderSubstituteMotion(key, visual);
    case "issue": return renderIssueMotion(key, visual);
    default: return renderRouterMotion(key, visual);
  }
}

function renderDetail(page, type) {
  const isPlatform = type === "platform";
  const baseLabel = isPlatform ? "Platform" : "Use cases";
  const baseHref = isPlatform ? "/platform" : "/use-cases/";
  const canonicalPath = isPlatform ? `/platform/${page.slug}/` : `/use-cases/${page.slug}/`;
  const signupUrl = page.ctaHref || signupBySlug[page.slug] || signupUrls.general;
  const signupLabel = page.ctaLabel || "Start free trial";
  // FAQ answers may carry links; the visible list renders them as HTML, the schema gets plain text.
  const hasFaqs = Array.isArray(page.faqs) && page.faqs.length > 0;
  const faqs = hasFaqs ? page.faqs.map(([q, a]) => ({ q, a })) : [];
  const schemas = [
    breadcrumbData([{ name: "ZeroQuarry", href: "/" }, { name: baseLabel, href: baseHref }, { name: page.eyebrow, href: canonicalPath }]),
    ...(hasFaqs ? [faqData(faqs)] : []),
  ];

  const body = `<main class="marketing-main">
  <section class="buyer-hero detail-hero">
    <div class="container">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">ZeroQuarry</a><span>/</span><a href="${baseHref}">${baseLabel}</a><span>/</span><span>${escapeHtml(page.eyebrow)}</span></nav>
      <div class="buyer-hero-grid">
        <div>
          <div class="buyer-kicker">${escapeHtml(page.eyebrow)}</div>
          <h1 class="buyer-title detail-title">${page.h1}</h1>
          <p class="buyer-lede">${escapeHtml(page.lede)}</p>
          <div class="buyer-actions">
            <a class="btn btn-primary" href="${signupUrl}">${escapeHtml(signupLabel)} <span class="arr">-&gt;</span></a>
            <a class="btn btn-ghost" href="${escapeHtml(page.docsHref || "https://docs.zeroquarry.com")}">Read the documentation</a>
          </div>
          <div class="buyer-proofline">${page.proof.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</div>
        </div>
        ${renderMotionVisual(page.slug)}
      </div>
    </div>
  </section>

  <section class="buyer-section soft">
    <div class="container">
      <div class="buyer-section-head"><div><div class="section-label">${page.sectionLabel || "Capabilities"}</div><h2>${page.sectionTitle}</h2></div><p class="section-intro">${escapeHtml(page.sectionIntro)}</p></div>
      ${page.pipeline ? renderPipeline(page.pipeline) : page.flow ? renderFlow(page.flow) : renderCards(page.capabilities)}
      ${page.sectionExtra || ""}
    </div>
  </section>

  <section class="buyer-section">
    <div class="container">
      <div class="buyer-section-head"><div><div class="section-label">${page.workflowLabel || "How it runs"}</div><h2>${page.workflowTitle || "How it runs"}</h2></div><p class="section-intro">${page.workflowIntro || ""}</p></div>
      ${renderWorkflow(page.workflow)}
      ${page.workflowNote ? `<p class="section-note">${page.workflowNote}</p>` : ""}
    </div>
  </section>

  <section class="buyer-section soft">
    <div class="container">
      <div class="buyer-section-head"><div><div class="section-label">Outcomes</div><h2>${page.outcomesTitle || "Outcomes"}</h2></div><p class="section-intro">${page.outcomesIntro || ""}</p></div>
      <div class="outcome-grid">${page.outcomes.map(([title, text]) => `<article class="outcome-card"><h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p></article>`).join("\n")}</div>
    </div>
  </section>
${hasFaqs ? `
  <section class="buyer-section">
    <div class="container">
      <div class="buyer-section-head"><div><div class="section-label">Evaluation FAQ</div><h2>${page.faqTitle || "Evaluation FAQ"}</h2></div><p class="section-intro">${page.faqIntro || ""}</p></div>
      ${renderFaqs(page.faqs)}
    </div>
  </section>
` : ""}
  <section class="${hasFaqs ? "buyer-section soft" : "buyer-section"}">
    <div class="container">
      <div class="buyer-section-head"><div><div class="section-label">Related workflows</div><h2>${page.relatedTitle || "Related workflows"}</h2></div></div>
      ${renderRelated(page.related)}
    </div>
  </section>

  ${renderCta(
    page.finalCtaTitle || "Start with one real product.",
    page.finalCtaText || "Use the free trial on your own product, then decide whether the resulting security work is useful enough to keep.",
    page.slug === "private-execution"
      ? signupUrl.replace("utm_content=hero", "utm_content=final-cta")
      : signupUrl
  )}
  </main>`;

  return layout({ title: page.title, description: page.description, canonical: `${siteUrl}${canonicalPath}`, active: type === "platform" ? "platform" : "use-cases", body, schemas });
}

function renderCta(title, text, signupUrl = signupUrls.general, label = "Start free trial", secondary = { href: "/request-scan/", label: "Talk to us" }) {
  return `<section class="buyer-cta"><div class="container"><div class="buyer-cta-panel"><div><h2>${escapeHtml(title)}</h2><p>${escapeHtml(text)}</p></div><div class="buyer-actions"><a class="btn btn-primary" href="${signupUrl}">${escapeHtml(label)} <span class="arr">-&gt;</span></a><a class="btn btn-ghost" href="${secondary.href}">${escapeHtml(secondary.label)}</a></div></div></div></section>`;
}

function homePage() {
  const schemas = [{
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "ZeroQuarry",
    url: `${siteUrl}/`,
  }, {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "ZeroQuarry",
    applicationCategory: "SecurityApplication",
    operatingSystem: "Web",
    description: "Security testing for teams shipping with AI coding agents: code and live app testing with reproduced findings, security policy for coding agents, fixes as pull requests, and retests.",
    url: `${siteUrl}/platform`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD", category: "free trial" },
  }, {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "ZeroQuarry",
    url: `${siteUrl}/`,
    logo: `${siteUrl}/assets/wordmark.png`,
    sameAs: ["https://www.linkedin.com/company/zeroquarry/", "https://github.com/ZeroQuarry/"],
  }];

  const body = `<main class="marketing-main">
  <section class="buyer-hero">
    <div class="container buyer-hero-grid">
      <div>
        <div class="buyer-kicker">For small teams without a security hire</div>
        <h1 class="buyer-title">Security testing for teams shipping with AI agents.</h1>
        <p class="buyer-lede">ZeroQuarry tests your code and your running app the way a pentester would and reports only what it can reproduce. It also gives your coding agents your security policy, opens fixes as pull requests, and keeps the history customers and auditors ask for.</p>
        <div class="buyer-actions"><a class="btn btn-primary" href="${signupUrls.general}">Start free trial <span class="arr">-&gt;</span></a><a class="btn btn-ghost" href="/connect/">Connect your agent</a></div>
        <div class="buyer-proofline"><span>30-day trial</span><span>No credit card</span><span>1 private product</span></div>
      </div>
      <div class="finding-panel" aria-label="Illustrative example: one finding from detection to a merged, retested fix">
        <div class="fp-head"><b>case://ZQC-281</b><span class="fp-live"><span class="fp-live-dot"></span>illustrative</span></div>
        <div class="fp-log" id="zq-disclosure-log">
          <div class="fp-line red fp-in"><span class="ts">14:02:04</span><span class="who">Researcher</span><span class="msg">[ZQC-281] Candidate: invoice update may skip the tenant ownership check</span></div>
          <div class="fp-line blue fp-in"><span class="ts">14:02:16</span><span class="who">Vendor</span><span class="msg">[ZQC-281] Contested: middleware could enforce ownership, provide a full source-to-sink</span></div>
          <div class="fp-line red fp-in"><span class="ts">14:02:31</span><span class="who">Researcher</span><span class="msg">[ZQC-281] Revised: invoice query and update mechanism does not apply account filter</span></div>
          <div class="fp-line red fp-in"><span class="ts">14:02:38</span><span class="who">Researcher</span><span class="msg">[ZQC-281] PoC: forged tenant JWT reaches update handler · 200 OK</span></div>
          <div class="fp-line blue fp-in"><span class="ts">14:02:52</span><span class="who">Vendor</span><span class="msg">[ZQC-281] Accepted: PoC reproduction validated. Claim sustained</span></div>
          <div class="fp-line sys"><span class="ts">14:03:07</span><span class="who">System</span><span class="msg">[ZQC-281] Evidence report: drafted report with impact and remediation guidance</span></div>
          <div class="fp-line sys"><span class="ts">14:03:15</span><span class="who">System</span><span class="msg">[ZQC-281] Opened PR #482: scope invoice lookup by account_id</span></div>
          <div class="fp-line human"><span class="ts">14:03:44</span><span class="who">Human</span><span class="msg">Merge PR #482</span></div>
          <div class="fp-line red"><span class="ts">14:04:02</span><span class="who">Researcher</span><span class="msg">[ZQC-281] Retest: validate forged JWTs don't reach update handler</span></div>
          <div class="fp-line sys"><span class="ts">14:04:18</span><span class="who">System</span><span class="msg">[ZQC-281] Evidence report: draft evidence of remediation</span></div>
        </div>
        <div class="fp-foot"><span>FIND · CHALLENGE · FIX · RETEST</span><span id="zq-disclosure-status">REVIEW IN PROGRESS</span></div>
      </div>
    </div>
  </section>

  <div class="trust-strip" aria-label="Who builds ZeroQuarry">
    <div class="container trust-inner">
      <span><a href="/about"><b>15 years triaging vulnerability reports</b> at Elastic, Kong, and Vectara</a></span><span class="sep">/</span>
      <span><b>Published RCE research:</b> <a href="/research/obsidian-tasks-rce/">Obsidian Tasks</a>, <a href="/research/excalidraw-vulnerabilities/">Excalidraw</a></span><span class="sep">/</span>
      <span><b>SOC 2 programs run end-to-end</b> at four companies</span>
    </div>
  </div>

  <section class="buyer-section soft">
    <div class="container">
      <div class="buyer-section-head"><div><div class="section-label">Where it helps</div><h2>When security lands on a team with no security person.</h2></div><p class="section-intro">Most small teams find out they need security work because someone else asks: a customer, an auditor, or the person who just found a hole. These are the usual starting points.</p></div>
      <div class="moment-grid">
        <a class="moment-card" href="/use-cases/customer-security-reviews/"><div class="card-code">Customer review</div><h3>A customer wants a pentest before they sign.</h3><p>ZeroQuarry tests your source code and your running app inside the hosts and logins you authorize, then exports a penetration-test style report: each finding, its fix, and the retest. Live app testing starts on the Coverage plan.</p><span class="card-link">Answering customer reviews <span aria-hidden="true">-&gt;</span></span></a>
        <a class="moment-card" href="/platform/agents/"><div class="card-code">Agent-written code</div><h3>Half your code was written by an agent.</h3><p>Connect Claude Code, Cursor, Codex, or any MCP client. Your agent can run a scan, read what ZeroQuarry found, and open the fix. Scans also look for mistakes agents make, like imports of packages that don't exist and model output that reaches a shell.</p><span class="card-link">Security for your agents <span aria-hidden="true">-&gt;</span></span></a>
        <a class="moment-card" href="#agent-policy"><div class="card-code">SOC 2 or ISO 27001</div><h3>You're starting your first audit.</h3><p>Auditors check that the people changing your code follow your secure development policy. ZeroQuarry hands that policy to your coding agents too, and keeps the reason behind every finding you fixed, accepted, or dismissed. It won't make you compliant. It gives you something real to show.</p><span class="card-link">How agents get your policy <span aria-hidden="true">-&gt;</span></span></a>
      </div>
    </div>
  </section>

  <section class="buyer-section" id="agent-policy">
    <div class="container split-proof">
      <div class="proof-copy"><div class="section-label">Policy for your agents</div><h2>Your agents never took the security training.</h2><p>SOC 2 and ISO 27001 assume whoever makes a change has read your secure development policy. Your coding agent hasn't. Pick the practices your team follows in the ZeroQuarry console, and every connected agent loads them at the start of each session, written for your ticket tracker, secrets manager, and CI.</p><div class="proof-list"><div><span>01</span><p>Eleven practices to choose from today, such as security regression tests, private security fixes, and leaked-secret response, alongside a SOC 2 or ISO 27001 mapping.</p></div><div><span>02</span><p>Change a practice once in the console, and every agent picks up the new version in its next session, in every repository.</p></div><div><span>03</span><p>Each version of the policy is kept with who approved it, so when an auditor asks what your agents were told in March, you can show them.</p></div></div><a class="card-link" href="/research/skills-over-mcp/">How policy reaches your agents <span aria-hidden="true">-&gt;</span></a> <a class="card-link" href="https://www.youtube.com/watch?v=_QJznt6nsKc">Watch the walkthrough <span aria-hidden="true">-&gt;</span></a></div>
      <div class="agent-chat" role="img" aria-label="Illustrative example: a developer asks their agent to fix a finding, the agent loads the company's security policy from ZeroQuarry, and follows it">
        <div class="chat-msg user"><span class="chat-who">you</span><p>Fix the SQL injection ZeroQuarry found in invoice search.</p></div>
        <div class="chat-tool"><span aria-hidden="true">-&gt;</span> mcp &middot; zeroquarry &middot; load your team's policy</div>
        <div class="chat-msg agent"><span class="chat-who">agent</span><p>Following your team's policy for this fix:</p><ul><li><b>Ticket first</b>: opened SEC-212 in Jira before touching code.</li><li><b>Regression test</b>: added one that fails on the old query and passes on the fix.</li><li><b>Private fix</b>: the commit message says what changed, not how to exploit it.</li></ul><p>The PR needs one more approval because it touches the auth path.</p></div>
      </div>
    </div>
  </section>

  <section class="buyer-section soft">
    <div class="container split-proof split-proof--stack">
      <div class="proof-copy"><div class="section-label">Why trust the findings</div><h2>Every finding has to survive someone trying to disprove it.</h2><p>Scanners are fast and confident, and often wrong. ZeroQuarry has a second agent argue against each finding the way a vendor's security team would. A finding reaches your engineers only with a reproduction. The rest are dropped, and the reasoning is kept.</p><div class="proof-list"><div><span>01</span><p>A finding can be serious and still be wrong, so severity and confidence are scored separately.</p></div><div><span>02</span><p>Fixes arrive as pull requests under your own review, CI, and merge rules. Nothing merges itself.</p></div></div><a class="card-link" href="/platform/adversarial-validation/">How the challenge works <span aria-hidden="true">-&gt;</span></a></div>
      <figure class="product-frame"><img src="/assets/product/finding-detail.png" alt="ZeroQuarry finding with its reproduction, review state, and decision controls" width="1440" height="1000" loading="lazy"></figure>
    </div>
  </section>

  <section class="buyer-section">
    <div class="container">
      <div class="buyer-section-head"><div><div class="section-label">Bigger than a small team?</div><h2>Security teams and open-source maintainers use it too.</h2></div><p class="section-intro">ZeroQuarry also reviews pull requests in CI, triages researcher reports sent to your security inbox, reviews the binaries you ship, and runs scans inside your own network. Maintainers of public projects get a free plan.</p></div>
      <div class="buyer-actions"><a class="card-link" href="/platform">See the whole platform <span aria-hidden="true">-&gt;</span></a> <a class="card-link" href="/open-source/">Free plan for open source <span aria-hidden="true">-&gt;</span></a> <a class="card-link" href="/partners/">For security and compliance firms <span aria-hidden="true">-&gt;</span></a></div>
    </div>
  </section>
  ${renderCta("Run it on your product this week.", "30 days on one private product: real tests, findings that come with proof, and fixes as pull requests. No card required.", signupUrls.general, "Start free trial") }
  </main>`;

  return layout({ title: "Security testing for teams shipping with AI agents | ZeroQuarry", description: "ZeroQuarry tests your code and running app the way a pentester would, reports only what it can reproduce, gives your coding agents your security policy, and opens fixes as pull requests. 30-day trial, no card.", canonical: `${siteUrl}/`, active: "home", body, schemas });
}


// One array feeds both the visible FAQ and its FAQPage schema, so the
// structured data can never describe questions the page does not show
// (Google requires FAQ markup to match visible content).
const securityPartnerFaqs = [
  ["Is this a reseller program?", "No. The first step is one bounded, paid client engagement. ZeroQuarry and the partner decide whether a repeatable commercial relationship is justified only after reviewing the delivery outcome and economics."],
  ["Who owns the client relationship?", "The partner keeps its client relationship. Before an introduction, both sides agree whether ZeroQuarry is direct, bundled, subcontracted, white-labeled, or jointly presented."],
  ["Can the work run inside the client environment?", "ZeroQuarry supports customer-controlled private runners for eligible internal source and targets. The deployment and result-return policy is agreed during scoping."],
];

function securityPartnerPage() {
  const body = `<main class="marketing-main">
  <section class="buyer-hero">
    <div class="container buyer-hero-grid">
      <div>
        <div class="buyer-kicker">Security partner pilot · two founding firms</div>
        <h1 class="buyer-title">Hand us the finding-to-fix work. <em>Keep the client.</em></h1>
        <p class="buyer-lede">For vCISO, compliance, pentest, and software-advisory firms. You find the issues and own the relationship. ZeroQuarry checks which findings are real, gets the fixes into your client's engineering workflow, retests them, and writes the report your client shows its customers and auditors.</p>
        <div class="buyer-actions"><a class="btn btn-primary" href="${securityPartnerApplication}">Propose one client situation <span class="arr">-&gt;</span></a><a class="btn btn-ghost" href="#partner-model">See the delivery model</a></div>
        <div class="buyer-proofline"><span>One client</span><span>One product</span><span>12 months</span><span>No reseller commitment</span></div>
      </div>
      <div class="hero-system" aria-label="Joint security partner delivery loop">
        <div class="system-head"><span>How the work splits</span></div>
        <div class="loop-map">
          <div class="loop-node wide"><span>YOU</span><strong>Own the client</strong><p>The relationship, the security requirement, and the client's authorization to test.</p></div>
          <div class="loop-node"><span>ZEROQUARRY</span><strong>Do the follow-through</strong><p>Confirm findings, get fixes in, retest, and write it up.</p></div>
          <div class="loop-node"><span>BOTH</span><strong>Decide after one client</strong><p>No channel program until a paid engagement has worked.</p></div>
        </div>
        <div class="system-foot"><span class="pulse-dot"></span><span>client authorization required before testing</span></div>
      </div>
    </div>
  </section>

  <section class="buyer-section soft">
    <div class="container">
      <div class="buyer-section-head"><div><div class="section-label">Where it stalls</div><h2>Where client work usually <em>gets stuck.</em></h2></div><p class="section-intro">You identify the requirement or the issue. Then engineering has to decide, fix, verify, and answer the next customer, and that part rarely fits inside an engagement.</p></div>
      ${renderCards([
        ["Pentest follow-through", "Your report lands with engineering. Months later, nobody can say which findings were fixed or retested."],
        ["Compliance pressure", "The client has to show a current application-security practice, and last year’s assessment PDF won’t cover it."],
        ["Fractional security capacity", "As a vCISO you own the risk conversation, but you can’t afford to chase every finding across every engineering team."],
        ["More demand than testers", "If you are turning work away, ZeroQuarry can take the repeatable testing and retesting so your people stay on the work that needs them."],
      ])}
    </div>
  </section>

  <section class="buyer-section" id="partner-model">
    <div class="container">
      <div class="buyer-section-head"><div><div class="section-label">How it works</div><h2>Start with <em>one client.</em></h2></div><p class="section-intro">No quotas, exclusivity, certification, or reseller setup.</p></div>
      ${renderWorkflow([
        ["Pick a client", "One consenting client with something happening now: a pentest, an audit, a customer review, or a launch."],
        ["Agree the scope", "Which product, who does what, how it is billed and credited, who pays for model usage, and when you will decide."],
        ["Run it", "We test the product, check the findings, and put the accepted ones into the client’s engineering workflow."],
        ["Retest and report", "Fixes get retested, and you and the client get the current findings, decisions, and retest results."],
        ["Decide", "Look at the effort, the client’s result, and the economics. Then continue, change the offer, or stop."],
      ])}
    </div>
  </section>

  <section class="buyer-section soft">
    <div class="container split-proof">
      <div class="proof-copy">
        <div class="section-label">The partner owns</div>
        <h2>The client and <em>the relationship.</em></h2>
        <div class="proof-list">
          <div><span>01</span><p>Why the client needs this now, and what the result has to satisfy.</p></div>
          <div><span>02</span><p>The client’s sign-off and authorization to test, and the advisory or testing work you already have underway.</p></div>
          <div><span>03</span><p>The decision about how ZeroQuarry appears: direct, bundled, subcontracted, or jointly delivered.</p></div>
        </div>
      </div>
      <div class="proof-copy">
        <div class="section-label">ZeroQuarry owns</div>
        <h2>The work that happens <em>after the scan.</em></h2>
        <div class="proof-list">
          <div><span>01</span><p>Scoping the product, onboarding the client, and running the tests, with clear limits on what is touched.</p></div>
          <div><span>02</span><p>Confirming findings, helping with fixes, retesting, and producing the report.</p></div>
          <div><span>03</span><p>The founder working the pilot directly, and an honest review at the end of what worked and what did not.</p></div>
        </div>
      </div>
    </div>
  </section>

  <section class="buyer-section">
    <div class="container">
      <div class="buyer-section-head"><div><div class="section-label">Paying for the first engagement</div><h2>Agree the money <em>up front.</em></h2></div><p class="section-intro">You or the client choose how it is billed before any source code, target, or client name is shared.</p></div>
      <div class="pricing-addon-grid">
        <article><span>Model execution</span><h3>Keys or hard cap</h3><p>Bring account-managed model keys, or agree a maximum hosted-usage budget before the engagement begins.</p></article>
        <article><span>Scope</span><h3>One product boundary</h3><p>The engagement covers one authorized product boundary, agreed before any source, target, or customer identity is shared.</p></article>
      </div>
      <p class="pricing-footnote">Direct, bundled, referral, and subcontracted delivery all work. Billing, credit, confidentiality, responsibilities, scope, and the written guarantee test are agreed before you introduce the client. There is no ongoing commitment.</p>
    </div>
  </section>

  <section class="buyer-section soft">
    <div class="container">
      <div class="buyer-section-head"><div><div class="section-label">Partner FAQ</div><h2>Questions firms ask <em>first.</em></h2></div></div>
      ${renderFaqs(securityPartnerFaqs)}
    </div>
  </section>

  <section class="pricing-section compact" id="partner-apply">
    <div class="container">
      <div class="contact-panel">
        <div>
          <div class="tag">Partner pilot</div>
          <h2>Tell us about the client situation.</h2>
          <p>Please leave out the client’s name and anything confidential. Describe what is happening, what the product looks like, and where the work gets stuck, so we can tell whether a call is worth it.</p>
          <ul class="contact-points"><li>A current client, or a situation you see often</li><li>A product the client can authorize us to test</li><li>The part of the work your current service doesn’t cover profitably</li><li>How a paid 30-day decision could work</li></ul>
        </div>
        <form class="enterprise-form" name="security-partner-pilot" method="POST" action="/partners/thanks/" data-netlify="true" netlify-honeypot="bot-field">
          <input type="hidden" name="form-name" value="security-partner-pilot">
          <input type="hidden" name="offer" value="security-partner-pilot">
          <input type="hidden" name="utm_source" value="zeroquarry.com">
          <input type="hidden" name="utm_medium" value="owned-site">
          <input type="hidden" name="utm_campaign" value="security-partner-pilot-2026">
          <input type="hidden" name="utm_content" value="partner-application">
          <input type="hidden" name="utm_term" value="">
          <p class="hidden-field"><label>Do not fill this out: <input name="bot-field"></label></p>
          <label>Work email<input type="email" name="email" autocomplete="email" required></label>
          <label>Firm or company<input type="text" name="company" autocomplete="organization" required></label>
          <label>Website<input type="url" name="website" autocomplete="url" required></label>
          <label>Primary service<select name="service" required><option value="">Choose one</option><option value="vciso">vCISO or fractional security</option><option value="compliance">Compliance readiness or audit support</option><option value="pentest">Penetration testing or AppSec consulting</option><option value="development">Software engineering or development consulting</option><option value="mssp">Managed security services</option><option value="other">Another advisory service</option></select></label>
          <label>Earliest client timing<select name="client-timing" required><option value="">Choose one</option><option value="current">A current client situation</option><option value="30-days">Likely within 30 days</option><option value="60-days">Likely within 60 days</option><option value="no-client">No specific client pattern yet</option></select></label>
          <label>Preferred delivery shape<select name="delivery-shape" required><option value="">Choose one</option><option value="joint">Jointly delivered</option><option value="bundled">Bundled into our service</option><option value="direct">Direct client introduction</option><option value="subcontract">Subcontracted or white-label</option><option value="explore">Decide after scoping</option></select></label>
          <label class="full">What application-security handoff is getting stuck?<textarea name="handoff-gap" rows="5" required></textarea></label>
          <label class="full">What would a successful first engagement prove?<textarea name="success-outcome" rows="4" required></textarea></label>
          <button class="btn btn-primary" type="submit">Propose a partner pilot <span class="arr">-&gt;</span></button>
        </form>
      </div>
    </div>
  </section>

  <section class="buyer-cta"><div class="container"><div class="buyer-cta-panel"><div><h2>Bring us one client.</h2><p>Run one paid engagement together and see whether it gets your recommendations fixed.</p></div><div class="buyer-actions"><a class="btn btn-primary" href="${securityPartnerApplication}">Propose the situation <span class="arr">-&gt;</span></a><a class="btn btn-ghost" href="/pricing">Review plan pricing</a></div></div></div></section>
  <script>
  (() => {
    const form = document.forms["security-partner-pilot"];
    if (!form) return;
    const params = new URLSearchParams(window.location.search);
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
      const value = params.get(key);
      if (value && form.elements[key]) form.elements[key].value = value.slice(0, 160);
    }
  })();
  </script>
  </main>`;
  const schemas = [
    breadcrumbData([{ name: "ZeroQuarry", href: "/" }, { name: "Security partner pilot", href: securityPartnerPath }]),
    faqData(securityPartnerFaqs.map(([q, a]) => ({ q, a }))),
  ];
  return layout({
    title: "Security Partner Pilot for vCISO, Compliance, and Pentest Firms | ZeroQuarry",
    description: "For vCISO, compliance, and pentest firms: hand ZeroQuarry the follow-through on one client's findings, from confirmation to retested fix and report.",
    canonical: `${siteUrl}${securityPartnerPath}`,
    active: "",
    body,
    schemas,
  });
}

function securityPartnerThanksPage() {
  const body = `<main class="marketing-main">
  <section class="buyer-hero">
    <div class="container buyer-hero-grid">
      <div>
        <div class="buyer-kicker">Partner pilot proposal received</div>
        <h1 class="buyer-title">Thanks. Shane will <em>reply directly.</em></h1>
        <p class="buyer-lede">Shane reads every proposal and replies personally, not through an automated sequence. The reply will cover whether the client situation fits, who would do what, and what a first paid engagement could look like.</p>
        <div class="buyer-actions"><a class="btn btn-primary" href="/platform">See how it works <span class="arr">-&gt;</span></a><a class="btn btn-ghost" href="/pricing">Review plan pricing</a></div>
        <div class="buyer-proofline"><span>Client fit</span><span>Delivery ownership</span><span>Commercial shape</span><span>Decision date</span></div>
      </div>
      <div class="hero-system" aria-label="Partner pilot proposal review">
        <div class="system-head"><span>What happens next</span></div>
        <div class="loop-map">
          <div class="loop-node wide"><span>REVIEW</span><strong>Does the client situation fit?</strong><p>Confirm a current application-security trigger, authorized boundary, and accountable technical reviewer.</p></div>
          <div class="loop-node"><span>DESIGN</span><strong>Who owns which work?</strong><p>Agree client relationship, delivery roles, confidentiality, model funding, and commercial handling.</p></div>
          <div class="loop-node"><span>DECIDE</span><strong>Book or stop</strong><p>Start only when the first engagement has a product boundary, success criteria, and paid decision path.</p></div>
        </div>
        <div class="system-foot"><span class="pulse-dot"></span><span>reply routes to shane@zeroquarry.com</span></div>
      </div>
    </div>
  </section>
  </main>`;
  const schemas = [breadcrumbData([{ name: "ZeroQuarry", href: "/" }, { name: "Security partner pilot", href: securityPartnerPath }, { name: "Proposal received", href: "/partners/thanks/" }])];
  return layout({
    title: "Security Partner Pilot Proposal Received | ZeroQuarry",
    description: "ZeroQuarry received your security partner pilot proposal and will review the client situation, delivery model, and paid engagement path.",
    canonical: `${siteUrl}/partners/thanks/`,
    active: "",
    body,
    schemas,
    robots: "noindex,nofollow",
  });
}

function platformHub() {
  const body = `<main class="marketing-main">
  <section class="buyer-hero"><div class="container buyer-hero-grid"><div><div class="buyer-kicker">ZeroQuarry platform</div><h1 class="buyer-title">The security work <em>between pentests.</em></h1><p class="buyer-lede">A pentest checks your product at one point in time. ZeroQuarry tests what ships in between, drops the findings that don't hold up, and gets the rest fixed and retested.</p><div class="buyer-actions"><a class="btn btn-primary" href="${signupUrls.general}">Start free trial <span class="arr">-&gt;</span></a><a class="btn btn-ghost" href="/use-cases/">Explore use cases</a></div><div class="buyer-proofline"><span>Source, build, and live testing</span><span>Fixes as pull requests</span><span>Reports for customers</span></div></div>${renderMotionVisual("platform-overview")}</div></section>
  <section class="buyer-section soft"><div class="container"><div class="buyer-section-head"><div><div class="section-label">What it does</div><h2>Start with the part that hurts <em>most.</em></h2></div><p class="section-intro">Each piece works on its own. Used together, the scan, the report, the ticket, the fix, and the retest stay attached to the same finding.</p></div><div class="capability-grid">${platformPages.map((page, index) => `<a class="capability-card" href="/platform/${page.slug}/"><div class="card-code">0${index + 1}</div><h3>${escapeHtml(page.eyebrow)}</h3><p>${escapeHtml(page.description)}</p><span class="card-link">Explore capability <span aria-hidden="true">-&gt;</span></span></a>`).join("\n")}</div></div></section>
  <section class="buyer-section soft"><div class="container"><div class="buyer-section-head"><div><div class="section-label">What stays with you</div><h2>The agents investigate. <em>People decide.</em></h2></div><p class="section-intro">ZeroQuarry never authorizes a live test, accepts a risk, shares a report outside your team, or merges code on its own.</p></div><div class="outcome-grid"><article class="outcome-card"><h3>You approve what gets tested</h3><p>Live targets, which senders can trigger work, which repositories are in scope, and GitHub access are each set by you.</p></article><article class="outcome-card"><h3>Every decision has a reason</h3><p>When a finding is confirmed, disputed, or accepted as a risk, who decided and why stays on the finding.</p></article><article class="outcome-card"><h3>Your merge rules apply</h3><p>Fixes arrive as pull requests and go through your branch protection, CI, and review like any other change.</p></article></div></div></section>
  ${renderCta("See what it finds on your product.", "Start with one real product and follow what happens to each finding, all the way to the fix.")}
  </main>`;
  const schemas = [breadcrumbData([{ name: "ZeroQuarry", href: "/" }, { name: "Platform", href: "/platform" }]), { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "ZeroQuarry", applicationCategory: "SecurityApplication", operatingSystem: "Web", description: "AI security operations platform for application security testing, validation, remediation, and reporting.", url: `${siteUrl}/platform` }];
  return layout({ title: "AI Security Operations Platform | ZeroQuarry", description: "ZeroQuarry tests your code, builds, and live app between pentests, drops findings that don't hold up, and gets the rest fixed, retested, and reported.", canonical: `${siteUrl}/platform`, active: "platform", body, schemas });
}

function useCasesHub() {
  const body = `<main class="marketing-main">
  <section class="buyer-hero"><div class="container buyer-hero-grid"><div><div class="buyer-kicker">ZeroQuarry use cases</div><h1 class="buyer-title">Start with the moment security becomes <em>urgent.</em></h1><p class="buyer-lede">Pick the situation you are in right now: a risky pull request, a release, a researcher's email, a customer's security review, or no security team yet.</p><div class="buyer-actions"><a class="btn btn-primary" href="${signupUrls.general}">Start free trial <span class="arr">-&gt;</span></a><a class="btn btn-ghost" href="/platform">Explore the platform</a></div></div>${renderMotionVisual("use-case-router")}</div></section>
  <section class="buyer-section soft"><div class="container"><div class="buyer-section-head"><div><div class="section-label">Use cases</div><h2>Start with the one you recognize.</h2></div><p class="section-intro">Each page walks through what gets tested, who decides, and what you end up with.</p></div><div class="use-case-grid"><a class="use-case-card" href="/open-source/"><div class="card-code">OSS</div><h3>Open source maintainers</h3><p>Check whether incoming vulnerability reports are real, against your public source, for free.</p><span class="card-link">See the free program <span aria-hidden="true">-&gt;</span></span></a>${useCasePages.map((page, index) => `<a class="use-case-card" href="/use-cases/${page.slug}/"><div class="card-code">0${index + 1}</div><h3>${escapeHtml(page.eyebrow)}</h3><p>${escapeHtml(page.description)}</p><span class="card-link">See the playbook <span aria-hidden="true">-&gt;</span></span></a>`).join("\n")}</div></div></section>
  <section class="buyer-section"><div class="container"><div class="buyer-section-head"><div><div class="section-label">Not sure where to start?</div><h2>Match it to the question <em>you are asking.</em></h2></div></div><div class="stage-table-wrap"><table class="stage-table"><thead><tr><th>Your question</th><th>Start with</th><th>You are done when</th></tr></thead><tbody><tr><td>What is exploitable in our product?</td><td>A full source scan, then a release review</td><td>The important findings have a decision and one fix has been retested.</td></tr><tr><td>Can security keep up with how fast we ship?</td><td>Pull-request review and a schedule</td><td>Findings reach engineering through your normal tracker, without a separate process.</td></tr><tr><td>Can we show a customer or auditor how we handle security?</td><td>Reports and controlled shares</td><td>You can send a current report and show what was fixed and retested.</td></tr></tbody></table></div></div></section>
  ${renderCta("Which one is costing you the most time?", "Start there. Once one workflow is giving you clear decisions, adding the next one is easy.")}
  </main>`;
  const schemas = [breadcrumbData([{ name: "ZeroQuarry", href: "/" }, { name: "Use cases", href: "/use-cases/" }])];
  return layout({ title: "Application Security and AI Pentesting Use Cases | ZeroQuarry", description: "How teams use ZeroQuarry: security before the first hire, pull request review, release checks, researcher reports, customer security reviews, and disclosure.", canonical: `${siteUrl}/use-cases/`, active: "use-cases", body, schemas });
}

function openSourcePage() {
  const faqs = [
    ["What is included in the free trial?", "The 30-day trial covers one private product, 25 credits, three collaborators, source and pull-request review, release artifacts, authorized live testing, report intake, validation, patch proposals, retests, and controlled evidence. No card is required to begin."],
    ["How does free for open source work?", "Eligible maintainers receive an ongoing account for one public project — GitHub, GitLab, Bitbucket, or Gitea/Forgejo — with five credits each month, one maintainer, report intake, adversarial validation, retests, disclosure tracking, and Linear issue filing. You connect your own model provider key. The project must remain public and use an OSI-approved license."],
    ["How do we move from the trial to a paid plan?", "Choose the package and billing period that fit your expected capacity, then contact ZeroQuarry to activate it. Paid-plan activation is currently assisted while self-service subscription checkout is being completed."],
    ["Which projects qualify?", "The program is for public projects on GitHub, GitLab, Bitbucket, or Gitea/Forgejo under an OSI-approved license. You must be a current maintainer or otherwise authorized to manage security work for the project."],
    ["Is the account really free?", "Yes. There is no card and no fixed expiration while the project remains public, licensed, and eligible. The account stays within the published project, user, and monthly credit limits."],
    ["Can anyone scan a public repository?", "The program is intended for maintainers, not third parties creating unofficial security workspaces. Eligibility is self-attested during registration and ZeroQuarry may review the project and maintainer relationship."],
    ["Can ZeroQuarry receive reports sent to our existing security address?", "Yes. A maintainer can forward reports from an approved sender into the project's bounded intake address. The project controls which senders and public repositories may start assessment work."],
    ["What happens if we need private forks or more capacity?", "Private source, multiple products, live testing, more collaborators, and higher monthly capacity are available on commercial plans. The public project can remain on the open-source program while private company work moves to a paid account."],
  ];
  const body = `<main class="marketing-main">
  <section class="buyer-hero detail-hero"><div class="container"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">ZeroQuarry</a><span>/</span><span>Open source maintainers</span></nav><div class="buyer-hero-grid"><div><div class="buyer-kicker">Free for open source</div><h1 class="buyer-title detail-title">Your project is open. Your security inbox should not be a <em>full-time job.</em></h1><p class="buyer-lede">Forward a vulnerability report from your maintainer inbox. ZeroQuarry checks the claim against the public repository, challenges weak evidence, and keeps the decision and follow-up in one place.</p><div class="buyer-actions"><a class="btn btn-primary" href="${signupUrls.openSource}">Protect an open-source project free <span class="arr">-&gt;</span></a><a class="btn btn-ghost" href="#eligibility">Check eligibility</a></div><div class="buyer-proofline"><span>No card</span><span>No fixed expiration</span><span>One public project</span></div></div>${renderMotionVisual("open-source")}</div></div></section>

  <section class="buyer-section soft"><div class="container"><div class="buyer-section-head"><div><div class="section-label">The maintainer problem</div><h2>AI made reports cheap to send. Resolving them <em>still takes your time.</em></h2></div><p class="section-intro">A scanner output can look urgent without showing reachability, product context, or a reproduction path. The maintainer still has to work out whether anything is real.</p></div><div class="outcome-grid"><article class="outcome-card"><h3>More low-context reports</h3><p>People can submit polished scanner output without knowing the repository or validating the claim.</p></article><article class="outcome-card"><h3>Repeated investigation</h3><p>Maintainers reconstruct the same code path, affected versions, and prior decision across issues and inbox threads.</p></article><article class="outcome-card"><h3>Nothing in one place</h3><p>The report, your verdict, the retest, and the disclosure timeline end up in different places.</p></article></div></div></section>

  <section class="buyer-section"><div class="container"><div class="buyer-section-head"><div><div class="section-label">How it works</div><h2>Turn an incoming claim into a <em>maintainer decision.</em></h2></div><p class="section-intro">ZeroQuarry handles repeatable investigation and record keeping. Maintainers still control authorization, disclosure, and changes to the project.</p></div>${renderWorkflow([
    ["Forward", "Send a report from your maintainer inbox into the project's ZeroQuarry intake address."],
    ["Bound", "Match the sender and repository against the project's approved intake rules before assessment begins."],
    ["Validate", "Investigate the public source, test reachability, and challenge evidence that does not hold up."],
    ["Decide", "Record whether the claim is validated, disputed, accepted, mitigated, or ready for retest."],
    ["Track", "The report, your decision, the retest, and the disclosure timeline stay on the same case."],
  ])}</div></section>

  <section class="buyer-section soft"><div class="container"><div class="buyer-section-head"><div><div class="section-label">The open-source account</div><h2>Everything you need to resolve the <em>next report.</em></h2></div><p class="section-intro">Investigate the claim, capture the decision, and keep the follow-up attached to one public project.</p></div><div class="capability-grid"><article class="capability-card"><div class="card-code">01</div><h3>One public project</h3><p>Connect a public repository on GitHub, GitLab, Bitbucket, or Gitea and keep its security work in one place.</p></article><article class="capability-card"><div class="card-code">02</div><h3>Five credits each month</h3><p>Five focused reviews, or one full public-source assessment, every month.</p></article><article class="capability-card"><div class="card-code">03</div><h3>One maintainer</h3><p>Give one account owner a clear record of reports, decisions, and follow-up.</p></article><article class="capability-card"><div class="card-code">04</div><h3>Secure report intake</h3><p>Forward reports through approved sender and repository rules.</p></article><article class="capability-card"><div class="card-code">05</div><h3>Validation and tracking</h3><p>Each claim is challenged before you see it, and you can retest fixes and track disclosures.</p></article><article class="capability-card"><div class="card-code">06</div><h3>Your own model key</h3><p>Connect a provider key you control; the account runs on your model usage, not ours.</p></article></div></div></section>

  <section class="buyer-section" id="eligibility"><div class="container split-proof"><div class="proof-copy"><div class="section-label">Eligibility</div><h2>Who <em>qualifies.</em></h2><p>Qualifying is straightforward. Connect a public repository from a major forge with an OSI-approved license and confirm that you are authorized to manage security work for the project.</p><div class="proof-list"><div><span>01</span><p>The repository is public on GitHub, GitLab, Bitbucket, or Gitea and carries an OSI-approved open-source license.</p></div><div><span>02</span><p>You maintain the project or have clear authorization to coordinate its security work.</p></div><div><span>03</span><p>The reports and security decisions relate to that public project.</p></div></div></div></div></section>

  <section class="buyer-section soft"><div class="container split-proof"><div class="proof-copy"><div class="section-label">Built with maintainer context</div><h2>Designed by someone who has lived on the <em>receiving end.</em></h2><p>ZeroQuarry's founder led product work on Elasticsearch and Kong. The program comes from seeing how much maintainer time a security report can consume before anyone knows whether the claim is real.</p><p>That is also why the product keeps skeptical validation, a visible decision trail, and controlled disclosure work around the scan itself.</p><a class="card-link" href="/research/obsidian-tasks-rce/">Read a coordinated vulnerability investigation <span aria-hidden="true">-&gt;</span></a></div><div class="hero-system"><div class="system-head"><span>The questions every report has to answer</span></div><div class="loop-map"><div class="loop-node wide"><span>CLAIM</span><strong>Is the reported path actually reachable?</strong><p>Follow the repository and affected configuration before assigning severity.</p></div><div class="loop-node"><span>CHALLENGE</span><strong>What would disprove it?</strong><p>Check versions, defaults, permissions, and realistic user action.</p></div><div class="loop-node"><span>RECORD</span><strong>Why did we decide?</strong><p>Keep the evidence available for the next report and the eventual retest.</p></div></div><div class="system-foot"><span class="pulse-dot"></span><span>scanner output is where review starts</span></div></div></div></section>

  <section class="buyer-section"><div class="container"><div class="buyer-section-head"><div><div class="section-label">Open-source FAQ</div><h2>Questions maintainers usually ask.</h2></div></div>${renderFaqs(faqs)}</div></section>
  ${renderCta("Give maintainers a better way to resolve the next report.", "Connect one public project, forward the next report, and see what holds up.", signupUrls.openSource, "Protect an open-source project free")}
  </main>`;
  const schemas = [
    breadcrumbData([{ name: "ZeroQuarry", href: "/" }, { name: "Open source maintainers", href: "/open-source/" }]),
    faqData(faqs.map(([q, a]) => ({ q, a }))),
  ];
  return layout({
    title: "Free AI Security Review for Open Source Maintainers | ZeroQuarry",
    description: "Free for eligible open-source maintainers: forward a vulnerability report and find out whether it is real, checked against your public repository.",
    canonical: `${siteUrl}/open-source/`,
    active: "use-cases",
    body,
    schemas,
  });
}

function term(label, tip) {
  return `<span class="term" tabindex="0" aria-label="${escapeHtml(label)}: ${escapeHtml(tip)}">${label}<span class="term-tip" role="tooltip">${escapeHtml(tip)}</span></span>`;
}

function pricingPage() {
  const comparisonGroups = [
    { name: "Capacity", rows: [
      ["Protected products", "1 public", "1", "1", "5", "15", "Custom", "One product or service with its own codebase, release boundary, and evidence history. A monorepo can count as one product; unrelated products with separate owners count separately."],
      ["Credits / month", "5", "10", "50", "200", "600", "Custom", "Credits are what you spend on testing: 1 for a pull-request or changed-file review, 5 for a full assessment. Reports, decisions, and sharing spend none."],
      ["Concurrent assessments", "1", "1", "3", "8", "20", "Custom", "How many assessments can run at the same moment. More concurrency means a full review doesn't wait in line behind yesterday's pull-request check."],
      ["Collaborators", "1", "3", "15", "50", "150", "Custom", "People on the account. Everyone shares the plan's credits — there is no per-seat charge."],
    ] },
    { name: "Assessment coverage", rows: [
      ["Public and private source review", "Public only", "Included", "Included", "Included", "Included", "Included"],
      ["Scheduled and pull-request review", "Not included", "Included", "Included", "Included", "Included", "Included", "Review triggered by pull requests, pushes, or a schedule through a maintained GitHub Actions workflow. Changed files plus their data flow are scanned against a baseline; unchanged commits are skipped."],
      ["Dependency review and SBOM export", "Included", "Included", "Included", "Included", "Included", "Included", "Manifests and lockfiles are checked against OSV advisories, workers confirm reachability, and every dependency scan exports a CycloneDX or SPDX SBOM with dispositions attached."],
      ["Infrastructure-as-code review", "Included", "Included", "Included", "Included", "Included", "Included", "Terraform, Kubernetes, Helm, Dockerfile, and Compose are checked for insecure defaults — public exposure, embedded secrets, over-privileged pods — alongside your application code."],
      ["Release artifact and binary review", "Not included", "Not included", "Included", "Included", "Included", "Included", "Review of what you actually ship — APKs, JARs, firmware, installers, archives — not just the source that produced it."],
      ["Authorized live-application testing", "Not included", "Not included", "Included", "Included", "Included", "Included", "Like a DAST scan run by an investigating agent: it logs in and tests your running app inside documented host and authentication boundaries, reporting only what it can reproduce with proof."],
      ["Customer-controlled private runners", "Not included", "Not included", "Not included", "Not included", "Not included", "Included", "A scan runner inside your own network reaches private repositories and internal targets. Only allowlisted finding metadata leaves; evidence, logs, and artifacts stay in."],
      ["Adversarial validation", "Included", "Included", "Included", "Included", "Included", "Included", "Before a finding reaches your queue, an independent reviewer agent tries to disprove it. Only findings that survive — reproducible, with evidence — get routed; the reasoning for rejected ones stays auditable."],
      ["Vulnerability PoCs", "Not included", "Included", "Included", "Included", "Included", "Included", "Each finding ships a proof of concept: the request sequence or input that shows the issue is real."],
    ] },
    { name: "Security operations", rows: [
      ["Finding retests", "Included", "Included", "Included", "Included", "Included", "Included", "After a fix lands, the original finding is re-tested and recorded as fixed, still present, partially fixed, or inconclusive."],
      ["Patch proposals", "Not included", "Included", "Included", "Included", "Included", "Included", "Suggested fixes arrive as pull requests your team reviews and merges through its normal process. Dependency-bump patches are generated deterministically, with lockfiles regenerated."],
      ["Linear issue creation", "Included", "Not included", "Included", "Included", "Included", "Included", "File validated findings as issues in your own Linear, with deep links back to the finding and its evidence."],
      ["Jira issue creation", "Not included", "Not included", "Included", "Included", "Included", "Included"],
      ["ServiceNow issue creation", "Not included", "Not included", "Not included", "Included", "Included", "Included"],
      ["Inbound researcher-report email triage", "Not included", "Not included", "Not included", "Included", "Included", "Included", "A project-specific intake address: allowlisted senders, approved targets, and every forwarded report becomes bounded, authorized testing work instead of an ambiguous email."],
      ["GitHub autofix with human approval", "Not included", "Not included", "Not included", "Included", "Included", "Included", "ZeroQuarryBot opens audited patch pull requests on your repository. It never merges anything — your review, CI, and merge rules still decide."],
    ] },
    { name: "Evidence and rollout", rows: [
      ["Controlled evidence shares", "Not included", "5", "25", "100", "500", "Custom", "A private, read-only link to specific evidence: named recipient, password-protected, expiring, and revocable. Share proof with a customer or auditor without granting account access."],
      ["Maximum share expiry", "—", "30 days", "60 days", "180 days", "365 days", "Custom"],
      ["Report watermark", "Required", "Not required", "Not required", "Not required", "Not required", "Custom"],
      ["Custom report branding", "Not included", "Not included", "Not included", "Included", "Included", "Included", "Your logo, colors, and formatting on exported penetration-test-style reports."],
      ["Workspace appearance controls", "Not included", "Not included", "Not included", "Not included", "Included", "Included"],
      ["Rollout and procurement support", "Self-serve", "Self-serve", "Standard", "Guided", "Priority", "Custom"],
    ] },
  ];
  const faqs = [
    ["Can I use ZeroQuarry for a pentest report or compliance evidence?", "Yes. Coverage and higher plans test your running app, within the hosts and logins you authorize, alongside source and binary review. Export a pentest-style PDF of what was tested, found, fixed, and retested. It is evidence for a customer or auditor to review, not a SOC 2 or other compliance certification. Tell us about any buyer-specific requirements during scoping.", "faq-pentest"],
    ["What is a credit?", "Credits are the unit you spend on testing. A focused pull-request or changed-file review spends 1 credit. A full source, binary, or authorized live assessment spends 5. Validation, decisions, reports, evidence sharing, and rerunning a stage inside the same assessment spend none — so the credit number on a plan is the number you can forecast against."],
    ["What counts as a protected product?", "One customer-facing product or service with a coherent codebase, release boundary, and evidence history. A monorepo can still be one product; unrelated products with separate owners and risk decisions count separately."],
    ["Is this priced per seat?", "No. Each listed price covers the whole account and includes multiple collaborators. Developer includes 3 people and Coverage includes 15, so inviting engineering, product, or leadership does not multiply the subscription bill."],
    ["How does this compare with hiring a pentest firm?", "A pentest firm tests one version of your product over an agreed window and delivers a report. It is valuable, and some buyers require one. ZeroQuarry is a subscription: test every pull request or release, retest a fix the day it merges, and export a report whenever someone asks. You may want both: a human pentest when a buyer requires it, and ZeroQuarry for what ships in between."],
    ["Is model usage included?", "No. Hosted model usage is billed separately from the subscription, based on what your scans use. If you connect your own provider key, the provider bills you directly and ZeroQuarry adds nothing for those calls; your plan and credits stay the same. Private runners need your own keys for every stage."],
    ["Can we add capacity without changing plans?", "Yes. Add protected products or bundles of 25 monthly credits. If that becomes a recurring pattern, moving to the next plan will usually provide better economics and more operating controls."],
      ];
  const body = `<main>
  <section class="pricing-hero">
    <div class="container pricing-hero-grid">
      <div>
        <span class="eyebrow"><span class="tag">PRICING</span><span>One price per account, collaborators included</span></span>
        <h1 class="headline pricing-headline"><span class="block">Security testing</span><span class="block thin">from $40 <em>a month.</em></span></h1>
        <p class="lede">Try ZeroQuarry free for 30 days with no card. After that, plans start at $40 a month for the whole account. Collaborators, validation, reports, and evidence shares are included; you only spend credits on the tests themselves.</p>
        <div class="hero-ctas"><a class="btn btn-primary" href="${signupUrls.general}?source=pricing">Start free trial <span class="arr">-&gt;</span></a><a class="btn btn-ghost" href="#plans">Compare plans</a></div>
      </div>
      <div class="pricing-terminal" aria-label="What a credit buys">
        <div class="console-head"><span class="console-title">What a credit buys</span></div>
        <div class="pricing-terminal-body"><div><span class="ok">1 credit</span> one pull-request or changed-file review</div><div><span class="ok">5 credits</span> one full source, binary, or live assessment</div><div><span class="ok">0 credits</span> validation, decisions, reports, and evidence shares</div><div><span class="muted">Developer plan:</span> 10 credits a month, for example 2 full assessments or 10 pull-request reviews</div></div>
      </div>
    </div>
  </section>

  <section class="pricing-section" id="plans"><div class="container">
    <div class="section-head"><div><div class="tag">Plans</div><h2>Pick the plan that fits <em>what you ship.</em></h2></div></div>
    <input class="billing-choice" type="radio" name="billing-period" id="billing-annual" checked>
    <input class="billing-choice" type="radio" name="billing-period" id="billing-monthly">
    <div class="billing-toggle" role="group" aria-label="Billing period"><label for="billing-annual">Annual <strong>save 20%</strong></label><label for="billing-monthly">Monthly</label></div>
    <div class="pricing-grid pricing-grid-five">
      <article class="price-card"><div class="plan-kicker">Free for open source</div><h2>OSS</h2><p class="plan-audience">For maintainers validating incoming security reports against one qualifying public project.</p><div class="price-row"><span class="price">$0</span><span class="cadence">/ month</span></div><div class="price-note">No card · no fixed expiration</div><a class="btn btn-ghost plan-btn" href="${signupUrls.openSource}?source=pricing">Protect an OSS project</a><ul class="plan-list"><li><span></span>1 public project — GitHub, GitLab, Bitbucket, or Gitea</li><li><span></span><div>5 ${term("credits", "Credits are what you spend on testing: 1 for a pull-request or changed-file review, 5 for a full assessment. Reports, decisions, and sharing spend none.")} each month</div></li><li><span></span>1 maintainer</li><li><span></span>Adversarial validation and retests</li><li><span></span>Report intake, disclosure tracking, and Linear filing</li><li><span></span>Bring your own model key</li></ul></article>
      <article class="price-card"><div class="plan-kicker">Build securely</div><h2>Developer</h2><p class="plan-audience">For a founder or security-minded engineer adding independent review to one private product.</p><div class="price-row"><span class="price annual-price">$40</span><span class="price monthly-price">$50</span><span class="cadence">/ month</span></div><div class="price-note annual-billing-note">$480 billed yearly · save $120</div><div class="price-note monthly-billing-note">Billed monthly · switch anytime</div><a class="btn btn-ghost plan-btn" href="${signupUrls.general}?source=pricing">Start free trial</a><ul class="plan-list"><li><span></span>1 private product</li><li><span></span><div>10 ${term("credits", "Credits are what you spend on testing: 1 for a pull-request or changed-file review, 5 for a full assessment. Reports, decisions, and sharing spend none.")} each month</div></li><li><span></span>3 collaborators</li><li><span></span>Source, scheduled, and PR review, incl. dependencies and IaC</li><li><span></span>Adversarial validation and patch proposals</li><li><span></span>5 controlled evidence shares</li></ul></article>
      <article class="price-card featured"><div class="plan-ribbon">Most popular</div><div class="plan-kicker">Establish coverage</div><h2>Coverage</h2><p class="plan-audience">For a team establishing repeatable testing, remediation, and evidence around one product.</p><div class="price-row"><span class="price annual-price">$160</span><span class="price monthly-price">$200</span><span class="cadence">/ month</span></div><div class="price-note annual-billing-note">$1,920 billed yearly · save $480</div><div class="price-note monthly-billing-note">Billed monthly · switch anytime</div><a class="btn btn-primary plan-btn" href="${signupUrls.general}?source=pricing">Start free trial <span class="arr">-&gt;</span></a><ul class="plan-list"><li><span></span><div>1 ${term("protected product", "One product or service with its own codebase, release boundary, and evidence history. A monorepo can count as one; unrelated products with separate owners count separately.")}</div></li><li><span></span><div>50 ${term("credits", "Credits are what you spend on testing: 1 for a pull-request or changed-file review, 5 for a full assessment. Reports, decisions, and sharing spend none.")} each month</div></li><li><span></span><div>15 collaborators, 3 ${term("concurrent assessments", "How many assessments can run at the same moment, so a full review doesn't wait in line behind a pull-request check.")}</div></li><li><span></span>Source, binary, and authorized live testing</li><li><span></span>Jira and Linear routing, patches, and retests</li><li><span></span><div>25 ${term("controlled evidence shares", "A private, read-only link to specific evidence: named recipient, password-protected, expiring, and revocable. Share proof with a customer or auditor without granting account access.")}</div></li></ul></article>
      <article class="price-card"><div class="plan-kicker">Operate continuously</div><h2>Operations</h2><p class="plan-audience">For teams running recurring review, inbound report triage, and remediation across several products.</p><div class="price-row"><span class="price annual-price">$400</span><span class="price monthly-price">$500</span><span class="cadence">/ month</span></div><div class="price-note annual-billing-note">$4,800 billed yearly · save $1,200</div><div class="price-note monthly-billing-note">Billed monthly · switch anytime</div><a class="btn btn-ghost plan-btn" href="${signupUrls.general}?source=pricing">Start free trial</a><ul class="plan-list"><li><span></span><div>5 ${term("protected products", "One product or service with its own codebase, release boundary, and evidence history. A monorepo can count as one; unrelated products with separate owners count separately.")}</div></li><li><span></span><div>200 ${term("credits", "Credits are what you spend on testing: 1 for a pull-request or changed-file review, 5 for a full assessment. Reports, decisions, and sharing spend none.")} each month</div></li><li><span></span><div>50 collaborators, 8 ${term("concurrent assessments", "How many assessments can run at the same moment, so a full review doesn't wait in line behind a pull-request check.")}</div></li><li><span></span>Inbound report triage and GitHub autofix</li><li><span></span>Jira, Linear, ServiceNow, and custom reports</li><li><span></span><div>100 ${term("controlled evidence shares", "A private, read-only link to specific evidence: named recipient, password-protected, expiring, and revocable. Share proof with a customer or auditor without granting account access.")}</div></li></ul></article>
      <article class="price-card"><div class="plan-kicker">Standardize</div><h2>Portfolio</h2><p class="plan-audience">For security teams running the same process across many products.</p><div class="price-row"><span class="price annual-price">$800</span><span class="price monthly-price">$1,000</span><span class="cadence">/ month</span></div><div class="price-note annual-billing-note">$9,600 billed yearly · save $2,400</div><div class="price-note monthly-billing-note">Billed monthly · switch anytime</div><a class="btn btn-ghost plan-btn" href="${signupUrls.general}?source=pricing">Start free trial</a><ul class="plan-list"><li><span></span><div>15 ${term("protected products", "One product or service with its own codebase, release boundary, and evidence history. A monorepo can count as one; unrelated products with separate owners count separately.")}</div></li><li><span></span><div>600 ${term("credits", "Credits are what you spend on testing: 1 for a pull-request or changed-file review, 5 for a full assessment. Reports, decisions, and sharing spend none.")} each month</div></li><li><span></span><div>150 collaborators, 20 ${term("concurrent assessments", "How many assessments can run at the same moment, so a full review doesn't wait in line behind a pull-request check.")}</div></li><li><span></span>Portfolio-wide triage, autofix, and reporting</li><li><span></span>Workspace appearance and priority rollout</li><li><span></span>500 controlled shares, up to 365 days</li></ul></article>
    </div>
    <div class="enterprise-strip"><div><span class="plan-kicker">Enterprise</span><h3>Need scans to run inside your own network?</h3><p>Enterprise includes customer-controlled ${term("runner pools", "A named set of scan runners inside your own network, on hardware you control. They reach private repositories and internal targets over outbound-only connections; only allowlisted finding metadata leaves.")} for private Git and authorized internal targets, with custom capacity, storage, procurement, assurance, and rollout terms.</p></div><a class="btn btn-ghost" href="/request-scan/">Talk to us about Enterprise</a></div>
    <p class="pricing-footnote">Need a pentest report for a customer or an auditor? <a href="#faq-pentest">Here is how that works.</a></p>
  </div></section>

  <section class="pricing-section compact"><div class="container">
    <div class="section-head"><div><div class="tag">Compare plans</div><h2>Every limit, line by <em>line.</em></h2></div></div>
    <div class="compare-wrap"><table class="compare-table plan-comparison"><thead><tr><th>Capability</th><th>OSS</th><th>Developer</th><th>Coverage</th><th>Operations</th><th>Portfolio</th><th>Enterprise</th></tr></thead><tbody>${comparisonGroups.map(group => `<tr class="compare-group"><th colspan="7">${group.name}</th></tr>${group.rows.map((row) => { const [feature, oss, developer, coverage, operations, portfolio, enterprise] = row; const tip = row[7]; return `<tr><th scope="row">${tip ? term(feature, tip) : feature}</th><td>${oss}</td><td>${developer}</td><td>${coverage}</td><td>${operations}</td><td>${portfolio}</td><td>${enterprise}</td></tr>`; }).join("")}`).join("")}</tbody></table></div>
  </div></section>

  <section class="pricing-section compact"><div class="container">
    <div class="section-head"><div><div class="tag">Add capacity</div><h2>Add products or credits <em>without changing plans.</em></h2></div></div>
    <div class="pricing-addon-grid"><article><span>Product coverage</span><h3>+$80 / month</h3><p>One additional ${term("protected product", "One product or service with its own codebase, release boundary, and evidence history. A monorepo can count as one; unrelated products with separate owners count separately.")} on annual billing; $100 when billed monthly.</p></article><article><span>Assessment capacity</span><h3>+$40 / month</h3><p>Twenty-five additional credits on annual billing; $50 when billed monthly. A focused review spends 1 credit; a full assessment spends 5.</p></article></div>
  </div></section>

  <section class="pricing-section compact"><div class="container">
    <div class="section-head"><div><div class="tag">Pricing FAQ</div><h2>Pricing <em>questions.</em></h2></div></div>
    <div class="faq-list">${faqs.map(([question, answer, id]) => `<details${id ? ` id="${id}"` : ""}><summary>${question}</summary><p>${answer}</p></details>`).join("")}</div>
  </div></section>
  ${renderCta("Start with the product you are shipping now.", "Try one private product for 30 days without a card. Pick a paid plan once you have seen what it finds.", signupUrls.general, "Start 30-day trial")}
  </main>`;
  const schemas = [breadcrumbData([{ name: "ZeroQuarry", href: "/" }, { name: "Pricing", href: "/pricing" }]), faqData(faqs.map(([q, a]) => ({ q, a }))), { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "ZeroQuarry", applicationCategory: "SecurityApplication", operatingSystem: "Web", url: `${siteUrl}/pricing`, offers: [{ "@type": "Offer", name: "OSS", price: "0", priceCurrency: "USD" }, { "@type": "Offer", name: "Developer", price: "480", priceCurrency: "USD", priceSpecification: { "@type": "UnitPriceSpecification", price: "480", priceCurrency: "USD", unitText: "YEAR" } }, { "@type": "Offer", name: "Coverage", price: "1920", priceCurrency: "USD", priceSpecification: { "@type": "UnitPriceSpecification", price: "1920", priceCurrency: "USD", unitText: "YEAR" } }, { "@type": "Offer", name: "Operations", price: "4800", priceCurrency: "USD", priceSpecification: { "@type": "UnitPriceSpecification", price: "4800", priceCurrency: "USD", unitText: "YEAR" } }, { "@type": "Offer", name: "Portfolio", price: "9600", priceCurrency: "USD", priceSpecification: { "@type": "UnitPriceSpecification", price: "9600", priceCurrency: "USD", unitText: "YEAR" } }] }];
  return layout({ title: "AI Security Review Pricing from $40 per Month | ZeroQuarry", description: "Try ZeroQuarry free for 30 days or protect a private product from $40 per month annually. Free accounts are also available for eligible open-source maintainers.", canonical: `${siteUrl}/pricing`, active: "pricing", body, schemas });
}

function requestScanPage() {
  const body = `<main>
  <section class="pricing-hero"><div class="container pricing-hero-grid"><div><span class="eyebrow"><span class="tag">TALK TO US</span><span>A working session on your own product</span></span><h1 class="headline pricing-headline"><span class="block">Tell us what you</span><span class="block thin">need tested.</span><span class="block thin"><em>Shane replies within a business day.</em></span></h1><p class="lede">Your request goes straight to Shane Connelly, ZeroQuarry's founder. You'll get a personal reply confirming what you are allowed to have tested and what you need from it. Then we run ZeroQuarry together on one real piece of work, such as a repository, a release, a researcher's report, or a customer's evidence request, and go through what it finds.</p></div><div class="pricing-terminal" aria-label="What happens after you submit"><div class="console-head"><span class="console-title">What happens after you submit</span></div><div class="pricing-terminal-body"><div><span class="ok">1</span> A reply from Shane within one business day, with any questions</div><div><span class="ok">2</span> Agreement on what may be tested and who owns the decision</div><div><span class="ok">3</span> A session where ZeroQuarry runs on that work and you see the results</div><div><span class="muted">No testing happens until authorization is confirmed.</span></div></div></div></div></section>
  <section class="pricing-section compact"><div class="container"><div class="contact-panel"><div><div class="tag">Your workflow</div><h2>What should ZeroQuarry help you decide?</h2><p>Enough context to choose a useful starting point is better than a long requirements document. We will follow up to confirm authorization and scope before any testing.</p><ul class="contact-points"><li>What decision or handoff is slow, risky, or manual today?</li><li>Which code, artifact, application, or report is safe to use for evaluation?</li><li>Who needs the outcome: engineering, security, leadership, a customer, or an auditor?</li><li>What would you need to see to keep using it?</li></ul></div>
    <form class="enterprise-form" name="request-scan" method="POST" action="/request-scan/thanks/" data-netlify="true" netlify-honeypot="bot-field"><input type="hidden" name="form-name" value="request-scan"><input type="hidden" name="ref" value=""><input type="hidden" name="utm_source" value=""><input type="hidden" name="utm_medium" value=""><input type="hidden" name="utm_campaign" value=""><input type="hidden" name="utm_content" value=""><input type="hidden" name="utm_term" value=""><p class="hidden-field"><label>Do not fill this out: <input name="bot-field"></label></p><label>Work email<input type="email" name="email" autocomplete="email" required></label><label>Company<input type="text" name="company" autocomplete="organization" required></label><label>Product, repo, or company URL<input type="text" name="target" autocomplete="url" required></label><label>Security moment<select name="security-moment" required><option value="baseline">Establish a product-security baseline</option><option value="pr-review">Review risky pull requests</option><option value="release">Review a release</option><option value="inbound-report">Handle an inbound vulnerability report</option><option value="customer-evidence">Answer a customer or auditor</option><option value="disclosure">Coordinate vulnerability disclosure</option><option value="other">Something else</option></select></label><label class="full">What is happening today, and what outcome do you need?<textarea name="message" rows="6" required></textarea></label><button class="btn btn-primary" type="submit">Request a working session <span class="arr">-&gt;</span></button></form>
  </div></div></section></main>`;
  const schemas = [breadcrumbData([{ name: "ZeroQuarry", href: "/" }, { name: "Working session", href: "/request-scan/" }])];
  return layout({ title: "Evaluate ZeroQuarry on Your Product-Security Workflow", description: "Send ZeroQuarry's founder a few details and get a working session on your own repository, release, app, or vulnerability report. Reply within one business day.", canonical: `${siteUrl}/request-scan/`, active: "", body, schemas });
}

function redirectPage(destination) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="robots" content="noindex"><link rel="canonical" href="${siteUrl}${destination}"><meta http-equiv="refresh" content="0; url=${destination}"><title>Moved | ZeroQuarry</title></head><body><p>This page moved to <a href="${destination}">${destination}</a>.</p></body></html>`;
}

function write(relativePath, content) {
  const output = path.join(root, relativePath);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, content);
  console.log(`Wrote ${relativePath}`);
}

write("index.html", homePage());
write("platform.html", platformHub());
write("pricing.html", pricingPage());
write("request-scan/index.html", requestScanPage());
write("partners/index.html", securityPartnerPage());
write("partners/thanks/index.html", securityPartnerThanksPage());
write("open-source/index.html", openSourcePage());
write("use-cases/index.html", useCasesHub());
for (const page of platformPages) write(`platform/${page.slug}/index.html`, renderDetail(page, "platform"));
for (const page of useCasePages) write(`use-cases/${page.slug}/index.html`, renderDetail(page, "use-cases"));
write("features.html", redirectPage("/platform"));
write("continuous-testing.html", redirectPage("/platform/continuous-security/"));
write("evidence-reports.html", redirectPage("/platform/evidence-reporting/"));
