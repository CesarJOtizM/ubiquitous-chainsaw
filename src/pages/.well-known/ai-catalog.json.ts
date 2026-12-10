import type { APIRoute } from 'astro';
import { aiCatalog } from '../../lib/agent-discovery';

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(JSON.stringify(aiCatalog(), null, 2), {
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
  });
