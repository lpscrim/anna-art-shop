import { createServerSupabase } from '@/app/_lib/supabase';
import { artworkCode, artworkSlug } from '@/app/_lib/artworkSlug';

export interface Project {
  id: number;
  title: string;
  categories: string[];
  medium: string;
  dimensions: string;
  year: string;           // derived from display_date for display
  display_date: string;   // YYYY-MM-DD, controls sort order
  featured: boolean;
  imageUrl: string;       // Supabase Storage public URL
  galleryImages?: string[];
  text: string;
  price_hw: number;       // price in pence
  stock_level: number;
  stripe_price_id: string | null;
  type: 'artwork' | 'print';
}

export async function getProjects(): Promise<Project[]> {
  const supabase = createServerSupabase();

  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .eq('hidden', false)
    .order('display_date', { ascending: false })
    .order('id', { ascending: false });

  if (error || !products) {
    console.error('Failed to fetch products from Supabase:', error);
    return [];
  }

  return Promise.all(products.map((product) => toProject(supabase, product)));
}

/**
 * The visible artwork for an artwork page address (see artworkSlug), or null.
 * Ids are matched on their first characters, so this looks through the (short) list of
 * visible artworks first, then loads the one that matches.
 */
export async function getProjectBySlug(slug: string, code: string): Promise<Project | null> {
  const supabase = createServerSupabase();
  const { data: list, error: listError } = await supabase
    .from('products')
    .select('id, name')
    .eq('hidden', false);
  if (listError || !list) {
    console.error('Failed to list products from Supabase:', listError);
    return null;
  }
  const matches = list.filter((p) => artworkCode(p.id) === code);
  // Two ids starting the same way is very unlikely; if it happens, prefer the exact title
  const match = matches.find((p) => artworkSlug({ id: p.id, title: p.name ?? '' }) === slug) ?? matches[0];
  return match ? getProjectById(match.id) : null;
}

/** One visible artwork by id, or null if it doesn't exist or is hidden. */
export async function getProjectById(id: number | string): Promise<Project | null> {
  const supabase = createServerSupabase();
  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .eq('hidden', false)
    .maybeSingle();
  if (error) console.error('Failed to fetch product from Supabase:', error);
  if (error || !product) return null;
  return toProject(supabase, product);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function toProject(supabase: any, product: any): Promise<Project> {
  // Fetch gallery images from Supabase Storage bucket
  const galleryImages = await fetchProductGalleryImages(
    supabase,
    product.id
  );

  return {
    id: product.id,
    title: (product.name ?? ''),
    categories: product.categories ?? [],
    medium: product.medium ?? '',
    dimensions: product.dimensions ?? '',
    display_date: product.display_date ?? new Date().toISOString().slice(0, 10),
    year: (product.display_date ?? product.year ?? new Date().toISOString()).slice(0, 4),
    featured: product.featured ?? false,
    imageUrl: product.image_url ?? '',
    ...(galleryImages.length > 0 && { galleryImages }),
    text: product.description ?? '',
    price_hw: product.price_hw ?? 0,
    stock_level: product.stock_level ?? 0,
    stripe_price_id: product.stripe_price_id ?? null,
    type: (product.type === 'print' ? 'print' : 'artwork') as 'artwork' | 'print',
  };
}

/**
 * List images in the `product-images/{productId}/` folder from
 * Supabase Storage and return their public URLs.
 */
async function fetchProductGalleryImages(
// eslint-disable-next-line @typescript-eslint/no-explicit-any
supabase: any,
productId: string
): Promise<string[]> {
const bucket = 'product-images';
const folder = `${productId}/`;

const { data: files, error } = await supabase.storage
  .from(bucket)
  .list(folder, { sortBy: { column: 'name', order: 'asc' } });

if (error || !files) return [];

return files
  .filter((f: { name: string }) => !f.name.startsWith('.'))
  .map((f: { name: string }) => {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(`${folder}${f.name}`);
    return data.publicUrl;
  });
}
