import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { initMotion } from '../dist/motion.js';
import * as core from '../dist/core.js';
import * as catalog from '../dist/catalog.js';
import { en, messages } from '../dist/content.js';
import { applyResponsiveImage } from '../dist/responsive-images.js';

const read=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
function fixture({width=1440,height=900,reduced=false,fine=true,paused=false,app=false,loadSmoother}={}){
  const dom=new JSDOM(read('index.html'),{url:'https://feelsoft.example/',runScripts:'outside-only'});
  const win=dom.window,doc=win.document,frames=new Map();let nextFrame=0,loads=0;
  Object.defineProperties(win,{innerWidth:{value:width,writable:true},innerHeight:{value:height,writable:true},scrollY:{value:0,writable:true}});
  Object.defineProperty(doc.documentElement,'scrollHeight',{get:()=>8500});
  win.requestAnimationFrame=fn=>{frames.set(++nextFrame,fn);return nextFrame;};
  win.cancelAnimationFrame=id=>frames.delete(id);
  const flush=()=>{let count=0;while(frames.size){assert.ok(count++<12,'animation scheduler should settle');const batch=[...frames.values()];frames.clear();batch.forEach(fn=>fn());}};
  const media={};
  win.matchMedia=query=>{
    if(!media[query]){const m=new win.EventTarget();m.matches=query.includes('reduced')?reduced:fine;media[query]=m;}
    return media[query];
  };
  const setReduced=value=>{const m=media['(prefers-reduced-motion: reduce)'];m.matches=value;m.dispatchEvent(new win.Event('change'));flush();};
  const scrolls=[];
  win.scrollTo=options=>{scrolls.push(options);win.scrollY=options.top;win.dispatchEvent(new win.Event('scroll'));};
  if(paused)win.localStorage.setItem('feelsoft-motion','off');
  const box=(top,left,w,h)=>({top,left,right:left+w,bottom:top+h,width:w,height:h,x:left,y:top});
  const rect=(selector,y,h,w=width-80)=>{const el=doc.querySelector(selector);el.getBoundingClientRect=()=>box(y-win.scrollY,40,w,h);Object.defineProperty(el,'offsetHeight',{get:()=>h});return el;};
  rect('.hero',140,700);rect('.hero-art',200,540,540);rect('.motion-story',1000,700);rect('.shipping',6200,500);
  rect('.story-deck',1300,500);rect('.closing',7200,700);
  const runway=doc.querySelector('.collection-runway'),pin=doc.querySelector('.collection-pin'),viewport=doc.querySelector('.collection-window'),track=doc.querySelector('.family-grid');
  const cards=[...track.children];
  const cardWidth=()=>win.innerWidth>=1024?1000:win.innerWidth-74;
  const gap=()=>win.innerWidth>=1024?28:18;
  const viewWidth=()=>win.innerWidth>=1024?1280:win.innerWidth-32;
  runway.getBoundingClientRect=()=>box(2100-win.scrollY,40,viewWidth(),parseFloat(runway.style.height)||650);
  pin.getBoundingClientRect=()=>box(2100-win.scrollY,40,viewWidth(),600);
  viewport.getBoundingClientRect=()=>box(2100-win.scrollY,40,viewWidth(),540);
  Object.defineProperty(viewport,'clientWidth',{get:viewWidth});
  Object.defineProperty(track,'scrollWidth',{get:()=>3*cardWidth()+2*gap()});
  Object.defineProperty(viewport,'scrollWidth',{get:()=>track.scrollWidth});
  viewport.scrollTo=({left})=>{viewport.scrollLeft=Math.min(left,track.scrollWidth-viewport.clientWidth);viewport.dispatchEvent(new win.Event('scroll'));};
  cards.forEach((card,i)=>{
    Object.defineProperty(card,'offsetLeft',{get:()=>i*(cardWidth()+gap())});
    card.getBoundingClientRect=()=>{
      const x=doc.body.classList.contains('rail-enabled')?Math.min(Math.max(0,win.scrollY-1988),track.scrollWidth-viewport.clientWidth):viewport.scrollLeft;
      return box(2100-win.scrollY,40+card.offsetLeft-x,cardWidth(),540);
    };
  });
  if(app){
    Object.assign(win,core,catalog,{en,messages,applyResponsiveImage});
    win.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
    win.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new win.Event('close'));};
    win.eval(read('app.js').replace(/^import .*;\r?\n/gm,'').replace(/^export /gm,''));
  }
  const motion=initMotion({win,doc,loadSmoother:()=>{loads++;return loadSmoother?loadSmoother():Promise.reject(new Error('Test native fallback'));}});
  flush();
  return {dom,win,doc,media,motion,viewport,track,cards,runway,scrolls,flush,setReduced,loads:()=>loads,close:()=>{motion.destroy();dom.window.close();}};
}

test('desktop scroll advances the existing MK cards, progress and direct category navigation',()=>{
  const f=fixture();
  try{
    const {motion,win,doc,track,flush}=f;
    assert.deepEqual(motion.getState(),{enabled:true,pinned:true,travel:1776,start:1988});
    assert.equal(f.runway.style.height,'2376px');
    win.scrollTo({top:3016});flush();
    assert.equal(track.style.transform,'translate3d(-1028px,0,0)');
    assert.equal(doc.querySelector('[data-rail-step="1"]').getAttribute('aria-pressed'),'true');
    doc.querySelector('[data-rail-step="2"]').click();flush();
    assert.equal(win.scrollY,3764);assert.equal(track.style.transform,'translate3d(-1776px,0,0)');
    assert.equal(doc.querySelector('[data-rail-step="2"]').getAttribute('aria-pressed'),'true');
    doc.querySelector('.collection-jump a[href="#collection-casual"]').click();flush();
    assert.equal(win.scrollY,1988);assert.equal(win.location.hash,'#collection-casual');
    assert.equal(f.cards.length,3);assert.equal(doc.querySelectorAll('[data-family-card]').length,6);
  }finally{f.close();}
});

test('keyboard focus brings an offscreen collection into view',()=>{
  const f=fixture();
  try{
    f.cards[2].querySelector('a').focus();f.flush();
    assert.equal(f.win.scrollY,3764);assert.equal(f.scrolls.at(-1).behavior,'instant');
    assert.equal(f.doc.activeElement,f.cards[2].querySelector('a'));
  }finally{f.close();}
});

test('the product fan, section opening and closing wordmark follow scroll in both directions',()=>{
  const f=fixture();
  try{
    const deck=f.doc.querySelector('.story-deck'),story=f.doc.querySelector('.motion-story'),closing=f.doc.querySelector('.closing');
    assert.equal(deck.style.getPropertyValue('--deck-open'),'0');
    f.win.scrollTo({top:800});f.flush();
    const halfway=Number(deck.style.getPropertyValue('--deck-open'));
    assert.ok(halfway>0&&halfway<1);
    f.win.scrollTo({top:1200});f.flush();
    assert.equal(deck.style.getPropertyValue('--deck-open'),'1');
    assert.equal(story.style.getPropertyValue('--story-open'),'1');
    f.win.scrollTo({top:7200});f.flush();
    assert.equal(closing.style.getPropertyValue('--closing-progress'),'1');
    f.win.scrollTo({top:0});f.flush();
    assert.equal(deck.style.getPropertyValue('--deck-open'),'0');
    assert.equal(closing.style.getPropertyValue('--closing-progress'),'0');
    f.doc.querySelector('[data-motion-toggle]').click();f.flush();
    f.win.scrollTo({top:1200});f.flush();
    assert.equal(deck.style.getPropertyValue('--deck-open'),'0','paused animations do not keep processing scroll');
    assert.equal(f.doc.body.classList.contains('motion-enabled'),false);
  }finally{f.close();}
});

test('the photographic fan uses real catalogue photos and its links navigate to the matching MK collection',()=>{
  const f=fixture({app:true});
  try{
    for(const [index,family] of catalog.families.slice(0,3).entries()){
      const link=f.doc.querySelector(`[data-story-card="${family.id}"]`);
      assert.equal(link.querySelector('img').getAttribute('src'),family.image);
      assert.match(link.querySelector('img').sizes,/290px/);
      assert.equal(link.querySelector('img').loading||link.querySelector('img').getAttribute('loading'),'lazy');
      link.click();f.flush();
      assert.equal(f.win.scrollY,1988+Math.min(f.cards[index].offsetLeft,1776));
      assert.equal(f.doc.querySelector(`[data-rail-step="${index}"]`).getAttribute('aria-pressed'),'true');
    }
    f.doc.querySelector('[data-lang="en"]').click();f.flush();
    assert.match(f.doc.querySelector('[data-story-card="casual"]').textContent,/With designs/);
    assert.match(f.doc.querySelector('[data-story-card="mini"]').textContent,/Shorter cut/);
    assert.equal(f.doc.querySelectorAll('.hero-stage').length,1);
    assert.equal(f.doc.querySelectorAll('.hero-art').length,1);
    assert.match(f.doc.querySelector('.hero-art img').getAttribute('src'),/^assets\/hero\.webp/);
    assert.equal(f.doc.querySelector('.closing-wordmark').getAttribute('aria-hidden'),'true');
  }finally{f.close();}
});

test('touch layout swipes locally and direct navigation never creates a pinned runway',()=>{
  const f=fixture({width:390,height:844,fine:false});
  try{
    assert.equal(f.motion.getState().pinned,false);assert.equal(f.loads(),0);
    assert.ok(f.doc.body.classList.contains('rail-swipe'));assert.equal(f.runway.style.height,'');
    f.doc.querySelector('[data-rail-step="1"]').click();f.flush();
    assert.equal(f.viewport.scrollLeft,334);assert.equal(f.win.scrollY,0);
    assert.equal(f.doc.querySelector('[data-rail-step="1"]').getAttribute('aria-pressed'),'true');
    f.doc.querySelector('.collection-jump a[href="#collection-mini"]').click();f.flush();
    assert.equal(f.viewport.scrollLeft,626);assert.equal(f.win.scrollY,1988);
    assert.equal(f.doc.querySelector('[data-rail-step="2"]').getAttribute('aria-pressed'),'true');
  }finally{f.close();}
});

test('system reduced motion and the persistent pause control restore the standard grid',()=>{
  for(const opts of [{reduced:true},{paused:true}]){
    const f=fixture(opts);
    try{
      assert.equal(f.motion.getState().enabled,false);assert.equal(f.motion.getState().pinned,false);
      assert.equal(f.loads(),0);assert.equal(f.runway.style.height,'');
      assert.equal(f.doc.querySelector('[data-motion-toggle]').disabled,!!opts.reduced);
      assert.equal(f.doc.querySelectorAll('[data-family-card] a[href],a[data-family-card][href]').length,6);
    }finally{f.close();}
  }
  const f=fixture();
  try{
    f.win.scrollTo({top:3016});f.flush();
    f.doc.querySelector('[data-motion-toggle]').click();f.flush();
    assert.equal(f.motion.getState().enabled,false);assert.equal(f.track.style.transform,'');
    assert.equal(f.runway.style.height,'');assert.equal(f.win.localStorage.getItem('feelsoft-motion'),'off');
    f.doc.querySelector('[data-motion-toggle]').click();f.flush();assert.equal(f.motion.getState().pinned,true);
    f.setReduced(true);assert.equal(f.motion.getState().enabled,false);assert.equal(f.runway.style.height,'');
  }finally{f.close();}
});

test('language changes preserve copy, prices, photo links and rebuild the word animation once',()=>{
  const f=fixture({app:true});
  try{
    for(const language of ['en','id','en']){
      f.doc.querySelector(`[data-lang="${language}"]`).click();f.flush();
      const title=f.doc.querySelector('.story-title');
      assert.equal(title.textContent,language==='en'?'Three characters.One Feelsoft.':'Tiga karakter.Satu Feelsoft.');
      assert.equal(title.querySelectorAll('.motion-word .motion-word').length,0);
      assert.match(f.doc.querySelector('.hero h1').textContent,language==='en'?/Comfort for every step/:/Nyaman setiap langkah/);
      assert.equal(f.doc.querySelector('.motion-toggle-label').textContent,language==='en'?'Motion on':'Animasi aktif');
      assert.equal(f.doc.querySelectorAll('.family-card img[srcset]').length,3);
      assert.match(f.cards[0].querySelector('a').href,/casual\.html/);
      assert.match(f.cards[0].querySelector('.family-start-price').textContent,language==='en'?/USD|\$/:/25\.500/);
    }
  }finally{f.close();}
});

test('smoother failure leaves native scrolling functional; cleanup and resize remove scroll transforms',async()=>{
  const f=fixture();
  try{
    await Promise.resolve();await Promise.resolve();
    assert.equal(f.loads(),1);
    f.motion.goToCard(1);f.flush();assert.equal(f.win.scrollY,3016);
    f.win.innerWidth=800;f.win.dispatchEvent(new f.win.Event('resize'));f.flush();
    assert.equal(f.motion.getState().pinned,false);assert.equal(f.runway.style.height,'');assert.equal(f.track.style.transform,'');
    f.motion.destroy();
    assert.equal(f.doc.querySelector('[data-motion-toggle]').hidden,true);
    assert.equal(f.doc.body.classList.contains('rail-swipe'),false);
  }finally{f.close();}
});

test('local smooth scrolling respects dialogs and preserves skip-link keyboard focus',async()=>{
  const calls=[];
  class Smooth {
    constructor(options){calls.push(['construct',options]);}
    on(){}resize(){}destroy(){calls.push(['destroy']);}stop(){calls.push(['stop']);}start(){calls.push(['start']);}
    scrollTo(target,options){calls.push(['scrollTo',target,options]);}
  }
  const f=fixture({loadSmoother:()=>Promise.resolve({default:Smooth})});
  try{
    await Promise.resolve();await Promise.resolve();
    assert.equal(calls[0][1].syncTouch,false);
    f.doc.body.classList.add('dialog-open');await Promise.resolve();assert.equal(calls.at(-1)[0],'stop');
    f.doc.body.classList.remove('dialog-open');await Promise.resolve();assert.equal(calls.at(-1)[0],'start');
    f.doc.querySelector('.skip-link').click();
    assert.equal(f.doc.activeElement,f.doc.querySelector('main'));assert.equal(calls.at(-1)[0],'scrollTo');
    f.setReduced(true);assert.equal(calls.at(-1)[0],'destroy');
  }finally{f.close();}
});

test('motion is homepage-only and generated documents keep a single accessible collection',()=>{
  for(const file of readdirSync(new URL('../dist/',import.meta.url)).filter(name=>name.endsWith('.html')&&name!=='references.html')){
    const dom=new JSDOM(read(file));const doc=dom.window.document;
    try{
      if(file==='index.html'){
        assert.equal(doc.querySelectorAll('.collection-runway').length,1);
        assert.equal(doc.querySelectorAll('.motion-story').length,1);
        assert.equal(doc.querySelectorAll('script[src="motion.js"]').length,1);
        assert.equal(doc.querySelector('[data-motion-toggle]').hidden,true);
        assert.equal(doc.querySelectorAll('.family-grid').length,1);
        assert.equal(doc.querySelectorAll('.hero-stage').length,1);
        assert.equal(doc.querySelectorAll('.closing-wordmark').length,1);
        assert.equal(doc.querySelectorAll('[data-story-card]').length,3);
      }else{
        assert.equal(doc.querySelectorAll('[data-motion-asset],.motion-story,.motion-toggle,.collection-runway').length,0,file);
        assert.equal(doc.body.classList.contains('motion-home'),false,file);
        assert.equal(initMotion({win:dom.window,doc}),null);
      }
    }finally{dom.window.close();}
  }
});
