import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { WhatsAppFloat } from '@/components/site/WhatsAppFloat';
import { AttributionTracker } from '@/components/site/AttributionTracker';
import { EnquiryModal } from '@/components/forms/EnquiryModal';
import { JsonLd } from '@/components/site/JsonLd';
import { getSettings } from '@/lib/cms/settings';
import { getServices } from '@/lib/cms/service-content';
import { site } from '@/config/site';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  const office = settings.offices[0];
  return (
    <>
      <Header
        services={services.map((s) => ({ slug: s.slug, name: s.name, icon: s.icon, summary: s.summary }))}
        phoneDisplay={settings.phoneDisplay}
        phoneE164={settings.phoneE164}
        whatsappE164={settings.whatsappE164}
      />
      <main id="main">{children}</main>
      <Footer settings={settings} services={services} />
      <WhatsAppFloat whatsappE164={settings.whatsappE164} serviceNames={Object.fromEntries(services.map((s) => [s.slug, s.name]))} />
      <AttributionTracker />
      <EnquiryModal />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ProfessionalService',
          '@id': `${site.url}/#organization`,
          name: site.name,
          url: site.url,
          logo: `${site.url}${site.logo}`,
          image: `${site.url}/images/og-default.jpg`,
          description: site.description,
          telephone: `+${settings.phoneE164}`,
          ...(settings.altPhoneE164 ? { contactPoint: [{ '@type': 'ContactPoint', telephone: `+${settings.altPhoneE164}`, contactType: 'customer service' }] } : {}),
          email: settings.email,
          areaServed: [{ '@type': 'City', name: 'Chennai' }, { '@type': 'Country', name: 'India' }],
          address: office
            ? { '@type': 'PostalAddress', streetAddress: office.lines[0], addressLocality: 'Mogappair, Chennai', postalCode: '600037', addressRegion: site.region, addressCountry: site.country }
            : undefined,
          sameAs: Object.values(settings.social).filter(Boolean),
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Business registration, tax and compliance services',
            itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, url: `${site.url}/services/${s.slug}` } })),
          },
        }}
      />
    </>
  );
}
