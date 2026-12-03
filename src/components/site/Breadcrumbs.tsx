import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { site } from '@/config/site';
import { JsonLd } from './JsonLd';

export interface Crumb { label: string; href: string }

export function Breadcrumbs({ items, tone = 'dark' }: { items: Crumb[]; tone?: 'dark' | 'light' }) {
  const all = [{ label: 'Home', href: '/' }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol className={`flex flex-wrap items-center gap-1.5 text-[0.8125rem] font-medium ${tone === 'light' ? 'text-white/70' : 'text-ink-muted'}`}>
          {all.map((c, i) => (
            <li key={c.href} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />}
              {i === all.length - 1 ? (
                <span aria-current="page" className={tone === 'light' ? 'text-white' : 'text-navy-900'}>{c.label}</span>
              ) : (
                <Link href={c.href} className={tone === 'light' ? 'hover:text-white' : 'hover:text-navy-900'}>{c.label}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: all.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: `${site.url}${c.href === '/' ? '' : c.href}` })),
        }}
      />
    </>
  );
}
