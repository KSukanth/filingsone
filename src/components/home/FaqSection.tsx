import Link from 'next/link';
import { faqs } from '@/content/home';
import { JsonLd } from '@/components/site/JsonLd';
import { FaqList } from './Faq';

export function FaqSection() {
  return (
    <section className="section bg-surface" aria-labelledby="faq-title">
      <div className="container grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <p className="eyebrow">FAQ</p>
          <h2 id="faq-title" className="mt-4 text-3xl font-extrabold leading-tight md:text-[2.5rem]">Frequently Asked Questions</h2>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-ink-muted">Can’t find what you’re looking for? Our team is happy to help.</p>
          <Link href="/contact#enquiry" className="btn-primary mt-8">Ask a Question</Link>
        </div>
        <FaqList items={faqs} />
      </div>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }} />
    </section>
  );
}
