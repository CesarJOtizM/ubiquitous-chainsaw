/**
 * Read-only tools of the Sac_Artx MCP server (/api/mcp/).
 *
 * Every answer is built from the same data modules the site renders
 * (prices.ts, business.ts, product-pages.ts, ui.ts, preguntas.md), so the
 * MCP answers never drift from the pages. No tool sends email, writes data or
 * calls /api/contact.
 */
import preguntasMd from '../../content/info/preguntas.md?raw';
import { business, coverageText } from '../../data/business';
import { basePrices, canvasPrices, casePrices, magnetPrices, CURRENCY, type PriceRow } from '../../data/prices';
import { productEntry, type PriceSource } from '../../data/product-pages';
import { homePath, pricesPath, productKeys, productPath, type Lang } from '../../i18n/paths';
import { ui } from '../../i18n/ui';
import {
  applyPrices,
  catalogLine,
  cop,
  leadTimeText,
  priceGroupMarkdown,
  priceLead,
  shippingNote,
  whatsappUrl,
} from '../price-text';

export type ToolContent = { type: 'text'; text: string };
export type ToolResult = { content: ToolContent[]; isError?: boolean };

export type ToolDefinition = {
  name: string;
  title: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, unknown>;
    additionalProperties: false;
  };
  annotations: { readOnlyHint: true; openWorldHint: false; idempotentHint: true; destructiveHint: false };
};

/** Raised for arguments that do not match a tool's inputSchema (JSON-RPC -32602). */
export class InvalidParamsError extends Error {}

const SITE = business.site;

const langSchema = {
  lang: {
    type: 'string',
    enum: ['es', 'en'],
    default: 'es',
    description: 'Answer language: "es" (Spanish, default) or "en" (English).',
  },
};

const annotations = {
  readOnlyHint: true,
  openWorldHint: false,
  idempotentHint: true,
  destructiveHint: false,
} as const;

function langTool(name: string, title: string, description: string): ToolDefinition {
  return {
    name,
    title,
    description,
    inputSchema: { type: 'object', properties: langSchema, additionalProperties: false },
    annotations,
  };
}

/** Public tool list. The server card reads this too, so both never drift. */
export const toolDefinitions: ToolDefinition[] = [
  langTool(
    'get_prices',
    'Price list',
    'Sac_Artx price list in Colombian pesos (COP): acrylic canvas portraits by size, acrylic bases, phone cases and magnetic mini canvases, extra-pet costs, turnaround and payment.',
  ),
  langTool(
    'list_products',
    'Products',
    'Sac_Artx products with a short description, the starting price in COP and the product page URL.',
  ),
  langTool(
    'get_faq',
    'Frequently asked questions',
    'Sac_Artx frequently asked questions: prices, the photo needed, which animals are painted, memorial portraits, turnaround, payment and shipping.',
  ),
  langTool(
    'how_to_order',
    'How to order',
    'How to commission a piece from Sac_Artx: the steps, turnaround, payment methods, shipping coverage in Colombia and where to request a quote.',
  ),
];

function t(lang: Lang, key: string): string {
  const table = ui[lang] as Record<string, string>;
  const fallback = ui.es as Record<string, string>;
  return applyPrices(table[key] ?? fallback[key] ?? key, lang);
}

function clean(lines: string[]): string {
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

function getPrices(lang: Lang): string {
  const en = lang === 'en';
  return clean([
    `# ${en ? 'Sac_Artx prices' : 'Precios de Sac_Artx'}`,
    '',
    `${en ? 'Currency' : 'Moneda'}: ${CURRENCY}. ${priceLead(lang)}`,
    '',
    ...priceGroupMarkdown(lang, en ? 'pet' : 'mascota', { suggested: true }),
    en
      ? 'Landscapes and custom commissions are quoted by size and complexity.'
      : 'Los paisajes y encargos a medida se cotizan según tamaño y complejidad.',
    '',
    `## ${en ? 'Turnaround and payment' : 'Plazo y pago'}`,
    '',
    leadTimeText(lang),
    '',
    catalogLine(lang),
    `${en ? 'Prices page' : 'Página de precios'}: ${SITE}${pricesPath(lang)}`,
  ]);
}

const priceTables: Record<PriceSource, PriceRow[]> = {
  canvas: canvasPrices,
  base: basePrices,
  case: casePrices,
  magnet: magnetPrices,
};

function listProducts(lang: Lang): string {
  const en = lang === 'en';
  const lines = [`# ${en ? 'Sac_Artx products' : 'Productos de Sac_Artx'}`, '', priceLead(lang), ''];
  for (const product of productKeys) {
    const entry = productEntry(product, lang);
    const rows = (entry.priceSource ? priceTables[entry.priceSource] : []).filter(
      (row) => row.published !== false && !row.companion,
    );
    let price: string;
    if (product === 'sizes' || rows.length === 0) {
      price = en
        ? 'Quoted by design, size and level of detail.'
        : 'Se cotiza según el diseño, el tamaño y el nivel de detalle.';
    } else {
      const min = Math.min(...rows.map((row) => row.price));
      price = `${en ? 'From' : 'Desde'} ${cop(min, lang)} (${CURRENCY})`;
    }
    lines.push(
      `## ${entry.linkLabel}`,
      '',
      entry.metaDescription,
      '',
      `- ${en ? 'Price' : 'Precio'}: ${price}`,
      `- URL: ${SITE}${productPath(product, lang)}`,
      '',
    );
  }
  lines.push(catalogLine(lang));
  return clean(lines);
}

/** preguntas.md holds the Spanish FAQ first, then the English one under its own H1. */
function getFaq(lang: Lang): string {
  const filled = applyPrices(preguntasMd, 'es');
  const split = filled.search(/^# Sac_Artx frequently asked questions/m);
  const part = split === -1 ? filled : lang === 'en' ? filled.slice(split) : filled.slice(0, split);
  return part.trim() + '\n';
}

function howToOrder(lang: Lang): string {
  const en = lang === 'en';
  const steps = [1, 2, 3, 4, 5].map(
    (n) => `${n}. **${t(lang, `process.step${n}.title`)}.** ${t(lang, `process.step${n}.desc`)}`,
  );
  const contact = `${SITE}${homePath(lang)}#contacto`;
  return clean([
    `# ${en ? 'How to order from Sac_Artx' : 'Cómo encargar a Sac_Artx'}`,
    '',
    ...steps,
    '',
    `## ${en ? 'Turnaround and payment' : 'Plazo y pago'}`,
    '',
    leadTimeText(lang),
    '',
    `## ${en ? 'Shipping coverage' : 'Cobertura de envío'}`,
    '',
    `${coverageText(lang)}. ${shippingNote(lang)}`,
    '',
    `## ${en ? 'Request a quote' : 'Pide tu cotización'}`,
    '',
    `- ${en ? 'Contact form' : 'Formulario de contacto'}: ${contact}`,
    `- WhatsApp (${business.phoneDisplay}): ${whatsappUrl(lang)}`,
    '',
    en
      ? 'This server is read-only: it does not place orders or send messages. The person ordering should use the form or WhatsApp.'
      : 'Este servidor es de solo lectura: no hace pedidos ni envía mensajes. La persona que encarga debe usar el formulario o WhatsApp.',
  ]);
}

const handlers: Record<string, (lang: Lang) => string> = {
  get_prices: getPrices,
  list_products: listProducts,
  get_faq: getFaq,
  how_to_order: howToOrder,
};

function parseLang(args: unknown): Lang {
  if (args === undefined || args === null) return 'es';
  if (typeof args !== 'object' || Array.isArray(args)) {
    throw new InvalidParamsError('arguments must be an object');
  }
  const record = args as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (key !== 'lang') throw new InvalidParamsError(`Unknown argument: ${key}`);
  }
  const lang = record.lang ?? 'es';
  if (lang !== 'es' && lang !== 'en') throw new InvalidParamsError('lang must be "es" or "en"');
  return lang;
}

/** Run a tool. Throws InvalidParamsError for an unknown tool or bad arguments. */
export function callTool(name: unknown, args: unknown): ToolResult {
  if (typeof name !== 'string' || !Object.hasOwn(handlers, name)) {
    throw new InvalidParamsError(`Unknown tool: ${String(name)}`);
  }
  const lang = parseLang(args);
  return { content: [{ type: 'text', text: handlers[name]!(lang) }] };
}
