import type { APIRoute } from 'astro';
import { searchResponse } from '../../lib/search-endpoint';

/** Search for Agents. The slashless /.well-known/search is served by src/middleware.ts. */
export const prerender = false;

export const GET: APIRoute = ({ url }) => searchResponse(url);
