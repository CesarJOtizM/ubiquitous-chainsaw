/**
 * Stateless, read-only MCP server (Streamable HTTP, JSON responses only).
 * Hand-rolled JSON-RPC 2.0 without the SDK: initialize, ping, tools/list and
 * tools/call. The API route is a thin adapter around handleMcp().
 */
import { business } from '../../data/business';
import { callTool, InvalidParamsError, toolDefinitions } from './tools';

export const SUPPORTED_PROTOCOL_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'] as const;
export const LATEST_PROTOCOL_VERSION = SUPPORTED_PROTOCOL_VERSIONS[0];

export const serverInfo = { name: 'sacartx', title: 'Sac_Artx', version: '1.0.0' } as const;

export const MCP_PATH = '/api/mcp/';
export const MCP_ENDPOINT = `${business.site}${MCP_PATH}`;

export const serverInstructions =
  'Read-only information about Sac_Artx, a studio in Colombia that hand-paints custom acrylic pet portraits, ' +
  'acrylic bases, phone cases and magnetic mini canvases. Use get_prices, list_products, get_faq and how_to_order ' +
  '(lang "es" or "en"). Prices are in Colombian pesos (COP). This server cannot place orders or send messages: ' +
  `quotes are requested at ${business.site}/#contacto or on WhatsApp.`;

export type McpResponse = { status: number; json?: unknown };

type JsonRpcId = string | number | null;

const PARSE_ERROR = -32700;
const INVALID_REQUEST = -32600;
const METHOD_NOT_FOUND = -32601;
const INVALID_PARAMS = -32602;

const error = (id: JsonRpcId, code: number, message: string): McpResponse => ({
  status: 200,
  json: { jsonrpc: '2.0', id, error: { code, message } },
});

const result = (id: JsonRpcId, value: unknown): McpResponse => ({
  status: 200,
  json: { jsonrpc: '2.0', id, result: value },
});

/** Sentinel for a body that was not valid JSON. */
export const MALFORMED_JSON = Symbol('malformed-json');

export function parseError(): McpResponse {
  return error(null, PARSE_ERROR, 'Parse error');
}

function isId(value: unknown): value is string | number {
  return typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value));
}

function negotiateVersion(params: unknown): string {
  const requested =
    params && typeof params === 'object' ? (params as Record<string, unknown>).protocolVersion : undefined;
  return typeof requested === 'string' &&
    (SUPPORTED_PROTOCOL_VERSIONS as readonly string[]).includes(requested)
    ? requested
    : LATEST_PROTOCOL_VERSION;
}

/** Dispatch one parsed JSON-RPC message. Pure: no I/O, no side effects. */
export function handleMcp(body: unknown): McpResponse {
  if (body === MALFORMED_JSON) return parseError();
  if (Array.isArray(body)) {
    return error(null, INVALID_REQUEST, 'Batch requests are not supported');
  }
  if (!body || typeof body !== 'object') return error(null, INVALID_REQUEST, 'Invalid Request');

  const message = body as Record<string, unknown>;
  const hasId = Object.hasOwn(message, 'id');
  const id: JsonRpcId = isId(message.id) ? message.id : null;

  if (message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
    // A response sent by the client (result/error, no method) needs no reply.
    if (message.jsonrpc === '2.0' && hasId && ('result' in message || 'error' in message)) {
      return { status: 202 };
    }
    return error(id, INVALID_REQUEST, 'Invalid Request');
  }
  if (hasId && message.id !== null && !isId(message.id)) {
    return error(null, INVALID_REQUEST, 'Invalid Request');
  }

  // Notification: no id, no response body.
  if (!hasId) return { status: 202 };

  const { method, params } = message;
  switch (method) {
    case 'initialize':
      return result(id, {
        protocolVersion: negotiateVersion(params),
        capabilities: { tools: { listChanged: false } },
        serverInfo,
        instructions: serverInstructions,
      });
    case 'ping':
      return result(id, {});
    case 'tools/list':
      return result(id, { tools: toolDefinitions });
    case 'tools/call': {
      if (!params || typeof params !== 'object' || Array.isArray(params)) {
        return error(id, INVALID_PARAMS, 'params must be an object with a tool name');
      }
      const call = params as Record<string, unknown>;
      try {
        return result(id, callTool(call.name, call.arguments));
      } catch (err) {
        if (err instanceof InvalidParamsError) return error(id, INVALID_PARAMS, err.message);
        return result(id, {
          content: [{ type: 'text', text: 'The tool failed to build its answer.' }],
          isError: true,
        });
      }
    }
    default:
      return error(id, METHOD_NOT_FOUND, `Method not found: ${method}`);
  }
}
