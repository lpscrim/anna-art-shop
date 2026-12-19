import Link from 'next/link';
import { BUSINESS, POLICIES_UPDATED } from '@/app/_lib/businessDetails';

export function PolicyPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <article className="px-6 pt-26 pb-4 max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-5xl tracking-tight mb-3">{title}</h1>
        <p className="text-sm text-muted-foreground mb-12">Last updated {POLICIES_UPDATED}</p>
        <div className="space-y-10 text-base xl:text-lg leading-relaxed">{children}</div>
      </article>
    </main>
  );
}

export function PolicySection({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-xs tracking-widest text-muted-foreground uppercase">{heading}</h2>
      {children}
    </section>
  );
}

export function ContactEmail() {
  return (
    <a href={`mailto:${BUSINESS.email}`} className="underline underline-offset-2 hover:text-muted-foreground transition-colors">
      {BUSINESS.email}
    </a>
  );
}

export function BusinessAddress() {
  return (
    <address className="not-italic">
      {BUSINESS.name}
      <br />
      {BUSINESS.address.map((line) => (
        <span key={line}>
          {line}
          <br />
        </span>
      ))}
    </address>
  );
}

export function PolicyLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="underline underline-offset-2 hover:text-muted-foreground transition-colors">
      {children}
    </Link>
  );
}
