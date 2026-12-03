import { Hero } from '@/components/home/Hero';
import { ServiceSearch } from '@/components/home/ServiceSearch';
import { ServicesGrid } from '@/components/home/ServicesGrid';
import { TradeFeature } from '@/components/home/TradeFeature';
import { HowItWorks } from '@/components/home/HowItWorks';
import { AboutSnapshot } from '@/components/home/AboutSnapshot';
import { WhyChoose } from '@/components/home/WhyChoose';
import { Industries } from '@/components/home/Industries';
import { FaqSection } from '@/components/home/FaqSection';
import { LeadSection } from '@/components/home/LeadSection';
import { getSettings } from '@/lib/cms/settings';
import { getServices } from '@/lib/cms/service-content';
import { pageMetadata } from '@/lib/cms/seo';

export const revalidate = 300;

export function generateMetadata() {
  return pageMetadata({
    path: '/',
    title: 'FilingsOne | Business Registration, GST, Tax & Compliance Services in Chennai',
    description:
      'Company registration, GST registration and returns, income tax and TDS, accounting, ROC and statutory compliance, licensing and IEC registration — professional assistance from FilingsOne, Chennai.',
  });
}

export default async function HomePage() {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  const hasTrade = services.some((s) => s.slug === 'import-export-assistance');
  return (
    <>
      <Hero />
      <ServiceSearch
        services={services.map((s) => ({
          slug: s.slug,
          name: s.name,
          icon: s.icon,
          summary: s.summary,
          terms: [s.shortName, ...s.keywords, ...s.highlights, ...s.includes.map((i) => i.title)].map((t) => t.toLowerCase()),
        }))}
      />
      <ServicesGrid services={services} />
      {hasTrade && <TradeFeature />}
      <HowItWorks />
      <AboutSnapshot />
      <WhyChoose />
      <Industries />
      <FaqSection />
      <LeadSection settings={settings} />
    </>
  );
}
