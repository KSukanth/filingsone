'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageSquareText, X } from 'lucide-react';
import { serviceLabel } from '@/content/services';
import { EnquiryForm } from './EnquiryForm';

/** Fired by "Enquire Now" buttons: `detail.service` is the service value to preselect. */
export const OPEN_ENQUIRY_MODAL = 'filingsone:open-enquiry-modal';

export function openEnquiryModal(service: string) {
  window.dispatchEvent(new CustomEvent(OPEN_ENQUIRY_MODAL, { detail: { service } }));
}

/**
 * Popup enquiry form, mounted once per page in the site layout. Uses the native <dialog> element, so
 * focus stays inside while it is open, Esc closes it, and the page behind cannot be used.
 * The form inside is the normal EnquiryForm, so submissions go through the same CRM pipeline.
 */
export function EnquiryModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [service, setService] = useState('');
  const [openCount, setOpenCount] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onOpen = (e: Event) => {
      setService((e as CustomEvent<{ service?: string }>).detail?.service ?? '');
      setOpenCount((n) => n + 1);
      setOpen(true);
    };
    window.addEventListener(OPEN_ENQUIRY_MODAL, onOpen);
    return () => window.removeEventListener(OPEN_ENQUIRY_MODAL, onOpen);
  }, []);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      // Start on the first empty field: the service is already chosen.
      requestAnimationFrame(() => d.querySelector<HTMLElement>('input[name="fullName"]')?.focus());
    }
    if (!open && d.open) d.close();
    // Stop the page behind from scrolling.
    document.documentElement.style.overflow = open ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [open]);

  const close = useCallback(() => setOpen(false), []);
  const label = service ? serviceLabel(service) : '';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="enquiry-modal-title"
      onClose={close}
      onCancel={close}
      // A click on the dimmed backdrop (outside the panel) closes it.
      onMouseDown={(e) => {
        if (e.target === dialogRef.current) close();
      }}
      className="m-auto w-[calc(100%-1.5rem)] max-w-2xl overflow-visible bg-transparent p-0 backdrop:bg-[rgba(7,31,65,0.62)] backdrop:backdrop-blur-[2px] open:animate-modal-in"
    >
      {open && (
        <div className="relative max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain rounded-2xl bg-white shadow-float">
          <div className="sticky top-0 z-10 h-1.5 rounded-t-2xl bg-gradient-to-r from-brand-orange via-brand-orange to-navy-800" aria-hidden="true" />
          <div className="flex items-start justify-between gap-4 px-5 pt-4 md:px-7 md:pt-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-orange-soft text-brand-orange-ink sm:flex">
                <MessageSquareText className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="enquiry-modal-title" className="text-lg font-extrabold leading-snug text-navy-900 md:text-xl">
                  {label && label !== 'Other' ? <>Enquire about {label}</> : 'Send an Enquiry'}
                </h2>
                <p className="mt-0.5 text-[0.8125rem] text-ink-muted">Fill in your details and our team will get back to you.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close enquiry form"
              className="-mr-2 -mt-1 rounded-lg p-2 text-ink-soft transition-colors hover:bg-surface hover:text-navy-900"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="px-5 pb-6 pt-4 md:px-7">
            <EnquiryForm key={openCount} defaultService={service} idPrefix="modal" compact />
          </div>
        </div>
      )}
    </dialog>
  );
}
