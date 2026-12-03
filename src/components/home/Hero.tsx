import Link from 'next/link';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { heroTrust } from '@/content/home';
import { Reveal } from '@/components/ui/Reveal';
import { EnquiryForm } from '@/components/forms/EnquiryForm';

/** Homepage hero: value proposition left, enquiry form (delivered to the CRM) right. */
export function Hero() {
  return (
    <section className="relative overflow-hidden bg-white" aria-labelledby="hero-title">
      {/* Background: soft light-blue shapes and orange accents */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-navy-50 blur-2xl" />
        <div className="absolute right-[-10%] top-[-20%] h-[640px] w-[640px] rounded-full bg-[#EAF1FB]" />
        <div className="bg-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)] opacity-60" />
        <div className="absolute bottom-24 left-[46%] h-2 w-2 rounded-full bg-brand-orange" />
        <div className="absolute right-[6%] top-[18%] h-3 w-3 rounded-full border-2 border-brand-orange" />
      </div>

      <div className="container relative grid items-center gap-12 pb-16 pt-8 md:pt-10 lg:grid-cols-[1fr_1fr] lg:items-start lg:gap-12 lg:pb-20 lg:pt-6">
        <div>
          <Reveal>
            <p className="eyebrow">Your Business Compliance Partner</p>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 id="hero-title" className="mt-4 text-balance text-[2.5rem] font-extrabold leading-[1.08] tracking-[-0.025em] sm:text-5xl lg:text-display">
              Business <span className="text-brand-orange">Registration</span>, Tax &amp; <span className="text-brand-orange">Compliance</span> – Made Simple.
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-ink-muted">
              From starting your business to managing ongoing statutory requirements, FilingsOne provides professional assistance for registration, accounting, taxation, government licensing and business compliance.
            </p>
            <p className="mt-4 max-w-xl text-pretty text-[1.0625rem] leading-relaxed text-ink-muted">
              Focus on growing your business while we help you manage your filing and compliance requirements.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/services" className="btn-accent px-6 py-3.5 text-base">
                Explore Our Services <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="#hero-enquiry" className="btn-outline px-6 py-3.5 text-base">
                <MessageCircle className="h-4 w-4" aria-hidden="true" /> Talk to an Expert
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.2}>
            <ul className="mt-8 grid max-w-xl grid-cols-1 gap-x-6 gap-y-3 border-t border-line pt-6 sm:grid-cols-2">
              {heroTrust.map((t) => (
                <li key={t} className="flex items-center gap-2.5 text-[0.9375rem] font-medium text-navy-900">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-orange/15">
                    <Check className="h-3.5 w-3.5 text-brand-orange-ink" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* Enquiry form */}
        <Reveal delay={0.1} className="relative mx-auto w-full max-w-[600px] lg:mr-0">
          <div id="hero-enquiry" className="relative isolate scroll-mt-28 lg:mt-2">
            <div aria-hidden="true" className="absolute -inset-3 -z-10 rounded-[1.75rem] bg-navy-900/[0.04] sm:-inset-4" />
            <div aria-hidden="true" className="absolute -right-5 -top-5 -z-10 hidden h-28 w-28 rounded-full border-[12px] border-brand-orange/90 [clip-path:inset(0_0_50%_0)] sm:block" />
            <div className="rounded-2xl border border-line bg-white shadow-lift">
              <div className="-mx-px -mt-px h-1.5 rounded-t-2xl bg-gradient-to-r from-brand-orange via-brand-orange to-navy-800" aria-hidden="true" />
              <div className="p-5 md:px-7 md:pb-6 md:pt-5">
                <h2 className="text-xl font-extrabold text-navy-900 md:text-[1.375rem]">Get Expert Assistance</h2>
                <p className="mt-0.5 text-[0.8125rem] text-ink-muted">Share your requirement and our team will get back to you.</p>
                <div className="mt-3.5">
                  <EnquiryForm idPrefix="hero" compact />
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
