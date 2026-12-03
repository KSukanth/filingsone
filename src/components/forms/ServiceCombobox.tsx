'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { serviceOptions, type ServiceOption } from '@/content/services';

/**
 * Searchable "Interested Service" picker (WAI-ARIA combobox + listbox).
 * Typing filters the website's categories and the CRM's full service catalogue as you type:
 * names starting with the text first, then words starting with it, then anywhere in the name,
 * then matches on search keywords (e.g. "loan" → Business Loan Assistance, DSCR Report).
 * Only a picked option sets the value, so the form always sends a valid CRM service.
 */

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

type Scored = { option: ServiceOption; score: number };

function scoreOption(o: ServiceOption, tokens: string[]): number {
  const label = norm(o.label);
  const words = label.split(' ');
  const keys = (o.keywords ?? []).map(norm).join(' ');
  let total = 0;
  for (const t of tokens) {
    let s: number;
    if (label.startsWith(t)) s = 0;
    else if (words.some((w) => w.startsWith(t))) s = 1;
    else if (label.includes(t)) s = 2;
    else if (keys.split(' ').some((w) => w.startsWith(t)) || keys.includes(t)) s = 3;
    else return -1;
    total += s;
  }
  return total;
}

function filterOptions(query: string): Scored[] {
  const tokens = norm(query).split(' ').filter(Boolean);
  if (!tokens.length) return serviceOptions.map((option) => ({ option, score: 0 }));
  const groupRank = { main: 0, crm: 1, other: 2 } as const;
  return serviceOptions
    .map((option) => ({ option, score: option.group === 'other' ? -1 : scoreOption(option, tokens) }))
    .filter((r) => r.score >= 0)
    .sort((a, b) => a.score - b.score || groupRank[a.option.group] - groupRank[b.option.group] || a.option.label.localeCompare(b.option.label));
}

/** Bold the parts of the label that match what was typed. */
function Highlight({ text, query }: { text: string; query: string }) {
  const tokens = norm(query).split(' ').filter(Boolean);
  if (!tokens.length) return <>{text}</>;
  const lower = text.toLowerCase();
  const marks = new Array(text.length).fill(false);
  for (const t of tokens) {
    let i = lower.indexOf(t);
    while (i !== -1) {
      for (let k = i; k < i + t.length; k++) marks[k] = true;
      i = lower.indexOf(t, i + t.length);
    }
  }
  const parts: { s: string; m: boolean }[] = [];
  for (let i = 0; i < text.length; i++) {
    const last = parts[parts.length - 1];
    if (last && last.m === marks[i]) last.s += text[i];
    else parts.push({ s: text[i], m: marks[i] });
  }
  return <>{parts.map((p, i) => (p.m ? <mark key={i} className="bg-transparent font-bold text-navy-900">{p.s}</mark> : <span key={i}>{p.s}</span>))}</>;
}

export function ServiceCombobox({
  id,
  name = 'service',
  value,
  onChange,
  onBlur,
  invalid,
  describedBy,
  className = 'field',
  placeholder = 'Search or select a service',
}: {
  id: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  invalid?: boolean;
  describedBy?: string;
  className?: string;
  placeholder?: string;
}) {
  const listId = useId();
  const selected = serviceOptions.find((o) => o.value === value);
  const [query, setQuery] = useState(selected?.label ?? '');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [typed, setTyped] = useState(false); // true once the visitor edits the text
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Keep the text in step when the value changes from outside (Enquire Now buttons, ?service=, reset).
  useEffect(() => {
    setQuery(selected?.label ?? '');
    setTyped(false);
  }, [selected?.label]);

  const results = useMemo(() => filterOptions(typed ? query : ''), [query, typed]);
  const showGroups = !typed || !norm(query);
  const otherOption = serviceOptions.find((o) => o.group === 'other')!;

  // Visible options in order (the list always ends with "Other").
  const visible = useMemo(() => {
    const list = results.map((r) => r.option).filter((o) => o.group !== 'other');
    return [...list, otherOption];
  }, [results, otherOption]);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  // Close when clicking anywhere else.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  });

  const choose = (o: ServiceOption) => {
    onChange(o.value);
    setQuery(o.label);
    setTyped(false);
    setOpen(false);
  };

  const close = () => {
    setOpen(false);
    // Exact (case-insensitive) typed match counts as a pick; otherwise show the current choice again.
    const exact = typed && serviceOptions.find((o) => norm(o.label) === norm(query));
    if (exact) choose(exact);
    else {
      setQuery(selected?.label ?? '');
      setTyped(false);
    }
  };

  const openList = () => {
    setOpen(true);
    const idx = selected ? visible.findIndex((o) => o.value === selected.value) : 0;
    setActive(idx >= 0 ? idx : 0);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return openList();
      setActive((i) => (e.key === 'ArrowDown' ? Math.min(i + 1, visible.length - 1) : Math.max(i - 1, 0)));
    } else if (e.key === 'Enter') {
      if (open && visible[active]) {
        e.preventDefault(); // pick, don't submit the form
        choose(visible[active]);
      }
    } else if (e.key === 'Escape') {
      if (open) {
        e.preventDefault();
        close();
      }
    } else if (e.key === 'Tab') {
      if (open) close();
    } else if (e.key === 'Home' && open) {
      e.preventDefault();
      setActive(0);
    } else if (e.key === 'End' && open) {
      e.preventDefault();
      setActive(visible.length - 1);
    }
  };

  const optionId = (i: number) => `${listId}-o${i}`;

  const renderOption = (o: ServiceOption, i: number) => {
    const isSel = o.value === value;
    const isActive = i === active;
    return (
      <li
        key={o.value}
        id={optionId(i)}
        data-index={i}
        role="option"
        aria-selected={isSel}
        onMouseDown={(e) => e.preventDefault()}
        onMouseMove={() => setActive(i)}
        onClick={() => choose(o)}
        className={`flex cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-[0.9rem] leading-snug ${
          isActive ? 'bg-navy-50 text-navy-900' : 'text-ink'
        }`}
      >
        <span className="min-w-0">
          <Highlight text={o.label} query={typed ? query : ''} />
        </span>
        {isSel && <Check className="h-4 w-4 shrink-0 text-brand-orange-ink" aria-hidden="true" />}
      </li>
    );
  };

  let index = -1;
  const mainOpts = visible.filter((o) => o.group === 'main');
  const crmOpts = visible.filter((o) => o.group === 'crm');
  const matchCount = visible.length - 1;

  return (
    <div ref={wrapRef} className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && visible[active] ? optionId(active) : undefined}
          aria-invalid={invalid ? true : undefined}
          aria-describedby={describedBy}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder={placeholder}
          className={`${className} pl-9 pr-16`}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setTyped(true);
            setOpen(true);
            setActive(0);
            if (value) onChange('');
          }}
          onFocus={() => {
            if (!open) openList();
          }}
          onClick={() => {
            if (!open) openList();
          }}
          onBlur={() => onBlur?.()}
          onKeyDown={onKeyDown}
        />
        <div className="absolute inset-y-0 right-2 flex items-center gap-0.5">
          {(query || value) && (
            <button
              type="button"
              tabIndex={-1}
              aria-label="Clear service"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onChange('');
                setQuery('');
                setTyped(true);
                setOpen(true);
                setActive(0);
                inputRef.current?.focus();
              }}
              className="rounded p-1 text-ink-soft hover:bg-surface hover:text-navy-900"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            tabIndex={-1}
            aria-label={open ? 'Close service list' : 'Show all services'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (open) close();
              else {
                inputRef.current?.focus();
                openList();
              }
            }}
            className="rounded p-1 text-ink-soft hover:bg-surface hover:text-navy-900"
          >
            <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full z-40 mt-1.5 overflow-hidden rounded-xl border border-line bg-white shadow-lift">
          <p className="border-b border-line bg-surface px-3 py-1.5 text-[0.75rem] text-ink-muted" aria-live="polite">
            {showGroups
              ? 'Start typing to search, e.g. GST, FSSAI, Trademark'
              : matchCount
                ? `${matchCount} matching service${matchCount === 1 ? '' : 's'}`
                : `No service matches “${query.trim()}”. Choose Other and describe it below.`}
          </p>
          <ul ref={listRef} id={listId} role="listbox" aria-label="Services" className="max-h-64 overflow-y-auto overscroll-contain p-1.5">
            {showGroups ? (
              <>
                <li role="presentation" className="px-3 pb-1 pt-1.5 text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-ink-soft">Main services</li>
                {mainOpts.map((o) => renderOption(o, ++index))}
                <li role="presentation" className="mt-1 border-t border-line px-3 pb-1 pt-2.5 text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-ink-soft">All services (A–Z)</li>
                {crmOpts.map((o) => renderOption(o, ++index))}
              </>
            ) : (
              visible.slice(0, -1).map((o) => renderOption(o, ++index))
            )}
            <li role="presentation" className="my-1 border-t border-line" />
            {renderOption(otherOption, ++index)}
          </ul>
        </div>
      )}
    </div>
  );
}
