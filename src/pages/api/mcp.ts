import type { APIRoute } from 'astro';
import { handleMcp, MALFORMED_JSON } from '../../lib/mcp/server';

/** Read-only MCP server (Streamable HTTP, stateless). See src/lib/mcp/. */

const MAX_BODY_BYTES = 64 * 1024;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id',
  'Access-Control-Expose-Headers': 'Mcp-Protocol-Version',
};

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...cors },
  });
}

export const POST: APIRoute = async ({ request }) => {
  const declared = Number(request.headers.get('content-length') ?? '0');
  if (declared > MAX_BODY_BYTES) {
    return json(413, { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Request body too large' } });
  }
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
    return json(413, { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Request body too large' } });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    body = MALFORMED_JSON;
  }

  const res = handleMcp(body);
  if (res.json === undefined) return new Response(null, { status: res.status, headers: cors });
  return json(res.status, res.json);
};

export const OPTIONS: APIRoute = () =>
  new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Max-Age': '86400' } });

export const GET: APIRoute = () =>
  new Response(JSON.stringify({ error: 'Use POST with a JSON-RPC message. Server-sent events are not offered.' }), {
    status: 405,
    headers: { 'Content-Type': 'application/json', Allow: 'POST, OPTIONS', ...cors },
  });
