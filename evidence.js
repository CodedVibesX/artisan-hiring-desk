export const stories=[
 ['Workflows without code welcome','Help customers turn repetitive marketing tasks into agents, then evaluate how well they work.','Compare two agent runs on the same brief. Show where each answer came from and how a reviewer could catch an unsupported claim.',0,'direct'],
 ['No coding required','Help customers design simulations and decide how to check their results. Scripting is optional.','Give a customer a short evaluation guide that compares a simulated decision with known evidence.',0,'direct'],
 ['Technical partner available','Route demo requests to the right rep and turn event interest into booked meetings. Coding expectations are unclear.','Route a test request twice. Show why only one meeting should reach the sales team.',1,'direct'],
 ['API knowledge required','Build automations for IT teams. New York is one of several locations and has its own salary range.','Show what happens if a system grants access but loses the confirmation. Verify the grant before trying again.',1,'sample'],
 ['Production AI tools required','Automate sales workflows and help reps spend less time moving data between tools.','Review expansion signals and compare the exported accounts before and after rejecting a weak match.',2,'sample'],
 ['Technical setup required','Help customers set up sales workflows, test prompts and launch AI products across their teams.','Give a sales manager a way to inspect incomplete lead data before it enters their CRM.',3,'hold']
]
export const work=[
 ['Agent search study','exa-agentsearch','exa_tiles','5,640 recorded runs','I compared which search tools an agent chose when I changed its instructions. Inspect the run counts behind the comparison.',['AI evaluation','Research','Test design']],
 ['Temporary Access Lab','temporary-access-lab','','10 IT scenarios','Retrying a grant after a lost confirmation can leave extra access open. Compare a blind retry with a status check in this simulation.',['API testing','Access controls','Recovery','Test design']],
 ['Nextunit','nextunit','nextunit','162 accounts reviewed by the workflow','The workflow found 52 potential expansion leads. Reject a weak match and see the CRM export change.',['Lead qualification','CRM workflows','Research']],
 ['Priormap','priormap','priormap_dots','Contact quality','See how missing data changes which contacts a sales team can use.',['Lead qualification','CRM workflows','Data quality']],
 ['Preopen','preopen','preopen_route','1,825 proposed stops','Turn public permit records into routes and inspect what the workflow kept out of the sales export.',['Lead qualification','CRM workflows','Data quality']],
 ['Trustline','trustline','trustline_dates','Source verification','Compare two sources before using a date in a conversation with a prospect.',['Data quality','Research']]
]
export const routes={sample:'Work sample',direct:'Apply directly',hold:'Needs checking'}
export const stages=['Role check','X research','Monid','My decision']
export const taskNames={sample:'Work sample',dm:'DM',application:'Application',email:'Email'}
export const actions=['Check the listing','Review hiring signals','Preview a Monid search','Prepare a checklist']
export const symbols={
 search:'M15.5 15.5 21 21 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
 verify:'M12 2 3.5 5v6c0 5 3.5 8.5 8.5 11 5-2.5 8.5-6 8.5-11V5Z M8 11.5 11 14.5 16.5 9',
 signal:'M4 4 16 21h4L8 4Z M4 21l6.8-8M13.5 10 19 4',
 people:'M8 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M1.5 21v-1a6.5 5 0 0 1 13 0v1 M15 4a4 4 0 0 1 0 8M17 15c3 0 5 2 5 5v1',
 route:'M5 21V4m0 13C6 10 17 14 18 4m-4 3 4-4 4 4M2 7l3-4 4 4',
 link:'M5 19 19 5 M6 5h13v13',
 pin:'M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 brief:'M2 7h20v13H2zM8 7V4h8v3M2 12h20M10 12v2h4v-2',
 coins:'M3 6h18v12H3zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M6 12h.1M18 12h.1',
 play:'M6 4l13 8-13 8Z',tick:'M4 12 9 17 20 6',
 book:'M5 3h14v18l-7-5-7 5Z',arrow:'M4 12h16M14 6l6 6-6 6',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2'
}
