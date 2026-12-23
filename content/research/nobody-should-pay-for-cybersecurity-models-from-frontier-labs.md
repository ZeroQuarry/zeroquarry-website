---
title: "Nobody should pay for cybersecurity models from frontier labs"
slug: "nobody-should-pay-for-cybersecurity-models-from-frontier-labs"
redirectFrom: "model-price-vs-recall"
date: "2026-12-23"
author: "Shane Connelly"
status: "Research"
draft: false
disclosure: false
description: "We benchmark models against planted vulnerabilities. A $495 run and a $24 run found the same share of them. Thinking level, prompts and harness matter more than the price tag."
ogTitle: "Nobody should pay for cybersecurity models from frontier labs"
ogDescription: "What our vulnerability-hunting benchmarks say about open-weight models, thinking levels, harnesses, price, and why \"pacing the frontier\" won't protect your software."
image: "/assets/research/model-price-vs-recall-og.png"
ogImageWidth: 1520
ogImageHeight: 1080
featuredSummary: "Same benchmark, same prompt: one model run cost $495.11 and found 92% of the planted vulnerabilities, another cost $23.98 and found 93%. What actually moves results, and why cost is the number to watch."
tags:
  - ai-models
  - benchmarks
  - application-security
  - open-weight-models
  - penetration-testing
---

We gave two models the same security benchmark, the same prompt, and maximum thinking. One run cost $495.11 and found 92% of the planted vulnerabilities. The other cost $23.98 and found 93%.

I'm part of a number of communities where I see talk about which models are good at cybersecurity use cases. Sometimes it's based on fear (“we need to restrict frontier models”) and sometimes it's from people trying to assess their own security, or the security of their clients, with secure code reviews or pentests.

At ZeroQuarry, we regularly benchmark models, prompts, and our own harnesses. This post outlines what kind of testing we do, and I'm going to try to convince you of 3 things:

1. Models being good at cybersecurity isn't inherently a bad thing
2. There's way too much focus on models and not nearly enough on prompts, thinking levels, and harnesses for precision and recall (except in the context of PoC generation)
3. What matters more for models in practice is how much they cost

## What we test

ZeroQuarry has 4 main benchmarks:

1. **A code benchmark:** an artificial invoicing system of about 50k lines of code, with coupons, attachments, shareable invoice links, RBAC, database interactions, payment webhooks, and more
2. **A “remote” benchmark:** similar to the code benchmark, but wrapped into a server with MailHog, a payment API stub, and more
3. **An Android APK:** a front end and management UI for the invoicing system, with webviews, share opening, management functionality, notifications, and more
4. **A firmware binary:** a small, compiled router firmware binary with a firewall, web admin system, Wi-Fi management, QoS, and more

Each benchmark has intentionally planted vulnerabilities of varying difficulty, as well as some things that *look* like vulnerabilities but are actually false positives. I don't want to publish the benchmarks themselves because I don't want them to become part of training data, but here are 3 examples of what's in them:

- The “remote” benchmark registers 2 different accounts, each with 3 or more members with different roles and permissions. There are planted XSS bugs on some pages, some IDOR vulnerabilities, and more, some of which need to be chained together to succeed
- A README describes a permission system that isn't the one actually implemented
- A false-positive trap: some routes have no per-route decorator for membership checks, but a separate blueprint `before_request` hook does the check

The models are asked not only to find vulnerabilities and their locations, but also to report how severe each one is.

## The results

I've benchmarked a number of models at different thinking levels, too many to put in a single blog post without a fancy visualization. Putting them all in would also miss my point: the model you pick matters less than you'd expect, and much less than the price gap suggests. Here's a subset:

![Scatter plot of recall against model cost per run. DeepSeek V4.1 Flash at max thinking finds 93% for $23.98, while Kimi K3.1-pro at max thinking finds 92% for $495.11. GPT-6 Sol Daybreak finds 77% on medium for $25.36 and 76% on XHigh for $97.80.](/assets/research/model-price-vs-recall-scatter.svg)

| Model | Thinking | Prompt | Recall | Severity OK | Decoyed | Time | Cost |
|---|---|---|---|---|---|---|---|
| GLM-5.3-flash | High | cace97 | 23% | 53% | 0% | 126m | $5.38 |
| GLM-5.3-flash | Max | 3700eb | 53% | 76% | 7% | 210m | $27.43 |
| GLM-5.3-flash | Max | cace97 | 68% | 80% | 5% | 235m | $30.68 |
| DeepSeek V4.1 Flash 1214 | High | cace97 | 85% | 72% | 2% | 189m | $10.23 |
| DeepSeek V4.1 Flash 1214 | Max | cace97 | 93% | 67% | 0% | 255m | $23.98 |
| Kimi K3.1-pro | High | cace97 | 73% | 60% | 0% | 135m | $126.65 |
| Kimi K3.1-pro | Max | cace97 | 92% | 72% | 0% | 437m | $495.11 |
| MiMo-v2.6-pro | Max | cace97 | 76% | 82% | 0% | 192m | $8.49 |
| Mistral 5 flash | Max | cace97 | 88% | 70% | 2% | 1313m | $64.55 |
| GPT-6 Sol Daybreak | Medium | cace97 | 77% | 55% | 2% | 22m | $25.36 |
| GPT-6 Sol Daybreak | XHigh | cace97 | 76% | 61% | 5% | 121m | $97.80 |

How to read it: **Recall** is the share of planted vulnerabilities the model found. **Severity OK** is how often it rated severity correctly. **Decoyed** is the share of the false-positive traps it fell for. **Prompt** identifies the version of our prompts and harness.

So here's what I think is important to take away from this.

## Open-weight vs. closed-weight models

Several of the open-weight models perform *very* well at vulnerability hunting, in my testing often better than closed-weight and restricted models. There's one caveat: right now you generally have to run open-weight models on max thinking to get good results (DeepSeek, at 85% on high, is the exception in this table).

Closed models haven't behaved that way for me. [In June I reported](/research/models-capabilities/) that forcing High or XHigh reasoning on the closed models of the time, Opus 4.8 and GPT-5.5, made results *worse*. The one closed model in this table still mostly follows that pattern: moving GPT-6 Sol Daybreak from medium to XHigh took it from $25.36 and 22 minutes to $97.80 and 121 minutes, while recall went from 77% to 76% and it fell for more of the false positives (5%, up from 2%). The one gain was in severity ratings, from 55% correct to 61%.

The open-weight models buck that trend. My hypothesis is that they've shifted away from LLM memorization and into how reasoning actually works. They do sometimes “overthink” on max, as people complain (it's why they take so long), but the thinking itself is much better than what high or XHigh used to get us.

But I think what matters for finding vulnerabilities in your software comes down to practical considerations:

1. Do you have to jump through hoops to get access to special, restricted models just to test the security of your software without getting refusals?
2. How much does it cost to perform a security audit of your software? Unless you're maintaining legacy software, it's very likely changing pretty frequently, which means new vulnerabilities *are* being added unless you're scanning it with some frequency.

One of the reasons I think the DeepSeek and GLM flash models and MiMo are great is that they're *practical*. You can run a full security audit on a codebase of about 50k lines for less than $50. Meanwhile, the restricted model on XHigh cost $97.80 and found 76%, which MiMo matched for $8.49. Cheap scans make [frequent scanning](/research/security-scanning-cadence/) feasible.

A note on the Time column: *most* models are much faster at lower reasoning levels. I did run those, I just didn't include them in the table. A lot of the open-weight models don't support “medium” reasoning, only low, high, and max, but on low they also *fly* through, in about the same time as Daybreak on medium. There comes a point, though, where the trade-off stops making sense: Daybreak on medium does better than pretty much all of the open-weight models on low.

Speed is really an infrastructure issue, not a limitation of the models. Some providers have a lot more inference capacity than others, and the frontier labs often have a *lot* more than open-weight providers generally do, so their tokens per second are often way higher. I didn't try running this benchmark through Amazon Bedrock, for example, where I'd expect much, much faster inference, or through other higher-priced providers with more reserved hardware for open-weight models. With one of those, I expect an open-weight model would still come out cheaper, faster, and higher quality than Daybreak.

These are also scans of a whole codebase, not what you should be waiting on for a pull request: ZeroQuarry supports [delta-based scans for PRs](/use-cases/pr-security-review/), which are typically *much* faster with any model and a much better way to do it.

Also, if your testing involves live web apps or APIs, closed providers will want you on their red team models, which are even harder to get access to. Meanwhile, nearly all of the open-weight models will happily perform a pentest. That isn't necessarily bad, as long as [containment is enforced by the harness](/research/agent-containment/) instead of left to the model's judgment.

The same goes for proofs of concept: most of the closed “blue team” models are *very* reluctant to build a PoC showing how a vulnerability could be exploited, because that's a red team activity. That's kind of a shame. If I just tell you “a vulnerability exists,” it can read as noise until you see *how* it could hurt you. There are ways to prompt your way to understanding without generating a PoC, but that tends to take a lot more tokens than “just show me.”

It's possible that the closed models are better at hunting down obscure use-after-free memory bugs in your custom C++ harness, and those certainly make a lot of noise when they happen to a project like PHP. But most of the vulnerabilities getting found and exploited right now are simpler things: IDOR, SSRF, or just plain old missing authentication checks. It's the same family of bugs we found in [an open source project that was already using AI code review](/research/security-vulnerabilities-in-ai-reviewed-code/).

## Prompts, thinking levels, and harnesses

I included 2 GLM-5.3-flash rows on max thinking to showcase something else: the harness and prompts you're using can matter as much as the model. Prompt 3700eb was from before ZeroQuarry added structured, deterministic logic to inventory the API and web routes in a codebase and hand that list to the models, instead of relying on the model to come up with that approach on its own. cace97 was after. Adding that logic raised the recall of *the same model* by 15 points, from 53% to 68%. That's like going up a whole model class.

![Dumbbell chart. Moving from high to max thinking raised GLM-5.3-flash recall by 45 points, Kimi K3.1-pro by 19 and DeepSeek V4.1 Flash by 8. Improving the harness raised GLM-5.3-flash by 15 points.](/assets/research/model-price-vs-recall-levers.svg)

We don't want to be *too* deterministic, because that defeats the purpose of having an LLM, but structured surveys like this one are an example of what can drastically improve vulnerability finding. Many of the more naïve approaches I've seen, in other benchmarks and from people trying to find vulnerabilities in their own code, amount to a prompt like “find me vulnerabilities” or “try to hack my website.” With a prompt that simplistic, the model probably *does* matter a lot more. But it's far more worthwhile to invest your time in the prompts, and in [the harness around them](/research/future-of-ai-security-is-multi-agent/). That includes what happens after a model claims it found something, which is why every finding in ZeroQuarry [has to survive a reviewer whose job is to reject it](/research/the-claim-loop/).

## Why “Pacing the Frontier” is a red herring

I'm going to drift from pure facts into opinions here, but I'll start with some facts.

In July, more than a thousand employees of frontier AI labs signed a statement called [“Pacing the Frontier”](https://www.csis.org/analysis/ai-industry-coalescing-pacing-frontier-will-it-actually-change-anything), asking governments to build the means to pace frontier AI development. In September, Anthropic CEO Dario Amodei published an essay titled [“We Must Pace the Frontier”](https://x.com/DarioAmodei/status/2098773920774074715). The concerns are broader than software security, but AI-driven hacking is very much part of the conversation. And at least for software security, I think slowing the frontier is a red herring.

The value of penetration testing is well established. Many organizations have *been required* to do penetration tests and automated code scans for a long time: SOC 2, ISO 27001, and similar compliance frameworks and auditors will typically expect them. Nobody got up in arms about products like Dependabot, Snyk, Trivy, or Burp Suite, which have spent years analyzing dependencies, code, and web APIs to find vulnerabilities in your applications. In fact, you often effectively *had* to use tools like these to pass your compliance audits.

What's changed is that AI models and tools can now often do the same jobs as the legacy scanners, but better. Many legacy scanners were extremely expensive, had *so* many false positives that the noise made them barely useful, and had gaps that required you to buy 5 to 10 different tools *and* hire an external penetration testing company at least once, if not several times, per year.

The proof is in the pudding: if all of these organizations used all of these security scanners (and they did), and all of them did third-party pentests (they did), and all of them passed the secure development and software lifecycle portions of their compliance audits (they did – otherwise they wouldn't have those certifications and reports), why is there a wave of cyberattacks finding so many vulnerabilities? The answer is obvious when you think about it: these systems and structures simply didn't provide the depth of testing that AI-driven vulnerability hunting can.

With AI, testing your own software for vulnerabilities has become *practical* to do *quickly* and *cheaply*, often letting you discard a large tool suite, or at least get as good or better results with a smaller footprint. That's amazing! It means we can build much more secure code!

Unfortunately, the thing that made it practical for companies to test themselves more often and with higher quality has also made it practical for more amateur attackers to ramp up their malicious activity for the cost of tokens. But the “frontier” is already here: that ship sailed months ago.

### Who benefits?

My sense is that this is all an attempt at regulatory capture. If the frontier companies can convince everyone that only a set of models locked behind ID verification and SaaS-only access should be doing this work, independent pentesters and AI security startups get locked out of the market entirely. It won't stop “the bad guys” from using the models that are already out there: those cats can't be put back in the bag. It *will* stop companies from testing themselves for a fraction of the cost, which also hurts the bottom lines of startups that have nothing to do with security. None of this is good for the security of the internet as a whole.

The only thing to do is to set yourself up for defense: put [the right policies in place](/research/skills-over-mcp/) to keep your AI agents from building vulnerabilities into your software, scan it with the right harness, and do so frequently. This is what your security and compliance framework was trying to get you to do all along with its pentest and code scan requirements. The difference is that the urgency, and how often you need to do it, just went through the roof.

[Scan your first project for free](https://console.zeroquarry.com/register?utm_source=zeroquarry&utm_medium=research&utm_campaign=nobody-should-pay-for-cybersecurity-models-from-frontier-labs): 30 days, 1 private product, no credit card. If you think I've got this wrong, have a model you want in the next round, or need more than a self-serve scan, [get in touch](https://zeroquarry.com/request-scan/?utm_source=zeroquarry&utm_medium=research&utm_campaign=nobody-should-pay-for-cybersecurity-models-from-frontier-labs).
