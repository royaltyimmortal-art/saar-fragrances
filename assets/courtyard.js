const scenes=['courtyard','scene2','scene3','scene4','scene5'];
scenes.forEach(name=>{const image=new Image();image.src=`./assets/${name}.webp`});
const questions=[
 ['Which place would you most like to spend a quiet hour?',['A cosy room with soft light','By a pool in the cool air','A terrace with a cup of chai']],
 ['What kind of evening sounds best?',['Watching an old favourite film','Taking a walk after the rain','Talking over tea and spices']],
 ['Which feeling do you want your perfume to leave?',['Warm and comforting','Fresh and calm','Rich and confident']],
 ['Which scent would you reach for first?',['Chocolate and vanilla','Citrus and cool water','Tea, wood and leather']],
 ['When you get dressed for a special day, what matters most?',['Feeling comfortable and close to yourself','Feeling light and refreshed','Feeling composed and memorable']]
];
const products=[{name:'Khwab',text:'Warm chocolate and vanilla, with a soft woody finish.',handle:'khwab'},{name:'Sukoon',text:'A fresh marine feeling with citrus and woods.',handle:'sukoon'},{name:'Iraada',text:'Spiced chai, leather and warm woods.',handle:'iraada'}];
const $=id=>document.getElementById(id);let step=0,scores=[0,0,0],timer;let scene=$('scene');
function show(id){for(const s of ['intro','question','result'])$(s).hidden=s!==id}
function background(i,moving){scene.classList.remove('travel');scene.style.backgroundImage=`url('./assets/${scenes[i]}.webp')`;void scene.offsetWidth;if(moving)scene.classList.add('travel')}
function progress(){ $('progress').replaceChildren(...questions.map((_,i)=>{let s=document.createElement('span');if(i<step)s.className='done';return s}));$('progress').setAttribute('aria-label',`${step} of 5 answered`) }
function travel(){show('none');$('status').textContent='Walking through the house…';const overlay=$('next-scene');overlay.style.backgroundImage=`url('./assets/${scenes[step]}.webp')`;overlay.style.opacity='0';const motion=overlay.animate([{opacity:0,transform:'scale(1.02)'},{opacity:1,transform:'scale(1.07)',offset:.25},{opacity:1,transform:'scale(1.23) translateX(-2%)'}],{duration:6500,easing:'ease-in-out',fill:'forwards'});timer=setTimeout(()=>{background(step,false);scene.style.transform='scale(1.04)';motion.cancel();overlay.style.opacity='0';$('status').textContent='';question()},6500)}
function question(){show('question');$('count').textContent=`QUESTION ${step+1} OF 5`;$('prompt').textContent=questions[step][0];$('answers').replaceChildren();let choices=questions[step][1].map((answer,i)=>({answer,i}));for(let j=choices.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[choices[j],choices[k]]=[choices[k],choices[j]]}choices.forEach(({answer,i})=>{let b=document.createElement('button');b.textContent=answer;b.onclick=()=>{scores[i]++;step++;progress();if(step<5)travel();else finish()};$('answers').append(b)});$('answers').firstChild.focus({preventScroll:true})}
function finish(){let best=Math.max(...scores);let tied=scores.map((v,i)=>v===best?i:-1).filter(i=>i>=0);let i=tied.includes(scores.findLastIndex(v=>v===best))?scores.findLastIndex(v=>v===best):tied[0];let p=products[i];background([2,1,3][i],false);document.body.dataset.scent=p.handle;$('result-name').textContent=p.name;$('result-text').textContent=p.text;$('buy').href=`./collection/index.html?fragrance=${p.handle}`;show('result');$('reset').focus({preventScroll:true})}
function reset(){clearTimeout(timer);delete document.body.dataset.scent;step=0;scores=[0,0,0];background(0,false);$('status').textContent='';progress();show('intro')}
$('start').onclick=travel;$('reset').onclick=reset;reset();
