import {plan,models,staffing} from './plan.js';
import {route, current, checks, verified} from './process.js';
import {details,titles} from './panels.js';
import {icon} from './icons.js';

const main=['orchestration','research','design','evidence','advocate','handoff','approval'];
const labels={research:['Employer','X contact'],design:['Designer','Builders'],evidence:['Sources','Engineering','Security'],handoff:['Guide','Draft','Hooks']};
const stepFor=id=>plan.find(step=>step.id===id);
export default {
 id:'workflow',title:'Workflow',
 mount(root,ctx){
  const {el:h}=ctx.ui;
  const key=ctx.fixture?'preview':'draft';
  const saved=ctx.store.get(key,{});
  const state=Object.fromEntries(plan.map(step=>{
   const local=saved?.[step.id];
   const defaults=step.roles.map(r=>r[1]);
   const valid=local?.version===JSON.stringify(step) && Array.isArray(local.owners) &&
    local.owners.length===defaults.length && local.owners.every((id,i)=>
      defaults[i]==='larry'||defaults[i]==='grok'?defaults[i]===id:['astra','fable','opus','sol','sonnet'].includes(id));
   return [step.id,{owners:valid?local.owners:defaults,checked:valid?local.checked===true:Boolean(step.reviewed)}];
  }));
  const people=id=>state[id].owners.map(k=>models[k]);
  const runKey=key+'.samples.v1';
  const db=ctx.store.get(runKey,{samples:[],index:-1});
  const active=()=>db.samples[db.index];
  let selected=route(active()).next,team=false;
  const label=(cls,text)=>h('span',{class:cls},text);
  const button=(cls,text,click)=>h('button',{type:'button',class:cls,onclick:click},text);
  const meter=h('progress',{max:plan.length,'aria-label':'Role decisions reviewed'});
  const count=label('count','');
  const status=h('span',{role:'status',class:'local'},'Demo · Saved in this tab only');
  const picker=h('select',{'aria-label':'Selected work sample',onchange:()=>{
   db.index=Number(picker.value);save();go(route(active()).next);
  }});
  function save(){
   const draft=Object.fromEntries(plan.map(step=>[step.id,{version:JSON.stringify(step),...state[step.id]}]));
   const stored=ctx.store.set(runKey,db)&&ctx.store.set(key,draft);
   status.textContent=stored?'Saved in this tab · No agent actions':'Could not save. Keep this tab open.';
   status.classList.toggle('problem',!stored);
  }
  function create(p){
   if(db.samples.some(x=>[x.company,x.role].join('|').toLowerCase()===[p.company,p.role].join('|').toLowerCase()))
    throw Error('That company and role already have a record. Select it above.');
   db.index=db.samples.push(p)-1;
  }
  const panel=h('section',{class:'decision','aria-label':'Workflow details'});
  const tree=h('section',{class:'tree','aria-label':'Workflow tree'});
  const density=button('density','Compact view',()=>{
   const compact=tree.classList.toggle('compact');
   density.setAttribute('aria-pressed',String(compact));
  });
  density.setAttribute('aria-pressed','false');
  const back=button('backTree','↑ Tree',()=>{
   mapButtons[selected].focus({preventScroll:true});
   mapButtons[selected].scrollIntoView({block:'center'});
  });
  const banner=h('div',{class:'route',role:'status'});
  const mapButtons=Object.fromEntries(plan.map(({id})=>[id,h('button',{type:'button','data-step':id,onclick:()=>{selected=id;render(true)}})]));
  const trackMode=button('mode','Sample',()=>{team=false;render()});
  const editMode=button('mode','Team roles',()=>{team=true;render()});
  const area=h('div',{class:'area'});
  function go(id){
   selected=id;team=false;render(true);
  }
  function paint(){
   const p=active(),s=route(p),v=current(p);
   const done=Object.values(state).filter(x=>x.checked).length;
   meter.value=done;count.textContent=done+' of '+plan.length+' demo roles reviewed';
   const items=[h('option',{value:'-1',selected:!p},'New sample')];
   db.samples.forEach((x,i)=>items.push(h('option',{value:i,selected:i===db.index},x.company+' · '+x.role)));
   picker.replaceChildren(...items);
   const focus=s.next;
   const sequence=s.affected||focus;
   const pos=sequence==='disputes'?(v?.reviews.advocate?4:3):main.indexOf(sequence);
   for(const {id} of plan){
    const b=mapButtons[id],row=state[id],n=main.indexOf(id);
    const names=people(id);
    const optional=n<0, here=focus===id;
    const complete=n>=0&&n<pos;
    const mode=here?(s.blocked?'hold':'now'):complete?'done':optional?'side':'waiting';
    const caption=here?(s.blocked?'Hold':'Next'):complete?'Done':optional?'As needed':id==='evidence'&&sequence==='disputes'?'Check':'Waiting';
    const bands=labels[id];
    const owners=bands?h('span',{class:'lanes'},bands.map((k,i)=>{
      let detail=k;
      if(p&&id==='research'){
       const set=i?checks.slice(4):checks.slice(0,4);
       detail+=' · '+set.filter(([id])=>verified(p,id)).length+'/'+set.length;
      }
      if(v&&id==='evidence')detail+=' · '+(v.reviews[['evidence','technical','security'][i]]?.result||'open');
      return h('span',{class:'lane'},icon(k),h('span',{},label('job',detail),names[i]));
    })):label('owners',
     id==='orchestration'?'Larry → '+names[0]+(row.owners[0]==='astra'?' · Ultra':''):
     id==='advocate'?names[0]+' · Fresh session':
     id==='approval'?'Larry · Release, outreach and lessons':names[0]);
    b.dataset.done=String(row.checked);
    b.dataset.state=mode;
    b.setAttribute('aria-pressed',String(selected===id));
    const head=h('span',{class:'stageHead'},h('span',{class:'stageIcon'},icon(id)),
     h('span',{class:'nodebody'},h('strong',{},titles[id]),bands?(id==='design'&&v?label('owners',v.version):null):owners),
     label('flag',team?(row.checked?'Reviewed':'Open'):caption));
    b.replaceChildren(head,...(bands?[owners]:[]));
   }
   banner.dataset.blocked=String(!!s.blocked);
   banner.replaceChildren(h('div',{},label('kicker',s.blocked?'On hold':'Next action'),
    h('strong',{},s.reason)),button('jump',titles[focus]+' →',()=>go(focus)));
  }
  function roles(){
   const step=stepFor(selected),row=state[selected];
   const box=h('input',{type:'checkbox',checked:row.checked,onchange:()=>{row.checked=box.checked;save();paint()}});
   const fields=step.roles.map(([name,initial],i)=>{
    const fixed=['grok','larry'].includes(initial);
    const pick=h('select',{'aria-label':name,disabled:fixed,onchange:()=>{
     row.owners[i]=pick.value;row.checked=false;box.checked=false;save();paint();
    }},Object.entries(models).filter(([id])=>fixed?id===initial:!['larry','grok'].includes(id))
     .map(([id,text])=>h('option',{value:id,selected:id===row.owners[i]},text)));
    return h('label',{class:'field'},name,pick);
   });
   return h('div',{class:'inspection'},label('kicker','Team assignments'),h('h3',{tabindex:'-1'},titles[selected]),
    h('p',{class:'muted'},step.note),...fields,h('label',{class:'permission'},box,'Mark role reviewed in this demo'),
    h('p',{class:'notice'},'Role choices guide the team. They never start jobs or authorize publication.'),
    button('action','Next role →',()=>{selected=plan[(plan.indexOf(step)+1)%plan.length].id;render(true)}),
    !['approval','disputes','advocate'].includes(selected)&&h('a',{href:'#agents'},'See agent roles ↗'));
  }
  function render(focus=false){
   paint();
   trackMode.setAttribute('aria-pressed',String(!team));
   editMode.setAttribute('aria-pressed',String(team));
   area.replaceChildren(team?roles():details({id:selected,p:active(),people,h,create,go,save}));
   if(focus){
    area.querySelector('h3')?.focus({preventScroll:true});
    if(matchMedia('(max-width: 800px)').matches||panel.getBoundingClientRect().top<0)
     panel.scrollIntoView({block:'start'});
   }
  }
  tree.append(h('div',{class:'path'},main.slice(0,4).map(id=>mapButtons[id])),
   h('div',{class:'exception'},label('kicker','Only when needed'),
    h('div',{class:'branches'},mapButtons.disputes,mapButtons.incident)),
   h('div',{class:'path'},main.slice(4).map(id=>mapButtons[id])));
  panel.append(h('div',{class:'panelBar'},h('div',{class:'switches'},trackMode,editMode),back),area);
  const total=staffing.groups.reduce((sum,[,n])=>sum+n,0);
  const capacity=h('details',{class:'capacity'},
   h('summary',{},'Team plan · '+total+' helpers by default · Up to '+(total+staffing.optional.length)+' for complex work'),
   h('div',{class:'roster'},staffing.groups.map(([group,n])=>h('div',{},h('strong',{},n),group))),
   h('p',{},'The coordinator is separate. Count helpers across stages. Reuse the team for the customer guide and full draft.'),
   h('p',{},'Expand only for distinct checks. '+staffing.optional.join(' · ')+'.'));
  root.append(h('div',{class:'heading'},h('div',{},label('kicker','Artisan / Work samples'),h('h2',{},'Workflow tree')),
    h('div',{class:'progress'},count,meter)),
   h('div',{class:'toolbar'},picker,button('add','+ New sample',()=>{db.index=-1;go('orchestration')}),status),
   capacity,banner,h('div',{class:'layout'},
    h('div',{class:'mapWrap'},h('div',{class:'mapBar'},label('kicker','Team tree'),density),tree),panel));
  render();
 }
};
