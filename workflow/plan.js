export const models = {astra:'Astra 6.3',sol:'Sol 6.2',opus:'Opus 5.5',sonnet:'Sonnet 5.5',fable:'Fable 5.2',grok:'Grok',larry:'Larry'};

export const staffing = {
  groups:[['Research',2],['Design',1],['Build',4],['Independent review',3],['Hiring review',1],['Opening hooks',1]],
  optional:['Missed prospects','CRM import checks','Mobile accessibility','Clean setup test']
};
export const plan = [
 {id:'orchestration',title:'Orchestrator',reviewed:true,roles:[['Team lead','astra']],
  note:'I use Astra 6.3 to assign work, track corrections and verify delivery. I choose the target and make the final call.'},
 {id:'research',title:'Research',reviewed:true,roles:[['Company sources','sol'],['X hiring posts','grok']],
  note:'Verify the employer listing, application and the hiring poster’s open DMs before a custom build.'},
 {id:'design',title:'Design and build',reviewed:true,roles:[['Designer','astra'],['Builder','astra']],
  note:'Keep ownership clear when multiple builders work in parallel.'},
 {id:'evidence',title:'Independent review',reviewed:true,roles:[['Blind evidence review','astra'],['Technical reviewer','opus'],['Security reviewer','astra']],
  note:'I chose Opus 5.5 for technical review and two fresh Astra 6.3 sessions for evidence and security. Keep both separate from the builder and each other. Give the evidence reviewer the original sources and finished work without prior grades or reviews. Check both wrong matches and missed cases.'},
 {id:'disputes',title:'Resolve and retest',reviewed:true,roles:[['Review disputes','fable']],
  note:'I chose Fable 5.2 to resolve disagreements against the evidence and verify fixes. Reproduce the original failure and test a negative case after the builder corrects it. '},
 {id:'incident',title:'Incident recovery',reviewed:true,roles:[['Recovery lead','sol']],
  note:'I chose Sol 6.2 for incident recovery. Check current state and authorization before retrying. If the outcome is unknown, pause writes and escalate. Verify the result and explain the recovery steps.'},
 {id:'advocate',title:'Hiring manager review',reviewed:true,roles:[['Hiring manager review','astra']],
  note:'I chose a fresh Astra 6.3 session for a skeptical hiring review. Use the job description, demo and candidate materials alone. Keep builder notes and previous grades out. This is a simulated review, not employer feedback.'},
 {id:'handoff',title:'Handoff and outreach',reviewed:true,roles:[['Customer guide','sol'],['Full draft','astra'],['Opening line','sonnet']],
  note:'Sol 6.2 writes the customer guide. Sonnet 5.5 suggests three opening hooks. Astra 6.3 uses the strongest one in a single draft for me. Label simulations clearly, give the reader a specific test to try and link the repo before the demo. I send messages myself.'},
 {id:'approval',title:'Final decision',roles:[['Publication and outreach','larry']],
  note:'I choose the target, approve each release and handle outreach. Completing this checklist never grants permission.'}
];
