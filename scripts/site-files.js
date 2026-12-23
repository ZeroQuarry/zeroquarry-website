// The files that make up the public site, and the one place that says so.
//
// Both deploy targets publish a staged copy built from this list rather than
// the repository root: Netlify (scripts/stage-site.js -> dist/site, see
// netlify.toml) and the Sites package (scripts/build-sites-dist.js ->
// dist/client). Publishing the root served every tracked file, including the
// raw markdown of research posts still marked `draft: true`, the build
// scripts, and package.json.
//
// It is an allowlist on purpose: a new private file stays private by default.
// The cost is that a new page or root asset must be added here, and
// scripts/check-site-stage.js fails the validate step when a page in the
// sitemap, or any local link or asset a staged page references, is missing
// from the stage.
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");

const rootFiles = [
  "404.html",
  "AGENTS.md",
  "about.html",
  "connect.js",
  // Redirect stubs. Netlify answers these paths with the forced 301s in
  // netlify.toml before the files are reached; the Sites deployment has no
  // redirect rules, so there the stubs do the redirecting. Keep the
  // destinations in scripts/build-marketing.js and netlify.toml in step.
  "continuous-testing.html",
  "evidence-reports.html",
  "features.html",
  "cookie-consent.css",
  "cookie-consent.js",
  "index.css",
  "index.html",
  "index.js",
  "llms.txt",
  "marketing.css",
  "platform.html",
  "pricing.html",
  "privacy.html",
  "robots.txt",
  "sitemap.xml",
  "styles.css",
  "terms.html",
];

const directories = [
  ".well-known",
  "assets",
  "connect",
  "open-source",
  "partners",
  "platform",
  "request-scan",
  "research",
  "use-cases",
];

const NOINDEX = /<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i;

// Unpublished research previews live as untracked, noindex directories under
// research/ (see AGENTS.md). They must never reach a deploy, whichever
// checkout it is built from.
const REDIRECT = /<meta\s+http-equiv=["']refresh["']/i;

function isUnpublishedResearchPreview(source) {
  const relative = path.relative(path.join(root, "research"), source);
  if (relative.startsWith("..") || relative === "" || relative.includes(path.sep)) return false;
  const index = path.join(source, "index.html");
  if (!fs.existsSync(index)) return false;
  const html = fs.readFileSync(index, "utf8");
  return NOINDEX.test(html) && !REDIRECT.test(html);
}

function stage(outDir) {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  for (const file of rootFiles) fs.copyFileSync(path.join(root, file), path.join(outDir, file));
  for (const directory of directories) {
    fs.cpSync(path.join(root, directory), path.join(outDir, directory), {
      recursive: true,
      filter: (source) => path.basename(source) !== ".DS_Store" && !isUnpublishedResearchPreview(source),
    });
  }
  return { files: rootFiles.length, directories: directories.length };
}

module.exports = { root, rootFiles, directories, stage, NOINDEX, REDIRECT };
