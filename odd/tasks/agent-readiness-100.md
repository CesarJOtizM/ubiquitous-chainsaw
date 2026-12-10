# Feature: Agent readiness to 100 — sacartx.art

isitagentready.com scores 12 checks; sacartx.art passes 8/12 (67) after PR #19.
This feature closes the 4 remaining scored checks without publishing false metadata.
Branch `feat/agent-readiness-100`. Validate with `POST https://isitagentready.com/api/scan`.

## Specs

- S1 (markdownNegotiation) — "Return HTML responses as markdown when agents request it":
  "requests with Accept: text/markdown return a markdown version of your HTML response while
  HTML stays the default for browsers. Confirm the response uses Content-Type: text/markdown
  (and x-markdown-tokens if available)." Decision: no runtime middleware; a post-build step
  inserts header-conditioned routes before the filesystem in `.vercel/output/config.json`,
  mapping each HTML page to its existing `/info/<slug>.md`, with `Vary: Accept`.
- S2 (apiCatalog) — "Create /.well-known/api-catalog returning application/linkset+json with a
  "linkset" array. Each entry should include an "anchor" URL for the API and link relations for
  service-desc (OpenAPI spec), service-doc (documentation), and status (health endpoint)."
  Decision: describe only the existing public product feeds (`/feeds/*`) with an OpenAPI
  document; `/api/contact` is not published.
- S3 (mcpServerCard) — "Serve an MCP Server Card (SEP-1649) at /.well-known/mcp/server-card.json
  with serverInfo (name, version), transport endpoint, and capabilities." Decision: build a real
  read-only MCP server (Streamable HTTP, stateless) exposing catalog, prices, FAQ and how to order.
  No new dependency: hand-rolled JSON-RPC 2.0 (initialize, ping, tools/list, tools/call,
  notifications → 202). Endpoint `/api/mcp/` (trailingSlash: always). Card lists it; ai-catalog
  gains an entry for the card.
- S4 (dnsAid) — "Publish DNS for AI Discovery (DNS-AID) records under your domain, for example
  _index._agents.example.com or _a2a._agents.example.com, using ServiceMode SVCB/HTTPS records
  with alpn and endpoint parameters. Sign the public discovery zone with DNSSEC so validating
  resolvers return authenticated data." Constraint: DNS is on Vercel DNS (no DNSSEC); requires the
  owner to move DNS to a provider with SVCB + DNSSEC (Cloudflare). Depends on S3.

## Tasks

- T1 — S1 — inline — commit: ecfe576 (unit tests 4/4; live routing verified at deploy)
- T2 — S2 — worker (context backstop) — commit: 8d31bd0 (api-catalog tests 3/3 after build)
- T3 — S3 — worker (context backstop) — commit: 9742c69 (MCP contract tests 15 pass/1 skip on astro dev)
- T4 — S4 — owner action (DNS migration) + records prepared by agent — commit: n/a (DNS only; verified L8)

## Log

- L1 (user, verbatim): "genial subimos a 67 podemo revisar de nuevo y ver que mas podemos mejorar
  [...pasted isitagentready recommendations: DNS-AID, Markdown negotiation, API Catalog, MCP Server
  Card, x402, MPP, UCP, ACP...] hagmos un plnma con todas para estar mas cerca del 100"
- L2 (user decision): selected all four: 1. Markdown negotiation (post-build), 2. API Catalog con
  los feeds, 3. Servidor MCP de solo lectura + card, 4. DNS-AID (migrar DNS a Cloudflare).
- L3 (evidence): scan 2026-12-10 — pass: robotsTxt, sitemap, linkHeaders, robotsTxtAiRules,
  contentSignals, agentSkills, webMcp, ard; fail scored: dnsAid, markdownNegotiation, apiCatalog,
  mcpServerCard. NS = ns1/ns2.vercel-dns.com, no DS record.
- L4 (evidence): all 42 static HTML pages declare <link rel="alternate" type="text/markdown">;
  T1 derives the mapping from it. vercel CLI is broken locally; registrar Name.com; DNS records:
  apex A 64.29.17.65/216.198.79.1, wildcard A, CAA letsencrypt/pki.goog/sectigo, no MX/TXT seen.
- L5 (slice): branch passed ~400 authored lines after T2 (448); T3 adds ~610. Deliver as one PR with
  per-task commits (T1 ecfe576, T2 8d31bd0, T3) so review can go commit by commit.
- L6 (evidence): PR #20 merged (467187b), production deploy ok. curl on sacartx.art: Accept
  text/markdown on /, /precios/, /en/, /blog/ → 200 text/markdown, Vary: Accept, X-Markdown-Tokens;
  default / stays text/html with Vary: Accept; /.well-known/api-catalog → application/linkset+json +
  ACAO *; /api/mcp/ initialize/tools/list/get_prices OK, OPTIONS 204; server card 200.
  Scan: level 4 Agent-Integrated, 11/12 scored pass; only dnsAid fails. T1-T3 verified (S1-S3 pass).
- L7 (T4 status): blocked on owner — move DNS from Vercel DNS to Cloudflare, enable DNSSEC, add DS at
  Name.com, then publish _index._agents / _mcp._agents SVCB records.
- L8 (evidence): DNS moved to Cloudflare (ajay/arushi), DS 2371 13 2 at .art, zone signed; record
  `_index._agents.sacartx.art HTTPS 1 sacartx.art. alpn=h2 port=443` validates AD=true on dns.google.
  cloudflare-dns.com (scanner resolver) still served the old Vercel zone (Vercel NS TTL 86400); purged
  1.1.1.1 cache (NS, DNSKEY, DS, HTTPS, SVCB) → AD=true. Scan: dnsAid pass, dnssecValidated true.
  Note: wildcard CNAME *.sacartx.art → cname.vercel-dns-017.com also matches _mcp/_a2a._agents.
