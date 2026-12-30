// Builds the site at the old address from a checkout of handfeel-ux-library: node build.mjs <library> <out>
// Pages become short forwarding pages. Text files for agents are copied, because not every agent follows a forward.
import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const [from, out] = process.argv.slice(2), OLD = '/handfeel-ui-library', NEW = 'https://mj1618.github.io/handfeel-ux-library';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
// The skill had the old name in its own path too.
const script = `<script>location.replace('${NEW}' + (location.pathname.replace(/^\\/handfeel-ui-library/, '') || '/').replace('/skills/handfeel-ui-library/', '/skills/handfeel-ux-library/') + location.search + location.hash)</script>`;
const page = (file, title) => {
  const to = file === null ? `${NEW}/` : `${NEW}/${file.replace(/(^|\/)index\.html$/, '$1')}`;
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
${file === null ? '' : `<link rel="canonical" href="${esc(to)}">\n`}<meta property="og:title" content="handfeel-ux-library">
<meta property="og:image" content="${NEW}/app/og.png">
${script}
${file === null ? '' : `<noscript><meta http-equiv="refresh" content="0; url=${esc(to)}"></noscript>\n`}<style>body { font: 18px/1.5 system-ui, sans-serif; max-width: 34em; margin: 15vh auto; padding: 0 20px; }</style>
<h1>This library has a new name</h1>
<p>handfeel-ui-library is now <strong>handfeel-ux-library</strong>. This page is at <a href="${esc(to)}">${esc(to)}</a>.</p>
<p>Agents: start at <a href="${NEW}/llms.txt">${NEW}/llms.txt</a>, and use the new address from now on.</p>
</html>
`;
};
const files = readdirSync(from, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.relative(from, path.join(e.parentPath, e.name)).split(path.sep).join('/')).filter((f) => !/(^|\/)(\.git|\.github|node_modules)\//.test(f));
const put = (f, text) => { mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); writeFileSync(path.join(out, f), text); };
let pages = 0, texts = 0;
for (const f of files) {
  if (f.endsWith('.html')) { put(f, page(f, (readFileSync(path.join(from, f), 'utf8').match(/<title>([^<]*)<\/title>/) ?? [])[1] || 'handfeel-ux-library')); pages++; }
  else if (/\.(md|txt|jsonl?)$/.test(f)) { mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); cpSync(path.join(from, f), path.join(out, f)); texts++; }
}
cpSync(path.join(from, 'skills/handfeel-ux-library'), path.join(out, 'skills/handfeel-ui-library'), { recursive: true });
put('404.html', page(null, 'handfeel-ux-library'));
put('.nojekyll', '');
console.log(`${pages} page(s) forward from ${OLD}, ${texts} text file(s) copied`);
