'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { Icon } from '@/components/ui/Icon';

export interface SearchableService {
  slug: string;
  name: string;
  icon: string;
  summary: string;
  terms: string[];
}

const shortcuts = [
  { label: 'Company Registration', slug: 'company-registration' },
  { label: 'GST Registration', slug: 'gst-registration-returns' },
  { label: 'Income Tax', slug: 'income-tax-tds' },
  { label: 'ROC Compliance', slug: 'roc-mca-esi-epf' },
];

function score(service: SearchableService, query: string): number {
  const q = query.toLowerCase().trim();
  if (!q) return 0;
  const words = q.split(/\s+/).filter(Boolean);
  const name = service.name.toLowerCase();
  let total = 0;
  for (const w of words) {
    if (name.startsWith(w)) total += 6;
    else if (name.includes(w)) total += 4;
    else if (service.terms.some((t) => t.startsWith(w))) total += 3;
    else if (service.terms.some((t) => t.includes(w))) total += 1;
    else return 0; // every word must match something
  }
  return total;
}

/** Filters the real service catalogue and links to each service page. */
export function ServiceSearch({ services }: { services: SearchableService[] }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return services
      .map((s) => ({ s, score: score(s, query) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.s);
  }, [query, services]);

  const visible = shortcuts.filter((sc) => services.some((s) => s.slug === sc.slug));
  const showList = open && query.trim().length > 0;

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = results[active];
      if (target) router.push(`/services/${target.slug}`);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <section aria-labelledby="search-title" className="relative z-10 -mt-6 pb-6 md:-mt-10">
      <div className="container">
        <div className="mx-auto max-w-4xl rounded-2xl border border-line bg-white p-6 shadow-lift md:p-9">
          <h2 id="search-title" className="text-center text-2xl font-extrabold md:text-[1.75rem]">Find the Right Service for Your Business</h2>
          <form role="search" className="relative mt-6" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor={`${listId}-input`} className="sr-only">Search services</label>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
            <input
              ref={inputRef}
              id={`${listId}-input`}
              type="search"
              role="combobox"
              aria-expanded={showList}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={showList && results[active] ? `${listId}-${results[active].slug}` : undefined}
              autoComplete="off"
              placeholder="Search GST, Company Registration, Income Tax, ROC Filing..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onBlur={() => setTimeout(() => setOpen(false), 150)}
              onKeyDown={onKeyDown}
              className="h-14 w-full rounded-xl border border-line bg-surface pl-12 pr-4 text-base text-navy-900 placeholder:text-ink-soft focus:border-navy-700 focus:bg-white focus:outline-none focus:ring-4 focus:ring-navy-700/10"
            />
            {showList && (
              <ul id={listId} role="listbox" aria-label="Matching services" className="absolute inset-x-0 top-full z-20 mt-2 max-h-[380px] overflow-auto rounded-xl border border-line bg-white p-2 shadow-float">
                {results.length === 0 ? (
                  <li className="px-4 py-5 text-sm text-ink-muted" role="option" aria-selected="false" aria-disabled="true">
                    No matching service found.{' '}
                    <Link href="/contact#enquiry" className="font-semibold text-navy-900 underline">Tell us what you need</Link> and our team will guide you.
                  </li>
                ) : (
                  results.map((s, i) => (
                    <li key={s.slug} id={`${listId}-${s.slug}`} role="option" aria-selected={i === active}>
                      <Link
                        href={`/services/${s.slug}`}
                        onMouseEnter={() => setActive(i)}
                        className={`flex items-center gap-3 rounded-lg px-3 py-3 ${i === active ? 'bg-surface' : ''}`}
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-800"><Icon name={s.icon} className="h-[18px] w-[18px]" /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-navy-900">{s.name}</span>
                          <span className="block truncate text-xs text-ink-muted">{s.summary}</span>
                        </span>
                        <ArrowRight className="h-4 w-4 text-ink-soft" aria-hidden="true" />
                      </Link>
                    </li>
                  ))
                )}
              </ul>
            )}
          </form>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="mr-1 text-sm text-ink-muted">Popular:</span>
            {visible.map((sc) => (
              <Link key={sc.slug} href={`/services/${sc.slug}`} className="rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium text-navy-900 transition-colors hover:border-brand-orange hover:bg-brand-orange-soft">
                {sc.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
