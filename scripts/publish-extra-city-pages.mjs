import {readFile, readdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const cities = [
  [
    "brno",
    "Brno",
    "v Brně",
    "Předem upřesněte adresu v Brně nebo okolí. U vestavných spotřebičů popište, jak je zařízení přístupné; kvůli objednání jej nedemontujte.",
    [
      [
        "Pračka se zastaví před odstřeďováním",
        "Při poptávce napište, zda v bubnu zůstala voda nebo zda pračka vodu vypustí, ale buben se neroztočí. Uveďte poslední dokončenou fázi programu a případný kód.",
        "Pokud pračka při odstřeďování silně poskakuje nebo teče, nepouštějte znovu stejný program. K určení příčiny pomůže značka a přesný model."
      ],
      [
        "Myčka nevypouští vodu nebo nedomyje nádobí",
        "Voda na dně po dokončení programu a špatně umyté nádobí jsou dva různé příznaky. Napište, zda myčka normálně napustí, zda se cyklus zastaví a v jaké fázi se objeví chyba.",
        "U vestavné myčky pomůže upřesnit typ instalace. Máte-li na displeji kód, vyfoťte jej spolu s typovým štítkem; při úniku vody mimo myčku ji už nespouštějte."
      ],
      [
        "Sušička běží, ale prádlo zůstává mokré",
        "Uveďte, zda se buben otáčí a prádlo se zahřívá, zda program končí příliš brzy a jestli chyba nastává i při menší náplni.",
        "Pokud sušička hlásí nádržku, připište, zda máte samostatnou nádržku nebo přímý odvod do odpadu. Při zápachu spáleniny zařízení odstavte."
      ],
      [
        "Elektrická trouba nehřeje v jednom režimu",
        "Napište, zda nefunguje horní či spodní ohřev, horký vzduch nebo všechny režimy. Opište případnou chybu a zmiňte, zda funguje ovládání.",
        "Při jiskření nebo opakovaném vybavování jističe troubu znovu nezapínejte. U vestavné trouby stačí popsat přístup bez demontáže."
      ],
      [
        "Indukční deska ohřívá jen na některých zónách",
        "Při popisu závady upřesněte, které zóny nereagují a zda panel ukazuje kód nebo symbol. Je užitečné vědět, zda stejná nádoba dříve na zóně fungovala.",
        "Při prasklém skle, jiskření nebo zápachu desku nepoužívejte. Před návštěvou technika nezasahujte do pevného elektrického připojení."
      ]
    ]
  ],
  [
    "karlovy-vary",
    "Karlovy Vary",
    "v Karlových Varech",
    "Popište, jestli je spotřebič volně stojící, nebo vestavný. Bez demontáže stačí fotografie jeho přední strany a přístupného typového štítku.",
    [
      [
        "Pračka zůstane plná vody",
        "Voda v bubnu po skončení programu nemusí znamenat vadné čerpadlo. Při hlášení závady rozlište, zda pračka vypustí alespoň část vody, nebo se vůbec nedostane k vypouštění.",
        "Před objednáním napište, jestli selhal stejný program už dříve, zda zůstala voda uvnitř a jaký kód se zobrazil. Dvířka s vodou v bubnu neotvírejte násilím."
      ],
      [
        "Myčka napustí, ale nádobí zůstane špinavé",
        "Pokud je po programu ve vaně voda, ještě to neznamená, že obíhala během mytí. Zaznamenejte, zda je nádobí po programu studené nebo jen nerovnoměrně umyté.",
        "Fotografie náplně a míst se zbytky pomůže odlišit nevhodné uložení od závady. V případě vody na podlaze myčku dále nespouštějte."
      ],
      [
        "Sušička hlásí plnou nádržku",
        "Nejdřív sdělte, zda sušička sbírá kondenzát do nádržky, nebo je napojená přímo na odpad. Hlášení po několika minutách je důležitý údaj i tehdy, když nádržka vypadá prázdná.",
        "Vyfoťte hlášení a doplňte, zda se chyba objevila po změně zapojení. Neodpojujte vnitřní hadice ani nerozebírejte odvod kondenzátu."
      ],
      [
        "Trouba peče jen z jedné strany",
        "Když okraje nebo spodní část pokrmu zůstávají nedopečené, připravte název použitého programu. Porucha pouze v jednom režimu je jiná situace než úplná ztráta ohřevu.",
        "Napište, jestli displej reaguje a zda trouba dosáhne nastavené teploty podle kontrolky. Při jiskření nebo opakovaném vybavování jističe nic dalšího nezkoušejte."
      ],
      [
        "Indukce nedetekuje známý hrnec",
        "Pokud deska nerozpozná nádobu, která na ní dříve fungovala, pomůže vědět, zda se to týká jedné zóny, nebo více zón. Uveďte i případný symbol na displeji.",
        "Má-li sklo prasklinu, desku nepoužívejte. Technikovi popište, kdy se chování změnilo; pokusné připojování k síti ani sundávání desky není potřeba."
      ]
    ]
  ],
  [
    "liberec",
    "Liberec",
    "v Liberci",
    "Při poptávce napište konkrétní adresu a případné omezení přístupu ke spotřebiči. Domluvu návštěvy tím zjednodušíte zejména u zařízení zabudovaných do kuchyňské linky.",
    [
      [
        "Pračka vibruje při odstřeďování",
        "Rozdíl mezi hlukem během praní a silnými vibracemi až při odstřeďování pomůže popsat závadu přesněji. Uveďte, zda se změna projevila náhle, po přesunutí, nebo postupně.",
        "Doplňte, jestli se problém týká všech náplní. Pokud pračka prudce poskakuje a hrozí poškození hadic, nepouštějte další odstřeďování."
      ],
      [
        "Myčka hlásí kód na začátku programu",
        "Zaznamenejte, co myčka stihne udělat před chybou: vydá zvuk vypouštění, napustí vodu, nebo se vůbec nerozběhne. Přiložte snímek přesného kódu a typového štítku.",
        "Hlášení uvedené bez modelu nestačí k určení součásti. Pokud se chyba objevila po úpravě přívodu vody, připište to k poptávce."
      ],
      [
        "Sušička zastavuje uprostřed programu",
        "Pokud se cyklus ukončí dřív a prádlo zůstane vlhké, poznamenejte si, zda šlo o časový program, nebo program řízený schnutím. Důležité je i to, zda byl buben po zastavení teplý.",
        "Uživatelsky přístupné filtry lze zkontrolovat podle návodu. Pokud se stroj přehřívá nebo je cítit spálenina, zařízení odstavte."
      ],
      [
        "Trouba ukazuje chybu po výpadku proudu",
        "Po výpadku si zapište přesné hlášení a zda lze zvolit režim. U některých zařízení se po obnovení napájení může vyžadovat nastavení času; řiďte se návodem konkrétního modelu.",
        "Pokud jistič vypadl při pečení nebo po opětovném zapnutí, troubu nespouštějte znovu jen pro ověření. Popište, zda se výpadek týkal i dalších spotřebičů."
      ],
      [
        "Indukce se vypíná při vaření",
        "Důležité je, zda se vypne jen jedna zóna, nebo zhasne celý panel. Připište, jestli se závada objeví až po vaření na několika zónách a zda panel ukáže symbol.",
        "Při zápachu spáleniny desku odstavte. Bezpečné je zdokumentovat běžně viditelné hlášení, nikoli odpojovat spotřebič ze svorek."
      ]
    ]
  ],
  [
    "plzen",
    "Plzeň",
    "v Plzni",
    "Připravte přesný typ spotřebiče a způsob, jak se závada projevuje. Pokud objednáváte opravu pro nájemní byt nebo někoho jiného, předem domluvte osobu pro předání a schválení opravy.",
    [
      [
        "Pračka nenapouští vodu",
        "U poptávky napište, zda program nejprve zamkne dvířka a potom čeká, nebo se nespustí vůbec. Jde o rozdíl mezi fází spuštění programu a samotným napouštěním.",
        "Bez rozpojování hadic lze zkontrolovat jen běžně přístupný přívod v obvyklé poloze. Zmiňte, pokud závada začala po odstávce vody nebo práci na rozvodech."
      ],
      [
        "Myčka zůstává mezi cykly mokrá",
        "Jestliže je nádobí čisté, ale výrazně mokřejší než dříve, uveďte typ nádobí a program. Jinou informací je voda stojící na dně myčky po skončení cyklu.",
        "Pošlete snímek, kde se voda drží, a přesný model. Při úniku vody mimo spotřebič myčku nepoužívejte."
      ],
      [
        "Sušička hřeje, ale suší neobvykle dlouho",
        "Uveďte, zda se podobně prodloužily všechny programy, nebo jen konkrétní typ prádla. Popište také, jak mokré bylo prádlo po předchozím odstředění; dlouhý cyklus sám neprokazuje závadu ohřevu.",
        "Pokud návod umožňuje běžné čištění filtrů, zaznamenejte, jestli už proběhlo. Do chladivového okruhu ani prostoru za servisním krytem nezasahujte."
      ],
      [
        "Trouba nedrží nastavenou teplotu",
        "Napište, zda trouba ohřívá pomalu, přehřívá pokrm, nebo nedosáhne očekávaného výsledku jen při jednom režimu. Při poptávce pomůže použitý režim a okamžik, kdy se chování změnilo.",
        "Není potřeba zkoušet odkrytou troubu ani zasahovat do snímače. Při kouři nebo zápachu z elektroinstalace troubu bezpečně odstavte."
      ],
      [
        "Ovládání indukční desky nereaguje",
        "Pokud panel svítí, ale nedovolí zvolit zónu, pošlete viditelný symbol a zapište, zda se deska obvykle chová stejně při zapnuté pojistce ovládání. Funkce zámku se ověřuje podle návodu daného modelu.",
        "U úplně zhasnutého panelu popište, zda předtím proběhl výpadek proudu. K pevnému připojení ani elektrickému rozvaděči kvůli testu nezasahujte."
      ]
    ]
  ]
];

const appliance = [
  ['pracek','praček','Pračky','pračka','pracka-nejde-zapnout.html','Základní kontrola pračky, která nejde zapnout'],
  ['mycek','myček nádobí','Myčky nádobí','myčka','mycka-nevypousti-vodu.html','Co dělat, když myčka nevypouští'],
  ['susicek','sušiček','Sušičky','sušička','susicka-nesusi.html','Jak popsat závadu sušičky'],
  ['trub','elektrických trub','Elektrické trouby','trouba','trouba-nehreje.html','Co zkontrolovat, když trouba nehřeje'],
  ['indukcnich-desek','indukčních desek','Indukční desky','indukční deska','indukce-nehreje.html','Jak popsat problém indukční desky']
];

const slug = (city, service) => 'mesto-'+city+'-servis-'+service+'.html';
const brno = 'servis-spotrebicu-brno.html';
const citiesSection = '/servis-mesta.html#dalsi-mesta';
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const a = (path, label) => '<a href="'+esc(path)+'">'+esc(label)+'</a>';
const call = '<a class="call" href="tel:+420770644383">770 644 383</a>';
const cta = '<p class="catalog-actions"><a class="btn primary" href="tel:+420770644383">Zavolat do servisu</a> <a class="btn" href="/#callback">Poptat opravu</a></p>';

function layout(origin, name, title, desc, place, intro, content) {
  const canonical = origin+'/'+name;
  const org = origin+'/#organization';
  const schema = {
    '@context':'https://schema.org',
    '@graph':[
      {'@type':'Service','@id':canonical+'#service','url':canonical,'name':title,'description':desc,'provider':{'@id':org,'@type':'Organization','name':'Elektro Specialist s.r.o.','url':origin+'/'},'areaServed':{'@type':'City','name':place}},
      {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Elektro Specialist','item':origin+'/'},{'@type':'ListItem','position':2,'name':'Oblasti servisu','item':origin+'/servis-mesta.html'},{'@type':'ListItem','position':3,'name':title,'item':canonical}]}
    ]
  };
  return '<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="index,follow"><title>'+esc(title)+' | Elektro Specialist</title><meta name="description" content="'+esc(desc)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:type" content="website"><meta property="og:locale" content="cs_CZ"><meta property="og:url" content="'+canonical+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head><body><a class="skip" href="#obsah">Přejít na obsah</a><header class="top"><div class="wrap nav"><a class="brand" href="/">Elektro Specialist<small>Servis domácích spotřebičů</small></a><nav class="links" aria-label="Hlavní navigace">' +a(citiesSection,'Oblasti servisu')+'</nav>'+call+'</div></header><main id="obsah"><section class="catalog-heading"><div class="wrap"><p class="eyebrow">Elektro Specialist · '+esc(place)+'</p><h1>'+esc(title)+'</h1><p class="intro">'+esc(intro)+'</p>'+cta+'</div></section>'+content+'</main><footer><div class="wrap"><p>Elektro Specialist s.r.o. · IČO 17707943 · '+a('/kontakt-firma.html','O nás a kontakt')+' · '+a('/podminky-servisu.html','Podmínky servisu')+'</p></div></footer><script src="/events.js" defer></script></body></html>\n';
}
const section = (heading, inner) => '<section class="soft"><div class="wrap"><h2>'+esc(heading)+'</h2>'+inner+'</div></section>';
const card = (heading, inner) => '<article class="card"><h3>'+esc(heading)+'</h3>'+inner+'</article>';
const p = s => '<p>'+esc(s)+'</p>';
const common = 'Pošlete značku a model, adresu, popis závady a případný chybový kód. Dostupnost servisu v místě, termín a podmínky výjezdu potvrdíme podle adresy a typu spotřebiče.';
const phrases = [
  'Napište, jestli jde o volně stojící, nebo vestavný spotřebič; uveďte i fázi programu, ve které se závada objeví.',
  'Napište, zda je myčka vestavná a jak vypadá nádobí po posledním programu.',
  'Uveďte, kam odtéká kondenzát, pokud to víte, a zda problém nastává při všech programech.',
  'Napište, které režimy ohřevu fungují a zda je spotřebič vestavný.',
  'Uveďte, zda se závada týká jedné varné zóny, nebo celého spotřebiče.'
];
const brnoNotes = [
  ['Pračky','Při poptávce rozlište, zda zůstává voda v bubnu, jestli pračka neodstřeďuje, nebo zda uniká voda mimo spotřebič. Přidejte fázi programu a případný kód.'],
  ['Myčky nádobí','Napište, jestli myčka vůbec napouští, zda dokončí program a zda zůstane voda na dně. U vestavné myčky pomůže popis přístupu k rozvodům bez demontáže.'],
  ['Sušičky','Sdělte, zda program končí příliš brzy, prádlo je po celém programu vlhké nebo zařízení hlásí kondenzát. Přiložte typový štítek.'],
  ['Elektrické trouby','Rozlište horní ohřev, spodní ohřev a horkovzdušný režim. Při jiskření nebo vybavování jističe troubu bezpečně odstavte.'],
  ['Indukční desky','Napište, zda nereaguje ovládání, jedna zóna nebo celý spotřebič a jestli je vidět chybový symbol. Při prasklém skle desku nepoužívejte.']
];

export async function publishExtraCityPages({dest, origin, locs}) {
  const known = new Set(await readdir(dest));
  const links = new Set(locs);
  const productionPages = new Map();
  const exact = (name, html, anchor, replacement) => {
    if (html.split(anchor).length !== 2) throw Error('Expected exactly one insertion point in '+name);
    return html.replace(anchor, () => replacement);
  };
  const publish = async(name, html) => {
    const canonical = origin+'/'+name;
    if (known.has(name) || links.has(canonical)) throw Error('City route already exists: '+name);
    await writeFile(resolve(dest,name),html);
    known.add(name);
    links.add(canonical);
    locs.push(canonical);
    productionPages.set(name,html);
  };
  for (const [id,city,where,context,scenarios] of cities) {
    for(const [index,[service,gen,plural,singular,guide,guideLabel]] of appliance.entries()){
      const name = slug(id,service);
      const [problem,detail,safe] = scenarios[index];
      const title = 'Oprava '+gen+' '+where;
      const desc = title+'. '+problem+'. Zavolejte 770 644 383; dostupnost návštěvy a podmínky potvrdíme podle adresy.';
      const intro = 'Potřebujete opravit '+(['pračku','myčku nádobí','sušičku','elektrickou troubu','indukční desku'][index])+' '+where+'? Sdělte nám model, příznak a adresu. Dostupnost návštěvy a podmínky potvrdíme předem.';
      const cards = appliance.filter(item=>item[0]!==service).map(([key,,label])=>'<li>'+a('/'+slug(id,key),label)+'</li>').join('');
      const guideBlock=known.has(guide)?'<p>'+a('/'+guide,guideLabel)+'</p>':'';
      const body = section(problem,p(detail)+p(safe)+guideBlock)
        + section('Co uvést při objednání',p(common)+p(phrases[index])+p(context))
        + section('Další opravy '+where,'<ul>'+cards+'</ul><p>'+a(citiesSection,'Další města a oblasti servisu')+'</p>');
      await publish(name,layout(origin,name,title,desc,city,intro,body));
    }
  }
  await publish(brno,layout(origin,brno,'Opravy domácích spotřebičů v Brně','Opravy praček, myček, sušiček, elektrických trub a indukčních desek v Brně. Dostupnost termínu a podmínky ověřte na 770 644 383.','Brno','V Brně můžete poptat opravu pračky, myčky nádobí, sušičky, elektrické trouby i indukční desky. Zavolejte nebo použijte poptávku; dostupnost termínu a výjezdu ověříme podle adresy a závady.',section('Jakou techniku potřebujete opravit?','<div class="cards">'+brnoNotes.map(([h,text], i)=>card(h,p(text)+'<p>'+a('/'+slug('brno',appliance[i][0]),'Servis · '+h)+'</p>')).join('')+'</div>')+section('Jak poptat opravu v Brně',p(common)+p('U spotřebiče ve vestavbě napište také, jak je přístupný. Zařízení kvůli objednání nerozebírejte.')+'<p>'+a(citiesSection,'Všechna města a oblasti servisu')+'</p>')));
  const kutna='kutna-hora';
  const kutnaUrls=appliance.map(([service])=>slug(kutna,service));
  for (const name of kutnaUrls) if(!known.has(name)||!links.has(origin+'/'+name))throw Error('Missing established Kutná Hora page: '+name);
  const regionBlocks=[...cities.map(([id,city])=>[id,city]),[kutna,'Kutná Hora']].map(([id,city])=>card(city,'<ul>'+appliance.map(([service,,label])=>'<li>'+a('/'+slug(id,service),label)+'</li>').join('')+'</ul>')).join('')
    + '<p>'+a('/'+brno,'Přehled oprav domácích spotřebičů v Brně')+'</p>';
  const hub='<section class="soft" id="dalsi-mesta"><div class="wrap"><h2>Servis v dalších městech</h2><p>Vyberte město a druh spotřebiče. Dostupnost návštěvy a její podmínky potvrdíme pro vaši adresu.</p><div class="cards">'+regionBlocks+'</div></div></section>';
  const hubPath=resolve(dest,'servis-mesta.html');
  await writeFile(hubPath,exact('servis-mesta.html',await readFile(hubPath,'utf8'),'</main>',hub+'</main>'));
  const home=resolve(dest,'index.html');
  const currentHome=await readFile(home,'utf8');
  const homeLink='<p>'+a(citiesSection,'Další města: Karlovy Vary, Liberec, Plzeň, Kutná Hora a Brno')+'</p>';
  const pattern='<a href="/servis-mesta.html">Středočeský kraj</a></p></div></section>';
  await writeFile(home,exact('index.html',currentHome,pattern,'<a href="/servis-mesta.html">Středočeský kraj</a></p>'+homeLink+'</div></section>'));
  return productionPages;
}
