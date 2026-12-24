// Turns the original artwork into the web-sized WebP files the game ships.
//
//   artwork/scenes/*  ->  src/story/art/*.webp             story pictures and animations
//                     ->  src/story/art/thumbnails/*.webp  small copies for the journey page
//   artwork/moving/*  ->  src/story/art/*.svg              the same pictures with parts that move
//   artwork/ui/*      ->  src/ui/art/*.webp                map, watch and title pieces
//   artwork/icon.png  ->  public/icon-*.png                tab and home screen icons
//
// artwork/line-art/ keeps the uncoloured drawings behind the painted scenes. The game does not use it.
//
// Run `npm run art` after adding or changing a file in artwork/, and commit the result.

import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { join, parse } from 'node:path';
import sharp from 'sharp';

const root = join(import.meta.dirname, '..');

// The picture is at most 450 CSS pixels wide, so 1200 stays sharp on a 2.5x phone screen.
const FOLDERS = [
  { from: 'artwork/scenes', to: 'src/story/art', maxWidth: 1200 },
  { from: 'artwork/scenes', to: 'src/story/art/thumbnails', maxWidth: 320, stillsOnly: true },
  { from: 'artwork/ui', to: 'src/ui/art', maxWidth: 1200 },
];

const kb = (bytes) => `${Math.round(bytes / 1024)} kB`;

async function convert(source, target, maxWidth) {
  const image = sharp(source, { animated: true });
  const { pages = 1, loop = 1 } = await image.metadata();
  await image
    .resize({ width: maxWidth, withoutEnlargement: true })
    // `loop` is kept as it is in the GIF: most of the intro plays once and stops on its last frame.
    .webp({ quality: 82, effort: 6, smartSubsample: true, ...(pages > 1 && { loop }) })
    .toFile(target);
  const [before, after] = await Promise.all([stat(source), stat(target)]);
  console.log(`${parse(target).base}: ${kb(before.size)} -> ${kb(after.size)}`);
  return after.size;
}

const jobs = [];
for (const { from, to, maxWidth, stillsOnly } of FOLDERS) {
  await rm(join(root, to), { recursive: true, force: true });
  await mkdir(join(root, to), { recursive: true });
  for (const file of await readdir(join(root, from))) {
    if (file.startsWith('.') || (stillsOnly && file.endsWith('.gif'))) continue;
    const target = join(root, to, `${parse(file).name}.webp`);
    jobs.push(() => convert(join(root, from, file), target, maxWidth));
  }
}

/**
 * Packs a picture.svg and the layers it names into one file. The layers have to be inside it, because
 * a browser does not load other files for an SVG that is shown as an image.
 */
async function pack(folder, target) {
  let svg = await readFile(join(folder, 'picture.svg'), 'utf8');
  for (const [, layer] of svg.matchAll(/href="([^"#]+\.png)"/g)) {
    const webp = await sharp(join(folder, layer))
      .webp({ quality: 82, alphaQuality: 90, effort: 6, smartSubsample: true })
      .toBuffer();
    svg = svg.replace(`"${layer}"`, `"data:image/webp;base64,${webp.toString('base64')}"`);
  }
  await writeFile(target, svg);
  console.log(`${parse(target).base}: ${kb(svg.length)}`);
  return svg.length;
}

for (const name of await readdir(join(root, 'artwork/moving'))) {
  if (name.startsWith('.')) continue;
  jobs.push(() =>
    pack(join(root, 'artwork/moving', name), join(root, 'src/story/art', `${name}.svg`)),
  );
}

for (const size of [48, 180, 512]) {
  jobs.push(async () => {
    const target = join(root, 'public', `icon-${size}.png`);
    const { size: bytes } = await sharp(join(root, 'artwork/icon.png'))
      .resize(size, size)
      .png({ palette: true })
      .toFile(target);
    return bytes;
  });
}

const sizes = [];
const worker = async () => {
  for (let job = jobs.pop(); job; job = jobs.pop()) sizes.push(await job());
};
await Promise.all(Array.from({ length: Math.max(2, availableParallelism() / 2) }, worker));
console.log(`Total: ${kb(sizes.reduce((sum, size) => sum + size, 0))}`);
