import { products, sizes, splitVariants, splitPhotos, splitPatterns, money, unitPrice, estimate, parseQuantity, inquiryUrl } from './core.js';
import { applyResponsiveImage } from './responsive-images.js';
import { families, familyProducts, colourName } from './catalog.js';
import { getLanguage, openOrder } from './app.js';

const dq = selector => document.querySelector(selector);
const dqa = selector => [...document.querySelectorAll(selector)];
const family = families.find(f => f.id === document.body.dataset.family);
const allowed = familyProducts(family.id);
const params = new URL(location.href).searchParams;
let selectedId = allowed.some(p => p.id === params.get('product')) ? params.get('product') : family.defaultProduct;
let selectedVariant = splitVariants.some(v => v.id === params.get('variant')) ? params.get('variant') : 'plain';
let selectedSize = sizes.some(s => s.id === params.get('size')) ? params.get('size') : 'S';
let selectedPattern = splitPatterns.some(p => p.id === params.get('pattern')) ? params.get('pattern') : splitPatterns[0].id;

function updateDetail() {
  const language = getLanguage();
  const product = products.find(p => p.id === selectedId);
  const variant = splitVariants.find(v => v.id === selectedVariant);
  const size = sizes.find(s => s.id === selectedSize);
  const selectedName = family.id === 'split' ? `${variant.name[language]} · ${size.id} (${size.length})` : product.name[language];
  const pattern = splitPatterns.find(p => p.id === selectedPattern);
  dq('#detail-title').textContent=family.title[language];
  dq('#detail-description').textContent=family.summary[language];
  const price=unitPrice(selectedId,selectedVariant,selectedSize);
  dq('#detail-price').textContent=(language==='en' && price!==null?'≈ ':'')+money(price,language);
  dq('#detail-selected').textContent=selectedName;
  if(family.id==='split') {
    const patterned=selectedVariant==='pattern';
    const photo=dq('#detail-photo');
    const photoPath=patterned?pattern.image:splitPhotos[selectedVariant];
    applyResponsiveImage(photo,photoPath);
    photo.alt=(language==='en'?'Product photo: ':'Foto produk: ')+(patterned?pattern.name[language]:variant.name[language]);
    dq('#detail-patterns').hidden=!patterned;
    for(const button of dqa('[data-detail-pattern]')) {
      const item=splitPatterns.find(p=>p.id===button.dataset.detailPattern);
      button.setAttribute('aria-pressed',String(item.id===selectedPattern));
      button.querySelector('span').textContent=item.name[language];
    }
    if(patterned) dq('#detail-selected').textContent=`${variant.name[language]} · ${pattern.name[language]} · ${size.id} (${size.length})`;
  } else if(product.image && dq('#detail-photo')) {
    const photo=dq('#detail-photo');
    applyResponsiveImage(photo,product.image);
    photo.alt=(language==='en'?'Product photo: ':'Foto produk: ')+product.name[language];
  }
  dq('#spec-collection').textContent=family.title[language];
  if(dq('#spec-choice')) dq('#spec-choice').textContent=family.id==='split'?variant.name[language]:colourName(product,language);
  if(dq('#spec-size')) dq('#spec-size').textContent=`${size.id} · ${size.length}`;
  dq('#detail-specs-contact').href=inquiryUrl({lang:language,topic:'specifications',productId:selectedId,variantId:selectedVariant,size:selectedSize,patternId:selectedVariant==='pattern'?selectedPattern:''});
  dq('#detail-exchange').hidden=language!=='en' || price===null;
  if(dq('#detail-pattern-note')) dq('#detail-pattern-note').hidden=selectedVariant!=='pattern';
  for(const button of dqa('[data-detail-product]')) {
    button.setAttribute('aria-pressed',String(button.dataset.detailProduct===selectedId));
    button.querySelector('[data-colour-name]').textContent=colourName(products.find(p=>p.id===button.dataset.detailProduct),language);
  }
  for(const button of dqa('[data-detail-variant]')) button.setAttribute('aria-pressed',String(button.dataset.detailVariant===selectedVariant));
  for(const button of dqa('[data-detail-size]')) button.setAttribute('aria-pressed',String(button.dataset.detailSize===selectedSize));
  try {
    const qty=parseQuantity(dq('#detail-quantity').value);
    dq('#detail-total').textContent=money(estimate(selectedId,qty,selectedVariant,selectedSize),language);
    dq('#detail-error').textContent='';dq('#detail-quantity').setAttribute('aria-invalid','false');
    dq('#detail-order').disabled=false;dq('#detail-minus').disabled=qty===1;dq('#detail-plus').disabled=qty===100000;
  } catch {
    dq('#detail-total').textContent='—';dq('#detail-order').disabled=true;
    dq('#detail-quantity').setAttribute('aria-invalid','true');
    dq('#detail-error').textContent=language==='en'?'Enter a whole number between 1 and 100,000 dozen.':'Masukkan jumlah bulat antara 1–100.000 lusin.';
    dq('#detail-minus').disabled=false;dq('#detail-plus').disabled=false;
  }
  const mobileOrder=dq('#mobile-detail-order');
  if(mobileOrder) {
    mobileOrder.disabled=dq('#detail-order').disabled;
    dq('#mobile-detail-total').textContent=dq('#detail-total').textContent;
    const selection=dq('#mobile-detail-selection');
    selection.textContent=dq('#detail-selected').textContent;
    selection.title=selection.textContent;
    dq('.mobile-order-bar').hidden=false;
  }
  const url=new URL(location.href);
  if(family.id==='split'){url.searchParams.set('variant',selectedVariant);url.searchParams.set('size',selectedSize);url.searchParams.delete('product');if(selectedVariant==='pattern')url.searchParams.set('pattern',selectedPattern);else url.searchParams.delete('pattern');}
  else{url.searchParams.set('product',selectedId);url.searchParams.delete('variant');url.searchParams.delete('size');}
  history.replaceState(null,'',url);
}
for(const button of dqa('[data-detail-product]')) button.addEventListener('click',()=>{selectedId=button.dataset.detailProduct;updateDetail();});
for(const button of dqa('[data-detail-variant]')) button.addEventListener('click',()=>{selectedVariant=button.dataset.detailVariant;updateDetail();});
for(const button of dqa('[data-detail-size]')) button.addEventListener('click',()=>{selectedSize=button.dataset.detailSize;updateDetail();});
for(const button of dqa('[data-detail-pattern]')) button.addEventListener('click',()=>{selectedPattern=button.dataset.detailPattern;updateDetail();});
dq('#detail-quantity').addEventListener('input',updateDetail);
for(const [selector,delta] of [['#detail-minus',-1],['#detail-plus',1]]) dq(selector).addEventListener('click',()=>{
  const current=Number(dq('#detail-quantity').value);
  dq('#detail-quantity').value=Math.max(1,Math.min(100000,(Number.isFinite(current)?Math.round(current):1)+delta));updateDetail();
});
dq('#detail-order').addEventListener('click',()=>{
  try{openOrder(selectedId,parseQuantity(dq('#detail-quantity').value),selectedVariant,selectedSize,selectedVariant==='pattern'?selectedPattern:'');}catch{updateDetail();}
});
dq('#mobile-detail-order')?.addEventListener('click',()=>{
  if(!dq('#detail-order').disabled) dq('#detail-order').click();
});
document.addEventListener('feelsoft:language',updateDetail);
window.addEventListener('pageshow',updateDetail);
updateDetail();
