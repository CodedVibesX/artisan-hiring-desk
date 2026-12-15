const paths={
 orchestration:'M21 12a9 9 0 1 1-9-9 M17 12a5 5 0 1 1-5-5 M12 12l9-9 M16 4v4h4',
 research:'M16.5 10a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0 M15 15l6 6 M7 10l2 2 4-4',
 design:'M12 2 2 7l10 5 10-5z M2 12l10 5 10-5 M2 17l10 5 10-5',
 evidence:'M9 4H5v17h14V4h-4 M9 2h6v5H9z M8 14l3 3 5-6',
 disputes:'M12 3v18 M6 21h12 M3 7l9-2 9 2 M5 7l-3 7a4 4 0 0 0 6 0z M19 7l-3 7a4 4 0 0 0 6 0z',
 incident:'M3 4v6h6 M3 10a9 9 0 1 1 2 8 M12 7v5l3 2',
 advocate:'M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M2 21v-2q0-5 8-5h1 M14 17l3 3 5-6',
 handoff:'M2 10 22 2l-8 20-4-8z M10 14 22 2',
 approval:'M4 22V3 M4 4c5-5 10 4 16-1v11c-6 5-11-4-16 1',
 Employer:'M3 21h18 M5 21V3h10v18 M15 10h4v11 M9 7h2 M9 11h2 M9 15h2',
 'X contact':'M3 3h18v14H9l-6 5z M7 8h10 M7 12h6',
 Designer:'M3 21l1-6L17 2l5 5L9 20z M14 5l5 5 M4 15l5 5',
 Builders:'M7 6l-5 6 5 6 M17 6l5 6-5 6 M14 3l-4 18',
 Sources:'M9 4H4v16h16V4h-5 M8 12l3 3 5-6',
 Engineering:'M4 4h16a1 1 0 0 1 1 1v14H3V5a1 1 0 0 1 1-1 M7 9l3 3-3 3 M13 15h4',
 Security:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M8 11l3 3 5-6',
 Guide:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 Draft:'M6 2h8l5 5v15H5V2z M14 2v6h5 M9 12h6 M9 16h4',
 Hooks:'M3 5h7v8q0 5-6 6 M3 5v7h7 M14 5h7v8q0 5-6 6 M14 5v7h7'
};
export function icon(key){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 const path=document.createElementNS(ns,'path');
 for(const [attr,value] of Object.entries({viewBox:'0 0 24 24',width:22,height:22,fill:'none',stroke:'currentColor','stroke-width':1.85,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false'}))svg.setAttribute(attr,value);
 path.setAttribute('d',paths[key]);svg.append(path);return svg;
}
