import Image from 'next/image';
import Link from 'next/link';

/** The original FilingsOne logo (whitespace-trimmed source, never recoloured or distorted). 2140×459. */
export function Logo({ className = 'h-10 w-auto', priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Link href="/" aria-label="FilingsOne home" className="inline-flex shrink-0">
      <Image src="/images/filingsone-logo.png" alt="FilingsOne — Registration | Compliance | Filings | Legal Services" width={2140} height={459} className={className} priority={priority} sizes="240px" />
    </Link>
  );
}
