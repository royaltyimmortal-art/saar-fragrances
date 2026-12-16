(() => {
  const panel=document.querySelector('[data-entry-panel="house"]');
  if(!panel)return;
  const art=document.createElement('span');art.className='house-entry-art';art.setAttribute('aria-hidden','true');panel.prepend(art);
  const audio=new Audio(new URL('house-ambience.m4a',document.currentScript.src).href);
  audio.loop=true;audio.preload='metadata';audio.volume=0;
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  let hovering=false,frame=0,unlocked=false;
  function fade(target){
    cancelAnimationFrame(frame);
    const from=audio.volume,start=performance.now();
    function tick(now){
      const p=Math.min(1,(now-start)/450);
      audio.volume=Math.max(0,Math.min(1,from+(target-from)*p));
      if(p<1)frame=requestAnimationFrame(tick);
      else if(target===0&&!hovering)audio.pause();
    }
    frame=requestAnimationFrame(tick);
  }
  function play(){
    if(!hovering||!fine.matches||document.hidden)return;
    audio.play().then(()=>{unlocked=true;if(hovering)fade(.32);else audio.pause()}).catch(()=>{});
  }
  function stop(){hovering=false;fade(0)}
  panel.addEventListener('pointerenter',()=>{hovering=true;play()});
  panel.addEventListener('pointerleave',stop);
  panel.addEventListener('focus',()=>{hovering=true;play()});
  panel.addEventListener('blur',stop);
  // Browsers may require a gesture on this page before allowing audible playback.
  const unlock=()=>{if(unlocked)return;audio.volume=0;audio.play().then(()=>{unlocked=true;if(hovering)fade(.32);else audio.pause()}).catch(()=>{})};
  document.addEventListener('pointerdown',unlock,{passive:true});
  document.addEventListener('keydown',unlock);
  addEventListener('pagehide',()=>{stop();audio.pause()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();audio.pause()}});
})();
