import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2, Info, MessageCircle, Phone } from 'lucide-react';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { JsonLd } from '@/components/site/JsonLd';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { WhatsAppGlyph } from '@/components/ui/WhatsAppGlyph';
import { FaqList } from '@/components/home/Faq';
import { HowItWorks } from '@/components/home/HowItWorks';
import { LeadSection } from '@/components/home/LeadSection';
import { EnquireButton } from '@/components/forms/EnquireButton';
import { services as catalogue } from '@/content/services';
import { getServiceContent, getServices } from '@/lib/cms/service-content';
import { getSettings } from '@/lib/cms/settings';
import { pageMetadata } from '@/lib/cms/seo';
import { serviceWhatsAppMessage, site, whatsappUrl } from '@/config/site';

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return catalogue.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await getServiceContent(slug);
  if (!service) return {};
  return pageMetadata({ path: `/services/${slug}`, title: service.seo.title, description: service.seo.description, image: service.image });
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [service, all, settings] = await Promise.all([getServiceContent(slug), getServices(), getSettings()]);
  if (!service) notFound();
  const related = all.filter((s) => s.slug !== service.slug).slice(0, 3);
  const waMessage = serviceWhatsAppMessage(service.name);

  return (
    <>
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <Image src={service.image} alt="" fill priority sizes="100vw" className="object-cover opacity-25" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-900/95 to-navy-900/50" />
        <div className="container relative grid gap-12 py-14 md:py-20 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <Breadcrumbs tone="light" items={[{ label: 'Services', href: '/services' }, { label: service.name, href: `/services/${service.slug}` }]} />
            <span className="mt-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-orange text-navy-900"><Icon name={service.icon} className="h-7 w-7" /></span>
            <h1 className="mt-6 text-balance text-4xl font-extrabold leading-[1.1] text-white md:text-5xl">{service.name}</h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{service.summary}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <EnquireButton service={service.slug} className="btn-accent px-6 py-3.5 text-base">Enquire Now <ArrowRight className="h-4 w-4" aria-hidden="true" /></EnquireButton>
              <a href={whatsappUrl(settings.whatsappE164, waMessage)} target="_blank" rel="noopener noreferrer" className="btn-ghost-light px-6 py-3.5 text-base">
                <WhatsAppGlyph className="h-4 w-4" /> WhatsApp Us
              </a>
            </div>
          </div>
          <div className="hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur lg:block">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/60">Key highlights</p>
            <ul className="mt-4 space-y-3">
              {service.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5 text-[0.9375rem] text-white"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />{h}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container grid gap-14 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <div>
            <Reveal>
              <p className="eyebrow">Overview</p>
              <div className="mt-5 space-y-4 text-[1.0625rem] leading-relaxed text-ink-muted">
                {service.intro.map((p, i) => <p key={i} className={i === 0 ? 'text-xl font-medium leading-relaxed text-navy-900' : ''}>{p}</p>)}
              </div>
            </Reveal>

            <Reveal className="mt-14">
              <h2 className="text-2xl font-extrabold md:text-3xl">What’s included</h2>
              <ul className="mt-7 grid gap-4 sm:grid-cols-2">
                {service.includes.map((item) => (
                  <li key={item.title} className="rounded-xl border border-line p-5 transition-colors hover:border-navy-100 hover:bg-surface">
                    <h3 className="flex items-center gap-2 text-base font-bold"><CheckCircle2 className="h-4 w-4 text-brand-orange-ink" aria-hidden="true" />{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.description}</p>
                  </li>
                ))}
              </ul>
              {service.scopeNote && (
                <p className="mt-5 flex items-start gap-2 rounded-lg bg-surface px-4 py-3 text-sm text-ink-muted"><Info className="mt-0.5 h-4 w-4 shrink-0 text-navy-700" aria-hidden="true" />{service.scopeNote}</p>
              )}
            </Reveal>

            {service.whoFor.length > 0 && (
              <Reveal className="mt-14">
                <h2 className="text-2xl font-extrabold md:text-3xl">Who this is for</h2>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {service.whoFor.map((w) => (
                    <li key={w} className="flex items-start gap-3 text-[0.9375rem] text-navy-900"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-orange" aria-hidden="true" />{w}</li>
                  ))}
                </ul>
              </Reveal>
            )}

            {service.faqs.length > 0 && (
              <Reveal className="mt-14">
                <h2 className="text-2xl font-extrabold md:text-3xl">Common questions</h2>
                <div className="mt-6"><FaqList items={service.faqs} /></div>
              </Reveal>
            )}
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="card overflow-hidden">
              <div className="relative aspect-[16/10]">
                <Image src={service.image} alt={service.imageAlt} fill sizes="(min-width:1024px) 400px, 100vw" className="object-cover" />
              </div>
              <div className="p-6">
                <h2 className="text-lg font-bold">Talk to our team about {service.shortName}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">Share your requirement and we’ll review it and explain the next steps.</p>
                <div className="mt-5 space-y-2.5">
                  <EnquireButton service={service.slug} className="btn-accent w-full"><MessageCircle className="h-4 w-4" aria-hidden="true" /> Get a Free Consultation</EnquireButton>
                  <a href={`tel:+${settings.phoneE164}`} className="btn-outline w-full"><Phone className="h-4 w-4" aria-hidden="true" /> {settings.phoneDisplay}</a>
                </div>
              </div>
            </div>
            <nav aria-label="Other services" className="mt-6 rounded-2xl border border-line p-6">
              <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-ink-soft">Related services</h2>
              <ul className="mt-4 space-y-1">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/services/${r.slug}`} className="group flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-surface">
                      <Icon name={r.icon} className="h-4 w-4 text-navy-700" />
                      <span className="flex-1 text-sm font-semibold text-navy-900">{r.name}</span>
                      <ArrowRight className="h-4 w-4 text-ink-soft transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>
      </section>

      <HowItWorks />
      <LeadSection settings={settings} defaultService={service.slug} title={`Enquire About ${service.name}`} />

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: service.name,
          serviceType: service.name,
          description: service.seo.description,
          url: `${site.url}/services/${service.slug}`,
          provider: { '@id': `${site.url}/#organization` },
          areaServed: [{ '@type': 'City', name: 'Chennai' }, { '@type': 'Country', name: 'India' }],
          hasOfferCatalog: { '@type': 'OfferCatalog', name: service.name, itemListElement: service.includes.map((i) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: i.title } })) },
        }}
      />
      {service.faqs.length > 0 && (
        <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: service.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }} />
      )}
    </>
  );
}
