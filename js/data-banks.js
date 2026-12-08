/* HappyForge — js/data-banks.js
   Base de connaissances 100 % compatible HappyScenar (v145+) :
   Genres, 12 étapes du Voyage du Héros, Archétypes, Presets SP-Studio, Presets 3D,
   Dictionnaires heuristiques sans IA et banques procédurales pour les 8 genres. */

window.HF_DATA = (function () {
  'use strict';

  const GENRES = {
    sf: {
      id: 'sf', icon: '🚀', label: 'Science-Fiction (SF)',
      aiStyle: 'cinematic sci-fi film still, Denis Villeneuve & Roger Deakins cinematography, anamorphic lens, atmospheric haze, colossal brutalist architecture, moody steel and warm amber contrast, 65mm film grain, 8k --ar 16:9',
      defaultEnv: 'mars', defaultLight: 'cyber',
      palette: [
        { title: 'Acier Orbital & Brume', color: '#0ea5e9', note: 'Lumières froides de cockpit, écrans holographiques et métal brossé.' },
        { title: 'Alerte Ambre / Épice', color: '#d97706', note: 'Contraste chaleureux des déserts planétaires ou réacteurs en surcharge.' },
        { title: 'Vide Spatial Profond', color: '#0f172a', note: 'Noirs abyssaux, silhouettes découpées à contre-jour.' },
        { title: 'Signal Biologique', color: '#14b8a6', note: 'Lueurs organiques, laboratoires et anomalies quantiques.' }
      ],
      keywords: ['science-fiction', 'scifi', 'espace', 'planète', 'vaisseau', 'ia', 'robot', 'androïde', 'cyber', 'futur', 'colonie', 'galaxie', 'orbite', 'quantum', 'quantique', 'épice', 'désert', 'arrakis', 'alien', 'extraterrestre', 'laser', 'station', 'matrice', 'dystopie', 'clonage', 'sietch', 'fremen', 'imperium', 'prophétie', 'spaceship', 'sci-fi', 'galaxy', 'planet', 'android', 'empire', 'dune', 'star', 'étoiles', 'glacée', 'drones']
    },
    thriller: {
      id: 'thriller', icon: '🕵️', label: 'Thriller / Polar',
      aiStyle: 'dark neo-noir thriller film still, 35mm lens, low-key chiaroscuro lighting, rain-slicked reflections, desaturated teal and amber shadows, tense claustrophobic atmosphere, 8k --ar 16:9',
      defaultEnv: 'street', defaultLight: 'noir',
      palette: [
        { title: 'Pluie & Bitume Nocturne', color: '#1e293b', note: 'Reflets de phares sur l’asphalte humide, contre-jours néo-noir.' },
        { title: 'Sodium Urbain', color: '#d97706', note: 'Lampadaires orangés, bureaux d’enquête enfumés.' },
        { title: 'Froid Légiste', color: '#0f766e', note: 'Néon verdâtre des commissariats, couloirs et morgues.' },
        { title: 'Indice Critique', color: '#b91c1c', note: 'Traces de sang, scellés rouges et urgence.' }
      ],
      keywords: ['polar', 'meurtre', 'enquête', 'inspecteur', 'inspectrice', 'commissaire', 'tueur', 'crime', 'suspect', 'cadavre', 'police', 'détective', 'alibi', 'otage', 'complot', 'espion', 'agent', 'dossier', 'témoin', 'victime', 'assassin', 'flic', 'thriller', 'murder', 'detective', 'killer', 'crime', 'conspiracy', 'fbi', 'cia']
    },
    fantasy: {
      id: 'fantasy', icon: '⚔️', label: 'Fantasy / Aventure',
      aiStyle: 'epic fantasy cinema still, anamorphic wide lens, volumetric god rays through ancient mist, rich painterly textures, dramatic mountain landscapes, 65mm film look, 8k --ar 2.39:1',
      defaultEnv: 'cathedral', defaultLight: 'golden',
      palette: [
        { title: 'Forêt Ancienne & Brume', color: '#15803d', note: 'Rayons obliques à travers la canopée, mousses profondes.' },
        { title: 'Or Royal & Relique', color: '#ca8a04', note: 'Couronnes, torches, artefacts forgés dans le feu.' },
        { title: 'Pierre de Citadelle', color: '#475569', note: 'Murailles battues par la pluie, donjons et ruines.' },
        { title: 'Braise & Magie', color: '#b91c1c', note: 'Flammes rituelles, portails arcaniques et batailles.' }
      ],
      keywords: ['fantasy', 'fantaisie', 'aventure', 'royaume', 'roi', 'reine', 'épée', 'magie', 'sorcier', 'mage', 'dragon', 'elfe', 'nain', 'quête', 'anneau', 'trône', 'chevalier', 'château', 'forêt', 'prophétie', 'malédiction', 'artefact', 'troll', 'gobelin', 'prince', 'princesse', 'kingdom', 'sword', 'magic', 'wizard', 'dragon', 'quest', 'throne', 'knight']
    },
    western: {
      id: 'western', icon: '🤠', label: 'Western',
      aiStyle: 'classic cinema western film still, 35mm Panavision widescreen, golden hour harsh sunlight, dusty atmosphere, warm earthy ochre tones, deep shadows, 8k --ar 2.39:1',
      defaultEnv: 'saloon', defaultLight: 'golden',
      palette: [
        { title: 'Poussière de Canyon', color: '#b45309', note: 'Terre battue, lumière rasante implacable de fin d’après-midi.' },
        { title: 'Bois de Saloon', color: '#78350f', note: 'Planches patinées, cuir usé et whisky ambré.' },
        { title: 'Ciel de Plomb', color: '#0284c7', note: 'Horizon écrasant des plaines sans ombre.' },
        { title: 'Poudre & Acier', color: '#334155', note: 'Colts, rails de chemin de fer et ombres longues.' }
      ],
      keywords: ['shérif', 'cowboy', 'saloon', 'cheval', 'revolver', 'colt', 'diligence', 'canyon', 'ranch', 'poussière', 'hors-la-loi', 'bandit', 'prime', 'frontière', 'duel', 'désert', 'mine', 'sheriff', 'outlaw', 'horse', 'bounty', 'frontier', 'western']
    },
    drama: {
      id: 'drama', icon: '🎭', label: 'Drame Psychologique',
      aiStyle: 'intimate indie drama film still, 50mm prime lens, shallow depth of field, soft natural window lighting, authentic raw human emotion, subtle 35mm film grain, 8k --ar 16:9',
      defaultEnv: 'interior', defaultLight: 'day',
      palette: [
        { title: 'Lumière de Fenêtre', color: '#a8a29e', note: 'Clarté douce de matin gris sur les visages et les mains.' },
        { title: 'Bois & Intimité', color: '#92400e', note: 'Appartements vécus, tables familiales, souvenirs.' },
        { title: 'Mélancolie Bleue', color: '#334155', note: 'Silences nocturnes, distances affectives.' },
        { title: 'Chaleur Retrouvée', color: '#d97706', note: 'Lueurs de fin de journée accompagnant l’apaisement.' }
      ],
      keywords: ['famille', 'deuil', 'divorce', 'père', 'mère', 'fils', 'fille', 'frère', 'sœur', 'souvenir', 'culpabilité', 'pardon', 'hôpital', 'thérapie', 'solitude', 'lettre', 'héritage', 'procès', 'secret', 'family', 'grief', 'father', 'mother', 'memory', 'drama', 'hospital']
    },
    romcom: {
      id: 'romcom', icon: '💘', label: 'Comédie Romantique',
      aiStyle: 'warm romantic cinema still, 50mm prime lens, soft golden bokeh, natural flattering daylight, vibrant warm color palette, Kodak Portra 400 look, 8k --ar 16:9',
      defaultEnv: 'bar', defaultLight: 'golden',
      palette: [
        { title: 'Heure Dorée Urbaine', color: '#f59e0b', note: 'Terrasses ensoleillées, guirlandes et sourires volés.' },
        { title: 'Éclat Corail', color: '#e11d48', note: 'Élan amoureux, quiproquos pétillants et robes de fête.' },
        { title: 'Café & Libairie', color: '#78350f', note: 'Lieux chaleureux de rencontres et confidences.' },
        { title: 'Matin Clair', color: '#0ea5e9', note: 'Légèreté, promenades et nouveaux départs.' }
      ],
      keywords: ['amour', 'mariage', 'baiser', 'rendez-vous', 'ex', 'cœur', 'amoureux', 'romantique', 'quiproquo', 'fiançailles', 'bouquet', 'librairie', 'café', 'danse', 'aéroport', 'love', 'wedding', 'kiss', 'romance', 'date', 'couple', 'heart']
    },
    horror: {
      id: 'horror', icon: '🕯️', label: 'Horreur / Fantastique',
      aiStyle: 'atmospheric horror film still, 24mm wide angle lens, high contrast low-key shadows, eerie moonlight and flickering tungsten, tense dread, 35mm grain, 8k --ar 16:9',
      defaultEnv: 'forest', defaultLight: 'moon',
      palette: [
        { title: 'Brume Lunaire', color: '#1e293b', note: 'Clarté spectrale, silhouettes à peine perceptibles.' },
        { title: 'Bougie Vacillante', color: '#b45309', note: 'Îlots de lumière fragile cernés par l’obscurité.' },
        { title: 'Sang & Rouille', color: '#991b1b', note: 'Traces anciennes, caves et avertissements.' },
        { title: 'Cendre Froide', color: '#52525b', note: 'Murs décrépits, silence oppressant.' }
      ],
      keywords: ['fantôme', 'hanté', 'monstre', 'démon', 'sang', 'malédiction', 'rituel', 'cave', 'manoir', 'horreur', 'cauchemar', 'possession', 'ombre', 'cri', 'terreur', 'zombie', 'vampire', 'occulte', 'ghost', 'haunted', 'monster', 'demon', 'horror', 'curse', 'blood']
    },
    animation: {
      id: 'animation', icon: '🎨', label: "Film d'Animation",
      aiStyle: 'stylized theatrical animated feature film still, expressive character acting, rich painterly backgrounds, vibrant harmonious color script, volumetric lighting, 8k --ar 16:9',
      defaultEnv: 'forest', defaultLight: 'day',
      palette: [
        { title: 'Ciel Aquarelle', color: '#0284c7', note: 'Horizons ouverts, nuages sculptés, émerveillement.' },
        { title: 'Éclat de Lanterne', color: '#f59e0b', note: 'Chaleur magique, foyers et créatures lumineuses.' },
        { title: 'Prairie & Mousse', color: '#16a34a', note: 'Nature vivante et luxuriante façon fresque peinte.' },
        { title: 'Crépuscule Velours', color: '#c2410c', note: 'Émotions fortes, transitions entre deux mondes.' }
      ],
      keywords: ['créature', 'animal', 'esprit', 'enfant', 'magique', 'rêve', 'nuage', 'village', 'jouet', 'dessin', 'fée', 'voyage', 'enchanté', 'fable', 'conte', 'animation', 'spirit', 'magical', 'fable', 'fairy', 'creature']
    }
  };

  const HERO_STEPS = [
    { id: 1, short: '1. Monde Ord.', act: 1, title: '1. Le Monde Ordinaire', ratio: 0.00, beat: 'progression', keywords: ['quotidien', 'ordinaire', 'village', 'maison', 'famille', 'début', 'vit', 'travaille', 'routine', 'survit', 'fugitif', 'calme'] },
    { id: 2, short: '2. Appel', act: 1, title: "2. L'Appel de l'Aventure", ratio: 0.09, beat: 'bascule', keywords: ['appel', 'découvre', 'message', 'attaque', 'meurtre', 'arrive', 'apparition', 'embuscade', 'bouleverse', 'alerte', 'lettre', 'mission', 'convocation'] },
    { id: 3, short: '3. Refus', act: 1, title: "3. Le Refus de l'Appel", ratio: 0.16, beat: 'confrontation', keywords: ['refuse', 'hésite', 'peur', 'doute', 'rejette', 'interdit', 'craint', 'fuit', 'impossible', 'renonce', 'avertit'] },
    { id: 4, short: '4. Mentor', act: 1, title: '4. La Rencontre avec le Mentor', ratio: 0.23, beat: 'apaisement', keywords: ['mentor', 'maître', 'enseigne', 'apprend', 'conseil', 'entraîne', 'remet', 'donne', 'sage', 'guide', 'initiation', 'secret'] },
    { id: 5, short: '5. Seuil', act: 1, title: '5. Le Passage du Premier Seuil', ratio: 0.31, beat: 'bascule', keywords: ['départ', 'part', 'franchit', 'seuil', 'voyage', 'embarque', 'chevauche', 'entre', 'quitte', 'frontière', 'épreuve', 'première fois'] },
    { id: 6, short: '6. Alliés/Ennemis', act: 2, title: '6. Tests, Alliés et Ennemis', ratio: 0.42, beat: 'progression', keywords: ['allié', 'ennemi', 'combat', 'raid', 'enquête', 'rencontre', 'rival', 'guérilla', 'piste', 'piège', 'recrute', 'équipe'] },
    { id: 7, short: '7. Caverne', act: 2, title: "7. L'Approche de la Caverne", ratio: 0.54, beat: 'rupture', keywords: ['approche', 'infiltre', 'repaire', 'détruit', 'pilonne', 'menace', 'plan', 'prépare', 'siège', 'base', 'forteresse', 'piège'] },
    { id: 8, short: '8. Épreuve', act: 2, title: "8. L'Épreuve Suprême", ratio: 0.65, beat: 'revelation', keywords: ['épreuve', 'mort', 'coma', 'poison', 'trahison', 'capture', 'sacrifice', 'révèle', 'vérité', 'sang', 'effondre', 'perte', 'abîme'] },
    { id: 9, short: '9. Récompense', act: 2, title: '9. La Récompense', ratio: 0.74, beat: 'bascule', keywords: ['réveille', 'pouvoir', 'victoire', 'saisit', 'comprend', 'assemble', 'conseil', 'sacre', 'clé', 'arme', 'alliance', 'transformé'] },
    { id: 10, short: '10. Retour', act: 3, title: '10. Le Chemin du Retour', ratio: 0.82, beat: 'confrontation', keywords: ['assaut', 'course', 'poursuite', 'retour', 'marche', 'flotte', 'armée', 'défi', 'charge', 'attaque finale', 'compte à rebours'] },
    { id: 11, short: '11. Résurrection', act: 3, title: '11. La Résurrection (Climax)', ratio: 0.90, beat: 'confrontation', keywords: ['duel', 'climax', 'affronte', 'tue', 'final', 'ultime', 'bataille', 'salle du trône', 'face-à-face', 'confrontation', 'vainc'] },
    { id: 12, short: '12. Élixir', act: 3, title: "12. Le Retour avec l'Élixir", ratio: 0.96, beat: 'rupture', keywords: ['fin', 'épilogue', 'nouveau', 'règne', 'paix', 'repart', 'horizon', 'commence', 'héritage', 'guerre', 'liberté', 'avenir'] }
  ];

  const ARCHETYPES = ['Héros', 'Ombre', 'Mentor', 'Allié', 'Métamorphe', 'Gardien du Seuil', 'Messager', 'Fripon'];

  const SP_DEFAULT_STATE = {
    body: 'standard', skinColor: '#f6cfa6', eyes: 'normal', eyebrows: 'natural',
    eyeColor: '#1e293b', mouth: 'smile', hair: 'short', hairColor: '#3b2416',
    facial: 'none', glasses: 'none', hat: 'none', hatColor: '#2563eb',
    outfit: 'hoodie', outfitColor: '#e11d48', outfitAccent: '#fbbf24',
    neck: 'none', prop: 'none', aura: 'none', bg: 'sky', bgColor: '#38bdf8'
  };

  const ARCHETYPE_SP_PRESETS = {
    'Héros': { body: 'standard', skinColor: '#f6cfa6', eyes: 'determined', eyebrows: 'natural', eyeColor: '#2563eb', mouth: 'neutral', hair: 'wavy', hairColor: '#3b2416', facial: 'none', glasses: 'none', hat: 'none', hatColor: '#1d4ed8', outfit: 'jacket', outfitColor: '#1e293b', outfitAccent: '#d97706', neck: 'scarf', prop: 'sword', aura: 'none', bg: 'sky', bgColor: '#0284c7' },
    'Mentor': { body: 'elder', skinColor: '#e5b384', eyes: 'normal', eyebrows: 'natural', eyeColor: '#78350f', mouth: 'smile', hair: 'long', hairColor: '#e2e8f0', facial: 'fullbeard', glasses: 'round', hat: 'none', hatColor: '#92400e', outfit: 'trench', outfitColor: '#44403c', outfitAccent: '#d97706', neck: 'none', prop: 'book', aura: 'none', bg: 'studio', bgColor: '#78350f' },
    'Ombre': { body: 'broad', skinColor: '#cbd5e1', eyes: 'angry', eyebrows: 'natural', eyeColor: '#dc2626', mouth: 'frown', hair: 'fringe', hairColor: '#09090b', facial: 'scar', glasses: 'none', hat: 'hood', hatColor: '#09090b', outfit: 'trench', outfitColor: '#111827', outfitAccent: '#dc2626', neck: 'none', prop: 'sword', aura: 'none', bg: 'city', bgColor: '#7f1d1d' },
    'Métamorphe': { body: 'slim', skinColor: '#f6cfa6', eyes: 'determined', eyebrows: 'natural', eyeColor: '#0891b2', mouth: 'smirk', hair: 'bob', hairColor: '#3b2416', facial: 'none', glasses: 'none', hat: 'none', hatColor: '#334155', outfit: 'dress', outfitColor: '#1e293b', outfitAccent: '#f59e0b', neck: 'pendant', prop: 'key', aura: 'none', bg: 'studio', bgColor: '#334155' },
    'Gardien du Seuil': { body: 'broad', skinColor: '#c98b5b', eyes: 'angry', eyebrows: 'natural', eyeColor: '#f97316', mouth: 'neutral', hair: 'short', hairColor: '#334155', facial: 'mustache', glasses: 'none', hat: 'helmet', hatColor: '#334155', outfit: 'uniform', outfitColor: '#475569', outfitAccent: '#f97316', neck: 'none', prop: 'shield', aura: 'none', bg: 'city', bgColor: '#1e293b' },
    'Allié': { body: 'slim', skinColor: '#e5b384', eyes: 'determined', eyebrows: 'natural', eyeColor: '#0f766e', mouth: 'smile', hair: 'curly', hairColor: '#7c2d12', facial: 'freckles', glasses: 'none', hat: 'none', hatColor: '#0f766e', outfit: 'jacket', outfitColor: '#0f766e', outfitAccent: '#fbbf24', neck: 'scarf', prop: 'satchel', aura: 'none', bg: 'sunset', bgColor: '#0f766e' },
    'Messager': { body: 'slim', skinColor: '#e5b384', eyes: 'wide', eyebrows: 'natural', eyeColor: '#0284c7', mouth: 'neutral', hair: 'short', hairColor: '#3b2416', facial: 'stubble', glasses: 'none', hat: 'none', hatColor: '#92400e', outfit: 'trench', outfitColor: '#92400e', outfitAccent: '#fef08a', neck: 'tie', prop: 'scroll', aura: 'none', bg: 'studio', bgColor: '#0369a1' },
    'Fripon': { body: 'slim', skinColor: '#f6cfa6', eyes: 'wink', eyebrows: 'natural', eyeColor: '#d97706', mouth: 'laugh', hair: 'spiky', hairColor: '#78350f', facial: 'none', glasses: 'sunglasses', hat: 'cap', hatColor: '#b45309', outfit: 'hoodie', outfitColor: '#b45309', outfitAccent: '#fef08a', neck: 'none', prop: 'key', aura: 'none', bg: 'stage', bgColor: '#92400e' }
  };

  const ARCHETYPE_TEMPLATES = {
    'Héros': {
      wound: "Une rupture fondatrice qui a brisé ses certitudes et l'oblige à prouver sa valeur.",
      lie: "Je peux traverser cette épreuve en gardant le contrôle sans rien sacrifier de ce que je suis.",
      want: "Rétablir l'équilibre, protéger les siens et venir à bout de la menace centrale.",
      need: "Accepter sa vulnérabilité et faire un choix irréversible qui le transforme en profondeur.",
      fear: "Échouer au moment décisif ou devenir le reflet de ce qu'il combat.",
      defenseMechanism: "Hyper-contrôle et sens du devoir qui masquent son doute intérieur.",
      moralCode: "Loyauté envers ses proches et refus de céder à la facilité.",
      secret: "Il doute en secret d'être réellement à la hauteur du rôle qu'on attend de lui.",
      attachmentStyle: "Engagé mais prudent : peine à demander de l'aide avant d'y être contraint.",
      psychProfile: "Protagoniste en tension entre son désir de justice personnelle et le prix humain de la victoire.",
      arcStart: "Pris dans un équilibre précaire, réactif face aux événements qui le dépassent.",
      arcEnd: "Transformé par l'épreuve, capable d'assumer pleinement les conséquences de son choix final."
    },
    'Ombre': {
      wound: "Une humiliation ou une perte ancienne muée en soif absolue de domination ou de vengeance.",
      lie: "Seule la force implacable garantit la survie ; la pitié est une faiblesse mortelle.",
      want: "Imposer son ordre et éliminer quiconque se dresse sur sa route.",
      need: "Reconnaître ce qu'il a détruit en lui-même pour parvenir au pouvoir (ce qu'il refuse jusqu'au bout).",
      fear: "Perdre son emprise et redevenir impuissant.",
      defenseMechanism: "Froid calcul stratégique, intimidation et mépris affiché.",
      moralCode: "Pragmatisme brutal : la fin justifie absolument tous les moyens.",
      secret: "Son obsession révèle une faille intime qu'il partage en miroir avec le Héros.",
      attachmentStyle: "Transactionnel et dominateur : utilise les autres comme des pions.",
      psychProfile: "Antagoniste miroir du Héros, incarnant ce que celui-ci pourrait devenir s'il cédait à sa part sombre.",
      arcStart: "En position de force apparente, tirant les ficelles dans l'ombre.",
      arcEnd: "Démasqué ou vaincu par l'excès même de sa certitude et de son orgueil."
    },
    'Mentor': {
      wound: "Un échec passé ou un prix lourd payé autrefois pour le savoir qu'il transmet aujourd'hui.",
      lie: "Je ne peux plus agir moi-même ; je dois préparer quelqu'un d'autre à porter le fardeau.",
      want: "Transmettre les clés de survie et de lucidité avant qu'il ne soit trop tard.",
      need: "Faire confiance à son disciple même lorsqu'il choisit une autre voie que la sienne.",
      fear: "Voir son élève répéter ses propres erreurs tragiques.",
      defenseMechanism: "Distance pédagogique, ironie calme et retenue émotionnelle.",
      moralCode: "Transmission exigeante : ne jamais épargner une vérité nécessaire.",
      secret: "Il cache une partie du coût réel de la quête pour ne pas décourager le Héros trop tôt.",
      attachmentStyle: "Protecteur à distance, respectueux de l'autonomie.",
      psychProfile: "Guide lucide qui incarne l'expérience, les règles du monde et la boussole morale.",
      arcStart: "Figure solide et énigmatique détenant le savoir qui manque au Héros.",
      arcEnd: "S'efface ou se sacrifie pour laisser le Héros voler de ses propres ailes."
    },
    'Allié': {
      wound: "Avoir déjà subi les conséquences directes du conflit avant même l'arrivée du Héros.",
      lie: "Je peux rester loyal sans jamais être blessé par les choix de celui que je soutiens.",
      want: "Voir la quête aboutir tout en préservant l'humanité et l'intégrité du groupe.",
      need: "Oser confronter le Héros lorsque celui-ci s'égare, quitte à risquer la rupture.",
      fear: "Être trahi ou voir la cause détournée de son sens initial.",
      defenseMechanism: "Franc-parler direct et solidarité active sur le terrain.",
      moralCode: "Fidélité à la vérité plutôt qu'à l'obéissance aveugle.",
      secret: "Pressent avant les autres le danger moral qui guette le Héros.",
      attachmentStyle: "Sincère, entier et exigeant sur la réciprocité.",
      psychProfile: "Contrepoids émotionnel et conscience morale qui ancre le récit dans le réel.",
      arcStart: "D'abord méfiant ou pragmatique, il choisit d'accompagner le Héros.",
      arcEnd: "Sort grandi et fidèle à ses valeurs, même si le triomphe a un goût amer."
    },
    'Métamorphe': {
      wound: "Avoir dû survivre entre deux camps ou deux identités sans jamais pouvoir baisser la garde.",
      lie: "Manipuler les apparences est le seul moyen de protéger ce qui compte pour moi.",
      want: "Sécuriser son propre camp ou atteindre un objectif caché à travers le chaos.",
      need: "Choisir enfin son camp au grand jour malgré le risque.",
      fear: "Être percé à jour avant d'avoir sécurisé son échappatoire.",
      defenseMechanism: "Ambiguïté maîtrisée, charme stratégique et doubles discours.",
      moralCode: "Survie et loyauté sélective envers une cause personnelle secrète.",
      secret: "Ses véritables motivations divergent de ce qu'il laisse paraître en Acte I.",
      attachmentStyle: "Ambivalent : alterne rapprochement sincère et retrait calculé.",
      psychProfile: "Personnage instable qui maintient la tension dramatique et force le Héros à douter.",
      arcStart: "Allié ou interlocuteur séduisant dont les intentions restent troubles.",
      arcEnd: "Révèle son vrai visage lors du point de bascule et redéfinit les rapports de force."
    },
    'Gardien du Seuil': {
      wound: "Avoir juré de défendre un ordre, une frontière ou un territoire au prix de sa rigidité.",
      lie: "Tout intrus est une menace ; seule la règle stricte empêche le chaos.",
      want: "Tester, bloquer ou repousser quiconque tente de franchir la limite.",
      need: "Reconnaître une légitimité nouvelle lorsque le Héros prouve sa valeur.",
      fear: "Que le franchissement du seuil n'entraîne la ruine de ce qu'il protège.",
      defenseMechanism: "Intransigeance, discipline et posture d'autorité.",
      moralCode: "Respect absolu du code, du rang ou de la tradition.",
      secret: "Il respecte en secret ceux qui osent tenir tête avec courage.",
      attachmentStyle: "Codifié et hiérarchique.",
      psychProfile: "Obstacle vivant de l'Acte I/II qui mesure la détermination réelle du Héros.",
      arcStart: "Mur implacable barrant l'accès au nouveau monde.",
      arcEnd: "Surmonté, contourné ou rallié après avoir constaté la valeur du Héros."
    },
    'Messager': {
      wound: "Être le témoin impuissant d'une crise imminente que personne ne veut voir.",
      lie: "Mon rôle s'arrête une fois l'alerte donnée.",
      want: "Déclencher la prise de conscience et forcer le Héros à sortir de l'immobilisme.",
      need: "Accepter de s'engager lui aussi dans les conséquences de la nouvelle apportée.",
      fear: "Arriver trop tard pour empêcher l'irréparable.",
      defenseMechanism: "Urgence factuelle et franchise brutale.",
      moralCode: "Ne jamais taire un danger imminent.",
      secret: "Il détient un détail crucial sur l'origine réelle de la crise.",
      attachmentStyle: "Direct, pressé, concentré sur la mission.",
      psychProfile: "Catalyseur narratif qui brise l'équilibre du Monde Ordinaire.",
      arcStart: "Fait irruption avec la nouvelle, la preuve ou le défi qui lance le récit.",
      arcEnd: "Observe le basculement qu'il a contribué à mettre en mouvement."
    },
    'Fripon': {
      wound: "Ne jamais avoir été pris au sérieux par les puissants, d'où son usage de l'humour comme armure.",
      lie: "Si je ris de tout, rien ne peut vraiment m'atteindre.",
      want: "Détourner les règles, survivre avec panache et dégonfler les egos.",
      need: "Mettre son inventivité au service d'une cause plus grande que lui.",
      fear: "L'enfermement, l'ennui et la perte de sa liberté.",
      defenseMechanism: "Humour caustique, improvisation et esquive.",
      moralCode: "Défier l'hypocrisie des puissants par la ruse.",
      secret: "Sa légèreté cache une observation redoutablement lucide de la situation.",
      attachmentStyle: "Léger en surface, étonnamment loyal dans les coups durs.",
      psychProfile: "Souffle d'ironie et d'imprévu qui casse la rigidité et ouvre des sorties inattendues.",
      arcStart: "Perturbateur imprévisible qui tourne les enjeux en dérision.",
      arcEnd: "Son coup d'éclat inattendu débloque une impasse critique."
    }
  };

  const ARCHETYPE_COLORS = {
    'Héros': '#b45309',
    'Ombre': '#991b1b',
    'Mentor': '#0f766e',
    'Allié': '#2563eb',
    'Métamorphe': '#7c3aed',
    'Gardien du Seuil': '#475569',
    'Messager': '#0284c7',
    'Fripon': '#ca8a04'
  };

  const S3D_ENVS = [
    { id: 'street', label: 'Rue de nuit / Néo-Noir', keywords: ['rue', 'ville', 'quartier', 'avenue', 'ruelle', 'boulevard', 'cité', 'métropole', 'street', 'city', 'alley'] },
    { id: 'interior', label: 'Atelier / Appartement / Loft', keywords: ['appartement', 'chambre', 'maison', 'salon', 'bureau', 'salle', 'atelier', 'loft', 'palais', 'trône', 'pièce', 'bibliothèque', 'cuisine', 'room', 'house', 'office', 'palace', 'hall'] },
    { id: 'bar', label: 'Bar / Café / Diner', keywords: ['bar', 'café', 'bistrot', 'restaurant', 'taverne', 'auberge', 'club', 'diner', 'pub', 'cabaret'] },
    { id: 'rooftop', label: "Toit d'Immeuble / Skyline", keywords: ['toit', 'terrasse', 'tour', 'balcon', 'gratte-ciel', 'sommet', 'rooftop', 'tower', 'skyline'] },
    { id: 'train', label: 'Quai de Gare / Métro', keywords: ['gare', 'métro', 'train', 'quai', 'tunnel', 'station', 'wagon', 'subway', 'railway'] },
    { id: 'hospital', label: "Couloir d'Hôpital / Labo", keywords: ['hôpital', 'laboratoire', 'labo', 'clinique', 'morgue', 'couloir', 'sanctuaire', 'bunker', 'chambre froide', 'hospital', 'lab', 'clinic'] },
    { id: 'forest', label: 'Forêt Profonde / Brume', keywords: ['forêt', 'bois', 'jungle', 'clairière', 'montagne', 'vallée', 'marais', 'camp', 'forest', 'woods', 'mountain'] },
    { id: 'harbor', label: 'Port Maritime / Quais & Phare', keywords: ['port', 'quai', 'phare', 'navire', 'bateau', 'dock', 'mer', 'océan', 'harbor', 'ship', 'port'] },
    { id: 'beach', label: 'Plage / Falaises & Ponton', keywords: ['plage', 'falaise', 'côte', 'île', 'rivage', 'ponton', 'lac', 'beach', 'cliff', 'island', 'coast'] },
    { id: 'desert', label: 'Canyon / Désert Aride', keywords: ['désert', 'dune', 'sable', 'canyon', 'arrakis', 'oasis', 'sietch', 'aride', 'plaine', 'crête', 'roche', 'desert', 'dune', 'sand', 'wasteland'] },
    { id: 'saloon', label: 'Ville-Frontière / Saloon', keywords: ['saloon', 'ranch', 'frontière', 'mine', 'fort', 'diligence', 'western', 'village', 'ferme'] },
    { id: 'cathedral', label: 'Cathédrale / Ruines Gothiques', keywords: ['cathédrale', 'église', 'temple', 'ruine', 'château', 'donjon', 'crypte', 'arène', 'citadelle', 'abbaye', 'cathedral', 'castle', 'temple', 'arena', 'ruins'] },
    { id: 'mars', label: 'Station SF / Base Planétaire', keywords: ['station', 'vaisseau', 'orbite', 'base', 'planète', 'hangar', 'passerelle', 'cockpit', 'réacteur', 'colony', 'spaceship', 'bridge', 'orbital', 'giedi'] }
  ];

  const S3D_LIGHTS = [
    { id: 'noir', label: 'Clair-obscur (Néo-Noir)' },
    { id: 'golden', label: 'Heure dorée (Chaud)' },
    { id: 'cyber', label: 'Néon Cyan & Ambre (SF)' },
    { id: 'moon', label: 'Nuit lunaire froide' },
    { id: 'day', label: 'Jour naturel' },
    { id: 'bw1942', label: 'Noir & Blanc Cinéma 1942' }
  ];

  const BEAT_TYPES = [
    { id: 'progression', label: 'Progression', keywords: ['marche', 'avance', 'explore', 'prépare', 'travaille', 'observe', 'voyage', 'découvre', 'cherche', 'enquête', 'raid'] },
    { id: 'confrontation', label: 'Confrontation', keywords: ['duel', 'combat', 'affronte', 'menace', 'tue', 'attaque', 'embuscade', 'dispute', 'hurle', 'arme', 'assaut', 'bataille', 'colère', 'ultimatum', 'interrogatoire'] },
    { id: 'revelation', label: 'Révélation', keywords: ['découvre', 'révèle', 'secret', 'vérité', 'apprend', 'comprend', 'aveu', 'indice', 'vision', 'héritage', 'sang', 'masque', 'démasque', 'preuve'] },
    { id: 'bascule', label: 'Bascule', keywords: ['décide', 'choisit', 'franchit', 'accepte', 'jure', 'déclare', 'transforme', 'dompte', 'sacre', 'bascule', 'irréversible', 'déclenche'] },
    { id: 'apaisement', label: 'Apaisement', keywords: ['calme', 'sourire', 'tendresse', 'enseigne', 'repos', 'confiance', 'intimité', 'nuit étoilée', 'paix', 'souffle', 'pardon', 'réconfort', 'silence doux'] },
    { id: 'rupture', label: 'Rupture', keywords: ['trahison', 'quitte', 'brise', 'détruit', 'rase', 'fuit', 'perte', 'mort', 'rupture', 'abandonne', 'effondre', 'adieu', 'sépare', 'chute'] }
  ];

  const STOPWORDS = new Set([
    'le', 'la', 'les', 'un', 'une', 'des', 'du', 'de', 'd', 'au', 'aux', 'ce', 'cet', 'cette', 'ces',
    'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'son', 'sa', 'ses', 'notre', 'nos', 'votre', 'vos', 'leur', 'leurs',
    'je', 'tu', 'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles', 'lui', 'eux', 'moi', 'toi', 'soi',
    'qui', 'que', 'quoi', 'dont', 'où', 'mais', 'ou', 'et', 'donc', 'or', 'ni', 'car', 'si', 'comme', 'quand', 'lorsque', 'puisque', 'parce',
    'dans', 'sur', 'sous', 'avec', 'sans', 'pour', 'par', 'vers', 'chez', 'entre', 'contre', 'avant', 'après', 'depuis', 'pendant', 'devant', 'derrière',
    'alors', 'ainsi', 'aussi', 'encore', 'toujours', 'jamais', 'plus', 'moins', 'très', 'bien', 'mal', 'peu', 'trop', 'tout', 'tous', 'toute', 'toutes',
    'cependant', 'pourtant', 'ensuite', 'enfin', 'soudain', 'brusquement', 'tandis', 'malgré', 'durant', 'selon', 'hors', 'près', 'loin',
    'être', 'avoir', 'faire', 'dire', 'aller', 'voir', 'savoir', 'pouvoir', 'vouloir', 'venir', 'devoir', 'prendre',
    'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche',
    'janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
    'acte', 'chapitre', 'scène', 'scene', 'partie', 'épilogue', 'prologue', 'synopsis', 'résumé', 'distribution', 'personnages', 'film', 'roman', 'histoire',
    'int', 'ext', 'jour', 'nuit', 'matin', 'soir', 'aube', 'crépuscule', 'fin', 'suite', 'voix', 'off', 'hors', 'champ', 'cont', 'cut', 'fade',
    'the', 'and', 'for', 'with', 'from', 'that', 'this', 'they', 'their', 'when', 'where', 'while', 'after', 'before', 'into', 'over', 'under', 'then', 'than', 'but', 'not', 'his', 'her', 'she', 'him', 'you', 'your', 'our', 'are', 'was', 'were', 'has', 'have', 'had', 'will', 'would', 'can', 'could',
    'nord', 'sud', 'est', 'ouest', 'maison', 'ordre', 'empire', 'conseil', 'guerre', 'grande', 'grand', 'petit', 'petite', 'nouveau', 'nouvelle', 'premier', 'première', 'deuxième', 'troisième', 'dernier', 'dernière',
    'monsieur', 'madame', 'mademoiselle', 'docteur', 'professeur', 'capitaine', 'colonel', 'inspecteur', 'commissaire', 'baron', 'duc', 'roi', 'reine', 'prince', 'princesse', 'dame', 'seigneur', 'maître', 'père', 'mère', 'frère', 'sœur', 'empereur', 'général', 'sergent', 'lieutenant'
  ]);

  const TITLE_PREFIXES = new Set([
    'monsieur', 'madame', 'mademoiselle', 'dr', 'docteur', 'professeur', 'pr', 'capitaine', 'colonel',
    'inspecteur', 'commissaire', 'baron', 'duc', 'duchesse', 'roi', 'reine', 'prince', 'princesse',
    'dame', 'lady', 'lord', 'sir', 'seigneur', 'maître', 'empereur', 'impératrice', 'général',
    'lieutenant', 'sergent', 'commandant', 'agent', 'shérif', 'père', 'mère', 'sœur', 'frère'
  ]);

  const ITEM_PATTERNS = [
    { re: /(?:lame|épée|sabre|dague|couteau|krys|poignard|katana)/i, cat: 'Arme / Symbole' },
    { re: /(?:pistolet|revolver|colt|fusil|blaster|ogives?|bombe|arme)/i, cat: 'Arme stratégique' },
    { re: /(?:anneau|bague|chevalière|couronne|médaillon|pendentif|amulette|talisman|collier)/i, cat: 'Symbole / Héritage' },
    { re: /(?:fiole|potion|élixir|poison|sérum|antidote|eau de vie|épice)/i, cat: 'Artefact / Substance' },
    { re: /(?:dossier|carnet|journal|lettre|carte|parchemin|manuscrit|disque|code|archive|enregistrement|photo|message|capsule)/i, cat: 'Preuve / Document' },
    { re: /(?:clé|clef|passe|badge|boussole|montre|horloge|crochets?|marteur|lanterne|grimoire|artefact|relique|cristal|pierre|noyau)/i, cat: 'Artefact / Outil' }
  ];

  // =========================================================================
  // BANQUES PROCÉDURALES PAR GENRE (POUR LE MODE FORGE SANS IA)
  // =========================================================================
  const PROCEDURAL_BANKS = {
    sf: {
      titles: ['ÉCLAT D’ORION', 'LES CENDRES DE KÉPLER-9', 'PROTOCOLE SILENCE', 'MÉRIDIEN ROUGE', 'LES DERNIERS ARCHIVISTES', 'HORIZON DE VERRE'],
      premises: [
        "Sur une station minière coupée de la Terre, {hero} découvre que l'oxygène rationné sert à financer un exode secret réservé à l'élite menée par {shadow}.",
        "Alors qu'une tempête magnétique efface les mémoires numériques de la colonie, {hero} doit transporter {item} jusqu'à {locFinal} avant que {shadow} ne verrouille l'orbite.",
        "Exilé dans les déserts de sel de la planète extérieure, {hero} rallie les mécaniciens dissidents pour briser le monopole de {shadow} au risque de déclencher une guerre civile stellaire."
      ],
      themes: [
        "Ce que l'humanité sacrifie de sa mémoire pour acheter sa survie technologique.",
        "Quand la survie collective sert de prétexte à la tyrannie, la désobéissance devient un devoir moral.",
        "La frontière fragile entre l'humain et la machine que l'on conçoit pour lui obéir."
      ],
      names: {
        hero: ['Kael Vance', 'Lyra Solis', 'Nolan Reyes', 'Sora Lindholm', 'Elias Mercer'],
        shadow: ['Directeur Cassian Vane', 'Commandante Mireille Orlov', 'Archonte Valerius', 'Sénateur Korr'],
        mentor: ['Dr. Aris Thorne', 'Ingénieure Nadir', 'Capitaine Hélène Voss', 'Vieux Mécanicien Oren'],
        ally: ['Talia Chen', 'Juno Park', 'Mateo Cruz', 'Inès Kouri'],
        shapeshifter: ['Sable Moreau', 'Diplomate Vesper', 'Daria Kestrel', 'Ronan Vance'],
        guardian: ['Chef Sécurité Brakk', 'Capitaine Ward', 'Sentinelle Kaelen'],
        herald: ['Opératrice Mina', 'Courrier Tarek', 'Analyste Soren'],
        trickster: ['Piko le Récupérateur', 'Zed l’Écouteur', 'Bex la Contrebandière']
      },
      locations: [
        { name: 'Quartier Bas de la Station Hélios', prefix: 'INT.', env: 'mars', light: 'cyber', role: 'Monde Ordinaire', atm: 'Métal oxydé, vapeur tiède, néons fatigués et promiscuité.', sound: 'Bourdonnement sourd des recycleurs d’air, annonces métalliques.', props: 'Conduits rapiécés, casiers d’équipage, consoles fissurées.' },
        { name: 'Désert de Sel de Képler', prefix: 'EXT.', env: 'desert', light: 'golden', role: 'Zone de Transit & Épreuves', atm: 'Lumière ocre aveuglante, horizon minéral infini, poussière électrostatique.', sound: 'Vent abrasif, craquement du sel sous les bottes.', props: 'Balises solaires ensablées, épave de cargo, combinaison thermique.' },
        { name: 'Atelier Clandestin des Disjoncteurs', prefix: 'INT.', env: 'interior', light: 'noir', role: 'Refuge du Mentor', atm: 'Chaleur d’établi, hologrammes bricolés, odeur d’ozone.', sound: 'Grésillement de soudures, cliquetis de serveurs anciens.', props: 'Plans orbitaux, pièces de drones, générateur auxiliaire.' },
        { name: 'Laboratoire Cryogénique Secteur 0', prefix: 'INT.', env: 'hospital', light: 'moon', role: 'Caverne & Révélation', atm: 'Froid chirurgical, condensation blanche, néons bleutés.', sound: 'Bips cardiaques lents, souffle de l’azote liquide.', props: 'Cuves scellées, terminal biométrique, capsules de données.' },
        { name: 'Passerelle de Commandement Orbitale', prefix: 'INT.', env: 'mars', light: 'cyber', role: 'Climax & Affrontement Final', atm: 'Verrière monumentale ouverte sur la planète, tension absolue.', sound: 'Sirènes d’alerte lointaines, silence électrique de la passerelle.', props: 'Console maîtresse, holocarte stellaire, sas d’urgence.' }
      ],
      items: [
        { name: 'Noyau Mémoire Zéro', cat: 'Artefact / Donnée', desc: 'Cylindre de quartz gravé contenant la véritable télémétrie de la colonie.', sig: 'Prouve la trahison de l’administration et ouvre les codes orbitaux.' },
        { name: 'Passe Magnétique Alpha', cat: 'Outil d’infiltration', desc: 'Badge de maintenance piraté aux fréquences tournantes.', sig: 'Seul moyen de franchir les sas du Secteur 0 sans déclencher l’alarme.' },
        { name: 'Balise de Saut Longue Portée', cat: 'Arme / Dispositif', desc: 'Émetteur quantique scellé capable de réveiller la flotte civile.', sig: 'Objet convoité par tous les camps lors du dénouement.' }
      ],
      facts: [
        { title: "Les réserves d'oxygène sont officiellement annoncées à 18 mois de survie", cat: "Règle de l'univers", time: "Dès l'Acte I", details: "Ce rationnement sert de levier politique pour maintenir la population ouvrière sous couvre-feu permanent." },
        { title: "Toute transmission non chiffrée vers la Terre est interceptée par le relais orbital", cat: "Règle de l'univers", time: "Avant l'Acte I", details: "Oblige les dissidents à agir physiquement depuis la passerelle centrale." },
        { title: "L'incident du Secteur 0 n'était pas une panne mais un sabotage délibéré", cat: "Secret / Révélation", time: "Révélé à l'Épreuve Suprême", details: "Renverse la loyauté des personnages et justifie l'assaut final." }
      ]
    },
    thriller: {
      titles: ['DOSSIER BRUME', 'LA TROISIÈME DÉPOSITION', 'NUIT SUR LE QUAI 14', 'L’ANGLE MORT', 'LES HEURES FROIDE', 'CONTRE-ENQUÊTE'],
      premises: [
        "Suspendue après une bavure, {hero} reprend officieusement l'enquête sur une disparition qui mène droit au cercle intime de {shadow}.",
        "Lorsqu'un témoin clé lui remet {item} avant de disparaître, {hero} dispose de quarante-huit heures pour démonter l'alibi parfait de {shadow}.",
        "Un incendie criminel sur les docks rouvre une affaire classée dix ans plus tôt : {hero} découvre que l'assassin connaît chacune de ses failles."
      ],
      themes: [
        "La ligne ténue entre l'obsession de la justice et la soif de vengeance personnelle.",
        "Le prix du silence collectif quand tout le monde a intérêt à oublier la vérité.",
        "On ne regarde jamais dans l'abîme d'un coupable sans y voir ses propres compromis."
      ],
      names: {
        hero: ['Claire Delmas', 'Marc-Antoine Vasseur', 'Nadia Benali', 'Julien Kowalski'],
        shadow: ['Maître Henri Delacroix', 'Commissaire Victor Salieri', 'Hélène Marchand', 'Philippe Lemaire'],
        mentor: ['Ancien Juge Moreau', 'Dr. Paul Estienne', 'Commandant Léo Ferrand'],
        ally: ['Samir Haddad', 'Lucie Gauthier', 'Romain Texier', 'Amélie Roche'],
        shapeshifter: ['Eva Lindt', 'Journaliste Thomas Rivière', 'Céline Vasseur'],
        guardian: ['Procureur Renaud', 'Chef de Brigade Garnier'],
        herald: ['Greffière Sonia', 'Informateur Malik'],
        trickster: ['Marco le Serrurier', 'Chloé des Archives']
      },
      locations: [
        { name: 'Bureau de la Crim’ (3e étage)', prefix: 'INT.', env: 'interior', light: 'noir', role: 'Monde Ordinaire', atm: 'Store vénitien, néon grésillant, piles de scellés et café froid.', sound: 'Pluie contre les vitres, sonneries étouffées dans le couloir.', props: 'Tableau d’enquête, dossiers jaunis, lampe de bureau.' },
        { name: 'Quai des Docks sous la Pluie', prefix: 'EXT.', env: 'harbor', light: 'noir', role: 'Scène de Crime & Piste', atm: 'Brume épaisse, gyrophare bleu réfléchi dans les flaques d’huile.', sound: 'Clapotis sourd, corne de brume lointaine, sirènes.', props: 'Ruban de périmètre, conteneurs rouillés, phare halogène.' },
        { name: 'Brasserie de Nuit Le Terminus', prefix: 'INT.', env: 'bar', light: 'golden', role: 'Rendez-vous Clandestin', atm: 'Banquettes en skaï usé, reflets ambrés, conversations à mi-voix.', sound: 'Verres tintant, jazz feutré, pluie sur l’auvent.', props: 'Enveloppe kraft, carnet noir, tasses de café.' },
        { name: 'Sous-sol des Archives Municipales', prefix: 'INT.', env: 'hospital', light: 'moon', role: 'Caverne & Piège', atm: 'Couloirs interminables, odeur de papier humide, ombres mouvantes.', sound: 'Écho de pas, minuterie qui cliquette avant de s’éteindre.', props: 'Rayonnages métalliques, microfilms, lampe torche.' },
        { name: 'Toit de la Tour de l’Horloge', prefix: 'EXT.', env: 'rooftop', light: 'noir', role: 'Confrontation Finale', atm: 'Vent glacé, ville illuminée en contrebas, tension au bord du vide.', sound: 'Rafales de vent, cloche sourde, hélicoptère au loin.', props: 'Garde-corps humide, mallette de preuves, arme de service.' }
      ],
      items: [
        { name: 'Enregistrement Cassette 1998', cat: 'Preuve / Document', desc: 'Bande audio abîmée contenant une voix censée être morte.', sig: 'Détruit définitivement l’alibi de l’antagoniste.' },
        { name: 'Carnet de Plaques Annoté', cat: 'Indice', desc: 'Petit calepin taché d’encre listant des rendez-vous nocturnes.', sig: 'Relie le témoin disparu aux hautes sphères.' },
        { name: 'Clé de Consigne n°42', cat: 'Outil / MacGuffin', desc: 'Clé en laiton trouvée dans la doublure d’un manteau.', sig: 'Ouvre le coffre contenant le dossier original.' }
      ],
      facts: [
        { title: "Le dossier de 2016 a été officiellement détruit lors d'une inondation des archives", cat: "Fait de départ", time: "10 ans avant", details: "En réalité, une copie complète a été exfiltrée avant le sinistre." },
        { title: "La victime connaissait son agresseur : aucune effraction n'a été relevée", cat: "Indice clé", time: "Acte I", details: "Oriente l'enquête vers le cercle de confiance plutôt qu'un rôdeur." },
        { title: "L'informateur travaillait en double jeu pour protéger sa famille", cat: "Secret / Révélation", time: "Épreuve Suprême", details: "Explique comment l'antagoniste avait toujours un coup d'avance." }
      ]
    },
    fantasy: {
      titles: ['LA COURONNE DE CENDRE', 'LE SERMENT DES BRUMES', 'LES FORGERONS DE L’AUBE', 'L’ÉCLAT D’YVREN', 'LA CITADELLE OUBLIÉE'],
      premises: [
        "Quand la flamme protectrice du royaume s'éteint, {hero} doit porter {item} au-delà des Marches Interdites avant que l'armée de {shadow} n'atteigne la capitale.",
        "Héritier illégitime d'une lignée maudite, {hero} forge une alliance fragile entre peuples rivaux pour briser le sortilège imposé par {shadow}.",
        "Pour sauver son village condamné par l'hiver éternel, {hero} s'enfonce dans les ruines anciennes sur les traces d'une promesse oubliée."
      ],
      themes: [
        "La véritable royauté ne vient pas du sang, mais de ce que l'on accepte de porter pour les autres.",
        "Toute magie réclame un tribut : la tentation de la puissance corrompt même les plus justes.",
        "Les vieilles rancunes entre peuples sont la meilleure arme des tyrans."
      ],
      names: {
        hero: ['Alaric de Valombre', 'Elowen des Crêtes', 'Rowan Briseforge', 'Maëlys d’Arden'],
        shadow: ['Seigneur Malakor', 'Régente Morwenna', 'L’Usurpateur Vaelen', 'Archimage Severin'],
        mentor: ['Maître Aldous', 'Ancienne Sybille', 'Chevalier Errant Garin'],
        ally: ['Bram le Pisteur', 'Ysolde la Guérisseuse', 'Toren de la Garde', 'Kira l’Archère'],
        shapeshifter: ['Dame Isolde', 'Sénéchal Corvus', 'Lyra des Ombres'],
        guardian: ['Capitaine des Remparts Orrik', 'Gardienne du Pont Véra'],
        herald: ['Barde Élias', 'Éclaireur blessé Finn'],
        trickster: ['Pip le Passe-Muraille', 'Milo le Marchand de Reliques']
      },
      locations: [
        { name: 'Hameau de Haut-Val', prefix: 'EXT.', env: 'saloon', light: 'golden', role: 'Monde Ordinaire', atm: 'Toits fumants dans la brume matinale, champs en terrasses, quiétude fragile.', sound: 'Marteau de forge, vent dans les blés, cloche du village.', props: 'Enclume, charrettes, puits de pierre.' },
        { name: 'Forêt des Murmures', prefix: 'EXT.', env: 'forest', light: 'moon', role: 'Passage du Seuil', atm: 'Arbres millénaires, brouillard épais, lucioles pâles et racines géantes.', sound: 'Bruissement inquiétant des feuilles, cris de chouettes.', props: 'Bornes runiques moussues, feu de camp, pont suspendu.' },
        { name: 'Taverne du Cerf Noir', prefix: 'INT.', env: 'bar', light: 'golden', role: 'Alliés & Rumeurs', atm: 'Foyer crépitant, fumée de pipe, tables gravées par les voyageurs.', sound: 'Chopes qui s’entrechoquent, luth discret, murmures.', props: 'Cartes de route, dagues sur la table, lanternes en fer.' },
        { name: 'Crypte des Rois Oubliés', prefix: 'INT.', env: 'cathedral', light: 'noir', role: 'Épreuve Suprême', atm: 'Voûtes gothiques colossales, poussière dorée, silence sacré.', sound: 'Gouttes d’eau en écho, grondement de pierre ancienne.', props: 'Sarcophages sculptés, autel fendu, braseros.' },
        { name: 'Citadelle de Cendre', prefix: 'EXT.', env: 'cathedral', light: 'golden', role: 'Bataille Finale', atm: 'Ciel d’orage embrasé, bannières déchirées, remparts vertigineux.', sound: 'Cors de guerre, fracas des lames, tonnerre.', props: 'Trône de pierre, étendards, pont-levis brisé.' }
      ],
      items: [
        { name: 'Lame de l’Aube Brisée', cat: 'Arme / Symbole', desc: 'Épée d’acier pâle parcourue de runes qui s’illuminent près de la magie noire.', sig: 'Seule arme capable de rompre le sceau de l’antagoniste.' },
        { name: 'Médaillon du Premier Pacte', cat: 'Symbole / Héritage', desc: 'Pendentif en bronze gravé des emblèmes des trois peuples.', sig: 'Légitime l’alliance devant le conseil des clans.' },
        { name: 'Fiole de Rosée Stellaire', cat: 'Artefact / Substance', desc: 'Lumière liquide recueillie au solstice.', sig: 'Ranime la flamme protectrice au prix d’un sacrifice.' }
      ],
      facts: [
        { title: "Chaque sort majeur consume un souvenir précieux du lanceur", cat: "Règle de l'univers", time: "Depuis l'Âge Ancien", details: "Empêche la magie d'être une solution gratuite et donne un coût émotionnel à chaque recours." },
        { title: "Les trois clans ont juré de ne plus franchir la rivière depuis la Grande Trahison", cat: "Chronologie", time: "Il y a un siècle", details: "Explique la méfiance initiale que le Héros doit surmonter." },
        { title: "L'Usurpateur fut autrefois le disciple du Mentor", cat: "Secret / Révélation", time: "Révélé en Acte II", details: "Donne une charge tragique à l'affrontement final." }
      ]
    },
    western: {
      titles: ['POUSSIÈRE DE FER', 'LE DERNIER CONVOI DE REDROCK', 'SEPT BALLES POUR L’AUBE', 'LA PISTE DU CANYON ROUGE'],
      premises: [
        "Un ancien pistoleter rangé, {hero}, doit reprendre les armes quand le magnat du rail {shadow} assiège la vallée pour s'emparer du seul point d'eau.",
        "Chargé d'escorter {item} jusqu'au juge fédéral, {hero} traverse un territoire sans loi traqué par la bande de {shadow}."
      ],
      themes: [
        "La violence ne guérit jamais le passé, mais refuser de se dresser face à l'injustice condamne les innocents.",
        "La fin d'une époque sauvage face à l'arrivée implacable du rail et de l'argent."
      ],
      names: {
        hero: ['Silas Creed', 'Clara Vance', 'Caleb Boone', 'Jesse Morales'],
        shadow: ['Colonel Harlan Vance', 'Frank "Fer-Froid" Calder', 'Magnat Josiah Mercer'],
        mentor: ['Vieux Shérif Amos', 'Guide Apache Chato', 'Forgeron Eli'],
        ally: ['Rosa Delgado', 'Doc Bellamy', 'Tomás Vega'],
        shapeshifter: ['Belle Hawthorne', 'Juge Corrompu Shaw'],
        guardian: ['Contremaître Slade', 'Chasseur de Primes Kane'],
        herald: ['Télégraphiste Arthur', 'Cavalier blessé Billy'],
        trickster: ['Pecos le Joueur', 'Dottie la Cocher']
      },
      locations: [
        { name: 'Ranch Isolé de Mesa Verde', prefix: 'EXT.', env: 'desert', light: 'golden', role: 'Monde Ordinaire', atm: 'Soleil écrasant, clôtures blanchies, horizon rouge ocre.', sound: 'Éolienne grinçante, souffle du vent sec, hennissements.', props: 'Selle usée, fusil sous le porche, abreuvoir.' },
        { name: 'Saloon du Cheval Blanc', prefix: 'INT.', env: 'saloon', light: 'golden', role: 'Rencontres & Tension', atm: 'Poussière dans les rayons de soleil, fumée, regards en coin.', sound: 'Piano désaccordé, portes battantes, éperons.', props: 'Comptoir en chêne, cartes à jouer, bouteilles ambrées.' },
        { name: 'Défilé du Canyon Rouge', prefix: 'EXT.', env: 'desert', light: 'golden', role: 'Embuscade & Épreuve', atm: 'Parois vertigineuses, chaleur suffocante, ombres propices aux pièges.', sound: 'Écho des sabots, cri d’aigle, cliquetis de culasse.', props: 'Rochers effondrés, diligence renversée, gourdes.' },
        { name: 'Gare de Chantier du Rail', prefix: 'EXT.', env: 'train', light: 'noir', role: 'Approche Nocturne', atm: 'Fumée de locomotive, torches, acier froid sous la lune.', sound: 'Sifflet de vapeur, coups de masse sur les rails.', props: 'Wagon blindé, caisses de dynamite, lanternes.' },
        { name: 'Rue Principale de Redrock', prefix: 'EXT.', env: 'saloon', light: 'golden', role: 'Duel Final', atm: 'Rue déserte à midi, volets clos, chaleur qui ondule.', sound: 'Silence tendu, vent dans la poussière, cloche d’église.', props: 'Poteaux d’attache, horloge, poussière soulevée.' }
      ],
      items: [
        { name: 'Acte de Propriété de la Source', cat: 'Preuve / Document', desc: 'Parchemin tamponné et taché de poussière garantissant l’eau à la ville.', sig: 'Objet de toute la convoitise du magnat.' },
        { name: 'Colt Gravé du Père', cat: 'Arme / Symbole', desc: 'Revolver ancien rangé dans un coffre depuis dix ans.', sig: 'Matérialise le refus puis le retour au combat du héros.' }
      ],
      facts: [
        { title: "La seule source d'eau potable à cent miles appartient légalement aux fermiers", cat: "Règle de l'univers", time: "Avant l'Acte I", details: "Sans cette eau, la ligne de chemin de fer ne peut pas traverser le territoire." },
        { title: "Le héros a juré sur la tombe de sa femme de ne plus jamais tirer", cat: "Fait de départ", time: "Passé du héros", details: "Fonde tout le dilemme moral du Refus de l'Appel." }
      ]
    },
    drama: {
      titles: ['LES LETTRES D’OCTOBRE', 'CE QUI RESTE DE LA MAISON', 'L’HIVER À SAINT-MALO', 'LES NON-DITS DU DIMANCHE'],
      premises: [
        "Réunie dans la maison familiale à vendre, {hero} découvre {item} qui remet en question toute l'histoire officielle défendue par {shadow}.",
        "Après sept ans d'absence, {hero} revient affronter le silence de sa famille et réparer une promesse brisée avant qu'il ne soit trop tard."
      ],
      themes: [
        "Les secrets que l'on croit protéger par amour finissent toujours par empoisonner ceux qui restent.",
        "Pardonner ne veut pas dire oublier, mais cesser de laisser le passé dicter le présent."
      ],
      names: {
        hero: ['Camille Laurent', 'Antoine Moreau', 'Sophie Delcourt', 'Mathieu Vignal'],
        shadow: ['Henri Laurent', 'Françoise Delcourt', 'Édouard Mercier'],
        mentor: ['Tante Madeleine', 'Dr. Claire Renard', 'Vieux Libraire Joseph'],
        ally: ['Lucas', 'Noémie', 'Pauline', 'Yanis'],
        shapeshifter: ['Julien (le frère aîné)', 'Élise (l’ex-compagne)'],
        guardian: ['Notaire Maître Lefèvre', 'Directrice de l’EHPAD'],
        herald: ['Amie d’enfance Jeanne', 'Facteur Martial'],
        trickster: ['Léo (le neveu franc-parler)', 'Voisin Gaspard']
      },
      locations: [
        { name: 'Appartement Urbain de Camille', prefix: 'INT.', env: 'interior', light: 'day', role: 'Monde Ordinaire', atm: 'Lumière d’hiver par la fenêtre, ordre trop strict, solitude feutrée.', sound: 'Rumeur lointaine de la rue, bouilloire, silence.', props: 'Cartons non déballés, photos retournées, téléphone.' },
        { name: 'Maison Familiale de la Côte', prefix: 'INT.', env: 'interior', light: 'golden', role: 'Lieu de Mémoire', atm: 'Papiers peints délavés, odeur de cire et de sel, poussière dorée.', sound: 'Parquet qui craque, vent marin dans les volets.', props: 'Grande table en chêne, cartons du grenier, vieux piano.' },
        { name: 'Falaise et Plage à Marée Basse', prefix: 'EXT.', env: 'beach', light: 'day', role: 'Respiration & Vérité', atm: 'Ciel vaste, lumière argentée, air vif qui nettoie les larmes.', sound: 'Vagues régulières, mouettes, vent dans les herbes.', props: 'Banc face à la mer, manteaux fermés, galets.' },
        { name: 'Couloir d’Hôpital', prefix: 'INT.', env: 'hospital', light: 'moon', role: 'Épreuve & Prise de Conscience', atm: 'Éclairage pâle, temps suspendu, chaises alignées.', sound: 'Pas feutrés, distributeur de café, chuchotements.', props: 'Gobelets en carton, dossier médical, montre.' }
      ],
      items: [
        { name: 'Liasse de Lettres Non Envoyées', cat: 'Preuve / Document', desc: 'Enveloppes jaunies nouées d’un ruban bleu trouvées dans le grenier.', sig: 'Révèle la véritable raison de la rupture familiale.' },
        { name: 'Clé du Hangar à Bateau', cat: 'Symbole / Héritage', desc: 'Vieille clé rouillée portant une étiquette écrite à la main.', sig: 'Ouvre le lieu des souvenirs enfouis.' }
      ],
      facts: [
        { title: "La vente de la maison doit être signée chez le notaire vendredi à 16h", cat: "Chronologie", time: "Compte à rebours", details: "Donne une urgence concrète à la confrontation familiale." },
        { title: "Personne n'a prononcé le prénom du frère disparu depuis le réveillon de 2018", cat: "Secret / Révélation", time: "Fait de départ", details: "Cristallise le tabou central du récit." }
      ]
    },
    romcom: {
      titles: ['QUAI DES QUIPROQUOS', 'UN CAFÉ POUR DEUX', 'MARIAGE SOUS HAUTE TENSION', 'COUP DE FOUDRE À CONTRE-TEMPS'],
      premises: [
        "Pour sauver sa librairie menacée de rachat, {hero} doit collaborer tout un été avec {shadow}, l'architecte insupportable mandaté pour transformer le quartier.",
        "À la suite d'un échange de valise à la gare, {hero} se retrouve embarqué dans un week-end de mariage familial où tout repose sur un mensonge improvisé."
      ],
      themes: [
        "On tombe rarement amoureux de la personne prévue sur sa liste, mais de celle qui nous fait sortir de notre armure.",
        "L'amour demande le courage d'être maladroit plutôt que parfaitement contrôlé."
      ],
      names: {
        hero: ['Chloé Marchand', 'Gabriel Perrin', 'Manon Leduc', 'Hugo Delacroix'],
        shadow: ['Romain Valois', 'Victoire Beaumont', 'Alexandre Sterling'],
        mentor: ['Grand-mère Suzanne', 'Patronne de Café Nadia', 'Libraire Marcel'],
        ally: ['Léa (la meilleure amie)', 'Bastien', 'Farah'],
        shapeshifter: ['Sébastien (l’ex trop parfait)', 'Amandine (la rivale brillante)'],
        guardian: ['Banquier Monsieur Garnier', 'Mère perfectionniste Béatrice'],
        herald: ['Livreur Émile', 'Organisatrice de mariage Zoé'],
        trickster: ['Tonton Bernard', 'Colocataire Tom']
      },
      locations: [
        { name: 'Librairie-Café Le Bel Horizon', prefix: 'INT.', env: 'bar', light: 'golden', role: 'Monde Ordinaire', atm: 'Étagères débordantes, guirlandes chaudes, odeur de café et papier.', sound: 'Clochette de porte, machine espresso, rires doux.', props: 'Piles de romans, ardoise du jour, tasses dépareillées.' },
        { name: 'Quai de Gare au Petit Matin', prefix: 'EXT.', env: 'train', light: 'day', role: 'Meet-Cute & Course Finale', atm: 'Soleil oblique sous la verrière, foule pressée, énergie vive.', sound: 'Annonces SNCF, roulettes de valises, sifflet de départ.', props: 'Valises identiques, bouquets, panneaux d’affichage.' },
        { name: 'Terrasse Panoramique de la Fête', prefix: 'EXT.', env: 'rooftop', light: 'golden', role: 'Rapprochement & Quiproquo', atm: 'Lampions dorés au crépuscule, vue sur les toits illuminés.', sound: 'Musique acoustique, éclats de rire, verres qui tintent.', props: 'Guirlandes, tables dressées, coupe de champagne.' },
        { name: 'Plage de Fin de Journée', prefix: 'EXT.', env: 'beach', light: 'golden', role: 'Confidences & Apaisement', atm: 'Lumière pêche, brise douce, pieds dans le sable.', sound: 'Ressac léger, rires complices.', props: 'Pulls sur les épaules, panier pique-nique.' }
      ],
      items: [
        { name: 'Carnet de Critiques Anonyme', cat: 'Symbole / Quiproquo', desc: 'Petit carnet oublié rempli d’annotations pleines d’esprit.', sig: 'Crée le malentendu puis la révélation des sentiments.' },
        { name: 'Bail Commercial Menacé', cat: 'Enjeu', desc: 'Contrat à signer avant la fin du mois.', sig: 'Enjeu concret qui rapproche puis oppose les deux protagonistes.' }
      ],
      facts: [
        { title: "Le héros s'est juré de ne plus jamais mêler vie amoureuse et travail", cat: "Fait de départ", time: "Avant l'Acte I", details: "Explique son refus initial malgré l'alchimie évidente." },
        { title: "Les deux protagonistes s'écrivaient déjà sans le savoir sous pseudonyme", cat: "Secret / Révélation", time: "Acte II", details: "Fournit le ressort classique du quiproquo romantique." }
      ]
    },
    horror: {
      titles: ['LA MAISON DES ÉCHOS', 'VEILLE DE BRUME', 'CE QUI FRAPPE AU SOUS-SOL', 'LE SANCTUAIRE MUET'],
      premises: [
        "Isolés par une tempête de neige dans un ancien sanatorium, {hero} et son équipe comprennent que {shadow} n'est pas une légende locale mais une présence liée à {item}.",
        "En héritant d'un phare abandonné, {hero} réveille malgré lui un pacte ancien dont les règles exigent un tribut avant l'aube."
      ],
      themes: [
        "Les monstres les plus terrifiants se nourrissent des traumatismes que nous refusons de regarder en face.",
        "L'isolement révèle qui nous sommes vraiment lorsque le vernis social s'effondre."
      ],
      names: {
        hero: ['Éléna Vance', 'Thomas Bell', 'Sarah Morel', 'David Koster'],
        shadow: ['L’Entité du Pavillon Est', 'Le Veilleur Sans Visage', 'Dr. Malcor'],
        mentor: ['Archiviste Père Henri', 'Ancienne Survivante Martha'],
        ally: ['Noah', 'Maya', 'Vincent'],
        shapeshifter: ['Gardien Silas', 'Médium Vera'],
        guardian: ['Shérif local Roy', 'Propriétaire M. Grimaldi'],
        herald: ['Témoin hagard Luc', 'Enfant du village Alice'],
        trickster: ['Sceptique Greg', 'Caméraman Sam']
      },
      locations: [
        { name: 'Manoir / Sanatorium Isolé', prefix: 'INT.', env: 'cathedral', light: 'moon', role: 'Piège & Huis Clos', atm: 'Couloirs immenses, papier peint cloqué, courants d’air glacés.', sound: 'Tempête contre les vitres, craquements à l’étage supérieur.', props: 'Chandeliers, portes condamnées, portraits anciens.' },
        { name: 'Forêt Noire sous la Tempête', prefix: 'EXT.', env: 'forest', light: 'moon', role: 'Isolement', atm: 'Arbres tordus par le vent, faisceau de lampe qui perce à peine la brume.', sound: 'Branches qui claquent, pas dans les feuilles mortes.', props: 'Route coupée, panneau rouillé, lampe torche vacillante.' },
        { name: 'Cave & Chambre du Rituel', prefix: 'INT.', env: 'hospital', light: 'noir', role: 'Épreuve Suprême', atm: 'Humidité suintante, murs gravés, lumière rouge de secours.', sound: 'Respiration sourde, gouttes régulières, grésillement électrique.', props: 'Cercle gravé, vieilles bandes magnétiques, journal taché.' },
        { name: 'Phare sur la Falaise', prefix: 'EXT.', env: 'harbor', light: 'moon', role: 'Climax avant l’Aube', atm: 'Faisceau tournant dans le brouillard, vagues fracassantes.', sound: 'Corne de brume, mer déchaînée, verre brisé.', props: 'Lentille de Fresnel, trappe métallique, fusée de détresse.' }
      ],
      items: [
        { name: 'Journal du Dernier Gardien', cat: 'Preuve / Document', desc: 'Cahier aux dernières pages arrachées décrivant les règles de survie.', sig: 'Explique la seule façon de survivre jusqu’à l’aube.' },
        { name: 'Boîte à Musique Oxydée', cat: 'Artefact / Malédiction', desc: 'Mécanisme qui se déclenche tout seul quand l’entité approche.', sig: 'Annonce le danger et cache la clé du rituel.' }
      ],
      facts: [
        { title: "La présence ne peut franchir un seuil tant qu'une lumière vive l'éclaire", cat: "Règle de l'univers", time: "Découvert en Acte II", details: "Crée une tension directe dès que le générateur faiblit." },
        { title: "Aucun téléphone ne capte dans la vallée depuis la chute du pylône", cat: "Fait de départ", time: "Acte I", details: "Verrouille le huis clos sans artifice." }
      ]
    },
    animation: {
      titles: ['LA LANTERNE DES NUAGES', 'LE GARÇON QUI RÉPARAIT LES ÉTOILES', 'L’ÎLE AUX CERFS-VOLANTS', 'LES GARDIENS DU VENT'],
      premises: [
        "Lorsque les couleurs disparaissent peu à peu de son village, {hero} embarque avec une créature malicieuse pour rapporter {item} du sommet des Nuages avant que {shadow} n'éteigne le dernier phare.",
        "Une jeune apprentie horlogère, {hero}, libère par accident l'esprit du Temps et doit traverser quatre royaumes merveilleux pour réparer l'horloge du ciel."
      ],
      themes: [
        "Grandir ne signifie pas renoncer à l'émerveillement, mais apprendre à partager sa lumière.",
        "Même le plus petit geste de courage peut réveiller tout un monde endormi."
      ],
      names: {
        hero: ['Milo', 'Lina', 'Nino', 'Yuki'],
        shadow: ['Seigneur Gris-Nuage', 'Collecteur d’Ombres Morne', 'Dame Horloge'],
        mentor: ['Grand-Père Basile', 'Maître Cerf-Volant Oru', 'Chouette Solaire'],
        ally: ['Pip la Luciole', 'Baya la Renarde', 'Tomo l’Apprenti'],
        shapeshifter: ['Chat des Toits Velours', 'Esprit du Brouillard'],
        guardian: ['Golem de Pierre Douce', 'Capitaine des Nuages'],
        herald: ['Oiseau-Facteur Plume', 'Étoile Filante Éclat'],
        trickster: ['Gribouille le Lutin', 'Pépito le Crabe']
      },
      locations: [
        { name: 'Village Perché des Moulins', prefix: 'EXT.', env: 'beach', light: 'day', role: 'Monde Ordinaire', atm: 'Maisons colorées à flanc de falaise, moulins à vent et cerfs-volants.', sound: 'Carillons de bois, rires d’enfants, brise marine.', props: 'Atelier de cerfs-volants, lanternes de papier, longue-vue.' },
        { name: 'Forêt des Lanternes Vivantes', prefix: 'EXT.', env: 'forest', light: 'golden', role: 'Monde Merveilleux', atm: 'Arbres géants luminescents, lucioles dorées, sentiers suspendus.', sound: 'Flûte de vent, clochettes cristallines, ruisseau.', props: 'Champignons lumineux, ponts de lianes, panneaux tournants.' },
        { name: 'Gare Céleste des Trains-Nuages', prefix: 'EXT.', env: 'train', light: 'golden', role: 'Voyage & Épreuves', atm: 'Rails flottants dans un coucher de soleil aquarelle, vapeur scintillante.', sound: 'Sifflet musical, souffle doux des nuages.', props: 'Billets dorés, valises volantes, horloge géante.' },
        { name: 'Palais de Verre et de Brume', prefix: 'INT.', env: 'cathedral', light: 'moon', role: 'Climax Émotionnel', atm: 'Reflets prismatiques, silences suspendus, grand mécanisme céleste.', sound: 'Tic-tac monumental, chœur léger, éclats de cristal.', props: 'Grand cadran, cages de lumière, lanterne mère.' }
      ],
      items: [
        { name: 'Lanterne d’Étoile', cat: 'Artefact / Symbole', desc: 'Petite lanterne de cuivre qui brille plus fort quand son porteur est sincère.', sig: 'Guide le héros dans la brume et ravive les couleurs du monde.' },
        { name: 'Boussole des Souvenirs', cat: 'Outil magique', desc: 'Pointe non vers le nord, mais vers ce qui manque le plus au cœur.', sig: 'Permet de retrouver le chemin lors de l’épreuve suprême.' }
      ],
      facts: [
        { title: "Chaque fois qu'un habitant oublie un rêve, une couleur s'efface du village", cat: "Règle de l'univers", time: "Dès l'Acte I", details: "Donne une métaphore visuelle immédiatement lisible à l'enjeu du film." },
        { title: "Les nuages-trains ne s'arrêtent que pour ceux qui offrent un vrai souvenir en billet", cat: "Règle de l'univers", time: "Acte II", details: "Crée un moment d'émotion fort au passage du seuil." }
      ]
    }
  };

  // =========================================================================
  // EXEMPLES INTÉGRÉS 1-CLIC (POUR TESTER SANS FICHIER)
  // =========================================================================
  const SAMPLES = {
    fountain: {
      label: 'Scénario Polar (.fountain)',
      title: 'LA DERNIÈRE MARÉE',
      genre: 'thriller',
      content: `Title: LA DERNIÈRE MARÉE
Genre: thriller
Logline: Une inspectrice mise à pied découvre que le naufrage classé accidentel d'un chalutier cache un trafic couvert par son propre commissaire.

INT. BUREAU DE CLAIRE - NUIT

La pluie bat contre les vitres. CLAIRE DELMAS, 38 ans, silhouette mince, manteau sombre et cernes marqués, range ses dossiers dans un carton. Elle fixe une vieille photo du port.

SAMIR HADDAD entre sans frapper, une enveloppe kraft à la main.

SAMIR HADDAD
Tu n'as pas le droit d'être encore là, Claire. Le commissaire Salieri a demandé ton badge.

CLAIRE DELMAS
Regarde l'heure sur le rapport des garde-côtes, Samir. Le chalutier a émis un signal dix minutes après sa disparition officielle.

EXT. QUAI DU PORT MARITIME - AUBE

Brouillard épais sur les docks. Claire retrouve LE VIEUX MARIN AMOS près du phare. Amos porte une barbe blanche et un bonnet de laine.

AMOS
Si tu poses ces questions sur le quai, tu ne passeras pas l'hiver, petite. Salieri tient tout le port.

CLAIRE DELMAS
Donne-moi juste le carnet de bord. Je ne te mêlerai pas à la suite.

Amos hésite puis glisse un carnet huilé dans sa poche.

INT. BAR LE TERMINUS - SOIR

Lumière ambrée, jazz discret. Claire confronte ÉVA LINDT, avocate élégante au sourire ambigu, lunettes fines.

ÉVA LINDT
Tu crois vraiment que ton mentor ne savait rien ? Demande-toi qui a signé l'ordonnance de classement.

CLAIRE DELMAS
Tu mens pour protéger Salieri.

ÉVA LINDT
Je te préviens avant qu'il ne soit trop tard. La clé du conteneur 14 est dans les archives.

INT. SOUS-SOL DES ARCHIVES - NUIT

Claire progresse à la lampe torche entre les rayonnages. Elle découvre le dossier scellé et comprend la vérité : le naufrage était un sabotage destiné à faire disparaître un témoin. Soudain, la grille se referme. LE COMMISSAIRE VICTOR SALIERI, massif, cicatrice à la joue, apparaît dans le contre-jour avec une arme.

VICTOR SALIERI
Tu aurais dû rendre ton badge et partir, Claire.

CLAIRE DELMAS
Le carnet de bord est déjà chez le procureur, Victor. Tu as perdu.

EXT. FALAISE ET PHARE - MATIN

Sirènes au loin. Le brouillard se lève sur la mer calme. Salieri est emmené menotté. Claire regarde l'horizon avec Samir, apaisée mais marquée à jamais.`
    },
    wiki_paste: {
      label: 'Fiche Film / Roman (façon Dune 2)',
      title: 'LE PHARE DES ÉTOILES',
      genre: 'sf',
      content: `TITRE : LE PHARE DES ÉTOILES
GENRE : Science-Fiction

RÉSUMÉ :
Sur la planète glacée d'Oria, la mécanicienne Lyra Solis répare les balises solaires dans une colonie minière isolée. Un soir de tempête, une capsule de détresse s'écrase hors du périmètre et libère un message codé révélant que la Compagnie Orbitale s'apprête à abandonner la colonie pour masquer un épuisement du noyau énergétique.

D'abord terrifiée par les représailles de la milice, Lyra refuse de s'en mêler afin de protéger son jeune frère Nino. Mais son vieux mentor, l'ingénieur aveugle Aris Thorne, lui révèle l'existence de la Clé Quantique cachée dans l'ancien observatoire et l'entraîne à traverser les plaines de glace.

Avec l'aide du pilote contrebandier Mateo Cruz, Lyra franchit la frontière des glaciers interdits. Traqués par les drones du Directeur Cassian Vane et trahis un temps par la diplomate ambiguë Daria Kestrel, ils atteignent le Réacteur Souterrain. Lors de l'assaut de la milice, Aris se sacrifie pour permettre à Lyra de découvrir la vérité : le noyau n'est pas mort, il est détourné vers la flotte privée de Vane.

Armée de la preuve et ralliée par Daria qui change de camp, Lyra lance l'assaut sur la Tour Orbitale pendant une tempête magnétique. Dans un affrontement final sur la passerelle, elle neutralise Cassian Vane et diffuse la vérité à toute la flotte civile. L'aube se lève sur Oria libre, alors que la colonie allume son premier phare indépendant vers les étoiles.

DISTRIBUTION / PERSONNAGES :
- Lyra Solis (Héros) : Jeune mécanicienne de 24 ans, mince, cheveux bruns en queue de cheval, combinaison de vol usée et écharpe ambre. Courageuse mais rongée par la culpabilité de la mort de ses parents.
- Directeur Cassian Vane (Ombre) : Administrateur glacial en manteau noir, cheveux argentés, regard implacable. Prêt à sacrifier dix mille colons pour son monopole.
- Dr. Aris Thorne (Mentor) : Vieil ingénieur à barbe blanche et lunettes rondes, ancien concepteur du réacteur, hanté par son silence passé.
- Mateo Cruz (Allié) : Pilote chaleureux en blouson de cuir, humour sec, fidèle jusqu'au bout.
- Daria Kestrel (Métamorphe) : Diplomate élégante au carré sombre, longtemps loyale à la Compagnie avant de choisir sa conscience.`
    },
    dsl: {
      label: 'Syntaxe Express (DSL rapide)',
      title: 'LES OMBRES DE VALOMBRE',
      genre: 'fantasy',
      content: `TITRE: LES OMBRES DE VALOMBRE
GENRE: fantasy
LOGLINE: Une jeune forgeronne doit porter une lame runique brisée jusqu'à la Citadelle de Cendre avant que le Régent usurpateur n'éteigne le dernier feu du royaume.
THEME: La vraie force ne vient pas du sang royal mais du serment tenu envers les plus faibles.

PERSO: Elowen | Héros | Jeune forgeronne aux cheveux roux tressés, tablier de cuir, cicatrice à la main
PERSO: Régent Malakor | Ombre | Seigneur imposant en armure noire, cape écarlate, regard froid
PERSO: Maître Aldous | Mentor | Vieux sage à longue barbe blanche, robe sombre, bâton gravé
PERSO: Bram | Allié | Pisteur agile, cheveux bouclés, arc en bandoulière et sourire franc
PERSO: Dame Isolde | Métamorphe | Conseillère de la cour en robe sombre, pendentif d'argent, loyauté trouble

LIEU: Forge de Haut-Val | INT. | Village paisible enneigé où travaille Elowen
LIEU: Forêt des Murmures | EXT. | Forêt brumeuse gardée par des esprits anciens
LIEU: Crypte des Rois | INT. | Sanctuaire souterrain où sommeille le secret du feu
LIEU: Citadelle de Cendre | EXT. | Forteresse volcanique du Régent Malakor

OBJET: Lame de l'Aube | Arme / Symbole | Elowen | Forge de Haut-Val | Épée brisée capable de rallumer le foyer sacré
OBJET: Sceau des Trois Clans | Symbole / Héritage | Maître Aldous | Crypte des Rois | Médaillon unifiant les peuples libres

FAIT: Chaque sortilège efface un souvenir précieux | Règle de l'univers | Empêche la magie d'être sans coût
FAIT: Malakor a autrefois trahi Maître Aldous | Secret / Révélation | Explique leur haine ancienne

ETAPE 1: Elowen forge des outils à Haut-Val en cachant les fragments de la Lame de l'Aube.
ETAPE 2: Un éclaireur blessé arrive : les troupes de Malakor ont éteint les tours de garde du Nord.
ETAPE 3: Elowen refuse d'abandonner son village et juge qu'une forgeronne ne peut vaincre un seigneur de guerre.
ETAPE 4: Maître Aldous révèle le secret de la lame et lui remet la carte de la Crypte des Rois.
ETAPE 5: Accompagnée de Bram, Elowen franchit la frontière de la Forêt des Murmures.
ETAPE 6: Embuscades des éclaireurs noirs, rencontre avec l'énigmatique Dame Isolde qui propose un passage secret.
ETAPE 7: Descente dans la Crypte des Rois alors que l'armée de Malakor encercle les montagnes.
ETAPE 8: Piège de Malakor dans la crypte : Aldous se sacrifie pour permettre à Elowen de reforger la lame.
ETAPE 9: La Lame de l'Aube s'embrase et révèle le Sceau des Trois Clans, ralliant les peuples libres.
ETAPE 10: Marche nocturne vers la Citadelle de Cendre alors que l'hiver gagne la capitale.
ETAPE 11: Duel final entre Elowen et Malakor sur les remparts ; Isolde coupe la retraite du tyran.
ETAPE 12: Le feu sacré se rallume sur la citadelle ; Elowen rend le trône au conseil des villages et retrouve la paix.`
    }
  };

  return {
    GENRES,
    HERO_STEPS,
    ARCHETYPES,
    SP_DEFAULT_STATE,
    ARCHETYPE_SP_PRESETS,
    ARCHETYPE_TEMPLATES,
    ARCHETYPE_COLORS,
    S3D_ENVS,
    S3D_LIGHTS,
    BEAT_TYPES,
    STOPWORDS,
    TITLE_PREFIXES,
    ITEM_PATTERNS,
    PROCEDURAL_BANKS,
    SAMPLES
  };
})();
