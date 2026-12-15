import { imageManifest } from './image-manifest.js';

export function applyResponsiveImage(image, source) {
  const entry = imageManifest[source.split('?')[0]];
  // Update candidates before src so a new colour never keeps the previous photo.
  if (entry) {
    const candidates = entry.variants.map(v => `${v.src} ${v.width}w`).join(', ');
    if (image.getAttribute('srcset') !== candidates) image.setAttribute('srcset', candidates);
    image.sizes ||= '(max-width: 900px) calc(100vw - 40px), 620px';
    image.width = entry.variants.at(-1).width;
    image.height = entry.variants.at(-1).height;
  } else {
    image.removeAttribute('srcset');
    image.removeAttribute('sizes');
  }
  if (image.getAttribute('src') !== source) image.setAttribute('src', source);
}
