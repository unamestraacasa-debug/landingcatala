/* L'article dels noms de persona en català: la Irene, el Jordi, l'Anna, l'Hugo, la Isabel…
   guess(nom) torna 'la', 'el' o '' (no ho sabem). of(nom, art) → «de la Irene», «del Jordi», «de l’Anna». */
window.W27Noms = (() => {
  const plain = s => s.trim().split(/\s+/)[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f·.]/g, '');
  const DONA = new Set(('irene carme carmen carol montse montserrat merce mercedes isabel maribel anabel mabel raquel meritxell txell judit judith edith ester esther pilar roser remei dolors dolores consol assumpcio concepcio encarnacio conxi mar sol marisol beatriz beatriu ines agnes noemi miriam belen betlem rocio soledad luz cruz paz nieves neus lourdes ingrid astrid ruth abril jennifer karen nicole michelle sophie marie chloe cloe zoe jasmine elisabet elisabeth elizabeth itziar araceli queralt meri mary mati loli pili trini tere charo rosario amparo consuelo leire maite nekane arlet ivet yvette ivette bet iris isis margot aine salome penelope denise alice elise louise claire helene celine sandrine nathalie valerie amelie emilie juliette charlotte camille celeste montserrat desiree nuri mercedes ariadne naomi emily lily lucy nancy kelly wendy ashley megan rachel sarah hannah deborah leonor flor marlene ivone simone cristiane rute raquel ines beatriz isabel iu-na heidi gladys iciar fatiha ilse trinidad caridad piedad ascension purificacion inmaculada nit alba dafne daphne jordina').split(' '));
  const HOME = new Set(('jordi marti josep joan pere pau marc arnau oriol bernat ferran xavier xavi david daniel dani miquel miguel angel rafael rafel rafa manel manuel gabriel samuel ismael joel abel nil biel pol jan roc ot iu aleix alex eric erik victor hector oscar cesar omar ivan adrian adria julian julia-m sebastian joaquim joaquin quim ramon simon ruben robert albert gilbert norbert lluis luis andres andreu mateu mateo tomas lucas marcos nicolas jesus carles carlos jaume jaime javier felip felipe vicenç vicenc vicent vicente enric enrique jorge jose josue juan esteve esteban guillem guillermo gerard eduard martin agusti benet climent feliu genis isaac jacob adam hug hugues ignasi ian iker iñaki inaki aitor asier unai jon mikel borja luca joshua garcia elies elias tobias matias isaies jeremies bautista baptista sasha nikita andrey sergi sergey dimitri toni antoni levi eli henri jules pierre philippe antoine baptiste maxime guillaume jerome alexandre george steve mike pete dave luke jude andre duarte vicente henrique filipe jorge tomé tome noe jose bru lleo leo teo ovidi remi cai kai quirze salvador amadeu bartomeu romeu').split(' '));
  function guess(name) {
    const n = plain(name || ''); if (!/^[a-zñç'’-]{2,}$/.test(n)) return '';
    if (HOME.has(n)) return 'el'; if (DONA.has(n)) return 'la';
    return n.endsWith('a') ? 'la' : n.endsWith('o') ? 'el' : '';
  }
  // Davant de vocal: el → l’ sempre; la → l’ excepte amb i/u àtones (la Irene, la Isabel, però l’Iris, l’Úrsula)
  const TONIC = new Set('ida iris isis ingrid ina ines-x uma ursula urgell ivy'.split(' '));
  function vowel(name) { const n = plain(name).replace(/^h/, ''); return /^[aeiou]/.test(n) && !/^[iu][aeo]/.test(n); }
  function elides(name, art) {
    if (!vowel(name)) return false;
    const n = plain(name).replace(/^h/, '');
    return art === 'el' || !/^[iu]/.test(n) || TONIC.has(n) || /^h?[íú]/i.test(name.trim());
  }
  // Sense article conegut i davant de vocal: «de l’Ariel», mai «d’Ariel»
  const fix = (name, art) => art || guess(name) || (vowel(name) ? 'el' : '');
  const withArt = (name, art) => !(art = fix(name, art)) ? name : elides(name, art) ? `l’${name}` : `${art} ${name}`;
  const of = (name, art) => !(art = fix(name, art)) ? `de ${name}` : art === 'el' && !elides(name, art) ? `del ${name}` : `de ${withArt(name, art)}`;
  const to = (name, art) => (art = fix(name, art)) === 'el' && !elides(name, art) ? `per al ${name}` : `per a ${withArt(name, art)}`;
  return { guess, withArt, of, to };
})();
