'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Menu, Phone, X } from 'lucide-react';
import { Icon } from '@/components/ui/Icon';
import { WhatsAppGlyph } from '@/components/ui/WhatsAppGlyph';
import { navigation, whatsappUrl } from '@/config/site';

export interface HeaderService {
  slug: string;
  name: string;
  icon: string;
  summary: string;
}

interface HeaderProps {
  services: HeaderService[];
  phoneDisplay: string;
  phoneE164: string;
  whatsappE164: string;
}

export function Header({ services, phoneDisplay, phoneE164, whatsappE164 }: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  // The drawer is portalled to <body>: the header's backdrop-blur would otherwise trap the fixed drawer inside the header's height.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const megaId = useId();
  const megaRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on navigation.
  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!megaRef.current?.contains(e.target as Node) && !triggerRef.current?.contains(e.target as Node)) setMegaOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [megaOpen]);

  const openSoon = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMegaOpen(true);
  }, []);
  const closeSoon = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMegaOpen(false), 140);
  }, []);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header className={`sticky top-0 z-50 border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85 transition-[box-shadow,border-color] duration-300 ${scrolled ? 'border-line shadow-[0_6px_24px_-12px_rgba(7,31,65,0.18)]' : 'border-transparent'}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <div className={`container flex items-center justify-between gap-6 transition-[height] duration-300 ${scrolled ? 'h-[68px]' : 'h-[80px]'}`}>
        <Link href="/" aria-label="FilingsOne home" className="shrink-0">
          <Image src="/images/filingsone-logo.png" alt="FilingsOne" width={2140} height={459} priority sizes="220px" className={`w-auto transition-[height] duration-300 ${scrolled ? 'h-9' : 'h-10 md:h-11'}`} />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navigation.map((item) =>
              item.href === '/services' ? (
                <li key={item.href} className="relative" onMouseEnter={openSoon} onMouseLeave={closeSoon}>
                  <button
                    ref={triggerRef}
                    type="button"
                    aria-expanded={megaOpen}
                    aria-controls={megaId}
                    onClick={() => setMegaOpen((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-md px-3.5 py-2 text-[0.9375rem] font-semibold transition-colors ${isActive('/services') ? 'text-navy-900' : 'text-ink hover:text-navy-900'}`}
                  >
                    Services
                    <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${megaOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>
                </li>
              ) : (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    className={`relative rounded-md px-3.5 py-2 text-[0.9375rem] font-semibold transition-colors ${isActive(item.href) ? 'text-navy-900 after:absolute after:inset-x-3.5 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-brand-orange' : 'text-ink hover:text-navy-900'}`}
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <a href={`tel:+${phoneE164}`} className="hidden items-center gap-2 rounded-md px-2 py-2 text-sm font-semibold text-navy-900 hover:text-brand-orange-ink xl:inline-flex">
            <Phone className="h-4 w-4" aria-hidden="true" />
            {phoneDisplay}
          </a>
          <a
            href={whatsappUrl(whatsappE164)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with FilingsOne on WhatsApp"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-[#128C4A] transition-colors hover:border-[#25D366] hover:bg-[#25D366]/10"
          >
            <WhatsAppGlyph />
          </a>
          <Link href="/contact#enquiry" className="btn-accent ml-1 px-4 py-2.5 text-sm">
            Get a Free Consultation
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <a href={`tel:+${phoneE164}`} aria-label={`Call ${phoneDisplay}`} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-navy-900">
            <Phone className="h-4 w-4" aria-hidden="true" />
          </a>
          <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open menu" aria-expanded={mobileOpen} className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-white">
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Mega menu */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            ref={megaRef}
            id={megaId}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            onMouseEnter={openSoon}
            onMouseLeave={closeSoon}
            className="absolute inset-x-0 top-full hidden border-b border-t border-line bg-white shadow-lift lg:block"
          >
            <div className="container grid grid-cols-[1fr_300px] gap-10 py-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-soft">Our Services</p>
                <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 xl:grid-cols-3">
                  {services.map((s) => (
                    <li key={s.slug}>
                      <Link href={`/services/${s.slug}`} className="group flex gap-3 rounded-xl p-3 transition-colors hover:bg-surface">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-800 transition-colors group-hover:bg-navy-900 group-hover:text-white">
                          <Icon name={s.icon} className="h-5 w-5" />
                        </span>
                        <span>
                          <span className="block text-[0.9375rem] font-semibold text-navy-900">{s.name}</span>
                          <span className="mt-0.5 line-clamp-2 block text-[0.8125rem] leading-snug text-ink-muted">{s.summary}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col justify-between rounded-2xl bg-navy-900 p-6 text-white">
                <div>
                  <p className="font-heading text-lg font-bold leading-snug">Not sure which service you need?</p>
                  <p className="mt-2 text-sm leading-relaxed text-white/75">Tell us about your business and our team will guide you to the right registration or filing.</p>
                </div>
                <div className="mt-6 flex flex-col gap-2">
                  <Link href="/contact#enquiry" className="btn-accent w-full text-sm">
                    Talk to an Expert
                  </Link>
                  <Link href="/services" className="inline-flex items-center justify-center gap-1.5 py-2 text-sm font-semibold text-white/85 hover:text-white">
                    View all services <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile drawer */}
      {mounted &&
        createPortal(
      <AnimatePresence>
        {mobileOpen && (
          <motion.div className="fixed inset-0 z-[60] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button type="button" aria-label="Close menu" className="absolute inset-0 bg-navy-950/50" onClick={() => setMobileOpen(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-float"
            >
              <div className="flex h-[72px] items-center justify-between border-b border-line px-5">
                <Image src="/images/filingsone-logo.png" alt="FilingsOne" width={2140} height={459} className="h-9 w-auto" sizes="180px" />
                <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-navy-900">
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-3 py-4">
                <ul className="space-y-1">
                  {navigation.map((item) =>
                    item.href === '/services' ? (
                      <li key={item.href}>
                        <button
                          type="button"
                          aria-expanded={mobileServicesOpen}
                          onClick={() => setMobileServicesOpen((v) => !v)}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-base font-semibold text-navy-900"
                        >
                          Services
                          <ChevronDown className={`h-5 w-5 transition-transform ${mobileServicesOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                        </button>
                        {mobileServicesOpen && (
                          <ul className="mb-2 ml-3 space-y-0.5 border-l border-line pl-3">
                            <li>
                              <Link href="/services" className="block rounded-md px-3 py-2 text-sm font-semibold text-navy-900">All Services</Link>
                            </li>
                            {services.map((s) => (
                              <li key={s.slug}>
                                <Link href={`/services/${s.slug}`} className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink hover:bg-surface">
                                  <Icon name={s.icon} className="h-4 w-4 text-navy-700" />
                                  {s.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    ) : (
                      <li key={item.href}>
                        <Link href={item.href} aria-current={isActive(item.href) ? 'page' : undefined} className={`block rounded-lg px-3 py-3 text-base font-semibold ${isActive(item.href) ? 'bg-surface text-navy-900' : 'text-navy-900'}`}>
                          {item.label}
                        </Link>
                      </li>
                    ),
                  )}
                </ul>
              </nav>
              <div className="space-y-2 border-t border-line p-5">
                <Link href="/contact#enquiry" className="btn-accent w-full">Get a Free Consultation</Link>
                <div className="grid grid-cols-2 gap-2">
                  <a href={`tel:+${phoneE164}`} className="btn-outline px-3 text-sm">
                    <Phone className="h-4 w-4" aria-hidden="true" /> Call
                  </a>
                  <a href={whatsappUrl(whatsappE164)} target="_blank" rel="noopener noreferrer" className="btn-outline px-3 text-sm">
                    <WhatsAppGlyph className="h-4 w-4 text-[#128C4A]" /> WhatsApp
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body,
        )}
    </header>
  );
}
