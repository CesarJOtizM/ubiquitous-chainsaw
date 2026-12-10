import { createHash } from 'node:crypto';
import { business } from '../data/business';

/**
 * Agent discovery documents served under /.well-known/:
 * - agent-skills/index.json (Agent Skills Discovery RFC v0.2.0)
 * - agent-skills/request-quote/SKILL.md
 * - ai-catalog.json (ARD / ai-catalog)
 *
 * Everything here describes resources the site already serves. The skill
 * points agents at the WebMCP form, never at the internal /api/ endpoint.
 */

const SITE = business.site;
const HOST = new URL(SITE).host;
const abs = (path: string) => `${SITE}${path}`;

export const QUOTE_SKILL_PATH = '/.well-known/agent-skills/request-quote/SKILL.md';

export const quoteSkillMarkdown = `---
name: request-quote
description: Request a quote for a hand-painted custom pet portrait, landscape or personalized phone case from Sac_Artx, a studio in Colombia.
---

# Request a quote from Sac_Artx

Sac_Artx is a studio in Colombia that hand-paints custom acrylic pet portraits,
landscapes and personalized phone cases. The studio replies by email within
24 to 48 hours.

## Read before asking

- Site summary: ${abs('/llms.txt')}
- Prices (English): ${abs('/info/prices.md')}
- Prices (Spanish): ${abs('/info/precios.md')}
- Frequently asked questions (Spanish): ${abs('/info/preguntas.md')}

## Send the request

The contact form on ${abs('/#contacto')} (English: ${abs('/en/#contacto')}) is a
WebMCP declarative tool named \`request_custom_artwork_quote\`. Its fields:

| Field | Required | Value |
| --- | --- | --- |
| \`nombre\` | yes | Full name of the person requesting the quote |
| \`contacto\` | yes | Email address where Sac_Artx should send the reply |
| \`servicio\` | yes | \`retrato\` (pet portrait), \`paisaje\` (landscape), \`funda\` (phone case) or \`otro\` |
| \`mensaje\` | no | Animal type, number of pets, preferred size, deadline or any other detail |

Submitting the tool returns whether the request was sent. Only submit with the
user's own name and email, after the user confirms the details. Do not call the
site's internal /api/ endpoints directly.
`;

const sha256 = (text: string) => createHash('sha256').update(text, 'utf8').digest('hex');

export function agentSkillsIndex() {
  return {
    $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
    skills: [
      {
        name: 'request-quote',
        type: 'skill-md',
        description:
          'Request a quote for a hand-painted custom pet portrait, landscape or personalized phone case from Sac_Artx, a studio in Colombia.',
        url: QUOTE_SKILL_PATH,
        digest: `sha256:${sha256(quoteSkillMarkdown)}`,
      },
    ],
  };
}

const urn = (namespace: string, name: string) => `urn:air:${HOST}:${namespace}:${name}`;

export function aiCatalog() {
  return {
    specVersion: '1.0',
    host: { displayName: business.name, identifier: `did:web:${HOST}` },
    entries: [
      {
        identifier: urn('docs', 'llms-txt'),
        displayName: 'Sac_Artx site summary for language models',
        type: 'text/markdown',
        url: abs('/llms.txt'),
        representativeQueries: [
          'who paints custom pet portraits in Colombia',
          'what does Sac_Artx sell',
          'hand-painted acrylic pet portrait studio',
        ],
      },
      {
        identifier: urn('docs', 'prices'),
        displayName: 'Sac_Artx prices',
        type: 'text/markdown',
        url: abs('/info/prices.md'),
        representativeQueries: [
          'how much does a custom pet portrait cost in Colombia',
          'Sac_Artx portrait prices by size',
          'price of a personalized phone case',
        ],
      },
      {
        identifier: urn('docs', 'faq'),
        displayName: 'Sac_Artx frequently asked questions (Spanish)',
        type: 'text/markdown',
        url: abs('/info/preguntas.md'),
        representativeQueries: [
          'how long does a pet portrait take',
          'which photo works best for a pet portrait',
          'does Sac_Artx ship outside Colombia',
        ],
      },
      {
        identifier: urn('skill', 'request-quote'),
        displayName: 'Request a quote from Sac_Artx',
        type: 'text/markdown',
        url: abs(QUOTE_SKILL_PATH),
        representativeQueries: [
          'order a custom portrait of my dog',
          'request a quote for a cat portrait',
          'commission a hand-painted landscape',
        ],
      },
      {
        identifier: urn('server', 'mcp'),
        displayName: 'Sac_Artx MCP server',
        type: 'application/mcp-server-card+json',
        url: abs('/.well-known/mcp/server-card.json'),
        representativeQueries: [
          'Sac_Artx prices in COP via MCP',
          'list Sac_Artx products and their starting prices',
          'how to order a custom pet portrait from Sac_Artx',
        ],
      },
    ],
  };
}
