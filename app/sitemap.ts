import type { MetadataRoute } from 'next';
import { getSiteUrl } from './_lib/siteUrl';
import { createServerSupabase } from './_lib/supabase';
import { artworkPath } from './_lib/artworkSlug';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = new URL(getSiteUrl()).origin;
  const lastModified = new Date();

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/work`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/delivery`,
      lastModified,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/returns`,
      lastModified,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  // Pull latest product update date from Supabase if available
  try {
    const supabase = createServerSupabase();
    const { data } = await supabase
      .from('products')
      .select('updated_at')
      .order('updated_at', { ascending: false })
      .limit(1)
      .single();

    if (data?.updated_at) {
      // Update /work entry with actual last modified date
      entries[1].lastModified = new Date(data.updated_at);
    }
  } catch {
    // Silently fall back to current date
  }

  // One entry per visible artwork (light query: no gallery images needed)
  try {
    const supabase = createServerSupabase();
    const { data } = await supabase
      .from('products')
      .select('id, name, updated_at')
      .eq('hidden', false)
      .order('display_date', { ascending: false });
    for (const p of data ?? []) {
      entries.push({
        url: `${baseUrl}${artworkPath({ id: p.id, title: p.name ?? '' })}`,
        ...(p.updated_at && { lastModified: new Date(p.updated_at) }),
        changeFrequency: 'monthly',
        priority: 0.8,
      });
    }
  } catch {
    // Artworks missing from the sitemap is not worth failing it for
  }

  return entries;
}
