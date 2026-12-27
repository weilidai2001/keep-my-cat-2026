import type { Picture } from './types';

const files = import.meta.glob<string>('./art/**/*.{webp,svg}', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** A picture from story/art, by file name without the extension. */
export function picture(name: string, alt: string): Picture {
  const src = files[`./art/${name}.webp`];
  if (!src) throw new Error(`There is no picture called "${name}" in story/art.`);
  return {
    src,
    moving: files[`./art/${name}.svg`] ?? files[`./art/${name}.moving.webp`],
    thumbnail: files[`./art/thumbnails/${name}.webp`] ?? src,
    alt,
  };
}
