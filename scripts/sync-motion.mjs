import { readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { families } from '../dist/catalog.js';
const dist = new URL('../dist/', import.meta.url);
const copy = (tag, id, en, attrs='') => `<${tag} data-copy-en="${en.replaceAll('&','&amp;').replaceAll('"','&quot;')}" ${attrs}>${id}</${tag}>`;

export function syncMotion() {
  mkdirSync(new URL('vendor/',dist),{recursive:true});
  for(const [source,target] of [['dist/lenis.mjs','lenis.js'],['dist/lenis.css','lenis.css'],['LICENSE','lenis.LICENSE.txt']]) {
    copyFileSync(new URL('../node_modules/lenis/'+source,import.meta.url),new URL('vendor/'+target,dist));
  }
  for(const file of readdirSync(dist).filter(f=>f.endsWith('.html')&&f!=='references.html')) {
    const dom=new JSDOM(readFileSync(new URL(file,dist),'utf8'));const doc=dom.window.document;
    doc.querySelectorAll('[data-motion-asset],.motion-progress,.motion-toggle').forEach(el=>el.remove());
    doc.body.classList.remove('motion-home');
    if(!doc.body.className)doc.body.removeAttribute('class');
    if(file==='index.html') {
      doc.body.classList.add('motion-home');
      for(const href of ['vendor/lenis.css','motion.css']){const css=doc.createElement('link');css.rel='stylesheet';css.href=href;css.dataset.motionAsset='';doc.head.append(css);}
      const script=doc.createElement('script');script.type='module';script.src='motion.js';script.dataset.motionAsset='';doc.body.append(script);
      const hero=doc.querySelector('.hero');
      const art=hero.querySelector('.hero-art');
      hero.querySelector('.hero-stage')?.replaceWith(art);
      const stage=doc.createElement('div');stage.className='hero-stage';
      art.before(stage);stage.append(art);
      stage.insertAdjacentHTML('afterbegin','<div class="hero-orbit" aria-hidden="true"></div><span class="hero-backdrop" aria-hidden="true">SOFT.</span>');
      stage.insertAdjacentHTML('beforeend',`<div class="hero-stamp" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M16 2v28M2 16h28M6 6l20 20M6 26L26 6"/></svg>${copy('span','Sangat<br><strong>lembut.</strong>','Exceptionally<br><strong>soft.</strong>')}</div>`);
      hero.querySelector('.hero-scroll-cue')?.remove();
      hero.querySelector('.hero-copy').insertAdjacentHTML('beforeend',`<p class="hero-scroll-cue"><span class="scroll-track" aria-hidden="true"><i></i></span>${copy('span','Scroll untuk jelajahi','Scroll to explore')}</p>`);
      doc.querySelector('.motion-story')?.remove();
      const story=doc.createElement('section');story.className='motion-story';story.setAttribute('aria-labelledby','story-title');
      story.innerHTML=`<div class="section-shell story-inner">${copy('p','PILIHAN UNTUK SETIAP LANGKAH','CHOICES FOR EVERY STEP','class="eyebrow"')}${copy('h2','Tiga karakter.<br>Satu Feelsoft.','Three characters.<br>One Feelsoft.','id="story-title" class="story-title"')}<div class="story-footer">${copy('p','Casual bergambar. Mesh polos. Mini lebih pendek.<br>Pilih gaya untuk koleksi Anda.','Casual with designs. Plain Mesh. Shorter Mini.<br>Choose a style for your collection.','class="story-description"')}<div class="story-tags" aria-hidden="true"><span>CASUAL</span><span>MESH</span><span>MINI</span></div></div></div><div class="story-tape" aria-hidden="true"><span>FEELSOFT &nbsp;✳&nbsp; FEELSOFT &nbsp;✳&nbsp; FEELSOFT</span></div>`;
      const title=story.querySelector('.story-title');
      const composition=doc.createElement('div');composition.className='story-composition';title.before(composition);composition.append(title);
      const descriptors=[['Bergambar','With designs'],['Polos','Plain'],['Lebih pendek','Shorter cut']];
      composition.insertAdjacentHTML('beforeend',`<div class="story-deck">${families.slice(0,3).map((family,index)=>`<a class="story-product" data-story-card="${family.id}" href="#collection-${family.id}"><span class="story-product-surface"><img src="${family.image}" alt="${family.title.id}" loading="lazy"><span class="story-product-caption"><strong>${family.title.id}</strong>${copy('span',...descriptors[index])}</span></span></a>`).join('')}</div>`);
      doc.querySelector('#collection').before(story);
      const grid=doc.querySelector('.family-grid');
      for(const card of grid.children)card.querySelector('.family-art').dataset.collectionName=card.dataset.familyCard.toUpperCase();
      if(!grid.closest('.collection-runway')) {
        const runway=doc.createElement('div');runway.className='collection-runway';
        runway.innerHTML=`<div class="collection-pin"><div class="rail-toolbar">${copy('p','Koleksi MK','The MK collection','class="rail-label"')}<nav class="rail-nav" aria-label="Koleksi MK / MK collection"><button type="button" data-rail-step="0" aria-pressed="true">Casual</button><button type="button" data-rail-step="1" aria-pressed="false">Mesh</button><button type="button" data-rail-step="2" aria-pressed="false">Mini</button></nav></div><div class="collection-window" data-lenis-prevent></div><div class="rail-progress" aria-hidden="true"><span></span></div></div>`;
        grid.before(runway);runway.querySelector('.collection-window').append(grid);
        // The pinned viewport must pass vertical wheel events through to the page.
        runway.querySelector('.collection-window').removeAttribute('data-lenis-prevent');
      }
      const progress=doc.createElement('div');progress.className='motion-progress';progress.setAttribute('aria-hidden','true');progress.innerHTML='<span></span>';doc.body.append(progress);
      const toggle=doc.createElement('button');toggle.type='button';toggle.className='motion-toggle';toggle.hidden=true;toggle.dataset.motionToggle='';toggle.innerHTML='<span aria-hidden="true" class="motion-toggle-icon">Ⅱ</span><span class="motion-toggle-label">Animasi aktif</span>';doc.body.append(toggle);
      doc.querySelector('.closing-wordmark')?.remove();
      doc.querySelector('.closing').insertAdjacentHTML('beforeend','<div class="closing-wordmark" aria-hidden="true">FEELSOFT</div>');
    }
    writeFileSync(new URL(file,dist),dom.serialize());dom.window.close();
  }
}
