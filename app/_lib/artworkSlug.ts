/**
 * Artwork page addresses: /work/{title}-{code}, e.g. /work/sea-study-i-2c46a5bc, where the
 * code is the start of the artwork's id. The code is what finds the artwork, so links keep
 * working if a piece is renamed (the page redirects to the new address).
 */
const CODE_LENGTH = 8;

export function artworkCode(id: number | string): string {
  return String(id).replace(/[^0-9a-zA-Z]/g, '').slice(0, CODE_LENGTH).toLowerCase();
}

export function artworkSlug(project: { id: number | string; title: string }): string {
  const words = (project.title || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
  return `${words || 'artwork'}-${artworkCode(project.id)}`;
}

export function artworkPath(project: { id: number | string; title: string }): string {
  return `/work/${artworkSlug(project)}`;
}

/** The artwork code at the end of an address part, or null if it has none. */
export function artworkCodeFromSlug(slug: string): string | null {
  const m = /(?:^|-)([0-9a-z]{1,8})$/.exec(slug.toLowerCase());
  return m ? m[1] : null;
}
