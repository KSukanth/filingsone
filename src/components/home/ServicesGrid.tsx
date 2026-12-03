import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import type { Service } from '@/content/services';
import { ServiceCard } from './ServiceCard';

export function ServicesGrid({ services, showHeading = true }: { services: Service[]; showHeading?: boolean }) {
  // The guidance card fills the rest of the last row on desktop; when the cards fill every row
  // exactly, it becomes a full-width banner instead of a lone card.
  const span = 3 - (services.length % 3); // 3 = rows are full
  const wide = span === 3;
  return (
    <section className="section bg-white" aria-labelledby={showHeading ? 'services-title' : undefined} id="services">
      <div className="container">
        {showHeading && (
          <SectionHeading
            id="services-title"
            eyebrow="What We Do"
            title={<>Professional Services for Every <span className="text-brand-orange">Stage</span> of Your Business</>}
            description="From registration to recurring compliance — choose a service to see what is included."
          />
        )}
        <ul className={`grid gap-6 md:grid-cols-2 lg:grid-cols-3 ${showHeading ? 'mt-14' : ''}`}>
          {services.map((s, i) => (
            <Reveal as="li" key={s.slug} delay={(i % 3) * 0.06}>
              <ServiceCard service={s} />
            </Reveal>
          ))}
          <Reveal as="li" delay={0.12} className={wide ? 'md:col-span-2 lg:col-span-3' : span === 2 ? 'lg:col-span-2' : ''}>
            <div
              className={`flex h-full flex-col justify-between rounded-2xl bg-navy-900 p-7 text-white ${
                wide ? 'md:flex-row md:items-center md:gap-10 md:p-10' : span === 2 ? 'lg:p-10' : ''
              }`}
            >
              <div className={wide ? 'max-w-2xl' : ''}>
                <p className="eyebrow !text-[#FFB27F] before:!bg-[#FFB27F]">Need guidance?</p>
                <h3 className="mt-4 text-xl font-bold leading-snug text-white">Not sure which service applies to you?</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-white/75">Share your requirement and our team will review it and recommend the right next step.</p>
              </div>
              <Link href="/contact#enquiry" className={`btn-accent mt-8 w-full ${wide ? 'md:mt-0 md:w-auto md:shrink-0 md:px-7' : ''}`}>
                Talk to an Expert <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </ul>
      </div>
    </section>
  );
}
