/* Ajuda per escriure el desig, sense cap cost i sense IA.
   · inspire(n): n desitjos escrits i revisats per AprènCat.
   · correct(text): regles pròpies + LanguageTool (el motor del corrector de Softcatalà), que és gratuït.
     El text només s'envia a LanguageTool quan la persona toca «Corregeix». Condicions: https://dev.languagetool.org/public-http-api
     (enllaç visible a languagetool.org i com a màxim 20 consultes per minut i persona). */
window.W27Ajuda = (() => {
  const DESITJOS = [
    'Que el 2027 et porti moltes rialles i abraçades.', 'Que aquest any trobis temps per a tot el que t’agrada.', 'Que cada dia del 2027 brilli com una estrella.',
    'Salut, feina i molta neu!', 'Que tinguis un any ple de llum i de bones notícies.', 'Que no et faltin mai les ganes de somriure.',
    'Que els teus somnis facin un pas endavant cada mes.', 'Que el 2027 et sorprengui, i sempre per bé.', 'Que tinguis la casa plena de gent que t’estima.',
    'Que cada muntanya que pugis tingui unes bones vistes.', 'Que aquest any siguis tan feliç com em fas sentir a mi.', 'Que el teu 2027 tingui més tardes tranquil·les i menys presses.',
    'Que la vida et torni totes les coses bones que fas.', 'Que trobis la pau en les coses petites.', 'Que aquest any ens veiem més i ens escrivim menys.',
    'Que tinguis molts motius per brindar.', 'Que el 2027 t’obri portes noves.', 'Que els dies difícils siguin pocs i curts.',
    'Que riguis fins que et faci mal la panxa.', 'Que tinguis el coratge de començar allò que sempre deixes per a demà.', 'Que aquest any aprenguis alguna cosa que et faci feliç.',
    'Que el cafè sigui calent i els dilluns, suaus.', 'Que les bones persones et trobin sempre.', 'Que el 2027 sigui l’any de fer aquell viatge.',
    'Que mai no et falti una mà per agafar.', 'Que trobis aparcament a la primera durant tot l’any!', 'Que els Reis et portin tot el que has demanat, i alguna sorpresa.',
    'Que tinguis un any ple de música, amics i bon menjar.', 'Que cada final d’aquest any sigui un bon començament.', 'Que confiïs en tu tant com hi confio jo.',
    'Que el 2027 et regali temps, que és el que més costa de trobar.', 'Que la salut t’acompanyi cada dia de l’any.', 'Que tinguis sempre un lloc on tornar.',
    'Que aquest any et tractis amb la mateixa tendresa amb què tractes els altres.', 'Que el 2027 tingui gust de xocolata amb xurros.', 'Que les teves passes et portin on vols anar.',
    'Que cada nit puguis dir: «Avui ha estat un bon dia».', 'Que tinguis molta neu a l’hivern i molt de sol a l’estiu.', 'Que siguis valent quan calgui i que descansis quan ho necessitis.',
    'Que aquest any diguis més vegades «sí» a tu i menys «sí» per compromís.', 'Que el 2027 ens trobi junts, celebrant alguna cosa bona.', 'Que tinguis un any de pel·lícula, de les que acaben bé.'
  ];
  let bag = [];
  function inspire(n = 3) { // no repeteix fins que han sortit tots
    const out = [];
    while (out.length < n) { if (!bag.length) bag = DESITJOS.filter(d => !out.includes(d)).sort(() => Math.random() - .5); out.push(bag.pop()); }
    return out;
  }

  // ── Regles pròpies: castellanismes freqüents i el subjuntiu dels desitjos ──
  const W = '\\p{L}·’\'-';
  const word = (a, b) => [new RegExp(`(?<![${W}])(?:${a})(?![${W}])`, 'giu'), b];
  // Primer les frases i després les paraules soltes. L'ordre importa.
  const PAIRS = `
    s[ée] tu mism[oa]=que siguis tu mateix|s[ée](?= (?:muy|molt|feliz|feliç|valiente|valent|valenta|fuerte|fort|forta|siempre|sempre|bueno|bona|bo|amable|paciente|pacient|más|més|tan|tu mateix))=que siguis|sed(?= (?:muy|molt|felices|feliços))=que sigueu
    ten(?= (?:un|una|mucho|mucha|molt|molta|paciencia|paciència|fe|confianza|confiança|buen|bon|salud|salut|feliz|siempre|cuidado))=que tinguis|tened(?= )=que tingueu|disfruta de=gaudeix de|disfruta (?:del|el)(?= )=gaudeix del|disfruta (?:de la|la)(?= )=gaudeix de la|disfruta mucho=gaudeix molt|disfruta=gaudeix|disfrutad=gaudiu|cuídate mucho=cuida't molt|cuídate=cuida't|cuidate=cuida't
    todos tus=tots els teus|todas tus=totes les teves|tots tus=tots els teus|totes tus=totes les teves|tus sueños=els teus somnis|tus deseos=els teus desitjos|tus seres queridos=les persones que estimes|tu familia=la teva família|tu família=la teva família|mi familia=la meva família|mi vida=la meva vida|tu vida=la teva vida
    los reyes magos=els Reis Mags|los reyes=els Reis|reyes magos=Reis Mags|pr[óo]spero año nuevo=pròsper any nou|felices fiestas=bones festes|feliz navidad=bon Nadal|feliz año nuevo=feliç any nou|feliz año=feliç any nou|año nuevo=any nou|nuevo año=nou any|buen año=bon any|este año=aquest any|este nuevo año=aquest nou any
    te quiero mucho=t'estimo molt|te quiero=t'estimo|os quiero=us estimo|te deseo=et desitjo|os deseo=us desitjo|te mando=t'envio|te envío=t'envio|te echo de menos=et trobo a faltar|un abrazo muy fuerte=una abraçada molt forta|un fuerte abrazo=una forta abraçada|un abrazo fuerte=una abraçada forta|un abrazo=una abraçada|abrazos=abraçades|abrazo=abraçada|besos=petons|beso=petó|besitos=petonets|muchas gracias=moltes gràcies|gracias por=gràcies per|gracias=gràcies|igualmente=igualment|enhorabuena=enhorabona|ojalá=tant de bo
    lo mejor de lo mejor=el bo i millor|todo lo mejor=el millor|lo mejor=el millor|todo lo que=tot el que|todo lo bueno=totes les coses bones|se hagan realidad=es facin realitat|hagan realidad=facin realitat|haga realidad=faci realitat|de todo corazón=de tot cor|corazón=cor|cada día=cada dia|para siempre=per sempre|por siempre=per sempre|por favor=si us plau|por fin=per fi|por todo=per tot|por ser=per ser|por tu(?= )=per la teva|para ti=per a tu|para vosotros=per a vosaltres|para todos=per a tothom|para que=perquè|para(?= (?:el|la|els|les|los|las|tu|tothom|un|una|este|esta|aquest|aquesta|disfrutar|ser|ti|mi))=per a
    que os=que us|os vaya=us vagi|vaya bien=vagi bé|vaya=vagi|vayan=vagin|salga bien=surti bé|salga=surti|salgan=surtin|mucho amor=molt d'amor|mucha=molta|muchos=molts|muchas=moltes|mucho=molt|muy=molt
    feliz=feliç|felices=feliços|felicidad=felicitat|felicidades=felicitats|navidad=Nadal|navidades=festes de Nadal|salud=salut|años=anys|año=any|suerte=sort|dinero=diners|trabajo=feina|alegría=alegria|alegrías=alegries|sueños=somnis|sueño=somni|deseos=desitjos|deseo=desitjo|amistad=amistat|paz=pau|risas=rialles|sonrisas=somriures|sonrisa=somriure|cosas=coses|cosa buena=cosa bona|éxitos=èxits|exitos=èxits|éxito=èxit|exito=èxit|proyectos=projectes|viajes=viatges|viaje=viatge|viajar=viatjar|noches=nits|noche=nit|días=dies|dias=dies|día=dia|semana=setmana|luz=llum|estrellas=estrelles|cielo=cel|nieve=neu|regalos=regals|regalo=regal|recuerdos=records|momentos=moments|personas=persones|gente=gent|bien=bé|fuerza=força|esperanza=esperança|ilusiones=il·lusions|ilusión=il·lusió|ilusion=il·lusió|ilusió=il·lusió|ilusions=il·lusions|familia=família|hermanos=germans|hermano=germà|hermana=germana|madre=mare|padre=pare|abuela=àvia|abuelo=avi|abuelos=avis|hijos=fills|hijo=fill|hija=filla|amigos=amics|amigas=amigues|amigo=amic
    todos=tots|todas=totes|todo=tot|toda=tota|siempre=sempre|nunca=mai|también=també|tambien=també|más=més|menos=menys|sin=sense|con=amb|y=i|pero=però|buenos=bons|buenas=bones|bueno=bo|buena=bona|buen=bon|mejores=millors|mejor=millor|nuevos=nous|nuevas=noves|nuevo=nou|nueva=nova|lleno=ple|llena=plena|bonitos=bonics|bonito=bonic|bonita=bonica|bonitas=boniques|este=aquest|esta=aquesta|estos=aquests|estas=aquestes|las=les|los=els|entonces=llavors|algo=alguna cosa|desde=des de|ademés=a més
    te traigan=et portin|te traiga=et porti|os traiga=us porti|traigan=portin|traiga=porti|traigui=porti|se cumplan=es compleixin|se cumpla=es compleixi|cumplan=compleixin|cumpla=compleixi|cumplas=compleixis|tengas=tinguis|tengáis=tingueu|tenga=tingui|tengan=tinguin|seas=siguis|seáis=sigueu|sea=sigui|sean=siguin|estés=estiguis|esté=estigui|hagas=facis|haga=faci|puedas=puguis|quieras=vulguis|vivas=visquis|sonrías=somriguis|encuentres=trobis|consigas=aconsegueixis|logres=aconsegueixis|logris=aconsegueixis|lograr=aconseguir|aprendas=aprenguis|llene de=ompli de|llene=ompli|brille=brilli|acompañe=acompanyi|acompañen=acompanyin|falte=falti|falten=faltin|llegue=arribi|disfrutes=gaudeixis|disfrutis=gaudeixis|disfruti=gaudeixi|disfrutar=gaudir|eres=ets|soy=soc|estoy=estic|tienes=tens`;
  const WORDS = PAIRS.trim().split(/\|(?![^()]*\))|\n/).map(p => { const k = p.lastIndexOf('='); return word(p.slice(0, k).trim(), p.slice(k + 1).trim().replace(/'/g, '’')); });
  const IRREG = { tens: 'tinguis', ets: 'siguis', vas: 'vagis', fas: 'facis', pots: 'puguis', vols: 'vulguis', saps: 'sàpigues', tenes: 'tinguis', tengues: 'tinguis', siguès: 'siguis', dius: 'diguis', veus: 'vegis', reps: 'rebis', vius: 'visquis', rius: 'riguis', compleixes: 'compleixis', gaudeixes: 'gaudeixis' };
  const VERBS = 'trob|pass|guany|arrib|estim|cant|ball|viatj|somi|somni|aconsegueix|cre|celebr|descans|esquí|esqui|jug|mir|don|port|ajud|disfrut|treball|cuid|començ|comenc|acab|realitz|record|alegr|sent|dorm|llegeix|segueix|continu|canvi|gast|estalvi|millor|recuper|envi|lluit|abraç|esper|encert|camin|puj|qued|deix|llev|compr';
  const MIG = '((?:(?:aquest|enguany|any|l[’\']any|nou|el|2027|sempre|mai|no|també|et|tot|cada|dia|en)\\s+){0,5})';
  // Concordança: «molt felicitat» → «molta felicitat», «bon sort» → «bona sort»
  const NOMS = [
    'amor|èxit|ànim|temps|sol|humor|èxtasi|carinyo|afecte|riure',
    'felicitat|salut|sort|feina|alegria|pau|llum|força|esperança|il·lusió|amistat|neu|música|paciència|energia|tranquil·litat|calma|prosperitat|estima|tendresa|companyia|màgia|motivació|creativitat|diversió|estabilitat|serenitat|confiança|valentia|festa|entrada|sortida',
    'diners|somnis|petons|regals|viatges|èxits|moments|anys|dies|records|ànims|propòsits|somriures|projectes|desitjos|motius|plans|èxits|triomfs',
    'rialles|abraçades|alegries|coses|felicitats|festes|estrelles|forces|il·lusions|aventures|sorpreses|gràcies|vacances|oportunitats|experiències|notícies|energies|ganes|bogeries|muntanyes|històries|nits'
  ];
  const FORMES = [['molt', 'molta', 'molts', 'moltes'], ['tant', 'tanta', 'tants', 'tantes'], ['poc', 'poca', 'pocs', 'poques'], ['bon', 'bona', 'bons', 'bones']];
  const concorda = text => {
    for (const f of FORMES) NOMS.forEach((noms, k) => { text = text.replace(new RegExp(`(?<![${W}])(${f.join('|')})(?= (?:${noms})(?![${W}]))`, 'giu'), m => (m.toLowerCase() === f[k] ? m : /^\p{Lu}/u.test(m) ? f[k][0].toUpperCase() + f[k].slice(1) : f[k])); });
    return text;
  };
  // Quan canvia una d'aquestes paraules, s'explica amb el nom del costat
  function agree(text, changes) {
    const a = text.split(' '), b = concorda(text).split(' ');
    b.forEach((w, i) => { if (w !== a[i]) changes.push([`${a[i]} ${a[i + 1] || ''}`.replace(/[.,!;]+$/, ''), `${w} ${b[i + 1] || ''}`.replace(/[.,!;]+$/, '')]); });
    return b.join(' ');
  }
  function local(text) {
    const changes = [];
    const put = (from, to) => { if (/^\p{Lu}/u.test(from) && !/^\p{Lu}/u.test(to)) to = to[0].toUpperCase() + to.slice(1); if (from !== to) changes.push([from, to]); return to; };
    for (const [re, to] of WORDS) text = text.replace(re, m => put(m, to));
    // «que tens» → «que tinguis», «que trobes» → «que trobis», només si és el verb del desig (a l'inici o després d'una coma, un punt o «i»)
    text = text.replace(new RegExp(`((?:^|[.!,;\\n]\\s*|\\si\\s+)que\\s+)${MIG}(${Object.keys(IRREG).join('|')}|(?:${VERBS})es)(?![${W}])(?!\\s+que\\s)`, 'giu'), (m, a, b, v) => {
      const low = v.toLowerCase(); if (/^estimes$/.test(low) && /\si\s+que\s+$/i.test(a)) return m; // «les persones que tens i que estimes»
      const to = IRREG[low] || low.replace(/ces$/, 'cis').replace(/es$/, 'is');
      return a + b + put(v, to);
    });
    // «Te» i «Se» al començament de frase són pronoms: «Et desitjo», «Es»
    text = text.replace(new RegExp(`((?:^|[.!?,;\\n]\\s*))(te)(?= (?!(?:la|les|el|els|en|ho|hi|n)(?![${W}]))\\p{Ll})`, 'giu'), (m, a, v) => a + put(v, 'et'));
    text = text.replace(/[¡¿]\s*/g, () => { changes.push(['¡ ¿', 'sense signe al començament']); return ''; });
    // «T'estimo molt mama» → amb coma (i així el corrector no escriu «molta mama»)
    text = text.replace(/(estim(?:o|em) (?:molt|moltíssim))(?= (?:mama|mare|papa|pare|iaia|àvia|avi|padrina|padrí|germana|germà|amiga|amic|filla|fill|amor|reina|rei|tieta|tiet|família)(?!\p{L}))/giu, m => { changes.push([m, m + ',']); return m + ','; });
    text = agree(text, changes);
    return { text, changes };
  }

  // ── LanguageTool ──
  const bare = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f·’'-]/g, '');
  function near(a, b) { // es diferencien com a màxim en una lletra
    a = bare(a); b = bare(b); if (a === b) return true; if (Math.abs(a.length - b.length) > 1 || a.length < 4) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++; let j = 0; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    return a.length - i - j <= 1 && b.length - i - j <= 1;
  }
  async function check(text) {
    const r = await fetch('https://api.languagetool.org/v2/check', { method: 'POST', body: new URLSearchParams({ text, language: 'ca-ES', motherTongue: 'es' }), signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined });
    if (!r.ok) throw new Error(r.status === 429 ? 'massa_seguit' : 'corrector');
    return (await r.json()).matches || [];
  }
  function apply(text, matches, changes, doubts) {
    let end = Infinity;
    for (const m of matches.slice().sort((a, b) => b.offset - a.offset)) {
      const from = text.slice(m.offset, m.offset + m.length); if (m.offset + m.length > end || !from.trim()) continue;
      const spell = /^MORFOLOGIK/.test(m.rule.id), upper = /^\p{Lu}/u.test(from);
      let list = m.replacements.map(x => x.value).filter(Boolean);
      if (spell) { // les faltes: només si la proposta s'hi assembla molt i no és un nom propi que no toca
        if (upper && m.offset > 0) continue; // pot ser un nom de persona
        list = list.filter(v => near(from, v) && (upper || !/^\p{Lu}/u.test(v)));
        if (!list.length) { doubts.add(from); continue; }
      }
      if (!list.length) continue;
      if (/^(?:se|te)$/i.test(from) && /^[ST]é$/i.test(list[0]) && !/\p{L}\s*$/u.test(text.slice(0, m.offset))) { doubts.add(from); continue; } // no endevinem «sé» ni «té» a l'inici
      text = text.slice(0, m.offset) + list[0] + text.slice(m.offset + m.length); changes.push([from, list[0]]); end = m.offset;
    }
    return text;
  }
  async function correct(input) {
    const doubts = new Set(), first = local(input), changes = first.changes; let text = first.text;
    for (let round = 0; round < 2; round++) { // la segona passada caça el que apareix en corregir la primera
      const found = await check(text), before = text; text = apply(text, found, changes, doubts); if (text === before) break;
    }
    const again = local(text); text = again.text; changes.push(...again.changes);
    return { text, changes: changes.filter(([a, b], i) => a !== b && changes.findIndex(c => c[0] === a && c[1] === b) === i), doubts: [...doubts].filter(d => text.includes(d)) };
  }
  // Traducció al català amb MyMemory (gratuït, API pública, sense compte). Màxim 500 bytes per petició.
  async function translate(text, from) {
    text = text.replace(/\s+/g, ' ').trim();
    if (new TextEncoder().encode(text).length > 490) throw new Error('trLong');
    let r; try { r = await (await fetch(`https://api.mymemory.translated.net/get?langpair=${from}|ca&q=${encodeURIComponent(text)}`)).json(); } catch { throw new Error('trFail'); }
    const raw = r && r.responseData && r.responseData.translatedText || '';
    if (/MYMEMORY WARNING|QUERY LENGTH/i.test(raw) || Number(r.responseStatus) === 429) throw new Error('trLimit');
    if (/DISTINCT LANGUAGES/i.test(raw)) throw new Error('trSame');
    if (Number(r.responseStatus) !== 200 || !raw) throw new Error('trFail');
    const box = document.createElement('textarea'); box.innerHTML = raw; // entitats HTML → text, sense executar res
    const out = box.value.replace(/'/g, '’').replace(/Any Nou/g, 'any nou').trim(), flat = s => s.toLowerCase().replace(/[^\p{L}]/gu, '');
    if (flat(out) === flat(text)) throw new Error('trSame');
    return out;
  }
  return { inspire, correct, translate, local, count: DESITJOS.length };
})();
