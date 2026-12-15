const clamp = (value, min=0, max=1) => Math.min(max, Math.max(min, value));

export function initMotion({win=window, doc=document, loadSmoother=()=>import('./vendor/lenis.js')}={}) {
  if(doc.body.dataset.page!=='home') return null;
  const body=doc.body, root=doc.documentElement;
  const hero=doc.querySelector('.hero'), art=doc.querySelector('.hero-art'), story=doc.querySelector('.motion-story');
  const deck=doc.querySelector('.story-deck'), closing=doc.querySelector('.closing');
  const runway=doc.querySelector('.collection-runway'), pin=doc.querySelector('.collection-pin');
  const viewport=doc.querySelector('.collection-window'), track=doc.querySelector('.family-grid');
  const cards=[...track.children], nav=[...doc.querySelectorAll('[data-rail-step]')];
  const toggle=doc.querySelector('[data-motion-toggle]');
  const reduced=win.matchMedia('(prefers-reduced-motion: reduce)');
  const fine=win.matchMedia('(hover: hover) and (pointer: fine)');
  const listeners=[];
  let paused=false, enabled=false, destroyed=false, frame=0, measureFrame=0, smoother=null, loading=false;
  let observer=null, resizeObserver=null, dialogObserver=null, words=[];
  let geometry={start:0,travel:0,height:0,offsets:[],pinned:false,heroTop:0,heroHeight:1,storyTop:0,storyHeight:1};
  try{paused=win.localStorage.getItem('feelsoft-motion')==='off';}catch{}
  const listen=(target,type,fn,options)=>{target.addEventListener(type,fn,options);listeners.push(()=>target.removeEventListener(type,fn,options));};
  const lang=()=>root.lang==='en'?'en':'id';
  const top=element=>element.getBoundingClientRect().top+win.scrollY;

  function splitWords(element, headline=false) {
    if(!element) return [];
    // Translations replace the content; rebuild only after removing our own wrappers.
    for(const old of [...element.querySelectorAll('.motion-word')]) old.replaceWith(doc.createTextNode(old.textContent));
    element.normalize();
    const walker=doc.createTreeWalker(element,win.NodeFilter.SHOW_TEXT);const nodes=[];
    while(walker.nextNode()) nodes.push(walker.currentNode);
    let index=0;
    for(const node of nodes){
      const fragment=doc.createDocumentFragment();
      for(const token of node.textContent.split(/(\s+)/)){
        if(!token)continue;
        if(/^\s+$/.test(token)){fragment.append(doc.createTextNode(token));continue;}
        const word=doc.createElement('span');word.className='motion-word';word.style.setProperty('--word-index',index++);
        if(headline){const inner=doc.createElement('span');inner.textContent=token;word.append(inner);}else word.textContent=token;
        fragment.append(word);
      }
      node.replaceWith(fragment);
    }
    return [...element.querySelectorAll('.motion-word')];
  }
  function labelToggle(){
    const en=lang()==='en';
    toggle.disabled=reduced.matches;
    toggle.setAttribute('aria-pressed',String(!enabled));
    toggle.setAttribute('aria-label',reduced.matches?(en?'Reduced motion follows your device setting':'Gerak dikurangi sesuai pengaturan perangkat'):(enabled?(en?'Reduce animation':'Kurangi animasi'):(en?'Enable animation':'Aktifkan animasi')));
    toggle.querySelector('.motion-toggle-label').textContent=reduced.matches?(en?'Reduced motion':'Gerak dikurangi'):(enabled?(en?'Motion on':'Animasi aktif'):(en?'Motion off':'Animasi nonaktif'));
    toggle.querySelector('.motion-toggle-icon').textContent=enabled?'Ⅱ':'○';
  }
  function jump(y, immediate=false){
    if(smoother) smoother.scrollTo(y,{immediate,duration:0.95});
    else win.scrollTo({top:Math.max(0,y),behavior:immediate||!enabled?'instant':'smooth'});
  }
  async function configureSmoother(){
    const wanted=enabled&&fine.matches&&win.innerWidth>=1024;
    if(!wanted){smoother?.destroy();smoother=null;return;}
    if(smoother||loading)return;
    loading=true;
    try{
      const {default:Lenis}=await loadSmoother();
      if(destroyed||!enabled||!fine.matches||win.innerWidth<1024)return;
      smoother=new Lenis({autoRaf:true,lerp:0.1,smoothWheel:true,syncTouch:false,anchors:false,respectReducedMotion:true,prevent:node=>Boolean(node.closest?.('dialog,[data-lenis-prevent],.collection-jump'))});
      smoother.on('scroll',schedulePaint);
      if(body.classList.contains('dialog-open'))smoother.stop();
    }catch{ /* Native scrolling keeps every scene and link usable. */ }
    finally{loading=false;}
  }
  function measure(){
    if(destroyed)return;
    const old=geometry, oldY=win.scrollY, oldHeight=runway.getBoundingClientRect().height;
    const pinned=enabled&&fine.matches&&win.innerWidth>=1024&&win.innerHeight>=680;
    body.classList.toggle('rail-enabled',pinned);
    body.classList.toggle('rail-swipe',enabled&&!pinned);
    if(pinned||!enabled)viewport.scrollLeft=0;
    const stickyTop=112;
    const offsets=cards.map(card=>card.offsetLeft-cards[0].offsetLeft);
    const travel=pinned?Math.max(0,track.scrollWidth-viewport.clientWidth):0;
    const height=pin.getBoundingClientRect().height||Math.min(740,win.innerHeight-144);
    if(pinned)runway.style.height=`${Math.ceil(height+travel)}px`;else runway.style.removeProperty('height');
    geometry={pinned,start:top(runway)-stickyTop,travel,height,offsets,heroTop:top(hero),heroHeight:hero.offsetHeight||win.innerHeight,storyTop:top(story),storyHeight:story.offsetHeight||win.innerHeight,deckTop:top(deck),deckHeight:deck.offsetHeight||500,closingTop:top(closing),closingHeight:closing.offsetHeight||600};
    if(old.pinned&&!pinned){
      track.style.removeProperty('transform');
      if(oldY>=old.start&&oldY<=old.start+old.travel+old.height){
        const index=activeIndex(clamp(oldY-old.start,0,old.travel),old.offsets);
        jump(top(cards[index])-stickyTop,true);
      }else if(oldY>old.start+old.travel+old.height)jump(oldY-oldHeight+runway.getBoundingClientRect().height,true);
    }else if(pinned&&old.pinned&&old.travel&&Math.abs(old.travel-travel)>1&&oldY>=old.start&&oldY<=old.start+old.travel){
      jump(geometry.start+clamp((oldY-old.start)/old.travel)*travel,true);
    }
    configureSmoother();smoother?.resize();paint();
  }
  function scheduleMeasure(){if(!measureFrame&&!destroyed)measureFrame=win.requestAnimationFrame(()=>{measureFrame=0;measure();});}
  function activeIndex(x,offsets=geometry.offsets){
    let index=0,distance=Infinity;
    offsets.forEach((offset,i)=>{const delta=Math.abs(offset-x);if(delta<distance){distance=delta;index=i;}});
    return index;
  }
  function paint(){
    frame=0;if(destroyed||!enabled)return;
    const y=win.scrollY, vh=win.innerHeight;
    root.style.setProperty('--scroll-progress',clamp(y/Math.max(1,root.scrollHeight-vh)));
    hero.style.setProperty('--hero-progress',clamp((y-geometry.heroTop)/(geometry.heroHeight+vh*.25)));
    const storyProgress=clamp((y+vh*.78-geometry.storyTop)/(geometry.storyHeight+vh*.25));
    story.style.setProperty('--story-progress',storyProgress);
    story.style.setProperty('--story-open',clamp((y+vh*.95-geometry.storyTop)/(vh*.55)));
    const readingProgress=clamp((y+vh*.8-geometry.storyTop)/(vh*.65));
    words.forEach((word,i)=>word.style.setProperty('--word-progress',clamp(readingProgress*(words.length+1)-i*.8)));
    deck.style.setProperty('--deck-open',clamp((y+vh*.88-geometry.deckTop)/Math.max(1,Math.min(vh*.6,geometry.deckHeight*.9))));
    closing.style.setProperty('--closing-progress',clamp((y+vh*.8-geometry.closingTop)/(Math.min(vh,geometry.closingHeight)*.75)));
    const x=geometry.pinned?clamp(y-geometry.start,0,geometry.travel):viewport.scrollLeft;
    if(geometry.pinned)track.style.transform=`translate3d(${-x}px,0,0)`;
    const index=activeIndex(x);
    nav.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    pin.style.setProperty('--rail-progress',geometry.pinned?clamp(x/Math.max(1,geometry.travel)):clamp(x/Math.max(1,viewport.scrollWidth-viewport.clientWidth)));
    cards.forEach((card,i)=>{
      const relative=((geometry.offsets[i]||0)-x)/Math.max(1,viewport.clientWidth);
      card.style.setProperty('--card-focus',clamp(1-Math.abs(relative)));
      card.style.setProperty('--card-travel',clamp(relative,-1,1));
    });
    doc.querySelector('.shipping-art')?.style.setProperty('--globe-turn',`${clamp((y+vh-top(doc.querySelector('.shipping')))/(vh+400))*35-12}deg`);
  }
  function schedulePaint(){if(!frame&&!destroyed&&enabled)frame=win.requestAnimationFrame(paint);}
  function goToCard(index,{immediate=false,bringIntoView=false}={}){
    if(!cards[index])return;
    if(geometry.pinned){jump(geometry.start+Math.min(geometry.offsets[index],geometry.travel),immediate);}
    else if(body.classList.contains('rail-swipe')){
      viewport.scrollTo({left:geometry.offsets[index],behavior:immediate?'instant':'smooth'});
      if(bringIntoView)jump(top(runway)-112,immediate);
    }else jump(top(cards[index])-112,immediate);
    schedulePaint();
  }
  function reveal(){
    observer?.disconnect();observer=null;
    const elements=[...doc.querySelectorAll('.benefit-strip>div,.secondary-family-card,.about-copy,.steps article,.faq-list details,.closing')];
    if(!enabled||!win.IntersectionObserver){elements.forEach(el=>el.classList.add('is-revealed'));return;}
    observer=new win.IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-revealed');observer.unobserve(entry.target);}}),{threshold:0.08,rootMargin:'0px 0px 60px 0px'});
    elements.forEach((el,i)=>{el.dataset.reveal='';el.style.setProperty('--reveal-delay',`${i%3*65}ms`);observer.observe(el);});
  }
  function configure(){
    enabled=!paused&&!reduced.matches;
    body.classList.toggle('motion-enabled',enabled);
    if(!enabled){smoother?.destroy();smoother=null;art.style.removeProperty('--tilt-x');art.style.removeProperty('--tilt-y');}
    labelToggle();reveal();measure();
  }
  function onLanguage(){
    doc.querySelectorAll('.hero h1>[data-i18n]').forEach(el=>splitWords(el,true));
    words=splitWords(doc.querySelector('.story-title'));labelToggle();scheduleMeasure();
  }
  function onClick(event){
    const anchor=event.target.closest('a[href]');
    if(!anchor||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const url=new URL(anchor.href,win.location.href);
    if(url.origin!==win.location.origin||url.pathname!==win.location.pathname||url.search!==win.location.search||!url.hash)return;
    const target=doc.getElementById(decodeURIComponent(url.hash.slice(1)));if(!target)return;
    const index=cards.indexOf(target);
    if(index>=0){event.preventDefault();goToCard(index,{bringIntoView:true});win.history.pushState(null,'',url);}
    else if(smoother){
      event.preventDefault();smoother.scrollTo(target,{offset:-112});win.history.pushState(null,'',url);
      if(anchor.classList.contains('skip-link')){
        const temporary=!target.hasAttribute('tabindex');
        if(temporary)target.setAttribute('tabindex','-1');
        target.focus({preventScroll:true});
        if(temporary)target.addEventListener('blur',()=>target.removeAttribute('tabindex'),{once:true});
      }
    }
  }
  const onHash=()=>{const target=doc.getElementById(win.location.hash.slice(1));const index=cards.indexOf(target);if(index>=0)goToCard(index,{immediate:true,bringIntoView:true});};
  listen(win,'scroll',schedulePaint,{passive:true});listen(viewport,'scroll',schedulePaint,{passive:true});
  listen(win,'resize',scheduleMeasure,{passive:true});listen(doc,'feelsoft:language',onLanguage);listen(doc,'click',onClick);
  listen(win,'hashchange',onHash);listen(win,'pageshow',scheduleMeasure);
  listen(reduced,'change',configure);listen(fine,'change',configure);
  listen(toggle,'click',()=>{paused=!paused;try{win.localStorage.setItem('feelsoft-motion',paused?'off':'on');}catch{}configure();});
  nav.forEach((button,i)=>listen(button,'click',()=>goToCard(i)));
  listen(track,'focusin',event=>{
    const card=event.target.closest('.family-card'),index=cards.indexOf(card);
    if(index>=0&&enabled){const rect=card.getBoundingClientRect(),view=viewport.getBoundingClientRect();if(rect.left<view.left-8||rect.right>view.right+8)goToCard(index,{immediate:true});}
  });
  listen(art,'pointermove',event=>{
    if(!enabled||!fine.matches)return;
    const rect=art.getBoundingClientRect();
    art.style.setProperty('--tilt-x',`${clamp((event.clientY-rect.top)/rect.height-.5,-.5,.5)*-5}deg`);
    art.style.setProperty('--tilt-y',`${clamp((event.clientX-rect.left)/rect.width-.5,-.5,.5)*5}deg`);
  },{passive:true});
  listen(art,'pointerleave',()=>{art.style.setProperty('--tilt-x','0deg');art.style.setProperty('--tilt-y','0deg');});
  if(win.ResizeObserver){resizeObserver=new win.ResizeObserver(scheduleMeasure);resizeObserver.observe(doc.querySelector('main'));}
  if(win.MutationObserver){dialogObserver=new win.MutationObserver(()=>{if(smoother){if(body.classList.contains('dialog-open'))smoother.stop();else smoother.start();}});dialogObserver.observe(body,{attributes:true,attributeFilter:['class']});}
  onLanguage();configure();toggle.hidden=false;
  doc.fonts?.ready.then(()=>{if(!destroyed)scheduleMeasure();});
  if(win.location.hash)win.requestAnimationFrame(onHash);
  return {
    measure,paint,goToCard,
    getState:()=>({enabled,pinned:geometry.pinned,travel:geometry.travel,start:geometry.start}),
    destroy(){destroyed=true;listeners.forEach(remove=>remove());observer?.disconnect();resizeObserver?.disconnect();dialogObserver?.disconnect();smoother?.destroy();win.cancelAnimationFrame(frame);win.cancelAnimationFrame(measureFrame);body.classList.remove('motion-enabled','rail-enabled','rail-swipe');runway.style.removeProperty('height');track.style.removeProperty('transform');toggle.hidden=true;}
  };
}

if(typeof window!=='undefined'&&document.body?.dataset.page==='home') {
  try{initMotion();}catch(error){
    document.body.classList.remove('motion-enabled','rail-enabled','rail-swipe');
    document.querySelector('.collection-runway')?.style.removeProperty('height');
    document.querySelector('.family-grid')?.style.removeProperty('transform');
    console.warn('Feelsoft motion unavailable; standard catalogue retained.',error);
  }
}
