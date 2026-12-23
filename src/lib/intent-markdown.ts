/**
 * Rebuilds the full markdown for an intent page, matching the original
 * public/info/*.md structure. The unique prose comes from data/intent-pages.ts;
 * the Prices / Turnaround / Where sections come from lib/price-text.ts, so no
 * month/year date and no hand-copied numbers remain.
 */
import {
  priceLead,
  priceGroupMarkdown,
  catalogLine,
  priceSummaryHow,
  leadTimeText,
  whereText,
  sectionLabels,
} from './price-text';
import { business, makerSentence } from '../data/business';
import type { IntentEntry } from '../data/intent-pages';
import { intentPath, type IntentTopic, type Lang } from '../i18n/paths';

/** Heading of the short summary, on the page and in its markdown twin. */
export const summaryLabel: Record<Lang, string> = { es: 'En resumen', en: 'In short' };

/** Portrait pages that name the studio profiles in the "what it is" section. */
export const profileTopics = new Set<IntentTopic>(['pets', 'dogs', 'cats', 'memorial']);

/** Markdown sentence with full profile URLs, for the generated /info pages. */
export function profileSentence(entry: IntentEntry): string {
  const ig = `[Instagram](${business.instagram})`;
  const tk = `[TikTok](${business.tiktok})`;
  const yt = `[YouTube](${business.youtube})`;
  const list = entry.lang === 'en' ? `${ig}, ${tk}, and ${yt}` : `${ig}, ${tk} y ${yt}`;
  return `${list}: ${business.handle}.`;
}

function sectionBlock(entry: IntentEntry): string[] {
  if (!entry.sections?.length) return [];
  return entry.sections.flatMap((section) => [
    `## ${section.heading}`,
    '',
    ...section.paragraphs,
    '',
    ...(section.links?.map((link) => `[${link.label}](${link.href})`) ?? []),
    '',
  ]);
}

function includedBlock(entry: IntentEntry): string[] {
  const lines = entry.includedOrdered
    ? entry.included.map((item, i) => `${i + 1}. ${item}`)
    : entry.included.map((item) => `- ${item}`);
  if (entry.includedNote) lines.push('', entry.includedNote);
  return lines;
}

function priceBlock(entry: IntentEntry): string[] {
  const { lang, noun, priceVariant } = entry;
  switch (priceVariant) {
    case 'summaryHow':
      return [priceSummaryHow(lang)];
    case 'bullets':
    case 'bulletsSuggested':
      return [
        priceLead(lang),
        '',
        ...priceGroupMarkdown(lang, noun, { suggested: priceVariant === 'bulletsSuggested' }),
        catalogLine(lang),
      ];
  }
}

/** Full markdown document for an intent entry (ends with a trailing newline). */
export function intentMarkdown(entry: IntentEntry): string {
  const labels = sectionLabels[entry.lang];
  const parts: string[] = [
    `# ${entry.h1}`,
    '',
    `> ${entry.lang === 'en' ? 'Cite this page' : 'Citar esta página'}: ${business.site}${entry.altSlug ? intentPath(entry.topic, entry.lang) : `/${entry.slug}/`}`,
    '',
    entry.lead,
    '',
    makerSentence(entry.lang),
    '',
    ...(entry.summary ? [`## ${summaryLabel[entry.lang]}`, '', entry.summary, ''] : []),
    `## ${labels.whatItIs}`,
    '',
    profileTopics.has(entry.topic) ? `${entry.whatItIs} ${profileSentence(entry)}` : entry.whatItIs,
    '',
    `## ${labels.whoFor}`,
    '',
    entry.whoFor,
    '',
    `## ${labels.included}`,
    '',
    ...includedBlock(entry),
    '',
    ...sectionBlock(entry),
    `## ${labels.prices}`,
    '',
    ...priceBlock(entry),
    '',
    `## ${labels.turnaround}`,
    '',
    leadTimeText(entry.lang),
    '',
    `## ${labels.where}`,
    '',
    whereText(entry.lang, entry.whereVariant),
  ];
  return parts.join('\n') + '\n';
}
