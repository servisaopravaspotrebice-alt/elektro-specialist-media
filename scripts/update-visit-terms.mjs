import {readFile, readdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const heading = 'Obvyklý termín výjezdu';
const short = 'Obvykle v den objednání nebo následující den.';
const usual = 'Technik obvykle přijede v den objednání nebo následující den.';
const confirm = 'Přesný termín výjezdu potvrdíme podle adresy a dostupnosti technika.';

const replacements = [
 ['<strong class="emergency-arrival">Termín dle dostupnosti</strong>', '<strong class="emergency-arrival">Domluvte naléhavý výjezd</strong>'],
 ['Termín výjezdu potvrdíme podle dostupnosti.', short + ' Přesný termín potvrdíme při domluvě.'],
 ['Termín dle dostupnosti', heading],
 ['Termín výjezdu dle dostupnosti.', short],
 ['Termín v Praze potvrdíme telefonicky', short],
 ['Termín výjezdu potvrdíme telefonicky', short + ' Přesný termín potvrdíme telefonicky'],
 ['Praha: dle dostupnosti', 'Praha: obvyklý termín výjezdu'],
 ['Středočeský kraj: dle dostupnosti', 'Středočeský kraj: obvyklý termín výjezdu'],
 ['Termín příjezdu potvrdíme telefonicky.', usual + ' Přesný termín potvrdíme telefonicky.'],
 ['Termín příjezdu dle dostupnosti', 'Domluvte termín výjezdu'],
 ['V Praze termín příjezdu potvrdíme podle adresy a dostupnosti technika.', usual + ' ' + confirm],
 ['Ve Středočeském kraji termín výjezdu potvrdíme individuálně podle dostupnosti.', usual + ' ' + confirm],
 ['Ve Středočeském kraji termín výjezdu potvrdíme individuálně.', usual + ' ' + confirm],
 ['Praha a Středočeský kraj: termín výjezdu potvrdíme podle adresy a dostupnosti technika.', usual + ' ' + confirm],
 ['Praha a Středočeský kraj: termín podle dostupnosti.', 'Praha a Středočeský kraj: výjezd obvykle v den objednání nebo následující den.'],
 ['Středočeský kraj: termín podle dostupnosti.', 'Středočeský kraj: výjezd obvykle v den objednání nebo následující den.'],
 ['Termín potvrdíme podle adresy, typu závady a aktuální dostupnosti technika.', usual + ' ' + confirm],
 ['Termín výjezdu potvrdíme podle adresy, typu závady a aktuální dostupnosti technika.', usual + ' ' + confirm],
 ['Termín návštěvy závisí na adrese a dostupnosti technika.', usual + ' ' + confirm],
 ['Termín výjezdu závisí na aktuální dostupnosti technika.', usual + ' ' + confirm],
 ['Výjezd je zdarma a termín potvrdíme podle adresy a dostupnosti technika.', 'Výjezd je zdarma. ' + usual + ' ' + confirm],
 ['Možnost výjezdu, termín a podmínky potvrdíme podle adresy a dostupnosti technika.', 'Pokud je výjezd na vaši adresu možný, technik obvykle přijede v den objednání nebo následující den. Termín a podmínky potvrdíme předem.'],
 ['Sdělíme orientační cenu a termín výjezdu potvrdíme podle adresy a dostupnosti technika.', 'Sdělíme orientační cenu a domluvíme přesný čas výjezdu.'],
 ['Termín potvrdíme podle přesné adresy a dostupnosti technika.', usual + ' ' + confirm],
 ['Termín potvrdíme po ověření adresy a dostupnosti technika.', usual + ' ' + confirm],
 ['Termín výjezdu technika potvrdíme podle adresy a dostupnosti.', usual + ' ' + confirm],
 ['Termín potvrdíme podle dostupnosti.', usual + ' ' + confirm],
 ['Přesný termín závisí na adrese a dostupnosti technika.', usual + ' ' + confirm],
 ['Termín domlouváme individuálně.', 'Výjezd obvykle v den objednání nebo následující den.'],
 ['Telefonické objednávky denně 8:00–23:00, termín podle dostupnosti technika.', 'Telefonické objednávky denně 8:00–23:00. ' + usual],
];

export async function updateVisitTerms(dest) {
 let changed = 0;
 for (const e of await readdir(dest, {withFileTypes:true})) {
  if (!e.isFile() || !e.name.endsWith('.html')) continue;
  const file = resolve(dest, e.name);
  const old = await readFile(file, 'utf8');
  let html = old;
  for (const [from,to] of replacements) html = html.replaceAll(from, to);
  const landing = /^(?:index|servis-spotrebicu|servis-mesta|servis-praha-obvody|servis-spotrebicu-brno|mesto-.+-servis-(?:pracek|mycek|susicek|trub|indukcnich-desek)|servis-(?:pracek|mycek|susicek|trub|indukcnich-desek)-.+|opravy-spotrebicu-praha-\d+)\.html$/;
  if (landing.test(e.name)) {
   const hero = /<main\b[^>]*>\s*<section\b[^>]*>[\s\S]*?<\/h1>/;
   if (!hero.test(html)) throw Error('Visit notice: missing landing hero in ' + e.name);
   if (!html.match(hero)[0].includes(short)) {
    const extended = /(?:karlovy-vary|liberec|plzen|brno)-servis-|^servis-spotrebicu-brno\./.test(e.name);
    const note = extended
     ? 'Pokud je výjezd na vaši adresu možný, technik obvykle přijede v den objednání nebo následující den. Termín potvrdíme předem.'
     : usual + ' Přesný termín potvrdíme při domluvě.';
    html = html.replace(hero, block => block + '<p class="service-hours visit-term"><strong>' + heading + ':</strong> ' + note + '</p>');
   }
  }
  html = addLocalCoverage(html, e.name);
  if (html !== old) { await writeFile(file,html); changed++; }
 }
 console.log('Usual technician visit time updated on ' + changed + ' pages.');
}

// Service coverage is display copy. Keep city names used for search filters,
// lead routing, addresses, breadcrumbs, and historical jobs unchanged.
function addLocalCoverage(html, name) {
 const category = '(?:pracek|mycek|susicek|trub|indukcnich-desek)';
 const city = new RegExp('^mesto-.+-servis-' + category + '\\.html$').test(name);
 const alias = new RegExp('^servis-' + category + '-.+\\.html$').test(name)
   && /<link rel="canonical" href="https:\/\/elektrospecialist\.cz\/mesto-.+-servis-[a-z-]+\.html">/.test(html);
 const brno = name === 'servis-spotrebicu-brno.html';
 const prague = name === 'index.html' || new RegExp('^servis-' + category + '-praha\\.html$').test(name);
 const extend = text => /\ba okolí\b/.test(text) ? text : text.trimEnd().replace(/[.!]$/, '') + ' a okolí';
 if (city || alias || brno || prague) {
  function titleCoverage(s) {
   if (name === 'index.html') return s.replace('v Praze', 'v Praze a okolí');
   return s.replace(/^(.*?)(\s*\|.*)?$/, (_, label, suffix) => extend(label) + (suffix || ''));
  }
  html = html.replace(/<h1(\s[^>]*)?>([\s\S]*?)<\/h1>/i, (_, attrs, content) => {
   if (name === 'index.html') content = content.replace('v Praze', 'v Praze a okolí');
   else if (/<span[^>]*>[^<]+<\/span>\s*$/.test(content)) {
    content = content.replace(/(<span[^>]*>)([^<]+)(<\/span>\s*)$/, (_, open, value, close) => open + extend(value) + close);
   } else content = extend(content);
   return '<h1' + (attrs || '') + '>' + content + '</h1>';
  }).replace(/<title>([^<]+)<\/title>/, (_, title) => '<title>' + titleCoverage(title) + '</title>');
 }
 if (name === 'servis-mesta.html') {
  html = html.replace(/(data-city-name="[^"]+"[^>]*>\s*<h2>)([^<]+)(<\/h2>)/g, (_, open, city, close) => open + extend(city) + close);
  html = html.replace(/<h3>(Karlovy Vary|Liberec|Plzeň|Brno)<\/h3>/g, (_, city) => '<h3>' + extend(city) + '</h3>');
 }
 return html;
}
