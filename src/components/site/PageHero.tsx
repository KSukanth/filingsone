import { Breadcrumbs, type Crumb } from './Breadcrumbs';

/** Header band for internal pages. */
export function PageHero({ eyebrow, title, description, crumbs, children }: { eyebrow?: string; title: React.ReactNode; description?: React.ReactNode; crumbs: Crumb[]; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-surface">
      <div aria-hidden="true" className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
      <div aria-hidden="true" className="absolute -right-24 top-10 h-64 w-64 rounded-full bg-brand-orange/10 blur-3xl" />
      <div className="container relative py-14 md:py-20">
        <Breadcrumbs items={crumbs} />
        {eyebrow && <p className="eyebrow mt-8">{eyebrow}</p>}
        <h1 className="mt-4 max-w-3xl text-balance text-4xl font-extrabold leading-[1.1] md:text-5xl">{title}</h1>
        {description && <p className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-ink-muted">{description}</p>}
        {children}
      </div>
    </section>
  );
}
