import { products } from './core.js';

export const families = [
  { id: 'casual', file: 'casual.html', title: { id: 'MK Casual', en: 'MK Casual' }, image: products.find(p=>p.id==='casual-black').image, defaultProduct: 'casual-black', cardSummary: { id: 'Bergambar · 6 pilihan warna & mix', en: 'With designs · 6 colour & mix options' }, summary: { id: 'Sentuhan lembut dengan beragam gambar dan motif yang memberi karakter pada tampilan sehari-hari. MK Casual hadir dalam enam pilihan warna dan mix, dengan harga per lusin yang sama untuk setiap pilihan.', en: 'A soft feel with a variety of designs and patterns that add character to everyday outfits. MK Casual comes in six colour and mix options, all at the same price per dozen.' } },
  { id: 'mesh', file: 'mesh.html', title: { id: 'MK Mesh', en: 'MK Mesh' }, image: products.find(p=>p.id==='mesh-navy').image, defaultProduct: 'mesh-navy', cardSummary: { id: 'Polos · 4 pilihan warna', en: 'Plain · 4 colour options' }, summary: { id: 'Lembut di kaki, dengan tampilan polos yang mudah dipadukan untuk keseharian. Pilih Navy, Hitam, Abu Muda, atau Putih.', en: 'Soft against your feet, with a plain style that is easy to pair for everyday wear. Choose Navy, Black, Light Grey or White.' } },
  { id: 'mini', file: 'mini.html', title: { id: 'MK Mini', en: 'MK Mini' }, image: products.find(p=>p.id==='mini-black').image, defaultProduct: 'mini-black', cardSummary: { id: 'Polos, lebih pendek · 4 pilihan warna', en: 'Plain, shorter cut · 4 colour options' }, summary: { id: 'Kelembutan untuk keseharian dalam model polos dengan potongan lebih pendek dibandingkan MK Mesh. Tersedia dalam pilihan Putih, Hitam, Navy, dan Abu Muda.', en: 'Everyday softness in a plain style with a shorter cut than MK Mesh. Available in White, Black, Navy and Light Grey.' } },
  { id: 'kids', file: 'anak.html', title: { id: 'Kaus kaki anak', en: 'Kids’ socks' }, image: products.find(p=>p.id==='kids').image, defaultProduct: 'kids', summary: { id: 'Sentuhan lembut untuk menemani langkah kecil sehari-hari. Koleksi kaus kaki anak Feelsoft tersedia dengan harga Rp26.000 per lusin.', en: 'A soft feel for little feet and everyday steps. Explore the Feelsoft kids’ sock collection, priced by the dozen.' } },
  { id: 'split', file: 'jempol.html', title: { id: 'Kaus kaki jempol', en: 'Split-toe socks' }, image: 'assets/jempol-cream-polos.jpg', defaultProduct: 'split', summary: { id: 'Kaus kaki jempol dengan sentuhan lembut dan bagian jempol terpisah. Pilih dari lima pilihan warna dan model, termasuk beberapa motif, dengan panjang S, M, dan L.', en: 'A soft feel with a separate big-toe compartment. Explore five colour and style options, including several patterns, in S, M and L lengths.' } },
  { id: 'school', file: 'sekolah.html', title: { id: 'Kaus kaki sekolah', en: 'School socks' }, image: 'assets/kaus-kaki-sekolah.jpg', defaultProduct: 'school', summary: { id: 'Lengkapi seragam dengan kaus kaki yang lembut untuk keseharian di sekolah. Diskusikan desain, ukuran, dan jumlah pesanan Anda untuk mendapatkan harga custom per lusin sesuai spesifikasi.', en: 'Complete the uniform with soft socks for everyday school wear. Discuss your design, sizes and order quantity for a custom quote per dozen based on your specifications.' } }
];

export function familyProducts(familyId) { return products.filter(p => p.category === familyId); }
export function colourName(product, lang) { return product.name[lang].replace(/^MK (Casual|Mesh|Mini) /, ''); }
export function swatchFor(productId) {
  if (productId.endsWith('mix-brown')) return 'linear-gradient(135deg,#614633 0 33%,#a37f60 33% 66%,#d1b9a1 66%)';
  if (productId.endsWith('-mix')) return 'linear-gradient(135deg,#243449 0 33%,#797d82 33% 66%,#b49a82 66%)';
  if (productId.endsWith('dark-grey')) return '#62666c';
  if (productId.endsWith('light-grey')) return '#c3c7ca';
  if (productId.endsWith('navy')) return '#223a59';
  if (productId.endsWith('white')) return '#ffffff';
  return '#25262b';
}
