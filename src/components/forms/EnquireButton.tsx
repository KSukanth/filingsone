'use client';

import Link from 'next/link';
import { openEnquiryModal } from './EnquiryModal';

/**
 * "Enquire Now": opens the enquiry popup on the current page with this service preselected.
 * Without JavaScript (or on a modified click, e.g. Ctrl+click) it falls back to the contact page.
 */
export function EnquireButton({ service, className, children }: { service: string; className?: string; children: React.ReactNode }) {
  return (
    <Link
      href={`/contact?service=${service}#enquiry`}
      className={className}
      aria-haspopup="dialog"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        openEnquiryModal(service);
      }}
    >
      {children}
    </Link>
  );
}
