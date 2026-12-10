/**
 * Search for Agents: a site-wide keyword search over the same markdown twins
 * served at /info/<slug>.md, so agents can find content in one request
 * instead of crawling. Served at GET /.well-known/search?q={query}.
 *
 * Pure module (no Astro imports) so Node can unit-test it directly.
 * Spec: https://developers.cloudflare.com/ai-search/how-to/search-for-agents/
 */

const SITE = 'https://sacartx.art';

export const SEARCH_PATH = '/.well-known/search';
export const SEARCH_ENDPOINT = `${SITE}${SEARCH_PATH}?q={query}`;
export const SEARCH_MAX_QUERY = 200;
export const SEARCH_DEFAULT_LIMIT = 8;

export const agentAdvertisement = {
  instructions:
    'Use this search API to find relevant content across this site with keywords or natural-language queries, instead of crawling individual pages. Results are returned in Markdown.',
  endpoint: SEARCH_ENDPOINT,
  method: 'GET',
  documentation: 'https://developers.cloudflare.com/ai-search/how-to/search-for-agents/',
} as const;

/** YAML front-matter block that advertises the endpoint in markdown responses. */
export function agentFrontMatter(): string {
  const lines = Object.entries(agentAdvertisement).map(([key, value]) => `  ${key}: ${JSON.stringify(value)}`);
  return ['---', 'agent:', ...lines, '---', '', ''].join('\n');
}

export type SearchDoc = { slug: string; markdown: string };

type Section = {
  title: string;
  heading: string;
  url: string;
  markdownUrl: string;
  text: string;
  titleTokens: string[];
  headingTokens: string[];
  bodyTokens: string[];
};

export type SearchIndex = Section[];

export type SearchResult = {
  title: string;
  heading: string;
  url: string;
  markdownUrl: string;
  snippet: string;
  score: number;
};

const STOPWORDS = new Set(
  (
    'a al como con de del el en es la las lo los mi mis o para por que se su sus tu un una uno y ' +
    'an and are as at be by can do does for from how i in is it my of on or the to what with you your'
  ).split(' '),
);

const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Crude plural stemming shared by Spanish and English: perros → perro, fundas → funda. */
const stem = (word: string) => (word.length > 4 ? word.replace(/(es|s)$/, '') : word);

function tokenize(text: string): string[] {
  return fold(text)
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1)
    .map(stem);
}

function queryTerms(query: string): string[] {
  const words = fold(query)
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1);
  const meaningful = words.filter((word) => !STOPWORDS.has(word));
  return [...new Set((meaningful.length ? meaningful : words).map(stem))];
}

const CITE = /^>\s*(?:Cite this page|Citar esta página):\s*(\S+)/m;

/** Splits each document into its intro and its `##` sections. */
export function buildSearchIndex(docs: SearchDoc[]): SearchIndex {
  const sections: Section[] = [];
  for (const doc of docs) {
    const markdownUrl = `${SITE}/info/${doc.slug}.md`;
    const url = doc.markdown.match(CITE)?.[1] ?? markdownUrl;
    const title = doc.markdown.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? doc.slug;
    const parts = doc.markdown.split(/^(?=##\s)/m);
    for (const part of parts) {
      const isSection = part.startsWith('## ');
      const heading = isSection ? part.slice(3, part.indexOf('\n') === -1 ? undefined : part.indexOf('\n')).trim() : '';
      const body = (isSection ? part.slice(part.indexOf('\n') + 1) : part)
        .replace(/^#\s+.+$/m, '')
        .replace(CITE, '')
        .trim();
      if (!body && !heading) continue;
      sections.push({
        title,
        heading,
        url,
        markdownUrl,
        text: body,
        titleTokens: tokenize(title),
        headingTokens: tokenize(heading),
        bodyTokens: tokenize(body),
      });
    }
  }
  return sections;
}

const count = (tokens: string[], term: string) => tokens.reduce((n, token) => n + (token === term ? 1 : 0), 0);

function snippet(text: string, max = 600): string {
  const plain = text.replace(/\n{3,}/g, '\n\n').trim();
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 40)).trimEnd()} …`;
}

/** Ranks sections by term hits (title and heading weigh more) and query coverage. */
export function searchIndex(index: SearchIndex, query: string, limit = SEARCH_DEFAULT_LIMIT): SearchResult[] {
  const terms = queryTerms(query);
  if (terms.length === 0) return [];
  const scored: SearchResult[] = [];
  for (const section of index) {
    let score = 0;
    let matched = 0;
    for (const term of terms) {
      const hits =
        count(section.titleTokens, term) * 3 +
        count(section.headingTokens, term) * 4 +
        Math.min(count(section.bodyTokens, term), 5);
      if (hits > 0) matched += 1;
      score += hits;
    }
    if (score === 0) continue;
    const coverage = matched / terms.length;
    scored.push({
      title: section.title,
      heading: section.heading,
      url: section.url,
      markdownUrl: section.markdownUrl,
      snippet: snippet(section.text),
      score: Math.round(score * coverage * coverage * 100) / 100,
    });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, Math.max(1, limit));
}

/** Markdown body; the heading lets scanners tell results from an ordinary page. */
export function renderResults(query: string, results: SearchResult[]): string {
  const lines = [`# Search results for: ${JSON.stringify(query)}`, ''];
  if (results.length === 0) {
    lines.push(
      'No results. Try other keywords, in Spanish or English, or read the site summary at',
      `${SITE}/llms.txt`,
      '',
    );
    return lines.join('\n');
  }
  results.forEach((result, i) => {
    const name = result.heading ? `${result.title} — ${result.heading}` : result.title;
    lines.push(
      `## ${i + 1}. ${name}`,
      '',
      `URL: ${result.url}`,
      `Markdown: ${result.markdownUrl}`,
      `Score: ${result.score}`,
      '',
      result.snippet,
      '',
      '---',
      '',
    );
  });
  return lines.join('\n');
}

/** Error body for a missing or invalid query. */
export function usageMarkdown(reason: string): string {
  return [
    '# Search for Agents',
    '',
    reason,
    '',
    `Usage: GET ${SEARCH_ENDPOINT}`,
    `Example: ${SITE}${SEARCH_PATH}?q=${encodeURIComponent('precio retrato de perro')}`,
    '',
  ].join('\n');
}
