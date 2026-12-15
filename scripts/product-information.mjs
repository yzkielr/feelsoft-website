import { inquiryUrl } from '../dist/core.js';

const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
const text = (tag, id, en, attrs = '') => `<${tag} data-copy-en="${escape(en)}" ${attrs}>${id}</${tag}>`;
const row = (id, en, value, valueEn) => `<div>${text('dt', id, en)}${text('dd', value, valueEn)}</div>`;

export function productInformation(family, selected) {
  const split = family.id === 'split';
  const mk = ['casual','mesh','mini'].includes(family.id);
  const styles = {
    casual: ['Bergambar', 'With designs'], mesh: ['Polos', 'Plain'],
    mini: ['Polos, lebih pendek dibandingkan MK Mesh', 'Plain, shorter than MK Mesh'],
    kids: ['Koleksi anak', 'Kids collection'], split: ['Jempol terpisah', 'Split-toe'],
    school: ['Custom sesuai spesifikasi pesanan', 'Custom to the agreed order specifications']
  };
  const unknowns = [
    [split ? 'Bahan & kesesuaian ukuran' : 'Bahan & ukuran', split ? 'Materials & size suitability' : 'Materials & sizes', 'Konfirmasi komposisi bahan dan ukuran yang sesuai sebelum memesan.', 'Confirm material composition and suitable sizes before ordering.'],
    ['Minimum & campur warna', 'Minimum order & mixed colours', 'Ketentuan per model atau warna perlu dikonfirmasi. Jumlah pada kalkulator bukan minimum pesanan.', 'Confirm the minimum per style or colour and mixed-colour options. The calculator quantity is not a confirmed minimum order.'],
    ['Stok & waktu persiapan', 'Stock & preparation time', 'Konfirmasi ketersediaan dan tanggal kebutuhan Anda kepada tim kami.', 'Confirm availability and your required date with our team.']
  ];
  return `<div class="detail-info"><details open><summary data-i18n="productInfo">Informasi produk</summary><dl class="spec-list"><div><dt data-i18n="specCollection">Koleksi</dt><dd id="spec-collection">${family.title.id}</dd></div>${row('Model','Style',...styles[family.id])}${mk || split ? '<div><dt data-i18n="specChoice">Warna / model</dt><dd id="spec-choice"></dd></div>' : ''}${split ? '<div><dt data-copy-en="Product length">Panjang produk</dt><dd id="spec-size">S · 26–28 cm</dd></div>' : ''}${row('Satuan','Unit','1 lusin (12 pasang)','1 dozen (12 pairs)')}${family.id === 'school' ? row('Harga','Pricing','Penawaran per lusin sesuai desain, spesifikasi, dan jumlah','Quoted per dozen based on design, specifications and quantity') : ''}</dl>${split ? text('p','S: 26–28 cm · M: 34–36 cm · L: 40 cm. Ini panjang produk, bukan nomor sepatu.','S: 26–28 cm · M: 34–36 cm · L: 40 cm. These are product lengths, not shoe sizes.','class="field-note"') : ''}</details>
    <section class="product-confirmation" aria-labelledby="confirmation-title">${text('h2','Sebelum memesan','Before you order','id="confirmation-title"')}${text('p','Tim kami akan mengonfirmasi detail berikut untuk pilihan Anda.','Our team will confirm these details for your selection.')}<dl>${unknowns.map(([id,en,v,ve])=>row(id,en,v,ve)).join('')}</dl>${text('a','Tanyakan detail produk','Ask about this product',`id="detail-specs-contact" class="button button-outline button-whatsapp" href="${escape(inquiryUrl({topic:'specifications',productId:selected.id}))}" target="_blank" rel="noopener noreferrer"`)}</section>
    <details><summary data-i18n="detailShipping">Pengiriman & pemesanan</summary>${text('p','Pengiriman tersedia ke seluruh Indonesia dan seluruh dunia. Subtotal produk belum termasuk ongkir. Biaya kirim dan estimasi tiba dikonfirmasi sesuai tujuan serta jumlah pesanan.','Shipping is available across Indonesia and worldwide. The product subtotal excludes shipping. Shipping costs and estimated arrival are confirmed for the destination and order quantity.')}</details></div>`;
}
