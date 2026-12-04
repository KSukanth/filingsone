import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { WhatsAppGlyph } from '@/components/ui/WhatsAppGlyph';
import { whatsappUrl, type SiteSettings } from '@/config/site';

type Channel = {
  key: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' }>;
  label: string;
  value: React.ReactNode;
  href: string;
  action: string;
  external?: boolean;
};

/** "Get in Touch": contact details only (call, WhatsApp, email, office). Anchor #get-in-touch. */
export function LeadSection({ settings, title, description }: { settings: SiteSettings; title?: string; description?: string }) {
  const office = settings.offices[0];
  const channels: Channel[] = [
    { key: 'call', icon: Phone, label: 'Phone', value: settings.phoneDisplay, href: `tel:+${settings.phoneE164}`, action: 'Call now' },
    { key: 'whatsapp', icon: WhatsAppGlyph, label: 'WhatsApp', value: 'Chat with our team', href: whatsappUrl(settings.whatsappE164), action: 'Start a chat', external: true },
    { key: 'email', icon: Mail, label: 'Email', value: settings.email, href: `mailto:${settings.email}`, action: 'Send an email' },
  ];
  if (office) {
    channels.push({
      key: 'office',
      icon: MapPin,
      label: 'Office address',
      // The last line ("Tamil Nadu, India – 600037") stays together.
      value: (
        <>
          {office.lines.slice(0, -1).join(', ')}
          {office.lines.length > 1 && ', '}
          <span className="whitespace-nowrap">{office.lines[office.lines.length - 1]}</span>
        </>
      ),
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(office.mapQuery)}`,
      action: 'Get directions',
      external: true,
    });
  }

  // Dividers between cells: stacked on mobile, 2×2 on tablet, one row on desktop.
  const cellBorders = [
    '',
    'border-t border-line sm:border-t-0 sm:border-l',
    'border-t border-line lg:border-t-0 lg:border-l',
    'border-t border-line sm:border-l lg:border-t-0',
  ];

  return (
    <section id="get-in-touch" className="section relative overflow-hidden bg-white" aria-labelledby="get-in-touch-title">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[58%] bg-navy-900" />
      <div aria-hidden="true" className="bg-grid absolute inset-x-0 top-0 h-[58%] opacity-[0.15] [filter:invert(1)]" />
      <div className="container relative">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow !text-[#FFB27F] before:!bg-brand-orange">Get in Touch</p>
          <h2 id="get-in-touch-title" className="mt-4 text-balance text-3xl font-extrabold leading-tight text-white md:text-[2.5rem]">
            {title ?? 'Talk to Our Team'}
          </h2>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-white/75">
            {description ?? 'Call, WhatsApp, email or visit our office. Our team will understand your requirement and guide you through the next steps.'}
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-6xl overflow-hidden rounded-2xl border border-line bg-white shadow-lift">
          <div className="h-1 bg-gradient-to-r from-brand-orange via-brand-orange to-navy-800" aria-hidden="true" />
          <ul className="grid sm:grid-cols-2 lg:grid-cols-4">
            {channels.map(({ key, icon: I, label, value, href, action, external }, i) => (
              <li key={key} className={cellBorders[i] ?? ''}>
                <a
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="group flex h-full flex-col px-6 py-7 transition-colors hover:bg-surface lg:px-7"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-orange-soft text-brand-orange-ink">
                      <I className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
                    </span>
                    <span className="text-[0.8125rem] font-semibold text-ink-muted">{label}</span>
                  </span>
                  <span className="mt-4 break-words text-[0.9375rem] font-semibold leading-relaxed text-navy-900">{value}</span>
                  <span className="mt-auto pt-4 text-[0.8125rem] font-semibold text-navy-700 underline-offset-4 group-hover:text-brand-orange-ink group-hover:underline">
                    {action}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {settings.businessHours && (
          <p className="mt-8 flex items-center justify-center gap-2 text-sm text-ink-muted">
            <Clock className="h-4 w-4 text-brand-orange-ink" aria-hidden="true" />
            {settings.businessHours}
          </p>
        )}
      </div>
    </section>
  );
}
