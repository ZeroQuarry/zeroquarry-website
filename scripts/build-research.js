const fs = require('fs');
const path = require('path');
const { assetVersion, siteFooter, siteNav, themeInitScript } = require('./site-shell');

const root = path.resolve(__dirname, '..');
const contentDir = path.join(root, 'content', 'research');
const outputDir = path.join(root, 'research');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/`/g, '&#96;');
}

function renderLinks(html) {
  let rendered = '';
  let cursor = 0;

  while (cursor < html.length) {
    const labelStart = html.indexOf('[', cursor);
    if (labelStart === -1) {
      rendered += html.slice(cursor);
      break;
    }

    const labelEnd = html.indexOf('](', labelStart + 1);
    if (labelEnd === -1) {
      rendered += html.slice(cursor);
      break;
    }

    let hrefEnd = labelEnd + 2;
    let depth = 0;
    for (; hrefEnd < html.length; hrefEnd += 1) {
      if (html[hrefEnd] === '(') depth += 1;
      if (html[hrefEnd] === ')') {
        if (depth === 0) break;
        depth -= 1;
      }
    }

    if (hrefEnd === html.length) {
      rendered += html.slice(cursor, labelStart + 1);
      cursor = labelStart + 1;
      continue;
    }

    const label = html.slice(labelStart + 1, labelEnd);
    const href = html.slice(labelEnd + 2, hrefEnd).trim();
    rendered += html.slice(cursor, labelStart);
    rendered += href ? `<a href="${href.replace(/`/g, '&#96;')}">${label}</a>` : html.slice(labelStart, hrefEnd + 1);
    cursor = hrefEnd + 1;
  }

  return rendered;
}

function parseFrontmatter(raw) {
  if (!raw.startsWith('---\n')) {
    throw new Error('Research posts must start with YAML-style frontmatter.');
  }
  const end = raw.indexOf('\n---\n', 4);
  if (end === -1) {
    throw new Error('Could not find closing frontmatter marker.');
  }

  const frontmatter = raw.slice(4, end);
  const body = raw.slice(end + 5).trim();
  const data = {};
  let currentKey = null;

  for (const line of frontmatter.split('\n')) {
    if (!line.trim()) continue;
    const listMatch = line.match(/^\s+-\s+(.+)$/);
    if (listMatch && currentKey) {
      if (!Array.isArray(data[currentKey])) data[currentKey] = [];
      data[currentKey].push(unquote(listMatch[1].trim()));
      continue;
    }

    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) continue;
    currentKey = match[1];
    const value = match[2].trim();
    data[currentKey] = value === '' ? [] : unquote(value);
  }

  return { data, body };
}

function unquote(value) {
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1);
  }
  if (value === 'true') return true;
  if (value === 'false') return false;
  return value;
}

function formatDate(value) {
  if (!value) return '';
  const parts = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const date = parts
    ? new Date(Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])))
    : new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

function renderInline(text) {
  let html = escapeHtml(text);
  const tokens = [];
  html = html.replace(/`([^`]+)`/g, (_, code) => {
    const token = `@@TOKEN${tokens.length}@@`;
    tokens.push(`<code>${code}</code>`);
    return token;
  });
  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_match, alt, src) =>
    `<img src="${src.trim()}" alt="${alt}" loading="lazy" decoding="async" />`);
  html = renderLinks(html);
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  html = html.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
  html = html.replace(/(^|[^\w])_([^_]+)_([^\w]|$)/g, '$1<em>$2</em>$3');
  tokens.forEach((tokenHtml, index) => {
    html = html.replace(`@@TOKEN${index}@@`, tokenHtml);
  });
  return html;
}

function flushParagraph(paragraph, html) {
  if (!paragraph.length) return;
  html.push(`<p>${renderInline(paragraph.join(' '))}</p>`);
  paragraph.length = 0;
}

function splitTableRow(line) {
  return line
    .replace(/^\s*\|/, '')
    .replace(/\|\s*$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isTableSeparator(line) {
  const cells = splitTableRow(line);
  return cells.length > 0 && cells.every((cell) => /^:?-{2,}:?$/.test(cell));
}

function renderTable(rows) {
  const header = splitTableRow(rows[0]);
  const body = rows.slice(1).map(splitTableRow);
  const head = header.map((cell) => `<th>${renderInline(cell)}</th>`).join('');
  const bodyRows = body
    .map((cells) => `<tr>${cells.map((cell) => `<td>${renderInline(cell)}</td>`).join('')}</tr>`)
    .join('\n');
  return `<div class="article-table-wrap"><table class="article-table"><thead><tr>${head}</tr></thead><tbody>\n${bodyRows}\n</tbody></table></div>`;
}

function renderMarkdown(markdown) {
  const lines = markdown.split('\n');
  const html = [];
  const headings = [];
  const paragraph = [];
  let list = null;
  let blockquote = [];
  let code = null;
  let table = null;

  function closeList() {
    if (!list) return;
    html.push(`<${list.type}>`);
    list.items.forEach((item) => html.push(`<li>${renderInline(item.join(' '))}</li>`));
    html.push(`</${list.type}>`);
    list = null;
  }

  function closeBlockquote() {
    if (!blockquote.length) return;
    html.push(`<blockquote>${renderInline(blockquote.join(' '))}</blockquote>`);
    blockquote = [];
  }

  function closeTable() {
    if (!table) return;
    html.push(renderTable(table.rows));
    table = null;
  }

  for (const line of lines) {
    const fence = line.match(/^```(.*)$/);
    if (fence) {
      flushParagraph(paragraph, html);
      closeList();
      closeBlockquote();
      closeTable();
      if (code) {
        html.push(`<pre><code class="language-${escapeAttr(code.lang)}">${escapeHtml(code.lines.join('\n'))}</code></pre>`);
        code = null;
      } else {
        code = { lang: fence[1].trim() || 'text', lines: [] };
      }
      continue;
    }

    if (code) {
      code.lines.push(line);
      continue;
    }

    if (!line.trim()) {
      flushParagraph(paragraph, html);
      closeList();
      closeBlockquote();
      closeTable();
      continue;
    }

    const isPipeRow = /^\s*\|/.test(line);
    if (isPipeRow) {
      flushParagraph(paragraph, html);
      closeList();
      closeBlockquote();
      if (table && isTableSeparator(line)) {
        table.separator = line;
        continue;
      }
      if (table && table.separator) {
        table.rows.push(line);
        continue;
      }
      closeTable();
      table = { rows: [line], separator: null };
      continue;
    }
    closeTable();

    const heading = line.match(/^(#{2,3})\s+(.+)$/);
    if (heading) {
      flushParagraph(paragraph, html);
      closeList();
      closeBlockquote();
      const level = heading[1].length;
      const text = heading[2].trim();
      const id = slugify(text);
      if (level === 2) headings.push({ id, text });
      html.push(`<h${level} id="${id}">${renderInline(text)}</h${level}>`);
      continue;
    }

    const quote = line.match(/^>\s*(.*)$/);
    if (quote) {
      flushParagraph(paragraph, html);
      closeList();
      blockquote.push(quote[1]);
      continue;
    }

    const unordered = line.match(/^-\s+(.+)$/);
    const ordered = line.match(/^\d+\.\s+(.+)$/);
    if (unordered || ordered) {
      flushParagraph(paragraph, html);
      closeBlockquote();
      const type = unordered ? 'ul' : 'ol';
      if (list && list.type !== type) closeList();
      if (!list) {
        list = { type, items: [] };
      }
      list.items.push([(unordered || ordered)[1]]);
      continue;
    }

    if (list) {
      list.items[list.items.length - 1].push(line.trim());
      continue;
    }

    paragraph.push(line.trim());
  }

  closeTable();

  flushParagraph(paragraph, html);
  closeList();
  closeBlockquote();
  if (code) {
    html.push(`<pre><code class="language-${escapeAttr(code.lang)}">${escapeHtml(code.lines.join('\n'))}</code></pre>`);
  }

  return { html: html.join('\n'), headings };
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function layout({ title, description, canonical, ogTitle, ogDescription, ogImageWidth = 1200, ogImageHeight = 630, relativePrefix, body, active = 'Research' }) {
  const socialImage = arguments[0].image;
  const imageUrl = socialImage
    ? socialImage.startsWith('http')
      ? socialImage
      : `https://zeroquarry.com${socialImage}`
    : '';
  const imageMeta = imageUrl
    ? `<meta property="og:image" content="${escapeAttr(imageUrl)}" />
<meta property="og:image:width" content="${escapeAttr(String(ogImageWidth))}" />
<meta property="og:image:height" content="${escapeAttr(String(ogImageHeight))}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="${escapeAttr(imageUrl)}" />`
    : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeAttr(description)}" />
<link rel="canonical" href="${escapeAttr(canonical)}" />
<meta property="og:title" content="${escapeAttr(ogTitle || title)}" />
<meta property="og:description" content="${escapeAttr(ogDescription || description)}" />
<meta property="og:type" content="${active === 'Research' ? 'article' : 'website'}" />
<meta property="og:url" content="${escapeAttr(canonical)}" />
${imageMeta}
<link rel="icon" type="image/png" href="${relativePrefix}assets/favicon.png" />
${themeInitScript}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${relativePrefix}index.css?v=${assetVersion}" />
<link rel="stylesheet" href="${relativePrefix}marketing.css?v=${assetVersion}" />
<link rel="stylesheet" href="${relativePrefix}cookie-consent.css" />
<script src="${relativePrefix}cookie-consent.js" data-analytics-id="G-ZRT44MWJT1" data-oai-pixel-id="WqjLdm3BmjRHhvcd6Nnh1E" defer></script>
<script src="${relativePrefix}index.js?v=${assetVersion}" defer></script>
</head>
<body>

<div class="bg-flair" aria-hidden="true">
  <div class="bg-grid"></div>
  <div class="bg-glow-red"></div>
</div>

${siteNav(active === 'Research' || active === 'Research Index' ? 'research' : '')}

${body}

${siteFooter()}

<script>
(function () {
  var overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', 'Enlarged diagram');
  overlay.innerHTML = '<button class="lightbox-close" type="button">Close</button>' +
    '<div class="lightbox-stage"><img alt="" /></div>';
  var stageImg = overlay.querySelector('.lightbox-stage img');
  document.querySelectorAll('.article-body img').forEach(function (img) {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', function () {
      stageImg.src = img.getAttribute('src');
      stageImg.alt = img.alt || '';
      overlay.classList.add('open');
      document.documentElement.style.overflow = 'hidden';
    });
  });
  function closeLightbox() {
    overlay.classList.remove('open');
    document.documentElement.style.overflow = '';
  }
  overlay.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeLightbox();
  });
  document.body.appendChild(overlay);
})();
</script>

</body>
</html>
`;
}

function renderPost(post) {
  const rendered = renderMarkdown(post.body);
  const dateLabel = formatDate(post.data.date);
  const tags = Array.isArray(post.data.tags) ? post.data.tags : [];
  const toc = rendered.headings
    .map((heading) => `<a href="#${heading.id}">${escapeHtml(heading.text)}</a>`)
    .join('\n');
  const pills = [post.data.author, dateLabel, ...tags.slice(0, 2)]
    .filter(Boolean)
    .map((item) => `<span>${escapeHtml(item)}</span>`)
    .join('\n');

  // The primary CTA on every research post. Posts that document a specific
  // open-source project keep the open-source signup; everything else points
  // at the trial. A post opts into the open-source CTA with `cta:
  // "open-source"` in its frontmatter.
  const ctaCampaign = `utm_source=zeroquarry&utm_medium=research&utm_campaign=${encodeURIComponent(post.data.slug || '')}`;
  const primaryCta = post.data.cta === 'open-source'
    ? {
        href: `https://console.zeroquarry.com/register/open-source?${ctaCampaign}`,
        label: 'Check a public project free',
      }
    : {
        href: `https://console.zeroquarry.com/register?${ctaCampaign}`,
        // A post can override the trial button's label with `ctaLabel` in its
        // frontmatter; the href stays the trial either way.
        label: post.data.ctaLabel || 'Scan your first project for free',
      };

  var disclosurePanel = '';
  if (post.data.disclosure !== false) {
    disclosurePanel = `
        <aside class="disclosure-panel" aria-label="Disclosure status">
          <div class="disclosure-label">Disclosure status</div>
          <div class="disclosure-state">${escapeHtml(post.data.status || 'Research note')}</div>
          `;
    if (post.data.disclosureDetail) { disclosurePanel = disclosurePanel + `
          <p>${escapeHtml(post.data.disclosureDetail || '')}</p>
          <dl>
            <div>
              <dt>Class</dt>
              <dd>${escapeHtml(post.data.disclosureClass || 'Remote code execution')}</dd>
            </div>
            <div>
              <dt>Surface</dt>
              <dd>${escapeHtml(post.data.disclosureSurface || 'Obsidian community plugin')}</dd>
            </div>
            <div>
              <dt>Posture</dt>
              <dd>${escapeHtml(post.data.disclosurePosture || 'Disclosure-safe')}</dd>
            </div>
          </dl>
          ` }
    disclosurePanel = disclosurePanel + `</aside>`;
  }

  var body = `<main>
  <article class="research-article">
    <header class="article-header">
      <div class="container article-header-grid${post.data.disclosure === false ? ' no-disclosure' : ''}">
        <div>
          <a class="article-back" href="../">Research</a>
          <div class="article-meta">
            ${pills}
          </div>
          <h1>${escapeHtml(post.data.title)}</h1>
          <p class="article-dek">${escapeHtml(post.data.description)}</p>
          <div class="article-actions">
            <a class="btn btn-primary" href="${primaryCta.href}">${primaryCta.label} <span class="arr">-&gt;</span></a>
          </div>
        </div>

        ${disclosurePanel}
      </div>
    </header>

    <div class="container article-layout">
      <aside class="article-toc" aria-label="Article sections">
        ${toc}
      </aside>

      <div class="article-body">
${rendered.html}
      </div>
    </div>
  </article>
</main>`;

  return layout({
    title: `${post.data.title} | ZeroQuarry Research`,
    description: post.data.description,
    canonical: `https://zeroquarry.com/research/${post.data.slug}`,
    ogTitle: post.data.ogTitle,
    ogDescription: post.data.ogDescription,
    image: post.data.image,
    ogImageWidth: post.data.ogImageWidth,
    ogImageHeight: post.data.ogImageHeight,
    relativePrefix: '../../',
    body,
  });
}

// A post whose slug changed names its old one in `redirectFrom`. The stub left
// there redirects on hosts without redirect rules (the Sites deployment);
// Netlify answers with the 301 in netlify.toml first.
function renderRedirect(slug) {
  const path = `/research/${slug}/`;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="robots" content="noindex"><link rel="canonical" href="https://zeroquarry.com/research/${slug}"><meta http-equiv="refresh" content="0; url=${path}"><title>Moved | ZeroQuarry</title></head><body><p>This page moved to <a href="${path}">${path}</a>.</p></body></html>\n`;
}

function renderIndex(posts) {
  const cards = posts
    .map((post) => {
      const dateLabel = formatDate(post.data.date);
      return `<article class="research-card">
        <a class="research-card-link" href="${escapeAttr(post.data.slug)}/">
          <div class="research-card-meta">
            <span>${escapeHtml(post.data.author || 'ZeroQuarry Research')}</span>
            <span>${escapeHtml(dateLabel)}</span>
            <span class="status-pill">${escapeHtml(post.data.status || 'Research')}</span>
          </div>
          <h2>${escapeHtml(post.data.title)}</h2>
          <p>${escapeHtml(post.data.featuredSummary || post.data.description)}</p>
          <div class="research-card-footer">
            <span>Read the research</span>
            <span>-&gt;</span>
          </div>
        </a>
      </article>`;
    })
    .join('\n');

  const body = `<main>
  <section class="research-hero">
    <div class="container research-hero-grid">
      <div>
        <span class="eyebrow">
          <span class="tag">RESEARCH</span>
          <span>Published findings and disclosure-safe analysis</span>
        </span>
        <h1 class="headline research-headline">
          <span class="block">Research-backed</span>
          <span class="block thin"><em>vulnerability</em></span>
          <span class="block thin">testing.</span>
        </h1>
        <p class="lede">
          ZeroQuarry research is where validated findings become public lessons. We publish after responsible disclosure, with enough technical detail to be useful and enough restraint to protect users still updating.
        </p>
      </div>

      <div class="research-terminal" aria-label="Research feed summary">
        <div class="console-head">
          <span class="traffic"><span class="r"></span><span class="y"></span><span class="g"></span></span>
          <span class="console-title"><span class="tbl">feed://</span>research</span>
          <span class="console-meta"><span class="live">LIVE</span></span>
        </div>
        <div class="research-terminal-body">
          <div><span class="muted">$</span> publish --mode responsible-disclosure</div>
          <div><span class="ok">ok</span> unpublished findings stay unnamed until fixes ship</div>
          <div><span class="muted">$</span> derive --signals platform</div>
          <div><span class="ok">ok</span> patterns feed scanner prompts, checks, and reports</div>
          <div><span class="muted">$</span> queue --status coordinated</div>
          <div><span class="ok">ok</span> active disclosures awaiting maintainer responses</div>
        </div>
      </div>
    </div>
  </section>

  <section class="pricing-section compact">
    <div class="container">
      <div class="section-head">
        <div>
          <div class="tag">Credibility</div>
          <h2>The platform is shaped by <em>real findings.</em></h2>
        </div>
        <div class="aside">
          The research feed is intentionally conservative. It only includes issues that are safe to discuss publicly, while the private disclosure queue continues behind the scenes.
        </div>
      </div>

      <div class="compare-grid">
        <article class="compare-card muted-card">
          <div class="compare-code">Scanner output</div>
          <h3>Suspicion is cheap</h3>
          <p>Generic tools can flag odd code paths, dangerous APIs, or broad classes of risk without proving the issue matters in the product.</p>
        </article>
        <article class="compare-card strong-card">
          <div class="compare-code">ZeroQuarry research</div>
          <h3>Exploitability is earned</h3>
          <p>Research starts with agent discovery, then pushes toward reachable impact, disclosure evidence, patch context, and safe public explanation.</p>
        </article>
        <article class="compare-card">
          <div class="compare-code">Platform feedback</div>
          <h3>Findings become coverage</h3>
          <p>Every validated pattern informs future testing: prompts, scanners, report language, confidence scoring, and evidence packet structure.</p>
        </article>
      </div>
    </div>
  </section>

  <section class="research-list-section">
    <div class="container">
      <div class="section-head">
        <div>
          <div class="tag">Published research</div>
          <h2>Disclosure-safe <em>writeups.</em></h2>
        </div>
        <div class="aside">
          ${posts.length} published ${posts.length === 1 ? 'post' : 'posts'} so far. Additional findings are in coordinated disclosure and will be added after fixes or maintainer guidance make publication appropriate.
        </div>
      </div>

      <div class="research-list">
        ${cards}
      </div>
    </div>
  </section>

  <section class="pricing-section compact">
    <div class="container">
      <div class="section-head">
        <div>
          <div class="tag">Responsible disclosure</div>
          <h2>There is a public feed and a <em>private queue.</em></h2>
        </div>
        <div class="aside">
          Not every finding belongs on the website immediately. ZeroQuarry is useful because it finds real issues quickly; publishing still follows the slower rhythm of disclosure, fixes, and user protection.
        </div>
      </div>

      <div class="workflow-strip research-workflow">
        <article class="workflow-step">
          <span>01</span>
          <h3>Find</h3>
          <p>Agents explore source, binaries, reachable services, trust boundaries, and product-specific behavior.</p>
        </article>
        <article class="workflow-step">
          <span>02</span>
          <h3>Validate</h3>
          <p>Findings are challenged for reachability, impact, affected versions, and evidence quality before disclosure.</p>
        </article>
        <article class="workflow-step">
          <span>03</span>
          <h3>Coordinate</h3>
          <p>Maintainers get scoped reports, patch context, and time to investigate or ship mitigations.</p>
        </article>
        <article class="workflow-step">
          <span>04</span>
          <h3>Publish</h3>
          <p>Writeups become public only when the disclosure posture is appropriate and the detail level is safe.</p>
        </article>
      </div>
    </div>
  </section>

  <section class="pricing-section compact">
    <div class="container">
      <div class="section-head">
        <div>
          <div class="tag">Hunting patterns</div>
          <h2>Where ZeroQuarry keeps finding <em>weird edges.</em></h2>
        </div>
        <div class="aside">
          These are the surfaces showing up repeatedly in our research and private disclosures. They are also the areas B2B product teams tend to under-test between annual scans.
        </div>
      </div>

      <div class="evidence-grid">
        <article class="evidence-card">
          <div class="evidence-code">Plugins</div>
          <h3>Extension ecosystems</h3>
          <p>Community plugins, app extensions, and integration points often inherit powerful permissions with inconsistent review.</p>
        </article>
        <article class="evidence-card">
          <div class="evidence-code">Content</div>
          <h3>Markdown and templates</h3>
          <p>Rich content formats can cross from document parsing into script execution, file access, and trusted UI behavior.</p>
        </article>
        <article class="evidence-card">
          <div class="evidence-code">Local</div>
          <h3>Desktop and local apps</h3>
          <p>Local file systems, embedded browsers, sync features, and convenience APIs create unusual trust boundaries.</p>
        </article>
        <article class="evidence-card">
          <div class="evidence-code">APIs</div>
          <h3>Product-specific backends</h3>
          <p>The interesting bugs often live in business logic, authorization edges, request routing, and stored credentials.</p>
        </article>
        <article class="evidence-card">
          <div class="evidence-code">AI</div>
          <h3>Agent workflows</h3>
          <p>AI features connect prompts, tools, files, secrets, and users in ways traditional scanners rarely model well.</p>
        </article>
        <article class="evidence-card">
          <div class="evidence-code">Supply chain</div>
          <h3>Dependencies and build paths</h3>
          <p>Open-source packages, generated artifacts, and release automation become attack surface as soon as products depend on them.</p>
        </article>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="cta-banner">
        <div class="tag">Try ZeroQuarry</div>
        <h2>Have a product surface that looks like this?</h2>
        <p>Use a 30-day trial to investigate a real repository, release artifact, or authorized target and follow the result through validation, remediation, retesting, and evidence.</p>
        <div class="cta-actions">
          <a class="btn btn-primary" href="https://console.zeroquarry.com/register">Start free trial <span class="arr">-&gt;</span></a>
          <a class="btn btn-ghost" href="../platform/evidence-reporting/">See evidence and reporting</a>
        </div>
      </div>
    </div>
  </section>
</main>`;

  return layout({
    title: 'ZeroQuarry Research',
    description: 'Security findings, disclosure notes, and product-security analysis from the ZeroQuarry team.',
    canonical: 'https://zeroquarry.com/research/',
    ogTitle: 'ZeroQuarry Research',
    ogDescription: 'Security findings, disclosure notes, and product-security analysis from the ZeroQuarry team.',
    image: posts.find((post) => post.data.featured && post.data.image)?.data.image,
    relativePrefix: '../',
    body,
    active: 'Research Index',
  });
}

function loadAllPosts() {
  return fs.readdirSync(contentDir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const raw = fs.readFileSync(path.join(contentDir, file), 'utf8');
      return parseFrontmatter(raw);
    });
}

function isPublished(post) {
  return post.data.published !== false && post.data.draft !== true;
}

function loadPosts() {
  return loadAllPosts()
    .filter(isPublished)
    .sort((a, b) => String(b.data.date).localeCompare(String(a.data.date)));
}

// A post moved back to `draft: true` (or `published: false`) must come down:
// its previously built page would otherwise stay on disk, deployed, and in
// the sitemap (generate-sitemap.js lists every indexable page it finds).
// Only built, indexable output is removed. An untracked draft preview carries
// a noindex robots meta (see AGENTS.md) and is left alone.
const NOINDEX = /<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i;
function removeUnpublishedOutput(allPosts, publishedSlugs) {
  for (const post of allPosts) {
    const slug = post.data.slug;
    if (!slug || isPublished(post) || publishedSlugs.has(slug)) continue;
    const file = path.join(outputDir, slug, 'index.html');
    if (!fs.existsSync(file) || NOINDEX.test(fs.readFileSync(file, 'utf8'))) continue;
    fs.rmSync(file);
    if (fs.readdirSync(path.dirname(file)).length === 0) fs.rmdirSync(path.dirname(file));
    console.log(`removed ${path.relative(root, file)} (post is unpublished)`);
  }
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeFile(file, contents) {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, contents);
  console.log(`wrote ${path.relative(root, file)}`);
}

const posts = loadPosts();
writeFile(path.join(outputDir, 'index.html'), renderIndex(posts));
for (const post of posts) {
  if (!post.data.slug || !post.data.title) {
    throw new Error('Research posts require title and slug frontmatter.');
  }
  writeFile(path.join(outputDir, post.data.slug, 'index.html'), renderPost(post));
  if (post.data.redirectFrom) {
    writeFile(path.join(outputDir, post.data.redirectFrom, 'index.html'), renderRedirect(post.data.slug));
  }
}
removeUnpublishedOutput(loadAllPosts(), new Set(posts.map((post) => post.data.slug)));
