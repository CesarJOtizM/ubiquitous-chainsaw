// Search for Agents: GET /.well-known/search?q={query} returns markdown results.
//
// The unit tests load the pure search module directly (Node strips the types).
// The contract tests need a running server: set SEARCH_URL, e.g.
//   SEARCH_URL=http://localhost:4321/.well-known/search node --test scripts/site-search.test.mjs
// Without SEARCH_URL they are skipped, so `npm test` stays offline.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSearchIndex,
  searchIndex,
  renderResults,
  agentFrontMatter,
  SEARCH_ENDPOINT,
} from '../src/lib/site-search.ts';

const docs = [
  {
    slug: 'precios',
    markdown: [
      '# Precios de Sac_Artx',
      '',
      '> Citar esta página: https://sacartx.art/precios/',
      '',
      'Precios en pesos colombianos.',
      '',
      '## ¿Cuánto cuesta un retrato de mascota?',
      '',
      'Un retrato de perro en lienzo cuesta desde 120.000 COP.',
      '',
      '## Fundas personalizadas',
      '',
      'Fundas de celular pintadas a mano.',
      '',
    ].join('\n'),
  },
  {
    slug: 'cat-portraits',
    markdown: [
      '# Custom cat portraits',
      '',
      '> Cite this page: https://sacartx.art/en/cat-portraits/',
      '',
      'Hand-painted cat portraits from your photo.',
      '',
    ].join('\n'),
  },
  { slug: 'preguntas', markdown: '# Preguntas frecuentes\n\n## ¿Hacen envíos?\n\nEnvío contra entrega a toda Colombia.\n' },
];

const index = buildSearchIndex(docs);

test('ranks the section that matches, ignoring accents, case and plurals', () => {
  const [first] = searchIndex(index, 'CUANTO cuesta retratos de perros');
  assert.equal(first.url, 'https://sacartx.art/precios/');
  assert.equal(first.heading, '¿Cuánto cuesta un retrato de mascota?');
});

test('uses the cite URL, or the markdown URL when a doc has none', () => {
  assert.equal(searchIndex(index, 'cat portraits')[0].url, 'https://sacartx.art/en/cat-portraits/');
  assert.equal(searchIndex(index, 'envios')[0].url, 'https://sacartx.art/info/preguntas.md');
});

test('returns no results for a query that matches nothing', () => {
  assert.deepEqual(searchIndex(index, 'zzzqqq'), []);
});

test('respects the result limit', () => {
  assert.equal(searchIndex(index, 'retrato fundas cat', 1).length, 1);
});

test('renders markdown starting with the Search results heading', () => {
  const body = renderResults('retrato perro', searchIndex(index, 'retrato perro'));
  assert.ok(body.startsWith('# Search results for: "retrato perro"\n'));
  assert.match(body, /https:\/\/sacartx\.art\/precios\//);
  const empty = renderResults('zzzqqq', []);
  assert.ok(empty.startsWith('# Search results for: "zzzqqq"\n'));
  assert.match(empty, /No results/);
});

test('front-matter advertises the endpoint with the same four entries', () => {
  assert.equal(SEARCH_ENDPOINT, 'https://sacartx.art/.well-known/search?q={query}');
  const fm = agentFrontMatter();
  assert.ok(fm.startsWith('---\nagent:\n'));
  assert.ok(fm.endsWith('---\n\n'));
  for (const key of ['instructions', 'endpoint', 'method', 'documentation']) {
    assert.match(fm, new RegExp(`\\n  ${key}: "`));
  }
  assert.match(fm, /endpoint: "https:\/\/sacartx\.art\/\.well-known\/search\?q=\{query\}"/);
});

// ---- Contract tests against a running server ----

const URL_ = process.env.SEARCH_URL;
const skip = URL_ ? false : 'SEARCH_URL not set';
const get = (query) => fetch(query === null ? URL_ : `${URL_}?q=${encodeURIComponent(query)}`);

test('GET ?q= returns 200 text/markdown with the results heading', { skip }, async () => {
  const res = await get('retrato de perro');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /^text\/markdown/);
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
  const body = await res.text();
  assert.ok(body.startsWith('# Search results for: "retrato de perro"\n'));
  assert.match(body, /https:\/\/sacartx\.art\//);
});

test('a query with no match still answers 200 markdown with "No results"', { skip }, async () => {
  const res = await get('zzzqqq');
  assert.equal(res.status, 200);
  assert.match(await res.text(), /No results/);
});

test('a missing or empty query answers 400 markdown, not an HTML page', { skip }, async () => {
  for (const query of [null, '', '   ']) {
    const res = await get(query);
    assert.equal(res.status, 400);
    assert.match(res.headers.get('content-type'), /^text\/markdown/);
    assert.match(await res.text(), /\?q=/);
  }
});

test('a query over 200 characters answers 400', { skip }, async () => {
  const res = await get('a'.repeat(201));
  assert.equal(res.status, 400);
});

test('HTML pages advertise the endpoint in <head>', { skip }, async () => {
  const html = await (await fetch(new URL('/', URL_))).text();
  const head = html.slice(0, html.indexOf('</head>'));
  assert.match(head, /<meta name="agent:endpoint" content="https:\/\/sacartx\.art\/\.well-known\/search\?q=\{query\}"/);
  for (const name of ['instructions', 'method', 'documentation']) {
    assert.match(head, new RegExp(`<meta name="agent:${name}" content="[^"]+"`));
  }
});

test('markdown alternates start with the agent front-matter', { skip }, async () => {
  const md = await (await fetch(new URL('/info/precios.md', URL_))).text();
  assert.ok(md.startsWith('---\nagent:\n'));
  assert.match(md, /\n---\n\n# /);
});
