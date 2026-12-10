import type { APIRoute } from 'astro';
import { quoteSkillMarkdown } from '../../../../lib/agent-discovery';

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(quoteSkillMarkdown, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
