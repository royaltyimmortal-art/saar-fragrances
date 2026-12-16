(() => {
  const journey=document.querySelector('.bottle-journey');
  const stage=document.querySelector('.journey-sticky');
  if(!journey || !stage)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const count=stage.querySelector('.journey-count');
  let pending=false,visible=true;
  function update(){
    pending=false;
    const rect=journey.getBoundingClientRect();
    const distance=Math.max(1,journey.offsetHeight-stage.offsetHeight);
    const p=reduced.matches?1:Math.max(0,Math.min(1,-rect.top/distance));
    stage.style.setProperty('--p',p.toFixed(4));
    count.textContent=p<.34?'01 / 03':p<.7?'02 / 03':'03 / 03';
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  reduced.addEventListener?.('change',schedule);
  schedule();
})();
