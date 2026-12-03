'use client';

import { usePathname } from 'next/navigation';
import { WhatsAppGlyph } from '@/components/ui/WhatsAppGlyph';
import { serviceWhatsAppMessage, site, whatsappUrl } from '@/config/site';

/** Floating WhatsApp button on every page; service pages get a service-specific message. */
export function WhatsAppFloat({ whatsappE164, serviceNames }: { whatsappE164: string; serviceNames: Record<string, string> }) {
  const pathname = usePathname();
  const slug = /^\/services\/([^/]+)/.exec(pathname)?.[1];
  const message = slug && serviceNames[slug] ? serviceWhatsAppMessage(serviceNames[slug]) : site.defaultWhatsAppMessage;
  return (
    <a
      href={whatsappUrl(whatsappE164, message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with FilingsOne on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-[#25D366] pl-4 pr-4 text-[#0B3B1F] shadow-float transition-all hover:-translate-y-0.5 hover:bg-[#2EE071] md:bottom-7 md:right-7"
    >
      <WhatsAppGlyph className="h-6 w-6" />
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-bold transition-all duration-300 group-hover:max-w-[160px] md:inline">Chat with us</span>
    </a>
  );
}
