# Feature: SEO, indexing and measurement plan from live metrics

Improvements driven by Search Console (5 Oct – 21 Dec 2026), GA4 (24 Sep – 22 Dec 2026) and
Vercel Analytics (last 30 days). Branch: feat/seo-metrics-plan. The user ran the whole plan
from the checklist "Plan de mejora SEO, indexación y medición" (seo-plan).
User-provided skills (unzipped, not installed): `%TEMP%/seo-skills/<name>/SKILL.md`.

## Specs

- S1 — "Probar y arreglar el evento generate_lead del formulario" (not in GA4 in 90 days).
- S2 — "Enviar en whatsapp_click la página y la posición del botón".
- S3 — "GA4 (panel): filtrar tráfico interno, marcar generate_lead como evento clave y retirar la propiedad vacía Sac_artx" — panel changes need the user's confirmation ("Lo haces tú o lo hago yo en el navegador con tu aprobación").
- S4 — "Reescribir título y descripción de /retrato-mascota-fallecida/" (179 impressions, CTR 0.6 %, pos 8.1). Skill meta-titulos-descripciones: 3 alternatives, the user picks.
- S5 — "Reescribir título y descripción de /catalogo/" (74 impressions, 0 clicks, pos 4.9).
- S6 — "Reescribir título y descripción de /producto/cuadros-en-acrilico/ y del post convertir-foto" (58 and 68 impressions, 0 clicks).
- S7 — "Reforzar Bogotá en /retratos-perros/" (top query: "cuadros de perros personalizados bogotá", 25 impressions, pos 7.6).
- S8 — "Enlazar el post acrílico vs digital desde retratos-de-mascotas y cuadros-en-acrilico" (query "cuadros de mascotas acrilico", pos 13.5). Skill seo-interlinking over pages in position 5-10.
- S9 — "Dar enlaces internos a /en/product/custom-phone-cases/ y pedir indexación en Search Console".
- S10 — "Agregar cuanto-cuesta-un-cuadro-de-tu-mascota a la lista noindex de /info/*.md" (vercel.json).
- S11 — "Auditar el sitemap: redirecciones, noindex, canonicals y páginas que faltan". Skill sitemap.
- S12 — "Auditar y completar los datos estructurados (negocio local, producto, artículo, FAQ)". Skill seo-schema.
- S13 — "Revisar la home en móvil: primer pantallazo, salida a catálogo, precios y WhatsApp" (555 of 761 sessions land on /).
- S14 — "Proponerte los cambios concretos de la home antes de tocarla" — design decision owned by the user; propose, do not change.
- S15 — "Medir home y /catalogo con PageSpeed Insights en móvil" — measure only.
- S16 — "Auditoría técnica completa del sitio (rastreo, Core Web Vitals, E-E-A-T, SEO local)". Skill seo-super-agent.
- S17 — "Hacer el mapa de búsquedas y decidir los próximos posts y páginas". Skill mapa-de-busquedas.
- S18 — "Reescribir en formato citable las páginas que más leen los asistentes de IA". Skill contenido-citable.
- S19 — "Volver a medir a las 4 semanas en Search Console, GA4 y Vercel" (not runnable before ~2027-01-20).

## Tasks

- [x] T1 — S1 — inline — no code change (L8)
- [-] T2 — S2 — dropped: fired by GTM, folded into T3 (L8)
- [ ] T3 — S3 — blocked on user confirmation for GA4 panel changes
- [ ] T4 — S4-S6 — titles/descriptions; alternatives to the user first — commit:
- [x] T5 — S7 — commit: 7ad6044
- [x] T6 — S8-S10 — internal links + noindex — commit: 7ad6044 (Search Console indexing request pending deploy)
- [x] T7 — S11 — sitemap audit — no issue (L11)
- [ ] T8 — S12 — schema audit; T8a = L12 fixes (no user decision), T8b = L13 (waits on user) — T8a commit: a74bf45
- [ ] T9 — S13-S14 — home review + proposal (no change without approval)
- [ ] T10 — S15-S16 — PageSpeed + technical audit (report); T10a = L17 fixes — commit: a74bf45; PageSpeed home mobile = 90 (pagespeed.web.dev), /catalogo/ not measured
- [x] T11 — S17 — search map (report, L14)
- [x] T12 — S18 — citable rewrites (L24) — commit: see git log "citable leads"
- [ ] T13 — S19 — re-measure, not before 2027-01-20

## Log

- L1 — User: "apare quiero que revises las mecricas de google analytic google search console y vercel para ver que mejoras mandamos tambien de seo e indexacion de una vez, quiero que entrer y saques las metricas relvantes o prefieres incarme donde las saco y te paso los csv o capturas"
- L2 — User: "revisa tambien google analytics y hagamos un plan para mejorarlo"
- L3 — User: "tenemose stsa skills que nos peudne ayudar C:\Users\csar-\Downloads\SEO Skills para esto tambien"
- L4 — User ran the whole checklist from step 1 (2026-12-23).
- L5 — Evidence, Search Console: 36 clicks, 1,410 impressions, CTR 2.6 %, pos 7.4; 42 indexed, 13 not (11 /info/*.md noindex by design, 1 redirect error on a no-slash blog URL that now answers 308→200, 1 discovered-not-indexed /en/product/custom-phone-cases/); sitemap OK with 43 URLs.
- L6 — Evidence, GA4 property sacartx (557900254): 761 sessions, 551 users, 20 whatsapp_click, no generate_lead; / is landing for 555 sessions; ig/social 100 sessions + 8 key events; google/organic 50 sessions, 0 key events; AI Assistant 94 sessions. Tag: GTM-KZK6S278 loads GA4 G-DGVQ013LLR.
- L7 — Evidence, Vercel (30 days): 451 visitors, 882 views, bounce 68 %; referrers Instagram 79, Google 27, YouTube 21; Colombia 52 %.
- L8 — T1 result: generate_lead fires on the live site (collect hit observed); /api/contact/ validates input (400 on empty). No code change. T2: whatsapp_click is fired by GTM, not by site code; folded into T3.
- L9 — S10 done in vercel.json (uncommitted at the time of writing).
- L10 — Interlinking proposal for T6 (explorer evidence; line numbers are approximate, locate by content). `paragraphs` in intent-pages.ts render as plain text, so links there go in `links[]`:
  1. src/data/intent-pages.ts (~:109, ES /retratos-de-mascotas/ `links`): anchor "Retrato en acrílico o digital: cuál elegir" → /blog/retrato-mascota-acrilico-vs-digital/
  2. src/data/product-pages.ts (~:119, ES cuadros-en-acrilico FAQ, new item using `link`): Q "¿Es pintura o impresión?" A "Es pintura acrílica sobre lienzo, hecha a mano. Comparo las dos opciones en" + link "retrato de mascota en acrílico vs digital" → same post
  3. src/data/intent-pages.ts (~:159, EN pet-portraits `links`): "Hand-painted phone cases with your pet" → /en/product/custom-phone-cases/
  4. src/content/blog/en/how-i-paint-your-dog-portrait.md (~:53): "Phone case with the dog" → /en/product/custom-phone-cases/
  5. src/content/blog/en/how-i-paint-your-cat-portrait.md (~:53): "custom phone case with your cat" → same
  6. src/content/blog/es/retrato-mascota-acrilico-vs-digital.md (~:77): "cuadros de mascotas en acrílico sobre lienzo" → /producto/cuadros-en-acrilico/
  7. src/content/blog/es/cuanto-cuesta-un-cuadro-de-tu-mascota.md (~:17): "acrílico sobre tela" → /producto/cuadros-en-acrilico/
  8. src/content/blog/es/como-pinto-el-retrato-de-tu-perro.md (~:38, after "alas de ángel"): "cuadros de mascotas fallecidas" → /retrato-mascota-fallecida/
  9. same file (~:44): "cuánto cuesta un cuadro de tu mascota" → /blog/cuanto-cuesta-un-cuadro-de-tu-mascota/
  10. src/content/blog/es/como-elegir-la-mejor-foto.md (~:121): "razones para convertir su foto en arte" → /blog/convertir-foto-de-mascota-en-obra-de-arte/
  11. src/content/blog/es/convertir-foto-de-mascota-en-obra-de-arte.md (~:23): "cuadros de perros personalizados" → /retratos-perros/
  Rule: each link must read naturally inside an existing sentence or as one short added sentence; do not invent facts; if an anchor already links there, skip it.
- L11 — Sitemap audit (T7): no issue. 44/44 URLs 200, self-canonical, no duplicates, none missing, hreflang in sitemap matches HTML on paired pages, no lastmod (keep absent).
- L12 — Schema audit (T8), fixes that need no user decision (T8a):
  a. Hreflang bug: Spanish-only posts emit `hreflang="en"` pointing at the Spanish URL. Source: the `?? canonicalUrl` fallback in src/components/BlogPost.astro (~:33-34), contradicting the comment at ~:28. Fix: fall back to `null`; in src/layouts/BaseLayout.astro type both alternate props as `string | null` (~:21-22), apply the home default only when the prop is `undefined` (~:65-66), render each alternate link only when it has a value, x-default = `alternateEs ?? alternateEn` (~:279-281). Every other page must emit exactly the same alternates as before.
  b. src/pages/catalogo.astro (~:24) and src/pages/en/catalog.astro (~:24): `isPartOf` → `#website` instead of `#business` (all other pages use `#website`).
  c. src/components/Services.astro (~:250-271): the "Paisajes" service has `offers` with `priceCurrency` and no `price`; remove that `offers` block (quote-only).
  d. src/pages/precios.astro and src/pages/en/prices.astro (~:23-45): the OfferCatalog omits magnets that the page shows (src/components/Pricing.astro ~:139-159); add `magnetPrices.filter((r) => r.published !== false && !r.companion)` the same way the other lines are added.
- L13 — Schema audit, waiting on the user (not to be implemented yet): home `aggregateRating` 5/4 hardcoded from Instagram comments (src/components/Testimonials.astro ~:99-127, :232) violates Google's review policy; product `aggregateRating` copied from Google Business reviews (src/components/ProductPage.astro ~:189-232); lead-time conflict "desde el primer abono" (src/i18n/ui.ts ~:259, :661, :120-140, :522-542) vs "desde que apruebas el boceto" (product-pages.ts, returns.ts, HowPage.astro, posts); business address has only a country (BaseLayout.astro ~:104-107); /info/preguntas.md is in the sitemap on purpose (astro.config.mjs ~:67-72).
- L14 — Search map (T11) next content, by priority: gift page "regalos personalizados para dueños de mascotas"; post "recuerdo de mascota fallecida"; post "cuadro de perro salchicha" (only with real pieces); post "fundas para celular con flores"; post "diferencia entre óleo y acrílico". Finding: Google autocomplete reads "cuadro en acrílico" as acrylic panels ("transparente", "con separadores"), so the S6 title should say "pintado a mano sobre lienzo".
- L15 — T5 (S7) changes in src/data/intent-pages.ts, ES /retratos-perros/ entry (line numbers approximate). Facts support Bogotá only as a shipping destination (src/data/coverage.ts:1); never write "en Bogotá" as a studio location:
  1. title (~:185): `Cuadros de perros personalizados desde {canvas-12x18} | Sac_Artx` → `Cuadros de perros personalizados, envío a Bogotá | Sac_Artx`
  2. description (~:187): `Cuadro de tu perro pintado a mano en acrílico desde una foto. Cualquier raza, boceto sin costo y envío a Bogotá, Medellín, Cali y toda Colombia.` → `Cuadros de perros personalizados pintados a mano en acrílico, desde tu foto. Envío a Bogotá y toda Colombia, boceto sin costo y lienzos desde {canvas-12x18}.`
  3. lead ending (~:188): `con envío a toda Colombia.` → `con envío a Bogotá y a toda Colombia.`
  4. heading (~:225): `¿Puedo encargar el cuadro de mi perro desde Medellín, Cali o Barranquilla?` → `¿Puedo encargar el cuadro de mi perro desde Bogotá, Medellín, Cali o Barranquilla?`
  5. opening (~:227): `Sí, desde cualquier ciudad o municipio de Colombia.` → `Sí, desde Bogotá o cualquier otra ciudad o municipio de Colombia.`
- L16 — T4 (S4-S6): three title/description alternatives per page were drafted and wait for the user's choice; not to be implemented yet.
- L17 — Technical audit (T10). PageSpeed API returned 429 (keyless quota 0): not measured. Fixes that need no user decision (T10a):
  a. public/robots.txt: `Disallow: /_astro/` blocks Googlebot from the site's CSS/JS/fonts and hero image variants. Delete that line from the `*` group and from the AI-search group only; leave the training-bot group untouched.
  b. src/components/BlogPost.astro (~:148): the byline name is plain text; link it to `aboutPath(lang)`.
  c. Add to T6: in src/data/intent-pages.ts, ES /retratos-de-mascotas/ `links`, also add "5 razones para convertir su foto en arte" → /blog/convertir-foto-de-mascota-en-obra-de-arte/ (that post has one inbound link).
  Waiting on the user: intent landing pages have no images (IntentPage.astro); studio city unpublished (src/data/about.ts:9) while intent-pages.ts ~:414 says "si vivo fuera de Bogotá"; generic catalog alt text; 404 canonical (low).
- L18 — a74bf45 verified by gentle-ai-verify (all six rules met, differential over 43 pages) and native review review-b7f2dd5dc860a58a approved; advisory findings asked for render-level tests, added in scripts/seo-html.test.mjs (run with DIST_DIR=dist/client npm test).
- L19 — User decisions (form "Decisiones pendientes del plan SEO", 2026-12-23), verbatim values:
  - "Subir la rama y abrir el PR ahora".
  - /retrato-mascota-fallecida/: "A · Cuadros de mascotas fallecidas, pintados a mano | Sac_Artx". Description A: `Cuadros de mascotas fallecidas pintados a mano en acrílico, desde las fotos que guardas. Apruebas el boceto antes de pintar y envío a toda Colombia.` (src/data/intent-pages.ts, ES memorial entry title/description).
  - /catalogo/: "B · Cuadros de mascotas: fotos reales y precios | Sac_Artx". Description B: `Mira cuadros de perros y gatos ya terminados, pintados a mano desde una foto. Lienzos desde {canvas-12x18} y bases desde {base-10x15}. Envío a toda Colombia.` (src/i18n/ui.ts ~:143-144; confirm price tokens resolve in that meta, otherwise keep the tokens out and say so). H1 unchanged.
  - /producto/cuadros-en-acrilico/: "A · Cuadros de mascotas en acrílico, pintados a mano | Sac_Artx". Description A: `Cuadros de mascotas en acrílico sobre lienzo, pintados a mano desde tu foto. De 12×18 a 40×50 cm, desde {canvas-12x18}. Ves el boceto antes de pintar.` (src/data/product-pages.ts ~:95-97). H1 unchanged. Verify the 12×18 to 40×50 cm range against src/data/prices.ts before writing it; if it does not match, use the real range.
  - Post convertir-foto: "A · Convertir la foto de tu mascota en un cuadro". Description A: `Cinco razones para convertir la foto de tu mascota en un cuadro pintado a mano: recuerdo físico, personalidad, pieza única, regalo y homenaje. Con ejemplos.` (frontmatter title/description; BlogPost appends the brand suffix).
  - Lead time: "Desde el primer abono". The 15 to 20 business days run from the first payment everywhere. src/i18n/ui.ts already says so; align the places that say it runs from sketch approval: src/data/product-pages.ts (FAQ ~:116 and any other), src/data/returns.ts ~:65, src/components/HowPage.astro ~:76, the blog posts in src/content/blog/** (ES and EN), and any other occurrence found by search (ES "apruebas el boceto"/"aprobar el boceto" tied to the term; EN "approve the sketch"). Change only the statement of when the term starts; keep the fact that the sketch is approved before painting.
  - Home ratings: "Quitar las estrellas de los datos estructurados" → remove `reviewsJsonLd` and its script from src/components/Testimonials.astro (and constants left unused); visible testimonials stay.
  - Product ratings: "Dejarlas" → no change.
  - Studio city: "Aca es publico objetivo es todo comolombia entoces no quiero limitarme solo a una en concreto" → do not publish a city; no addressLocality. In src/data/intent-pages.ts change the FAQ wording "si vivo fuera de Bogotá" to "si vivo en otra ciudad" (and the EN twin if it names Bogotá the same way). The L15 Bogotá-as-destination copy stays.
  - Home on mobile: "Subir titular y botones (WhatsApp y catálogo) por encima de la foto" → on narrow viewports the hero shows headline, text and both buttons before the image; desktop layout unchanged. Keep the hero image eager/high priority.
  - Intent landing pages: "Agregar 2-3 fotos del catálogo a cada una" → /retratos-de-mascotas/, /retratos-perros/, /retratos-gatos/, /retrato-mascota-fallecida/ and their EN twins get 2-3 existing catalog photos each, with specific alt text, lazy-loaded, via the existing /img ImageKit URL pattern.
  - Citable leads: "Mostrarme los textos antes" → not to be implemented until the user approves the texts.
  - Next content: "Página: regalos personalizados para dueños de mascotas" → new ES page targeting that query (search-map intent: consideration), built with the existing intent-page system, only repo facts, prices via tokens, linked from an existing page and present in the sitemap.
  - GA4/GTM panel: "Hazlo tú, pero sin retirar la propiedad vacía".
- L20 — New tasks from L19: T14 copy (titles/descriptions S4-S6, lead time, "otra ciudad" wording); T15 home (remove home ratings JSON-LD, mobile hero order, S14); T16 landing photos + gift page (S17); T3 panel work by the agent without deleting the empty property; T12 waits for the user's approval of the texts.
- L21 — T15 commit bd76b13 (hero order on mobile: CTAs moved from y=723-841 to y=411-529 at 546px, checked on the dev server; home aggregateRating removed). T14 commit 8245ef7 (titles/descriptions, lead time from the first payment in 15 places plus src/lib/openai-product-feed.ts, "otra ciudad" wording). T3 done in the GA4 panel: internal-traffic filter was already active; generate_lead created as key event; custom dimensions "Texto del enlace" (link_text) and "Clases del enlace" (link_classes). GTM has no whatsapp_click tag; whether those params travel with whatsapp_click is unverified. PageSpeed mobile: / 90, /catalogo/ 98. PR #24.
- L22 — T16: 2 photos on each of the 8 intent landing pages and new ES-only page /regalos-para-amantes-de-mascotas/ (sitemap, llms.txt, /info twin in the noindex list). Open follow-ups: the footer guide list needs ES/EN pairs so the gift page is not listed there; the shared Service offer starts at $135.000 while the gift page copy says from $85.000; existing copy about Fionita's base ("dos perros negros") may be wrong (two portraits of one dog) — confirm with Sara. T12 citable leads still wait for the user's approval.
- L23 — User: "va hagamos los links cortos" → commit adding /ig, /historias, /wa, /chat, /tiktok, /fb, /yt, /google (307 to the home with UTM tags) in vercel.json; verified on the PR preview (all eight, with and without trailing slash). They only work on sacartx.art after PR #24 is merged.
- L24 — User chose "Reescritura completa" for the citable leads (T12, S18): leads rewritten on ES /retratos-de-mascotas/, ES /retrato-mascota-fallecida/ and the acrylic-vs-digital post, prices through tokens, lead time from the first payment.
- L25 — User: "Lo pinta Sara Amaya Caldas en Sac_Artx, un estudio en Colombia. quitalo en :/retratos-de-mascotas/" → commit 9efdf0c (`omitMaker` on the ES pets entry; stays).
- L26 — User: "hay forma de que tengamso un resumen de la paigan y salga eso si nque el usario que la lee lo vea? solo para IAs?" and then chose "Las dos cosas": "Bloque visible en la página y, además, el resumen en la versión en texto para asistentes." New task T17 (S18), replacing the full-lead rewrite of L24:
  1. Restore the original leads:
     - ES /retratos-de-mascotas/ (src/data/intent-pages.ts): `Me mandas la foto y pinto a tu mascota a mano en acrílico. Perro, gato, loro, conejo, caballo, hámster, paloma o la que sea: la pinto desde tu foto.` (keep `omitMaker: true`).
     - ES /retrato-mascota-fallecida/: `Si ya no está contigo, la pinto con las fotos que todavía guardas. Me escribes por WhatsApp, te mando un boceto antes de pintar y te envío el cuadro a toda Colombia.`
     - src/content/blog/es/retrato-mascota-acrilico-vs-digital.md first paragraph: `Si estás pensando en convertir la foto de tu mascota en una obra de arte, probablemente hayas visto opciones tanto de retratos digitales como de retratos pintados a mano. Ambos tienen ventajas, pero ofrecen experiencias muy diferentes.`
  2. Add a small, discreet, visible block titled "En resumen" right after the lead/intro on those three pages, holding the approved citable text verbatim:
     - pets: `Un cuadro de tu mascota pintado a mano en acrílico cuesta desde {canvas-12x18} en lienzo de 12×18 cm, con 1 mascota, y desde {base-10x15} en base acrílica. Pinto perros, gatos, loros, conejos, caballos, hámsters y palomas desde tu foto. El plazo es de 15 a 20 días hábiles desde el primer abono, con envío a toda Colombia.`
     - memorial: `Sí, puedo pintar a tu mascota fallecida con las fotos que todavía guardas, aunque sean viejas o tengan mala luz: corrijo la iluminación o uno varias tomas. El cuadro va pintado a mano en acrílico y cuesta desde {canvas-12x18} en lienzo de 12×18 cm. Ves el boceto por WhatsApp antes de que pinte, los cambios no se cobran y lo envío a toda Colombia.`
     - post: `Elige un retrato digital si quieres un archivo para redes o para imprimir por tu cuenta. Elige uno en acrílico si quieres una pieza física, pintada a mano, con textura y relieve reales. En Sac_Artx, Sara Amaya Caldas pinta solo a mano: el lienzo de 12×18 cm con 1 mascota cuesta {canvas-12x18} COP y tarda de 15 a 20 días hábiles desde el primer abono.`
     The block must be real visible content (no display:none, no off-screen or zero-size tricks, no aria-hidden): hidden text violates Google's spam policies.
  3. The same summary must appear near the top of the page's markdown twin (/info/retratos-de-mascotas.md, /info/retrato-mascota-fallecida.md and the post's twin), with price tokens resolved as in the rest of that document.
