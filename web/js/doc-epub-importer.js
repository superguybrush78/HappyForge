/* HappyForge — js/doc-epub-importer.js
   Extracteur 100 % côté client, SANS IA et SANS dépendance externe (compatible file:// hors-ligne) :
   - .docx (Word OpenXML) via lecteur ZIP natif (DecompressionStream 'deflate-raw') + XML DOMParser
   - .epub (Ebook) via lecteur ZIP natif + lecture container.xml -> OPF (metadata + spine) -> chapitres XHTML
   - .doc (Word hérité) : support RTF intégré, HTML/XML Word, et extracteur binaire OLE2 (UTF-16LE / Win1252) */

window.HF_DOCS = (function () {
  'use strict';

  // =========================================================================
  // 1. LECTEUR ZIP PUR JS (ZERO DÉPENDANCE, UTILISE DecompressionStream)
  // =========================================================================
  async function inflateRaw(u8) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('DecompressionStream indisponible dans ce navigateur.');
    }
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    writer.write(u8);
    writer.close();
    const ab = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(ab);
  }

  function readUint16LE(dv, off) { return dv.getUint16(off, true); }
  function readUint32LE(dv, off) { return dv.getUint32(off, true); }

  async function unzipArchive(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const dv = new DataView(arrayBuffer);
    const td = new TextDecoder('utf-8');

    // Trouver End of Central Directory (signature 0x06054b50)
    let eocdOffset = -1;
    const minPos = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minPos; i--) {
      if (dv.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset === -1) {
      throw new Error('Archive ZIP invalide (signature EOCD introuvable).');
    }

    const totalEntries = readUint16LE(dv, eocdOffset + 10);
    const cdOffset = readUint32LE(dv, eocdOffset + 16);

    const files = new Map();
    let ptr = cdOffset;

    for (let idx = 0; idx < totalEntries; idx++) {
      if (ptr + 46 > bytes.length || dv.getUint32(ptr, true) !== 0x02014b50) break;
      const compression = readUint16LE(dv, ptr + 10);
      const compSize = readUint32LE(dv, ptr + 20);
      const nameLen = readUint16LE(dv, ptr + 28);
      const extraLen = readUint16LE(dv, ptr + 30);
      const commentLen = readUint16LE(dv, ptr + 32);
      const localHeaderOffset = readUint32LE(dv, ptr + 42);

      const fileName = td.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
      ptr += 46 + nameLen + extraLen + commentLen;

      if (fileName.endsWith('/')) continue;

      files.set(fileName, {
        name: fileName,
        compression,
        compSize,
        localHeaderOffset,
        async readBytes() {
          const lh = localHeaderOffset;
          if (dv.getUint32(lh, true) !== 0x04034b50) {
            throw new Error(`En-tête local ZIP invalide pour ${fileName}`);
          }
          const lhNameLen = readUint16LE(dv, lh + 26);
          const lhExtraLen = readUint16LE(dv, lh + 28);
          const dataStart = lh + 30 + lhNameLen + lhExtraLen;
          const compSlice = bytes.subarray(dataStart, dataStart + compSize);
          if (compression === 0) return compSlice;
          if (compression === 8) return await inflateRaw(compSlice);
          throw new Error(`Méthode de compression ZIP non supportée (${compression})`);
        },
        async readText() {
          const raw = await this.readBytes();
          return new TextDecoder('utf-8').decode(raw);
        }
      });
    }

    return files;
  }

  function decodeHtmlEntities(str) {
    return (str || '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)))
      .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
  }

  // =========================================================================
  // 2. EXTRACTEUR .DOCX (WORD OPENXML)
  // =========================================================================
  function parseDocxXml(xmlStr) {
    if (typeof DOMParser !== 'undefined') {
      const doc = new DOMParser().parseFromString(xmlStr, 'application/xml');
      const paras = Array.from(doc.getElementsByTagName('*')).filter(el => el.localName === 'p');
      const out = [];
      paras.forEach(p => {
        // Détecter style de titre
        const pStyle = Array.from(p.getElementsByTagName('*')).find(el => el.localName === 'pStyle');
        const styleVal = pStyle ? (pStyle.getAttribute('w:val') || pStyle.getAttribute('val') || '') : '';
        const isHeading = /^(heading|titre|title)/i.test(styleVal);

        let line = '';
        const nodes = Array.from(p.getElementsByTagName('*'));
        nodes.forEach(n => {
          if (n.localName === 't') line += n.textContent || '';
          else if (n.localName === 'tab') line += ' ';
          else if (n.localName === 'br' || n.localName === 'cr') line += '\n';
        });
        const clean = line.replace(/[ \t]+/g, ' ').trim();
        if (!clean) return;
        out.push(isHeading && clean.length < 90 ? `# ${clean}` : clean);
      });
      if (out.length) return out.join('\n\n');
    }

    // Fallback regex (utile aussi sous Node.js sans DOMParser)
    const pMatches = xmlStr.match(/<w:p\b[\s\S]*?<\/w:p>/g) || [];
    const lines = pMatches.map(p => {
      const texts = [];
      const reT = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:br\b[^>]*\/>/g;
      let m;
      while ((m = reT.exec(p)) !== null) {
        if (m[1] !== undefined) texts.push(decodeHtmlEntities(m[1]));
        else texts.push('\n');
      }
      return texts.join('').replace(/[ \t]+/g, ' ').trim();
    }).filter(Boolean);
    return lines.join('\n\n');
  }

  async function extractDocx(arrayBuffer) {
    const files = await unzipArchive(arrayBuffer);
    const docEntry = files.get('word/document.xml') || Array.from(files.values()).find(f => /word\/document\.xml$/i.test(f.name));
    if (!docEntry) {
      throw new Error('Fichier word/document.xml introuvable dans cette archive .docx.');
    }
    const xmlStr = await docEntry.readText();
    let title = '';
    const coreEntry = files.get('docProps/core.xml');
    if (coreEntry) {
      try {
        const coreXml = await coreEntry.readText();
        const tm = coreXml.match(/<dc:title[^>]*>([^<]+)<\/dc:title>/i);
        if (tm && tm[1].trim()) title = decodeHtmlEntities(tm[1].trim());
      } catch (_) {}
    }
    const text = parseDocxXml(xmlStr).trim();
    if (text.length < 10) throw new Error('Aucun texte exploitable détecté dans ce fichier .docx.');
    return { text, title, format: 'docx' };
  }

  // =========================================================================
  // 3. EXTRACTEUR .DOC (RTF / HTML-WORD / BINAIRE OLE2)
  // =========================================================================
  const WIN1252_MAP = {
    0x80: '\u20AC', 0x82: '\u201A', 0x83: '\u0192', 0x84: '\u201E', 0x85: '\u2026',
    0x86: '\u2020', 0x87: '\u2021', 0x88: '\u02C6', 0x89: '\u2030', 0x8A: '\u0160',
    0x8B: '\u2039', 0x8C: '\u0152', 0x8E: '\u017D', 0x91: '\u2018', 0x92: '\u2019',
    0x93: '\u201C', 0x94: '\u201D', 0x95: '\u2022', 0x96: '\u2013', 0x97: '\u2014',
    0x98: '\u02DC', 0x99: '\u2122', 0x9A: '\u0161', 0x9B: '\u203A', 0x9C: '\u0153',
    0x9E: '\u017E', 0x9F: '\u0178'
  };

  function decodeWin1252Byte(b) {
    if (b >= 0x80 && b <= 0x9F && WIN1252_MAP[b]) return WIN1252_MAP[b];
    return String.fromCharCode(b);
  }

  function parseRTF(rtfStr) {
    // Supprimer les groupes d'en-tête non textuels (fonttbl, colortbl, stylesheet, info, pict, object)
    let s = rtfStr.replace(/\r\n/g, '\n');
    const skipGroups = new Set(['fonttbl', 'colortbl', 'stylesheet', 'info', 'pict', 'object', 'header', 'footer', 'headerl', 'headerr', 'footerl', 'footerr', 'listtable', 'listoverridetable', 'rsidtbl', 'mmathPr', 'themedata', 'colorschememapping', 'latentstyles', 'datastore']);

    let out = '';
    let i = 0;
    const len = s.length;
    const stack = [{ skip: false, uc: 1 }];

    while (i < len) {
      const ch = s[i];
      const top = stack[stack.length - 1];

      if (ch === '{') {
        stack.push({ skip: top.skip, uc: top.uc });
        i++;
        continue;
      }
      if (ch === '}') {
        if (stack.length > 1) stack.pop();
        i++;
        continue;
      }
      if (ch === '\r' || ch === '\n') {
        i++;
        continue;
      }
      if (ch === '\\') {
        i++;
        if (i >= len) break;
        const c = s[i];
        if (c === '*' && s[i + 1] === '\\') {
          top.skip = true;
          i++;
          continue;
        }
        if (c === '\\' || c === '{' || c === '}') {
          if (!top.skip) out += c;
          i++;
          continue;
        }
        if (c === '~') { if (!top.skip) out += ' '; i++; continue; }
        if (c === '-') { i++; continue; }
        if (c === '_') { if (!top.skip) out += '-'; i++; continue; }
        if (c === '\n' || c === '\r') { if (!top.skip) out += '\n'; i++; continue; }
        if (c === "'" && i + 2 < len) {
          const hex = s.slice(i + 1, i + 3);
          const code = parseInt(hex, 16);
          if (!top.skip && !isNaN(code)) out += decodeWin1252Byte(code);
          i += 3;
          continue;
        }
        // Mot de contrôle \word[param]
        let word = '';
        while (i < len && /[a-zA-Z]/.test(s[i])) word += s[i++];
        let numStr = '';
        if (i < len && (s[i] === '-' || /[0-9]/.test(s[i]))) {
          if (s[i] === '-') numStr += s[i++];
          while (i < len && /[0-9]/.test(s[i])) numStr += s[i++];
        }
        if (i < len && s[i] === ' ') i++;

        if (skipGroups.has(word)) {
          top.skip = true;
        } else if (word === 'uc' && numStr) {
          top.uc = Math.max(0, parseInt(numStr, 10) || 1);
        } else if (word === 'u' && numStr) {
          let code = parseInt(numStr, 10);
          if (code < 0) code += 65536;
          if (!top.skip) out += String.fromCharCode(code);
          // Sauter les caractères de repli ANSI (uc)
          for (let k = 0; k < top.uc && i < len; k++) {
            if (s[i] === '\\' && s[i + 1] === "'") i += 4;
            else if (s[i] !== '{' && s[i] !== '}') i++;
          }
        } else if (!top.skip) {
          if (word === 'par' || word === 'line') out += '\n';
          else if (word === 'tab') out += ' ';
          else if (word === 'emdash') out += '—';
          else if (word === 'endash') out += '–';
          else if (word === 'lquote') out += '‘';
          else if (word === 'rquote') out += '’';
          else if (word === 'ldblquote') out += '« ';
          else if (word === 'rdblquote') out += ' »';
        }
        continue;
      }

      if (!top.skip) out += ch;
      i++;
    }

    return out
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function extractTextFromHtml(htmlStr) {
    if (typeof DOMParser !== 'undefined') {
      const doc = new DOMParser().parseFromString(htmlStr, 'text/html');
      doc.querySelectorAll('script, style, nav, head, noscript').forEach(el => el.remove());
      const blocks = Array.from(doc.querySelectorAll('h1, h2, h3, h4, p, li, blockquote, div'));
      const seenText = new Set();
      const out = [];
      blocks.forEach(el => {
        // Éviter les divs conteneurs qui renferment déjà des <p>/<h1>
        if (el.tagName === 'DIV' && el.querySelector('p, h1, h2, h3, div')) return;
        const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!txt || txt.length < 2 || seenText.has(txt)) return;
        seenText.add(txt);
        if (/^H[1-3]$/.test(el.tagName) && txt.length < 100) out.push(`# ${txt}`);
        else out.push(txt);
      });
      if (out.length) return out.join('\n\n');
    }

    // Fallback regex
    return decodeHtmlEntities(
      htmlStr
        .replace(/<(script|style|head|nav)[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<\/(p|div|h[1-6]|li|br|tr)>/gi, '\n')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, ' ')
    )
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function isReadableChar(code) {
    if (code === 0x09 || code === 0x0A || code === 0x0D) return true;
    if (code >= 0x20 && code <= 0x7E) return true;
    if (code >= 0xA0 && code <= 0x024F) return true; // Latin-1 Supplement + Extended (accents FR/EU)
    if (code === 0x2013 || code === 0x2014 || code === 0x2018 || code === 0x2019 || code === 0x201C || code === 0x201D || code === 0x2026 || code === 0x20AC) return true;
    return false;
  }

  function extractBinaryOleDoc(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);

    // 1) Tenter extraction de runs UTF-16LE (Word 97-2003 stocke souvent le texte Unicode en UTF-16LE)
    const utf16Runs = [];
    let cur = '';
    for (let i = 0; i + 1 < bytes.length; i += 2) {
      const code = bytes[i] | (bytes[i + 1] << 8);
      if (isReadableChar(code)) {
        cur += (code === 0x0D) ? '\n' : String.fromCharCode(code);
      } else {
        if (cur.trim().length >= 24) utf16Runs.push(cur.trim());
        cur = '';
      }
    }
    if (cur.trim().length >= 24) utf16Runs.push(cur.trim());

    // Filtrer les métadonnées OLE internes (Root Entry, WordDocument, Normal, Times New Roman, etc.)
    const noiseRe = /^(Root Entry|WordDocument|1Table|0Table|SummaryInformation|DocumentSummaryInformation|CompObj|Microsoft Word|Normal|Heading|Times New Roman|Calibri|Cambria|Arial|Cambria Math|Tahoma|Hyperlink|bjbj)/i;
    const cleanRuns = (arr) => arr
      .map(s => s.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]+/g, '').replace(/[ \t]+/g, ' ').trim())
      .filter(s => s.length >= 20 && !noiseRe.test(s) && /[a-zA-Zà-öø-ÿ]{4,}/.test(s) && /\s/.test(s));

    const u16Clean = cleanRuns(utf16Runs);

    // 2) Tenter extraction de runs Windows-1252 (Word 97-2003 stocke le latin pur en 8-bit compressé)
    const ansiRuns = [];
    let curA = '';
    for (let i = 0; i < bytes.length; i++) {
      const b = bytes[i];
      if (b === 0x0D || b === 0x0A || b === 0x09 || (b >= 0x20 && b <= 0x7E) || (b >= 0xC0 && b <= 0xFF) || (b >= 0x80 && b <= 0x9F && WIN1252_MAP[b]) || b === 0xAB || b === 0xBB) {
        curA += (b === 0x0D) ? '\n' : decodeWin1252Byte(b);
      } else {
        if (curA.trim().length >= 24) ansiRuns.push(curA.trim());
        curA = '';
      }
    }
    if (curA.trim().length >= 24) ansiRuns.push(curA.trim());
    const ansiClean = cleanRuns(ansiRuns);

    const u16Text = u16Clean.join('\n\n');
    const ansiText = ansiClean.join('\n\n');
    const best = u16Text.length >= ansiText.length * 0.7 && u16Text.length > 0 ? u16Text : ansiText;

    return best.replace(/\n{3,}/g, '\n\n').trim();
  }

  async function extractDoc(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    // Si c'est en fait un ZIP (.docx renommé en .doc)
    if (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4B && bytes[2] === 0x03 && bytes[3] === 0x04) {
      return await extractDocx(arrayBuffer);
    }

    const headAscii = new TextDecoder('latin1').decode(bytes.subarray(0, Math.min(512, bytes.length))).trim();

    // Si c'est un RTF sauvegardé en .doc
    if (headAscii.startsWith('{\\rtf')) {
      const fullStr = new TextDecoder('latin1').decode(bytes);
      const text = parseRTF(fullStr);
      if (text.length < 10) throw new Error('Contenu RTF vide dans ce fichier .doc.');
      return { text, title: '', format: 'doc (RTF)' };
    }

    // Si c'est un HTML / Word XML sauvegardé en .doc
    if (/^<(?:!doctype|html|\?xml)/i.test(headAscii)) {
      const fullStr = new TextDecoder('utf-8').decode(bytes);
      const text = extractTextFromHtml(fullStr);
      if (text.length < 10) throw new Error('Contenu HTML/XML vide dans ce fichier .doc.');
      return { text, title: '', format: 'doc (HTML)' };
    }

    // Si c'est un Word binaire OLE2 (D0 CF 11 E0) ou texte brut
    const isOle2 = bytes.length >= 4 && bytes[0] === 0xD0 && bytes[1] === 0xCF && bytes[2] === 0x11 && bytes[3] === 0xE0;
    const text = isOle2
      ? extractBinaryOleDoc(arrayBuffer)
      : new TextDecoder('utf-8').decode(bytes).trim();

    if (text.length < 15) {
      throw new Error("Impossible d'extraire du texte lisible de ce fichier .doc binaire. Essayez de l'enregistrer en .docx ou .pdf.");
    }
    return { text, title: '', format: isOle2 ? 'doc (OLE2)' : 'doc' };
  }

  // =========================================================================
  // 4. EXTRACTEUR .EPUB (LIVRE NUMÉRIQUE)
  // =========================================================================
  function resolveZipPath(baseDir, relPath) {
    const cleanRel = decodeURIComponent((relPath || '').split('#')[0].trim());
    if (!baseDir) return cleanRel.replace(/^\/+/, '');
    const parts = (baseDir + '/' + cleanRel).split('/');
    const stack = [];
    parts.forEach(p => {
      if (!p || p === '.') return;
      if (p === '..') stack.pop();
      else stack.push(p);
    });
    return stack.join('/');
  }

  async function extractEpub(arrayBuffer, onProgress) {
    const files = await unzipArchive(arrayBuffer);

    // 1) Localiser le fichier .opf via META-INF/container.xml
    let opfPath = '';
    const container = files.get('META-INF/container.xml');
    if (container) {
      const cXml = await container.readText();
      const fm = cXml.match(/full-path\s*=\s*["']([^"']+)["']/i);
      if (fm) opfPath = fm[1].trim();
    }
    if (!opfPath) {
      const anyOpf = Array.from(files.keys()).find(k => /\.opf$/i.test(k));
      if (anyOpf) opfPath = anyOpf;
    }

    let title = '';
    let chapterPaths = [];

    if (opfPath && files.has(opfPath)) {
      const opfXml = await files.get(opfPath).readText();
      const opfDir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/')) : '';

      const tm = opfXml.match(/<dc:title[^>]*>([\s\S]*?)<\/dc:title>/i);
      if (tm) title = decodeHtmlEntities(tm[1].replace(/<[^>]+>/g, '').trim());

      // Construire le manifest id -> href
      const manifest = new Map();
      const itemRe = /<item\b([^>]+)>/gi;
      let im;
      while ((im = itemRe.exec(opfXml)) !== null) {
        const attrs = im[1];
        const idM = attrs.match(/\bid\s*=\s*["']([^"']+)["']/i);
        const hrefM = attrs.match(/\bhref\s*=\s*["']([^"']+)["']/i);
        const typeM = attrs.match(/\bmedia-type\s*=\s*["']([^"']+)["']/i);
        if (idM && hrefM) {
          manifest.set(idM[1], {
            href: resolveZipPath(opfDir, hrefM[1]),
            mediaType: typeM ? typeM[1] : ''
          });
        }
      }

      // Lire l'ordre de lecture depuis <spine>
      const spineRe = /<itemref\b[^>]*\bidref\s*=\s*["']([^"']+)["'][^>]*>/gi;
      let sm;
      while ((sm = spineRe.exec(opfXml)) !== null) {
        const entry = manifest.get(sm[1]);
        if (entry && (!entry.mediaType || /html|xml/i.test(entry.mediaType))) {
          chapterPaths.push(entry.href);
        }
      }
    }

    // Secours : si spine vide, prendre tous les fichiers .xhtml/.html triés
    if (!chapterPaths.length) {
      chapterPaths = Array.from(files.keys())
        .filter(k => /\.(xhtml|html|htm)$/i.test(k) && !/toc|nav/i.test(k))
        .sort();
    }

    const chapters = [];
    const total = chapterPaths.length;
    for (let i = 0; i < total; i++) {
      if (typeof onProgress === 'function') onProgress(i + 1, total);
      const path = chapterPaths[i];
      const entry = files.get(path) || Array.from(files.values()).find(f => f.name.toLowerCase() === path.toLowerCase());
      if (!entry) continue;
      const html = await entry.readText();
      const text = extractTextFromHtml(html);
      // Ignorer les pages techniques quasi vides (couverture / copyright 1 ligne)
      if (text.length >= 60) {
        chapters.push(text);
      }
    }

    if (!chapters.length) {
      throw new Error('Aucun chapitre texte trouvé dans ce fichier .epub.');
    }

    return {
      text: chapters.join('\n\n'),
      title,
      chapterCount: chapters.length,
      format: 'epub'
    };
  }

  // =========================================================================
  // POINT D'ENTRÉE PUBLIC
  // =========================================================================
  async function extractDocument(fileOrBuffer, fileName, onProgress) {
    const ab = (fileOrBuffer instanceof ArrayBuffer)
      ? fileOrBuffer
      : await fileOrBuffer.arrayBuffer();
    const lower = (fileName || (fileOrBuffer && fileOrBuffer.name) || '').toLowerCase();

    if (lower.endsWith('.docx')) return await extractDocx(ab);
    if (lower.endsWith('.doc')) return await extractDoc(ab);
    if (lower.endsWith('.epub')) return await extractEpub(ab, onProgress);
    throw new Error(`Format de document non pris en charge : ${fileName}`);
  }

  return {
    extractDocument,
    extractDocx,
    extractDoc,
    extractEpub
  };
})();
