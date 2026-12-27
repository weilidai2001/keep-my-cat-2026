import { useEffect, useState } from 'react';
import type { Picture } from '../story/types';

const files = new Map<string, Promise<Blob>>();

const isStill = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The file to show for a picture: the moving one, unless the player's device asks for less movement.
 * A picture shown as an image is not told about that setting, so it cannot stand still by itself.
 */
export function fileFor({ src, moving }: Picture): string {
  return moving && !isStill() ? moving : src;
}

async function download(src: string): Promise<Blob> {
  const response = await fetch(src);
  if (!response.ok) throw new Error(`${src} did not load: ${response.status}`);
  return response.blob();
}

/** Downloads a picture once and keeps it, so it is there the moment it is needed. */
export function loadPicture(src: string): Promise<Blob> {
  const known = files.get(src);
  if (known) return known;

  const file = download(src);
  files.set(src, file);
  // Forget a failed download, so the next one who needs it tries again.
  file.catch(() => files.delete(src));
  return file;
}

/**
 * An address for the picture that nobody has used before, or undefined while it is loading.
 *
 * Safari does not restart an animation that plays once and has been shown before, so a second game
 * would open on the last frame of every intro picture. A new address makes it a new image.
 */
export function useFreshPicture(src: string): string | undefined {
  const [url, setUrl] = useState<string>();

  useEffect(() => {
    let isCurrent = true;
    let objectUrl: string | undefined;

    loadPicture(src).then(
      (file) => {
        if (!isCurrent) return;
        objectUrl = URL.createObjectURL(file);
        setUrl(objectUrl);
      },
      () => isCurrent && setUrl(src), // Let the browser try, or show the description.
    );

    return () => {
      isCurrent = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  return url;
}
