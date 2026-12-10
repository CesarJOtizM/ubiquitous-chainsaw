/**
 * API catalog (RFC 9727) and OpenAPI 3.1 description of the public product feeds.
 * Only the prerendered files under /feeds/ are described; /api/contact is not public API.
 * Column lists come from the feed builders, so the description cannot drift from the files.
 */
import { business } from '../data/business';
import { MERCHANT_FEED_COLUMNS } from './merchant-product-feed';
import { OPENAI_FEED_COLUMNS } from './openai-product-feed';

const SITE = business.site;

const CSV = 'text/csv';
const TSV = 'text/tab-separated-values';

interface FeedSpec {
  path: string;
  type: typeof CSV | typeof TSV;
  summary: string;
  columns: readonly string[];
}

const OPENAI_FORMAT = 'OpenAI product feed (CSV, UTF-8, comma-separated, header row).';

const FEEDS: readonly FeedSpec[] = [
  { path: '/feeds/productos.csv', type: CSV, summary: 'Full catalog with published COP prices', columns: OPENAI_FEED_COLUMNS },
  { path: '/feeds/cuadros.csv', type: CSV, summary: 'Canvas pet portraits', columns: OPENAI_FEED_COLUMNS },
  { path: '/feeds/bases-acrilicas.csv', type: CSV, summary: 'Acrylic (methacrylate) base pet portraits', columns: OPENAI_FEED_COLUMNS },
  { path: '/feeds/fundas.csv', type: CSV, summary: 'Custom phone cases', columns: OPENAI_FEED_COLUMNS },
  { path: '/feeds/minilienzos.csv', type: CSV, summary: 'Magnetic mini canvases', columns: OPENAI_FEED_COLUMNS },
  { path: '/feeds/merchant.tsv', type: TSV, summary: 'Google Merchant Center product file for the whole catalog', columns: MERCHANT_FEED_COLUMNS },
];

function operation(feed: FeedSpec) {
  const format =
    feed.type === CSV
      ? OPENAI_FORMAT
      : 'Google Merchant Center product data (TSV, UTF-8, tab-separated, header row).';
  return {
    get: {
      operationId: feed.path.replace(/^\/feeds\//, '').replace(/[^a-z0-9]+/gi, '_'),
      summary: feed.summary,
      description: `${format} Columns: ${feed.columns.join(', ')}. Prices are in COP; quoted work is not listed.`,
      responses: {
        '200': {
          description: `${feed.summary} (${feed.columns.length} columns)`,
          content: {
            [feed.type]: {
              schema: { type: 'string' },
              'x-columns': [...feed.columns],
            },
          },
        },
      },
    },
  };
}

export function openApiDocument() {
  return {
    openapi: '3.1.0',
    info: {
      title: 'Sac_Artx product feeds',
      version: '1.0.0',
      description:
        'Read-only product feeds for Sac_Artx hand-painted pet portraits and phone cases. Static files, no authentication.',
    },
    servers: [{ url: SITE }],
    paths: Object.fromEntries(FEEDS.map((feed) => [feed.path, operation(feed)])),
  };
}

/** RFC 9727 linkset (RFC 9264 JSON). No status relation: there is no health endpoint. */
export function apiCatalog() {
  return {
    linkset: [
      {
        anchor: `${SITE}/feeds/`,
        'service-desc': [{ href: `${SITE}/openapi.json`, type: 'application/vnd.oai.openapi+json;version=3.1' }],
        'service-doc': [{ href: `${SITE}/llms.txt`, type: 'text/markdown' }],
      },
    ],
  };
}
