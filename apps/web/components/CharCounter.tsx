'use client';

import { Server } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useMemo, useRef, useState } from 'react';

import { track } from '@/lib/analytics.ts';
import { CLOUD_ENABLED } from '@/lib/flags.ts';
import { type TextStats, textStats } from '@/lib/textStats.ts';

import { CloudNotice } from './CloudNotice.tsx';

const STATS: Array<keyof TextStats> = ['characters', 'charactersNoSpaces', 'words', 'lines'];

/**
 * The example tool: a character counter that runs entirely in the browser (the "local tool"
 * pattern). Replace it with your own tool; keep the shape: client component, no upload, results
 * as the user types, and the optional server path behind the cloud flag.
 */
export function CharCounter() {
  const t = useTranslations();
  const id = useId();
  const [text, setText] = useState('');
  const stats = useMemo(() => textStats(text), [text]);
  const used = useRef(false);

  useEffect(() => {
    if (text && !used.current) {
      used.current = true;
      track({ name: 'tool_used', props: { tool: 'char-counter' } });
    }
  }, [text]);

  return (
    <section aria-label={t('tool.label')} className="flex w-full flex-col gap-4">
      <label htmlFor={`${id}-text`} className="sr-only">
        {t('tool.label')}
      </label>
      <textarea
        id={`${id}-text`}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={t('tool.placeholder')}
        rows={8}
        className="w-full resize-y rounded-(--radius-card) border border-zinc-300 bg-white p-4 text-base shadow-sm focus-visible:outline-2 focus-visible:outline-accent dark:border-zinc-700 dark:bg-zinc-900"
      />
      <dl aria-live="polite" className="grid grid-cols-2 gap-3 sm:grid-cols-4" data-testid="stats">
        {STATS.map((key) => (
          <div
            key={key}
            className="rounded-(--radius-card) border border-zinc-200 p-3 text-center dark:border-zinc-800"
          >
            <dt className="text-sm text-zinc-600 dark:text-zinc-400">{t(`tool.stats.${key}`)}</dt>
            <dd className="text-2xl font-semibold tabular-nums" data-stat={key}>
              {stats[key]}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-zinc-600 dark:text-zinc-400">{t('tool.local')}</p>
        <button
          type="button"
          onClick={() => setText('')}
          disabled={!text}
          className="min-h-11 rounded-lg border border-zinc-300 px-4 font-medium hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          {t('tool.clear')}
        </button>
      </div>
      {CLOUD_ENABLED ? <ServerCheck text={text} /> : <CloudNotice />}
    </section>
  );
}

/**
 * The server path (cloud flag on): sends the text to the API task `text-stats` and shows its
 * answer. The API client is loaded on first use only.
 */
function ServerCheck({ text }: { text: string }) {
  const t = useTranslations();
  const [state, setState] = useState<
    { status: 'idle' | 'running' | 'error' } | { status: 'done'; characters: number }
  >({ status: 'idle' });

  async function run() {
    setState({ status: 'running' });
    const started = performance.now();
    try {
      const { runJob } = await import('@/lib/cloud/client.ts');
      const result = await runJob<TextStats>('text-stats', { text }, AbortSignal.timeout(30_000));
      setState({ status: 'done', characters: result.characters });
      track({
        name: 'cloud_job',
        props: { task: 'text-stats', status: 'done', ms: Math.round(performance.now() - started) },
      });
    } catch {
      setState({ status: 'error' });
      track({
        name: 'cloud_job',
        props: { task: 'text-stats', status: 'error', ms: Math.round(performance.now() - started) },
      });
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <button
        type="button"
        onClick={run}
        disabled={!text || state.status === 'running'}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 font-semibold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
      >
        <Server className="size-4" aria-hidden="true" />
        {state.status === 'running' ? t('cloud.running') : t('cloud.run')}
      </button>
      <p aria-live="polite">
        {state.status === 'done' && t('cloud.result', { count: state.characters })}
        {state.status === 'error' && t('cloud.error')}
      </p>
    </div>
  );
}
