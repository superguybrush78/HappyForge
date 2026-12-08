/* HappyForge — js/forge-matrices.js
   Matrices dramatiques combinatoires V2 (100 % SANS IA) :
   8 Moteurs d'intrigue (Plots), 8 Twists structurels, 6 Liens Héros↔Ombre,
   4 Tonalités d'écriture, 4 Types de fins, 6 Sous-intrigues B,
   Générateurs combinatoires de titres, noms genrés (M/F), apparences et dialogues modulaires. */

window.HF_MATRICES = (function () {
  'use strict';

  // =========================================================================
  // 1. LES 8 MOTEURS D'INTRIGUE (PLOTS)
  // =========================================================================
  const PLOTS = {
    rebellion: {
      id: 'rebellion', label: 'Rébellion & Soulèvement',
      inciting: "une exaction publique de {shadow} pousse {hero} à sortir de l'ombre et révèle le levier caché autour de {item}",
      refusal: "{hero} craint qu'une révolte précipitée ne déclenche des représailles sanglantes sur {locStart}",
      threshold: "{hero} rallie ses premiers partisans et quitte {locStart} pour organiser la résistance clandestine",
      tests: "opérations de sabotage coordonnées, ralliement des factions réticentes et guerre de propagande contre {shadow}",
      approach: "les forces de {shadow} encerclent le bastion rebelle ; il faut frapper {locAbyss} avant l'écrasement total",
      reward: "{hero} brise le monopole de la peur, unifie les clans autour de {item} et reprend l'initiative",
      roadBack: "soulèvement général en marche vers {locFinal} pendant que {shadow} mobilise sa garde d'élite",
      climax: "affrontement décisif au sommet de {locFinal} où {hero} renverse l'autorité de {shadow} devant tous",
      premiseTpl: "Face à la mainmise impitoyable de {shadow}, {hero} rallie les opprimés autour de {item} pour renverser le système au risque d'embraser tout l'univers."
    },
    investigation: {
      id: 'investigation', label: 'Enquête & Complot',
      inciting: "la disparition d'un témoin clé laisse entre les mains de {hero} un premier indice lié à {item} et à {shadow}",
      refusal: "la hiérarchie somme {hero} de classer l'affaire ; rouvrir le dossier menace sa sécurité et celle de {ally}",
      threshold: "{hero} franchit la ligne rouge de l'enquête officieuse et remonte la piste hors de {locStart}",
      tests: "interrogatoires tendus, fausses pistes semées par {shape}, recoupement d'alibis et menaces anonymes",
      approach: "tous les fils convergent vers {locAbyss}, où sont conservées les preuves originelles du complot",
      reward: "{hero} assemble enfin le puzzle complet et identifie le mobile véritable de {shadow}",
      roadBack: "course contre la montre vers {locFinal} avant que {shadow} n'efface définitivement les preuves et les témoins",
      climax: "confrontation psychologique et physique à {locFinal} où {hero} démonte l'alibi parfait de {shadow}",
      premiseTpl: "En enquêtant officieusement sur une affaire étouffée, {hero} remonte la piste de {item} jusqu'à un complot orchestré par {shadow}."
    },
    heist: {
      id: 'heist', label: 'Casse & Infiltration',
      inciting: "{hero} se voit proposer — ou imposer — une opération réputée impossible : dérober {item} au cœur du dispositif de {shadow}",
      refusal: "le niveau de sécurité de {locFinal} est suicidaire ; {hero} a juré de ne plus risquer la vie d'une équipe",
      threshold: "le plan est verrouillé : {hero} recrute les spécialistes nécessaires et lance les repérages hors de {locStart}",
      tests: "tests des failles de sécurité, vol des codes d'accès, frictions d'egos dans l'équipe et surveillance de {shape}",
      approach: "nuit de l'infiltration dans {locAbyss} : chaque seconde est minutée, la moindre alarme condamne le groupe",
      reward: "malgré l'improvisation totale, {hero} met la main sur {item} et retourne le piège sécuritaire",
      roadBack: "exfiltration sous alerte maximale vers {locFinal} alors que {shadow} verrouille toutes les issues",
      climax: "ultime coup de bluff et face-à-face dans {locFinal} où l'ingéniosité de {hero} bat le contrôle absolu de {shadow}",
      premiseTpl: "Pour neutraliser {shadow} sur son propre terrain, {hero} monte une équipe hétéroclite chargée d'infiltrer {locFinal} et d'extraire {item} sous haute tension."
    },
    survival: {
      id: 'survival', label: 'Fuite, Traque & Survie',
      inciting: "une attaque éclair décime {locStart} : seul survivant porteur de {item}, {hero} devient la cible prioritaire de {shadow}",
      refusal: "épuisé et isolé, {hero} tente d'abord de se cacher plutôt que d'affronter la traversée vers la zone sûre",
      threshold: "les traqueurs de {shadow} retrouvent sa trace : {hero} et {ally} s'enfoncent en territoire hostile",
      tests: "manque de ressources, embuscades nocturnes, abris précaires et dilemmes de survie face aux offres de {shape}",
      approach: "acculés dans {locAbyss} par une tempête et les hommes de {shadow}, la fuite n'est plus une option",
      reward: "{hero} retourne la géographie hostile contre ses poursuivants et reprend l'avantage tactique",
      roadBack: "ultime percée vers {locFinal}, seul point d'extraction ou de salut avant l'aube",
      climax: "dernier carré dans {locFinal} où la proie devient le chasseur face à {shadow}",
      premiseTpl: "Traqué sans relâche après la chute de {locStart}, {hero} doit survivre en territoire hostile avec {item} jusqu'à {locFinal} avant que {shadow} ne l'élimine."
    },
    quest: {
      id: 'quest', label: "Quête d'Artefact / Expédition",
      inciting: "un ancien avertissement se réalise : seul {item} peut enrayer la catastrophe que {shadow} s'apprête à déclencher",
      refusal: "{hero} ne se sent pas légitime pour porter une expédition où des héros bien plus aguerris ont déjà échoué",
      threshold: "muni des premières coordonnées de {mentor}, {hero} franchit les frontières connues au-delà de {locStart}",
      tests: "énigmes anciennes, traversée de zones périlleuses, alliances fragiles et course de vitesse contre les éclaireurs de {shadow}",
      approach: "arrivée devant le sanctuaire scellé de {locAbyss} alors que {shadow} talonne déjà l'expédition",
      reward: "{hero} déchiffre la véritable nature de {item} et éveille une force qu'il ignorait posséder",
      roadBack: "retour d'urgence vers {locFinal} avant que le compte à rebours déclenché par {shadow} n'arrive à terme",
      climax: "bataille décisive à {locFinal} pour activer ou briser {item} face à {shadow}",
      premiseTpl: "Pour empêcher {shadow} de bouleverser l'équilibre du monde, {hero} entreprend une expédition périlleuse vers {locFinal} sur la piste de {item}."
    },
    revenge: {
      id: 'revenge', label: 'Vengeance & Rédemption',
      inciting: "après des années de silence, un signe irréfutable prouve que {shadow} — responsable de la ruine passée de {hero} — frappe à nouveau",
      refusal: "{hero} sait que rouvrir cette cicatrice risque de détruire la paix fragile reconstruite avec {ally}",
      threshold: "{hero} déterre son passé, récupère {item} et se lance sur la trace des lieutenants de {shadow}",
      tests: "démantèlement méthodique du réseau de {shadow}, doutes moraux soulevés par {ally} et provocations de {shape}",
      approach: "{hero} remonte jusqu'à l'antre de {locAbyss}, aveuglé par sa colère au risque de tomber dans un piège",
      reward: "face au gouffre de sa propre haine, {hero} comprend que seule la justice — et non la vengeance aveugle — le libérera",
      roadBack: "marche lucide vers {locFinal} pour mettre fin au règne de {shadow} une fois pour toutes",
      climax: "duel sans masque à {locFinal} où {hero} affronte {shadow} et décide enfin qui il veut devenir",
      premiseTpl: "Hanté par une trahison ancienne, {hero} traque {shadow} grâce à {item} — au risque de devenir le monstre qu'il cherche à abattre."
    },
    rivalry: {
      id: 'rivalry', label: 'Duel de Rivaux & Ascension',
      inciting: "une succession ou une compétition majeure s'ouvre : {hero} et {shadow} incarnent deux visions irréconciliables autour de {item}",
      refusal: "{hero} répugne aux jeux de pouvoir et refuse d'abord d'entrer dans l'arène politique de {locStart}",
      threshold: "provoqué publiquement par {shadow}, {hero} accepte le défi et entre dans la lutte d'influence",
      tests: "manœuvres d'alliances, coups bas médiatiques ou politiques, ascensions fulgurantes et négociations secrètes avec {shape}",
      approach: "à la veille du vote ou de l'épreuve décisive à {locAbyss}, {shadow} abat une carte destructrice",
      reward: "humilié mais lucide, {hero} révèle une vision plus audacieuse qui retourne l'opinion et rallie les indécis",
      roadBack: "dernière ligne droite vers la grande assemblée de {locFinal} sous une pression extrême",
      climax: "affrontement oratoire et tactique final à {locFinal} où l'intégrité ou le génie stratégique de {hero} écrase {shadow}",
      premiseTpl: "Pris dans une lutte d'influence sans merci autour de {item}, {hero} affronte son rival {shadow} dans une ascension qui redéfinit les règles du pouvoir."
    },
    romance_clash: {
      id: 'romance_clash', label: 'Cœurs Contraires & Alliance Forcée',
      inciting: "un contretemps majeur lie le sort de {hero} et de {shadow} autour de {item}, les forçant à coopérer malgré leur antagonisme immédiat",
      refusal: "chacun multiplie les piques et les prétextes pour rompre ce partenariat impossible dès {locStart}",
      threshold: "l'échéance commune les contraint à s'engager ensemble loin de leurs zones de confort",
      tests: "quiproquos, moments de complicité inattendue, jalousies provoquées par {shape} et armures qui se fissurent",
      approach: "juste au moment où un rapprochement sincère naît à {locAbyss}, un secret caché menace de tout faire exploser",
      reward: "après la rupture douloureuse, {hero} réalise que sa fierté lui fait perdre ce qui compte vraiment",
      roadBack: "course éperdue vers {locFinal} avant que l'autre ne tourne définitivement la page",
      climax: "déclaration sans filtre et choix décisif à {locFinal} devant tous les témoins",
      premiseTpl: "Contraints de collaborer autour de {item} alors que tout les oppose, {hero} et {shadow} découvrent que leur plus grand adversaire est leur propre peur de céder."
    }
  };

  // =========================================================================
  // 2. LES 8 TWISTS STRUCTURELS (MODIFIENT ACTE II/III + FAITS + SECRETS)
  // =========================================================================
  const TWISTS = {
    mentor_guilt: {
      id: 'mentor_guilt', label: 'Le péché caché du Mentor',
      factTitle: "{mentor} a autrefois conçu ou facilité le système que {shadow} exploite aujourd'hui",
      factDetail: "C'est cette culpabilité enfouie qui a poussé {mentor} à former {hero} dans le secret — mais sa rétention d'information manque de tout faire basculer à l'Acte II.",
      ordealReveal: "{shadow} jette au visage de {hero} la preuve irréfutable : {mentor} était son ancien complice avant de disparaître.",
      heroImpact: "trahi par celui qui lui servait de boussole, {hero} doit forger sa propre morale",
      mentorSecret: "A jadis contribué à l'ascension de {shadow} avant de fuir par remords."
    },
    blood_bond: {
      id: 'blood_bond', label: 'Le lien de sang / héritage caché',
      factTitle: "{hero} et {shadow} partagent une filiation ou un héritage caché depuis l'origine",
      factDetail: "L'affrontement entre eux n'est pas un hasard : ils portent la même lignée et la même capacité à basculer dans l'excès.",
      ordealReveal: "Dans {locAbyss}, {hero} découvre les archives scellées : {shadow} appartient à sa propre lignée.",
      heroImpact: "{hero} réalise que sa plus grande menace est la part de {shadow} qui sommeille en lui",
      mentorSecret: "Savait depuis le premier jour la véritable origine de {hero} et l'a tue pour le protéger."
    },
    cursed_item: {
      id: 'cursed_item', label: "L'objet convoité est un piège",
      factTitle: "Utiliser {item} selon les règles officielles déclenche en réalité le plan de {shadow}",
      factDetail: "{item} a été saboté ou détourné dès l'origine : seule une utilisation détournée peut briser le verrou sans catastrophe.",
      ordealReveal: "Au moment où {hero} active {item} dans {locAbyss}, le piège se referme : l'objet servait de balise à {shadow} depuis le début.",
      heroImpact: "{hero} comprend qu'il ne peut pas gagner avec les armes de son ennemi et doit inventer une troisième voie",
      mentorSecret: "Soupçonnait une anomalie dans {item} sans en mesurer l'ampleur mortelle."
    },
    shapeshifter_flip: {
      id: 'shapeshifter_flip', label: 'Double jeu inversé du Métamorphe',
      factTitle: "{shape} menait en secret un double jeu destiné à saboter l'opération depuis l'intérieur",
      factDetail: "Ses informations trop précises en Acte II préparaient un retournement d'allégeance décisif au cœur de la crise.",
      ordealReveal: "Dans {locAbyss}, {shape} abat enfin son masque : tout le plan était compromis depuis leur première rencontre.",
      heroImpact: "forçant {hero} à improviser sans filet et à prouver qui mérite vraiment sa confiance",
      mentorSecret: "Avait mis en garde {hero} contre {shape} sans pouvoir en fournir la preuve."
    },
    ally_fracture: {
      id: 'ally_fracture', label: "Fracture morale avec l'Allié (façon Dune 2)",
      factTitle: "Pour vaincre {shadow}, {hero} adopte des méthodes qui révoltent {ally}",
      factDetail: "Plus {hero} se rapproche de la victoire stratégique, plus il s'éloigne de l'humanité que {ally} défendait.",
      ordealReveal: "Dans {locAbyss}, {hero} choisit l'option radicale pour survivre ; {ally} le regarde avec effroi et comprend que l'homme qu'il connaissait disparaît.",
      heroImpact: "la victoire extérieure se paie désormais d'une déchirure intime irréversible",
      mentorSecret: "A toujours su que la victoire exigerait un sacrifice affectif impitoyable."
    },
    false_villain: {
      id: 'false_villain', label: 'Le vrai marionnettiste caché',
      factTitle: "La menace apparente cache un réseau plus vaste dont {shadow} détient la clé",
      factDetail: "Ce que {hero} croyait être un conflit local s'avère être un rouage d'une machination à grande échelle.",
      ordealReveal: "Une interception dans {locAbyss} révèle que le plan de {shadow} dépasse largement {locStart} : tout était orchestré depuis les hautes sphères.",
      heroImpact: "l'enjeu change brutalement d'échelle et transforme une affaire personnelle en combat collectif",
      mentorSecret: "A déjà affronté ce réseau des années plus tôt et en porte encore les séquelles."
    },
    fabricated_crisis: {
      id: 'fabricated_crisis', label: 'La crise officielle est fabriquée',
      factTitle: "La pénurie, la prophétie ou la peur qui justifie l'autorité de {shadow} est une fabrication",
      factDetail: "Des générations entières ont obéi à une menace artificielle conçue pour verrouiller le pouvoir.",
      ordealReveal: "Au cœur de {locAbyss}, {hero} met la main sur la preuve irréfutable : la crise agitée par {shadow} n'a jamais existé que pour soumettre la population.",
      heroImpact: "la vérité devient plus explosive que n'importe quelle arme — encore faut-il que les gens acceptent de l'entendre",
      mentorSecret: "Doutait de la version officielle mais manquait de preuve tangible avant l'arrivée de {hero}."
    },
    erased_past: {
      id: 'erased_past', label: 'Le passé effacé du Héros',
      factTitle: "Un épisode décisif du passé de {hero} a été effacé ou maquillé pour masquer son rôle initial",
      factDetail: "{hero} n'est pas arrivé dans cette histoire par accident : il en est le maillon manquant depuis le premier jour.",
      ordealReveal: "Face aux dossiers de {locAbyss}, la mémoire de {hero} se fissure : c'est lui qui avait jadis dissimulé {item} avant de tout oublier.",
      heroImpact: "{hero} doit assumer les conséquences d'un choix qu'il avait lui-même tenté d'enterrer",
      mentorSecret: "Avait accepté d'effacer les traces du passé de {hero} pour lui offrir une seconde chance."
    }
  };

  // =========================================================================
  // 3. LES 6 LIENS CACHÉS HÉROS ↔ OMBRE
  // =========================================================================
  const BONDS = [
    { id: 'brothers_in_arms', label: "Anciens compagnons d'armes brisés", desc: "Autrefois inséparables sur le terrain, {hero} et {shadow} ont survécu au même drame avant de choisir deux camps opposés.", lineShadow: "On s'est battus côte à côte autrefois, {hero}. Tu sais très bien que j'ai raison.", lineHero: "Justement. Je me souviens de ce qu'on avait juré de ne jamais devenir." },
    { id: 'master_pupil', label: 'Ancien mentor et disciple rival', desc: "{shadow} a jadis formé ou inspiré {hero}, rendant chaque coup prévisible jusqu'à ce que l'élève invente sa propre voie.", lineShadow: "Tout ce que tu sais faire, c'est moi qui te l'ai appris.", lineHero: "Sauf une chose : savoir quand s'arrêter." },
    { id: 'blood_debt', label: 'Dette de sang & passé commun', desc: "Un événement tragique survenu dix ans plus tôt lie directement la blessure de {hero} à l'ascension de {shadow}.", lineShadow: "Tu crois encore pouvoir réécrire cette nuit-là ?", lineHero: "Non. Mais je peux empêcher qu'elle se répète demain." },
    { id: 'secret_family', label: 'Lignée brisée / parenté cachée', desc: "Un même héritage familial unit secrètement {hero} et {shadow}, opposant deux façons contraires de le porter.", lineShadow: "Le même sang coule dans nos veines, que tu le renies ou non.", lineHero: "Le sang ne décide pas de ce qu'on détruit. Nos choix, si." },
    { id: 'mirror_origin', label: 'Miroirs issus du même monde', desc: "Nés dans la même précarité, {shadow} a choisi la domination impitoyable là où {hero} refuse encore de broyer les faibles.", lineShadow: "Nous venons du même caniveau, {hero}. J'ai simplement arrêté de demander la permission.", lineHero: "Et tu as reconstruit exactement la prison que tu voulais fuir." },
    { id: 'broken_trust', label: 'Anciens alliés ou amants trahis', desc: "Avant le début du récit, {hero} avait accordé une confiance absolue à {shadow} — une blessure jamais refermée.", lineShadow: "Tu n'as jamais su lire entre les lignes, pas même quand je te regardais droit dans les yeux.", lineHero: "C'est terminé. Cette fois je vois exactement qui tu es." }
  ];

  // =========================================================================
  // 4. LES 4 TONALITÉS D'ÉCRITURE
  // =========================================================================
  const TONES = {
    epique: {
      id: 'epique', label: 'Épique & Ample',
      styleHint: 'monumental IMAX scale, sweeping heroic camera, mythic atmosphere',
      openAdj: 'grandiose et chargée de présages',
      d1a: "L'horizon entier tremble, et tu voudrais rester spectateur ?",
      d1b: "Je ne demande pas la gloire. Je veux juste que les nôtres survivent à demain.",
      d4a: "L'histoire n'attend pas les cœurs prêts. Elle choisit ceux qui osent franchir le seuil.",
      d4b: "Alors apprends-moi à ne pas plier quand la tempête frappera.",
      d9a: "Le temps de la fuite est révolu. Aujourd'hui nous reprenons ce qui nous appartient.",
      d9b: "Prends garde : les légendes dévorent toujours ceux qui les incarnent."
    },
    sombre: {
      id: 'sombre', label: 'Sombre & Tendu',
      styleHint: 'harsh chiaroscuro shadows, claustrophobic tension, gritty realism',
      openAdj: 'poisseuse, électrique et sans échappatoire',
      d1a: "Tout le monde ment ici. La seule question, c'est qui tirera le premier.",
      d1b: "Baisse la voix. Même les murs écoutent.",
      d4a: "Oublie les grands principes. Si tu hésites une seconde face à lui, tu es mort.",
      d4b: "Je n'ai plus l'intention d'hésiter.",
      d9a: "Il voulait jouer sale ? Parfait. Je connais désormais toutes ses failles.",
      d9b: "Regarde-toi dans une glace avant d'appuyer sur la détente."
    },
    intimiste: {
      id: 'intimiste', label: 'Intimiste & Humain',
      styleHint: 'intimate 50mm shallow depth of field, raw human faces, quiet natural light',
      openAdj: 'silencieuse, traversée de non-dits et de gestes retenus',
      d1a: "Tu crois vraiment qu'on peut faire semblant toute notre vie que rien ne s'est passé ?",
      d1b: "Je fais ce que je peux pour que tout ne s'effondre pas encore une fois.",
      d4a: "Tu n'as pas besoin d'être invincible. Tu as juste besoin d'arrêter de fuir ce que tu ressens.",
      d4b: "Et si la vérité fait encore plus mal que le silence ?",
      d9a: "Pour la première fois, je n'ai plus peur de dire tout haut ce que j'ai gardé en moi.",
      d9b: "Alors ne te retourne pas. Va jusqu'au bout de ta parole."
    },
    ironique: {
      id: 'ironique', label: 'Vif & Sarcastique',
      styleHint: 'kinetic sharp framing, vibrant contrast, stylish energetic cinematography',
      openAdj: 'nerveuse, imprévisible et pleine d’étincelles',
      d1a: "Rassure-moi : ton plan génial ne consiste pas à improviser sous les tirs ?",
      d1b: "Disons qu'il comporte une marge créative très généreuse.",
      d4a: "Tu as exactement deux qualités : de la chance et un culot suicidaire. On va travailler le reste.",
      d4b: "Prends ton temps, on n'a que quelques heures avant la catastrophe.",
      d9a: "J'adorerais voir sa tête quand il va comprendre qu'on a inversé les règles du jeu.",
      d9b: "Garde ton sourire pour après — on n'est pas encore sortis vivants."
    }
  };

  // =========================================================================
  // 5. LES 4 TYPES DE FINS
  // =========================================================================
  const ENDINGS = {
    triumph: {
      id: 'triumph', label: 'Victoire lumineuse',
      beat: 'apaisement',
      step12a: "La menace de {shadow} est définitivement brisée. {hero} retrouve {locStart} transformé, célébré par {ally} et les siens alors qu'un nouvel équilibre plus juste s'ouvre.",
      step12b: "Le sacrifice consenti a porté ses fruits : {hero} a dépassé sa blessure d'origine et peut enfin habiter l'avenir.",
      dlg: "{ally_up}\nOn y est arrivés. Pour de vrai.\n\n{hero_up}\nCe n'est que le début. Mais cette fois, c'est nous qui tenons la barre."
    },
    bittersweet: {
      id: 'bittersweet', label: 'Douce-amère (façon Dune 2)',
      beat: 'rupture',
      step12a: "{hero} remporte une victoire totale sur {shadow} et s'impose à {locFinal} — mais le prix moral de ce triomphe brise son lien avec {ally}, qui choisit de repartir seul.",
      step12b: "L'objectif externe est atteint, mais le héros a perdu une part de son innocence : le nouveau règne s'ouvre sous un ciel lourd de présages.",
      dlg: "{ally_up}\nTu as gagné la guerre, {hero}. Mais regarde ce que tu es devenu pour y parvenir.\n\n{hero_up}\nJe n'avais pas d'autre chemin.\n\n{ally_up}\nSi. Tu avais le choix. Adieu."
    },
    tragic: {
      id: 'tragic', label: 'Tragique & Shakespearienne',
      beat: 'rupture',
      step12a: "Pour empêcher {shadow} de tout anéantir, {hero} accomplit le sacrifice ultime à {locFinal}. Le monde survit grâce à lui, laissant {ally} porter seul l'héritage de {item}.",
      step12b: "Silence solennel sur les ruines apaisées : le héros entre dans la mémoire collective au prix de sa propre vie.",
      dlg: "{ally_up}\n(la voix brisée)\nTu m'avais promis qu'on rentrerait ensemble…\n\n{hero_up}\nRegarde le ciel qui s'éclaircit. Ils sont libres. Ça valait le coup."
    },
    open: {
      id: 'open', label: 'Ouverte & Vertigineuse (Suite)',
      beat: 'revelation',
      step12a: "Si {shadow} est neutralisé à {locFinal}, un ultime signal lié à {item} s'allume à l'horizon : cette victoire n'était que le premier acte d'un conflit bien plus vaste.",
      step12b: "{hero} et {ally} échangent un regard lucide avant de faire face à l'inconnu qui s'avance.",
      dlg: "{ally_up}\nTu pensais vraiment que c'était fini ?\n\n{hero_up}\nNon. Mais cette fois, c'est eux qui devraient avoir peur."
    }
  };

  // =========================================================================
  // 6. SOUS-INTRIGUES B (POUR LES MODES 18 ET 24 SCÈNES)
  // =========================================================================
  const SUBPLOTS = [
    { id: 'antagonist_rise', label: "Ascension parallèle de l'Ombre", desc: "Des scènes dédiées suivent la montée en puissance implacable de {shadow} dans son propre camp." },
    { id: 'ally_dilemma', label: "Dilemme secret de l'Allié", desc: "{ally} cache un enjeu personnel menacé directement par les choix de {hero}." },
    { id: 'ticking_clock', label: 'Compte à rebours externe', desc: "Un événement astronomique, légal ou militaire réduit implacablement la fenêtre d'action à chaque acte." },
    { id: 'faction_split', label: 'Schisme interne', desc: "Le camp des alliés se déchire entre pragmatiques et radicaux (façon Nord vs Sud d'Arrakis)." }
  ];

  // =========================================================================
  // 7. GÉNÉRATEURS COMBINATOIRES DE TITRES & NOMS GENRÉS PAR GENRE
  // =========================================================================
  const TITLE_PARTS = {
    sf: {
      nouns: ["L'ÉCLAT", 'LES CENDRES', 'PROTOCOLE', 'MÉRIDIEN', 'HORIZON', 'SIGNAL', 'LE SILLAGE', 'PARADOXE', 'LA CITADELLE', "L'ÉCLIPSE", 'VECTEUR', 'LES ARCHIVES'],
      mods: ["D'ORION", 'DE KÉPLER-9', 'SILENCE', 'DE VERRE', 'ZÉRO', 'SANS RETOUR', "D'ARRAKIS", 'DU VIDE', 'DE SOLIS', 'DE MERCURE', 'OBLIQUE', 'DES ÉTOILES']
    },
    thriller: {
      nouns: ['DOSSIER', 'NUIT', "L'ANGLE", 'LE TÉMOIN', 'ALIBI', 'CONTRE-ENQUÊTE', 'LA PISTE', 'LA LIGNE', "L'OMBRE", 'LE SILENCE', 'VERDICT', 'LE QUAI'],
      mods: ['BRUME', 'SUR LE QUAI 14', 'DE MINUIT', 'SANS NOM', 'SOUS LA PLUIE', "D'OCTOBRE", 'ZÉRO', 'DE LA CRIM’', 'DES DOCKS', 'SOUS SCÉLLÉS', 'NOCTURNE', 'DU PORT']
    },
    fantasy: {
      nouns: ['LA COURONNE', 'LE SERMENT', "L'ÉCLAT", 'LA CITADELLE', 'CHRONIQUE', 'LA LAME', 'LA CHUTE', 'LE TRÔNE', 'LA VEILLE', 'LE SCEAU', 'LE CHANT', 'LA FORGE'],
      mods: ['DE CENDRE', 'DES BRUMES', "DE L'AUBE", 'DES ROIS', 'DE GIVRE', "D'YVREN", 'DE FER', 'DES OMBRES', 'DU SOLSTICE', 'DE VALOMBRE', 'DES CLANS', 'DE PIERRE']
    },
    western: {
      nouns: ['POUSSIÈRE', 'LE CONVOI', 'LA PISTE', 'SEPT BALLES', 'SOLEIL', 'LA FRONTIÈRE', 'LE CANYON', 'LES OMBRES', 'LE REVOLVER', "L'AUBE", 'LE SANG', 'LE RAIL'],
      mods: ['DE FER', 'DE REDROCK', 'POUR L’AUBE', 'DE PLOMB', 'SANS LOI', 'DU NORD', 'SUR MESA', 'DE POUDRE', 'DU SUD', 'DE CUIVRE', 'DE SANTA FE', 'DES PLAINES']
    },
    drama: {
      nouns: ['LES LETTRES', "L'HIVER", 'LA MAISON', 'LES SILENCES', 'CE QUI RESTE', 'LA CHAMBRE', 'LA PROMESSE', 'LE DIMANCHE', 'LA MÉMOIRE', 'LE RIVAGE', 'LE RETOUR', 'LA FENÊTRE'],
      mods: ["D'OCTOBRE", 'À SAINT-MALO', 'DES NON-DITS', "D'AVANT", 'DE PLUIE', 'EN SUSPENS', 'DES MARÉES', 'SANS ADIEU', "D'AUTOMNE", 'DE LA CÔTE', 'SUR LA MER', 'DE FAMILLE']
    },
    romcom: {
      nouns: ['LE QUAI', 'UN CAFÉ', 'MARIAGE', 'COUP DE FOUDRE', 'RENDEZ-VOUS', 'LA VALISE', "L'ÉTÉ", 'LES LETTRES', 'LE PARI', 'LA TERRASSE', 'ESCALE', 'WEEK-END'],
      mods: ['DES QUIPROQUOS', 'POUR DEUX', 'À CONTRE-TEMPS', 'SOUS HAUTE TENSION', 'À PARIS', "D'UN SOIR", 'DE MINUIT', 'SUR MESURE', 'SANS FILTRE', 'EN SOLAIRE', 'DE PRINTEMPS', 'AU BEL HORIZON']
    },
    horror: {
      nouns: ['LA MAISON', 'LA VEILLE', 'LE SANCTUAIRE', 'LA CHAMBRE', 'LES ÉCHOS', 'LA BRUME', 'LE RITUEL', 'LE SOUS-SOL', 'LE PHARE', "L'OMBRE", 'LA NUIT', "L'APPEL"],
      mods: ['DES ÉCHOS', 'DE BRUME', 'SANS AUBE', 'DU PAVILLON EST', 'DES CENDRES', 'DU VEILLEUR', 'DE MINUIT', 'DU MANOIR', 'DE LA FALAISE', 'SOUS LA NEIGE', 'DES OMBRES', 'DU SILENCE']
    },
    animation: {
      nouns: ['LA LANTERNE', "L'ÎLE", 'LES GARDIENS', "L'HORLOGE", 'LE VOYAGE', 'LES NUAGES', "L'ATELIER", 'LA BOUSSOLE', 'LE CERF-VOLANT', 'LA FORÊT', 'LE TRAIN', "L'ÉTOILE"],
      mods: ['DES NUAGES', 'AUX CERFS-VOLANTS', 'DU VENT', 'DES ÉTOILES', 'DE PAPIER', 'DES SOUVENIRS', 'DES LANTERNES', 'DE VERRE', 'DU MATIN', "D'AQUARELLE", 'DES MOULINS', 'DU CIEL']
    }
  };

  const NAME_PARTS = {
    sf: {
      firstF: ['Lyra', 'Sora', 'Talia', 'Inès', 'Daria', 'Mina', 'Nadia', 'Vesper', 'Kira', 'Anya'],
      firstM: ['Kael', 'Nolan', 'Elias', 'Cassian', 'Aris', 'Mateo', 'Soren', 'Tarek', 'Ronan', 'Orion'],
      last: ['Vance', 'Solis', 'Reyes', 'Orlov', 'Thorne', 'Kestrel', 'Mercer', 'Lindholm', 'Kouri', 'Voss', 'Valerius', 'Chen']
    },
    thriller: {
      firstF: ['Claire', 'Nadia', 'Lucie', 'Éva', 'Hélène', 'Amélie', 'Sonia', 'Céline', 'Margaux', 'Jeanne'],
      firstM: ['Marc', 'Julien', 'Victor', 'Samir', 'Henri', 'Léo', 'Thomas', 'Romain', 'Paul', 'Malik'],
      last: ['Delmas', 'Vasseur', 'Salieri', 'Haddad', 'Delacroix', 'Moreau', 'Lindt', 'Kowalski', 'Rivière', 'Ferrand', 'Marchand', 'Garnier']
    },
    fantasy: {
      firstF: ['Elowen', 'Maëlys', 'Ysolde', 'Kira', 'Isolde', 'Morwenna', 'Sybille', 'Véra', 'Lyra', 'Aelita'],
      firstM: ['Alaric', 'Rowan', 'Malakor', 'Aldous', 'Bram', 'Toren', 'Corvus', 'Orrik', 'Élias', 'Vaelen'],
      last: ['de Valombre', 'des Crêtes', 'Briseforge', 'd’Arden', 'de Cendre', 'des Brumes', 'de Haut-Val', 'd’Yvren', 'Noirelame', 'du Solstice']
    },
    western: {
      firstF: ['Clara', 'Rosa', 'Belle', 'Dottie', 'Martha', 'Abigail', 'Elena', 'Sadie'],
      firstM: ['Silas', 'Caleb', 'Jesse', 'Harlan', 'Frank', 'Amos', 'Tomás', 'Slade', 'Kane', 'Arthur'],
      last: ['Creed', 'Boone', 'Calder', 'Delgado', 'Mercer', 'Hawthorne', 'Vega', 'Bellamy', 'Shaw', 'Morales']
    },
    drama: {
      firstF: ['Camille', 'Sophie', 'Françoise', 'Madeleine', 'Noémie', 'Pauline', 'Élise', 'Jeanne', 'Claire', 'Anne'],
      firstM: ['Antoine', 'Mathieu', 'Henri', 'Lucas', 'Julien', 'Joseph', 'Édouard', 'Yanis', 'Gaspard', 'Olivier'],
      last: ['Laurent', 'Moreau', 'Delcourt', 'Vignal', 'Mercier', 'Renard', 'Lefèvre', 'Bernard', 'Chevalier', 'Perrin']
    },
    romcom: {
      firstF: ['Chloé', 'Manon', 'Léa', 'Farah', 'Victoire', 'Amandine', 'Zoé', 'Suzanne', 'Camille', 'Nadia'],
      firstM: ['Gabriel', 'Hugo', 'Romain', 'Bastien', 'Sébastien', 'Alexandre', 'Émile', 'Tom', 'Arthur', 'Léo'],
      last: ['Marchand', 'Perrin', 'Valois', 'Leduc', 'Beaumont', 'Delacroix', 'Sterling', 'Rousseau', 'Fontaine', 'Vidal']
    },
    horror: {
      firstF: ['Éléna', 'Sarah', 'Maya', 'Martha', 'Vera', 'Alice', 'Clara', 'Nora'],
      firstM: ['Thomas', 'David', 'Noah', 'Vincent', 'Silas', 'Henri', 'Roy', 'Luc', 'Greg', 'Samuel'],
      last: ['Vance', 'Bell', 'Morel', 'Koster', 'Grimaldi', 'Malcor', 'Mercer', 'Ashford', 'Delisle', 'Vidal']
    },
    animation: {
      firstF: ['Lina', 'Yuki', 'Baya', 'Plume', 'Étoile', 'Nora', 'Mila', 'Sora'],
      firstM: ['Milo', 'Nino', 'Basile', 'Oru', 'Tomo', 'Pip', 'Gribouille', 'Léo'],
      last: ['des Moulins', 'des Nuages', 'la Luciole', 'du Vent', 'Brille-Aube', 'Passe-Ciel', 'Horloger', 'de Verre']
    }
  };

  const APPEARANCE_DETAILS = {
    body: ['silhouette fine et nerveuse', 'stature athlétique et souple', 'carrure imposante et solide', 'port droit et mesuré', 'allure agile et discrète'],
    hair: ['cheveux bruns ondulés', 'cheveux noirs coupés au carré', 'cheveux châtains en bataille', 'cheveux roux tressés', 'cheveux argentés tirés en arrière', 'cheveux bouclés sombres'],
    feature: ['regard perçant impossible à tromper', 'fine cicatrice près de la tempe', 'lunettes fines qui masquent ses émotions', 'sourire rare mais lumineux', 'taches de rousseur discrètes', 'regard fatigué mais d’une lucidité implacable'],
    outfitByGenre: {
      sf: ['combinaison technique usée à col montant et écharpe ambre', 'manteau structuré gris acier aux coutures magnétiques', 'blouson de vol patiné et gants tactiques'],
      thriller: ['trench-coat sombre trempé par la pluie et carnet en poche', 'costume sombre impeccable sans ostentation', 'veste de cuir élimée et écharpe anthracite'],
      fantasy: ['cape de voyage élimée et plastron de cuir gravé', 'robe cérémonielle sombre brodée d’or ancien', 'tunique de cuir souple et gantelets renforcés'],
      western: ['long manteau cache-poussière et foulard noué au cou', 'gilet de cuir patiné et ceinturon usé', 'chemise de toile poussiéreuse et chapeau à larges bords'],
      drama: ['manteau de laine sobre et écharpe tricotée', 'pull épais aux manches retroussées', 'veste ajustée aux teintes sourdes'],
      romcom: ['veste lumineuse bien coupée et besace en cuir souple', 'manteau camel élégant et écharpe colorée', 'chemise légère et baskets patinées'],
      horror: ['manteau épais fermé jusqu’au col et lampe torche à la ceinture', 'pull sombre usé et bottes crottées', 'longue redingote sombre et pendentif ancien'],
      animation: ['cape courte vive, besace débordante d’outils et foulard flottant', 'tablier d’atelier constellé d’épingles et lunettes sur le front', 'manteau aquarelle à grands boutons de laiton']
    }
  };

  return {
    PLOTS,
    TWISTS,
    BONDS,
    TONES,
    ENDINGS,
    SUBPLOTS,
    TITLE_PARTS,
    NAME_PARTS,
    APPEARANCE_DETAILS
  };
})();
