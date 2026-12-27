// Turns the original artwork into the web-sized WebP files the game ships.
//
//   artwork/scenes/*  ->  src/story/art/*.webp             story pictures
//                     ->  src/story/art/*.moving.webp      the animated ones, next to a still last frame
//                     ->  src/story/art/thumbnails/*.webp  small copies for the journey page
//   artwork/moving/*  ->  src/story/art/*.svg              the same pictures with parts that move
//   artwork/ui/*      ->  src/ui/art/*.webp                map, watch and title pieces
//   artwork/icon.png  ->  public/icon-*.png                tab and home screen icons
//   two of the scenes ->  public/share.jpg                 the preview of a link to the game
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

// Movement that starts by itself has to stop by itself within five seconds (WCAG 2.2.2).
const LONGEST_LOOP = 5000;

const sized = (image, maxWidth) => image.resize({ width: maxWidth, withoutEnlargement: true });
const compact = { quality: 82, effort: 6, smartSubsample: true };

async function save(image, source, target) {
  await image.toFile(target);
  const [before, after] = await Promise.all([stat(source), stat(target)]);
  console.log(`${parse(target).base}: ${kb(before.size)} -> ${kb(after.size)}`);
  return after.size;
}

/** An animation becomes two files: a still of its last frame, and the animation itself. */
async function convert(source, target, maxWidth) {
  const { pages = 1, loop = 1, delay = [] } = await sharp(source, { animated: true }).metadata();
  const still = sized(sharp(source, { page: pages - 1 }), maxWidth).webp(compact);
  const size = await save(still, source, target);
  if (pages === 1) return size;

  const duration = delay.reduce((sum, frame) => sum + frame, 0);
  const moving = sized(sharp(source, { animated: true }), maxWidth).webp({
    ...compact,
    // Most of the intro plays once. What loops forever in the GIF gets as many rounds as fit.
    loop: loop === 0 ? Math.floor(LONGEST_LOOP / duration) : loop,
  });
  return size + (await save(moving, source, target.replace(/\.webp$/, '.moving.webp')));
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

/** The street from the intro, with the poster in front of it, at the size link previews use. */
jobs.push(async () => {
  const lastFrame = async (name) => {
    const source = join(root, 'artwork/scenes', name);
    const { pages } = await sharp(source, { animated: true }).metadata();
    return sharp(source, { page: pages - 1 });
  };
  const poster = (await lastFrame('title.gif'))
    .resize({ height: 570 })
    .flatten({ background: '#fff' });
  const street = (await lastFrame('intro-1.gif')).resize(630, 630);
  const { size } = await sharp({
    create: { width: 1200, height: 630, channels: 3, background: '#fff' },
  })
    .composite([
      { input: await street.toBuffer(), left: 570, top: 0 },
      { input: await poster.toBuffer(), left: 12, top: 30 },
    ])
    .jpeg({ quality: 86 })
    .toFile(join(root, 'public/share.jpg'));
  return size;
});

const sizes = [];
const worker = async () => {
  for (let job = jobs.pop(); job; job = jobs.pop()) sizes.push(await job());
};
await Promise.all(Array.from({ length: Math.max(2, availableParallelism() / 2) }, worker));
console.log(`Total: ${kb(sizes.reduce((sum, size) => sum + size, 0))}`);
