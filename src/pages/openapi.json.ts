import type { APIRoute } from 'astro';
import { openApiDocument } from '../lib/api-catalog';

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(JSON.stringify(openApiDocument(), null, 2), {
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
  });
