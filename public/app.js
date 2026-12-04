const $=id=>document.getElementById(id), KEY='joyce.records.v1',DRAFT='joyce.draft.v1';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=x=>{try{const u=new URL(x);return u.protocol==='https:'&&(u.hostname==='zhihu.com'||u.hostname.endsWith('.zhihu.com'))?u.href:'';}catch{return '';}};
let records=[],current=null,sources=[],selected=new Set(),busy=false,config={};
let generationController=null,loadingTimer=null,loadingFocus=null;
try{const d=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(d))records=d.filter(validRecord);}catch{notify('本地记录暂时无法读取。你仍可探索，并导出当前结果。');}
function notify(t){$('notice').textContent=t;$('notice').hidden=false;}
function show(id){['home','prepare','result','history'].forEach(k=>$(k).hidden=k!==id);$('homeNav').classList.toggle('active',id!=='history');$('historyNav').classList.toggle('active',id==='history');window.scrollTo({top:0,behavior:'instant'});}
function counts(){$('count').textContent=records.length;}
function validVersion(v){return v&&typeof v.id==='string'&&Array.isArray(v.sources)&&Array.isArray(v.paths)&&v.paths.length===2&&v.paths.every(p=>typeof p.name==='string'&&Array.isArray(p.nodes)&&p.nodes.length===3&&p.nodes.every(n=>['time','title','story','gain','cost','assumption','action'].every(k=>typeof n[k]==='string')));}
function validRecord(r){return r&&r.schemaVersion===1&&typeof r.id==='string'&&typeof r.question==='string'&&Array.isArray(r.options)&&r.options.length===2&&r.options.every(x=>typeof x==='string')&&Array.isArray(r.versions)&&r.versions.length>0&&r.versions.length<=30&&r.versions.every(validVersion);}
function persist(){if(!current)return;const i=records.findIndex(r=>r.id===current.id);if(i<0)records.unshift(current);else records[i]=current;try{localStorage.setItem(KEY,JSON.stringify(records));$('saveState').textContent='已保存在当前浏览器';}catch{$('saveState').textContent='未能保存 · 请导出备份';notify('浏览器存储不可用或已满，请导出当前记录。');}counts();}
function saveDraft(){try{localStorage.setItem(DRAFT,JSON.stringify({question:$('question').value,a:$('optionA').value,b:$('optionB').value,background:$('background').value}));}catch{}}
try{const d=JSON.parse(localStorage.getItem(DRAFT)||'null');if(d){$('question').value=d.question||'';$('optionA').value=d.a||'';$('optionB').value=d.b||'';$('background').value=d.background||'';}}catch{}
['question','optionA','optionB','background'].forEach(id=>$(id).addEventListener('input',saveDraft));
const examples=[{q:'毕业了，我该继续升学，还是先进入职场？',a:'继续升学',b:'先就业'},{q:'毕业后，去深圳闯一闯，还是回老家发展？',a:'去深圳工作',b:'回老家发展'},{q:'一份成长更快的创业公司 offer，和一份稳定的大公司 offer，我该怎么选？',a:'加入创业公司',b:'加入大公司'}];
document.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>{const e=examples[Number(b.dataset.example)];$('question').value=e.q;$('optionA').value=e.a;$('optionB').value=e.b;saveDraft();prepare();});
function prepare(){if(!$('question').value.trim())return;$('questionSummary').textContent=$('question').value;show('prepare');}
$('choiceForm').onsubmit=e=>{e.preventDefault();prepare();};$('backHome').onclick=()=>show('home');$('homeNav').onclick=()=>show('home');
async function api(path,data,signal){const response=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:signal?AbortSignal.any([signal,AbortSignal.timeout(100000)]):AbortSignal.timeout(100000)});const result=await response.json();if(!response.ok)throw Error(result.error||'服务暂不可用');return result;}
function renderSources(){$('sources').innerHTML=sources.map((s,i)=>`<label class="source"><input type="checkbox" data-source="${i}" ${selected.has(i)?'checked':''}><strong>${esc(s.title)}</strong><small>${esc(s.author)} · 知乎原帖摘要</small><p>${esc(s.text.slice(0,200))}${s.text.length>200?'…':''}</p>${safeUrl(s.url)?`<a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer">读知乎原帖</a>`:''}<small>请留意作者的阶段、岗位与经济条件是否与你相似。</small></label>`).join('');$('sources').querySelectorAll('[data-source]').forEach(c=>c.onchange=()=>c.checked?selected.add(Number(c.dataset.source)):selected.delete(Number(c.dataset.source)));}
$('useZhihu').onchange=()=>{$('sources').hidden=!$('useZhihu').checked;$('searchBtn').disabled=!$('useZhihu').checked;};
$('searchBtn').onclick=async()=>{const b=$('searchBtn');b.disabled=true;b.textContent='正在寻找…';try{const d=await api('search',{query:$('question').value});sources=d.items.filter(s=>typeof s.title==='string'&&typeof s.text==='string');selected.clear();renderSources();if(!sources.length)notify('暂时没找到合适经历，可以不参考原帖继续。');}catch(e){notify(e.message);}finally{b.disabled=!$('useZhihu').checked;b.textContent='寻找相似经历';}};
function loading(value){busy=value;clearTimeout(loadingTimer);$('loading').hidden=!value;$('generateBtn').disabled=value;$('changeBtn').disabled=value;document.documentElement.classList.toggle('is-generating',value);document.querySelector('main').inert=value;document.querySelector('.sidebar').inert=value;
 if(value){loadingFocus=document.activeElement;$('loadingDetail').textContent='正在生成，请稍候。';$('stopWaiting').textContent='停止等待';$('stopWaiting').focus();loadingTimer=setTimeout(()=>{$('loadingDetail').textContent='仍在等待 AI 返回，输入和已有记录都还在。';},10000);}
 else if(loadingFocus?.getClientRects().length)loadingFocus.focus({preventScroll:true});else{$('resultTitle').tabIndex=-1;$('resultTitle').focus({preventScroll:true});}
}
$('stopWaiting').onclick=()=>{if(generationController){generationController.abort();}else{loading(false);}};
$('loading').addEventListener('keydown',e=>{if(e.key==='Escape'){$('stopWaiting').click();}if(e.key==='Tab'){e.preventDefault();$('stopWaiting').focus();}});
async function generate(change=''){
 if(busy)return;if(change&&current?.versions.length>=30){notify('当前记录已达到 30 个版本，请导出备份后开始新的探索。');return;}
 generationController=new AbortController();loading(true);try{
 const creating=!change,previous=creating?null:current.versions.at(-1);
 const used=creating?($('useZhihu').checked?sources.filter((_,i)=>selected.has(i)):[]):previous.sources;
 const input=creating?{question:$('question').value.trim(),options:[$('optionA').value.trim(),$('optionB').value.trim()],background:$('background').value.trim()}:{question:current.question,options:current.options,background:previous.background||current.background||''};
 const nextBackground=change?[input.background,'新增条件：'+change].filter(Boolean).join('\n'):input.background;
 if(nextBackground.length>2500)throw Error('累计背景过长，请开始新的探索或缩短条件。');
 const result=await api('generate',{...input,background:nextBackground,change,sources:used},generationController.signal);
 const version={id:crypto.randomUUID(),parentId:previous?.id||null,createdAt:new Date().toISOString(),background:nextBackground,change,mode:'live',sources:used,paths:result.paths,understanding:result.understanding,advice:result.advice};
 if(!validVersion(version))throw Error('生成结果不完整，请重试');
 if(creating)current={schemaVersion:1,id:crypto.randomUUID(),question:input.question,options:input.options,background:input.background,createdAt:new Date().toISOString(),versions:[]};
 current.versions.push(version);persist();renderResult();show('result');$('change').value='';
 }catch(e){notify(e.name==='AbortError'?'已停止等待，已有记录未改变。服务端请求可能仍在完成。':e.name==='TimeoutError'?'生成等待超时，请稍后重试。已有记录未被覆盖。':e.message);}finally{generationController=null;loading(false);}
}
$('prepareForm').onsubmit=e=>{e.preventDefault();generate();};$('changeForm').onsubmit=e=>{e.preventDefault();generate($('change').value.trim());};
let activePath=0;
function renderResult(index=current.versions.length-1){const v=current.versions[index];$('resultTitle').textContent=current.question;$('resultMode').textContent=v.mode==='demo'?'平行人生 · 示例体验':'属于你的平行人生';$('versions').innerHTML=current.versions.map((x,i)=>`<option value="${i}">第 ${i+1} 版${x.mode==='demo'?' · 示例':''}${x.change?' · '+esc(x.change.slice(0,16)):''}</option>`).join('');$('versions').value=index;syncVersionPicker();$('changeSummary').textContent=v.change?'本次新增条件：'+v.change:'';
 renderAnalysis(v);
 const node=(n,p)=>`<article class="node" data-path="${esc(p.name)}"><h3>${esc(n.title)}</h3><p>${esc(n.story)}</p><div class="node-action"><strong>眼下可以先做</strong><p>${esc(n.action)}</p></div><details><summary>看看机会、代价与依据</summary><p><strong>你可能得到</strong><br>${esc(n.gain)}</p><p><strong>你需要面对</strong><br>${esc(n.cost)}</p><p><strong>成立的假设</strong><br>${esc(n.assumption)}</p></details>${(Array.isArray(n.sourceIds)?n.sourceIds:[]).map(i=>v.sources[i]).filter(s=>s&&safeUrl(s.url)).map(s=>`<details><summary class="citation">知乎 · ${esc(s.title)}</summary><p>${esc(s.author)} · 摘要转述<br>${esc(s.text.slice(0,300))}</p><a class="citation" href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer">阅读原帖</a></details>`).join('')}</article>`;
 const chosen=v.paths[activePath]||v.paths[0];
 $('timeline').innerHTML=`<div class="fork-scene"><span class="fork-kicker">此刻，你想先走哪条路？</span><div class="fork-roads"><svg class="fork-map" viewBox="0 0 680 200" preserveAspectRatio="none" aria-hidden="true"><path class="fork-track" d="M340 180 C340 120 180 125 145 50 M340 180 C340 120 500 125 535 50"/><path class="fork-center" d="M340 180 C340 120 180 125 145 50 M340 180 C340 120 500 125 535 50"/></svg>${v.paths.map((p,i)=>`<button class="fork-sign" type="button" data-route="${i}" aria-pressed="${i===activePath}"><span class="route-choice-check" aria-hidden="true">✓</span>${esc(p.name)}</button>`).join('')}<span class="fork-you">现在的你</span></div><p class="route-caption" aria-live="polite"><span class="exploring-pulse" aria-hidden="true"><i></i><i></i><i></i></span>正在探索 <strong>${esc(chosen.name)}</strong></p></div><div class="single-route ${activePath===1?'route-right':'route-left'}">`+chosen.nodes.map(n=>`<div class="timeline-row"><div class="time-label">${esc(n.time)}</div>${node(n,chosen)}</div>`).join('')+`</div>`;
 $('timeline').querySelectorAll('[data-route]').forEach(button=>button.onclick=()=>switchRoute(Number(button.dataset.route),index));
 $('changeBtn').textContent='重新看看';$('changeForm').querySelector('p').textContent=index===current.versions.length-1?'加一个新条件，看看生活会怎样转弯。':'新条件将基于最新版本继续，当前正在浏览历史版本。';
}

let routeTransition=null;
function switchRoute(next,index){if(next===activePath)return;routeTransition?.skipTransition();const update=()=>{activePath=next;renderResult(index);if(typeof buildWalk==='function')buildWalk();$('timeline').querySelector(`[data-route="${next}"]`)?.focus({preventScroll:true});};if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches){routeTransition=document.startViewTransition(update);routeTransition.finished.catch(()=>{});}else{update();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('timeline').querySelector('.single-route')?.animate([{opacity:.25,transform:`translateX(${next?18:-18}px)`},{opacity:1,transform:'translateX(0)'}],{duration:360,easing:'cubic-bezier(.2,.7,.2,1)'});}}

function renderAnalysis(v){
 const panel=$('analysisPanel'),u=v.understanding,a=v.advice;
 if(!u||!a){panel.innerHTML='<p class="privacy">这是旧版本或固定示例，尚无逐项背景分析与决策建议。重新生成后可查看。</p>';return;}
 const facts=Array.isArray(u.facts)?u.facts.filter(f=>f&&typeof f.quote==='string'&&typeof f.impact==='string'):[];
 const steps=Array.isArray(a.nextSteps)?a.nextSteps.filter(s=>s&&['when','task','deliverable','decisionRule'].every(k=>typeof s[k]==='string')):[];
 const unknowns=Array.isArray(u.unknowns)?u.unknowns.filter(x=>typeof x==='string'):[];
 const conditions=Array.isArray(a.conditions)?a.conditions.filter(x=>typeof x==='string'):[];
 panel.innerHTML=`
 <details class="fact-analysis">
  <summary>查看已采用的背景与待核实信息</summary>
  <div class="fact-grid">${facts.length?facts.map(f=>`<article class="fact-row"><span class="analysis-label">你提供的信息</span><h4>${esc(f.quote)}</h4><p>${esc(f.impact)}</p></article>`).join(''):'<p>你还没有提供额外背景，当前判断主要基于问题与选项。</p>'}</div>
  ${unknowns.length?`<aside class="unknowns"><strong>仍需要核实</strong><ul>${unknowns.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></aside>`:''}
 </details>
 <section class="decision-advice" aria-label="阶段建议与行动计划">
  <div class="advice-overview">
   <article class="recommendation-card"><span class="analysis-label">给你的阶段建议</span><h3>${esc(a.leaning)}</h3><details class="reason-details" open><summary>为什么给你这个建议</summary><p>${esc(a.reason)}</p></details><span class="advice-footnote">这份建议可以随着新信息改变。</span></article>
   ${conditions.length?`<aside class="conditions-card"><span class="analysis-label">建议的适用边界</span><h4>哪些条件，会改变判断？</h4><details class="condition-details"><summary>展开 ${conditions.length} 条判断边界</summary><ul>${conditions.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details></aside>`:''}
  </div>
  <div class="action-heading"><h3>未来 7 天，先做这几件事</h3><p>一步一件事，做完后再判断。</p></div>
  <div class="action-list">${steps.map((step,i)=>`<article class="action-card"><div class="action-card-top"><span class="action-number" aria-label="行动 ${i+1}">${String(i+1).padStart(2,'0')}</span><span class="action-time">${esc(step.when)}</span></div><p class="action-task">${esc(step.task)}</p><dl><div><dt>做完留下</dt><dd>${esc(step.deliverable)}</dd></div><div><dt class="sr-only">如何判断下一步</dt><dd><details class="decision-rule"><summary>如何判断下一步</summary><p>${esc(step.decisionRule)}</p></details></dd></div></dl></article>`).join('')}</div>
 </section>`;
}

function closeVersionPicker(restoreFocus=false){$('versionOptions').hidden=true;$('versionTrigger').setAttribute('aria-expanded','false');if(restoreFocus)$('versionTrigger').focus();}
function syncVersionPicker(){const native=$('versions');closeVersionPicker();$('versionCurrent').textContent=native.selectedOptions[0]?.textContent||'选择版本';$('versionOptions').replaceChildren(...Array.from(native.options,option=>{const button=document.createElement('button');button.type='button';button.role='option';button.dataset.version=option.value;button.textContent=option.textContent;button.tabIndex=-1;button.setAttribute('aria-selected',String(option.selected));button.onclick=()=>{native.value=option.value;native.dispatchEvent(new Event('change'));closeVersionPicker(true);};return button;}));}
function openVersionPicker(last=false){const menu=$('versionOptions');if(!menu.children.length)return;menu.hidden=false;$('versionTrigger').setAttribute('aria-expanded','true');const options=[...menu.children];const selected=last?options.at(-1):options.find(x=>x.getAttribute('aria-selected')==='true')||options[0];selected.focus({preventScroll:true});selected.scrollIntoView({block:'nearest'});}
$('versionTrigger').onclick=()=>{if($('versionOptions').hidden)openVersionPicker();else closeVersionPicker();};
$('versionTrigger').onkeydown=event=>{if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();openVersionPicker(event.key==='ArrowUp');}};
$('versionOptions').onkeydown=event=>{const options=[...$('versionOptions').children],index=options.indexOf(document.activeElement);let next;if(event.key==='ArrowDown')next=(index+1)%options.length;else if(event.key==='ArrowUp')next=(index-1+options.length)%options.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=options.length-1;else if(event.key==='Escape'){event.preventDefault();closeVersionPicker(true);return;}else if(event.key==='Enter'||event.key===' '){event.preventDefault();options[index]?.click();return;}if(next!==undefined){event.preventDefault();options[next]?.focus({preventScroll:true});options[next]?.scrollIntoView({block:'nearest'});}};
for(const eventName of ['pointerdown','focusin'])document.addEventListener(eventName,event=>{if(!$('versionPicker').contains(event.target))closeVersionPicker();});
$('versions').onchange=()=>renderResult(Number($('versions').value));
const node=(time,title,story,gain,cost,assumption,action)=>({time,title,story,gain,cost,assumption,action,sourceIds:[]});
$('demoBtn').onclick=()=>{const e=examples[1];current={schemaVersion:1,id:crypto.randomUUID(),question:e.q,options:[e.a,e.b],background:'示例背景：刚毕业，希望成长，也在意家人和生活成本。',createdAt:new Date().toISOString(),versions:[{id:crypto.randomUUID(),mode:'demo',background:'刚毕业，希望成长，也在意家人和生活成本。',createdAt:new Date().toISOString(),sources:[],paths:[{name:e.a,nodes:[node('3 个月后','在陌生街道，找到自己的节奏','你可能开始记住地铁的出口，给出租屋添一盏灯。工作里每天都有新东西，下班后的时间，也开始真正属于自己。','更广的岗位选择与独立生活体验','租房开销、通勤和新的适应压力','岗位已经落实，资金足以支持初期生活','列一张包含押金、房租和通勤的三个月预算表'),node('1 年后','你开始知道，自己擅长什么','也许你已经能独立负责一个项目。如果第一份工作不合适，换一个团队，也可能是故事继续的方式。','项目经验与新的行业联系','节奏较快，需要主动保留休息空间','实际岗位能够提供反馈与成长','与两位同岗位工作满一年的人聊聊实际工作内容'),node('3 年后','带着经验，再选择一次','你可能继续留在这座城市，也可能带着积累回家。最初的选择，不必成为一张单程票。','更多基于经验的选择','城市成本与长期生活安排仍需取舍','技能可以迁移，行业机会仍需持续观察','为一年后的自己设置一次生活与职业复盘')]},{name:e.b,nodes:[node('3 个月后','晚饭的时间，多了熟悉的声音','你可能重新拥有和家人吃饭的晚上。熟悉的街道让人安心，你也开始寻找属于自己的工作与生活边界。','家庭陪伴与熟悉的生活支持','需要重新适应相处方式和职业环境','工作地点靠近家人，关系能够提供支持','和家人聊一次居住安排与个人空间'),node('1 年后','日常安稳，也给成长留一个位置','你可能建立起稳定的生活。工作之外，一门课程、一个小项目，让你仍然能和更大的世界保持连接。','更容易安排稳定日常','部分领域的岗位与交流机会较少','工作节奏允许自主学习','核实岗位工时，并为一个具体技能安排四周学习实验'),node('3 年后','在这里扎根，或重新出发','你可能在当地找到深入发展的方向，也可能发现自己依然想出去看看。这些日子积累的资源，同样可以支持下一次出发。','本地关系与持续积累','职业上限需要结合行业重新评估','能力积累与现实机会能够匹配','每半年对照一次本地和外地的实际岗位要求')]}]}]};persist();renderResult();show('result');notify('正在体验固定示例，未调用模型，也未引用知乎原帖。修改条件需配置真实生成。');};
function exportCurrent(){if(!current)return;const url=URL.createObjectURL(new Blob([JSON.stringify(current,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='乔易斯-'+current.id.slice(0,8)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('exportBtn').onclick=exportCurrent;
function history(){show('history');$('historyList').innerHTML=records.length?records.map(r=>`<article class="history-item"><div><h3>${esc(r.question)}</h3><small>${esc(r.createdAt?.slice(0,10))} · ${r.versions.length} 个版本${r.versions[0].mode==='demo'?' · 含示例':''}</small></div><div><button class="text-button" data-open="${esc(r.id)}">继续探索</button><button class="text-button danger" data-delete="${esc(r.id)}">删除</button></div></article>`).join(''):'<p class="privacy">这里还没有记录。去看看人生的另一种可能吧。</p>';$('historyList').querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{current=records.find(r=>r.id===b.dataset.open);renderResult();$('saveState').textContent='当前浏览器中的记录';show('result');});$('historyList').querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(confirm('删除这条本地记录？建议先导出备份。')){const next=records.filter(r=>r.id!==b.dataset.delete);try{localStorage.setItem(KEY,JSON.stringify(next));records=next;counts();history();}catch{notify('删除失败，请检查浏览器存储权限。');}}});}
$('historyNav').onclick=history;$('clearBtn').onclick=()=>{if(confirm('清空这台设备的所有选择？导出前请谨慎操作。')){try{localStorage.removeItem(KEY);records=[];current=null;counts();history();}catch{notify('清空失败，请检查存储权限。');}}};
$('importBtn').onclick=()=>$('importFile').click();$('importFile').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>2e6)throw Error('文件过大，请导入 2MB 以内的记录');const r=JSON.parse(await f.text());if(!validRecord(r))throw Error('不是有效的乔易斯 V1 记录，或版本数量超过限制');if(records.some(x=>x.id===r.id)){if(!confirm('已有同名记录，是否作为新记录另存？'))return;r.id=crypto.randomUUID();}current=r;persist();renderResult();show('result');notify('已导入记录。未发起任何 AI 请求。');}catch(e){notify(e.message||'导入失败，原有记录未改变');}finally{e.target.value='';}};
// Mobile users can import from their history view as well.
const mobileImport=document.createElement('button');mobileImport.className='text-button';mobileImport.textContent='导入备份';mobileImport.onclick=()=>$('importFile').click();$('history').append(mobileImport);
counts();fetch('/api/config').then(r=>r.json()).then(c=>{config=c;$('configNote').textContent=c.generation?'真实 AI 生成已连接。':'真实 AI 生成尚未配置。你可以返回首页先体验固定示例。';}).catch(()=>notify('服务暂未连接，可以继续查看本地记录。'));
