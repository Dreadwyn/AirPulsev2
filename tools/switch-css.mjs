import { readFileSync, writeFileSync } from 'node:fs';
const f = 'public/index.html';
let h = readFileSync(f, 'utf8');
h = h.replace(/<script src="https:\/\/cdn\.tailwindcss\.com[^>]*><\/script>\n?/, '');
if (!h.includes('css/tailwind.css')) h = h.replace('<link href="css/styles.css"', '<link href="css/tailwind.css" rel="stylesheet"/>\n<link href="css/styles.css"');
writeFileSync(f, h);
console.log('index.html now uses css/tailwind.css');
