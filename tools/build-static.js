// Regenerates the static (SEO / no-JS fallback) project cards in index.html
// from data/content.json.  Usage:  node tools/build-static.js
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data', 'content.json'), 'utf8'));
const htmlPath = path.join(root, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const LABELS = { 'can-ho': 'Căn Hộ', 'biet-thu': 'Biệt Thự', 'thuong-mai': 'Thương Mại', 'van-phong': 'Văn Phòng' };
const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';

const active = data.projects.filter(p => p.status !== 'hidden');
const cards = active.map(p => {
  const cls = ['pm-card', p.size || ''].filter(Boolean).join(' ');
  const badge = p.badge ? `<span class="pm-badge">${esc(p.badge)}</span>` : '';
  return `        <article class="${cls}" data-cat="${esc(p.cat)}" data-project-id="${esc(p.id)}" tabindex="0" role="button" aria-label="Xem công trình ${esc(p.name)}">` +
    `<div class="pm-img-wrap"><img src="${esc(p.img)}" alt="${esc(p.name)}" class="pm-img" loading="lazy" decoding="async" width="600" height="600"/>${badge}` +
    `<div class="pm-overlay"><span class="pm-view-btn">${ICON}</span></div></div>` +
    `<div class="pm-info"><span class="pm-cat">${esc(p.type || LABELS[p.cat])}</span><h3 class="pm-title">${esc(p.name)}</h3>` +
    `<div class="pm-footer"><span class="pm-loc">📍 ${esc(p.loc)}</span><span class="pm-cta">Xem chi tiết →</span></div></div></article>`;
}).join('\n');

const START = '<!--STATIC_PROJECTS-->';
const END = '<!--/STATIC_PROJECTS-->';
const block = `${START}\n${cards}\n        ${END}`;
if (html.includes(END)) {
  html = html.replace(new RegExp(START + '[\\s\\S]*?' + END), block);
} else {
  html = html.replace(START, block);
}

// filter counts
const count = (c) => active.filter(p => p.cat === c).length;
html = html.replace(/(id="filter-all">Tất Cả <span class="filter-count">)\d+/, `$1${active.length}`);
for (const c of Object.keys(LABELS)) {
  html = html.replace(new RegExp(`(id="filter-${c}">[^<]+<span class="filter-count">)\\d+`), `$1${count(c)}`);
}

fs.writeFileSync(htmlPath, html, 'utf8');
console.log(`Static projects rebuilt: ${active.length} cards`);
