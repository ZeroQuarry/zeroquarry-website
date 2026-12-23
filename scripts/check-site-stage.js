#!/usr/bin/env node
/* The staged site (scripts/site-files.js) is what both deployments publish.
 *
 * It is an allowlist, so the failure modes are a page left out (the Sites
 * package once dropped /connect/ and /partners/) and a private file let in
 * (publishing the repo root served draft markdown and the build scripts).
 * This stages into a scratch directory and checks both directions:
 *
 *   - every URL in sitemap.xml resolves to a staged file
 *   - every local href/src in a staged HTML page resolves to a staged file
 *   - nothing from the private side of the repository is staged
 *
 * Run: node scripts/check-site-stage.js
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { stage, REDIRECT } = require("./site-files");
const { assetVersion } = require("./site-shell");

let failures = 0;
function fail(message) {
  failures += 1;
  console.log(`  FAIL ${message}`);
}

const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "zq-site-stage-"));
stage(outDir);

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}
const staged = walk(outDir).map((file) => path.relative(outDir, file).split(path.sep).join("/"));
const stagedSet = new Set(staged);

// How a static host answers a path: exact file, directory index, or the
// extensionless form of an .html file (Netlify pretty URLs; sites-worker.js).
function resolves(urlPath) {
  const clean = decodeURIComponent(urlPath).replace(/^\/+/, "");
  if (clean === "") return stagedSet.has("index.html");
  if (clean.endsWith("/")) return stagedSet.has(`${clean}index.html`);
  return stagedSet.has(clean) || stagedSet.has(`${clean}.html`) || stagedSet.has(`${clean}/index.html`);
}

// 1. Sitemap URLs.
const sitemap = fs.readFileSync(path.join(outDir, "sitemap.xml"), "utf8");
const sitemapUrls = [...sitemap.matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
for (const url of sitemapUrls) {
  if (!resolves(url)) fail(`sitemap URL ${url} is not in the stage — add it to scripts/site-files.js`);
}

// 2. Local links and assets referenced from staged pages.
const ATTR = /\s(?:href|src)=["']([^"']+)["']/gi;
let checkedRefs = 0;
for (const file of staged.filter((f) => f.endsWith(".html"))) {
  const html = fs.readFileSync(path.join(outDir, file), "utf8")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (s) => (/\ssrc=/.test(s.slice(0, s.indexOf(">"))) ? s.slice(0, s.indexOf(">") + 1) : ""))
    .replace(/<pre\b[\s\S]*?<\/pre>/gi, "")
    .replace(/<code\b[\s\S]*?<\/code>/gi, "");
  for (const [, raw] of html.matchAll(ATTR)) {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\{|\$)/i.test(raw)) continue; // external, scheme, fragment, template
    const target = raw.split("#")[0].split("?")[0];
    if (!target) continue;
    const base = `/${path.posix.dirname(file)}/`;
    const absolute = target.startsWith("/") ? target : path.posix.join(base, target);
    checkedRefs += 1;
    if (!resolves(absolute)) fail(`${file} references ${raw}, which is not in the stage`);
  }
}

// 3. Shared assets carry the current cache-busting version. Bumping
// assetVersion only busts a cache for references that actually use it;
// index.css was once left bare on 30 pages while research pages versioned it.
const VERSIONED = /\s(?:href|src)=["']([^"']*\/?(?:index\.css|marketing\.css|index\.js)(?:\?[^"']*)?)["']/gi;
for (const file of staged.filter((f) => f.endsWith(".html"))) {
  const html = fs.readFileSync(path.join(outDir, file), "utf8");
  for (const [, ref] of html.matchAll(VERSIONED)) {
    if (/^(?:[a-z]+:)?\/\//i.test(ref)) continue;
    if (!ref.endsWith(`?v=${assetVersion}`)) fail(`${file} loads ${ref} without ?v=${assetVersion}`);
  }
}

// 4. llms.txt, the hand-maintained agent link list, matches the published
// posts: every staged research post is listed, and every zeroquarry.com link
// it carries is staged (an unpublished post must be removed by hand).
const llms = fs.readFileSync(path.join(outDir, "llms.txt"), "utf8");
const llmsPaths = [...llms.matchAll(/\(https:\/\/zeroquarry\.com(\/[^)\s]*)\)/g)].map((m) => m[1]);
for (const url of llmsPaths) {
  if (!resolves(url)) fail(`llms.txt links ${url}, which is not in the stage`);
}
for (const file of staged.filter((f) => /^research\/[^/]+\/index\.html$/.test(f))) {
  if (REDIRECT.test(fs.readFileSync(path.join(outDir, file), "utf8"))) continue; // a moved post's stub
  const url = `/${file.replace(/index\.html$/, "")}`;
  if (!llmsPaths.includes(url)) fail(`published post ${url} is missing from llms.txt`);
}

// 5. FAQPage structured data matches the FAQ a visitor can see. Google
// requires the marked-up questions to be visible; /partners/ once shipped
// FAQ schema with no FAQ on the page, and pricing a FAQ with no schema.
const decode = (t) => t.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
for (const file of staged.filter((f) => f.endsWith(".html"))) {
  const html = fs.readFileSync(path.join(outDir, file), "utf8");
  const visible = [...html.matchAll(/<div class="faq-list">([\s\S]*?)<\/div>/g)]
    .flatMap((m) => [...m[1].matchAll(/<summary>([\s\S]*?)<\/summary>/g)].map((x) => decode(x[1])));
  const marked = [];
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let data;
    try { data = JSON.parse(json); } catch (_) { fail(`${file} has unparseable JSON-LD`); continue; }
    for (const node of [].concat(data)) {
      if (node && node["@type"] === "FAQPage") marked.push(...node.mainEntity.map((q) => decode(String(q.name))));
    }
  }
  if (visible.length && !marked.length) fail(`${file} shows an FAQ but has no FAQPage schema`);
  if (marked.length && !visible.length) fail(`${file} has FAQPage schema but no visible FAQ`);
  for (const q of marked) if (visible.length && !visible.includes(q)) fail(`${file} marks up "${q}", which is not a visible FAQ question`);
}

// 6. The private side of the repository.
const FORBIDDEN = [
  [/^content\//, "research markdown sources (drafts included)"],
  [/^scripts\//, "build scripts"],
  [/^(?:package(?:-lock)?\.json|netlify\.toml|\.env(?:\..*)?|\.gitignore)$/, "repository configuration"],
  [/^\.(?:git|openai|agents|codex)\//, "tooling directories"],
  [/^node_modules\//, "dependencies"],
  [/^dist\//, "build output"],
  [/\.md(?:\.await)?$/, "markdown other than AGENTS.md"],
];
for (const file of staged) {
  if (file === "AGENTS.md") continue;
  for (const [pattern, label] of FORBIDDEN) {
    if (pattern.test(file)) fail(`${file} is staged (${label} must never be published)`);
  }
}

fs.rmSync(outDir, { recursive: true, force: true });
console.log(`  checked ${sitemapUrls.length} sitemap URLs and ${checkedRefs} local references across ${staged.length} staged files`);
if (failures) {
  console.error(`${failures} site stage check(s) failed`);
  process.exit(1);
}
console.log("site stage checks passed");
