import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';
import { informationPages, updateInformationLinks } from './sync-information.mjs';

const origin = 'https://feelsoftmanufacturing.com';
const dist = new URL('../dist/', import.meta.url);
const pages = [
  {
    file: 'index.html', name: 'Feelsoft',
    id: ['Feelsoft | Pabrik & Grosir Kaos Kaki per Lusin', 'Kaus kaki Feelsoft dengan sentuhan lembut, grosir per lusin langsung dari produsen. Pilihan motif, polos, jempol, anak, dan sekolah custom. Kirim seluruh dunia.'],
    en: ['Feelsoft | Wholesale Socks Direct from the Manufacturer', 'Soft Feelsoft socks for everyday comfort, wholesale by the dozen. Explore patterned, plain, short, split-toe, kids and custom school socks. Worldwide shipping.'],
  },
  {
    file: 'casual.html', name: 'MK Casual',
    id: ['Kaos Kaki Motif MK Casual Grosir | Feelsoft', 'MK Casual, kaos kaki motif atau bergambar dalam 6 pilihan warna dan mix. Harga Rp25.500 per lusin. Lihat foto dan pesan grosir langsung ke Feelsoft.'],
    en: ['MK Casual Socks with Designs | Wholesale Feelsoft', 'Explore MK Casual socks featuring designs in six colour and mix options. View product photos and indicative USD prices per dozen, then request a wholesale quote.'],
  },
  {
    file: 'mesh.html', name: 'MK Mesh',
    id: ['Kaos Kaki Polos Hitam & Putih MK Mesh | Feelsoft', 'Grosir kaos kaki polos MK Mesh: hitam, putih, navy, dan abu muda. Harga mulai Rp26.000 per lusin. Pilih warna dan lihat harga sebelum memesan ke Feelsoft.'],
    en: ['MK Mesh Plain Wholesale Socks by the Dozen | Feelsoft', 'Shop plain MK Mesh socks in navy, black, light grey and white. View colour photos and indicative USD prices per dozen. Contact Feelsoft for wholesale orders.'],
  },
  {
    file: 'mini.html', name: 'MK Mini',
    id: ['Kaos Kaki Pendek Polos MK Mini Grosir | Feelsoft', 'MK Mini, kaos kaki pendek polos dengan potongan lebih pendek dari MK Mesh. Pilih hitam, putih, navy, atau abu muda. Harga grosir mulai Rp26.000 per lusin.'],
    en: ['MK Mini Short Plain Wholesale Socks | Feelsoft', 'Discover plain MK Mini socks with a shorter cut than MK Mesh, in four colours. View photos and indicative USD prices per dozen. Contact Feelsoft for a quote.'],
  },
  {
    file: 'jempol.html', name: 'Kaus kaki jempol',
    id: ['Kaos Kaki Jempol Polos & Motif Grosir | Feelsoft', 'Kaos kaki jempol polos, telapak hitam, dan pilihan motif ukuran S, M, L. Harga mulai Rp41.000 per lusin. Lihat foto varian dan daftar harga grosir Feelsoft.'],
    en: ['Plain & Patterned Split-Toe Wholesale Socks | Feelsoft', 'Explore plain, black-sole and patterned split-toe socks in S, M and L. View variant photos and indicative USD prices per dozen. Request your Feelsoft quote.'],
  },
  {
    file: 'anak.html', name: 'Kaus kaki anak',
    id: ['Kaos Kaki Anak Grosir Rp26.000 per Lusin | Feelsoft', 'Lihat foto kaos kaki anak Feelsoft dengan harga Rp26.000 per lusin. Hubungi tim kami untuk konfirmasi pilihan ukuran, warna, stok, dan ongkos kirim.'],
    en: ['Kids Wholesale Socks by the Dozen | Feelsoft', 'Explore the Feelsoft kids socks collection photo and prices per dozen. Contact our team to confirm available sizes, colours, stock and shipping for your order.'],
  },
  {
    file: 'sekolah.html', name: 'Kaus kaki sekolah',
    id: ['Kaos Kaki Sekolah Custom | Penawaran Grosir Feelsoft', 'Diskusikan kaos kaki sekolah custom, desain atau logo, warna, dan ukuran dengan Feelsoft. Penawaran grosir per lusin mengikuti spesifikasi serta jumlah pesanan.'],
    en: ['Custom School Socks & Wholesale Quotes | Feelsoft', 'Order custom school socks from Feelsoft. Pricing per dozen is quoted according to design, specifications and quantity. Discuss your requirements on WhatsApp.'],
  },
  {
    file: 'pricelist.html', name: 'Daftar harga',
    id: ['Daftar Harga Kaos Kaki Grosir per Lusin | Feelsoft', 'Lihat daftar harga grosir Feelsoft: MK Casual, Mesh, Mini, jempol, dan anak. Semua harga per lusin. Kaus kaki sekolah custom tersedia melalui permintaan penawaran.'],
    en: ['Wholesale Socks Price List per Dozen | Feelsoft', 'Browse Feelsoft wholesale prices for MK Casual, Mesh, Mini, split-toe and kids socks. Indicative USD prices per dozen; custom school socks are quoted on request.'],
  },
  ...informationPages,
];

export function syncSeo() {
  const urls = [];
  for (const page of pages) {
    const dom = new JSDOM(readFileSync(new URL(page.file, dist), 'utf8'));
    const doc = dom.window.document;
    updateInformationLinks(doc, page.file);
    const url = origin + (page.file === 'index.html' ? '/' : '/' + page.file);
    urls.push(url);
    const [title, description] = page.id;
    doc.documentElement.lang = 'id';
    doc.title = title;
    doc.querySelector('title').dataset.titleEn = page.en[0];
    const meta = (attribute, name, content) => {
      let el = doc.head.querySelector(`meta[${attribute}="${name}"]`);
      if (!el) { el = doc.createElement('meta'); el.setAttribute(attribute, name); doc.head.append(el); }
      el.content = content;
      return el;
    };
    meta('name', 'description', description).dataset.descriptionEn = page.en[1];
    meta('name', 'robots', 'index,follow,max-image-preview:large');
    for (const el of doc.querySelectorAll('link[rel="canonical"], #feelsoft-structured-data')) el.remove();
    const canonical = doc.createElement('link');
    canonical.rel = 'canonical'; canonical.href = url; doc.head.append(canonical);
    const image = new URL(doc.querySelector('main img')?.getAttribute('src') || 'assets/feelsoft-logo.png', origin + '/').href;
    meta('property', 'og:type', 'website');
    meta('property', 'og:site_name', 'Feelsoft');
    meta('property', 'og:locale', 'id_ID');
    meta('property', 'og:title', title);
    meta('property', 'og:description', description);
    meta('property', 'og:url', url);
    meta('property', 'og:image', image);
    meta('name', 'twitter:card', 'summary_large_image');
    meta('name', 'twitter:title', title);
    meta('name', 'twitter:description', description);
    meta('name', 'twitter:image', image);
    // Only the homepage needs the owner's verification tag; keep it across catalogue updates.
    if (page.file !== 'index.html') for (const el of doc.querySelectorAll('meta[name="google-site-verification"]')) el.remove();
    const graph = [{ '@type': page.type || 'WebPage', '@id': url + '#webpage', url, name: title, description, inLanguage: 'id-ID', isPartOf: { '@id': origin + '/#website' } }];
    if (page.type === 'AboutPage' || page.type === 'ContactPage') graph[0].mainEntity = { '@id': origin + '/#organization' };
    if (page.file === 'index.html') {
      graph.push(
        { '@type': 'WebSite', '@id': origin + '/#website', url: origin + '/', name: 'Feelsoft', inLanguage: ['id-ID', 'en'], publisher: { '@id': origin + '/#organization' } },
        { '@type': 'Organization', '@id': origin + '/#organization', name: 'Feelsoft', url: origin + '/', logo: origin + '/assets/feelsoft-logo.png', description: 'Produsen kaus kaki grosir per lusin. Koleksi MK Casual, MK Mesh, MK Mini, jempol, anak, dan sekolah custom.', address: { '@type': 'PostalAddress', addressLocality: 'Penjaringan, Jakarta Utara', addressRegion: 'DKI Jakarta', addressCountry: 'ID' }, telephone: '+62-821-7000-2960', contactPoint: { '@type': 'ContactPoint', telephone: '+62-821-7000-2960', contactType: 'sales', url: 'https://wa.me/6282170002960', availableLanguage: ['Indonesian', 'English'] } },
      );
    } else {
      graph[0].breadcrumb = { '@id': url + '#breadcrumb' };
      graph.push({ '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Beranda', item: origin + '/' },
        { '@type': 'ListItem', position: 2, name: page.name, item: url },
      ] });
    }
    const schema = doc.createElement('script');
    schema.type = 'application/ld+json'; schema.id = 'feelsoft-structured-data';
    schema.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    doc.head.append(schema);
    writeFileSync(new URL(page.file, dist), dom.serialize());
    dom.window.close();
  }
  writeFileSync(new URL('robots.txt', dist), `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
  writeFileSync(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`);
  console.log(`Prepared SEO metadata and sitemap for ${pages.length} public pages.`);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) syncSeo();
