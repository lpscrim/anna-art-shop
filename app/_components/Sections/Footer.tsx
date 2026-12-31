import Link from 'next/link';

const POLICY_LINKS = [
  { href: '/delivery', label: 'Delivery' },
  { href: '/returns', label: 'Returns' },
  { href: '/terms', label: 'Terms' },
  { href: '/privacy', label: 'Privacy' },
];

export function Footer() {
  return (
      <footer className="mt-24 py-4 px-6 flex flex-col gap-1 sm:flex-row sm:justify-between sm:items-center">
      <p className="text-muted-foreground text-xs">© {new Date().getFullYear()} ANNAMAIAART. ALL RIGHTS RESERVED.</p>
      <nav aria-label="Shop policies" className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        {POLICY_LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="underline underline-offset-2 hover:text-foreground transition-colors">
            {l.label}
          </Link>
        ))}
      </nav>
      <p className="text-muted-foreground text-sm">
        Site by{' '}
        <a href="https://lewisscrimgeour.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground transition-colors">
          Lewis Scrimgeour
        </a>
      </p>
    </footer>
  );
}
