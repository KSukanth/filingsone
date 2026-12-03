import { whyChoose } from '@/content/home';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';

export function WhyChoose() {
  return (
    <section className="section bg-surface" aria-labelledby="why-title">
      <div className="container">
        <SectionHeading id="why-title" eyebrow="Why Choose FilingsOne" title={<>Your Business Deserves the Right <span className="text-brand-orange">Compliance Partner.</span></>} />
        <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {whyChoose.map((item, i) => (
            <Reveal as="li" key={item.title} delay={(i % 3) * 0.06} className="bg-white p-8 transition-colors hover:bg-[#FBFCFE]">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-orange-soft text-brand-orange-ink">
                <Icon name={item.icon} className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-bold leading-snug">{item.title}</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-muted">{item.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
