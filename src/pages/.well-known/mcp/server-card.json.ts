import type { APIRoute } from 'astro';
import { business } from '../../../data/business';
import {
  LATEST_PROTOCOL_VERSION,
  MCP_ENDPOINT,
  serverInfo,
  serverInstructions,
  SUPPORTED_PROTOCOL_VERSIONS,
} from '../../../lib/mcp/server';
import { toolDefinitions } from '../../../lib/mcp/tools';

export const prerender = true;

/** MCP Server Card (SEP-1649) for the read-only server at /api/mcp/. */
export const GET: APIRoute = () => {
  const card = {
    $schema: 'https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json',
    serverInfo,
    description:
      'Read-only MCP server for Sac_Artx, a studio in Colombia that hand-paints custom pet portraits: prices in COP, products, FAQ and how to order.',
    protocolVersion: LATEST_PROTOCOL_VERSION,
    supportedProtocolVersions: SUPPORTED_PROTOCOL_VERSIONS,
    endpoint: MCP_ENDPOINT,
    transport: { type: 'streamable-http', url: MCP_ENDPOINT },
    capabilities: { tools: { listChanged: false } },
    authentication: { required: false },
    instructions: serverInstructions,
    tools: toolDefinitions.map(({ name, title, description }) => ({ name, title, description })),
    documentationUrl: `${business.site}/llms.txt`,
  };
  return new Response(JSON.stringify(card, null, 2), {
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
  });
};
