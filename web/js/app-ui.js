/* HappyForge — js/app-ui.js
   Contrôleur d'interface interactif pour les 4 modes + inspecteur temps réel + export JSON HappyScenar */

(function () {
  'use strict';

  const D = window.HF_DATA;
  const E = window.HF_ENGINE;
  const W = window.HF_WIKI;
  const M = window.HF_MATRICES;
  const F = window.HF_FORGE;

  const STORAGE_KEY = 'happyforge_current_project_v1';
  const THEME_KEY = 'happyforge_theme_v1';

  const uiState = {
    activeMode: 'parser',      // parser | wiki | forge | review
    reviewTab: 'meta',         // meta | chars | world | scenes | json
    project: null,
    forgeSeed: 2049,
    forgeGenre: 'sf',
    forgePlot: 'auto',
    forgeTwist: 'auto',
    forgeTone: 'auto',
    forgeEnding: 'auto',
    forgeDensity: 18,
    forgeDialogueLevel: 'medium',
    forgeCharCount: 6,
    forgeLocks: {
      title: false, plot: false, twist: false, bond: false,
      tone: false, ending: false, theme: false, casting: false, locations: false, items: false
    },
    forgeLastSlots: null
  };

  function $(id) { return document.getElementById(id); }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function saveProjectLocal() {
    if (!uiState.project) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(uiState.project));
    } catch (_) { /* ignore quota */ }
  }

  function setProject(newState, toastMsg) {
    if (!newState) return;
    uiState.project = newState;
    saveProjectLocal();
    renderInspectorRail();
    if (uiState.activeMode === 'review') renderReviewPanel();
    if (toastMsg) showToast(toastMsg);
  }

  // =========================================================================
  // INITIALISATION
  // =========================================================================
  function init() {
    // Thème sauvegardé
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    updateThemeBtn();

    // Peupler les sélecteurs de genres
    populateGenreSelects();

    // Brancher les onglets de mode
    document.querySelectorAll('.mode-tab').forEach(btn => {
      btn.addEventListener('click', () => switchMode(btn.dataset.mode));
    });

    // Actions globales header & rail
    $('btnThemeToggle').addEventListener('click', toggleTheme);
    $('btnExportTop').addEventListener('click', exportCurrentJSON);
    $('btnCopyTop').addEventListener('click', copyCurrentJSON);
    $('btnExportRail').addEventListener('click', exportCurrentJSON);
    $('btnCopyRail').addEventListener('click', copyCurrentJSON);
    $('btnImportExistingJson').addEventListener('click', () => $('inputExistingJson').click());
    $('inputExistingJson').addEventListener('change', handleExistingJsonUpload);

    // Mode 1 : Parseur Texte / Scénario
    initParserMode();

    // Mode 2 : Wikipédia / Fiche Œuvre
    initWikiMode();

    // Mode 3 : Forge Procédurale & DSL
    initForgeMode();

    // Mode 4 : Atelier de Retouche
    initReviewMode();

    // Charger projet sauvegardé ou forger un premier exemple prêt à l'emploi
    let restored = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) restored = JSON.parse(raw);
    } catch (_) {}

    if (restored && restored.characters && restored.scenes) {
      uiState.project = restored;
      renderInspectorRail();
    } else {
      // Initialiser le parseur avec le scénario d'exemple et générer un projet immédiat
      $('parserTextarea').value = D.SAMPLES.fountain.content;
      const initial = E.parseTextToHappyScenar(D.SAMPLES.fountain.content);
      uiState.project = initial;
      renderInspectorRail();
    }

    // Préparer aussi la prévisualisation de la Forge procédurale
    refreshForgePreview(false);
    $('dslTextarea').value = D.SAMPLES.dsl.content;
    $('wikiPasteArea').value = D.SAMPLES.wiki_paste.content;
  }

  function populateGenreSelects() {
    const parserSel = $('parserGenreSelect');
    const wikiSel = $('wikiGenreSelect');
    const forgeSel = $('forgeGenreSelect');

    [parserSel, wikiSel].forEach(sel => {
      sel.innerHTML = '<option value="">Détection automatique (sans IA)</option>';
      Object.values(D.GENRES).forEach(g => {
        sel.innerHTML += `<option value="${g.id}">${g.icon} ${esc(g.label)}</option>`;
      });
    });

    forgeSel.innerHTML = '';
    Object.values(D.GENRES).forEach(g => {
      forgeSel.innerHTML += `<option value="${g.id}">${g.icon} ${esc(g.label)}</option>`;
    });
    forgeSel.value = uiState.forgeGenre;
  }

  function toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem(THEME_KEY, 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem(THEME_KEY, 'dark');
    }
    updateThemeBtn();
  }

  function updateThemeBtn() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    $('btnThemeToggle').textContent = isDark ? 'Mode Papier Clair' : 'Mode Studio Sombre';
  }

  function switchMode(mode) {
    uiState.activeMode = mode;
    document.querySelectorAll('.mode-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    document.querySelectorAll('.mode-section').forEach(sec => {
      sec.classList.toggle('hidden', sec.id !== `section-${mode}`);
    });
    if (mode === 'review') renderReviewPanel();
  }

  // =========================================================================
  // MODE 1 : PARSEUR TEXTE & SCÉNARIO
  // =========================================================================
  function initParserMode() {
    const dz = $('fileDropzone');
    const fi = $('fileInput');

    dz.addEventListener('click', () => fi.click());
    dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('dragover'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
    dz.addEventListener('drop', e => {
      e.preventDefault();
      dz.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) loadUploadedTextFile(e.dataTransfer.files[0]);
    });
    fi.addEventListener('change', () => {
      if (fi.files && fi.files[0]) loadUploadedTextFile(fi.files[0]);
      fi.value = '';
    });

    $('btnSampleFountain').addEventListener('click', () => {
      $('parserTextarea').value = D.SAMPLES.fountain.content;
      $('parserTitleInput').value = '';
      $('parserGenreSelect').value = '';
      runParserConversion();
    });
    $('btnSampleWikiText').addEventListener('click', () => {
      $('parserTextarea').value = D.SAMPLES.wiki_paste.content;
      $('parserTitleInput').value = '';
      $('parserGenreSelect').value = '';
      runParserConversion();
    });
    $('btnSampleDslText').addEventListener('click', () => {
      $('parserTextarea').value = D.SAMPLES.dsl.content;
      $('parserTitleInput').value = '';
      $('parserGenreSelect').value = '';
      runParserConversion();
    });

    $('btnParseRun').addEventListener('click', runParserConversion);
    $('btnParseClear').addEventListener('click', () => {
      $('parserTextarea').value = '';
      $('parserTitleInput').value = '';
      $('parserStatus').className = 'status-banner info hidden';
    });
  }

  async function loadUploadedTextFile(file) {
    const lowerName = (file.name || '').toLowerCase();
    const baseTitle = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');

    if (lowerName.endsWith('.pdf')) {
      const status = $('parserStatus');
      status.textContent = `Lecture du PDF « ${file.name} » en cours (sans IA)…`;
      status.className = 'status-banner info';
      try {
        const res = await window.HF_PDF.extractTextFromPDF(file, (cur, total, eng) => {
          status.textContent = `Extraction du PDF « ${file.name} » — page ${cur} / ${total} (${eng === 'pdfjs' ? 'PDF.js' : 'moteur natif hors-ligne'})…`;
        });
        $('parserTextarea').value = res.text;
        if (!$('parserTitleInput').value.trim()) $('parserTitleInput').value = baseTitle;
        runParserConversion(`PDF importé (${res.pageCount} page${res.pageCount > 1 ? 's' : ''}, moteur ${res.engine === 'pdfjs' ? 'PDF.js' : 'natif hors-ligne'})`);
      } catch (err) {
        status.textContent = `Erreur PDF : ${err && err.message ? err.message : 'impossible de lire ce fichier.'}`;
        status.className = 'status-banner err';
        showToast('Impossible d’extraire le texte de ce PDF.');
      }
      return;
    }

    if (lowerName.endsWith('.docx') || lowerName.endsWith('.doc') || lowerName.endsWith('.epub')) {
      const status = $('parserStatus');
      const fmtLabel = lowerName.endsWith('.epub') ? 'EPUB' : lowerName.endsWith('.docx') ? 'Word (.docx)' : 'Word (.doc)';
      status.textContent = `Extraction ${fmtLabel} de « ${file.name} » en cours (sans IA)…`;
      status.className = 'status-banner info';
      try {
        const res = await window.HF_DOCS.extractDocument(file, file.name, (cur, total) => {
          status.textContent = `Lecture EPUB « ${file.name} » — chapitre ${cur} / ${total}…`;
        });
        $('parserTextarea').value = res.text;
        if (!$('parserTitleInput').value.trim()) {
          $('parserTitleInput').value = res.title || baseTitle;
        }
        const detail = res.chapterCount
          ? `EPUB importé (${res.chapterCount} chapitre${res.chapterCount > 1 ? 's' : ''})`
          : `Document ${res.format.toUpperCase()} importé`;
        runParserConversion(detail);
      } catch (err) {
        status.textContent = `Erreur ${fmtLabel} : ${err && err.message ? err.message : 'impossible de lire ce fichier.'}`;
        status.className = 'status-banner err';
        showToast(`Impossible d’extraire le texte de ce fichier ${fmtLabel}.`);
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      if (lowerName.endsWith('.json')) {
        try {
          const parsed = JSON.parse(content);
          if (parsed.characters && parsed.scenes) {
            setProject(parsed, `JSON « ${parsed.title || file.name} » chargé dans l'atelier !`);
            switchMode('review');
            return;
          }
        } catch (_) {}
      }
      $('parserTextarea').value = content;
      if (!$('parserTitleInput').value.trim()) $('parserTitleInput').value = baseTitle;
      runParserConversion();
    };
    reader.readAsText(file);
  }

  function runParserConversion(sourcePrefix) {
    const raw = $('parserTextarea').value.trim();
    const status = $('parserStatus');
    if (!raw) {
      status.textContent = 'Collez un texte ou importez un fichier (.pdf, .doc, .docx, .epub, .txt, .md, .fountain, .fdx) pour lancer la conversion.';
      status.className = 'status-banner err';
      return;
    }

    const titleOverride = $('parserTitleInput').value.trim();
    const genreOverride = $('parserGenreSelect').value;
    const result = E.parseTextToHappyScenar(raw, { title: titleOverride, genre: genreOverride });
    if (!result) {
      status.textContent = 'Impossible de structurer ce contenu.';
      status.className = 'status-banner err';
      return;
    }

    const val = E.validateHappyScenarState(result);
    const prefix = (typeof sourcePrefix === 'string' && sourcePrefix) ? `${sourcePrefix} · ` : 'Conversion terminée sans IA : ';
    status.textContent = `${prefix}« ${result.title} » (${D.GENRES[result.genre].label}) — ${val.stats.chars} personnages, ${val.stats.locs} lieux, ${val.stats.scenes} scènes, ${val.stats.items} objets, ${val.stats.facts} faits.`;
    status.className = 'status-banner ok';
    setProject(result, `JSON HappyScenar généré : ${result.title}`);
  }

  // =========================================================================
  // MODE 2 : IMPORT WIKIPÉDIA / FICHE ŒUVRE (FAÇON DUNE 2)
  // =========================================================================
  function initWikiMode() {
    $('btnWikiSearch').addEventListener('click', runWikiSearch);
    $('wikiQueryInput').addEventListener('keydown', e => {
      if (e.key === 'Enter') runWikiSearch();
    });

    document.querySelectorAll('.wiki-quick-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        $('wikiQueryInput').value = btn.dataset.query;
        $('wikiLangSelect').value = btn.dataset.lang || 'fr';
        runWikiSearch();
      });
    });

    $('btnWikiPasteConvert').addEventListener('click', () => {
      const text = $('wikiPasteArea').value.trim();
      if (!text) {
        showToast('Collez un résumé + distribution dans la zone hors-ligne.');
        return;
      }
      const res = E.parseTextToHappyScenar(text, { genre: $('wikiGenreSelect').value });
      setProject(res, `Fiche œuvre convertie en JSON : ${res.title}`);
      switchMode('review');
    });
  }

  async function runWikiSearch() {
    const q = $('wikiQueryInput').value.trim();
    const lang = $('wikiLangSelect').value;
    const status = $('wikiStatus');
    const resultsBox = $('wikiResults');

    if (!q) {
      status.textContent = 'Entrez un titre de film, roman ou série (ex. Dune, deuxième partie).';
      status.className = 'status-banner info';
      return;
    }

    status.textContent = `Recherche sur Wikipédia (${lang.toUpperCase()}) sans IA…`;
    status.className = 'status-banner info';
    resultsBox.innerHTML = '';

    try {
      const items = await W.searchWikipedia(q, lang);
      if (!items.length) {
        status.textContent = 'Aucun article trouvé. Essayez un autre titre ou utilisez la zone hors-ligne ci-dessous.';
        status.className = 'status-banner err';
        return;
      }
      status.textContent = `${items.length} article(s) trouvé(s). Cliquez sur « Extraire en JSON » pour convertir automatiquement le synopsis et la distribution.`;
      status.className = 'status-banner ok';

      resultsBox.innerHTML = items.map(it => `
        <div class="wiki-item">
          <div>
            <p class="wiki-item-title">${esc(it.title)}</p>
            <p class="wiki-item-snippet">${esc(it.snippet)}…</p>
          </div>
          <button class="btn btn-primary btn-sm wiki-import-btn" data-title="${esc(it.title)}" data-lang="${esc(it.lang)}">
            Extraire en JSON
          </button>
        </div>
      `).join('');

      resultsBox.querySelectorAll('.wiki-import-btn').forEach(btn => {
        btn.addEventListener('click', () => importSelectedWikiArticle(btn.dataset.title, btn.dataset.lang));
      });
    } catch (err) {
      status.textContent = `Accès réseau Wikipédia indisponible (${err.message}). Aucun souci : copiez-collez le résumé et la distribution dans la zone hors-ligne ci-dessous !`;
      status.className = 'status-banner err';
    }
  }

  async function importSelectedWikiArticle(title, lang) {
    const status = $('wikiStatus');
    status.textContent = `Téléchargement et découpage déterministe de « ${title} »…`;
    status.className = 'status-banner info';

    try {
      const article = await W.fetchWikipediaArticle(title, lang);
      const converted = W.convertWikiArticleToHappyScenar(article, $('wikiGenreSelect').value);
      $('wikiPasteArea').value = converted.assembledText;
      status.textContent = `« ${converted.state.title} » extrait (${converted.meta.castCount} personnages depuis la distribution, ${converted.state.locations.length} lieux, 12 étapes). Retouchez-le dans l'onglet Atelier ou exportez-le directement !`;
      status.className = 'status-banner ok';
      setProject(converted.state, `Œuvre Wikipédia exportable : ${converted.state.title}`);
    } catch (err) {
      status.textContent = `Erreur lors de la lecture de l'article : ${err.message}`;
      status.className = 'status-banner err';
    }
  }

  // =========================================================================
  // MODE 3 : FORGE PROCÉDURALE V2 & SYNTAXE EXPRESS (DSL)
  // =========================================================================
  function populateForgeV2Selects() {
    const fill = (id, dict, autoLabel) => {
      const sel = $(id);
      if (!sel) return;
      sel.innerHTML = `<option value="auto">${esc(autoLabel)}</option>`;
      Object.values(dict).forEach(item => {
        sel.innerHTML += `<option value="${esc(item.id)}">${esc(item.label)}</option>`;
      });
    };
    fill('forgePlotSelect', M.PLOTS, 'Aléatoire (8 moteurs)');
    fill('forgeTwistSelect', M.TWISTS, 'Aléatoire (8 twists)');
    fill('forgeToneSelect', M.TONES, 'Aléatoire (4 tonalités)');
    fill('forgeEndingSelect', M.ENDINGS, 'Aléatoire (4 fins)');
  }

  function currentForgeConfig() {
    return {
      genre: uiState.forgeGenre,
      plot: uiState.forgePlot,
      twist: uiState.forgeTwist,
      tone: uiState.forgeTone,
      ending: uiState.forgeEnding,
      density: uiState.forgeDensity,
      dialogueLevel: uiState.forgeDialogueLevel,
      seed: uiState.forgeSeed,
      charCount: uiState.forgeCharCount,
      locks: uiState.forgeLocks,
      previousSlots: uiState.forgeLastSlots
    };
  }

  function initForgeMode() {
    populateForgeV2Selects();

    $('forgeGenreSelect').addEventListener('change', () => {
      uiState.forgeGenre = $('forgeGenreSelect').value;
      uiState.forgeLastSlots = null;
      refreshForgePreview(true);
    });
    $('forgePlotSelect').addEventListener('change', () => {
      uiState.forgePlot = $('forgePlotSelect').value;
      refreshForgePreview(true);
    });
    $('forgeTwistSelect').addEventListener('change', () => {
      uiState.forgeTwist = $('forgeTwistSelect').value;
      refreshForgePreview(true);
    });
    $('forgeToneSelect').addEventListener('change', () => {
      uiState.forgeTone = $('forgeToneSelect').value;
      refreshForgePreview(true);
    });
    $('forgeEndingSelect').addEventListener('change', () => {
      uiState.forgeEnding = $('forgeEndingSelect').value;
      refreshForgePreview(true);
    });
    $('forgeDensitySelect').addEventListener('change', () => {
      uiState.forgeDensity = Number($('forgeDensitySelect').value) || 18;
      refreshForgePreview(true);
    });
    $('forgeDialogueSelect').addEventListener('change', () => {
      uiState.forgeDialogueLevel = $('forgeDialogueSelect').value || 'medium';
      refreshForgePreview(true);
    });
    $('forgeCharCount').addEventListener('change', () => {
      uiState.forgeCharCount = Number($('forgeCharCount').value) || 6;
      refreshForgePreview(true);
    });
    $('forgeSeedInput').addEventListener('change', () => {
      uiState.forgeSeed = Number($('forgeSeedInput').value) || 2049;
      refreshForgePreview(true);
    });

    $('btnForgeRoll').addEventListener('click', () => {
      uiState.forgeSeed = Math.floor(1000 + Math.random() * 89999);
      $('forgeSeedInput').value = uiState.forgeSeed;
      refreshForgePreview(true);
    });

    $('btnForgeUnlockAll').addEventListener('click', () => {
      Object.keys(uiState.forgeLocks).forEach(k => { uiState.forgeLocks[k] = false; });
      if (uiState.forgeLastSlots) renderForgeSlots(uiState.forgeLastSlots);
      showToast('Tous les blocs de la Forge sont déverrouillés.');
    });

    $('btnForgeApply').addEventListener('click', () => {
      const out = F.generateStory(currentForgeConfig());
      uiState.forgeLastSlots = out.slots;
      renderForgeSlots(out.slots);
      setProject(out.state, `Forge V2 #${out.seed} (${out.density} scènes · ${out.totalDialogueTurns} répliques) : ${out.state.title}`);
    });

    $('btnDslCompile').addEventListener('click', () => {
      const txt = $('dslTextarea').value.trim();
      if (!txt) return;
      const state = E.parseExpressDSL(txt);
      setProject(state, `Syntaxe Express compilée : ${state.title}`);
      switchMode('review');
    });
  }

  function refreshForgePreview(applyToProject) {
    $('forgeSeedInput').value = uiState.forgeSeed;
    const out = F.generateStory(currentForgeConfig());
    uiState.forgeLastSlots = out.slots;
    if ($('forgeComboBadge') && out.totalCombinations) {
      $('forgeComboBadge').textContent = `${(out.totalCombinations / 1e6).toFixed(0)}M+ combinaisons`;
    }
    renderForgeSlots(out.slots);
    if (applyToProject) {
      setProject(out.state, `Forge V2 #${out.seed} (${out.density} sc. · ${out.totalDialogueTurns} répliques) : ${out.state.title}`);
    }
  }

  function renderForgeSlots(slots) {
    const defs = [
      { key: 'title', label: 'Titre combinatoire', value: slots.title },
      { key: 'plot', label: "Moteur d'intrigue (Plot)", value: `${slots.plot.label} — ${slots.logline}` },
      { key: 'twist', label: 'Twist majeur (Étape 8)', value: slots.twist.label },
      { key: 'bond', label: 'Lien caché Héros ↔ Ombre', value: slots.bond.label },
      { key: 'tone', label: 'Tonalité & Sous-intrigue B', value: `${slots.tone.label} · ${slots.subplot.label}` },
      { key: 'ending', label: 'Type de fin', value: slots.ending.label },
      { key: 'casting', label: `Casting (${slots.chosenNames.length})`, value: slots.chosenNames.map(c => `${c.name} (${c.arch})`).join(' · ') },
      { key: 'locations', label: `Décors 3D (${slots.chosenLocs.length}) & Objets (${slots.chosenItems.length})`, value: `${slots.chosenLocs.map(l => l.name).join(' · ')} — Objets : ${slots.chosenItems.map(i => i.name).join(', ')}` }
    ];

    $('forgeSlotGrid').innerHTML = defs.map(d => {
      const locked = !!uiState.forgeLocks[d.key];
      return `
        <div class="slot-card">
          <div class="slot-head">
            <span class="slot-label">${esc(d.label)}</span>
            <button type="button" class="lock-btn ${locked ? 'locked' : ''}" data-slot="${d.key}">
              ${locked ? 'Verrouillé' : 'Libre'}
            </button>
          </div>
          <div class="slot-value">${esc(d.value)}</div>
        </div>
      `;
    }).join('');

    $('forgeSlotGrid').querySelectorAll('.lock-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.slot;
        uiState.forgeLocks[k] = !uiState.forgeLocks[k];
        renderForgeSlots(slots);
      });
    });
  }

  // =========================================================================
  // MODE 4 : ATELIER DE RETOUCHE & JSON BRUT
  // =========================================================================
  function initReviewMode() {
    document.querySelectorAll('.subtab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        uiState.reviewTab = btn.dataset.subtab;
        document.querySelectorAll('.subtab-btn').forEach(b => b.classList.toggle('active', b === btn));
        renderReviewPanel();
      });
    });
  }

  function renderReviewPanel() {
    const box = $('reviewContent');
    const p = uiState.project;
    if (!p) {
      box.innerHTML = '<div class="status-banner info">Aucun projet actif. Utilisez l’un des 3 générateurs pour créer votre JSON.</div>';
      return;
    }

    if (uiState.reviewTab === 'meta') renderReviewMeta(box, p);
    else if (uiState.reviewTab === 'chars') renderReviewChars(box, p);
    else if (uiState.reviewTab === 'world') renderReviewWorld(box, p);
    else if (uiState.reviewTab === 'scenes') renderReviewScenes(box, p);
    else if (uiState.reviewTab === 'json') renderReviewJson(box, p);
  }

  function renderReviewMeta(box, p) {
    const genreOpts = Object.values(D.GENRES).map(g => `<option value="${g.id}" ${p.genre === g.id ? 'selected' : ''}>${g.icon} ${esc(g.label)}</option>`).join('');

    const stepsHtml = D.HERO_STEPS.map(st => {
      const ans = (p.stepAnswers && p.stepAnswers[String(st.id)]) || { '0': '', '1': '' };
      return `
        <div class="step-row">
          <div class="step-row-head">
            <span class="step-row-title">${esc(st.title)}</span>
            <span class="tag">Acte ${st.act}</span>
          </div>
          <textarea rows="2" class="rev-step-input" data-step="${st.id}">${esc(ans['0'] || '')}</textarea>
        </div>
      `;
    }).join('');

    box.innerHTML = `
      <div class="form-grid-2 field-group">
        <div>
          <label class="field-label" for="revTitle">Titre du projet</label>
          <input type="text" id="revTitle" value="${esc(p.title)}">
        </div>
        <div>
          <label class="field-label" for="revGenre">Genre HappyScenar</label>
          <select id="revGenre">${genreOpts}</select>
        </div>
      </div>
      <div class="field-group">
        <label class="field-label" for="revLogline">Logline / Pitch</label>
        <textarea id="revLogline" rows="2">${esc(p.logline)}</textarea>
      </div>
      <div class="field-group">
        <label class="field-label" for="revTheme">Thème</label>
        <textarea id="revTheme" rows="2">${esc(p.theme)}</textarea>
      </div>
      <div class="field-group">
        <label class="field-label" for="revAiStyle">Style visuel (aiStyle)</label>
        <input type="text" id="revAiStyle" value="${esc(p.aiStyle)}">
      </div>
      <hr class="divider">
      <label class="field-label">Les 12 Étapes du Voyage du Héros (stepAnswers)</label>
      <div class="entity-list">${stepsHtml}</div>
    `;

    $('revTitle').addEventListener('input', e => { p.title = e.target.value; saveProjectLocal(); renderInspectorRail(); });
    $('revGenre').addEventListener('change', e => {
      p.genre = e.target.value;
      p.aiStyle = D.GENRES[p.genre].aiStyle;
      $('revAiStyle').value = p.aiStyle;
      p.moodboard = E.buildMoodboard(p.genre, p.locations);
      saveProjectLocal();
      renderInspectorRail();
    });
    $('revLogline').addEventListener('input', e => { p.logline = e.target.value; saveProjectLocal(); renderInspectorRail(); });
    $('revTheme').addEventListener('input', e => { p.theme = e.target.value; saveProjectLocal(); });
    $('revAiStyle').addEventListener('input', e => { p.aiStyle = e.target.value; saveProjectLocal(); });
    box.querySelectorAll('.rev-step-input').forEach(ta => {
      ta.addEventListener('input', e => {
        const sid = e.target.dataset.step;
        if (!p.stepAnswers[sid]) p.stepAnswers[sid] = { '0': '', '1': '' };
        p.stepAnswers[sid]['0'] = e.target.value;
        saveProjectLocal();
        renderInspectorRail();
      });
    });
  }

  function renderReviewChars(box, p) {
    const cards = (p.characters || []).map((c, idx) => {
      const col = D.ARCHETYPE_COLORS[c.archetype] || '#475569';
      const archOpts = D.ARCHETYPES.map(a => `<option value="${a}" ${c.archetype === a ? 'selected' : ''}>${esc(a)}</option>`).join('');
      return `
        <div class="entity-card">
          <div class="entity-card-head">
            <div class="entity-title-row">
              <span class="char-avatar-dot" style="background:${col}">${esc((c.name || '?')[0].toUpperCase())}</span>
              <input type="text" class="char-name-in" data-idx="${idx}" value="${esc(c.name)}" style="font-weight:700;">
            </div>
            <select class="char-arch-in" data-idx="${idx}" style="width:170px;">${archOpts}</select>
            <button type="button" class="btn btn-sm btn-danger char-del-btn" data-idx="${idx}">Suppr.</button>
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label">Apparence (alimente SP-Studio)</label>
              <textarea rows="2" class="char-field-in" data-idx="${idx}" data-field="appearance">${esc(c.appearance)}</textarea>
            </div>
            <div class="field-group">
              <label class="field-label">Désir (Want)</label>
              <textarea rows="2" class="char-field-in" data-idx="${idx}" data-field="want">${esc(c.want)}</textarea>
            </div>
            <div class="field-group">
              <label class="field-label">Blessure (Wound)</label>
              <textarea rows="2" class="char-field-in" data-idx="${idx}" data-field="wound">${esc(c.wound)}</textarea>
            </div>
            <div class="field-group">
              <label class="field-label">Mensonge / Secret</label>
              <textarea rows="2" class="char-field-in" data-idx="${idx}" data-field="secret">${esc(c.secret)}</textarea>
            </div>
          </div>
        </div>
      `;
    }).join('');

    box.innerHTML = `
      <div class="card-head">
        <p class="card-desc" style="margin:0;">Modifier l'apparence ou l'archétype met automatiquement à jour <code>spStudioConfig</code> et les prompts cinéma.</p>
        <button type="button" class="btn btn-sm btn-primary" id="btnAddChar">+ Ajouter un personnage</button>
      </div>
      <div class="entity-list">${cards}</div>
    `;

    $('btnAddChar').addEventListener('click', () => {
      const nextId = Math.max(200, ...p.characters.map(c => c.id || 200)) + 1;
      const tpl = D.ARCHETYPE_TEMPLATES['Allié'];
      const nc = Object.assign({
        id: nextId, name: `Personnage ${p.characters.length + 1}`, archetype: 'Allié', avatarSource: 'custom_sp',
        appearance: 'Nouveau personnage.', q_arch_1: '', q_arch_2: '', imagePrompt: '', videoPrompt: '', spStudioConfig: null, image: ''
      }, tpl);
      nc.spStudioConfig = E.inferSpStudioConfig(nc, p.genre, p.characters.length);
      Object.assign(nc, E.buildCharPrompts(nc, p.genre));
      p.characters.push(nc);
      saveProjectLocal();
      renderInspectorRail();
      renderReviewPanel();
    });

    box.querySelectorAll('.char-name-in').forEach(inp => {
      inp.addEventListener('input', e => {
        const c = p.characters[Number(e.target.dataset.idx)];
        c.name = e.target.value;
        Object.assign(c, E.buildCharPrompts(c, p.genre));
        saveProjectLocal();
        renderInspectorRail();
      });
    });

    box.querySelectorAll('.char-arch-in').forEach(sel => {
      sel.addEventListener('change', e => {
        const idx = Number(e.target.dataset.idx);
        const c = p.characters[idx];
        c.archetype = e.target.value;
        c.spStudioConfig = E.inferSpStudioConfig(c, p.genre, idx);
        Object.assign(c, E.buildCharPrompts(c, p.genre));
        saveProjectLocal();
        renderReviewPanel();
        renderInspectorRail();
      });
    });

    box.querySelectorAll('.char-field-in').forEach(ta => {
      ta.addEventListener('input', e => {
        const idx = Number(e.target.dataset.idx);
        const field = e.target.dataset.field;
        const c = p.characters[idx];
        c[field] = e.target.value;
        if (field === 'appearance') {
          c.spStudioConfig = E.inferSpStudioConfig(c, p.genre, idx);
          Object.assign(c, E.buildCharPrompts(c, p.genre));
        }
        saveProjectLocal();
      });
    });

    box.querySelectorAll('.char-del-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (p.characters.length <= 1) { showToast('Gardez au moins 1 personnage.'); return; }
        const removed = p.characters.splice(Number(btn.dataset.idx), 1)[0];
        const fallbackId = p.characters[0].id;
        Object.values(p.scenes || {}).flat().forEach(sc => {
          sc.characterIds = (sc.characterIds || []).filter(id => id !== removed.id);
          if (!sc.characterIds.length) sc.characterIds = [fallbackId];
        });
        (p.items || []).forEach(it => { if (it.ownerCharId === removed.id) it.ownerCharId = fallbackId; });
        p.selectedCharId = fallbackId;
        saveProjectLocal();
        renderInspectorRail();
        renderReviewPanel();
      });
    });
  }

  function renderReviewWorld(box, p) {
    const locCards = (p.locations || []).map((l, idx) => {
      const envOpts = D.S3D_ENVS.map(ev => `<option value="${ev.id}" ${(l.s3dPreset && l.s3dPreset.env) === ev.id ? 'selected' : ''}>${esc(ev.label)}</option>`).join('');
      const lightOpts = D.S3D_LIGHTS.map(li => `<option value="${li.id}" ${(l.s3dPreset && l.s3dPreset.light) === li.id ? 'selected' : ''}>${esc(li.label)}</option>`).join('');
      return `
        <div class="entity-card">
          <div class="entity-card-head">
            <select class="loc-prefix-in" data-idx="${idx}" style="width:92px;">
              <option value="INT." ${l.prefix === 'INT.' ? 'selected' : ''}>INT.</option>
              <option value="EXT." ${l.prefix === 'EXT.' ? 'selected' : ''}>EXT.</option>
              <option value="INT./EXT." ${l.prefix === 'INT./EXT.' ? 'selected' : ''}>INT./EXT.</option>
            </select>
            <input type="text" class="loc-name-in" data-idx="${idx}" value="${esc(l.name)}" style="font-weight:700;">
          </div>
          <div class="form-grid-2 field-group">
            <div>
              <label class="field-label">Environnement 3D (s3dPreset.env)</label>
              <select class="loc-env-in" data-idx="${idx}">${envOpts}</select>
            </div>
            <div>
              <label class="field-label">Éclairage 3D (s3dPreset.light)</label>
              <select class="loc-light-in" data-idx="${idx}">${lightOpts}</select>
            </div>
          </div>
          <label class="field-label">Description & Atmosphère</label>
          <textarea rows="2" class="loc-desc-in" data-idx="${idx}">${esc(l.description)}</textarea>
        </div>
      `;
    }).join('');

    const itemCards = (p.items || []).map((it, idx) => `
      <div class="entity-card">
        <div class="form-grid-2">
          <div>
            <label class="field-label">Objet #${idx + 1}</label>
            <input type="text" class="item-name-in" data-idx="${idx}" value="${esc(it.name)}">
          </div>
          <div>
            <label class="field-label">Catégorie</label>
            <input type="text" class="item-cat-in" data-idx="${idx}" value="${esc(it.category)}">
          </div>
        </div>
        <div style="margin-top:8px;">
          <label class="field-label">Enjeu narratif</label>
          <textarea rows="2" class="item-sig-in" data-idx="${idx}">${esc(it.significance)}</textarea>
        </div>
      </div>
    `).join('');

    const factCards = (p.canonFacts || []).map((f, idx) => `
      <div class="entity-card">
        <label class="field-label">Fait canonique (${esc(f.category)})</label>
        <input type="text" class="fact-title-in" data-idx="${idx}" value="${esc(f.title)}" style="margin-bottom:6px;font-weight:600;">
        <textarea rows="2" class="fact-det-in" data-idx="${idx}">${esc(f.details)}</textarea>
      </div>
    `).join('');

    box.innerHTML = `
      <label class="field-label">Lieux & Décors 3D (${p.locations.length})</label>
      <div class="entity-list" style="margin-bottom:18px;">${locCards}</div>
      <label class="field-label">Objets Clés (${p.items.length})</label>
      <div class="entity-list" style="margin-bottom:18px;">${itemCards || '<p class="card-desc">Aucun objet détecté.</p>'}</div>
      <label class="field-label">Faits Canoniques & Règles (${p.canonFacts.length})</label>
      <div class="entity-list">${factCards || '<p class="card-desc">Aucun fait canonique détecté.</p>'}</div>
    `;

    box.querySelectorAll('.loc-prefix-in').forEach(s => s.addEventListener('change', e => { p.locations[Number(e.target.dataset.idx)].prefix = e.target.value; saveProjectLocal(); }));
    box.querySelectorAll('.loc-name-in').forEach(i => i.addEventListener('input', e => {
      const l = p.locations[Number(e.target.dataset.idx)];
      l.name = e.target.value;
      Object.assign(l, E.buildLocPrompts(l, p.genre));
      saveProjectLocal();
    }));
    box.querySelectorAll('.loc-env-in').forEach(s => s.addEventListener('change', e => { p.locations[Number(e.target.dataset.idx)].s3dPreset.env = e.target.value; saveProjectLocal(); }));
    box.querySelectorAll('.loc-light-in').forEach(s => s.addEventListener('change', e => { p.locations[Number(e.target.dataset.idx)].s3dPreset.light = e.target.value; saveProjectLocal(); }));
    box.querySelectorAll('.loc-desc-in').forEach(t => t.addEventListener('input', e => { p.locations[Number(e.target.dataset.idx)].description = e.target.value; saveProjectLocal(); }));
    box.querySelectorAll('.item-name-in').forEach(i => i.addEventListener('input', e => { p.items[Number(e.target.dataset.idx)].name = e.target.value; saveProjectLocal(); }));
    box.querySelectorAll('.item-cat-in').forEach(i => i.addEventListener('input', e => { p.items[Number(e.target.dataset.idx)].category = e.target.value; saveProjectLocal(); }));
    box.querySelectorAll('.item-sig-in').forEach(t => t.addEventListener('input', e => { p.items[Number(e.target.dataset.idx)].significance = e.target.value; saveProjectLocal(); }));
    box.querySelectorAll('.fact-title-in').forEach(i => i.addEventListener('input', e => { p.canonFacts[Number(e.target.dataset.idx)].title = e.target.value; saveProjectLocal(); }));
    box.querySelectorAll('.fact-det-in').forEach(t => t.addEventListener('input', e => { p.canonFacts[Number(e.target.dataset.idx)].details = e.target.value; saveProjectLocal(); }));
  }

  function renderReviewScenes(box, p) {
    const rows = [];
    Object.keys(p.scenes || {}).sort((a, b) => Number(a) - Number(b)).forEach(stepKey => {
      (p.scenes[stepKey] || []).forEach((sc, sIdx) => {
        const stepObj = D.HERO_STEPS.find(s => String(s.id) === stepKey);
        const stepLabel = stepKey === '0' ? '0. Brouillon / Bonus' : (stepObj ? stepObj.short : `Étape ${stepKey}`);
        const beatOpts = D.BEAT_TYPES.map(b => `<option value="${b.id}" ${sc.beatType === b.id ? 'selected' : ''}>${esc(b.label)}</option>`).join('');
        rows.push(`
          <div class="entity-card">
            <div class="entity-card-head">
              <span class="tag tag-accent">${esc(stepLabel)}</span>
              <input type="text" class="sc-head-in" data-step="${stepKey}" data-idx="${sIdx}" value="${esc(sc.heading)}" style="font-weight:700;font-family:var(--font-mono);font-size:0.8rem;">
              <select class="sc-beat-in" data-step="${stepKey}" data-idx="${sIdx}" style="width:140px;">${beatOpts}</select>
            </div>
            <div class="form-grid-2">
              <div>
                <label class="field-label">Synopsis</label>
                <textarea rows="3" class="sc-syn-in" data-step="${stepKey}" data-idx="${sIdx}">${esc(sc.synopsis)}</textarea>
              </div>
              <div>
                <label class="field-label">Dialogue</label>
                <textarea rows="3" class="sc-dlg-in" data-step="${stepKey}" data-idx="${sIdx}" style="font-family:var(--font-mono);font-size:0.8rem;">${esc(sc.dialogue)}</textarea>
              </div>
            </div>
          </div>
        `);
      });
    });

    box.innerHTML = `<div class="entity-list">${rows.join('') || '<p class="card-desc">Aucune scène dans ce projet.</p>'}</div>`;

    box.querySelectorAll('.sc-head-in').forEach(i => i.addEventListener('input', e => { p.scenes[e.target.dataset.step][Number(e.target.dataset.idx)].heading = e.target.value; saveProjectLocal(); }));
    box.querySelectorAll('.sc-beat-in').forEach(s => s.addEventListener('change', e => { p.scenes[e.target.dataset.step][Number(e.target.dataset.idx)].beatType = e.target.value; saveProjectLocal(); }));
    box.querySelectorAll('.sc-syn-in').forEach(t => t.addEventListener('input', e => { p.scenes[e.target.dataset.step][Number(e.target.dataset.idx)].synopsis = e.target.value; saveProjectLocal(); }));
    box.querySelectorAll('.sc-dlg-in').forEach(t => t.addEventListener('input', e => { p.scenes[e.target.dataset.step][Number(e.target.dataset.idx)].dialogue = e.target.value; saveProjectLocal(); }));
  }

  function renderReviewJson(box, p) {
    const formatted = JSON.stringify(p, null, 2);
    const kb = (new Blob([formatted]).size / 1024).toFixed(1);
    box.innerHTML = `
      <div class="card-head">
        <div>
          <p class="card-desc" style="margin:0;">Aperçu exact du fichier JSON prêt à importer dans HappyScenar (<strong>${kb} Ko</strong>).</p>
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-sm" id="btnJsonCopyInline">Copier</button>
          <button type="button" class="btn btn-sm btn-primary" id="btnJsonDlInline">Télécharger .json</button>
        </div>
      </div>
      <pre class="json-viewer">${esc(formatted)}</pre>
    `;
    $('btnJsonCopyInline').addEventListener('click', copyCurrentJSON);
    $('btnJsonDlInline').addEventListener('click', exportCurrentJSON);
  }

  // =========================================================================
  // INSPECTEUR TEMPS RÉEL (BARRE LATÉRALE DROITE)
  // =========================================================================
  function renderInspectorRail() {
    const p = uiState.project;
    const val = E.validateHappyScenarState(p);

    $('healthScore').textContent = `${val.score} %`;
    $('healthFill').style.width = `${val.score}%`;

    $('statSteps').textContent = `${val.stats.steps}/12`;
    $('statChars').textContent = val.stats.chars;
    $('statLocs').textContent = val.stats.locs;
    $('statItems').textContent = val.stats.items;
    $('statFacts').textContent = val.stats.facts;
    $('statScenes').textContent = val.stats.scenes;

    $('reviewTabBadge').textContent = `${val.stats.scenes} sc.`;

    $('healthChecks').innerHTML = val.checks.map(ch => `
      <li class="check-item">
        <span class="check-dot ${ch.status}"></span>
        <span>${esc(ch.label)}</span>
      </li>
    `).join('');

    if (p) {
      const g = D.GENRES[p.genre] || D.GENRES.drama;
      $('previewTitle').textContent = p.title || 'Sans titre';
      $('previewMeta').innerHTML = `
        <span class="tag tag-accent">${g.icon} ${esc(g.label)}</span>
        <span class="tag ${val.valid ? 'tag-teal' : ''}">${val.valid ? 'Compatible HappyScenar' : 'À compléter'}</span>
      `;
      $('previewLogline').textContent = p.logline || 'Aucune logline définie.';
      $('previewPalette').innerHTML = (p.moodboard || []).map(m =>
        `<div class="palette-swatch" style="background:${esc(m.color)}" title="${esc(m.title)}"></div>`
      ).join('');
    }
  }

  // =========================================================================
  // EXPORT / COPIE / IMPORT JSON EXISTANT
  // =========================================================================
  async function exportCurrentJSON() {
    if (!uiState.project) {
      showToast('Aucun projet à exporter.');
      return;
    }
    const jsonStr = JSON.stringify(uiState.project, null, 2);
    const slug = (uiState.project.title || 'histoire')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '') || 'histoire';
    const defaultFileName = `${slug}_happyscenar.json`;

    // En mode Desktop (Tauri v2), ouvrir la boîte de dialogue système "Enregistrer sous"
    if (window.__TAURI__ && window.__TAURI__.dialog && window.__TAURI__.core) {
      try {
        const targetPath = await window.__TAURI__.dialog.save({
          defaultPath: defaultFileName,
          filters: [{ name: 'Projet HappyScenar JSON', extensions: ['json', 'happyscenar'] }]
        });
        if (!targetPath) return;
        await window.__TAURI__.core.invoke('write_text_file', { path: targetPath, content: jsonStr });
        showToast(`Enregistré : ${targetPath.split(/[\\/]/).pop()}`);
        return;
      } catch (_) {
        // Fallback navigateur ci-dessous
      }
    }

    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = defaultFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast(`Exporté : ${defaultFileName}`);
  }

  async function copyCurrentJSON() {
    if (!uiState.project) return;
    const jsonStr = JSON.stringify(uiState.project, null, 2);
    try {
      await navigator.clipboard.writeText(jsonStr);
      showToast('JSON HappyScenar copié dans le presse-papiers !');
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = jsonStr;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('JSON copié !');
    }
  }

  function handleExistingJsonUpload(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed.characters || !parsed.scenes) {
          showToast('Ce fichier JSON ne suit pas la structure HappyScenar.');
          return;
        }
        setProject(parsed, `JSON « ${parsed.title || file.name} » chargé pour édition !`);
        switchMode('review');
      } catch (err) {
        showToast('Fichier JSON invalide.');
      }
      event.target.value = '';
    };
    reader.readAsText(file);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
