import {cp,mkdir,readFile,writeFile,readdir,rm} from 'node:fs/promises';
import {resolve} from 'node:path';
import {auditSite} from './audit-site.mjs';
// Safe preview by default. Production requires a verified HTTPS domain and explicit switch.
// Publish dist/ on a separate production service; never enable indexing of public/ preview.
const origin=process.env.PUBLIC_SITE_ORIGIN||'';
const production=process.env.ENABLE_PUBLIC_INDEXING==='1';
if(!production)console.log('Production staging: indexing remains disabled until custom domain is verified');
const url=new URL(origin);
if(url.protocol!=='https:'||url.pathname!=='/'||url.search||url.hash||url.username||url.password||url.hostname.endsWith('.onrender.com'))throw Error('Use a verified custom HTTPS domain');
const report=await auditSite();
if(report.byKind.broken_local_link||report.byKind.javascript_syntax||report.byKind.invalid_jsonld)throw Error('Fix release audit errors before public indexing');
const source=resolve('public'),dest=resolve('dist');await rm(dest,{recursive:true,force:true});await cp(source,dest,{recursive:true});
const approved=new Set(['index.html','servis-pracek-praha.html','servis-mycek-praha.html','servis-susicek-praha.html','servis-trub-praha.html','servis-indukcnich-desek-praha.html','servis-pracek-stredocesky-kraj.html','servis-mycek-stredocesky-kraj.html','servis-susicek-stredocesky-kraj.html','servis-trub-stredocesky-kraj.html','servis-indukcnich-desek-stredocesky-kraj.html','servis-mesta.html','havarijni-servis.html','kontakt-firma.html','podminky-servisu.html','reklamace.html','ochrana-osobnich-udaju.html','realizace.html']);
// Main domain opens the complete service catalogue; preserve the washing-machine landing page.
const oldIndex=await readFile(resolve(dest,'index.html'),'utf8');
const hub=await readFile(resolve(dest,'servis-spotrebicu.html'),'utf8');
await writeFile(resolve(dest,'servis-pracek-praha.html'),oldIndex);
await writeFile(resolve(dest,'index.html'),hub);
// Curated, page-specific search metadata and useful pricing context on production only.
const commercialSeo={
  "index.html": {
    "title": "Servis domácích spotřebičů Praha | Elektro Specialist",
    "desc": "Opravy praček, myček, sušiček, trub a indukčních desek v Praze a okolí. Výjezd zdarma, diagnostika zdarma při opravě. Volejte 770 644 383."
  },
  "servis-pracek-praha.html": {
    "title": "Oprava praček Praha – servis praček | Elektro Specialist",
    "desc": "Pračka nepere, neodstřeďuje, teče nebo nevypouští vodu? Servis praček v Praze, výjezd zdarma a diagnostika zdarma při opravě. Domluvte termín.",
    "heading": "Jak se stanovuje cena opravy pračky?",
    "body": "Rozhoduje příčina závady, nikoli jen její projev. U nevypouštění může jít o ucpání nebo vadné čerpadlo, u hlučného bubnu o mechanickou závadu. Pro orientační posouzení nám sdělte model, zda pračka dokončí program a zda v bubnu zůstává voda. Při větší opravě porovnejte nabídku se stářím pračky a cenou náhrady."
  },
  "servis-mycek-praha.html": {
    "title": "Oprava myček nádobí Praha | Elektro Specialist",
    "desc": "Myčka nemyje, nevypouští, nenapouští nebo teče? Servis myček v Praze. Výjezd zdarma, diagnostika zdarma při opravě. Domluvte termín.",
    "heading": "Co ovlivňuje cenu opravy myčky?",
    "body": "Důležitý je přesný model, typ instalace a fáze programu, ve které se závada projeví. Jiný postup vyžaduje ucpaný odtok a jiný závada oběhového čerpadla nebo ohřevu. U vestavné myčky pomůže informace o přístupu ke spotřebiči. Při objednání uveďte i případný chybový kód."
  },
  "servis-susicek-praha.html": {
    "title": "Oprava sušiček prádla Praha | Elektro Specialist",
    "desc": "Sušička nesuší, zastavuje se nebo hlučí? Servis sušiček v Praze. Výjezd zdarma, diagnostika zdarma při opravě. Kontaktujte technika.",
    "heading": "Co rozhoduje o ceně opravy sušičky?",
    "body": "U sušičky je důležité rozlišit typ s tepelným čerpadlem a jiný kondenzační model. Dlouhé sušení může souviset s prouděním vzduchu, snímáním vlhkosti nebo závadou ohřevu. Nahlaste, zda se buben otáčí, zda se prádlo zahřívá a jestli se objeví hlášení o nádržce. Zásah do chladivového okruhu patří odbornému servisu."
  },
  "servis-trub-praha.html": {
    "title": "Oprava elektrických trub Praha | Elektro Specialist",
    "desc": "Trouba nepeče, nehřeje nebo nefunguje ventilátor? Servis elektrických trub v Praze. Výjezd zdarma, diagnostika zdarma při opravě.",
    "heading": "Jak se určuje cena opravy elektrické trouby?",
    "body": "Při poptávce popište, zda nefunguje horní, dolní nebo horkovzdušný ohřev a zda reaguje ovládání. Cena závisí na vadné součásti, modelu a přístupu k vestavnému spotřebiči. Pokud trouba vyhazuje jistič nebo jiskří, dále ji nepoužívejte. Nezasahujte do pevného elektrického připojení."
  },
  "servis-indukcnich-desek-praha.html": {
    "title": "Oprava indukčních desek Praha | Elektro Specialist",
    "desc": "Indukce neohřívá, nerozpozná nádobí nebo hlásí chybu? Servis indukčních desek v Praze. Výjezd zdarma, diagnostika zdarma při opravě.",
    "heading": "Co ovlivňuje cenu opravy indukční desky?",
    "body": "Pro posouzení závady je důležité, zda nefunguje jedna zóna nebo celá deska, jaký kód se zobrazuje a zda potíže začaly po instalaci. Náklady se liší podle toho, zda jde o ovládání, napájení či výkonovou elektroniku. Při prasklém skle, jiskření nebo vybavování jističe desku nepoužívejte a neodstraňujte kryty."
  }
};
const escapeHtml=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function applyCommercialSeo(h,name){
 const item=commercialSeo[name];if(!item)return h;
 const title=escapeHtml(item.title),description=escapeHtml(item.desc);
 h=h.replace(/<title>[^<]*<\/title>/i,'<title>'+title+'</title>')
 .replace(/<meta\s+name=["']description["'][^>]*>/i,'<meta name="description" content="'+description+'">')
 .replace(/<meta\s+property=["']og:title["'][^>]*>/i,'<meta property="og:title" content="'+title+'">')
 .replace(/<meta\s+property=["']og:description["'][^>]*>/i,'<meta property="og:description" content="'+description+'">');
 if(item.heading&&!h.includes('id="cena-opravy-info"')){
  const section='<section class="soft" id="cena-opravy-info"><div class="wrap"><h2>'+escapeHtml(item.heading)+'</h2><p>'+escapeHtml(item.body)+'</p><p>Výjezd je zdarma. Diagnostiku při schválené a provedené opravě neúčtujeme samostatně. Při odmítnutí opravy může být diagnostika zpoplatněna; podmínky sdělíme před objednáním.</p><p><a href="podminky-servisu.html">Podmínky servisu a nacenění</a> · <a href="tel:+420770644383">Konzultovat závadu s technikem</a></p></div></section>';
  if(!h.includes('</main>'))throw Error('Missing main on '+name);
  h=h.replace('</main>',section+'</main>');
 }
 return h;
}

const locs=[];
// Keep the alternate catalogue URL as a canonical duplicate rather than an indexable page.
const xml=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
for(const name of await readdir(dest)){if(!name.endsWith('.html'))continue;const path=resolve(dest,name);let h=await readFile(path,'utf8');h=h.replace(/\bhref=(['"])index\.html(?=[#?'"])/gi,'href=$1servis-pracek-praha.html').replace(/\bhref=(['"])servis-spotrebicu\.html(?=[#?'"])/gi,'href=$1/');if(production&&name==='servis-spotrebicu.html'){h=h.replace(/<link[^>]+rel=["']canonical["'][^>]*>/gi,'').replace('</head>','<link rel="canonical" href="'+url.origin+'/"></head>');}if(!production||(!approved.has(name)&&!/^realizace-[a-f0-9]{24}\.html$/.test(name))){await writeFile(path,h);continue;}const canonical=url.origin+'/'+(name==='index.html'?'':name);h=h.replace(/<meta[^>]+name=["']robots["'][^>]*>/i,'<meta name="robots" content="index,follow">').replace(/<link[^>]+rel=["']canonical["'][^>]*>/gi,'').replace('</head>','<link rel="canonical" href="'+canonical+'"></head>');h=applyCommercialSeo(h,name);await writeFile(path,h);locs.push(canonical);}

if(production){
 const p=resolve(dest,'index.html');
 let h=await readFile(p,'utf8');
 if(url.origin==='https://elektrospecialist.cz')h=h.replace('</head>','<meta name="google-site-verification" content="Z3aEH18WxVv1Sl_ITbE2qsdAzEfcdiktNcqQnIj9jGc"></head>');
 const business={"@context":"https://schema.org","@type":"LocalBusiness","@id":url.origin+"/#business","name":"Elektro Specialist s.r.o.","url":url.origin+"/","telephone":"+420770644383","identifier":"17707943","address":{"@type":"PostalAddress","streetAddress":"Vratislavova 21/26","addressLocality":"Praha 2","postalCode":"128 00","addressCountry":"CZ"},"areaServed":[{"@type":"City","name":"Praha"},{"@type":"AdministrativeArea","name":"Středočeský kraj"}],"openingHoursSpecification":[{"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],"opens":"08:00","closes":"23:00"}],"hasMap":"https://maps.app.goo.gl/5jGoca9Hrc9frP116"};
 h=h.replace('</head>','<script type="application/ld+json">'+JSON.stringify(business)+'</script></head>');
 await writeFile(p,h);
}

if(production){await writeFile(resolve(dest,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+url.origin+'/sitemap.xml\n');
await writeFile(resolve(dest,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+locs.map(l=>'<url><loc>'+xml(l)+'</loc></url>').join('\n')+'\n</urlset>\n');
}else{await rm(resolve(dest,'sitemap.xml'),{force:true});}
console.log('Production build: '+locs.length+' indexable pages; city pages remain noindex pending content review.');
