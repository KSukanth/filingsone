import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Eye, Target } from 'lucide-react';
import { PageHero } from '@/components/site/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import { WhyChoose } from '@/components/home/WhyChoose';
import { HowItWorks } from '@/components/home/HowItWorks';
import { LeadSection } from '@/components/home/LeadSection';
import { mission, values, vision } from '@/content/home';
import { getSettings } from '@/lib/cms/settings';
import { pageMetadata } from '@/lib/cms/seo';

export const revalidate = 300;

export function generateMetadata() {
  return pageMetadata({
    path: '/about',
    title: 'About FilingsOne | Business Registration & Compliance Partner, Chennai',
    description: 'FilingsOne provides professional assistance across business registration, accounting, taxation, licensing and statutory compliance for businesses in Chennai and across India.',
  });
}

export default async function AboutPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero
        crumbs={[{ label: 'About Us', href: '/about' }]}
        eyebrow="About Us"
        title={<>Supporting Businesses Through Registration, Compliance and <span className="text-brand-orange">Financial Organisation.</span></>}
      />

      <section className="section bg-white">
        <div className="container grid items-start gap-14 lg:grid-cols-2 lg:gap-20">
          <Reveal className="space-y-5 text-[1.0625rem] leading-relaxed text-ink-muted">
            <p className="text-xl font-medium leading-relaxed text-navy-900">
              FilingsOne is focused on providing professional assistance across business registration, accounting, taxation, licensing and statutory compliance.
            </p>
            <p>We aim to simplify business-related formalities by bringing multiple service requirements together through an organised and professional service approach.</p>
            <p>From entrepreneurs starting a new business to established organisations managing ongoing compliance, FilingsOne helps customers navigate their business requirements with clarity and support.</p>
            <Link href="/services" className="btn-primary !mt-8">Explore Our Services <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </Reveal>
          <Reveal delay={0.1} className="grid grid-cols-5 gap-4">
            <div className="relative col-span-3 aspect-[3/4] overflow-hidden rounded-2xl">
              <Image src="/images/about-meeting.jpg" alt="Consultation meeting at the FilingsOne office" fill sizes="(min-width:1024px) 340px, 60vw" className="object-cover" />
            </div>
            <div className="col-span-2 flex flex-col gap-4 pt-12">
              <div className="relative aspect-[3/4] overflow-hidden rounded-2xl">
                <Image src="/images/about-office.jpg" alt="Modern office workspace" fill sizes="(min-width:1024px) 220px, 40vw" className="object-cover" />
              </div>
              <div className="rounded-2xl bg-navy-900 p-5 text-white">
                <p className="font-heading text-sm font-bold leading-snug">Registration · Compliance · Filings</p>
                <p className="mt-1 text-xs text-white/70">Mogappair, Chennai</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-surface py-20 md:py-24" aria-label="Mission and vision">
        <div className="container grid gap-6 md:grid-cols-2">
          <Reveal className="card p-8 md:p-10">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-orange-soft text-brand-orange-ink"><Target className="h-6 w-6" aria-hidden="true" /></span>
            <h2 className="mt-6 text-2xl font-extrabold">Our Mission</h2>
            <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink-muted">{mission}</p>
          </Reveal>
          <Reveal delay={0.08} className="card p-8 md:p-10">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-50 text-navy-800"><Eye className="h-6 w-6" aria-hidden="true" /></span>
            <h2 className="mt-6 text-2xl font-extrabold">Our Vision</h2>
            <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink-muted">{vision}</p>
          </Reveal>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="values-title">
        <div className="container">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <Reveal>
              <p className="eyebrow">Our Values</p>
              <h2 id="values-title" className="mt-4 text-3xl font-extrabold md:text-[2.5rem]">The principles behind our work</h2>
              <p className="mt-4 text-[1.0625rem] leading-relaxed text-ink-muted">How we approach every registration, filing and conversation with our customers.</p>
            </Reveal>
            <ul className="grid gap-3 sm:grid-cols-2">
              {values.map((v, i) => (
                <Reveal as="li" key={v} delay={i * 0.05} className={`flex items-center gap-3 rounded-xl border border-line px-5 py-4 ${i === values.length - 1 ? 'sm:col-span-2' : ''}`}>
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-orange-ink" aria-hidden="true" />
                  <span className="font-heading font-bold text-navy-900">{v}</span>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <WhyChoose />
      <HowItWorks />
      <LeadSection settings={settings} />
    </>
  );
}
