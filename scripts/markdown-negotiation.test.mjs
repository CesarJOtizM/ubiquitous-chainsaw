import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addMarkdownNegotiation } from './markdown-negotiation.mjs';

const page = (md) =>
  `<html><head><link rel="alternate" type="text/markdown" href="https://sacartx.art/info/${md}.md" title="x"></head></html>`;

function fixture() {
  const out = mkdtempSync(join(tmpdir(), 'md-neg-'));
  const s = join(out, 'static');
  mkdirSync(join(s, 'en'), { recursive: true });
  mkdirSync(join(s, 'precios'), { recursive: true });
  mkdirSync(join(s, 'sin-md'), { recursive: true });
  mkdirSync(join(s, 'info'), { recursive: true });
  writeFileSync(join(s, 'index.html'), page('inicio'));
  writeFileSync(join(s, 'en', 'index.html'), page('home'));
  writeFileSync(join(s, 'precios', 'index.html'), page('precios'));
  writeFileSync(join(s, 'sin-md', 'index.html'), '<html><head></head></html>');
  writeFileSync(join(s, 'info', 'inicio.md'), '# Inicio\n\nTexto de prueba.\n');
  writeFileSync(join(s, 'info', 'home.md'), '# Home\n');
  writeFileSync(join(s, 'info', 'precios.md'), '# Precios\n');
  const config = {
    version: 3,
    routes: [
      { src: '^/_astro(?:/(.*))$', headers: { 'cache-control': 'x' }, continue: true },
      { handle: 'filesystem' },
      { src: '^/.*$', dest: '_render' },
    ],
  };
  writeFileSync(join(out, 'config.json'), JSON.stringify(config));
  return out;
}

test('adds one accept-conditioned route per page, before the filesystem', () => {
  const out = fixture();
  const result = addMarkdownNegotiation(out);
  const { routes } = JSON.parse(readFileSync(join(out, 'config.json'), 'utf8'));
  const fs = routes.findIndex((r) => r.handle === 'filesystem');
  const md = routes.filter((r) => r.has);

  assert.equal(result.pages, 3);
  assert.equal(md.length, 3);
  for (const r of md) assert.ok(routes.indexOf(r) < fs, `${r.src} must precede filesystem`);

  const home = md.find((r) => r.src === '^/$');
  assert.equal(home.dest, '/info/inicio.md');
  assert.deepEqual(home.has, [{ type: 'header', key: 'accept', value: '.*text/markdown.*' }]);
  assert.equal(home.headers['Content-Type'], 'text/markdown; charset=utf-8');
  assert.equal(home.headers.Vary, 'Accept');
  assert.match(home.headers['x-markdown-tokens'], /^\d+$/);
  assert.equal(home.headers['X-Robots-Tag'], undefined);

  assert.equal(md.find((r) => r.src === '^/en/$').dest, '/info/home.md');
  assert.equal(md.find((r) => r.src === '^/precios/$').dest, '/info/precios.md');
});

test('marks every negotiated HTML page with Vary: Accept and keeps existing routes', () => {
  const out = fixture();
  addMarkdownNegotiation(out);
  const { routes } = JSON.parse(readFileSync(join(out, 'config.json'), 'utf8'));
  const vary = routes.find((r) => r.continue && r.headers?.Vary === 'Accept');
  assert.ok(vary, 'a continue route adds Vary: Accept');
  assert.equal(vary.src, '^/(?:|en/|precios/)$');
  assert.equal(routes[0].src, '^/_astro(?:/(.*))$');
  assert.equal(routes.at(-1).dest, '_render');
});

test('is idempotent: running twice does not duplicate routes', () => {
  const out = fixture();
  addMarkdownNegotiation(out);
  addMarkdownNegotiation(out);
  const { routes } = JSON.parse(readFileSync(join(out, 'config.json'), 'utf8'));
  assert.equal(routes.filter((r) => r.has).length, 3);
  assert.equal(routes.filter((r) => r.headers?.Vary === 'Accept' && r.continue).length, 1);
});

test('fails the build when an alternate markdown file is missing', () => {
  const out = fixture();
  writeFileSync(join(out, 'static', 'en', 'index.html'), page('missing'));
  assert.throws(() => addMarkdownNegotiation(out), /info\/missing\.md/);
});
