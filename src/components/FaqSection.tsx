import { FAQS } from '@/lib/seo';

/** Plain-language answers to common questions + FAQPage schema (helps Google, AI Overviews, ChatGPT and other answer engines). */
export function FaqSection() {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  return (
    <section className="max-w-4xl mx-auto px-4 py-14" aria-labelledby="faq-title">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <h2 id="faq-title" className="font-heading font-bold text-2xl sm:text-3xl text-[#101114]">Questions people ask us</h2>
      <p className="mt-1 text-sm text-gray-600">About RD Computers, Minuwangoda</p>
      <div className="mt-6 divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white">
        {FAQS.map((f) => (
          <details key={f.q} className="group p-5">
            <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-semibold text-[#101114]">
              <h3 className="text-base">{f.q}</h3>
              <span className="text-[#D71920] transition-transform group-open:rotate-45 text-xl leading-none" aria-hidden>+</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-gray-600">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
