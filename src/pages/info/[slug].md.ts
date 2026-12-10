import type { APIRoute, GetStaticPaths } from 'astro';
import { collectInfoDocs } from '../../lib/info-docs';
import { agentFrontMatter } from '../../lib/site-search';

export const prerender = true;

export const getStaticPaths = (async () => {
  const docs = await collectInfoDocs();
  return docs.map((doc) => ({ params: { slug: doc.slug }, props: { markdown: doc.markdown } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  // The front-matter advertises Search for Agents, like the <meta> tags in HTML.
  new Response(agentFrontMatter() + props.markdown, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      // The HTML page is the URL that should rank. This file is the
      // markdown alternate agents fetch.
      'X-Robots-Tag': 'noindex, follow',
    },
  });
