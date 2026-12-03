import { processSteps } from '@/content/home';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';

export function HowItWorks() {
  return (
    <section className="section bg-surface" aria-labelledby="process-title">
      <div className="container">
        <SectionHeading id="process-title" eyebrow="How It Works" title="A Clear, Organised Process" description="Four simple steps from your first conversation to continued support." />
        <ol className="relative mt-16 grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <div aria-hidden="true" className="absolute left-[12%] right-[12%] top-7 hidden h-px bg-gradient-to-r from-navy-100 via-brand-orange/60 to-navy-100 lg:block" />
          {processSteps.map((step, i) => (
            <Reveal as="li" key={step.number} delay={i * 0.1} className="relative flex flex-col items-center text-center">
              <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-4 border-surface bg-navy-900 font-heading text-lg font-extrabold text-white ring-1 ring-navy-100">
                {step.number}
              </span>
              <h3 className="mt-6 text-lg font-bold">{step.title}</h3>
              <p className="mt-2 max-w-[260px] text-[0.9375rem] leading-relaxed text-ink-muted">{step.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
