import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { cache } from 'react';
import { getProjectBySlug, type Project } from '../../_data/projects';
import { artworkCodeFromSlug, artworkPath, artworkSlug } from '../../_lib/artworkSlug';
import { getSiteUrl } from '../../_lib/siteUrl';
import { ArtworkView } from '../../_components/Sections/Work/ArtworkView';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

// Shared by the page and its metadata, so each request looks the artwork up once
const find = cache(async (slug: string) => {
  const code = artworkCodeFromSlug(slug);
  return code ? getProjectBySlug(slug, code) : null;
});

async function load(slug: string): Promise<Project> {
  const project = await find(slug);
  if (!project) notFound();
  // Renamed piece or old address: send people and search engines to the current one
  if (slug !== artworkSlug(project)) permanentRedirect(artworkPath(project));
  return project;
}

function price(project: Project) {
  const raw = project.price_hw / 100;
  return raw % 1 === 0 ? raw.toFixed(0) : raw.toFixed(2);
}

function describe(project: Project) {
  const details = [project.medium, project.dimensions, project.year].filter(Boolean).join(', ');
  const kind = project.type === 'print' ? 'Print' : 'Original artwork';
  const sale =
    project.stock_level > 0 && project.price_hw > 0 ? ` Available to buy, £${price(project)}.` : project.stock_level <= 0 ? ' Sold.' : '';
  return `${project.title}${details ? ` (${details})` : ''}. ${kind} by Anna Maia.${sale}`;
}

// WhatsApp skips preview images over about 300 KB, and the uploaded originals are larger.
// Share a 1200px copy from the site's image resizer instead (about 60-90 KB).
function shareImage(imageUrl: string) {
  return new URL(`/_next/image?url=${encodeURIComponent(imageUrl)}&w=1200&q=75`, getSiteUrl()).href;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await find((await params).slug);
  if (!project) return { title: 'Artwork not found' };
  const url = new URL(artworkPath(project), getSiteUrl()).href;
  const description = describe(project);
  return {
    title: project.title || 'Artwork',
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      title: `${project.title} | Anna Maia`,
      description,
      ...(project.imageUrl && { images: [{ url: shareImage(project.imageUrl), alt: project.title }] }),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.title} | Anna Maia`,
      description,
      ...(project.imageUrl && { images: [shareImage(project.imageUrl)] }),
    },
  };
}

export default async function ArtworkPage({ params }: Props) {
  const project = await load((await params).slug);
  const url = new URL(artworkPath(project), getSiteUrl()).href;
  const images = [project.imageUrl, ...(project.galleryImages ?? [])].filter(Boolean);

  // Product details for search engines (price, availability, image)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: project.title,
    description: project.text || describe(project),
    image: images,
    url,
    sku: String(project.id),
    category: project.type === 'print' ? 'Art print' : 'Original painting',
    ...(project.medium && { material: project.medium }),
    ...(project.price_hw > 0 && {
      offers: {
        '@type': 'Offer',
        url,
        price: (project.price_hw / 100).toFixed(2),
        priceCurrency: 'GBP',
        availability:
          project.stock_level > 0 && project.stripe_price_id ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
        itemCondition: 'https://schema.org/NewCondition',
        seller: { '@type': 'Person', name: 'Anna Maia' },
      },
    }),
  };

  return (
    <main>
      <script
        type="application/ld+json"
        // Escape "<" so text in the artwork's details can't close the script tag
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <h1 className="sr-only">{project.title}</h1>
      <ArtworkView project={project} />
    </main>
  );
}
