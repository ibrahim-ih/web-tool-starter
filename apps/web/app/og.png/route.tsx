import { ImageResponse } from 'next/og';

import { BRAND, LOGO_SVG } from '@/lib/brand.ts';

export const dynamic = 'force-static';

const LOGO = `data:image/svg+xml;base64,${Buffer.from(LOGO_SVG).toString('base64')}`;

/**
 * The Open Graph image (1200×630), shared by every page and language: the logo, the name and the
 * English tagline. Generated once at build time, served as /og.png.
 */
export function GET() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 40,
        background: 'linear-gradient(135deg, #ffffff 0%, #eef2ff 100%)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered by next/og, not a page */}
        <img src={LOGO} width={128} height={128} alt="" />
        <div style={{ display: 'flex', fontSize: 96, fontWeight: 700, color: '#18181b' }}>
          {BRAND.name}
        </div>
      </div>
      <div style={{ display: 'flex', fontSize: 40, color: '#3f3f46', maxWidth: 1000 }}>
        {BRAND.tagline}
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
