# HappyForge — Convertisseur & Forge Procédurale Story-to-JSON (100 % Sans IA)

Atelier compagnon **Web (HTML / CSS / JS)** et **Desktop (Tauri v2 : macOS, Windows, Linux)**, 100 % déterministe, local-first et sans IA, permettant d'exporter des fichiers `.json` directement compatibles avec **HappyScenar**.

## Les 4 modes intégrés

1. **Parseur Documents, PDF & Scénarios** :
   - **Formats supportés** : `.pdf` (PDF.js + moteur natif hors-ligne `/FlateDecode`), **Word** (`.docx` OpenXML, `.doc` RTF / HTML / binaire OLE2), **Ebook** (`.epub`), **Scénario** (`.fountain`, `.fdx` Final Draft XML), **Texte** (`.txt`, `.md`) ou `.json` HappyScenar existant.
   - Détection automatique du genre, extraction des personnages (`spStudioConfig`), lieux (`s3dPreset`), objets, faits canoniques, dialogues et répartition sur les 12 étapes du Voyage du Héros.
2. **Import Œuvre & Wikipédia (façon Dune 2)** :
   - Recherche directe sur l'API publique Wikipédia FR/EN (zéro clé API, zéro IA), extraction du synopsis et des noms de personnages depuis la distribution, plus un mode 100 % hors-ligne par copier-coller.
3. **Forge Procédurale V2 — Architecte Dramatique (+28M combinaisons)** :
   - Croise **8 genres × 8 moteurs d'intrigue (Plots) × 8 twists Acte II × 6 liens Héros/Ombre × 4 tonalités × 4 types de fins × 13 / 18 / 24 scènes** (intrigues A + B), avec graine reproductible (`seed`), verrous par bloc et compilateur de **Syntaxe Express (DSL)**.
4. **Atelier de Retouche & Validateur HappyScenar** :
   - Édition rapide avant export, synchronisation automatique `spStudioConfig` / `s3dPreset` / prompts cinéma, vérification d'intégrité des IDs (`0–100 %`) et export `.json` en 1 clic (boîte de dialogue système en mode Desktop).

## Structure du projet

```
HappyForge/
├── index.html                        # Version Web (ouvrable directement)
├── css/style.css                     # Feuille de style (Papier Clair / Studio Sombre)
├── js/
│   ├── data-banks.js                 # Schéma HappyScenar, 8 genres, 12 étapes, lexiques
│   ├── parser-engine.js              # Parseur universel + validateur HappyScenar
│   ├── pdf-importer.js               # Extracteur PDF (PDF.js + secours natif hors-ligne)
│   ├── doc-epub-importer.js          # Extracteur .docx, .doc (RTF/HTML/OLE2) & .epub
│   ├── wiki-importer.js              # Importateur Wikipédia FR/EN sans IA
│   ├── forge-matrices.js             # Matrices dramatiques V2 (plots, twists, fins, tonalités)
│   ├── procedural-forge.js           # Moteur combinatoire V2 reproductible par graine
│   └── app-ui.js                     # Contrôleur UI + pont natif Tauri Desktop
├── dist/happyforge_standalone.html   # Version Web 1-fichier autonome portable (file://)
├── web/                              # Copie synchronisée pour Tauri Desktop
├── src-tauri/                        # Application Desktop Tauri v2 (macOS, Windows, Linux)
├── scripts/
│   ├── build_singlefile.py           # Recompile dist/happyforge_standalone.html
│   └── sync_web.py                   # Synchronise web/ et recompile le fichier autonome
└── .github/workflows/
    ├── build-desktop.yml             # Build automatique macOS Universal, Windows, Linux
    └── deploy-web.yml                # Déploiement Web sur GitHub Pages
```

## Lancer la version Web

- **Ouverture directe** : double-cliquez sur `index.html` ou `dist/happyforge_standalone.html`.
- **Serveur local** :
  ```bash
  python3 -m http.server 8787
  ```
- **Recompiler le fichier autonome** :
  ```bash
  python3 scripts/sync_web.py
  ```

## Lancer / Compiler la version Desktop (Tauri v2)

Prérequis : Node.js 22+ et Rust (`rustup`).

```bash
npm install
npm run dev      # Lance l'application Desktop en développement
npm run build    # Compile l'installateur natif (.dmg / .exe / .msi / .AppImage / .deb)
```

Vous pouvez aussi déclencher la compilation multiplateforme directement depuis l'onglet **Actions → Build HappyForge Desktop** sur GitHub (ou en poussant un tag `v1.0.0`).
