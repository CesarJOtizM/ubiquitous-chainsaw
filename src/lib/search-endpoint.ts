import { collectInfoDocs } from './info-docs';
import {
  buildSearchIndex,
  renderResults,
  searchIndex,
  usageMarkdown,
  SEARCH_MAX_QUERY,
  type SearchIndex,
} from './site-search';

/**
 * Response for GET /.well-known/search?q={query}. Shared by the page route
 * (`/.well-known/search/`) and src/middleware.ts, which serves the slashless
 * URL agents use: with `trailingSlash: 'always'` no route matches it.
 */

let index: Promise<SearchIndex> | undefined;
const getIndex = () => (index ??= collectInfoDocs().then(buildSearchIndex));

const headers = {
  'Content-Type': 'text/markdown; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  // Results are a tool for agents, not pages to rank.
  'X-Robots-Tag': 'noindex',
};

export async function searchResponse(url: URL): Promise<Response> {
  const query = (url.searchParams.get('q') ?? '').trim();
  if (!query) {
    return new Response(usageMarkdown('Missing query: pass it in the `q` parameter.'), { status: 400, headers });
  }
  if (query.length > SEARCH_MAX_QUERY) {
    return new Response(usageMarkdown(`Query too long: at most ${SEARCH_MAX_QUERY} characters.`), {
      status: 400,
      headers,
    });
  }
  const results = searchIndex(await getIndex(), query);
  return new Response(renderResults(query, results), {
    status: 200,
    headers: { ...headers, 'Cache-Control': 'public, max-age=300, s-maxage=3600' },
  });
}
