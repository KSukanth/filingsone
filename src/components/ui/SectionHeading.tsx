import { Reveal } from './Reveal';

export function SectionHeading({ eyebrow, title, description, align = 'center', id }: { eyebrow?: string; title: React.ReactNode; description?: React.ReactNode; align?: 'center' | 'left'; id?: string }) {
  return (
    <Reveal className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 id={id} className="mt-4 text-balance text-3xl font-extrabold leading-tight md:text-[2.5rem] md:leading-[1.15]">{title}</h2>
      {description && <p className="mt-4 text-pretty text-[1.0625rem] leading-relaxed text-ink-muted">{description}</p>}
    </Reveal>
  );
}
