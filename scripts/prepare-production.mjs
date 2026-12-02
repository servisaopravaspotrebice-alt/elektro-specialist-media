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


// Keep production service claims consistent, including nonindexed city pages.
function clarifyServiceClaims(h){
 const replacements=[
  [
    "VÝJEZD A DIAGNOSTIKA <span class=\"free-word\">ZDARMA</span>",
    "VÝJEZD <span class=\"free-word\">ZDARMA</span>"
  ],
  [
    "Výjezd zdarma. Diagnostika zdarma při odsouhlasené a provedené opravě.</span>",
    "Výjezd zdarma. Diagnostika zdarma při odsouhlasené a provedené opravě. Při odmítnutí opravy může být diagnostika zpoplatněna; cenu sdělíme před objednáním.</span>"
  ],
  [
    "V Praze technik přijede do 60 minut od objednání.",
    "V Praze termín příjezdu potvrdíme podle adresy a dostupnosti technika."
  ],
  [
    "Ve Středočeském kraji technik vyjíždí do 24 hodin od potvrzení objednávky.",
    "Ve Středočeském kraji termín výjezdu potvrdíme individuálně podle dostupnosti."
  ],
  [
    "Praha: příjezd do 60 minut od objednání. Středočeský kraj: běžný výjezd do 24 hodin od potvrzení objednávky.",
    "Praha a Středočeský kraj: termín výjezdu potvrdíme podle adresy a dostupnosti technika."
  ],
  [
    "Ve Středočeském kraji běžně vyjíždíme do 24 hodin od potvrzení objednávky. Při naléhavé závadě lze podle dostupnosti technika domluvit rychlejší příjezd, případně do 60 minut.",
    "Ve Středočeském kraji termín výjezdu potvrdíme individuálně. Při naléhavé závadě ověříme možnost rychlejšího příjezdu."
  ],
  [
    "Příjezd v Praze od objednání",
    "Termín v Praze potvrdíme telefonicky"
  ],
  [
    "Výjezd ve Středočeském kraji",
    "Termín výjezdu potvrdíme telefonicky"
  ],
  [
    "Příjezd od objednání. Středočeský kraj: výjezd do 24 hodin.",
    "Praha a Středočeský kraj: termín podle dostupnosti."
  ],
  [
    "Příjezd technika od objednání.",
    "Termín příjezdu potvrdíme telefonicky."
  ],
  [
    "Výjezd technika od potvrzení objednávky ve Středočeském kraji.",
    "Termín výjezdu potvrdíme podle dostupnosti."
  ],
  [
    "Výjezd technika od potvrzení objednávky.",
    "Termín výjezdu potvrdíme telefonicky."
  ],
  [
    "Středočeský kraj: výjezd do 24 hodin od potvrzení objednávky.",
    "Středočeský kraj: termín podle dostupnosti."
  ],
  [
    "Praha: do 60 minut",
    "Praha: dle dostupnosti"
  ],
  [
    "Středočeský kraj: do 24 hodin",
    "Středočeský kraj: dle dostupnosti"
  ],
  [
    "<strong>Do 60 minut</strong>",
    "<strong>Termín dle dostupnosti</strong>"
  ],
  [
    "<strong>Do 24 hodin</strong>",
    "<strong>Termín dle dostupnosti</strong>"
  ],
  [
    "Běžný výjezd do 24 hodin.",
    "Termín výjezdu dle dostupnosti."
  ],
  [
    "Havarijní servis domácích spotřebičů NONSTOP – možný příjezd do 60 minut",
    "Havarijní servis domácích spotřebičů dle dostupnosti"
  ],
  [
    "Ano. Elektro Specialist s.r.o. nabízí havarijní servis domácích spotřebičů NONSTOP 24/7 v Praze a Středočeském kraji. V naléhavých případech může technik přijet již do 60 minut od potvrzení objednávky, podle místa a aktuální dostupnosti technika. Přesný čas příjezdu potvrdíme telefonicky. Operátoři jsou k dispozici každý den od 8:00 do 23:00.",
    "Elektro Specialist s.r.o. přijímá poptávky na naléhavé opravy v Praze a Středočeském kraji. Termín závisí na místě a dostupnosti technika a potvrzuje se telefonicky. Operátoři jsou k dispozici každý den od 8:00 do 23:00."
  ],
  [
    "V naléhavých případech může technik přijet již do 60 minut od potvrzení objednávky, podle místa a aktuální dostupnosti technika. Přesný čas příjezdu potvrdíme telefonicky. Pohotovost NONSTOP i v noci, o víkendech a svátcích.",
    "U naléhavé závady ověříme dostupnost technika a termín příjezdu. Telefonické objednávky přijímáme denně 8:00–23:00."
  ],
  [
    "Havarijní servis NONSTOP <span>24/7</span>",
    "Havarijní servis <span>dle dostupnosti</span>"
  ],
  [
    "Havarijní servis spotřebičů NONSTOP Praha | Možný příjezd do 60 minut",
    "Havarijní servis spotřebičů Praha | Elektro Specialist"
  ],
  [
    "havarijní opravy spotřebičů v Praze a Středočeském kraji nonstop. Podle dostupnosti možný příjezd technika do 60 minut.",
    "naléhavé opravy spotřebičů v Praze a Středočeském kraji dle dostupnosti technika."
  ],
  [
    "Příjezd technika již do 60 minut",
    "Termín příjezdu dle dostupnosti"
  ],
  [
    "Příjezd již do 60 minut",
    "Termín dle dostupnosti"
  ],
  [
    "Více o havarijním servisu a příjezdu do 60 minut",
    "Více o havarijním servisu"
  ],
  [
    "Může technik přijet do jedné hodiny při havárii?",
    "Jak domluvit naléhavý výjezd?"
  ],
  [
    "Servis domácích spotřebičů v Praze – příjezd do 60 minut",
    "Servis domácích spotřebičů v Praze"
  ],
  [
    "Havarijní servis · NONSTOP 24/7",
    "Havarijní servis dle dostupnosti"
  ],
  [
    "Havarijní servis NONSTOP",
    "Havarijní servis"
  ],
  [
    "havarijní servis NONSTOP",
    "havarijní servis"
  ],
  [
    "Zavolat pohotovost NONSTOP",
    "Zavolat do servisu"
  ],
  [
    "Originální díly pro běžné závady vozíme s sebou; konkrétní díl ověříme podle modelu.",
    "Vhodný náhradní díl a jeho dostupnost ověříme podle modelu a závady."
  ],
  [
    "Originální náhradní díly pro běžné závady vozíme s sebou.",
    "Vhodné náhradní díly ověříme podle modelu a závady."
  ],
  [
    "<strong>Originální díly</strong><span>Pro běžné závady je vozíme s sebou</span>",
    "<strong>Náhradní díly</strong><span>Dostupnost ověříme podle modelu</span>"
  ],
  [
    "Oprava na místě a originální díly",
    "Oprava na místě a náhradní díly"
  ]
];
 for(const [a,b] of replacements)h=h.split(a).join(b);
 for(const [a,b] of [["V naléhavých případech může technik přijet již do 60 minut od potvrzení objednávky, podle místa a aktuální dostupnosti technika. Přesný čas příjezdu potvrdíme telefonicky.","U naléhavé závady ověříme dostupnost technika a termín příjezdu potvrdíme telefonicky."],["Tento čas se týká výjezdu, nikoli garantované doby dokončení opravy.","Potvrzený termín výjezdu není zárukou doby dokončení opravy."],["<h3>Nejdříve se domluvíme</h3>","<h3>Nejdříve se domluvíme</h3>"],["Pohotovost NONSTOP i v noci, o víkendech a svátcích.","Telefonické objednávky přijímáme denně 8:00–23:00."]])h=h.split(a).join(b);
 h=h.replaceAll('Výjezd technika do 24 hodin','Termín výjezdu technika').replaceAll('Technik vyjíždí nejpozději do 24 hodin od potvrzení objednávky.','Termín výjezdu technika potvrdíme podle adresy a dostupnosti.');
 return h;
}

const locs=[];

const reviewedGuides=[["mycka-bosch-e15.html","Myčka Bosch nebo Siemens hlásí E15"],["pracka-bosch-e18.html","Pračka Bosch hlásí E18"],["poradna.html","Poradna pro majitele praček"],["cena-opravy-pracky.html","Cena opravy pračky v Praze"],["pracka-nevypousti-vodu.html","Pračka nevypouští vodu"],["pracka-neodstreduje.html","Pračka neodstřeďuje"],["pracka-tece.html","Pračka teče"],["pracka-neohriva-vodu.html","Pračka neohřívá vodu"],["pracka-hluci.html","Pračka hlučí nebo vibruje"],["pracka-nejde-zapnout.html","Pračka nejde zapnout nebo spustit"],["pracka-nenapousti-vodu.html","Pračka nenapouští vodu"],["pracka-hlasi-chybu.html","Pračka hlásí chybový kód"]];
for(const [name] of reviewedGuides)approved.add(name);
function linkReviewedGuides(h,name){
 if(!['index.html','servis-pracek-praha.html','servis-pracek-stredocesky-kraj.html'].includes(name)&&!reviewedGuides.some(([file])=>file===name))return h;
 if(!h.includes('</main>')||h.includes('id="prakticke-rady"'))return h;
 const list=reviewedGuides.filter(([file])=>file!==name).map(([file,label])=>'<li><a href="'+file+'">'+escapeHtml(label)+'</a></li>').join('');
 const section='<section class="soft" id="prakticke-rady"><div class="wrap"><h2>Praktické rady k poruchám praček</h2><p>Rozlište příznaky závady, zjistěte, co lze bezpečně zkontrolovat bez rozebírání spotřebiče, a připravte podklady pro technika.</p><ul>'+list+'</ul><p><a href="servis-pracek-praha.html">Servis praček v Praze</a> · <a href="podminky-servisu.html">Podmínky diagnostiky a opravy</a> · <a href="kontakt-firma.html">Kontakt na servis</a></p></div></section>';
 return h.replace('</main>',section+'</main>');
}

// Keep the alternate catalogue URL as a canonical duplicate rather than an indexable page.
const xml=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
for(const name of await readdir(dest)){if(!name.endsWith('.html'))continue;const path=resolve(dest,name);let h=await readFile(path,'utf8');if(production)h=clarifyServiceClaims(h);h=h.replace(/\bhref=(['"])index\.html(?=[#?'"])/gi,'href=$1servis-pracek-praha.html').replace(/\bhref=(['"])servis-spotrebicu\.html(?=[#?'"])/gi,'href=$1/');if(production&&name==='servis-spotrebicu.html'){h=h.replace(/<link[^>]+rel=["']canonical["'][^>]*>/gi,'').replace('</head>','<link rel="canonical" href="'+url.origin+'/"></head>');}if(!production||(!approved.has(name)&&!/^realizace-[a-f0-9]{24}\.html$/.test(name))){await writeFile(path,h);continue;}const canonical=url.origin+'/'+(name==='index.html'?'':name);h=h.replace(/<meta[^>]+name=["']robots["'][^>]*>/i,'<meta name="robots" content="index,follow">').replace(/<link[^>]+rel=["']canonical["'][^>]*>/gi,'').replace('</head>','<link rel="canonical" href="'+canonical+'"></head>');h=applyCommercialSeo(h,name);h=linkReviewedGuides(h,name);await writeFile(path,h);locs.push(canonical);}

if(production){
 const p=resolve(dest,'index.html');
 let h=await readFile(p,'utf8');
 if(url.origin==='https://elektrospecialist.cz')h=h.replace('</head>','<meta name="google-site-verification" content="Z3aEH18WxVv1Sl_ITbE2qsdAzEfcdiktNcqQnIj9jGc"></head>');
 const business={"@context":"https://schema.org","@type":"LocalBusiness","@id":url.origin+"/#business","name":"Elektro Specialist s.r.o.","url":url.origin+"/","telephone":"+420770644383","identifier":{"@type":"PropertyValue","propertyID":"IČO","value":"17707943"},"address":{"@type":"PostalAddress","streetAddress":"Vratislavova 21/26","addressLocality":"Praha 2 - Vyšehrad","postalCode":"128 00","addressCountry":"CZ"},"areaServed":[{"@type":"City","name":"Praha"},{"@type":"AdministrativeArea","name":"Středočeský kraj"}],"openingHoursSpecification":[{"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],"opens":"08:00","closes":"23:00"}],"hasMap":"https://maps.app.goo.gl/5jGoca9Hrc9frP116"};
 business.hasOfferCatalog={"@type":"OfferCatalog","name":"Servis domácích spotřebičů a gastro techniky","itemListElement":["Pračky","Myčky nádobí","Sušičky","Elektrické trouby","Indukční desky","Servis profesionální gastro techniky v Praze"].map(name=>({"@type":"Offer","itemOffered":{"@type":"Service",name}}))};
 h=h.replace('</head>','<script type="application/ld+json">'+JSON.stringify(business)+'</script></head>');
 await writeFile(p,h);
}

if(production){await writeFile(resolve(dest,'robots.txt'),['*','Googlebot','Google-Extended','OAI-SearchBot','GPTBot','PerplexityBot'].map(a=>'User-agent: '+a+'\nAllow: /\n').join('\n')+'\nSitemap: '+url.origin+'/sitemap.xml\n');
await writeFile(resolve(dest,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+locs.map(l=>'<url><loc>'+xml(l)+'</loc>'+((l===url.origin+'/'||l.endsWith('/mycka-bosch-e15.html')||l.endsWith('/pracka-bosch-e18.html')||["cena-opravy-pracky.html","pracka-nevypousti-vodu.html","pracka-neodstreduje.html","pracka-tece.html","pracka-neohriva-vodu.html","pracka-hluci.html","pracka-nejde-zapnout.html","pracka-nenapousti-vodu.html","pracka-hlasi-chybu.html"].some(f=>l.endsWith('/'+f)))?'<lastmod>2026-12-02</lastmod>':'')+'</url>').join('\n')+'\n</urlset>\n');
}else{await rm(resolve(dest,'sitemap.xml'),{force:true});}
console.log('Production build: '+locs.length+' indexable pages; city pages remain noindex pending content review.');
