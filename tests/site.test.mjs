import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import * as core from '../dist/core.js';
import * as catalog from '../dist/catalog.js';
import { en, messages } from '../dist/content.js';
import { applyResponsiveImage } from '../dist/responsive-images.js';
import { imageManifest } from '../dist/image-manifest.js';

const read = name => readFileSync(new URL('../dist/' + name, import.meta.url), 'utf8');
const compile = name => read(name).replace(/^import .*;\r?\n/gm, '').replace(/^export /gm, '');
const informationFiles = ['about.html','panduan-kaus-kaki.html','pemesanan-pengiriman.html','faq.html','kontak.html'];
const pages = ['index.html','pricelist.html',...catalog.families.map(f=>f.file),...informationFiles];
const mkPrices = [
  ['casual-mix-brown','MK Casual Mix Cokelat',25500],['casual-mix','MK Casual Mix',25500],
  ['casual-black','MK Casual Hitam',25500],['casual-navy','MK Casual Navy',25500],
  ['casual-dark-grey','MK Casual Abu Tua',25500],['casual-light-grey','MK Casual Abu Muda',25500],
  ['mesh-navy','MK Mesh Navy',26000],['mesh-black','MK Mesh Hitam',26000],
  ['mesh-light-grey','MK Mesh Abu Muda',26000],['mesh-white','MK Mesh Putih',26500],
  ['mini-white','MK Mini Putih',26500],['mini-black','MK Mini Hitam',26000],
  ['mini-navy','MK Mini Navy',26000],['mini-light-grey','MK Mini Abu Muda',26000]
];
const skmPrices = [['plain','S',41000],['plain','M',42000],['plain','L',44000],['plain-black','S',41000],['plain-black','M',42000],['plain-black','L',44000],['sole','S',42000],['sole','M',43000],['sole','L',44000],['sole-white','S',42000],['sole-white','M',43000],['sole-white','L',44000],['pattern','S',43000],['pattern','M',44000],['pattern','L',46000]];

function setup(page='index.html', lang='id', query='') {
  const dom=new JSDOM(read(page),{url:`https://feelsoft.example/${page}?lang=${lang}${query}`,runScripts:'outside-only'});
  Object.assign(dom.window,core,catalog,{en,messages,applyResponsiveImage});
  dom.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
  dom.window.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new dom.window.Event('close'));};
  const opened=[];dom.window.open=(...args)=>opened.push(args);
  dom.window.eval(compile('app.js'));
  if(dom.window.document.body.dataset.page==='detail') dom.window.eval(compile('product.js'));
  const d=dom.window.document;
  return {dom,d,opened,event:(selector,value,type='input')=>{d.querySelector(selector).value=value;d.querySelector(selector).dispatchEvent(new dom.window.Event(type));}};
}

test('general and shipping contact links never create a kids order and work without JavaScript',()=>{
  for(const page of pages){
    const staticDom=new JSDOM(read(page));
    const link=staticDom.window.document.querySelector('.nav-contact');
    assert.equal(link.tagName,'A');
    assert.equal(link.hasAttribute('data-order'),false);
    assert.match(new URL(link.href).searchParams.get('text'),/berkonsultasi/);
    staticDom.window.close();
    const {dom,d}=setup(page);
    try{
      for(const language of ['id','en']){
        d.querySelector(`[data-lang="${language}"]`).click();
        for(const a of d.querySelectorAll('a[data-contact]')){
          const url=new URL(a.href), message=url.searchParams.get('text');
          assert.equal(url.hostname,'wa.me');assert.equal(url.pathname,'/6282170002960');
          assert.doesNotMatch(message,/anak|kids|Jumlah:|Quantity:|1 lusin|1 dozen/i);
          assert.match(message,language==='en'?/Hello Feelsoft/:/Halo Feelsoft/);
          if(a.dataset.contact==='shipping')assert.match(message,language==='en'?/shipping options/:/pilihan pengiriman/);
        }
        assert.equal(d.querySelector('#order-dialog').open,false);
      }
    }finally{dom.window.close();}
  }
});

test('specification inquiries retain the chosen colour and pattern without inventing an order quantity',()=>{
  for(const [page,selector,expected] of [['mesh.html','[data-detail-product="mesh-white"]','MK Mesh Putih'],['jempol.html','[data-detail-variant="pattern"]','Motif 03']]){
    const {dom,d}=setup(page);
    try{
      d.querySelector(selector).click();
      if(page==='jempol.html'){d.querySelector('[data-detail-pattern="03"]').click();d.querySelector('[data-detail-size="L"]').click();}
      let message=new URL(d.querySelector('#detail-specs-contact').href).searchParams.get('text');
      assert.ok(message.includes(expected));assert.match(message,/bahan, ukuran, stok, minimum pesanan/);
      assert.doesNotMatch(message,/Jumlah:|Subtotal|1 lusin/);
      if(page==='jempol.html')assert.match(message,/L \(40 cm\)/);
      d.querySelector('[data-lang="en"]').click();
      message=new URL(d.querySelector('#detail-specs-contact').href).searchParams.get('text');
      assert.match(message,/materials, sizes, stock, minimum order/);
      assert.match(message,page==='jempol.html'?/Pattern 03/:/MK Mesh White/);
      assert.match(d.querySelector('.product-confirmation').textContent,/not a confirmed minimum order/);
    }finally{dom.window.close();}
  }
});

test('responsive image candidates exist, are real WebP and include lightweight thumbnails',()=>{
  for(const [source,entry] of Object.entries(imageManifest)){
    assert.ok(existsSync(new URL('../dist/'+source,import.meta.url)));
    for(const variant of entry.variants){
      const bytes=readFileSync(new URL('../dist/'+variant.src,import.meta.url));
      assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
      assert.equal(bytes.length,variant.bytes);
    }
  }
  const hero=imageManifest['assets/hero.webp'],kids=imageManifest['assets/kids.webp'];
  assert.ok(hero.variants.at(-1).bytes<hero.originalBytes*.25);
  assert.ok(kids.variants[0].bytes<30000);
  const dom=new JSDOM(read('index.html'));
  try{
    const thumb=dom.window.document.querySelector('[data-family-card="kids"] img');
    assert.match(thumb.sizes,/116px/);assert.match(thumb.srcset,/160w/);assert.equal(thumb.getAttribute('loading'),'lazy');
    const heroImage=dom.window.document.querySelector('.hero-art img');
    assert.ok(heroImage.srcset);assert.equal(heroImage.getAttribute('fetchpriority'),'high');
  }finally{dom.window.close();}
});

test('price-list photos stay thumbnail-sized instead of enlarging low-resolution candidates',()=>{
  const dom=new JSDOM(read('pricelist.html'));
  const d=dom.window.document;
  try{
    for(const link of d.querySelectorAll('link[rel="stylesheet"]')){
      const style=d.createElement('style');
      style.textContent=read(link.getAttribute('href').split('?')[0]);
      d.head.append(style);
    }
    const photos=[...d.querySelectorAll('.table-product img')];
    assert.equal(photos.length,2);
    for(const img of photos){
      assert.equal(img.width,52,'HTML must reserve a thumbnail even before styles load');
      assert.equal(img.height,52);
      assert.equal(img.sizes,'52px');
      assert.match(img.srcset,/160w/);
      const style=dom.window.getComputedStyle(img);
      assert.equal(style.width,'52px');
      assert.equal(style.height,'52px');
      assert.equal(style.flexShrink,'0');
      assert.equal(style.objectFit,'contain');
    }
    assert.equal(dom.window.getComputedStyle(d.querySelector('.table-product')).whiteSpace,'normal');
  }finally{dom.window.close();}
});

test('changing photos also changes responsive candidates for every MK colour and Jempol pattern',()=>{
  for(const family of catalog.families.slice(0,3)){
    const {dom,d}=setup(family.file);
    try{
      for(const product of catalog.familyProducts(family.id)){
        d.querySelector(`[data-detail-product="${product.id}"]`).click();
        const candidates=d.querySelector('#detail-photo').srcset;
        for(const variant of imageManifest[product.image].variants)assert.ok(candidates.includes(variant.src));
      }
    }finally{dom.window.close();}
  }
  const {dom,d}=setup('jempol.html');
  try{
    d.querySelector('[data-detail-variant="pattern"]').click();
    for(const pattern of core.splitPatterns){
      d.querySelector(`[data-detail-pattern="${pattern.id}"]`).click();
      for(const variant of imageManifest[pattern.image].variants)assert.ok(d.querySelector('#detail-photo').srcset.includes(variant.src));
    }
    d.querySelector('[data-detail-variant="sole-white"]').click();
    assert.ok(d.querySelector('#detail-photo').srcset.includes(imageManifest[core.splitPhotos['sole-white']].variants[0].src));
  }finally{dom.window.close();}
});

test('all public pages are indexable with unique metadata and stable production canonicals in both languages',()=>{
  const titles=new Set(), descriptions=new Set();
  for(const page of pages){
    const {dom,d}=setup(page,'id','&product=mesh-white');
    try{
      const canonical='https://feelsoftmanufacturing.com/'+(page==='index.html'?'':page);
      assert.equal(d.querySelectorAll('link[rel="canonical"]').length,1);
      assert.equal(d.querySelector('link[rel="canonical"]').href,canonical);
      assert.doesNotMatch(d.querySelector('meta[name="robots"]').content,/noindex|nofollow/);
      const originalTitle=d.title, originalDescription=d.querySelector('meta[name="description"]').content;
      assert.ok(originalTitle.includes('Feelsoft'));
      assert.ok(originalDescription.length>80);
      titles.add(originalTitle); descriptions.add(originalDescription);
      assert.equal(d.querySelector('meta[property="og:url"]').content,canonical);
      assert.ok(d.querySelector('meta[property="og:image"]').content.startsWith('https://feelsoftmanufacturing.com/'));
      const schema=JSON.parse(d.querySelector('#feelsoft-structured-data').textContent);
      assert.equal(schema['@graph'][0].url,canonical);
      assert.equal(d.querySelectorAll('#feelsoft-structured-data').length,1);
      d.querySelector('[data-lang="en"]').click();
      assert.notEqual(d.title,originalTitle);
      assert.notEqual(d.querySelector('meta[name="description"]').content,originalDescription);
      assert.equal(d.querySelector('link[rel="canonical"]').href,canonical);
      assert.equal(d.querySelector('meta[property="og:title"]').content,d.title);
      d.querySelector('[data-lang="id"]').click();
      assert.equal(d.title,originalTitle);
      assert.equal(d.querySelector('meta[name="description"]').content,originalDescription);
    }finally{dom.window.close();}
  }
  assert.equal(titles.size,pages.length);assert.equal(descriptions.size,pages.length);
  const internal=new JSDOM(read('references.html'));
  assert.match(internal.window.document.querySelector('meta[name="robots"]').content,/noindex/);
  internal.window.close();
});

test('robots advertises a valid sitemap containing exactly the public canonical pages',()=>{
  const robots=read('robots.txt');
  assert.match(robots,/User-agent: \*/);assert.doesNotMatch(robots,/Disallow:\s*\//);
  assert.match(robots,/Sitemap: https:\/\/feelsoftmanufacturing\.com\/sitemap\.xml/);
  const sitemap=new JSDOM(read('sitemap.xml'),{contentType:'application/xml'});
  const urls=[...sitemap.window.document.querySelectorAll('loc')].map(el=>el.textContent);
  assert.deepEqual(urls.sort(),pages.map(page=>'https://feelsoftmanufacturing.com/'+(page==='index.html'?'':page)).sort());
  assert.equal(new Set(urls).size,pages.length);
  sitemap.window.close();
});

test('information pages expose useful static content, bilingual copy, working navigation and WhatsApp contact',()=>{
  for(const page of informationFiles){
    const {dom,d}=setup(page);
    try{
      assert.ok(d.querySelector('main').textContent.trim().split(/\s+/).length>100,page);
      const original=d.querySelector('h1').textContent;
      assert.ok(d.querySelectorAll('main h2').length>=1);
      assert.ok(d.querySelectorAll('main [data-copy-en]').length>8);
      for(const item of informationFiles) assert.ok(d.querySelector(`a[href*="${item}"]`),page+' missing '+item);
      for(const a of d.querySelectorAll('a.button[href^="https://wa.me/"]'))assert.ok(a.classList.contains('button-whatsapp'));
      d.querySelector('[data-lang="en"]').click();
      assert.notEqual(d.querySelector('h1').textContent,original);
      for(const el of d.querySelectorAll('[data-copy-en]')){
        const expected=d.createElement('div');expected.innerHTML=el.dataset.copyEn;
        assert.equal(el.textContent,expected.textContent,page+' translation');
      }
      for(const a of d.querySelectorAll('a[data-local-link]')) assert.equal(new URL(a.href).searchParams.get('lang'),'en');
      for(const p of d.querySelectorAll('main [data-price]'))assert.match(p.textContent,/USD|quote/i);
      d.querySelector('[data-lang="id"]').click();assert.equal(d.querySelector('h1').textContent,original);
    }finally{dom.window.close();}
  }
  const {dom,d}=setup();try{
    assert.equal(d.querySelector('meta[name="google-site-verification"]').content,'qRsp14r90urJatPhZTWNDOE3LNBJKcpY3YcvNiwiMwI');
    assert.equal(d.querySelectorAll('meta[name="google-site-verification"]').length,1);
    assert.ok(d.querySelector('.desktop-nav a[href*="about.html"]'));
    assert.equal(d.querySelectorAll('footer a[href*="references.html"]').length,0);
  }finally{dom.window.close();}
});

test('all supplied prices and lengths stay exact, with every transaction in dozens',()=>{
  assert.equal(core.algoProducts.length,14);assert.equal(core.priceRows().filter(row=>row.priceIdr!==null).length,30);
  for(const [id,name,amount] of mkPrices){assert.equal(core.products.find(p=>p.id===id).name.id,name);assert.equal(core.unitPrice(id),amount);assert.equal(core.estimate(id,12),amount*12);}
  for(const [variant,size,amount] of skmPrices){assert.equal(core.unitPrice('split',variant,size),amount);assert.equal(core.estimate('split',12,variant,size),amount*12);}
  assert.equal(core.estimate('kids',12),312000);assert.deepEqual(core.sizes.map(s=>s.length),['26–28 cm','34–36 cm','40 cm']);
  for(const qty of ['',0,-1,1.5,'NaN',Infinity,100001]) assert.throws(()=>core.parseQuantity(qty));
  assert.throws(()=>core.estimate('split',1));assert.throws(()=>core.estimate('split',1,'plain','XL'));assert.throws(()=>core.unitPrice('missing'));
});

test('homepage has one card per family and no detailed SKU lists, tables or calculator',()=>{
  const {dom,d}=setup();try{
    assert.equal(d.querySelectorAll('.family-grid [data-family-card]').length,3);
    for(const family of catalog.families){const links=d.querySelectorAll(`main [data-family-card="${family.id}"]`);assert.equal(links.length,1);const a=links[0].matches('a')?links[0]:links[0].querySelector('a');assert.equal(new URL(a.href).pathname,'/'+family.file);}
    assert.equal(d.querySelectorAll('main table, main .algo-options, main [data-detail-product], main #estimate-qty').length,0);
    assert.equal(d.querySelectorAll('main [data-product-name]').length,0);
    assert.ok(d.querySelector('main a[href*="pricelist.html"]'));
    d.querySelector('[data-lang="en"]').click();
    assert.match(d.querySelector('[data-family-card="casual"] a').href,/lang=en/);
    assert.match(d.querySelector('[data-price="casual-mix-brown"]').textContent,/USD/);
  }finally{dom.window.close();}
});

test('all pages have complete translations, unique IDs and valid local assets and navigation',()=>{
  for(const page of pages){const dom=new JSDOM(read(page));const d=dom.window.document;
    const ids=[...d.querySelectorAll('[id]')].map(el=>el.id);assert.equal(new Set(ids).size,ids.length,page);
    assert.equal(d.querySelectorAll('h1').length,1,page+' h1');
    for(const attr of ['data-i18n','data-alt','data-label','data-placeholder'])for(const el of d.querySelectorAll(`[${attr}]`))assert.ok(en[el.getAttribute(attr)],page+' missing '+el.getAttribute(attr));
    for(const el of d.querySelectorAll('[src],link[href],a[href]')){
      const ref=el.getAttribute('src')||el.getAttribute('href');if(/^(https?:|data:)/.test(ref)||ref==='#')continue;
      const url=new URL(ref,'https://feelsoft.example/'+page);const file=url.pathname.slice(1);
      assert.ok(existsSync(new URL('../dist/'+file,import.meta.url)),page+' '+ref);
      if(url.hash&&file.endsWith('.html')){const target=file===page?d:new JSDOM(read(file)).window.document;assert.ok(target.getElementById(url.hash.slice(1)),page+' '+ref);}
    }
    dom.window.close();
  }
});

test('each MK page exposes only its own colours and updates the exact price for every choice',()=>{
  for(const family of catalog.families.slice(0,3)){
    const {dom,d}=setup(family.file);try{
      const expected=mkPrices.filter(([id])=>id.startsWith(family.id+'-'));
      assert.equal(d.querySelectorAll('[data-detail-product]').length,expected.length);
      for(const [id,name,amount] of expected){d.querySelector(`[data-detail-product="${id}"]`).click();assert.equal(d.querySelector('#detail-selected').textContent,name);assert.equal(d.querySelector('#detail-price').textContent,core.money(amount));assert.equal(d.querySelector('#detail-total').textContent,core.money(amount));assert.equal(d.querySelectorAll('[data-detail-product][aria-pressed="true"]').length,1);}
      assert.equal(d.querySelectorAll('[data-detail-size]').length,0);
    }finally{dom.window.close();}
  }
});

test('Casual, Mesh and Mini photos follow all fourteen colours, language changes and restored product links',()=>{
  const photos={
    casual:[['casual-mix-brown','mk-casual-mix-cokelat.jpg'],['casual-mix','mk-casual-mix.jpg'],['casual-black','mk-casual-hitam.jpg'],['casual-navy','mk-casual-navy.jpg'],['casual-dark-grey','mk-casual-abu-tua.jpg'],['casual-light-grey','mk-casual-abu-muda.jpg']],
    mesh:[['mesh-navy','mk-mesh-navy.jpg'],['mesh-black','mk-mesh-hitam.jpg'],['mesh-light-grey','mk-mesh-abu-muda.jpg'],['mesh-white','mk-mesh-putih.jpg']],
    mini:[['mini-white','mk-mini-putih.jpg'],['mini-black','mk-mini-hitam.jpg'],['mini-navy','mk-mini-navy.jpg'],['mini-light-grey','mk-mini-abu-muda.jpg']]
  };
  const home=setup();try{
    for(const [family,filename] of [['casual','mk-casual-hitam.jpg'],['mesh','mk-mesh-navy.jpg'],['mini','mk-mini-hitam.jpg']]){
      const card=home.d.querySelector(`[data-family-card="${family}"]`);
      assert.equal(card.querySelector('img').getAttribute('src'),'assets/'+filename);
      assert.equal(card.querySelector('.family-image-note'),null);
    }
  }finally{home.dom.window.close();}
  for(const [family,choices] of Object.entries(photos)){
    const {dom,d,event}=setup(family+'.html');try{
      event('#detail-quantity','3');
      for(const [id,filename] of choices){
        d.querySelector(`[data-detail-product="${id}"]`).click();
        const product=core.products.find(p=>p.id===id);
        assert.equal(d.querySelector('#detail-photo').getAttribute('src'),'assets/'+filename);
        assert.ok(d.querySelector('#detail-photo').alt.includes(product.name.id));
        assert.equal(d.querySelector('#detail-total').textContent,core.money(product.priceIdr*3));
        d.querySelector('[data-lang="en"]').click();
        assert.equal(d.querySelector('#detail-photo').getAttribute('src'),'assets/'+filename);
        assert.ok(d.querySelector('#detail-photo').alt.includes(product.name.en));
        assert.equal(d.querySelector('#detail-total').textContent,core.money(product.priceIdr*3,'en'));
        assert.equal(new URL(dom.window.location.href).searchParams.get('product'),id);
        d.querySelector('#detail-order').click();assert.equal(d.querySelector('#order-product').value,id);
        d.querySelector('.close-dialog').click();d.querySelector('[data-lang="id"]').click();
      }
    }finally{dom.window.close();}
    const [id,filename]=choices.at(-1);
    const restored=setup(family+'.html','en','&product='+id);try{
      assert.equal(restored.d.querySelector('#detail-photo').getAttribute('src'),'assets/'+filename);
    }finally{restored.dom.window.close();}
  }
});

test('selected colour, quantity, USD price and original SKU survive the WhatsApp flow',()=>{
  const {dom,d,opened,event}=setup('mesh.html');try{
    d.querySelector('[data-detail-product="mesh-white"]').click();event('#detail-quantity','12');
    assert.match(d.querySelector('#detail-total').textContent,/318\.000/);
    d.querySelector('[data-lang="en"]').click();assert.equal(d.querySelector('#detail-quantity').value,'12');assert.match(d.querySelector('#detail-selected').textContent,/MK Mesh White/);assert.match(d.querySelector('#detail-total').textContent,/17\.40/);assert.equal(d.querySelector('#detail-exchange').hidden,false);
    d.querySelector('#detail-order').click();assert.equal(d.querySelector('#order-product').value,'mesh-white');assert.equal(d.querySelector('#order-quantity').value,'12');assert.equal(d.querySelector('#order-variants').hidden,true);
    event('#order-destination','Singapore');d.querySelector('#order-form').dispatchEvent(new dom.window.Event('submit',{bubbles:true,cancelable:true}));
    const url=new URL(opened[0][0]);assert.equal(url.pathname,'/6282170002960');const message=url.searchParams.get('text');assert.match(message,/Catalogue name \(ID\): MK Mesh Putih/);assert.match(message,/Quantity: 12 dozen/);assert.match(message,/USD\s17\.40/);assert.doesNotMatch(message,/Size \/ length:/);
  }finally{dom.window.close();}
});

test('split-toe detail page offers all styles and lengths with correct totals and WhatsApp selection',()=>{
  const {dom,d,opened,event}=setup('jempol.html');try{
    assert.equal(d.querySelectorAll('[data-detail-variant]').length,5);assert.equal(d.querySelectorAll('[data-detail-size]').length,3);
    for(const [variant,size,amount] of skmPrices){d.querySelector(`[data-detail-variant="${variant}"]`).click();d.querySelector(`[data-detail-size="${size}"]`).click();assert.equal(d.querySelector('#detail-price').textContent,core.money(amount));assert.match(d.querySelector('#spec-size').textContent,new RegExp(size));}
    event('#detail-quantity','5');assert.match(d.querySelector('#detail-total').textContent,/230\.000/);
    d.querySelector('[data-lang="en"]').click();assert.match(d.querySelector('#detail-selected').textContent,/Patterned.*L.*40 cm/);
    d.querySelector('#detail-order').click();assert.equal(d.querySelector('#order-variant').value,'pattern');assert.equal(d.querySelector('#order-size').value,'L');assert.equal(d.querySelector('#order-quantity').value,'5');
    event('#order-destination','Singapore');d.querySelector('#order-form').dispatchEvent(new dom.window.Event('submit',{bubbles:true,cancelable:true}));const message=new URL(opened[0][0]).searchParams.get('text');assert.match(message,/Variant: Patterned/);assert.match(message,/Size \/ length: L \/ 40 cm/);assert.match(message,/USD\s12\.58/);
  }finally{dom.window.close();}
});

test('confirmed split-toe colours remain distinct through language, links, forms and WhatsApp',()=>{
  const {dom,d,opened,event}=setup('jempol.html','id','&variant=sole-white&size=M');try{
    assert.match(d.querySelector('#detail-selected').textContent,/Putih telapak hitam/);
    assert.equal(d.querySelector('#detail-price').textContent,core.money(43000));
    assert.equal(d.querySelector('#detail-pattern-note').hidden,true);
    event('#detail-quantity','4');d.querySelector('[data-lang="en"]').click();
    assert.match(d.querySelector('#detail-selected').textContent,/White with black soles/);
    assert.equal(new URL(dom.window.location.href).searchParams.get('variant'),'sole-white');
    d.querySelector('#detail-order').click();
    assert.equal(d.querySelector('#order-variant').value,'sole-white');
    assert.equal(d.querySelector('#order-variant option:checked').textContent,'White with black soles');
    event('#order-destination','Singapore');d.querySelector('#order-form').dispatchEvent(new dom.window.Event('submit',{bubbles:true,cancelable:true}));
    const message=new URL(opened[0][0]).searchParams.get('text');
    assert.match(message,/Variant: White with black soles/);assert.match(message,/Quantity: 4 dozen/);assert.match(message,/Size \/ length: M \/ 34–36 cm/);
    d.querySelector('.close-dialog').click();
    d.querySelector('[data-lang="id"]').click();d.querySelector('[data-detail-variant="plain-black"]').click();
    assert.match(d.querySelector('#detail-selected').textContent,/Hitam polos/);
    assert.equal(d.querySelector('#detail-price').textContent,core.money(42000));
    d.querySelector('[data-detail-variant="pattern"]').click();assert.equal(d.querySelector('#detail-pattern-note').hidden,false);
    d.querySelector('#detail-order').click();assert.equal(d.querySelector('#order-pattern-note').hidden,false);
    event('#order-variant','sole','change');assert.equal(d.querySelector('#order-pattern-note').hidden,true);
    assert.equal(d.querySelector('#order-variant option:checked').textContent,'Cream telapak hitam');
  }finally{dom.window.close();}
});

test('supplied Jempol photos follow variants and pattern selections reach the WhatsApp draft',()=>{
  const {dom,d,opened,event}=setup('jempol.html');try{
    for(const [variant,image] of Object.entries(core.splitPhotos)){
      d.querySelector(`[data-detail-variant="${variant}"]`).click();
      assert.equal(d.querySelector('#detail-photo').getAttribute('src'),image);
      assert.equal(d.querySelector('#detail-patterns').hidden,true);
      assert.ok(existsSync(new URL('../dist/'+image,import.meta.url)));
    }
    d.querySelector('[data-detail-variant="pattern"]').click();
    assert.equal(d.querySelector('#detail-patterns').hidden,false);
    assert.equal(d.querySelectorAll('[data-detail-pattern]').length,4);
    for(const pattern of core.splitPatterns){
      d.querySelector(`[data-detail-pattern="${pattern.id}"]`).click();
      assert.equal(d.querySelector('#detail-photo').getAttribute('src'),pattern.image);
      assert.equal(d.querySelectorAll('[data-detail-pattern][aria-pressed="true"]').length,1);
      assert.ok(existsSync(new URL('../dist/'+pattern.image,import.meta.url)));
    }
    assert.equal(new URL(dom.window.location.href).searchParams.get('pattern'),'04');
    d.querySelector('[data-lang="en"]').click();
    assert.match(d.querySelector('#detail-photo').alt,/Pattern 04/);
    assert.match(d.querySelector('#detail-selected').textContent,/Pattern 04/);
    d.querySelector('#detail-order').click();assert.equal(d.querySelector('#order-pattern').value,'04');
    event('#order-destination','Singapore');d.querySelector('#order-form').dispatchEvent(new dom.window.Event('submit',{bubbles:true,cancelable:true}));
    assert.match(new URL(opened.at(-1)[0]).searchParams.get('text'),/Pattern choice: Pattern 04/);
    event('#order-variant','plain','change');
    assert.equal(d.querySelector('#order-pattern-field').hidden,true);
    d.querySelector('#order-form').dispatchEvent(new dom.window.Event('submit',{bubbles:true,cancelable:true}));
    assert.doesNotMatch(new URL(opened.at(-1)[0]).searchParams.get('text'),/Pattern choice:/);
  }finally{dom.window.close();}
  const restored=setup('jempol.html','id','&variant=pattern&pattern=03&size=L');try{
    assert.match(restored.d.querySelector('#detail-photo').src,/jempol-motif-03\.jpg$/);
    assert.match(restored.d.querySelector('#detail-selected').textContent,/Motif 03/);
  }finally{restored.dom.window.close();}
});

test('detail links restore valid selections and reject products from another collection',()=>{
  for(const [page,query,pattern] of [['mini.html','&product=mini-white',/26\.500/],['mini.html','&product=casual-black',/26\.000/],['jempol.html','&variant=pattern&size=L',/46\.000/],['jempol.html','&variant=unknown&size=XL',/41\.000/]]){
    const {dom,d}=setup(page,'id',query);try{assert.match(d.querySelector('#detail-price').textContent,pattern);}finally{dom.window.close();}
  }
});

test('invalid detail quantities cannot be ordered and controls restore a valid quantity',()=>{
  const {dom,d,event}=setup('casual.html');try{
    for(const value of ['0','-1','1.5','100001','']){event('#detail-quantity',value);assert.equal(d.querySelector('#detail-order').disabled,true);assert.equal(d.querySelector('#detail-total').textContent,'—');}
    d.querySelector('#detail-plus').click();assert.equal(d.querySelector('#detail-order').disabled,false);assert.match(d.querySelector('#detail-total').textContent,/25\.500/);
    d.querySelector('#detail-order').click();assert.equal(d.querySelector('#order-dialog').open,true);d.querySelector('.close-dialog').click();assert.equal(d.querySelector('#order-dialog').open,false);
    d.querySelector('.menu-toggle').click();assert.equal(d.querySelector('#mobile-nav').hidden,false);d.querySelector('#mobile-nav a').click();assert.equal(d.querySelector('#mobile-nav').hidden,true);
  }finally{dom.window.close();}
});

test('kids detail retains its price without invented colour or size options',()=>{
  const {dom,d,event}=setup('anak.html');try{assert.equal(d.querySelectorAll('[data-detail-product],[data-detail-size]').length,0);event('#detail-quantity','12');assert.match(d.querySelector('#detail-total').textContent,/312\.000/);}finally{dom.window.close();}
});

test('school socks request a quote in both languages without inventing prices or variants',()=>{
  assert.equal(core.unitPrice('school'),null);
  assert.equal(core.estimate('school',12),null);
  assert.throws(()=>core.estimate('school',0));
  for(const language of ['id','en']){
    const {dom,d,event,opened}=setup('sekolah.html',language);try{
      assert.equal(d.querySelectorAll('[data-detail-product],[data-detail-size],[data-detail-variant]').length,0);
      assert.equal(d.querySelector('#detail-price').textContent,core.money(null,language));
      event('#detail-quantity','12');
      assert.equal(d.querySelector('#detail-total').textContent,core.money(null,language));
      assert.equal(d.querySelector('#detail-exchange').hidden,true);
      d.querySelector('#detail-order').click();
      assert.equal(d.querySelector('#order-product').value,'school');
      assert.equal(d.querySelector('#order-quantity').value,'12');
      assert.equal(d.querySelector('#order-total').textContent,core.money(null,language));
      assert.equal(d.querySelector('#order-variants').hidden,true);
      event('#order-destination','Jakarta');
      d.querySelector('#order-form').dispatchEvent(new dom.window.Event('submit',{bubbles:true,cancelable:true}));
      const message=new URL(opened.at(-1)[0]).searchParams.get('text');
      assert.match(message,language==='en'?/Product: School socks/:/Produk: Kaus kaki sekolah/);
      assert.match(message,language==='en'?/Quantity: 12 dozen/:/Jumlah: 12 lusin/);
      assert.ok(message.includes(core.money(null,language)));
      assert.doesNotMatch(message,/USD|Rp|Size \/ length:|Ukuran \/ panjang:|Variant:|Varian:/);
      d.querySelector('.close-dialog').click();
      const otherLanguage=language==='en'?'id':'en';
      d.querySelector(`[data-lang="${otherLanguage}"]`).click();
      assert.equal(d.querySelector('#detail-price').textContent,core.money(null,otherLanguage));
      event('#detail-quantity','0');assert.equal(d.querySelector('#detail-order').disabled,true);
    }finally{dom.window.close();}
  }
});

test('dedicated price list retains all 30 prices plus a school quote, estimator and bilingual exports',async()=>{
  for(const language of ['id','en']){const {dom,d,event}=setup('pricelist.html',language);try{
    assert.equal(d.querySelectorAll('.algo-price-table tbody tr').length,14);assert.equal(d.querySelectorAll('[data-order-variant]').length,15);
    event('#estimate-product','split','change');event('#estimate-variant','pattern','change');event('#estimate-size','L','change');event('#estimate-qty','5');assert.equal(d.querySelector('#estimate-total').textContent,core.money(230000,language));
    event('#estimate-product','school','change');assert.equal(d.querySelector('#estimate-total').textContent,core.money(null,language));assert.equal(d.querySelector('#estimate-variants').hidden,true);
    assert.equal(d.querySelector('[data-price="school"]').textContent,core.money(null,language));
    let blob;dom.window.URL.createObjectURL=value=>{blob=value;return 'blob:test';};dom.window.URL.revokeObjectURL=()=>{};dom.window.HTMLAnchorElement.prototype.click=function(){};
    d.querySelector('#download-prices').click();const text=await new Promise((resolve,reject)=>{const reader=new dom.window.FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsText(blob);});
    assert.equal(text.split('\r\n').filter(line=>line.includes(language==='en'?'"1 dozen"':'"1 lusin"')).length,31);
    const schoolRow=text.split('\r\n').find(line=>line.includes(language==='en'?'"School socks"':'"Kaus kaki sekolah"'));
    assert.ok(schoolRow.includes(core.money(null,language)));assert.doesNotMatch(schoolRow,/"(?:null|0|0\.00)"/);
    assert.equal(text.split('\r\n').filter(line=>/^"MK /.test(line)).length,14);
    if(language==='en')assert.match(text,/Indicative conversion/);else{assert.match(text,/"MK Mesh Putih".*"26500"/);assert.match(text,/"MK Casual Mix Cokelat".*"25500"/);}
  }finally{dom.window.close();}}
});


test('mobile order summary follows the selection, quantity, language and validation before opening the existing form',()=>{
  for(const page of ['mesh.html','jempol.html','sekolah.html']){
    const {dom,d,event}=setup(page);
    try{
      if(page==='mesh.html') d.querySelector('[data-detail-product="mesh-white"]').click();
      if(page==='jempol.html'){
        d.querySelector('[data-detail-variant="pattern"]').click();
        d.querySelector('[data-detail-pattern="03"]').click();
        d.querySelector('[data-detail-size="L"]').click();
      }
      event('#detail-quantity','12');
      const mobile=d.querySelector('#mobile-detail-order');
      assert.equal(d.querySelector('.mobile-order-bar').hidden,false);
      for(const language of ['id','en']){
        d.querySelector('[data-lang="'+language+'"]').click();
        assert.equal(d.querySelector('#mobile-detail-total').textContent,d.querySelector('#detail-total').textContent);
        assert.equal(d.querySelector('#mobile-detail-selection').textContent,d.querySelector('#detail-selected').textContent);
        if(page==='sekolah.html')assert.equal(d.querySelector('#mobile-detail-total').textContent,core.money(null,language));
      }
      event('#detail-quantity','0');
      assert.equal(mobile.disabled,true);mobile.click();assert.equal(d.querySelector('#order-dialog').open,false);
      event('#detail-quantity','12');
      mobile.click();assert.equal(d.querySelector('#order-dialog').open,true);
      assert.equal(d.querySelector('#order-quantity').value,'12');
      assert.equal(d.querySelector('#order-product').value,page==='mesh.html'?'mesh-white':page==='jempol.html'?'split':'school');
      if(page==='jempol.html'){
        assert.equal(d.querySelector('#order-pattern').value,'03');
        assert.equal(d.querySelector('#order-size').value,'L');
      }
      d.querySelector('.close-dialog').click();
      assert.equal(d.querySelector('#order-dialog').open,false);
      assert.equal(d.body.classList.contains('dialog-open'),false);
    }finally{dom.window.close();}
  }
});
