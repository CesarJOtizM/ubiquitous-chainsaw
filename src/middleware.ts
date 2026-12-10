import { defineMiddleware } from 'astro:middleware';
import { SEARCH_PATH } from './lib/site-search';

/**
 * Agents call GET /.well-known/search?q=... without a trailing slash. With
 * `trailingSlash: 'always'` no route matches that URL (Vercel skips the slash
 * redirect for /.well-known), so it is answered here before the 404 page.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  if (context.url.pathname === SEARCH_PATH && context.request.method === 'GET') {
    const { searchResponse } = await import('./lib/search-endpoint');
    return searchResponse(context.url);
  }
  return next();
});
