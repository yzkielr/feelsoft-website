import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { families } from '../dist/catalog.js';

const dist = new URL('../dist/', import.meta.url);
const esc = value => value.replaceAll('&','&amp;').replaceAll('"','&quot;');
const copy = (tag, id, en, attributes = '') => `<${tag} data-copy-en="${esc(en)}" ${attributes}>${id}</${tag}>`;

export function syncPresentation() {
  for (const file of readdirSync(dist).filter(file => file.endsWith('.html') && file !== 'references.html')) {
    const dom = new JSDOM(readFileSync(new URL(file, dist), 'utf8'));
    const doc = dom.window.document;
    let stylesheet = doc.querySelector('link[data-ui-styles]');
    if (!stylesheet) { stylesheet = doc.createElement('link'); stylesheet.rel = 'stylesheet'; stylesheet.dataset.uiStyles = ''; }
    stylesheet.href = 'ui.css'; doc.head.append(stylesheet);
    // Keep the menu's primary contact action after the navigation links.
    const mobileMenu = doc.querySelector('#mobile-nav');
    if (mobileMenu?.querySelector('[data-contact]')) mobileMenu.append(mobileMenu.querySelector('[data-contact]'));

    if (file === 'index.html') {
      doc.querySelector('.hero-description').innerHTML='<strong class="softness-headline">Sangat lembut. Seperti namanya.</strong><span>Rasakan kelembutan khas Feelsoft di setiap langkah. Pilih koleksi favorit Anda, tersedia grosir per lusin langsung dari produsen.</span>';
      const oldArt = doc.querySelector('.hero-art');
      const figure = doc.createElement('figure'); figure.className = 'hero-art';
      figure.append(oldArt.querySelector('img'));
      figure.insertAdjacentHTML('beforeend', `<figcaption><strong>MK Casual</strong>${copy('span','Kaus kaki bergambar, dalam pilihan warna & mix.','Socks with designs, in a choice of colours & mixes.')}</figcaption>`);
      oldArt.replaceWith(figure);
      const priceLink = doc.querySelector('.hero-actions [data-i18n="seePrices"]');
      priceLink.className = 'button button-outline';
      doc.querySelectorAll('.collection-jump').forEach(el => el.remove());
      const jump = doc.createElement('nav'); jump.className = 'collection-jump'; jump.setAttribute('aria-label','Pilih koleksi / Choose a collection');
      jump.innerHTML = families.map(f => copy('a', f.title.id, f.title.en, `href="#collection-${f.id}"`)).join('');
      doc.querySelector('#collection > .section-heading').after(jump);
      for (const card of doc.querySelectorAll('[data-family-card]')) card.id = 'collection-' + card.dataset.familyCard;
      for (const card of doc.querySelectorAll('.secondary-family-card')) {
        if (card.querySelector('.secondary-family-photo')) continue;
        const photo = doc.createElement('div'); photo.className = 'secondary-family-photo';
        const img = card.querySelector('img'); img.before(photo); photo.append(img);
        const content = doc.createElement('div'); content.className = 'secondary-family-body';
        const info = card.querySelector(':scope > div:not(.secondary-family-photo)');
        const cta = card.querySelector(':scope > .text-link');
        content.append(info, cta); card.append(content);
      }
      doc.querySelector('.closing-star')?.remove();
    }

    doc.querySelectorAll('.mobile-order-bar').forEach(el => el.remove());
    doc.querySelectorAll('.detail-softness').forEach(el => el.remove());
    if (doc.body.dataset.page === 'detail') {
      doc.querySelector('#detail-description').insertAdjacentHTML('afterend',copy('p','<strong>Sangat lembut.</strong> Khas Feelsoft.','<strong>Exceptionally soft.</strong> True to the Feelsoft name.','class="detail-softness"'));
      const bar = doc.createElement('aside'); bar.className = 'mobile-order-bar';
      bar.hidden = true;
      bar.setAttribute('aria-label','Ringkasan pilihan / Selection summary');
      bar.innerHTML = `<div><span id="mobile-detail-selection"></span><strong id="mobile-detail-total"></strong><small data-i18n="estimatedSubtotal">Estimasi subtotal produk</small></div><button type="button" id="mobile-detail-order" class="button button-whatsapp"><svg aria-hidden="true"><use href="#icon-chat"></use></svg>${copy('span','Diskusikan pilihan','Discuss selection')}</button>`;
      doc.body.append(bar);
    }
    writeFileSync(new URL(file, dist), dom.serialize());
    dom.window.close();
  }
}
