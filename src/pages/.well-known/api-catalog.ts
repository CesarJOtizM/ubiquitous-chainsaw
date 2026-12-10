import type { APIRoute } from 'astro';
import { apiCatalog } from '../../lib/api-catalog';

export const prerender = true;

/** RFC 9727. On Vercel the prerendered file's Content-Type comes from vercel.json. */
export const GET: APIRoute = () =>
  new Response(JSON.stringify(apiCatalog(), null, 2), {
    headers: { 'Content-Type': 'application/linkset+json', 'Access-Control-Allow-Origin': '*' },
  });
