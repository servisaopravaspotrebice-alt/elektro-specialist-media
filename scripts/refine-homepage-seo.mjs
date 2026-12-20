import {readFile, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const company='Elektro Specialist s.r.o.';
const title='Servis domácích spotřebičů v Praze | Elektro Specialist';
const description="Opravy praček, myček, sušiček, trub a indukce v Praze a Středočeském kraji. Výjezd zdarma, cenu potvrdíme před opravou. Volejte 770 644 383.";
const guarantee='Na všechny provedené opravy poskytujeme záruku 24 měsíců. Zákonná práva z vadného plnění zůstávají zachována.';
const firm='https://www.firmy.cz/detail/13463315-elektro-specialist-praha-vysehrad.html';
const visitorHours='<p><strong>Příjem zákazníků na adrese Vratislavova 21/26:</strong> Po–Pá 9:00–18:00, So–Ne 10:00–17:00.</p>';
const originalPhoto='/realizace-media/005-01.webp';
const faqContent = [["Kolik stojí oprava a výjezd technika?","Výjezd technika v Praze a Středočeském kraji je zdarma. Ceny v ceníku jsou orientační; částku podle modelu a zjištěné závady potvrdíme před zahájením opravy."],["Jak rychle může technik přijet?","Termín potvrdíme podle adresy, typu závady a aktuální dostupnosti technika. Pokud je závada naléhavá, sdělte nám to při objednání, abychom mohli ověřit nejbližší volný termín."],["Mohu objednat opravu o víkendu nebo ve svátek?","Ano. Telefonické objednávky přijímáme a technici vyjíždějí denně od 8:00 do 23:00. Termín návštěvy závisí na adrese a dostupnosti technika."],["Opravujete i můj model a jste autorizovaný servis?","Jsme nezávislý servis, nikoli autorizovaný servis výrobců. Pošlete nám značku a model ze štítku, abychom mohli ověřit možnosti opravy a dostupnost dílů."],["Jaká je záruka na opravu?","Na všechny provedené opravy poskytujeme záruku 24 měsíců. Zákonná práva z vadného plnění zůstávají zachována."],["Co si mám připravit před příjezdem technika?","Připravte značku, model, popis závady a případný chybový kód. Při úniku vody, kouři nebo zápachu spáleniny spotřebič nepoužívejte a nerozebírejte ho."],["Vyplatí se oprava, nebo je lepší nový spotřebič?","Porovnejte cenu zjištěné opravy se stavem spotřebiče a s cenou vhodné náhrady. Po diagnostice vám sdělíme, co se musí opravit a kolik to bude stát; rozhodnutí je na vás."],["Co zahrnuje diagnostika a kdy se platí?","Při diagnostice technik ověří pravděpodobnou příčinu závady a navrhne další postup. Pokud opravu schválíte a provedeme ji, diagnostiku neúčtujeme. Při odmítnutí opravy může být zpoplatněna podle podmínek sjednaných předem."]];
// Link each district to its documented service record. Keep the hub and sitemap in sync.
const decemberDistrictCases = new Map([
 [1, [
   'Lednice v Praze 1 se nerozběhla. Kompresor mohl zůstat',
   'U lednice s kompresorem Embraco EMT 2121U se motor nerozbíhal. Technik našel vadný rozběhový kondenzátor a vyměnil ho na místě. Lednice pak opět fungovala s původním kompresorem. Zákazník zaplatil 1 680 Kč.',
   '/realizace.html#lednice-praha-1', 'Jak se podařilo zachovat původní kompresor'
 ]],
 [2, [
   'Výměna topného tělesa pračky AEG na Vinohradech',
   'Zákazník z Prahy 2 hlásil, že pračka nevypouští vodu. Technik vyměnil topné těleso a pračku vyčistil. Zakázka stála 2 850 Kč. Co přesně bránilo odtoku, záznam neuvádí. Při podobné závadě nám řekněte, ve které fázi praní zůstane v bubnu voda.',
   '/realizace.html#aeg-pracka-topne-teleso-cisteni-vinohrady', 'Co uvádí servisní záznam pračky AEG'
 ]],
 [5, [
   'Výměna zámku dvířek mikrovlnné trouby AEG v Praze 5',
   'Zákazník si všiml problému s dvířky. U této trouby technik vyměnil jejich zámek. Cena opravy byla 2 350 Kč. Při objednání uveďte, zda dvířka nejdou dovřít, nebo se trouba nespustí ani po jejich zavření.',
   '/realizace.html#aeg-mikrovlnna-trouba-zamek-praha-5', 'Záznam výměny zámku dvířek'
 ]],
 [8, [
   'Myčka Bosch v Kobylisích se zastavovala a displej blikal',
   'V myčce zůstávala voda. Technik v Praze 8 zjistil, že se dvířka špatně dovírají. Vyměnil jejich zámek a cena opravy byla 1 860 Kč. Když se myčka zastavuje, pomůže nám vědět, co v té chvíli ukazuje displej.',
   '/realizace.html#bosch-mycka-zamek-dvirek-kobylisy', 'Podrobnosti opravy myčky v Kobylisích'
 ]],
 [11, [
   'Myčka Indesit na Chodově hlásila chybu 13',
   'Hlášení se objevovalo jednu až dvě minuty po spuštění. Technik opravil programátor a myčka znovu fungovala. Tento zásah v Praze 11 stál 2 716 Kč. Při objednání nám kromě kódu řekněte, za jak dlouho po spuštění se chyba objeví.',
   '/realizace.html#indesit-mycka-chyba-13-programator-chodov', 'Průběh opravy programátoru myčky Indesit'
 ]],
 [12, [
   'U trouby Brandt na Kamýku se nezapínal programátor',
   'Programátor trouby se nezapnul, i když měl napájení. Technik v Praze 12 opravil samotný programátor a ověřil jeho funkci. Oprava stála 2 340 Kč. Pokud se vaše trouba nezapne, uveďte, zda svítí displej a jestli ovládání reaguje na volbu režimu.',
   '/realizace.html#brandt-trouba-oprava-programatoru-kamyk', 'Záznam opravy trouby Brandt na Kamýku'
 ]],
 [14, [
   'Troubě Zanussi na Černém Mostě nefungoval horkovzduch',
   'U této trouby v Praze 14 technik vyměnil kruhové topné těleso pro horkovzduch. Zakázka stála 2 350 Kč. Při hlášení závady rozlište, zda trouba nehřeje vůbec, nebo nefunguje jen určitý režim, například horkovzduch či horní ohřev.',
   '/realizace.html#zanussi-trouba-horkovzduch-praha-14', 'Jakou součástku technik vyměnil'
 ]],
 [15, [
   'Pračka Miele ve Štěrboholech měla nefunkční displej',
   'Zákazník měl také podezření, že pračka neohřívá vodu. Technik opravil řídicí modul a vyměnil topné těleso. Celá zakázka stála 3 218 Kč. Při objednání nám pomůže, když popíšete i to, zda pračka se zhasnutým displejem dokončí program.',
   '/realizace.html#miele-pracka-displej-ohrev-sterboholy', 'Záznam obou prací na pračce Miele'
 ]],
 [16, [
   'Pračka se sušičkou Ariston v Lipencích nevypouštěla vodu',
   'V servisním záznamu tohoto modelu je uveden kód F08. Technik vyměnil vypouštěcí čerpadlo a pročistil systém. Zakázka stála 2 600 Kč. U jiného modelu samotný kód k určení vadného dílu nestačí. Napište nám také, zda se problém objevuje při praní, nebo při sušení.',
   '/realizace.html#ariston-pracka-susicka-f08-praha-lipence', 'Záznam opravy spotřebiče Ariston 2 v 1'
 ]],
 [20, [
   'Myčka Bosch v Horních Počernicích hlásila E19',
   'Technik u této myčky v Praze 20 vyměnil ventil a myčku vyčistil. Cena celé zakázky byla 2 040 Kč. Pokud se vám zobrazuje stejný kód, připište k němu označení E-Nr ze štítku. Podle něj ověříme přesnou variantu myčky.',
   '/realizace.html#bosch-mycka-e19-ventil-praha-20', 'Podrobnosti výměny ventilu a čištění'
 ]],
 [22, [
   'Myčka Beko v Kolovratech hlásila E01 a unikala z ní voda',
   'Za diagnostiku zákazník zaplatil 1 500 Kč. Technik doporučil výměnu čerpadla při další návštěvě. Provedení výměny nemáme potvrzené, proto uvedená částka platí jen za diagnostiku.',
   '/realizace.html#beko-mycka-e01-diagnostika-kolovraty', 'Co technik zjistil při diagnostice v Kolovratech'
 ]],
]);
export const updatedDistrictPages = new Set([
 'servis-praha-obvody.html',
 ...Array.from(decemberDistrictCases.keys(), n=>'opravy-spotrebicu-praha-'+n+'.html')
]);
const localCases=new Map([
 ...decemberDistrictCases,
 [3, ['Pračka AEG v Žižkově silně hučela při odstřeďování', 'U modelu AEG L6FBG68SC technik zjistil vadné ložisko, vyměnil je u zákazníka a ověřil chod pračky. Tato konkrétní oprava stála 3 860 Kč.', 'https://elektrospecialist.info/pripady/vymena-loziska-pracky-aeg-zizkov.html', 'Fotografie opravy pračky v Žižkově']],
 [4, ['Trouba Gorenje na Praze 4 nehřála shora', 'Horní topné těleso bylo v pořádku. Příčinou byl vadný přepínač funkcí. Po výměně technik ověřil horní ohřev; konkrétní oprava stála 2 130 Kč.', '/trouba-nehreje.html#pripad-gorenje-praha-4', 'Podrobnosti opravy trouby Gorenje']],
 [6, ['Myčka Bosch na Praze 6 hlásila E15', 'Myčka hlásila E15 a nepřetržitě vypouštěla. Technik našel netěsnost u vany v oblasti čerpadla a vyměnil těsnění. Tento zásah stál 2 640 Kč; stejný kód u jiného stroje neurčuje vadu.', 'https://elektrospecialist.info/pripady/oprava-mycky-bosch-e15-praha-6.html', 'Fotografie opravy myčky Bosch']],
 [7, ['Oprava dvířek pračky na Praze 7', 'Za opravu dvířek pračky zákazník v tomto případě zaplatil 1 860 Kč. Cenu dalšího zásahu technik potvrdí až po upřesnění modelu a závady.', '/realizace.html#pracka-praha-7', 'Přehled realizací a fotografie']],
 [10, ['Trouba Amica v Záběhlicích nehřála', 'Technik našel podhořelý přepínač funkcí, vyměnil ho a zprovoznil troubu. Tato konkrétní oprava stála 2 800 Kč.', '/realizace.html#amica-trouba-praha-10', 'Celý případ opravy trouby Amica']],
]);

export const districtsWithCases = new Set(localCases.keys());

function once(html, pattern, replacement){
 if(!pattern.test(html))throw new Error('Missing SEO source: '+pattern);
 return html.replace(pattern,replacement);
}

export async function refineHomepageSeo({dest,origin,locs}){
 const get=name=>readFile(resolve(dest,name),'utf8');
 const save=(name,html)=>writeFile(resolve(dest,name),html);
 let h=await get('index.html');
 h=once(h,/<title>[^<]+<\/title>/, '<title>'+title+'</title>');
 h=once(h,/<meta name="description" content="[^"]*">/, '<meta name="description" content="'+description+'">');
 h=once(h,/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="'+title+'">');
 h=once(h,/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="'+description+'"><meta property="og:type" content="website"><meta property="og:url" content="'+origin+'/"><meta property="og:image" content="'+origin+originalPhoto+'"><meta property="og:image:alt" content="Dvířka pračky při skutečné opravě v Praze 7">');
 h=once(h,/<h1>Opravy domácích spotřebičů<br><span>u vás doma<\/span><\/h1>/,'<h1>Opravy domácích spotřebičů v Praze<br><span>u vás doma</span></h1>');
 h=once(h,/<p class="lead conversion-question">[^<]+<\/p>/,"<p class=\"lead conversion-question\">Elektro Specialist opravuje pračky, myčky nádobí, sušičky, trouby a indukční desky v Praze a Středočeském kraji. Výjezd technika je zdarma; diagnostiku neúčtujeme, pokud opravu schválíte a provedeme ji. Orientační ceny začínají od 990 Kč u myček, od 1 090 Kč u praček a sušiček a od 1 070 Kč u trub; cenu opravy indukce určíme podle závady. Telefonické objednávky i výjezdy techniků probíhají denně od 8:00 do 23:00; konkrétní termín potvrdíme podle adresy a dostupnosti.</p>");
 h=once(h,/<div class="redesign-catalog" aria-label="Orientační ceny podle spotřebiče">[\s\S]*?<\/div><p class="redesign-note">[\s\S]*?<\/p>/,block=>block.replace('Orientační ceny podle spotřebiče','Služby podle spotřebiče').replace(/<strong>(?:od [^<]+|Dle závady)<\/strong>/g,'').replace(/<p class="redesign-note">[\s\S]*?<\/p>/,'<p class="redesign-note"><a href="#orientacni-ceny">Orientační ceník podle spotřebiče</a>.</p>'));
 h=once(h,/<section class="soft" id="orientacni-ceny">[\s\S]*?<\/section>/,block=>block
   .replace('Ceník oprav a skutečný příklad opravy','Orientační ceny oprav domácích spotřebičů')
   .replace('<table><thead>','<span id="servisni-cenik-2026"></span><div style="overflow-x:auto"><table><caption>Ceník k prosinci 2026</caption><thead>')
   .replace(/<th>/g,'<th scope="col">')
   .replace(/<tr><td>([^<]+)<\/td><td>/g,'<tr><th scope="row">$1</th><td>')
   .replace(/<tr><td><a href="https:\/\/diagnostikazdarma\.cz\/">[^<]+<\/a><\/td><td>[^<]+<\/td><\/tr>/,'')
   .replace(/<tr><th scope="row">Oprava dvířek pračky v Praze 7[^<]*<\/th><td>[^<]+<\/td><\/tr>/,'')
   .replace('</table>','</table></div>')
   .replace(' Uvedená realizace je samostatný skutečný případ.','')
   .replace('<a href="realizace.html">Skutečné opravy</a>','<p>Podrobný ceník: <a href="/servis-pracek-praha.html#servisni-cenik-2026">pračky</a> · <a href="/servis-mycek-praha.html#servisni-cenik-2026">myčky</a> · <a href="/servis-susicek-praha.html#servisni-cenik-2026">sušičky</a> · <a href="/servis-trub-praha.html#servisni-cenik-2026">trouby</a>.</p>'));
 h=once(h,/<section class="soft" id="servisni-cenik-2026">[\s\S]*?<\/section>/,'');
 h=h.replace(/(<section[^>]*id="chybove-kody-servis"[^>]*>[\s\S]*?<\/section>)/,block=>block
   .replace('<h2>Chybové kódy a ceny oprav</h2>','<h2>Chybové kódy spotřebičů</h2>')
   .replace('<th>Možná cena opravy</th>','').replace(/<th>Možná cena opravy<\/th>/g,'')
   .replace(/(<tr><th scope="row">[^<]*<\/th><td>[^<]*<\/td>)<td>[^<]*<\/td>(<\/tr>)/g,'$1$2'));
 h=once(h,/(<section class="soft" id="caste-dotazy"><div class="wrap faq"><h2>Časté dotazy<\/h2>)(?:<details>[\s\S]*?<\/details>)+/,(all,head)=>head+faqContent.map(([name,answer])=>'<details><summary>'+name+'</summary><p>'+answer+'</p></details>').join(''));
 h=h
  .replace('<strong>Praha: dle dostupnosti</strong><span>Praha a Středočeský kraj: termín podle dostupnosti.</span>','<strong>24 měsíců</strong><span>Záruka na provedené opravy</span>')
  .replace('Výjezd je zdarma. Diagnostiku při schválené a provedené opravě neúčtujeme samostatně. Cenu a podmínky si odsouhlasíte předem.','Cenu a podmínky si odsouhlasíte předem.')
  .replace('Dostupnost. Výjezd zdarma.','Dostupnost.')
  .replace('podle dostupnosti. Výjezd zdarma.','podle dostupnosti.')
  .replace('IČO 17707943. Vratislavova 21/26, Praha 2 – Vyšehrad.</p>','IČO 17707943. Vratislavova 21/26, Praha 2 – Vyšehrad.</p>'+visitorHours)
  .replace('<a href="kontakt-firma.html">Ověřit údaje společnosti</a>','<a href="kontakt-firma.html">O nás a kontaktní údaje</a>')
  .replace(/<a class="btn" href="tel:\+420770644383">Zavolat technikovi: \+420 770 644 383<\/a>/g,'');
 const photo='<figure><a href="/realizace.html"><img src="'+originalPhoto+'" width="864" height="1536" alt="Dvířka pračky při skutečné opravě v Praze 7" loading="lazy" decoding="async" style="width:min(100%,360px);height:auto"></a><figcaption>Oprava dvířek pračky, Praha 7: doložená zakázka za 1 860 Kč.</figcaption></figure>';
 h=once(h,/<img class="category-photo" src="images\/pracky\.webp"[^>]+>/,'<img class="category-photo" src="https://elektrospecialist.info/photos/1000149966.jpg" width="1400" height="1055" alt="Výměna ložiska pračky AEG v Praze 3 – Žižkov" loading="lazy" decoding="async">');
 h=once(h,/<img class="category-photo" src="images\/mycky\.webp"[^>]+>/,'<img class="category-photo" src="https://elektrospecialist.info/photos/1000149962.jpg" width="1400" height="1055" alt="Servisní dokumentace myčky Bosch s chybou E15 v Praze 6" loading="lazy" decoding="async">');
 h=once(h,/(<section class="soft" id="overene-realizace">[\s\S]*?<\/p>)/, '$1'+photo);
 h=h.replace(/(<a class="btn dark-outline" href="https:\/\/maps\.app\.goo\.gl\/5jGoca9Hrc9frP116"[^>]*>Recenze a profil na Google<\/a>)/,'$1 <a href="'+firm+'">Veřejné recenze na Firmy.cz</a>');
 h=h.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g,(block,open,raw,close)=>{
   const data=JSON.parse(raw);
   if(data['@type']==='FAQPage'){data['@id']=origin+'/#caste-dotazy';data.inLanguage='cs';data.mainEntity=faqContent.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}));return open+JSON.stringify(data)+close;}
   const business=data['@graph']?.find(n=>n['@id']===origin+'/#organization');
   if(!business)return block;
   business.email='specialistelektro@gmail.com';
   business.openingHoursSpecification=[{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday'],opens:'09:00',closes:'18:00'},{'@type':'OpeningHoursSpecification',dayOfWeek:['Saturday','Sunday'],opens:'10:00',closes:'17:00'}];
   business.sameAs=[firm,'https://mapy.com/cs/?source=firm&id=13463315',business.hasMap].filter(Boolean);
   business.image=origin+originalPhoto;
   const keys=[['Oprava praček','servis-pracek-praha.html',1090],['Oprava myček nádobí','servis-mycek-praha.html',990],['Oprava sušiček','servis-susicek-praha.html',1090],['Oprava elektrických trub','servis-trub-praha.html',1070],['Oprava indukčních desek','servis-indukcnich-desek-praha.html',null]];
   business.hasOfferCatalog.itemListElement=keys.map(([name,slug,minPrice])=>({'@type':'Offer',url:origin+'/'+slug,itemOffered:{'@type':'Service',name,provider:{'@id':business['@id']}},...(minPrice===null?{}:{priceSpecification:{'@type':'PriceSpecification',minPrice,priceCurrency:'CZK'}})}));
   return open+JSON.stringify(data).replace(/</g,'\\u003c')+close;
 });

 // Keep real booking controls and the existing submission contract; remove duplicate contact actions.
 const heroActions=/<div class="redesign-actions">[\s\S]*?<\/div>/;
 const cleanedActions='<div class="redesign-actions"><a class="btn" href="tel:+420770644383">Zavolat: 770 644 383</a><a class="btn outline" href="https://wa.me/420770644383">Napsat na WhatsApp</a></div>';
 h=once(h,heroActions,'__HOME_BOOKING_ACTIONS__');
 h=h.replace(/ · Poradit se telefonicky: <a\b[^>]*>[^<]*<\/a>/g,'')
    .replace(/\. Nebo volejte <a\b[^>]*>[^<]*<\/a>\./g,'.')
    .replace(/<a\b[^>]*href=["'](?:tel:[^"']*|https:\/\/wa\.me\/[^"']*|\/?#callback)["'][^>]*>[\s\S]*?<\/a>/gi,'')
    .replace(/<div class="buttons">\s*<\/div>/g,'')
    .replace(/<section class="soft emergency-faq">[\s\S]*?<\/section>/g,'')
    .replace(/alt="Servis sušičky prádla – ilustrační zobrazení"/g,'alt="Sušička prádla"')
    .replace(/alt="Servis elektrické trouby – ilustrační zobrazení"/g,'alt="Elektrická trouba"')
    .replace(/alt="Servis indukční varné desky – ilustrační zobrazení"/g,'alt="Indukční varná deska"')
    .replace('Operátoři každý den','Telefonické objednávky a výjezdy každý den')
    .replace('Spotřebič nefunguje? Zavolejte, pomůžeme vám najít řešení.','Jak domlouváme servisní výjezd')
    .replace('__HOME_BOOKING_ACTIONS__',cleanedActions);
 h=once(h,/(<section[^>]*id="kontakt"[^>]*>[\s\S]*?<h2>[^<]+<\/h2>)/,'$1<p><strong>Telefonické objednávky a výjezdy techniků:</strong> denně 8:00–23:00. Přesný termín závisí na adrese a dostupnosti technika.</p>');
 h=once(h,/<section class="soft" id="orientacni-ceny">[\s\S]*?<\/section>/,block=>block.replace(/<tr><th scope="row">(?:Výjezd technika|Diagnostika při provedené opravě|Diagnostika při odmítnutí opravy|Indukční desky)[^<]*<\/th><td>[^<]*<\/td><\/tr>/g,''));
 h=once(h,/<\/main>/,'<p class="wrap fine">Obsah: <a href="/kontakt-firma.html">Elektro Specialist s.r.o.</a> · Aktualizováno <time datetime="2026-12-12">12. prosince 2026</time>.</p></main>');
 const dispatchHours={'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],opens:'08:00',closes:'23:00'};
 h=h.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g,(block,open,raw,close)=>{
   const data=JSON.parse(raw);
   if(data['@type']!=='Service')return block;
   data.hoursAvailable=dispatchHours;
   return open+JSON.stringify(data)+close;
 });
 h=once(h,/<\/main>/,"<section class=\"soft\" id=\"vybrane-recenze\"><div class=\"wrap\"><h2>Vybrané recenze z Google Maps</h2><p>Zákazníci v těchto recenzích oceňují rychlou opravu pračky, přístup servisu a dochvilnost technika. Níže jsou stručná shrnutí, nikoli doslovné citace.</p><ul><li>Po rychlé opravě pračky byl zákazník se servisem spokojený. <a href=\"https://maps.app.goo.gl/durMfKpPcfPPxPin9\" rel=\"noopener noreferrer\">Recenze opravy pračky na Google Maps</a></li><li>Zákaznice byla spokojená s obsluhou a servis doporučila. <a href=\"https://maps.app.goo.gl/VbYTeg6WgLKFqW1x7\" rel=\"noopener noreferrer\">Recenze obsluhy na Google Maps</a></li><li>Zákaznice ocenila zdvořilost a dochvilnost technika. <a href=\"https://maps.app.goo.gl/YP61mEyEAseutdwDA\" rel=\"noopener noreferrer\">Recenze přístupu technika na Google Maps</a></li></ul></div></section></main>");
 h=h.replace(/<a\b[^>]*>Recenze a profil na Google<\/a>/g,'').replace(/<a\b[^>]*>Veřejné recenze na Firmy\.cz<\/a>/g,'');
 await save('index.html',h);

 let t=await get('podminky-servisu.html');
 t=once(t,/<h2>Reklamace<\/h2>/,'<h2>Záruka a reklamace</h2><p>'+guarantee+'</p>');
 await save('podminky-servisu.html',t);
 let r=await get('reklamace.html');
 r=once(r,/Případná smluvní záruka se řídí potvrzením; zákonná práva z vadného plnění zůstávají zachována\./,guarantee);
 await save('reklamace.html',r);
 const oven=await get('servis-trub-praha.html');
 await save('servis-trub-praha.html',once(oven,/<\/main>/,'<section class="soft" id="pripad-amica-praha-10"><div class="wrap"><h2>Z praxe: trouba Amica v Záběhlicích nehřála</h2><p>Technik vyměnil podhořelý přepínač funkcí a ověřil chod trouby. Oprava stála 2 800 Kč; nejde o sazbu pro jinou zakázku.</p><p><a href="/realizace.html#amica-trouba-praha-10">Celý případ opravy trouby Amica</a></p><h3>Zanussi: nefungoval horkovzduch</h3><p>V Praze 14 na Černém Mostě technik vyměnil kruhové topné těleso. Tato konkrétní oprava stála 2 350 Kč.</p><p><a href="/realizace.html#zanussi-trouba-horkovzduch-praha-14">Celý případ opravy trouby Zanussi</a></p></div></section></main>'));
 const portfolio=await get('realizace.html');
 for(const [district,[,,link]] of decemberDistrictCases){
   const anchor=link.split('#')[1];
   if(!anchor||!portfolio.includes('id="'+anchor+'"'))throw Error('Missing local service record for Praha '+district);
 }
 for(let district=1;district<=22;district++){
   const name='opravy-spotrebicu-praha-'+district+'.html';
   let p=await get(name);
   const proof=localCases.get(district);
   if(proof){
     const [heading,summary,link,label]=proof;
     p=once(p,/<\/main>/,'<section class="soft"><div class="wrap"><h2>'+heading+'</h2><p>'+summary+'</p><p><a href="'+link+'">'+label+'</a></p></div></section></main>');
   }else{
     p=once(p,/<meta name="robots" content="index,follow">/,'<meta name="robots" content="noindex,follow">');
     const i=locs.indexOf(origin+'/'+name);
     if(i!==-1)locs.splice(i,1);
   }
   await save(name,p);
 }
}

export const refreshedDecember12 = new Set(['','realizace.html','servis-trub-praha.html','servis-praha-obvody.html','pracka-bosch-e18.html','kontakt-firma.html','podminky-servisu.html','reklamace.html',...[...localCases.keys()].map(n=>'opravy-spotrebicu-praha-'+n+'.html')]);
