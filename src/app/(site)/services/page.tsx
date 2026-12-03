import { PageHero } from '@/components/site/PageHero';
import { ServicesGrid } from '@/components/home/ServicesGrid';
import { HowItWorks } from '@/components/home/HowItWorks';
import { LeadSection } from '@/components/home/LeadSection';
import { getServices } from '@/lib/cms/service-content';
import { getSettings } from '@/lib/cms/settings';
import { pageMetadata } from '@/lib/cms/seo';

export const revalidate = 300;

export function generateMetadata() {
  return pageMetadata({
    path: '/services',
    title: 'Business Registration, Tax & Compliance Services in Chennai',
    description: 'Accounting, GST, income tax and TDS, company registration, ROC and statutory compliance, licensing and import–export assistance from FilingsOne, Chennai.',
  });
}

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([getServices(), getSettings()]);
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Services', href: '/services' }]}
        eyebrow="Our Services"
        title={<>Registration, Tax &amp; Compliance Services <span className="text-brand-orange">Under One Roof</span></>}
        description="Choose a service to see what is included, who it is for and how we work — or tell us your requirement and we’ll guide you."
      />
      <ServicesGrid services={services} showHeading={false} />
      <HowItWorks />
      <LeadSection settings={settings} />
    </>
  );
}
