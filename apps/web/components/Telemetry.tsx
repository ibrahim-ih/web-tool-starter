'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

import { analyticsEnabled, trackPageview } from '@/lib/analytics.ts';
import { installErrorCapture } from '@/lib/monitoring.ts';

/**
 * Page views and browser error capture. Renders nothing, and does nothing when neither analytics
 * nor Sentry is configured. Feature events are sent where they happen, with `track()`.
 */
export function Telemetry() {
  const pathname = usePathname();

  useEffect(() => {
    installErrorCapture();
  }, []);

  useEffect(() => {
    if (analyticsEnabled()) trackPageview();
  }, [pathname]);

  return null;
}
