/**
 * API catalog (RFC 9727) and OpenAPI description of the public product feeds.
 *
 * Requires `npm run build` first: the endpoints import TypeScript modules that
 * plain Node cannot load, so this test reads the prerendered build output in
 * `.vercel/output/static/` plus `vercel.json` (prerendered files lose their
 * Response headers on Vercel, so the content type lives in vercel.json).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://sacartx.art';
const STATIC = join('.vercel', 'output', 'static');
const CATALOG = join(STATIC, '.well-known', 'api-catalog');
const OPENAPI = join(STATIC, 'openapi.json');

const FEEDS = {
  '/feeds/productos.csv': 'text/csv',
  '/feeds/cuadros.csv': 'text/csv',
  '/feeds/bases-acrilicas.csv': 'text/csv',
  '/feeds/fundas.csv': 'text/csv',
  '/feeds/minilienzos.csv': 'text/csv',
  '/feeds/merchant.tsv': 'text/tab-separated-values',
};

const readJson = (path) => {
  assert.ok(existsSync(path), `missing build output ${path}; run npm run build first`);
  return JSON.parse(readFileSync(path, 'utf8'));
};

/** Static file that serves a same-site absolute URL. */
const staticFileFor = (href) => {
  assert.ok(href.startsWith(`${SITE}/`), `href not on site: ${href}`);
  return join(STATIC, ...href.slice(SITE.length + 1).split('/'));
};

test('api-catalog is a linkset anchored at the feeds with service-desc and service-doc', () => {
  const catalog = readJson(CATALOG);
  assert.ok(Array.isArray(catalog.linkset), 'linkset must be an array');
  assert.equal(catalog.linkset.length, 1);
  const [entry] = catalog.linkset;
  assert.equal(entry.anchor, `${SITE}/feeds/`);
  for (const rel of ['service-desc', 'service-doc']) {
    assert.ok(Array.isArray(entry[rel]) && entry[rel].length > 0, `${rel} must be a non-empty array`);
    for (const target of entry[rel]) {
      assert.equal(typeof target.href, 'string');
      assert.ok(existsSync(staticFileFor(target.href)), `${rel} target not built: ${target.href}`);
    }
  }
  assert.equal(entry['service-desc'][0].href, `${SITE}/openapi.json`);
  assert.equal(entry['service-doc'][0].href, `${SITE}/llms.txt`);
  assert.ok(!JSON.stringify(catalog).includes('/api/contact'), 'api-catalog must not publish /api/contact');
});

test('openapi describes every feed with its media type and columns, and not /api/contact', () => {
  const doc = readJson(OPENAPI);
  assert.match(doc.openapi, /^3\.1\./);
  assert.equal(doc.info.title, 'Sac_Artx product feeds');
  assert.equal(doc.info.version, '1.0.0');
  assert.deepEqual(doc.servers, [{ url: SITE }]);
  assert.deepEqual(Object.keys(doc.paths).sort(), Object.keys(FEEDS).sort());
  assert.ok(!('/api/contact' in doc.paths));
  for (const [path, type] of Object.entries(FEEDS)) {
    const op = doc.paths[path].get;
    assert.ok(op, `${path} must have a GET operation`);
    const content = op.responses['200'].content;
    assert.deepEqual(Object.keys(content), [type]);
    assert.ok(existsSync(join(STATIC, ...path.slice(1).split('/'))), `${path} not built`);
    const built = readFileSync(join(STATIC, ...path.slice(1).split('/')), 'utf8');
    const header = built.split('\n')[0].split(type === 'text/csv' ? ',' : '\t');
    assert.deepEqual(content[type]['x-columns'], header, `${path} columns must match the built header`);
  }
});

test('vercel.json serves the catalog as application/linkset+json and links it from the home pages', () => {
  const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
  const headersFor = (source) =>
    Object.fromEntries(
      (config.headers.find((h) => h.source === source)?.headers ?? []).map(({ key, value }) => [key, value]),
    );
  const catalog = headersFor('/.well-known/api-catalog');
  assert.equal(catalog['Content-Type'], 'application/linkset+json');
  assert.equal(catalog['Access-Control-Allow-Origin'], '*');
  assert.equal(headersFor('/openapi.json')['Access-Control-Allow-Origin'], '*');
  for (const source of ['/', '/en', '/en/']) {
    assert.ok(
      headersFor(source).Link.endsWith(', </.well-known/api-catalog>; rel="api-catalog"'),
      `Link header for ${source} must advertise the api-catalog`,
    );
  }
});
