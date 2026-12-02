import { type JsonLdObject, serializeJsonLd } from '@/lib/seo/jsonld.ts';

/** Structured data for search engines and AI answers. Server-rendered only. */
export function JsonLd({ data }: { data: JsonLdObject | JsonLdObject[] }) {
  return (
    <script
      type="application/ld+json"
      // Built by us from our own content, with "<" escaped (serializeJsonLd).
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
