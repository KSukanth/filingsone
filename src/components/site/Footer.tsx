import Image from 'next/image';
import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { WhatsAppGlyph } from '@/components/ui/WhatsAppGlyph';
import { legalLinks, navigation, site, whatsappUrl, type SiteSettings } from '@/config/site';
import type { Service } from '@/content/services';

const socialLabels: Record<string, string> = { linkedin: 'LinkedIn', facebook: 'Facebook', instagram: 'Instagram', x: 'X (Twitter)', youtube: 'YouTube' };

export function Footer({ settings, services }: { settings: SiteSettings; services: Pick<Service, 'slug' | 'name'>[] }) {
  const social = Object.entries(settings.social).filter(([, url]) => typeof url === 'string' && url.startsWith('https://'));
  const office = settings.offices[0];
  return (
    <footer className="relative overflow-hidden bg-navy-900 text-white/75">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-brand-orange/10 blur-3xl" />
      <div className="container relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_1.1fr_1.15fr] lg:py-20">
        <div>
          <Link href="/" aria-label="FilingsOne home" className="inline-flex rounded-xl bg-white px-4 py-3">
            <Image src="/images/filingsone-logo.png" alt="FilingsOne" width={2140} height={459} className="h-9 w-auto" sizes="200px" />
          </Link>
          <p className="mt-6 max-w-sm text-sm leading-relaxed">
            Professional assistance for business registration, accounting, taxation, licensing and statutory compliance — from Chennai, for businesses across India.
          </p>
          {social.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Social media">
              {social.map(([key, url]) => (
                <li key={key}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-white/80 hover:border-white/40 hover:text-white">
                    {socialLabels[key] ?? key}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label="Footer">
          <h2 className="font-heading text-sm font-bold uppercase tracking-[0.14em] text-white">Company</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {navigation.map((item) => (
              <li key={item.href}><Link href={item.href} className="hover:text-white">{item.label}</Link></li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Services">
          <h2 className="font-heading text-sm font-bold uppercase tracking-[0.14em] text-white">Services</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {services.map((s) => (
              <li key={s.slug}><Link href={`/services/${s.slug}`} className="hover:text-white">{s.name}</Link></li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-heading text-sm font-bold uppercase tracking-[0.14em] text-white">Contact</h2>
          <ul className="mt-5 space-y-4 text-sm">
            <li>
              <a href={`tel:+${settings.phoneE164}`} className="flex items-start gap-3 hover:text-white">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                {settings.phoneDisplay}
              </a>
            </li>
            {settings.altPhoneE164 && (
              <li>
                <a href={`tel:+${settings.altPhoneE164}`} className="flex items-start gap-3 hover:text-white">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                  {settings.altPhoneDisplay}
                </a>
              </li>
            )}
            <li>
              <a href={`mailto:${settings.email}`} className="flex items-start gap-3 break-all hover:text-white">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                {settings.email}
              </a>
            </li>
            <li>
              <a href={whatsappUrl(settings.whatsappE164)} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 hover:text-white">
                <WhatsAppGlyph className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                Chat on WhatsApp
              </a>
            </li>
            {office && (
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                <address className="not-italic leading-relaxed">
                  <span className="block font-semibold text-white">{office.label}</span>
                  {office.lines.join(', ')}
                </address>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container flex flex-col gap-4 py-6 text-xs md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {legalLinks.map((l) => (
              <li key={l.href}><Link href={l.href} className="hover:text-white">{l.label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
