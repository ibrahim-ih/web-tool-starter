import { describe, expect, it } from 'vitest';

import { type AnalyticsConfig, analyticsEnabled, buildRequest } from './analytics.ts';
import { scrub } from './monitoring.ts';
import { originOf } from './security.ts';

const page = {
  href: 'https://example.com/fr/privacy?utm=x#lang-auto',
  referrer: 'https://www.google.com/search?q=tool',
  language: 'fr-FR',
  title: 'Politique de confidentialité',
  screen: '1440x900',
};

describe('analytics requests', () => {
  const event = { name: 'tool_used', props: { tool: 'char-counter' } } as const;

  it('are off until a provider, host and site are set', () => {
    expect(analyticsEnabled({ provider: '', host: '', site: '' })).toBe(false);
    expect(
      buildRequest({ provider: 'umami', host: 'https://cloud.umami.is', site: '' }, page),
    ).toBe(null);
  });

  it('use the Umami API without query strings or fragments', () => {
    const umami: AnalyticsConfig = {
      provider: 'umami',
      host: 'https://cloud.umami.is',
      site: 'abc',
    };
    const request = buildRequest(umami, page, event);
    expect(request?.url).toBe('https://cloud.umami.is/api/send');
    const body = JSON.parse(String(request?.init.body)) as { payload: Record<string, unknown> };
    expect(body.payload).toMatchObject({
      website: 'abc',
      hostname: 'example.com',
      url: '/fr/privacy',
      referrer: 'https://www.google.com/search',
      name: 'tool_used',
      data: { tool: 'char-counter' },
    });
    expect(request?.init.credentials).toBeUndefined();
  });

  it('use the Plausible API with a preflight-free body', () => {
    const plausible: AnalyticsConfig = {
      provider: 'plausible',
      host: 'https://plausible.io',
      site: 'example.com',
    };
    const pageview = buildRequest(plausible, page);
    expect(pageview?.url).toBe('https://plausible.io/api/event');
    expect(pageview?.init.headers).toEqual({ 'content-type': 'text/plain' });
    expect(JSON.parse(String(pageview?.init.body))).toEqual({
      name: 'pageview',
      url: 'https://example.com/fr/privacy',
      domain: 'example.com',
      referrer: 'https://www.google.com/search',
    });
  });
});

describe('error reports', () => {
  it('never carry email addresses', () => {
    expect(scrub('Invalid address jane.doe@mail.example (form)')).toBe(
      'Invalid address [email] (form)',
    );
    expect(scrub('Failed to fetch https://api.example.com/v1/jobs')).toContain('api.example.com');
  });

  it('allow the DSN ingest host, without the key', () => {
    expect(originOf('https://k3y@o123.ingest.sentry.io/456')).toBe('https://o123.ingest.sentry.io');
  });
});
