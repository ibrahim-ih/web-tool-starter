/** FAQ as plain HTML (readable without JavaScript), matching the FAQPage JSON-LD. */
export function Faq({
  title,
  items,
}: {
  title: string;
  items: ReadonlyArray<{ q: string; a: string }>;
}) {
  return (
    <section aria-labelledby="faq-title">
      <h2 id="faq-title" className="text-xl font-semibold">
        {title}
      </h2>
      <dl className="mt-4 flex flex-col gap-4">
        {items.map(({ q, a }) => (
          <div key={q}>
            <dt className="font-medium">{q}</dt>
            <dd className="mt-1 text-zinc-700 dark:text-zinc-300">{a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
