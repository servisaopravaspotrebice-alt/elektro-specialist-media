import {readFile,readdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

// Do not block the first paint on a second network round trip for style.css.
// The shared cascade remains in one source and is rendered in its original order.
export async function inlinePublicStyles(dest) {
 const css = await readFile(resolve(dest,'style.css'),'utf8');
 if (/<\/style|@import\b|\burl\s*\(/i.test(css)) throw Error('Review stylesheet before embedding external dependencies');
 const link = /<link rel="stylesheet" href="\/?style\.css">/g;
 let count = 0;
 for(const f of await readdir(dest,{withFileTypes:true})) {
  if(!f.isFile()||!f.name.endsWith('.html'))continue;
  const file=resolve(dest,f.name), html=await readFile(file,'utf8');
  const updated=html.replace(link,()=>'<style id="site-style">'+css+'</style>');
  if (updated!==html){await writeFile(file,updated);count++;}
 }
 console.log('Embedded the first-paint stylesheet on '+count+' pages.');
}
