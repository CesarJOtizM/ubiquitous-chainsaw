// Markdown negotiation for agents: a request with `Accept: text/markdown`
// to an HTML page gets that page's markdown alternate (/info/<slug>.md).
//
// vercel.json rewrites run after the filesystem, so they cannot override a
// prerendered page. Build Output API routes can: this post-build step inserts
// header-conditioned routes before `{ handle: 'filesystem' }` in
// .vercel/output/config.json. No middleware runs at request time.
//
// Each page already declares its alternate with
// <link rel="alternate" type="text/markdown" href=".../info/<slug>.md">,
// so that link is the source of truth for the mapping.

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const MD_ACCEPT = '.*text/markdown.*';
const ALT_LINK = /<link\b[^>]*\btype="text\/markdown"[^>]*>/i;
const HREF = /\bhref="([^"]+)"/i;

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function htmlPages(staticDir, dir = staticDir) {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...htmlPages(staticDir, full));
    else if (entry.name === 'index.html') found.push(full);
  }
  return found;
}

/** URL path ("/", "/en/", "/precios/") served by a static index.html. */
function urlPath(staticDir, file) {
  const rel = relative(staticDir, file).split(sep).slice(0, -1).join('/');
  return rel ? `/${rel}/` : '/';
}

/** Rough token count (about four characters per token), as Cloudflare's header does. */
const estimateTokens = (text) => String(Math.ceil(text.length / 4));

const isOurs = (route) =>
  (route.has?.length === 1 && route.has[0].value === MD_ACCEPT) ||
  (route.continue === true && route.headers?.Vary === 'Accept' && !route.dest);

export function addMarkdownNegotiation(outputDir) {
  const staticDir = join(outputDir, 'static');
  const configPath = join(outputDir, 'config.json');
  const config = JSON.parse(readFileSync(configPath, 'utf8'));

  const pages = [];
  for (const file of htmlPages(staticDir)) {
    const link = readFileSync(file, 'utf8').match(ALT_LINK)?.[0];
    const href = link?.match(HREF)?.[1];
    if (!href) continue;
    const mdPath = new URL(href, 'https://placeholder.invalid').pathname;
    const mdFile = join(staticDir, ...mdPath.split('/').filter(Boolean));
    if (!existsSync(mdFile)) {
      throw new Error(`${urlPath(staticDir, file)} declares ${mdPath}, which the build did not emit`);
    }
    pages.push({ path: urlPath(staticDir, file), mdPath, tokens: estimateTokens(readFileSync(mdFile, 'utf8')) });
  }
  pages.sort((a, b) => a.path.localeCompare(b.path));

  const mdRoutes = pages.map((p) => ({
    src: `^${escapeRegex(p.path)}$`,
    has: [{ type: 'header', key: 'accept', value: MD_ACCEPT }],
    dest: p.mdPath,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
      'x-markdown-tokens': p.tokens,
    },
  }));
  // The HTML of a negotiated page also varies on Accept, so caches keep both.
  const alternatives = pages.map((p) => escapeRegex(p.path.slice(1))).join('|');
  const varyRoute = { src: `^/(?:${alternatives})$`, headers: { Vary: 'Accept' }, continue: true };

  const routes = config.routes.filter((r) => !isOurs(r));
  const fs = routes.findIndex((r) => r.handle === 'filesystem');
  if (fs === -1) throw new Error('config.json has no { handle: "filesystem" } route');
  if (pages.length) routes.splice(fs, 0, varyRoute, ...mdRoutes);

  config.routes = routes;
  writeFileSync(configPath, JSON.stringify(config, null, 2));
  return { pages: pages.length };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { pages } = addMarkdownNegotiation(join(process.cwd(), '.vercel', 'output'));
  console.log(`markdown negotiation: ${pages} pages`);
}
