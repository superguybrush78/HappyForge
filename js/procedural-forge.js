/* HappyForge — js/procedural-forge.js
   Forge Procédurale V2 — Architecte Dramatique Combinatoire (100 % SANS IA)
   Croise de façon cohérente et reproductible (graine / seed) :
   8 Genres × 8 Moteurs d'intrigue (Plots) × 8 Twists × 6 Liens Héros↔Ombre ×
   4 Tonalités × 4 Types de fins × 4 Sous-intrigues B × Densité (13 / 18 / 24 scènes). */

window.HF_FORGE = (function () {
  'use strict';

  const D = window.HF_DATA;
  const E = window.HF_ENGINE;
  const M = window.HF_MATRICES;

  function createRng(seed) {
    let a = (Number(seed) || 2049) >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function shuffle(rng, arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function fillVars(tpl, vars) {
    if (!tpl) return '';
    return tpl.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : `{${k}}`));
  }

  function buildCombinatorialTitle(rng, genreKey, bank) {
    const tp = M.TITLE_PARTS[genreKey] || M.TITLE_PARTS.sf;
    if (rng() < 0.25 && bank.titles && bank.titles.length) {
      return pick(rng, bank.titles);
    }
    const noun = pick(rng, tp.nouns);
    const mod = pick(rng, tp.mods);
    return `${noun} ${mod}`.replace(/\s+/g, ' ').trim();
  }

  function buildCastNames(rng, genreKey, charCount) {
    const np = M.NAME_PARTS[genreKey] || M.NAME_PARTS.sf;
    const roleOrder = [
      { arch: 'Héros', titlePfx: '' },
      { arch: 'Ombre', titlePfx: genreKey === 'sf' ? 'Directeur ' : genreKey === 'fantasy' ? 'Seigneur ' : genreKey === 'thriller' ? 'Commissaire ' : '' },
      { arch: 'Mentor', titlePfx: genreKey === 'fantasy' ? 'Maître ' : genreKey === 'sf' ? 'Dr. ' : '' },
      { arch: 'Allié', titlePfx: '' },
      { arch: 'Métamorphe', titlePfx: genreKey === 'fantasy' ? 'Dame ' : '' },
      { arch: 'Gardien du Seuil', titlePfx: genreKey === 'western' ? 'Shérif ' : 'Capitaine ' },
      { arch: 'Messager', titlePfx: '' },
      { arch: 'Fripon', titlePfx: '' }
    ].slice(0, charCount);

    const usedFirst = new Set();
    const usedLast = new Set();
    const poolF = shuffle(rng, np.firstF);
    const poolM = shuffle(rng, np.firstM);
    const poolL = shuffle(rng, np.last);

    return roleOrder.map((r, idx) => {
      const isFem = rng() < 0.5;
      const firstPool = isFem ? poolF : poolM;
      const first = firstPool.find(n => !usedFirst.has(n)) || pick(rng, firstPool);
      const last = poolL.find(n => !usedLast.has(n)) || pick(rng, poolL);
      usedFirst.add(first);
      usedLast.add(last);

      const usePfx = r.titlePfx && (!isFem || r.titlePfx === 'Dr. ' || r.titlePfx === 'Dame ' || r.titlePfx === 'Capitaine ');
      const fullName = `${usePfx ? r.titlePfx : ''}${first} ${last}`.replace(/\s+/g, ' ').trim();
      return { arch: r.arch, name: fullName, gender: isFem ? 'F' : 'M' };
    });
  }

  function buildRichAppearance(rng, entry, genreKey, gProfile) {
    const ad = M.APPEARANCE_DETAILS;
    const ageRange = entry.arch === 'Mentor' ? 'une soixantaine d’années'
      : entry.arch === 'Ombre' ? 'une quarantaine d’années'
      : entry.arch === 'Héros' ? 'une vingtaine d’années' : 'une trentaine d’années';
    const body = pick(rng, ad.body);
    const hair = entry.arch === 'Mentor' ? 'cheveux argentés et visage buriné par l’expérience' : pick(rng, ad.hair);
    const feat = pick(rng, ad.feature);
    const outfitPool = ad.outfitByGenre[genreKey] || ad.outfitByGenre.drama;
    const outfit = pick(rng, outfitPool);
    const noun = entry.gender === 'F' ? 'Femme' : 'Homme';
    return `${noun} d'${ageRange} à la ${body}, ${hair}, ${feat}. Porte ${outfit} caractéristique d'un univers ${gProfile.label.toLowerCase()}.`;
  }

  function generateStory(config = {}) {
    const genreKey = D.GENRES[config.genre] ? config.genre : 'sf';
    const seed = Number(config.seed) || Math.floor(1000 + Math.random() * 89999);
    const charCount = Math.min(8, Math.max(4, Number(config.charCount) || 6));
    const density = [13, 18, 24].includes(Number(config.density)) ? Number(config.density) : 18;
    const locks = config.locks || {};
    const prev = config.previousSlots || {};

    const rng = createRng(seed);
    const bank = D.PROCEDURAL_BANKS[genreKey] || D.PROCEDURAL_BANKS.sf;
    const gProfile = D.GENRES[genreKey];

    // 1. Sélection des moteurs narratifs (Plot, Twist, Bond, Tone, Ending, Subplot)
    const plotKeys = Object.keys(M.PLOTS);
    const twistKeys = Object.keys(M.TWISTS);
    const toneKeys = Object.keys(M.TONES);
    const endingKeys = Object.keys(M.ENDINGS);

    const plot = (config.plot && config.plot !== 'auto' && M.PLOTS[config.plot])
      ? M.PLOTS[config.plot]
      : (locks.plot && prev.plot ? prev.plot : M.PLOTS[pick(rng, plotKeys)]);

    const twist = (config.twist && config.twist !== 'auto' && M.TWISTS[config.twist])
      ? M.TWISTS[config.twist]
      : (locks.twist && prev.twist ? prev.twist : M.TWISTS[pick(rng, twistKeys)]);

    const bond = (locks.bond && prev.bond) ? prev.bond : pick(rng, M.BONDS);

    const tone = (config.tone && config.tone !== 'auto' && M.TONES[config.tone])
      ? M.TONES[config.tone]
      : (locks.tone && prev.tone ? prev.tone : M.TONES[pick(rng, toneKeys)]);

    const ending = (config.ending && config.ending !== 'auto' && M.ENDINGS[config.ending])
      ? M.ENDINGS[config.ending]
      : (locks.ending && prev.ending ? prev.ending : M.ENDINGS[pick(rng, endingKeys)]);

    const subplot = pick(rng, M.SUBPLOTS);

    // 2. Casting combinatoire genré (zéro doublon)
    const chosenNames = (locks.casting && prev.chosenNames && prev.chosenNames.length === charCount)
      ? prev.chosenNames
      : buildCastNames(rng, genreKey, charCount);

    const hero = chosenNames[0];
    const shadow = chosenNames[1] || { arch: 'Ombre', name: 'L’Antagoniste', gender: 'M' };
    const mentor = chosenNames[2] || { arch: 'Mentor', name: 'Le Mentor', gender: 'M' };
    const ally = chosenNames[3] || { arch: 'Allié', name: 'L’Allié', gender: 'F' };
    const shape = chosenNames[4] || ally;
    const guardian = chosenNames[5] || shadow;
    const herald = chosenNames[6] || ally;

    // 3. Lieux (ordre légèrement varié selon la graine tout en gardant début/fin cohérents)
    const chosenLocs = (locks.locations && prev.chosenLocs)
      ? prev.chosenLocs
      : (bank.locations.length > 3
          ? [bank.locations[0]].concat(shuffle(rng, bank.locations.slice(1, -1)), [bank.locations[bank.locations.length - 1]])
          : bank.locations.slice());

    const locStart = chosenLocs[0];
    const locTransit = chosenLocs[Math.min(1, chosenLocs.length - 1)];
    const locMid = chosenLocs[Math.min(2, chosenLocs.length - 1)];
    const locAbyss = chosenLocs[Math.min(3, chosenLocs.length - 1)];
    const locFinal = chosenLocs[chosenLocs.length - 1];

    // 4. Objets
    const chosenItems = (locks.items && prev.chosenItems)
      ? prev.chosenItems
      : shuffle(rng, bank.items);
    const mainItem = chosenItems[0] || { name: 'Artefact Clé', cat: 'Artefact', desc: 'Objet décisif.', sig: 'Renverse la situation.' };

    // 5. Titre, Prémisse, Thème
    const title = (locks.title && prev.title) ? prev.title : buildCombinatorialTitle(rng, genreKey, bank);

    const vars = {
      hero: hero.name,
      hero_up: hero.name.toUpperCase(),
      shadow: shadow.name,
      shadow_up: shadow.name.toUpperCase(),
      mentor: mentor.name,
      mentor_up: mentor.name.toUpperCase(),
      ally: ally.name,
      ally_up: ally.name.toUpperCase(),
      shape: shape.name,
      shape_up: shape.name.toUpperCase(),
      guardian: guardian.name,
      guardian_up: guardian.name.toUpperCase(),
      herald: herald.name,
      herald_up: herald.name.toUpperCase(),
      item: mainItem.name,
      locStart: locStart.name,
      locTransit: locTransit.name,
      locMid: locMid.name,
      locAbyss: locAbyss.name,
      locFinal: locFinal.name,
      title
    };

    const logline = fillVars(plot.premiseTpl, vars);
    const theme = (locks.theme && prev.theme) ? prev.theme : pick(rng, bank.themes);
    const aiStyle = `${gProfile.aiStyle.split('--ar')[0].trim()}, ${tone.styleHint} --ar 16:9`;

    // 6. Personnages complets avec psychologie croisée (Plot + Twist + Bond + Ending)
    const characters = chosenNames.map((entry, idx) => {
      const tpl = D.ARCHETYPE_TEMPLATES[entry.arch] || D.ARCHETYPE_TEMPLATES['Allié'];
      const appearance = buildRichAppearance(rng, entry, genreKey, gProfile);

      let wound = tpl.wound;
      let secret = tpl.secret;
      let want = tpl.want;
      let arcEnd = tpl.arcEnd;

      if (entry.arch === 'Héros') {
        wound = `${tpl.wound} ${fillVars(bond.desc, vars)}`;
        want = `Mener à terme son objectif (${plot.label.toLowerCase()}) autour de ${mainItem.name} face à ${shadow.name}.`;
        secret = `Ignore au départ la portée du twist : ${fillVars(twist.factTitle, vars).toLowerCase()}.`;
        arcEnd = fillVars(ending.step12b, vars);
      } else if (entry.arch === 'Ombre') {
        wound = fillVars(bond.desc, vars);
        want = `Verrouiller son emprise sur ${locFinal.name}, s'emparer de ${mainItem.name} et briser ${hero.name}.`;
        secret = fillVars(twist.factTitle, vars);
      } else if (entry.arch === 'Mentor') {
        secret = fillVars(twist.mentorSecret, vars);
      } else if (entry.arch === 'Allié') {
        arcEnd = ending.id === 'bittersweet'
          ? `Fidèle à ses principes jusqu'au bout, refuse de cautionner la radicalisation de ${hero.name} et s'éloigne.`
          : ending.id === 'tragic'
            ? `Survit pour porter la mémoire de ${hero.name} et l'héritage de ${mainItem.name}.`
            : tpl.arcEnd;
      }

      const char = {
        id: 201 + idx,
        name: entry.name,
        archetype: entry.arch,
        avatarSource: 'custom_sp',
        appearance,
        wound,
        lie: tpl.lie,
        want,
        need: tpl.need,
        fear: tpl.fear,
        defenseMechanism: tpl.defenseMechanism,
        moralCode: tpl.moralCode,
        secret,
        attachmentStyle: tpl.attachmentStyle,
        psychProfile: `${tpl.psychProfile} Tonalité : ${tone.label}.`,
        arcStart: tpl.arcStart,
        arcEnd,
        q_arch_1: `Rôle clé dans un récit de type ${plot.label} (${gProfile.label}).`,
        q_arch_2: `Directement affecté par le retournement « ${twist.label} ».`,
        imagePrompt: '',
        videoPrompt: '',
        spStudioConfig: null,
        image: ''
      };
      char.spStudioConfig = E.inferSpStudioConfig(char, genreKey, idx);
      const pr = E.buildCharPrompts(char, genreKey);
      char.imagePrompt = pr.imagePrompt;
      char.videoPrompt = pr.videoPrompt;
      return char;
    });

    // 7. Lieux complets
    const locations = chosenLocs.map((l, idx) => {
      const loc = {
        id: 301 + idx,
        name: l.name,
        prefix: l.prefix,
        narrativeRole: l.role,
        description: `${l.name} — ${l.atm}`,
        atmosphere: `${l.atm} Atmosphère ${tone.openAdj}.`,
        soundAmbience: l.sound,
        props: l.props,
        image: '',
        imagePrompt: '',
        videoPrompt: '',
        s3dPreset: {
          env: l.env,
          light: tone.id === 'sombre' ? 'noir' : l.light,
          prop: 'none',
          focal: l.prefix === 'EXT.' ? 24 : 35
        }
      };
      const pr = E.buildLocPrompts(loc, genreKey);
      loc.imagePrompt = pr.imagePrompt;
      loc.videoPrompt = pr.videoPrompt;
      return loc;
    });

    // 8. Objets liés
    const items = chosenItems.map((it, idx) => ({
      id: 401 + idx,
      name: it.name,
      category: it.cat,
      status: idx === 0 ? 'Intact' : 'En circulation',
      ownerCharId: characters[idx % characters.length].id,
      originLocId: locations[idx % locations.length].id,
      significance: idx === 0 && twist.id === 'cursed_item'
        ? `${it.sig} ATTENTION (Twist) : ${fillVars(twist.factTitle, vars)}.`
        : it.sig,
      description: it.desc,
      image: '',
      imagePrompt: `Macro cinema still of ${it.name}, ${it.desc}, ${tone.styleHint} --ar 16:9`,
      videoPrompt: `Slow macro dolly pan across ${it.name} under dramatic ${tone.label.toLowerCase()} lighting`
    }));

    // 9. Faits canoniques (Twist + Lien + Sous-intrigue + Règles d'univers)
    const canonFacts = [
      {
        id: 501,
        title: fillVars(twist.factTitle, vars),
        category: 'Secret / Révélation',
        certainty: 'Canon établi',
        timeframe: "Révélé à l'Épreuve Suprême (Étape 8)",
        details: fillVars(twist.factDetail, vars),
        image: '', imagePrompt: '', videoPrompt: ''
      },
      {
        id: 502,
        title: `Lien caché : ${bond.label} entre ${hero.name} et ${shadow.name}`,
        category: 'Fait de départ',
        certainty: 'Canon établi',
        timeframe: "Avant l'Acte I",
        details: fillVars(bond.desc, vars),
        image: '', imagePrompt: '', videoPrompt: ''
      },
      {
        id: 503,
        title: `Sous-intrigue B : ${subplot.label}`,
        category: 'Chronologie',
        certainty: 'Canon établi',
        timeframe: 'Fil rouge Actes I à III',
        details: fillVars(subplot.desc, vars),
        image: '', imagePrompt: '', videoPrompt: ''
      }
    ];
    bank.facts.forEach((f, idx) => {
      canonFacts.push({
        id: 504 + idx,
        title: f.title,
        category: f.cat,
        certainty: 'Canon établi',
        timeframe: f.time,
        details: f.details,
        image: '', imagePrompt: '', videoPrompt: ''
      });
    });

    // 10. Construction des 12 Étapes + Scènes principales + Scènes B-Plot (selon density 13 / 18 / 24)
    const stepDefs = [
      {
        id: 1, locIdx: 0, chars: [0, 3], time: 'MATIN', beat: 'progression',
        a0: `Dans ${locStart.name} (${tone.openAdj}), ${hero.name} mène une existence précaire marquée par son lien passé avec ${shadow.name}.`,
        a1: `Son échange avec ${ally.name} expose déjà la faille qu'il refuse d'affronter.`,
        conflict: `Préserver un calme de façade alors que la tension monte autour de ${locStart.name}.`,
        dlg: `${ally.name.toUpperCase()}\n${tone.d1a}\n\n${hero.name.toUpperCase()}\n${tone.d1b}`
      },
      {
        id: 2, locIdx: 0, chars: [0, Math.min(6, charCount - 1)], time: 'CRÉPUSCULE', beat: 'bascule',
        a0: `Appel de l'aventure (${plot.label}) : ${fillVars(plot.inciting, vars)}.`,
        a1: `${herald.name} confirme que l'inaction n'est plus une option.`,
        conflict: `L'équilibre de ${locStart.name} vole en éclats autour de ${mainItem.name}.`,
        dlg: `${herald.name.toUpperCase()}\n${shadow.name} a déjà lancé son coup. Regarde ce que j'ai trouvé sur ${mainItem.name}.\n\n${hero.name.toUpperCase()}\nSi c'est vrai, il ne nous reste presque plus de temps.`
      },
      {
        id: 3, locIdx: 0, chars: [0, 3], time: 'NUIT', beat: 'confrontation',
        a0: `Refus : ${fillVars(plot.refusal, vars)}.`,
        a1: `Le souvenir du lien passé (${bond.label.toLowerCase()}) paralyse encore ${hero.name}.`,
        conflict: `Peur des conséquences face à la montée irréversible de la menace.`,
        dlg: `${hero.name.toUpperCase()}\nTu ne connais pas ${shadow.name} comme moi. Chaque fois que j'entre dans son jeu, quelqu'un paie l'addition.\n\n${ally.name.toUpperCase()}\nEt si tu ne fais rien, on paiera quand même.`
      },
      {
        id: 4, locIdx: Math.min(2, locations.length - 1), chars: [0, 2], time: 'SOIR', beat: 'apaisement',
        a0: `Dans ${locMid.name}, ${mentor.name} livre à ${hero.name} les clés tactiques de ${mainItem.name} et l'entraîne à anticiper les coups de ${shadow.name}.`,
        a1: `Sans rien en dire, ${mentor.name} dissimule un lourd secret (${fillVars(twist.mentorSecret, vars).toLowerCase()}).`,
        conflict: `Forger une alliance de confiance malgré les zones d'ombre du Mentor.`,
        dlg: `${mentor.name.toUpperCase()}\n${tone.d4a}\n\n${hero.name.toUpperCase()}\n${tone.d4b}`
      },
      {
        id: 5, locIdx: Math.min(1, locations.length - 1), chars: [0, 3, Math.min(5, charCount - 1)], time: 'AUBE', beat: 'bascule',
        a0: `Passage du seuil : ${fillVars(plot.threshold, vars)}.`,
        a1: `${guardian.name} tente de bloquer l'accès à ${locTransit.name}, forçant ${hero.name} à prouver sa détermination.`,
        conflict: `Franchir le point de non-retour face à ${guardian.name}.`,
        dlg: `${guardian.name.toUpperCase()}\nPersonne ne passe ${locTransit.name} sans l'aval de ${shadow.name}.\n\n${hero.name.toUpperCase()}\nAlors note bien l'heure : les règles viennent de changer.`
      },
      {
        id: 6, locIdx: Math.min(1, locations.length - 1), chars: [0, 3, Math.min(4, charCount - 1)], time: 'JOUR', beat: 'progression',
        a0: `Tests, alliés et ennemis : ${fillVars(plot.tests, vars)}.`,
        a1: `${shape.name} rejoint l'opération avec des informations vitales mais des intentions impossibles à sonder.`,
        conflict: `Trier les vrais alliés des doubles jeux pendant que la pression s'intensifie.`,
        dlg: `${shape.name.toUpperCase()}\nVous voulez atteindre ${locAbyss.name} ? Sans mes accès, vous n'y arriverez jamais.\n\n${ally.name.toUpperCase()}\nEt qu'est-ce qui nous garantit que tu ne nous vends pas à ${shadow.name} ?`
      },
      {
        id: 7, locIdx: Math.min(3, locations.length - 1), chars: [0, 2, 3], time: 'NUIT', beat: 'rupture',
        a0: `Approche de la caverne : ${fillVars(plot.approach, vars)}.`,
        a1: `La sous-intrigue (${subplot.label.toLowerCase()}) aggrave encore l'urgence de l'opération.`,
        conflict: `Engager l'assaut sur ${locAbyss.name} malgré des fissures visibles dans le groupe.`,
        dlg: `${hero.name.toUpperCase()}\nOn n'aura pas de deuxième chance à ${locAbyss.name}.\n\n${mentor.name.toUpperCase()}\nQuoi que tu découvres là-bas, n'oublie jamais pourquoi tu es entré.`
      },
      {
        id: 8, locIdx: Math.min(3, locations.length - 1), chars: [0, 1, 2, Math.min(4, charCount - 1)], time: 'NUIT', beat: 'revelation',
        a0: `ÉPREUVE SUPRÊME & TWIST (${twist.label}) : ${fillVars(twist.ordealReveal, vars)}`,
        a1: `Conséquence brutale : ${fillVars(twist.heroImpact, vars)}.`,
        conflict: `Encaisser la révélation et survivre au piège de ${shadow.name} dans ${locAbyss.name}.`,
        dlg: `${shadow.name.toUpperCase()}\n${fillVars(bond.lineShadow, vars)}\n\n${hero.name.toUpperCase()}\n(ébahi par la révélation)\n${fillVars(bond.lineHero, vars)}`
      },
      {
        id: 9, locIdx: Math.min(2, locations.length - 1), chars: [0, 3], time: 'AUBE', beat: 'bascule',
        a0: `Récompense : ${fillVars(plot.reward, vars)}.`,
        a1: `Transformé par la vérité, ${hero.name} recompose sa stratégie et assume le prix de la suite.`,
        conflict: `Transformer la défaite intime en lucidité offensive sans perdre son humanité.`,
        dlg: `${hero.name.toUpperCase()}\n${tone.d9a}\n\n${ally.name.toUpperCase()}\n${tone.d9b}`
      },
      {
        id: 10, locIdx: locations.length - 1, chars: [0, 3, Math.min(4, charCount - 1)], time: 'CRÉPUSCULE', beat: 'confrontation',
        a0: `Chemin du retour : ${fillVars(plot.roadBack, vars)}.`,
        a1: `Les forces convergent sur ${locFinal.name} tandis que chaque second rôle fait son choix définitif.`,
        conflict: `Percer les dernières défenses avant que ${shadow.name} ne rende la situation irréversible.`,
        dlg: `${ally.name.toUpperCase()}\nLes accès se ferment ! Si tu veux atteindre ${locFinal.name}, c'est maintenant ou jamais !\n\n${hero.name.toUpperCase()}\nCouvre la brèche, j'y vais !`
      },
      {
        id: 11, locIdx: locations.length - 1, chars: [0, 1, 3], time: 'NUIT', beat: 'confrontation',
        a0: `CLIMAX : ${fillVars(plot.climax, vars)}.`,
        a1: `Le face-à-face solde enfin le passé commun (${bond.label.toLowerCase()}) et la vérité du twist « ${twist.label} ».`,
        conflict: `Affrontement ultime entre ${hero.name} et ${shadow.name} pour le contrôle de ${mainItem.name}.`,
        dlg: `${shadow.name.toUpperCase()}\nTu crois vraiment pouvoir changer ce monde sans devenir comme moi ?\n\n${hero.name.toUpperCase()}\nRegarde bien. C'est exactement la différence entre nous.`
      },
      {
        id: 12, locIdx: ending.id === 'triumph' ? 0 : locations.length - 1, chars: [0, 3], time: ending.id === 'triumph' ? 'MATIN' : 'FIN DU JOUR', beat: ending.beat,
        a0: fillVars(ending.step12a, vars),
        a1: fillVars(ending.step12b, vars),
        conflict: `Clôture de type « ${ending.label} » : mesurer le prix réel de tout le voyage.`,
        dlg: fillVars(ending.dlg, vars)
      }
    ];

    const stepAnswers = {};
    const scenes = { '0': [] };
    let nextId = 601;

    function makeScene(stepId, loc, presentChars, time, headingSuffix, synopsis, dialogue, conflict, beatType) {
      const sc = {
        id: nextId++,
        heading: `${loc.prefix} ${loc.name.toUpperCase()} - ${time}${headingSuffix ? ' ' + headingSuffix : ''}`,
        synopsis,
        dialogue,
        conflict,
        beatType,
        locationId: loc.id,
        characterIds: Array.from(new Set(presentChars.map(c => c.id))),
        image: '',
        imagePrompt: '',
        videoPrompt: ''
      };
      const pr = E.buildScenePrompts(sc, loc.name, presentChars.map(c => c.name), genreKey);
      sc.imagePrompt = pr.imagePrompt;
      sc.videoPrompt = pr.videoPrompt;
      return sc;
    }

    // Scène 0 (bonus d'atmosphère)
    scenes['0'].push(makeScene(
      0, locations[0], [characters[0], characters[Math.min(3, characters.length - 1)]], 'NUIT', '(BROUILLON)',
      `Scène d'intimité hors-intrigue : ${hero.name} et ${ally.name} évoquent ce qu'ils aimeraient sauver si tout s'arrêtait ce soir.`,
      `${hero.name.toUpperCase()}\nQuand tout sera fini, tu iras où ?\n\n${ally.name.toUpperCase()}\nQuelque part où personne ne prononcera plus le nom de ${shadow.name}.`,
      `Dernier souffle d'humanité avant la tempête.`,
      'apaisement'
    ));

    // Scènes principales des 12 étapes
    stepDefs.forEach(sd => {
      stepAnswers[String(sd.id)] = { '0': sd.a0, '1': sd.a1 };
      const loc = locations[Math.min(sd.locIdx, locations.length - 1)];
      const present = sd.chars.map(ci => characters[Math.min(ci, characters.length - 1)]);
      scenes[String(sd.id)] = [
        makeScene(sd.id, loc, present, sd.time, '', `${sd.a0} ${sd.a1}`, sd.dlg, sd.conflict, sd.beat)
      ];
    });

    // Scènes parallèles B-Plot pour density 18 (+5 scènes) et 24 (+11 scènes)
    const bPlotScenes = [
      {
        step: '2', locIdx: locations.length - 1, chars: [1, Math.min(5, charCount - 1)], time: 'NUIT', beat: 'confrontation',
        syn: `[Intrigue B — Camp de l'Ombre] Dans ${locFinal.name}, ${shadow.name} apprend que ${hero.name} s'intéresse à ${mainItem.name} et ordonne une riposte chirurgicale.`,
        dlg: `${shadow.name.toUpperCase()}\nJe pensais ${hero.name} enterré avec le passé. Puisqu'il revient frapper à ma porte, préparons-lui un accueil mémorable.`,
        conf: `Montrer la froide efficacité de ${shadow.name} dès l'Acte I.`
      },
      {
        step: '4', locIdx: 0, chars: [3, Math.min(4, charCount - 1)], time: 'SOIR', beat: 'revelation',
        syn: `[Intrigue B — Sous-intrigue] ${ally.name} surprend ${shape.name} en pleine tractation discrète liée à « ${subplot.label} ».`,
        dlg: `${ally.name.toUpperCase()}\nTu caches ton jeu depuis le début. Dis-moi de quel côté tu es vraiment.\n\n${shape.name.toUpperCase()}\nDu côté de ceux qui survivront au lever du jour.`,
        conf: `Semer la paranoïa et préparer le retournement de l'Acte II.`
      },
      {
        step: '6', locIdx: locations.length - 1, chars: [1, Math.min(4, charCount - 1)], time: 'CRÉPUSCULE', beat: 'bascule',
        syn: `[Intrigue B — Escalade] ${shadow.name} change de braquet : la menace passe à l'échelle supérieure et piège les routes vers ${locAbyss.name}.`,
        dlg: `${shadow.name.toUpperCase()}\nAssez de demi-mesures. Fermez le périmètre autour de ${locAbyss.name} et laissez ${hero.name} venir à moi.`,
        conf: `Resserrer l'étau avant le point médian.`
      },
      {
        step: '8', locIdx: Math.min(2, locations.length - 1), chars: [2, 3], time: 'NUIT', beat: 'rupture',
        syn: `[Intrigue B — Contrecoup] Alors que la vérité du twist « ${twist.label} » éclate, ${ally.name} confronte ${mentor.name} sur ses silences.`,
        dlg: `${ally.name.toUpperCase()}\nTu savais depuis le début ! Et tu l'as quand même envoyé là-bas !\n\n${mentor.name.toUpperCase()}\nSi je lui avais tout dit en Acte I, il n'aurait jamais franchi le seuil.`,
        conf: `Fracture de confiance au sein même des alliés.`
      },
      {
        step: '10', locIdx: Math.min(1, locations.length - 1), chars: [Math.min(4, charCount - 1), Math.min(5, charCount - 1)], time: 'NUIT', beat: 'bascule',
        syn: `[Intrigue B — Ralliement] ${shape.name} choisit enfin son camp au grand jour et neutralise ${guardian.name} pour ouvrir la voie vers ${locFinal.name}.`,
        dlg: `${shape.name.toUpperCase()}\nChangement de programme. Cette fois, je paie mes dettes.`,
        conf: `Résolution de l'arc ambigu du Métamorphe.`
      },
      // 6 scènes supplémentaires pour le mode Épopée (24 scènes)
      {
        step: '1', locIdx: Math.min(2, locations.length - 1), chars: [2], time: 'AUBE', beat: 'revelation',
        syn: `[Épopée] Prologue discret : ${mentor.name} observe un signe avant-coureur dans ${locMid.name} et comprend que le passé revient.`,
        dlg: `${mentor.name.toUpperCase()} (V.O.)\nOn croit toujours avoir le temps de réparer ses fautes. Jusqu'au matin où la dette frappe à la porte.`,
        conf: `Poser l'ombre du passé avant même l'Appel.`
      },
      {
        step: '3', locIdx: locations.length - 1, chars: [1], time: 'JOUR', beat: 'progression',
        syn: `[Épopée] Démonstration de force de ${shadow.name} à ${locFinal.name}, qui écrase un opposant interne pour prouver son autorité absolue.`,
        dlg: `${shadow.name.toUpperCase()}\nLa loyauté ne se négocie pas. Elle se démontre.`,
        conf: `Établir la dangerosité concrète de l'antagoniste.`
      },
      {
        step: '5', locIdx: Math.min(1, locations.length - 1), chars: [0, 3], time: 'CRÉPUSCULE', beat: 'apaisement',
        syn: `[Épopée] Première halte après le seuil dans ${locTransit.name} : un moment de complicité sincère soude ${hero.name} et ${ally.name}.`,
        dlg: `${ally.name.toUpperCase()}\nTu trembles encore un peu, mais tu n'as pas reculé.\n\n${hero.name.toUpperCase()}\nC'est parce que tu étais juste derrière moi.`,
        conf: `Ancrer le lien émotionnel pour que la suite fasse mal.`
      },
      {
        step: '7', locIdx: Math.min(3, locations.length - 1), chars: [0, Math.min(4, charCount - 1)], time: 'SOIR', beat: 'confrontation',
        syn: `[Épopée] Dernier briefing sous haute tension avant ${locAbyss.name} : ${hero.name} et ${shape.name} s'opposent sur la méthode à employer.`,
        dlg: `${shape.name.toUpperCase()}\nTa morale va tous nous faire tuer ce soir.\n\n${hero.name.toUpperCase()}\nEt ton cynisme nous fera ressembler à ${shadow.name}.`,
        conf: `Choc philosophique juste avant l'Épreuve Suprême.`
      },
      {
        step: '9', locIdx: locations.length - 1, chars: [1, Math.min(5, charCount - 1)], time: 'AUBE', beat: 'rupture',
        syn: `[Épopée] Dans ${locFinal.name}, ${shadow.name} découvre que ${hero.name} a survécu à ${locAbyss.name} et perd pour la première fois son sang-froid.`,
        dlg: `${shadow.name.toUpperCase()}\nImpossible… personne ne sort vivant de ${locAbyss.name} ! Verrouillez tout !`,
        conf: `Montrer que l'antagoniste commence à vaciller.`
      },
      {
        step: '11', locIdx: locations.length - 1, chars: [3, Math.min(4, charCount - 1)], time: 'NUIT', beat: 'confrontation',
        syn: `[Épopée] Pendant le duel de ${hero.name}, ${ally.name} et ${shape.name} désamorcent l'ultime piège lié à ${mainItem.name} sous le feu ennemi.`,
        dlg: `${ally.name.toUpperCase()}\nAllez ! Trois secondes avant la surcharge !`,
        conf: `Double climax parallèle à haute intensité.`
      }
    ];

    const extraCount = density === 24 ? 11 : density === 18 ? 5 : 0;
    bPlotScenes.slice(0, extraCount).forEach(bp => {
      const loc = locations[Math.min(bp.locIdx, locations.length - 1)];
      const present = bp.chars.map(ci => characters[Math.min(ci, characters.length - 1)]);
      scenes[bp.step].push(makeScene(Number(bp.step), loc, present, bp.time, '', bp.syn, bp.dlg, bp.conf, bp.beat));
    });

    // 11. FreeDraft littéraire d'ouverture accordé à la tonalité
    const freeDraft = [
      `Dans ${locStart.name}, l'atmosphère est ${tone.openAdj}. ${locStart.atm} ${hero.name} observe en silence les signes d'un bouleversement que personne n'ose encore nommer, tandis que ${ally.name} guette la moindre alerte.`,
      `Sous la surface couve un passé jamais refermé : ${fillVars(bond.desc, vars)} Lorsque survient l'événement déclencheur — ${fillVars(plot.inciting, vars)} — l'équilibre entier vacille autour de ${mainItem.name}.`,
      `Au loin, ${mentor.name} sait déjà que la vérité enfouie dans ${locAbyss.name} finira par remonter à la surface, et que la route vers ${locFinal.name} exigera un prix irréversible.`
    ].join('\n\n');

    const state = E.finalizeState({
      title,
      genre: genreKey,
      logline,
      theme,
      aiStyle,
      stepAnswers,
      freeDraft,
      characters,
      locations,
      items,
      canonFacts,
      scenes,
      moodboard: E.buildMoodboard(genreKey, locations)
    });

    // Estimation du nombre de combinaisons structurelles uniques
    const totalCombinations = Object.keys(D.GENRES).length
      * plotKeys.length * twistKeys.length * M.BONDS.length
      * toneKeys.length * endingKeys.length * M.SUBPLOTS.length * 144;

    return {
      seed,
      density,
      totalCombinations,
      state,
      slots: {
        title,
        plot,
        twist,
        bond,
        tone,
        ending,
        subplot,
        logline,
        theme,
        chosenNames,
        chosenLocs,
        chosenItems
      }
    };
  }

  return {
    generateStory
  };
})();
