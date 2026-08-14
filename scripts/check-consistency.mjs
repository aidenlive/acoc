#!/usr/bin/env node
/**
 * check-consistency.mjs
 *
 * Verifies that the documents and the published site agree. This is not a build
 * step: nothing is generated, and the site is served exactly as committed. It
 * exists because the standard is stated on four surfaces — the canonical text,
 * the machine-facing text, the short reference, and the pages — and a change to
 * one of them is easy to forget in the others.
 *
 * What it checks:
 *   1. Every principle P1-P16 appears in each surface that must carry it.
 *   2. Every rule identifier used in the canonical text is defined there, and
 *      the standard page carries the same set of rule identifiers.
 *   3. The version string is identical everywhere it appears.
 *   4. The agent text embedded in the site matches AGENT.md byte for byte.
 *   5. Internal links and in-page anchors resolve.
 *   6. Shared page chrome is identical across pages.
 *
 * What it cannot check: whether the wording still means the same thing. That is
 * the reviewer's job.
 *
 * Usage: node scripts/check-consistency.mjs
 * Exit code 0 on success, 1 on any failure.
 */

import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "site");
const VERSION = "1.0.0";
const PRINCIPLES = Array.from({ length: 16 }, (_, i) => `P${i + 1}`);

const failures = [];
const notes = [];

function fail(message) {
  failures.push(message);
}

function read(path) {
  return readFileSync(join(ROOT, path), "utf8");
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function decodeEntities(text) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

/* ---- inputs ------------------------------------------------------------ */

const docs = {
  "AGENT_CODE_OF_CONDUCT.md": read("AGENT_CODE_OF_CONDUCT.md"),
  "AGENT.md": read("AGENT.md"),
  "PRINCIPLES.md": read("PRINCIPLES.md"),
  "README.md": read("README.md"),
  "CHANGELOG.md": read("CHANGELOG.md"),
  "CITATION.cff": read("CITATION.cff")
};

const htmlFiles = walk(SITE).filter((f) => f.endsWith(".html"));
const pages = Object.fromEntries(
  htmlFiles.map((f) => [relative(SITE, f), readFileSync(f, "utf8")])
);

/* ---- 1. every principle appears on every surface ----------------------- */

const mustCarryPrinciples = [
  ["AGENT_CODE_OF_CONDUCT.md", docs["AGENT_CODE_OF_CONDUCT.md"]],
  ["AGENT.md", docs["AGENT.md"]],
  ["PRINCIPLES.md", docs["PRINCIPLES.md"]],
  ["README.md", docs["README.md"]],
  ["site/index.html", pages["index.html"]],
  ["site/standard/index.html", pages[join("standard", "index.html")]],
  ["site/principles/index.html", pages[join("principles", "index.html")]],
  ["site/llms.txt", readFileSync(join(SITE, "llms.txt"), "utf8")]
];

for (const [name, text] of mustCarryPrinciples) {
  if (text === undefined) {
    fail(`missing surface: ${name}`);
    continue;
  }
  const missing = PRINCIPLES.filter((p) => !new RegExp(`\\b${p}\\b`).test(text));
  if (missing.length) fail(`${name}: missing principle(s) ${missing.join(", ")}`);
}

/* ---- 2. rule identifiers --------------------------------------------- */

const canonical = docs["AGENT_CODE_OF_CONDUCT.md"];
const standardPage = pages[join("standard", "index.html")] ?? "";

const definedRules = new Set(
  [...canonical.matchAll(/^\s*-\s+\*\*(P\d{1,2}\.\d{1,2})\*\*/gm)].map((m) => m[1])
);

if (definedRules.size < 80) {
  fail(`canonical text defines only ${definedRules.size} rules; expected 80 or more`);
}

const referencedRules = new Set([...canonical.matchAll(/\bP\d{1,2}\.\d{1,2}\b/g)].map((m) => m[0]));
for (const ref of referencedRules) {
  if (!definedRules.has(ref)) fail(`AGENT_CODE_OF_CONDUCT.md: cites ${ref}, which is not defined`);
}

const pageRules = new Set(
  [...standardPage.matchAll(/class="rule-id">(P\d{1,2}\.\d{1,2})</g)].map((m) => m[1])
);

for (const rule of definedRules) {
  if (!pageRules.has(rule)) fail(`site/standard/: missing rule ${rule}`);
}
for (const rule of pageRules) {
  if (!definedRules.has(rule)) fail(`site/standard/: defines ${rule}, absent from the canonical text`);
}

notes.push(`${definedRules.size} rules defined and mirrored on the standard page`);

/* ---- 3. version strings ------------------------------------------------ */

/* Version-like tokens appear inside SVG path data, so vector markup is stripped
   before scanning, and only tokens in a version context are compared. */
const stripSvg = (text) => text.replace(/<svg[\s\S]*?<\/svg>/g, "");
const VERSION_CONTEXT = /(?:version|conduct|v)[\s:]+v?(\d+\.\d+\.\d+)/gi;
const ALLOWED_OTHER = new Set(["1.2.0", "2.0.0"]); // CITATION.cff format; scheduled removal

const versionSurfaces = {
  ...docs,
  ...Object.fromEntries(
    Object.entries(pages).map(([k, v]) => [`site/${k}`, stripSvg(v)])
  ),
  "site/llms.txt": readFileSync(join(SITE, "llms.txt"), "utf8")
};

for (const [name, text] of Object.entries(versionSurfaces)) {
  const found = [...text.matchAll(VERSION_CONTEXT)].map((m) => m[1]);
  const wrong = [...new Set(found)].filter((v) => v !== VERSION && !ALLOWED_OTHER.has(v));
  if (wrong.length) {
    fail(`${name}: version string(s) ${wrong.join(", ")}, expected ${VERSION}`);
  }
  if (!text.includes(VERSION)) {
    fail(`${name}: does not state version ${VERSION}`);
  }
}

if (!docs["CITATION.cff"].includes(`version: ${VERSION}`)) {
  fail(`CITATION.cff: version is not ${VERSION}`);
}
if (!docs["CHANGELOG.md"].includes(`## ${VERSION}`)) {
  fail(`CHANGELOG.md: no entry for ${VERSION}`);
}

notes.push(`version ${VERSION} consistent across ${Object.keys(versionSurfaces).length} surfaces`);

/* ---- 4. embedded agent text matches AGENT.md --------------------------- */

const agentPage = pages[join("agent", "index.html")] ?? "";
const embedded = agentPage.match(/<code id="agent-text">([\s\S]*?)<\/code>/);

if (!embedded) {
  fail("site/agent/: the embedded agent text block was not found");
} else {
  const onPage = decodeEntities(embedded[1]).trim();
  const source = docs["AGENT.md"].trim();
  if (onPage !== source) {
    fail("site/agent/: the embedded text no longer matches AGENT.md");
  } else {
    notes.push("embedded agent text matches AGENT.md exactly");
  }
}

/* ---- 5. links and anchors --------------------------------------------- */

let linkCount = 0;

for (const [name, html] of Object.entries(pages)) {
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const pageDir = dirname(join(SITE, name));

  for (const match of html.matchAll(/\shref="([^"]+)"/g)) {
    const href = match[1];
    linkCount += 1;

    if (href.startsWith("http") || href.startsWith("mailto:")) continue;

    if (href.startsWith("#")) {
      const id = decodeURIComponent(href.slice(1));
      if (id && !ids.has(id)) fail(`site/${name}: anchor #${id} has no target`);
      continue;
    }

    // Absolute paths are used only on 404.html, which is served from any depth.
    if (href.startsWith("/")) {
      if (name !== "404.html") fail(`site/${name}: absolute path ${href} outside 404.html`);
      continue;
    }

    const [pathPart] = href.split("#");
    if (!pathPart) continue;

    // Markdown copies are placed beside the site at deploy time.
    if (pathPart.endsWith(".md") || pathPart.endsWith("license.txt")) continue;

    const target = resolve(pageDir, pathPart);
    const candidates = [target, join(target, "index.html")];
    if (!candidates.some((c) => existsSync(c))) {
      fail(`site/${name}: link ${href} does not resolve`);
    }
  }
}

notes.push(`${linkCount} links checked across ${Object.keys(pages).length} pages`);

/* ---- 6. shared chrome is identical ------------------------------------ */

const chromeOf = (html) => {
  const start = html.indexOf('<header class="nav">');
  const end = html.indexOf("</header>");
  if (start === -1 || end === -1) return null;
  return html
    .slice(start, end)
    .replace(/href="[^"]*"/g, 'href=""')
    .replace(/\saria-current="page"/g, "")
    .replace(/src="[^"]*"/g, 'src=""');
};

const chromes = Object.entries(pages).map(([name, html]) => [name, chromeOf(html)]);
const missingChrome = chromes.filter(([, c]) => c === null).map(([n]) => n);
if (missingChrome.length) fail(`pages without navigation chrome: ${missingChrome.join(", ")}`);

const reference = chromes.find(([, c]) => c !== null);
for (const [name, chrome] of chromes) {
  if (chrome && chrome !== reference[1]) fail(`site/${name}: navigation chrome differs from site/${reference[0]}`);
}

/* ---- 7. required files ------------------------------------------------- */

const required = [
  "AGENT_CODE_OF_CONDUCT.md",
  "AGENT.md",
  "PRINCIPLES.md",
  "README.md",
  "CONTRIBUTING.md",
  "COMMUNITY_CODE_OF_CONDUCT.md",
  "SECURITY.md",
  "CHANGELOG.md",
  "CITATION.cff",
  "LICENSE",
  "site/.nojekyll",
  "site/robots.txt",
  "site/sitemap.xml",
  "site/llms.txt",
  "site/404.html",
  "site/assets/css/standard.css",
  "site/assets/js/site.js",
  "site/assets/favicon.svg",
  "site/assets/fonts/dm-sans-var.woff2",
  "site/assets/fonts/jetbrains-mono-var.woff2",
  "site/assets/fonts/OFL-DM-Sans.txt",
  "site/assets/fonts/OFL-JetBrains-Mono.txt",
  ".github/workflows/pages.yml"
];

for (const path of required) {
  if (!existsSync(join(ROOT, path))) fail(`required file missing: ${path}`);
}

/* ---- 8. no third-party requests in the site ---------------------------- */

for (const [name, html] of Object.entries(pages)) {
  for (const match of html.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/g)) {
    const url = match[1];
    const isAsset = /\.(css|js|woff2?|png|jpe?g|svg|gif)(\?|$)/i.test(url);
    if (isAsset) fail(`site/${name}: external asset ${url} — the site must make no third-party requests`);
  }
}

/* ---- report ------------------------------------------------------------ */

for (const note of notes) console.log(`  ok  ${note}`);

if (failures.length) {
  console.error(`\n${failures.length} problem(s):\n`);
  for (const failure of failures) console.error(`  ✗  ${failure}`);
  console.error("");
  process.exit(1);
}

console.log(`\nConsistent. Agent Code of Conduct ${VERSION}.`);
