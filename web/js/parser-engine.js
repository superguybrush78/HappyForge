/* HappyForge — js/parser-engine.js
   Moteur déterministe 100 % SANS IA :
   - Parseur .fdx (Final Draft XML), .fountain / Scénario, Roman/Prose, Fiche Résumé+Casting et Syntaxe Express DSL
   - Extraction heuristique personnages, archétypes, lieux, objets, faits canoniques, dialogues et 12 étapes
   - Générateur déterministe de spStudioConfig, s3dPreset, prompts cinéma (imagePrompt / videoPrompt) & moodboard
   - Validateur strict du schéma HappyScenar (v145+) */

window.HF_ENGINE = (function () {
  'use strict';

  const D = window.HF_DATA;

  function cleanSpace(str) {
    return (str || '').replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').trim();
  }

  function stripDiacritics(str) {
    return (str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function titleCaseName(str) {
    return cleanSpace(str)
      .toLowerCase()
      .replace(/(^|[\s\-'])([a-zà-öø-ÿ])/g, (m, p1, p2) => p1 + p2.toUpperCase());
  }

  function truncate(str, max) {
    const s = cleanSpace(str);
    if (s.length <= max) return s;
    const cut = s.slice(0, max - 1);
    const lastSpace = cut.lastIndexOf(' ');
    return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\-]+$/, '') + '…';
  }

  function splitSentences(text) {
    return cleanSpace(text)
      .replace(/\n+/g, ' ')
      .split(/(?<=[.!?…])\s+(?=[A-ZÀ-ÖØ-Þ«"—])/)
      .map(s => s.trim())
      .filter(s => s.length > 8);
  }

  // =========================================================================
  // 1. DÉTECTION DU GENRE (SANS IA)
  // =========================================================================
  function detectGenre(text, forcedGenre) {
    if (forcedGenre && D.GENRES[forcedGenre]) return forcedGenre;
    const lower = (text || '').toLowerCase();
    let best = 'drama';
    let bestScore = -1;
    Object.keys(D.GENRES).forEach(gKey => {
      let score = 0;
      D.GENRES[gKey].keywords.forEach(kw => {
        const re = new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'gi');
        const matches = lower.match(re);
        if (matches) score += matches.length * (kw.length > 5 ? 2 : 1);
      });
      if (score > bestScore) {
        bestScore = score;
        best = gKey;
      }
    });
    return bestScore > 0 ? best : 'drama';
  }

  // =========================================================================
  // 2. DÉDUCTION SP-STUDIO (ALIGNÉE SUR HAPPYSCENAR 04-characters-spstudio.js)
  // =========================================================================
  function inferSpStudioConfig(char, genreKey, idx) {
    const arch = D.ARCHETYPES.includes(char.archetype) ? char.archetype : 'Allié';
    const base = Object.assign({}, D.SP_DEFAULT_STATE, D.ARCHETYPE_SP_PRESETS[arch] || D.ARCHETYPE_SP_PRESETS['Allié']);

    if (genreKey === 'sf') {
      base.bg = 'space'; base.bgColor = '#0ea5e9';
      if (base.outfit === 'hoodie' || base.outfit === 'jacket') base.outfit = 'scifi';
    } else if (genreKey === 'western') {
      base.bg = 'desert'; base.bgColor = '#d97706';
      if (base.outfit === 'hoodie' || base.outfit === 'jacket') base.outfit = 'western';
    } else if (genreKey === 'fantasy') {
      base.bg = 'castle'; base.bgColor = '#475569';
      if (base.outfit === 'hoodie') base.outfit = 'cape';
    } else if (genreKey === 'thriller') {
      base.bg = 'noir_street'; base.bgColor = '#334155';
      if (base.outfit === 'hoodie') base.outfit = 'trench';
    } else if (genreKey === 'horror') {
      base.bg = 'noir_street'; base.bgColor = '#1e293b';
    } else if (genreKey === 'romcom') {
      base.bg = 'sunset'; base.bgColor = '#d97706';
    }

    const t = `${char.name || ''} ${char.appearance || ''} ${char.psychProfile || ''}`.toLowerCase();
    const isFem = /\b(femme|fille|jeune femme|elle|héroïne|reine|princesse|dame|lady|avocate|mécanicienne|inspectrice|forgeronne|claire|chloé|camille|sophie|lyra|chani|elena|éléna|éva|eva|sarah|nadia|daria|isolde|elowen|rosa|manon|lina|jessica|irulan|alice|lucie|marie|anna|lea|léa)\b/i.test(t);

    if (isFem && !/barbe|moustache/.test(t)) {
      base.facial = 'none';
      const femHairs = ['long', 'wavy', 'bob', 'ponytail', 'bun'];
      base.hair = femHairs[idx % femHairs.length];
    }

    if (/enfant|gamin|ado|jeune garçon/.test(t)) base.body = 'kid';
    else if (/vieux|vieil|âgé|ancien|sage|grand-père|grand-mère/.test(t)) base.body = 'elder';
    else if (/athlétique|muscl|guerrier/.test(t)) base.body = 'athletic';
    else if (/élancé|menu|mince|fine/.test(t)) base.body = 'slim';
    else if (/robuste|imposant|colosse|massif/.test(t)) base.body = 'broad';

    if (/queue de cheval/.test(t)) base.hair = 'ponytail';
    else if (/tresse|dread/.test(t)) base.hair = 'dreads';
    else if (/ondul/.test(t)) base.hair = 'wavy';
    else if (/cheveux longs|longs/.test(t)) base.hair = 'long';
    else if (/bouclé|afro/.test(t)) base.hair = 'curly';
    else if (/carré/.test(t)) base.hair = 'bob';
    else if (/chignon/.test(t)) base.hair = 'bun';
    else if (/rasé|chauve/.test(t)) base.hair = 'none';
    else if (/mèche/.test(t)) base.hair = 'fringe';

    if (/blond/.test(t)) base.hairColor = '#d9a441';
    else if (/roux|rousse|cuivré/.test(t)) base.hairColor = '#c2410c';
    else if (/argent|blanc|gris/.test(t) && /cheveux|barbe|sage|vieux|vieil/.test(t)) base.hairColor = '#e2e8f0';
    else if (/noir/.test(t) && /cheveux|carré/.test(t)) base.hairColor = '#14161a';
    else if (/châtain|brun/.test(t)) base.hairColor = '#5c3a21';

    if (/monocle/.test(t)) base.glasses = 'monocle';
    else if (/lunettes de soleil/.test(t)) base.glasses = 'sunglasses';
    else if (/lunettes/.test(t)) base.glasses = 'round';
    else if (/visière/.test(t)) base.glasses = 'visor';
    else if (/masque/.test(t)) base.glasses = genreKey === 'sf' ? 'cybermask' : 'heromask';

    if (/barbe de trois|barbe 3j/.test(t)) base.facial = 'stubble';
    else if (/longue barbe|barbe blanche/.test(t)) base.facial = 'longbeard';
    else if (/bouc/.test(t)) base.facial = 'goatee';
    else if (/barbe/.test(t)) base.facial = 'fullbeard';
    else if (/moustache/.test(t)) base.facial = 'mustache';
    else if (/cicatrice/.test(t)) base.facial = 'scar';
    else if (/rousseur/.test(t)) base.facial = 'freckles';

    if (/fedora|détective/.test(t)) { base.hat = 'fedora'; base.hatColor = '#1e293b'; }
    else if (/cowboy|chapeau/.test(t)) { base.hat = 'cowboy'; base.hatColor = '#78350f'; }
    else if (/sorcier|mage/.test(t)) { base.hat = 'wizard'; base.hatColor = '#334155'; }
    else if (/bonnet/.test(t)) base.hat = 'beanie';
    else if (/casquette/.test(t)) base.hat = 'cap';
    else if (/couronne|roi|reine|empereur/.test(t)) base.hat = 'crown';
    else if (/casque/.test(t)) base.hat = genreKey === 'fantasy' ? 'knight' : 'helmet';

    if (/armure|chevalier/.test(t)) base.outfit = 'armor';
    else if (/blouse|scientifique|médecin|docteur/.test(t)) base.outfit = 'labcoat';
    else if (/uniforme|pilote|soldat|capitaine|commissaire/.test(t)) base.outfit = 'uniform';
    else if (/mage|sorcier/.test(t)) base.outfit = 'mage';
    else if (/blouson|cuir|veste/.test(t)) { base.outfit = 'jacket'; base.outfitColor = '#78350f'; }
    else if (/trench|manteau/.test(t)) { base.outfit = 'trench'; base.outfitColor = '#1e293b'; }
    else if (/costume|smoking|avocat/.test(t)) { base.outfit = 'suit'; base.outfitColor = '#1e293b'; }
    else if (/combinaison|distille|futuriste/.test(t)) { base.outfit = 'scifi'; base.outfitColor = '#0f172a'; }
    else if (/cape/.test(t)) { base.outfit = 'cape'; base.outfitColor = '#7f1d1d'; }
    else if (/robe/.test(t)) base.outfit = 'dress';

    if (/écharpe|foulard/.test(t)) base.neck = 'scarf';
    else if (/cravate/.test(t)) base.neck = 'tie';
    else if (/collier|pendentif|médaillon/.test(t)) base.neck = 'pendant';

    if (/carnet|livre|journal/.test(t)) base.prop = 'book';
    else if (/épée|sabre|lame|dague|krys/.test(t)) base.prop = 'sword';
    else if (/bouclier/.test(t)) base.prop = 'shield';
    else if (/blaster|pistolet|revolver|arme/.test(t)) base.prop = 'blaster';
    else if (/lampe|torche/.test(t)) base.prop = 'flashlight';
    else if (/clé|clef/.test(t)) base.prop = 'key';
    else if (/carte|parchemin/.test(t)) base.prop = 'scroll';
    else if (/potion|fiole/.test(t)) base.prop = 'potion';

    if (/désert|dune|arrakis|sable/.test(t)) { base.bg = 'desert'; base.bgColor = '#b45309'; }
    return base;
  }

  // =========================================================================
  // 3. DÉDUCTION 3D ENV / LIGHT / BEAT TYPE / PROMPTS CINÉMA (SANS IA)
  // =========================================================================
  function inferS3dPreset(text, genreKey) {
    const lower = (text || '').toLowerCase();
    const g = D.GENRES[genreKey] || D.GENRES.drama;
    let env = g.defaultEnv;
    for (const candidate of D.S3D_ENVS) {
      if (candidate.keywords.some(kw => lower.includes(kw))) {
        env = candidate.id;
        break;
      }
    }
    let light = g.defaultLight;
    if (/nuit|minuit|obscur|ombre|noir/.test(lower)) light = (genreKey === 'horror' ? 'moon' : 'noir');
    else if (/aube|crépuscule|coucher|doré|soleil/.test(lower)) light = 'golden';
    else if (/matin|jour|midi/.test(lower)) light = 'day';
    else if (/néon|station|orbite|holo|vaisseau/.test(lower)) light = 'cyber';
    else if (/monochrome|1942|soleil noir/.test(lower)) light = 'bw1942';

    const focal = /ext\.|désert|plaine|mer|falaise|forêt|citadelle|canyon/.test(lower) ? 24
      : /bureau|chambre|salle|bar|café|cave/.test(lower) ? 35 : 50;

    return { env, light, prop: 'none', focal };
  }

  function inferBeatType(text, stepId) {
    const lower = (text || '').toLowerCase();
    let best = (D.HERO_STEPS.find(s => s.id === stepId) || {}).beat || 'progression';
    let bestScore = 0;
    D.BEAT_TYPES.forEach(bt => {
      let sc = 0;
      bt.keywords.forEach(kw => {
        if (lower.includes(kw)) sc += 2;
      });
      if (bt.id === 'confrontation' && (text.match(/!/g) || []).length >= 2) sc += 1;
      if (sc > bestScore) {
        bestScore = sc;
        best = bt.id;
      }
    });
    return best;
  }

  function inferArchetype(name, contextText, rankIdx) {
    const t = `${name} ${contextText}`.toLowerCase();
    if (rankIdx === 0) return 'Héros';
    if (/\b(ombre|antagoniste|tyran|baron|usurpateur|meurtrier|tueur|assassin|dictateur|régent|seigneur noir|directeur|ennemi|rival|psychopathe|monstre|entité|villain)\b/i.test(t)) return 'Ombre';
    if (/\b(mentor|maître|maitre|sage|vieux|vieil|ancien|professeur|enseigne|entraîne|guide|docteur|père|grand-père|grand-mère|shérif)\b/i.test(t)) return 'Mentor';
    if (/\b(métamorphe|ambigu|ambiguë|trahi|double jeu|espion|diplomate|conseillère|avocate|manipul|ex-compagne|rivale)\b/i.test(t)) return 'Métamorphe';
    if (/\b(gardien|sentinelle|capitaine des remparts|procureur|chef sécurité|garde|bloque)\b/i.test(t)) return 'Gardien du Seuil';
    if (/\b(messager|éclaireur|courrier|informateur|facteur|témoin|opératrice|alerte)\b/i.test(t)) return 'Messager';
    if (/\b(fripon|malicieux|humour|blague|contrebandier|voleur|barde|lutin|sceptique)\b/i.test(t)) return 'Fripon';
    if (/\b(allié|alliée|ami|amie|compagnon|guerrière|pilote|pisteur|partenaire|fidèle)\b/i.test(t)) return 'Allié';

    const fallbackOrder = ['Héros', 'Ombre', 'Allié', 'Mentor', 'Métamorphe', 'Gardien du Seuil', 'Messager', 'Fripon'];
    return fallbackOrder[rankIdx % fallbackOrder.length];
  }

  function buildCharPrompts(char, genreKey) {
    const g = D.GENRES[genreKey] || D.GENRES.drama;
    const styleShort = g.aiStyle.split(',').slice(0, 3).join(',');
    const desc = char.appearance ? truncate(char.appearance, 150) : `${char.archetype} character`;
    return {
      imagePrompt: `Cinematic medium close-up portrait of ${char.name} (${char.archetype}), ${desc}, ${styleShort} --ar 16:9`,
      videoPrompt: `Slow cinematic push-in on ${char.name}, expressive eyes, subtle atmospheric lighting, ${g.label} cinema mood, 35mm lens`
    };
  }

  function buildLocPrompts(loc, genreKey) {
    const g = D.GENRES[genreKey] || D.GENRES.drama;
    const styleShort = g.aiStyle.split(',').slice(0, 3).join(',');
    return {
      imagePrompt: `Cinematic establishing shot (${loc.prefix}) of ${loc.name}, ${truncate(loc.atmosphere || loc.description, 120)}, ${styleShort} --ar 16:9`,
      videoPrompt: `Slow sweeping establishing camera movement across ${loc.name}, immersive ${loc.s3dPreset.light} lighting, atmospheric depth`
    };
  }

  function buildScenePrompts(scene, locName, charNames, genreKey) {
    const g = D.GENRES[genreKey] || D.GENRES.drama;
    const who = charNames.length ? charNames.slice(0, 3).join(' & ') : 'characters';
    const shotByBeat = {
      confrontation: 'Tense kinetic two-shot',
      revelation: 'Dramatic close-up reveal shot',
      bascule: 'Heroic low-angle turning point shot',
      rupture: 'High-contrast emotional wide shot',
      apaisement: 'Intimate shallow depth-of-field medium shot',
      progression: 'Dynamic tracking cinematic shot'
    };
    const shot = shotByBeat[scene.beatType] || 'Cinematic film still';
    return {
      imagePrompt: `${shot} featuring ${who} at ${locName || scene.heading}, ${truncate(scene.synopsis, 110)}, ${g.aiStyle.split(',').slice(0, 2).join(',')} --ar 16:9`,
      videoPrompt: `Smooth steadicam shot of ${who} in ${locName || scene.heading}, ${scene.beatType} dramatic tension, ${g.label} cinematography`
    };
  }

  // =========================================================================
  // 4. PARSEUR FINAL DRAFT XML (.fdx) -> FORMAT TEXTE SCÉNARIO
  // =========================================================================
  function parseFDXToScreenplayText(xmlText) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, 'application/xml');
    const paras = Array.from(doc.querySelectorAll('Content > Paragraph'));
    if (!paras.length) return xmlText;

    const lines = [];
    paras.forEach(p => {
      const type = (p.getAttribute('Type') || '').toLowerCase();
      const txt = Array.from(p.querySelectorAll('Text')).map(t => t.textContent).join('').trim();
      if (!txt) return;
      if (type === 'scene heading') lines.push('\n' + txt.toUpperCase() + '\n');
      else if (type === 'character') lines.push('\n' + txt.toUpperCase());
      else if (type === 'parenthetical') lines.push(txt);
      else if (type === 'dialogue') lines.push(txt);
      else lines.push('\n' + txt);
    });
    return lines.join('\n').trim();
  }

  // =========================================================================
  // 5. PARSEUR SYNTAXE EXPRESS (DSL)
  // =========================================================================
  function isExpressDSL(text) {
    const hits = (text.match(/^(TITRE|GENRE|PERSO|LIEU|OBJET|FAIT|ETAPE\s*\d+)\s*:/gim) || []).length;
    return hits >= 3;
  }

  function parseExpressDSL(text, options = {}) {
    const lines = text.replace(/\r\n/g, '\n').split('\n').map(l => l.trim()).filter(Boolean);
    let title = options.title || 'HISTOIRE SANS TITRE';
    let genre = options.genre || '';
    let logline = '';
    let theme = '';
    const charsRaw = [];
    const locsRaw = [];
    const itemsRaw = [];
    const factsRaw = [];
    const stepsRaw = {};

    lines.forEach(line => {
      const m = line.match(/^([A-ZÉÈÊÀ0-9\s]+?)\s*:\s*(.+)$/i);
      if (!m) return;
      const key = stripDiacritics(m[1]).toUpperCase().trim();
      const val = m[2].trim();

      if (key === 'TITRE' || key === 'TITLE') title = val.toUpperCase();
      else if (key === 'GENRE') {
        const gNorm = val.toLowerCase();
        genre = D.GENRES[gNorm] ? gNorm : detectGenre(val);
      } else if (key === 'LOGLINE' || key === 'PITCH') logline = val;
      else if (key === 'THEME') theme = val;
      else if (key === 'PERSO' || key === 'PERSONNAGE' || key === 'CHAR') {
        const parts = val.split('|').map(s => s.trim());
        charsRaw.push({
          name: parts[0] || 'Personnage',
          archetype: D.ARCHETYPES.includes(parts[1]) ? parts[1] : null,
          appearance: parts[2] || '',
          note: parts[3] || ''
        });
      } else if (key === 'LIEU' || key === 'LOC') {
        const parts = val.split('|').map(s => s.trim());
        locsRaw.push({
          name: parts[0] || 'Lieu Principal',
          prefix: /^(INT\.|EXT\.|INT\.\/EXT\.)$/i.test(parts[1] || '') ? parts[1].toUpperCase() : 'INT.',
          description: parts[2] || parts[1] || ''
        });
      } else if (key === 'OBJET' || key === 'ITEM') {
        const parts = val.split('|').map(s => s.trim());
        itemsRaw.push({
          name: parts[0] || 'Objet Clé',
          category: parts[1] || 'Artefact / Symbole',
          ownerName: parts[2] || '',
          locName: parts[3] || '',
          significance: parts[4] || ''
        });
      } else if (key === 'FAIT' || key === 'FACT' || key === 'CANON') {
        const parts = val.split('|').map(s => s.trim());
        factsRaw.push({
          title: parts[0] || 'Fait établi',
          category: parts[1] || "Règle de l'univers",
          details: parts[2] || ''
        });
      } else {
        const sm = key.match(/^ETAPE\s*(\d+)$/);
        if (sm) {
          const sid = parseInt(sm[1], 10);
          if (sid >= 1 && sid <= 12) stepsRaw[sid] = val;
        }
      }
    });

    const detectedGenre = detectGenre(text, genre || options.genre);
    const gProfile = D.GENRES[detectedGenre];

    const characters = (charsRaw.length ? charsRaw : [{ name: 'Protagoniste', archetype: 'Héros', appearance: '' }]).map((c, idx) => {
      const arch = c.archetype || inferArchetype(c.name, `${c.appearance} ${c.note}`, idx);
      const tpl = D.ARCHETYPE_TEMPLATES[arch] || D.ARCHETYPE_TEMPLATES['Allié'];
      const obj = {
        id: 201 + idx,
        name: c.name,
        archetype: arch,
        avatarSource: 'custom_sp',
        appearance: c.appearance || `${c.name}, figure marquante de l'univers (${arch}).`,
        wound: tpl.wound,
        lie: tpl.lie,
        want: c.note || tpl.want,
        need: tpl.need,
        fear: tpl.fear,
        defenseMechanism: tpl.defenseMechanism,
        moralCode: tpl.moralCode,
        secret: tpl.secret,
        attachmentStyle: tpl.attachmentStyle,
        psychProfile: tpl.psychProfile,
        arcStart: tpl.arcStart,
        arcEnd: tpl.arcEnd,
        q_arch_1: `Rôle d'archétype ${arch} ancré dans les codes ${gProfile.label}.`,
        q_arch_2: `Son évolution croise directement le dilemme central de ${title}.`,
        imagePrompt: '',
        videoPrompt: '',
        spStudioConfig: null,
        image: ''
      };
      obj.spStudioConfig = inferSpStudioConfig(obj, detectedGenre, idx);
      const pr = buildCharPrompts(obj, detectedGenre);
      obj.imagePrompt = pr.imagePrompt;
      obj.videoPrompt = pr.videoPrompt;
      return obj;
    });

    const locations = (locsRaw.length ? locsRaw : [{ name: 'Lieu Principal', prefix: 'EXT.', description: 'Décor central du récit.' }]).map((l, idx) => {
      const s3d = inferS3dPreset(`${l.name} ${l.description}`, detectedGenre);
      const loc = {
        id: 301 + idx,
        name: l.name,
        prefix: l.prefix || 'INT.',
        narrativeRole: idx === 0 ? 'Monde Ordinaire' : idx === locsRaw.length - 1 ? 'Climax & Résolution' : 'Décor Majeur',
        description: l.description || `Décor clé de l'histoire : ${l.name}.`,
        atmosphere: `Ambiance ${gProfile.label.toLowerCase()} dominée par un éclairage ${s3d.light}.`,
        soundAmbience: 'Sons immersifs cohérents avec le décor et la tension dramatique.',
        props: 'Accessoires emblématiques liés aux scènes qui s’y déroulent.',
        image: '',
        imagePrompt: '',
        videoPrompt: '',
        s3dPreset: s3d
      };
      const pr = buildLocPrompts(loc, detectedGenre);
      loc.imagePrompt = pr.imagePrompt;
      loc.videoPrompt = pr.videoPrompt;
      return loc;
    });

    const items = itemsRaw.map((it, idx) => {
      const owner = characters.find(c => c.name.toLowerCase().includes((it.ownerName || '').toLowerCase())) || characters[0];
      const loc = locations.find(l => l.name.toLowerCase().includes((it.locName || '').toLowerCase())) || locations[0];
      return {
        id: 401 + idx,
        name: it.name,
        category: it.category || 'Artefact / Symbole',
        status: 'Intact',
        ownerCharId: owner ? owner.id : 201,
        originLocId: loc ? loc.id : 301,
        significance: it.significance || `Objet central dans la progression dramatique de ${title}.`,
        description: it.significance || `${it.name}, élément clé du récit.`,
        image: '',
        imagePrompt: `Macro cinema shot of ${it.name}, dramatic lighting, ${gProfile.aiStyle.split(',')[0]} --ar 16:9`,
        videoPrompt: `Slow close-up pan across ${it.name} catching key light`
      };
    });

    const canonFacts = factsRaw.map((f, idx) => ({
      id: 501 + idx,
      title: f.title,
      category: f.category || "Règle de l'univers",
      certainty: 'Canon établi',
      timeframe: idx === 0 ? "Dès l'Acte I" : 'Au fil du récit',
      details: f.details || f.title,
      image: '',
      imagePrompt: '',
      videoPrompt: ''
    }));

    const stepAnswers = {};
    const scenes = { '0': [] };
    let sceneId = 601;

    D.HERO_STEPS.forEach((step, idx) => {
      const txt = stepsRaw[step.id] || `Développement de l'étape "${step.title}" autour de ${characters[0].name}.`;
      stepAnswers[String(step.id)] = {
        '0': txt,
        '1': `Enjeu de l'étape : ${step.short} — tension ${Math.min(100, 20 + idx * 7)}%.`
      };
      const loc = findBestLocationForText(txt, locations, idx);
      const presentChars = findCharactersInText(txt, characters);
      const beatType = inferBeatType(txt, step.id);
      const heading = `${loc.prefix} ${loc.name.toUpperCase()} - ${idx % 3 === 0 ? 'JOUR' : idx % 3 === 1 ? 'CRÉPUSCULE' : 'NUIT'}`;
      const dialogue = buildSampleDialogue(presentChars, txt, step.id);
      const sc = {
        id: sceneId++,
        heading,
        synopsis: txt,
        dialogue,
        conflict: `Tension de ${step.short} : ${truncate(txt, 90)}`,
        beatType,
        locationId: loc.id,
        characterIds: presentChars.map(c => c.id),
        image: '',
        imagePrompt: '',
        videoPrompt: ''
      };
      const pr = buildScenePrompts(sc, loc.name, presentChars.map(c => c.name), detectedGenre);
      sc.imagePrompt = pr.imagePrompt;
      sc.videoPrompt = pr.videoPrompt;
      scenes[String(step.id)] = [sc];
    });

    return finalizeState({
      title,
      genre: detectedGenre,
      logline: logline || `${characters[0].name} affronte une crise décisive dans un récit ${gProfile.label.toLowerCase()}.`,
      theme: theme || `Les choix irréversibles qui façonnent ${characters[0].name}.`,
      aiStyle: gProfile.aiStyle,
      stepAnswers,
      freeDraft: Object.values(stepsRaw).slice(0, 4).join('\n\n') || `${title} — premier jet généré depuis la syntaxe express.`,
      characters,
      locations,
      items,
      canonFacts,
      scenes,
      moodboard: buildMoodboard(detectedGenre, locations)
    });
  }

  // =========================================================================
  // 6. PARSEUR UNIVERSEL TEXTE / SCÉNARIO / PROSE / FICHE (100 % SANS IA)
  // =========================================================================
  function parseTextToHappyScenar(rawInput, options = {}) {
    let text = (rawInput || '').trim();
    if (!text) return null;

    // 1) Support natif Final Draft XML (.fdx)
    if (text.startsWith('<?xml') || /<FinalDraft\b/i.test(text)) {
      text = parseFDXToScreenplayText(text);
    }

    // 2) Support Syntaxe Express DSL
    if (isExpressDSL(text)) {
      return parseExpressDSL(text, options);
    }

    // 3) Extraction d'en-têtes éventuels (Title:, Titre:, Genre:, Logline:, Theme:)
    let title = options.title || '';
    let explicitGenre = options.genre || '';
    let explicitLogline = '';
    let explicitTheme = '';

    const titleMatch = text.match(/^(?:TITRE|TITLE)\s*:\s*(.+)$/im);
    if (titleMatch && !title) title = titleMatch[1].trim();
    const genreMatch = text.match(/^GENRE\s*:\s*(.+)$/im);
    if (genreMatch && !explicitGenre) {
      const gv = genreMatch[1].trim().toLowerCase();
      explicitGenre = D.GENRES[gv] ? gv : detectGenre(gv);
    }
    const logMatch = text.match(/^(?:LOGLINE|PITCH|SYNOPS?IS COURT)\s*:\s*(.+)$/im);
    if (logMatch) explicitLogline = logMatch[1].trim();
    const themeMatch = text.match(/^TH[EÈ]ME\s*:\s*(.+)$/im);
    if (themeMatch) explicitTheme = themeMatch[1].trim();

    if (!title) {
      const h1 = text.match(/^#\s+(.+)$/m);
      if (h1) title = h1[1].trim();
      else {
        const firstLine = text.split('\n').map(l => l.trim()).find(l => l.length >= 3 && l.length <= 70 && !/^(INT\.|EXT\.)/i.test(l));
        title = firstLine ? firstLine.replace(/^#+\s*/, '') : 'NOUVEAU PROJET';
      }
    }
    title = title.replace(/[:\-]+$/, '').trim().toUpperCase();

    const genreKey = detectGenre(text, explicitGenre);
    const gProfile = D.GENRES[genreKey];

    // 4) Détection section explicite de distribution / personnages (mode Fiche / Wiki)
    const castSection = extractExplicitCastList(text);

    // 5) Détection mode Scénario (INT./EXT.) vs Prose / Résumé
    const isScreenplay = /(?:^|\n)\s*(?:INT\.|EXT\.|INT\.\/EXT\.|EXT\.\/INT\.)\s+/i.test(text);
    const rawScenes = isScreenplay
      ? parseScreenplayScenes(text)
      : parseProseIntoScenes(stripCastSection(text));

    // 6) Extraction des personnages (scénario cues + distribution explicite + noms propres)
    const characters = buildCharactersFromSource({
      text,
      rawScenes,
      castSection,
      genreKey,
      isScreenplay,
      title
    });

    // 7) Extraction des lieux (en-têtes INT/EXT + heuristiques locatives)
    const locations = buildLocationsFromSource({
      text,
      rawScenes,
      genreKey,
      isScreenplay
    });

    // 8) Extraction des objets clés
    const items = buildItemsFromSource(text, characters, locations, genreKey);

    // 9) Extraction des faits canoniques
    const canonFacts = buildCanonFactsFromSource(text, rawScenes, title);

    // 10) Répartition intelligente des scènes & synthèses sur les 12 étapes du Voyage du Héros
    const { stepAnswers, scenes } = mapScenesToTwelveSteps({
      rawScenes,
      characters,
      locations,
      genreKey,
      title
    });

    // 11) Logline & Thème déterministes si non fournis
    const hero = characters[0];
    const shadow = characters.find(c => c.archetype === 'Ombre') || characters[1] || hero;
    const firstSynopsis = (rawScenes[0] && rawScenes[0].synopsis) ? splitSentences(rawScenes[0].synopsis)[0] : '';
    const logline = explicitLogline || (
      firstSynopsis && firstSynopsis.length > 40
        ? truncate(firstSynopsis, 220)
        : `Dans un récit ${gProfile.label.toLowerCase()}, ${hero.name} doit affronter ${shadow !== hero ? shadow.name : 'une menace imminente'} et dépasser ses limites pour changer le destin de son monde.`
    );
    const theme = explicitTheme || `Le prix du choix face à l'adversité : ce que ${hero.name} accepte de transformer pour survivre et rester fidèle à sa vérité.`;

    // 12) FreeDraft (extrait propre d'ouverture)
    const cleanBody = stripCastSection(text).replace(/^(?:TITRE|TITLE|GENRE|LOGLINE|THEME|RÉSUMÉ|SYNOPSIS)\s*:.*$/gim, '').trim();
    const freeDraft = truncate(cleanBody, 1600);

    return finalizeState({
      title,
      genre: genreKey,
      logline,
      theme,
      aiStyle: gProfile.aiStyle,
      stepAnswers,
      freeDraft,
      characters,
      locations,
      items,
      canonFacts,
      scenes,
      moodboard: buildMoodboard(genreKey, locations)
    });
  }

  // --- Sous-fonctions du parseur universel ---

  function extractExplicitCastList(text) {
    const out = [];
    const secMatch = text.match(/(?:^|\n)\s*(?:#{1,3}\s*)?(?:DISTRIBUTION|PERSONNAGES|CASTING|CAST|PROTAGONISTES)[^\n]*\n([\s\S]+?)(?=\n#{1,3}\s|\n(?:SYNOPSIS|RÉSUMÉ|UNIVERS|LIEUX|NOTES)\b|$)/i);
    if (!secMatch) return out;
    const lines = secMatch[1].split('\n').map(l => l.trim()).filter(Boolean);
    lines.forEach(line => {
      const cleaned = line.replace(/^[-*•\d.)]+\s*/, '').trim();
      if (!cleaned || cleaned.length < 3) return;
      // Format: "Nom (Archétype) : description" ou "Acteur : Nom — description"
      let name = '';
      let arch = null;
      let desc = '';

      const m1 = cleaned.match(/^([^:–—(]{2,45})(?:\s*\(([^)]{2,30})\))?\s*[:–—-]\s*(.+)$/);
      if (m1) {
        name = m1[1].trim();
        const paren = (m1[2] || '').trim();
        desc = m1[3].trim();
        if (D.ARCHETYPES.includes(paren)) arch = paren;
        else if (paren) desc = `${paren}. ${desc}`;
      } else if (cleaned.length <= 42) {
        name = cleaned;
      }

      if (name && !/^(source|note|voir aussi|référence)/i.test(name)) {
        out.push({ name, archetype: arch, description: desc });
      }
    });
    return out;
  }

  function stripCastSection(text) {
    return text.replace(/(?:^|\n)\s*(?:#{1,3}\s*)?(?:DISTRIBUTION|PERSONNAGES|CASTING|CAST)[^\n]*\n[\s\S]*$/i, '').trim();
  }

  function parseScreenplayScenes(text) {
    const lines = text.replace(/\r\n/g, '\n').split('\n');
    const scenes = [];
    let cur = null;
    let curSpeaker = null;

    const headingRe = /^\s*(INT\.\/EXT\.|EXT\.\/INT\.|INT\.|EXT\.)\s+(.+)$/i;
    const cueRe = /^\s*([A-ZÀ-ÖØ-Þ][A-ZÀ-ÖØ-Þ0-9\s\-'\.]{1,34})(?:\s*\((?:V\.O\.|O\.S\.|CONT'D|HORS CHAMP|VOIX OFF)\))?\s*$/;

    lines.forEach(rawLine => {
      const line = rawLine.trim();
      if (!line) {
        curSpeaker = null;
        return;
      }
      if (/^(?:Title|Titre|Genre|Logline|Theme|Author|Auteur)\s*:/i.test(line)) return;

      const hm = line.match(headingRe);
      if (hm) {
        if (cur) scenes.push(cur);
        const prefix = hm[1].toUpperCase();
        const rest = hm[2].trim();
        const parts = rest.split(/\s+-\s+/);
        const locName = titleCaseName(parts[0] || rest);
        const timeOfDay = (parts[1] || 'JOUR').toUpperCase();
        cur = {
          heading: `${prefix} ${rest.toUpperCase()}`,
          prefix,
          locName,
          timeOfDay,
          actionLines: [],
          dialogueLines: [],
          speakers: new Set()
        };
        curSpeaker = null;
        return;
      }

      if (!cur) {
        cur = {
          heading: 'EXT. OUVERTURE - JOUR',
          prefix: 'EXT.',
          locName: 'Ouverture',
          timeOfDay: 'JOUR',
          actionLines: [],
          dialogueLines: [],
          speakers: new Set()
        };
      }

      const cm = line.match(cueRe);
      if (cm && !/^(CUT TO|FADE IN|FADE OUT|FIN|ACTE|CHAPITRE|SÉQUENCE|TRANSITION)/.test(cm[1].trim()) && line === line.toUpperCase() && line.split(/\s+/).length <= 4) {
        const spk = titleCaseName(cm[1].replace(/\([^)]*\)/g, '').trim());
        if (spk.length >= 2 && !D.STOPWORDS.has(spk.toLowerCase())) {
          curSpeaker = spk;
          cur.speakers.add(spk);
          cur.dialogueLines.push(cm[1].trim().toUpperCase());
          return;
        }
      }

      if (curSpeaker) {
        cur.dialogueLines.push(line);
      } else {
        cur.actionLines.push(line);
      }
    });

    if (cur) scenes.push(cur);

    return scenes.map(s => ({
      heading: s.heading,
      prefix: s.prefix,
      locName: s.locName,
      timeOfDay: s.timeOfDay,
      synopsis: cleanSpace(s.actionLines.join(' ')) || `Échange dramatique dans ${s.locName}.`,
      dialogue: s.dialogueLines.join('\n').trim(),
      speakers: Array.from(s.speakers)
    }));
  }

  function parseProseIntoScenes(text) {
    const cleaned = text
      .replace(/^(?:TITRE|TITLE|GENRE|LOGLINE|TH[EÈ]ME|RÉSUMÉ|SYNOPSIS)\s*:?.*$/gim, '')
      .trim();

    // Découpe par chapitres / titres markdown ou paragraphes
    const rawBlocks = cleaned
      .split(/\n{2,}/)
      .map(b => cleanSpace(b))
      .filter(b => b.length > 25);

    if (!rawBlocks.length) {
      return [{
        heading: 'EXT. SCÈNE PRINCIPALE - JOUR',
        prefix: 'EXT.',
        locName: 'Lieu Principal',
        timeOfDay: 'JOUR',
        synopsis: cleanSpace(text) || 'Début du récit.',
        dialogue: '',
        speakers: []
      }];
    }

    // Si très peu de paragraphes (ex. 1-4 longs paragraphes), découper en groupes de phrases pour obtenir ~3-12 scènes
    let chunks = rawBlocks;
    if (chunks.length < 6) {
      const sents = splitSentences(cleaned);
      if (sents.length >= 3) {
        const target = Math.min(12, Math.max(sents.length <= 6 ? sents.length : 6, Math.ceil(sents.length / 2)));
        const perChunk = Math.max(1, Math.ceil(sents.length / target));
        chunks = [];
        for (let i = 0; i < sents.length; i += perChunk) {
          chunks.push(sents.slice(i, i + perChunk).join(' '));
        }
      }
    } else if (chunks.length > 24) {
      // Regrouper en 12-16 scènes denses si texte très long
      const perChunk = Math.ceil(chunks.length / 14);
      const merged = [];
      for (let i = 0; i < chunks.length; i += perChunk) {
        merged.push(chunks.slice(i, i + perChunk).join(' '));
      }
      chunks = merged;
    }

    return chunks.map((chunk, idx) => {
      const { dialogue, speakers } = extractProseDialogues(chunk);
      const locInfo = detectLocationPhrase(chunk);
      const time = /nuit|minuit|sombre|lune|soir/i.test(chunk) ? 'NUIT'
        : /aube|matin|aurore/i.test(chunk) ? 'AUBE'
        : /crépuscule|coucher|soir/i.test(chunk) ? 'CRÉPUSCULE' : 'JOUR';
      const prefix = locInfo.prefix || (idx % 2 === 0 ? 'EXT.' : 'INT.');
      const locName = locInfo.name || `Décor de la Scène ${idx + 1}`;
      return {
        heading: `${prefix} ${locName.toUpperCase()} - ${time}`,
        prefix,
        locName,
        timeOfDay: time,
        synopsis: chunk,
        dialogue,
        speakers
      };
    });
  }

  function extractProseDialogues(text) {
    const quotes = [];
    const speakers = new Set();
    const reGuillemets = /«\s*([^»]{4,240})\s*»(?:\s*,?\s*(?:dit|répond|murmure|crie|demande|lance|chuchote|ajoute)\s+([A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ\-]+))?/g;
    let m;
    while ((m = reGuillemets.exec(text)) !== null) {
      const spk = m[2] ? m[2].trim() : '';
      if (spk && !D.STOPWORDS.has(spk.toLowerCase())) speakers.add(spk);
      quotes.push(`${(spk || 'PERSONNAGE').toUpperCase()}\n${m[1].trim()}`);
    }
    const lines = text.split('\n');
    lines.forEach(l => {
      const dm = l.match(/^\s*[—–-]\s*(.{5,220})$/);
      if (dm) quotes.push(`VOIX\n${dm[1].trim()}`);
    });
    return { dialogue: quotes.slice(0, 6).join('\n\n'), speakers: Array.from(speakers) };
  }

  function detectLocationPhrase(text) {
    const patterns = [
      /\b(?:dans|au cœur de|à l'intérieur de)\s+(?:le|la|l'|les)\s+([A-ZÀ-ÖØ-Þa-zà-öø-ÿ][a-zà-öø-ÿ\s'\-]{2,32})/i,
      /\b(?:sur|devant|vers|près de|au|aux)\s+(?:le|la|l'|les)?\s*([A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ\s'\-]{2,30})/,
      /\b(bureau|quai|port|phare|désert|forêt|château|citadelle|palais|vaisseau|station|laboratoire|sanctuaire|saloon|bar|café|gare|hôpital|manoir|cave|toit|plage|falaise|archives|salle du trône|village|canyon|arène|crypte|tour)\b(?:\s+(?:de|du|de la|des|d')\s*[A-ZÀ-ÖØ-Þa-zà-öø-ÿ\-]{2,20})?/i
    ];
    for (const re of patterns) {
      const m = text.match(re);
      if (m) {
        const raw = cleanSpace((m[1] || m[0]).replace(/[.,;:!?].*$/, ''));
        if (raw.length >= 3 && !D.STOPWORDS.has(raw.toLowerCase())) {
          const isInt = /bureau|salle|bar|café|laboratoire|sanctuaire|hôpital|manoir|cave|archives|palais|crypte|chambre|salon|station|vaisseau|forge|taverne|passerelle/i.test(raw);
          return { name: titleCaseName(raw), prefix: isInt ? 'INT.' : 'EXT.' };
        }
      }
    }
    return { name: '', prefix: '' };
  }

  function extractProperNouns(text) {
    const counts = new Map();
    const re = /\b((?:(?:Dr|Mr|Mme|Pr|Dame|Lady|Lord|Maître|Commissaire|Inspecteur|Capitaine|Directeur|Colonel|Baron|Duc|Roi|Reine|Prince|Princesse|Empereur|Régent|Seigneur|Shérif)\.?\s+)?[A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ'\-]{2,}(?:\s+[A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ'\-]{2,})?)\b/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      const candidate = cleanSpace(m[1]);
      const words = candidate.split(/\s+/);
      const lastWord = words[words.length - 1].toLowerCase();
      const firstWord = words[0].toLowerCase().replace(/\.$/, '');
      if (D.STOPWORDS.has(candidate.toLowerCase())) continue;
      if (words.length === 1 && D.STOPWORDS.has(firstWord)) continue;
      if (words.length === 1 && D.TITLE_PREFIXES.has(firstWord)) continue;
      if (D.STOPWORDS.has(lastWord)) continue;

      // Ne pas compter un mot uniquement présent en tout début de phrase s'il n'apparaît qu'une fois
      const prevChar = m.index > 0 ? text.slice(Math.max(0, m.index - 2), m.index) : '';
      const isSentenceStart = m.index === 0 || /[.!?\n]\s*$/.test(prevChar);
      const weight = isSentenceStart ? 0.5 : 1.5;
      counts.set(candidate, (counts.get(candidate) || 0) + weight);
    }

    // Fusionner les prénoms dans les noms complets (ex. "Paul" -> "Paul Atréides")
    const entries = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
    const merged = [];
    entries.forEach(([name, score]) => {
      if (score < 1.2) return;
      const existing = merged.find(e =>
        e.name.toLowerCase().includes(name.toLowerCase()) ||
        name.toLowerCase().includes(e.name.toLowerCase())
      );
      if (existing) {
        existing.score += score;
        if (name.length > existing.name.length) existing.name = name;
      } else {
        merged.push({ name, score });
      }
    });
    return merged.sort((a, b) => b.score - a.score);
  }

  function buildCharactersFromSource({ text, rawScenes, castSection, genreKey, isScreenplay, title }) {
    const candidates = new Map();
    const gProfile = D.GENRES[genreKey];

    // A) Distribution explicite (prioritaire)
    castSection.forEach((c, i) => {
      candidates.set(c.name.toLowerCase(), {
        name: c.name,
        archetype: c.archetype,
        description: c.description,
        score: 100 - i
      });
    });

    // B) Interlocuteurs de scénario
    rawScenes.forEach(sc => {
      (sc.speakers || []).forEach(spk => {
        const key = spk.toLowerCase();
        const matchKey = Array.from(candidates.keys()).find(k => k.includes(key) || key.includes(k));
        if (matchKey) {
          candidates.get(matchKey).score += 12;
          if (spk.length > candidates.get(matchKey).name.length) candidates.get(matchKey).name = spk;
        } else {
          candidates.set(key, { name: spk, archetype: null, description: '', score: 15 });
        }
      });
    });

    // C) Noms propres extraits du texte (filtrer les lieux évidents)
    const placeWords = /\b(planète|désert|forêt|cité|ville|station|tour|sietch|quai|port|phare|palais|citadelle|royaume|maison|nord|sud|est|ouest|crypte|archives|bar|saloon|ranch|canyon|plaine|mur|salle)\b/i;
    if (candidates.size < 6) {
      const nouns = extractProperNouns(stripCastSection(text));
      nouns.forEach(n => {
        if (placeWords.test(n.name)) return;
        if (title.toLowerCase().includes(n.name.toLowerCase()) && n.score < 4) return;
        const key = n.name.toLowerCase();
        const matchKey = Array.from(candidates.keys()).find(k => k.includes(key) || key.includes(k));
        if (matchKey) {
          candidates.get(matchKey).score += n.score;
        } else if (candidates.size < 8) {
          candidates.set(key, { name: n.name, archetype: null, description: '', score: n.score });
        }
      });
    }

    let list = Array.from(candidates.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);

    if (!list.length) {
      list = [
        { name: 'Protagoniste', archetype: 'Héros', description: '', score: 10 },
        { name: 'Antagoniste', archetype: 'Ombre', description: '', score: 8 }
      ];
    }

    const sentences = splitSentences(text);

    return list.map((item, idx) => {
      const firstToken = item.name.split(/\s+/)[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const mentionSents = sentences.filter(s => new RegExp(`\\b${firstToken}\\b`, 'i').test(s));
      const contextText = `${item.description} ${mentionSents.slice(0, 3).join(' ')}`;
      const arch = item.archetype || inferArchetype(item.name, contextText, idx);
      const tpl = D.ARCHETYPE_TEMPLATES[arch] || D.ARCHETYPE_TEMPLATES['Allié'];

      const appearance = item.description
        ? item.description
        : (mentionSents[0] ? `${item.name} — ${truncate(mentionSents[0], 180)}` : `Figure centrale (${arch}) de l'univers ${gProfile.label}.`);

      const char = {
        id: 201 + idx,
        name: item.name,
        archetype: arch,
        avatarSource: 'custom_sp',
        appearance,
        wound: tpl.wound,
        lie: tpl.lie,
        want: tpl.want,
        need: tpl.need,
        fear: tpl.fear,
        defenseMechanism: tpl.defenseMechanism,
        moralCode: tpl.moralCode,
        secret: tpl.secret,
        attachmentStyle: tpl.attachmentStyle,
        psychProfile: item.description ? `${tpl.psychProfile} Contexte extrait : ${truncate(item.description, 150)}` : tpl.psychProfile,
        arcStart: mentionSents[0] ? truncate(mentionSents[0], 140) : tpl.arcStart,
        arcEnd: mentionSents.length > 1 ? truncate(mentionSents[mentionSents.length - 1], 140) : tpl.arcEnd,
        q_arch_1: `Position narrative : ${arch} dans un récit ${gProfile.label}.`,
        q_arch_2: `Apparaît dans ${Math.max(1, mentionSents.length)} passage(s) clé(s) du texte source.`,
        imagePrompt: '',
        videoPrompt: '',
        spStudioConfig: null,
        image: ''
      };
      char.spStudioConfig = inferSpStudioConfig(char, genreKey, idx);
      const pr = buildCharPrompts(char, genreKey);
      char.imagePrompt = pr.imagePrompt;
      char.videoPrompt = pr.videoPrompt;
      return char;
    });
  }

  function buildLocationsFromSource({ text, rawScenes, genreKey }) {
    const locMap = new Map();
    const gProfile = D.GENRES[genreKey];

    rawScenes.forEach(sc => {
      const name = cleanSpace(sc.locName || '');
      if (!name || /^décor de la scène/i.test(name)) return;
      const key = stripDiacritics(name).toLowerCase();
      if (!locMap.has(key)) {
        locMap.set(key, {
          name,
          prefix: sc.prefix || 'EXT.',
          context: [sc.synopsis],
          count: 1
        });
      } else {
        const entry = locMap.get(key);
        entry.count += 1;
        entry.context.push(sc.synopsis);
      }
    });

    // Compléter depuis le texte si trop peu de lieux détectés
    if (locMap.size < 3) {
      const reLoc = /\b(bureau|quai|port|phare|désert|forêt|château|citadelle|palais|vaisseau|station|laboratoire|sanctuaire|saloon|bar|café|gare|hôpital|manoir|cave|toit|plage|falaise|archives|village|canyon|arène|crypte|tour|colonie|observatoire|réacteur)\b(?:\s+(?:de|du|de la|des|d')\s*[A-ZÀ-ÖØ-Þa-zà-öø-ÿ\-]{2,20})?/gi;
      let m;
      while ((m = reLoc.exec(text)) !== null && locMap.size < 6) {
        const name = titleCaseName(m[0]);
        const key = stripDiacritics(name).toLowerCase();
        if (!locMap.has(key)) {
          const isInt = /bureau|bar|café|laboratoire|sanctuaire|hôpital|manoir|cave|archives|palais|crypte|station|vaisseau|réacteur/i.test(name);
          locMap.set(key, { name, prefix: isInt ? 'INT.' : 'EXT.', context: [m[0]], count: 1 });
        }
      }
    }

    let list = Array.from(locMap.values()).sort((a, b) => b.count - a.count).slice(0, 6);
    if (!list.length) {
      list = [{ name: 'Lieu Principal', prefix: 'EXT.', context: [text.slice(0, 200)], count: 1 }];
    }

    return list.map((item, idx) => {
      const joined = item.context.join(' ');
      const s3d = inferS3dPreset(`${item.name} ${joined}`, genreKey);
      const envMeta = D.S3D_ENVS.find(e => e.id === s3d.env) || D.S3D_ENVS[0];
      const lightMeta = D.S3D_LIGHTS.find(l => l.id === s3d.light) || D.S3D_LIGHTS[0];
      const loc = {
        id: 301 + idx,
        name: item.name,
        prefix: item.prefix || 'EXT.',
        narrativeRole: idx === 0 ? 'Décor Principal' : idx === list.length - 1 ? 'Théâtre du Climax' : 'Lieu d’Étape',
        description: truncate(item.context[0] || `Décor clé de l'univers : ${item.name}.`, 210),
        atmosphere: `${envMeta.label} — éclairage ${lightMeta.label.toLowerCase()}, tonalité ${gProfile.label.toLowerCase()}.`,
        soundAmbience: inferSoundAmbience(s3d.env),
        props: inferDefaultProps(s3d.env),
        image: '',
        imagePrompt: '',
        videoPrompt: '',
        s3dPreset: s3d
      };
      const pr = buildLocPrompts(loc, genreKey);
      loc.imagePrompt = pr.imagePrompt;
      loc.videoPrompt = pr.videoPrompt;
      return loc;
    });
  }

  function inferSoundAmbience(env) {
    const map = {
      street: 'Rumeur urbaine nocturne, pluie sur le bitume, sirènes lointaines.',
      interior: 'Silence feutré, parquet, pendule ou souffle discret.',
      bar: 'Brouhaha tamisé, verres tintant, musique feutrée.',
      rooftop: 'Rafales de vent en altitude, grondement sourd de la ville en contrebas.',
      train: 'Annonces en écho, grincement des rails, souffle mécanique.',
      hospital: 'Bourdonnement de néons, bips discrets, pas dans le couloir.',
      forest: 'Vent dans les feuillages, craquement de branches, faune lointaine.',
      harbor: 'Clapotis contre les coques, corne de brume, cri des mouettes.',
      beach: 'Ressac régulier des vagues, vent marin dans les falaises.',
      desert: 'Vent sec chargé de sable, grondement sourd des dunes.',
      saloon: 'Portes battantes, bois sec, piano ou éperons.',
      cathedral: 'Écho monumental sous les voûtes, vent dans la pierre.',
      mars: 'Bourdonnement grave des recycleurs d’air, consoles électroniques.'
    };
    return map[env] || 'Ambiance sonore immersive accordée à la tension de la scène.';
  }

  function inferDefaultProps(env) {
    const map = {
      street: 'Lampadaires humides, flaques, panneaux néon.',
      interior: 'Table de travail, dossiers, lampe dirigée.',
      bar: 'Comptoir patiné, verres, banquettes.',
      rooftop: 'Garde-corps métallique, antennes, éclairage de secours.',
      train: 'Quai désert, horloge de gare, valises.',
      hospital: 'Consoles biométriques, dossiers, portes vitrées.',
      forest: 'Sentier brumeux, lanternes, bornes anciennes.',
      harbor: 'Conteneurs, cordages, projecteur de phare.',
      beach: 'Ponton de bois, rochers, ligne d’horizon.',
      desert: 'Crêtes rocheuses, balises ensablées, équipement de survie.',
      saloon: 'Comptoir en bois, chaises, affiches jaunies.',
      cathedral: 'Colonnes massives, braseros, autel de pierre.',
      mars: 'Écrans holographiques, sas blindés, combinaisons.'
    };
    return map[env] || 'Accessoires clés liés à l’action.';
  }

  function buildItemsFromSource(text, characters, locations, genreKey) {
    const found = new Map();
    const gProfile = D.GENRES[genreKey];
    const sents = splitSentences(text);

    D.ITEM_PATTERNS.forEach(pat => {
      const re = new RegExp(`(?:(?:le|la|un|une|son|sa|des)\\s+|l['’])(${pat.re.source}(?:\\s+[a-zà-öø-ÿ'\\-]{3,18}){0,2})`, 'gi');
      let m;
      while ((m = re.exec(text)) !== null && found.size < 6) {
        const raw = cleanSpace(m[1].replace(/[.,;:!?].*$/, '').split(/\s+(?:de|du|des|qui|que|pour|avec|dans|sur|et|mais|ou|est|sont|a|au|aux)\s+/i)[0]);
        if (raw.length < 3 || raw.length > 36) continue;
        const name = titleCaseName(raw);
        const key = stripDiacritics(name).toLowerCase();
        if (!found.has(key)) {
          const sent = sents.find(s => s.toLowerCase().includes(raw.toLowerCase())) || '';
          found.set(key, { name, category: pat.cat, sentence: sent });
        }
      }
    });

    const list = Array.from(found.values()).slice(0, 5);
    return list.map((it, idx) => {
      const owner = findCharactersInText(it.sentence, characters)[0] || characters[0];
      const loc = findBestLocationForText(it.sentence, locations, idx);
      return {
        id: 401 + idx,
        name: it.name,
        category: it.category,
        status: 'Intact',
        ownerCharId: owner ? owner.id : 201,
        originLocId: loc ? loc.id : 301,
        significance: it.sentence ? truncate(it.sentence, 170) : `Objet pivot dans la dynamique du récit.`,
        description: `${it.name} (${it.category}), élément matériel récurrent lié à ${owner ? owner.name : 'l’intrigue'}.`,
        image: '',
        imagePrompt: `Macro cinema still of ${it.name}, dramatic lighting, ${gProfile.aiStyle.split(',')[0]} --ar 16:9`,
        videoPrompt: `Slow macro pan across ${it.name} revealing weathered texture`
      };
    });
  }

  function buildCanonFactsFromSource(text, rawScenes, title) {
    const sents = splitSentences(stripCastSection(text));
    const scored = sents.map((s, idx) => {
      let score = 0;
      let category = "Fait de départ";
      if (/\b(règle|interdit|jamais|toujours|seul|impossible|loi|doit)\b/i.test(s)) { score += 4; category = "Règle de l'univers"; }
      if (/\b(secret|vérité|caché|complot|trahison|révèle|en réalité|sabotage|mensonge)\b/i.test(s)) { score += 5; category = "Secret / Révélation"; }
      if (/\b(ans?|siècle|autrefois|depuis|avant|guerre|chute|prophétie)\b/i.test(s)) { score += 3; category = "Chronologie"; }
      if (s.length >= 45 && s.length <= 210) score += 2;
      return { s, idx, score, category };
    }).filter(x => x.score >= 3).sort((a, b) => b.score - a.score);

    const picked = [];
    scored.forEach(item => {
      if (picked.length >= 6) return;
      if (picked.some(p => p.s === item.s)) return;
      picked.push(item);
    });

    if (picked.length < 2 && sents.length > 0) {
      picked.push({ s: sents[0], idx: 0, category: 'Fait de départ' });
      if (sents.length > 2) picked.push({ s: sents[Math.floor(sents.length / 2)], idx: 1, category: 'Chronologie' });
    }

    return picked.map((p, idx) => ({
      id: 501 + idx,
      title: truncate(p.s, 95),
      category: p.category,
      certainty: 'Canon établi',
      timeframe: p.idx < sents.length * 0.33 ? "Acte I" : p.idx < sents.length * 0.7 ? "Acte II" : "Acte III",
      details: p.s,
      image: '',
      imagePrompt: '',
      videoPrompt: ''
    }));
  }

  function findCharactersInText(text, characters) {
    if (!characters || !characters.length) return [];
    const lower = (text || '').toLowerCase();
    const matched = characters.filter(c => {
      const tokens = c.name.toLowerCase().split(/\s+/).filter(w => w.length >= 3 && !D.TITLE_PREFIXES.has(w.replace(/\.$/, '')));
      return tokens.some(tok => lower.includes(tok));
    });
    return matched.length ? matched.slice(0, 5) : [characters[0]];
  }

  function findBestLocationForText(text, locations, fallbackIdx) {
    if (!locations || !locations.length) return { id: 301, name: 'Lieu Principal', prefix: 'EXT.' };
    const lower = (text || '').toLowerCase();
    const found = locations.find(l => lower.includes(l.name.toLowerCase()) || l.name.toLowerCase().split(/\s+/).some(w => w.length > 4 && lower.includes(w)));
    return found || locations[fallbackIdx % locations.length];
  }

  function buildSampleDialogue(chars, synopsis, stepId) {
    const c1 = (chars[0] && chars[0].name) ? chars[0].name.toUpperCase() : 'HÉROS';
    const c2 = (chars[1] && chars[1].name) ? chars[1].name.toUpperCase() : '';
    const line1 = truncate(synopsis, 110);
    if (c2) {
      return `${c1}\n(tendu)\nOn n'a plus le choix maintenant.\n\n${c2}\nTu mesures vraiment ce qui va arriver si tu vas au bout ?`;
    }
    return `${c1} (V.O.)\n${line1}`;
  }

  function mapScenesToTwelveSteps({ rawScenes, characters, locations, genreKey, title }) {
    const stepAnswers = {};
    const scenes = { '0': [] };
    for (let i = 1; i <= 12; i++) scenes[String(i)] = [];

    const total = Math.max(1, rawScenes.length);
    let nextSceneId = 601;

    // Assigner chaque scène extraite à l'étape la plus pertinente (position + lexique)
    rawScenes.forEach((raw, idx) => {
      const posRatio = total === 1 ? 0.05 : idx / (total - 1);
      const textLower = `${raw.heading} ${raw.synopsis} ${raw.dialogue}`.toLowerCase();

      let bestStep = Math.min(12, Math.max(1, Math.round(posRatio * 11) + 1));
      let bestScore = -999;

      D.HERO_STEPS.forEach(st => {
        const distPenalty = Math.abs(st.ratio - posRatio) * 8;
        let kwBonus = 0;
        st.keywords.forEach(kw => {
          if (textLower.includes(kw)) kwBonus += 1.4;
        });
        const totalScore = kwBonus - distPenalty;
        if (totalScore > bestScore) {
          bestScore = totalScore;
          bestStep = st.id;
        }
      });

      const loc = findBestLocationForText(`${raw.locName} ${raw.synopsis}`, locations, idx);
      const present = findCharactersInText(`${raw.speakers.join(' ')} ${raw.synopsis} ${raw.dialogue}`, characters);
      const beatType = inferBeatType(`${raw.synopsis} ${raw.dialogue}`, bestStep);

      const sc = {
        id: nextSceneId++,
        heading: raw.heading || `${loc.prefix} ${loc.name.toUpperCase()} - JOUR`,
        synopsis: raw.synopsis,
        dialogue: raw.dialogue || buildSampleDialogue(present, raw.synopsis, bestStep),
        conflict: `Enjeu dramatique (${D.HERO_STEPS[bestStep - 1].short}) : ${truncate(raw.synopsis, 100)}`,
        beatType,
        locationId: loc.id,
        characterIds: present.map(c => c.id),
        image: '',
        imagePrompt: '',
        videoPrompt: ''
      };
      const pr = buildScenePrompts(sc, loc.name, present.map(c => c.name), genreKey);
      sc.imagePrompt = pr.imagePrompt;
      sc.videoPrompt = pr.videoPrompt;

      scenes[String(bestStep)].push(sc);
    });

    // Remplir les 12 stepAnswers (et générer une scène repère pour les étapes vides si nécessaire)
    const gProfile = D.GENRES[genreKey];
    D.HERO_STEPS.forEach((step, idx) => {
      const bucket = scenes[String(step.id)];
      if (bucket.length > 0) {
        stepAnswers[String(step.id)] = {
          '0': truncate(bucket.map(s => s.synopsis).join(' '), 280),
          '1': `Point de tension : ${bucket[0].conflict}`
        };
      } else {
        const hero = characters[0];
        const loc = locations[idx % locations.length];
        const fallbackText = `${step.title} — ${hero.name} traverse ce jalon dans ${loc.name} (${gProfile.label}).`;
        stepAnswers[String(step.id)] = {
          '0': fallbackText,
          '1': `Étape à affiner dans HappyScenar selon votre rythme narratif.`
        };
      }
    });

    return { stepAnswers, scenes };
  }

  function buildMoodboard(genreKey, locations) {
    const g = D.GENRES[genreKey] || D.GENRES.drama;
    return g.palette.map((p, idx) => ({
      id: 701 + idx,
      title: locations[idx] ? `${p.title} (${truncate(locations[idx].name, 24)})` : p.title,
      note: p.note,
      color: p.color
    }));
  }

  function finalizeState(partial) {
    const characters = partial.characters || [];
    const locations = partial.locations || [];
    const items = partial.items || [];
    const canonFacts = partial.canonFacts || [];
    const freeDraft = partial.freeDraft || '';

    const extracts = [];
    let exId = 801;
    characters.slice(0, 2).forEach(c => extracts.push({ id: exId++, type: 'char', label: c.name, targetId: c.id }));
    if (locations[0]) extracts.push({ id: exId++, type: 'loc', label: locations[0].name, targetId: locations[0].id });
    if (items[0]) extracts.push({ id: exId++, type: 'item', label: items[0].name, targetId: items[0].id });

    return {
      title: partial.title || 'NOUVEAU PROJET',
      genre: D.GENRES[partial.genre] ? partial.genre : 'drama',
      logline: partial.logline || '',
      theme: partial.theme || '',
      aiStyle: partial.aiStyle || D.GENRES.drama.aiStyle,
      currentStepId: 1,
      selectedCharId: characters[0] ? characters[0].id : 201,
      selectedLocId: locations[0] ? locations[0].id : 301,
      selectedItemId: items[0] ? items[0].id : 401,
      selectedFactId: canonFacts[0] ? canonFacts[0].id : 501,
      stepAnswers: partial.stepAnswers || {},
      freeDraft,
      freeDraftExtracts: extracts,
      characters,
      locations,
      items,
      canonFacts,
      scenes: partial.scenes || { '0': [] },
      moodboard: partial.moodboard || buildMoodboard(partial.genre || 'drama', locations)
    };
  }

  // =========================================================================
  // 7. VALIDATEUR STRICT HAPPYSCENAR
  // =========================================================================
  function validateHappyScenarState(state) {
    const checks = [];
    if (!state || typeof state !== 'object') {
      return { score: 0, valid: false, checks: [{ status: 'err', label: 'Aucun projet généré' }], stats: { steps: 0, chars: 0, locs: 0, items: 0, facts: 0, scenes: 0 } };
    }

    const stepsFilled = Object.keys(state.stepAnswers || {}).filter(k => state.stepAnswers[k] && state.stepAnswers[k]['0']).length;
    const chars = Array.isArray(state.characters) ? state.characters : [];
    const locs = Array.isArray(state.locations) ? state.locations : [];
    const items = Array.isArray(state.items) ? state.items : [];
    const facts = Array.isArray(state.canonFacts) ? state.canonFacts : [];
    const allScenes = Object.values(state.scenes || {}).flat();

    const charIds = new Set(chars.map(c => c.id));
    const locIds = new Set(locs.map(l => l.id));

    let brokenRefs = 0;
    allScenes.forEach(sc => {
      if (sc.locationId && !locIds.has(sc.locationId)) brokenRefs++;
      (sc.characterIds || []).forEach(cid => { if (!charIds.has(cid)) brokenRefs++; });
    });
    items.forEach(it => {
      if (it.ownerCharId && !charIds.has(it.ownerCharId)) brokenRefs++;
      if (it.originLocId && !locIds.has(it.originLocId)) brokenRefs++;
    });

    const hasSpAll = chars.length > 0 && chars.every(c => c.spStudioConfig && c.spStudioConfig.outfit);
    const has3dAll = locs.length > 0 && locs.every(l => l.s3dPreset && l.s3dPreset.env);

    checks.push({ status: state.title && state.logline ? 'ok' : 'warn', label: state.title && state.logline ? 'Titre, genre et logline présents' : 'Titre ou logline à compléter' });
    checks.push({ status: stepsFilled === 12 ? 'ok' : 'warn', label: `Voyage du Héros : ${stepsFilled} / 12 étapes renseignées` });
    checks.push({ status: chars.length >= 2 ? 'ok' : 'warn', label: `${chars.length} personnage(s) + avatars SP-Studio ${hasSpAll ? 'prêts' : 'incomplets'}` });
    checks.push({ status: locs.length >= 1 && has3dAll ? 'ok' : 'warn', label: `${locs.length} lieu(x) mappés aux décors 3D HappyScenar` });
    checks.push({ status: allScenes.length >= 4 ? 'ok' : 'warn', label: `${allScenes.length} scène(s) structurées avec dialogues & prompts` });
    checks.push({ status: brokenRefs === 0 ? 'ok' : 'err', label: brokenRefs === 0 ? 'Intégrité des IDs (personnages/lieux/objets) : 100 %' : `${brokenRefs} référence(s) d'ID à corriger` });

    let score = 0;
    if (state.title) score += 10;
    if (state.logline) score += 10;
    score += Math.round((stepsFilled / 12) * 20);
    score += Math.min(20, chars.length * 5);
    score += Math.min(15, locs.length * 4);
    score += Math.min(15, allScenes.length * 2);
    if (brokenRefs === 0) score += 10;

    return {
      score: Math.min(100, score),
      valid: chars.length > 0 && allScenes.length > 0 && brokenRefs === 0,
      checks,
      stats: {
        steps: stepsFilled,
        chars: chars.length,
        locs: locs.length,
        items: items.length,
        facts: facts.length,
        scenes: allScenes.length
      }
    };
  }

  return {
    detectGenre,
    inferSpStudioConfig,
    inferS3dPreset,
    inferBeatType,
    inferArchetype,
    buildCharPrompts,
    buildLocPrompts,
    buildScenePrompts,
    buildMoodboard,
    parseTextToHappyScenar,
    parseExpressDSL,
    finalizeState,
    validateHappyScenarState,
    truncate
  };
})();
