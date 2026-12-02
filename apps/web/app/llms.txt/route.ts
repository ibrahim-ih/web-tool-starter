import { DEFAULT_LOCALE } from '@/i18n/config.ts';
import { BRAND } from '@/lib/brand.ts';
import { absoluteUrl } from '@/lib/seo/jsonld.ts';

export const dynamic = 'force-static';

/** /llms.txt: a short, plain-text map of the site for AI assistants, generated at build time. */
export function GET() {
  const link = (title: string, path: string, note?: string) =>
    `- [${title}](${absoluteUrl(DEFAULT_LOCALE, path)})${note ? `: ${note}` : ''}`;
  const lines = [
    `# ${BRAND.name}`,
    '',
    `> ${BRAND.tagline} Free, no sign-up, and what you type never leaves your device.`,
    '',
    '## Tool',
    link(BRAND.name, '/', 'the tool itself, on the home page'),
    '',
    '## About',
    link('Privacy policy', '/privacy'),
    link('Terms of use', '/terms'),
    link('Legal notice', '/legal'),
    `- [Source code](${BRAND.repository})`,
    '',
  ];
  return new Response(lines.join('\n'), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
