/**
 * Crawlers allowed in robots.txt. One list, so it can be checked against the
 * vendors' docs before each release: names change.
 */
export const SEARCH_CRAWLERS = ['Googlebot', 'Bingbot'] as const;

/** AI search and answer engines: needed to be cited in their answers. */
export const AI_SEARCH_CRAWLERS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'DuckAssistBot',
] as const;

/** AI training crawlers: allowed by default. */
export const AI_TRAINING_CRAWLERS = ['GPTBot', 'ClaudeBot', 'Google-Extended'] as const;
