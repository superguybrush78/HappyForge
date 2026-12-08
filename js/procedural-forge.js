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
    const dialogueLevel = ['short', 'medium', 'rich'].includes(config.dialogueLevel) ? config.dialogueLevel : 'medium';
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

    // 10. Compositeur de dialogues riches (4 / 8 / 12 répliques selon dialogueLevel)
    const DP = M.DIALOGUE_PACKS;
    const roleMap = {
      hero: hero.name,
      shadow: shadow.name,
      mentor: mentor.name,
      ally: ally.name,
      shape: shape.name,
      guardian: guardian.name,
      herald: herald.name
    };

    const dlgVars = Object.assign({}, vars, {
      tone_d1a: tone.d1a,
      tone_d1b: tone.d1b,
      tone_d4a: tone.d4a,
      tone_d4b: tone.d4b,
      tone_d9a: tone.d9a,
      tone_d9b: tone.d9b,
      bond_shadow: fillVars(bond.lineShadow, vars),
      bond_hero: fillVars(bond.lineHero, vars),
      twist_fact: fillVars(twist.factTitle, vars),
      ending_dlg: fillVars(ending.dlg, vars)
    });

    function formatTurns(turns, locName, primaryRole, secondaryRole) {
      const localVars = Object.assign({}, dlgVars, { loc: locName });
      const blocks = [];

      const selected = dialogueLevel === 'short'
        ? turns.slice(0, Math.min(4, turns.length))
        : turns.slice();

      const firstRole = selected[0] ? selected[0][0] : primaryRole;
      const lastRole = selected[selected.length - 1] ? selected[selected.length - 1][0] : secondaryRole;

      // En mode 'rich', ajouter une accroche d'atmosphère en évitant de répéter le 1er locuteur
      if (dialogueLevel === 'rich') {
        const openerTpl = pick(rng, DP.toneOpeners[tone.id] || DP.toneOpeners.epique);
        const dir = pick(rng, DP.stageDirs[tone.id] || DP.stageDirs.epique);
        const opRole = (firstRole === secondaryRole) ? primaryRole : secondaryRole;
        const spkName = (roleMap[opRole] || ally.name).toUpperCase();
        const otherName = roleMap[firstRole] || hero.name;
        blocks.push(fillVars(openerTpl, Object.assign({}, localVars, { spk: spkName, dir, other: otherName })));
      }

      selected.forEach(([role, dir, line]) => {
        if (role === 'ending_block') {
          blocks.push(fillVars(line, localVars));
          return;
        }
        const spk = (roleMap[role] || hero.name).toUpperCase();
        const txt = fillVars(line, localVars);
        const dTxt = dir ? fillVars(dir, localVars) : '';
        blocks.push(dTxt ? `${spk}\n${dTxt}\n${txt}` : `${spk}\n${txt}`);
      });

      // En mode 'rich', ajouter une relance/chute en évitant de répéter le dernier locuteur
      if (dialogueLevel === 'rich' && !turns.some(t => t[0] === 'ending_block')) {
        const closerTpl = pick(rng, DP.toneClosers[tone.id] || DP.toneClosers.epique);
        const dir = pick(rng, DP.stageDirs[tone.id] || DP.stageDirs.epique);
        const clRole = (lastRole === primaryRole) ? secondaryRole : primaryRole;
        const spkName = (roleMap[clRole] || hero.name).toUpperCase();
        blocks.push(fillVars(closerTpl, Object.assign({}, localVars, { spk: spkName, dir })));
      }

      return blocks.join('\n\n');
    }

    const stepDefs = [
      {
        id: 1, locIdx: 0, chars: [0, 3], time: 'MATIN', beat: 'progression', pRole: 'ally', sRole: 'hero',
        a0: `Dans ${locStart.name} (${tone.openAdj}), ${hero.name} mène une existence précaire marquée par son lien passé avec ${shadow.name}.`,
        a1: `Son échange avec ${ally.name} expose déjà la faille qu'il refuse d'affronter.`,
        conflict: `Préserver un calme de façade alors que la tension monte autour de ${locStart.name}.`
      },
      {
        id: 2, locIdx: 0, chars: [0, 3, Math.min(6, charCount - 1)], time: 'CRÉPUSCULE', beat: 'bascule', pRole: 'herald', sRole: 'hero',
        a0: `Appel de l'aventure (${plot.label}) : ${fillVars(plot.inciting, vars)}.`,
        a1: `${herald.name} confirme que l'inaction n'est plus une option.`,
        conflict: `L'équilibre de ${locStart.name} vole en éclats autour de ${mainItem.name}.`
      },
      {
        id: 3, locIdx: 0, chars: [0, 3], time: 'NUIT', beat: 'confrontation', pRole: 'hero', sRole: 'ally',
        a0: `Refus : ${fillVars(plot.refusal, vars)}.`,
        a1: `Le souvenir du lien passé (${bond.label.toLowerCase()}) paralyse encore ${hero.name}.`,
        conflict: `Peur des conséquences face à la montée irréversible de la menace.`
      },
      {
        id: 4, locIdx: Math.min(2, locations.length - 1), chars: [0, 2], time: 'SOIR', beat: 'apaisement', pRole: 'mentor', sRole: 'hero',
        a0: `Dans ${locMid.name}, ${mentor.name} livre à ${hero.name} les clés tactiques de ${mainItem.name} et l'entraîne à anticiper les coups de ${shadow.name}.`,
        a1: `Sans rien en dire, ${mentor.name} dissimule un lourd secret (${fillVars(twist.mentorSecret, vars).toLowerCase()}).`,
        conflict: `Forger une alliance de confiance malgré les zones d'ombre du Mentor.`
      },
      {
        id: 5, locIdx: Math.min(1, locations.length - 1), chars: [0, 3, Math.min(5, charCount - 1)], time: 'AUBE', beat: 'bascule', pRole: 'guardian', sRole: 'hero',
        a0: `Passage du seuil : ${fillVars(plot.threshold, vars)}.`,
        a1: `${guardian.name} tente de bloquer l'accès à ${locTransit.name}, forçant ${hero.name} à prouver sa détermination.`,
        conflict: `Franchir le point de non-retour face à ${guardian.name}.`
      },
      {
        id: 6, locIdx: Math.min(1, locations.length - 1), chars: [0, 3, Math.min(4, charCount - 1)], time: 'JOUR', beat: 'progression', pRole: 'shape', sRole: 'hero',
        a0: `Tests, alliés et ennemis : ${fillVars(plot.tests, vars)}.`,
        a1: `${shape.name} rejoint l'opération avec des informations vitales mais des intentions impossibles à sonder.`,
        conflict: `Trier les vrais alliés des doubles jeux pendant que la pression s'intensifie.`
      },
      {
        id: 7, locIdx: Math.min(3, locations.length - 1), chars: [0, 2, 3], time: 'NUIT', beat: 'rupture', pRole: 'ally', sRole: 'hero',
        a0: `Approche de la caverne : ${fillVars(plot.approach, vars)}.`,
        a1: `La sous-intrigue (${subplot.label.toLowerCase()}) aggrave encore l'urgence de l'opération.`,
        conflict: `Engager l'assaut sur ${locAbyss.name} malgré des fissures visibles dans le groupe.`
      },
      {
        id: 8, locIdx: Math.min(3, locations.length - 1), chars: [0, 1, 2, 3], time: 'NUIT', beat: 'revelation', pRole: 'shadow', sRole: 'hero',
        a0: `ÉPREUVE SUPRÊME & TWIST (${twist.label}) : ${fillVars(twist.ordealReveal, vars)}`,
        a1: `Conséquence brutale : ${fillVars(twist.heroImpact, vars)}.`,
        conflict: `Encaisser la révélation et survivre au piège de ${shadow.name} dans ${locAbyss.name}.`
      },
      {
        id: 9, locIdx: Math.min(2, locations.length - 1), chars: [0, 3], time: 'AUBE', beat: 'bascule', pRole: 'ally', sRole: 'hero',
        a0: `Récompense : ${fillVars(plot.reward, vars)}.`,
        a1: `Transformé par la vérité, ${hero.name} recompose sa stratégie et assume le prix de la suite.`,
        conflict: `Transformer la défaite intime en lucidité offensive sans perdre son humanité.`
      },
      {
        id: 10, locIdx: locations.length - 1, chars: [0, 3, Math.min(4, charCount - 1)], time: 'CRÉPUSCULE', beat: 'confrontation', pRole: 'ally', sRole: 'hero',
        a0: `Chemin du retour : ${fillVars(plot.roadBack, vars)}.`,
        a1: `Les forces convergent sur ${locFinal.name} tandis que chaque second rôle fait son choix définitif.`,
        conflict: `Percer les dernières défenses avant que ${shadow.name} ne rende la situation irréversible.`
      },
      {
        id: 11, locIdx: locations.length - 1, chars: [0, 1, 3], time: 'NUIT', beat: 'confrontation', pRole: 'shadow', sRole: 'hero',
        a0: `CLIMAX : ${fillVars(plot.climax, vars)}.`,
        a1: `Le face-à-face solde enfin le passé commun (${bond.label.toLowerCase()}) et la vérité du twist « ${twist.label} ».`,
        conflict: `Affrontement ultime entre ${hero.name} et ${shadow.name} pour le contrôle de ${mainItem.name}.`
      },
      {
        id: 12, locIdx: ending.id === 'triumph' ? 0 : locations.length - 1, chars: [0, 3], time: ending.id === 'triumph' ? 'MATIN' : 'FIN DU JOUR', beat: ending.beat, pRole: 'ally', sRole: 'hero',
        a0: fillVars(ending.step12a, vars),
        a1: fillVars(ending.step12b, vars),
        conflict: `Clôture de type « ${ending.label} » : mesurer le prix réel de tout le voyage.`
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

    // Scène 0 (bonus d'atmosphère — dialogue complet)
    scenes['0'].push(makeScene(
      0, locations[0], [characters[0], characters[Math.min(3, characters.length - 1)]], 'NUIT', '(BROUILLON)',
      `Scène d'intimité hors-intrigue : ${hero.name} et ${ally.name} évoquent ce qu'ils aimeraient sauver si tout s'arrêtait ce soir.`,
      formatTurns(DP.stepTurns[0], locations[0].name, 'ally', 'hero'),
      `Dernier souffle d'humanité avant la tempête.`,
      'apaisement'
    ));

    // Scènes principales des 12 étapes (chacune avec 4 / 8 / 12 répliques)
    stepDefs.forEach(sd => {
      stepAnswers[String(sd.id)] = { '0': sd.a0, '1': sd.a1 };
      const loc = locations[Math.min(sd.locIdx, locations.length - 1)];
      const present = sd.chars.map(ci => characters[Math.min(ci, characters.length - 1)]);
      const dlg = formatTurns(DP.stepTurns[sd.id], loc.name, sd.pRole, sd.sRole);
      scenes[String(sd.id)] = [
        makeScene(sd.id, loc, present, sd.time, '', `${sd.a0} ${sd.a1}`, dlg, sd.conflict, sd.beat)
      ];
    });

    // Scènes parallèles B-Plot (chacune avec un vrai dialogue dramatique de 6 à 8 répliques)
    const bPlotScenes = [
      {
        step: '2', locIdx: locations.length - 1, chars: [1, Math.min(5, charCount - 1)], time: 'NUIT', beat: 'confrontation', pRole: 'shadow', sRole: 'guardian',
        syn: `[Intrigue B — Camp de l'Ombre] Dans ${locFinal.name}, ${shadow.name} apprend que ${hero.name} s'intéresse à ${mainItem.name} et ordonne une riposte chirurgicale.`,
        turns: [
          ['guardian', '(entrant d’un pas raide)', "Nous avons un problème dans le secteur de {locStart}. Quelqu’un a posé des questions sur {item}."],
          ['shadow', '(sans quitter la fenêtre des yeux)', "Laisse-moi deviner… {hero} ?"],
          ['guardian', '(surpris)', "Comment vous le savez déjà ? Nos rapports viennent à peine de tomber."],
          ['shadow', '(se retournant lentement, glacé)', "Parce que je connais {hero} mieux qu’il ne se connaît lui-même. Il croit encore que la vérité suffit à renverser un empire."],
          ['guardian', '', "Dois-je envoyer une équipe nettoyer {locStart} avant l’aube ?"],
          ['shadow', '(calme et impitoyable)', "Non. Ne le tuez pas trop vite. Laissez-le courir vers {locAbyss}… je veux voir jusqu’où il est prêt à aller."]
        ],
        conf: `Montrer la froide efficacité de ${shadow.name} dès l'Acte I.`
      },
      {
        step: '4', locIdx: 0, chars: [3, Math.min(4, charCount - 1)], time: 'SOIR', beat: 'revelation', pRole: 'ally', sRole: 'shape',
        syn: `[Intrigue B — Sous-intrigue] ${ally.name} surprend ${shape.name} en pleine tractation discrète liée à « ${subplot.label} ».`,
        turns: [
          ['ally', '(surgissant dans l’encadrement)', "Joli rendez-vous discret, {shape}. Tu voulais transmettre quelque chose à {shadow} ?"],
          ['shape', '(sans perdre son calme)', "Toujours aussi prompt à tirer des conclusions, {ally}. Si je travaillais pour lui, tu serais déjà aux fers."],
          ['ally', '(s’approchant d’un pas)', "Alors explique-moi ce que tu faisais avec ce dossier à cette heure-ci."],
          ['shape', '(baissant la voix)', "Je prépare une porte de sortie pour le jour où le plan de {hero} explosera en vol."],
          ['ally', '(méfiant)', "Tu ne crois même pas qu’on puisse gagner."],
          ['shape', '(un demi-sourire lucide)', "Je crois aux gens qui survivent. Et si tu tiens à {hero}, tu ferais bien de te demander ce qu’il te cache lui aussi."]
        ],
        conf: `Semer la paranoïa et préparer le retournement de l'Acte II.`
      },
      {
        step: '6', locIdx: locations.length - 1, chars: [1, Math.min(4, charCount - 1)], time: 'CRÉPUSCULE', beat: 'bascule', pRole: 'shadow', sRole: 'shape',
        syn: `[Intrigue B — Escalade] ${shadow.name} change de braquet : la menace passe à l'échelle supérieure et piège les routes vers ${locAbyss.name}.`,
        turns: [
          ['shadow', '(examinant une carte tactique)', "{hero} avance plus vite que prévu. Tes rapports commencent à manquer de précision, {shape}."],
          ['shape', '(impassible)', "Ils improvisent à chaque étape. Même {mentor} ne contrôle plus totalement la trajectoire de {hero}."],
          ['shadow', '(durcissant le ton)', "Alors nous allons lui offrir un objectif irrésistible : laissez une brèche ouverte sur {locAbyss}."],
          ['shape', '(une hésitation imperceptible)', "Si vous refermez {locAbyss} sur eux, il n’y aura aucun survivant… pas même parmi les otages."],
          ['shadow', '(le fixant froidement)', "Depuis quand le nombre de victimes te pose-t-il un problème ?"],
          ['shape', '(se reprenant aussitôt)', "Aucun. Je vérifie simplement que la victoire vous laissera encore quelque chose à gouverner."]
        ],
        conf: `Resserrer l'étau avant le point médian.`
      },
      {
        step: '8', locIdx: Math.min(2, locations.length - 1), chars: [2, 3], time: 'NUIT', beat: 'rupture', pRole: 'ally', sRole: 'mentor',
        syn: `[Intrigue B — Contrecoup] Alors que la vérité du twist « ${twist.label} » éclate, ${ally.name} confronte ${mentor.name} sur ses silences.`,
        turns: [
          ['ally', '(hors de lui)', "Tu savais depuis le tout premier jour, {mentor} ! Et tu as regardé {hero} marcher droit dans le piège !"],
          ['mentor', '(épuisé, sans fuir le regard)', "Oui. Je savais. Et si c’était à refaire, je garderais encore le silence en Acte I."],
          ['ally', '(incrédule)', "Comment tu peux dire ça après ce qui vient d’arriver à {locAbyss} ?!"],
          ['mentor', '(grave)', "Parce que la vérité brute au mauvais moment tue le courage avant qu’il ne naisse. {hero} n’était pas prêt."],
          ['ally', '(la voix tremblante)', "Tu ne l’as pas formé pour le sauver. Tu l’as forgé comme une arme contre {shadow}."],
          ['mentor', '(baissant les yeux)', "Peut-être… Mais maintenant, seul lui peut décider s’il reste un homme ou s’il devient cette arme."]
        ],
        conf: `Fracture de confiance au sein même des alliés.`
      },
      {
        step: '10', locIdx: Math.min(1, locations.length - 1), chars: [Math.min(4, charCount - 1), Math.min(5, charCount - 1)], time: 'NUIT', beat: 'bascule', pRole: 'shape', sRole: 'guardian',
        syn: `[Intrigue B — Ralliement] ${shape.name} choisit enfin son camp au grand jour et neutralise ${guardian.name} pour ouvrir la voie vers ${locFinal.name}.`,
        turns: [
          ['guardian', '(braquant son arme)', "Un pas de plus vers la console et j’ouvre le feu, {shape}. {shadow} m’avait prévenu que tu finirais par trahir."],
          ['shape', '(levant lentement les mains, calme)', "Tu appelles ça trahir ? Moi j’appelle ça quitter un navire qui coule."],
          ['guardian', '(tendu)', "Tu ne passeras pas cette porte."],
          ['shape', '(sourire rapide)', "Je n’ai pas besoin de passer. J’ai déjà coupé ton relais il y a trente secondes."],
          ['guardian', '(jetant un œil à l’alarme morte)', "Qu’est-ce que tu as fait ?!"],
          ['shape', '(passant à l’action)', "Je paie enfin mes dettes. Bonsoir, {guardian}."]
        ],
        conf: `Résolution de l'arc ambigu du Métamorphe.`
      },
      // 6 scènes supplémentaires pour le mode Épopée (24 scènes)
      {
        step: '1', locIdx: Math.min(2, locations.length - 1), chars: [2, Math.min(6, charCount - 1)], time: 'AUBE', beat: 'revelation', pRole: 'mentor', sRole: 'herald',
        syn: `[Épopée] Prologue discret : ${mentor.name} reçoit un avertissement de ${herald.name} dans ${locMid.name} et comprend que le passé revient.`,
        turns: [
          ['herald', '(posant un signe sur l’établi)', "Les mouvements autour de {locFinal} ont repris cette nuit. Exactement comme il y a dix ans."],
          ['mentor', '(fermant les yeux un instant)', "Alors {shadow} a fini par retrouver la piste de {item}."],
          ['herald', '', "Il faut prévenir {hero} avant qu’il ne soit pris par surprise."],
          ['mentor', '(sombre)', "S’il apprend tout trop tôt, il fuira. Laisse-moi encore vingt-quatre heures pour préparer le terrain."],
          ['herald', '(sceptique)', "On n’a pas vingt-quatre heures, {mentor}. L’horloge tourne déjà."],
          ['mentor', '(se levant avec gravité)', "Alors que le ciel nous aide. Le passé vient réclamer sa dette."]
        ],
        conf: `Poser l'ombre du passé avant même l'Appel.`
      },
      {
        step: '3', locIdx: locations.length - 1, chars: [1, Math.min(5, charCount - 1)], time: 'JOUR', beat: 'progression', pRole: 'shadow', sRole: 'guardian',
        syn: `[Épopée] Démonstration de force de ${shadow.name} à ${locFinal.name}, qui écrase un opposant interne pour prouver son autorité absolue.`,
        turns: [
          ['shadow', '(faisant le tour de la salle silencieuse)', "On me rapporte que certains ici doutent de notre calendrier autour de {item}."],
          ['guardian', '(raide)', "Ce ne sont que des rumeurs de couloir, rien qui menace votre autorité."],
          ['shadow', '(s’arrêtant net devant lui)', "Les rumeurs sont des fissures. Et une fissure non colmatée finit toujours par abattre le mur."],
          ['guardian', '', "Quels sont vos ordres ?"],
          ['shadow', '(glacé)', "Doublez la garde sur {locTransit} et faites un exemple avant ce soir. La loyauté ne se négocie pas : elle se démontre."],
          ['guardian', '(saluant brièvement)', "Ce sera fait avant la tombée de la nuit."]
        ],
        conf: `Établir la dangerosité concrète de l'antagoniste.`
      },
      {
        step: '5', locIdx: Math.min(1, locations.length - 1), chars: [0, 3], time: 'CRÉPUSCULE', beat: 'apaisement', pRole: 'ally', sRole: 'hero',
        syn: `[Épopée] Première halte après le seuil dans ${locTransit.name} : un moment de complicité sincère soude ${hero.name} et ${ally.name}.`,
        turns: [
          ['ally', '(tendant une gourde ou une tasse chaude)', "Tu trembles encore un peu des mains, mais tu n’as pas reculé devant {guardian}."],
          ['hero', '(soufflant enfin)', "J’ai cru pendant deux secondes qu’il allait donner l’alerte générale."],
          ['ally', '(souriant doucement)', "Et tu as tenu son regard jusqu’à ce qu’il cille. Franchement, c’était beau à voir."],
          ['hero', '(plus sérieux)', "Je n’aurais jamais réussi sans toi derrière moi, {ally}."],
          ['ally', '', "Arrête de me remercier comme si on allait se quitter demain. On va au bout de cette route ensemble."],
          ['hero', '(regard reconnaissant)', "Ensemble. Quoi qu’il nous attende derrière la crête."]
        ],
        conf: `Ancrer le lien émotionnel pour que la suite fasse mal.`
      },
      {
        step: '7', locIdx: Math.min(3, locations.length - 1), chars: [0, Math.min(4, charCount - 1)], time: 'SOIR', beat: 'confrontation', pRole: 'shape', sRole: 'hero',
        syn: `[Épopée] Dernier briefing sous haute tension avant ${locAbyss.name} : ${hero.name} et ${shape.name} s'opposent sur la méthode à employer.`,
        turns: [
          ['shape', '(pointant l’entrée sur le plan)', "Si on suit ton plan prudent, on perd trois minutes sur le verrou. Et trois minutes à {locAbyss}, c’est la mort."],
          ['hero', '(ferme)', "Ton plan à toi sacrifie les civils dans l’aile nord pour créer une diversion."],
          ['shape', '(cinglant)', "Ta morale va tous nous faire tuer ce soir, {hero} ! {shadow} ne joue pas selon tes règles !"],
          ['hero', '(le prenant au collet ou s’avançant)', "Et si je commence à sacrifier des innocents pour gagner, alors il a déjà gagné avant même qu’on entre !"],
          ['shape', '(un silence tendu, puis un rire sec)', "Espérons que ta conscience arrête aussi les balles. On fait à ta manière… mais je ne garantis rien."],
          ['hero', '(lâchant prise)', "Ça me suffit. En position."]
        ],
        conf: `Choc philosophique juste avant l'Épreuve Suprême.`
      },
      {
        step: '9', locIdx: locations.length - 1, chars: [1, Math.min(5, charCount - 1)], time: 'AUBE', beat: 'rupture', pRole: 'shadow', sRole: 'guardian',
        syn: `[Épopée] Dans ${locFinal.name}, ${shadow.name} découvre que ${hero.name} a survécu à ${locAbyss.name} et perd pour la première fois son sang-froid.`,
        turns: [
          ['guardian', '(entrant précipitamment)', "Mauvaise nouvelle… le périmètre de {locAbyss} est tombé. {hero} en est sorti vivant avec {item}."],
          ['shadow', '(balayant un objet sur la table, furieux)', "Impossible ! Personne ne sort vivant de {locAbyss} ! Comment ont-ils pu contourner le verrou ?!"],
          ['guardian', '(hésitant)', "Il semblerait que {shape} ne réponde plus aux appels… et les factions locales commencent à se soulever."],
          ['shadow', '(les yeux injectés de rage froide)', "Ainsi {hero} a digéré la vérité au lieu de s’y noyer… Très bien."],
          ['guardian', '', "On évacue {locFinal} ?"],
          ['shadow', '(tranchant)', "Jamais. Verrouillez toute l’enceinte. S’il veut {locFinal}, il devra venir me le prendre de ses propres mains."]
        ],
        conf: `Montrer que l'antagoniste commence à vaciller.`
      },
      {
        step: '11', locIdx: locations.length - 1, chars: [3, Math.min(4, charCount - 1)], time: 'NUIT', beat: 'confrontation', pRole: 'ally', sRole: 'shape',
        syn: `[Épopée] Pendant le duel de ${hero.name}, ${ally.name} et ${shape.name} désamorcent l'ultime piège lié à ${mainItem.name} sous le feu ennemi.`,
        turns: [
          ['ally', '(à couvert, sous les détonations)', "Dis-moi que tu as trouvé comment couper le verrou de {item} !"],
          ['shape', '(les mains dans le mécanisme)', "Je travaille sous le feu ennemi, alors laisse-moi deux secondes de silence !"],
          ['ally', '(ripostant)', "Deux secondes c’est tout ce qu’il nous reste ! Ils percent la porte gauche !"],
          ['shape', '(sueur au front)', "Fil de sécurité coupé… mais il faut un déclenchement manuel depuis l’intérieur de la salle !"],
          ['ally', '(se préparant à bondir)', "Couvre-moi ! Je donne le signal à {hero} maintenant !"],
          ['shape', '(criant)', "Vas-y ! Maintenant ou jamais !"]
        ],
        conf: `Double climax parallèle à haute intensité.`
      }
    ];

    const extraCount = density === 24 ? 11 : density === 18 ? 5 : 0;
    bPlotScenes.slice(0, extraCount).forEach(bp => {
      const loc = locations[Math.min(bp.locIdx, locations.length - 1)];
      const present = bp.chars.map(ci => characters[Math.min(ci, characters.length - 1)]);
      const dlg = formatTurns(bp.turns, loc.name, bp.pRole, bp.sRole);
      scenes[bp.step].push(makeScene(Number(bp.step), loc, present, bp.time, '', bp.syn, dlg, bp.conf, bp.beat));
    });

    // Compter le total de répliques générées
    const totalDialogueTurns = Object.values(scenes).flat().reduce((acc, sc) => {
      return acc + (sc.dialogue ? sc.dialogue.split(/\n\n+/).filter(Boolean).length : 0);
    }, 0);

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

    const totalCombinations = Object.keys(D.GENRES).length
      * plotKeys.length * twistKeys.length * M.BONDS.length
      * toneKeys.length * endingKeys.length * M.SUBPLOTS.length * 144;

    return {
      seed,
      density,
      dialogueLevel,
      totalDialogueTurns,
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
