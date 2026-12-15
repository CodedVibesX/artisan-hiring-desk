import {tabs,icon,el} from './shell.js'
import {roles} from './roles.js'
import {classify,fields,track,reminder} from './model.js'
import {stories,work,routes,stages,taskNames,actions,symbols} from './evidence.js'
import workflow from './workflow/tab.js'
import {plan,models} from './workflow/plan.js'
const $=s=>document.querySelector(s)
const content=$('#content'),dialog=$('dialog'),nav=$('nav')
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const svg=n=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="'+symbols[n]+'"/></svg>'
const btn=(act,label,cls='',attr='')=>`<button type="button" class="${cls}" data-act="${act}" ${attr}>${label}</button>`
const link=(url,text,cls='')=>`<a href="${url}" target="_blank" rel="noopener noreferrer" class="${cls}">${text} ${svg('link')}</a>`
const logo=j=>`<img class="logo ${j.company}" src="${j.company.toLowerCase()}.webp" alt="">`
const ns='artisan.demo.v1.',memory=new Map()
const store={get(k,d){if(memory.has(k))return memory.get(k);try{return JSON.parse(sessionStorage.getItem(ns+k))??d}catch{return d}},set(k,v){memory.set(k,v);try{sessionStorage.setItem(ns+k,JSON.stringify(v));return true}catch{return false}}}
const get=(k,d)=>store.get(k,d)
let index=Number(get('job',0)),mode='all',query='',step=1,skill='',filter='all',noticeTimer,timer,playing=false,command=0
if(!roles[index])index=0
let marks=get('marks',{}),saves=get('saved',[]),adjust=get('signals',{}),runs=get('runs',[]),offset=get('offset',0)
let tab='desk'
const day=n=>new Date(Date.UTC(2026,11,15+n)).toISOString().slice(0,10)
function pick(n){index=n;store.set('job',n);step=1}
function record(i){
 const job=roles[i], [coding,evidence,idea,project,initial]=stories[i],signal=adjust[i]||initial
 const rounds=['Company posts','Team leads and replies'].map((scope,k)=>{
 const post='demo://signal/team/'+(k+1)
 const result=k===0?'none':({hold:'partial',sample:'signal',direct:'none'})[signal]
 return {id:String(k+1),scope,links:[post],post,result,date:day(0),note:'Illustration',author:'team'}
 })
 const state=marks[i]||{}
 const data=classify({...job,historyChecked:true,live:true,baseVerified:true,locationVerified:true,area:job.loc==='New York'?'NYC':'Remote',nyEligible:true,posted:day(0),inbox:'Open',rounds,coding,evidence},state,day(0))
 const path=data.block?'hold':data.route==='sample'?'sample':'direct'
 return {...data,i,path,project,idea,applied:!!state.application,due:reminder(state,day(offset))}
}
const jobs=()=>roles.map((_,i)=>record(i))
const pay=j=>'$'+j.floor/1000+'K to $'+j.ceiling/1000+'K'
const badge=j=>`<span title="Simulated decision" class="pill ${j.applied?'applied':j.path}">Demo · ${j.applied?'Applied':routes[j.path]}</span>`
function notify(txt){clearTimeout(noticeTimer);$('#notice').textContent=txt;noticeTimer=setTimeout(()=>$('#notice').textContent='',3500)}
function save(k,v){if(!store.set(k,v))notify('Storage is unavailable. Changes last until reload.')}
function header(title,sub,right=''){return `<div class="intro"><div><h2>${title}</h2><p>${sub}</p></div><div class="row">${right}</div></div>`}
function list(){let rows=jobs().filter(j=>(mode==='all'||mode==='saved'&&saves.includes(j.i)||mode==='ny'&&j.area==='NYC'||mode==='remote'&&j.area==='Remote')&&[j.company,j.title,j.loc,j.coding].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
return rows}
function rolelist(rows){
 return rows.map(j=>btn('job'+j.i,`${logo(j)}<span><strong>${j.company}</strong><small>${j.title}</small></span>${saves.includes(j.i)?svg('book'):'<i>›</i>'}`,'job','aria-pressed="'+(index===j.i)+'"')).join('')||'<p class="pad">No roles here. Try another filter.</p>'
}
function flow(j,k,interactive=true){
 const aux=['Listing checked','Two passes','Search preview','Checklist']
 return `<div class="flow" role="group" aria-label="Research stages">
 <div class="lines" aria-hidden="true">${[0,1,2].map(n=>`<svg viewBox="0 0 140 44" preserveAspectRatio="none"><path d="M0 22H140M0 22H39C59 22 51 6 70 6S83 22 101 22H140M0 22H39C59 22 51 38 70 38S83 22 101 22H140"/><path class="pulse" d="M0 22H140"/></svg>`).join('')}</div>
 ${stages.map((name,n)=>btn((interactive?'stage':'event')+n,`<span class="station">${svg(['verify','signal','people','route'][n])}</span><b>${name}</b><small>${aux[n]}</small>`,'stage s'+n,'aria-pressed="'+(k===n)+'"')).join('')}</div>`
}
function signals(j){return `<div class="choices" role="group" aria-label="Simulate X research">${Object.entries({sample:'Hiring post',direct:'No signal',hold:'Incomplete'}).map(([id,str])=>btn('signal'+id,str,'','aria-pressed="'+(j.path===id)+'"')).join('')}</div>`}
function insight(j,k){
 if(k===0)return `<div class="eyebrow">My reading of the listing</div><h3>${j.coding}</h3><p>${j.evidence} The role and form were open on Dec 15, 2026. Check the listing for changes.</p>${link(j.url,'View employer listing','textLink')}`
 if(k===1)return `<div class="eyebrow">Simulate two X searches</div><h3>Is the team asking for applicants?</h3>
 ${signals(j)}<p>${({direct:'In this example, neither search finds a hiring post. I apply with existing work.',sample:'In this example, a team post matches the role. I check whether I can DM the author before building a sample.',hold:'In this example, the second search is incomplete. I hold the role until I have more evidence.'})[j.path]}</p>`
 if(k===2)return `<div class="eyebrow">Monid · Search preview</div><h3>Who might know this role?</h3><p>I checked Monid’s LinkedIn people search. It accepts a title and employer. A matching title alone cannot confirm who owns the opening.</p>${btn('monid','Preview search '+svg('arrow'),'textLink')}`
 return `<div class="eyebrow">My decision · Simulation</div><h3>${routes[j.path]}</h3><p>${j.path==='hold'?'I would check team posts and replies again. A partial search cannot rule out a hiring invitation.':j.path==='sample'?j.idea:'I would pair an application with a relevant example from my portfolio. I only email a verified contact.'}</p>${j.path==='hold'?btn('stage1','Check the signal →','textLink'):btn('show'+j.project,'Explore '+work[j.project][0]+' ↗','textLink')}`
}
function checks(j){
 if(j.block)return '<div class="muted">Actions on hold until both searches are complete.</div>'+(j.applied?btn('undo'+j.i,'Undo application','textLink'):'')
 return `<div class="checks">${fields[j.route].map(f=>`<label><input type="checkbox" data-role="${j.i}" data-task="${f}" ${j.state[f]?'checked':''}><span>${taskNames[f]}</span></label>`).join('')}</div>`
}
function focusCard(j){
 return `<div class="roleHead">
 <div class="row titleRow">${logo(j)}<div class="grow"><div class="row"><strong>${j.company}</strong>${badge(j)}</div><h2>${j.title}</h2></div>${btn('save',svg('book'),'bookmark','aria-label="Save role" title="Save role" aria-pressed="'+saves.includes(j.i)+'"')}${link(j.url,'Listing','outline')}</div>
 <div class="meta"><span>${svg('pin')}${j.loc}</span><span>${svg('brief')}${j.work}</span><span>${svg('coins')}${pay(j)}</span></div>
 <p>${j.evidence}</p></div>
 ${flow(j,step)}
 <div id="insight" aria-live="polite">${insight(j,step)}</div>
 <div class="bottom"><div><div class="eyebrow">Practice checklist</div>${checks(j)}</div>${btn('apply','View checklists '+svg('arrow'),'outline')}</div>`
}
function desk(){
 const visible=list()
 if(visible.length&&!visible.some(x=>x.i===index))pick(visible[0].i)
 return header('Opportunity review','Try my workflow on real listings. Simulate the research and decide when to build a work sample.',btn('tour',svg('play')+'Guided tour','gold'))+
 `<div class="split"><aside class="panel list"><div class="listTop"><div class="row"><h3 class="grow">Openings <span id="total">${visible.length}</span></h3>
 <select id="mode" aria-label="Filter jobs">${Object.entries({all:'All roles',ny:'New York',remote:'Remote',saved:'Saved'}).map(([v,t])=>`<option value="${v}" ${mode===v?'selected':''}>${t}</option>`).join('')}</select></div>
 <label class="search">${svg('search')}<input id="query" type="search" aria-label="Find roles" value="${esc(query)}" placeholder="Search company or role"></label></div>
 <div id="listing">${rolelist(visible)}</div><small class="date">${svg('clock')}Snapshot · Dec 15, 2026</small></aside>
 <article class="panel focus" id="focus">${visible.length?focusCard(record(index)):'<h3 class="pad">No matching roles</h3>'+btn('clear','Reset filters','outline pad')}</article></div>`
}
function updateList(){
 const rows=list()
 if(rows.length&&!rows.some(x=>x.i===index))pick(rows[0].i)
 $('#listing').innerHTML=rolelist(rows);$('#total').textContent=rows.length
 $('#focus').innerHTML=rows.length?focusCard(record(index)):'<div class="pad">'+btn('clear','Reset filters','outline')+'</div>'
}
function apply(){
 const all=jobs()
 const groups={all:['All roles',()=>true],direct:['Ready now',j=>!j.applied&&j.path==='direct'],sample:['Work sample',j=>!j.applied&&j.path==='sample'],applied:['Applied',j=>j.applied],hold:['Needs checking',j=>!j.applied&&j.path==='hold'],due:['Follow up',j=>j.due]}
 const shown=all.filter(groups[filter][1])
 return header('Apply Now','Try a checklist. These are practice decisions. Nothing is submitted.',btn('week',offset?'Return to day one':'Advance 7 days','outline'))+
 `<div class="filters">${Object.entries(groups).map(([id,[name,match]])=>btn('filter'+id,name+' <b>'+all.filter(match).length+'</b>','','aria-pressed="'+(id===filter)+'"')).join('')}</div>
 <p class="muted">Day ${offset+1} of the simulation · Mark Email, then advance a week to see a reminder. Mark Reply to clear it.</p>
 <div class="grid">${shown.map(j=>`<article class="panel pad"><div class="row">${logo(j)}<div class="grow"><h3>${j.company}</h3>${j.title}</div>${badge(j)}</div><p>${j.loc} · ${j.work} · ${pay(j)}</p>
 <p>${j.coding}</p>${checks(j)}
 <div class="row actions">${btn('view'+j.i,'Review role','outline')}${link(j.url,'Listing','textLink')}
 ${j.state.email||j.state.dm?btn('reply'+j.i,j.state.replied?'Undo reply':'Mark reply','outline'):''}</div>
 ${j.due?'<p class="warn">A week without a reply. Review a follow up.</p>':''}</article>`).join('')||'<p>No matching roles in this view.</p>'}</div>
 <p class="muted">Employer snapshot · Dec 15, 2026. Check the current listing before applying.</p>`
}
function workCard(i){
 const [name,path,img,metric,copy,skills]=work[i]
 return `<article class="panel project">${img?`<img src="./${img}.webp" alt="">`:'<div class="accessArt"><b>0</b><span>Expired grants after a status check</span><b>1</b><span>Expired grant after a blind retry</span></div>'}
 <div class="pad"><div class="eyebrow">${metric}</div><h3>${name}</h3><p>${copy}</p><div class="row">${link('https://codedvibesx.github.io/'+path+'/','Open demo','outline')}${link('https://github.com/CodedVibesX/'+path,'Source code','textLink')}</div></div></article>`
}
function samples(){return header('Work Samples','Public projects you can open and test. I planned the workflows and directed agents to build and check them.',btn('skills','Skills '+svg('arrow'),'outline'))+'<div class="grid projects">'+work.map((_,i)=>workCard(i)).join('')+'</div>'}
const skillNames=[...new Set(work.flatMap(w=>w[5]))].sort((a,b)=>related(b).length-related(a).length)
function related(s){return work.map((w,i)=>w[5].includes(s)?i:-1).filter(i=>i>=0)}
function skills(){
 if(!skill)skill=skillNames[0]
 return header('Skills','Select a skill to see where I used it. Bars count examples across these six public projects.','')+
 `<div class="split"><section class="panel pad"><div class="eyebrow">Portfolio evidence</div>${skillNames.map((s,n)=>btn('skill'+n,`<span class="row"><b class="grow">${s}</b>${related(s).length}</span><progress max="6" value="${related(s).length}" aria-label="Samples"></progress>`,'skill','aria-pressed="'+(skill===s)+'"')).join('')}</section><section><h3>${skill}</h3><div class="grid">${related(skill).map(workCard).join('')}</div></section></div>`
}
const jobPicker=()=>`<select id="jobPicker" aria-label="Active company">${roles.map((j,n)=>`<option value="${n}" ${n===index?'selected':''}>${j.company}</option>`).join('')}</select>`
const timeline=j=>['Listing and application form available at the December check.',j.path==='hold'?'Search two is incomplete.':j.path==='sample'?'A simulated team post matches.':'No relevant invitation in the two simulated searches.','Prepared a search for a recruiter at '+j.company+'. No profile data requested.',j.path==='hold'?'Hold for missing evidence.':routes[j.path]+' · '+fields[j.route].map(f=>taskNames[f]).join(' → ')]
function mission(){
 const j=record(index),k=command
 return header('Mission Control','Replay the four decisions behind a role. This is a simulated agent run.',jobPicker()+btn('play',playing?'Pause':svg('play')+'Replay','gold'))+
 `<div class="split reverse"><section class="panel"><div class="pad row">${logo(j)}<h3 class="grow">${j.company} · ${j.title}</h3><span class="pill sample">${playing?'Replaying':'Step '+(k+1)+' of 4'}</span></div>
 ${flow(j,k,false)}<div class="pad"><div class="eyebrow">${actions[k]}</div><h3>${timeline(j)[k]}</h3><p>${['The demo uses a dated copy of the employer listing.','In my workflow, company posts and team replies get separate checks.','With Monid I can specify a company and title before a call. No results are assumed.','My decision stays separate from the automated checks.'][k]}</p><div class="row">${k===2?btn('monid','Preview search','outline'):btn('view'+index,'Review this role','outline')}${btn('command','Command Center →','textLink')}</div></div></section>
 <aside class="panel pad"><div class="eyebrow">Run timeline</div>${actions.map((s,i)=>btn('event'+i,'0'+(i+1)+' &nbsp; '+s,'line','aria-pressed="'+(k===i)+'"')).join('')}<p>Choose a step or replay the full sequence.</p></aside></div>`
}
function commandCenter(){
 const j=record(index)
 return header('Command Center','Try a local command. This demo cannot contact agents or send messages.',jobPicker())+
 `<div class="split reverse"><article class="panel pad"><div class="row">${logo(j)}<div><h3>${j.company}</h3>${j.title}</div></div><hr>
 <div class="eyebrow">Launch preview</div><h3>What should the team check?</h3>
 <div class="choices stacked">${actions.map((a,n)=>btn('choose'+n,a,'','aria-pressed="'+(command===n)+'"')).join('')}</div>
 <p>${['Read the dated employer record and check the location and pay.','Compare company posts and team replies in the selected example.','Prepare a search with a company and title. This never calls Monid.','Run the decision rules against the selected hiring signal.'][command]}</p>
 ${btn('run',svg('play')+'Run simulation','gold')}</article>
 <div class="panel pad"><div class="eyebrow">Receipts · This tab</div>${runs.length?runs.map((r,n)=>`<div class="receipt"><b>${roles[r.i].company} · ${actions[r.k]}</b><p>${esc(r.msg)}</p>${!n&&r.k===2?btn('monid'+r.i,'Open preview','textLink'):''}</div>`).join(''):'<h3>No commands yet</h3><p>Run a check to see the result here. The last 20 receipts stay in this tab.</p>'}${btn('usage','Inspect usage →','textLink')}</div></div>`
}
function usage(){
 const stats=actions.map((a,k)=>runs.filter(r=>r.k===k).length)
 return header('Usage','Activity covers the last 20 simulations in this tab. External calls are disabled, so the demo costs nothing to run.',btn('command','Run a simulation →','gold'))+
 `<div class="grid">${[['Local simulations',runs.length],['Companies checked',new Set(runs.map(r=>r.i)).size],['External API calls',0],['Monid spend','$0']].map(([s,n])=>`<div class="panel pad"><div class="eyebrow">${s}</div><div class="big">${n}</div></div>`).join('')}</div>
 <div class="panel pad gap"><h3>Simulations by task</h3>${stats.map((n,k)=>`<div class="row meter"><div>${actions[k]}</div><progress class="grow" max="${runs.length||1}" value="${n}" aria-label="${actions[k]}"></progress><b>${n}</b></div>`).join('')}</div>`
}
function agents(){
 return header('Agents','Each assignment has an owner and a check. These are the default roles in my sample workflow.',btn('workflow','Open the tree →','gold'))+
 `<div class="grid">${plan.map((p,i)=>`<article class="panel pad"><div class="eyebrow">0${i+1} · ${['incident','disputes'].includes(p.id)?'Only when needed':'Assignment'}</div><h3>${p.title}</h3>${p.roles.map(([task,id])=>`<div class="infoPair"><span>${task}</span><b>${models[id]}</b></div>`).join('')}<p>${p.note}</p></article>`).join('')}</div>`
}
function popup(title,body){
 $('#details').innerHTML=`<div class="row"><h2 class="grow" id="popupTitle">${title}</h2>${btn('close','×','close','aria-label="Close"')}</div>${body}`
 if(!dialog.open)dialog.showModal()
}
function monid(i){
 const j=record(i)
 popup('Monid search preview',`<div class="eyebrow">LinkedIn people search · Example only</div>
 <p>I use a role to narrow the search before looking at people. This is the query I would send to Monid for ${j.company}.</p>
 <label class="row">Job title <select id="personTitle"><option>Recruiter</option><option>Head of Talent</option><option>Head of Operations</option></select></label>
 <div class="panel pad"><div class="infoPair"><span>Company</span><b>${j.company}</b></div><div class="infoPair"><span>Title</span><b id="chosenTitle">Recruiter</b></div><div class="infoPair"><span>Result limit</span><b>5 profiles</b></div>
 <div class="infoPair"><span>Price at inspection</span><b>$0 per call</b></div></div>
 <p>On Dec 15, 2026, I checked Monid’s search fields and free tier. This demo makes no request and shows no personal data. A title match would still need a second source before outreach.</p>
 <div class="row">${link('https://monid.ai/lp/free-people-api','Monid documentation','textLink')}${btn('close','Done','gold')}</div>`)
}
let page=0
function tour(){
 const j=record(index)
 const slides=[['Start with a real role',j.title+' at '+j.company+'. '+j.evidence+' I check the form, location and pay before deciding where to spend time.'],['Look for a hiring signal','I check company posts first, then team leads and replies. Try a different result on the Desk to see how the checklist changes.'],['Find the right person','Monid can look up profiles by title and company. The preview shows a possible search. I still need proof that a person handles this role.'],['Decide where to invest','A relevant hiring invitation can justify a custom sample. Otherwise I use existing work. An incomplete check puts the decision on hold.']]
 popup('How I use Artisan',`<div class="eyebrow">Step ${page+1} of 4 · ${j.company}</div><progress max="4" value="${page+1}" aria-label="Tour step"></progress><h3>${slides[page][0]}</h3><p>${slides[page][1]}</p><div class="row">${page?btn('prev','Back','outline'):''}${btn('next',page===3?'Try the Desk':'Next →','gold')}</div>`)
 $('#details [data-act=next]').focus()
}
const renderers={desk,apply,mission,command:commandCenter,usage,samples,skills,agents}
function render(){
 const prev=document.activeElement
 const focus=prev?.dataset?.act,field=prev?.dataset?.task,row=prev?.dataset?.role,old=prev?.id
 if(tab==='workflow'){
  content.innerHTML='<div class="tab-workflow"></div>'
  workflow.mount($('.tab-workflow'),{fixture:true,ui:{el},store})
 }else content.innerHTML=renderers[tab]()
 if(field)content.querySelector('[data-role="'+row+'"][data-task="'+field+'"]')?.focus({preventScroll:true})
 else if(focus)Array.from(content.querySelectorAll('[data-act]')).find(e=>e.dataset.act===focus)?.focus({preventScroll:true})
 else if(old==='jobPicker'||old==='mode')document.getElementById(old)?.focus({preventScroll:true})
}
function stop(){playing=false;clearInterval(timer)}
function navigate(name,write=true){
 stop()
 if(name==='monid'){step=2;query='';mode='all'}
 tab=tabs.has(name)?name:'desk'
 if(write&&location.hash!=='#'+tab)history.pushState(null,'','#'+tab)
 document.title=tabs.get(tab)+' | Artisan Hiring Desk'
 for(const b of nav.children){const on=b.id==='tab-'+tab;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on)b.scrollIntoView({inline:'nearest',block:'nearest'})}
 content.setAttribute('aria-labelledby','tab-'+tab)
 render()
 window.scrollTo(0,0)
 if(name==='monid')monid(index)
}
function replay(){
 if(playing){stop();render();return}
 command=0;playing=true;render()
 timer=setInterval(()=>{command++;if(command===3)stop();render()},2700)
}
function showTheme(){
 const light=get('theme',false)
 document.documentElement.dataset.theme=light?'light':'dark'
 $('#theme').textContent=light?'☾':'☼'
 $('#theme').setAttribute('aria-label',light?'Dark theme':'Light theme')
}
function handle(a){
 let m=a.match(/^(job|view|stage|event|choose|show|skill|reply|monid|undo)(\d+)$/)
 if(m){
  let n=+m[2]
  switch(m[1]){
   case 'job':pick(n);updateList();$('#listing [aria-pressed=true]')?.focus({preventScroll:true});if(matchMedia('(max-width:850px)').matches)$('#focus').scrollIntoView({block:'start'});return
   case 'view':pick(n);query='';mode='all';navigate('desk');return
   case 'stage':step=n;render();return
   case 'event':case 'choose':stop();command=n;render();return
   case 'show':popup('Related work',workCard(n));return
   case 'skill':skill=skillNames[n];render();return
   case 'reply':marks[n].replied=!marks[n].replied;save('marks',marks);render();return
   case 'undo':delete marks[n].application;save('marks',marks);render();return
   case 'monid':monid(n);return
  }
 }
 if(a.startsWith('filter')){filter=a.slice(6);render();return}
 if(a.startsWith('signal')){
  const next=a.slice(6)
  if(next===record(index).path)return
  adjust[index]=next;save('signals',adjust)
  const x=marks[index]||{}
  marks[index]=Object.fromEntries(Object.entries(x).filter(([k])=>k==='application'))
  save('marks',marks);render();notify('Route changed. Practice outreach steps reset.');return
 }
 if(tabs.has(a)){navigate(a);return}
 switch(a){
  case 'tour':page=0;tour();break
  case 'next':if(page<3){page++;tour()}else{dialog.close();step=1;render();$('#focus')?.scrollIntoView({block:'nearest'})}break
  case 'prev':page--;tour();break
  case 'theme':save('theme',!get('theme',false));showTheme();break
  case 'reset':popup('Reset this demo?',`<p>This clears the checklists, saved roles, workflow notes and simulation history in this tab.</p><div class="row">${btn('close','Cancel','outline')}${btn('confirm','Reset demo','gold')}</div>`);break
  case 'confirm':dialog.close();try{Object.keys(sessionStorage).filter(k=>k.startsWith(ns)).forEach(k=>sessionStorage.removeItem(k))}catch{}memory.clear();index=0;query='';marks={};adjust={};offset=0;mode=filter='all';step=1;command=0;saves=[];runs=[];skill='';showTheme();navigate('desk');notify('Demo reset');break
  case 'info':popup('About this demo',`<p>I built Artisan to manage my job search. I choose the problem, direct AI agents to write and test the code, and decide what to share.</p><h3>Real</h3><p>These employer listings and application forms were checked on Dec 15, 2026. Pay reflects the location shown. My work samples are public. No employer endorsement is implied.</p><h3>Simulated</h3><p>The X results, commands and checklists are practice scenarios. They do not describe actual employer posts or applications. Monid is a search preview. No agents run here.</p><p>Changes stay in this browser tab. Use only sample inputs. Reset clears your changes.</p><div class="row">${link('https://codedvibesx.github.io/','My portfolio','outline')}${btn('close','Done','gold')}</div>`);break
  case 'close':dialog.close();break
  case 'clear':mode='all';query='';render();break
  case 'save':saves=saves.includes(index)?saves.filter(i=>i!==index):[...saves,index];save('saved',saves);render();break
  case 'monid':monid(index);break
  case 'week':offset=offset?0:7;save('offset',offset);render();break
  case 'play':replay();break
  case 'run':{
   const j=record(index)
   runs.unshift({i:index,k:command,msg:timeline(j)[command]});runs=runs.slice(0,20);save('runs',runs);render();notify('Simulation complete. No external action.');break
  }
 }
}
for(const [id,name] of tabs)nav.append(el('button',{role:'tab',id:'tab-'+id,'aria-controls':'content',onclick:()=>navigate(id)},icon(id),name))
nav.addEventListener('keydown',e=>{
 const n=nav.children.length,i=Array.from(nav.children).indexOf(e.target)
 const k=({ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1})[e.key]
 if(k!==undefined){e.preventDefault();nav.children[k].focus();nav.children[k].click()}
})
document.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(b)handle(b.dataset.act)})
document.addEventListener('input',e=>{if(e.target.id==='query'){query=e.target.value;updateList()}})
document.addEventListener('change',e=>{
 const t=e.target
 if(t.id==='mode'){mode=t.value;updateList()}
 if(t.id==='personTitle')$('#chosenTitle').textContent=t.value
 if(t.id==='jobPicker'){stop();pick(+t.value);render()}
 if(t.dataset.task){
  const j=record(+t.dataset.role)
  marks[j.i]=track(j.state,t.dataset.task,t.checked,j.route,day(offset))
  if(!marks[j.i].email&&!marks[j.i].dm)delete marks[j.i].replied
  save('marks',marks);render();notify(t.checked?'Marked in this demo only':'Mark removed')
 }
})
window.addEventListener('hashchange',()=>{if(location.hash==='#content'){content.focus();return}dialog.close();navigate(location.hash.slice(1),false)})
dialog.addEventListener('close',()=>{if(location.hash==='#monid'&&!dialog.open)history.replaceState(null,'','#desk')})
showTheme();navigate(location.hash.slice(1),false)
