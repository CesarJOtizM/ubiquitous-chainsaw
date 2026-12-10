import type { APIRoute } from 'astro';
import { agentSkillsIndex } from '../../../lib/agent-discovery';

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(JSON.stringify(agentSkillsIndex(), null, 2), {
    headers: { 'Content-Type': 'application/json' },
  });
