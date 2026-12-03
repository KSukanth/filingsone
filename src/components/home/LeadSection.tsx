import { Mail, Phone, ShieldCheck } from 'lucide-react';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { CallbackForm } from '@/components/forms/CallbackForm';
import { WhatsAppGlyph } from '@/components/ui/WhatsAppGlyph';
import { whatsappUrl, type SiteSettings } from '@/config/site';

/** Primary lead-generation block (anchor #enquiry). */
export function LeadSection({ settings, defaultService = '', title, description }: { settings: SiteSettings; defaultService?: string; title?: string; description?: string }) {
  return (
    <section id="enquiry" className="section relative overflow-hidden bg-white" aria-labelledby="enquiry-title">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[55%] bg-navy-900" />
      <div aria-hidden="true" className="bg-grid absolute inset-x-0 top-0 h-[55%] opacity-[0.15] [filter:invert(1)]" />
      <div className="container relative">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow !text-[#FFB27F] before:!bg-brand-orange">Get in Touch</p>
          <h2 id="enquiry-title" className="mt-4 text-balance text-3xl font-extrabold leading-tight text-white md:text-[2.5rem]">
            {title ?? 'Let’s Understand Your Business Requirement'}
          </h2>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-white/75">
            {description ?? 'Tell us what your business needs. Our team will review your enquiry and guide you through the next steps.'}
          </p>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-[1.55fr_1fr]">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-lift md:p-10">
            <EnquiryForm defaultService={defaultService} />
          </div>
          <aside className="flex flex-col gap-6">
            <div className="rounded-2xl bg-navy-800 p-6 text-white shadow-lift md:p-8">
              <h3 className="text-lg font-bold text-white">Request a Callback</h3>
              <p className="mt-1.5 text-sm text-white/75">Prefer a quick call? Leave your number and we’ll call you back.</p>
              <div className="mt-5">
                <CallbackForm defaultService={defaultService} tone="dark" />
              </div>
            </div>
            <div className="rounded-2xl border border-line bg-white p-6 shadow-soft">
              <h3 className="text-base font-bold">Reach us directly</h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li><a href={`tel:+${settings.phoneE164}`} className="flex items-center gap-3 font-medium text-navy-900 hover:text-brand-orange-ink"><Phone className="h-4 w-4 text-brand-orange-ink" aria-hidden="true" />{settings.phoneDisplay}</a></li>
                {settings.altPhoneE164 && <li><a href={`tel:+${settings.altPhoneE164}`} className="flex items-center gap-3 font-medium text-navy-900 hover:text-brand-orange-ink"><Phone className="h-4 w-4 text-brand-orange-ink" aria-hidden="true" />{settings.altPhoneDisplay}</a></li>}
                <li><a href={whatsappUrl(settings.whatsappE164)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 font-medium text-navy-900 hover:text-brand-orange-ink"><WhatsAppGlyph className="h-4 w-4 text-[#128C4A]" />WhatsApp us</a></li>
                <li><a href={`mailto:${settings.email}`} className="flex items-center gap-3 break-all font-medium text-navy-900 hover:text-brand-orange-ink"><Mail className="h-4 w-4 text-brand-orange-ink" aria-hidden="true" />{settings.email}</a></li>
              </ul>
              <p className="mt-5 flex items-start gap-2 border-t border-line pt-4 text-xs leading-relaxed text-ink-muted">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                Your details are used only to respond to your enquiry. Please don’t share identity or tax documents through this form.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
