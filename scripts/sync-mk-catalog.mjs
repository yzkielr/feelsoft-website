import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { products, sizes, splitVariants, splitPatterns, money, minimumPrice, unitPrice } from '../dist/core.js';
import { families, familyProducts, colourName, swatchFor } from '../dist/catalog.js';
import { syncSeo } from './sync-seo.mjs';
import { syncInformation } from './sync-information.mjs';

const root = new URL('../', import.meta.url);
const homePath = new URL('dist/index.html', root);
const home = new JSDOM(readFileSync(homePath, 'utf8'));
const document = home.window.document;
mkdirSync(new URL('templates/', root), { recursive: true });
const priceTemplatePath = new URL('templates/pricelist-section.html', root);
if (!existsSync(priceTemplatePath)) writeFileSync(priceTemplatePath, document.querySelector('#prices').outerHTML);
const heading = '<div class="section-heading"><div><p class="eyebrow" data-i18n="collectionEyebrow">TEMUKAN PILIHAN ANDA</p><h2 data-i18n="collectionTitle">Hal kecil. Potensi besar.</h2></div><p class="section-intro" data-i18n="collectionIntro">Pilih koleksinya. Jelajahi warna, harga, dan informasi produk di halaman detail.</p></div>';
const priceText = id => `<strong data-price="${id}">${money(minimumPrice(id))}</strong>${minimumPrice(id) === null ? '' : '<span data-i18n="perDozen">/ lusin</span>'}`;
const familyNameKey = family => ({kids:'kidsName',split:'splitName',school:'schoolName'})[family.id];
const patternNote = 'Pilih motif dari foto yang tersedia. Konfirmasi ketersediaan motif dan ukuran melalui WhatsApp.';
const familyCard = family => {
  const items = familyProducts(family.id);
  const hasPhotos = items.every(p=>p.image);
  const first = items.reduce((a,b) => a.priceIdr <= b.priceIdr ? a : b);
  const palettes = items.map(p => `<i style="background:${swatchFor(p.id)}"></i>`).join('');
  return `<article class="family-card" data-family-card="${family.id}"><a href="${family.file}" data-local-link><div class="family-art family-art-${family.id}${hasPhotos?' family-art-photo':''}"><img src="${family.image}" alt="${hasPhotos?'Foto produk':'Ilustrasi kaus kaki'} ${family.title.id}" data-alt="${family.id}ImageAlt" width="1536" height="1024" loading="lazy" decoding="async"><span class="family-art-label" aria-hidden="true">FEELSOFT / MK</span>${hasPhotos?'':'<span class="family-image-note" data-i18n="illustration">Ilustrasi produk</span>'}</div><div class="family-card-body"><div class="family-card-heading"><h3>${family.title.id}</h3><span data-copy-en="${family.cardSummary.en}">${family.cardSummary.id}</span></div><div class="family-palette" aria-hidden="true">${palettes}</div><div class="family-card-bottom"><div class="family-start-price"><span data-i18n="fromPrice">Mulai</span>${priceText(first.id)}</div><span class="button button-outline" data-i18n="viewDetails">Lihat detail</span></div></div></a></article>`;
};
const compactCard = family => `<a class="secondary-family-card" href="${family.file}" data-local-link data-family-card="${family.id}"><img src="${family.image}" alt="" width="80" height="80" loading="lazy"><div><h3 data-i18n="${familyNameKey(family)}">${family.title.id}</h3><div class="secondary-price">${minimumPrice(family.defaultProduct)===null?'':'<span data-i18n="fromPrice">Mulai</span>'}${priceText(family.defaultProduct)}</div></div><span class="text-link" data-i18n="viewDetails">Lihat detail</span></a>`;
document.querySelector('#collection').innerHTML = heading + `<div class="family-grid">${families.slice(0,3).map(familyCard).join('')}</div><div class="secondary-collection"><p class="eyebrow" data-i18n="otherCollections">Koleksi lainnya</p><div class="secondary-family-grid">${families.slice(3).map(compactCard).join('')}</div></div>`;
document.querySelector('#prices').outerHTML = '<section id="prices" class="price-overview section-shell"><div><p class="eyebrow" data-i18n="pricesEyebrow">MUDAH DILIHAT, MUDAH DIRENCANAKAN</p><h2 data-i18n="priceOverviewTitle">Setiap pilihan, harganya jelas.</h2><p data-i18n="priceOverviewBody">Bandingkan seluruh koleksi dan unduh daftar harga lengkap di satu halaman khusus.</p></div><a class="button button-dark" href="pricelist.html" data-local-link data-i18n="fullPriceList">Lihat daftar harga lengkap</a></section>';
document.body.dataset.page = 'home';

function updateOptions(doc) {
  const optionGroups = families.slice(0,3).map(f => `<optgroup label="${f.title.id}">${familyProducts(f.id).map(p=>`<option value="${p.id}" data-product-name="${p.id}">${p.name.id}</option>`).join('')}</optgroup>`).join('');
  for(const select of doc.querySelectorAll('#order-product,#estimate-product')) select.innerHTML = families.slice(3).map(f=>`<option value="${f.defaultProduct}" data-i18n="${familyNameKey(f)}">${f.title.id}</option>`).join('')+optionGroups;
  const otherPrices=doc.querySelector('.price-panel > .price-table-wrapper tbody');
  if(otherPrices && !otherPrices.querySelector('[data-price="school"]')) otherPrices.insertAdjacentHTML('beforeend','<tr><th scope="row"><span class="table-product"><img src="assets/kaus-kaki-sekolah.jpg" alt="" width="52" height="52" loading="lazy"><a href="sekolah.html" data-local-link data-i18n="schoolName">Kaus kaki sekolah</a></span></th><td data-i18n="oneDozen">1 lusin</td><td><strong data-price="school">Harga custom</strong></td><td><button class="button button-small" type="button" data-order="school" data-i18n="requestQuote">Minta penawaran</button></td></tr>');
  const schoolImage=otherPrices?.querySelector('[data-price="school"]')?.closest('tr')?.querySelector('img');
  if(schoolImage) schoolImage.setAttribute('src',products.find(p=>p.id==='school').image);
  const kidsImage=otherPrices?.querySelector('[data-price="kids"]')?.closest('tr')?.querySelector('img');
  if(kidsImage) kidsImage.setAttribute('src',products.find(p=>p.id==='kids').image);
  for(const select of doc.querySelectorAll('#order-variant,#estimate-variant')) select.innerHTML = splitVariants.map(v=>`<option value="${v.id}" data-i18n="${v.labelKey}">${v.name.id}</option>`).join('');
  const matrix = doc.querySelector('.size-matrix tbody');
  if(matrix) matrix.innerHTML = splitVariants.map(v=>`<tr><th scope="row" data-i18n="${v.labelKey}">${v.name.id}</th>${sizes.map(s=>`<td><button type="button" class="matrix-price" data-order="split" data-order-variant="${v.id}" data-order-size="${s.id}" data-price="split" data-variant="${v.id}" data-size="${s.id}">${money(v.prices[s.id])}</button></td>`).join('')}</tr>`).join('');
  if(doc.querySelector('#order-variants') && !doc.querySelector('#order-pattern-note')) {
    const note=doc.createElement('p');note.id='order-pattern-note';note.className='field-note';note.dataset.i18n='patternNote';note.textContent=patternNote;note.hidden=true;doc.querySelector('#order-variants').after(note);
  }
  if(doc.querySelector('#order-pattern-note')) doc.querySelector('#order-pattern-note').textContent=patternNote;
  if(doc.querySelector('#order-variants')) {
    let field=doc.querySelector('#order-pattern-field');
    if(!field){field=doc.createElement('div');field.id='order-pattern-field';field.hidden=true;doc.querySelector('#order-variants').after(field);}
    field.innerHTML=`<label for="order-pattern" data-i18n="choosePattern">Pilih motif</label><div class="select-wrap"><select id="order-pattern" name="pattern"><option value="" data-i18n="patternConfirm">Konfirmasi motif melalui WhatsApp</option>${splitPatterns.map(p=>`<option value="${p.id}" data-i18n="pattern${p.id}">${p.name.id}</option>`).join('')}</select></div>`;
  }
}
function preparePage(doc, page) {
  doc.body.dataset.page = page;
  for (const a of doc.querySelectorAll('a[href]')) {
    const href=a.getAttribute('href');
    if (href === '#prices') a.setAttribute('href','pricelist.html');
    else if (href === '#' && a.classList.contains('brand-logo')) a.setAttribute('href','index.html');
    else if (page !== 'home' && ['#collection','#about','#how'].includes(href)) a.setAttribute('href','index.html'+href);
    if (/^(?:index|pricelist|casual|mesh|mini|anak|jempol|sekolah|references)\.html/.test(a.getAttribute('href'))) a.setAttribute('data-local-link','');
  }
  if(!doc.querySelector('link[href="catalog.css"]')) { const link=doc.createElement('link');link.rel='stylesheet';link.href='catalog.css';doc.head.append(link); }
  updateOptions(doc);
  for(const button of doc.querySelectorAll('button[data-order], #detail-order, #estimate-order, .submit-order, a.button[href^="https://wa.me/"]')) button.classList.add('button-whatsapp');
  for(const el of doc.querySelectorAll('[data-price]')) {
    const amount = el.dataset.variant ? unitPrice(el.dataset.price,el.dataset.variant,el.dataset.size) : minimumPrice(el.dataset.price);
    el.textContent=money(amount);
  }
}
preparePage(document,'home');
writeFileSync(homePath,home.serialize());

function newPage(main,page,title) {
  const dom=new JSDOM(home.serialize());const doc=dom.window.document;
  doc.querySelector('main').innerHTML=main;doc.title=title+' | Feelsoft';preparePage(doc,page);return dom;
}
const breadcrumb=(title,key)=>`<nav class="breadcrumb section-shell" aria-label="Breadcrumb"><a href="index.html" data-local-link data-i18n="home">Beranda</a><span aria-hidden="true">/</span><a href="index.html#collection" data-local-link data-i18n="navCollection">Koleksi</a><span aria-hidden="true">/</span><span ${key?`data-i18n="${key}"`:''}>${title}</span></nav>`;
const priceTemplate=new JSDOM(readFileSync(priceTemplatePath,'utf8'));
updateOptions(priceTemplate.window.document);
writeFileSync(priceTemplatePath,priceTemplate.window.document.body.innerHTML);
const prices = newPage(breadcrumb('Daftar harga','navPrices') + readFileSync(priceTemplatePath,'utf8'), 'pricelist', 'Daftar harga');
const priceHeading = prices.window.document.querySelector('[data-i18n="pricesTitle"]');
const h1=prices.window.document.createElement('h1');h1.setAttribute('data-i18n','pricesTitle');h1.innerHTML=priceHeading.innerHTML;priceHeading.replaceWith(h1);
writeFileSync(new URL('dist/pricelist.html',root),prices.serialize());

for(const family of families) {
  const isMK=['casual','mesh','mini'].includes(family.id), isSplit=family.id==='split';
  const selected = products.find(p=>p.id===family.defaultProduct);
  const defaultAmount=isSplit?unitPrice('split','plain','S'):selected.priceIdr;
  const hasPhotos=(isMK || family.id==='kids') && familyProducts(family.id).every(p=>p.image);
  const patterns=isSplit?`<fieldset id="detail-patterns" class="detail-fieldset" hidden><legend data-i18n="choosePattern">Pilih motif</legend><div class="pattern-options">${splitPatterns.map((p,i)=>`<button type="button" data-detail-pattern="${p.id}" aria-pressed="${i===0}"><img src="${p.image}" alt="" width="1254" height="1254" loading="lazy"><span data-i18n="pattern${p.id}">${p.name.id}</span></button>`).join('')}</div></fieldset>`:'';
  const gallery=hasPhotos?`<div class="detail-image detail-image-product"><img id="detail-photo" src="${selected.image}" width="1254" height="1254" alt="Foto produk ${selected.name.id}" data-alt="${family.id}ImageAlt" fetchpriority="high"></div>${isMK?'<p class="detail-image-note" data-i18n="colourPhotoNote">Foto produk mengikuti warna atau mix yang Anda pilih.</p>':'<p class="detail-image-note" data-i18n="kidsPhotoNote">Foto koleksi kaus kaki anak. Konfirmasi pilihan warna dan ukuran kepada tim kami.</p>'}`:family.id==='school'?`<div class="detail-image"><img src="${family.image}" width="1254" height="1254" alt="Foto produk kaus kaki sekolah Feelsoft" data-alt="schoolImageAlt" fetchpriority="high"></div><p class="detail-image-note" data-i18n="schoolPhotoNote">Contoh kaus kaki sekolah. Desain dan detail pesanan dikonfirmasi bersama tim kami.</p>`:isSplit?`<div class="detail-image"><img id="detail-photo" src="${family.image}" width="1254" height="1254" alt="Foto produk kaus kaki jempol cream polos Feelsoft" data-alt="splitPhotoAlt" fetchpriority="high"></div>${patterns}<p class="detail-image-note" data-i18n="splitPhotoNote">Foto produk mengikuti pilihan varian dan motif. Pilihan ukuran tidak mengubah foto.</p>`:`<div class="detail-image"><img src="${family.image}" width="1024" height="1024" alt="Ilustrasi konsep koleksi kaus kaki Feelsoft" data-alt="detailImageAlt" fetchpriority="high"><span class="gallery-brand">feelsoft.</span></div><p class="detail-image-note" data-i18n="detailImageNote">Ilustrasi konsep. Gambar ini tidak berubah mengikuti pilihan warna.</p>`;
  const colorButtons=isMK?`<fieldset class="detail-fieldset"><legend data-i18n="colourLabel">Warna / mix</legend><div class="colour-options">${familyProducts(family.id).map(p=>`<button type="button" class="colour-option" data-detail-product="${p.id}" aria-pressed="${p.id===selected.id}"><span class="colour-dot" style="background:${swatchFor(p.id)}" aria-hidden="true"></span><span data-colour-name="${p.id}">${colourName(p,'id')}</span></button>`).join('')}</div><p class="field-note" data-i18n="colourReference">Contoh warna bersifat indikatif; warna aktual dapat dikonfirmasi kepada tim kami.</p></fieldset>`:'';
  const variants=isSplit?`<fieldset class="detail-fieldset"><legend data-i18n="variantLabel">Varian / warna</legend><div class="variant-options">${splitVariants.map(v=>`<button type="button" data-detail-variant="${v.id}" aria-pressed="${v.id==='plain'}" data-i18n="${v.labelKey}">${v.name.id}</button>`).join('')}</div><p id="detail-pattern-note" class="field-note" data-i18n="patternNote" hidden>${patternNote}</p></fieldset><fieldset class="detail-fieldset"><legend data-i18n="detailSize">Ukuran / panjang</legend><div class="size-options">${sizes.map(s=>`<button type="button" data-detail-size="${s.id}" aria-pressed="${s.id==='S'}"><strong>${s.id}</strong><span>${s.length}</span></button>`).join('')}</div></fieldset>`:'';
  const main = breadcrumb(family.title.id, familyNameKey(family)) + `<section class="product-detail section-shell" data-detail-family="${family.id}"><div class="detail-gallery">${gallery}<a class="text-link" href="index.html#collection" data-local-link data-i18n="backToCollection">Kembali ke koleksi</a></div><div class="detail-copy"><p class="eyebrow" data-i18n="heroEyebrow">KAUS KAKI GROSIR, DARI FEELSOFT</p><h1 id="detail-title">${family.title.id}</h1><p id="detail-description" class="detail-description">${family.summary.id}</p><div class="detail-price-block"><span data-i18n="detailPrice">Harga per lusin</span><div><strong id="detail-price">${money(defaultAmount)}</strong>${defaultAmount===null?'':'<span data-i18n="perDozen">/ lusin</span>'}</div></div>${colorButtons}${variants}${family.id==='school'?'<p class="detail-availability" data-i18n="schoolDetailsNote">Harga menyesuaikan spesifikasi dan jumlah pesanan. Konfirmasi warna, ukuran, dan penawaran akhir per lusin bersama tim kami.</p>':''}${family.id==='kids'?'<p class="detail-availability" data-i18n="detailKidsNote">Konfirmasikan ukuran, warna, dan stok yang tersedia sebelum memesan.</p>':''}<div class="selected-line"><span data-i18n="selectedProduct">Pilihan Anda</span><strong id="detail-selected">${selected.name.id}</strong></div><div class="detail-quantity-row"><div><label for="detail-quantity" data-i18n="detailQuantity">Jumlah dalam lusin</label><div class="quantity-stepper"><button type="button" id="detail-minus" aria-label="Kurangi satu lusin" data-label="quantityMinus">−</button><input id="detail-quantity" type="number" min="1" max="100000" step="1" value="1" inputmode="numeric" aria-describedby="detail-error"><span data-i18n="dozen">lusin</span><button type="button" id="detail-plus" aria-label="Tambah satu lusin" data-label="quantityPlus">+</button></div></div><div class="detail-total"><span data-i18n="estimatedSubtotal">Estimasi subtotal produk</span><output id="detail-total" for="detail-quantity" aria-live="polite">${money(defaultAmount)}</output></div></div><p id="detail-error" class="input-error" role="status"></p><button type="button" class="button button-dark detail-order" id="detail-order"><svg aria-hidden="true"><use href="#icon-chat"/></svg><span data-i18n="chooseOrder">Diskusikan pilihan ini</span></button><p class="detail-availability" data-i18n="detailAvailability">Konfirmasi stok, minimum pesanan, dan waktu pengiriman bersama kami sebelum memesan.</p><p id="detail-exchange" class="detail-exchange" hidden>USD prices are indicative, converted at IDR 18,278/USD (20 Nov 2026). <a href="https://www.bi.go.id/en/statistik/informasi-kurs/jisdor/Default.aspx" target="_blank" rel="noopener noreferrer">Bank Indonesia reference</a>. Final USD price is confirmed in your quote.</p><div class="detail-info"><details open><summary data-i18n="productInfo">Informasi produk</summary><dl class="spec-list"><div><dt data-i18n="specCollection">Koleksi</dt><dd id="spec-collection">${family.title.id}</dd></div>${isMK||isSplit?'<div><dt data-i18n="specChoice">Warna / model</dt><dd id="spec-choice"></dd></div>':''}<div><dt data-i18n="specSize">Ukuran</dt><dd ${isSplit?'id="spec-size"':'data-i18n="confirmSizes"'}>${isSplit?'S · 26–28 cm':'Konfirmasi ukuran yang tersedia kepada tim kami'}</dd></div><div><dt data-i18n="specUnit">Satuan</dt><dd data-i18n="unitDescription">1 lusin (12 pasang)</dd></div><div><dt data-i18n="specMaterial">Bahan</dt><dd data-i18n="confirmMaterial">Tanyakan komposisi bahan kepada tim kami</dd></div></dl></details><details><summary data-i18n="detailShipping">Pengiriman & pemesanan</summary><p data-i18n="detailShippingBody">Pengiriman tersedia ke seluruh Indonesia dan seluruh dunia. Beri tahu tujuan Anda untuk konfirmasi ongkir, ketersediaan, dan ketentuan akhir pesanan.</p></details></div></div></section><section class="related-collections section-shell"><h2 data-i18n="detailMore">Jelajahi koleksi lainnya</h2><div>${families.filter(f=>f.id!==family.id).map(f=>`<a href="${f.file}" data-local-link ${familyNameKey(f)?`data-i18n="${familyNameKey(f)}"`:''}>${f.title.id}</a>`).join('')}</div></section>`;
  const dom = newPage(main,'detail',family.title.id);const doc=dom.window.document;
  doc.body.dataset.family=family.id;doc.body.dataset.familyTitle=family.title.id;
  doc.querySelector('meta[name="description"]').content=family.summary.id;
  const script=doc.createElement('script');script.type='module';script.src='product.js';doc.body.append(script);
  writeFileSync(new URL('dist/'+family.file,root),dom.serialize());
}
console.log(`Generated a compact homepage, ${families.length} product-detail pages and a separate complete price list.`);
syncInformation();
syncSeo();
