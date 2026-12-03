import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { PageHero } from '@/components/site/PageHero';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { CallbackForm } from '@/components/forms/CallbackForm';
import { WhatsAppGlyph } from '@/components/ui/WhatsAppGlyph';
import { getSettings } from '@/lib/cms/settings';
import { pageMetadata } from '@/lib/cms/seo';
import { whatsappUrl } from '@/config/site';

export const revalidate = 300;

export function generateMetadata() {
  return pageMetadata({
    path: '/contact',
    title: 'Contact FilingsOne | Mogappair, Chennai',
    description: 'Contact FilingsOne for company registration, GST, income tax, accounting and compliance assistance. Call, WhatsApp, email or visit our Mogappair, Chennai office.',
  });
}

export default async function ContactPage() {
  const settings = await getSettings();
  const channels = [
    { icon: Phone, label: 'Call us', value: settings.phoneDisplay, href: `tel:+${settings.phoneE164}`, external: false, alt: settings.altPhoneE164 ? { value: settings.altPhoneDisplay ?? '', href: `tel:+${settings.altPhoneE164}` } : undefined },
    { icon: WhatsAppGlyph, label: 'WhatsApp', value: 'Chat with our team', href: whatsappUrl(settings.whatsappE164), external: true },
    { icon: Mail, label: 'Email', value: settings.email, href: `mailto:${settings.email}`, external: false },
  ];
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Contact Us', href: '/contact' }]}
        eyebrow="Contact Us"
        title={<>Let’s Discuss Your Business <span className="text-brand-orange">Requirements.</span></>}
        description="Whether you need help with company registration, GST, taxation, accounting or statutory compliance, connect with our team."
      >
        <ul className="mt-10 grid gap-4 sm:grid-cols-3">
          {channels.map(({ icon: I, label, value, href, external, alt }) =>
            alt ? (
              // Two numbers: each is its own link, so the card is not one big link.
              <li key={label}>
                <div className="flex h-full items-center gap-4 rounded-xl border border-line bg-white p-5 shadow-soft">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white"><I className="h-5 w-5" aria-hidden="true" /></span>
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">{label}</span>
                    <a href={href} className="block font-semibold text-navy-900 hover:text-brand-orange-ink">{value}</a>
                    <a href={alt.href} className="block font-semibold text-navy-900 hover:text-brand-orange-ink">{alt.value}</a>
                  </span>
                </div>
              </li>
            ) : (
            <li key={label}>
              <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="group flex h-full items-center gap-4 rounded-xl border border-line bg-white p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white transition-colors group-hover:bg-brand-orange group-hover:text-navy-900"><I className="h-5 w-5" aria-hidden="true" /></span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">{label}</span>
                  <span className="block break-all font-semibold text-navy-900">{value}</span>
                </span>
              </a>
            </li>
            ),
          )}
        </ul>
      </PageHero>

      <section id="enquiry" className="section bg-white" aria-labelledby="contact-form-title">
        <div className="container grid gap-10 lg:grid-cols-[1.55fr_1fr]">
          <div className="card p-6 md:p-10">
            <h2 id="contact-form-title" className="text-2xl font-extrabold md:text-3xl">Send us your enquiry</h2>
            <p className="mt-2 text-ink-muted">Tell us what your business needs. Our team will review your enquiry and guide you through the next steps.</p>
            <div className="mt-8"><EnquiryForm formType="contact" idPrefix="contact" /></div>
          </div>
          <aside className="space-y-6">
            <div className="rounded-2xl bg-navy-900 p-6 text-white md:p-8">
              <h2 className="text-lg font-bold text-white">Request a Callback</h2>
              <p className="mt-1.5 text-sm text-white/75">Leave your number and we’ll call you back.</p>
              <div className="mt-5"><CallbackForm tone="dark" /></div>
            </div>
            {settings.businessHours && (
              <div className="flex items-start gap-3 rounded-2xl border border-line p-6">
                <Clock className="mt-0.5 h-5 w-5 text-brand-orange-ink" aria-hidden="true" />
                <div>
                  <h2 className="text-base font-bold">Business Hours</h2>
                  <p className="mt-1 text-sm text-ink-muted">{settings.businessHours}</p>
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>

      <section className="bg-surface pb-24 pt-4" aria-labelledby="offices-title">
        <div className="container">
          <h2 id="offices-title" className="pt-16 text-2xl font-extrabold md:text-3xl">{settings.offices.length > 1 ? 'Visit our offices' : 'Visit our office'}</h2>
          <div className={`mt-8 grid gap-6 ${settings.offices.length > 1 ? 'lg:grid-cols-2' : ''}`}>
            {settings.offices.map((o) => (
              <article key={o.label} className="card overflow-hidden">
                <iframe
                  title={`Map of FilingsOne ${o.label}`}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(o.mapQuery)}&output=embed`}
                  className="h-64 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <div className="flex items-start gap-3 p-6">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange-ink" aria-hidden="true" />
                  <div>
                    <h3 className="text-base font-bold">{o.label}</h3>
                    <address className="mt-1 not-italic leading-relaxed text-ink-muted">{o.lines.map((l) => <span key={l} className="block">{l}</span>)}</address>
                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.mapQuery)}`} target="_blank" rel="noopener noreferrer" className="link-arrow mt-3">Get directions</a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
