/* HappyForge — js/pdf-importer.js
   Extracteur PDF 100 % côté client & SANS IA :
   - Moteur 1 : PDF.js (chargé à la demande si réseau disponible) avec reconstruction fidèle
     des lignes, paragraphes, en-têtes INT./EXT. et filtrage des numéros de page.
   - Moteur 2 (secours 100 % hors-ligne) : parseur PDF pur JS utilisant DecompressionStream
     (/FlateDecode) + lecture des flux BT/ET (Tj, TJ, Td, TD, T*, WinAnsi, octaux, hex, ToUnicode). */

window.HF_PDF = (function () {
  'use strict';

  const PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  const PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  let pdfjsPromise = null;

  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfjsPromise) return pdfjsPromise;
    pdfjsPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = PDFJS_CDN;
      script.async = true;
      script.onload = () => {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
          resolve(window.pdfjsLib);
        } else {
          reject(new Error('pdfjsLib introuvable'));
        }
      };
      script.onerror = () => reject(new Error('CDN PDF.js inaccessible'));
      document.head.appendChild(script);
    });
    return pdfjsPromise;
  }

  function isPageNumberLine(line) {
    const t = (line || '').trim();
    return /^(?:page\s*)?\d{1,4}\.?(?:\s*\/\s*\d{1,4})?$/i.test(t) || /^-\s*\d{1,4}\s*-$/.test(t);
  }

  // Reconstruit des lignes et paragraphes propres depuis les items positionnés PDF.js
  function reconstructPageLines(items) {
    if (!items || !items.length) return '';
    const positioned = items
      .filter(it => it && typeof it.str === 'string' && it.str.length > 0 && Array.isArray(it.transform))
      .map(it => ({
        str: it.str,
        x: it.transform[4],
        y: it.transform[5],
        h: Math.abs(it.height || it.transform[0] || 12) || 12,
        w: it.width || 0
      }));

    if (!positioned.length) return '';

    // Trier du haut vers le bas (Y décroissant), puis de gauche à droite (X croissant)
    positioned.sort((a, b) => {
      const dy = b.y - a.y;
      if (Math.abs(dy) > 3.2) return dy;
      return a.x - b.x;
    });

    // Regrouper par ligne
    const lines = [];
    let curLine = null;
    positioned.forEach(it => {
      if (!curLine || Math.abs(curLine.y - it.y) > Math.max(3.2, it.h * 0.4)) {
        if (curLine) lines.push(curLine);
        curLine = { y: it.y, h: it.h, items: [it] };
      } else {
        curLine.items.push(it);
      }
    });
    if (curLine) lines.push(curLine);

    const out = [];
    let prevY = null;
    let prevH = 12;

    lines.forEach((ln, idx) => {
      ln.items.sort((a, b) => a.x - b.x);
      let text = '';
      let lastEnd = null;
      ln.items.forEach(it => {
        if (lastEnd !== null) {
          const gap = it.x - lastEnd;
          if (gap > it.h * 0.18 && !text.endsWith(' ') && !it.str.startsWith(' ')) {
            text += ' ';
          }
        }
        text += it.str;
        lastEnd = it.x + (it.w || it.str.length * it.h * 0.45);
      });

      const trimmed = text.replace(/\s+/g, ' ').trim();
      if (!trimmed) return;
      // Filtrer numéros de page isolés en tout haut / tout bas de page
      if ((idx === 0 || idx === lines.length - 1) && isPageNumberLine(trimmed)) return;

      if (prevY !== null) {
        const gapY = prevY - ln.y;
        const threshold = Math.max(prevH, ln.h) * 1.55;
        if (gapY > threshold) out.push('');
      }
      out.push(trimmed);
      prevY = ln.y;
      prevH = ln.h;
    });

    return out.join('\n');
  }

  async function extractWithPdfJs(arrayBuffer, onProgress) {
    const pdfjsLib = await loadPdfJs();
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
    const pdf = await loadingTask.promise;
    const total = pdf.numPages;
    const pages = [];

    for (let i = 1; i <= total; i++) {
      if (typeof onProgress === 'function') onProgress(i, total, 'pdfjs');
      const page = await pdf.getPage(i);
      const tc = await page.getTextContent();
      const pageText = reconstructPageLines(tc.items);
      if (pageText.trim()) pages.push(pageText.trim());
    }

    return {
      text: pages.join('\n\n'),
      pageCount: total,
      engine: 'pdfjs'
    };
  }

  // =========================================================================
  // MOTEUR DE SECOURS 100 % HORS-LIGNE (PUR JS + DecompressionStream)
  // =========================================================================
  const WINANSI_EXTRA = {
    0x80: '\u20AC', 0x82: '\u201A', 0x83: '\u0192', 0x84: '\u201E', 0x85: '\u2026',
    0x86: '\u2020', 0x87: '\u2021', 0x88: '\u02C6', 0x89: '\u2030', 0x8A: '\u0160',
    0x8B: '\u2039', 0x8C: '\u0152', 0x8E: '\u017D', 0x91: '\u2018', 0x92: '\u2019',
    0x93: '\u201C', 0x94: '\u201D', 0x95: '\u2022', 0x96: '\u2013', 0x97: '\u2014',
    0x98: '\u02DC', 0x99: '\u2122', 0x9A: '\u0161', 0x9B: '\u203A', 0x9C: '\u0153',
    0x9E: '\u017E', 0x9F: '\u0178'
  };

  function byteToWinAnsi(b) {
    if (b >= 0x80 && b <= 0x9F && WINANSI_EXTRA[b]) return WINANSI_EXTRA[b];
    return String.fromCharCode(b);
  }

  function bytesToLatin1(bytes) {
    let out = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      out += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return out;
  }

  async function inflateBytes(u8) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('DecompressionStream indisponible');
    }
    for (const fmt of ['deflate', 'deflate-raw']) {
      try {
        const ds = new DecompressionStream(fmt);
        const writer = ds.writable.getWriter();
        writer.write(u8);
        writer.close();
        const ab = await new Response(ds.readable).arrayBuffer();
        return new Uint8Array(ab);
      } catch (_) {
        // essayer format suivant
      }
    }
    return null;
  }

  function decodePdfLiteralString(str, cmap) {
    let out = '';
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === '\\' && i + 1 < str.length) {
        const next = str[i + 1];
        if (next === 'n') { out += '\n'; i++; }
        else if (next === 'r') { out += '\r'; i++; }
        else if (next === 't') { out += '\t'; i++; }
        else if (next === 'b') { out += '\b'; i++; }
        else if (next === 'f') { out += '\f'; i++; }
        else if (next === '(' || next === ')' || next === '\\') { out += next; i++; }
        else if (next === '\r' || next === '\n') {
          i++;
          if (next === '\r' && str[i + 1] === '\n') i++;
        } else if (/[0-7]/.test(next)) {
          let oct = next;
          i++;
          if (i + 1 < str.length && /[0-7]/.test(str[i + 1])) { oct += str[++i]; }
          if (i + 1 < str.length && /[0-7]/.test(str[i + 1])) { oct += str[++i]; }
          const code = parseInt(oct, 8) & 0xFF;
          const hex2 = code.toString(16).toUpperCase().padStart(2, '0');
          out += (cmap && cmap[hex2]) ? cmap[hex2] : byteToWinAnsi(code);
        } else {
          out += next;
          i++;
        }
      } else {
        const code = str.charCodeAt(i) & 0xFF;
        const hex2 = code.toString(16).toUpperCase().padStart(2, '0');
        out += (cmap && cmap[hex2]) ? cmap[hex2] : byteToWinAnsi(code);
      }
    }
    return out;
  }

  function decodePdfHexString(hexRaw, cmap) {
    let hex = (hexRaw || '').replace(/\s+/g, '').toUpperCase();
    if (hex.length % 2 === 1) hex += '0';
    if (!hex) return '';

    // UTF-16BE BOM FEFF
    if (hex.startsWith('FEFF')) {
      let out = '';
      for (let i = 4; i + 3 < hex.length; i += 4) {
        out += String.fromCharCode(parseInt(hex.slice(i, i + 4), 16));
      }
      return out;
    }

    // Si CMap 2-octets (4 hex chars)
    if (cmap && hex.length % 4 === 0) {
      let hit4 = 0;
      let out4 = '';
      for (let i = 0; i < hex.length; i += 4) {
        const k = hex.slice(i, i + 4);
        if (cmap[k]) { out4 += cmap[k]; hit4++; }
        else { out4 += String.fromCharCode(parseInt(k, 16)); }
      }
      if (hit4 > 0) return out4;
    }

    let out = '';
    for (let i = 0; i < hex.length; i += 2) {
      const k = hex.slice(i, i + 2);
      if (cmap && cmap[k]) out += cmap[k];
      else out += byteToWinAnsi(parseInt(k, 16));
    }
    return out;
  }

  function parseToUnicodeCMap(streamStr, cmap) {
    if (!streamStr.includes('beginbfchar') && !streamStr.includes('beginbfrange')) return;
    // beginbfchar: <src> <dst>
    const charBlocks = streamStr.match(/beginbfchar([\s\S]*?)endbfchar/g) || [];
    charBlocks.forEach(blk => {
      const re = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
      let m;
      while ((m = re.exec(blk)) !== null) {
        const src = m[1].toUpperCase();
        const dstHex = m[2].toUpperCase();
        let ch = '';
        for (let i = 0; i + 3 < dstHex.length; i += 4) {
          ch += String.fromCharCode(parseInt(dstHex.slice(i, i + 4), 16));
        }
        if (ch) cmap[src] = ch;
      }
    });

    // beginbfrange: <start> <end> <dstStart>
    const rangeBlocks = streamStr.match(/beginbfrange([\s\S]*?)endbfrange/g) || [];
    rangeBlocks.forEach(blk => {
      const re = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
      let m;
      while ((m = re.exec(blk)) !== null) {
        const width = m[1].length;
        const start = parseInt(m[1], 16);
        const end = Math.min(start + 256, parseInt(m[2], 16));
        let dst = parseInt(m[3], 16);
        for (let code = start; code <= end; code++) {
          cmap[code.toString(16).toUpperCase().padStart(width, '0')] = String.fromCharCode(dst++);
        }
      }
    });
  }

  function extractTextOperatorsFromStream(content, cmap) {
    const btBlocks = content.match(/\bBT\b[\s\S]*?\bET\b/g);
    if (!btBlocks || !btBlocks.length) return '';

    const out = [];
    btBlocks.forEach(block => {
      let lineBuf = '';
      let i = 0;
      const len = block.length;

      function readLiteral() {
        i++; // skip '('
        let depth = 1;
        let res = '';
        while (i < len && depth > 0) {
          const c = block[i];
          if (c === '\\' && i + 1 < len) {
            res += c + block[i + 1];
            i += 2;
            continue;
          }
          if (c === '(') depth++;
          else if (c === ')') {
            depth--;
            if (depth === 0) { i++; break; }
          }
          res += c;
          i++;
        }
        return decodePdfLiteralString(res, cmap);
      }

      function readHex() {
        i++; // skip '<'
        let res = '';
        while (i < len && block[i] !== '>') res += block[i++];
        if (block[i] === '>') i++;
        return decodePdfHexString(res, cmap);
      }

      const tokens = [];
      while (i < len) {
        const c = block[i];
        if (/\s/.test(c)) { i++; continue; }
        if (c === '(') {
          tokens.push({ type: 'str', val: readLiteral() });
        } else if (c === '<' && block[i + 1] !== '<') {
          tokens.push({ type: 'str', val: readHex() });
        } else if (c === '[') {
          i++;
          const arr = [];
          while (i < len && block[i] !== ']') {
            if (/\s/.test(block[i])) { i++; continue; }
            if (block[i] === '(') arr.push({ type: 'str', val: readLiteral() });
            else if (block[i] === '<' && block[i + 1] !== '<') arr.push({ type: 'str', val: readHex() });
            else {
              let num = '';
              while (i < len && !/[\s\[\]()<>]/.test(block[i])) num += block[i++];
              const f = parseFloat(num);
              if (!isNaN(f)) arr.push({ type: 'num', val: f });
            }
          }
          if (block[i] === ']') i++;
          tokens.push({ type: 'arr', val: arr });
        } else {
          let word = '';
          while (i < len && !/[\s\[\]()<>]/.test(block[i])) word += block[i++];
          tokens.push({ type: 'op', val: word });
        }
      }

      for (let t = 0; t < tokens.length; t++) {
        const tok = tokens[t];
        if (tok.type !== 'op') continue;
        const op = tok.val;

        if (op === 'Tj' || op === "'" || op === '"') {
          if (op === "'" || op === '"') {
            if (lineBuf.trim()) out.push(lineBuf.trim());
            lineBuf = '';
          }
          const prev = tokens[t - 1];
          if (prev && prev.type === 'str') lineBuf += prev.val;
        } else if (op === 'TJ') {
          const prev = tokens[t - 1];
          if (prev && prev.type === 'arr') {
            prev.val.forEach(el => {
              if (el.type === 'str') lineBuf += el.val;
              else if (el.type === 'num' && el.val < -140 && !lineBuf.endsWith(' ')) lineBuf += ' ';
            });
          }
        } else if (op === 'T*') {
          if (lineBuf.trim()) out.push(lineBuf.trim());
          lineBuf = '';
        } else if (op === 'Td' || op === 'TD' || op === 'Tm') {
          const tyTok = op === 'Tm' ? tokens[t - 1] : tokens[t - 1];
          const ty = tyTok && tyTok.type === 'op' ? parseFloat(tyTok.val) : 0;
          if ((op === 'Td' || op === 'TD') && Math.abs(ty) > 2) {
            if (lineBuf.trim()) out.push(lineBuf.trim());
            if (Math.abs(ty) > 22) out.push('');
            lineBuf = '';
          } else if (op === 'Tm') {
            if (lineBuf.trim()) out.push(lineBuf.trim());
            lineBuf = '';
          }
        }
      }

      if (lineBuf.trim()) out.push(lineBuf.trim());
      out.push('');
    });

    return out
      .filter(ln => !isPageNumberLine(ln))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  async function extractWithNativeParser(arrayBuffer, onProgress) {
    const bytes = new Uint8Array(arrayBuffer);
    const rawStr = bytesToLatin1(bytes);
    const pageMatches = rawStr.match(/\/Type\s*\/Page\b(?!s)/g);
    const estPages = pageMatches ? pageMatches.length : 1;

    // Collecter tous les flux stream...endstream
    const streams = [];
    const reStream = /stream\r?\n/g;
    let m;
    while ((m = reStream.exec(rawStr)) !== null) {
      const start = m.index + m[0].length;
      const end = rawStr.indexOf('endstream', start);
      if (end === -1) break;
      const dictStart = Math.max(0, m.index - 450);
      const header = rawStr.slice(dictStart, m.index);
      const isFlate = /\/FlateDecode\b/.test(header);
      const isImage = /\/Subtype\s*\/Image\b/.test(header);
      if (!isImage) {
        streams.push({ start, end, isFlate });
      }
      reStream.lastIndex = end + 9;
    }

    const decodedStreams = [];
    const cmap = {};

    for (let idx = 0; idx < streams.length; idx++) {
      if (typeof onProgress === 'function' && idx % 4 === 0) {
        onProgress(Math.min(estPages, Math.ceil(((idx + 1) / Math.max(1, streams.length)) * estPages)), estPages, 'native');
      }
      const st = streams[idx];
      let sliceEnd = st.end;
      while (sliceEnd > st.start && (bytes[sliceEnd - 1] === 0x0A || bytes[sliceEnd - 1] === 0x0D)) sliceEnd--;
      const slice = bytes.subarray(st.start, sliceEnd);

      let textStream = '';
      if (st.isFlate) {
        const inflated = await inflateBytes(slice);
        if (inflated) textStream = bytesToLatin1(inflated);
      } else {
        textStream = bytesToLatin1(slice);
      }

      if (textStream) {
        parseToUnicodeCMap(textStream, cmap);
        decodedStreams.push(textStream);
      }
    }

    const chunks = [];
    decodedStreams.forEach(ds => {
      const extracted = extractTextOperatorsFromStream(ds, cmap);
      if (extracted) chunks.push(extracted);
    });

    return {
      text: chunks.join('\n\n').replace(/\n{3,}/g, '\n\n').trim(),
      pageCount: estPages,
      engine: 'native'
    };
  }

  // =========================================================================
  // POINT D'ENTRÉE PUBLIC
  // =========================================================================
  async function extractTextFromPDF(fileOrBuffer, onProgress) {
    const arrayBuffer = (fileOrBuffer instanceof ArrayBuffer)
      ? fileOrBuffer
      : await fileOrBuffer.arrayBuffer();

    let result = null;
    try {
      result = await extractWithPdfJs(arrayBuffer, onProgress);
    } catch (_) {
      result = await extractWithNativeParser(arrayBuffer, onProgress);
    }

    // Si PDF.js renvoie vide mais qu'un flux natif existe, tenter le secours
    if (!result || !result.text || result.text.trim().length < 10) {
      if (!result || result.engine !== 'native') {
        try {
          const fallback = await extractWithNativeParser(arrayBuffer, onProgress);
          if (fallback && fallback.text && fallback.text.trim().length > (result ? result.text.length : 0)) {
            result = fallback;
          }
        } catch (_) {}
      }
    }

    if (!result || !result.text || result.text.trim().length < 10) {
      throw new Error("Aucun texte sélectionnable détecté dans ce PDF (il s'agit peut-être d'un document scanné en image).");
    }

    return result;
  }

  return {
    extractTextFromPDF,
    extractWithNativeParser
  };
})();
