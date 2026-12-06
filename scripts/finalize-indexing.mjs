import {readdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
export async function finalizeIndexing({dest,origin,locs}){
 const files=(await readdir(dest)).filter(n=>n.endsWith('.html')).sort(), known=new Set(files);
 const aliases=new Map([['servis-spotrebicu.html','index.html'],['mycek-nevypousti-vodu.html','mycka-nevypousti-vodu.html'],['mycek-nenapousti-vodu.html','mycka-nenapousti-vodu.html'],['mycek-nemyje.html','mycka-nemyje-nadobi.html'],['mycek-neohriva-vodu.html','mycka-neohriva-vodu.html'],['mycek-tece.html','mycka-tece.html'],['susicek-nesusi.html','susicka-nesusi.html'],['susicek-netopi.html','susicka-nehreje.html'],['susicek-neotaci-bubnem.html','susicka-netoci-bubnem.html'],['susicek-plna-nadrzka.html','susicka-hlasi-plnou-nadrzku.html'],['susicek-hluci.html','susicka-hluci.html'],['trub-netopi.html','trouba-nehreje.html'],['trub-nepece-rovnomerne.html','trouba-pece-nerovnomerne.html'],['trub-vyhazuje-jistic.html','trouba-vyhazuje-jistic.html'],['trub-nejde-zapnout.html','trouba-nejde-zapnout.html'],['trub-nefunguje-ventilator.html','trouba-nefunguje-ventilator.html'],['indukcnich-desek-nefunguje-zona.html','indukce-nehreje.html'],['indukcnich-desek-nerozpoznava-nadobi.html','indukce-nerozpozna-nadobi.html'],['indukcnich-desek-vypina-se.html','indukce-se-vypina.html']]);
 for(const name of files){const m=name.match(/^servis-(pracek|mycek|susicek|trub|indukcnich-desek)-(.+)\.html$/);if(m){const target='mesto-'+m[2]+'-servis-'+m[1]+'.html';if(known.has(target))aliases.set(name,target);}}
 const url=f=>origin+'/'+(f==='index.html'?'':f);
 const indexed=[],excluded=[];
 for(const file of files){
  const p=resolve(dest,file);let h=await readFile(p,'utf8');
  if(!/<head\b/i.test(h)||!/<\/head>/i.test(h)||!/<h1\b/i.test(h)||!/<title\b/i.test(h))throw Error('Missing document metadata '+file);
  const target=aliases.get(file);
  if(target&&!known.has(target))throw Error('Missing canonical target '+target);
  const privatePage=/^(?:admin|login|test|preview|404)(?:[-.]|$)/i.test(file);
  const allow=!target&&!privatePage;
  h=h.replace(/<meta\b[^>]*\bname\s*=\s*["'](?:robots|googlebot)["'][^>]*>/gi,'').replace(/<link\b[^>]*\brel\s*=\s*["']canonical["'][^>]*>/gi,'');
  h=h.replace(/<\/head>/i,'<meta name="robots" content="'+(allow?'index,follow':'noindex,follow')+'"><link rel="canonical" href="'+url(target||file)+'"></head>');
  await writeFile(p,h);
  if(allow)indexed.push(url(file));else excluded.push({file,target:target||'private'});
 }
 locs.splice(0,locs.length,...indexed);
 console.log('Final public indexing: '+indexed.length+' eligible URLs; '+excluded.length+' duplicate/private exclusions. '+JSON.stringify(excluded));
}