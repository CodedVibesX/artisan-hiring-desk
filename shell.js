export const tabs = new Map([
  ['desk', 'Desk'], ['apply','Apply Now'], ['mission', 'Mission Control'], ['command', 'Command Center'],
  ['usage', 'Usage'], ['samples', 'Work Samples'], ['skills', 'Skills'], ['agents', 'Agents'],
  ['workflow','Workflow'],
]);
const icons = {
  desk:'M3 4h18v16H3z M3 9h18 M10 9v11',
  apply:'M5 3h14v18H5z M8 12l3 3 5-6',
  mission:'M2 12h5l3-9 4 18 3-9h5',
  command:'M4 6l6 6-6 6 M13 18h7',
  usage:'M4 20v-6 M12 20V4 M20 20V9',
  samples:'M3 7h18v13H3z M8 7V4h8v3 M3 12h18 M10 12v2h4v-2',
  workflow:'M9 3h6v5H9z M12 8v4 M5 16v-4h14v4 M2 16h6v5H2z M16 16h6v5h-6z',
  agents:'M9 7a3 3 0 1 0 0 .1 M3 20v-3a6 5 0 0 1 12 0v3 M16 5a3 3 0 0 1 0 6 M18 14q3 1 3 6',
  skills:'M12 3l10 5-10 5L2 8z M2 12l10 5 10-5 M2 16l10 5 10-5'
};
export function icon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const path = document.createElementNS(svg.namespaceURI,'path');
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('viewBox','0 0 24 24');
  path.setAttribute('d',icons[id]);
  svg.append(path);
  return svg;
}
export function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (/^on/i.test(k)) {
        if (typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
      }
      else node.setAttribute(k, v === true ? '' : String(v));
    }
    for (const c of children.flat()) if (c != null && c !== false) node.append(c.nodeType ? c : document.createTextNode(String(c)));
    return node;
  }
