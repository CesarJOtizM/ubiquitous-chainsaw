// Checks the built HTML. Run after a build: DIST_DIR=dist/client npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIST = process.env.DIST_DIR;
const built = { skip: DIST ? false : 'DIST_DIR not set' };
const SITE = 'https://sacartx.art';

const html = (path) => readFileSync(join(DIST, path, 'index.html'), 'utf8');
const hreflangs = (page) =>
  Object.fromEntries(
    [...page.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]),
  );
const jsonLd = (page) =>
  [...page.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

test('Spanish-only posts declare no English version', built, () => {
  for (const slug of [
    'convertir-foto-de-mascota-en-obra-de-arte',
    'cuanto-cuesta-un-cuadro-de-tu-mascota',
    'retrato-mascota-acrilico-vs-digital',
  ]) {
    // Once a post is translated, remove it from this list.
    const url = `${SITE}/blog/${slug}/`;
    assert.deepEqual(hreflangs(html(`blog/${slug}`)), { 'es-CO': url, 'x-default': url });
  }
});

test('pages without alternate props keep the home defaults', built, () => {
  const home = { 'es-CO': `${SITE}/`, en: `${SITE}/en/`, 'x-default': `${SITE}/` };
  assert.deepEqual(hreflangs(html('.')), home);
  assert.deepEqual(hreflangs(html('en')), home);
});

test('catalogue pages belong to the website', built, () => {
  for (const path of ['catalogo', 'en/catalog']) {
    const page = jsonLd(html(path)).find((block) => block['@type'] === 'CollectionPage');
    assert.equal(page.isPartOf['@id'], `${SITE}/#website`);
  }
});

test('every service offer on the home has a price', built, () => {
  for (const path of ['.', 'en']) {
    const list = jsonLd(html(path)).find((b) => b.itemListElement?.[0]?.item?.['@type'] === 'Service');
    const offers = list.itemListElement.map(({ item }) => item.offers);
    assert.equal(offers.length, 3);
    assert.equal(offers[1], undefined);
    for (const offer of [offers[0], offers[2]]) assert.ok(Number(offer.price) > 0);
  }
});

test('price catalogues include the standalone magnet', built, async () => {
  const { magnetPrices } = await import('../src/data/prices.ts');
  const price = String(magnetPrices.find((row) => row.id === 'magnet').price);
  for (const [path, name] of [['precios', 'Minilienzo magnético'], ['en/prices', 'Magnetic mini canvas']]) {
    const catalog = jsonLd(html(path)).find((block) => block['@type'] === 'OfferCatalog');
    const offer = catalog.itemListElement.map(({ item }) => item).find((item) => item.name === name);
    assert.equal(offer?.price, price);
  }
});

test('post bylines link to the about page', built, () => {
  for (const [post, about] of [
    ['blog/cuanto-cuesta-un-cuadro-de-tu-mascota', '/sobre-mi/'],
    ['en/blog/how-i-paint-your-dog-portrait', '/en/about/'],
  ]) {
    assert.match(html(post), new RegExp(`class="post-hero__author"[^>]*>[^<]*<a href="${about}"`));
    assert.ok(existsSync(join(DIST, about, 'index.html')));
  }
});

test('robots.txt lets crawlers fetch /_astro/', () => {
  const robots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');
  assert.doesNotMatch(robots, /^Disallow: \/_astro\//m);
  assert.equal(robots.match(/^Disallow: \/api\/\s*$/gm).length, 2);
  assert.equal(robots.match(/^Disallow: \/_image\s*$/gm).length, 2);
});

test('the home declares no self-served star ratings', built, () => {
  for (const path of ['.', 'en']) assert.doesNotMatch(html(path), /aggregateRating/);
});

test('Spanish landing pages show photos with alt text; the gift page is Spanish-only', built, () => {
  for (const slug of ['retratos-de-mascotas', 'retratos-perros', 'retratos-gatos', 'retrato-mascota-fallecida']) {
    const body = html(slug).match(/<main[\s\S]*<\/main>/)[0];
    const photos = [...body.matchAll(/<img\b[^>]*\balt="[^"]+"/g)];
    assert.ok(photos.length >= 2, `${slug}: ${photos.length} photos`);
  }
  const url = `${SITE}/regalos-para-amantes-de-mascotas/`;
  assert.deepEqual(hreflangs(html('regalos-para-amantes-de-mascotas')), { 'es-CO': url, 'x-default': url });
});
