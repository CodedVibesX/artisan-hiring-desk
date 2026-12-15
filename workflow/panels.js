import {checks,reviewers,route,begin,review,resolve,pause,resume,trial,activeIncident,current,verified,today,validURL} from './process.js';

export const titles={
 orchestration:'Choose a target',research:'Check the opportunity',design:'Design and build',evidence:'Independent review',
 disputes:'Resolve and retest',incident:'Incident recovery',advocate:'Hiring manager review',handoff:'Handoff and outreach',approval:'Decision and results'
};

export function details({h,id,p,people,create,save,go,focus}){
 const v=current(p), s=route(p), alarm=activeIncident(p);
 const block=h('div',{class:'inspection'});
 const muted=t=>h('p',{class:'muted'},t);
 const tip=(text,kind='')=>h('p',{class:'notice '+kind},text);
 const title=t=>h('h4',{},t);
 const button=(text,fn,cls='')=>h('button',{type:'button',class:cls,onclick:fn},text);
 const jump=(to,text=titles[to])=>button(text+' →',()=>go(to),'action');
 const ref=(url,label='Open proof')=>validURL(url)&&h('a',{href:url,target:'_blank',rel:'noopener noreferrer',referrerpolicy:'no-referrer'},label+' ↗');
 const group=(...items)=>h('div',{class:'pair'},...items);
 const box=(text,open,...items)=>h('details',{class:'part',open},h('summary',{},text),...items);
 const now=today();
 function input(name,label,value='',opts={}){
  const {choices,type='text',hint='',optional=false,max,limit=350}=opts;
  const attrs={name,'aria-label':label,required:!optional};
  const element=choices?h('select',attrs,choices.map(([val,caption])=>h('option',{value:val,selected:value===val},caption))):
   type==='textarea'?h('textarea',{...attrs,rows:2,maxlength:limit,placeholder:hint},value):
    h('input',{...attrs,type,value,placeholder:hint,maxlength:limit,autocomplete:'off',max,min:type==='number'?0:null,step:type==='number'?1:null});
  return h('label',{class:'field'},h('span',{},label),element);
 }
 function form(key,caption,items,submit){
  const warn=h('div',{class:'problem',role:'alert'});
  const f=h('form',{'data-form':key,onsubmit:event=>{
   event.preventDefault();
   const data=Object.fromEntries([...new FormData(f)].map(([k,x])=>[k,x.trim()]));
   try{
    for(const el of f.elements)if(el.required&&!data[el.name]){el.focus();throw Error('Fill in each required field.');}
    const to=submit(data);
    save();
    go(to||id);
   }catch(err){warn.textContent=err.message;}
  }},items,warn,h('button',{class:'action',type:'submit'},caption));
  return f;
 }
 const owner=(step,i=0)=>people(step)[i];
 const evidence=(name,r)=>h('div',{class:'proof'},
  h('b',{},name+' · '+r.result),h('small',{},[r.version,r.owner,r.date].filter(Boolean).join(' · ')),
  r.claim&&muted(r.claim),h('div',{},r.test),r.issue&&muted(r.issue),ref(r.proof));
 const proofInput=()=>input('proof','Evidence link','',{type:'url',hint:'https://…'});
 const section=(step,i,label)=>title(label+' · '+owner(step,i));
 const work=()=>form('version',v?'Register new version':'Start independent review',[
   input('task','Customer task',v?.task,{hint:'What should a customer be able to do?'}),
   input('gap','Portfolio skill to demonstrate',v?.gap,{hint:'For example, CRM deduplication'}),
   input('pass','What counts as passing?',v?.pass,{hint:'Import twice. Exactly one lead remains.',type:'textarea'}),
   input('version','Version or commit','',{hint:'Unique identifier for this build',limit:90}),
   v&&muted('Previous results stay in history. New versions need fresh checks and a new handoff.')
 ],data=>{begin(p,data);return 'evidence'});
 const history=old=>box('Previous version · '+old.version,false,muted(old.task+' · '+old.date),
  ...Object.entries(old.reviews).map(([name,r])=>evidence(name,r)),
  ...(old.resolutions||[old.resolution]).filter(Boolean).map(r=>evidence('Retest',r)),old.decision&&muted(old.decision),
  ...old.trials.map(t=>muted([t.date,t.guide,t.type,t.result,t.notes].join(' · '))),
  ...Object.entries(old.outcomes).filter(([,val])=>val).map(([key,x])=>muted(key+' · '+x)));
 const jumpNow=()=>jump(s.next,'Go to '+titles[s.next].toLowerCase());
 const roleTests={
  orchestration:[['orchestration','Orchestration']],research:[['research','Research'],['links','Link checks']],
  design:[['design','Design']], evidence:[['evidence','Evidence'],['technical','Technical'],['security','Security']],
  incident:[['incident','Recovery']],handoff:[['handoff','Handoff'],['outreach','Outreach']]
 };
 const add=(...items)=>block.append(...items.filter(Boolean));
 const name=people(id).filter((x,i,a)=>a.indexOf(x)===i).join(' · ');
 add(h('div',{class:'kicker'},name),h('h3',{tabindex:'-1'},titles[id]));
 function inspect(){
  if(alarm&&id!=='incident'){
   add(tip('On hold. Confirm the actual outcome and permissions before resuming.','warn'),jumpNow());return;
  }
  if(id==='orchestration'){
   if(!p){
    add(muted('Start with a sample company and role. Gather hiring evidence before committing to a build.'),
      form('target','Create sample record',[
       input('company','Company','',{limit:80,hint:'Company name'}),
       input('role','Target role','',{limit:100,hint:'Job title'})
      ],data=>{create({...data,checks:{},versions:[],incidents:[],date:now});return 'research'}),
      tip('Sample data only. Use public links and short observations. Never enter credentials or private messages.'));
   }else{
    add(title(p.company),muted(p.role+' · Started '+p.date),
     tip('Larry selects the target. The coordinator owns the plan, gives each change a single owner and checks the latest version.'),
     jumpNow(),...p.versions.slice(0,-1).reverse().map(history));
   }
   return;
  }
  if(!p){add(muted('Start a sample to record this stage.'),jumpNow());return}
  if(id==='incident'){
   if(alarm){
    add(tip('Paused at '+titles[alarm.stage]+' · '+alarm.problem,'warn'),
      form('resume','Resume the affected step',[
       input('proof','Observed outcome and proof','',{type:'textarea',hint:'Check the destination first. Record what actually happened.'}),
       input('state','Recovery status','unknown',{choices:[['unknown','Unknown · stay paused'],['verified','State and permissions verified']]})
      ],data=>{resume(p,{...data,owner:name});return route(p).next}));
   }else{
    add(muted('Use this only for a lost confirmation, interrupted operation or other uncertain result. Pause writes until the actual state is known.'),
     form('pause','Pause this sample',[input('problem','What happened?','',{type:'textarea'})],
       data=>{pause(p,data.problem)}));
   }
   for(const x of p.incidents.filter(x=>x.recovery).reverse())add(box(x.date+' · '+titles[x.stage],false,muted(x.problem),muted(x.recovery.proof)));
   return;
  }
  if(id==='research'){
   const missing=checks.filter(([k])=>!verified(p,k));
   add(missing.length?tip('Build on hold · '+missing.map(x=>x[1]).join(', '),'warn'):tip('Six checks recorded. Recheck any source that changes.','ok'));
   for(const [i,[key,label]] of checks.entries()){
    if(i===0||i===4)add(section('research',i===0?0:1,i===0?'Employer site':'Hiring contact'));
    const row=p.checks[key]||{},ok=verified(p,key);
    const detail=['pay','location'].includes(key);
    const choices=[['unknown','Unknown'],['verified',key==='inbox'?'Open to DMs':'Verified'],['closed',key==='inbox'?'Closed':'Unavailable'],['mismatch','Mismatch']];
    const state=ok?'Verified':row.status==='verified'?'Missing proof':choices.find(c=>c[0]===row.status)?.[1]||'Unknown';
    const check=form('check-'+key,'Save check',[
     group(input('status','Status',row.status||'unknown',{choices}),input('date','Checked on',row.date||now,{type:'date',max:now})),
     input('url','Source link',row.url,{type:'url',optional:true,hint:'https://…'}),
     input('detail',detail?label+' on listing':'Note (optional)',row.detail,{optional:true})
    ],data=>{
      if(data.url&&!validURL(data.url))throw Error('Use an HTTP or HTTPS link without sign in details.');
      if(data.status==='verified'&&!verified({checks:{[key]:data}},key))throw Error('Verification needs a source link, date and any listed pay or location.');
      p.checks[key]=data;
    });
    add(box(h('span',{class:'item'},label,h('small',{class:ok?'ok':''},state)),key===focus||(!focus&&missing[0]?.[0]===key),
     row.url&&ref(row.url,'Source'),check));
   }
   if(!missing.length)add(jump('design','Continue to build'));
   return;
  }
  if(s.next==='research'){add(tip('Hiring evidence is incomplete. The build stays on hold.','warn'),jumpNow());return}
  if(id==='design'){
   if(v)add(title('Current version · '+v.version),muted(v.task+' · '+v.gap),tip(v.pass),jumpNow());
   if(s.halt)add(tip('Fixes are paused pending Larry’s decision.','warn'));
   else add(v?box('Register a changed build',false,work()):work());
   for(const prev of p.versions.slice(0,-1).reverse())add(history(prev));
   return;
  }
  if(!v){add(tip('Record a version and an acceptance test first.'),jumpNow());return}

  add(muted('Version '+v.version+' · '+v.pass));
  if(id==='evidence'){
   add(tip('Use separate sessions. Give each reviewer the same version and original records, without prior grades or conclusions.'));
   const pending=reviewers.find(([k])=>!v.reviews[k])?.[0];
   for(const [i,[key,label,scope]] of reviewers.entries()){
    const r=v.reviews[key];
    add(box(label+' · '+(r?.result||owner(id,i)),!r&&key===pending,
      r?evidence(label,r):form('review-'+key,'Record review',[
       muted(scope),
       input('result','Result','',{choices:[['','Select result'],['pass','Pass'],['fail','Failed'],['dispute','Disputed']]}),
       input('test','What was checked and what happened?','',{type:'textarea'}),proofInput(),
       input('issue','Case name for a failure or dispute','',{optional:true,hint:'Use the same name on each retest'})
      ],r=>{review(p,key,{...r,owner:owner(id,i)})})));
   }
   if(s.next!==id)add(jumpNow());
   return;
  }
  if(id==='disputes'){
   for(const [key,r] of Object.entries(v.reviews))if(r.result!=='pass')add(evidence(key,r));
   for(const r of (v.resolutions||[v.resolution]).filter(Boolean))add(evidence('Decision',r));
   if(s.halt){
    add(tip('Two attempts failed on the same case. Pause changes until Larry chooses a new approach.','warn'),
     form('decision','Record new direction',[input('decision','Larry’s decision','',{type:'textarea'})],data=>{v.decision=data.decision}));
   }else if(s.next!=='disputes'){
    add(muted('No action needed here. A clean review skips this step.'),jumpNow());
   }else if(s.failed){
    add(tip('A failure needs a changed build. Repeat the original test and a nearby case. Keep the same case name.','warn'),
     v.decision&&muted(v.decision),jump('design','Return to the builder'));
   }else if(Object.keys(v.reviews).length<reviewers.length){
    add(tip('Collect all three independent reviews first.'),jump('evidence'));
   }else{
    add(muted('Reproduce the disputed case against the original evidence. Record a resolution only when the result is clear.'),
     form('resolution','Verify resolution',[
       input('test','Decision, retest and negative case','',{type:'textarea'}),proofInput()
     ],r=>{resolve(p,{...r,result:'verified',owner:name});return route(p).next}),jump('design','Request a changed build'));
   }
   return;
  }
  if(id==='advocate'){
   add(tip('Simulated hiring review · Use a fresh session with the job description, demo and candidate materials. Hide builder notes, earlier reviews and scores.'));
   if(v.reviews.advocate)add(evidence('Hiring review',v.reviews.advocate),jumpNow());
   else if(s.next!==id)add(muted('Finish the independent checks first.'),jumpNow());
   else add(form('hiring','Record hiring review',[
    input('claim','Strongest claim to challenge'),
    input('test','What did the reviewer try and observe?','',{type:'textarea'}),
    proofInput(),
    input('result','Finding','',{choices:[['','Select finding'],['pass','Supported'],['fail','Failed'],['dispute','Disputed']]}),
    input('issue','Case name for a failure or dispute','',{optional:true})
   ],data=>{review(p,'advocate',{...data,owner:name});return route(p).next}));
   return;
  }
  if(!['handoff','approval'].includes(s.next)){add(tip('The current revision still needs verification.'),jumpNow());return}
  if(id==='handoff'){
   const last=v.trials.at(-1);
   add(section(id,0,'Customer guide'),muted('Give a fresh tester the guide. Watch them complete the task without help. If they get stuck, improve the guide and repeat.'));
   for(const t of v.trials.slice().reverse())add(box(t.date+' · '+(t.type==='human'?'Person':'Simulation')+' · '+t.result,false,muted(t.guide),muted(t.notes)));
   const test=form('trial','Record handoff test',[
    input('guide','Guide version or link',last?.guide),
    group(input('type','Tester','',{choices:[['','Choose'],['human','Fresh person'],['simulation','Simulation']]}),
     input('result','Result','',{choices:[['','Choose'],['unaided','Unaided'],['assisted','Needed help'],['stuck','Stuck']]})),
    input('notes','Observed result or point of friction','',{type:'textarea'})
   ],data=>{trial(p,data)});
   const tested=s.next==='approval'||s.tested;
   add(tested?box('Record another test',false,test):test);
   if(!tested){add(tip('Only an unaided human completion counts as a verified handoff.','warn'));return;}
   add(section(id,2,'Three opening hooks'),section(id,1,'One outreach draft'),
    muted('Choose the strongest hook, describe one task to try and identify any simulation. Link the repository before the demo. Larry sends the reply.'),
    form('draft','Save draft reference',[input('draft','Draft reference',v.draft,{hint:'Example reference'})],
     d=>{v.draft=d.draft;return 'approval'}));
   return;
  }
  if(s.next!=='approval'){add(tip('Finish the handoff test first.'),jumpNow());return}
  const o=v.outcomes;
  add(tip('Larry controls release and outreach. This record never grants permission, publishes a build or sends a message.'),
   v.draft?muted('Draft · '+v.draft):jump('handoff','Record the draft first'));
  if(!v.draft)return;
  const num=(key,label)=>input(key,label,o[key],{type:'number',optional:true,hint:'Unknown'});
  add(form('outcome','Save results',[
    group(input('publication','Release',o.publication||'unknown',{choices:[['unknown','Unknown'],['private','Kept private'],['published','Published by approval']]}),
     input('outreach','Outreach',o.outreach||'unknown',{choices:[['unknown','Unknown'],['held','Held'],['sent','Sent by Larry']]})),
    group(num('minutes','Elapsed minutes'),num('tokens','Recorded tokens')),
    group(num('replies','Replies'),num('interviews','Interviews')),
    muted('Versions recorded · '+p.versions.length+'   /   Handoff tests · '+p.versions.reduce((n,x)=>n+x.trials.length,0)),
    input('lessons','Lessons and repeatable checks',o.lessons,{optional:true,type:'textarea',limit:900})
  ],data=>{v.outcomes={...data,date:now}}),o.date&&muted('Results updated '+o.date));
 }
 inspect();
 if(roleTests[id])add(h('div',{class:'trials'},h('span',{},'Agent roles'),roleTests[id].map(([role,label])=>h('a',{href:'#agents'},label+' ↗'))));
 return block;
}
