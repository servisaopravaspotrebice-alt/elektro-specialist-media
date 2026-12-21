import {readFile,readdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const categories={
  pracek:['Pračka','Pračky','servis-pracek','Pračka nevypouští vodu','Napište, jestli zůstává voda v bubnu, v jaké části programu a zda se objevil chybový kód. Dvířka s vodou v bubnu neotvírejte násilím.','/pracka-nevypousti-vodu.html'],
  mycek:['Myčka nádobí','Myčky nádobí','servis-mycek','Myčka teče','Uveďte, odkud voda vytéká a kdy během programu jste si jí všimli. Myčku dál nespouštějte.','/mycka-tece.html'],
  susicek:['Sušička prádla','Sušičky prádla','servis-susicek','Sušička nedosuší prádlo','Připište název programu, zda se cyklus ukončí předčasně, a případné hlášení na displeji. Přístupné filtry kontrolujte jen postupem z návodu.','/susicka-nesusi.html'],
  trub:['Elektrická trouba','Elektrické trouby','servis-trub','Trouba nehřeje','Napište, zda nehřeje pouze v jednom režimu, nebo ve všech. Pokud trouba jiskří nebo opakovaně vybavuje jistič, znovu ji nezapínejte.','/trouba-nehreje.html'],
  'indukcnich-desek':['Indukční deska','Indukční desky','servis-indukcnich-desek','Indukce nehřeje','Uveďte, jestli se problém týká jedné zóny, nebo celé desky, a opište případné hlášení. Desku s prasklým sklem nepoužívejte.','/indukce-nehreje.html'],
};
const districtEquipment={
  pracek:['pracka','Oprava praček','Pračka nepere, neodstřeďuje, teče nebo v ní zůstala voda? Přidejte fázi programu a případný chybový kód.'],
  mycek:['mycka','Oprava myček nádobí','Myčka nenapouští, nevypouští nebo nechává nádobí špinavé? Uveďte, v jaké části programu závada nastává a zda jde o vestavný spotřebič.'],
  susicek:['susicka','Oprava sušiček prádla','Sušička neohřívá, končí předčasně nebo hlásí plnou nádržku? Uveďte použitý program a případné hlášení displeje.'],
  trub:['trouba','Oprava elektrických trub','Trouba nehřeje nebo peče nerovnoměrně? Napište, které režimy fungují. Při jiskření nebo vybavování jističe troubu dál nepoužívejte.'],
  'indukcnich-desek':['indukce','Oprava indukčních desek','Indukce nedetekuje nádobí, vypíná se nebo hlásí chybu? Popište, kterých zón se závada týká. Desku s prasklým sklem nepoužívejte.'],
};
const districtDeepLinkScript = '<script>(()=>{const key=new URLSearchParams(location.search).get("spotrebic");if(!key)return;const links=Array.from(document.querySelectorAll("a[data-district-equipment]"));const link=links.find(item=>item.dataset.districtEquipment===key);if(!link)return;const heading=document.querySelector(".catalog-heading h1");const intro=document.querySelector(".catalog-heading .intro");const form=document.getElementById("request");const field=form&&form.elements.type;if(!heading||!intro||!field||!Array.from(field.options).some(option=>option.value===link.dataset.applianceValue))return;heading.textContent=link.dataset.serviceHeading;intro.textContent=link.dataset.serviceIntro;field.value=link.dataset.applianceValue;document.body.dataset.serviceAppliance=link.dataset.applianceValue;link.setAttribute("aria-current","page");const hint=document.getElementById("district-equipment-tip");if(hint){hint.textContent=link.dataset.serviceTip;hint.hidden=false;}})();</script>';
const fresh={brno:'Brno','karlovy-vary':'Karlovy Vary',liberec:'Liberec',plzen:'Plzeň'};
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const excerpt=(s,re,what)=>{const a=s.match(re);if(!a)throw Error('Missing '+what);return a[0];};
export async function publishLocalRequestForms({dest}){
  const home=await readFile(resolve(dest,'index.html'),'utf8');
  const template=excerpt(home,/<form\b[^>]*id="request"[\s\S]*?<\/form>/,'homepage form');
  const steps=excerpt(home,/<section class="soft conversion-steps" id="jak-probiha-oprava">[\s\S]*?<\/section>/,'homepage service steps');
  const directory=await readdir(dest);
  const target=directory.filter(f=>/^mesto-.+-servis-(pracek|mycek|susicek|trub|indukcnich-desek)\.html$|^servis-spotrebicu-brno\.html$|^opravy-spotrebicu-praha-(?:[1-9]|1\d|2[0-2])\.html$/.test(f));
  target.push('servis-praha-obvody.html','servis-mesta.html');
  for(const f of target){
    const destFile=resolve(dest,f);let html=await readFile(destFile,'utf8');
    const cat=f.match(/^mesto-(.+)-servis-(.+)\.html$/);
    const district=f.match(/^opravy-spotrebicu-praha-(\d+)\.html$/);
    const pragueHub=f==='servis-praha-obvody.html', citiesHub=f==='servis-mesta.html';
    const isBrno=f==='servis-spotrebicu-brno.html';
    const oldCity=!!html.match(/data-service-city="/);
    const old=html.match(/data-service-city="([^"]+)"/)?.[1];
    const city=old||(pragueHub?'Praha':citiesHub?'výjezdový servis':null)||((isBrno&&'Brno')||(district&&('Praha '+district[1]))||fresh[cat?.[1]]);
    if(!city||/[<>"&]/.test(city))throw Error('Unexpected locality '+f);
    const c=cat?categories[cat[2]]:null, local=esc(city), locality=citiesHub?'v dostupných městech':'pro oblast '+city;
    const siblings=cat?Object.entries(categories).filter(([key])=>key!==cat[2]).map(([key,row])=>['/mesto-'+cat[1]+'-servis-'+key+'.html',row[1]]):Object.values(categories).map(row=>['/'+row[2]+'-praha.html',row[1]]);
    if(siblings.some(([url])=>!directory.includes(url.slice(1))))throw Error('Unlinked equipment family '+f);
    const call='tel:+420770644383';
    const existing=html.match(/<form\b[^>]*id="request"[\s\S]*?<\/form>/)?.[0];
    if(oldCity&&!existing)throw Error('Lost existing form '+f);
    let outputForm=existing||template;
    if(!existing&&!citiesHub)outputForm=outputForm.replace(/(<input id="cb-area" name="area")(?=\s)/,'$1 value="'+local+'"');
    if(c&&!existing){
      const option='<option value="'+esc(c[0])+'">';
      if(!outputForm.includes(option))throw Error('Wrong form category '+f);
      outputForm=outputForm.replace(option,option.slice(0,-1)+' selected>');
    }
    const formAnchor=existing?'#kontakt':'#callback';
    if(existing)html=html.replace(existing,outputForm);
    else{
      html=html.replace(/<body\b([^>]*)>/,'<body$1'+(citiesHub?'':' data-service-city="'+local+'"')+(c?' data-service-appliance="'+esc(c[0])+'"':' data-service-all-appliances="1"')+'>');
      const inline='<section class="soft quick-request" id="callback"><div class="wrap form-grid"><div><p class="eyebrow">'+local+' · Nezávazná poptávka</p><h2>Objednejte opravu na své adrese</h2><p class="intro">Doplňte telefon, adresu a závadu. Předvyplněné údaje můžete upravit. Termín potvrdíme po domluvě.</p><p><a class="btn dark-outline" href="'+call+'">Zavolat do servisu</a></p></div>'+outputForm+'</div></section>';
      if(citiesHub)html=html.replace(/<\/main>/,inline+'</main>').replaceAll('href="/#callback"','href="#callback"');
      else{
      const heading=excerpt(html,/<section class="catalog-heading">[\s\S]*?<\/section>/,'local heading '+f);
      let localized=heading.replaceAll('href="/#callback"','href="#callback"').replaceAll('href="/index.html#callback"','href="#callback"');
      if(!localized.includes('href="#callback"'))localized=localized.replace('</h1>','</h1><p><a class="btn" href="#callback">Poptat opravu</a></p>');
      html=html.replace(heading,localized+inline).replaceAll('href="/#callback"','href="#callback"');
      }
    }
    // These city pages use a plain footer. A sticky bar reserves its own height
    // at the end of the page and stays out of the way while the form is in use.
    if(cat&&Object.hasOwn(fresh,cat[1])&&!html.includes('class="bottom"')){
      if(!html.includes('id="'+formAnchor.slice(1)+'"')||!html.includes('</footer>'))throw Error('Missing local action target in '+f);
      const mobile='<div class="bottom"><a class="btn dark-outline" href="'+call+'">Zavolat</a><a class="btn" href="'+formAnchor+'">Poptat opravu</a></div>';
      const reserve='<style>@media(max-width:800px){html{scroll-padding-bottom:calc(7rem + env(safe-area-inset-bottom,0px))}body>.bottom{position:sticky}main:has(#request:focus-within)~.bottom{visibility:hidden}}</style>';
      html=html.replace('</head>',reserve+'</head>').replace('</footer>','</footer>'+mobile);
    }
    const isFresh=Boolean(citiesHub||isBrno||(cat&&fresh[cat[1]]));
    const transport=isFresh
      ? 'Možnost výjezdu, termín a podmínky potvrdíme podle adresy a dostupnosti technika. Nejde o místní pobočku.'
      : 'Výjezd je zdarma a termín potvrdíme podle adresy a dostupnosti technika. Diagnostiku neúčtujeme při schválené a provedené opravě; pokud se oprava neprovede, podmínky si ověřte před objednáním.';
    const content=[
      ['Jak objednat opravu '+locality+'?','Vyplňte telefon a závadu a upřesněte místo opravy. Potvrzení poptávky neznamená rezervovaný termín; ozveme se kvůli domluvě podle adresy.'],
      ['Jak probíhá výjezd '+locality+'?',transport],
      ...(c?[[c[3]+'. Co uvést v poptávce?',c[4]]]:[['Jaké domácí spotřebiče můžu poptat?','Ve formuláři vyberte pračku, myčku, sušičku, elektrickou troubu nebo indukční desku. Doplňte značku a model, pokud je máte po ruce.']]),
    ];
    // Keep service details, cases and originals in place; only add shared components and actual local FAQ.
    const districtLinks=district?Object.entries(districtEquipment).map(([id,[key,heading,intro]])=>{
      const [value,label,,,tip]=categories[id];
      return '<a data-district-equipment="'+key+'" data-appliance-value="'+esc(value)+'" data-service-heading="'+esc(heading+' · '+city)+'" data-service-intro="'+esc('Servis na vaší adrese v oblasti '+city+'. '+intro)+'" data-service-tip="'+esc(tip)+'" href="/'+f+'?spotrebic='+key+'">'+esc(label)+'</a>';
    }).join(''):'';
    const extraNav=district?'<section class="soft" id="vyber-spotrebice"><div class="wrap"><h2>Co potřebujete opravit?</h2><p>Vyberte spotřebič. Typ zařízení a oblast se předvyplní v poptávce.</p><div class="quicklinks">'+districtLinks+'</div><p id="district-equipment-tip" hidden></p></div></section>':'';

    const warranty='<p class="fine">Elektro Specialist s.r.o. je nezávislý servis. <a href="/kontakt-firma.html">O nás a kontakt</a> · <a href="/podminky-servisu.html">Podmínky servisu</a></p>';
    const faq='<section class="soft" id="caste-dotazy"><div class="wrap"><h2>Časté dotazy · '+local+'</h2><p>Pro opravu na vaší adrese vyplňte <a href="'+formAnchor+'">poptávku</a> nebo volejte <a href="'+call+'">+420 770 644 383</a>. Telefonické objednávky přijímáme denně od 8:00 do 23:00.</p><div class="faq">'+content.map(([q,a])=>'<details><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join('')+'</div>'+(c?'<p><a href="'+c[5]+'">Rady k závadě: '+esc(c[3])+'</a></p>':'')+warranty+'</div></section>';
    const localSteps=isFresh?steps.replace(' Výjezd je zdarma; diagnostiku neúčtujeme při schválené a provedené opravě.',' Podmínky výjezdu a diagnostiky potvrdíme před návštěvou.'):steps;
    html=html.replace('</main>',extraNav+localSteps+faq+'</main>');
    if(!/<meta name="robots" content="noindex/.test(html)&&!html.includes('"FAQPage"')){
      const schema={'@context':'https://schema.org','@type':'FAQPage',mainEntity:content.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))};
      html=html.replace('</head>','<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head>');
    }
    if(!/<script\b[^>]*src="\/?events\.js"/.test(html))html=html.replace('</body>','<script src="/events.js" defer></script></body>');
    if(district)html=html.replace('</body>',districtDeepLinkScript+'</body>');
    await writeFile(destFile,html);
  }
  // Old duplicate URLs still receive visits; maintain their canonical/noindex
  // and give a form the same locale defaults without duplicating the primary FAQ.
  const aliases=directory.filter(f=>/^servis-(pracek|mycek|susicek|trub|indukcnich-desek)-.+\.html$/.test(f));
  let aliasCount=0;
  for(const f of aliases){
    const file=resolve(dest,f), html=await readFile(file,'utf8');
    const canonical=html.match(/<link rel="canonical" href="https:\/\/elektrospecialist\.cz\/(mesto-([a-z0-9-]+)-servis-([a-z-]+)\.html)">/);
    if(!canonical||!html.includes('<meta name="robots" content="noindex,follow">'))continue;
    const canonicalPage=await readFile(resolve(dest,canonical[1]),'utf8');
    const local=canonicalPage.match(/data-service-city="([^"]+)"/)?.[1], c=categories[canonical[3]];
    if(!local||!c)throw Error('Missing canonical locality for '+f);
    const old=excerpt(html,/<form\b[^>]*id="request"[\s\S]*?<\/form>/,'alias form '+f);
    const form=template
      .replace(/(<input id="cb-area" name="area")(?=\s)/,'$1 value="'+esc(local)+'"')
      .replace('<option value="'+esc(c[0])+'">','<option value="'+esc(c[0])+'" selected>');
    const updated=html.replace(/<body\b([^>]*)>/,'<body$1 data-service-city="'+esc(local)+'" data-service-appliance="'+esc(c[0])+'">')
      .replace(old,form+'<p class="fine"><a href="/'+canonical[1]+'">Aktuální informace k opravám · '+esc(local)+'</a></p>');
    await writeFile(file,updated);aliasCount++;
  }
  console.info('Inline requests and FAQ on '+target.length+' existing locality landing pages.');
  console.info('Matched and aligned '+aliasCount+' nonindexable city aliases.');
}
