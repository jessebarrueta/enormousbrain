// Framework-independent, static masthead. Consumers ship the rendered HTML and
// identical eb-brand.css / eb-brand.js copies so no cross-site request is needed.
export const projects = [
  ['plunk', 'PLUNK! Towers', '/#PLUNK-Towers', 'Build a song one block at a time on Roblox'],
  ['greyson', 'Greyson Land', '/#Greyson-Land', 'A playground for Rex and plush friends on Roblox'],
  ['claudia', 'Claudia’s Claw Machine', '/#Claudias-Claw-Machine', 'A plush-toy escape game on Roblox'],
  ['amp', 'Amp Playground', '/amp-playground/', 'Guitar effects & plug-ins'],
  ['vocal', 'Vocal Playground', '/vocal-playground/', 'Vocal tuning, synth & vocoder'],
  ['organism', 'Organism', '/organism/', 'Physical vocal synthesizer'],
  ['robot', 'Lil Bot', '/lil-bot/', 'Robot studio & build'],
  ['rover', 'Rover / Singing Friend', '/singing-friend', 'Singing robot playground'],
  ['amps', 'QUAD & amp concepts', '/amps/', 'Hardware concepts & interest list'],
];
const home = 'https://enormousbrain.com';
const escape = (value) => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
export function projectHeader({ project = 'home', title = '', links = [], controls = '', extra = '', className = '', heading = false } = {}) {
  const brand = `<a class="eb-brand" href="${home}/" aria-label="Enormous Brain — Jesse Barrueta home"><span class="eb-brand-mark" aria-hidden="true"></span><span class="eb-wordmark"><strong>enormous brain</strong><small>Jesse Barrueta</small></span></a>`;
  const menu = `<details class="eb-projects"><summary>Projects <svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4"/></svg></summary><nav aria-label="Enormous Brain projects"><a class="eb-all-projects" href="${home}/#Selected-Work">All projects<small>Enormous Brain by Jesse Barrueta</small></a>${projects.map(([id, name, path, detail]) => `<a href="${home}${path}"${id === project ? ' aria-current="location"' : ''}>${escape(name)}<small>${escape(detail)}</small></a>`).join('')}${project === 'home' ? links.map(([name, url]) => `<a href="${escape(url)}">${escape(name)}</a>`).join('') : `<a href="${home}/#Contact">Say hello</a>`}</nav></details>`;
  const local = links.length ? `<nav class="eb-local-nav${project === 'home' ? ' eb-home-nav' : ''}" aria-label="${escape(title || 'Website')} navigation">${links.map(([label, url]) => `<a href="${escape(url.startsWith('/') ? home + url : url)}">${escape(label)}</a>`).join('')}</nav>` : '';
  const label = title ? `<${heading ? 'h1' : 'span'} class="eb-project-name">${escape(title)}</${heading ? 'h1' : 'span'}>` : '';
  const context = project === 'home' ? local : `<div class="eb-project-context">${label}${controls}${local}</div>`;
  return `<!-- eb:header:start -->\n<header class="eb-header ${escape(className)}"><div class="eb-header-row">${brand}${context}${menu}</div>${extra}</header>\n<!-- eb:header:end -->`;
}
