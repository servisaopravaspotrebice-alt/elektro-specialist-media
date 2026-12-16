import {readFile, readdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const applianceAlt = {
 'pracky.webp':'Pračka s otevřenými dvířky',
 'mycky.webp':'Myčka nádobí',
 'susicky.webp':'Sušička prádla',
 'trouby.webp':'Elektrická trouba',
 'indukce.webp':'Indukční varná deska',
};

export async function cleanPublicVisualCopy(dest) {
 let changed = 0;
 for (const entry of await readdir(dest, {withFileTypes:true})) {
  if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
  const file = resolve(dest,entry.name);
  const old = await readFile(file,'utf8');
  const html = old
    .replace(/<div class="visual-note">\s*<span>Ilustrační snímek \(AI\)<\/span>(?:\s*<span>Diagnostika · Opravy<\/span>)?\s*<\/div>/g,'')
    .replace(/<img\b[^>]*\balt="[^"]*ilustrační[^"]*"[^>]*>/gi, image => {
      const file = image.match(/\bsrc="(?:[^"]*\/)?([^"/]+)"/)?.[1];
      if (!applianceAlt[file]) throw Error('Review image caption on '+entry.name);
      return image.replace(/\balt="[^"]*"/, 'alt="'+applianceAlt[file]+'"');
    })
    .replace(/(<script\b[^>]*\bsrc="\/?events\.js)(")/g,'$1?v=20261217-visual$2');
  if (/Ilustrační snímek|ilustrační zobrazení|vytvořen[ýáo] pomocí AI|\(AI\)/i.test(html)) throw Error('Review remaining visual text on '+entry.name);
  if (html !== old) {await writeFile(file,html); changed++;}
 }
 console.log('Clean public image copy and refresh script on '+changed+' pages.');
}
