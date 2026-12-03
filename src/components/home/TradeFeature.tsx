import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, FileCheck2, Globe2, Stamp } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';

const points = [
  { icon: Stamp, label: 'Importer Exporter Code (IEC)' },
  { icon: FileCheck2, label: 'Import & export documentation support' },
  { icon: Globe2, label: 'Related registrations and compliance' },
];

export function TradeFeature() {
  return (
    <section aria-labelledby="trade-title" className="relative overflow-hidden bg-navy-900">
      <Image src="/images/trade-port.jpg" alt="" fill sizes="100vw" className="object-cover opacity-35" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-900/95 to-navy-900/40" />
      <div className="container relative grid items-center gap-12 py-20 md:py-28 lg:grid-cols-[1.1fr_1fr]">
        <Reveal>
          <p className="eyebrow !text-[#FFB27F] before:!bg-brand-orange">Import &amp; Export</p>
          <h2 id="trade-title" className="mt-4 text-balance text-3xl font-extrabold leading-tight text-white md:text-[2.75rem] md:leading-[1.12]">
            Expand Your Business <span className="text-brand-orange">Beyond Borders</span>
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/80">
            Get professional assistance with import and export registrations, documentation and related compliance requirements.
          </p>
          <ul className="mt-8 space-y-3">
            {points.map(({ icon: I, label }) => (
              <li key={label} className="flex items-center gap-3 text-white">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-brand-orange"><I className="h-[18px] w-[18px]" aria-hidden="true" /></span>
                <span className="font-medium">{label}</span>
              </li>
            ))}
          </ul>
          <Link href="/services/import-export-assistance" className="btn-accent mt-10 px-6 py-3.5 text-base">
            Explore Import &amp; Export Services <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Reveal>
        <Reveal delay={0.1} className="relative hidden lg:block">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 shadow-float">
            <Image src="/images/trade-ship.jpg" alt="Container ship docked at a port with cranes" fill sizes="(min-width: 1024px) 520px, 0px" className="object-cover" />
          </div>
          <div className="absolute -bottom-6 -left-6 rounded-xl bg-white px-5 py-4 shadow-float">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Start with</p>
            <p className="mt-0.5 font-heading text-lg font-bold text-navy-900">IEC Registration</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
