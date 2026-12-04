// Single selected road, character position bound to reversible scroll progress.
const walkReduced=matchMedia('(prefers-reduced-motion: reduce)'),walkTimeline=document.getElementById('timeline');
let walkFrame=0,walkPath=null,walkLength=0,walker=null,walkTimer=null,walkBuilding=false,walkLast=-1;
const walkNS='http://www.w3.org/2000/svg';
function walkElement(name,attrs){const n=document.createElementNS(walkNS,name);for(const[k,v]of Object.entries(attrs))n.setAttribute(k,v);return n;}
function buildWalk(){const route=walkTimeline.querySelector('.single-route');if(!route||walkBuilding||document.getElementById('result').hidden)return;walkBuilding=true;try{
 route.querySelector('.walking-road')?.remove();route.querySelector('.walk-character')?.remove();
 const width=route.clientWidth,height=route.scrollHeight;if(!width||!height)return;const origin=route.getBoundingClientRect();const rows=[...route.querySelectorAll('.timeline-row')];const mobile=innerWidth<=680,cx=width*(mobile?.11:.17),amplitude=width*(mobile?.035:.075),start=25,end=height-45;let d=`M ${cx} ${start}`,prev=start;
 rows.forEach((row,i)=>{const target=row.getBoundingClientRect().top-origin.top+35;d+=` C ${cx+(i%2?amplitude:-amplitude)} ${prev+(target-prev)*.3}, ${cx+(i%2?-amplitude:amplitude)} ${prev+(target-prev)*.8}, ${cx} ${target}`;prev=target;});d+=` C ${cx-amplitude} ${prev+(end-prev)*.4}, ${cx+amplitude} ${prev+(end-prev)*.8}, ${cx} ${end}`;
 const svg=walkElement('svg',{class:'walking-road',viewBox:`0 0 ${width} ${height}`,width,height,'aria-hidden':'true'});for(const cls of ['road-outline','road-surface','road-dashes']){const path=walkElement('path',{d,class:cls});svg.append(path);if(cls==='road-surface')walkPath=path;}route.prepend(svg);walkLength=walkPath.getTotalLength();walker=document.createElement('div');walker.setAttribute('role','img');walker.setAttribute('aria-label','陪你探索这条人生路的背包小人');walker.className='walk-character walk-cycle';route.append(walker);walkLast=-1;scheduleWalk();
 }finally{walkBuilding=false;}}
function updateWalk(){walkFrame=0;const route=walkTimeline.querySelector('.single-route');if(!route||!walkPath||!walker||document.getElementById('result').hidden)return;const rect=route.getBoundingClientRect(),y=innerHeight*.62-rect.top;let distance=0;if(!walkReduced.matches){for(let i=0;i<=walkLength;i+=4){if(walkPath.getPointAtLength(i).y<=y)distance=i;else break;}}
 const p=walkPath.getPointAtLength(distance);walker.style.left=p.x+'px';walker.style.top=p.y+'px';if(walkLast>=0&&Math.abs(distance-walkLast)>1&&!walkReduced.matches){walker.classList.add('moving');clearTimeout(walkTimer);walkTimer=setTimeout(()=>walker?.classList.remove('moving'),180);}walkLast=distance;
}
function scheduleWalk(){if(!walkFrame)walkFrame=requestAnimationFrame(updateWalk);}
new MutationObserver(()=>requestAnimationFrame(buildWalk)).observe(walkTimeline,{childList:true});new ResizeObserver(()=>buildWalk()).observe(walkTimeline);new MutationObserver(()=>{if(!document.getElementById('result').hidden)requestAnimationFrame(buildWalk);}).observe(document.getElementById('result'),{attributes:true,attributeFilter:['hidden']});window.addEventListener('scroll',scheduleWalk,{passive:true});window.addEventListener('resize',buildWalk);walkReduced.addEventListener('change',()=>{walker?.classList.remove('moving');scheduleWalk();});
// Hero: questions emerge from the same walking character, with an explicit pause.
const hero=document.querySelector('.hero'),heroCopy=document.createElement('div');heroCopy.className='hero-copy';while(hero.firstChild)heroCopy.append(hero.firstChild);hero.append(heroCopy);
const thoughtScene=document.createElement('div');thoughtScene.className='thought-scene';thoughtScene.setAttribute('aria-label','脑海里的人生问题');
const thoughtPrompts=[['先就业，还是提升学历？','先就业','提升学历'],['去哪个城市工作？','去大城市工作','回老家发展'],['选成长，还是选稳定？','选择成长机会','选择稳定生活'],['我的另一种可能呢？','继续现在的方向','探索新的方向']];
thoughtScene.innerHTML=`<span class="thought-orbit" aria-hidden="true"></span><div class="hero-avatar walk-cycle" role="img" aria-label="正在行走的背包小人"></div>${thoughtPrompts.map((q,i)=>`<button class="thought-bubble thought-${i}" type="button" data-thought="${i}">${q[0]}</button>`).join('')}<span class="thought-ground" aria-hidden="true"></span><button type="button" class="thought-pause" aria-pressed="false">暂停漂浮</button>`;hero.append(thoughtScene);
thoughtScene.querySelectorAll('[data-thought]').forEach(button=>button.onclick=()=>{const q=thoughtPrompts[Number(button.dataset.thought)];document.getElementById('question').value=q[0];document.getElementById('optionA').value=q[1];document.getElementById('optionB').value=q[2];saveDraft();prepare();});
const pauseThoughts=thoughtScene.querySelector('.thought-pause');pauseThoughts.onclick=()=>{const paused=thoughtScene.classList.toggle('paused');pauseThoughts.setAttribute('aria-pressed',String(paused));pauseThoughts.textContent=paused?'继续漂浮':'暂停漂浮';};
// Choice landscape: an original generated image with gentle depth, not a video.
const choiceHome=document.getElementById('home'),choiceBackdrop=document.createElement('div');
choiceBackdrop.className='choice-backdrop';choiceBackdrop.setAttribute('aria-hidden','true');
choiceBackdrop.innerHTML='<div class="choice-depth"><img src="/assets/choice-landscape-v1.png" alt="" decoding="async" width="1536" height="1024"></div>';
choiceHome.prepend(choiceBackdrop);
let choicePointerFrame=0,choicePointerX=0,choicePointerY=0;
function resetChoiceDepth(){choicePointerX=0;choicePointerY=0;choiceBackdrop.style.setProperty('--depth-x','0px');choiceBackdrop.style.setProperty('--depth-y','0px');}
choiceHome.addEventListener('pointermove',event=>{if(event.pointerType!=='mouse'||walkReduced.matches||thoughtScene.classList.contains('paused'))return;const bounds=hero.getBoundingClientRect();choicePointerX=Math.max(-1,Math.min(1,(event.clientX-bounds.left)/bounds.width*2-1))*7;choicePointerY=Math.max(-1,Math.min(1,(event.clientY-bounds.top)/bounds.height*2-1))*5;if(!choicePointerFrame)choicePointerFrame=requestAnimationFrame(()=>{choicePointerFrame=0;choiceBackdrop.style.setProperty('--depth-x',choicePointerX+'px');choiceBackdrop.style.setProperty('--depth-y',choicePointerY+'px');});},{passive:true});
choiceHome.addEventListener('pointerleave',resetChoiceDepth);
pauseThoughts.addEventListener('click',()=>{choiceHome.classList.toggle('visual-paused',thoughtScene.classList.contains('paused'));resetChoiceDepth();pauseThoughts.textContent=thoughtScene.classList.contains('paused')?'继续动画':'暂停动画';});
pauseThoughts.textContent='暂停动画';
new IntersectionObserver(entries=>{choiceHome.classList.toggle('visual-offscreen',!entries[0].isIntersecting);},{threshold:0}).observe(hero);
walkReduced.addEventListener('change',resetChoiceDepth);
