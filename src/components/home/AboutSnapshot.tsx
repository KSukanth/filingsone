import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Eye, Target } from 'lucide-react';
import { mission, vision } from '@/content/home';
import { Reveal } from '@/components/ui/Reveal';

export function AboutSnapshot() {
  return (
    <section className="section bg-white" aria-labelledby="about-title">
      <div className="container grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative">
          <div className="relative aspect-[5/4] overflow-hidden rounded-2xl">
            <Image src="/images/about-meeting.jpg" alt="FilingsOne team member consulting with a client" fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
          </div>
          <div aria-hidden="true" className="absolute -bottom-5 -right-5 -z-10 h-full w-full rounded-2xl border-2 border-brand-orange/40" />
        </Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow">About FilingsOne</p>
          <h2 id="about-title" className="mt-4 text-balance text-3xl font-extrabold leading-tight md:text-[2.5rem] md:leading-[1.15]">
            Supporting Businesses Through Registration, Compliance and Financial Organisation.
          </h2>
          <p className="mt-5 text-[1.0625rem] leading-relaxed text-ink-muted">
            FilingsOne is focused on providing professional assistance across business registration, accounting, taxation, licensing and statutory compliance — bringing multiple service requirements together through an organised, professional approach.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-line p-5">
              <Target className="h-5 w-5 text-brand-orange-ink" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold">Our Mission</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{mission}</p>
            </div>
            <div className="rounded-xl border border-line p-5">
              <Eye className="h-5 w-5 text-brand-orange-ink" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold">Our Vision</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{vision}</p>
            </div>
          </div>
          <Link href="/about" className="btn-primary mt-8">
            More About Us <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
