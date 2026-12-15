export const config = Object.freeze({
  whatsapp: '6282170002960',
  idrPerUsd: 18278,
  rateDate: '2026-11-20',
  rateSource: 'https://www.bi.go.id/en/statistik/informasi-kurs/jisdor/Default.aspx'
});

export const algoProducts = Object.freeze([
  { id: 'casual-mix-brown', category: 'casual', name: { id: 'MK Casual Mix Cokelat', en: 'MK Casual Brown Mix' }, priceIdr: 25500, image: 'assets/mk-casual-mix-cokelat.jpg' },
  { id: 'casual-mix', category: 'casual', name: { id: 'MK Casual Mix', en: 'MK Casual Mix' }, priceIdr: 25500, image: 'assets/mk-casual-mix.jpg' },
  { id: 'casual-black', category: 'casual', name: { id: 'MK Casual Hitam', en: 'MK Casual Black' }, priceIdr: 25500, image: 'assets/mk-casual-hitam.jpg' },
  { id: 'casual-navy', category: 'casual', name: { id: 'MK Casual Navy', en: 'MK Casual Navy' }, priceIdr: 25500, image: 'assets/mk-casual-navy.jpg' },
  { id: 'casual-dark-grey', category: 'casual', name: { id: 'MK Casual Abu Tua', en: 'MK Casual Dark Grey' }, priceIdr: 25500, image: 'assets/mk-casual-abu-tua.jpg' },
  { id: 'casual-light-grey', category: 'casual', name: { id: 'MK Casual Abu Muda', en: 'MK Casual Light Grey' }, priceIdr: 25500, image: 'assets/mk-casual-abu-muda.jpg' },
  { id: 'mesh-navy', category: 'mesh', name: { id: 'MK Mesh Navy', en: 'MK Mesh Navy' }, priceIdr: 26000, image: 'assets/mk-mesh-navy.jpg' },
  { id: 'mesh-black', category: 'mesh', name: { id: 'MK Mesh Hitam', en: 'MK Mesh Black' }, priceIdr: 26000, image: 'assets/mk-mesh-hitam.jpg' },
  { id: 'mesh-light-grey', category: 'mesh', name: { id: 'MK Mesh Abu Muda', en: 'MK Mesh Light Grey' }, priceIdr: 26000, image: 'assets/mk-mesh-abu-muda.jpg' },
  { id: 'mesh-white', category: 'mesh', name: { id: 'MK Mesh Putih', en: 'MK Mesh White' }, priceIdr: 26500, image: 'assets/mk-mesh-putih.jpg' },
  { id: 'mini-white', category: 'mini', name: { id: 'MK Mini Putih', en: 'MK Mini White' }, priceIdr: 26500, image: 'assets/mk-mini-putih.jpg' },
  { id: 'mini-black', category: 'mini', name: { id: 'MK Mini Hitam', en: 'MK Mini Black' }, priceIdr: 26000, image: 'assets/mk-mini-hitam.jpg' },
  { id: 'mini-navy', category: 'mini', name: { id: 'MK Mini Navy', en: 'MK Mini Navy' }, priceIdr: 26000, image: 'assets/mk-mini-navy.jpg' },
  { id: 'mini-light-grey', category: 'mini', name: { id: 'MK Mini Abu Muda', en: 'MK Mini Light Grey' }, priceIdr: 26000, image: 'assets/mk-mini-abu-muda.jpg' }
]);

export const products = Object.freeze([
  { id: 'kids', category: 'kids', name: { id: 'Kaus kaki anak', en: 'Kids’ socks' }, priceIdr: 26000, image: 'assets/kids.webp?v=e80baba5' },
  { id: 'split', category: 'split', name: { id: 'Kaus kaki jempol', en: 'Split-toe socks' }, priceIdr: null, image: 'assets/jempol-cream-polos.jpg' },
  { id: 'school', category: 'school', name: { id: 'Kaus kaki sekolah', en: 'School socks' }, priceIdr: null, image: 'assets/kaus-kaki-sekolah.jpg' },
  ...algoProducts
]);

export const sizes = Object.freeze([
  { id: 'S', length: '26–28 cm' },
  { id: 'M', length: '34–36 cm' },
  { id: 'L', length: '40 cm' }
]);

export const splitVariants = Object.freeze([
  { id: 'plain', labelKey: 'variantPlainCream', name: { id: 'Cream polos', en: 'Plain cream' }, prices: { S: 41000, M: 42000, L: 44000 } },
  { id: 'plain-black', labelKey: 'variantPlainBlack', name: { id: 'Hitam polos', en: 'Plain black' }, prices: { S: 41000, M: 42000, L: 44000 } },
  { id: 'sole', labelKey: 'variantSoleCream', name: { id: 'Cream telapak hitam', en: 'Cream with black soles' }, prices: { S: 42000, M: 43000, L: 44000 } },
  { id: 'sole-white', labelKey: 'variantSoleWhite', name: { id: 'Putih telapak hitam', en: 'White with black soles' }, prices: { S: 42000, M: 43000, L: 44000 } },
  { id: 'pattern', labelKey: 'variantPattern', name: { id: 'Motif', en: 'Patterned' }, prices: { S: 43000, M: 44000, L: 46000 } }
]);

export const splitPhotos = Object.freeze({
  plain: 'assets/jempol-cream-polos.jpg',
  'plain-black': 'assets/jempol-hitam-polos.jpg',
  sole: 'assets/jempol-cream-telapak-hitam.jpg',
  'sole-white': 'assets/jempol-putih-telapak-hitam.jpg'
});

export const splitPatterns = Object.freeze(['01', '02', '03', '04'].map(id => ({
  id, name: { id: `Motif ${id}`, en: `Pattern ${id}` }, image: `assets/jempol-motif-${id}.jpg`
})));

export function unitPrice(productId, variantId, size) {
  const product = products.find(p => p.id === productId);
  if (!product) throw new RangeError('Unknown product');
  if (productId !== 'split') return product.priceIdr;
  const variant = splitVariants.find(v => v.id === variantId);
  if (!variant || !sizes.some(s => s.id === size)) throw new RangeError('Select a valid variant and size');
  return variant.prices[size];
}

export function minimumPrice(productId) {
  if (productId === 'split') return Math.min(...splitVariants.flatMap(v => Object.values(v.prices)));
  return unitPrice(productId);
}

export function priceRows(lang = 'id') {
  return [...products.filter(p => p.id !== 'split').map(p => ({ product: p.name[lang], variant: '—', size: '—', length: '—', priceIdr: unitPrice(p.id) })),
    ...splitVariants.flatMap(v => sizes.map(s => ({ product: products[1].name[lang], variant: v.name[lang], size: s.id, length: s.length, priceIdr: v.prices[s.id] })))];
}

export function money(amountIdr, lang = 'id') {
  if (amountIdr === null) return lang === 'en' ? 'Custom pricing' : 'Harga custom';
  if (!Number.isFinite(amountIdr) || amountIdr < 0) throw new RangeError('Invalid amount');
  return new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'id-ID', {
    style: 'currency', currency: lang === 'en' ? 'USD' : 'IDR',
    currencyDisplay: lang === 'en' ? 'code' : 'symbol',
    minimumFractionDigits: lang === 'en' ? 2 : 0, maximumFractionDigits: lang === 'en' ? 2 : 0
  }).format(lang === 'en' ? amountIdr / config.idrPerUsd : amountIdr);
}

export function parseQuantity(value) {
  const qty = Number(value);
  if (!Number.isSafeInteger(qty) || qty < 1 || qty > 100000) throw new RangeError('Quantity must be 1–100000 dozen');
  return qty;
}

export function estimate(productId, quantity, variantId, size) {
  const qty = parseQuantity(quantity);
  const price = unitPrice(productId, variantId, size);
  return price === null ? null : price * qty;
}

export function orderMessage({ lang = 'id', productId = 'kids', quantity = 1, variantId, size, patternId = '', name = '', destination = '', notes = '' }) {
  const qty = parseQuantity(quantity);
  const p = products.find(p => p.id === productId);
  if (!p) throw new RangeError('Unknown product');
  const total = estimate(productId, qty, variantId, size);
  const en = lang === 'en';
  const lines = en ? [
    'Hello Feelsoft, I would like to request a quote.',
    `Product: ${p.name.en}`, `Quantity: ${qty} dozen`,
    `Estimated product subtotal: ${money(total, lang)}${total !== null ? ' (indicative USD conversion)' : ''}`
  ] : [
    'Halo Feelsoft, saya ingin meminta penawaran.',
    `Produk: ${p.name.id}`, `Jumlah: ${qty} lusin`,
    `Estimasi subtotal produk: ${money(total, lang)}`
  ];
  if (productId === 'split') {
    const variant = splitVariants.find(v => v.id === variantId);
    const selectedSize = sizes.find(s => s.id === size);
    lines.splice(2, 0, `${en ? 'Variant' : 'Varian'}: ${variant.name[lang]}`, `${en ? 'Size / length' : 'Ukuran / panjang'}: ${size} / ${selectedSize.length}`, `${en ? 'Price per dozen' : 'Harga per lusin'}: ${money(unitPrice(productId, variantId, size), lang)}`);
  } else {
    lines.splice(2, 0, `${en ? 'Price per dozen' : 'Harga per lusin'}: ${money(p.priceIdr, lang)}`);
    if (en && algoProducts.some(product => product.id === productId)) lines.splice(2, 0, `Catalogue name (ID): ${p.name.id}`);
  }
  if (productId === 'split' && variantId === 'pattern' && patternId) {
    const pattern = splitPatterns.find(item => item.id === patternId);
    if (!pattern) throw new RangeError('Unknown pattern');
    lines.push(`${en ? 'Pattern choice' : 'Pilihan motif'}: ${pattern.name[lang]}`);
  }
  if (name.trim()) lines.push(`${en ? 'Name / business' : 'Nama / usaha'}: ${name.trim().slice(0, 120)}`);
  if (destination.trim()) lines.push(`${en ? 'Delivery destination' : 'Tujuan pengiriman'}: ${destination.trim().slice(0, 180)}`);
  if (notes.trim()) lines.push(`${en ? 'Notes' : 'Catatan'}: ${notes.trim().slice(0, 1000)}`);
  lines.push(en ? 'Please confirm sizes, colours, availability, minimum order, shipping and final price.' : 'Mohon konfirmasi ukuran, warna, ketersediaan, minimum pesanan, ongkir, dan harga final.');
  return lines.join('\n');
}

export function whatsappUrl(order) {
  return `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(orderMessage(order))}`;
}

// Consultation links never preselect a product or quantity on the visitor's behalf.
export function inquiryUrl({ lang = 'id', topic = 'general', productId, variantId = 'plain', size = 'S', patternId = '' } = {}) {
  const language = lang === 'en' ? 'en' : 'id';
  const copy = {
    general: { id: 'Halo Feelsoft, saya ingin berkonsultasi tentang kaus kaki grosir.', en: 'Hello Feelsoft, I would like to discuss wholesale socks.' },
    shipping: { id: 'Halo Feelsoft, saya ingin menanyakan pilihan pengiriman, ongkir, dan estimasi waktu ke tujuan saya.', en: 'Hello Feelsoft, I would like to ask about shipping options, costs and estimated delivery to my destination.' },
    specifications: { id: 'Halo Feelsoft, saya ingin mengonfirmasi bahan, ukuran, stok, minimum pesanan, ketentuan campur warna, dan waktu persiapan untuk:', en: 'Hello Feelsoft, I would like to confirm materials, sizes, stock, minimum order, mixed-colour options and preparation time for:' }
  };
  const lines = [(copy[topic] || copy.general)[language]];
  if (topic === 'specifications') {
    const product = products.find(p => p.id === productId);
    if (!product) throw new RangeError('Unknown product');
    lines.push(product.name[language]);
    if (productId === 'split') {
      const variant = splitVariants.find(v => v.id === variantId);
      const selectedSize = sizes.find(s => s.id === size);
      if (!variant || !selectedSize) throw new RangeError('Select a valid variant and size');
      lines.push(`${variant.name[language]} · ${size} (${selectedSize.length})`);
      if (variantId === 'pattern' && patternId) {
        const pattern = splitPatterns.find(p => p.id === patternId);
        if (!pattern) throw new RangeError('Unknown pattern');
        lines.push(pattern.name[language]);
      }
    }
  }
  return `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
}
