// Contract tests for the read-only MCP server at /api/mcp/.
// They need a running server: set MCP_URL, e.g.
//   MCP_URL=http://localhost:4398/api/mcp/ node --test scripts/mcp.test.mjs
// Without MCP_URL every test is skipped, so `npm test` stays offline.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const URL_ = process.env.MCP_URL;
const skip = URL_ ? false : 'MCP_URL not set';
const CARD_URL = URL_ ? new URL('/.well-known/mcp/server-card.json', URL_).href : '';

const TOOLS = ['get_prices', 'list_products', 'get_faq', 'how_to_order'];

async function post(body, headers = {}) {
  const res = await fetch(URL_, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  const text = await res.text();
  return { res, text, json: text ? JSON.parse(text) : undefined };
}

const rpc = (method, params, id = 1) => post({ jsonrpc: '2.0', id, method, ...(params ? { params } : {}) });

async function callTool(name, args = {}) {
  const { res, json } = await rpc('tools/call', { name, arguments: args });
  assert.equal(res.status, 200);
  return json;
}

function toolText(json) {
  assert.ok(json.result, `expected result, got ${JSON.stringify(json)}`);
  assert.notEqual(json.result.isError, true);
  const [first] = json.result.content;
  assert.equal(first.type, 'text');
  assert.ok(first.text.length > 50);
  return first.text;
}

test('initialize returns protocolVersion, serverInfo and tools capability', { skip }, async () => {
  const { res, json } = await rpc('initialize', {
    protocolVersion: '2025-03-26',
    capabilities: {},
    clientInfo: { name: 'test', version: '0' },
  });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /application\/json/);
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
  assert.equal(json.jsonrpc, '2.0');
  assert.equal(json.id, 1);
  assert.equal(json.result.protocolVersion, '2025-03-26');
  assert.deepEqual(json.result.serverInfo, { name: 'sacartx', title: 'Sac_Artx', version: '1.0.0' });
  assert.ok(json.result.capabilities.tools);
  assert.equal(typeof json.result.instructions, 'string');
});

test('initialize with an unsupported version answers 2025-06-18', { skip }, async () => {
  const { json } = await rpc('initialize', { protocolVersion: '1999-01-01', capabilities: {} });
  assert.equal(json.result.protocolVersion, '2025-06-18');
});

test('notification returns 202 with an empty body', { skip }, async () => {
  const { res, text } = await post(
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { 'Mcp-Protocol-Version': '2025-06-18' },
  );
  assert.equal(res.status, 202);
  assert.equal(text, '');
});

test('ping returns an empty result', { skip }, async () => {
  const { json } = await rpc('ping', undefined, 'p1');
  assert.equal(json.id, 'p1');
  assert.deepEqual(json.result, {});
});

test('tools/list has the four read-only tools with an inputSchema', { skip }, async () => {
  const { json } = await rpc('tools/list');
  const names = json.result.tools.map((t) => t.name).sort();
  assert.deepEqual(names, [...TOOLS].sort());
  for (const tool of json.result.tools) {
    assert.equal(tool.inputSchema.type, 'object');
    assert.equal(typeof tool.description, 'string');
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.equal(tool.annotations.openWorldHint, false);
  }
});

test('get_prices returns COP prices and lead time', { skip }, async () => {
  const es = toolText(await callTool('get_prices'));
  assert.match(es, /COP/);
  assert.match(es, /\$170\.000/);
  assert.match(es, /15 a 20 días hábiles/);
  const en = toolText(await callTool('get_prices', { lang: 'en' }));
  assert.match(en, /COP 170,000/);
  assert.match(en, /15 to 20 business days/);
});

test('list_products returns each product with a URL', { skip }, async () => {
  const text = toolText(await callTool('list_products', { lang: 'en' }));
  assert.match(text, /https:\/\/sacartx\.art\/en\/product\/acrylic-paintings\//);
  assert.match(text, /COP 170,000/);
  const es = toolText(await callTool('list_products'));
  assert.match(es, /https:\/\/sacartx\.art\/producto\/bases-acrilicas\//);
});

test('get_faq returns the FAQ with prices filled in', { skip }, async () => {
  const es = toolText(await callTool('get_faq'));
  assert.match(es, /^# Preguntas frecuentes de Sac_Artx/);
  assert.doesNotMatch(es, /\{(es|en):/);
  assert.doesNotMatch(es, /frequently asked questions/);
  const en = toolText(await callTool('get_faq', { lang: 'en' }));
  assert.match(en, /^# Sac_Artx frequently asked questions/);
  assert.match(en, /COP 170,000/);
});

test('how_to_order explains coverage, payment and contact', { skip }, async () => {
  const text = toolText(await callTool('how_to_order'));
  assert.match(text, /Nequi/);
  assert.match(text, /Bogotá/);
  assert.match(text, /https:\/\/sacartx\.art\/#contacto/);
  assert.match(text, /https:\/\/wa\.me\/573016584401/);
});

test('unknown tool is a -32602 error', { skip }, async () => {
  const { json } = await rpc('tools/call', { name: 'send_email', arguments: {} });
  assert.equal(json.error.code, -32602);
});

test('bad tool arguments are a -32602 error', { skip }, async () => {
  const { json } = await rpc('tools/call', { name: 'get_prices', arguments: { lang: 'fr' } });
  assert.equal(json.error.code, -32602);
});

test('unknown method is -32601', { skip }, async () => {
  const { json } = await rpc('resources/list');
  assert.equal(json.error.code, -32601);
  assert.equal(json.id, 1);
});

test('malformed JSON is -32700 with id null', { skip }, async () => {
  const { json } = await post('{"jsonrpc":');
  assert.equal(json.error.code, -32700);
  assert.equal(json.id, null);
});

test('GET is 405 with Allow: POST', { skip }, async () => {
  const res = await fetch(URL_);
  assert.equal(res.status, 405);
  assert.match(res.headers.get('allow'), /POST/);
});

test('OPTIONS preflight allows the MCP headers', { skip }, async (t) => {
  const res = await fetch(URL_, { method: 'OPTIONS' });
  // `astro dev` (Vite) answers every OPTIONS with its own CORS middleware
  // before the route runs; only a deployed build reaches the OPTIONS handler.
  if (res.headers.get('access-control-allow-methods') === 'GET,HEAD,PUT,PATCH,POST,DELETE') {
    t.skip('Vite dev CORS middleware intercepts OPTIONS');
    return;
  }
  assert.ok(res.status === 204 || res.status === 200);
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
  assert.match(res.headers.get('access-control-allow-headers'), /Mcp-Protocol-Version/i);
});

test('server card lists the endpoint, capabilities and the same tools', { skip }, async () => {
  const res = await fetch(CARD_URL);
  assert.equal(res.status, 200);
  const card = await res.json();
  assert.equal(card.serverInfo.name, 'sacartx');
  assert.equal(card.serverInfo.version, '1.0.0');
  assert.equal(card.endpoint, 'https://sacartx.art/api/mcp/');
  assert.equal(card.transport.type, 'streamable-http');
  assert.equal(card.transport.url, 'https://sacartx.art/api/mcp/');
  assert.deepEqual(card.capabilities.tools, { listChanged: false });
  assert.deepEqual(card.tools.map((t) => t.name).sort(), [...TOOLS].sort());
});
