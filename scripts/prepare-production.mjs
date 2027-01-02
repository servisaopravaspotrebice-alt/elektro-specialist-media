import {inlinePublicStyles} from './inline-public-styles.mjs';
import {cleanPublicVisualCopy} from './clean-public-visual-copy.mjs';
import {updateVisitTerms} from './update-visit-terms.mjs';
import {refineHomepageSeo, refreshedDecember12, updatedDistrictPages} from './refine-homepage-seo.mjs';
import {finalizeIndexing} from './finalize-indexing.mjs';
import {expandServiceCatalog} from './expand-service-catalog.mjs';
import {publishExtraCityPages} from './publish-extra-city-pages.mjs';
import {publishLocalRequestForms} from './publish-local-request-forms.mjs';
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
 if(name==='mycka-bosch-e15.html'){
  const related=[['mycka-tece.html','Myčka teče nebo je pod ní voda'],['mycka-bosch-e24.html','Myčka Bosch hlásí E24: potíže s vypouštěním'],['mycka-electrolux-i30.html','Electrolux i30: jiný příklad ochrany proti úniku'],['servis-mycek-praha.html','Servis myček v Praze'],['cena-opravy-mycek.html','Kolik stojí oprava myčky?']];
  const links=related.map(([file,label])=>'<li><a href="/'+file+'">'+escapeHtml(label)+'</a></li>').join('');
  return h.replace('</main>','<section class="soft" id="prakticke-rady"><div class="wrap"><h2>Další rady k poruchám myček</h2><p>Pokud je pod myčkou voda, nejdřív zajistěte bezpečnost. Při objednání uveďte model a fázi programu, ve které se problém objevil.</p><ul>'+links+'</ul><p><a href="/podminky-servisu.html">Podmínky diagnostiky a opravy</a></p></div></section></main>');
 }
 const list=reviewedGuides.filter(([file])=>file!==name).map(([file,label])=>'<li><a href="'+file+'">'+escapeHtml(label)+'</a></li>').join('');
 const section='<section class="soft" id="prakticke-rady"><div class="wrap"><h2>Praktické rady k poruchám praček</h2><p>Rozlište příznaky závady, zjistěte, co lze bezpečně zkontrolovat bez rozebírání spotřebiče, a připravte podklady pro technika.</p><ul>'+list+'</ul><p><a href="servis-pracek-praha.html">Servis praček v Praze</a> · <a href="podminky-servisu.html">Podmínky diagnostiky a opravy</a> · <a href="kontakt-firma.html">Kontakt na servis</a></p></div></section>';
 return h.replace('</main>',section+'</main>');
}


const publishedProjects = [
  ["https://elektrospecialist.info/","Elektro Specialist – fotodokumentace","Fotografie skutečných oprav a zkušenosti ze servisu."],
  ["https://diagnostikazdarma.cz/","Diagnostika Zdarma – domácí kávovary","Servis domácích kávovarů v Praze."],
  ["https://www.gastro-servis-expres.cz/","Gastro Servis Expres – akutní servis","Akutní servis profesionálního gastro zařízení v Praze."]
];
const companyId='https://elektrospecialist.cz/#organization';
function normalizeCompanySchema(h, isHome){
 return h.replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,(block,body)=>{
  const data=JSON.parse(body);
  if(data["@type"]==="LocalBusiness" && String(data.identifier)==="17707943"){
   if(isHome)return "";
   data["@id"]=companyId;data.name="Elektro Specialist";data.legalName="Elektro Specialist s.r.o.";data.identifier={"@type":"PropertyValue","propertyID":"IČO","value":"17707943"};
  }
  if(data["@type"]==="Service" && data.provider?.name==="Elektro Specialist s.r.o."){
   data.provider={"@id":companyId};
   if(data.hoursAvailable?.opens==="00:00"&&data.hoursAvailable?.closes==="23:59")delete data.hoursAvailable;
  }
  return '<script type="application/ld+json">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script>';
 });
}
function relatedSites(h,business){
 const list=publishedProjects.map(([url,name,description,links])=>'<li><a href="'+escapeHtml(url)+'">'+escapeHtml(name)+'</a> · '+escapeHtml(description)+(links?' <a href="'+escapeHtml(links[0])+'">Šicí stroje</a> · <a href="'+escapeHtml(links[1])+'">Vysavače Dyson</a>':'')+'</li>').join('');
 const section='<section class="soft" id="projekty"><div class="wrap"><h2>Naše specializované weby</h2><p>Hledáte fotodokumentaci, servis domácího kávovaru nebo technika pro profesionální gastro zařízení? Fotodokumentaci a servis domácích spotřebičů zajišťuje Elektro Specialist s.r.o. Údaje o provozovateli a podmínkách gastro servisu najdete na <a href="https://www.gastro-servis-expres.cz/">webu Gastro Servis Expres</a>. <a href="/kontakt-firma.html">Kontakt a údaje o provozovateli domácího servisu</a>.</p><ul>'+list+'</ul></div></section>';
 const ref={"@id":companyId};
 const head={"@type":"WebSite","@id":"https://elektrospecialist.cz/#website","url":"https://elektrospecialist.cz/","name":"Elektro Specialist","inLanguage":"cs","publisher":ref};
 const itemList={"@type":"ItemList","@id":"https://elektrospecialist.cz/#projekty","name":"Naše specializované weby","itemListElement":publishedProjects.map(([url,name],i)=>({"@type":"ListItem","position":i+1,"item":{"@type":"WebSite","@id":url+"#website",url,name,...(url==="https://www.gastro-servis-expres.cz/"?{}:{"publisher":ref})}}))};
 delete business["@context"];
 const graph={"@context":"https://schema.org","@graph":[business,head,itemList]};
 return h.replace('</main>',section+'</main>').replace('</head>','<script type="application/ld+json">'+JSON.stringify(graph).replace(/</g,'\\u003c')+'</script></head>');
}
const washingPriceTable="<section class=\"soft\" id=\"prehled-cen-pracek\"><div class=\"wrap\"><h2>Kolik stojí oprava pračky v Praze?</h2><p>Za výjezd technika v Praze zaplatíte 0 Kč. Pokud opravu odsouhlasíte a my ji provedeme, diagnostika je zdarma. Při odmítnutí opravy může být diagnostika zpoplatněna; podmínky vám sdělíme před objednáním. Cenu práce a potřebných dílů vám technik sdělí po zjištění závady a před zahájením opravy. Bez vašeho souhlasu opravu nezahájíme.</p><div style=\"overflow-x:auto\"><table><caption>Přehled cen a podmínek</caption><thead><tr><th scope=\"col\">Položka</th><th scope=\"col\">Cena nebo podmínka</th></tr></thead><tbody><tr><th scope=\"row\">Výjezd technika v Praze</th><td>0 Kč</td></tr><tr><th scope=\"row\">Diagnostika při odsouhlasené a provedené opravě</th><td>0 Kč</td></tr><tr><th scope=\"row\">Diagnostika při odmítnutí opravy</th><td>Může být zpoplatněna; podmínky sdělíme před objednáním</td></tr><tr><th scope=\"row\">Práce a případný náhradní díl</th><td>Podle modelu a zjištěné závady, po vašem schválení</td></tr></tbody></table></div><p><a href=\"/cena-opravy-pracky.html\">Podrobnosti o ceně</a> · <a href=\"/podminky-servisu.html\">Podmínky servisu</a></p></div></section>";

// Keep the alternate catalogue URL as a canonical duplicate rather than an indexable page.
const xml=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

// Orientační servisní ceník, 2026-12-05; částky schvaluje provozovatel.
const servicePriceGroups={"pracek":["Pračky",[["Odpadní čerpadlo",1140,"V bubnu zůstává voda; příčinou může být čerpadlo nebo překážka v odtoku."],["Topné těleso",1190,"Prádlo se pere ve studené vodě; prověříme ohřev a teplotní čidlo."],["Ložiska bubnu",2390,"Hluk při odstřeďování a vůle bubnu mohou ukazovat na opotřebení ložisek."],["Hnací řemen",1090,"Motor běží, ale buben se neotáčí."],["Zámek dvířek",1090,"Program se nespustí nebo nelze odemknout dvířka."],["Elektronický modul",2790,"Program se přerušuje nebo nereaguje ovládání."],["Motor",3390,"Buben se nerozbíhá nebo ztrácí otáčky."]]],"mycek":["Myčky nádobí",[["Oběhové čerpadlo",2790,"Nádobí zůstává špinavé, protože voda nemusí správně cirkulovat."],["Topné těleso",1090,"Myčka nehřeje nebo nedosuší nádobí."],["Napouštěcí ventil",1590,"Myčka nenapouští vodu nebo se plní nesprávně."],["Dveřní těsnění",1290,"Voda uniká kolem dvířek."],["Čištění filtrů a trysek",990,"Slabé mytí nebo omezený průtok vody."],["Motor",2390,"Mycí cyklus se zastavuje nebo je nezvykle hlučný."],["Elektronický modul",2690,"Ovládání nefunguje nebo program nedoběhne."]]],"susicek":["Sušičky",[["Čištění tepelného čerpadla",1390,"Sušení se prodlužuje a prádlo zůstává vlhké."],["Topné těleso",1290,"U modelů s elektrickým ohřevem může být příčinou studeného vzduchu vadný ohřívač."],["Ventilátor",1190,"Omezené proudění vzduchu nebo neobvyklý hluk."],["Čidlo vlhkosti",1090,"Program skončí příliš brzy nebo suší nepřiměřeně dlouho."],["Řemen a ložiska",2190,"Buben se netočí nebo vydává mechanický hluk."],["Čerpadlo kondenzátu",1090,"Kondenzát se neodvádí do nádržky."],["Elektronický modul",2890,"Spotřebič nereaguje nebo přerušuje cyklus."]]],"trub":["Elektrické trouby",[["Topné těleso",1070,"Trouba nedosáhne zvolené teploty nebo peče nerovnoměrně."],["Termostat",1790,"Teplota kolísá nebo se trouba přehřívá."],["Ventilátor horkovzduchu",1190,"Vzduch v troubě neproudí rovnoměrně."],["Displej",1690,"Údaje nejsou čitelné nebo ovládání nereaguje."]]],"indukcnich-desek":["Indukční desky",[["Oprava indukční cívky",1890,"Varná zóna nehřeje; příčina se určí měřením."],["Silový modul",2790,"Deska se vypíná nebo některé zóny nefungují."]]]};
function addServicePrices(h,name){
 const keys=name==='index.html'?Object.keys(servicePriceGroups):Object.keys(servicePriceGroups).filter(k=>name.startsWith('servis-'+k+'-')||(k==='pracek'&&name==='cena-opravy-pracky.html'));
 if(!keys.length||h.includes('id="servisni-cenik-2026"'))return h;
 const content=keys.map(k=>{const [label,items]=servicePriceGroups[k];return '<h3>'+label+'</h3><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th scope="col">Servisní úkon</th><th scope="col">Možné projevy závady</th><th scope="col">Cena od</th></tr></thead><tbody>'+items.map(([a,p,s])=>'<tr><th scope="row" style="text-align:left;padding:8px">'+a+'</th><td style="padding:8px">'+s+'</td><td style="white-space:nowrap;padding:8px">'+p.toLocaleString('cs-CZ')+' Kč</td></tr>').join('')+'</tbody></table></div>'}).join('');
 const section='<section class="soft" id="servisni-cenik-2026"><div class="wrap"><h2>Orientační ceny oprav a typické závady</h2><p>Ceny jsou výchozí částky v Kč. Přesná cena včetně potřebných dílů a práce závisí na modelu a zjištěné závadě; potvrdíme ji před zahájením opravy. Výjezd zdarma a diagnostika zdarma při schválené a provedené opravě. Příznak sám o sobě neprokazuje vadný díl.</p>'+content+'<p><a href="tel:+420770644383">Zjistit cenu pro váš model</a></p></div></section>';
 const errorCodes={"pracek":[["Bosch / Siemens E18 / F18","Voda neodtéká; prověřte filtr a hadici podle návodu.","Při potvrzené závadě čerpadla od 1 140 Kč."],["LG OE","Porucha odtoku vody.","Čerpadlo od 1 140 Kč při potvrzení závady."],["LG IE","Nedostatečné napouštění; zkontrolujte kohout a hadici.","Dle diagnostiky."],["LG UE","Nevyvážené prádlo; oprava nemusí být nutná.","Dle příčiny."],["Electrolux / AEG E20","Problém vypouštění vody.","Čerpadlo od 1 140 Kč, je-li vadné."],["LG LE","Problém pohonu nebo motoru.","Dle diagnostiky."]],"mycek":[["Bosch / Siemens E15","Ochrana při úniku vody; uzavřete přívod a myčku nepoužívejte.","Dle místa úniku."],["Bosch / Siemens E24","Porucha odtoku; možná překážka ve filtru nebo hadici.","Čištění filtrů od 990 Kč, je-li příčinou zanesení."],["Bosch / Siemens E09","Problém ohřevu vody.","Dle konstrukce topného okruhu."],["Electrolux / AEG i20","Voda neodtéká.","Čištění filtrů od 990 Kč, pokud odstraní závadu."],["Electrolux / AEG i30","Aktivní ochrana před únikem vody; zavřete přívod.","Dle místa úniku."]]}; const codeContent=keys.filter(k=>errorCodes[k]).map(k=>'<h3>Chybové kódy – '+servicePriceGroups[k][0]+'</h3><div style="overflow-x:auto"><table style="width:100%"><thead><tr><th>Značka a kód</th><th>Význam</th><th>Možná cena opravy</th></tr></thead><tbody>'+errorCodes[k].map(([a,b,c])=>'<tr><th scope="row">'+a+'</th><td>'+b+'</td><td>'+c+'</td></tr>').join('')+'</tbody></table></div>').join(''); const errors=codeContent?'<section class="soft" id="chybove-kody-servis"><div class="wrap"><h2>Chybové kódy a ceny oprav</h2><p>Význam kódu závisí na modelu. Kód není důkazem závady konkrétního dílu. Při úniku vody, kouři nebo zápachu spáleniny spotřebič nepoužívejte.</p>'+codeContent+'<p>Podklady: <a href="https://www.bosch-home.com/cz/servis/podpora/chyby-mycky-nadobi-prehled">Bosch – myčky</a>, <a href="https://www.bosch-home.com/cz/servis/podpora/chyba-pracky-e18">Bosch – E18</a>, <a href="https://support.electrolux.cz/support-articles/article/chybova-hlaseni-na-displejich-pracek-electrolux">Electrolux – pračky</a>, <a href="https://www.lg.com/sk/podpora/rady-tipy-navody/CT20214044-20154403820026">LG – pračky</a>.</p></div></section>':''; return h.replace('</main>',section+errors+'</main>');
}
for(const name of await readdir(dest)){if(!name.endsWith('.html'))continue;const path=resolve(dest,name);let h=await readFile(path,'utf8');if(production)h=clarifyServiceClaims(h);h=h.replace(/\bhref=(['"])index\.html(?=[#?'"])/gi,'href=$1servis-pracek-praha.html').replace(/\bhref=(['"])servis-spotrebicu\.html(?=[#?'"])/gi,'href=$1/');if(production&&name==='servis-spotrebicu.html'){h=h.replace(/<link[^>]+rel=["']canonical["'][^>]*>/gi,'').replace('</head>','<link rel="canonical" href="'+url.origin+'/"></head>');}if(!production||(!approved.has(name)&&!/^realizace-[a-f0-9]{24}\.html$/.test(name))){await writeFile(path,h);continue;}const canonical=url.origin+'/'+(name==='index.html'?'':name);h=h.replace(/<meta[^>]+name=["']robots["'][^>]*>/i,'<meta name="robots" content="index,follow">').replace(/<link[^>]+rel=["']canonical["'][^>]*>/gi,'').replace('</head>','<link rel="canonical" href="'+canonical+'"></head>');h=applyCommercialSeo(h,name);h=linkReviewedGuides(h,name);if(url.origin==='https://elektrospecialist.cz'){h=normalizeCompanySchema(h,name==='index.html');if(name==='servis-pracek-praha.html')h=h.replace('</main>',washingPriceTable+'</main>');}if(url.origin==='https://elektrospecialist.cz')h=addServicePrices(h,name);await writeFile(path,h);locs.push(canonical);}

if(production){
 const p=resolve(dest,'index.html');
 let h=await readFile(p,'utf8');
 if(url.origin==='https://elektrospecialist.cz')h=h.replace('</head>','<meta name="google-site-verification" content="Z3aEH18WxVv1Sl_ITbE2qsdAzEfcdiktNcqQnIj9jGc"></head>');
 const business={"@context":"https://schema.org","@type":"LocalBusiness","@id":url.origin+"/#organization","name":"Elektro Specialist","legalName":"Elektro Specialist s.r.o.","url":url.origin+"/","telephone":"+420770644383","identifier":{"@type":"PropertyValue","propertyID":"IČO","value":"17707943"},"address":{"@type":"PostalAddress","streetAddress":"Vratislavova 21/26","addressLocality":"Praha 2 - Vyšehrad","postalCode":"128 00","addressCountry":"CZ"},"areaServed":[{"@type":"City","name":"Praha"},{"@type":"AdministrativeArea","name":"Středočeský kraj"}],"contactPoint":{"@type":"ContactPoint","telephone":"+420770644383","contactType":"service booking","hoursAvailable":[{"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],"opens":"08:00","closes":"23:00"}]},"hasMap":"https://www.google.com/maps/place/Elektro+Specialist+s.r.o./data=!4m7!3m6!1s0x470b95a67973d257:0x8f666c07d5d45747!8m2!3d50.0662104!4d14.4191553!16s%2Fg%2F11w305pk17!19sChIJV9JzeaaVC0cRR1fU1QdsZo8"};
 business.hasOfferCatalog={"@type":"OfferCatalog","name":"Servis domácích spotřebičů","itemListElement":["Pračky","Myčky nádobí","Sušičky","Elektrické trouby","Indukční desky"].map(name=>({"@type":"Offer","itemOffered":{"@type":"Service",name}}))};
 h=url.origin==='https://elektrospecialist.cz'?relatedSites(h,business):h.replace('</head>','<script type="application/ld+json">'+JSON.stringify(business)+'</script></head>');
 await writeFile(p,h);
}


/* User-facing symptom guides, curated by appliance; no mass city variants. */
const symptomGuides20261205=[["mycka-nevypousti-vodu","mycek","Myčka nevypouští vodu","Po skončení programu zůstává voda nad filtrem nebo myčka přeruší mytí před vypuštěním.","Příčinou může být zanesený filtr, odpadní cesta nebo odpadní čerpadlo. Voda pod úrovní filtru u některých modelů nemusí znamenat poruchu.","Po vypnutí a vychladnutí vody zkontrolujte filtr podle návodu a viditelnou část odpadní hadice. Nepovolujte spoje pod tlakem ani nerozebírejte čerpadlo.","Technik prověří odtok, funkci čerpadla a snímání hladiny. Uveďte, zda je slyšet čerpadlo a kdy se program zastaví.","Čištění filtrů a trysek od 990 Kč, pokud je příčinou zanesení. Výměna odpadního čerpadla se nacení podle modelu.","Je při vypouštění slyšet čerpadlo?","Pokud je slyšet, ale voda zůstává, může být omezený průtok. Jestliže čerpadlo neběží, je nutná diagnostika."],["mycka-nenapousti-vodu","mycek","Myčka nenapouští vodu","Myčka po spuštění nevydává obvyklé zvuky napouštění nebo program čeká na vodu.","Možný je uzavřený přívod, omezený průtok, problém s ventilem nebo ochrana proti úniku vody.","Ověřte, zda je přístupný přívodní kohout otevřený a hadice není viditelně zalomená. Při známkách úniku vody kohout zavřete a myčku nepoužívejte.","Prověříme přívod, napouštěcí ventil, ochranu proti úniku a signál hladiny. Sdělte, zda myčka nejprve vypouští a zda zobrazuje kód.","Napouštěcí ventil od 1 590 Kč, pokud se potvrdí jeho závada.","Může být problém i v odpadu?","Ano, některé myčky nejprve vypouštějí a při poruše odtoku nepřejdou k napouštění."],["mycka-nemyje-nadobi","mycek","Myčka špatně myje nádobí","Nádobí zůstává mastné nebo jsou na něm zbytky jídla i po běžném programu.","Rozlišujeme omezený průtok vody, zanesené trysky, nesprávné uložení nádobí, problém s dávkováním nebo ohřevem.","Podle návodu zkontrolujte filtr, ostřikovací ramena, dávkování prostředku a zda nádobí nebrání otáčení ramen. Neodstraňujte kryty.","Zkontrolujeme cirkulaci vody, ohřev, dávkování a průběh programu. Pomůže fotografie nádobí po mytí a popis použitého programu.","Čištění filtrů a trysek od 990 Kč; oběhové čerpadlo od 2 790 Kč při potvrzené závadě.","Proč je špinavý jen horní koš?","Může být omezen přívod vody do horního ramene nebo jeho otáčení; příčina závisí na konstrukci myčky."],["mycka-neohriva-vodu","mycek","Myčka neohřívá vodu nebo nesuší","Nádobí je po programu neobvykle studené a mokré nebo zůstává mastné.","Příčinou může být nastavení programu, ohřev, teplotní snímač, cirkulace nebo elektronika. Plastové nádobí může zůstat mokré i při správné funkci.","Ověřte zvolený program a nastavení sušení podle návodu. Nepokoušejte se měřit topení ani otevírat myčku během horké fáze.","Technik prověří teplotní průběh, topný okruh a cirkulaci. Uveďte, zda se problém objevuje u všech programů.","Topné těleso od 1 090 Kč, je-li vadné; integrovaná topná čerpadla vyžadují individuální cenu.","Znamená mokré nádobí vždy vadné topení?","Ne. Záleží na programu, materiálu nádobí a způsobu sušení."],["mycka-tece","mycek","Myčka teče nebo je pod ní voda","Na podlaze, u dvířek nebo pod vestavnou myčkou se objevuje voda.","Únik může souviset s těsněním, přívodem, odtokem, vnitřními spoji nebo nadměrným pěněním.","Spotřebič nepoužívejte, uzavřete přívod vody a odpojte napájení jen pokud je to bezpečné a suché. Nevyklápějte vestavnou myčku ani nemažte chybu opakovaným zapínáním.","Zjistíme místo úniku a ověříme bezpečnost provozu. Sdělte, zda voda uniká při napouštění, mytí nebo vypouštění.","Dveřní těsnění od 1 290 Kč, pokud je příčinou netěsnost dvířek. Ostatní úniky dle diagnostiky.","Co dělat při chybě E15?","U příslušných modelů Bosch/Siemens může být aktivní ochrana proti úniku; zavřete vodu a zavolejte servis."],["mycka-nejde-zapnout","mycek","Myčka nejde zapnout nebo nespustí program","Displej je zhasnutý nebo ovládání reaguje, ale mytí nezačne.","Příčina může být v napájení, zámku dvířek, nastavení odloženého startu nebo v ovládací elektronice.","Ověřte běžné nastavení a zavření dvířek podle návodu. Při zápachu spáleniny nebo vybavení jističe myčku nepoužívejte a nezkoušejte opakovaně zapínat jistič.","Prověříme vstupní napájení, stav dvířek, ovládání a sled spouštění programu. Uveďte, zda panel svítí.","Elektronický modul od 2 690 Kč při potvrzené závadě; jednodušší příčiny dle nabídky.","Displej svítí, ale nic se neděje – je vadná elektronika?","Nemusí být. Nejprve se ověřuje zavření dvířek, nastavení a podmínky startu."],["susicka-nesusi","susicek","Sušička nesuší nebo suší příliš dlouho","Prádlo zůstává po programu vlhké nebo cyklus trvá výrazně déle než dříve.","Možný je omezený průtok vzduchu, znečištění výměníku, snímání vlhkosti nebo porucha ohřevu.","Po vypnutí vyčistěte pouze uživatelsky přístupné filtry podle návodu, vyprázdněte nádržku a ověřte velikost náplně. Nerozebírejte výměník.","Prověříme proudění vzduchu, teplotní průběh a čidla. Uveďte, zda je sušička s tepelným čerpadlem.","Čištění tepelného čerpadla od 1 390 Kč; čidlo vlhkosti od 1 090 Kč, pokud je příčina potvrzena.","Proč sušička funguje, ale prádlo je mokré?","Buben se může otáčet i při závadě proudění vzduchu nebo ohřevu."],["susicka-netoci-bubnem","susicek","Sušička netočí bubnem","Program se spustí, ale buben se neotáčí nebo se zastavuje s náplní.","Může jít o řemen, pohon, mechanickou překážku nebo řízení motoru.","Sušičku vypněte a nechte vychladnout. Nezkoušejte buben rozhýbat silou ani spouštět spotřebič s otevřeným krytem.","Prověříme mechanický pohon, uložení bubnu a funkci motoru. Sdělte, zda je při startu slyšet motor.","Řemen a ložiska od 2 190 Kč, podle zjištěného rozsahu; jiné závady dle diagnostiky.","Je příčinou vždy řemen?","Ne. Podobně se může projevit problém motoru nebo mechanického uložení."],["susicka-hlasi-plnou-nadrzku","susicek","Sušička hlásí plnou nádržku","Kontrolka nádržky svítí i po jejím vyprázdnění nebo sušička přeruší program.","Kondenzát může zůstávat ve vnitřní sběrné části, případně je problém s čerpadlem, hladinou nebo odvodem vody.","Vyprázdněte a správně usaďte nádržku podle návodu. Pokud má model vnější odvod, zkontrolujte jeho viditelnou část. Neotvírejte servisní kryty.","Ověříme odvod kondenzátu, čerpadlo a snímání hladiny. Uveďte, zda se voda vůbec dostává do nádržky.","Čerpadlo kondenzátu od 1 090 Kč při potvrzené závadě.","Proč je nádržka prázdná, ale kontrolka svítí?","Voda může být zadržena uvnitř spotřebiče nebo může být nesprávně snímána hladina."],["susicka-hluci","susicek","Sušička hlučí, vrže nebo vibruje","Při otáčení bubnu se ozývá nové drhnutí, pískání nebo výrazné vibrace.","Může jít o uložení bubnu, řemen, ventilátor, cizí předmět nebo nevhodné ustavení.","Při silném mechanickém hluku sušičku vypněte. Zkontrolujte pouze přístupný buben a ustavení podle návodu; nedemontujte kryty.","Rozlišíme zvuk pohonu, uložení bubnu a ventilátoru. Pomůže popis, zda hluk vzniká i bez náplně.","Ventilátor od 1 190 Kč; řemen a ložiska od 2 190 Kč při potvrzení odpovídající závady.","Je bezpečné hlučnou sušičku dále používat?","Při novém silném nebo kovovém hluku raději ne, dokud není příčina známá."],["trouba-nehreje","trub","Elektrická trouba nehřeje","Trouba se zapne, ale nedosáhne zvolené teploty nebo se vůbec nezahřívá.","Příčina může být v topném tělese, nastavení programu, teplotním snímači nebo řízení.","Ověřte podle návodu zvolený režim a nastavenou teplotu. Pokud trouba vyhazuje jistič nebo jiskří, nepoužívejte ji. Neodstraňujte kryt.","Prověříme jednotlivé topné okruhy a regulaci teploty. Nahlaste, které režimy fungují a které ne.","Topné těleso od 1 070 Kč, pokud je vadné; termostat od 1 790 Kč při potvrzené závadě.","Proč funguje gril, ale běžné pečení ne?","Jednotlivé režimy mohou využívat různé topné okruhy. Technik ověří konkrétní zapojení modelu."],["trouba-pece-nerovnomerne","trub","Trouba peče nerovnoměrně","Jídlo je na jedné straně připálené a na druhé nedopečené.","Může jít o volbu režimu, umístění plechu, nefunkční ventilátor nebo nerovnoměrný ohřev.","Podle návodu zkontrolujte režim, doporučenou polohu roštu a zda nic nebrání proudění vzduchu. Horké části nechte vychladnout.","Prověříme topné okruhy, rozložení teploty a ventilátor. Uveďte, zda se problém projevuje i při horním a dolním ohřevu.","Topné těleso od 1 070 Kč; ventilátor horkovzduchu od 1 190 Kč při potvrzené závadě.","Může pomoci změna režimu pečení?","Ano, ale pokud se stejný problém opakuje u správného nastavení, je vhodná diagnostika."],["trouba-vyhazuje-jistic","trub","Trouba vyhazuje jistič nebo proudový chránič","Při zapnutí trouby nebo při zahřívání vypadne elektrické jištění.","Může jít o závadu izolace, topného okruhu, napájení nebo instalace. Bez odborného měření nelze příčinu bezpečně určit.","Troubu dále nepoužívejte, neobcházejte ochranu a nezapínejte jistič opakovaně kvůli zkoušení trouby. Při kouři nebo požáru opusťte nebezpečné místo.","Technik ověří spotřebič; pokud je příčina v pevné instalaci, je nutný kvalifikovaný elektrikář. Sdělte, v jaké fázi ochrana vybavila.","Cena dle odborné diagnostiky; případná výměna topného tělesa od 1 070 Kč, pokud je příčina skutečně v něm.","Je bezpečné zkoušet jiné režimy pečení?","Ne, při opakovaném vybavování ochrany spotřebič nepoužívejte do odborné kontroly."],["trouba-nejde-zapnout","trub","Trouba nejde zapnout nebo nereaguje displej","Ovládání nereaguje, displej nesvítí nebo se pečení nespustí.","Příčina může souviset s nastavením hodin, dětským zámkem, ovládáním nebo napájením.","Ověřte uživatelské nastavení podle návodu. Nezasahujte do pevného elektrického připojení. Při známkách poškození spotřebič nepoužívejte.","Prověříme ovládací panel a napájení spotřebiče. Pomůže informace, zda problém vznikl po výpadku proudu.","Displej od 1 690 Kč, je-li potvrzena jeho závada. Ostatní příčiny naceníme individuálně.","Proč displej po výpadku proudu bliká?","U některých modelů je třeba znovu nastavit hodiny; postup ověřte v návodu."],["indukce-nehreje","indukcnich-desek","Indukční deska nehřeje nebo nefunguje jedna zóna","Jedna či více varných zón nerozpozná nádobu nebo se nezahřívá.","Příčina může být v nádobě, nastavení výkonu, chlazení nebo výkonové elektronice.","Zkontrolujte kompatibilní nádobí a jeho umístění podle návodu. Prasklé sklo, jiskření nebo zápach jsou důvodem k okamžitému ukončení provozu.","Prověříme konkrétní zónu a její řízení. Sdělte, zda jiné zóny pracují se stejnou vhodnou nádobou.","Oprava indukční cívky od 1 890 Kč; silový modul od 2 790 Kč podle potvrzené závady.","Je vadná deska, pokud nehřeje jen s jedním hrncem?","Ne nutně. Nádoba může mít nekompatibilní materiál nebo nevhodný rozměr dna."],["indukce-nerozpozna-nadobi","indukcnich-desek","Indukční deska nerozpozná nádobí","Na ovládání bliká symbol nádoby nebo varná zóna nepřejde k ohřevu.","Může jít o materiál či velikost dna, polohu nádoby, nevhodné nastavení nebo poruchu detekce.","Použijte nádobu schválenou pro indukci a zkontrolujte minimální průměr podle návodu. Nedávejte na desku kovové předměty k testování.","Ověříme detekci a řízení zóny u konkrétního modelu. Uveďte, zda se problém týká všech vhodných nádob.","Při potvrzené závadě cívky oprava od 1 890 Kč; jiná příčina dle nabídky.","Může být problém pouze v malé nádobě?","Ano. Minimální průměr se liší podle varné zóny a modelu."],["indukce-se-vypina","indukcnich-desek","Indukční deska se sama vypíná","Vaření je přerušeno nebo se deska vypne při vyšším výkonu.","Příčinou může být ochranná funkce, omezené chlazení, nastavení výkonu nebo závada elektroniky.","Nechte desku vychladnout a ověřte pouze běžně přístupné větrací otvory podle návodu. Pokud se objeví kouř, jiskry nebo vybavuje jistič, nepoužívejte ji.","Prověříme teplotní ochranu, chlazení, výkonovou elektroniku a případné požadavky na připojení. Pevnou instalaci kontroluje kvalifikovaný elektrikář.","Silový modul od 2 790 Kč, pokud je vadný. Ostatní příčiny dle diagnostiky.","Je automatické vypnutí vždy porucha?","Ne. Některé režimy mají ochranné časové nebo teplotní vypnutí; opakované nečekané vypínání vyžaduje kontrolu."],["servis-trouby-bosch-praha","trub","Servis trouby Bosch Praha – nezávislá pozáruční oprava","Trouba Bosch nehřeje, nepeče rovnoměrně, nefunguje ventilátor nebo se zobrazila chyba? Pomůžeme vám posoudit závadu vestavné elektrické trouby a domluvit opravu v Praze či Středočeském kraji.","Pokud funguje jen gril, ale běžné pečení ne, může být závada v konkrétním topném okruhu. Pokud trouba peče nerovnoměrně, prověřujeme také ventilátor a regulaci. Porucha dvířek nebo ovládání vyžaduje odlišnou diagnostiku.","Podle návodu zkontrolujte hodiny, režim a nastavení teploty. Při vybavování jističe, kouři nebo jiskření troubu nepoužívejte. Neodstraňujte kryty ani spotřebič nevytahujte z vestavby.","Při objednání uveďte E-Nr (přesné označení modelu z typového štítku, pokud je bezpečně přístupný) a popište, který režim nefunguje. Ověříme topné okruhy, ventilátor, ovládání a dostupnost dílů podle modelu.","Topné těleso od 1 070 Kč, ventilátor od 1 190 Kč, termostat od 1 790 Kč nebo displej od 1 690 Kč, vždy pouze podle potvrzené závady a nabídky pro konkrétní model.","Jste autorizovaný záruční servis Bosch?","Elektro Specialist je nezávislý servis. Je-li spotřebič v záruce, ověřte nejprve podmínky výrobce nebo prodejce. Pro pozáruční opravu nám zavolejte a sdělte model."],["trouba-nefunguje-ventilator","trub","Trouba nefunguje na horkovzduch","Trouba hřeje při běžném pečení, ale při horkovzdušném režimu se jídlo nedopéká nebo ventilátor neběží.","U různých modelů může být příčinou ventilátor, samostatné kruhové topné těleso či jeho řízení. Chladicí ventilátor není totéž co ventilátor uvnitř pečicího prostoru.","Po vychladnutí ověřte zvolený režim podle návodu. Při neobvyklém hluku troubu vypněte; nezkoušejte ventilátor rozhýbat ručně ani demontovat kryt.","Porovnáme funkci horkovzduchu s běžnými režimy, ověříme ventilátor a odpovídající ohřev.","Ventilátor horkovzduchu od 1 190 Kč nebo topné těleso od 1 070 Kč, pokud je vadný daný díl.","Proč ventilátor běží i po vypnutí trouby?","Chladicí ventilátor může běžet po vypnutí až do ochlazení spotřebiče; konkrétní chování je uvedeno v návodu."],["trouba-prehriva-se","trub","Trouba se přehřívá nebo připaluje jídlo","Pečení je výrazně rychlejší než obvykle, i při správně zvoleném režimu a teplotě.","Příčinou může být nesprávné nastavení, porucha snímače, termostatu nebo řízení ohřevu.","Při podezření na nekontrolovaný ohřev troubu vypněte a dále ji nepoužívejte. Neprovádějte vlastní zkoušky na vysokou teplotu.","Technik ověří průběh teploty, regulaci a zda se topný okruh vypíná správně.","Termostat od 1 790 Kč, pokud se potvrdí jeho závada. Elektronické řízení se nacení podle modelu.","Může být teplota v troubě chvíli vyšší než nastavená?","Mírné výkyvy patří k běžné regulaci, trvalé výrazné přehřívání však vyžaduje odbornou kontrolu."],["susicka-nehreje","susicek","Sušička nehřeje a prádlo zůstává studené","Buben se otáčí, ale prádlo zůstává vlhké a spotřebič nepracuje jako dříve.","Sušička s tepelným čerpadlem obvykle používá nižší teploty než běžná kondenzační sušička. Porucha může být v proudění vzduchu, snímání nebo ohřevu.","Zkontrolujte zvolený program, filtry a náplň podle návodu. Neotevírejte chladivový ani elektrický okruh.","Nejprve určíme konstrukci sušičky, pak ověříme proudění vzduchu a funkci ohřevu. Zásah do chladivového systému vyžaduje příslušnou odbornost.","U modelů s elektrickým ohřevem topné těleso od 1 290 Kč; čištění tepelného čerpadla od 1 390 Kč při zjištěném zanesení.","Má sušička s tepelným čerpadlem vždy horké prádlo?","Ne, obvykle pracuje při nižší teplotě. Důležité je, zda program prádlo skutečně vysuší."],["susicka-nejde-zapnout","susicek","Sušička nejde zapnout nebo nespustí program","Panel nereaguje nebo po stisknutí startu buben nezačne pracovat.","Může být aktivní zámek ovládání, nedovřená dvířka, plná nádržka nebo závada napájení či elektroniky.","Ověřte dvířka, nastavení zámku a nádržku podle návodu. Při vybavování jističe spotřebič nezapínejte znovu.","Prověříme podmínky spuštění, ovládání a napájení. Uveďte, zda panel svítí a zda se zobrazuje hlášení.","Elektronický modul od 2 890 Kč při potvrzení závady; jiné příčiny podle diagnostiky.","Displej svítí, ale buben se nerozbíhá. Co to znamená?","Může být nesplněna podmínka startu nebo vadný pohon. Podstatný je přesný model a případné hlášení."],["mycka-nedokonci-program","mycek","Myčka nedokončí program nebo se zastavuje","Myčka se zastaví během napouštění, mytí, ohřevu nebo vypouštění.","Příčinu pomáhá určit fáze programu: může jít o přívod vody, odtok, cirkulaci, ohřev nebo řízení.","Zaznamenejte chybový kód a fázi zastavení. Při úniku vody nebo zápachu spotřebič nepoužívejte, jinak zkontrolujte uživatelsky dostupný filtr podle návodu.","Technik prověří sled programu a související okruh. Uveďte, zda se zastavení opakuje ve stejné fázi.","Čištění filtrů od 990 Kč při zanesení, topné těleso od 1 090 Kč nebo elektronický modul od 2 690 Kč při potvrzené závadě.","Má smysl program spouštět pořád znovu?","Opakované zastavení naznačuje problém, který je vhodné diagnostikovat; při úniku nebo elektrických potížích myčku vůbec nepoužívejte."],["indukce-nereaguje-dotyk","indukcnich-desek","Indukční deska nereaguje na dotykové ovládání","Displej svítí, ale nelze nastavit výkon nebo zapnout varnou zónu.","Může být aktivní dětský zámek, na panelu může být voda, případně je závada ovládání nebo elektroniky.","Nechte desku vychladnout, osušte ovládací plochu a ověřte zámek podle návodu. Při prasklém skle, jiskření nebo kouři desku nepoužívejte.","Ověříme ovládací panel a komunikaci s výkonovými okruhy. Nahlaste, které části panelu reagují a co zobrazuje displej.","Cena ovládání podle konkrétního modelu a zjištěné závady; silový modul od 2 790 Kč pouze pokud je skutečně vadný.","Proč panel pípá, když na něj nic nemačkám?","Některé modely upozorňují na zakryté nebo mokré ovládání. Přesný význam zjistíte v návodu."]];
if(production&&url.origin==='https://elektrospecialist.cz'){
 const entries=symptomGuides20261205;
 const names={mycek:'Myčky nádobí',susicek:'Sušičky',trub:'Elektrické trouby','indukcnich-desek':'Indukční desky'};
 const esc=escapeHtml;
 const link=(slug,label)=>'<a href="/'+esc(slug)+'.html">'+esc(label)+'</a>';
 const phone='<a class="btn" href="tel:+420770644383">Zavolat technikovi: +420 770 644 383</a>';
 const request='<a class="btn dark-outline" href="/#callback">Poptat opravu</a>';
 const buttons='<div class="buttons">'+phone+request+'</div>';
 const terms='<p>Praha a Středočeský kraj. Výjezd zdarma, diagnostika zdarma při schválené a provedené opravě. Při odmítnutí opravy může být diagnostika zpoplatněna; podmínky sdělíme před objednáním. Telefonické objednávky denně 8:00–23:00, termín podle dostupnosti technika.</p>';
 const cta='<section class="soft" id="telefonicka-pomoc"><div class="wrap"><h2>Spotřebič nefunguje? Zavolejte, pomůžeme vám najít řešení.</h2><p>Nemusíte znát příčinu ani chybový kód. Popište, co se děje, a probereme další postup, možnost opravy a orientační cenu.</p>'+buttons+terms+'</div></section>';
 const listing=(subset)=>'<ul>'+subset.map(e=>'<li>'+link(e[0],e[2])+'</li>').join('')+'</ul>';
 const directory='<section class="soft" id="poruchy-spotrebicu"><div class="wrap"><h2>Poradna: najděte řešení podle příznaku závady</h2><p>Vyberte, co váš spotřebič dělá nebo nedělá. Zjistíte možné příčiny, bezpečné kontroly a možnosti odborné opravy.</p><h3>Pračky</h3>'+listing(reviewedGuides.filter(([n])=>n.startsWith('pracka-')).map(([n,l])=>[n.replace(/\.html$/,''),'pracek',l]))+Object.entries(names).map(([k,n])=>'<h3>'+esc(n)+'</h3>'+listing(entries.filter(e=>e[1]===k))).join('')+buttons+'</div></section>';
 for(const name of ['index.html','poradna.html',...Object.keys(names).flatMap(k=>['servis-'+k+'-praha.html','servis-'+k+'-stredocesky-kraj.html'])]){
  const file=resolve(dest,name);let html=await readFile(file,'utf8');
  if(!html.includes('</main>'))throw Error('Missing main: '+name);
  const key=Object.keys(names).find(k=>name.startsWith('servis-'+k+'-'));
  const block=key?'<section class="soft" id="poruchy-spotrebicu"><div class="wrap"><h2>Nejčastější závady – '+esc(names[key])+'</h2>'+listing(entries.filter(e=>e[1]===key))+'<p><a href="/#poruchy-spotrebicu">Všechny typy spotřebičů a závady</a></p>'+buttons+'</div></section>':directory;
  html=html.replace('</main>',block+'</main>');
  if(name==='index.html'){
   const anchor='<section class="soft quick-request" id="callback">';
   if(html.includes(anchor))html=html.replace(anchor,'<div class="wrap" id="rychla-pomoc"><p><strong>Nefunguje vám spotřebič?</strong> <a href="#poruchy-spotrebicu">Vyhledat závadu podle příznaku</a> · <a href="tel:+420770644383">Poradit se telefonicky: 770 644 383</a></p></div>'+anchor);
   html=html.replace('</main>',cta+'</main>');
  }
  await writeFile(file,html);
 }
 const allFiles=new Set(await readdir(dest));
 for(const [slug,group,title,intro,causes,safe,diagnosis,price,q,a] of entries){
  const filename=slug+'.html';
  if(allFiles.has(filename))throw Error('Refusing to overwrite existing guide '+filename);
  const canonical=url.origin+'/'+filename;
  const desc=title+'? Možné příčiny, bezpečný postup, orientační cena a servis v Praze a Středočeském kraji. Zavolejte 770 644 383.';
  const service='servis-'+group+'-praha.html', region='servis-'+group+'-stredocesky-kraj.html';
  const schema={"@context":"https://schema.org","@graph":[{"@type":"TechArticle","@id":canonical+'#article',"headline":title,"description":intro,"inLanguage":"cs","datePublished":"2026-12-05","dateModified":"2026-12-05","mainEntityOfPage":canonical,"author":{"@type":"Organization","@id":companyId,"name":"Elektro Specialist s.r.o."},"publisher":{"@id":companyId}},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Elektro Specialist","item":url.origin+'/'},{"@type":"ListItem","position":2,"name":names[group],"item":url.origin+'/'+service},{"@type":"ListItem","position":3,"name":title,"item":canonical}]}]};
  const related=entries.filter(e=>e[1]===group&&e[0]!==slug);
  const sourceNote=slug==='servis-trouby-bosch-praha'?'<p>Další pokyny k bezpečnému používání najdete v návodu konkrétního modelu a v <a href="https://www.bosch-home.com/cz/servis/podpora/pecici-trouba-prestala-hrat">oficiální poradně Bosch k ohřevu trouby</a>.</p>':'';
  const h='<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="index,follow"><title>'+esc(title)+' – příčiny a oprava | Elektro Specialist</title><meta name="description" content="'+esc(desc)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:url" content="'+canonical+'"><meta property="og:locale" content="cs_CZ"><meta property="og:type" content="article"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head><body><header class="top"><div class="wrap nav"><a href="/" class="brand">Elektro Specialist <small>Servis domácích spotřebičů</small></a><nav class="links" aria-label="Hlavní navigace"><a href="/">Úvod</a><a href="/#poruchy-spotrebicu">Poradna</a><a href="/'+service+'">'+esc(names[group])+'</a><a href="/kontakt-firma.html">Kontakt</a></nav><a class="call" href="tel:+420770644383">+420 770 644 383</a></div></header><main id="obsah"><section><div class="wrap article"><div class="crumb"><a href="/">Úvod</a> / <a href="/'+service+'">'+esc(names[group])+'</a> / '+esc(title)+'</div><p class="eyebrow">Praktická servisní poradna · Praha a Středočeský kraj</p><h1>'+esc(title)+'</h1><p class="intro">'+esc(intro)+'</p><p><strong>Potřebujete poradit? Zavolejte nám, nemusíte předem znát přesnou příčinu.</strong></p>'+buttons+'<h2>Možné příčiny</h2><p>'+esc(causes)+'</p><h2>Co můžete bezpečně zkontrolovat</h2><p>'+esc(safe)+'</p>'+sourceNote+'<h2>Co prověří technik</h2><p>'+esc(diagnosis)+'</p><h2>Kolik může stát oprava?</h2><p>'+esc(price)+'</p><p>Uvedené ceny jsou orientační výchozí částky, ne automatická diagnóza. Přesnou cenu práce a dílů potvrdíme před opravou.</p>'+terms+'<h2>Častá otázka</h2><h3>'+esc(q)+'</h3><p>'+esc(a)+'</p><h2>Objednejte servis</h2><p>Pokud je to možné, připravte značku a model, popis závady, případný kód a obec. Pokud model neznáte, pomůžeme vám s identifikací.</p>'+buttons+'<p><a href="/'+service+'">Servis v Praze</a> · <a href="/'+region+'">Servis ve Středočeském kraji</a> · <a href="/podminky-servisu.html">Podmínky a ceny</a> · <a href="/realizace.html">Skutečné servisní případy</a></p><h2>Další podobné závady</h2>'+listing(related)+'</div></section></main><footer class="footer"><div class="wrap footer-grid"><div><strong>Elektro Specialist s.r.o.</strong><p>IČO 17707943 · Vratislavova 21/26, Praha 2</p><a href="/kontakt-firma.html">Kontakt a provozovatel</a> · <a href="/ochrana-osobnich-udaju.html">Ochrana osobních údajů</a></div><div><a href="tel:+420770644383">+420 770 644 383</a> · <a href="/#callback">Poptat opravu</a></div></div></footer><div class="bottom"><a class="btn dark-outline" href="tel:+420770644383">Zavolat</a><a class="btn" href="/#callback">Poptat opravu</a></div><script src="/events.js" defer></script></body></html>';
  if(!h.includes('tel:+420770644383')||!h.includes('index,follow')||!h.includes(canonical))throw Error('Invalid guide '+filename);
  await writeFile(resolve(dest,filename),h);locs.push(canonical);
 }
 const llms=['# Elektro Specialist s.r.o.','> Servis domácích spotřebičů v Praze a Středočeském kraji. IČO 17707943. Telefon +420 770 644 383. Operátoři denně 8:00–23:00. Výjezd zdarma, diagnostika zdarma při schválené a provedené opravě. Termín a cenu potvrdíme předem.','','## Základní informace','- [Domovská stránka]('+url.origin+'/)','- [Kontakt]('+url.origin+'/kontakt-firma.html)','- [Podmínky servisu]('+url.origin+'/podminky-servisu.html)','- [Skutečné realizace]('+url.origin+'/realizace.html)','','## Poradna podle závad',...reviewedGuides.map(([f,l])=>'- ['+l+']('+url.origin+'/'+f+')'),...entries.map(e=>'- ['+e[2]+']('+url.origin+'/'+e[0]+'.html)')].join('\n')+'\n';
 await writeFile(resolve(dest,'llms.txt'),llms);
}


if(production&&url.origin==='https://elektrospecialist.cz'){
 const p=resolve(dest,'index.html');let h=await readFile(p,'utf8');
 const desc='Pračka, myčka, sušička, trouba nebo indukce nefunguje? Najděte příčinu, orientační cenu a objednejte technika. Praha a okolí. Výjezd zdarma. 770 644 383.';
 h=h.replace(/<meta\s+name=["']description["'][^>]*>/i,'<meta name="description" content="'+escapeHtml(desc)+'">').replace(/<meta\s+property=["']og:description["'][^>]*>/i,'<meta property="og:description" content="'+escapeHtml(desc)+'">');
 await writeFile(p,h);
}

if(production&&url.origin==='https://elektrospecialist.cz')await expandServiceCatalog({dest,origin:url.origin,locs});

if(production&&url.origin==='https://elektrospecialist.cz'){
 const codes=[
 ['mycka-bosch-e24','Myčka Bosch nebo Siemens – chyba E24','U modelů s tímto významem kódu E24 signalizuje problém s odtokem vody.','Zanesený filtr, omezený odpad nebo porucha odpadního okruhu.','Vypněte myčku, nechte vodu vychladnout a podle návodu zkontrolujte přístupný filtr a viditelnou část hadice.','mycka-nevypousti-vodu.html','https://www.bosch-home.com/cz/servis/podpora/chyby-mycky-nadobi-prehled'],
 ['pracka-lg-oe','Pračka LG – chyba OE','U příslušných modelů LG znamená OE potíže s vypouštěním vody.','Omezený odtok, zanesený filtr nebo závada čerpadla.','Vypněte pračku. Filtr kontrolujte jen podle návodu, po vychladnutí vody a s ohledem na riziko vytečení.','pracka-nevypousti-vodu.html','https://www.lg.com/sk/podpora/rady-tipy-navody/CT20214044-20154403820026'],
 ['pracka-lg-ie','Pračka LG – chyba IE','U příslušných modelů LG upozorňuje IE na nedostatečné napouštění vody.','Uzavřený kohout, omezený přívod nebo závada napouštění.','Ověřte otevření přístupného kohoutu a zda není viditelná hadice zalomená. Nerozebírejte ventil.','pracka-nenapousti-vodu.html','https://www.lg.com/sk/podpora/rady-tipy-navody/CT20214044-20154403820026'],
 ['pracka-electrolux-e20','Pračka Electrolux nebo AEG – chyba E20','U příslušných modelů E20 upozorňuje na potíže s odtokem vody.','Omezená odpadní cesta, filtr nebo čerpadlo.','Vypněte spotřebič a postupujte podle návodu konkrétního modelu. Neotevírejte filtr s horkou vodou v bubnu.','pracka-nevypousti-vodu.html','https://support.electrolux.cz/support-articles/article/chybova-hlaseni-na-displejich-pracek-electrolux']
 ];
 codes.push(...[["pracka-lg-ue","Pračka LG – chyba UE","U příslušných modelů jde o nevyváženou náplň při odstřeďování.","Prádlo může být shluknuté, náplň příliš malá nebo nerovnoměrná; při opakování i mechanická závada.","Po zastavení bubnu upravte rozložení prádla podle návodu. Nepřetěžujte buben.","pracka-neodstreduje.html","https://www.lg.com/cz/podpora"],["pracka-lg-le","Pračka LG – chyba LE","U příslušných modelů kód upozorňuje na problém pohonu bubnu.","Přetížení, omezený pohyb bubnu nebo závada pohonu či řízení.","Ukončete program podle návodu. Po bezpečném odemčení vyjměte část náplně; buben neotáčejte násilím.","pracka-hlasi-chybu.html","https://www.lg.com/cz/podpora"],["mycka-bosch-e09","Myčka Bosch nebo Siemens – chyba E09","U příslušných modelů kód souvisí s ohřevem vody.","Závada topného okruhu, jeho napájení nebo řízení; konkrétní díl určí diagnostika.","Ukončete program podle návodu. Nezkoušejte měřit napětí ani rozebírat myčku.","mycka-nedokonci-program.html","https://www.bosch-home.com/cz/servis/podpora/chyby-mycky-nadobi-prehled"],["mycka-electrolux-i20","Myčka Electrolux nebo AEG – chyba i20","U příslušných modelů jde o problém vypouštění vody.","Zanesený filtr, omezená odpadní cesta nebo závada odtokového systému.","Po vypnutí a vychladnutí zkontrolujte přístupný filtr podle návodu a viditelnou část hadice.","mycka-nevypousti-vodu.html","https://support.electrolux.cz/"],["mycka-electrolux-i30","Myčka Electrolux nebo AEG – chyba i30","U příslušných modelů je aktivována ochrana proti úniku vody.","Únik vody nebo problém systému ochrany; místo závady musí určit technik.","Uzavřete přívod vody, spotřebič nepoužívejte a bezpečně odpojte napájení, pokud je to možné bez kontaktu s vodou. Myčku nenaklánějte.","mycka-nedokonci-program.html","https://support.electrolux.cz/"]]);
 codes.push(...[["pracka-samsung-4c","Pračka Samsung – chyba 4C nebo 4E","U příslušných modelů hlášení upozorňuje na problém s napouštěním vody.","Uzavřený kohout, omezený průtok, zalomená hadice nebo závada napouštěcího systému.","Ověřte otevření kohoutu a viditelnou část přívodní hadice. Při úniku vody spotřebič nepoužívejte.","pracka-nenapousti-vodu.html","https://www.samsung.com/cz/support/"],["pracka-samsung-5c","Pračka Samsung – chyba 5C nebo 5E","U příslušných modelů jde o problém vypouštění vody.","Zanesený filtr, omezený odpad nebo závada čerpadla.","Po vypnutí a vychladnutí vody postupujte podle návodu pro bezpečné vypuštění a kontrolu filtru.","pracka-nevypousti-vodu.html","https://www.samsung.com/cz/support/"],["pracka-samsung-ue","Pračka Samsung – chyba UE nebo Ub","U příslušných modelů pračka nedokáže vyvážit náplň pro odstředění.","Shluknuté prádlo, nevhodná náplň nebo při opakování mechanický problém.","Po zastavení a odemčení bubnu rozložte prádlo rovnoměrně podle návodu.","pracka-neodstreduje.html","https://www.samsung.com/cz/support/"],["pracka-samsung-de","Pračka Samsung – chyba dE nebo dC","U příslušných modelů hlášení souvisí s uzavřením či zajištěním dvířek.","Prádlo zachycené ve dvířkách, nedovření nebo závada zámku či jeho řízení.","Zkontrolujte, zda prádlo nepřekáží zavření. Dvířka neotevírejte násilím a neobcházejte zámek.","pracka-nejde-zapnout.html","https://www.samsung.com/cz/support/"]]);
 codes.push(...[["mycka-miele-f11","Myčka Miele – chyba F11","U modelů popsaných výrobcem hlášení F11 upozorňuje na potíže s vypouštěním vody.","Za potížemi může být filtr, odtoková hadice, zablokované čerpadlo nebo zpětný tok vody. Samotné hlášení neprokazuje, že je čerpadlo vadné.","Myčku vypněte a nechte vodu vychladnout. Podle návodu zkontrolujte jen přístupné části. Pokyny pro starší řady popisují zpětný ventil; u uvedených novějších modelů se liší práce s krytem čerpadla. Pozor na střepy; do prostoru čerpadla nesahejte naslepo.","mycka-nevypousti-vodu.html","https://www.miele.cz/support/customer-assistance/myti_nadobi-1475/vsechny_kategorie/chyba_f11_g1xxxg6xxx-92911423883","Nahlaste model a zda v myčce zůstane voda po skončení programu, nebo se vrací až později.","https://www.miele.cz/support/customer-assistance/myti_nadobi-1475/vsechny_kategorie/chyba_f11_g7xxx_a_g5xxx_discovery_od_roku_vyroby_2019-92912294795"],["mycka-miele-f70","Myčka Miele – chyba F70","F70 znamená, že zareagovala ochrana Waterproof. Myčka může přerušit program a spustit vypouštění.","Ochrana upozorňuje na závadu, ale z kódu samotného nelze určit, kudy případně voda uniká.","Nespouštějte další cyklus. Zavřete přívod vody, pokud je bezpečně přístupný, a myčku vypněte. Pokud je voda u elektrického připojení, zástrčky se nedotýkejte. Myčku nenaklánějte.","mycka-nedokonci-program.html","https://www.miele.cz/support/customer-assistance/myti_nadobi-1475/vsechny_kategorie/chyba_f70_system_waterproof-92659753867","Při objednání uveďte model, zda je voda vidět mimo myčku a zda čerpadlo zůstalo v chodu."],["pracka-electrolux-e40","Pračka Electrolux – chyba E40","E40 na uvedených pračkách Electrolux upozorňuje na problém se zavřením nebo zajištěním dvířek.","Dvířka nemusí doléhat nebo v nich může být zachycené prádlo. Samotný kód nepotvrzuje závadu zámku.","Pokud jsou dvířka odemčená, zkontrolujte, zda prádlo nebrání dovření. Dvířka neotevírejte násilím a neobcházejte zámek.","pracka-nejde-zapnout.html","https://support.electrolux.cz/support-articles/article/pracka-zobrazuje-chybovou-zpravu-e40-nebo-4x-zapipa--4x-zablika","Pokud se hlášení vrací, pračku nepoužívejte. Připravte PNC z typového štítku, kód a informaci, zda se chyba ukazuje už při startu."]]);
 codes.push(...[["pracka-hotpoint-f05","Pračka Hotpoint – chyba F05","U praček odpovídajících britské servisní tabulce Hotpoint hlásí F05 problém s odtokem. V bubnu může zůstat voda a dvířka mohou zůstat zamčená.","Překážka ve filtru nebo odpadu může bránit vypouštění; závadu čerpadla je třeba ověřit.","Vypněte pračku, nechte vodu vychladnout a dvířka neotvírejte silou. Zkontrolujte viditelnou hadici a filtr pouze postupem pro svůj model, s připravenou nádobou na vodu.","pracka-nevypousti-vodu.html","https://www.hotpoint.co.uk/service/washing-machine-repair/error-codes","Pokud voda neodtéká ani po povolené kontrole, objednejte servis. Uveďte model a zda je při vypouštění slyšet čerpadlo."],["pracka-hotpoint-f08","Pračka Hotpoint – chyba F08","Podle britské servisní tabulky Hotpoint souvisí F08 u příslušných praček s ohřevem; program se může zastavit během praní.","Příčina může být v topném okruhu nebo jeho řízení. Kód sám nestačí k objednání topného tělesa.","Ukončete program podle návodu a pračku odpojte, pokud je to bezpečné. Nezkoušejte další horký cyklus ani měření elektrických součástí.","pracka-neohriva-vodu.html","https://www.hotpoint.co.uk/service/washing-machine-repair/error-codes","Technikovi sdělte model, zvolenou teplotu a okamžik zastavení programu. U českého modelu ověřte význam podle jeho dokumentace."],["pracka-electrolux-e50","Pračka Electrolux – chyba E50","U praček a kombinovaných praček se sušičkou popsaných výrobcem upozorňuje E50 na poruchu motoru.","Buben se nemusí rozběhnout nebo se program zastaví. Bez diagnostiky nelze rozlišit závadu motoru od problému jeho řízení.","Spotřebič vypněte a bezpečně odpojte. Nepokoušejte se roztočit buben násilím ani opakovaně spouštět program.","pracka-hlasi-chybu.html","https://support.electrolux.cz/support-articles/article/pracka-zobrazi-chybove-hlaseni-e50","Připravte PNC, přesný kód a informaci, zda se buben před zastavením vůbec otáčel. Pračku do odstranění závady nepoužívejte."]]);
 codes.push(...[
  ["mycka-bosch-e22","Myčka Bosch – chyba E22","U modelů popsaných výrobcem upozorňuje E22 na zanesené filtry. Pokud myčka hlásí E22, nejprve zkontrolujte přístupný filtr podle návodu ke svému modelu.","Filtr může být zanesený zbytky jídla nebo špatně usazený po čištění. Samotné hlášení nepotvrzuje závadu čerpadla.","Myčku vypněte a nechte vodu vychladnout. Vyčistěte pouze přístupný filtr podle návodu a po vrácení ověřte, že správně drží. Do prostoru čerpadla nesahejte naslepo.","mycka-nevypousti-vodu.html","https://www.bosch-home.com/cz/servis/podpora/chyba-mycky-nadobi-e22","Vrací-li se E22, připravte E-Nr z typového štítku a upřesněte, kdy se kód zobrazí a zda v myčce zůstává voda."],
  ["pracka-bosch-e23","Pračka Bosch – chyba E23 nebo F23","U praček Bosch popsaných výrobcem znamená E23 nebo F23 aktivaci ochrany AquaStop. Nejde o stejnou závadu jako E23 na myčce Bosch. Další praní ani reset nezkoušejte.","Kód potvrzuje reakci ochrany, nikoli místo případného úniku. Příčinu má ověřit technik; Bosch nedoporučuje domácí opravu.","Je-li přívodní kohout bezpečně přístupný, zavřete ho. Pokud je voda u elektrického připojení, zástrčky ani mokrého spotřebiče se nedotýkejte. Pračku nenaklánějte.","pracka-tece.html","https://www.bosch-home.com/cz/servis/podpora/chyba-pracky-e23-nebo-f23","Při objednání servisu uveďte E-Nr, přesný kód a zda je voda vidět mimo pračku. Na další cyklus nečekejte."],
  ["pracka-electrolux-e10","Pračka Electrolux – chyba E10 nebo C1","U praček popsaných výrobcem hlášení E10 nebo C1 obvykle upozorňuje na potíže s napouštěním nebo nedostatek vody. V některých případech může souviset i s vypouštěním.","Příčinou může být uzavřený přívod, omezený průtok nebo nesprávná poloha odtokové hadice. Kód sám o sobě neprokazuje vadný ventil.","Bez rozebírání ověřte, zda je otevřený přívodní kohout a zda nejsou viditelné hadice zalomené. Neměňte jejich zapojení naslepo; správné vedení ověřte v návodu svého modelu.","pracka-nenapousti-vodu.html","https://support.electrolux.cz/support-articles/article/pracka-zobrazuje-chybovou-zpravu-e10-c1-nebo-1x-zapipa--1x-zablika","Pokud se kód vrací, připravte PNC z typového štítku a popište, zda se cyklus zastaví při napouštění nebo až později."]
 ]);
 const esc=escapeHtml;
 const existing=new Set(await readdir(dest));
 const links=[];
 for(const [slug,title,meaning,causes,safe,related,source,intake,extraSource] of codes){
  const name=slug+'.html', canonical=url.origin+'/'+name;
  links.push('<li><a href="/'+name+'">'+esc(title)+'</a></li>');
  if(existing.has(name))continue;
  const schema={"@context":"https://schema.org","@type":"TechArticle","headline":title,"inLanguage":"cs","mainEntityOfPage":canonical,"author":{"@type":"Organization","name":"Elektro Specialist s.r.o."}};
  const service=slug.startsWith('mycka-')?'servis-mycek-praha.html':'servis-pracek-praha.html';
  const intakeLine=intake||'Pokud se chyba opakuje, sdělte nám přesný model, kód a fázi programu.';
  const sources='<a href="'+esc(source)+'">Oficiální poradna výrobce</a>'+(extraSource?' · <a href="'+esc(extraSource)+'">Pokyny pro řady G7xxx a G5xxx Discovery od roku 2019</a>':'');
  const h='<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="index,follow"><title>'+esc(title)+' – význam a oprava | Elektro Specialist</title><meta name="description" content="'+esc(meaning)+' Bezpečný postup a servis v Praze a Středočeském kraji."><link rel="canonical" href="'+canonical+'"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">'+JSON.stringify(schema)+'</script></head><body><header class="top"><div class="wrap nav"><a class="brand" href="/">Elektro Specialist</a><a href="/poradna.html">Poradna</a><a class="call" href="tel:+420770644383">+420 770 644 383</a></div></header><main><section><div class="wrap article"><h1>'+esc(title)+'</h1><p class="intro">'+esc(meaning)+'</p><p>Přesný význam ověřte v návodu podle modelového označení. Samotný kód neurčuje vadný díl.</p><h2>Možné příčiny</h2><p>'+esc(causes)+'</p><h2>Co bezpečně zkontrolovat</h2><p>'+esc(safe)+'</p><p>Při úniku vody, kouři nebo vybavování jističe spotřebič nepoužívejte. Neodstraňujte kryty.</p><h2>Kdy objednat servis</h2><p>'+esc(intakeLine)+' Příčinu a cenu opravy potvrdíme po diagnostice. Servis v Praze a Středočeském kraji.</p><div class="buttons"><a class="btn" href="tel:+420770644383">Zavolat technikovi</a><a class="btn dark-outline" href="/#callback">Poptat opravu</a></div><p>'+sources+'</p><p><a href="/'+service+'">Servis v Praze</a> · <a href="/'+related+'">Související závada</a> · <a href="/chybove-kody-spotrebicu.html">Všechny chybové kódy</a></p></div></section></main><footer class="footer"><div class="wrap">Elektro Specialist s.r.o. · IČO 17707943 · <a href="/kontakt-firma.html">Kontakt</a></div></footer></body></html>';
  await writeFile(resolve(dest,name),h);locs.push(canonical);
 }
 for(const name of ['index.html','poradna.html']){
  const p=resolve(dest,name);const h=await readFile(p,'utf8');
  await writeFile(p,h.replace('</main>','<section class="soft" id="kody-poradna"><div class="wrap"><h2>Chybové kódy praček a myček</h2><ul>'+links.join('')+'</ul></div></section></main>'));
 }
 const hubPath=resolve(dest,'chybove-kody-spotrebicu.html');
 const hub=await readFile(hubPath,'utf8');
 const start='<h2>Kódy myček a praček</h2>', end='<h2>Kód není automatická diagnóza</h2>';
 const from=hub.indexOf(start), to=hub.indexOf(end,from);
 if(from<0||to<0)throw Error('Missing error-code directory section');
 const initial=[...hub.slice(from,to).matchAll(/<a href="\/((?:pracka|mycka)-[a-z0-9-]+)\.html">([^<]+)<\/a>/g)];
 if(initial.length===0)throw Error('Missing initial error-code links');
 const directory=new Map(initial.map(([,slug,label])=>[slug,label]));
 for(const [slug,title] of codes)if(!directory.has(slug))directory.set(slug,esc(title));
 const generated=new Set(await readdir(dest));
 for(const slug of directory.keys())if(!generated.has(slug+'.html'))throw Error('Missing error-code page '+slug);
 const applianceGroups=[['pracka-','Pračky'],['mycka-','Myčky nádobí']];
 const grouped=applianceGroups.map(([prefix,title])=>{
  const rows=[...directory].filter(([slug])=>slug.startsWith(prefix)).sort(([a],[b])=>a.localeCompare(b,'cs'));
  return '<h2>'+title+'</h2><ul>'+rows.map(([slug,label])=>'<li><a href="/'+slug+'.html">'+label+'</a></li>').join('')+'</ul>';
 }).join('');
 await writeFile(hubPath,hub.slice(0,from)+grouped+hub.slice(to));

}

const updatedSymptomGuides = new Map([
 ['mycka-nevypousti-vodu.html', ['Je na displeji Bosch E22 nebo E24?', 'U myček Bosch může E22 upozornit na zanesené filtry, kdežto E24 u příslušných modelů hlásí problém s odtokem. Zapište celý kód a označení E-Nr. Filtr kontrolujte jen po vypnutí myčky a vychladnutí vody, podle návodu ke konkrétnímu modelu. Hlášení samo o sobě neprokazuje vadné čerpadlo.', [['mycka-bosch-e22.html','Bosch E22: co zkontrolovat u filtru'],['mycka-bosch-e24.html','Bosch E24: potíže s vypouštěním']]]],
 ['pracka-tece.html', ['Pračka Bosch hlásí E23 nebo F23: co dělat?', 'U praček Bosch popsaných výrobcem tento kód znamená, že zareagovala ochrana AquaStop. Nezkoušejte další praní ani reset. Je-li to bezpečné, zavřete přívod vody. Pokud je voda u elektrického připojení, zástrčky se nedotýkejte. Připravte pro servis E-Nr a informaci, zda voda unikla i na podlahu.', [['pracka-bosch-e23.html','Podrobný postup pro pračku Bosch s E23/F23']]]],
 ['pracka-nenapousti-vodu.html', ['Pračka Electrolux hlásí E10 nebo C1', 'U popsaných praček Electrolux může E10 nebo C1 upozornit na problém s napouštěním, ale někdy souvisí i s vypouštěním. Bez rozebírání ověřte, zda je otevřený přívod vody a zda není viditelná hadice zalomená. Pro diagnostiku připravte PNC a fázi, ve které se program zastaví.', [['pracka-electrolux-e10.html','Electrolux E10/C1: jak popsat závadu a co ověřit']]]],
 ['pracka-nevypousti-vodu.html', ['Co znamená F05 u Hotpoint a E20 u Electrolux?', 'Oba kódy u odpovídajících modelů upozorňují na potíže s vypouštěním. Neznamenají automaticky vadné čerpadlo. Jestli je v bubnu horká voda nebo jsou dvířka zamčená, dvířka neotevírejte násilím. Podle značky a modelu si ověřte pokyny pro bezpečnou kontrolu v návodu výrobce.', [['pracka-hotpoint-f05.html','Hotpoint F05: proč voda zůstává v bubnu'],['pracka-electrolux-e20.html','Electrolux E20: co může bránit vypouštění']]]],
]);
if(production&&url.origin==='https://elektrospecialist.cz'){
 for(const [name,[heading,summary,links]] of updatedSymptomGuides){
  const file=resolve(dest,name);
  const html=await readFile(file,'utf8');
  if(html.split('</main>').length!==2)throw Error('Missing main section: '+name);
  for(const [target] of links)await readFile(resolve(dest,target),'utf8');
  const list=links.map(([target,label])=>'<li><a href="/'+target+'">'+escapeHtml(label)+'</a></li>').join('');
  const context='<section class="soft" id="souvisejici-chybove-kody"><div class="wrap"><h2>'+escapeHtml(heading)+'</h2><p>'+escapeHtml(summary)+'</p><ul>'+list+'</ul></div></section>';
  await writeFile(file,html.replace('</main>',context+'</main>'));
 }
}

const zizkovWasherCase = 'https://elektrospecialist.info/pripady/vymena-loziska-pracky-aeg-zizkov.html';
const boschE15Case = 'https://elektrospecialist.info/pripady/oprava-mycky-bosch-e15-praha-6.html';
const aegI20Case = 'https://elektrospecialist.info/pripady/oprava-mycky-aeg-i20.html';
const serviceCaseGuides = new Map([
 ['servis-mycek-praha.html', ['Dvě skutečné opravy: únik vody a neprůchodný odtok', 'U myčky Bosch v Praze 6 se při chybě E15 potvrdila netěsnost u vany a pomohla výměna těsnění. U myčky AEG s chybou i20 stačilo vyčistit vypouštěcí hadici. U obou závad diagnostika určila rozsah práce; samotný kód nestačil k rozhodnutí o výměně dílů.', [[boschE15Case,'Fotodokumentace opravy Bosch v Praze 6'],[aegI20Case,'Fotodokumentace opravy AEG s chybou i20']]]],
 ['cena-opravy-mycek.html', ['Kolik stály dvě doložené opravy myčky?', 'Zákazník s myčkou Bosch a hlášením E15 uhradil 2 640 Kč za opravu s originální sadou těsnění. U myčky AEG s i20 zákazník zaplatil 1 680 Kč za zásah bez výměny dílů. Jsou to ceny konkrétních zakázek, nikoli pevné sazby za chybový kód.', [[boschE15Case,'Zakázka Bosch E15 za 2 640 Kč'],[aegI20Case,'Zakázka AEG i20 za 1 680 Kč']]]],
 ['mycka-bosch-e15.html', ['Bosch E15 v Praze 6: netěsnost u vany', 'Myčka v tomto případě hlásila E15 a nepřetržitě vypouštěla. Technik lokalizoval netěsnost u vany v oblasti čerpadla a vyměnil těsnění za originální opravnou sadu. Po zkoušce myčka fungovala. Tento nález není univerzální příčinou E15.', [[boschE15Case,'Celý případ Bosch E15 a fotografie']]]],
 ['mycka-electrolux-i20.html', ['AEG i20: vypouštění se obnovilo bez výměny dílu', 'U zdokumentované myčky AEG technik našel neprůchodnou vypouštěcí hadici, nikoli vadné čerpadlo. Hadici vyčistil a po zapojení ověřil napouštění i vypouštění. Chyba se při zkoušce nevrátila. U jiného stroje stejný kód příčinu neurčuje.', [[aegI20Case,'Celý případ AEG i20 a fotografie']]]],

 ['servis-pracek-praha.html', ['Oprava pračky AEG v Praze 3: hučení při odstřeďování', 'Pračka AEG L6FBG68SC v Žižkově při odstřeďování silně hučela. Technik při návštěvě zjistil vadné ložisko a vyměnil je u zákazníka. Po funkční zkoušce pračka pracovala bez nadměrného hluku. Zákazník za tuto konkrétní opravu uhradil 3 860 Kč.']],
 ['pracka-hluci.html', ['Silné hučení: potvrzená závada ložiska u pračky AEG', 'U modelu AEG L6FBG68SC v Žižkově se hučení výrazně zesilovalo při odstřeďování. Vadné ložisko potvrdila až diagnostika na místě. Po výměně a funkční zkoušce pračka pracovala bez nadměrného hluku. Zásah trval čtyři hodiny od příjezdu a zákazník uhradil 3 860 Kč. Částka platí pro tuto zakázku. Při hlášení obdobné poruchy popište, zda hluk vzniká při vypouštění, nebo roste s otáčkami bubnu; samotný zvuk není diagnóza.']],
 ['cena-opravy-pracky.html', ['Příklad skutečné ceny: výměna ložiska AEG za 3 860 Kč', 'Při opravě pračky AEG L6FBG68SC v Praze 3 technik vyměnil vadné ložisko a ověřil chod pračky. Zákazník uhradil 3 860 Kč. Jde o cenu jedné doložené zakázky, nikoli pevnou sazbu pro jiný model nebo stejný příznak.']],
]);
if(production&&url.origin==='https://elektrospecialist.cz'){
 for(const [name,[heading,summary,links=[[zizkovWasherCase,'Prohlédnout fotodokumentaci opravy v Žižkově']]]] of serviceCaseGuides){
  const file=resolve(dest,name);
  const html=await readFile(file,'utf8');
  if(html.split('</main>').length!==2)throw Error('Missing main section: '+name);
  const id=links[0][0]===zizkovWasherCase?'oprava-aeg-zizkov':'overene-opravy-mycek';
  const evidence='<section class="soft" id="'+id+'"><div class="wrap"><h2>'+escapeHtml(heading)+'</h2><p>'+escapeHtml(summary)+'</p><p>'+links.map(([href,label])=>'<a href="'+escapeHtml(href)+'">'+escapeHtml(label)+'</a>').join(' · ')+'</p></div></section>';
  await writeFile(file,html.replace('</main>',evidence+'</main>'));
 }
}

const verifiedDecember24Cases = new Map([
 ['pracka-lg-oe.html', ['LG OE v Praze 12: čerpadlo zablokovala mince', 'U pračky LG F4TURBO9 zůstala voda v bubnu a dvířka se neotevřela. Technik při diagnostice našel minci blokující vypouštěcí čerpadlo, odstranil ji a čerpadlo vyčistil. Po zkoušce pračka fungovala; výměna čerpadla nebyla nutná. Oprava trvala 80 minut. Kód OE sám o sobě neznamená, že je čerpadlo vadné.', 'https://elektrospecialist.info/pripady/oprava-pracky-lg-oe-praha-12.html']],
 ['mycka-electrolux-i30.html', ['Electrolux i30: únik vody a vadný snímač hladiny', 'V doloženém případě myčka nepřetržitě vypouštěla. Technik zjistil únik vody přes dvířka a vadný snímač hladiny, který vyměnil. Při zkoušce myčka správně napouštěla i vypouštěla. Zásah včetně výjezdu trval 2 hodiny a 10 minut. U jiné myčky může mít i30 odlišnou příčinu; při úniku vody ji dále nepoužívejte.', 'https://elektrospecialist.info/pripady/oprava-mycky-electrolux-i30.html']],
 ['pracka-nenapousti-vodu.html', ['Pračka AEG v Praze 8: voda chyběla až při máchání', 'Více než 18 let používaná pračka hlásila E10 a nedokončila program. Technik zjistil, že při máchání nefungoval jeden ze tří napouštěcích ventilů. Po výměně pračka opět pracovala normálně. Oprava trvala 90 minut a zákazník uhradil 1 697 Kč. Cena platí pro tuto zakázku, nikoli pro každý případ E10.', 'https://elektrospecialist.info/pripady/oprava-pracky-aeg-e10-praha-8.html']],
 ["susicka-netoci-bubnem.html",["AEG T8DFE68SC v Praze 8: prasklý hnací řemen","U sušičky s tepelným čerpadlem AEG T8DFE68SC (PNC 916098736/01) se buben přestal otáčet. Technik při návštěvě zjistil prasklý hnací řemen a vyměnil jej na místě. Sušička opět fungovala; oprava trvala nejvýše 90 minut. U jiného modelu je třeba prověřit i pohon a mechanické uložení, nikoli objednávat řemen jen podle příznaku.","https://elektrospecialist.info/pripady/oprava-susicky-aeg-remen-praha-8.html"]],
 ["trouba-nehreje.html",["Whirlpool: trouba přestala hřát zespodu","Při pečení vybavil jistič a spodní ohřev přestal fungovat. Technik u trouby Whirlpool zjistil vadné spodní topné těleso, které měl s sebou a vyměnil na místě. Oprava trvala 40 minut a stála 2 138 Kč včetně dílu a montáže. Jde o cenu konkrétní zakázky. Pokud trouba vyhazuje jistič, do kontroly ji znovu nezapínejte.","https://elektrospecialist.info/pripady/oprava-trouby-whirlpool-spodni-ohrev.html"]],
 ["mycka-tece.html",["Proč nestačí vyměnit těsnění dvířek?","V Praze 6 myčka Bosch s hlášením E15 stále vypouštěla. Technik našel netěsnost u vany v oblasti čerpadla a použil originální sadu těsnění. Samotná oprava trvala 48 minut a zákazník uhradil 2 640 Kč. Tento případ ukazuje, že voda pod myčkou nemusí pocházet z dvířek. Při hlášení E15 spotřebič nepoužívejte a místo úniku nechte ověřit.","https://elektrospecialist.info/pripady/oprava-mycky-bosch-e15-praha-6.html"]]
]);
if(production&&url.origin==='https://elektrospecialist.cz'){
 for(const [name,[heading,summary,href]] of verifiedDecember24Cases){
  const file=resolve(dest,name), html=await readFile(file,'utf8');
  if(html.split('</main>').length!==2)throw Error('Missing main section: '+name);
  if(html.includes(href))continue;
  const section='<section class="soft" id="dolozena-oprava"><div class="wrap"><h2>'+escapeHtml(heading)+'</h2><p>'+escapeHtml(summary)+'</p><p><a href="'+escapeHtml(href)+'">Celý servisní případ a fotodokumentace</a></p></div></section>';
  await writeFile(file,html.replace('</main>',section+'</main>'));
 }
}

if(production&&url.origin==='https://elektrospecialist.cz')await finalizeIndexing({dest,origin:url.origin,locs});
if(production&&url.origin==='https://elektrospecialist.cz')await refineHomepageSeo({dest,origin:url.origin,locs});
if(production&&url.origin==='https://elektrospecialist.cz'){
 const paths=await readdir(dest,{recursive:true});
 for(const name of paths.filter(name=>name.endsWith('.html'))){
  const file=resolve(dest,name), html=await readFile(file,'utf8');
  if(html.includes('https://maps.app.goo.gl/5jGoca9Hrc9frP116'))await writeFile(file,html.replaceAll('https://maps.app.goo.gl/5jGoca9Hrc9frP116','https://www.google.com/maps/place/Elektro+Specialist+s.r.o./data=!4m7!3m6!1s0x470b95a67973d257:0x8f666c07d5d45747!8m2!3d50.0662104!4d14.4191553!16s%2Fg%2F11w305pk17!19sChIJV9JzeaaVC0cRR1fU1QdsZo8'));
 }
}

const priorityEvidence=[["servis-pracek-praha.html","Kolik stála oprava hlučné pračky v Žižkově?","Výměna ložiska pračky AEG v Žižkově stála 3 860 Kč. Po zkoušce pračka odstřeďovala bez nadměrného hluku. Jde o cenu konkrétního zásahu, ne o ceníkovou sazbu.","aeg-pracka-zizkov","Prohlédnout servisní záznam pračky AEG","replace-washer"],["servis-mycek-praha.html","Jak se opravila myčka Bosch, která nevypouštěla?","U myčky Bosch v Praze 8 technik našel ve vypouštěcím čerpadle sklo a čerpadlo vyměnil. Zakázka s hlášením E24 a E23 stála 2 860 Kč.","bosch-mycka-e24-e23-sklo-praha-8","Otevřít záznam opravy myčky Bosch","price"],["servis-susicek-praha.html","Kolik stála výměna pantu dvířek sušičky AEG?","Ve Velké Dobré technik vyměnil pant dvířek a ověřil chod sušičky. Celá zakázka stála 2 345 Kč. Cena platí pro tento případ.","aeg-susicka-pant-velka-dobra","Otevřít servisní záznam sušičky AEG"],["pracka-nevypousti-vodu.html","Příklad: pračka Candy po hlášení E03","U pračky Candy v Jesenici technik vyměnil vypouštěcí čerpadlo a pročistil odpad. Zakázka stála 2 540 Kč. Samotné hlášení neříká, že se musí vyměnit čerpadlo.","candy-e03-jesenice","Otevřít servisní záznam Candy E03"],["mycka-nevypousti-vodu.html","Příklad z Prahy 8: sklo ve vypouštěcím čerpadle","U myčky Bosch, která nevypouštěla a hlásila E24 a E23, našel technik sklo v čerpadle. Čerpadlo vyměnil. Vedle čištění hadice je to příklad jiného řešení stejného příznaku.","bosch-mycka-e24-e23-sklo-praha-8","Otevřít servisní záznam z Prahy 8"],["mycka-bosch-e15.html","Kdy diagnostika E15 nevedla k opravě?","U myčky Bosch ve Velkých Popovicích technik zjistil poškozenou nádobu systému sušení. Zákazník se rozhodl spotřebič vyměnit. Účtovaných 1 500 Kč bylo za tento zásah bez opravy.","bosch-mycka-e15-diagnostika-velke-popovice","Otevřít záznam diagnostiky Bosch E15"],["mycka-electrolux-i20.html","Příklad i20: příčina byla v domovním odpadu","U myčky AEG v Liboměřicích technik při hlášení i20 zjistil problém v domovním odpadu. Oprava myčky ani vyčištění odpadu nejsou zaznamenány; případ vedeme jako diagnostiku.","aeg-mycka-i20-odpad-libomerice","Otevřít záznam diagnostiky AEG i20"],["cena-opravy-mycek.html","Příklad skutečné ceny: čerpadlo myčky Bosch","Výměna vypouštěcího čerpadla u myčky Bosch v Praze 8 stála v této zakázce 2 860 Kč. Technik našel v čerpadle sklo. Nejde o pevnou cenu za kód E24 nebo E23.","bosch-mycka-e24-e23-sklo-praha-8","Otevřít zakázku Bosch za 2 860 Kč"],["mycka-bosch-e24.html","Příklad E24 a E23: sklo v čerpadle","Myčka v Praze 8 přestala vypouštět a hlásila E24 i E23. Technik našel sklo uvnitř vypouštěcího čerpadla a čerpadlo vyměnil. Tento nález není příčinou všech chyb E24.","bosch-mycka-e24-e23-sklo-praha-8","Otevřít doloženou opravu"]]; 
const pragueCaseCards = {
  'servis-pracek-praha.html': [
    ['aeg-pracka-zizkov', 'AEG v Žižkově: hučení při odstřeďování', 'Pračka při odstřeďování silně hučela. Technik vyměnil vadné ložisko a při zkoušce pračka pracovala bez nadměrného hluku. Zakázka stála 3 860 Kč.'],
    ['aeg-pracka-1998-filtr-cerpadlo-praha-4', 'AEG v Praze 4: únik vody při odstřeďování', 'Při odstřeďování unikala voda a filtr nešel vytáhnout. Technik vyčistil filtr a vyměnil vypouštěcí čerpadlo a dva tlumiče. Cena dokončené opravy byla 3 460 Kč.'],
    ['pracka-praha-7', 'Pračka v Praze 7: ulomený háček dvířek', 'Ulomený háček zůstal v zámku. Technik odstranil ulomenou část a vyměnil háček přímo u zákazníka. Původní zámek nebylo nutné měnit. Zakázka stála 1 860 Kč.']
  ],
  'servis-mycek-praha.html': [
    ['bosch-mycka-e24-e23-sklo-praha-8', 'Bosch v Praze 8: myčka nevypouštěla', 'Myčka hlásila E24 a E23. Technik našel sklo ve vypouštěcím čerpadle a čerpadlo vyměnil. Cena dokončené opravy byla 2 860 Kč.'],
    ['bosch-mycka-e15-praha-6', 'Bosch v Praze 6: chyba E15 a netěsnost', 'Myčka nepřetržitě vypouštěla. Technik našel netěsnost u vany, vyměnil těsnění a funkční zkouška potvrdila, že myčka pracuje. Zakázka stála 2 640 Kč.', boschE15Case],
    ['aeg-mycka-i20', 'AEG: chyba i20 a neprůchodná odtoková hadice', 'Myčka nevypouštěla. Technik vyčistil odtokovou hadici bez výměny dílů. Při zkoušce myčka napouštěla i vypouštěla. Zakázka stála 1 680 Kč.', aegI20Case]
  ]
};

const priorityEvidencePages=new Set();
if(production&&url.origin==='https://elektrospecialist.cz'){
 const localUrl=name=>url.origin+'/'+(name==='index.html'?'':name);
 const list=new Set(locs);
 const docs=new Map();
 for(const name of (await readdir(dest)).filter(n=>n.endsWith('.html'))){
   docs.set(localUrl(name),{name,html:await readFile(resolve(dest,name),'utf8')});
 }
 const aliases=new Map();
 for(const [address,{html}] of docs){
   if(list.has(address))continue;
   const robots=html.match(/<meta\b[^>]*\bname=["']robots["'][^>]*>/i)?.[0]??'';
   const canonical=html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["']([^"']+)["']/i)?.[1];
   if(/\bnoindex\b/i.test(robots)&&canonical&&canonical!==address&&list.has(canonical)&&docs.has(canonical))aliases.set(address,canonical);
 }
 let changed=0, pages=0; const pairs=new Set();
 const updateLinks=(html,address)=>html.replace(/(<a\b[^>]*?\s+href=)(["'])([^"']+)\2/gi,(tag,prefix,quote,raw)=>{
   if(raw.startsWith('#'))return tag;
   let u;try{u=new URL(raw,address)}catch{return tag}
   const target=aliases.get(u.origin+u.pathname);
   if(!target)return tag;
   const anchor=u.hash.slice(1);
   if(anchor&&!docs.get(target).html.includes('id="'+anchor+'"')&&!docs.get(target).html.includes("id='"+anchor+"'"))return tag;
   pairs.add(address+' '+u.pathname);changed++;
   return prefix+quote+new URL(target).pathname+u.search+u.hash+quote;
 });
 const portfolio=docs.get(localUrl('realizace.html')).html;
 for(const [name,title,copy,caseId,label,placement] of priorityEvidence){
   const record=docs.get(localUrl(name));
   if(!record||!list.has(localUrl(name)))throw Error('Missing priority URL '+name);
   if(!portfolio.includes('id="'+caseId+'"'))throw Error('Missing portfolio anchor '+caseId);
   const id=placement==='replace-washer'?'oprava-aeg-zizkov':'overeny-servisni-pripad';
   let original=record.html;
   if(placement==='replace-washer'){
     const marker=/<section class="soft" id="oprava-aeg-zizkov">[\s\S]*?<\/section>/;
     if(!marker.test(original))throw Error('Missing original washer case');
     original=original.replace(marker,'');
   }
   if(original.includes('id="'+id+'"'))throw Error('Duplicate case block: '+name);
   const cards=pragueCaseCards[name];
   if(name==='servis-mycek-praha.html'){
     const marker=/<section class="soft" id="overene-opravy-mycek">[\s\S]*?<\/section>/;
     if(!marker.test(original))throw Error('Missing original dishwasher cases');
     original=original.replace(marker,'');
   }
   const block=cards
     ? '<section class="soft" id="'+id+'"><div class="wrap"'+(name==='servis-mycek-praha.html'?' id="overene-opravy-mycek"':'')+'><h2>Ukázky oprav a skutečné ceny</h2><p>Uvedené ceny platí pro tyto konkrétní zakázky. Cenu vaší opravy potvrdíme po diagnostice.</p>'+cards.map(([anchor,heading,summary,photo])=>{
         if(!portfolio.includes('id="'+anchor+'"'))throw Error('Missing portfolio anchor '+anchor);
         return '<article><h3>'+escapeHtml(heading)+'</h3><p>'+escapeHtml(summary)+'</p><p><a href="/realizace.html#'+anchor+'">Servisní záznam: '+escapeHtml(heading)+'</a>'+(photo?' · <a href="'+escapeHtml(photo)+'">Fotodokumentace</a>':'')+'</p></article>';
       }).join('')+'</div></section>'
     : '<section class="soft" id="'+id+'"><div class="wrap"><h2>'+escapeHtml(title)+'</h2><p>'+escapeHtml(copy)+'</p><p><a href="/realizace.html#'+caseId+'">'+escapeHtml(label)+'</a></p></div></section>';
   if((placement==='price'||placement==='replace-washer')&&original.includes('<section class="soft" id="servisni-cenik-2026"')){
     original=original.replace('<section class="soft" id="servisni-cenik-2026"',block+'<section class="soft" id="servisni-cenik-2026"');
   }else{
     if(original.split('</main>').length!==2)throw Error('Missing main section: '+name);
     original=original.replace('</main>',block+'</main>');
   }
   record.html=original;priorityEvidencePages.add(name);
 }
 for(const [address,record] of docs){
   if(!list.has(address))continue;
   const revised=updateLinks(record.html,address);
   if(revised!==record.html){pages++;priorityEvidencePages.add(record.name)}
   if(priorityEvidencePages.has(record.name))await writeFile(resolve(dest,record.name),revised);
 }
 console.log('Internal link rollout: '+pairs.size+' unique source/target pairs ('+changed+' links on '+pages+' pages); '+priorityEvidence.length+' priority case placements.');
}


if(production&&url.origin==='https://elektrospecialist.cz'){
 const file=resolve(dest,'index.html');
 let homepage=await readFile(file,'utf8');
 function swap(pattern,updated){
   if(!pattern.test(homepage))throw Error('Missing homepage source: '+pattern);
   homepage=homepage.replace(pattern,()=>updated);
 }
 const flattened=[];
 homepage=homepage.replace(/<script\b[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,(_,raw)=>{
   const data=JSON.parse(raw);
   flattened.push(...(data['@graph']||[data]));
   return '';
 });
 const node=type=>{const values=flattened.filter(n=>n['@type']===type);if(values.length!==1)throw Error('Unexpected homepage type '+type);return values[0];};
 const company=node('LocalBusiness'), website=node('WebSite'), faq=node('FAQPage');
 company.geo={'@type':'GeoCoordinates',latitude:50.0662104,longitude:14.4191553};company.priceRange='od 990 Kč';
 delete faq['@context'];
 const service={"@type":"Service","@id":"https://elektrospecialist.cz/#service","url":"https://elektrospecialist.cz/","name":"Opravy domácích spotřebičů","serviceType":"Opravy domácích spotřebičů u zákazníka","description":"Opravujeme pračky, myčky nádobí, sušičky, elektrické trouby a indukční desky u zákazníků v Praze a Středočeském kraji. Telefonické objednávky i výjezdy techniků probíhají denně od 8:00 do 23:00; termín potvrdíme podle adresy a dostupnosti technika.","provider":{"@id":"https://elektrospecialist.cz/#organization"},"areaServed":[{"@type":"City","name":"Praha"},{"@type":"AdministrativeArea","name":"Středočeský kraj"}],"hoursAvailable":{"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],"opens":"08:00","closes":"23:00"}};
 const combined={'@context':'https://schema.org','@graph':[company,website,service,faq]};
 swap(/<\/head>/,'<script type="application/ld+json">\n'+JSON.stringify(combined,null,2).replace(/</g,'\\u003c')+'\n</script>\n</head>');
 swap(/<section class="soft conversion-steps">[\s\S]*?<\/section>/,"<section class=\"soft conversion-steps\" id=\"jak-probiha-oprava\"><div class=\"wrap\"><p class=\"eyebrow\">Jednoduchý postup</p><h2>Jak probíhá oprava</h2><p>Nejdřív upřesníme závadu a termín; opravu provedeme až po vašem schválení ceny.</p><div class=\"steps\"><div class=\"step\"><h3>1. Poptávka</h3><p>Sdělte typ nebo model spotřebiče, příznak závady a adresu.</p></div><div class=\"step\"><h3>2. Potvrzení ceny a času</h3><p>Sdělíme orientační cenu a termín výjezdu potvrdíme podle adresy a dostupnosti technika.</p></div><div class=\"step\"><h3>3. Výjezd a diagnostika</h3><p>Technik prověří závadu a před opravou potvrdí cenu práce a dílů. Výjezd je zdarma; diagnostiku neúčtujeme při schválené a provedené opravě.</p></div><div class=\"step\"><h3>4. Oprava a platba</h3><p>Po vašem souhlasu provedeme opravu, pokud to závada a dostupnost dílů umožňují. Úhrada proběhne podle dohodnutých podmínek.</p></div></div></div></section>");
 swap(/<section class="soft"><div class="wrap"><h2>Servis podle města<\/h2>[\s\S]*?<\/section>/,"<section class=\"soft\" id=\"kde-pracujeme\"><div class=\"wrap\"><h2>Kde pracujeme</h2><p>Vyjíždíme do všech oblastí Praha 1 až 22 a do Středočeského kraje. Termín potvrdíme podle přesné adresy a dostupnosti technika.</p><p><a href=\"/servis-praha-obvody.html\">Praha 1 až 22</a> · <a href=\"/servis-mesta.html\">Středočeský kraj</a></p></div></section>");
 swap(/Názvy výrobců označují servisované spotřebiče, nikoli autorizaci či zastoupení výrobce\./,'Jsme nezávislý servis, nikoli autorizovaný servis výrobce.');
 swap(/>Kontakt a ověření společnosti<\/a>/,'>O nás a kontakt</a>');
 homepage=homepage.replace(/<footer\b[\s\S]*?<\/footer>/,footer=>footer.replace('IČO 17707943 · Vratislavova 21/26, Praha 2<br>','IČO 17707943 · Vratislavova 21/26, 128 00 Praha 2<br>Jsme nezávislý servis, nikoli autorizovaný servis výrobce.<br>').replace('>Kontakt a provozovatel</a>','>O nás a kontakt</a>'));
 const absolute=u=>{
    if(!u||u.startsWith('//'))return u;
    if(/^[a-z][a-z0-9+.-]*:/i.test(u)){
       let link=new URL(u);return /^https?:$/.test(link.protocol)&&link.hostname===url.hostname?link.pathname+link.search+link.hash:u;
    }
    return u.startsWith('/')?u:'/'+u;
 };
 homepage=homepage.replace(/<(?:a|img|script|link|source|video)\b[^>]*>/gi,tag=>
   /^<link[^>]*rel=["']canonical["']/i.test(tag)?tag:
   tag.replace(/\b(href|src|srcset)=(["'])(.*?)\2/g,(_,key,q,v)=>{
      const value=key==='srcset'?v.split(',').filter(s=>s.trim()).map(s=>s.trim().replace(/^\S+/,absolute)).join(', '):absolute(v);
      return key+'='+q+value+q;
   }));
 swap(/<script src="\/events\.js" defer><\/script>/,"<script src=\"/events.js\" defer></script>\n<script>\ndocument.addEventListener('DOMContentLoaded', function () {\n  document.querySelectorAll('.top .links, .top .appliance-nav').forEach(function (nav) {\n    var seen = new Set();\n    nav.querySelectorAll('a[href]').forEach(function (link) {\n      var url = new URL(link.href, location.href);\n      if (url.origin !== location.origin ||\n          (url.pathname !== '/realizace.html' && url.pathname !== '/servis-mesta.html')) return;\n      var key = url.pathname + url.search + url.hash;\n      if (seen.has(key)) link.remove();\n      else { seen.add(key); link.setAttribute('href', key); }\n    });\n  });\n});\n</script>");
 await writeFile(file,homepage);
}

if(production&&url.origin==='https://elektrospecialist.cz')await publishExtraCityPages({dest,origin:url.origin,locs});
if(production&&url.origin==='https://elektrospecialist.cz')await publishLocalRequestForms({dest});
if(production&&url.origin==='https://elektrospecialist.cz')await updateVisitTerms(dest);
if(production&&url.origin==='https://elektrospecialist.cz')await cleanPublicVisualCopy(dest);
if(production&&url.origin==='https://elektrospecialist.cz')await inlinePublicStyles(dest);

// Editorial review: keep appliance topics separate and connect symptom guides to matching codes.
const december25EditorialPages=new Set();
if(production&&url.origin==='https://elektrospecialist.cz'){
 const localUrl=name=>url.origin+'/'+name;
 const allowed=new Set(locs);
 const related=new Map([
  ['mycka-electrolux-i30.html',['i30, únik vody a další projevy','Je pod spotřebičem voda, nebo jen běží vypouštěcí čerpadlo? Ochrana proti úniku může reagovat i na vodu uvnitř spotřebiče. Myčku nenaklánějte; bez diagnostiky nelze určit místo úniku. Kód E15 u některých myček Bosch a Siemens má podobný význam, ale jde o odlišné modely a postupy.',[['mycka-tece.html','Myčka teče: jak postupovat při úniku vody'],['mycka-bosch-e15.html','Bosch a Siemens E15: ochrana proti úniku']]]],
  ['mycka-bosch-e24.html',['E24, nebo ochrana proti úniku vody?','Při E24 bývá u příslušných modelů problém s vypouštěním. Voda pod myčkou nebo hlášení E15 vyžaduje jiný postup: ukončete provoz a uzavřete přívod vody. Kód si ověřte v návodu konkrétního modelu.',[['mycka-nevypousti-vodu.html','Myčka nevypouští vodu: možné příčiny'],['mycka-bosch-e15.html','Bosch E15: ochrana proti úniku']]]]
 ]);
 for(const name of new Set([...reviewedGuides.map(([f])=>f).filter(f=>f!=='mycka-bosch-e15.html'),'index.html','servis-pracek-praha.html','servis-pracek-stredocesky-kraj.html',...related.keys()])){
   const address=name==='index.html'?url.origin+'/':localUrl(name);
   if(!allowed.has(address))continue;
   const file=resolve(dest,name), original=await readFile(file,'utf8');
   let revised=original;
   revised=revised.replace(/(<section\b[^>]*id="prakticke-rady"[^>]*>)([\s\S]*?)(<\/section>)/,(whole,start,body,end)=>start+body.replace(/<li>\s*<a\b[^>]*href="(?:\/)?mycka-bosch-e15\.html"[^>]*>Myčka Bosch nebo Siemens hlásí E15<\/a>\s*<\/li>/,'')+end);
   if(name==='pracka-nevypousti-vodu.html'&&revised.includes('Z praxe: Candy E03 v Jesenici u Prahy')&&revised.includes('realizace.html#candy-e03-jesenice')){
     revised=revised.replace(/<section class="soft" id="overeny-servisni-pripad"><div class="wrap"><h2>Příklad: pračka Candy po hlášení E03<\/h2>[\s\S]*?<\/section>/,'');
   }
   if(related.has(name)&&!revised.includes('id="souvisejici-diagnoza"')){
     const [heading,body,links]=related.get(name);
     if(links.every(([f])=>allowed.has(localUrl(f)))&&revised.split('</main>').length===2){
       const section='<section class="soft" id="souvisejici-diagnoza"><div class="wrap"><h2>'+escapeHtml(heading)+'</h2><p>'+escapeHtml(body)+'</p><ul>'+links.map(([f,label])=>'<li><a href="/'+f+'">'+escapeHtml(label)+'</a></li>').join('')+'</ul></div></section>';
       revised=revised.replace('</main>',section+'</main>');
     }
   }
   if(revised!==original){await writeFile(file,revised);december25EditorialPages.add(name);}
 }
 console.log('Editorial review changed '+december25EditorialPages.size+' pages.');
}

// Full appliance advice hub: align metadata, navigation and visible content with the actual directory.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const file=resolve(dest,'poradna.html');
 const original=await readFile(file,'utf8');
 if(original.includes('id="poruchy-spotrebicu"')&&original.includes('id="kody-poradna"')){
   const heading='Poradna pro domácí spotřebiče';
   const oldDescription='Praktické odpovědi na časté problémy automatických praček. Zjistěte, jak popsat závadu, co lze bezpečně zkontrolovat a kdy kontaktovat servis.';
   const description='Pračka, myčka, sušička, trouba nebo indukce nefunguje? Najděte možné příčiny závady, bezpečné kontroly a přehled chybových kódů.';
   let html=original.replaceAll('Poradna pro majitele praček',heading).replaceAll(oldDescription,description);
   html=html.replace(/(<a\b[^>]*class="brand"[^>]*href=")[^"]+(")/,(_,a,b)=>a+'/'+b)
      .replace(/(<a\b[^>]*href=")[^"]+("[^>]*class="brand")/,(_,a,b)=>a+'/'+b)
      .replace('<small>Servis praček Praha</small>','<small>Servis domácích spotřebičů</small>')
      .replace(/(<div class="crumb"><a href=")[^"]+(">)[^<]+(<\/a>)/,(_,a,b,c)=>a+'/'+b+'Úvod'+c)
      .replaceAll('href="servis-pracek-praha.html#kontakt"','href="/#callback"')
      .replaceAll('>Poptat opravu pračky<','>Poptat opravu<')
      .replace('Pračku nerozebírejte pod napětím.','Spotřebič nerozebírejte ani nezkoušejte opravovat pod napětím.')
      .replace('Pro poptávku v Praze připravte značku, model, popis závady a městskou část.','Pro poptávku v Praze nebo Středočeském kraji připravte značku, model, popis závady a místo výjezdu.');
   html=html.replace(/<h2>Vyberte příznak<\/h2><div class="cards">[\s\S]*?<\/div>/,'<h2>Najděte svůj spotřebič nebo chybový kód</h2><p>Pokud neznáte příčinu, začněte <a href="#poruchy-spotrebicu">přehledem závad podle typu spotřebiče</a>. Zobrazuje-li se na displeji kód, přejděte na <a href="/chybove-kody-spotrebicu.html">chybové kódy praček a myček podle značky</a>.</p>');
   html=html.replace(/<section\b[^>]*id="prakticke-rady"[^>]*>[\s\S]*?<\/section>/,'<section class="soft" id="prakticke-rady"><div class="wrap"><h2>Cena, diagnostika a objednání</h2><p>Výjezd je zdarma a diagnostiku neúčtujeme při schválené a provedené opravě. Při odmítnutí opravy mohou být účtovány předem sjednané náklady na diagnostiku. Pro konkrétní spotřebič si prohlédněte <a href="/#orientacni-ceny">orientační ceník</a> nebo <a href="/podminky-servisu.html">podmínky servisu</a>.</p><p><a href="/cena-opravy-pracky.html">Cena opravy pračky</a> · <a href="/servis-pracek-praha.html">Servis praček v Praze</a> · <a href="/kontakt-firma.html">Kontakt na servis</a></p></div></section>');
   html=html.replace('<h2>Chybové kódy praček a myček</h2><ul>','<h2>Chybové kódy praček a myček</h2><p><a href="/chybove-kody-spotrebicu.html">Úplný přehled kódů podle spotřebiče a značky</a>. Význam ověřte v návodu ke konkrétnímu modelu.</p><ul>');
   if(html!==original){await writeFile(file,html);december25EditorialPages.add('poradna.html');}
 }
}

// Confirmed operator insurance, limited to the household-appliance business.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const file=resolve(dest,'kontakt-firma.html');
 const original=await readFile(file,'utf8');
 const statement='Společnost Elektro Specialist s.r.o. má sjednané pojištění odpovědnosti za škodu.';
 if(!original.includes(statement)){
   const heading='<h2>Kontakt a údaje o provozovateli</h2>';
   if(original.split(heading).length!==2)throw Error('Missing contact heading');
   const revised=original.replace(heading,heading+'<p>'+statement+'</p>');
   await writeFile(file,revised);
   december25EditorialPages.add('kontakt-firma.html');
 }
}


/* Editorial additions based on the published Bosch support documentation, 2026-12-25. */
if(production&&url.origin==='https://elektrospecialist.cz'){
 const allowed=new Set(locs);
 const revise=async(name,transform)=>{
   if(!allowed.has(url.origin+'/'+name))return;
   const file=resolve(dest,name),old=await readFile(file,'utf8'),next=transform(old);
   if(next!==old){await writeFile(file,next);december25EditorialPages.add(name);}
 };
 const e15='mycka-bosch-e15.html',e24='mycka-bosch-e24.html',e25='mycka-bosch-e25.html';
 const link=(name,label)=>'<a href="/'+name+'">'+label+'</a>';
 const section=(id,body)=>'<section class="soft" id="'+id+'"><div class="wrap">'+body+'</div></section>';
 const insert=(html,id,body)=>html.includes('id="'+id+'"')||html.split('</main>').length!==2?html:html.replace('</main>',section(id,body)+'</main>');
 if([e15,e24,e25].every(f=>allowed.has(url.origin+'/'+f))){
   await revise(e25,h=>insert(h,'bosch-e25-rozdil','<h2>E25 po čištění filtru: proč se chyba může vracet?</h2><p>Podle servisní poradny Bosch může být příčinou i nesprávně usazené víko vypouštěcího čerpadla. Pokud se chyba objevila hned po čištění, sdělte to technikovi. Není nutné předem objednávat nové čerpadlo. Při kontrole se držte návodu ke konkrétnímu modelu; hrozí pořezání o střepy. Při úniku vody spotřebič nezapínejte.</p><h3>Je to E25, E24, nebo E15?</h3><p>'+link(e24,'E24')+' se u příslušných modelů týká odtoku, zatímco '+link(e15,'E15')+' upozorňuje na ochranu proti úniku vody. U E25 si poznamenejte, zda se závada objevila po čištění a zda myčka vůbec odčerpává vodu.</p><p>Zdroj: <a href="https://www.bosch-home.com/cz/servis/podpora/chyba-mycky-nadobi-e25">oficiální vysvětlení E25 od Bosch</a>.</p>'));
   await revise('poradna.html',h=>{
     const re=/(<section\b[^>]*id="kody-poradna"[^>]*>[\s\S]*?)(<\/ul>)/;
     return h.replace(re,(whole,start,end)=>start+[ [e15,'Myčka Bosch nebo Siemens – chyba E15'],[e25,'Myčka Bosch – chyba E25'] ].filter(([f])=>!start.includes(f)).map(([f,label])=>'<li>'+link(f,label)+'</li>').join('')+end);
   });
 }
 await revise('chybove-kody-spotrebicu.html',h=>insert(h,'overeni-modelu-bosch','<h2>Jak ověřit, že vysvětlení chyby platí pro váš model?</h2><p>U spotřebičů Bosch opište celé označení E-Nr. včetně číslic za lomítkem. Hledejte typový štítek v okolí dvířek podle druhu spotřebiče. Pokud není bezpečně přístupný, neodsunujte vestavnou myčku ani nesundávejte kryty. Podle označení najdete správný návod a předejdete záměně kódů pračky a myčky.</p><p><a href="https://www.bosch-home.com/cz/servis/vyhledavac-typovych-stitku">Kde najít typový štítek (Bosch)</a> · <a href="https://www.bosch-home.com/cz/cs/find-manuals">Vyhledat návod podle modelu (Bosch)</a></p>'));
}

// Manufacturer-backed distinctions for E15, E23 and oven heating symptoms, 2026-12-25.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const allowed=new Set(locs);
 const additions=[
 ['mycka-bosch-e15.html','bosch-e15-f15-vyrobce','<h2>Platí stejný postup i při kódu F15?</h2><p>Bosch uvádí u příslušných myček E15 i F15 jako aktivaci ochrany proti vodě. Ani suchá podlaha nevylučuje vodu uvnitř spotřebiče. Pokud je to bezpečné, vypněte myčku a uzavřete přívod vody. Nezkoušejte obnovit provoz nakláněním nebo vysoušením spotřebiče. Technikovi sdělte, zda čerpadlo běželo i po přerušení programu.</p><p><a href="https://www.bosch-home.com/cz/servis/podpora/chyba-mycky-nadobi-e15">Doporučený postup výrobce Bosch při E15 a F15</a>.</p>'],
 ['mycka-bosch-e24.html','bosch-mycka-e23-vyrobce','<h2>Co když se střídají E24 a E23?</h2><p>U příslušných myček Bosch může E24 nebo F24 znamenat překážku v odtoku. E23 podle výrobce upozorňuje na poruchu vypouštěcího čerpadla, kterou má řešit technik. Stejné označení E23 u pračky Bosch má jiný význam. Pokud se kódy střídají, zapište jejich pořadí a informaci, zda voda zůstává nad filtrem. Neobjednávejte díl pouze podle kódu: o výměně rozhodne diagnostika.</p><p><a href="https://www.bosch-home.com/cz/servis/podpora/chyba-mycky-nadobi-e24">Bosch E24/F24</a> · <a href="https://www.bosch-home.com/cz/servis/podpora/chyba-mycky-nadobi-e23">Bosch E23 u myčky</a>.</p>'],
 ['trouba-nehreje.html','bosch-trouba-rezimy-ohrevu','<h2>Trouba Bosch peče nerovnoměrně nebo nedosahuje teploty?</h2><p>Pro technika je důležité rozlišit tři projevy: trouba nehřeje vůbec, nedohřívá v jednom režimu, nebo peče nerovnoměrně. Napište, které režimy jste používali před vznikem závady a zda displej ukazoval chybu. Pokud máte pochybnosti o nastavení, ověřte zvolenou funkci v návodu k modelu. Jestliže trouba jiskří, zapáchá spáleninou nebo vybavuje jistič, další zkoušku neprovádějte.</p><p>Bosch doporučuje technickou závadu ohřevu svěřit odbornému servisu. <a href="https://www.bosch-home.com/cz/servis/podpora/pecici-trouba-prestala-hrat">Informace výrobce k poruchám ohřevu trouby</a>.</p>']
 ];
 for(const [name,id,body] of additions){
   if(!allowed.has(url.origin+'/'+name))continue;
   const file=resolve(dest,name),old=await readFile(file,'utf8');
   if(old.includes('id="'+id+'"')||old.split('</main>').length!==2)continue;
   const next=old.replace('</main>','<section class="soft" id="'+id+'"><div class="wrap">'+body+'</div></section></main>');
   await writeFile(file,next);
   december25EditorialPages.add(name);
 }
}

// Specific manufacturer guidance, 2026-12-25.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const allowed=new Set(locs);
 for(const [name,id,body] of [
  [
    "pracka-samsung-4c.html",
    "samsung-4c-prutok",
    "<h2>Voda do pračky teče, a přesto hlásí 4C?</h2><p>U modelů Samsung s kódem 4C nebo 4E nestačí, aby voda pouze přitékala. Spotřebič musí dosáhnout potřebné hladiny v určitém čase. Všimněte si, zda se problém objevuje při prvním napouštění, nebo až při máchání. Výrobce uvádí také možnost zaneseného přívodního sítka či zásuvky na prací prostředek. Zásuvku čistěte podle návodu, po vypnutí spotřebiče. Pokud je přívod těžko přístupný, neodpojujte hadice ani nepřemisťujte pračku sami.</p><p><a href=\"https://www.samsung.com/cz/support/home-appliances/jak-vyresit-chybove-kody-4c-nebo-4e-na-pracce/\">Samsung: postup pro kódy 4C a 4E</a>.</p>"
  ],
  [
    "pracka-samsung-5c.html",
    "samsung-5c-odstredovani",
    "<h2>Proč pračka s chybou 5C také neždímá?</h2><p>Pokud v bubnu zůstává voda, pračka zpravidla nepřejde k běžnému odstřeďování. Podle Samsungu může být odtok omezený i bez zobrazeného kódu. Technikovi proto popište, zda voda odtekla pomalu, nebo vůbec. Neotvírejte násilím zamčená dvířka a nepovolujte filtr, dokud je uvnitř horká voda. Při opakované závadě je nutné rozlišit překážku v odtoku od poruchy čerpadla.</p><p><a href=\"https://www.samsung.com/cz/support/home-appliances/what-to-do-if-your-washing-machine-is-not-spinning/\">Samsung: souvislost vypouštění a odstřeďování</a> · <a href=\"/pracka-neodstreduje.html\">Další příčiny, proč pračka neždímá</a>.</p>"
  ],
  [
    "mycka-electrolux-i20.html",
    "electrolux-i20-instalace",
    "<h2>Myčka hlásí i20 po výměně sifonu nebo instalaci?</h2><p>Pokud myčka přestala vypouštět hned po montáži nové kuchyně nebo výměně sifonu, nemusí být vadná. Electrolux upozorňuje také na neodstraněnou záslepku přípojky odpadu a nevhodné vedení vypouštěcí hadice. Sdělte technikovi, co se před závadou měnilo. U vestavného spotřebiče nepáčte kryty ani jej sami nevysouvejte. Pokud špatně odtéká i dřez, uveďte to při objednání.</p><p><a href=\"https://support.electrolux.cz/support-articles/article/mycka-nadobi-zobrazuje-chybovy-kod-c2-f2-i20-al6-2x-pipne-nebo-2x-blikne-kontrolka-led\">Electrolux: kontrola odtoku a instalace při i20</a>.</p>"
  ],
  [
    "mycka-electrolux-i30.html",
    "electrolux-i30-signalizace",
    "<h2>Myčka třikrát pípá, ale na displeji není i30?</h2><p>U některých modelů Electrolux může stejný stav signalizovat trojí pípnutí nebo bliknutí kontrolky. Počet signálů porovnejte s návodem k přesnému modelu. Jestliže čerpadlo běží bez konce nebo voda uniká, uzavřete přívod vody a myčku dále nepoužívejte. Zmizí-li hlášení po odstavení, není tím potvrzeno odstranění příčiny. Při kontaktu se servisem uveďte i případné pěnění nebo poškozené těsnění, které jste pozorovali bez demontáže.</p><p><a href=\"https://support.electrolux.cz/support-articles/article/mycka-zobrazuje-chybovou-zpravu-i30-stale-se-vypousti\">Electrolux: signalizace i30 a ochrana proti vyplavení</a>.</p>"
  ]
]){
  if(!allowed.has(url.origin+'/'+name))continue;
  const file=resolve(dest,name),old=await readFile(file,'utf8');
  if(old.includes('id="'+id+'"')||old.split('</main>').length!==2)continue;
  await writeFile(file,old.replace('</main>','<section class="soft" id="'+id+'"><div class="wrap">'+body+'</div></section></main>'));
  december25EditorialPages.add(name);
 }
}

// Manufacturer-specific installation and symptom guidance, 2026-12-25.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const allowed=new Set(locs);
 const additions=[
  [
    "pracka-lg-ie.html",
    "lg-ie-samovolny-odtok",
    "Napouští pračka vodu a zároveň ji ztrácí?",
    "U praček LG s předním plněním může IE vzniknout i tehdy, když voda přitéká, ale samovolně odtéká. Výrobce uvádí příliš nízko vedenou vypouštěcí hadici nebo její konec ponořený ve vodě. Pokud se závada objevila po přestěhování či instalaci, řekněte to technikovi. Zapojení ověřte podle instalačního návodu svého modelu; těžký spotřebič sami neposouvejte.",
    "https://www.lg.com/cz/podpora/produktova-podpora/odstrante-problemy/help-library/cs-CT52007099-20155609956748/",
    "https://www.lg.com/sk/podpora/rady-tipy-navody/CT20214044-20154403820026"
  ],
  [
    "pracka-lg-ue.html",
    "lg-ue-jeden-kus",
    "Proč se UE ukáže při praní jedné těžké věci?",
    "Jedna nasáklá předložka nebo shluk povlečení může při odstřeďování zatížit buben nerovnoměrně. U příslušných praček LG s předním plněním se UE může objevit také při příliš malé náplni nebo nevhodném ustavení spotřebiče. Po zastavení a bezpečném odemčení upravte náplň podle návodu. Pokud se UE vrací i s běžnou náplní, uveďte, zda se pračka nadměrně třese nebo vydává kovové zvuky; technik posoudí i mechanický stav.",
    "https://www.lg.com/cz/podpora/produktova-podpora/odstrante-problemy/help-library/cs-CT52007099-20155610158540/",
    "https://www.lg.com/cz/podpora"
  ],
  [
    "pracka-electrolux-e20.html",
    "electrolux-e20-po-instalaci",
    "E20 nebo C2 po připojení nové pračky",
    "Pokud potíže začaly až po instalaci, může být příčina mimo samotnou pračku. Výrobce uvádí výšku odtoku a hloubku zasunutí hadice do odpadní trubky; konkrétní rozměry ověřte podle instalačního návodu svého modelu. Jestliže voda odtéká i během napouštění nebo je odpad společný s dřezem, popište to při objednání. Při neprůchodném odtoku nemusí být nutná výměna čerpadla.",
    "https://support.electrolux.cz/support-articles/article/pracka-zobrazuje-chybovou-zpravu-e20-nebo-c2-2x-zapipa-2x-zablika",
    ""
  ],
  [
    "pracka-electrolux-e40.html",
    "electrolux-e40-ctyri-signaly",
    "Pračka čtyřikrát pípne a program se nerozběhne",
    "U praček Electrolux popsaných výrobcem může čtveřice zvukových nebo světelných signálů odpovídat E40 i bez číselného displeje. Při vypnuté pračce a odemčených dvířkách zkontrolujte, zda prádlo nepřekáží v těsnění. U modelu s mechanickou dětskou pojistkou ověřte její polohu v návodu. Jestliže dvířka nedrží nebo se hlášení vrací, pračku nepoužívejte a neobcházejte bezpečnostní zámek.",
    "https://support.electrolux.cz/support-articles/article/pracka-zobrazuje-chybovou-zpravu-e40-nebo-4x-zapipa--4x-zablika",
    ""
  ],
  [
    "pracka-lg-oe.html",
    "lg-oe-predni-plneni",
    "Co znamená OE u pračky s předním plněním?",
    "LG ve své poradně pro pračky s předním plněním popisuje OE jako problém s odtokem vody z pracího cyklu; mezi příčinami uvádí zalomenou odtokovou hadici a zanesený filtr. Pokud je v bubnu voda, dvířka neotevírejte násilím. Způsob nouzového vypuštění se liší podle modelu. Uvedený případ s mincí ukazuje, proč je vhodné nejprve ověřit překážku a až potom rozhodovat o výměně čerpadla.",
    "https://www.lg.com/us/support/help-library/oe-error-code-front-load-washer-CT10000010-1337714738535",
    ""
  ]
];
 for(const [name,id,heading,body,source,previousSource] of additions){
   if(!allowed.has(url.origin+'/'+name))continue;
   const file=resolve(dest,name),old=await readFile(file,'utf8');
   if(old.includes('id="'+id+'"')||old.split('</main>').length!==2)continue;
   const next=old.replace('</main>','<section class="soft" id="'+id+'"><div class="wrap"><h2>'+escapeHtml(heading)+'</h2><p>'+escapeHtml(body)+'</p><p><a href="'+escapeHtml(source)+'">Oficiální pokyny výrobce</a></p></div></section></main>');
   const revised=previousSource?next.replace('href="'+previousSource+'"','href="'+source+'"'):next;
   await writeFile(file,revised);
   december25EditorialPages.add(name);
 }
}


// Verified manufacturer guidance and a new Bosch E17 guide (2026-12-25).
if(production&&url.origin==='https://elektrospecialist.cz'){
 const filename='pracka-bosch-e17.html', canonical=url.origin+'/'+filename;
 const heading='Pračka Bosch hlásí E17 nebo F17: nestíhá napustit vodu';
 const description='Bosch E17 nebo F17: pračka nestihla napustit vodu. Jak odlišit problém s přívodem od závady spotřebiče a kdy objednat servis.';
 const citation='https://www.bosch-home.com/cz/servis/podpora/chyba-pracky-e17-nebo-f17';
 const faqs=[
 ['Znamená E17 vadný napouštěcí ventil?','Ne. Hlášení upozorňuje na překročení doby napouštění. Nejdříve je třeba rozlišit problém s přívodem vody od závady spotřebiče.'],
 ['Je E17 stejné jako E18?','Ne. U příslušných praček Bosch se E17 nebo F17 týká napouštění, zatímco E18 nebo F18 vypouštění.'],
 ['Co když chyba vznikla po instalaci pračky?','Zkontrolujte bezpečně přístupný přívodní kohout a viditelnou část hadice. Sdělte technikovi, že potíže začaly po připojení.']
 ];
 if(!locs.includes(canonical)){
 const schema={'@context':'https://schema.org','@graph':[
 {'@type':'TechArticle','@id':canonical+'#article',headline:heading,description,inLanguage:'cs',datePublished:'2026-12-25',dateModified:'2026-12-25',mainEntityOfPage:canonical,publisher:{'@type':'Organization','@id':'https://elektrospecialist.cz/#organization',name:'Elektro Specialist s.r.o.',url:url.origin+'/'},citation},
 {'@type':'BreadcrumbList',itemListElement:[['Elektro Specialist','/'],['Chybové kódy','/chybove-kody-spotrebicu.html'],['Bosch E17','/'+filename]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:url.origin+path}))},
 {'@type':'FAQPage',mainEntity:faqs.map(([name,answer])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text:answer}}))}
 ]};
 const html='<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>Bosch E17/F17: pračka nenapouští vodu | Elektro Specialist</title><meta name="description" content="'+escapeHtml(description)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:type" content="article"><meta property="og:locale" content="cs_CZ"><meta property="og:title" content="'+escapeHtml(heading)+'"><meta property="og:description" content="'+escapeHtml(description)+'"><meta property="og:url" content="'+canonical+'"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head><body><header class="top"><div class="wrap"><a href="/">Elektro Specialist</a> · <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a> · <a href="tel:+420770644383">770 644 383</a></div></header><main><article><section><div class="wrap"><nav aria-label="Drobečková navigace"><a href="/">Úvod</a> / <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a> / Bosch E17</nav><h1>'+escapeHtml(heading)+'</h1><p>U praček Bosch, pro které výrobce uvádí E17 nebo F17, nebyla včas dosažena potřebná hladina vody. Pračka může přerušit program krátce po spuštění nebo až při máchání. Kód není důkazem vadného ventilu.</p><p>Aktualizováno 25. 12. 2026 · Elektro Specialist s.r.o.</p><h2>Voda chybí od začátku, nebo až při máchání?</h2><p>Pokud se buben od začátku nenapouští, může být zavřený kohout nebo omezený přívod. Když pračka část cyklu zvládne a zastaví se později, pro diagnostiku je důležité vědět, ve které fázi k tomu došlo. Ne všechny přívodní cesty uvnitř pračky pracují při každé fázi stejně. Při chybě po instalaci zmiňte, zda se měnil vodovodní kohout, hadice nebo umístění spotřebiče.</p><h2>Co můžete ověřit bez rozebrání</h2><p>Při vypnuté pračce ověřte, zda je přívodní kohout zcela otevřený a viditelná část hadice není přiskřípnutá. Pokud je přívod za těžkou pračkou, neposouvejte ji sami. Při úniku vody přívod uzavřete, je-li to bezpečné; nedotýkejte se mokré zásuvky. Spotřebič s únikem vody nebo elektrickou závadou dál nepoužívejte.</p><h2>Co potřebuje technik vědět</h2><p>Opište E-Nr včetně číslic za lomítkem a kód z displeje. Popište, jestli voda přitéká pomalu, vůbec, nebo jestli se problém projeví jen v části programu. Technik podle modelu prověří přívod, napouštění a snímání hladiny. Neobjednávejte díl před diagnostikou.</p><h2>Rozdíl mezi E17, E18 a E23</h2><p><a href="/pracka-bosch-e18.html">E18/F18</a> se týká odtoku. <a href="/pracka-bosch-e23.html">E23/F23</a> u pračky upozorňuje na aktivaci ochrany AquaStop. Jde o odlišné příznaky. Pokud se objeví ochrana proti úniku, další cyklus nezkoušejte.</p><h2>Servis a cena</h2><p>Výjezd v Praze a Středočeském kraji je zdarma. Při schválené a provedené opravě se diagnostika samostatně neúčtuje; při odmítnutí opravy mohou být účtovány předem sjednané náklady na diagnostiku. Cenu práce a dílů potvrdíme před opravou. <a href="/podminky-servisu.html">Podmínky servisu</a>.</p><p><a href="/#callback">Poptat opravu</a> · <a href="tel:+420770644383">+420 770 644 383</a>. Jsme nezávislý servis.</p></div></section><section class="soft"><div class="wrap"><h2>Časté dotazy</h2>'+faqs.map(([q,a])=>'<details><summary>'+escapeHtml(q)+'</summary><p>'+escapeHtml(a)+'</p></details>').join('')+'<h2>Zdroje a související informace</h2><ul><li><a href="'+citation+'">Bosch: E17 a F17</a></li><li><a href="https://www.bosch-home.com/cz/cs/find-manuals">Návod ke konkrétnímu modelu Bosch</a></li><li><a href="/pracka-nenapousti-vodu.html">Pračka nenapouští vodu: další příčiny</a></li><li><a href="/servis-pracek-praha.html">Servis praček Praha</a></li></ul></div></section></article></main></body></html>';
 await writeFile(resolve(dest,filename),html);
 locs.push(canonical); december25EditorialPages.add(filename);
 }
 const changes=[
 ['chybove-kody-spotrebicu.html','bosch-e17-katalog','<h2>Pračka Bosch: napouštění, vypouštění a ochrana proti úniku</h2><p><a href="/pracka-bosch-e17.html">E17/F17 – napouštění vody</a>, <a href="/pracka-bosch-e18.html">E18/F18 – vypouštění</a> a <a href="/pracka-bosch-e23.html">E23/F23 – AquaStop</a> mají různý význam. Před výběrem postupu ověřte typ spotřebiče.</p>'],
 ['pracka-nenapousti-vodu.html','bosch-e17-podle-priznaku','<h2>Pračka Bosch hlásí E17 nebo F17?</h2><p>Pokud spotřebič nestihne napustit vodu v požadovaném čase, podívejte se na <a href="/pracka-bosch-e17.html">vysvětlení E17/F17 a bezpečné kontroly</a>. Hlášení samo neurčuje vadný díl.</p>'],
 ['pracka-electrolux-e10.html','e10-priklad-machani','<h2>Proč se E10 může objevit až při máchání?</h2><p>V doloženém případu pračky AEG v Praze 8 fungovala část programu, ale při máchání chyběla voda. Technik zjistil nefunkční napouštěcí ventil a po výměně pračka opět pracovala. Zásah trval 90 minut, zákazník zaplatil 1 697 Kč. Jde o konkrétní zakázku, nikoli pevnou cenu nebo důkaz stejné závady u jiné pračky.</p><p><a href="/pracka-nenapousti-vodu.html">Podrobnosti případu a další možné příčiny</a> · <a href="https://support.electrolux.cz/support-articles/article/chybova-hlaseni-na-displejich-pracek-electrolux">Přehled chyb Electrolux</a>.</p>'],
 ['pracka-bosch-e23.html','e23-bez-viditelne-vody','<h2>Na podlaze není voda, ale pračka stále hlásí E23?</h2><p>Suchá podlaha nevylučuje aktivaci ochrany proti úniku. Nesnažte se chybu odstranit nakláněním spotřebiče nebo vysoušením. Pro servis si poznamenejte, zda se hlášení objevilo při napouštění, praní či vypouštění a zda čerpadlo pokračovalo v chodu. U myčky Bosch se stejný kód může týkat vypouštěcího čerpadla; nezaměňujte návody pro různé spotřebiče.</p><p><a href="https://www.bosch-home.com/cz/servis/podpora/chyba-pracky-e23-nebo-f23">Bosch: E23/F23 u pračky</a> · <a href="https://www.bosch-home.com/cz/servis/podpora/chyba-mycky-nadobi-e23">Bosch: E23 u myčky</a>.</p>']
 ];
 for(const [name,id,body] of changes){
 if(!locs.includes(url.origin+'/'+name))continue;
 const file=resolve(dest,name), old=await readFile(file,'utf8');
 if(old.includes('id="'+id+'"')||old.split('</main>').length!==2)continue;
 await writeFile(file,old.replace('</main>','<section class="soft" id="'+id+'"><div class="wrap">'+body+'</div></section></main>'));
 december25EditorialPages.add(name);
 }
}

// bosch-e19-distinct-appliances: model-specific manufacturer guidance, 2026-12-25.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const guides=[
  {
    "file": "pracka-bosch-e19.html",
    "title": "Pračka Bosch E19/F19: chyba ohřevu vody",
    "heading": "Pračka Bosch hlásí E19 nebo F19: problém s ohřevem",
    "description": "Pračka Bosch hlásí E19 nebo F19? Zjistěte, jak odlišit závadu ohřevu od běžného průběhu praní a co připravit pro technika.",
    "source": "https://www.bosch-home.com/cz/servis/podpora/chyba-pracky-e19-nebo-f19",
    "category": "servis-pracek-praha.html",
    "categoryLabel": "Servis praček v Praze",
    "intro": "U praček Bosch, pro které výrobce uvádí kód E19 nebo F19, nebyl ohřev dokončen v požadovaném čase. Bosch doporučuje odborný servis. Samotné hlášení neříká, který díl je vadný.",
    "sections": [
      [
        "Proč nestačí sáhnout na dvířka?",
        "U úsporných programů se teplota vody v průběhu praní mění. Chladné sklo ani délka cyklu proto samy o sobě závadu nepotvrzují. Pokud pračka skutečně zobrazila E19, zapište nastavený program a teplotu a fázi, ve které se zastavila."
      ],
      [
        "Co udělat, když se program přeruší",
        "Ukončete používání spotřebiče a řiďte se návodem k modelu. Neotevírejte násilím zamčená dvířka, nesahejte do elektrické části a nezkoušejte měřit topení. Pokud je cítit spálenina, vidíte únik vody nebo vypadává jistič, další program nespouštějte."
      ],
      [
        "Co zjišťuje technik",
        "Podle konstrukce pračky musí servis odlišit poruchu ohřevu od chybného snímání teploty, napájení či řízení. Je užitečné vědět, zda se chyba objevila na každém programu, nebo jen při konkrétní teplotě. Náhradní díl se vybírá až podle výsledku diagnostiky a přesného E-Nr."
      ]
    ],
    "related": [
      [
        "pracka-neohriva-vodu.html",
        "Další příčiny, proč pračka neohřívá vodu"
      ],
      [
        "pracka-bosch-e17.html",
        "E17/F17 – napouštění vody"
      ],
      [
        "mycka-bosch-e19.html",
        "E19/F19 u myčky má jiný význam"
      ]
    ]
  },
  {
    "file": "mycka-bosch-e19.html",
    "title": "Myčka Bosch E19/F19: dávkovač nebo vnitřní ventil",
    "heading": "Myčka Bosch hlásí E19 nebo F19: co znamená chyba",
    "description": "Myčka Bosch E19/F19 může souviset s dávkovačem nebo vnitřním ventilem. Bezpečný postup a údaje potřebné pro odborný servis.",
    "source": "https://www.bosch-home.com/cz/servis/podpora/chyba-e19-f19",
    "category": "servis-mycek-praha.html",
    "categoryLabel": "Servis myček v Praze",
    "intro": "U myček Bosch s tímto kódem upozorňuje E19 nebo F19 podle výrobce na problém s dávkovačem či vnitřním ventilem. Doporučením je vypnout myčku, uzavřít přívod vody a zajistit odbornou opravu.",
    "sections": [
      [
        "Je problém v tabletě, nebo uvnitř myčky?",
        "Nedostatečně rozpuštěná tableta může mít různé příčiny. Kód E19 sám neurčuje, zda je vadný konkrétní dávkovač, nebo ventil. Nekupujte součástku jen podle čísla na displeji. U vestavných myček se nesnažte dostat k vnitřním dílům vysouváním spotřebiče."
      ],
      [
        "Co si poznamenat před odstavením",
        "Zaznamenejte, zda se hlášení objevilo hned po zapnutí, při mytí, nebo při jiném kroku programu. Uveďte, zda zůstala voda nebo mycí prostředek, a jestli jste zaznamenali neobvyklý zvuk. Pokud lze bezpečně vyfotit štítek, pošlete celé E-Nr včetně číslic za lomítkem. Kód si ověřte v návodu."
      ],
      [
        "Kdy myčku znovu nepouštět",
        "Myčku ponechte vypnutou, přívod vody uzavřený, pokud je bezpečně přístupný. Při úniku vody se nedotýkejte mokré elektrické zásuvky. Nezkoušejte odstraňovat chybu opakovaným resetem ani rozebíráním dávkovače. Servis podle modelu ověří příčinu a dostupnost dílu."
      ]
    ],
    "related": [
      [
        "mycka-bosch-e24.html",
        "E24 – problém s vypouštěním"
      ],
      [
        "mycka-bosch-e15.html",
        "E15 – ochrana proti úniku vody"
      ],
      [
        "pracka-bosch-e19.html",
        "E19/F19 u pračky znamená problém s ohřevem"
      ]
    ]
  }
];
 const e=escapeHtml;
 for(const g of guides){
  const canonical=url.origin+'/'+g.file;
  if(locs.includes(canonical))continue;
  const schema={'@context':'https://schema.org','@graph':[
   {'@type':'TechArticle','@id':canonical+'#article',headline:g.heading,description:g.description,inLanguage:'cs',datePublished:'2026-12-25',dateModified:'2026-12-25',mainEntityOfPage:canonical,publisher:{'@type':'Organization','@id':url.origin+'/#organization',name:'Elektro Specialist s.r.o.',url:url.origin+'/'},citation:g.source},
   {'@type':'BreadcrumbList',itemListElement:[['Elektro Specialist','/'],['Chybové kódy','/chybove-kody-spotrebicu.html'],[g.title,'/'+g.file]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:url.origin+path}))}
  ]};
  const html='<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>'+e(g.title)+' | Elektro Specialist</title><meta name="description" content="'+e(g.description)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:type" content="article"><meta property="og:locale" content="cs_CZ"><meta property="og:title" content="'+e(g.heading)+'"><meta property="og:description" content="'+e(g.description)+'"><meta property="og:url" content="'+canonical+'"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head><body><header class="top"><div class="wrap"><a href="/">Elektro Specialist</a> · <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a> · <a href="tel:+420770644383">770 644 383</a></div></header><main><article><section><div class="wrap"><nav aria-label="Drobečková navigace"><a href="/">Úvod</a> / <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a> / '+e(g.title)+'</nav><h1>'+e(g.heading)+'</h1><p>'+e(g.intro)+'</p><p>25. 12. 2026 · Elektro Specialist s.r.o.</p>'+g.sections.map(([h,p])=>'<h2>'+e(h)+'</h2><p>'+e(p)+'</p>').join('')+'<h2>Objednání a cena opravy</h2><p>Výjezd technika je zdarma v Praze a Středočeském kraji. Diagnostiku samostatně neúčtujeme při odsouhlasené a provedené opravě. Při odmítnutí může být diagnostika zpoplatněna podle předem sjednaných podmínek. Rozsah práce a cenu dílů potvrdíme před opravou. <a href="/podminky-servisu.html">Podmínky servisu</a>.</p><p><a href="/#callback">Poptat opravu</a> · <a href="tel:+420770644383">+420 770 644 383</a>. Jsme nezávislý servis.</p><h2>Zdroje a související informace</h2><ul><li><a href="'+e(g.source)+'">Oficiální pokyny Bosch k E19/F19</a></li><li><a href="https://www.bosch-home.com/cz/cs/find-manuals">Vyhledat návod podle modelu</a></li>'+g.related.map(([f,l])=>'<li><a href="/'+e(f)+'">'+e(l)+'</a></li>').join('')+'<li><a href="/'+g.category+'">'+e(g.categoryLabel)+'</a></li></ul></div></section></article></main></body></html>';
  await writeFile(resolve(dest,g.file),html);
  locs.push(canonical); december25EditorialPages.add(g.file);
 }
 const updates=[
 ['chybove-kody-spotrebicu.html','bosch-e19-rozdil','<h2>Stejný kód E19/F19 u pračky a myčky Bosch</h2><p><a href="/pracka-bosch-e19.html">Pračka Bosch E19/F19</a> upozorňuje na problém s ohřevem. <a href="/mycka-bosch-e19.html">Myčka Bosch E19/F19</a> může hlásit závadu dávkovače nebo vnitřního ventilu. Nezaměňujte návody pro různé spotřebiče.</p>'],
 ['pracka-neohriva-vodu.html','bosch-e19-ohrev','<h2>Pračka Bosch hlásí E19 nebo F19?</h2><p>U příslušných modelů jde o překročení doby ohřevu. <a href="/pracka-bosch-e19.html">Přečtěte si vysvětlení kódu E19 a doporučený postup před návštěvou technika.</a></p>']
 ];
 for(const [name,id,body] of updates){
  if(!locs.includes(url.origin+'/'+name))continue;
  const file=resolve(dest,name),old=await readFile(file,'utf8');
  if(old.includes('id="'+id+'"')||old.split('</main>').length!==2)continue;
  await writeFile(file,old.replace('</main>','<section class="soft" id="'+id+'"><div class="wrap">'+body+'</div></section></main>'));
  december25EditorialPages.add(name);
 }
}

// bosch-water-door-heat-guides: verified manufacturer guidance, 2026-12-25.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const guides=[
  {
    "file": "pracka-bosch-e16.html",
    "title": "Pračka Bosch E16/F16: dvířka nejdou zavřít",
    "heading": "Pračka Bosch E16/F16: dvířka nejdou zavřít",
    "description": "Chyba E16 nebo F16 u pračky Bosch: co zkontrolovat u dvířek a kdy objednat servis.",
    "source": "https://www.bosch-home.com/cz/servis/podpora/chyba-pracky-e16-nebo-f16",
    "category": "servis-pracek-praha.html",
    "categoryLabel": "Servis praček v Praze",
    "intro": "U modelů Bosch s kódem E16 nebo F16 pračka vyhodnotila dvířka jako otevřená. Pokud se program nespustí ani po správném zavření, nemusí to znamenat, že je vadný samotný zámek.",
    "sections": [
      [
        "Dvířka nedocvaknou, nebo program nezačne?",
        "Při vypnuté pračce se podívejte, zda mezi těsněním a dvířky nezůstal rukáv nebo drobný kus prádla. Pokud je buben přeplněný, část náplně vyjměte. Dvířka zavřete běžným způsobem bez nárazu; nepoužívejte sílu ani nástroje."
      ],
      [
        "Zavřená dvířka, ale stále E16",
        "Poznamenejte si, zda je slyšet obvyklé cvaknutí, jestli se objeví symbol zámku a zda se chyba objeví ihned po stisku Start. Pokud dvířka zůstala zamčená po předchozím praní, řiďte se návodem k modelu a neotvírejte je násilím; uvnitř může být horká voda."
      ],
      [
        "Kdy objednat opravu",
        "Opakované hlášení i při prázdném bubnu vyžaduje kontrolu mechanického zavírání a elektrického blokování podle modelu. Poškozený pant nebo protikus zámku může mít jiný projev než porucha snímání. Zámek nikdy nepřemosťujte. Pro objednání připravte E-Nr a popis chování dvířek."
      ]
    ],
    "related": [
      [
        "pracka-electrolux-e40.html",
        "Podobný příznak u praček Electrolux"
      ],
      [
        "pracka-bosch-e17.html",
        "E17 – problém s napouštěním"
      ]
    ]
  },
  {
    "file": "pracka-bosch-e20.html",
    "title": "Pračka Bosch E20/F20: neočekávaný ohřev",
    "heading": "Pračka Bosch E20/F20: neočekávaný ohřev",
    "description": "Co znamená neočekávaný ohřev E20/F20 a proč se liší od chyby E19 u praček Bosch.",
    "source": "https://www.bosch-home.com/cz/servis/podpora/chyba-pracky-e20-nebo-f20",
    "category": "servis-pracek-praha.html",
    "categoryLabel": "Servis praček v Praze",
    "intro": "Bosch u příslušných praček popisuje E20/F20 jako neočekávané zahřívání. Na rozdíl od E19 nejde jednoduše o nedostatečný ohřev. Příčinu nelze určit jen z displeje.",
    "sections": [
      [
        "Prádlo je nezvykle teplé",
        "Pokud je pračka neobvykle horká, je cítit spálenina nebo je vidět pára mimo běžný průběh programu, spotřebič nepoužívejte. Neotvírejte zamčená dvířka násilím a neprovádějte zkušební praní."
      ],
      [
        "Kdy má smysl postup z návodu",
        "Výrobce u tohoto kódu uvádí vypnutí a opětovné zapnutí. Pokud nejsou žádné nebezpečné příznaky, postupujte podle návodu přesného modelu. Vrátí-li se hlášení, další pokusy o reset nepomohou určit příčinu; objednejte servis."
      ],
      [
        "Co rozlišuje servis",
        "Technik musí podle konstrukce pračky rozlišit skutečně neočekávaný ohřev od nesprávného měření teploty nebo řízení. Sdělte E-Nr, zvolenou teplotu a kdy se program zastavil. Nepokoušejte se zjišťovat teplotu vody otevřením spotřebiče."
      ]
    ],
    "related": [
      [
        "pracka-bosch-e19.html",
        "E19/F19 – nedokončený ohřev"
      ],
      [
        "pracka-neohriva-vodu.html",
        "Pračka neohřívá vodu"
      ]
    ]
  },
  {
    "file": "pracka-bosch-e25.html",
    "title": "Pračka Bosch E25/F25: snímání zakalenosti vody",
    "heading": "Pračka Bosch E25/F25: snímání zakalenosti vody",
    "description": "Rozdíl mezi E25 pračky Bosch a E25 myčky. Co znamená senzor zakalenosti a kdy volat servis.",
    "source": "https://www.bosch-home.com/cz/servis/podpora/chyba-pracky-e25-nebo-f25",
    "category": "servis-pracek-praha.html",
    "categoryLabel": "Servis praček v Praze",
    "intro": "U praček Bosch, které tento kód používají, výrobce spojuje E25/F25 se snímačem zakalenosti vody. U myčky Bosch má E25 jiný význam; návody nelze zaměňovat.",
    "sections": [
      [
        "K čemu slouží snímání zakalenosti",
        "U vybavených modelů pomáhá snímání stavu prací vody při řízení programu. Zobrazený kód ale není potvrzením, že stačí vyměnit jeden díl. Přesné provedení se liší podle modelu."
      ],
      [
        "Je to jen špinavé prádlo?",
        "Samotná špinavá náplň není dostatečné vysvětlení závady snímače. Bosch doporučuje odborný servis. Nezkoušejte snímač hledat, čistit chemikáliemi nebo rozebírat pračku."
      ],
      [
        "Co sdělit při objednání",
        "Připravte E-Nr a uveďte, zda se chyba objevila při praní či máchání, zda se cyklus přerušil a zda zůstala voda. Servis podle modelu ověří snímač a jeho související obvody. Pokud se zároveň projeví únik vody nebo elektrická závada, spotřebič nechte vypnutý."
      ]
    ],
    "related": [
      [
        "mycka-bosch-e25.html",
        "E25 u myčky Bosch"
      ],
      [
        "pracka-bosch-e28.html",
        "E28 – snímání průtoku"
      ]
    ]
  },
  {
    "file": "pracka-bosch-e26.html",
    "title": "Pračka Bosch E26/F26 a F27: snímání tlaku vody",
    "heading": "Pračka Bosch E26/F26 a F27: snímání tlaku vody",
    "description": "Chyby E26/F26 nebo F27 u praček Bosch souvisejí se snímáním tlaku. Jak popsat závadu servisu.",
    "source": "https://www.bosch-home.com/cz/servis/podpora/chyba-pracky-e26-nebo-f26",
    "category": "servis-pracek-praha.html",
    "categoryLabel": "Servis praček v Praze",
    "intro": "U příslušných praček Bosch souvisí E26/F26 s analogovým snímačem tlaku; výrobce uvádí poruchu snímače tlaku také u F27. Tyto údaje je nutné ověřit podle modelu. Výrobce doporučuje odbornou opravu.",
    "sections": [
      [
        "Jak se liší snímání hladiny a napouštění",
        "Pračka potřebuje informaci o množství vody v nádobě, aby mohla řídit jednotlivé fáze. Porucha této informace může narušit průběh cyklu. Chyba E17 naopak označuje problém s napouštěním v určeném čase; ani jeden kód sám o sobě neurčuje náhradní díl."
      ],
      [
        "Proč pračku raději odstavit",
        "Nezkoušejte další praní, pokud je hladina vody zjevně neobvyklá nebo se napouštění nezastavuje. Spotřebič vypněte a zavřete přívod, je-li to bezpečné. Nezasahujte do tlakového snímače ani jeho hadičky."
      ],
      [
        "Informace pro technika",
        "Uveďte přesný kód, E-Nr, zda pračka napustila vodu, v jaké fázi skončila a zda zůstala voda v bubnu. To pomůže připravit diagnostiku systému měření hladiny bez zbytečného objednávání dílů."
      ]
    ],
    "related": [
      [
        "pracka-bosch-e17.html",
        "E17 – napouštění"
      ],
      [
        "pracka-bosch-e28.html",
        "E28 – průtok vody"
      ]
    ]
  },
  {
    "file": "pracka-bosch-e28.html",
    "title": "Pračka Bosch E28/F28: snímač průtoku vody",
    "heading": "Pračka Bosch E28/F28: snímač průtoku vody",
    "description": "E28 nebo F28 na pračce Bosch: jak odlišit snímání průtoku od obyčejně pomalého napouštění.",
    "source": "https://www.bosch-home.com/cz/servis/podpora/chyba-pracky-e28-nebo-f28",
    "category": "servis-pracek-praha.html",
    "categoryLabel": "Servis praček v Praze",
    "intro": "Bosch u modelů s E28/F28 uvádí závadu snímače průtoku. Snímač průtoku není totéž co přívodní ventil ani snímač hladiny. Výrobce doporučuje odborný servis.",
    "sections": [
      [
        "Voda přitéká, ale pračka hlásí chybu",
        "I když je slyšet proudění vody, nemusí mít řídicí systém správnou informaci o průtoku. Opačně slabý přítok nemusí znamenat poruchu snímače. Kód E28 si nezaměňujte s E17, který se týká doby napouštění."
      ],
      [
        "Co můžete bezpečně zjistit",
        "Bez demontáže popište, zda chyba vznikla po stěhování či instalaci, zda voda začala přitékat a po jaké části programu se pračka zastavila. U vypnuté pračky lze pohledem ověřit viditelnou část přívodní hadice. Nezkoušejte měřit nebo obcházet snímač."
      ],
      [
        "Příprava opravy",
        "Zapište E-Nr včetně koncového indexu a přesné znění chyby. Technik určí, zda se problém týká snímání, přívodu nebo souvisejícího řízení. Při neobvyklém napouštění či úniku vody přívod bezpečně uzavřete a pračku nepoužívejte."
      ]
    ],
    "related": [
      [
        "pracka-bosch-e17.html",
        "E17 – napouštění"
      ],
      [
        "pracka-bosch-e26.html",
        "E26 – snímání tlaku"
      ]
    ]
  },
  {
    "file": "mycka-bosch-e12.html",
    "title": "Myčka Bosch E12: vodní kámen na ohřevu",
    "heading": "Myčka Bosch E12: vodní kámen na ohřevu",
    "description": "E12 u myčky Bosch: kdy je vhodné odvápnění, jak souvisí tvrdost vody a kdy je nutný servis.",
    "source": "https://www.bosch-home.com/cz/servis/podpora/chyba-mycky-nadobi-e12",
    "category": "servis-mycek-praha.html",
    "categoryLabel": "Servis myček v Praze",
    "intro": "U myček Bosch s hlášením E12 výrobce upozorňuje na usazeniny vodního kamene na topném tělese a doporučuje odvápnění vhodným prostředkem. Tento postup není určen pro všechny poruchy ohřevu.",
    "sections": [
      [
        "Jak zvolit bezpečný prostředek",
        "Podle návodu ke konkrétní myčce zvolte přípravek určený pro odvápnění myček a dodržte jeho návod. Nemíchejte různé čisticí prostředky. Pokud spotřebič teče, zapáchá po spálenině nebo vyhazuje jistič, čisticí program nespouštějte."
      ],
      [
        "Tvrdost vody a regenerační sůl",
        "Zkontrolujte podle návodu nastavení tvrdosti vody a indikátor soli. Tvrdost se může po přestěhování změnit. Sůl patří do zásobníku k tomu určeného, nikoli do dávkovače mycího prostředku. Změkčování pomáhá omezit vznik dalších usazenin."
      ],
      [
        "Kdy už odvápnění nestačí",
        "Pokud se E12 vrací i po správně provedené údržbě nebo myčka přestává dokončovat programy, neprovádějte opakované pokusy bez diagnostiky. Uveďte model, použité prostředky a výsledek odvápnění. E09 je jiné hlášení, u něhož Bosch doporučuje odbornou opravu bez domácího zásahu."
      ]
    ],
    "related": [
      [
        "mycka-bosch-e09.html",
        "E09 – postup při poruše"
      ],
      [
        "mycka-bosch-e19.html",
        "E19 – dávkovač nebo vnitřní ventil"
      ]
    ]
  },
  {
    "file": "mycka-bosch-e14.html",
    "title": "Myčka Bosch E14, E16 nebo E17: problém s napouštěním",
    "heading": "Myčka Bosch E14, E16 nebo E17: problém s napouštěním",
    "description": "E14, E16 a E17 u myčky Bosch: přívod vody, bezpečné kontroly a modelové rozdíly.",
    "source": "https://www.bosch-home.com/cz/servis/podpora/chyba-mycky-nadobi-e14",
    "category": "servis-mycek-praha.html",
    "categoryLabel": "Servis myček v Praze",
    "intro": "Bosch ve své obecné podpoře spojuje E14, E16 a E17 u myček s poruchou napouštění nebo přívodu vody. Význam a doporučený postup vždy ověřte v návodu přesného modelu, protože se mohou lišit.",
    "sections": [
      [
        "Chyba po instalaci nebo změně kuchyně",
        "Při vypnutém spotřebiči ověřte, zda je přívodní ventil v obvyklé otevřené poloze a viditelná hadice není přiskřípnutá. Vestavnou myčku kvůli tomu sami nevysouvejte. Pokud je připojení nepřístupné, nechte kontrolu technikovi."
      ],
      [
        "Myčka napouští neobvykle nebo teče",
        "Při přetékání, úniku nebo podezření na aktivaci ochrany vypněte spotřebič a bezpečně zavřete přívod vody. Nezkoušejte další cyklus. E14 může být v návodu konkrétního modelu popsáno odlišně; v takovém případě se řiďte návodem, nikoli obecným seznamem chyb."
      ],
      [
        "Co říct při objednání",
        "Uveďte celé E-Nr, přesný kód a zda voda začala přitékat, jestli se závada objevila po instalaci nebo při běžném provozu. Opakovanou závadu řešte odborně; příčina může být v přívodu či řízení napouštění a není vhodné objednávat díly jen podle kódu."
      ]
    ],
    "related": [
      [
        "mycka-bosch-e15.html",
        "E15 – ochrana proti úniku"
      ],
      [
        "mycka-bosch-e24.html",
        "E24 – vypouštění"
      ]
    ]
  }
];
 const e=escapeHtml;
 for(const g of guides){
  const canonical=url.origin+'/'+g.file;
  if(locs.includes(canonical))continue;
  const schema={'@context':'https://schema.org','@graph':[
   {'@type':'TechArticle','@id':canonical+'#article',headline:g.heading,description:g.description,inLanguage:'cs',datePublished:'2026-12-25',dateModified:'2026-12-25',mainEntityOfPage:canonical,publisher:{'@type':'Organization','@id':url.origin+'/#organization',name:'Elektro Specialist s.r.o.',url:url.origin+'/'},citation:g.source},
   {'@type':'BreadcrumbList',itemListElement:[['Elektro Specialist','/'],['Chybové kódy','/chybove-kody-spotrebicu.html'],[g.title,'/'+g.file]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:url.origin+path}))}
  ]};
  const html='<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>'+e(g.title)+' | Elektro Specialist</title><meta name="description" content="'+e(g.description)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:type" content="article"><meta property="og:locale" content="cs_CZ"><meta property="og:title" content="'+e(g.heading)+'"><meta property="og:description" content="'+e(g.description)+'"><meta property="og:url" content="'+canonical+'"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head><body><header class="top"><div class="wrap"><a href="/">Elektro Specialist</a> · <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a> · <a href="tel:+420770644383">770 644 383</a></div></header><main><article><section><div class="wrap"><nav aria-label="Drobečková navigace"><a href="/">Úvod</a> / <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a> / '+e(g.title)+'</nav><h1>'+e(g.heading)+'</h1><p>'+e(g.intro)+'</p><p>25. 12. 2026 · Elektro Specialist s.r.o.</p>'+g.sections.map(([h,p])=>'<h2>'+e(h)+'</h2><p>'+e(p)+'</p>').join('')+'<h2>Objednání a cena opravy</h2><p>Výjezd technika je zdarma v Praze a Středočeském kraji. Diagnostiku samostatně neúčtujeme při odsouhlasené a provedené opravě. Při odmítnutí může být diagnostika zpoplatněna podle předem sjednaných podmínek. Rozsah práce a cenu dílů potvrdíme před opravou. <a href="/podminky-servisu.html">Podmínky servisu</a>.</p><p><a href="/#callback">Poptat opravu</a> · <a href="tel:+420770644383">+420 770 644 383</a>. Jsme nezávislý servis.</p><h2>Zdroje a související informace</h2><ul><li><a href="'+e(g.source)+'">Oficiální pokyny Bosch k tomuto kódu</a></li>'+ (g.file==='pracka-bosch-e26.html'?'<li><a href="https://www.bosch-home.com/cz/servis/podpora/chyba-pracky-f27">Bosch: F27</a></li>':g.file==='mycka-bosch-e14.html'?'<li><a href="https://www.bosch-home.com/cz/servis/podpora/chyba-mycky-nadobi-e16-e17">Bosch: E16 a E17</a></li>':'')+'<li><a href="https://www.bosch-home.com/cz/cs/find-manuals">Vyhledat návod podle modelu</a></li>'+g.related.map(([f,l])=>'<li><a href="/'+e(f)+'">'+e(l)+'</a></li>').join('')+'<li><a href="/'+g.category+'">'+e(g.categoryLabel)+'</a></li></ul></div></section></article></main></body></html>';
  await writeFile(resolve(dest,g.file),html);
  locs.push(canonical); december25EditorialPages.add(g.file);
 }
 const updates=[["chybove-kody-spotrebicu.html","bosch-dvirka-voda-ohrev","<h2>Další chybové kódy Bosch: dvířka, voda a ohřev</h2><ul><li><a href=\"/pracka-bosch-e16.html\">Pračka Bosch E16/F16: dvířka nejdou zavřít</a></li><li><a href=\"/pracka-bosch-e20.html\">Pračka Bosch E20/F20: neočekávaný ohřev</a></li><li><a href=\"/pracka-bosch-e25.html\">Pračka Bosch E25/F25: snímání zakalenosti vody</a></li><li><a href=\"/pracka-bosch-e26.html\">Pračka Bosch E26/F26 a F27: snímání tlaku vody</a></li><li><a href=\"/pracka-bosch-e28.html\">Pračka Bosch E28/F28: snímač průtoku vody</a></li><li><a href=\"/mycka-bosch-e12.html\">Myčka Bosch E12: vodní kámen na ohřevu</a></li><li><a href=\"/mycka-bosch-e14.html\">Myčka Bosch E14, E16 nebo E17: problém s napouštěním</a></li></ul>"]];
 for(const [name,id,body] of updates){
  if(!locs.includes(url.origin+'/'+name))continue;
  const file=resolve(dest,name),old=await readFile(file,'utf8');
  if(old.includes('id="'+id+'"')||old.split('</main>').length!==2)continue;
  await writeFile(file,old.replace('</main>','<section class="soft" id="'+id+'"><div class="wrap">'+body+'</div></section></main>'));
  december25EditorialPages.add(name);
 }
}



// electrolux-diagnostic-guides-20261225: model-dependent user guidance, official manufacturer references.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const guides=[
  {
    "file": "pracka-electrolux-e30.html",
    "title": "Pračka Electrolux E30: problém se snímáním hladiny",
    "heading": "Pračka Electrolux E30: problém se snímáním hladiny",
    "description": "Co znamená E30 na pračce Electrolux a proč je důležité rozlišit hladinu vody od poruchy napouštění.",
    "source": "https://support.electrolux.cz/support-articles/article/chybova-hlaseni-na-displejich-pracek-electrolux",
    "intro": "U modelů Electrolux, které používají E30 pro hlídání hladiny, dostává řídicí systém nesprávnou nebo neočekávanou informaci o množství vody. Neznamená to automaticky vadné čerpadlo nebo vadný tlakový snímač.",
    "sections": [
      [
        "V bubnu je nezvykle mnoho vody",
        "Pračka má při různých programech různé množství vody, ale nekontrolované napouštění nebo únik vody není běžný stav. Spotřebič vypněte, bezpečně uzavřete přívod a další program nespouštějte. Dvířka s vodou v bubnu neotvírejte násilím."
      ],
      [
        "Jak popsat průběh poruchy",
        "Zapište, zda se chyba objevila hned při napouštění, po několika minutách praní nebo při vypouštění. Pokud je vidět voda pod pračkou, sdělte to předem. Zvenčí nelze spolehlivě určit, zda jde o skutečnou hladinu nebo její snímání."
      ],
      [
        "Co bude ověřovat technik",
        "Podle čísla PNC a konstrukce spotřebiče servis rozliší problémy s přívodem, odvodem a měřením hladiny. Význam přesného kódu si ověřte v návodu svého modelu; pračku nerozebírejte."
      ]
    ],
    "related": [
      [
        "pracka-electrolux-e10.html",
        "E10 – napouštění"
      ],
      [
        "pracka-electrolux-e20.html",
        "E20 – vypouštění"
      ]
    ],
    "category": "servis-pracek-praha.html",
    "categoryLabel": "Servis praček v Praze"
  },
  {
    "file": "pracka-electrolux-e60.html",
    "title": "Pračka Electrolux E60: porucha ohřevu vody",
    "heading": "Pračka Electrolux E60: porucha ohřevu vody",
    "description": "Pračka Electrolux E60 nebo kód začínající E6: co zaznamenat a kdy je nutná oprava.",
    "source": "https://support.electrolux.cz/support-articles/article/pracka-zobrazuje-chybovy-kod-e60",
    "intro": "U praček Electrolux s chybou E60 nebo kódem skupiny E6 výrobce upozorňuje na problém s ohřevem. Z pouhého kódu nelze rozhodnout, že je nutná výměna topného tělesa.",
    "sections": [
      [
        "Proč studená dvířka nestačí k určení závady",
        "Některé programy perou při nízké teplotě a při posledním máchání bývá voda chladná. Na poruchu upozorňuje především opakované hlášení a průběh programu. Nezkoušejte kvůli měření teploty násilím otevřít dvířka."
      ],
      [
        "Kdy pračku vypnout",
        "Pokud je cítit spálenina, pračka neobvykle hřeje nebo vybavuje jistič, odstavte ji a nepouštějte další program. I bez těchto příznaků Electrolux u E60 doporučuje odborný servis."
      ],
      [
        "Příprava návštěvy",
        "Zapište celé hlášení, PNC, nastavený program a čas, kdy se zastavil. Technik prověří ohřev, snímání teploty a příslušné řízení podle modelu. Cena se určí až podle zjištěné závady, nikoli podle samotného E60."
      ]
    ],
    "related": [
      [
        "pracka-neohriva-vodu.html",
        "Pračka neohřívá vodu"
      ],
      [
        "pracka-electrolux-e70.html",
        "E70 – snímání teploty"
      ]
    ],
    "category": "servis-pracek-praha.html",
    "categoryLabel": "Servis praček v Praze"
  },
  {
    "file": "pracka-electrolux-e70.html",
    "title": "Pračka Electrolux E70: snímač teploty",
    "heading": "Pračka Electrolux E70: snímač teploty",
    "description": "Co znamená E70 u praček Electrolux a jak se liší od obecné poruchy ohřevu E60.",
    "source": "https://support.electrolux.cz/support-articles/article/chybova-hlaseni-na-displejich-pracek-electrolux",
    "intro": "Electrolux u příslušných modelů spojuje E70 se snímáním teploty (NTC). Pračka potřebuje správný údaj o teplotě, aby mohla řídit ohřev a prací cyklus. Kód není důkazem, že je vadné právě čidlo.",
    "sections": [
      [
        "E70 není totéž co E60",
        "E60 se obecně týká ohřevu, E70 upozorňuje na jeho měření. Obě závady mohou vést k přerušení programu, ale vyžadují odlišné ověření. U pračky s kombinovaným sušením zkontrolujte přesný význam v návodu modelu."
      ],
      [
        "Co zjistit bez demontáže",
        "Poznamenejte si, zda se hlášení objevilo již po spuštění nebo až při praní, jaký program byl zvolen a zda cyklus skončil. Při neobvyklém ohřevu či zápachu pračku vypněte; nezkoušejte další programy ani neměřte čidlo sami."
      ],
      [
        "Proč je důležité PNC",
        "Podobně označené pračky mohou mít jinou konstrukci. Číslo PNC ze štítku pomůže technikovi ověřit správný díl a jeho elektrické souvislosti. O výměně rozhodne až diagnostika."
      ]
    ],
    "related": [
      [
        "pracka-electrolux-e60.html",
        "E60 – ohřev"
      ],
      [
        "pracka-neohriva-vodu.html",
        "Příznaky poruchy ohřevu"
      ]
    ],
    "category": "servis-pracek-praha.html",
    "categoryLabel": "Servis praček v Praze"
  },
  {
    "file": "pracka-electrolux-e80.html",
    "title": "Pračka Electrolux E80: volič pracího programu",
    "heading": "Pračka Electrolux E80: volič pracího programu",
    "description": "Pračka Electrolux E80 nebo osm bliknutí: jak ověřit polohu voliče a kdy už objednat servis.",
    "source": "https://support.electrolux.cz/support-articles/article/pracka-zobrazuje-chybove-hlaseni-e80-nebo-8x-zablika",
    "intro": "U praček Electrolux s tímto hlášením může být volič nastaven mezi dvěma programy. E80 se může projevit i osmi bliknutími. U ovládání bez klasického otočného voliče ověřte význam v návodu modelu.",
    "sections": [
      [
        "Závada při výběru programu",
        "U vypnuté pračky s otočným voličem zvolte jednoznačně polohu vypnuto a poté podle návodu požadovaný program. Pokud se volič pohybuje nezvykle volně nebo se zasekává, nepoužívejte sílu."
      ],
      [
        "Hlášení se opakuje i při správné volbě",
        "Při opakovaném E80 už nejde o pouhé přestavení ovladače. Výrobce doporučuje servis; nezkoušejte opakované starty nebo demontáž panelu. Pokud je spotřebič v záruce, obraťte se na výrobce či prodejce."
      ],
      [
        "Co sdělit technikovi",
        "Uveďte PNC, zda chyba vznikne u všech programů, zda volič reaguje a kolikrát bliká kontrolka. Technik podle modelu rozliší problém ovládacího prvku od související elektroniky."
      ]
    ],
    "related": [
      [
        "pracka-electrolux-e90.html",
        "E90 – komunikace elektroniky"
      ],
      [
        "pracka-electrolux-e40.html",
        "E40 – zavření dvířek"
      ]
    ],
    "category": "servis-pracek-praha.html",
    "categoryLabel": "Servis praček v Praze"
  },
  {
    "file": "pracka-electrolux-e90.html",
    "title": "Pračka Electrolux E90, E91, E92, E93, E94: elektronika",
    "heading": "Pračka Electrolux E90, E91, E92, E93, E94: elektronika",
    "description": "Co znamenají kódy E90 až E94 u praček Electrolux a kdy je možné použít postup z návodu.",
    "source": "https://support.electrolux.cz/support-articles/article/pracka-zobrazuje-chybovy-kod-e90-e91-e92-e93-nebo-e94",
    "intro": "U příslušných praček Electrolux skupina E90–E94 upozorňuje na konfiguraci nebo komunikaci elektronických částí. Přesná interpretace závisí na modelu a zobrazeném kódu; není to automaticky rozsudek nad celou řídicí deskou.",
    "sections": [
      [
        "Po výpadku proudu nebo při změně programu",
        "Pokud není žádný nebezpečný příznak a návod modelu to dovoluje, lze použít jednorázové odpojení od sítě podle pokynů výrobce. Po opakovaném hlášení spotřebič nechte vypnutý. Při poškození kabelu, zápachu nebo úniku vody se o restart nepokoušejte."
      ],
      [
        "Displej svítí, ale pračka nereaguje",
        "Rozlište, zda je možné zvolit program, zda reaguje Start/Pauza a zda se chyba ukáže hned po zapnutí. Vyfoťte displej, ale neotvírejte kryt ani nezkoušejte servisní režimy."
      ],
      [
        "Co se vyplatí připravit",
        "Sdělte PNC, přesný kód a okolnosti vzniku poruchy. Technik ověří komunikaci a konfiguraci podle konkrétního zařízení. Bez takového ověření nelze odhadnout, zda je potřeba výměna elektroniky."
      ]
    ],
    "related": [
      [
        "pracka-electrolux-e80.html",
        "E80 – volič programu"
      ],
      [
        "pracka-electrolux-eh0.html",
        "EH0 – napájení"
      ]
    ],
    "category": "servis-pracek-praha.html",
    "categoryLabel": "Servis praček v Praze"
  },
  {
    "file": "pracka-electrolux-eh0.html",
    "title": "Pračka Electrolux EH0/EHO: problém s napájením",
    "heading": "Pračka Electrolux EH0/EHO: problém s napájením",
    "description": "Pračka Electrolux ukazuje EH0 nebo EHO: kdy je potřeba elektrikář a kdy servis pračky.",
    "source": "https://support.electrolux.cz/support-articles/article/pracka-zobrazuje-chybovy-kod-eho-eh0",
    "intro": "Hlášení EH0 (na displeji může vypadat jako EHO) u praček Electrolux označuje problém s napájením. Příčina může být mimo spotřebič, proto není správné objednávat řídicí desku jen podle této chyby.",
    "sections": [
      [
        "Vypadl proud i v dalších místnostech?",
        "Pokud současně zlobí jiné spotřebiče nebo bliká osvětlení, sdělte to elektrikáři. Při horké zásuvce, zápachu, poškozeném kabelu nebo opakovaném vybavování jističe nic dalšího nezapojujte a neprovádějte vlastní měření."
      ],
      [
        "Když hlášení vzniká jen u pračky",
        "Po běžném výpadku proudu postupujte podle návodu konkrétního modelu. Výrobce uvádí možnost odpojení a opětovného připojení, pokud je elektrická instalace bezpečná. Nepoužívejte prodlužovačku ani rozdvojku jako náhradu opravy."
      ],
      [
        "Komu zavolat",
        "Pokud se problém týká zásuvky či rozvodu, je na místě elektrikář. Pokud je napájení odborně ověřeno a kód se vrací pouze u pračky, objednejte diagnostiku spotřebiče a připravte PNC a popis situace."
      ]
    ],
    "related": [
      [
        "pracka-electrolux-e90.html",
        "E90 – elektronická komunikace"
      ],
      [
        "pracka-nejde-zapnout.html",
        "Pračka nejde zapnout"
      ]
    ],
    "category": "servis-pracek-praha.html",
    "categoryLabel": "Servis praček v Praze"
  },
  {
    "file": "pracka-electrolux-ef0.html",
    "title": "Pračka Electrolux EF0, EFo nebo EF3: pěna či únik vody",
    "heading": "Pračka Electrolux EF0, EFo nebo EF3: pěna či únik vody",
    "description": "Chyby EF0 a EF3 u praček Electrolux: bezpečné rozlišení nadměrné pěny a skutečné netěsnosti.",
    "source": "https://support.electrolux.cz/support-articles/article/pracka-zobrazuje-chybovou-zpravu-ef0-efo-ef3-nebo-15x-zapipa-15x-zablika",
    "intro": "U příslušných modelů Electrolux souvisí EF0, EFo či EF3 s několika různými situacemi, včetně nadměrné pěny a úniku vody. Některé modely signalizují stav proti vyplavení. Řiďte se návodem přesného modelu.",
    "sections": [
      [
        "Je pod pračkou voda?",
        "Při viditelné vodě spotřebič nepoužívejte, bezpečně uzavřete přívod a odpojte napájení pouze pokud to lze bezpečně. Nenaklánějte pračku, abyste vylili vodu ze spodní části. Tím by se příčina nevyřešila."
      ],
      [
        "Místo úniku vidíte jen velké množství pěny",
        "Pokud nejsou známky úniku a návod to připouští, nechte pěnu po vypnutí spotřebiče ustoupit. Zkontrolujte dávku pracího prostředku vzhledem k náplni a tvrdosti vody. U aktivované ochrany proti vyplavení další program nespouštějte."
      ],
      [
        "Podívejte se na dostupné části",
        "Při vypnuté pračce lze bez demontáže zkontrolovat, zda prádlo nepřiskříplo těsnění a zda není viditelně znečištěný dávkovač. Pokud je voda pod pračkou nebo se hlášení opakuje, servis musí hledat zdroj netěsnosti. Uveďte PNC a kdy voda nebo pěna vzniká."
      ]
    ],
    "related": [
      [
        "pracka-tece.html",
        "Pračka teče"
      ],
      [
        "pracka-electrolux-e30.html",
        "E30 – snímání hladiny"
      ]
    ],
    "category": "servis-pracek-praha.html",
    "categoryLabel": "Servis praček v Praze"
  }
];
 const e=escapeHtml;
 for(const g of guides){
  const canonical=url.origin+'/'+g.file;
  if(locs.includes(canonical))continue;
  const schema={'@context':'https://schema.org','@graph':[
   {'@type':'TechArticle','@id':canonical+'#article',headline:g.heading,description:g.description,inLanguage:'cs',datePublished:'2026-12-25',dateModified:'2026-12-25',mainEntityOfPage:canonical,publisher:{'@type':'Organization','@id':url.origin+'/#organization',name:'Elektro Specialist s.r.o.',url:url.origin+'/'},citation:g.source},
   {'@type':'BreadcrumbList',itemListElement:[['Elektro Specialist','/'],['Chybové kódy','/chybove-kody-spotrebicu.html'],[g.title,'/'+g.file]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:url.origin+path}))}
  ]};
  const html='<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>'+e(g.title)+' | Elektro Specialist</title><meta name="description" content="'+e(g.description)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:type" content="article"><meta property="og:locale" content="cs_CZ"><meta property="og:title" content="'+e(g.heading)+'"><meta property="og:description" content="'+e(g.description)+'"><meta property="og:url" content="'+canonical+'"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head><body><header class="top"><div class="wrap"><a href="/">Elektro Specialist</a> · <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a> · <a href="tel:+420770644383">770 644 383</a></div></header><main><article><section><div class="wrap"><nav aria-label="Drobečková navigace"><a href="/">Úvod</a> / <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a> / '+e(g.title)+'</nav><h1>'+e(g.heading)+'</h1><p>'+e(g.intro)+'</p><p>25. 12. 2026 · Elektro Specialist s.r.o.</p>'+g.sections.map(([h,p])=>'<h2>'+e(h)+'</h2><p>'+e(p)+'</p>').join('')+'<h2>Objednání a cena opravy</h2><p>Výjezd technika je zdarma v Praze a Středočeském kraji. Diagnostiku samostatně neúčtujeme při odsouhlasené a provedené opravě. Při odmítnutí může být diagnostika zpoplatněna podle předem sjednaných podmínek. Rozsah práce a cenu dílů potvrdíme před opravou. <a href="/podminky-servisu.html">Podmínky servisu</a>.</p><p><a href="/#callback">Poptat opravu</a> · <a href="tel:+420770644383">+420 770 644 383</a>. Jsme nezávislý servis.</p><h2>Zdroje a související informace</h2><ul><li><a href="'+e(g.source)+'">Oficiální podpora '+(g.file.includes('-bosch-')?'Bosch':'Electrolux')+' k chybě</a></li>'+ (g.file==='pracka-bosch-e26.html'?'<li><a href="https://www.bosch-home.com/cz/servis/podpora/chyba-pracky-f27">Bosch: F27</a></li>':g.file==='mycka-bosch-e14.html'?'<li><a href="https://www.bosch-home.com/cz/servis/podpora/chyba-mycky-nadobi-e16-e17">Bosch: E16 a E17</a></li>':'')+''+(g.file.includes('-bosch-')?'<li><a href="https://www.bosch-home.com/cz/cs/find-manuals">Návody Bosch podle E-Nr.</a></li>':'<li><a href="https://support.electrolux.cz/">Podpora výrobce a návody</a></li>')+g.related.map(([f,l])=>'<li><a href="/'+e(f)+'">'+e(l)+'</a></li>').join('')+'<li><a href="/'+g.category+'">'+e(g.categoryLabel)+'</a></li></ul></div></section></article></main></body></html>';
  await writeFile(resolve(dest,g.file),html);
  locs.push(canonical); december25EditorialPages.add(g.file);
 }

 const name='chybove-kody-spotrebicu.html',id='electrolux-hladina-ohrev-elektronika';
 const file=resolve(dest,name),old=await readFile(file,'utf8');
 if(locs.includes(url.origin+'/'+name)&&!old.includes('id="'+id+'"')&&old.split('</main>').length===2){
  await writeFile(file,old.replace('</main>','<section class="soft" id="'+id+'"><div class="wrap">'+"<h2>Chybové kódy praček Electrolux: hladina, ohřev a elektronika</h2><ul><li><a href=\"/pracka-electrolux-e30.html\">Pračka Electrolux E30: problém se snímáním hladiny</a></li><li><a href=\"/pracka-electrolux-e60.html\">Pračka Electrolux E60: porucha ohřevu vody</a></li><li><a href=\"/pracka-electrolux-e70.html\">Pračka Electrolux E70: snímač teploty</a></li><li><a href=\"/pracka-electrolux-e80.html\">Pračka Electrolux E80: volič pracího programu</a></li><li><a href=\"/pracka-electrolux-e90.html\">Pračka Electrolux E90, E91, E92, E93, E94: elektronika</a></li><li><a href=\"/pracka-electrolux-eh0.html\">Pračka Electrolux EH0/EHO: problém s napájením</a></li><li><a href=\"/pracka-electrolux-ef0.html\">Pračka Electrolux EF0, EFo nebo EF3: pěna či únik vody</a></li></ul>"+'</div></section></main>')); december25EditorialPages.add(name);
 }
}


// electrolux-dishwasher-guides-20261225: verified manufacturer troubleshooting, separate appliance type.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const guides=[
  {
    "file": "mycka-electrolux-i10.html",
    "title": "Myčka Electrolux i10 nebo i11: nenapouští vodu",
    "heading": "Myčka Electrolux i10 nebo i11: nenapouští vodu",
    "description": "Myčka Electrolux jednou pípne nebo ukazuje i10 či i11. Jak rozlišit problém s přívodem vody od závady myčky.",
    "source": "https://support.electrolux.cz/support-articles/article/mycka-nadobi-zobrazuje-chybove-kody-al5-c1-f1-i10-nebo-i11-jednou-zapipa-nebo-jednou-zablika-kontrolka",
    "intro": "Pokud domácí myčka Electrolux hlásí i10 nebo i11, u modelů s těmito kódy se nedaří přivést potřebné množství vody. Nejprve ověřte, zda má vůbec vodu k dispozici. Jedno pípnutí může mít u příslušných modelů stejný význam.",
    "sections": [
      [
        "Voda neteče ani z kuchyňské baterie",
        "Pokud je dodávka vody přerušená i jinde, myčku zatím nepoužívejte. Při běžném tlaku v kuchyni a současné poruše myčky ověřte, zda je její přívodní ventil otevřený. Pokud je přívod skrytý za vestavbou, spotřebič nevytahujte."
      ],
      [
        "Chyba po instalaci nebo při používání více spotřebičů",
        "U vypnuté myčky zkontrolujte jen viditelný úsek hadice, zda není sevřený. Pokud se chyba objevuje při souběhu s pračkou nebo odběrem vody v domácnosti, zaznamenejte tuto souvislost. Hadice ani ventil nerozebírejte."
      ],
      [
        "Myčka vodu stále nenabírá",
        "Po obnovení přívodu postupujte podle návodu přesného modelu. Jestliže chyba trvá, nebo je pod myčkou voda, ukončete provoz. Servisu sdělte PNC, zda zařízení napouští alespoň trochu vody a jestli chyba vznikla po instalaci. Příčinu nelze určit pouze podle kódu."
      ]
    ],
    "related": [
      [
        "mycka-electrolux-i20.html",
        "i20 – potíže s vypouštěním"
      ],
      [
        "mycka-electrolux-i30.html",
        "i30 – ochrana proti zaplavení"
      ]
    ],
    "category": "servis-mycek-praha.html",
    "categoryLabel": "Servis myček v Praze"
  },
  {
    "file": "mycka-electrolux-i40.html",
    "title": "Myčka Electrolux i40, i43 nebo i44: kontrola hladiny",
    "heading": "Myčka Electrolux i40, i43 nebo i44: kontrola hladiny",
    "description": "Co znamená i40, i43 nebo i44 a proč čistý filtr ještě nevylučuje poruchu snímání vody.",
    "source": "https://support.electrolux.cz/support-articles/article/mycka-nadobi-zobrazuje-chybovy-kod-i40-i43-a-i44",
    "intro": "U příslušných domácích myček Electrolux se skupina i40 týká kontroly množství vody. Výrobce doporučuje začít u filtrů, ale z kódu samotného nelze určit, zda bude nutné měnit snímač.",
    "sections": [
      [
        "Filtr a hladina vody nejsou totéž",
        "Po vypnutí myčky a vychladnutí vody zkontrolujte vyjímatelné filtry podle uživatelského návodu. Pokud jsou zanesené zbytky jídla, vyčistěte je a vraťte do správné polohy. Do prostoru čerpadla nevkládejte nástroje."
      ],
      [
        "Kdy chyba nastává",
        "Uveďte, zda se i40 zobrazí hned po napuštění nebo až během mytí. Důležité je, jestli na dně zůstává voda, nebo zda se napouštění opakovaně přerušuje. Tyto příznaky pomohou odlišit hydraulický problém od nesprávného měření hladiny."
      ],
      [
        "Kdy už nepokračovat",
        "Při úniku vody, neobvyklém napouštění nebo opakování chyby myčku vypněte a nepoužívejte ji. Technik potřebuje přesný kód a PNC. Snímače ani tlakové hadičky sami neodpojujte."
      ]
    ],
    "related": [
      [
        "mycka-electrolux-i10.html",
        "i10 – přívod vody"
      ],
      [
        "mycka-electrolux-i20.html",
        "i20 – odtok vody"
      ]
    ],
    "category": "servis-mycek-praha.html",
    "categoryLabel": "Servis myček v Praze"
  },
  {
    "file": "mycka-electrolux-i50.html",
    "title": "Myčka Electrolux i50 až i59: závada čerpadla nebo pohonu",
    "heading": "Myčka Electrolux i50 až i59: závada čerpadla nebo pohonu",
    "description": "Kódy i50 až i59 u myček Electrolux: co pozorovat při mytí a jak připravit diagnostiku.",
    "source": "https://support.electrolux.cz/support-articles/article/mycka-nadobi-zobrazuje-chybove-hlaseni-i50-i51-i52-i53-i54-i55-i56-i57-i58-i59-i5a-i5b-i5h-i5c-i5d-i5e-i5f",
    "intro": "Kódy ze skupiny i5 u některých domácích myček Electrolux souvisejí s čerpadly nebo jejich řízením. Podle konkrétního modelu může jít o mycí či vypouštěcí okruh. Neobjednávejte motor jen podle čísla chyby.",
    "sections": [
      [
        "V myčce je voda, ale nádobí zůstává špinavé",
        "Pokud se zařízení napustilo, ale mytí nezačalo nebo se zastavilo s hlukem, zaznamenejte čas a přesný projev. Jestliže voda zůstává na dně až na konci programu, sdělte to technikovi zvlášť. Jde o odlišné fáze práce myčky."
      ],
      [
        "Neopakujte program při neobvyklém zvuku",
        "Při drhnutí, zápachu, úniku vody nebo vybavení jističe spotřebič odstavte. U jinak bezpečného zařízení se řiďte pouze postupem pro daný model. Pokud se hlášení vrátí, další pokusy o mytí nejsou vhodné."
      ],
      [
        "Co bude potřeba ověřit",
        "Připravte PNC a úplný kód, například i53 místo pouhého i5. Servis podle konstrukce a průběhu poruchy ověří příslušné čerpadlo, jeho napájení a řízení. Přesná cena závisí na výsledku diagnostiky a dostupnosti dílu."
      ]
    ],
    "related": [
      [
        "mycka-electrolux-i20.html",
        "i20 – vypouštění"
      ],
      [
        "mycka-electrolux-i40.html",
        "i40 – měření hladiny"
      ]
    ],
    "category": "servis-mycek-praha.html",
    "categoryLabel": "Servis myček v Praze"
  },
  {
    "file": "mycka-electrolux-i60.html",
    "title": "Myčka Electrolux i60: problém s teplotou vody",
    "heading": "Myčka Electrolux i60: problém s teplotou vody",
    "description": "Myčka Electrolux hlásí i60, i61 nebo i69: proč je důležitá teplota přívodu a kdy objednat servis.",
    "source": "https://support.electrolux.cz/support-articles/article/mycka-nadobi-zobrazuje-chybove-hlaseni-i60",
    "intro": "U myček Electrolux s chybou i60 jde o nesrovnalost v teplotě vody. Výrobce v pokynech k i60 upozorňuje také na teplotu vody přiváděné do spotřebiče. Nejde automaticky o spálené topné těleso.",
    "sections": [
      [
        "Je myčka připojena k teplé vodě?",
        "Ověřte v návodu, jaké připojení váš model dovoluje. Podpora Electrolux u i60 uvádí jako horní hranici přívodu 60 °C. Neměňte nastavení ohřívače ani připojení myčky bez ověření instalace."
      ],
      [
        "Program končí předčasně, nádobí je studené",
        "Teplota nádobí po skončení nemusí spolehlivě ukazovat poruchu, protože programy a způsob sušení se liší. Zapište, při jakém programu se kód objevil a zda myčka cyklus dokončila. Při neobvyklém přehřívání nebo zápachu ji ihned vypněte."
      ],
      [
        "Rozhodnutí o opravě",
        "Pokud se kód opakuje, spotřebič nepoužívejte až do odstranění závady. Technik podle PNC prověří teplotu, její snímání a systém ohřevu. U modelu s jiným podkódem je nutné ověřit význam v jeho dokumentaci."
      ]
    ],
    "related": [
      [
        "mycka-electrolux-i50.html",
        "i50 – čerpadla"
      ],
      [
        "mycka-electrolux-i40.html",
        "i40 – hladina vody"
      ]
    ],
    "category": "servis-mycek-praha.html",
    "categoryLabel": "Servis myček v Praze"
  },
  {
    "file": "mycka-electrolux-i90.html",
    "title": "Myčka Electrolux i90 až i99: chyba elektroniky",
    "heading": "Myčka Electrolux i90 až i99: chyba elektroniky",
    "description": "Myčka Electrolux ukazuje i90 až i99 nebo nereaguje na ovládání. Co sdělit technikovi.",
    "source": "https://support.electrolux.cz/support-articles/article/mycka-zobrazuje-chybu-i90-i91-i92-i93-i94-i95-i96-i97-i98-nebo-i99",
    "intro": "Hlášení ze skupiny i90 u příslušných domácích myček Electrolux může souviset s elektronikou nebo jejím nastavením. Rozhodující je úplný kód a model, nikoli pouze to, že ovládací panel nereaguje.",
    "sections": [
      [
        "Závada po výpadku proudu",
        "Poznamenejte, zda se hlášení objevilo po přerušení dodávky elektřiny nebo během běžného mytí. Pokud myčka nemá žádné známky poškození a návod to připouští, použijte postup výrobce pro jednorázový restart. Při zápachu, horké zásuvce nebo opakovaném vybavení jističe další pokus nedělejte."
      ],
      [
        "Panel svítí, ale program se nespustí",
        "Zkontrolujte pouze běžně přístupné ovládání podle návodu. Vyfoťte displej, zapište, zda jde měnit program a zda se kód ukáže před startem. Nepoužívejte neověřené servisní kombinace tlačítek."
      ],
      [
        "Co ověřuje servis",
        "Technik potřebuje PNC a všechny znaky hlášení, protože jednotlivé podkódy mohou mít odlišné příčiny. Podle modelu ověří komunikaci a konfiguraci elektroniky. Výměnu řídicí desky lze posoudit až po diagnostice."
      ]
    ],
    "related": [
      [
        "mycka-electrolux-i50.html",
        "i50 – čerpadlo nebo pohon"
      ],
      [
        "mycka-electrolux-i60.html",
        "i60 – teplota vody"
      ]
    ],
    "category": "servis-mycek-praha.html",
    "categoryLabel": "Servis myček v Praze"
  }
];
 const e=escapeHtml;
 for(const g of guides){
  const canonical=url.origin+'/'+g.file;
  if(locs.includes(canonical))continue;
  const schema={'@context':'https://schema.org','@graph':[
   {'@type':'TechArticle','@id':canonical+'#article',headline:g.heading,description:g.description,inLanguage:'cs',datePublished:'2026-12-25',dateModified:'2026-12-25',mainEntityOfPage:canonical,publisher:{'@type':'Organization','@id':url.origin+'/#organization',name:'Elektro Specialist s.r.o.',url:url.origin+'/'},citation:g.source},
   {'@type':'BreadcrumbList',itemListElement:[['Elektro Specialist','/'],['Chybové kódy','/chybove-kody-spotrebicu.html'],[g.title,'/'+g.file]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:url.origin+path}))}
  ]};
  const html='<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>'+e(g.title)+' | Elektro Specialist</title><meta name="description" content="'+e(g.description)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:type" content="article"><meta property="og:locale" content="cs_CZ"><meta property="og:title" content="'+e(g.heading)+'"><meta property="og:description" content="'+e(g.description)+'"><meta property="og:url" content="'+canonical+'"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head><body><header class="top"><div class="wrap"><a href="/">Elektro Specialist</a> · <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a> · <a href="tel:+420770644383">770 644 383</a></div></header><main><article><section><div class="wrap"><nav aria-label="Drobečková navigace"><a href="/">Úvod</a> / <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a> / '+e(g.title)+'</nav><h1>'+e(g.heading)+'</h1><p>'+e(g.intro)+'</p><p>25. 12. 2026 · Elektro Specialist s.r.o.</p>'+g.sections.map(([h,p])=>'<h2>'+e(h)+'</h2><p>'+e(p)+'</p>').join('')+'<h2>Objednání a cena opravy</h2><p>Výjezd technika je zdarma v Praze a Středočeském kraji. Diagnostiku samostatně neúčtujeme při odsouhlasené a provedené opravě. Při odmítnutí může být diagnostika zpoplatněna podle předem sjednaných podmínek. Rozsah práce a cenu dílů potvrdíme před opravou. <a href="/podminky-servisu.html">Podmínky servisu</a>.</p><p><a href="/#callback">Poptat opravu</a> · <a href="tel:+420770644383">+420 770 644 383</a>. Jsme nezávislý servis.</p><h2>Zdroje a související informace</h2><ul><li><a href="'+e(g.source)+'">Oficiální podpora '+(g.file.includes('-bosch-')?'Bosch':'Electrolux')+' k chybě</a></li>'+ (g.file==='pracka-bosch-e26.html'?'<li><a href="https://www.bosch-home.com/cz/servis/podpora/chyba-pracky-f27">Bosch: F27</a></li>':g.file==='mycka-bosch-e14.html'?'<li><a href="https://www.bosch-home.com/cz/servis/podpora/chyba-mycky-nadobi-e16-e17">Bosch: E16 a E17</a></li>':'')+''+(g.file.includes('-bosch-')?'<li><a href="https://www.bosch-home.com/cz/servis/vyhledavac-typovych-stitku">Kde najít E-Nr. Bosch</a></li>':'<li><a href="https://support.electrolux.cz/support-articles/article/kde-najdu-produktove-cislo-pnc-spotrebice">Kde najít produktové číslo PNC</a></li>')+g.related.map(([f,l])=>'<li><a href="/'+e(f)+'">'+e(l)+'</a></li>').join('')+'<li><a href="/'+g.category+'">'+e(g.categoryLabel)+'</a></li></ul></div></section></article></main></body></html>';
  await writeFile(resolve(dest,g.file),html);
  locs.push(canonical); december25EditorialPages.add(g.file);
 }

 const name='chybove-kody-spotrebicu.html',file=resolve(dest,name),old=await readFile(file,'utf8');
 if(locs.includes(url.origin+'/'+name)&&!old.includes('id="electrolux-mycky-diagnostika"')&&old.split('</main>').length===2){
  await writeFile(file,old.replace('</main>',"<section class=\"soft\" id=\"electrolux-mycky-diagnostika\"><div class=\"wrap\"><h2>Chybové kódy domácích myček Electrolux</h2><p>i10 označuje přívod vody, i20 odtok a i30 ochranu proti úniku. Další kódy rozlišují měření hladiny, čerpadla, teplotu a elektroniku. PNC hledejte na boku dvířek podle návodu modelu; u pračky bývá štítek v okolí dvířek nebo přístupu k filtru. <a href=\"https://support.electrolux.cz/support-articles/article/kde-najdu-produktove-cislo-pnc-spotrebice\">Oficiální návod k nalezení PNC</a>.</p><ul><li><a href=\"/mycka-electrolux-i10.html\">Myčka Electrolux i10 nebo i11: nenapouští vodu</a></li><li><a href=\"/mycka-electrolux-i40.html\">Myčka Electrolux i40, i43 nebo i44: kontrola hladiny</a></li><li><a href=\"/mycka-electrolux-i50.html\">Myčka Electrolux i50 až i59: závada čerpadla nebo pohonu</a></li><li><a href=\"/mycka-electrolux-i60.html\">Myčka Electrolux i60: problém s teplotou vody</a></li><li><a href=\"/mycka-electrolux-i90.html\">Myčka Electrolux i90 až i99: chyba elektroniky</a></li></ul></div></section>"+'</main>')); december25EditorialPages.add(name);
 }
}


 // dryer-guides-20261225: eight distinct dryer troubleshooting topics, model-aware.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const entries=[["susicka-electrolux-e20.html","Sušička Electrolux E20 nebo C2: problém s odvodem kondenzátu","https://support.electrolux.cz/support-articles/article/susicka-zobrazuje-chybove-hlaseni-c2-nebo-e20","U samostatných sušiček Electrolux, které používají kódy E20 a C2, jde o potíže s odvodem kondenzátu nebo jeho řízením. Nezaměňujte tuto chybu s E20 u pračky, kde se vypouští voda z prací lázně.",[["Máte nádržku, nebo přímý odtok?","Pokud používáte nádržku, po vypnutí spotřebiče ji vyprázdněte a řádně zasuňte. U přímého odtoku ověřte, zda viditelná část hadice není přimáčknutá a zda se problém neobjevil po stěhování sušičky. Výšku a vedení odtoku porovnejte s návodem vašeho modelu."],["Nádržka je prázdná, ale sušička hlásí chybu","Prázdná nádržka sama o sobě neprokazuje, že čerpadlo kondenzát dopravuje. Zapište, zda sušička přeruší program až po zahřátí, nebo ihned po startu. Při úniku vody spotřebič vypněte a další cyklus nespouštějte."],["Co bude potřebovat technik","Připravte PNC, celý kód a informaci o způsobu odvodu vody. Podle konstrukce se ověřuje cesta kondenzátu, čerpadlo i jeho řízení. Neobjednávejte čerpadlo jen podle kódu."]],"susicka-hlasi-plnou-nadrzku.html"],["susicka-electrolux-e40.html","Sušička Electrolux E40: dvířka a spuštění programu","https://support.electrolux.cz/support-articles/article/bubnova-susicka-zobrazuje-chybove-hlaseni-e40","Pokud samostatná sušička Electrolux zobrazí E40, začněte kontrolou dovření dvířek. Kód není sám o sobě důkazem vadného spínače nebo zámku.",[["Závada po vložení prádla","Vyjměte prádlo zachycené mezi těsněním a dvířky. Po vypnutí sušičky zkontrolujte viditelné nečistoty v okolí zavíracího mechanismu. Dvířka nezavírejte silou a nepoužívejte nástroje k jejich zajištění."],["Dvířka drží, program ale nezačne","Zaznamenejte, zda se E40 objeví při stisku Start, nebo až po rozběhu bubnu. Pokud návod modelu povoluje restart a spotřebič není poškozený, postupujte podle něj. Při opakování chyby sušičku odstavte."],["Co nesmí nahrazovat opravu","Nelepte spínač dvířek a neobcházejte bezpečnostní prvky. Technik podle PNC zkontroluje mechanické zavírání a příslušný elektrický obvod."]],"susicka-nejde-zapnout.html"],["susicka-electrolux-e50.html","Sušička Electrolux E50: motor nebo jeho řízení","https://support.electrolux.cz/support-articles/article/bubnova-susicka-zobrazuje-chybove-hlaseni-e50","U sušiček Electrolux s kódem E50 upozorňuje výrobce na problém motoru nebo softwaru. Není tedy správné předem usuzovat na spálený motor.",[["Buben se nerozběhne, nebo se zastaví?","Poznamenejte, zda se buben vůbec nepohne, či se zastaví až uprostřed programu. Uveďte i případné neobvyklé zvuky. Pokud prádlo překračuje povolenou náplň z návodu, po vypnutí spotřebiče část vyjměte."],["Kdy nezkoušet další spuštění","Při zápachu, drhnutí nebo vybavení jističe sušičku odstavte. Pokud se E50 objeví i po restartu podle pokynů výrobce, další pokusy o sušení odložte do kontroly technikem."],["Rozdíl mezi motorem a řízením","Technik ověřuje pohon, mechanický odpor a řízení podle konkrétní konstrukce. Pro nabídku opravy je nutný PNC a popis průběhu chyby."]],"susicka-netoci-bubnem.html"],["susicka-electrolux-e60.html","Sušička Electrolux E60: problém s ohřevem","https://support.electrolux.cz/support-articles/article/bubnova-susicka-zobrazuje-chybovou-zpravu-e60-a-neohriva-se","E60 u podporovaných kondenzačních sušiček Electrolux a sušiček s tepelným čerpadlem označuje potíže s ohřevem. Výrobce doporučuje zkontrolovat také proudění vzduchu a instalaci.",[["Prádlo je vlhké a místnost horká","U vypnuté sušičky ověřte, zda má kolem sebe prostor předepsaný v návodu a není uzavřena v nevětrané skříni. Zkontrolujte přístupné filtry a těsnění. Výměník čistěte jen postupem pro daný model; některé konstrukce nemají uživatelsky přístupný kondenzátor."],["Tepelné čerpadlo není běžné topné těleso","Nižší teplota prádla může být při běžném provozu normální. Chybový kód a nedokončené sušení už vyžadují pozornost. Pokud E60 přetrvává, spotřebič nepoužívejte, dokud nebude příčina odstraněna."],["Jak připravit diagnostiku","Sdělte PNC, typ sušičky, délku programu a zda se problém projevil po změně umístění. Technik rozhodne podle konstrukce, zda ověřit proudění, snímače nebo ohřev. Chladivový okruh sami neotevírejte."]],"susicka-nehreje.html"],["susicka-bosch-e01.html","Sušička Bosch E01 nebo E02: zanesený filtr vláken","https://www.bosch-home.com/cz/servis/podpora/chyba-susicky-e01","U sušiček Bosch s těmito kódy výrobce uvádí zanesení filtru vláken. Filtr může mít neviditelný povlak z prostředků na praní, i když na něm není mnoho textilních vláken.",[["Čistý na pohled neznamená průchodný","Po vypnutí a vychladnutí spotřebiče vyjměte pouze uživatelsky přístupné filtry a vyčistěte je podle návodu. Pokud návod umožňuje oplachování, nechte je před vrácením zcela vyschnout. Nepoužívejte ostré předměty ani nepouštějte sušičku bez filtru."],["Proč se program prodlužuje","Omezené proudění vzduchu může zhoršit sušení. Pokud se E01 nebo E02 opakuje i při správně nasazených čistých filtrech, není rozumné stále zvyšovat dobu nebo teplotu programu."],["Kdy volat servis","Připravte E-Nr. včetně koncovky za lomítkem a informaci, zda se kód objeví hned po startu nebo po delší době. Při zápachu nebo přehřívání sušičku nepoužívejte."]],"susicka-nesusi.html"],["susicka-bosch-e03.html","Sušička Bosch E03: odtoková hadice kondenzátu","https://www.bosch-home.com/cz/servis/podpora/chyba-susicky-e03","U sušiček Bosch s kódem E03 upozorňuje výrobce na zalomenou nebo ucpanou hadici odvodu kondenzátu. Tento kód je nutné posuzovat podle E-Nr. a skutečného způsobu instalace.",[["Chyba po posunutí sušičky","Pokud je odtok připojen přímo do odpadu, u vypnuté sušičky zkontrolujte viditelný úsek hadice. Při montáži pod desku se může hadice sevřít za skříní. Nevytahujte sami těžký spotřebič ze sestavy."],["Voda se vrací nebo uniká","Ověřte v návodu povolené vedení a výšku odtoku. Pokud je připojení nepřístupné, pod sušičkou je voda nebo se chyba vrací, spotřebič odstavte. Hadice či sifon nerozebírejte, pokud nelze bezpečně zachytit vodu."],["Kdy není problém v hadici","Pokud je instalace správná, technik prověří odvod kondenzátu podle modelu. Pro rozlišení je užitečné vědět, zda je využívána nádržka, nebo přímé vypouštění."]],"susicka-hlasi-plnou-nadrzku.html"],["susicka-bosch-e06.html","Sušička Bosch E06: závada topného okruhu","https://www.bosch-home.com/cz/servis/podpora/chyba-susicky-e06","U sušiček Bosch s chybou E06 výrobce označuje závadu topného okruhu a doporučuje odbornou opravu. Kód neurčuje s jistotou konkrétní vadný díl.",[["Co znamená studené prádlo","Samotná nižší teplota nemusí znamenat poruchu u modelů s tepelným čerpadlem. Pokud se však zobrazí E06, zaznamenejte zvolený program a okamžik, kdy se sušení zastavilo."],["Proč nedělat opakované zkoušky","Sušičku s touto chybou odstavte. Neodstraňujte kryty a nezkoušejte přemostit teplotní pojistky. Při zápachu nebo poškození napájení ji bezpečně odpojte."],["Co ověřuje technik","Podle E-Nr. určí konstrukci ohřevu a ověří topný okruh a jeho řízení. Cena závisí na skutečném výsledku diagnostiky, nikoli na samotném E06."]],"susicka-nehreje.html"],["susicka-bosch-e90.html","Sušička Bosch E90, E08 nebo E09: chyba elektroniky","https://www.bosch-home.com/cz/servis/podpora/chyba-susicky-e90","Podpora Bosch u kódů E90, E08 a E09 u příslušných sušiček uvádí závadu elektroniky. Stejná čísla u praček či myček mohou označovat zcela odlišný problém.",[["Co se dělo před zobrazením kódu","Pro technika je užitečné vědět, zda panel reaguje, zda se buben rozbíhá a zda se chyba objevila po výpadku napájení. Vyfoťte displej, ale nespouštějte další cyklus jen kvůli záznamu."],["Nejde o pokyn k výměně desky","Řídicí elektronika je součástí systému. Podle přesného E-Nr. se musí ověřit příslušné obvody a související prvky. Nepoužívejte servisní kombinace tlačítek z návodu pro jiný model."],["Bezpečný další postup","Výrobce doporučuje odborný servis. Odstavte zařízení a domluvte diagnostiku; při opakovaném vybavování jističe nebo zápachu nezkoušejte restart."]],"susicka-nejde-zapnout.html"]];
 const e=escapeHtml;
 const extra={'susicka-bosch-e01.html':['https://www.bosch-home.com/cz/servis/podpora/chyba-susicky-e02'],'susicka-bosch-e90.html':['https://www.bosch-home.com/cz/servis/podpora/chyba-susicky-e08','https://www.bosch-home.com/cz/servis/podpora/chyba-susicky-e09']};
 for(const [file,title,source,intro,sections,related] of entries){
  const canonical=url.origin+'/'+file;
  if(locs.includes(canonical))continue;
  if(!locs.includes(url.origin+'/'+related))throw Error('Missing dryer guide relation '+related);
  const description=intro.split('. ')[0]+'.';
  const schema={'@context':'https://schema.org','@graph':[{'@type':'TechArticle','@id':canonical+'#article',headline:title,description,inLanguage:'cs',datePublished:'2026-12-25',dateModified:'2026-12-25',mainEntityOfPage:canonical,publisher:{'@type':'Organization','@id':url.origin+'/#organization',name:'Elektro Specialist s.r.o.',url:url.origin+'/'},citation:[source,...(extra[file]||[])]},{'@type':'BreadcrumbList',itemListElement:[['Elektro Specialist','/'],['Chybové kódy','/chybove-kody-spotrebicu.html'],[title,'/'+file]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:url.origin+path}))}]};
  const html='<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>'+e(title)+' | Elektro Specialist</title><meta name="description" content="'+e(description)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:type" content="article"><meta property="og:title" content="'+e(title)+'"><meta property="og:description" content="'+e(description)+'"><meta property="og:url" content="'+canonical+'"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head><body><header class="top"><div class="wrap"><a href="/">Elektro Specialist</a> · <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a> · <a href="tel:+420770644383">770 644 383</a></div></header><main><article><section><div class="wrap"><nav aria-label="Drobečková navigace"><a href="/">Úvod</a> / <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a></nav><h1>'+e(title)+'</h1><p>'+e(intro)+'</p><p>25. 12. 2026 · Elektro Specialist s.r.o.</p>'+sections.map(([h,p])=>'<h2>'+e(h)+'</h2><p>'+e(p)+'</p>').join('')+'<h2>Cena a objednání servisu</h2><p>V Praze a Středočeském kraji je výjezd zdarma a diagnostika zdarma při odsouhlasené a provedené opravě. Při odmítnutí opravy může být diagnostika zpoplatněna podle předem sjednaných podmínek. Konečnou cenu práce a dílů potvrdíme před opravou. <a href="/cena-opravy-susicek.html">Ceny oprav sušiček</a> · <a href="/podminky-servisu.html">Podmínky servisu</a>.</p><p><a href="/#callback">Poptat opravu</a> · <a href="tel:+420770644383">+420 770 644 383</a>. Jsme nezávislý servis.</p><h2>Zdroje a související informace</h2><ul>'+[source,...(extra[file]||[])].map((src,i)=>'<li><a href="'+e(src)+'">Oficiální podpora výrobce'+(i?' – další kód':'')+'</a></li>').join('')+'<li><a href="/'+related+'">Související příznaky sušičky</a></li><li><a href="/servis-susicek-praha.html">Servis sušiček v Praze</a></li></ul></div></section></article></main></body></html>';
  await writeFile(resolve(dest,file),html);locs.push(canonical);december25EditorialPages.add(file);
 }
 for(const target of ['chybove-kody-spotrebicu.html',...new Set(entries.map(g=>g[4]&&g[5]))]){
  const list=entries.filter(g=>target==='chybove-kody-spotrebicu.html'||g[5]===target);
  if(!list.length||!locs.includes(url.origin+'/'+target))continue;
  const file=resolve(dest,target),old=await readFile(file,'utf8');
  if(old.includes('id="susicky-kody-prosince"')||old.split('</main>').length!==2)continue;
  const addition='<section class="soft" id="susicky-kody-prosince"><div class="wrap"><h2>Chybové kódy sušiček Bosch a Electrolux</h2><p>Stejný kód může u pračky, myčky a sušičky znamenat jinou závadu. Ověřte E-Nr. nebo PNC svého modelu a vyberte odpovídající návod.</p><ul>'+list.map(g=>'<li><a href="/'+g[0]+'">'+e(g[1])+'</a></li>').join('')+'</ul></div></section>';
  await writeFile(file,old.replace('</main>',addition+'</main>'));december25EditorialPages.add(target);
 }
}


if(production&&url.origin==='https://elektrospecialist.cz'){
 const name='chybove-kody-spotrebicu.html',file=resolve(dest,name),old=await readFile(file,'utf8');
 const h=old.replace(/(<title>[^<]*|<h1[^>]*>[^<]*)Chybové kódy praček a myček/g,'$1Chybové kódy praček, myček a sušiček')
 .replace(/(<meta[^>]+(?:property|name)="(?:og:title|twitter:title)"[^>]+content="[^"]*)Chybové kódy praček a myček/g,'$1Chybové kódy praček, myček a sušiček')
 .replace('Přehled chybových hlášení s odkazy na odborné vysvětlení a bezpečný další postup podle modelu.','Chybové kódy praček, myček a sušiček Bosch, Electrolux a dalších značek. Vysvětlení příznaků a bezpečný postup podle modelu.');
 if(h!==old){await writeFile(file,h);december25EditorialPages.add(name);}
}


if(production&&url.origin==='https://elektrospecialist.cz'){
 const entries=[["susicka-electrolux-e80.html","Sušička Electrolux E80: volič programů","Sušička Electrolux hlásí E80? Ověřte polohu voliče programů, zjistěte PNC a rozlište závadu ovládání od nesprávného nastavení.","https://support.electrolux.cz/support-articles/article/bubnova-susicka-zobrazuje-chybove-hlaseni-e80","U samostatných sušiček Electrolux s chybou E80 výrobce upozorňuje na problém s volbou programu nebo softwarem. Pokud se chyba objevila při přepínání programů, neznamená to automaticky vadný motor.","susicka-nejde-zapnout.html","susicek",[["Kód se objeví při otáčení voličem","Vypněte sušičku a zkontrolujte, zda ovladač není mezi dvěma programy. Pokud je spotřebič v pořádku a návod to umožňuje, odpojte ho na 30 sekund a potom zvolte jednu jasnou polohu programu. Ovladač neotáčejte silou."],["Volič funguje jen v některých polohách","Poznamenejte si, které polohy displej rozpozná a zda se chyba objeví před stiskem tlačítka Start. U elektronického ovládání nemusí být závada v samotném otočném prvku. Při opakování chyby sušičku odstavte."],["Jak připravit servis","Vyfoťte panel s kódem a opište PNC z přístupného štítku. Technik podle konstrukce prověří ovládání a jeho komunikaci s řídicí elektronikou. Výměnu desky nelze doporučit bez diagnostiky."]]],["susicka-electrolux-eh0.html","Sušička Electrolux EH0 nebo EHO: problém s napájením","Co znamená EH0 u sušičky Electrolux, jak poznat problém s napájením a kdy zavolat elektrikáře nebo servis spotřebičů.","https://support.electrolux.cz/support-articles/article/bubnova-susicka-zobrazuje-chybovou-zpravu-eho-eh0","EH0 (na displeji také EHO) u příslušných sušiček Electrolux upozorňuje na potíže s napájením. Může souviset s nestabilním napětím; kód sám nerozlišuje závadu zásuvky od závady uvnitř spotřebiče.","susicka-nejde-zapnout.html","susicek",[["Chyba po výpadku proudu","Zapište, zda se ve stejnou chvíli vypnuly i jiné spotřebiče. Pokud je zásuvka bez známek poškození a spotřebič lze bezpečně odpojit, postupujte podle pokynů výrobce k restartu. Nepřipojujte sušičku přes prodlužovací kabel."],["Kdy potřebujete elektrikáře","Jestliže je zásuvka horká, zbarvená, zapáchá nebo opakovaně vypadává jistič, nic do ní nezapojujte. Nechte zkontrolovat pevnou elektroinstalaci kvalifikovaným elektrikářem. Nerozebírejte zásuvku ani neměřte síťové napětí sami."],["Kdy objednat servis sušičky","Pokud je napájení odborně ověřené a EH0 se vrací, připravte PNC a přesné znění kódu včetně případné další číslice. Popište, zda chyba vzniká při rozběhu, během ohřevu nebo v klidu. Tyto údaje pomohou zvolit správný diagnostický postup."]]],["trouba-electrolux-f11.html","Trouba Electrolux F11, F111 nebo F129: pečicí sonda","Trouba hlásí F111, F11 nebo F129? Jak bezpečně ověřit připojení pečicí sondy a co připravit pro servis vestavné trouby.","https://support.electrolux.cz/support-articles/article/trouba-zobrazuje-chybove-hlaseni-f11--f111--f129","U vestavných trub Electrolux s podporou pečicí sondy mohou kódy F11, F111 a F129 znamenat nesprávně připojenou nebo vadnou sondu pro měření teploty pokrmu. Nejde automaticky o poruchu hlavního snímače teploty trouby.","trouba-nehreje.html","trub",[["Chyba se objeví po zapojení sondy","Troubu vypněte a nechte vychladnout. Zkontrolujte podle návodu, zda je odnímatelná pečicí sonda zasunutá do určené zásuvky a zda její kabel není viditelně poškozený. Nepoužívejte sílu ani čisticí prostředek v konektoru."],["Chyba i bez připojené sondy","Poznamenejte, zda kód vzniká po volbě programu se sondou, při běžném pečení nebo ihned po zapnutí. Pokud se chyba opakuje, troubu do kontroly nepoužívejte. Nezkoušejte sondu nahradit odporem nebo zkratovat kontakty."],["Jak určit vhodný náhradní díl","Opište PNC a celý kód z displeje. Stejně vypadající pečicí sondy nemusejí být zaměnitelné. Technik může rozlišit závadu sondy, připojení a související elektroniky, než objedná díl."]]],["indukce-electrolux-f.html","Indukční deska Electrolux zobrazuje F: bliká, nebo svítí?","Blikající F může souviset s rozpoznáním nádoby; trvale svítící F může upozornit na připojení. Bezpečné rozlišení u indukce Electrolux.","https://support.electrolux.cz/support-articles/article/varna-deska-zobrazi-chybovy-kod-f","Výrobce u příslušných indukčních desek Electrolux rozlišuje blikající F, které souvisí s rozpoznáním nádoby, a trvale zobrazené F, které může signalizovat problém s elektrickým připojením nebo chybějící fázi.","indukce-nerozpozna-nadobi.html","indukcnich-desek",[["F bliká po položení hrnce","Při běžném používání zkuste nádobu určenou pro indukci, se dnem odpovídajícím velikosti varné zóny podle návodu. Umístěte ji doprostřed zóny. Pokud jiná vhodná nádoba funguje, není nutné hned měnit elektroniku."],["F svítí trvale nebo po montáži","Desku vypněte. Pokud se problém objevil po instalaci nebo výměně sporáku, nechte připojení zkontrolovat kvalifikovaným elektrikářem. Neodpojujte vodiče, nepropojujte fáze a nevysouvejte vestavěnou desku z pracovní plochy."],["Proč je důležité uvést konkrétní zónu","Připravte PNC, informaci, zda F bliká či svítí, a zda jsou dotčeny všechny zóny nebo jen jedna. Pokud má deska jiné označení chyby než samotné F, pošlete celý kód. Při prasklém skle, zápachu nebo vybavování jističe desku nepoužívejte."]]]];
 const e=escapeHtml;
 for(const [file,title,description,source,intro,related,category,sections] of entries){
  const canonical=url.origin+'/'+file;
  if(locs.includes(canonical))continue;
  const price='cena-opravy-'+category+'.html', service='servis-'+category+'-praha.html';
  for(const target of [related,price,service,'podminky-servisu.html','chybove-kody-spotrebicu.html'])if(!locs.includes(url.origin+'/'+target))throw Error('Missing guide relation '+target);
  const schema={'@context':'https://schema.org','@graph':[{'@type':'TechArticle','@id':canonical+'#article',headline:title,description,inLanguage:'cs',datePublished:'2026-12-25',dateModified:'2026-12-25',mainEntityOfPage:canonical,publisher:{'@type':'Organization','@id':url.origin+'/#organization',name:'Elektro Specialist s.r.o.',url:url.origin+'/'},citation:source},{'@type':'BreadcrumbList',itemListElement:[['Elektro Specialist','/'],['Chybové kódy','/chybove-kody-spotrebicu.html'],[title,'/'+file]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:url.origin+path}))}]};
  const html='<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>'+e(title)+' | Elektro Specialist</title><meta name="description" content="'+e(description)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:type" content="article"><meta property="og:title" content="'+e(title)+'"><meta property="og:description" content="'+e(description)+'"><meta property="og:url" content="'+canonical+'"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head><body><header class="top"><div class="wrap"><a href="/">Elektro Specialist</a> · <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a> · <a href="tel:+420770644383">770 644 383</a></div></header><main><article><section><div class="wrap"><nav aria-label="Drobečková navigace"><a href="/">Úvod</a> / <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a></nav><h1>'+e(title)+'</h1><p>'+e(intro)+'</p><p>25. 12. 2026 · Elektro Specialist s.r.o.</p>'+sections.map(([h,p])=>'<h2>'+e(h)+'</h2><p>'+e(p)+'</p>').join('')+'<h2>Objednání a cena opravy</h2><p>V Praze a Středočeském kraji je výjezd zdarma, diagnostika zdarma při odsouhlasené a provedené opravě. Při odmítnutí může být diagnostika zpoplatněna podle podmínek sjednaných před objednáním. Cenu práce a dílů potvrdíme před opravou. <a href="/'+price+'">Jak se stanovuje cena opravy</a> · <a href="/podminky-servisu.html">Podmínky servisu</a>.</p><p><a href="/#callback">Poptat opravu</a> · <a href="tel:+420770644383">+420 770 644 383</a>. Jsme nezávislý servis.</p><h2>Zdroje a další informace</h2><ul><li><a href="'+e(source)+'">Oficiální podpora Electrolux</a></li><li><a href="/'+related+'">Související příznaky</a></li><li><a href="/'+service+'">Servis v Praze</a></li></ul></div></section></article></main></body></html>';
  await writeFile(resolve(dest,file),html);locs.push(canonical);december25EditorialPages.add(file);
 }
 for(const target of ['chybove-kody-spotrebicu.html',...new Set(entries.map(g=>g[5]))]){
  const list=entries.filter(g=>target==='chybove-kody-spotrebicu.html'||g[5]===target);
  if(!locs.includes(url.origin+'/'+target))continue;
  const file=resolve(dest,target),old=await readFile(file,'utf8');
  if(old.includes('id="electrolux-ovladani-prosince"')||old.split('</main>').length!==2)continue;
  const addition='<section class="soft" id="electrolux-ovladani-prosince"><div class="wrap"><h2>Electrolux: chybové kódy sušiček, trub a indukce</h2><p>Rozlišujte kód podle druhu spotřebiče a modelu. U indukce je důležité, zda F bliká, nebo svítí trvale.</p><ul>'+list.map(g=>'<li><a href="/'+g[0]+'">'+e(g[1])+'</a></li>').join('')+'</ul></div></section>';
  let updated=old.replace('</main>',addition+'</main>');
  if(target==='chybove-kody-spotrebicu.html'){
   updated=updated.replace(/Chybové kódy praček, myček a sušiček/g,'Chybové kódy praček, myček, sušiček, trub a indukce').replace(/(<meta\s+name=["']description["']\s+content=["'])[^"']*(["'])/i,'$1Chybové kódy domácích spotřebičů Bosch, Electrolux a dalších značek. Příznaky, bezpečné kontroly a servis podle modelu.$2');
  }
  await writeFile(file,updated);december25EditorialPages.add(target);
 }
}

if(production&&url.origin==='https://elektrospecialist.cz'){
 const entries=[["indukce-electrolux-e4.html","Indukční deska Electrolux E4: ochrana před přehřátím","Indukce Electrolux hlásí E4 nebo E401 až E433? Rozlište přehřátí varné zóny od trvalé závady a zjistěte, kdy je nutný servis.","https://support.electrolux.cz/support-articles/article/varna-deska-zobrazuje-chybove-hlaseni-e4--e401--e402--e403--e421--e422--e423--e431--e432--e433","U vestavných indukčních desek Electrolux, na které se vztahuje návod výrobce, signalizuje E4 nebo některý z kódů E401–E433 aktivní tepelnou ochranu varné zóny. Samotný kód nedokazuje vadný snímač ani výkonový modul.","indukce-se-vypina.html","indukcnich-desek",[["Chyba po prudkém ohřevu","Vypněte desku a bezpečně odstavte nádobí, které lze přemístit bez rizika popálení. Nechte sklo i nádobí přirozeně vychladnout; nechlaďte desku vodou. Podle návodu ke konkrétnímu modelu ověřte, zda bylo nádobí vhodné pro indukci. Zbytkové teplo H není totéž co E4."],["E4 se vrací i na studené desce","Pokud je závada stále přítomná nebo vzniká opakovaně při běžném vaření, desku nepoužívejte. Nezakrývejte větrací otvory a nesnažte se překonat tepelnou ochranu. Technik podle PNC prověří chlazení elektroniky, měření teploty a stav příslušné zóny."],["Co sdělit před výjezdem","Opište celý kód, počet dotčených zón a informaci, zda se problém objevuje při vysokém výkonu nebo hned po zapnutí studené desky. PNC hledejte v dokumentaci nebo na dostupném štítku; vestavnou desku kvůli tomu nevysouvejte. U zařízení v záruce využijte postup výrobce."]]],["indukce-electrolux-e8.html","Indukční deska Electrolux E8/E822: napájení nebo komunikace","U chyby E8 či E822 může být příčinou připojení nebo komunikace elektroniky. Kdy potřebujete elektrikáře a kdy servis indukční desky.","https://support.electrolux.cz/support-articles/article/varna-deska-zobrazuje-chybove-hlaseni-e8e822","Podle podpory Electrolux může E8 nebo E822 u příslušných indukčních desek a sporáků upozornit na připojení pouze k jedné fázi nebo na poruchu komunikace mezi elektronikami. Příčinu nelze určit jen z kódu.","indukcnich-desek-hlasi-chybu.html","indukcnich-desek",[["Po montáži fungují jen dvě zóny","Jestliže se hlášení objevilo po nové montáži nebo stěhování, desku odstavte a kontaktujte kvalifikovaného elektrikáře, který ji zapojoval. Ten musí porovnat připojení se schématem konkrétního modelu. Počet potřebných fází se může lišit podle výrobku; nepřepojujte vodiče sami."],["Závada na dosud fungující desce","Informujte technika, zda přestala fungovat jedna strana, zda byl výpadek proudu a zda se chyba objevila ihned po zapnutí. Po odborném ověření napájení lze pokračovat diagnostikou komunikace a řídicí elektroniky. Není důvod kupovat nový modul jen podle E8."],["Kdy zařízení nepoužívat","Při vybavování jističe, zápachu, poškozeném skle nebo opakovaném E822 zařízení nepoužívejte. Připravte PNC a fotografii displeje, pokud je lze pořídit bezpečně. U záručního spotřebiče nejdřív ověřte postup výrobce."]]],["indukce-electrolux-e9.html","Varná deska Electrolux E9: problém ovládací elektroniky","Electrolux E9 na varné desce upozorňuje na ovládací elektroniku. Jak popsat poruchu panelu a proč předem neobjednávat náhradní modul.","https://support.electrolux.cz/support-articles/article/varna-deska-zobrazuje-chybove-hlaseni-e9","Hlášení E9 podle výrobce souvisí u příslušných varných desek Electrolux s ovládací elektronikou. Nereagující dotykový panel a zobrazený kód ale samy o sobě neurčí vadnou součástku.","indukce-nereaguje-dotyk.html","indukcnich-desek",[["Panel nereaguje na dotyk","Poznamenejte si, zda lze desku vypnout tlačítkem a zda je kód vidět i bez zvolené varné zóny. Upozornění E9 nezaměňujte s běžným zámkem L. Pokud se deska nedá bezpečně vypnout ovládáním, odstavte ji pomocí známého a bezpečně přístupného odpojovacího prvku."],["Jednorázová chyba nebo opakovaný problém","Výrobce u E9 uvádí odpojení napájení nejméně na 30 sekund. Postupujte pouze podle návodu a jen tehdy, pokud je odpojovací prvek bezpečně dostupný a nejsou známky elektrické závady. Při návratu kódu zařízení nepoužívejte a neprovádějte další opakované restarty."],["Před objednáním dílu","Opište PNC a popište chování panelu před poruchou. Ovládací moduly se liší podle konkrétního provedení; servis musí ověřit, zda závada skutečně souvisí s panelem, jeho napájením nebo další elektronikou. Kryt desky neotevírejte. Záruční opravu řešte s výrobcem."]]]];
 const e=escapeHtml;
 for(const [file,title,description,source,intro,related,category,sections] of entries){
  const canonical=url.origin+'/'+file;
  if(locs.includes(canonical))continue;
  const price='cena-opravy-'+category+'.html', service='servis-'+category+'-praha.html';
  for(const target of [related,price,service,'podminky-servisu.html','chybove-kody-spotrebicu.html'])if(!locs.includes(url.origin+'/'+target))throw Error('Missing guide relation '+target);
  const schema={'@context':'https://schema.org','@graph':[{'@type':'TechArticle','@id':canonical+'#article',headline:title,description,inLanguage:'cs',datePublished:'2026-12-25',dateModified:'2026-12-25',mainEntityOfPage:canonical,publisher:{'@type':'Organization','@id':url.origin+'/#organization',name:'Elektro Specialist s.r.o.',url:url.origin+'/'},citation:source},{'@type':'BreadcrumbList',itemListElement:[['Elektro Specialist','/'],['Chybové kódy','/chybove-kody-spotrebicu.html'],[title,'/'+file]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:url.origin+path}))}]};
  const html='<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>'+e(title)+' | Elektro Specialist</title><meta name="description" content="'+e(description)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:type" content="article"><meta property="og:title" content="'+e(title)+'"><meta property="og:description" content="'+e(description)+'"><meta property="og:url" content="'+canonical+'"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head><body><header class="top"><div class="wrap"><a href="/">Elektro Specialist</a> · <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a> · <a href="tel:+420770644383">770 644 383</a></div></header><main><article><section><div class="wrap"><nav aria-label="Drobečková navigace"><a href="/">Úvod</a> / <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a></nav><h1>'+e(title)+'</h1><p>'+e(intro)+'</p><p>25. 12. 2026 · Elektro Specialist s.r.o.</p>'+sections.map(([h,p])=>'<h2>'+e(h)+'</h2><p>'+e(p)+'</p>').join('')+'<h2>Objednání a cena opravy</h2><p>V Praze a Středočeském kraji je výjezd zdarma, diagnostika zdarma při odsouhlasené a provedené opravě. Při odmítnutí může být diagnostika zpoplatněna podle podmínek sjednaných před objednáním. Cenu práce a dílů potvrdíme před opravou. <a href="/'+price+'">Jak se stanovuje cena opravy</a> · <a href="/podminky-servisu.html">Podmínky servisu</a>.</p><p><a href="/#callback">Poptat opravu</a> · <a href="tel:+420770644383">+420 770 644 383</a>. Jsme nezávislý servis.</p><h2>Zdroje a další informace</h2><ul><li><a href="'+e(source)+'">Oficiální podpora Electrolux</a></li><li><a href="/'+related+'">Související příznaky</a></li><li><a href="/'+service+'">Servis v Praze</a></li></ul></div></section></article></main></body></html>';
  await writeFile(resolve(dest,file),html);locs.push(canonical);december25EditorialPages.add(file);
 }
 for(const target of ['chybove-kody-spotrebicu.html',...new Set(entries.map(g=>g[5]))]){
  const list=entries.filter(g=>target==='chybove-kody-spotrebicu.html'||g[5]===target);
  if(!locs.includes(url.origin+'/'+target))continue;
  const file=resolve(dest,target),old=await readFile(file,'utf8');
  if(old.includes('id="electrolux-indukce-kody-prosince"')||old.split('</main>').length!==2)continue;
  const addition='<section class="soft" id="electrolux-indukce-kody-prosince"><div class="wrap"><h2>Electrolux: přehřátí, napájení a ovládání varné desky</h2><p>E4 souvisí s tepelnou ochranou, E8 s napájením či komunikací a E9 s ovládací elektronikou. Vždy rozhoduje přesné označení modelu.</p><ul>'+list.map(g=>'<li><a href="/'+g[0]+'">'+e(g[1])+'</a></li>').join('')+'</ul></div></section>';
  let updated=old.replace('</main>',addition+'</main>');
  if(target==='chybove-kody-spotrebicu.html'){
   updated=updated.replace(/Chybové kódy praček, myček a sušiček/g,'Chybové kódy praček, myček, sušiček, trub a indukce').replace(/(<meta\s+name=["']description["']\s+content=["'])[^"']*(["'])/i,'$1Chybové kódy domácích spotřebičů Bosch, Electrolux a dalších značek. Příznaky, bezpečné kontroly a servis podle modelu.$2');
  }
  await writeFile(file,updated);december25EditorialPages.add(target);
 }
}

if(production&&url.origin==='https://elektrospecialist.cz'){
 const name='chybove-kody-spotrebicu.html',file=resolve(dest,name),old=await readFile(file,'utf8');
 const summary='Chybové kódy praček, myček, sušiček, trub a indukčních desek. Význam hlášení Bosch, Electrolux a dalších značek, bezpečné kontroly podle modelu.';
 let updated=old.replaceAll('Přehled chybových hlášení s odkazy na odborné vysvětlení a bezpečný další postup podle modelu.',summary);
 updated=updated.replace(/<meta\b[^>]*>/gi,tag=>/\b(?:name|property)\s*=\s*["'](?:description|og:description|twitter:description)["']/i.test(tag)?tag.replace(/\bcontent\s*=\s*(["'])(.*?)\1/i,(_,quote)=>'content='+quote+escapeHtml(summary)+quote):tag);
 if(updated!==old){await writeFile(file,updated);december25EditorialPages.add(name);}
 const guide='indukcnich-desek-hlasi-chybu.html',p=resolve(dest,guide),before=await readFile(p,'utf8');
 const section='<section class="soft" id="srovnani-kodu-indukce"><div class="wrap"><h2>Jak rozlišit podobná hlášení na indukci Electrolux</h2><p>U konkrétního modelu ověřte PNC a úplný kód. Následující příklady pomohou rozhodnout, jaké údaje předat technikovi; nejde o diagnózu ani návod k zásahu do elektroinstalace.</p><div style="overflow-x:auto"><table><thead><tr><th scope="col">Hlášení</th><th scope="col">Co obvykle znamená</th><th scope="col">Další bezpečný krok</th></tr></thead><tbody><tr><th scope="row"><a href="/indukce-electrolux-f.html">F</a></th><td>Rozpoznání nádoby nebo připojení podle způsobu zobrazení</td><td>Rozlište blikání a trvalé zobrazení; při podezření na připojení volejte elektrikáře.</td></tr><tr><th scope="row"><a href="/indukce-electrolux-e4.html">E4</a></th><td>Aktivní tepelná ochrana</td><td>Vypněte desku, nechte ji vychladnout; při návratu kódu servis.</td></tr><tr><th scope="row"><a href="/indukce-electrolux-e8.html">E8/E822</a></th><td>Napájení či komunikace elektroniky</td><td>Po montáži nejdřív odborná kontrola připojení.</td></tr><tr><th scope="row"><a href="/indukce-electrolux-e9.html">E9</a></th><td>Ovládací elektronika</td><td>Při opakované chybě desku odstavte a domluvte diagnostiku.</td></tr></tbody></table></div><p><a href="https://support.electrolux.cz/support-articles/article/chybova-hlaseni-na-displeji-indukcni-varne-desky">Přehled výrobce</a> · <a href="/chybove-kody-spotrebicu.html">Další kódy podle spotřebiče</a></p></div></section>';
 for(const related of ['indukce-electrolux-f.html','indukce-electrolux-e4.html','indukce-electrolux-e8.html','indukce-electrolux-e9.html'])if(!locs.includes(url.origin+'/'+related))throw Error('Missing comparison relation '+related);
 const after=before.replace(/<section\b[^>]*id="electrolux-indukce-kody-prosince"[^>]*>[\s\S]*?<\/section>/,section);
 if(after!==before){await writeFile(p,after);december25EditorialPages.add(guide);}
}

if(production&&url.origin==='https://elektrospecialist.cz'){
 const entries=[["indukce-electrolux-e7.html","Indukční deska Electrolux E7: ventilátor nebo rozvodová deska","Co znamená E7 u indukce Electrolux, proč záleží na stáří modelu a kdy nechat zkontrolovat chlazení.","https://support.electrolux.cz/support-articles/article/varna-deska-zobrazuje-chybove-hlaseni-e7","U novějších indukčních desek Electrolux výrobce spojuje E7 s chladicím ventilátorem. U spotřebičů z období před rokem 2010 může stejný kód upozornit na rozvodovou desku. Proto nelze podle samotného E7 vybrat náhradní díl.","indukce-se-vypina.html","indukcnich-desek",[["E7 po delším vaření","Vypněte desku a nechte ji vychladnout. Pokud je pod ní běžně přístupná zásuvka, ověřte, zda uložené předměty neomezují větrání. Do prostoru ventilátoru nestrkejte ruce ani nástroje. Předepsané odstupy najdete v instalačním návodu."],["Proč je potřeba znát PNC","Stejný kód může označovat odlišné obvody podle generace spotřebiče. Připravte produktové číslo z dokladů, přibližné stáří a informaci, zda byl slyšet ventilátor nebo zda se porucha objevila ihned po zapnutí. Při opakovaném E7 desku nepoužívejte."],["Co bude ověřovat servis","Podle provedení se posuzuje chlazení a jeho řízení, případně příslušná elektronika staršího modelu. Jestliže je cítit spálenina nebo vybavuje jistič, zařízení bezpečně odstavte a nezkoušejte další spuštění."]]],["indukce-electrolux-f2-f3.html","Indukční deska Electrolux F2 a F3: funkce SenseBoil nefunguje","Rozdíl mezi F2 a F3 při automatickém ohřevu vody SenseBoil, kontrola obsahu hrnce a postup při opakovaném hlášení.","https://support.electrolux.cz/support-articles/article/indukcni-varna-deska-zobrazuje-chybovy-kod-f2","Na modelech Electrolux s funkcí SenseBoil F2 upozorňuje na nevhodný obsah nádoby, zatímco F3 obvykle souvisí s množstvím vody nebo typem vařených potravin. Nemusí jít o závadu varné desky.","indukce-nerozpozna-nadobi.html","indukcnich-desek",[["F2: prázdný hrnec nebo jiná tekutina","SenseBoil je funkce pro ohřev vody, ne pro rozpálení oleje. Zastavte ohřev a nechte nádobu bezpečně vychladnout. Do rozpálené nádoby nikdy nedolévejte vodu. Před novým použitím zkontrolujte suchý povrch desky a podmínky funkce v návodu."],["F3: množství vody a obsah hrnce","Při použití funkce na modelech popsaných výrobcem má být v nádobě přiměřené množství studené vody, přibližně 1 až 5 litrů podle velikosti hrnce. Funkce je určena pro vodu a brambory; jiné potraviny ohřívejte v režimu podle návodu. Nepřeplňujte nádobu."],["Kdy už zavolat technikovi","Pokud běžná varná zóna funguje, ale SenseBoil hlásí F2 či F3 i při správném použití, připravte PNC, fotografii kódu a popis nádoby a režimu. Při zápachu, poškozeném skle či jiném bezpečnostním problému spotřebič nepoužívejte. Nezaměňujte F2 s blikajícím samostatným F."]]],["indukce-electrolux-e2.html","Varná deska Electrolux E2: význam podle typu spotřebiče","E2 může u indukce souviset s LED osvětlením, u teppan yaki s měřením teploty. Ověřte přesný typ a model.","https://support.electrolux.cz/support-articles/article/varna-deska-zobrazuje-chybove-hlaseni-e2","Electrolux u E2 rozlišuje závadu LED osvětlení některých indukčních desek a problém teplotního snímače u spotřebičů teppan yaki. Význam tedy nelze přenášet mezi různými konstrukcemi.","indukcnich-desek-hlasi-chybu.html","indukcnich-desek",[["Co máte skutečně za spotřebič?","Indukční zóna s nádobou není totéž co samostatná grilovací plocha teppan yaki. Zapište typ výrobku a úplný kód; PNC najdete v dokladech nebo na přístupném štítku. Vestavěný spotřebič kvůli štítku sami nevyjímejte."],["Kód se objeví při zapnutí nebo během ohřevu","Poznamenejte si, zda je zobrazení čitelné, zda je chyba na jedné zóně či celé desce a kdy se poprvé objevila. Při trvající chybě spotřebič odstavte. Případný restart provádějte pouze podle návodu, pokud je odpojení bezpečné a nejsou známky elektrické závady."],["Proč neměnit díl naslepo","E2 není univerzální označení snímače teploty. Technik potřebuje znát konkrétní provedení a ověřit příslušnou část zařízení. Dostupnost servisu pro teppan yaki potvrzujeme individuálně podle modelu; rozsah služby nelze určit jen z kódu."]]]];
 const e=escapeHtml;
 for(const [file,title,description,source,intro,related,category,sections] of entries){
  const canonical=url.origin+'/'+file;
  if(locs.includes(canonical))continue;
  const price='cena-opravy-'+category+'.html', service='servis-'+category+'-praha.html';
  for(const target of [related,price,service,'podminky-servisu.html','chybove-kody-spotrebicu.html'])if(!locs.includes(url.origin+'/'+target))throw Error('Missing guide relation '+target);
  const schema={'@context':'https://schema.org','@graph':[{'@type':'TechArticle','@id':canonical+'#article',headline:title,description,inLanguage:'cs',datePublished:'2026-12-25',dateModified:'2026-12-25',mainEntityOfPage:canonical,publisher:{'@type':'Organization','@id':url.origin+'/#organization',name:'Elektro Specialist s.r.o.',url:url.origin+'/'},citation:file==='indukce-electrolux-f2-f3.html'?[source,'https://support.electrolux.cz/support-articles/article/indukcni-varna-deska-zobrazuje-chybovy-kod-f3']:source},{'@type':'BreadcrumbList',itemListElement:[['Elektro Specialist','/'],['Chybové kódy','/chybove-kody-spotrebicu.html'],[title,'/'+file]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:url.origin+path}))}]};
  const html='<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>'+e(title)+' | Elektro Specialist</title><meta name="description" content="'+e(description)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:type" content="article"><meta property="og:title" content="'+e(title)+'"><meta property="og:description" content="'+e(description)+'"><meta property="og:url" content="'+canonical+'"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head><body><header class="top"><div class="wrap"><a href="/">Elektro Specialist</a> · <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a> · <a href="tel:+420770644383">770 644 383</a></div></header><main><article><section><div class="wrap"><nav aria-label="Drobečková navigace"><a href="/">Úvod</a> / <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a></nav><h1>'+e(title)+'</h1><p>'+e(intro)+'</p><p>25. 12. 2026 · Elektro Specialist s.r.o.</p>'+sections.map(([h,p])=>'<h2>'+e(h)+'</h2><p>'+e(p)+'</p>').join('')+'<h2>Objednání a cena opravy</h2><p>V Praze a Středočeském kraji je výjezd zdarma, diagnostika zdarma při odsouhlasené a provedené opravě. Při odmítnutí může být diagnostika zpoplatněna podle podmínek sjednaných před objednáním. Cenu práce a dílů potvrdíme před opravou. <a href="/'+price+'">Jak se stanovuje cena opravy</a> · <a href="/podminky-servisu.html">Podmínky servisu</a>.</p><p><a href="/#callback">Poptat opravu</a> · <a href="tel:+420770644383">+420 770 644 383</a>. Jsme nezávislý servis.</p><h2>Zdroje a další informace</h2><ul><li><a href="'+e(source)+'">Oficiální podpora Electrolux</a></li>'+ (file==='indukce-electrolux-f2-f3.html'?'<li><a href="https://support.electrolux.cz/support-articles/article/indukcni-varna-deska-zobrazuje-chybovy-kod-f3">Electrolux: hlášení F3</a></li>':'')+'<li><a href="/'+related+'">Související příznaky</a></li><li><a href="/'+service+'">Servis v Praze</a></li></ul></div></section></article></main></body></html>';
  await writeFile(resolve(dest,file),html);locs.push(canonical);december25EditorialPages.add(file);
 }
 for(const target of ['chybove-kody-spotrebicu.html',...new Set(entries.map(g=>g[5]))]){
  const list=entries.filter(g=>target==='chybove-kody-spotrebicu.html'||g[5]===target);
  if(!locs.includes(url.origin+'/'+target))continue;
  const file=resolve(dest,target),old=await readFile(file,'utf8');
  if(old.includes('id="electrolux-dalsi-hlaseni-prosince"')||old.split('</main>').length!==2)continue;
  const addition='<section class="soft" id="electrolux-dalsi-hlaseni-prosince"><div class="wrap"><h2>Electrolux: ventilátor, osvětlení a SenseBoil</h2><p>E7 se liší podle generace desky, E2 podle konstrukce a F2/F3 se týkají funkce SenseBoil. Při hledání návodu je důležitý model a PNC.</p><ul>'+list.map(g=>'<li><a href="/'+g[0]+'">'+e(g[1])+'</a></li>').join('')+'</ul></div></section>';
  let updated=old.replace('</main>',addition+'</main>');
  if(target==='chybove-kody-spotrebicu.html'){
   updated=updated.replace(/Chybové kódy praček, myček a sušiček/g,'Chybové kódy praček, myček, sušiček, trub a indukce').replace(/(<meta\s+name=["']description["']\s+content=["'])[^"']*(["'])/i,'$1Chybové kódy domácích spotřebičů Bosch, Electrolux a dalších značek. Příznaky, bezpečné kontroly a servis podle modelu.$2');
  }
  await writeFile(file,updated);december25EditorialPages.add(target);
 }
}


if(production&&url.origin==='https://elektrospecialist.cz'){
 const p=resolve(dest,'indukce-electrolux-e8.html'),old=await readFile(p,'utf8');
 const comparison='<section class="soft" id="napajeci-kody-electrolux"><div class="wrap"><h2>E3, E5, E6 a E8: jak se liší hlášení napájení</h2><p>Pokud deska hlásí chybu po montáži, nechte kvalifikovaného elektrikáře ověřit připojení podle schématu konkrétního výrobku. Žádné vodiče sami nepřepojujte. Uvedené významy se vztahují pouze na modely popsané v podpoře výrobce.</p><ul><li><a href="https://support.electrolux.cz/support-articles/article/varna-deska-zobrazuje-chybove-hlaseni-e3e311e312e313">E3/E311/E312/E313</a>: nesprávné napájecí napětí podle návodu modelu.</li><li><a href="https://support.electrolux.cz/support-articles/article/varna-deska-zobrazuje-chybove-hlaseni-e5">E5</a>: problém fáze nebo napětí.</li><li><a href="https://support.electrolux.cz/support-articles/article/varna-deska-zobrazuje-chybove-hlaseni-e6e641">E6/E641</a> u elektrické desky: připojení pouze k jedné fázi u popsaných modelů; neplatí pro plynovou desku.</li><li>E8/E822: napájení nebo komunikace elektroniky.</li></ul><p>Při opakované chybě, zápachu nebo vybavování jističe desku odstavte až do odborné kontroly. <a href="/indukce-electrolux-e7.html">E7 a chlazení elektroniky</a> není totéž co chyba připojení.</p></div></section>';
 if(!old.includes('id="napajeci-kody-electrolux"')&&old.split('</main>').length===2){await writeFile(p,old.replace('</main>',comparison+'</main>'));december25EditorialPages.add('indukce-electrolux-e8.html');}
}

if(production&&url.origin==='https://elektrospecialist.cz'){
 const entries=[["trouba-electrolux-c1-c4.html","Trouba Electrolux C1–C4: proč nejde spustit pyrolýza","Rozlište čtyři hlášení při spuštění pyrolytického čištění a zjistěte, kdy je nutný servis.","https://support.electrolux.cz/support-articles/article/trouba-zobrazuje-chybove-hlaseni-c1-c2-c3-c4","Pokud trouba Electrolux s pyrolýzou hlásí C1, C2, C3 nebo C4, nejprve ověřte podmínky čištění. U modelů popsaných výrobcem jde o rozdílné překážky spuštění, nikoli nutně o vadnou elektroniku.","trub-hlasi-chybu.html","trub",[["C1 a C2: co zůstalo uvnitř trouby","C1 souvisí s teleskopickými výsuvy. Po vychladnutí vyjměte výsuvy a příslušenství podle návodu konkrétního modelu. C2 upozorňuje na připojenou pečicí sondu. Vychladlou odnímatelnou sondu odpojte běžným způsobem, nezasahujte do konektoru. Ne všechny trouby mají stejné příslušenství."],["C3 a C4: dvířka a funkce páry","U C3 ověřte, zda dvířka správně dosedají a zda jim nepřekáží rošt nebo nečistota. U C4 vypněte funkci Plus páry, pokud ji váš model má. Pokud dvířka nedosedají, netlačte na ně a pyrolýzu nespouštějte. Nikdy neobcházejte zámek dvířek."],["Kdy objednat servis","Pokud kód nezmizí ani po splnění podmínek podle návodu, vyfoťte displej, připravte PNC a popište, zda se dvířka zavřou při běžném pečení. Při zápachu elektroinstalace, poškození skla nebo opakovaném vybavování jističe troubu odstavte. Pyrolýzu neopakujte jen kvůli zkoušce. Technik potřebuje rozlišit mechanickou překážku od závady zámku, jeho snímání nebo řízení."]]],["trouba-electrolux-safe.html","Trouba Electrolux hlásí SAFE nebo LOC: jak poznat zámek","Co znamená SAFE nebo LOC, jak vyhledat správný postup odemknutí a kdy je problém v zámku dvířek.","https://support.electrolux.cz/support-articles/article/trouba-zobrazuje-indikaci-safe-nebo-symbol-zamku","SAFE nebo symbol visacího zámku na troubě Electrolux většinou značí aktivní pojistku proti spuštění. U některých modelů se LOC objeví při blokování ovládání za provozu. Samotné hlášení proto není důvod k výměně zámku.","trouba-nejde-zapnout.html","trub",[["Správná kombinace závisí na ovládacím panelu","U některých modelů se používá dvojice tlačítek, u jiných položka v základním nastavení. Například výrobce uvádí odlišné panely modelů EOF6P70X a EOF4P74X. Podle PNC vyhledejte návod a kapitolu Další funkce; nezkoušejte náhodné kombinace na horké troubě."],["Zamčená dvířka po pyrolýze","Zámek dvířek při automatickém čištění chrání před otevřením horké trouby. Vyčkejte na ukončení programu a vychladnutí podle návodu. Nepáčte dvířka a nesnažte se odblokovat mechanismus nástrojem."],["Co sdělit technikovi, když pojistka nejde vypnout","Rozlište, zda ovládání nereaguje, zda se zámek vrací i po správném postupu podle návodu, nebo zda po vychladnutí nelze otevřít dvířka. Vyfoťte panel a opište PNC z dostupných dokladů. Při poškození nebo podezření na elektrickou závadu zařízení nepoužívejte. Technik podle modelu prověří ovládání, stav zámku a jeho zpětnou vazbu."]]],["trouba-electrolux-f-kody.html","Trouba Electrolux: F81, F239, F908 a další kódy F","Co lze zjistit z kódu F81, F239, F908 či F113, jak se liší od F111 a kdy troubu odstavit.","https://support.electrolux.cz/support-articles/article/trouba-zobrazuje-chybovy-kod-f-a-cislo","U vestavné trouby Electrolux není samotné písmeno F diagnózou. Výrobce u F81 popisuje problém s vlhkostí, u F239 doporučuje postup podle návodu po bezpečném odpojení. Pro F908 a F113 obecná podpora neurčuje konkrétní vadnou součástku. Rozhoduje celý kód a PNC.","trub-hlasi-chybu.html","trub",[["F81: vlhkost není automaticky vadné topné těleso","Pokud se hlášení objevilo po čištění nebo při parním programu, sdělte tuto okolnost servisu. Výrobce doporučuje odbornou kontrolu. Troubu nezkoušejte vysoušet dalším pečením, neodstraňujte kryty a nezasahujte do elektrických částí."],["F239, F908 a F113: co znamená opakování hlášení","U F239 výrobce doporučuje bezpečné odpojení na několik minut a opětovné nastavení času podle návodu. U obecného hlášení F doporučuje vypnutí a odbornou pomoc, pokud se problém nevyřeší. Odpojení provádějte pouze bezpečným běžně dostupným způsobem. Jestliže je cítit spálenina, došlo k úniku vody do elektrických částí nebo vypadává jistič, další zapnutí nezkoušejte."],["F111 není totéž co F113","Kód F111 může u trouby s pečicí sondou souviset právě se sondou; nelze tento význam přenést na F113 nebo F908. Zapište celý kód, režim, kdy nastal, a PNC. Pokud chyba trvá, troubu do kontroly nepoužívejte. Technik potřebuje údaje k vyhledání dokumentace a ověření závady před objednáním dílu."]]]];
 const e=escapeHtml;
 for(const [file,title,description,source,intro,related,category,sections] of entries){
  const canonical=url.origin+'/'+file;
  if(locs.includes(canonical))continue;
  const price='cena-opravy-'+category+'.html', service='servis-'+category+'-praha.html';
  for(const target of [related,price,service,'podminky-servisu.html','chybove-kody-spotrebicu.html'])if(!locs.includes(url.origin+'/'+target))throw Error('Missing guide relation '+target);
  const schema={'@context':'https://schema.org','@graph':[{'@type':'TechArticle','@id':canonical+'#article',headline:title,description,inLanguage:'cs',datePublished:'2026-12-25',dateModified:'2026-12-25',mainEntityOfPage:canonical,publisher:{'@type':'Organization','@id':url.origin+'/#organization',name:'Elektro Specialist s.r.o.',url:url.origin+'/'},citation:file==='trouba-electrolux-f-kody.html'?[source,'https://support.electrolux.cz/support-articles/article/trouba-zobrazuje-kod-chyby-f81','https://support.electrolux.cz/support-articles/article/trouba-zobrazuje-chybove-hlaseni-f239']:source},{'@type':'BreadcrumbList',itemListElement:[['Elektro Specialist','/'],['Chybové kódy','/chybove-kody-spotrebicu.html'],[title,'/'+file]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:url.origin+path}))}]};
  const html='<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>'+e(title)+' | Elektro Specialist</title><meta name="description" content="'+e(description)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:type" content="article"><meta property="og:title" content="'+e(title)+'"><meta property="og:description" content="'+e(description)+'"><meta property="og:url" content="'+canonical+'"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head><body><header class="top"><div class="wrap"><a href="/">Elektro Specialist</a> · <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a> · <a href="tel:+420770644383">770 644 383</a></div></header><main><article><section><div class="wrap"><nav aria-label="Drobečková navigace"><a href="/">Úvod</a> / <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a></nav><h1>'+e(title)+'</h1><p>'+e(intro)+'</p><p>25. 12. 2026 · Elektro Specialist s.r.o.</p>'+sections.map(([h,p])=>'<h2>'+e(h)+'</h2><p>'+e(p)+'</p>').join('')+'<h2>Objednání a cena opravy</h2><p>V Praze a Středočeském kraji je výjezd zdarma, diagnostika zdarma při odsouhlasené a provedené opravě. Při odmítnutí může být diagnostika zpoplatněna podle podmínek sjednaných před objednáním. Cenu práce a dílů potvrdíme před opravou. <a href="/'+price+'">Jak se stanovuje cena opravy</a> · <a href="/podminky-servisu.html">Podmínky servisu</a>.</p><p><a href="/#callback">Poptat opravu</a> · <a href="tel:+420770644383">+420 770 644 383</a>. Jsme nezávislý servis.</p><h2>Zdroje a další informace</h2><ul><li><a href="'+e(source)+'">Oficiální podpora Electrolux</a></li>'+ (file==='trouba-electrolux-f-kody.html'?'<li><a href="https://support.electrolux.cz/support-articles/article/trouba-zobrazuje-kod-chyby-f81">Electrolux: F81</a></li><li><a href="https://support.electrolux.cz/support-articles/article/trouba-zobrazuje-chybove-hlaseni-f239">Electrolux: F239</a></li><li><a href="/trouba-electrolux-f11.html">F11/F111/F129 a pečicí sonda</a></li>':'')+'<li><a href="/'+related+'">Související příznaky</a></li><li><a href="/'+service+'">Servis v Praze</a></li></ul></div></section></article></main></body></html>';
  await writeFile(resolve(dest,file),html);locs.push(canonical);december25EditorialPages.add(file);
 }
 for(const target of ['chybove-kody-spotrebicu.html','trub-hlasi-chybu.html','poradna-trub.html','servis-trub-aeg-electrolux.html']){
  const list=entries;
  if(!locs.includes(url.origin+'/'+target))continue;
  const file=resolve(dest,target),old=await readFile(file,'utf8');
  if(old.includes('id="electrolux-trouby-hlaseni-prosince"')||old.split('</main>').length!==2)continue;
  const addition='<section class="soft" id="electrolux-trouby-hlaseni-prosince"><div class="wrap"><h2>Electrolux: hlášení pečicích trub</h2><p>Hlášení při pyrolýze a dětská pojistka nemusejí znamenat závadu. U opakovaných kódů F záleží na celém kódu a PNC.</p><ul>'+list.map(g=>'<li><a href="/'+g[0]+'">'+e(g[1])+'</a></li>').join('')+'</ul></div></section>';
  let updated=old.replace('</main>',addition+'</main>');
  if(target==='chybove-kody-spotrebicu.html'){
   updated=updated.replace(/Chybové kódy praček, myček a sušiček/g,'Chybové kódy praček, myček, sušiček, trub a indukce').replace(/(<meta\s+name=["']description["']\s+content=["'])[^"']*(["'])/i,'$1Chybové kódy domácích spotřebičů Bosch, Electrolux a dalších značek. Příznaky, bezpečné kontroly a servis podle modelu.$2');
  }
  await writeFile(file,updated);december25EditorialPages.add(target);
 }
}

if(production&&url.origin==='https://elektrospecialist.cz'){
 const entries=[["trouba-bosch-e011.html","Trouba Bosch E011: nereaguje ovládací panel","Chyba E011 u Bosch HEA63B0.03: co zkontrolovat na tlačítkách, kdy troubu vypnout a kdy zavolat servis.","https://media3.bosch-home.com/Documents/9001255063_A.pdf#page=17","U vestavného sporáku Bosch řady HEA63B0.03 znamená E011 podle návodu potíž s příliš dlouho stisknutým nebo zakrytým tlačítkem. Nejde automaticky o poruchu topného tělesa. U jiných modelů Bosch si význam ověřte podle celého E-Nr.","trub-hlasi-chybu.html","trub",[["Co se stalo před zobrazením kódu?","Jestliže se hlášení objevilo při utírání panelu nebo při nastavování hodin, začněte ovládáním. U vypnuté a vychladlé trouby odstraňte předměty z panelu. Povrch očistěte způsobem povoleným návodem a osušte. Nestříkejte čistič přímo do spár."],["Jak poznat, že nejde jen o zakryté tlačítko","Pokud je panel nepoškozený, vyzkoušejte běžné stisknutí jednotlivých tlačítek podle návodu. Nepáčte je a nepoužívejte sílu. Zapište, které tlačítko nereaguje, zda se kód vrací bez dotyku a zda lze nastavit hodiny. Opakovaná chyba může vyžadovat kontrolu ovládacího panelu; teprve diagnostika rozhodne, zda je nutný díl."],["Kdy troubu dál nepoužívat","Při samovolném spouštění, zápachu spáleniny, poškození panelu nebo vybavování jističe spotřebič bezpečně odstavte. Při objednání servisu připravte E-Nr a FD z typového štítku nebo dokladů. Nepokoušejte se rozebrat panel ani manipulovat s pevnou elektroinstalací."]]],["trouba-bosch-e115.html","Trouba Bosch E115: přehřátí a zamčená dvířka","Co znamená E115 u Bosch HEA63B0.03, proč dvířka zůstávají zamčená a kdy je nutná kontrola teploty.","https://media3.bosch-home.com/Documents/9001255063_A.pdf#page=17","U vestavného sporáku Bosch HEA63B0.03 je E115 hlášením nadměrné teploty v pečicím prostoru. Řízení zastaví ohřev a uzamkne dvířka. U jiných modelů se řiďte návodem podle E-Nr; samotný kód neurčuje vadnou součástku.","trub-hlasi-chybu.html","trub",[["Zámek neotvírejte násilím","Ukončete ohřev běžným ovladačem a nechte troubu zcela vychladnout. Dvířka nepáčte, neochlazujte vodou a nezakrývejte větrací otvory. Návod uvedené řady popisuje po vychladnutí potvrzení tlačítkem hodin a nové nastavení času. Pokud je spotřebič poškozený nebo se stále zahřívá, další spuštění nezkoušejte."],["Proč záleží na režimu pečení","Pro technika má význam, zda kód vznikl během běžného ohřevu, po samočištění, nebo až při chladnutí. Zapište nastavenou teplotu a čas, kdy se objevilo hlášení. Pokud se dvířka po úplném vychladnutí neuvolní nebo se E115 vrátí, troubu do kontroly nepoužívejte."],["Co se ověřuje před opravou","Servis podle modelu prověří snímání teploty, vypínání ohřevu, chlazení a funkci zámku. Nelze předem slíbit, že postačí výměna čidla. Při kouři neotvírejte dvířka, bezpečně vypněte napájení, pokud je to možné bez ohrožení, a při požáru volejte 112."]]],["trouba-bosch-e0532.html","Trouba Bosch E0532 (E05-32): co znamená hlášení","Co dělat při hlášení E0532 u trouby Bosch HBA534E.0A, jak rozlišit jednorázovou chybu od opakované závady a co sdělit servisu.","https://media3.bosch-home.com/Documents/9001594870_B.pdf#page=19","U trouby Bosch HBA534E.0A uvádí výrobce E0532 jako příklad poruchového hlášení elektroniky. Kód sám o sobě neprokazuje vadnou řídicí desku ani zámek dvířek. U jiných modelů se postup může lišit; nejprve ověřte celé označení E-Nr.","trub-hlasi-chybu.html","trub",[["Co udělat při prvním hlášení","Pokud je trouba nepoškozená, nezapáchá a nehřeje nekontrolovaně, ukončete pečení a postupujte podle návodu. U řady HBA534E.0A výrobce popisuje potvrzení hlášení tlačítkem hodin a případné nové nastavení času. Pokud se hlášení vrátí, nepokračujte v opakovaném resetování."],["E0532 není totéž co E011 nebo E115","U jiných řad se kódy mohou podobat, ale mají vlastní význam. Například E011 u HEA63B0.03 souvisí s ovládáním a E115 s nadměrnou teplotou. Nepřenášejte postup z jiného modelu. Jestliže se hlášení objeví po zavření dvířek, při předehřevu nebo po výpadku proudu, poznamenejte si tuto souvislost."],["Co připravit k diagnostice","Vyfoťte celý displej, opište E-Nr včetně čísla za lomítkem a uveďte, zda se chyba objevuje i u studené trouby. Technik podle modelu ověří napájení, ovládání a související elektroniku, nikoli naslepo vymění díl. Při kouři, zápachu spáleniny, poškození nebo opakovaném vybavení jističe spotřebič bezpečně odstavte a znovu jej nezapínejte."]]]];
 const e=escapeHtml;
 for(const [file,title,description,source,intro,related,category,sections] of entries){
  const canonical=url.origin+'/'+file;
  if(locs.includes(canonical))continue;
  const price='cena-opravy-'+category+'.html', service='servis-'+category+'-praha.html';
  for(const target of [related,price,service,'podminky-servisu.html','chybove-kody-spotrebicu.html'])if(!locs.includes(url.origin+'/'+target))throw Error('Missing guide relation '+target);
  const schema={'@context':'https://schema.org','@graph':[{'@type':'TechArticle','@id':canonical+'#article',headline:title,description,inLanguage:'cs',datePublished:'2026-12-25',dateModified:'2026-12-25',mainEntityOfPage:canonical,publisher:{'@type':'Organization','@id':url.origin+'/#organization',name:'Elektro Specialist s.r.o.',url:url.origin+'/'},citation:source},{'@type':'BreadcrumbList',itemListElement:[['Elektro Specialist','/'],['Chybové kódy','/chybove-kody-spotrebicu.html'],[title,'/'+file]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:url.origin+path}))}]};
  const html='<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="index,follow,max-image-preview:large"><title>'+e(title)+' | Elektro Specialist</title><meta name="description" content="'+e(description)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:type" content="article"><meta property="og:title" content="'+e(title)+'"><meta property="og:description" content="'+e(description)+'"><meta property="og:url" content="'+canonical+'"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head><body><header class="top"><div class="wrap"><a href="/">Elektro Specialist</a> · <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a> · <a href="tel:+420770644383">770 644 383</a></div></header><main><article><section><div class="wrap"><nav aria-label="Drobečková navigace"><a href="/">Úvod</a> / <a href="/chybove-kody-spotrebicu.html">Chybové kódy</a></nav><h1>'+e(title)+'</h1><p>'+e(intro)+'</p><p>25. 12. 2026 · Elektro Specialist s.r.o.</p>'+sections.map(([h,p])=>'<h2>'+e(h)+'</h2><p>'+e(p)+'</p>').join('')+'<h2>Objednání a cena opravy</h2><p>V Praze a Středočeském kraji je výjezd zdarma, diagnostika zdarma při odsouhlasené a provedené opravě. Při odmítnutí může být diagnostika zpoplatněna podle podmínek sjednaných před objednáním. Cenu práce a dílů potvrdíme před opravou. <a href="/'+price+'">Jak se stanovuje cena opravy</a> · <a href="/podminky-servisu.html">Podmínky servisu</a>.</p><p><a href="/#callback">Poptat opravu</a> · <a href="tel:+420770644383">+420 770 644 383</a>. Jsme nezávislý servis.</p><h2>Zdroje a další informace</h2><ul><li><a href="'+e(source)+'">'+(file==='trouba-bosch-e0532.html'?'Návod Bosch HBA534E.0A, str. 19':'Návod Bosch HEA63B0.03, str. 17')+'</a></li>'+'<li><a href="/'+related+'">Související příznaky</a></li><li><a href="/'+service+'">Servis v Praze</a></li></ul></div></section></article></main></body></html>';
  await writeFile(resolve(dest,file),html);locs.push(canonical);december25EditorialPages.add(file);
 }
 for(const target of ['chybove-kody-spotrebicu.html','trub-hlasi-chybu.html','poradna-trub.html','servis-trub-praha.html']){
  const list=entries;
  if(!locs.includes(url.origin+'/'+target))continue;
  const file=resolve(dest,target),old=await readFile(file,'utf8');
  if(old.includes('id="bosch-trouby-hlaseni-prosince"')||old.split('</main>').length!==2)continue;
  const addition='<section class="soft" id="bosch-trouby-hlaseni-prosince"><div class="wrap"><h2>Bosch: E011, E115 a E0532 u pečicí trouby</h2><p>U HEA63B0.03 se E011 týká ovládání a E115 nadměrné teploty; u HBA534E.0A je E0532 příkladem hlášení elektroniky. Ověřte vždy E-Nr; při opakované závadě troubu odstavte.</p><ul>'+list.map(g=>'<li><a href="/'+g[0]+'">'+e(g[1])+'</a></li>').join('')+'</ul></div></section>';
  let updated=old.replace('</main>',addition+'</main>');
  if(target==='chybove-kody-spotrebicu.html'){
   updated=updated.replace(/Chybové kódy praček, myček a sušiček/g,'Chybové kódy praček, myček, sušiček, trub a indukce').replace(/(<meta\s+name=["']description["']\s+content=["'])[^"']*(["'])/i,'$1Chybové kódy domácích spotřebičů Bosch, Electrolux a dalších značek. Příznaky, bezpečné kontroly a servis podle modelu.$2');
  }
  await writeFile(file,updated);december25EditorialPages.add(target);
 }
}


// Final editorial correction for verified production pages; keep forms and service terms unchanged.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const terms='podminky-servisu.html';
 if(locs.includes(url.origin+'/'+terms)){
  const file=resolve(dest,terms),old=await readFile(file,'utf8');
  const visit='Technik obvykle přijede v den objednání nebo následující den. Přesný termín výjezdu potvrdíme podle adresy a dostupnosti technika.';
  const updated=old.replace(visit+' '+visit,visit).replace('Ceny pro spotřebitele zahrnují příslušné daně a povinné poplatky. Výjezd technika je zdarma. Diagnostika','Ceny pro spotřebitele zahrnují příslušné daně a povinné poplatky. Diagnostika');
  if(updated!==old){await writeFile(file,updated);december25EditorialPages.add(terms);}
 }
 const price='cena-opravy-trub.html';
 if(locs.includes(url.origin+'/'+price)){
  const file=resolve(dest,price),old=await readFile(file,'utf8');
  const anchor='<h2>Co ovlivňuje cenu</h2>';
  if(old.includes(anchor)&&!old.includes('id="prehled-cen-trouby"')){
   const table='<section id="prehled-cen-trouby"><h2>Přehled cen a podmínek opravy trouby</h2><table style="width:100%;border-collapse:collapse"><caption>Výjezd, diagnostika a další náklady</caption><thead><tr><th scope="col">Položka</th><th scope="col">Cena nebo podmínka</th></tr></thead><tbody><tr><th scope="row">Výjezd technika</th><td>0 Kč</td></tr><tr><th scope="row">Diagnostika při provedené opravě</th><td>0 Kč po odsouhlasení a provedení opravy</td></tr><tr><th scope="row">Diagnostika při odmítnutí opravy</th><td>Případný poplatek sdělíme před objednáním</td></tr><tr><th scope="row">Práce a náhradní díly</th><td>Cenu potvrdíme před opravou podle modelu a zjištěné závady</td></tr></tbody></table><p>Spotřebitelské ceny zahrnují příslušné daně a povinné poplatky. Podrobnosti: <a href="/podminky-servisu.html">podmínky servisu a ceny</a>.</p></section>';
   await writeFile(file,old.replace(anchor,table+anchor));december25EditorialPages.add(price);
  }
 }
 const codes=[['trouba-bosch-e011.html','Bosch E011: ovládací panel'],['trouba-bosch-e115.html','Bosch E115: přehřátí a zámek dvířek'],['trouba-bosch-e0532.html','Bosch E0532: hlášení elektroniky']];
 for(const [name] of codes){
  if(!codes.every(([f])=>locs.includes(url.origin+'/'+f)))break;
  const file=resolve(dest,name),old=await readFile(file,'utf8');
  if(!old.includes('</article>')||old.includes('id="bosch-kody-trouby-srovnani"'))continue;
  const section='<section id="bosch-kody-trouby-srovnani"><div class="wrap"><h2>Podobná hlášení u jiných trub Bosch</h2><p>Tyto kódy jsou popsány pro odlišné modelové řady. Význam vždy ověřte podle celého E-Nr; stejný postup nemusí platit pro všechny trouby.</p><ul>'+codes.filter(([f])=>f!==name).map(([f,label])=>'<li><a href="/'+f+'">'+escapeHtml(label)+'</a></li>').join('')+'</ul></div></section>';
  await writeFile(file,old.replace('</article>',section+'</article>'));december25EditorialPages.add(name);
 }
}


/* Align dedicated price guides with the already-published service price catalogue. */
if(production&&url.origin==='https://elektrospecialist.cz'){
 const pricingGuides=[
  ['mycek','myčky nádobí','Pokud myčka nevypouští, může být příčina v odtoku, nikoli v oběhovém čerpadle. U úniku vody záleží na místě netěsnosti. U myček Bosch a Siemens hlásí E15 nebo F15 aktivovanou ochranu proti vodě. Spotřebič vypněte, uzavřete bezpečně přístupný přívod vody a myčku znovu nespouštějte. Nenaklánějte ji kvůli vypuštění vody ze spodní části. Kód neprokazuje závadu čerpadla ani těsnění. U jiné značky ověřte kód podle návodu. Částky v tabulce jsou výchozí ceny servisních úkonů, nikoli konečná cena konkrétní zakázky.'],
  ['susicek','sušičky prádla','U sušičky s tepelným čerpadlem se dlouhé sušení posuzuje jinak než u modelu s elektrickým ohřívačem. Pro odhad nám řekněte, zda se buben otáčí, prádlo se zahřívá a kondenzát odtéká. Náklady na zásah do chladivového okruhu je nutné posoudit samostatně.'],
  ['trub','elektrické trouby','Jestliže nefunguje pouze jeden režim pečení, popište který. Cena opravy topného tělesa neplatí automaticky pro každý případ bez ohřevu. U přehřívání nebo vybavování jističe troubu nepoužívejte.'],
  ['indukcnich-desek','indukční desky','Když nehřeje jedna zóna, příčinou nemusí být cívka. Pokud se deska vypíná nebo současně nefunguje několik zón, může být nutné posoudit napájení či elektroniku. Při prasklém skle, jiskření nebo vybavování jističe desku nepoužívejte.']
 ];
 for(const [key,label,explanation] of pricingGuides){
  const name='cena-opravy-'+key+'.html', service='servis-'+key+'-praha.html';
  if(!locs.includes(url.origin+'/'+name)||!locs.includes(url.origin+'/'+service))continue;
  const path=resolve(dest,name), old=await readFile(path,'utf8'), anchor='<h2>Co ovlivňuje cenu</h2>';
  if(old.split(anchor).length!==2||old.includes('id="cenik-podle-zavady-25-prosince"'))continue;
  const items=servicePriceGroups[key][1];
  const rows=items.map(([action,price,symptom])=>'<tr><th scope="row" style="text-align:left;padding:8px">'+escapeHtml(action)+'</th><td style="padding:8px">'+escapeHtml(symptom)+'</td><td style="white-space:nowrap;padding:8px">'+price.toLocaleString('cs-CZ')+' Kč</td></tr>').join('');
  const conditions=key==='trub'?'':'<p>Výjezd: 0 Kč. Diagnostika při schválené a provedené opravě: 0 Kč. Případný poplatek při odmítnutí opravy sdělíme před objednáním.</p>';
  const addition='<section id="cenik-podle-zavady-25-prosince"><h2>Orientační ceny opravy '+escapeHtml(label)+'</h2>'+conditions+'<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><caption>Výchozí ceny podle zveřejněného servisního ceníku</caption><thead><tr><th scope="col">Servisní úkon</th><th scope="col">Možný příznak</th><th scope="col">Cena od</th></tr></thead><tbody>'+rows+'</tbody></table></div><p>'+escapeHtml(explanation)+'</p><p>Přesnou cenu včetně potřebných dílů, práce a příslušných daní potvrdíme před opravou. <a href="/'+service+'#servisni-cenik-2026">Ceník a informace o servisu</a> · <a href="/podminky-servisu.html">Podmínky diagnostiky a opravy</a>.</p></section>';
  const updated=old.replace(anchor,addition+anchor);
  await writeFile(path,updated);december25EditorialPages.add(name);
 }
}


/* Answer the price question before generic service conditions, using the existing catalogue. */
if(production&&url.origin==='https://elektrospecialist.cz'){
 const answers=[
 ['cena-opravy-pracky.html','Výměna zámku dvířek nebo hnacího řemenu pračky začíná podle ceníku na 1 090 Kč, odpadní čerpadlo na 1 140 Kč.','Cena opravy pračky v Praze: zámek nebo řemen od 1 090 Kč, čerpadlo od 1 140 Kč. Výjezd zdarma, diagnostika zdarma při provedené opravě.'],
 ['cena-opravy-mycek.html','Čištění filtrů a trysek myčky začíná podle ceníku na 990 Kč, topné těleso na 1 090 Kč a oběhové čerpadlo na 2 790 Kč.','Cena opravy myčky: čištění filtrů od 990 Kč, topné těleso od 1 090 Kč. Výjezd zdarma, diagnostika zdarma při provedené opravě.'],
 ['cena-opravy-susicek.html','Čidlo vlhkosti nebo čerpadlo kondenzátu sušičky začíná podle ceníku na 1 090 Kč, čištění tepelného čerpadla na 1 390 Kč.','Cena opravy sušičky: čidlo vlhkosti nebo čerpadlo kondenzátu od 1 090 Kč. Výjezd zdarma, diagnostika zdarma při provedené opravě.'],
 ['cena-opravy-trub.html','Oprava topného tělesa trouby začíná podle ceníku na 1 070 Kč, ventilátor horkovzduchu na 1 190 Kč a termostat na 1 790 Kč.','Cena opravy trouby: topné těleso od 1 070 Kč, ventilátor od 1 190 Kč. Výjezd zdarma, diagnostika zdarma při provedené opravě.'],
 ['cena-opravy-indukcnich-desek.html','Oprava indukční cívky začíná podle ceníku na 1 890 Kč, silový modul na 2 790 Kč.','Cena opravy indukce: oprava cívky od 1 890 Kč, silový modul od 2 790 Kč. Výjezd zdarma, diagnostika zdarma při provedené opravě.']
 ];
 for(const [name,answer,description] of answers){
  if(!locs.includes(url.origin+'/'+name))continue;
  const file=resolve(dest,name),old=await readFile(file,'utf8');
  const h1=/<h1\b[^>]*>[\s\S]*?<\/h1>/gi;
  if((old.match(h1)||[]).length!==1||old.includes('id="price-answer-dec25"'))continue;
  let updated=old.replace(h1,m=>m+'<p id="price-answer-dec25">'+escapeHtml(answer)+' Jde o výchozí částky za jednotlivé úkony, nikoli pevnou cenu každé opravy. Konečnou cenu práce a dílů potvrdíme po diagnostice před opravou.</p>');
  updated=updated.replace(/(<meta\s+name=["']description["']\s+content=["'])[^"']*(["'])/i,(_,p,q)=>p+escapeHtml(description)+q).replace(/(<meta\s+property=["']og:description["']\s+content=["'])[^"']*(["'])/i,(_,p,q)=>p+escapeHtml(description)+q);
  if(name==='cena-opravy-mycek.html'){
   const sentence='U jiné značky ověřte kód podle návodu.';
   if(updated.includes(sentence)&&!updated.includes('https://www.bosch-home.com/cz/servis/podpora/chyba-mycky-nadobi-e15'))updated=updated.replace(sentence,sentence+' <a href="https://www.bosch-home.com/cz/servis/podpora/chyba-mycky-nadobi-e15">Vysvětlení E15/F15 od výrobce Bosch</a> · <a href="https://www.siemens-home.bsh-group.com/cz/zakaznicky-servis/podpora/reseni-problemu-a-chybove-kody/mycka-nadobi/e15">Vysvětlení E15/F15 od výrobce Siemens</a>.');
  }
  await writeFile(file,updated);december25EditorialPages.add(name);
 }
}


/* Connect existing price guides to verified diagnostics; keep tariff and order flow unchanged. */
if(production&&url.origin==='https://elektrospecialist.cz'){
 const groups=[
 ['cena-opravy-mycek.html','Únik vody nemusí znamenat vadné dveřní těsnění. U ochrany proti úniku vody je nejdříve nutné určit místo netěsnosti.',[
 ['mycka-bosch-e15.html','Bosch a Siemens: chyba E15']]],
 ['cena-opravy-susicek.html','U sušičky může čištění podle návodu odstranit příčinu bez výměny dílu. Hlášení odvodu kondenzátu má jiné možné příčiny než zanesený filtr.',[
 ['susicka-electrolux-e20.html','Electrolux E20/C2 – odvod kondenzátu'],['susicka-bosch-e01.html','Bosch E01/E02 – filtr vláken']]],
 ['cena-opravy-trub.html','Zobrazená chyba může pomoci odlišit potíže s ovládáním od přehřátí; sama o sobě neurčuje cenu opravy.',[
 ['trouba-bosch-e011.html','Bosch E011 – ovládací panel'],['trouba-bosch-e115.html','Bosch E115 – přehřátí a dvířka'],['trouba-bosch-e0532.html','Bosch E0532/E05-32']]],
 ['cena-opravy-indukcnich-desek.html','Přehřátí, chyba napájení a závada elektroniky mohou mít odlišné příčiny. Před poptávkou si poznamenejte celý kód a model desky.',[
 ['indukce-electrolux-e4.html','Electrolux E4 – přehřátí'],['indukce-electrolux-e8.html','Electrolux E8/E822 – napájení nebo komunikace'],['indukce-electrolux-e9.html','Electrolux E9 – ovládací elektronika']]]
 ];
 for(const [name,intro,guides] of groups){
  if(!locs.includes(url.origin+'/'+name))continue;
  const file=resolve(dest,name),old=await readFile(file,'utf8'),anchor='<h2>Co ovlivňuje cenu</h2>';
  if(old.split(anchor).length!==2||old.includes('id="price-diagnosis-links-dec25"'))continue;
  const available=guides.filter(([href])=>locs.includes(url.origin+'/'+href)&&!old.includes('href="/'+href+'"'));
  if(!available.length)continue;
  const section='<section id="price-diagnosis-links-dec25"><h2>Co znamená chybový kód před objednáním opravy?</h2><p>'+escapeHtml(intro)+'</p><ul>'+available.map(([href,label])=>'<li><a href="/'+href+'">'+escapeHtml(label)+'</a></li>').join('')+'</ul></section>';
  await writeFile(file,old.replace(anchor,section+anchor));december25EditorialPages.add(name);
 }
 for(const name of ['cena-opravy-pracky.html','cena-opravy-mycek.html','cena-opravy-susicek.html','cena-opravy-trub.html','cena-opravy-indukcnich-desek.html','podminky-servisu.html']){
  if(!locs.includes(url.origin+'/'+name))continue;
  const file=resolve(dest,name),old=await readFile(file,'utf8');
  let updated=old.replaceAll('Přesný termín výjezdu potvrdíme podle adresy a dostupnosti technika. Při sjednání termínu ověříme adresu a dostupnost servisu v dané oblasti.','Přesný termín výjezdu potvrdíme podle adresy a dostupnosti technika.');
  if(name==='cena-opravy-pracky.html')updated=updated.replace('<a href="https://www.bosch-home.com/cz/servis/podpora/chyby-mycky-nadobi-prehled">Bosch – myčky</a>, ','');
  if(updated!==old){await writeFile(file,updated);december25EditorialPages.add(name);}
 }
}

// Add documented repair examples to price guides, keeping estimates and actual invoices separate.
const december26EvidencePages = new Set();
if(production&&url.origin==='https://elektrospecialist.cz'){
 const entries=[
 ['cena-opravy-trub.html','whirlpool-spodni-ohrev-cena','Kolik stála skutečná výměna spodního topného tělesa?','Při pečení u trouby Whirlpool vybavil jistič a přestal fungovat spodní ohřev. Technik zjistil vadné spodní topné těleso, vyměnil je na místě a za 40 minut byla trouba opět funkční. Zákazník uhradil 2 138 Kč včetně dílu a montáže. Tato částka patří ke konkrétní zakázce, nikoli ke každé opravě trouby. Pokud trouba vyhazuje jistič, do odborné kontroly ji znovu nezapínejte.','https://elektrospecialist.info/pripady/oprava-trouby-whirlpool-spodni-ohrev.html','Fotodokumentace a průběh opravy trouby Whirlpool'],
 ['cena-opravy-pracky.html','aeg-e10-cena-priklad','Vyplatila se oprava více než 18 let staré pračky?','Pračka AEG v Praze 8 hlásila E10 a nedokončila program. Technik zjistil, že při máchání nefungoval jeden ze tří napouštěcích ventilů. Po výměně pračka opět pracovala. Zásah trval 90 minut a stál 1 697 Kč. Tento případ ukazuje, že samotné stáří pračky ještě nerozhoduje o smyslu opravy. Kód E10 však neprokazuje vadný ventil u každého modelu a cena není paušální.','https://elektrospecialist.info/pripady/oprava-pracky-aeg-e10-praha-8.html','Fotodokumentace a průběh opravy AEG E10']
 ];
 for(const [name,id,heading,summary,href,label] of entries){
  if(!locs.includes(url.origin+'/'+name))continue;
  const file=resolve(dest,name),old=await readFile(file,'utf8');
  if(old.includes('id="'+id+'"')||old.split('</main>').length!==2)continue;
  const section='<section class="soft" id="'+id+'"><div class="wrap"><h2>'+escapeHtml(heading)+'</h2><p>'+escapeHtml(summary)+'</p><p><a href="'+escapeHtml(href)+'">'+escapeHtml(label)+'</a></p></div></section>';
  await writeFile(file,old.replace('</main>',section+'</main>'));
  december26EvidencePages.add(name);
 }
}

// A verified repair illustrates what affects labour and spare-part selection, without changing price terms.
const december27EditorialPages = new Set();
if(production&&url.origin==='https://elektrospecialist.cz'){
 const name='cena-opravy-susicek.html',guide='susicka-netoci-bubnem.html';
 if(locs.includes(url.origin+'/'+name)&&locs.includes(url.origin+'/'+guide)){
  const file=resolve(dest,name),old=await readFile(file,'utf8');
  const section='<section id="aeg-remen-priklad-dec27"><h2>Příklad opravy: sušička AEG s neotáčejícím se bubnem</h2><p>V Praze 8 se u sušičky AEG T8DFE68SC (PNC 916098736/01) přestal otáčet buben. Technik zjistil prasklý hnací řemen, vyměnil jej na místě a sušička opět fungovala. Oprava trvala nejvýše 90 minut. Cena této zakázky není zveřejněna; dobu ani cenu nelze přenášet na jiné modely.</p><p>Při objednání uveďte označení modelu a PNC, zda je slyšet motor a jestli se buben zastavil náhle. Správný díl se vybírá podle modelu a potvrzené závady, nikoli pouze podle příznaku. <a href="/susicka-netoci-bubnem.html">Další příčiny neotáčejícího se bubnu</a> · <a href="https://elektrospecialist.info/pripady/oprava-susicky-aeg-remen-praha-8.html">Fotodokumentace skutečné opravy AEG</a>.</p></section>';
  const marker='<h2>Co ovlivňuje cenu</h2>';
  if(!old.includes('id="aeg-remen-priklad-dec27"')&&old.split(marker).length===2){
    await writeFile(file,old.replace(marker,section+marker));
    december27EditorialPages.add(name);
  }
 }
}

// December 28: verified washing-machine repair evidence and existing order navigation.
const december28EditorialPages=new Set();
if(production&&url.origin==='https://elektrospecialist.cz'){
 const entries=[
 ['servis-pracek-praha.html','pracka-rychla-orientace-dec28','Oprava pračky Praha: podle příznaku k objednání technika','<p>Pokud v bubnu zůstává voda, nejdříve řešíme odtok; pokud je buben prázdný, ale prádlo mokré, prověříme i odstřeďování. Při objednání uveďte, ve které fázi program skončil.</p><ul><li><a href="/pracka-nevypousti-vodu.html">Pračka nevypouští vodu</a> – voda zůstává v bubnu.</li><li><a href="/pracka-neodstreduje.html">Pračka neodstřeďuje</a> – prádlo zůstává mokré.</li><li><a href="/pracka-nenapousti-vodu.html">Pračka nenapouští vodu</a> – program nezačne nebo se přeruší.</li></ul><h3>Skutečný zásah: LG OE v Praze 12</h3><p>U LG F4TURBO9 blokovala vypouštěcí čerpadlo mince. Technik ji odstranil, čerpadlo vyčistil a ověřil funkci. Oprava trvala 80 minut a čerpadlo nebylo nutné měnit. <a href="https://elektrospecialist.info/pripady/oprava-pracky-lg-oe-praha-12.html">Průběh a fotografie opravy LG</a>. Stejný kód u jiného stroje nemusí mít stejnou příčinu.</p>'],
 ['pracka-nevypousti-vodu.html','lg-oe-odtok-dec28','Příklad z Prahy 12: odtok LG OE bez výměny čerpadla','<p>U pračky LG F4TURBO9 zůstala voda v bubnu a dvířka nešla otevřít. Technik zjistil minci blokující čerpadlo. Po odstranění mince a vyčištění pračka fungovala; zásah trval 80 minut. <a href="https://elektrospecialist.info/pripady/oprava-pracky-lg-oe-praha-12.html">Skutečný případ a fotodokumentace</a>.</p><p>Při poptávce napište, zda voda zůstává uvnitř, zda čerpadlo vydává zvuk a jaký kód displej ukazuje. Dvířka neotvírejte násilím.</p>'],
 ['pracka-neodstreduje.html','odstredivani-diagnostika-dec28','Mokré prádlo, nebo silný hluk při odstřeďování?','<p>Rozlište, zda pračka vůbec nezrychlí, nebo při vyšších otáčkách silně hučí. U doložené zakázky AEG L6FBG68SC v Praze 3 bylo příčinou hučení vadné ložisko. Technik ho vyměnil a pračku vyzkoušel; cena konkrétního zásahu byla 3 860 Kč. <a href="https://elektrospecialist.info/pripady/vymena-loziska-pracky-aeg-zizkov.html">Fotografie a průběh opravy AEG</a>. Tento případ se týká hluku, nikoli všech závad odstřeďování.</p><p>Pokud po programu zůstává v bubnu voda, přečtěte si také <a href="/pracka-nevypousti-vodu.html">poruchy odtoku</a>. Při silném hluku nebo rázech spotřebič nepoužívejte.</p>']
 ];
 for(const [name,id,heading,body] of entries){
  if(!locs.includes(url.origin+'/'+name))continue;
  const file=resolve(dest,name),old=await readFile(file,'utf8');
  if(old.includes('id="'+id+'"')||old.split('</main>').length!==2)continue;
  const section='<section class="soft" id="'+id+'"><div class="wrap"><h2>'+heading+'</h2>'+body+'<p><a class="btn" href="/servis-pracek-praha.html#kontakt">Poptat opravu pračky v Praze</a> · <a href="/cena-opravy-pracky.html">Orientační ceny a podmínky</a></p></div></section>';
  await writeFile(file,old.replace('</main>',section+'</main>'));
  december28EditorialPages.add(name);
 }
}

// Connect service pages to the relevant price, symptom and repair records.
if(production && url.origin==='https://elektrospecialist.cz'){
 const root=url.origin+'/', files=new Set(locs.map(x=>x.slice(root.length)));
 const groups=[
 ['pracek','pracka','Opravy praček','pracky','pracka-nevypousti-vodu','Pračka nevypouští vodu','pracka-neodstreduje','Pračka neodstřeďuje'],
 ['mycek','mycka','Opravy myček nádobí','mycek','mycka-nemyje-nadobi','Myčka špatně myje','mycka-nevypousti-vodu','V myčce zůstává voda'],
 ['susicek','susicka','Opravy sušiček','susicek','susicka-nesusi','Prádlo zůstává vlhké','susicka-netoci-bubnem','Buben se neotáčí'],
 ['trub','trouba','Opravy elektrických trub','trub','trouba-nehreje','Trouba nehřeje','trouba-pece-nerovnomerne','Trouba peče nerovnoměrně'],
 ['indukcnich-desek','indukce','Opravy indukčních desek','indukcnich-desek','indukce-nerozpozna-nadobi','Deska nerozpozná nádobí','indukce-nehreje','Varná zóna nehřeje']
 ];
 const focus=new Map([
 ['servis-pracek-praha.html',['Opravy praček Praha a okolí | Výjezd zdarma | Elektro Specialist','Pračka nevypouští vodu, teče nebo neodstřeďuje? Opravujeme u vás doma v Praze a okolí. Prohlédněte si ceny a příklady oprav. Termín domluvíte na 770 644 383.']],
 ['servis-mycek-praha.html',['Oprava myček Praha | Myčka nemyje nebo nevypouští vodu?','Servis vestavných i volně stojících myček v Praze a okolí. Výjezd zdarma, cenu potvrdíme před opravou. Zavolejte 770 644 383 a popište závadu.']],
 ['servis-trouby-bosch-praha.html',['Servis trouby Bosch Praha | Nezávislé pozáruční opravy','Trouba Bosch nehřeje nebo peče nerovnoměrně? Připravte označení E-Nr. a případný chybový kód. Domluvte si opravu u vás doma v Praze a okolí.']],
 ['mycka-nemyje-nadobi.html',['Myčka nemyje nádobí? Příčiny a servis v Praze | Elektro Specialist','Zůstávají na nádobí zbytky jídla, nebo se tableta nerozpustí? Co sdělit technikovi, jak se určuje cena a kdy objednat servis myčky.']]
 ]);
 const examples={
 'pracka-nevypousti-vodu.html':['candy-odtok-liben-praha-8','Pračka Candy v Libni a problém s odtokem'],
 'mycka-bosch-e24.html':['bosch-mycka-e24-e23-sklo-praha-8','Bosch E24 a E23 v Praze 8: sklo ve vypouštěcím čerpadle'],
 'mycka-bosch-e19.html':['bosch-mycka-e19-ventil-praha-20','Bosch E19 v Horních Počernicích: výměna ventilu'],
 'mycka-nemyje-nadobi.html':['gorenje-mycka-obehove-cerpadlo-postrizin','Výměna oběhového čerpadla myčky Gorenje v Postřižíně'],
 'trouba-nehreje.html':['whirlpool-trouba-spodni-ohrev-brezova-olesko','Trouba Whirlpool v Březové-Olešku: výpadek spodního ohřevu'],
 'servis-susicek-praha.html':['beko-susicka-tesneni-praha-6','Sušička Beko v Praze 6: výměna těsnění bubnu'],
 'servis-trub-praha.html':['zanussi-trouba-horkovzduch-praha-14','Trouba Zanussi na Černém Mostě: porucha horkovzduchu']
 };
 const portfolio=await readFile(resolve(dest,'realizace.html'),'utf8');
 const link=(slug,label)=>files.has(slug+'.html')?'<a href="/'+slug+'.html">'+escapeHtml(label)+'</a>':'';
 const service=g=>'servis-'+g[0]+'-praha', cost=g=>'cena-opravy-'+g[3];
 const list=parts=>'<ul>'+parts.filter(Boolean).map(x=>'<li>'+x+'</li>').join('')+'</ul>';
 let cities=0, guides=0;
 for(const f of files){
  const g=groups.find(a=>f.startsWith(a[1]+'-')||f.endsWith('-servis-'+a[0]+'.html')||f.startsWith('servis-'+a[0]+'-')||f===cost(a)+'.html'||f==='poradna-'+a[0]+'.html'||(f==='servis-trouby-bosch-praha.html'&&a[0]==='trub'));
  if(f&&!g)continue;
  const path=resolve(dest,f||'index.html'),old=await readFile(path,'utf8');
  let h=old;
  if(!f){
   // Put the decision links next to the existing appliance selector, not another footer block.
   const marker=/<h2\b[^>]*>Co potřebujete opravit\?<\/h2>/i;
   const shortcuts='<p>Hledáte konkrétní službu? '+link('servis-pracek-praha','Opravy praček v Praze')+' · '+link('servis-trouby-bosch-praha','Nezávislý servis trouby Bosch')+' · '+link('mycka-nemyje-nadobi','Proč myčka nemyje nádobí?')+'</p>';
   if(marker.test(h))h=h.replace(marker,m=>m+shortcuts);
   else h=h.replace(/<\/main>/i,'<section class="soft"><div class="wrap">'+shortcuts+'</div></section></main>');
  }else{
   const city=f.startsWith('mesto-'),guide=f.startsWith(g[1]+'-'),primary=f===service(g)+'.html';
   const items=[];
   const add=(slug,label)=>{if(slug+'.html'!==f&&files.has(slug+'.html')&&!h.includes('href="/'+slug+'.html"')&&!h.includes('href="'+slug+'.html"'))items.push(link(slug,label))};
   if(city||primary||f.startsWith('poradna-')){add(g[4],g[5]);add(g[6],g[7]);}
   if(guide||f===cost(g)+'.html'||f.startsWith('poradna-'))add(service(g),g[2]+' v Praze a okolí');
   if(city||guide||primary||f.startsWith('poradna-'))add(cost(g),'Orientační ceny a co je ovlivňuje');
   if(f==='servis-trouby-bosch-praha.html'||f.startsWith('trouba-bosch-')){
    add('servis-trouby-bosch-praha','Nezávislý servis trub Bosch v Praze');
    add('trouba-bosch-e011','Bosch E011');add('trouba-bosch-e115','Bosch E115');add('trouba-bosch-e0532','Bosch E0532');add(cost(g),'Orientační ceny oprav trub');
   }
   const ex=examples[f];
   if(ex&&portfolio.includes('id="'+ex[0]+'"')&&!h.includes('realizace.html#'+ex[0]))items.push('<a href="/realizace.html#'+ex[0]+'">'+ex[1]+'</a>');
   let tip='';
   if(f==='servis-trouby-bosch-praha.html')tip='Pro výběr dílu je důležité celé označení E-Nr. včetně číslic za lomítkem. Do poptávky uveďte, zda problém nastává při horkovzduchu, spodním ohřevu nebo u všech režimů. Pokud už máte fotografii štítku, můžete z ní označení opsat.';
   if(f==='mycka-nemyje-nadobi.html'||f==='servis-mycek-praha.html')tip='Zůstaly zbytky jídla jen v horním koši, nebo v obou? Zůstala tableta v dávkovači? Při objednání popište výsledek posledního mytí. Pokud na dně stojí voda, uveďte také, zda program doběhl do konce.';
   if(f==='servis-pracek-praha.html')tip='Pro odhad ceny pomůže rozlišit dvě situace. Pokud je v bubnu po skončení programu voda, popište průběh vypouštění. Pokud je buben bez vody a prádlo zůstalo mokré, uveďte, zda se pračka při odstřeďování roztočila a zda se potíže opakují i s jinou náplní.';
   if(items.length||tip){
    const block='<section class="soft" id="es-souvisejici"><div class="wrap"><h2>'+(tip?'Co říct technikovi při objednání':city?'Podle závady k orientační ceně':'Související servis a ceny')+'</h2>'+(tip?'<p>'+tip+'</p>':'')+(items.length?list([...new Set(items)]):'')+'</div></section>';
    h=h.replace(/<\/main>/i,block+'</main>');
   }
   if(city||primary){
    let marked=false;
    h=h.replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi,(all,start,raw,end)=>{
     if(marked)return all;
     let data;try{data=JSON.parse(raw)}catch{return all}
     const obj=(data['@graph']||[data]).find(v=>v['@type']==='Service');
     if(!obj)return all;
     marked=true;
     obj['@id']=root+f+'#service';obj.url=root+f;obj.mainEntityOfPage=root+f;
     obj.provider={...(obj.provider||{}),'@id':root+'#organization',url:root};
     return start+JSON.stringify(data).replaceAll('<','\\u003c')+end;
    });
    if(city&&marked)cities++;
    if(city&&!/BreadcrumbList/.test(h)){
     const crumb={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[[root,'Elektro Specialist'],[root+'servis-mesta.html','Města'],[root+f,(h.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||g[2]).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()]].map(([item,name],i)=>({'@type':'ListItem',position:i+1,item,name}))};
     h=h.replace('</head>','<script type="application/ld+json">'+JSON.stringify(crumb)+'</script></head>');
    }
   }
   if(guide&&h.includes('id="es-souvisejici"'))guides++;
  }
  if(focus.has(f)){
   const [title,desc]=focus.get(f);
   h=h.replace(/<title>[^<]*<\/title>/i,'<title>'+title+'</title>').replace(/<meta\b[^>]*name=["']description["'][^>]*>/i,'<meta name="description" content="'+desc+'">');
  }
  if(h!==old){await writeFile(path,h);if(!f||focus.has(f)||(examples[f]&&h.includes('id="es-souvisejici"')))december28EditorialPages.add(f);}
 }
 const llmsPath=resolve(dest,'llms.txt'), existing=await readFile(llmsPath,'utf8');
 const directory=['## Servis a ceny podle spotřebiče',...groups.flatMap(g=>['- ['+g[2]+' v Praze]('+root+service(g)+'.html)','- ['+g[2]+' – orientační ceny]('+root+cost(g)+'.html)']),'- [Obsluhovaná města]('+root+'servis-mesta.html)','- [Pražské obvody]('+root+'servis-praha-obvody.html)','- [Chybové kódy podle značky]('+root+'chybove-kody-spotrebicu.html)'];
 await writeFile(llmsPath,existing.replace('## Poradna podle závad',directory.join('\n')+'\n\n## Poradna podle závad'));
 console.log('CZ discovery: '+cities+' city services, '+guides+' troubleshooting pages');
}

// Prague service navigation and documented jobs. Use the same price source as the full price table.
const pragueUpdated=new Set();
if(production&&url.origin==='https://elektrospecialist.cz'){
 const root=url.origin+'/', portfolioPath=resolve(dest,'realizace.html');
 let portfolio=await readFile(portfolioPath,'utf8');
 const cases=[
 {k:'pracek',label:'Opravy praček',object:'pračky',price:'pracky',part:0,
 title:'Oprava pračky v Praze | Servis praček u vás doma',
 desc:'Opravy praček v Praze a okolí. Pračka nevypouští vodu, teče nebo neodstřeďuje? Porovnejte ceny oprav v Libni a na Lhotce. Výjezd zdarma, tel. 770 644 383.',
 intro:'Opravujeme pračky u vás doma v Praze a okolí. Při objednání uveďte značku a model. Pokud se program zastavil, pomůže nám vědět, zda v bubnu zůstala voda.',
 question:'Skutečné ceny oprav praček Candy a AEG v Praze 8 a 4?',
 answer:'U pračky Candy v Libni stála výměna vypouštěcího čerpadla 1 460 Kč. Dalších 800 Kč připadlo na nasazení pružiny manžety dvířek. Na Lhotce byl důvodem návštěvy hluk při odstřeďování a technik měnil ložiska. Při objednání proto popište i zvuk pračky a fázi programu, ve které se objevil.',
 routes:[['pracka-nevypousti-vodu','V bubnu zůstala voda'],['pracka-neodstreduje','Prádlo je mokré, buben bez vody'],['pracka-hluci','Hluk při odstřeďování'],['pracka-bosch-e18','Bosch hlásí E18'],['pracka-tece','Únik vody'],['pracka-nenapousti-vodu','Pračka nenapouští vodu'],['pracka-neohriva-vodu','Pračka neohřívá vodu']],
 jobs:[['candy-odtok-liben-praha-8','Candy, Praha 8 – Libeň','Čerpadlo a pružina manžety','2 260'],['aeg-pracka-loziska-praha-4-lhotka','AEG, Praha 4 – Lhotka','Výměna ložisek bubnu','2 450']]},
 {k:'mycek',label:'Servis myček nádobí',object:'myčky',price:'mycek',part:4,
 title:'Oprava myčky v Praze | Servis myček nádobí u vás doma',
 desc:'Myčka nemyje, nedokončí program nebo nevypouští vodu? Servis myček v Praze a okolí. Dvě opravy Bosch v Praze 8 včetně cen. Objednání na 770 644 383.',
 intro:'Servis vestavných i volně stojících myček v Praze a okolí. Při objednání rozlište, zda program skončil se špinavým nádobím, nebo se přerušil a v myčce zůstala voda.',
 question:'Myčka nevypouští vodu. Musí se vyměnit čerpadlo?',
 answer:'Ne vždy. Pro technika je důležité, zda po skončení programu zůstala voda nad filtrem, zda se ozývá čerpadlo a zda se dvířka správně dovírají. U myčky s hlášením E24 nebo E23 uveďte i případné další kódy a fázi, ve které se program zastavil. Dva doložené zásahy níže ukazují odlišné příčiny: závadu vypouštění a poruchu zámku. Samotný příznak ani kód proto nestačí k objednání konkrétního dílu.',
 routes:[['mycka-nemyje-nadobi','Myčka nemyje nádobí'],['mycka-nevypousti-vodu','Voda na dně myčky'],['mycka-neohriva-vodu','Studené nádobí po mytí'],['mycka-bosch-e24','Bosch E24'],['mycka-bosch-e15','Bosch E15'],['mycka-tece','Únik vody z myčky'],['mycka-nenapousti-vodu','Myčka nenapouští vodu']],
 jobs:[['bosch-mycka-e24-e23-sklo-praha-8','Bosch E24 a E23, Praha 8','Výměna vypouštěcího čerpadla','2 860'],['bosch-mycka-zamek-dvirek-kobylisy','Bosch, Praha 8 – Kobylisy','Výměna zámku dvířek','1 860']]},
 {k:'susicek',label:'Opravy sušiček prádla',object:'sušičky',price:'susicek',part:0,
 title:'Oprava sušičky prádla v Praze | Elektro Specialist',
 desc:'Sušička běží dlouho, ale prádlo zůstává vlhké? Servis sušiček v Praze a okolí. Ceny, ukázky oprav Beko a Bosch a objednání technika.',
 intro:'Opravujeme sušičky prádla v Praze a okolí. Napište, zda prádlo zůstává vlhké po celém cyklu, nebo se sušička vypne už po několika minutách.',
 question:'Proč se liší cena dvou oprav sušiček?',
 answer:'V <a href="/opravy-spotrebicu-praha-6.html">Praze 6</a> bylo třeba objednat konkrétní těsnění bubnu Beko (díl 2963330). U sušičky Bosch v <a href="/opravy-spotrebicu-praha-3.html">Praze 3</a> technik kontroloval funkci řídicího modulu. Pro výběr správného dílu pomůže úplné označení modelu, pro posouzení chyby zase přesné hlášení displeje. Jestliže se buben otáčí a prádlo zůstává studené, popište <a href="/susicka-nehreje.html">problém s ohřevem</a>. Pokud se ozývá nové drhnutí nebo pískání, uveďte, kdy <a href="/susicka-hluci.html">sušička hlučí</a>. Z těchto příznaků nelze bez diagnostiky určit vadný díl.',
 routes:[['susicka-nesusi','Prádlo zůstává vlhké'],['susicka-netoci-bubnem','Buben se netočí'],['susicka-hlasi-plnou-nadrzku','Hlášení plné nádržky'],['susicka-nehreje','Prádlo zůstává studené'],['susicka-hluci','Hluk nebo vibrace'],['susicka-electrolux-e20','Electrolux E20 nebo C2'],['susicka-bosch-e01','Bosch E01 nebo E02']],
 jobs:[['beko-susicka-tesneni-praha-6','Beko, Praha 6','Výměna předního těsnění bubnu','2 245'],['bosch-susicka-modul-praha-3','Bosch, Praha 3','Zásah u řídicího modulu a kontrola','1 716']]},
 {k:'trub',label:'Opravy elektrických trub',object:'trouby',price:'trub',part:0,
 title:'Oprava elektrické trouby v Praze | Elektro Specialist',
 desc:'Trouba nehřeje nebo nepeče rovnoměrně? Servis elektrických trub v Praze. Porovnejte opravy na Černém Mostě a v Záběhlicích a domluvte si výjezd.',
 intro:'Opravujeme elektrické trouby v Praze a okolí. Při objednání popište, který režim při posledním pečení nefungoval a zda se rozsvítil displej.',
 question:'Trouba nehřeje. Je vždy vadné topné těleso?',
 answer:'U trouby Zanussi na Černém Mostě (<a href="/opravy-spotrebicu-praha-14.html">Praha 14</a>) selhal jen horkovzduch. Technik vyměnil kruhové topné těleso. V Záběhlicích (<a href="/opravy-spotrebicu-praha-10.html">Praha 10</a>) trouba Amica také nehřála, příčinou byl ale poškozený přepínač funkcí. U další doložené opravy Gorenje v <a href="/opravy-spotrebicu-praha-4.html">Praze 4</a> nefungoval horní ohřev, přesto bylo těleso v pořádku. Výměna přepínače stála 2 130 Kč za konkrétní zásah. <a href="https://elektrospecialist.info/pripady/oprava-trouby-gorenje-prepinac-praha-4.html">Fotografie a průběh opravy Gorenje</a>.',
 routes:[['trouba-nehreje','Trouba nehřeje'],['trouba-pece-nerovnomerne','Nerovnoměrné pečení'],['trouba-vyhazuje-jistic','Trouba vyhazuje jistič'],['trouba-nefunguje-ventilator','Horkovzduch nefunguje'],['trouba-prehriva-se','Trouba se přehřívá'],['servis-trouby-bosch-praha','Pozáruční servis trouby Bosch']],
 jobs:[['zanussi-trouba-horkovzduch-praha-14','Zanussi, Praha 14 – Černý Most','Těleso horkovzduchu','2 350'],['amica-trouba-praha-10','Amica, Praha 10 – Záběhlice','Přepínač funkcí','2 800']]},
 {k:'indukcnich-desek',label:'Opravy indukčních desek',object:'indukční desky',price:'indukcnich-desek',part:0,
 title:'Oprava indukční desky v Praze | Elektro Specialist',
 desc:'Indukční deska nerozpozná nádobí, vypíná se nebo nehřeje jedna zóna? Popište závadu a kód na displeji. Servis v Praze a okolí, tel. 770 644 383.',
 intro:'Servis indukčních varných desek v Praze a okolí. Pro první posouzení uveďte značku, model, zobrazený kód a které varné zóny přestaly fungovat.',
 question:'Jak popsat závadu indukční desky pro odhad ceny?',
 answer:'Pokud displej funguje, ale deska nepozná nádobí, uveďte, zda se to stalo s jedním hrncem nebo s více kusy. Při výpadku celé levé či pravé strany popište přesně dotčené zóny. Samotný počet nefunkčních zón nestačí k rozhodnutí o výměně modulu. U příslušných modelů Electrolux pomůže rozlišit E4 (tepelná ochrana), E8/E822 (napájení či komunikace) a E9 (ovládací elektronika). Význam ověřte podle PNC; kód sám neurčuje vadný díl. Pokud závada vznikla po nové montáži, uveďte to při objednání. Rozlište také stav, kdy <a href="/indukcnich-desek-nejde-zapnout.html">deska vůbec nereaguje</a>, od stavu s funkčním displejem. Při <a href="/indukcnich-desek-praskle-sklo.html">prasklém skle</a> desku nepoužívejte, ani pokud některé zóny fungují. Do pevného připojení nezasahujte.',
 routes:[['indukce-nerozpozna-nadobi','Deska nerozpozná nádobí'],['indukce-nehreje','Zóna nehřeje'],['indukce-nereaguje-dotyk','Ovládání nereaguje'],['indukce-se-vypina','Deska se vypíná'],['indukcnich-desek-nejde-zapnout','Deska nejde zapnout'],['indukcnich-desek-praskle-sklo','Prasklé sklo'],['indukce-electrolux-e4','Electrolux E4 – tepelná ochrana'],['indukce-electrolux-e8','Electrolux E8/E822 – napájení či komunikace'],['indukce-electrolux-e9','Electrolux E9 – ovládání']],jobs:[]}
 ];
 const amount=n=>String(n).replace(/(\d)(?=\d{3}$)/,'$1 ')+' Kč';
 const save=async(name,h)=>{await writeFile(resolve(dest,name),h);pragueUpdated.add(name)};
 const known=new Set(locs);
 const widgetStyle='<style>.es-path{margin:12px 0;font-size:1rem;line-height:1.55}.es-path a,.es-find a{text-decoration:underline;text-underline-offset:3px}.es-find{scroll-margin-top:135px}.es-find .es-links{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 18px}.es-find .es-links a{display:flex;align-items:center;padding:9px 13px;min-height:44px;box-sizing:border-box;border:1px solid currentColor;border-radius:10px;font-weight:600}.es-find .es-jobs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:14px}.es-find .es-jobs p{border-left:3px solid #c31330;padding:5px 14px;margin:0}.es-find .es-jobs strong{white-space:nowrap}</style>';
 for(const c of cases){
  const name='servis-'+c.k+'-praha.html',price='cena-opravy-'+c.price+'.html',address=root+name;
  if(!known.has(address)||!known.has(root+price))throw Error('Missing Prague canonical '+name);
  let h=await readFile(resolve(dest,name),'utf8');
  const prices=servicePriceGroups[c.k][1],[part,from]=prices[c.part];
  const cards=c.jobs.map(([id,city,job,total])=>{
   const jobHtml=portfolio.split('id="'+id+'"')[1]?.split('</article>')[0];
   if(!jobHtml||!jobHtml.replace(/&nbsp;|\s/g,'').includes(total.replace(/ /g,'')+'Kč'))throw Error('Review job price '+id);
   if(!jobHtml.includes(name))portfolio=portfolio.replace('id="'+id+'"'+jobHtml+'</article>',()=> 'id="'+id+'"'+jobHtml+'<p><a href="/'+name+'">'+c.label+' v Praze</a></p></article>');
   return '<p><a href="/realizace.html#'+id+'">'+city+'</a><br>'+job+' · <strong>'+total.replace(' ',' ')+' Kč</strong></p>';
  }).join('');
  const routes=c.routes.filter(([slug])=>known.has(root+slug+'.html')).map(([slug,label])=>'<a href="/'+slug+'.html">'+label+'</a>').join('');
  const serviceLinks='<div class="es-links">'+routes+'</div>';
  const jobBlock=cards?'<div class="es-jobs">'+cards+'</div><p>Částky platily pro uvedené zakázky. Cenu vaší opravy potvrdíme po diagnostice.</p>':'<p>'+prices.map(([label,n])=>label+' od '+amount(n)).join(' · ')+'. Přesnou cenu potvrdíme podle modelu a výsledku diagnostiky.</p>';
  const washerExample=h.match(/<h3>Skutečný zásah: LG OE[^<]*<\/h3><p>[\s\S]*?<\/p>/)?.[0]||'';
  const section='<section class="soft es-find" id="vyber-zavady"><div class="wrap"'+(c.k==='pracek'?' id="pracka-rychla-orientace-dec28"':'')+'><h2 id="es-souvisejici">Jak se závada projevuje?</h2>'+serviceLinks+'<h2>'+c.question+'</h2><p>'+c.answer+'</p>'+jobBlock+washerExample+'<p><a href="/'+price+'">Jak se počítá cena opravy '+c.object+'</a> · <a href="#kontakt">Domluvit výjezd technika</a></p></div></section>';
  const quick='<p class="es-path"><a href="#vyber-zavady">Vybrat závadu</a> · <a href="/'+price+'">'+part+' od '+amount(from)+'</a></p>';
  h=h.replace(/<title>[^<]*<\/title>/i,'<title>'+c.title+'</title>').replace(/<meta\b[^>]*name=["']description["'][^>]*>/i,'<meta name="description" content="'+c.desc+'">')
   .replace(/<p class="lead conversion-question">[^<]*<\/p>/,'')
   .replace(/<p class="conversion-copy">[^<]*<\/p>/,'<p class="conversion-copy">'+c.intro+'</p>')
   .replace(/<\/h1>/i,'</h1>'+quick)
   .replace(/<section class="soft" id="pracka-rychla-orientace-dec28">[\s\S]*?<\/section>/,'')
   .replace(/<section class="soft" id="es-souvisejici">[\s\S]*?<\/section>/,'');
  const placement=/<section\b[^>]*id="kontakt"[^>]*>[\s\S]*?<\/section>/i;
  if(placement.test(h))h=h.replace(placement,m=>m+section);
  else h=h.replace(/<\/section>/i,m=>m+section);
  h=h.replace(/<meta\b[^>]*(?:property|name)="(?:og|twitter):(title|description)"[^>]*>/gi,(m,k)=>m.replace(/content="[^"]*"/,'content="'+(k==='title'?c.title:c.desc)+'"'));
  if((h.match(/<h1\b/gi)||[]).length!==1||!h.includes('href="#vyber-zavady"')||!h.includes(c.intro)||!h.includes(c.desc))throw Error('Check Prague page copy '+name);
  const graph=[{'@type':'WebPage','@id':address+'#webpage',url:address,name:c.title,description:c.desc,inLanguage:'cs',isPartOf:{'@id':root+'#website'},mainEntity:{'@id':address+'#service'},publisher:{'@id':root+'#organization'}}];
  if(!h.includes('"BreadcrumbList"'))graph.push({'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Elektro Specialist',item:root},{'@type':'ListItem',position:2,name:c.label+' v Praze',item:address}]});
  h=h.replace('</head>',widgetStyle+'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph})+'</script></head>');
  if(!h.includes('id="kontakt"')||!h.includes('id="vyber-zavady"')||!h.includes('"@id":"'+address+'#service"')||!h.includes('tel:+420770644383')||!h.includes('index,follow')||!h.includes('href="'+address+'"'))throw Error('Prague page audit '+name);
  await save(name,h);
 }
 // Connect district-specific evidence to the corresponding Prague service.
 const districtVisits=[
 [2,0,'Vinohrady','aeg-pracka-topne-teleso-cisteni-vinohrady','Pračka nevypouští vodu? Uveďte, zda se zastavila už při praní, nebo až při máchání.','pracka-nevypousti-vodu','Voda v bubnu'],
 [3,0,'Žižkov','aeg-pracka-zizkov','Při hlášení hluku rozlište souvislé hučení při vysokých otáčkách a jednotlivé rázy při rozběhu bubnu.','pracka-hluci','Hluk pračky'],
 [4,0,'Lhotka','aeg-pracka-loziska-praha-4-lhotka','Na Lhotce se pračka AEG ozývala při odstřeďování. Výměna ložisek bubnu u tohoto modelu stála 2 450 Kč.','pracka-hluci','Hluk při odstřeďování'],
 [6,1,'Praha 6','bosch-mycka-e15-praha-6','U myčky Bosch s hlášením E15 nám pomůže celé označení E-Nr. včetně čísla za lomítkem a informace, zda bylo slyšet nepřetržité čerpání.','mycka-bosch-e15','Hlášení E15'],
 [7,0,'Praha 7','pracka-praha-7','Ulomená část háčku zůstala v zámku. Technik ji vyjmul a vyměnil jen háček. Původní zámek mohl zůstat na místě.',null,null],
 [8,0,'Libeň','candy-odtok-liben-praha-8','V Libni stála výměna vypouštěcího čerpadla pračky Candy 1 460 Kč a nasazení pružiny manžety dalších 800 Kč. Celkem zákazník zaplatil 2 260 Kč.','pracka-nevypousti-vodu','Problém s odtokem'],
 [11,1,'Chodov','indesit-mycka-chyba-13-programator-chodov','U myčky Indesit opište označení modelu a upřesněte, zda se před chybou 13 ozvalo napouštění vody, nebo se pouze rozsvítil displej.',null,null],
 [12,1,'Belárie','ikea-mycka-i44-cidlo-praha-12','V Belárii hlásila myčka IKEA chybu i44. Technik opravil snímač hladiny vody. Cena této zakázky byla 2 540 Kč.',null,null],
 [20,1,'Horní Počernice','bosch-mycka-e19-ventil-praha-20','V objednávce rozlišujte kódy E19 a E24. U myčky v Horních Počernicích šlo o ventil, zatímco u jiné myčky Bosch s E24 v Praze 8 technik našel sklo v čerpadle.','mycka-bosch-e19','Hlášení E19']
 ];
 for(const [d,i,area,id,copy,guide,guideLabel] of districtVisits){
  const n='opravy-spotrebicu-praha-'+d+'.html',c=cases[i],path=resolve(dest,n);
  if(!known.has(root+n)||!portfolio.includes('id="'+id+'"'))continue;
  const h=await readFile(path,'utf8'), service='/servis-'+c.k+'-praha.html';
  const heading=(i?'Opravy myček':'Opravy praček')+' – '+area;
  const title=(i?'Opravy myček a dalších spotřebičů':'Opravy praček a dalších spotřebičů')+' | Praha '+d+(area.startsWith('Praha')?'':' – '+area);
  const desc=heading+'. '+copy;
  const links=['<a href="'+service+'#kontakt">Objednat opravu '+c.object+'</a>','<a href="/cena-opravy-'+c.price+'.html">Ceník oprav '+(i?'myček':'praček')+'</a>'];
  if(guide&&known.has(root+guide+'.html'))links.push('<a href="/'+guide+'.html">'+guideLabel+'</a>');
  if(!h.includes('realizace.html#'+id))links.push('<a href="/realizace.html#'+id+'">Záznam zakázky</a>');
  const block='<h2 id="oprava-v-okoli">'+heading+'</h2><p>'+copy+'</p><p>'+links.join(' · ')+'</p>';
  const updated=h.replace(/<title>[^<]*<\/title>/,'<title>'+title+'</title>').replace(/<meta (?:name="description"|property="og:description") content="[^"]*"/g,m=>m.replace(/content="[^"]*"/,'content="'+desc+'"')).replace(/<meta property="og:title" content="[^"]*"/,'<meta property="og:title" content="'+title+'"').replace('<h2>Opravované spotřebiče a orientační ceny</h2>',block+'<h2>Opravované spotřebiče a orientační ceny</h2>');
  if(!updated.includes('id="oprava-v-okoli"'))continue;
  await save(n,updated);
  const start=portfolio.indexOf('id="'+id+'"'),end=portfolio.indexOf('</article>',start);
  if(end>start&&!portfolio.slice(start,end).includes(n))portfolio=portfolio.slice(0,end)+'<p><a href="/'+n+'#oprava-v-okoli">Výjezd technika – Praha '+d+'</a></p>'+portfolio.slice(end);
 }

 if(portfolio!==await readFile(portfolioPath,'utf8'))await save('realizace.html',portfolio);
 // A short comparison next to the relevant troubleshooting article, with direct booking links.
 const answers=[
 ['pracka-bosch-e18',0,'Kolik může stát řešení problému s odtokem?','U hlášení E18 nelze z kódu určit, zda bude třeba nové čerpadlo. Před objednáním si poznamenejte celé E-Nr. včetně číslic za lomítkem a zda po posledním programu zůstala v bubnu voda. V ceníku praček je částka za čerpadlo, nikoli pevná cena za hlášení E18.'],
 ['mycka-nemyje-nadobi',1,'Kdy má smysl objednat servis myčky v Praze?','Pokud se po běžném čištění podle návodu opakovaně vrací špinavé nádobí, při objednání uveďte, ve kterém koši zůstávají nečistoty. Nerozpuštěná tableta a voda na dně po přerušeném programu jsou dvě různé informace pro technika.'],
 ['susicka-nesusi',2,'Co pomůže při objednání opravy sušičky?','Uveďte, jak dlouho poslední cyklus běžel a zda se prádlo zahřálo. Rozlište také, jestli sušička skončila bez chyby, nebo zobrazila hlášení o nádržce.'],
 ['trouba-prehriva-se',3,'Co popsat při objednání servisu trouby?','Z posledního pečení si poznamenejte nastavenou teplotu, režim a dobu, po které se problém projevil. Kvůli popisu závady troubu znovu nezapínejte.'],
 ['indukce-nerozpozna-nadobi',4,'Co uvést při objednání opravy indukce?','Technikovi pomůže, zda se stejnou nádobou dříve fungovaly všechny zóny. Pokud už máte fotografii chybového hlášení, opište z ní kód včetně číslic.']
 ];
 for(const [slug,i,q,answer] of answers){
  const n=slug+'.html',c=cases[i],file=resolve(dest,n);
  if(!known.has(root+n))continue;
  const h=await readFile(file,'utf8');
  const block='<section class="soft" id="objednani-praha"><div class="wrap"><h2>'+q+'</h2><p>'+answer+'</p><p><a href="/servis-'+c.k+'-praha.html#kontakt">Objednat opravu '+c.object+' v Praze</a> · <a href="/cena-opravy-'+c.price+'.html">Orientační ceny</a></p></div></section>';
  const updated=h.includes('id="es-souvisejici"')?h.replace(/<section class="soft" id="es-souvisejici">/,block+'<section class="soft" id="es-souvisejici">'):h.replace('</main>',block+'</main>');
  if(updated!==h)await save(n,updated);
 }
 console.log('Prague service pages validated: '+[...pragueUpdated].join(', '));
}

// Final public contact controls and district routes, after local forms and canonical selection.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const local=[
 ['Staré Město','Nelze otevřít dvířka? Uveďte, zda program skončil a zda za sklem vidíte vodu.','U vestavné myčky pomůže údaj o šířce a fotografie ovládání na hraně dvířek.'],
 ['Vinohrady','Pokud se praní protahuje, napište, na kolika minutách se zastavil odpočet.','Rozlišujte zbytky jídla v jednom koši a povlak na nádobí v celé myčce.'],
 ['Žižkov','Když se pračka při ždímání posouvá, uveďte, zda byla nedávno přestěhována.','Při problému s dvířky popište, zda drhnou o sokl linky, nebo nezapadne zámek.'],
 ['Krč','U úniku vody pomůže informace, zda se objevil u zásuvky na prášek, dvířek nebo pod pračkou.','Pokud po mytí zůstává tableta v dávkovači, uveďte, zda se víčko otevřelo.'],
 ['Smíchov','U pračky pod pracovní deskou popište, zda je krytá nábytkovými dvířky.','Při potížích s odtokem napište, jestli zároveň špatně odtéká voda z dřezu.'],
 ['Dejvice','Jestliže se buben netočil, pomůže vědět, zda se pračka předtím napustila.','Uveďte, zda se hlášení objevilo hned po zapnutí, nebo až během mytí.'],
 ['Holešovice','U problému se zavíráním popište, zda jsou dvířka svěšená, nebo se po zavření nezamknou.','Při špatném sušení rozlište mokré plastové nádoby a mokré sklo i porcelán.'],
 ['Libeň','Pokud se praní zastavilo s vodou v bubnu, uveďte poslední hlášení a případný zvuk čerpadla.','U přerušovaného programu pomůže vědět, zda zhasl celý displej, nebo začaly blikat kontrolky.'],
 ['Prosek','U pračky ve sloupci se sušičkou uveďte typ mezikusu, pokud ho znáte. Spotřebiče nechte na místě.','Když myčka nenapouští, popište první zvuk po spuštění a symbol, který se pak objevil.'],
 ['Vršovice','Zůstává prádlo mokré? Rozlište vodu stojící v bubnu a nedokončené odstřeďování bez vody.','U studeného nádobí napište, zda se program dokončil a jaký režim byl zvolen.'],
 ['Chodov','Pokud se pračka zastavuje při máchání, uveďte, zda hlavní praní doběhlo bez potíží.','U myčky se skrytým ovládáním popište i případnou změnu světelné signalizace na podlaze.'],
 ['Modřany','U pračky s automatickým dávkováním napište, zda zůstává plná nádržka na gel, nebo na aviváž.','Při hlášení o hladině vody opište celý kód včetně písmen a uveďte, zda na dně zůstala voda.'],
 ['Stodůlky','U kombinované pračky uveďte, zda se buben roztočí bez prádla podle návodu a zda se potíže objevily při běžné náplni. Při neobvyklém hluku spotřebič znovu nespouštějte.','Pokud se myčka sama zastavila, uveďte zbývající čas a zda vydala zvukový signál.'],
 ['Černý Most','U chyby vypouštění napište, jestli před ní pračka opakovaně zkoušela odstředit.','Pokud zůstává špinavé nádobí nahoře, popište i stav nádobí ve spodním koši.'],
 ['Hostivař','U nefunkčního displeje je důležité, zda pračka ještě reagovala na volič programu.','Pokud se myčka po zavření nespustila, napište, zda přijala volbu programu.'],
 ['Radotín','U pračky v technické místnosti uveďte, zda odpad vede do sifonu nebo do samostatné trubky.','U úniku vody popište místo, kde se voda poprvé objevila, a fázi mytí. Myčku znovu nezapínejte.'],
 ['Řepy','Při kovovém hluku sdělte, zda byl slyšet i při pomalém otáčení během praní. Pračku znovu nespouštějte.','Pokud se ozývá klepání, uveďte, zda začalo při mytí, nebo při odčerpávání vody.'],
 ['Letňany','U pračky s horním plněním rozlište potíže s vnějším víkem a dvířky samotného bubnu.','Pokud myčka přerušuje program, uveďte, zda se po zastavení rozsvítí kontrolka na podlaze, zůstane svítit displej nebo zmizí odpočet. Není nutné program znovu spouštět.'],
 ['Kbely','U poruchy ohřevu uveďte název programu, teplotu a případný kód na displeji.','Pokud se nerozpustila tableta, upřesněte, zda zůstala v zásobníku, nebo ležela na dně.'],
 ['Horní Počernice','Když pračka nenapouští, napište, zda bylo po spuštění slyšet zamknutí dvířek.','K označení modelu připojte informaci, jestli se chyba opakuje u všech používaných programů.'],
 ['Újezd nad Lesy','Při potížích s aviváží napište, zda v přihrádce zůstává samotná aviváž, nebo voda.','U dlouhého mytí pomůže název programu a údaj, o kolik se cyklus oproti obvyklé době prodloužil.'],
 ['Uhříněves','Pokud ovládání nereaguje, popište rozsvícené symboly včetně případné ikony klíče.','Když myčka hlásí závadu bez číselného kódu, uveďte počet bliknutí mezi dvěma pauzami.']
 ];
 const name=d=>'opravy-spotrebicu-praha-'+d+'.html';
 const css='<style id="es-contact-style">.catalog-heading h1{text-wrap:balance}body .catalog-heading .btn.dark-outline,body .hero .btn.dark-outline,body .buttons a.btn[href^="tel:"],body .buttons a.btn[href^="https://wa.me/"]{background:#242126!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:1px solid #d598a5!important;white-space:nowrap;min-height:46px;padding:10px 14px;box-sizing:border-box;flex:0 1 auto}body .buttons a.btn[href^="https://wa.me/"]{background:#096249!important;border-color:#78cdb3!important}body .buttons a.btn:is(:hover,:active,:focus-visible){filter:brightness(1.15);outline:2px solid currentColor;outline-offset:2px}body .buttons{flex-wrap:wrap}.es-local{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:16px;margin:18px auto}.es-local article{border-inline-start:3px solid #ac1734;padding:0 16px}.es-local h3{margin:0}.es-local a,.es-more a{text-decoration:underline;text-underline-offset:3px}.es-more li{margin-block:10px}.es-areas{display:flex;flex-wrap:wrap;gap:8px}.es-areas a{padding:10px 12px;border:1px solid currentColor;border-radius:8px}.es-local article,#oprava-v-okoli,#servis-obvod{scroll-margin-top:135px}@media(max-width:520px){body .catalog-heading .buttons,body .buttons.es-pair{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:8px}body .buttons.es-pair>.btn:not([href^="tel:"]):not([href^="https://wa.me/"]){grid-column:1/-1;grid-row:1}body .buttons.es-pair a.btn{font-size:15px;padding-inline:5px;min-width:0}}</style>';
 const tel='<a class="btn dark-outline" href="tel:+420770644383">770 644 383</a>',wa='<a class="btn dark-outline" href="https://wa.me/420770644383">WhatsApp</a>';
 const routes=[['pracka','Oprava pračky','pracky','Ceník praček'],['mycka','Oprava myčky','mycek','Ceník myček'],['susicka','Sušičky','susicek','Prádlo zůstává vlhké','susicka-nesusi'],['trouba','Trouby','trub','Nerovnoměrné pečení','trouba-pece-nerovnomerne'],['indukce','Indukční desky','indukcnich-desek','Deska nerozpozná nádobí','indukce-nerozpozna-nadobi']];
 const indexed=new Set(locs);
 // Each issue links to its own explanation. Prices come from the live service tariff.
 const problems=[
 ['pracka-nevypousti-vodu','Voda v bubnu',0],['pracka-neodstreduje','Mokré prádlo',null],['pracka-hluci','Hluk při ždímání',2],['pracka-tece','Únik vody z pračky',null],['pracka-nejde-zapnout','Pračka se nespustí',null],['pracka-nenapousti-vodu','Problém s napouštěním',null],['pracka-neohriva-vodu','Studené praní',1],['pracka-hlasi-chybu','Chybové hlášení pračky',null],
 ['mycka-nemyje-nadobi','Špinavé nádobí',4],['mycka-nevypousti-vodu','Voda na dně',null],['mycka-neohriva-vodu','Myčka nehřeje',1],['mycka-nedokonci-program','Přerušené mytí',null],['mycka-tece','Únik vody z myčky',null],['mycka-bosch-e15','Bosch E15',null],['mycka-bosch-e19','Bosch E19',null],['mycka-nenapousti-vodu','Myčka nenapouští',2]
 ];
 const pairs=[[0,11],[7,8],[2,11],[3,8],[0,9],[1,13],[4,10],[0,11],[2,15],[1,10],[5,11],[5,9],[1,11],[0,8],[4,11],[0,12],[2,9],[4,11],[6,8],[5,14],[5,11],[7,11]];
 const tip=(d,i)=>{
  const [slug,label,j]=problems[pairs[d-1][i]],k=i?'mycek':'pracek';
  const guide=indexed.has(url.origin+'/'+slug+'.html')?'<a href="/'+slug+'.html">'+label+'</a>':'<a href="/servis-'+k+'-praha.html#vyber-zavady">Vybrat závadu</a>';
  const price=j===null?null:servicePriceGroups[k][1][j];
  return '<p class="es-issue">'+guide+(price?'<br>Orientačně: '+price[0].toLowerCase()+' od '+price[1].toLocaleString('cs-CZ')+' Kč. Rozsah opravy potvrdíme po diagnostice.':'')+'</p>';
 };
 const serviceHelp={
 'mycka-nedokonci-program.html':'<h2>Kde se mycí program zastavil?</h2><ul><li>Na začátku: pokud nebylo slyšet napouštění, popište <a href="/mycka-nenapousti-vodu.html">potíže s přívodem vody</a>.</li><li>Při mytí: pokud v komoře zůstala studená voda, uveďte také zvolený program a případnou <a href="/mycka-neohriva-vodu.html">poruchu ohřevu</a>.</li><li>Před koncem: pokud nad filtrem zůstala voda, popište <a href="/mycka-nevypousti-vodu.html">problém s odtokem</a>.</li></ul><p>V Praze 8 jsme u myčky Bosch s chybami E24 a E23 našli sklo ve vypouštěcím čerpadle. Po výměně čerpadla stála dokončená oprava 2 860 Kč. <a href="/realizace.html#bosch-mycka-e24-e23-sklo-praha-8">Dokumentovaný případ</a> ukazuje, proč je důležité rozlišit fázi programu a konkrétní kód. Nejde o cenu každé opravy.</p>',
 'mycka-nenapousti-vodu.html':'<h2>Myčka po zapnutí stále čerpá, ale nenapouští?</h2><p>Pokud se vypouštěcí čerpadlo nezastaví, může být aktivní ochrana proti úniku vody. U některých myček Bosch se v takové situaci zobrazuje <a href="/mycka-bosch-e15.html">chyba E15</a>. V Praze 6 jsme u myčky Bosch s E15 zjistili netěsnost u vany a vyměnili těsnění. Cena této zakázky byla 2 640 Kč; konkrétní příčinu je vždy nutné ověřit.</p><p>Při podezření na únik zavřete přístupný přívod vody a myčku znovu nepoužívejte. Při <a href="/servis-mycek-praha.html">objednání servisu myčky v Praze</a> uveďte, zda se problém objevil hned po zapnutí nebo až po předchozím mytí.</p><h2 id="gorenje-pritok-vody">Myčka Gorenje nenapouští vodu: dva doložené případy</h2><p>U jedné myčky Gorenje technik zjistil vadný elektromagnetický ventil na přívodní hadici. Po výměně otestoval celý mycí cyklus a napouštění opět fungovalo. <a href="https://elektrospecialist.info/pripady/oprava-mycky-gorenje-nenapousti-vodu.html">Průběh opravy a fotodokumentace</a>.</p><p>U jiné myčky Gorenje v Praze 8 s hlášením F54 byla příčinou závada přívodní hadice. Technik ji vyměnil a oprava trvala 50 minut. <a href="https://elektrospecialist.info/pripady/oprava-mycky-gorenje-f54-praha-8.html">Doložená oprava F54 v Praze 8</a>. Kód i příčinu je nutné ověřit podle konkrétního modelu; výměna hadice není univerzální řešení. Při <a href="/servis-mycek-praha.html">poptávce opravy myčky v Praze</a> uveďte model, přesné hlášení a fázi programu.</p>',
 'servis-pracek-praha.html':'<h2 id="pracka-bosch-praha">Oprava pračky Bosch v Praze a okolí</h2><p>Co se stalo jako první? Když pračka nenabrala vodu, podívejte se na <a href="/pracka-bosch-e17.html">hlášení E17 nebo F17</a>. Pokud po praní zůstala voda v bubnu, přečtěte si vysvětlení <a href="/pracka-bosch-e18.html">kódu E18</a>. Při objednání uveďte přesné hlášení a celé označení E-Nr. včetně číslic za lomítkem.</p><details><summary>Kolik stála oprava pračky Bosch s hlášením o filtru v Jesenici?</summary><p>V Jesenici u Prahy se upozornění vracelo i po vyčištění filtru. Pračka se poté zastavila a dvířka zůstala zamčená. Po zásahu opět fungovala. Celá zakázka stála 1 500 Kč. <a href="/realizace.html#bosch-pracka-hlaseni-filtru-jesenice">Záznam ze 12. prosince</a> neuvádí konkrétní kód ani vyměněný díl. Cenu pro váš model potvrdíme před opravou.</p></details><h2>Kdy pračka potřebuje opravu odtoku a kdy pohonu?</h2><p>Pokud je v bubnu voda, popište nejdřív <a href="/pracka-nevypousti-vodu.html">problém s vypouštěním</a>. Pokud je buben prázdný a prádlo zůstalo mokré, je důležité, zda se buben otáčel při praní a zda se rozběhl při <a href="/pracka-neodstreduje.html">odstřeďování</a>.</p><p>U pračky LG v Praze 12 s hlášením <a href="/pracka-lg-oe.html">OE</a> blokovala čerpadlo mince. U pračky v <a href="/opravy-spotrebicu-praha-7.html#oprava-v-okoli">Praze 7</a> naopak stačilo vyměnit háček dvířek a původní zámek zůstal na místě.</p>',
 'servis-mycek-praha.html':'<h2>Oprava myčky Bosch nebo Siemens v Praze</h2><p>Uveďte celý údaj E-Nr. včetně číslic za lomítkem a přesný kód z displeje. U myčky Bosch v <a href="/opravy-spotrebicu-praha-6.html#oprava-v-okoli">Praze 6</a> znamenalo hlášení E15 zásah kvůli netěsnosti. V <a href="/opravy-spotrebicu-praha-20.html#oprava-v-okoli">Horních Počernicích</a> u myčky Bosch s <a href="/mycka-bosch-e19.html">chybou E19</a> technik měnil ventil a myčku vyčistil. <a href="/realizace.html#bosch-mycka-e19-ventil-praha-20">Prohlédněte si průběh této opravy v Praze 20</a>. Stejný kód u jiného modelu nemusí znamenat vadný ventil; cenu proto nelze určit jen podle značky.</p><p>Pokud <a href="/mycka-nemyje-nadobi.html">myčka špatně myje</a> a program doběhne, napište, zda zbytky jídla zůstávají jen v jednom koši. Když se program zastaví s vodou na dně, popište <a href="/mycka-nevypousti-vodu.html">odtok vody</a>.</p>',
 'mycka-nemyje-nadobi.html':'<h2>Kolik stojí oprava myčky, která špatně myje?</h2><p>V pražském <a href="/cena-opravy-mycek.html">ceníku oprav myček</a> začíná čištění filtrů a trysek na 990 Kč. Pokud technik zjistí závadu oběhového čerpadla, jeho výměna začíná na 2 790 Kč. Jde o dvě různé možnosti, ceny se automaticky nesčítají.</p><p>Oběhové čerpadlo zajišťuje proudění vody při mytí. Vypouštěcí čerpadlo odvádí použitou vodu. Pro volbu dalšího postupu je proto důležité, zda po skončení programu zůstala v myčce voda.</p>'
 };

 let pages=0,areas=0;
 for(const f of await readdir(dest,{recursive:true})){
  if(!f.endsWith('.html')||/(^|\/)(admin|login|test|preview|private)([./-]|$)/i.test(f))continue;
  const path=resolve(dest,f);let h=await readFile(path,'utf8');
  if(!/<\/head>/i.test(h)||!/<\/body>/i.test(h)||/http-equiv=["']refresh/i.test(h))continue;
  if(f==='servis-pracek-praha.html'){
   const evidence=await readFile(resolve(dest,'realizace.html'),'utf8');
   if(!evidence.includes('id="bosch-pracka-hlaseni-filtru-jesenice"')||!['pracka-bosch-e17.html','pracka-bosch-e18.html','realizace.html'].every(n=>indexed.has(url.origin+'/'+n)))throw Error('Missing Bosch washer guide or service record');
  }
  if(f==='pracka-bosch-e17.html'||f==='pracka-bosch-e18.html'){
   const link='<p><a href="/servis-pracek-praha.html#pracka-bosch-praha">Servis praček Bosch v Praze a příklad ceny opravy v Jesenici</a></p>';
   h=h.replace(/<\/h1>/i,m=>m+link);
   pragueUpdated.add(f);
  }
  if(typeof serviceHelp[f]==='string'){
   const content='<section id="rozhodnuti-o-oprave"><div class="wrap article">'+serviceHelp[f]+'</div></section>';
   const before=f==='mycka-nemyje-nadobi.html'?'<section class="soft" id="objednani-praha">':'<section class="soft es-find" id="vyber-zavady">';
   h=h.includes(before)?h.replace(before,content+before):h.replace('</main>',content+'</main>');
   pragueUpdated.add(f);
  }
  // Match source references to the appliance and connect the existing dryer guides.
  if(f==='servis-pracek-praha.html'){
   const before=h;
   h=h.replace('<a href="https://www.bosch-home.com/cz/servis/podpora/chyby-mycky-nadobi-prehled">Bosch – myčky</a>, ','');
   if(h!==before)pragueUpdated.add(f);
  }
  if(f==='servis-mycek-praha.html'){
   const before=h;
   h=h.replace(/<p>Podklady: <a href="https:\/\/www\.bosch-home\.com\/cz\/servis\/podpora\/chyby-mycky-nadobi-prehled">Bosch – myčky<\/a>,[\s\S]*?<\/p>/,'<p>Podklady výrobce: <a href="https://www.bosch-home.com/cz/servis/podpora/chyby-mycky-nadobi-prehled">Bosch – chybové kódy myček</a> · <a href="https://support.electrolux.cz/support-articles/article/chybova-hlaseni-zobrazovana-myckami-nadobi-electrolux">Electrolux – chybová hlášení myček</a>.</p>');
   if(h!==before)pragueUpdated.add(f);
  }
  if(f==='susicka-hlasi-plnou-nadrzku.html'){
   const before=h;
   h=h.replace('Ověříme odvod kondenzátu, čerpadlo a snímání hladiny. Uveďte, zda se voda vůbec dostává do nádržky.','Ověříme odvod kondenzátu, čerpadlo a snímání hladiny. Uveďte, zda se voda vůbec dostává do nádržky, jestli je používán přímý odtok a v jaké fázi sušení se kontrolka rozsvítila. U příslušných modelů Electrolux si přečtěte <a href="/susicka-electrolux-e20.html">význam hlášení E20 nebo C2</a>. Samotná kontrolka neprokazuje vadné čerpadlo. Při úniku vody sušičku znovu nepoužívejte.');
   if(h!==before)pragueUpdated.add(f);
  }
  if(f==='susicka-nesusi.html'){
   const before=h;
   h=h.replace('Prověříme proudění vzduchu, teplotní průběh a čidla. Uveďte, zda je sušička s tepelným čerpadlem.','Prověříme proudění vzduchu, teplotní průběh a čidla. Uveďte, zda je sušička s tepelným čerpadlem. Pokud se cyklus ukončí předčasně, poznamenejte si jeho poslední zobrazený čas. Jestliže prádlo zůstává mokré a současně svítí <a href="/susicka-hlasi-plnou-nadrzku.html">kontrolka nádržky</a>, sdělte oba příznaky. U modelů Bosch s příslušnými kódy pomůže rozlišit <a href="/susicka-bosch-e01.html">E01 nebo E02</a> od závady ohřevu.');
   if(h!==before)pragueUpdated.add(f);
  }
  const district=f.match(/^opravy-spotrebicu-praha-(\d+)\.html$/);
  if(district){
   const d=Number(district[1]),[area,wash,dish]=local[d-1];
   const title='Opravy praček a myček Praha '+d+' | '+area+' a okolí';
   const intro=h.match(/Lokality: ([^<"]+)/)?.[1];
   const desc='Servis praček a myček u vás doma v Praze '+d+' ('+area+' a okolí). Ceny oprav, objednání technika a konzultace na čísle 770 644 383.';
   const book=key=>'/'+f+'?spotrebic='+key+'#request';
   const cards=routes.slice(0,2).map(([key,label,price,link],i)=>'<article id=\"'+key+'-servis\"><h3>'+label+' v Praze '+d+'</h3><p>'+(i?dish:wash)+'</p>'+tip(d,i)+'<p><a href="'+book(key)+'">Objednat '+(i?'opravu myčky':'opravu pračky')+'</a> · <a href="/cena-opravy-'+price+'.html">'+link+'</a></p></article>').join('');
   const extra=routes.slice(2).map(([key,label,price,link,slug])=>'<li><a href="'+book(key)+'">'+label+'</a> · <a href="/cena-opravy-'+price+'.html">Ceník</a>'+(indexed.has(url.origin+'/'+slug+'.html')?' · <a href="/'+slug+'.html">'+link+'</a>':'')+'</li>').join('');
   const block='<h2 id="servis-obvod">Servis praček a myček – Praha '+d+'</h2><div class="es-local">'+cards+'</div><details class="es-more"><summary>Sušičky, trouby a indukční desky v Praze '+d+'</summary><ul>'+extra+'</ul></details>';
   h=h.replace(/<title>[^<]*<\/title>/,'<title>'+title+'</title>').replace(/<meta (?:name="description"|property="og:description") content="[^"]*"/g,m=>m.replace(/content="[^"]*"/,'content="'+desc+'"')).replace(/<meta property="og:title" content="[^"]*"/,'<meta property="og:title" content="'+title+'"')
    .replace(/<h1>Servis domácích spotřebičů Praha \d+<\/h1>/,'<h1>Opravy praček a myček Praha '+d+'</h1>')
    .replace(/<p class="intro">Poptávka opravy domácích spotřebičů[^<]*<\/p>/,()=>'<p class="intro">Opravujeme také sušičky, trouby a indukční desky.'+(intro?' Lokality: '+intro:'')+'</p>')
    .replace(/<h2>Objednání výjezdu – Praha /,block+'<h2>Objednání výjezdu – Praha ')
    .replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(m,j)=>{const a=JSON.parse(j),page=a['@graph']?.find(p=>p['@type']==='WebPage');if(!page)return m;page.name=title;page.description=desc;return '<script type="application/ld+json">'+JSON.stringify(a).replace(/</g,'\\u003c')+'</script>'});
   const visits={
    9:'Prosek, Střížkov nebo Vysočany? U domů s více vstupy nám kromě čísla domu napište, ze které ulice je přístup k vašemu vchodu.',
    13:'V Nových Butovicích a na Lužinách doplňte ke jménu na zvonku i číslo vchodu. U sestavy pračky se sušičkou uveďte, který spotřebič potřebuje opravu.',
    17:'Uveďte, zda je adresa v Řepích nebo ve Zličíně. Pokud jde o byt bez výtahu, připište patro a zda je potřeba přístup ke spotřebiči zezadu.',
    18:'Při objednání v Letňanech a Čakovicích uveďte ulici i číslo domu. Pokud se do domu vstupuje přes vrátnici, napište, kdo technika převezme.',
    19:'Pro výjezd do Kbel, Vinoře nebo Satalic doplňte přesnou část obce. U více budov na jednom pozemku upřesněte, ve které je spotřebič.',
    21:'V Újezdu nad Lesy, Klánovicích, Kolodějích a Běchovicích uveďte vedle ulice i název lokality. Pokud je přístup z jiné ulice, připište ji do poznámky.'
   };
   if(visits[d]){
    h=h.replace('<div class="es-local">','<p>'+visits[d]+'</p><div class="es-local">');
    if(!indexed.has(url.origin+'/'+f)&&h.includes('rel="canonical" href="'+url.origin+'/'+f+'"')&&h.includes('id="servis-obvod"')){
     h=h.replace('<meta name="robots" content="noindex,follow">','<meta name="robots" content="index,follow">');
     indexed.add(url.origin+'/'+f);locs.push(url.origin+'/'+f);
    }
   }
   if(!h.includes('id="servis-obvod"')||!h.includes('id="request"')||!indexed.has(url.origin+'/'+f))throw Error('District form or indexing missing '+f);
   areas++;pragueUpdated.add(f);
  }
  if(/^servis-(pracek|mycek|susicek|trub|indukcnich-desek)-praha\.html$/.test(f)){
   const selection='<p><a href="/servis-praha-obvody.html#volba-obvodu">Vybrat výjezd podle adresy v Praze 1–22</a></p>';
   if(/^servis-(pracek|mycek)-/.test(f)){
    const kind=f.startsWith('servis-pracek')?'pracka':'mycka';
    const picker='<details class="es-more"><summary>Vybrat pražský obvod pro opravu '+(kind==='pracka'?'pračky':'myčky')+'</summary><nav class="es-areas" aria-label="Oblasti výjezdu">'+local.map(([a],i)=>'<a href="/'+name(i+1)+'#'+kind+'-servis">Praha '+(i+1)+' · '+a+'</a>').join('')+'</nav></details>';
    h=h.replace('<h2 id="es-souvisejici">Jak se závada projevuje?</h2>',m=>m+picker);
   }else h=h.replace('<h2 id="es-souvisejici">Jak se závada projevuje?</h2>',m=>m+selection);
  }
  if(f==='servis-praha-obvody.html'){
   h=h.replace(/<h2>Kde v Praze opravujeme\?<\/h2>/,'<h2 id="volba-obvodu">Vyberte oblast výjezdu</h2><nav class="es-areas" aria-label="Servis v Praze podle obvodu">'+local.map(([a],i)=>'<a href="/'+name(i+1)+'">Praha '+(i+1)+' · '+a+'</a>').join('')+'</nav><h2>Kde v Praze opravujeme?</h2>');
   pragueUpdated.add(f);
  }
  h=h.replace('</head>',css+'</head>');
  let paired=false;
  h=h.replace(/<div class="buttons(?: [^"]*)?">((?:(?!<div\b)[\s\S])*?)<\/div>/gi,(m,inside)=>{
   
   if(!inside.includes('tel:+420770644383')&&!inside.includes('wa.me/420770644383'))return m;
   paired=true;
   let b=inside.replace(/<a\b[^>]*href="tel:\+420770644383"[^>]*>[^<]*<\/a>/i,t=>t.replace(/>[^<]*<\/a>/,'>770 644 383</a>'));
   if(!b.includes('tel:+420770644383'))b+=tel;
   if(!b.includes('wa.me/420770644383'))b+=wa;
   return m.slice(0,m.indexOf('>')+1).replace('class="buttons','class="buttons es-pair')+b+'</div>';
  });
  if(!paired){
   const row='<div class="buttons es-pair">'+tel+wa+'</div>';
   h=/<\/h1>/i.test(h)?h.replace(/<\/h1>/i,m=>m+row):h.replace(/<\/body>/i,'<div class="wrap">'+row+'</div></body>');
  }
  if(!h.includes('href="https://wa.me/420770644383"')||!h.includes('href="tel:+420770644383"'))throw Error('Missing contact '+f);
  await writeFile(path,h);pages++;
 }
 console.log('Verified public contacts: '+pages+' pages, '+areas+' Prague districts');
}

// Homepage: connect actual documented repairs to the relevant service and booking.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const p=resolve(dest,'index.html'), h=await readFile(p,'utf8'), portfolio=await readFile(resolve(dest,'realizace.html'),'utf8');
 const old="<p>Podívejte se na příklady oprav domácích spotřebičů, které zde postupně zveřejňujeme.</p>", replacement="<p>Porovnejte skutečné servisní zásahy v Praze podle příznaku, nikoli jen podle značky. U každé zakázky najdete její konkrétní průběh a cenu; nejde o paušální ceník.</p><ul><li><a href=\"/realizace.html#candy-odtok-liben-praha-8\">Pračka Candy v Libni</a>: výměna vypouštěcího čerpadla a nasazení pružiny manžety, celkem 2 260 Kč. <a href=\"/servis-pracek-praha.html\">Opravy praček v Praze</a>.</li><li><a href=\"/realizace.html#bosch-mycka-zamek-dvirek-kobylisy\">Myčka Bosch v Kobylisích</a>: výměna zámku dvířek za 1 860 Kč. <a href=\"/servis-mycek-praha.html\">Servis myček v Praze</a>.</li><li><a href=\"/realizace.html#beko-susicka-tesneni-praha-6\">Sušička Beko v Praze 6</a>: výměna předního těsnění bubnu za 2 245 Kč. <a href=\"/servis-susicek-praha.html\">Servis sušiček v Praze</a>.</li><li><a href=\"/realizace.html#amica-trouba-praha-10\">Trouba Amica v Záběhlicích</a>: výměna přepínače funkcí za 2 800 Kč. <a href=\"/servis-trub-praha.html\">Servis elektrických trub v Praze</a>.</li></ul><p>Při <a href=\"/#callback\">objednání opravy</a> uveďte model, příznak a adresu; <a href=\"/servis-praha-obvody.html#volba-obvodu\">vyberte oblast Praha 1–22</a>.</p>";
 const ids=['candy-odtok-liben-praha-8','bosch-mycka-zamek-dvirek-kobylisy','beko-susicka-tesneni-praha-6','amica-trouba-praha-10'];
 if(h.split(old).length===2&&ids.every(id=>portfolio.includes('id="'+id+'"'))&&h.includes('id="callback"')&&['servis-pracek-praha.html','servis-mycek-praha.html','servis-susicek-praha.html','servis-trub-praha.html','servis-praha-obvody.html','realizace.html'].every(f=>locs.includes(url.origin+'/'+f))){
  await writeFile(p,h.replace(old,replacement));pragueUpdated.add('');
 }else console.warn('Homepage case links not changed: verify anchor, evidence and indexable targets');
}

// December 30: align service-area copy with the published Prague district catalogue.
const december30EditorialPages=new Set();
if(production&&url.origin==='https://elektrospecialist.cz'){
 const routes=[
  ['servis-pracek-praha.html','Praha 1–10 i další městské části hlavního města. Konkrétní místo a způsob předání či výjezdu si domluvíme individuálně.','Opravujeme pračky v Praze 1–22 a okolí. <a href="/servis-praha-obvody.html#volba-obvodu">Vyberte oblast výjezdu podle adresy</a>. Při objednání uveďte ulici, model pračky a zda lze ke spotřebiči bezpečně přistoupit; termín potvrdíme při domluvě.'],
  ['servis-mycek-praha.html','Praha 1–10 a další městské části. Uveďte přesnou městskou část, model a typ instalace. Termín potvrdíme při objednání.','Servis myček zajišťujeme v Praze 1–22 a okolí. <a href="/servis-praha-obvody.html#volba-obvodu">Vyberte pražský obvod</a> a uveďte adresu, model a typ instalace (vestavná nebo volně stojící myčka). Termín potvrdíme při objednání.'],
  ["servis-susicek-praha.html","Praha 1–10 a další městské části. Uveďte přesnou městskou část, model a typ instalace. Termín potvrdíme při objednání.","Servis sušiček zajišťujeme v Praze 1–22 a okolí. <a href=\"/servis-praha-obvody.html#volba-obvodu\">Vyberte oblast výjezdu</a>. K adrese a modelu doplňte, zda je sušička samostatně nebo nad pračkou a zda kondenzát odtéká hadicí či do nádržky. Termín potvrdíme při objednání."],
  ["servis-trub-praha.html","Praha 1–10 a další městské části. Uveďte přesnou městskou část, model a typ instalace. Termín potvrdíme při objednání.","Elektrické trouby opravujeme v Praze 1–22 a okolí. <a href=\"/servis-praha-obvody.html#volba-obvodu\">Vyberte oblast výjezdu</a>. Uveďte adresu, model, zda jde o vestavnou troubu a který režim ohřevu nefunguje. Termín potvrdíme při objednání."],
  ["servis-indukcnich-desek-praha.html","Praha 1–10 a další městské části. Uveďte přesnou městskou část, model a typ instalace. Termín potvrdíme při objednání.","Servis indukčních desek zajišťujeme v Praze 1–22 a okolí. <a href=\"/servis-praha-obvody.html#volba-obvodu\">Vyberte oblast výjezdu</a>. Uveďte adresu, model a zda nefunguje jedna varná zóna nebo celá deska; připojte případný chybový kód. Termín potvrdíme při objednání."]
 ];
 const hub=await readFile(resolve(dest,'servis-praha-obvody.html'),'utf8');
 if(hub.includes('id="volba-obvodu"')&&locs.includes(url.origin+'/servis-praha-obvody.html')){
  for(const [name,old,replacement] of routes){
   const path=resolve(dest,name),h=await readFile(path,'utf8');
   if(h.split(old).length!==2){console.warn('December 30: area copy not changed '+name);continue;}
   let updated=h.replace(old,replacement);
   // Remove the redundant link to the current washer page, only within its advice section.
   if(name==='servis-pracek-praha.html'){
    updated=updated.replace(/(<section\b[^>]*id="prakticke-rady"[^>]*>)([\s\S]*?)(<\/section>)/,(whole,start,body,end)=>start+body.replace('<a href="servis-pracek-praha.html">Servis praček v Praze</a> · ','')+end);
   }
   await writeFile(path,updated);december30EditorialPages.add(name);
  }
 }
}

// December 30: remove duplicate washer guide navigation from the general service homepage.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const p=resolve(dest,'index.html'),h=await readFile(p,'utf8');
 const block=/<section\b[^>]*id="prakticke-rady"[^>]*>[\s\S]*?<\/section>/g;
 const matches=[...h.matchAll(block)];
 const targets=['poradna.html','cena-opravy-pracky.html','chybove-kody-spotrebicu.html','podminky-servisu.html','kontakt-firma.html'];
 if(matches.length===1&&matches[0][0].includes('Praktické rady k poruchám praček')&&h.includes('id="poruchy-spotrebicu"')&&h.includes('id="callback"')&&targets.every(f=>locs.includes(url.origin+'/'+f))){
  const section='<section class="soft" id="prakticke-rady"><div class="wrap"><h2>Jak vybrat správnou servisní radu</h2><p>Stejný příznak může mít u různých spotřebičů jinou příčinu: voda v pračce po praní, voda v myčce po mytí a plná nádržka sušičky vyžadují odlišné posouzení. Začněte výběrem typu spotřebiče v <a href="#poruchy-spotrebicu">přehledu závad níže</a>. Zapište si, při které fázi programu potíže vznikají, a případný kód opište přesně, včetně písmen. Podle těchto údajů lze lépe připravit servisní návštěvu.</p><p><a href="/poradna.html">Poradna pro domácí spotřebiče</a> · <a href="/chybove-kody-spotrebicu.html">Chybové kódy podle značky</a> · <a href="/cena-opravy-pracky.html">Cena opravy pračky</a> · <a href="/podminky-servisu.html">Podmínky diagnostiky a opravy</a> · <a href="/kontakt-firma.html">Kontakt na servis</a> · <a href="#callback">Poptat opravu</a></p></div></section>';
  await writeFile(p,h.replace(block,section));december30EditorialPages.add('');
 }else console.warn('December 30: homepage guide deduplication skipped: verify existing sections and targets');
}

// December 30: fill the missing washer symptom summary and make the service area explicit.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const p=resolve(dest,'index.html'),h=await readFile(p,'utf8');
 const targets=['servis-pracek-praha.html','servis-pracek-stredocesky-kraj.html','pracka-nevypousti-vodu.html','pracka-neodstreduje.html','pracka-hluci.html'];
 const old=/<h3><a href="\/?servis-pracek-praha\.html">Pračky<\/a><\/h3>\s*<p><a href="\/?servis-pracek-stredocesky-kraj\.html">Středočeský kraj<\/a><\/p>/g;
 if([...h.matchAll(old)].length===1&&targets.every(n=>locs.includes(url.origin+'/'+n))){
  for(const n of targets)await readFile(resolve(dest,n),'utf8');
  const next=h.replace(old,'<h3><a href="/servis-pracek-praha.html">Pračky</a></h3><p>Pračka nedokončí praní, <a href="/pracka-nevypousti-vodu.html">nevypouští vodu</a>, <a href="/pracka-neodstreduje.html">neodstřeďuje</a> nebo při ždímání <a href="/pracka-hluci.html">nezvykle hlučí</a>?</p><p><a href="/servis-pracek-praha.html">Praha</a> · <a href="/servis-pracek-stredocesky-kraj.html">Středočeský kraj</a></p>');
  await writeFile(p,next);december30EditorialPages.add('');
  console.log('Homepage washer card: verified links and symptom summary added');
 }else console.warn('Homepage washer card: skipped, verify source or indexed targets');
}

// December 30: link the existing dishwasher card to specific, indexable symptom guides.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const p=resolve(dest,'index.html'),h=await readFile(p,'utf8');
 const targets=['mycka-nemyje-nadobi.html','mycka-nevypousti-vodu.html','mycka-tece.html'];
 const old="<p>Myčka nedokončuje program, zanechává špinavé nádobí, nevypouští vodu nebo teče?</p>";
 if(h.split(old).length===2&&targets.every(n=>locs.includes(url.origin+'/'+n))){
  for(const n of targets)await readFile(resolve(dest,n),'utf8');
  await writeFile(p,h.replace(old,"<p>Myčka nedokončuje program, <a href=\"/mycka-nemyje-nadobi.html\">špatně myje nádobí</a>, <a href=\"/mycka-nevypousti-vodu.html\">nevypouští vodu</a> nebo <a href=\"/mycka-tece.html\">teče</a>? Při objednání uveďte, ve které fázi programu závada nastává.</p>"));december30EditorialPages.add('');
  console.log('Homepage dishwasher card: linked symptom guides');
 }else console.warn('Homepage dishwasher card: skipped, verify source or indexed targets');
}

// December 30: link generated symptom guides only after production indexability is established.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const p=resolve(dest,'index.html');let h=await readFile(p,'utf8');
 const cards=[
  [
    "<p>Sušička nesuší, zastavuje se, hlučí nebo ukazuje plnou nádržku?</p>",
    "<p>Sušička <a href=\"/susicka-nesusi.html\">nesuší</a>, <a href=\"/susicka-netoci-bubnem.html\">netočí bubnem</a>, hlučí nebo <a href=\"/susicka-hlasi-plnou-nadrzku.html\">hlásí plnou nádržku</a>? Při objednání uveďte, zda se cyklus zastaví předčasně, nebo doběhne s vlhkým prádlem.</p>",
    [
      "susicka-nesusi.html",
      "susicka-netoci-bubnem.html",
      "susicka-hlasi-plnou-nadrzku.html"
    ]
  ],
  [
    "<p>Trouba nepeče rovnoměrně, nedosahuje teploty, nejde zapnout nebo nefunguje ventilátor?</p>",
    "<p>Trouba <a href=\"/trouba-pece-nerovnomerne.html\">peče nerovnoměrně</a>, <a href=\"/trouba-nehreje.html\">nehřeje</a>, nejde zapnout nebo <a href=\"/trouba-nefunguje-ventilator.html\">nefunguje horkovzduch</a>? Uveďte, který režim ohřevu selhává.</p>",
    [
      "trouba-pece-nerovnomerne.html",
      "trouba-nehreje.html",
      "trouba-nefunguje-ventilator.html"
    ]
  ],
  [
    "<p>Indukční deska nerozpoznává nádobí, nefunguje varná zóna, vypíná se nebo hlásí chybu?</p>",
    "<p>Indukční deska <a href=\"/indukce-nerozpozna-nadobi.html\">nerozpoznává nádobí</a>, <a href=\"/indukce-nehreje.html\">neohřívá</a> nebo <a href=\"/indukce-se-vypina.html\">se sama vypíná</a>? Při objednání upřesněte, zda potíže postihují jednu zónu, nebo celou desku.</p>",
    [
      "indukce-nerozpozna-nadobi.html",
      "indukce-nehreje.html",
      "indukce-se-vypina.html"
    ]
  ]
];
 let changed=0;
 for(const [old,replacement,targets] of cards){
  if(h.split(old).length!==2||!targets.every(n=>locs.includes(url.origin+'/'+n))){console.warn('Homepage additional symptom card skipped: '+targets[0]);continue;}
  for(const n of targets)await readFile(resolve(dest,n),'utf8');
  h=h.replace(old,replacement);changed++;
 }
 if(changed){await writeFile(p,h);december30EditorialPages.add('');console.log('Homepage additional symptom cards: '+changed);}
}

// Actual local service updates: city forms, service-area clarification and visit windows.
const isDecember17ServiceUpdate = loc => url.origin==='https://elektrospecialist.cz' && /^(?:\/|\/mesto-.+-servis-(?:pracek|mycek|susicek|trub|indukcnich-desek)\.html|\/servis-(?:spotrebicu-brno|mesta|praha-obvody|(?:pracek|mycek|susicek|trub|indukcnich-desek)-(?:praha|stredocesky-kraj))\.html|\/opravy-spotrebicu-praha-\d+\.html)$/.test(new URL(loc).pathname);
if(production){await writeFile(resolve(dest,'robots.txt'),['*','Googlebot','Googlebot-Image','Google-Extended','Bingbot','SeznamBot','OAI-SearchBot','GPTBot','PerplexityBot'].map(a=>'User-agent: '+a+'\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /private/\nDisallow: /login\n').join('\n')+'\nSitemap: '+url.origin+'/sitemap.xml\n');
await writeFile(resolve(dest,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+locs.map(l=>'<url><loc>'+xml(l)+'</loc>'+(december30EditorialPages.has(l.slice(url.origin.length+1))?'<lastmod>2026-12-30</lastmod>':pragueUpdated.has(l.slice(url.origin.length+1))?'<lastmod>2026-12-29</lastmod>':url.origin==='https://elektrospecialist.cz'&&december28EditorialPages.has(l.slice(url.origin.length+1))?'<lastmod>2026-12-28</lastmod>':url.origin==='https://elektrospecialist.cz'&&december27EditorialPages.has(l.slice(url.origin.length+1))?'<lastmod>2026-12-27</lastmod>':url.origin==='https://elektrospecialist.cz'&&(l===url.origin+'/'||december25EditorialPages.has(l.slice(url.origin.length+1)))?((l.endsWith('/cena-opravy-mycek.html')||december26EvidencePages.has(l.slice(url.origin.length+1)))?'<lastmod>2026-12-26</lastmod>':'<lastmod>2026-12-25</lastmod>'):(url.origin==='https://elektrospecialist.cz'&&(verifiedDecember24Cases.has(l.slice(url.origin.length+1))||l.endsWith('/mycka-bosch-e15.html')))?'<lastmod>2026-12-24</lastmod>':url.origin==='https://elektrospecialist.cz'&&updatedDistrictPages.has(l.slice(url.origin.length+1))?'<lastmod>2026-12-20</lastmod>':isDecember17ServiceUpdate(l)?'<lastmod>2026-12-17</lastmod>':pragueCaseCards[l.slice(url.origin.length+1)]?'<lastmod>2026-12-13</lastmod>':(refreshedDecember12.has(l.slice(url.origin.length+1))||priorityEvidencePages.has(l.slice(url.origin.length+1)))?'<lastmod>2026-12-12</lastmod>':(updatedSymptomGuides.has(l.slice(url.origin.length+1))||serviceCaseGuides.has(l.slice(url.origin.length+1)))?'<lastmod>2026-12-10</lastmod>':(l===url.origin+'/'||l.endsWith('/mycka-bosch-e15.html')||l.endsWith('/pracka-bosch-e18.html')||["cena-opravy-pracky.html","pracka-nevypousti-vodu.html","pracka-neodstreduje.html","pracka-tece.html","pracka-neohriva-vodu.html","pracka-hluci.html","pracka-nejde-zapnout.html","pracka-nenapousti-vodu.html","pracka-hlasi-chybu.html"].some(f=>l.endsWith('/'+f)))?'<lastmod>2026-12-05</lastmod>':'')+'</url>').join('\n')+'\n</urlset>\n');
}else{await rm(resolve(dest,'sitemap.xml'),{force:true});}
console.log('Production build: '+locs.length+' indexable pages; canonical duplicates excluded.');


// Measurement is restricted to the verified CZ production site.
function initAdsMeasurement(){
  if(!['elektrospecialist.cz','www.elektrospecialist.cz'].includes(location.hostname)||window.esAdsInitialized)return;
  window.esAdsInitialized=true;
  const key='es.ads.choice.v1', account='AW-11019931350';
  let choice='',loaded=false,phoneSent=false;
  try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.until>Date.now())choice=saved.choice;}catch{}
  const gtag=function(){(window.dataLayer=window.dataLayer||[]).push(arguments);};
  function enable(){
    if(loaded){gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted'});return;}
    loaded=true;
    gtag('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted'});
    gtag('js',new Date());
    gtag('config',account,{allow_enhanced_conversions:false,allow_ad_personalization_signals:false,send_page_view:false});
    const script=document.createElement('script');
    script.async=true;
    script.src='https://www.googletagmanager.com/gtag/js?id='+account;
    document.head.append(script);
  }
  const panel=document.createElement('section');
  panel.setAttribute('aria-label','Měření reklamy');
  panel.style.cssText='position:fixed;bottom:calc(78px + env(safe-area-inset-bottom));left:12px;z-index:2147483600;background:white;color:#142d40;box-sizing:border-box;width:min(385px,calc(100vw - 24px));max-height:55vh;overflow:auto;padding:16px;border:1px solid #afc1cb;border-radius:14px;box-shadow:0 6px 26px #00263a30;font:14px/1.45 system-ui;text-align:left';
  panel.innerHTML='<strong>Měření reklamy Google Ads</strong><p style="font:inherit;color:inherit;margin:7px 0 12px">S vaším souhlasem použijeme cookies a předáme Googlu údaje o kliknutí na telefon a úspěšném odeslání poptávky. Volbu můžete změnit v zápatí. <a style="color:#075988;text-decoration:underline" href="/ochrana-osobnich-udaju.html">Více informací</a></p><div style="display:flex;gap:8px"></div>';
  for(const [value,title] of [['no','Odmítnout'],['yes','Souhlasím']]){
    const b=document.createElement('button');b.type='button';b.textContent=title;
    b.style.cssText='flex:1;background:#10486b;color:#fff;border:0;border-radius:8px;padding:10px 4px;cursor:pointer;font:600 14px system-ui;min-height:44px';
    b.onclick=()=>{
      choice=value;panel.hidden=true;
      try{localStorage.setItem(key,JSON.stringify({choice,until:Date.now()+15552000000}));}catch{}
      if(value==='yes')enable();
      else if(loaded){
        gtag('consent','update',{ad_storage:'denied',ad_user_data:'denied'});
        for(const c of document.cookie.split(';')){
          const k=c.trim().split('=')[0];if(!/^_gcl_/.test(k))continue;
          for(const d of ['','; Domain=elektrospecialist.cz'])document.cookie=k+'=; Max-Age=0; Path=/'+d;
        }
      }
    };
    panel.lastElementChild.append(b);
  }
  panel.hidden=choice==='no'||choice==='yes';
  document.body.append(panel);
  const settings=document.createElement('button');settings.type='button';settings.textContent='Nastavení cookies';
  settings.style.cssText='display:block;margin:10px auto;padding:10px 14px;background:white;color:#10486b;text-decoration:underline;cursor:pointer;border:0;border-radius:8px;font:14px system-ui';
  settings.onclick=()=>{panel.hidden=false;panel.querySelector('button').focus();};
  (document.querySelector('footer')||document.body).append(settings);
  if(choice==='yes')enable();
  document.addEventListener('click',e=>{
    if(choice!=='yes'||phoneSent||!e.target.closest?.('a[href^="tel:" i]'))return;
    phoneSent=true;
    gtag('event','conversion',{send_to:account+'/6As0CJPcotYdENad24Yp'});
  },true);
  document.addEventListener('es:request-accepted',e=>{
    if(choice==='yes'&&/^[a-f0-9-]{36}$/i.test(e.detail))
      gtag('event','conversion',{send_to:account+'/XFFPCJG1ptYdENad24Yp',transaction_id:e.detail});
  });
}

function mountConsultationBar(){
 if(document.getElementById('es-call'))return;
 const tel='tel:+420770644383';
 const number='770 644 383';
 const style=document.createElement('style');
 style.textContent=`
 body .bottom:has(a[href^="tel:"]){position:static!important;inset:auto!important;box-shadow:none}
 #es-call *{pointer-events:none}
 #es-call span{color:white;line-height:1.2}
 #es-call{position:fixed;width:auto;max-width:none;inset:auto 0 0;z-index:2147483500;display:flex;align-items:center;justify-content:center;gap:15px;margin:0;padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px));box-sizing:border-box;background:linear-gradient(110deg,#a2092a,#ce143b 55%,#af092b);color:white;box-shadow:0 -3px 14px #0003;cursor:pointer;text-decoration:none;font:600 15px/1.2 system-ui,sans-serif;letter-spacing:normal;text-align:left;border:0;border-radius:0}
 #es-call:focus-visible{outline:3px solid white;outline-offset:-5px}
 #es-call:active{filter:brightness(.86)}
 #es-call b{display:block;color:white;font:800 clamp(22px,6.6vw,26px)/1.13 system-ui,sans-serif;letter-spacing:.035em}
 #es-call i{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:white;color:#bc0e32}
 #es-call svg{width:26px;height:26px;animation:es-ring 1.65s ease-in-out infinite}
 @keyframes es-ring{0%,34%,100%{transform:rotate(0)}6%,18%,30%{transform:rotate(-16deg)}12%,24%{transform:rotate(15deg)}}
 @media(prefers-reduced-motion:reduce){#es-call svg{animation:none}}
 @media print{#es-call,#es-call-space{display:none}}
 html{scroll-padding-bottom:calc(78px + env(safe-area-inset-bottom,0px))}
 `;
 const a=document.createElement('a'),space=document.createElement('div');
 a.id='es-call';a.href=tel;
 a.innerHTML='<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24c1.2.4 2.4.6 3.6.6a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.2.2 2.4.6 3.6a1 1 0 0 1-.25 1z"/><path d="M14 3a7 7 0 0 1 7 7m-7-3a3 3 0 0 1 3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></i><span>Bezplatná konzultace<b></b></span>';
 a.querySelector('b').textContent=number;
 space.id='es-call-space';space.setAttribute('aria-hidden','true');
 document.head.append(style);document.body.append(space,a);
 const resize=()=>space.style.height=a.offsetHeight+'px';
 resize();if(window.ResizeObserver)new ResizeObserver(resize).observe(a);
}
if(production&&url.origin==='https://elektrospecialist.cz'){
  const file=resolve(dest,'events.js');
  const js=await readFile(file,'utf8');
  const ok="if(!r.ok||!j.ok)throw Error(j.error||'delivery');";
  if(js.split(ok).length!==2)throw Error('Check callback success hook before release');
  await writeFile(file,js.replace(ok,ok+"document.dispatchEvent(new CustomEvent('es:request-accepted',{detail:id}));"));
  await writeFile(resolve(dest,'es-ads-v1.js'),'('+initAdsMeasurement.toString()+')();');
  await writeFile(resolve(dest,'es-call-v1.js'),'('+mountConsultationBar.toString()+')();');
  for(const name of await readdir(dest,{recursive:true})){
    if(!name.endsWith('.html'))continue;
    const path=resolve(dest,name);let html=await readFile(path,'utf8');
    if(!/<\/body>/i.test(html)||/http-equiv=["']refresh/i.test(html))continue;
    if(name==='ochrana-osobnich-udaju.html')html=html.replace(/Tato verze webu neobsahuje vložené Google Analytics[^<]+/,'Pouze po souhlasu používáme Google Ads k měření reklamy. Google může zpracovat identifikátor reklamního kliknutí, cookies, údaje o zařízení a stránce, kliknutí na telefon a potvrzení odeslání s náhodným ID žádosti. Do události nepřidáváme telefon, adresu ani text poptávky. Souhlas můžete kdykoli odvolat v zápatí (Nastavení cookies). Volbu ukládáme na 180 dní. <a href="https://policies.google.com/technologies/partner-sites?hl=cs">Jak Google používá údaje</a>.');
    await writeFile(path,html.replace(/<\/body>/i,'<script defer src="/es-ads-v1.js"></script><script defer src="/es-call-v1.js"></script></body>'));
  }
}

// Final customer-facing pricing pass, after all regional pages and FAQ markup.
if(production && url.origin==='https://elektrospecialist.cz'){
 const free='Výjezd technika je zdarma. Diagnostika v rámci opravy je zdarma.';
 const cap='V případě, že se oprava ekonomicky nevyplatí nebo se zákazník rozhodne opravu neprovést, činí konečná cena diagnostiky maximálně 1 500 Kč, a to i u vestavných spotřebičů. Konkrétní cena závisí na značce a typu spotřebiče.';
 const summary='Při odmítnutí nebo nerentabilitě opravy stojí diagnostika maximálně 1 500 Kč včetně vestavných spotřebičů.';
 const block='<div class="es-diagnostic-terms" style="box-sizing:border-box;max-width:70rem;margin:16px auto;padding:14px 18px;background:#f1f7fc;color:#16344d;border-left:4px solid #146899;border-radius:6px;font-size:16px;line-height:1.55;text-align:left"><strong style="color:inherit;font-size:inherit">'+free+'</strong><br>'+cap+'</div>';
 const clientPath=resolve(dest,'events.js');
 const client=(await readFile(clientPath,'utf8'))
  .replaceAll('Při odmítnutí opravy může být diagnostika zpoplatněna; její cenu sdělíme před objednáním. Výjezd je zdarma.',summary+' Konkrétní cenu sdělíme před objednáním.')
  .replaceAll('Před sjednáním diagnostiky má zákazník obdržet informaci o případném poplatku za diagnostiku při odmítnutí opravy.',summary);
 if(/zpoplatněna/i.test(client))throw Error('Stale dynamic diagnosis copy');
 await writeFile(clientPath,client);
 const checked=new Set(), risks={}, counts={};let redirects=0;
 function note(key,name){(risks[key]??=[]).push(name)}
 for(const name of await readdir(dest,{recursive:true})){
  if(!/\.html?$/i.test(name))continue;
  const path=resolve(dest,name);let h=await readFile(path,'utf8');
  if(/http-equiv=["']?refresh/i.test(h)){redirects++;continue}
  if(!/<\/body>/i.test(h)){note('fragment',name);continue}
  h=h.replace(/<p class="offer-conditions">Při odmítnutí opravy může být diagnostika zpoplatněna; její cenu sdělíme před objednáním\. Výjezd je zdarma\. /i,block+'<p class="offer-conditions">')
   .replace(/(Diagnostika při odmítnutí opravy<\/t[dh]><td>)[^<]+/gi,'$1Maximálně 1 500 Kč i u vestavných spotřebičů')
   .replace(/Před sjednáním diagnostiky má zákazník obdržet informaci o případném poplatku za diagnostiku při odmítnutí opravy\./g,'Konkrétní cenu diagnostiky sdělíme před objednáním.')
   .replace(/Případný poplatek při odmítnutí opravy sdělíme před objednáním\./gi,summary)
   .replace(/(?:Při odmítnutí(?: opravy)?|Pokud opravu odmítnete,|Pokud se pro opravu nerozhodnete,) (?:může být (?:diagnostika )?zpoplatněna|mohou být účtovány předem sjednané náklady na diagnostiku)[^.<"]{0,110}\./gi,summary)
   .replace(/; Při odmítnutí nebo nerentabilitě/g,'. Při odmítnutí nebo nerentabilitě');
  if(name==='podminky-servisu.html')h=h.replace(/(<h2>Výjezd zdarma a diagnostika zdarma při opravě<\/h2>)<p>[^<]+<\/p>/,'$1'+block);
  if(!h.includes(block)){
   const anchor=[/<p class="offer-conditions">/i,/<\/main>/i,/<footer\b/i,/<\/body>/i].find(re=>re.test(h));
   h=h.replace(anchor,m=>block+m);
  }
  if(!h.replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').includes('17707943')){
   h=h.replace(block,block.replace('</div>','<br><a style="color:#124f80" href="/kontakt-firma.html">Elektro Specialist s.r.o. · IČO 17707943</a></div>'));
  }
  h=h.replace(/(src=["']\/?events\.js)(["'])/g,'$1?v=20261231$2');
  await writeFile(path,h);
  const saved=await readFile(path,'utf8');
  const visible=saved.replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;|\s+/g,' ').replace(/ +/g,' ');
  if(!visible.includes(free)||!visible.includes(cap))throw Error('Missing diagnostic terms '+name);
  if(/(?:diagnostik\w*|odmítnutí)[^.!?]{0,72}(?<!\d)(?<!\d )(?:890|850)\s*Kč/i.test(visible))throw Error('Review old diagnostic fee '+name);
  for(const [key,re] of Object.entries({oldWording:/zpoplatněna|poplatek při odmítnutí|případném poplatku za diagnostiku/i,alwaysOpen:/24\s*\/\s*7|nonstop/i,distance:/1[,.]4\s*km/i,identity:/17707943/,brand:/autorizovan|oficiální servis/i})){
   if(re.test(visible)){counts[key]=(counts[key]||0)+1;if(key!=='identity'&&key!=='brand')note(key,name)}
   else if(key==='identity')note('missingId',name);
  }
  for(const m of saved.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi))JSON.parse(m[1]);
  checked.add(name);
 }
 for(const loc of locs)if(!checked.has(loc.slice(url.origin.length+1)||'index.html'))throw Error('Missing sitemap page '+loc);
 if(!checked.has('podminky-servisu.html'))throw Error('Missing terms');
 // The published diagnostic-terms revision changed the visible content of every
 // verified indexable page (production deploy 74294194, 31 Dec 2026 Prague time).
 // Use that fixed revision date, never the build date; retain newer lastmod values.
 const sitemapPath=resolve(dest,'sitemap.xml');
 const sitemapBefore=await readFile(sitemapPath,'utf8');
 const termsRevision='2026-12-31';
 let dated=0;
 const sitemapAfter=sitemapBefore.replace(/<url><loc>([^<]+)<\/loc>(?:<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>)?<\/url>/g,(_,loc,oldDate)=>{
  dated++;
  const date=oldDate&&oldDate>termsRevision?oldDate:termsRevision;
  return '<url><loc>'+loc+'</loc><lastmod>'+date+'</lastmod></url>';
 });
 if(dated!==locs.length)throw Error('Unexpected sitemap URL count for revision dates: '+dated);
 await writeFile(sitemapPath,sitemapAfter);
 console.log('SEO sitemap: '+dated+' verified indexable pages dated to actual diagnostic-terms revision; newer dates retained.');

 console.log('ES pricing audit '+JSON.stringify({checked:checked.size,sitemap:locs.length,redirects,counts,examples:Object.fromEntries(Object.entries(risks).map(([k,v])=>[k,v.slice(0,4)]))}));
}


// December 31: connect the washer area guide to the existing district directory.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const name='servis-pracek-praha-oblasti.html',p=resolve(dest,name);
 const h=await readFile(p,'utf8');
 const targets=['servis-praha-obvody.html','servis-pracek-praha.html','pracka-nevypousti-vodu.html','pracka-neodstreduje.html'];
 const old='<h2>Co je potřeba pro domluvu</h2>';
 if(!h.includes('id="vyber-prazske-oblasti"')&&h.split(old).length===2&&[name,...targets].every(n=>locs.includes(url.origin+'/'+n))){
  const directory=await readFile(resolve(dest,targets[0]),'utf8');
  const booking=await readFile(resolve(dest,targets[1]),'utf8');
  if(directory.includes('id="volba-obvodu"')&&booking.includes('id="kontakt"')){
   const extra='<h2 id="vyber-prazske-oblasti">Jak najít servis praček pro vaši adresu v Praze 1–22</h2><p>Číslo obvodu nemusí odpovídat číslu poštovní adresy. Pokud si nejste jistí, využijte <a href="/servis-praha-obvody.html#volba-obvodu">přehled pražských obvodů 1–22</a> a při poptávce napište ulici a městskou část. Přehled neoznačuje samostatné provozovny ani negarantuje dostupnost technika.</p><p>Při výběru závady rozlišujte, zda <a href="/pracka-nevypousti-vodu.html">v bubnu zůstává voda</a>, nebo je buben prázdný a <a href="/pracka-neodstreduje.html">pračka neodstřeďuje</a>. Zapište případný chybový kód a model. S těmito údaji můžete <a href="/servis-pracek-praha.html#kontakt">poptat opravu pračky v Praze</a>.</p>';
   await writeFile(p,h.replace(old,extra+old));
   console.log('Washer area guide: verified district directory, symptom and booking links added.');
  }
 }
}


// 1 January 2027: link documented repairs to the relevant local and brand pages.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const entries=[
  ['opravy-spotrebicu-praha-8.html','aeg-e10-praha8-20270101','<section class="soft" id="aeg-e10-praha8-20270101"><div class="wrap"><h2>Praha 8: pračka AEG nedokončila máchání</h2><p>U více než 18 let používané pračky se chyba E10 objevila kvůli nedostatečnému napouštění při máchání. Technik zjistil závadu jednoho ze tří napouštěcích ventilů, vadný ventil vyměnil a ověřil funkci. Zásah trval 90 minut. Zákazník zaplatil 1 697 Kč za tuto konkrétní opravu, nikoli za paušální servis.</p><p>Při podobné závadě v Praze 8 nám sdělte, zda se voda napouští na začátku praní a ve které fázi se objeví kód. Připravte PNC ze štítku. <a href="/pracka-nenapousti-vodu.html">Co znamená nedostatečné napouštění</a> · <a href="https://elektrospecialist.info/pripady/oprava-pracky-aeg-e10-praha-8.html">Fotodokumentace a průběh opravy AEG</a> · <a href="#request">Poptat servis v Praze 8</a>.</p></div></section>',['pracka-nenapousti-vodu.html']],
  ['servis-susicek-aeg-electrolux.html','aeg-pohon-20270101','<section class="soft" id="aeg-pohon-20270101"><div class="wrap"><h2>Oprava pohonu sušičky AEG T8DFE68SC</h2><p>V Praze 8 se u tohoto modelu s tepelným čerpadlem zastavil buben. Technik identifikoval prasklý řemen, vyměnil jej na místě a sušička opět fungovala. Oprava trvala nejvýše 90 minut. Doba platí pouze pro popsaný zásah.</p><h3>Proč potřebujeme celé PNC?</h3><p>U této zakázky bylo PNC 916098736/01. Při výběru náhradního dílu nestačí samotné označení značky ani stejný příznak: je potřeba ověřit konkrétní variantu a skutečnou příčinu závady. Pokud se buben neotáčí, sušičku vypněte a nesnažte se jej rozhýbat za chodu. <a href="/susicka-netoci-bubnem.html">Další příčiny poruchy pohonu</a> · <a href="https://elektrospecialist.info/pripady/oprava-susicky-aeg-remen-praha-8.html">Fotografie a podrobnosti skutečné opravy</a> · <a href="/servis-susicek-praha.html#kontakt">Poptat opravu sušičky v Praze</a>.</p></div></section>',['susicka-netoci-bubnem.html','servis-susicek-praha.html']]
 ];
 const changed=[];
 for(const [name,id,section,targets] of entries){
  if(![name,...targets].every(n=>locs.includes(url.origin+'/'+n))){console.log('Skip noncanonical editorial target '+name);continue;}
  const path=resolve(dest,name),h=await readFile(path,'utf8');
  if(h.includes('id="'+id+'"')){changed.push(name);continue;}
  if(h.split('</main>').length!==2){console.log('Skip missing main '+name);continue;}
  if(name.startsWith('opravy-')&&!/id=["']request["']/.test(h)){console.log('Skip missing local form '+name);continue;}
  if(name.startsWith('servis-')&&!/id=["']kontakt["']/.test(await readFile(resolve(dest,'servis-susicek-praha.html'),'utf8'))){console.log('Skip missing service form '+name);continue;}
  await writeFile(path,h.replace('</main>',section+'</main>'));
  changed.push(name);
 }
 if(changed.length){
  const sitemapPath=resolve(dest,'sitemap.xml');
  let sitemap=await readFile(sitemapPath,'utf8');
  for(const name of changed){
   const start='<url><loc>'+xml(url.origin+'/'+name)+'</loc>';
   const old=start+'<lastmod>2026-12-31</lastmod></url>';
   if(sitemap.includes(old))sitemap=sitemap.replace(old,start+'<lastmod>2027-01-01</lastmod></url>');
   else if(!sitemap.includes(start+'<lastmod>2027-01-01</lastmod></url>'))throw Error('Missing editorial sitemap entry '+name);
  }
  await writeFile(sitemapPath,sitemap);
 }
 console.log('January 1 editorial evidence pages: '+JSON.stringify(changed));
}



// 1 January 2027: model-specific service guidance supported by published repair evidence.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const entries=[
  {name:'servis-pracek-aeg-electrolux.html',id:'aeg-electrolux-prani-machani-20270101',targets:['pracka-electrolux-e10.html','pracka-nenapousti-vodu.html','opravy-spotrebicu-praha-8.html','servis-pracek-praha.html'],booking:'servis-pracek-praha.html',section:'<section class="soft" id="aeg-electrolux-prani-machani-20270101"><div class="wrap"><h2>AEG a Electrolux: pračka pere, ale nedokončí máchání</h2><p>Pro servis je podstatné, zda pračka vodu napouští při hlavním praní, nebo ji nedokáže doplnit až při máchání. U doložené opravy pračky AEG v Praze 8 technik zjistil nefunkční jeden ze tří napouštěcích ventilů. Výměna obnovila funkci; práce trvala 90 minut. Podívejte se na <a href="https://elektrospecialist.info/pripady/oprava-pracky-aeg-e10-praha-8.html">fotodokumentaci a cenu této konkrétní opravy</a>.</p><h3>Jaké údaje poslat s chybou E10?</h3><p>Vedle celého PNC uveďte, ve které fázi program skončil a zda voda v bubnu zůstala. Hlášení E10 samo o sobě neurčuje vadný díl. Více informací najdete v poradně <a href="/pracka-electrolux-e10.html">Electrolux E10 a C1</a> nebo <a href="/pracka-nenapousti-vodu.html">pračka nenapouští vodu</a>. <a href="/opravy-spotrebicu-praha-8.html">Servis na adrese v Praze 8</a> · <a href="/servis-pracek-praha.html#kontakt">Poptat opravu pračky</a>.</p></div></section>'},
  {name:'servis-mycek-aeg-electrolux.html',id:'aeg-electrolux-odtok-20270101',targets:['mycka-electrolux-i20.html','mycka-nevypousti-vodu.html','servis-mycek-praha.html'],booking:'servis-mycek-aeg-electrolux.html',section:'<section class="soft" id="aeg-electrolux-odtok-20270101"><div class="wrap"><h2>Myčka AEG nebo Electrolux hlásí i20: proč není vždy nutné měnit čerpadlo</h2><p>U doloženého případu myčky AEG s vodou na dně a kódem i20 technik zjistil neprůchodnou vypouštěcí hadici. Po vyčištění hadice ověřil správné napouštění i vypouštění. Zásah trval 70 minut, bez výměny náhradních dílů. <a href="https://elektrospecialist.info/pripady/oprava-mycky-aeg-i20.html">Průběh opravy, cena konkrétní zakázky a fotografie</a>.</p><h3>Co odlišuje poruchu odtoku od poruchy mytí?</h3><p>Při poptávce napište, zda po ukončení programu zůstala voda nad filtrem, nebo je vana prázdná a nádobí špinavé. Připravte PNC a přesné hlášení. Bez demontáže zkontrolujte pouze části přístupné podle návodu. Kód není důkazem vadného čerpadla. Další informace: <a href="/mycka-electrolux-i20.html">chyba i20</a>, <a href="/mycka-nevypousti-vodu.html">problémy s vypouštěním</a> a <a href="/servis-mycek-praha.html">servis myček v Praze</a>. <a href="#kontakt">Poptat opravu myčky AEG nebo Electrolux</a>.</p></div></section>'}
 ];
 const sitemapPath=resolve(dest,'sitemap.xml');
 let sitemap=await readFile(sitemapPath,'utf8');
 for(const item of entries){
  if(![item.name,...item.targets].every(n=>locs.includes(url.origin+'/'+n))){console.log('Skip noncanonical editorial target '+item.name);continue;}
  const path=resolve(dest,item.name),h=await readFile(path,'utf8');
  if(h.includes('id="'+item.id+'"'))continue;
  if(h.split('</main>').length!==2||!/id=["']kontakt["']/.test(await readFile(resolve(dest,item.booking),'utf8'))){console.log('Skip missing main or booking anchor '+item.name);continue;}
  const start='<url><loc>'+xml(url.origin+'/'+item.name)+'</loc>';
  const old=start+'<lastmod>2026-12-31</lastmod></url>';
  const updated=start+'<lastmod>2027-01-01</lastmod></url>';
  if(!sitemap.includes(old)&&!sitemap.includes(updated)){console.log('Skip missing sitemap entry '+item.name);continue;}
  await writeFile(path,h.replace('</main>',item.section+'</main>'));
  sitemap=sitemap.replace(old,updated);
  console.log('January 1 brand repair evidence: '+item.name);
 }
 await writeFile(sitemapPath,sitemap);
}


// 1 January 2027: verified portfolio evidence on existing LG and dishwasher heating guides.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const entries=[
  {name:'servis-pracek-lg.html',id:'lg-oe-servis-praha-20270101',targets:['pracka-lg-oe.html','pracka-lg-ie.html','opravy-spotrebicu-praha-12.html','servis-pracek-praha.html'],booking:'servis-pracek-praha.html',section:'<section class="soft" id="lg-oe-servis-praha-20270101"><div class="wrap"><h2>Servis LG v Praze: odtok vody, nebo přívod?</h2><p>Pokud pračka LG hlásí <a href="/pracka-lg-oe.html">OE</a> a v bubnu zůstává voda, technik prověří odtok. Hlášení <a href="/pracka-lg-ie.html">IE</a> naopak u příslušných modelů upozorňuje na problém s napouštěním. Při objednání uveďte přesný kód a fázi programu, ve které se objevil.</p><h3>Skutečná oprava LG F4TURBO9 v Praze 12</h3><p>U zákazníka zůstala voda v bubnu a dvířka nešla otevřít. Technik zjistil minci v čerpadle, odstranil ji a čerpadlo vyčistil. Po funkční zkoušce pračka pracovala správně; nebylo nutné měnit čerpadlo. Zásah trval 80 minut. <a href="https://elektrospecialist.info/pripady/oprava-pracky-lg-oe-praha-12.html">Průběh opravy a fotografie zakázky</a>. Dvířka s vodou v bubnu neotvírejte násilím. <a href="/opravy-spotrebicu-praha-12.html">Servis Praha 12</a> · <a href="/servis-pracek-praha.html#kontakt">Poptat opravu pračky</a>.</p></div></section>'},
  {name:'mycka-neohriva-vodu.html',id:'electrolux-ohrev-praha-20270101',targets:['opravy-spotrebicu-praha-10.html','servis-mycek-praha.html'],booking:'servis-mycek-praha.html',section:'<h2 id="electrolux-ohrev-praha-20270101">Příklad z Prahy 10: myčka Electrolux neohřívala vodu</h2><p>Při doložené opravě technik diagnostikoval vadné topné těleso, potřebný díl vyměnil přímo u zákazníka a funkční zkouškou ověřil ohřev. Zásah trval 100 minut. <a href="https://elektrospecialist.info/pripady/oprava-mycky-electrolux-neohriva-praha-10.html">Fotodokumentace a popis skutečné opravy</a>.</p><h3>Co uvést při poptávce?</h3><p>Napište, zda myčka dokončuje program, zda nádobí zůstává mastné a zda se závada projevuje i mimo krátký program. U Electrolux připravte celé označení PNC. Mokré plasty samy o sobě neprokazují závadu ohřevu. <a href="/opravy-spotrebicu-praha-10.html">Servis na adrese v Praze 10</a> · <a href="/servis-mycek-praha.html#kontakt">Poptat diagnostiku myčky</a>.</p>'}
 ];
 const sitemapPath=resolve(dest,'sitemap.xml');
 let sitemap=await readFile(sitemapPath,'utf8');
 for(const item of entries){
  if(![item.name,...item.targets].every(n=>locs.includes(url.origin+'/'+n))){console.log('Skip noncanonical editorial target '+item.name);continue;}
  const path=resolve(dest,item.name),h=await readFile(path,'utf8');
  if(h.includes('id="'+item.id+'"'))continue;
  if(!/id=["']kontakt["']/.test(await readFile(resolve(dest,item.booking),'utf8')))continue;
  const anchor=item.name==='mycka-neohriva-vodu.html'?'<h2>Objednejte servis</h2>':'</main>';
  if(h.split(anchor).length!==2){console.log('Skip missing editorial anchor '+item.name);continue;}
  const start='<url><loc>'+xml(url.origin+'/'+item.name)+'</loc>';
  const old=start+'<lastmod>2026-12-31</lastmod></url>';
  const updated=start+'<lastmod>2027-01-01</lastmod></url>';
  if(!sitemap.includes(old)&&!sitemap.includes(updated)){console.log('Skip missing sitemap entry '+item.name);continue;}
  await writeFile(path,h.replace(anchor,item.section+anchor));
  sitemap=sitemap.replace(old,updated);
  console.log('January 1 LG and heating case evidence: '+item.name);
 }
 await writeFile(sitemapPath,sitemap);
}


// 1 January 2027: verified cases for Bosch/Siemens dishwasher and Prague oven service.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const entries=[
  {
    "name": "servis-mycek-bosch-siemens.html",
    "id": "bosch-siemens-e15-e24-20270101",
    "targets": [
      "mycka-bosch-e15.html",
      "opravy-spotrebicu-praha-6.html",
      "servis-mycek-praha.html"
    ],
    "section": "<section class=\"soft\" id=\"bosch-siemens-e15-e24-20270101\"><div class=\"wrap\"><h2>Servis myček Bosch a Siemens: rozdíl mezi únikem vody a závadou odtoku</h2><p>Pokud se u myčky zobrazí E15 nebo F15, může být u příslušného modelu aktivní ochrana proti úniku vody. Neustálý chod čerpadla pak sám o sobě neznamená poruchu čerpadla. U myčky Bosch v Praze 6 technik našel netěsnost u vany v oblasti čerpadla a vyměnil těsnění. Oprava trvala 48 minut a konkrétní zakázka stála 2 640 Kč. <a href=\"https://elektrospecialist.info/pripady/oprava-mycky-bosch-e15-praha-6.html\">Fotografie a podrobnosti opravy Bosch E15</a>.</p><h3>Co uvést při objednání servisu Bosch nebo Siemens?</h3><p>Uveďte celé E-Nr včetně čísla za lomítkem a popište, zda čerpadlo běželo nepřetržitě, zda zůstala voda uvnitř a kdy se objevilo hlášení. Při podezření na únik myčku nepoužívejte, bezpečně odpojte napájení a uzavřete přívod vody; spotřebič nenaklánějte. <a href=\"/mycka-bosch-e15.html\">Poradna E15 a F15</a> · <a href=\"/opravy-spotrebicu-praha-6.html\">Servis Praha 6</a> · <a href=\"#kontakt\">Poptat servis myčky Bosch nebo Siemens</a>.</p></div></section>"
  },
  {
    "name": "servis-trub-praha.html",
    "id": "trouba-whirlpool-spodni-ohrev-20270101",
    "targets": [
      "trouba-nehreje.html",
      "servis-trub-praha.html"
    ],
    "section": "<section class=\"soft\" id=\"trouba-whirlpool-spodni-ohrev-20270101\"><div class=\"wrap\"><h2>Oprava trouby v Praze: když funguje jen horní ohřev</h2><p>Pokud se jídlo nedopéká zespodu, sdělte při poptávce, zda jste při posledním použití zaznamenali potíže také u horkovzdušného režimu nebo grilu. V doložené zakázce u trouby Whirlpool po vybavení jističe nefungoval spodní ohřev. Technik diagnostikoval vadné spodní topné těleso, vyměnil je na místě a trouba byla opět funkční za 40 minut. Cena této zakázky včetně dílu a montáže byla 2 138 Kč. <a href=\"https://elektrospecialist.info/pripady/oprava-trouby-whirlpool-spodni-ohrev.html\">Průběh opravy a fotografie</a>.</p><h3>Jak připravit údaje pro servis elektrické trouby?</h3><p>Uveďte značku, model, typ instalace a režim, ve kterém jste závadu zaznamenali. Pokud vybavuje jistič, troubu znovu nezapínejte a neodstraňujte kryty. Stejný příznak může mít i jinou příčinu než vadné topné těleso. <a href=\"/trouba-nehreje.html\">Další příčiny poruchy ohřevu</a> · <a href=\"#kontakt\">Poptat opravu elektrické trouby</a>.</p></div></section>"
  }
];
 const sitemapPath=resolve(dest,'sitemap.xml');
 let sitemap=await readFile(sitemapPath,'utf8');
 for(const item of entries){
  if(![item.name,...item.targets].every(n=>locs.includes(url.origin+'/'+n))){console.log('Skip noncanonical editorial target '+item.name);continue;}
  const path=resolve(dest,item.name),h=await readFile(path,'utf8');
  if(h.includes('id="'+item.id+'"'))continue;
  if(h.split('</main>').length!==2||!/id=["']kontakt["']/.test(h)){console.log('Skip missing main or booking anchor '+item.name);continue;}
  const start='<url><loc>'+xml(url.origin+'/'+item.name)+'</loc>';
  const old=start+'<lastmod>2026-12-31</lastmod></url>';
  const updated=start+'<lastmod>2027-01-01</lastmod></url>';
  if(!sitemap.includes(old)&&!sitemap.includes(updated)){console.log('Skip missing sitemap entry '+item.name);continue;}
  await writeFile(path,h.replace('</main>',item.section+'</main>'));
  sitemap=sitemap.replace(old,updated);
  console.log('January 1 Bosch and oven case evidence: '+item.name);
 }
 await writeFile(sitemapPath,sitemap);
}


// 1 January 2027: remove repeated Lhotka case and clarify Electrolux leak diagnosis.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const name='servis-mycek-aeg-electrolux.html',id='aeg-electrolux-i30-20270101';
 const targets=[name,'mycka-electrolux-i30.html','mycka-tece.html','pracka-hluci.html'];
 const sitemapPath=resolve(dest,'sitemap.xml');let sitemap=await readFile(sitemapPath,'utf8');
 const mark=(n)=>{const entry='<url><loc>'+xml(url.origin+'/'+n)+'</loc>';const old=entry+'<lastmod>2026-12-31</lastmod></url>';const updated=entry+'<lastmod>2027-01-01</lastmod></url>';if(sitemap.includes(old))sitemap=sitemap.replace(old,updated);else if(!sitemap.includes(updated))throw Error('Missing editorial sitemap entry '+n);};
 const noise=await readFile(resolve(dest,'pracka-hluci.html'),'utf8');
 if(noise.includes('čtyři hodiny od příjezdu a zákazník uhradil 3 860 Kč')&&!noise.includes('Druhý případ hluku: výměna ložisek na Lhotce'))mark('pracka-hluci.html');
 if(targets.every(n=>locs.includes(url.origin+'/'+n))){
  const p=resolve(dest,name),h=await readFile(p,'utf8');
  if(!h.includes('id="'+id+'"')&&h.split('</main>').length===2&&/id=["']kontakt["']/.test(h)){
   const section='<section class="soft" id="'+id+'"><div class="wrap"><h2>Electrolux i30 a i20: proč při obou chybách může být slyšet čerpadlo</h2><p>U příslušných modelů hlášení i30 souvisí s ochranou proti úniku vody, zatímco i20 upozorňuje na problém s odtokem. Při doložené opravě Electrolux s chybou i30 technik zjistil únik vody přes dvířka a vadný snímač hladiny. Po výměně snímače ověřil správné napouštění, vypouštění a hladinu vody. Celkový zásah včetně výjezdu trval 130 minut. <a href="https://elektrospecialist.info/pripady/oprava-mycky-electrolux-i30.html">Průběh opravy a fotodokumentace</a>.</p><h3>Co sdělit technikovi, když myčka nepřetržitě vypouští?</h3><p>Uveďte přesný kód, celé PNC a zda byla vidět voda u dvířek nebo pod spotřebičem. Myčku při podezření na únik nepoužívejte, uzavřete přívod vody a bezpečně odpojte napájení, pokud je to možné bez kontaktu s vodou. <a href="/mycka-electrolux-i30.html">Vysvětlení chyby i30</a> · <a href="/mycka-tece.html">Další příčiny úniku vody</a> · <a href="#kontakt">Poptat servis AEG nebo Electrolux</a>.</p></div></section>';
   mark(name);await writeFile(p,h.replace('</main>',section+'</main>'));
  }
 }
 await writeFile(sitemapPath,sitemap);
}


// 1 January 2027: differentiate inlet and door symptoms on Prague washer landing;
// retain the existing full LG OE example only once.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const name='servis-pracek-praha.html',p=resolve(dest,name),h=await readFile(p,'utf8');
 const old="<p>U pračky LG v Praze 12 s hlášením <a href=\"/pracka-lg-oe.html\">OE</a> blokovala čerpadlo mince. U pračky v <a href=\"/opravy-spotrebicu-praha-7.html#oprava-v-okoli\">Praze 7</a> naopak stačilo vyměnit háček dvířek a původní zámek zůstal na místě.</p>",replacement="<p>Ne každé přerušení programu však souvisí s odtokem nebo pohonem. U pračky AEG v Praze 8 fungovalo napouštění při praní, ale při máchání se objevila chyba E10: technik vyměnil jeden ze tří napouštěcích ventilů. <a href=\"https://elektrospecialist.info/pripady/oprava-pracky-aeg-e10-praha-8.html\">Fotografie a průběh opravy AEG</a> · <a href=\"/pracka-nenapousti-vodu.html\">Poradna k napouštění vody</a>. Pokud program vůbec nezačne, může jít i o zavírání dvířek: u pračky v <a href=\"/opravy-spotrebicu-praha-7.html#oprava-v-okoli\">Praze 7</a> stačilo vyměnit háček dvířek a původní zámek zůstal na místě. <a href=\"#kontakt\">Poptat diagnostiku pračky v Praze</a>.</p>";
 if(h.split(old).length===2&&h.includes('Skutečný zásah: LG OE v Praze 12')&&h.includes('id="kontakt"')&&[name,'pracka-nenapousti-vodu.html','opravy-spotrebicu-praha-7.html'].every(n=>locs.includes(url.origin+'/'+n))){
  const sp=resolve(dest,'sitemap.xml'),sm=await readFile(sp,'utf8');
  const start='<url><loc>'+xml(url.origin+'/'+name)+'</loc>';
  const entries=sm.split(start);
  if(entries.length===2&&/^(?:<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>)?<\/url>/.test(entries[1])){
   await writeFile(p,h.replace(old,replacement));
   await writeFile(sp,entries[0]+start+entries[1].replace(/^(?:<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>)?<\/url>/,'<lastmod>2027-01-01</lastmod></url>'));
   console.log('Prague washer landing: distinguish water intake from drain, remove duplicate LG case summary');
  }
 }
}

// January 2 dishwasher triage: replace the old guidance, keep existing case cards and booking.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const name='servis-mycek-praha.html';
 const targets=[name,'mycka-electrolux-i20.html','mycka-electrolux-i30.html'];
 const p=resolve(dest,name),h=await readFile(p,'utf8');
 const old="Ne vždy. Pro technika je důležité, zda po skončení programu zůstala voda nad filtrem, zda se ozývá čerpadlo a zda se dvířka správně dovírají. U myčky s hlášením E24 nebo E23 uveďte i případné další kódy a fázi, ve které se program zastavil. Dva doložené zásahy níže ukazují odlišné příčiny: závadu vypouštění a poruchu zámku. Samotný příznak ani kód proto nestačí k objednání konkrétního dílu.", replacement="Ne vždy. Rozlište, zda po skončení programu zůstala voda nad filtrem, nebo myčka nepřetržitě vypouští i s prázdnou vanou. U příslušných modelů AEG a Electrolux upozorňuje <a href=\"/mycka-electrolux-i20.html\">i20 na potíže s odtokem</a>, zatímco <a href=\"/mycka-electrolux-i30.html\">i30 na ochranu proti úniku vody</a>. V doložené zakázce Electrolux s i30 technik zjistil únik přes dvířka a vadný snímač hladiny; po jeho výměně ověřil správnou hladinu, napouštění a vypouštění. Zásah včetně výjezdu trval 130 minut. <a href=\"https://elektrospecialist.info/pripady/oprava-mycky-electrolux-i30.html\">Fotografie a průběh opravy</a>. Pokud je pod myčkou voda, nepoužívejte ji, uzavřete přívod vody a bezpečně odpojte napájení, pokud to lze bez kontaktu s vodou. Při <a href=\"#kontakt\">poptávce servisu myčky v Praze</a> uveďte model, kód a fázi programu; samotné hlášení neurčuje vadný díl.";
 if(targets.every(n=>locs.includes(url.origin+'/'+n))&&h.split(old).length===2&&h.includes('id="kontakt"')){
  const sp=resolve(dest,'sitemap.xml'),sm=await readFile(sp,'utf8');
  const entry='<url><loc>'+xml(url.origin+'/'+name)+'</loc>';
  const parts=sm.split(entry);
  const datePattern=/^(?:<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>)?<\/url>/;
  if(parts.length===2&&datePattern.test(parts[1])){
   await writeFile(p,h.replace(old,replacement));
   await writeFile(sp,parts[0]+entry+parts[1].replace(datePattern,'<lastmod>2027-01-02</lastmod></url>'));
   console.log('January 2 dishwasher triage: i20 and i30, verified repair');
  }
 }
}

// 2 January 2027: improve symptom navigation on dryer landing and the documented Gorenje oven case.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const entries=[
  {
    "name": "servis-susicek-praha.html",
    "targets": [
      "susicka-netoci-bubnem.html",
      "servis-susicek-aeg-electrolux.html",
      "opravy-spotrebicu-praha-8.html"
    ],
    "old": "<h2>Proč se liší cena dvou oprav sušiček?</h2>",
    "replacement": "<h2>Proč se liší cena oprav sušiček?</h2>",
    "anchor": "Z těchto příznaků nelze bez diagnostiky určit vadný díl.</p>",
    "extra": "<h3 id=\"susicka-aeg-pohon-praha8\">Když sušička běží, ale buben se neotáčí</h3><p>V Praze 8 technik u sušičky AEG T8DFE68SC s tepelným čerpadlem zjistil prasklý hnací řemen a vyměnil jej na místě. Oprava trvala nejvýše 90 minut. <a href=\"https://elektrospecialist.info/pripady/oprava-susicky-aeg-remen-praha-8.html\">Fotografie a průběh opravy AEG</a>. Pokud se buben neotáčí, sušičku vypněte; příčinou může být i pohon nebo mechanická překážka. Při poptávce uveďte model, zda se cyklus spustil a případné hlášení displeje. <a href=\"/susicka-netoci-bubnem.html\">Poradna k zastavenému bubnu</a> · <a href=\"/servis-susicek-aeg-electrolux.html\">Servis AEG a Electrolux</a> · <a href=\"/opravy-spotrebicu-praha-8.html\">Oblast Praha 8</a> · <a href=\"#kontakt\">Poptat servis sušičky v Praze</a>.</p>"
  },
  {
    "name": "servis-trub-gorenje-mora.html",
    "targets": [
      "trouba-nehreje.html",
      "servis-trub-praha.html",
      "opravy-spotrebicu-praha-4.html",
      "cena-opravy-trub.html"
    ],
    "old": "<p>Horní topné těleso bylo v pořádku. Závadu způsobil přepínač funkcí; po jeho výměně horní ohřev znovu fungoval. Cena tohoto konkrétního zásahu byla 2 130 Kč, nikoli pevná cena za stejný příznak.</p>",
    "replacement": "<p>U doložené opravy elektrické trouby Gorenje v Praze 4 technik ověřil, že horní topné těleso bylo funkční. Vadný byl přepínač funkcí; po jeho výměně horní ohřev znovu fungoval. Cena konkrétní zakázky byla 2 130 Kč. Nejde o paušální cenu ani potvrzení stejné závady u jiných modelů Gorenje nebo Mora.</p><h3 id=\"gorenje-mora-rezimy\">Jak popsat poruchu ohřevu při objednání?</h3><p>Uveďte, který režim při posledním pečení nefungoval: horní ohřev, spodní ohřev, horkovzduch nebo gril. Připravte označení modelu z bezpečně dostupného štítku. Pokud trouba vyhazuje jistič nebo jiskří, dále ji nepoužívejte. <a href=\"/trouba-nehreje.html\">Poradna k poruše ohřevu</a> · <a href=\"/cena-opravy-trub.html\">Orientační ceny oprav trub</a> · <a href=\"/opravy-spotrebicu-praha-4.html\">Servis v Praze 4</a> · <a href=\"#kontakt\">Poptat opravu Gorenje nebo Mora</a>.</p>"
  }
];
 const sp=resolve(dest,'sitemap.xml');let sm=await readFile(sp,'utf8');
 for(const item of entries){
  if(![item.name,...item.targets].every(n=>locs.includes(url.origin+'/'+n)))continue;
  const p=resolve(dest,item.name),h=await readFile(p,'utf8');
  if(!h.includes('id="kontakt"')||h.split(item.old).length!==2)continue;
  if(item.anchor&&h.split(item.anchor).length!==2)continue;
  if(item.extra&&h.includes('id="susicka-aeg-pohon-praha8"'))continue;
  const entry='<url><loc>'+xml(url.origin+'/'+item.name)+'</loc>';
  const parts=sm.split(entry),datePattern=/^(?:<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>)?<\/url>/;
  if(parts.length!==2||!datePattern.test(parts[1]))continue;
  let next=h.replace(item.old,item.replacement);
  if(item.anchor)next=next.replace(item.anchor,item.anchor+item.extra);
  if(next===h)continue;
  await writeFile(p,next);
  sm=parts[0]+entry+parts[1].replace(datePattern,(_,d)=>'<lastmod>'+(d&&d>'2027-01-02'?d:'2027-01-02')+'</lastmod></url>');
  console.log('January 2 documented symptom navigation: '+item.name);
 }
 await writeFile(sp,sm);
}


// January 2: connect the Prague induction landing to the existing manufacturer F guide.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const name='servis-indukcnich-desek-praha.html',targets=[name,'indukce-nerozpozna-nadobi.html','indukce-electrolux-f.html'];
 const old="Pokud displej funguje, ale deska nepozná nádobí, uveďte, zda se to stalo s jedním hrncem nebo s více kusy. Při výpadku celé levé či pravé strany popište přesně dotčené zóny. Samotný počet nefunkčních zón nestačí k rozhodnutí o výměně modulu.", replacement="Pokud displej funguje, ale <a href=\"/indukce-nerozpozna-nadobi.html\">deska nepozná nádobí</a>, uveďte, zda se to stalo s jedním hrncem nebo s více kusy. U příslušných modelů Electrolux rozlišujte <a href=\"/indukce-electrolux-f.html\">blikající F a trvale svítící F</a>: první může souviset s nádobou, druhé s elektrickým připojením. Pokud se potíže objevily po montáži, nechte připojení prověřit kvalifikovaným elektrikářem. Při výpadku celé levé či pravé strany popište přesně dotčené zóny. Samotný počet nefunkčních zón nestačí k rozhodnutí o výměně modulu.";
 const p=resolve(dest,name),h=await readFile(p,'utf8');
 const sp=resolve(dest,'sitemap.xml'),sm=await readFile(sp,'utf8');
 const entry='<url><loc>'+xml(url.origin+'/'+name)+'</loc>';
 const parts=sm.split(entry),datePattern=/^(?:<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>)?<\/url>/;
 if(targets.every(n=>locs.includes(url.origin+'/'+n))&&h.split(old).length===2&&h.includes('id="kontakt"')&&parts.length===2&&datePattern.test(parts[1])){
  const next=h.replace(old,()=>replacement);
  await writeFile(p,next);
  await writeFile(sp,parts[0]+entry+parts[1].replace(datePattern,(_,d)=>'<lastmod>'+(d&&d>'2027-01-02'?d:'2027-01-02')+'</lastmod></url>'));
  console.log('January 2 induction triage: link Electrolux F and vessel recognition guides');
 }
}


// January 2: connect the documented Gorenje inlet cases to Prague dishwasher service.
if(production&&url.origin==='https://elektrospecialist.cz'){
 const name='servis-mycek-praha.html',guide='mycka-nenapousti-vodu.html',district='opravy-spotrebicu-praha-8.html';
 const p=resolve(dest,name),h=await readFile(p,'utf8');
 const sp=resolve(dest,'sitemap.xml'),sm=await readFile(sp,'utf8');
 const entry='<url><loc>'+xml(url.origin+'/'+name)+'</loc>';
 const parts=sm.split(entry),datePattern=/^(?:<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>)?<\/url>/;
 const anchor='Popište zvolený program, účinnost mytí a případnou vodu pod filtrem; uveďte úplné označení modelu.</p></article>';
 const extra='<article class="card"><h3 id="gorenje-pritok-praha">Gorenje: chyba F54 a problémy s přívodem vody</h3><p>V Praze 8 technik u myčky Gorenje s hlášením F54 zjistil závadu přívodní hadice a vyměnil ji; samotná oprava trvala 50 minut. U jiného doloženého případu bylo nutné vyměnit elektromagnetický ventil na přívodní hadici. Význam kódu závisí na modelu a ani jeden zásah není univerzálním řešením. Při objednání uveďte, zda se napouštění vůbec spustilo, nebo zda se program zastavil později. <a href="/mycka-nenapousti-vodu.html">Jak rozlišit potíže s napouštěním</a> · <a href="https://elektrospecialist.info/pripady/oprava-mycky-gorenje-f54-praha-8.html">Fotodokumentace opravy F54</a> · <a href="/opravy-spotrebicu-praha-8.html">Servis Praha 8</a> · <a href="#kontakt">Poptat servis myčky Gorenje</a>.</p></article>';
 if([name,guide,district].every(n=>locs.includes(url.origin+'/'+n))&&h.split(anchor).length===2&&h.includes('id="kontakt"')&&!h.includes('id="gorenje-pritok-praha"')&&parts.length===2&&datePattern.test(parts[1])){
  await writeFile(p,h.replace(anchor,()=>anchor+extra));
  await writeFile(sp,parts[0]+entry+parts[1].replace(datePattern,(_,d)=>'<lastmod>'+(d&&d>'2027-01-02'?d:'2027-01-02')+'</lastmod></url>'));
  console.log('January 2 Gorenje inlet case navigation on Prague dishwasher service');
 }
}
