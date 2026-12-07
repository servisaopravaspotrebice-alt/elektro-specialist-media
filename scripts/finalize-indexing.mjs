import {readdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
export async function finalizeIndexing({dest,origin,locs}){
 const files=(await readdir(dest)).filter(n=>n.endsWith('.html')).sort(), known=new Set(files);
 const aliases=new Map([['servis-spotrebicu.html','index.html'],['mycek-nevypousti-vodu.html','mycka-nevypousti-vodu.html'],['mycek-nenapousti-vodu.html','mycka-nenapousti-vodu.html'],['mycek-nemyje.html','mycka-nemyje-nadobi.html'],['mycek-neohriva-vodu.html','mycka-neohriva-vodu.html'],['mycek-tece.html','mycka-tece.html'],['susicek-nesusi.html','susicka-nesusi.html'],['susicek-netopi.html','susicka-nehreje.html'],['susicek-neotaci-bubnem.html','susicka-netoci-bubnem.html'],['susicek-plna-nadrzka.html','susicka-hlasi-plnou-nadrzku.html'],['susicek-hluci.html','susicka-hluci.html'],['trub-netopi.html','trouba-nehreje.html'],['trub-nepece-rovnomerne.html','trouba-pece-nerovnomerne.html'],['trub-vyhazuje-jistic.html','trouba-vyhazuje-jistic.html'],['trub-nejde-zapnout.html','trouba-nejde-zapnout.html'],['trub-nefunguje-ventilator.html','trouba-nefunguje-ventilator.html'],['indukcnich-desek-nefunguje-zona.html','indukce-nehreje.html'],['indukcnich-desek-nerozpoznava-nadobi.html','indukce-nerozpozna-nadobi.html'],['indukcnich-desek-vypina-se.html','indukce-se-vypina.html']]);
 for(const name of files){const m=name.match(/^servis-(pracek|mycek|susicek|trub|indukcnich-desek)-(.+)\.html$/);if(m){const target='mesto-'+m[2]+'-servis-'+m[1]+'.html';if(known.has(target))aliases.set(name,target);}}
 const url=f=>origin+'/'+(f==='index.html'?'':f);
 // Rewrite advice links only on the four appliance hubs and their matching service pages.
 const advicePages=new Set(['poradna-trub.html','poradna-mycek.html','poradna-susicek.html','poradna-indukcnich-desek.html','servis-trub-praha.html','servis-mycek-praha.html','servis-susicek-praha.html','servis-indukcnich-desek-praha.html']);
 const targetsWithIds=new Map();
 for(const [alias,target] of aliases){
  if(!/^(?:trub|mycek|susicek|indukcnich-desek)-/.test(alias)||!known.has(target))continue;
  const h=await readFile(resolve(dest,target),'utf8');
  targetsWithIds.set(alias,new Set([...h.matchAll(/\sid\s*=\s*(["'])(.*?)\1/gi)].map(m=>m[2])));
 }
 function currentAdviceLinks(h){
  return h.replace(/<a\b[^>]*>/gi,tag=>tag.replace(/(\shref\s*=\s*)(["'])([^"']*)\2/i,(attr,prefix,quote,href)=>{
   if(!/^(?:(?:https:\/\/elektrospecialist\.cz)?\/|\.\/)?[a-z0-9-]+\.html(?:[?#].*)?$/.test(href))return attr;
   const parsed=new URL(href,origin+'/'),alias=parsed.pathname.slice(1);
   if(parsed.origin!==origin||!targetsWithIds.has(alias))return attr;
   if(parsed.hash){
    let fragment;try{fragment=decodeURIComponent(parsed.hash.slice(1));}catch{return attr;}
    if(!targetsWithIds.get(alias).has(fragment))return attr;
   }
   return prefix+quote+'/'+aliases.get(alias)+href.slice(href.indexOf('.html')+5)+quote;
  }));
 }
 const gorenjeCase='<section class="soft" id="pripad-gorenje-praha-4"><div class="wrap"><h2>Z praxe: trouba Gorenje v Praze 4 nehřála shora</h2><p>Horní topné těleso bylo v pořádku. Závadu způsobil přepínač funkcí; po jeho výměně horní ohřev znovu fungoval. Cena tohoto konkrétního zásahu byla 2 130 Kč, nikoli pevná cena za stejný příznak.</p><p><a href="https://elektrospecialist.info/pripady/oprava-trouby-gorenje-prepinac-praha-4.html">Prohlédnout případ a fotografie opravy</a></p></div></section>';
 const indexed=[],excluded=[];
 for(const file of files){
  const p=resolve(dest,file);let h=await readFile(p,'utf8');
  if(!/<head\b/i.test(h)||!/<\/head>/i.test(h)||!/<h1\b/i.test(h)||!/<title\b/i.test(h))throw Error('Missing document metadata '+file);
  if(advicePages.has(file))h=currentAdviceLinks(h);
  if(['trouba-nehreje.html','servis-trub-gorenje-mora.html'].includes(file)&&!h.includes('id="pripad-gorenje-praha-4"')){
   if(!/<\/main>/i.test(h))throw Error('Missing main on '+file);
   h=h.replace(/<\/main>/i,gorenjeCase+'</main>');
  }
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