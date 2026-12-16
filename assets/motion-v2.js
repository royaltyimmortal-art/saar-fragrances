(() => {
  'use strict';
  const root = new URL('../', document.currentScript.src);
  const asset = name => new URL('assets/' + name + '-v2.webp', root).href;
  const scents = [
    {id:'khwab',name:'Khwab',mood:'Chocolate · Vanilla',notes:'Oud, vanilla and chocolate settle into sandalwood and white musk.',color:'#512332'},
    {id:'sukoon',name:'Sukoon',mood:'Fresh · Marine',notes:'Grapefruit and lemon open into sandalwood, amber and mint.',color:'#16494d'},
    {id:'iraada',name:'Iraada',mood:'Chai patti · Woods',notes:'Aromatic spices and herbs meet rose, leather and warm woods.',color:'#65401e'}
  ];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.entry-panel--collection');
  if(hero){
    const img = document.createElement('img'); img.className='saar-entry-still'; img.src=asset('khwab'); img.alt=''; hero.prepend(img);
    const mist=document.createElement('span');mist.className='saar-mist';mist.setAttribute('aria-hidden','true');hero.append(mist);
    hero.addEventListener('pointermove',e=>{if(reduced.matches)return;const b=hero.getBoundingClientRect();hero.style.setProperty('--mx',((e.clientX-b.left)/b.width-.5)*12+'px');hero.style.setProperty('--my',((e.clientY-b.top)/b.height-.5)*8+'px')});
    hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--mx','0px');hero.style.setProperty('--my','0px')});
  }
  const collection=document.querySelector('#collection');
  if(collection){
    const stage=document.createElement('section');stage.className='saar-motion';stage.setAttribute('aria-label','Explore the fragrances');
    stage.innerHTML='<div class="saar-motion__image"><img alt="" /></div><div class="saar-motion__copy"><p class="saar-kicker">THE SAAR COLLECTION</p><h2></h2><p class="saar-mood"></p><div class="saar-select" role="group" aria-label="Choose a fragrance"></div><button class="saar-detail">Explore fragrance ↗</button></div>';
    collection.before(stage);let selected=0;const image=stage.querySelector('img'),buttons=stage.querySelector('.saar-select');
    function select(i){selected=i;const p=scents[i];image.src=asset(p.id);image.alt='SAAR '+p.name+' fragrance bottle';stage.style.setProperty('--tone',p.color);stage.querySelector('h2').textContent=p.name;stage.querySelector('.saar-mood').textContent=p.mood;[...buttons.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));if(!reduced.matches)image.animate([{opacity:.25,transform:'scale(.98) rotateY(-7deg)'},{opacity:1,transform:'scale(1) rotateY(0)'}],{duration:650,easing:'ease-out'})}
    scents.forEach((p,i)=>{let b=document.createElement('button');b.textContent=p.name;b.type='button';b.onclick=()=>select(i);buttons.append(b);new Image().src=asset(p.id)});
    stage.querySelector('.saar-detail').onclick=()=>open(selected);select(0);
    document.addEventListener('click',e=>{const b=e.target.closest('[data-product]');const i=scents.findIndex(p=>p.id===b?.dataset.product);if(i>=0){e.preventDefault();e.stopImmediatePropagation();open(i)}},true);
    const dialog=document.createElement('dialog');
    dialog.className='saar-ritual saar-reveal';
    dialog.setAttribute('aria-label','Fragrance details');
    dialog.innerHTML=`<button class="saar-close" aria-label="Close product view">×</button>
      <div class="saar-reveal__scroll">
        <div class="saar-reveal__visual" data-mode="closed">
          <div class="saar-reveal__scene">
            <img class="saar-reveal__closed" alt="">
            <img class="saar-reveal__base" alt="">
            <img class="saar-reveal__cap" alt="">
          </div>
          <div class="saar-exploded" aria-label="Illustrated bottle components">
            <figure><img data-part="cap" alt=""><figcaption>01 · Crystal cap</figcaption></figure>
            <figure><img data-part="atomizer" alt=""><figcaption>02 · Atomizer</figcaption></figure>
            <figure><img data-part="bottle" alt=""><figcaption>03 · Glass flacon</figcaption></figure>
          </div>
        </div>
        <div class="saar-reveal__controls" role="group" aria-label="Bottle view">
          <button type="button" data-view="closed" aria-pressed="true">Bottle</button>
          <button type="button" data-view="open" aria-pressed="false">Lift cap</button>
          <button type="button" data-view="exploded" aria-pressed="false">Exploded view</button>
        </div>
        <div class="saar-ritual__copy"><p class="saar-kicker">SAAR · 50 ML</p>
          <h2></h2><p class="saar-notes"></p><p>₹2,499</p>
          <button class="saar-add">Add to bag</button><p class="saar-feedback" role="status"></p>
        </div>
      </div>`;
    document.body.append(dialog);
    const visual=dialog.querySelector('.saar-reveal__visual');
    const controls=[...dialog.querySelectorAll('[data-view]')];
    const sceneAsset=(id,part)=>new URL('assets/'+id+'-'+part+'.webp',root).href;
    let view='closed';
    function setView(mode){
      view=mode;
      visual.dataset.mode=mode;
      controls.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===mode)));
      if(mode==='open'){
        controls[1].textContent='Replay cap lift';
      } else controls[1].textContent='Lift cap';
    }
    controls.forEach(b=>b.addEventListener('click',()=>{
      const mode=b.dataset.view;
      if(mode==='open' && view==='open'){
        visual.classList.remove('saar-replay');
        void visual.offsetWidth;
        visual.classList.add('saar-replay');
      } else {
        visual.classList.remove('saar-replay');
        setView(mode);
      }
    }));
    dialog.querySelector('.saar-close').onclick=()=>dialog.close();
    function open(i){
      selected=i; const p=scents[i];
      dialog.querySelector('h2').textContent=p.name;
      dialog.querySelector('.saar-notes').textContent=p.notes;
      dialog.querySelector('.saar-reveal__closed').src=asset(p.id);
      dialog.querySelector('.saar-reveal__closed').alt='SAAR '+p.name+' bottle';
      dialog.querySelector('.saar-reveal__base').src=sceneAsset(p.id,'reveal-base');
      dialog.querySelector('.saar-reveal__cap').src=sceneAsset(p.id,'reveal-cap');
      dialog.querySelectorAll('[data-part]').forEach(img=>{img.src=sceneAsset(p.id,'part-'+img.dataset.part)});
      dialog.querySelector('.saar-feedback').textContent='';
      visual.classList.remove('saar-replay');setView('closed');
      dialog.querySelector('.saar-reveal__scroll').scrollTop=0;
      dialog.showModal();
    }
    dialog.querySelector('.saar-add').onclick=()=>{let p=scents[selected];const add=document.querySelector('[data-add="'+p.id+'"]');if(add){dialog.close();add.click();document.querySelector('[data-cart-open]')?.click()}else{dialog.querySelector('.saar-feedback').textContent='Shopping is available in the collection.'}};
  }
})();
