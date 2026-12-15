export const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'}).format(new Date());
export const age=(date,now=today())=>Math.floor((Date.parse(now)-Date.parse(date))/86400000);
export const fields={email:['email','application'],sample:['sample','dm','application']};
export const outcomes=['Open','Declined','Withdrew','Offer','Accepted'];
export function jobKey({company,title,canonical}){
  const clean=t=>t.toLowerCase().replace(/\b(?:repost(?:ed)?|reposting|nyc|new york city|new york|hybrid|on site|remote)\b/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const norm=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  // An explicit canonical title can preserve separately verified geographic variants.
  return norm(company)+' / '+(canonical?norm(canonical):clean(title));
}
export function group(jobs){
  const rows=new Map();
  for(const job of jobs){
    const key=jobKey(job), seen=rows.get(key);
    if(!seen){rows.set(key,{...job});continue}
    const current=(job.live&&!seen.live)||(job.live===seen.live&&job.posted>seen.posted)?job:seen;
    const rounds=[...new Map([...(seen.rounds||[]),...(job.rounds||[])].map(r=>[r.id,r])).values()];
    rows.set(key,{...current,rounds,duplicate:seen.duplicate||job.duplicate});
  }
  return [...rows.values()];
}
function evidence(r,now){
  return r?.id&&age(r.date,now)>=0&&age(r.date,now)<=30&&r.scope?.trim()&&r.note?.trim()&&
    r.links?.some(s=>/^demo:\/\/signal\/[a-z]+\/\d+$/i.test(s));
}
export function matchingSignal(rounds,now=today()){
  return rounds.find(r=>evidence(r,now)&&r.result==='signal'&&/^[a-z0-9_]+$/i.test(r.author||'')&&r.links.includes(r.post)&&
    /^demo:\/\/signal\/[a-z]+\/\d+$/i.test(r.post)&&r.post.split('/')[3].toLowerCase()===r.author.toLowerCase());
}
export function route(rounds,now=today()){
  if(!Array.isArray(rounds))return null;
  const records=rounds.filter(r=>evidence(r,now));
  if(new Set(records.map(r=>r.id)).size<2||new Set(records.map(r=>r.scope.toLowerCase().trim())).size<2)return null;
  if(matchingSignal(records,now))return 'sample';
  // Partial evidence can never become a negative. Only count separately completed checks.
  if(rounds.some(r=>!evidence(r,now)||r.result!=='none'))return null;
  return 'email';
}
export function reminder(s,now=today()){
  return !!s.email&&!s.replied&&!s.interview&&(!s.outcome||s.outcome==='Open')&&age(s.email,now)>=7;
}
export function classify(job,state={},now=today()){
  const path=route(job.rounds,now);
  const block=!job.historyChecked?'History check unavailable':job.duplicate||
    (!job.live?job.problem||'Form needs verification':
      !job.baseVerified||!Number.isInteger(job.floor)||job.floor<100000||!Number.isInteger(job.ceiling)||job.ceiling<job.floor?'Base pay needs verification':
      !job.locationVerified||!(job.area==='NYC'||(job.area==='Remote'&&job.nyEligible===true))?'New York eligibility unclear':
      !job.coding?.trim()||!job.evidence?.trim()?'Coding evidence missing':
      !path?'X evidence incomplete or expired':null);
  const closed=state.outcome&&state.outcome!=='Open';
  const bucket=state.application?'applied':closed?'closed':block?'check':
    path==='sample'&&(!state.sample||(!state.dm&&job.inbox!=='Open'))?'work':'ready';
  return {...job,key:jobKey(job),route:path,bucket,state,block,due:reminder(state,now),age:age(job.posted,now)};
}
export function track(state,field,value,path,now=today()){
  const s={...state};
  if(field==='outcome')s.outcome=value;
  else if(['interview','replied'].includes(field))s[field]=!!value;
  else if(value)s[field]=now;
  else delete s[field];
  if(s.application||s.email||s.dm||s.replied||s.interview||s.outcome&&s.outcome!=='Open')s.via??=path;
  else delete s.via;
  return s;
}
export function summarize(rows){
  const stats=()=>({contacts:0,applied:0,replies:0,interviews:0,offers:0,declines:0,withdrawals:0});
  const result={email:stats(),sample:stats()};
  for(const {route,state:s} of rows){
    const r=result[s.via||route];if(!r)continue;
    if(s.email||s.dm)r.contacts++;
    if(s.application)r.applied++;
    if(s.replied)r.replies++;
    if(s.interview)r.interviews++;
    if(['Offer','Accepted'].includes(s.outcome))r.offers++;
    if(s.outcome==='Declined')r.declines++;
    if(s.outcome==='Withdrew')r.withdrawals++;
  }
  return result;
}
