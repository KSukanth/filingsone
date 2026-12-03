import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="bg-surface py-28">
      <div className="container max-w-xl text-center">
        <p className="eyebrow justify-center">404</p>
        <h1 className="mt-4 text-4xl font-extrabold">Page not found</h1>
        <p className="mt-4 text-ink-muted">The page you are looking for doesn’t exist or has moved.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="btn-primary">Go to Home</Link>
          <Link href="/services" className="btn-outline">View Services</Link>
        </div>
      </div>
    </section>
  );
}
