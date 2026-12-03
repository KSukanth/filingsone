import { industries } from '@/content/home';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';

export function Industries() {
  return (
    <section className="section bg-white" aria-labelledby="industries-title">
      <div className="container">
        <SectionHeading id="industries-title" eyebrow="Who We Support" title="Industries & Businesses We Support" description="Assistance tailored to the structure and stage of your business." />
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {industries.map((item, i) => (
            <Reveal as="li" key={item.title} delay={(i % 4) * 0.05}>
              <div className="group h-full rounded-2xl border border-line p-6 transition-all duration-300 hover:border-navy-900 hover:bg-navy-900">
                <Icon name={item.icon} className="h-7 w-7 text-navy-800 transition-colors group-hover:text-brand-orange" />
                <h3 className="mt-5 text-base font-bold transition-colors group-hover:text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted transition-colors group-hover:text-white/75">{item.text}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
