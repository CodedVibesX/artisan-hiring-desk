export const checks = [
 ['listing','Official role'],['apply','Working application'],['location','Location'],['pay','Base pay'],
 ['post','Matching X post'],['inbox','Poster’s DMs']
];
export const reviewers = [
 ['evidence','Source evidence','Check original records, false matches and missed cases. Keep prior findings and scores hidden.'],
 ['technical','Engineering','Check correctness, usability and value to the customer.'],
 ['security','Permissions','Check allowed and denied actions. Confirm a refusal leaves no side effects.']
];
export const current=p=>p?.versions.at(-1);
const filled=x=>typeof x==='string'&&Boolean(x.trim());
const requireThat=(ok,message)=>{if(!ok)throw Error(message)};
export function validURL(s){
 try {
  const u=new URL(s);
  return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password;
 }catch{return false}
}
export function today(){
 const d=new Date();
 return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
}
export function verified(p,id){
 const row=p.checks[id];
 if(!row||row.status!=='verified'||!validURL(row.url))return false;
 const date=new Date(row.date);
 return Number.isFinite(+date)&&date.toISOString().slice(0,10)===row.date&&row.date<=today()
  &&(!['location','pay'].includes(id)||filled(row.detail));
}
export const activeIncident=p=>p?.incidents.find(x=>!x.recovery);
const reviews=v=>Object.values(v.reviews);
const defects=v=>reviews(v).filter(r=>r.result!=='pass');
function repeated(p){

 const recent=p.versions.slice(-3);
 if(recent.length<3||recent.some(v=>filled(v.decision)))return false;
 const keys=recent.map(v=>defects(v).filter(x=>x.result==='fail').map(x=>x.issue.trim().toLowerCase()));
 return keys[0].some(k=>keys[1].includes(k)&&keys[2].includes(k));
}
export function route(p){
 if(!p)return {next:'orchestration',reason:'Choose a target'};
 const alarm=activeIncident(p);
 if(alarm)return {next:'incident',blocked:true,reason:'Incident open',affected:alarm.stage};
 const gaps=checks.filter(([id])=>!verified(p,id));
 if(gaps.length)return {next:'research',blocked:true,reason:gaps.length+' checks open',gaps};
 const v=current(p);
 if(!v)return {next:'design',reason:'Define a passing result'};
 const count=reviews(v).length;
 const issues=defects(v);
 const failed=issues.some(x=>x.result==='fail');
 const unanswered=reviewers.some(([id])=>!v.reviews[id]);
 if(repeated(p))return {next:'disputes',reason:'Two fixes failed',blocked:true,failed:true,halt:true};
 if(issues.length&&!v.resolution)return {next:'disputes',reason:failed?'Fix required':'Dispute open',blocked:true,failed};
 if(unanswered)return {next:'evidence',reason:count+' of 3 recorded'};
 if(v.retest&&!v.resolution)return {next:'disputes',reason:'Verify the fix'};
 if(!v.reviews.advocate)return {next:'advocate',reason:'Challenge the strongest claim'};
 const last=v.trials.at(-1);
 if(last?.type!=='human'||last.result!=='unaided')return {next:'handoff',reason:last?'Retest the guide':'Test the guide'};
 if(!filled(v.draft))return {next:'handoff',reason:'Prepare the reply',tested:true};
 return {next:'approval',reason:'Larry decides'};
}
function open(p){
 requireThat(!activeIncident(p),'Verify recovery before continuing.');
 requireThat(checks.every(([id])=>verified(p,id)),'Complete all six source checks first.');
}
export function begin(p,b){
 open(p);
 requireThat(!route(p).halt,'Pause and record a new decision first.');
 requireThat(['version','task','gap','pass'].every(k=>filled(b[k])),'Enter the task, skill, passing result and version.');
 const version=b.version.trim();
 requireThat(!p.versions.some(v=>v.version===version),'Use a new version for changed work.');
 const prev=current(p);
 p.versions.push({...b,version,date:today(),reviews:{},trials:[],outcomes:{},
  retest:Boolean(prev&&!prev.resolution&&(defects(prev).length||prev.retest))});
}
export function review(p,id,r){
 open(p);
 const v=current(p);
 const hiring=id==='advocate';
 requireThat(v&&(hiring||reviewers.some(([k])=>id===k))&&!v.reviews[id],'Record a new version before replacing a review.');
 if(hiring){
  requireThat(route(p).next==='advocate','Complete the independent checks and retest first.');
  requireThat(filled(r.claim),'Include the claim being tested.');
 }
 requireThat(['pass','fail','dispute'].includes(r.result)&&filled(r.test)&&validURL(r.proof),'Include the result, test and evidence link.');
 requireThat(r.result==='pass'||filled(r.issue),'Name the failing or disputed case.');
 if(hiring&&r.result!=='pass')delete v.resolution;
 v.reviews[id]={...r,date:today(),version:v.version};
}
export function resolve(p,r){
 const v=current(p),s=route(p);
 requireThat(s.next==='disputes'&&!s.failed,'A failed check needs a corrected version.');
 requireThat(reviewers.every(([k])=>v.reviews[k]),'Collect all three reviews first.');
 requireThat(filled(r.test)&&validURL(r.proof),'Include the decision and a proof link.');
 if(!v.resolutions)v.resolutions=v.resolution?[v.resolution]:[];
 v.resolution={...r,date:today()};
 v.resolutions.push(v.resolution);
}
export function pause(p,problem){
 requireThat(p&&!activeIncident(p)&&filled(problem),'Describe the incident first.');
 p.incidents.push({problem,stage:route(p).next,date:today()});
}
export function resume(p,r){
 const alarm=activeIncident(p);
 requireThat(alarm&&r.state==='verified'&&filled(r.proof),'Keep the hold until state and permissions are verified.');
 alarm.recovery={...r,date:today()};
}
export function trial(p,t){
 requireThat(['handoff','approval'].includes(route(p).next),'Resolve all checks first.');
 requireThat(filled(t.guide)&&filled(t.notes)&&['simulation','human'].includes(t.type)&&['unaided','stuck','assisted'].includes(t.result),'Record the guide, tester, outcome and observation.');
 current(p).trials.push({...t,date:today()});
}
