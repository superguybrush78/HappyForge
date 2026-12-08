/* HappyForge — js/wiki-importer.js
   Importateur Wikipédia FR/EN (API publique MediaWiki avec origin=*, ZÉRO IA, ZÉRO clé API)
   + Parseur dédié aux articles encyclopédiques (Synopsis / Distribution / Personnages) */

window.HF_WIKI = (function () {
  'use strict';

  const E = window.HF_ENGINE;

  async function searchWikipedia(query, lang = 'fr') {
    const q = (query || '').trim();
    if (!q) return [];
    const safeLang = lang === 'en' ? 'en' : 'fr';
    const url = `https://${safeLang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=6&utf8=1&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return (data.query && data.query.search ? data.query.search : []).map(item => ({
      pageid: item.pageid,
      title: item.title,
      snippet: (item.snippet || '').replace(/<[^>]+>/g, ''),
      lang: safeLang
    }));
  }

  async function fetchWikipediaArticle(title, lang = 'fr') {
    const safeLang = lang === 'en' ? 'en' : 'fr';
    const url = `https://${safeLang}.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&exsectionformat=wiki&titles=${encodeURIComponent(title)}&utf8=1&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const pages = (data.query && data.query.pages) ? Object.values(data.query.pages) : [];
    const page = pages[0];
    if (!page || page.missing) throw new Error('Article introuvable.');
    return {
      title: page.title,
      extract: page.extract || '',
      lang: safeLang
    };
  }

  function splitWikiSections(extract) {
    const sections = { intro: '' };
    const lines = (extract || '').replace(/\r\n/g, '\n').split('\n');
    let curKey = 'intro';
    const buf = { intro: [] };

    lines.forEach(line => {
      const m = line.match(/^={2,4}\s*([^=]+?)\s*={2,4}$/);
      if (m) {
        curKey = m[1].trim().toLowerCase();
        if (!buf[curKey]) buf[curKey] = [];
      } else {
        if (!buf[curKey]) buf[curKey] = [];
        buf[curKey].push(line);
      }
    });

    Object.keys(buf).forEach(k => {
      sections[k] = buf[k].join('\n').trim();
    });
    return sections;
  }

  function parseWikiCastLines(castText, lang) {
    const lines = (castText || '').split('\n').map(l => l.trim()).filter(Boolean);
    const chars = [];
    const seen = new Set();

    lines.forEach(raw => {
      const line = raw.replace(/^[-*•]\s*/, '').replace(/\([^)]*VF[^)]*\)/gi, '').replace(/\([^)]*VQ[^)]*\)/gi, '').trim();
      if (line.length < 4 || line.length > 220) return;

      let charName = '';
      let desc = '';

      if (lang === 'en') {
        // Ex: "Timothée Chalamet as Paul Atreides, the exiled Duke..."
        const mEn = line.match(/^[^:–—]{2,45}\s+as\s+([^,.:;()]{2,45})(?:[,.:;–—-]\s*(.+))?$/i);
        if (mEn) {
          charName = mEn[1].trim();
          desc = (mEn[2] || '').trim();
        }
      }

      if (!charName) {
        // Ex FR: "Timothée Chalamet : Paul Atréides / Muad'Dib, jeune duc..."
        const mFr = line.match(/^[^:]{2,45}\s*:\s*([^,;()–—]{2,45})(?:[,;–—-]\s*(.+))?$/);
        if (mFr) {
          charName = mFr[1].trim().replace(/^le\s+|^la\s+|^l'/i, m => m);
          desc = (mFr[2] || '').trim();
        }
      }

      if (charName) {
        // Nettoyer les éventuels "rôle de..." ou doubles noms
        charName = charName.replace(/^(?:rôle de|dans le rôle de)\s+/i, '').trim();
        const key = charName.toLowerCase();
        if (charName.length >= 2 && charName.length <= 42 && !seen.has(key) && !/^(voix|caméo|figuration|lui-même|elle-même)$/i.test(key)) {
          seen.add(key);
          chars.push({ name: charName, description: desc || `Personnage issu de la distribution officielle (${charName}).` });
        }
      }
    });

    return chars.slice(0, 8);
  }

  function convertWikiArticleToHappyScenar(article, forcedGenre = '') {
    const sections = splitWikiSections(article.extract || '');
    const keys = Object.keys(sections);

    // Trouver la meilleure section Synopsis / Résumé / Plot
    const plotKeys = keys.filter(k => /(synopsis|r[eé]sum[eé]|intrigue|histoire|sc[eé]nario|argument|plot|story)/i.test(k));
    const plotText = plotKeys.length
      ? plotKeys.map(k => sections[k]).join('\n\n')
      : sections.intro;

    // Trouver la section Distribution / Personnages / Cast
    const castKeys = keys.filter(k => /(distribution|personnages|fiche technique|cast|characters)/i.test(k));
    const castRaw = castKeys.map(k => sections[k]).join('\n');
    const parsedCast = parseWikiCastLines(castRaw, article.lang);

    // Construire un document structuré propre que le parseur universel transforme en JSON complet
    const introFirst = (sections.intro || '').split('\n').filter(Boolean)[0] || '';
    const cleanTitle = (article.title || 'ŒUVRE IMPORTÉE').replace(/\s*\([^)]*\)\s*$/, '').trim();

    let assembled = `TITRE : ${cleanTitle}\n`;
    if (forcedGenre) assembled += `GENRE : ${forcedGenre}\n`;
    if (introFirst) assembled += `LOGLINE : ${E.truncate(introFirst, 230)}\n`;
    assembled += `\nRÉSUMÉ :\n${plotText || sections.intro}\n`;

    if (parsedCast.length) {
      assembled += `\nDISTRIBUTION :\n`;
      parsedCast.forEach(c => {
        assembled += `- ${c.name} : ${c.description}\n`;
      });
    }

    return {
      assembledText: assembled,
      state: E.parseTextToHappyScenar(assembled, { title: cleanTitle, genre: forcedGenre }),
      meta: {
        plotSections: plotKeys,
        castCount: parsedCast.length
      }
    };
  }

  return {
    searchWikipedia,
    fetchWikipediaArticle,
    convertWikiArticleToHappyScenar
  };
})();
