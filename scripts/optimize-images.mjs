import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, unlinkSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { JSDOM } from 'jsdom';

const dist = new URL('../dist/', import.meta.url);
const output = new URL('assets/optimized/', dist);
const manifestPath = new URL('image-manifest.js', dist);
const prefix = 'export const imageManifest = ';

export async function optimizeImages() {
  mkdirSync(output, { recursive: true });
  const old = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8').slice(prefix.length).trim().replace(/;$/, '')) : {};
  const manifest = {};
  for (const file of readdirSync(new URL('assets/', dist)).filter(f => /\.(?:png|jpe?g|webp)$/i.test(f)).sort()) {
    const source = 'assets/' + file;
    const bytes = readFileSync(new URL(source, dist));
    const hash = createHash('sha256').update(bytes).update('webp-q82-v1').digest('hex').slice(0, 12);
    if (old[source]?.hash === hash && old[source].variants.every(v => existsSync(new URL(v.src, dist)))) {
      manifest[source] = old[source];
      continue;
    }
    const metadata = await sharp(bytes).metadata();
    const maxWidth = Math.min(1254, metadata.autoOrient?.width || metadata.width);
    const widths = [...new Set([160, 480, 800, maxWidth].filter(w => w <= maxWidth))];
    const variants = [];
    for (const width of widths) {
      const src = `assets/optimized/${basename(file, '.' + file.split('.').at(-1))}-${hash}-${width}.webp`;
      const info = await sharp(bytes).rotate().resize({ width, withoutEnlargement: true })
        .webp({ quality: file.includes('logo') ? 90 : 82, effort: 5 }).toFile(fileURLToPath(new URL(src, dist)));
      variants.push({ src, width: info.width, height: info.height, bytes: info.size });
    }
    manifest[source] = { hash, originalBytes: bytes.length, originalFormat: metadata.format, variants };
  }
  writeFileSync(manifestPath, prefix + JSON.stringify(manifest, null, 2) + ';\n');
  // Only remove obsolete generated WebP files in this exact output directory.
  const keep = new Set(Object.values(manifest).flatMap(item => item.variants.map(v => basename(v.src))));
  for (const file of readdirSync(output)) if (/^[\w-]+-[a-f0-9]{12}-\d+\.webp$/.test(file) && !keep.has(file)) unlinkSync(new URL(file, output));
  for (const file of readdirSync(dist).filter(f => f.endsWith('.html'))) {
    const dom = new JSDOM(readFileSync(new URL(file, dist), 'utf8'));
    for (const img of dom.window.document.querySelectorAll('img[src]')) {
      const item = manifest[img.getAttribute('src').split('?')[0]];
      if (!item) continue;
      const full = item.variants.at(-1);
      const isTableThumbnail = Boolean(img.closest('.table-product'));
      let sizes = '(max-width: 900px) calc(100vw - 40px), 620px';
      if (img.closest('.secondary-family-card')) sizes = '(max-width: 380px) 96px, (max-width: 640px) 116px, (max-width: 850px) 30vw, 420px';
      else if (img.closest('.story-product')) sizes = '(max-width: 640px) 42vw, 290px';
      else if (isTableThumbnail) sizes = '52px';
      else if (img.closest('.pattern-options')) sizes = '(max-width: 640px) 22vw, 140px';
      else if (img.closest('.family-card')) sizes = '(max-width: 640px) calc(100vw - 74px), (max-width: 1023px) 580px, 620px';
      else if (img.getAttribute('src').includes('feelsoft-logo')) sizes = img.classList.contains('about-logo') ? '280px' : '84px';
      img.setAttribute('srcset', item.variants.map(v => `${v.src} ${v.width}w`).join(', '));
      img.setAttribute('sizes', sizes);
      // Table photos reserve a fixed display slot, not the source file dimensions.
      // Otherwise a 160px responsive candidate expands to 1254px and breaks the table.
      img.setAttribute('width', String(isTableThumbnail ? 52 : full.width));
      img.setAttribute('height', String(isTableThumbnail ? 52 : full.height));
      img.setAttribute('decoding', 'async');
    }
    writeFileSync(new URL(file, dist), dom.serialize());
    dom.window.close();
  }
  const summary = ['assets/hero.webp', 'assets/kids.webp', 'assets/feelsoft-logo.png'].map(source => ({source, original:manifest[source].originalBytes, full:manifest[source].variants.at(-1).bytes, thumbnail:manifest[source].variants[0].bytes}));
  console.log(JSON.stringify({ optimizedImages: Object.keys(manifest).length, summary }));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await optimizeImages();
