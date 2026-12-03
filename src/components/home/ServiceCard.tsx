import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';
import { Icon } from '@/components/ui/Icon';
import { EnquireButton } from '@/components/forms/EnquireButton';
import type { Service } from '@/content/services';

export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-line bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-navy-100 hover:shadow-lift">
      <div className="flex items-start justify-between">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-50 text-navy-800 transition-colors duration-300 group-hover:bg-navy-900 group-hover:text-white">
          <Icon name={service.icon} className="h-6 w-6" />
        </span>
        <span className="font-heading text-sm font-bold text-ink-soft/70">{service.number}</span>
      </div>
      <h3 className="mt-6 text-xl font-bold leading-snug">
        <Link href={`/services/${service.slug}`} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none">
          {service.name}
        </Link>
      </h3>
      <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-muted">{service.summary}</p>
      <ul className="mb-7 mt-5 space-y-2">
        {service.highlights.slice(0, 5).map((h) => (
          <li key={h} className="flex items-start gap-2 text-sm text-ink">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange-ink" strokeWidth={2.5} aria-hidden="true" />
            {h}
          </li>
        ))}
      </ul>
      <div className="relative z-10 mt-auto flex items-center justify-between gap-3 border-t border-line pt-5">
        <Link href={`/services/${service.slug}`} className="link-arrow whitespace-nowrap">
          Explore More <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <EnquireButton service={service.slug} className="shrink-0 whitespace-nowrap rounded-lg bg-brand-orange-soft px-3.5 py-2 text-sm font-semibold text-brand-orange-ink transition-colors hover:bg-brand-orange hover:text-navy-900">
          Enquire Now
        </EnquireButton>
      </div>
    </article>
  );
}
