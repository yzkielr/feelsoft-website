import { inquiryUrl } from '../dist/core.js';

const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
const text = (tag, id, en, attrs = '') => `<${tag} data-copy-en="${escape(en)}" ${attrs}>${id}</${tag}>`;
const row = (id, en, value, valueEn) => `<div>${text('dt', id, en)}${text('dd', value, valueEn)}</div>`;

const collectionContext = {
  casual: {
    title: ['Kaos kaki motif untuk pilihan stok grosir', 'Socks with designs for your wholesale selection'],
    paragraphs: [
      ['MK Casual adalah koleksi kaos kaki dengan beragam gambar dan motif dari Feelsoft. Pilih Mix Cokelat, Mix, Hitam, Navy, Abu Tua, atau Abu Muda untuk melihat foto produk yang sesuai. Nama warna menunjukkan pilihan dalam koleksi bergambar ini.', 'MK Casual is the Feelsoft sock collection featuring a variety of designs and patterns. Choose Brown Mix, Mix, Black, Navy, Dark Grey or Light Grey to view the matching product photo. Each colour belongs to this collection of socks with designs.'],
      ['Untuk stok toko, tentukan warna dan jumlah lusin yang dibutuhkan. Konfirmasikan ukuran, bahan, serta ketentuan campur warna kepada tim Feelsoft sebelum memesan.', 'For your shop stock, decide on the colours and number of dozens you need. Confirm sizes, materials and mixed-colour arrangements with Feelsoft before ordering.']
    ]
  },
  mesh: {
    title: ['Kaos kaki polos: hitam, putih, navy, dan abu muda', 'Plain socks in black, white, navy and light grey'],
    paragraphs: [
      ['MK Mesh menyediakan pilihan kaos kaki hitam polos dan putih polos, bersama warna navy dan abu muda. Gunakan pilihan warna untuk melihat foto serta harga per lusin. Varian putih memiliki harga berbeda dari tiga warna lainnya.', 'MK Mesh offers plain black and white socks alongside navy and light grey. Use the colour selector to view the photo and price per dozen. The white variant is priced differently from the other three colours.'],
      ['Jika sedang membandingkan kaos kaki polos untuk stok usaha, perhatikan juga ukuran dan panjang yang dibutuhkan. Untuk potongan lebih pendek, lihat <a href="mini.html" data-local-link>koleksi MK Mini</a>.', 'When comparing plain socks for your business, consider the required size and length as well. For a shorter cut, explore the <a href="mini.html" data-local-link>MK Mini collection</a>.']
    ]
  },
  mini: {
    title: ['Kaos kaki pendek polos untuk koleksi grosir', 'Short plain socks for your wholesale collection'],
    paragraphs: [
      ['MK Mini merupakan pilihan kaos kaki pendek polos dalam koleksi MK, dengan potongan lebih pendek dibandingkan MK Mesh. Warna yang tersedia di katalog adalah putih, hitam, navy, dan abu muda.', 'MK Mini is the short plain sock option in the MK collection, with a shorter cut than MK Mesh. The catalogue offers white, black, navy and light grey.'],
      ['Cocokkan kebutuhan panjang dan ukuran kaki dengan informasi dari tim kami. Bandingkan foto dengan <a href="mesh.html" data-local-link>MK Mesh polos</a>, lalu pilih warna dan jumlah lusin untuk meminta konfirmasi pesanan.', 'Check the required length and foot size with our team. Compare the photos with <a href="mesh.html" data-local-link>plain MK Mesh socks</a>, then select your colour and quantity in dozens to request order confirmation.']
    ]
  },
  split: {
    title: ['Kaos kaki jempol polos dan motif', 'Plain and patterned split-toe socks'],
    paragraphs: [
      ['Koleksi kaos kaki jempol Feelsoft memiliki bagian jempol terpisah. Pilih hitam polos, cream polos, cream telapak hitam, putih telapak hitam, atau jempol motif. Pada pilihan motif, foto di bawah gambar utama membantu Anda menentukan motif yang ingin dipesan.', 'Feelsoft split-toe socks have a separate big-toe compartment. Choose plain black, plain cream, cream with black soles, white with black soles or patterns. For patterned styles, the photos below the main image help you choose the design to order.'],
      ['Harga grosir mengikuti varian dan panjang produk S, M, atau L. Gunakan <a href="panduan-kaus-kaki.html#panjang" data-local-link>panduan panjang kaus kaki jempol</a> untuk membaca ukuran sebelum mengisi jumlah pesanan dalam lusin.', 'Wholesale pricing follows the style and S, M or L product length. Read the <a href="panduan-kaus-kaki.html#panjang" data-local-link>split-toe sock length guide</a> before entering your order quantity in dozens.']
    ]
  },
  kids: {
    title: ['Grosir kaos kaki anak per lusin', 'Wholesale kids socks by the dozen'],
    paragraphs: [
      ['Koleksi kaos kaki anak Feelsoft dapat menjadi pilihan saat menyiapkan stok produk anak. Lihat foto koleksi, lalu sampaikan ukuran yang dibutuhkan serta jumlah lusin kepada tim kami untuk mengecek pilihan yang tersedia.', 'Explore the Feelsoft kids sock collection when planning your range of children’s products. View the collection photo, then tell our team the required sizes and number of dozens so they can check the available options.'],
      ['Ukuran, warna, dan stok perlu dikonfirmasi sebelum pesanan disepakati. Untuk kebutuhan seragam dengan desain tertentu, diskusikan melalui <a href="sekolah.html" data-local-link>koleksi kaos kaki sekolah custom</a>.', 'Sizes, colours and stock need confirmation before agreeing to an order. For uniforms with a specific design, enquire through the <a href="sekolah.html" data-local-link>custom school sock collection</a>.']
    ]
  },
  school: {
    title: ['Kaos kaki sekolah custom sesuai kebutuhan seragam', 'Custom school socks for your uniform requirements'],
    paragraphs: [
      ['Siapkan referensi desain atau logo, warna, ukuran, dan jumlah lusin saat meminta penawaran kaos kaki sekolah custom. Jika membutuhkan kaos kaki sekolah putih atau hitam putih, sertakan contoh kombinasi warna agar tim kami dapat memeriksa kesesuaian spesifikasinya.', 'Prepare a design or logo reference, colours, sizes and quantity in dozens when requesting a custom school sock quote. For white or black-and-white school socks, include a reference for the colour combination so our team can check the specifications.'],
      ['Harga sekolah bersifat custom mengikuti spesifikasi dan jumlah pesanan. Sampaikan tanggal kebutuhan serta tujuan pengiriman; minimum produksi, pilihan bahan, dan waktu persiapan dikonfirmasi bersama penawaran.', 'School sock pricing is custom, based on specifications and quantity. Share your required date and delivery destination; minimum production quantity, material options and preparation time are confirmed with the quote.']
    ]
  }
};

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
  const context=collectionContext[family.id];
  const description=`<section class="product-context" aria-labelledby="collection-context-title">${text('h2',...context.title,'id="collection-context-title"')}${context.paragraphs.map(pair=>text('p',...pair)).join('')}</section>`;
  return `<div class="detail-info"><details open><summary data-i18n="productInfo">Informasi produk</summary><dl class="spec-list"><div><dt data-i18n="specCollection">Koleksi</dt><dd id="spec-collection">${family.title.id}</dd></div>${row('Model','Style',...styles[family.id])}${mk || split ? '<div><dt data-i18n="specChoice">Warna / model</dt><dd id="spec-choice"></dd></div>' : ''}${split ? '<div><dt data-copy-en="Product length">Panjang produk</dt><dd id="spec-size">S · 26–28 cm</dd></div>' : ''}${row('Satuan','Unit','1 lusin (12 pasang)','1 dozen (12 pairs)')}${family.id === 'school' ? row('Harga','Pricing','Penawaran per lusin sesuai desain, spesifikasi, dan jumlah','Quoted per dozen based on design, specifications and quantity') : ''}</dl>${split ? text('p','S: 26–28 cm · M: 34–36 cm · L: 40 cm. Ini panjang produk, bukan nomor sepatu.','S: 26–28 cm · M: 34–36 cm · L: 40 cm. These are product lengths, not shoe sizes.','class="field-note"') : ''}</details>
    ${description}<section class="product-confirmation" aria-labelledby="confirmation-title">${text('h2','Sebelum memesan','Before you order','id="confirmation-title"')}${text('p','Tim kami akan mengonfirmasi detail berikut untuk pilihan Anda.','Our team will confirm these details for your selection.')}<dl>${unknowns.map(([id,en,v,ve])=>row(id,en,v,ve)).join('')}</dl>${text('a','Tanyakan detail produk','Ask about this product',`id="detail-specs-contact" class="button button-outline button-whatsapp" href="${escape(inquiryUrl({topic:'specifications',productId:selected.id}))}" target="_blank" rel="noopener noreferrer"`)}</section>
    <details><summary data-i18n="detailShipping">Pengiriman & pemesanan</summary>${text('p','Pengiriman tersedia ke seluruh Indonesia dan seluruh dunia. Subtotal produk belum termasuk ongkir. Biaya kirim dan estimasi tiba dikonfirmasi sesuai tujuan serta jumlah pesanan.','Shipping is available across Indonesia and worldwide. The product subtotal excludes shipping. Shipping costs and estimated arrival are confirmed for the destination and order quantity.')}</details></div>`;
}
