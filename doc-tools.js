/*
 * Lunexia — Document tools (doc-tools.js)
 *
 * Pure, testable utilities for the Documents area: word counting,
 * sanitizing, text/Markdown conversion, find & replace, printable
 * A4 export, tables, outline extraction and page style presets.
 *
 * Browser: exposes window.LunexiaDoc (load after the main script).
 * Node:    exposes module.exports when available (no DOM required;
 *          DOM is used opportunistically for findReplace/outline).
 */
(function (root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.LunexiaDoc = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function (root) {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                       */
  /* ------------------------------------------------------------------ */

  function toStr(v) { return v == null ? '' : String(v); }

  function escapeHtml(s) {
    return toStr(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function escapeAttr(s) {
    return escapeHtml(s).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var NAMED_ENTITIES = {
    amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
    copy: '©', reg: '®', trade: '™', hellip: '…', mdash: '—', ndash: '–',
    laquo: '«', raquo: '»', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”',
    ccedil: 'ç', Ccedil: 'Ç', atilde: 'ã', Atilde: 'Ã', otilde: 'õ', Otilde: 'Õ',
    aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú',
    Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú',
    agrave: 'à', Agrave: 'À', acirc: 'â', ecirc: 'ê', ocirc: 'ô',
    Acirc: 'Â', Ecirc: 'Ê', Ocirc: 'Ô', uuml: 'ü', deg: '°', middot: '·',
    bull: '•', euro: '€', pound: '£', yen: '¥', cent: '¢', sect: '§'
  };

  function decodeEntities(s) {
    return toStr(s).replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]+);/g, function (m, body) {
      if (body.charAt(0) === '#') {
        var code = (body.charAt(1) === 'x' || body.charAt(1) === 'X')
          ? parseInt(body.slice(2), 16)
          : parseInt(body.slice(1), 10);
        if (isFinite(code) && code > 0 && code <= 0x10FFFF) {
          try { return String.fromCodePoint(code); } catch (e) { return m; }
        }
        return m;
      }
      return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, body)
        ? NAMED_ENTITIES[body] : m;
    });
  }

  function looksLikeHtml(s) {
    return /<\/?[a-zA-Z][^>]*>/.test(toStr(s));
  }

  function slugify(text) {
    var slug = toStr(text)
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return slug || 'secao';
  }

  function escapeRegExp(s) {
    return toStr(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function currentLang(explicit) {
    if (explicit) return String(explicit);
    try {
      if (root && root.localStorage) {
        var saved = root.localStorage.getItem('lunexia.lang');
        if (saved) return saved;
      }
    } catch (e) { /* storage unavailable */ }
    return 'pt-BR';
  }

  /* ------------------------------------------------------------------ */
  /* URL / style safety                                                  */
  /* ------------------------------------------------------------------ */

  // Returns a safe URL string, or null when the URL must be dropped.
  function safeUrl(url, opts) {
    opts = opts || {};
    var raw = decodeEntities(toStr(url)).trim();
    if (!raw) return null;
    // Strip control characters / whitespace tricks ("java\tscript:").
    var compact = raw.replace(/[\u0000-\u0020\u007f]/g, '');
    var lower = compact.toLowerCase();

    if (/["'<>\\]/.test(compact)) return null;
    if (opts.image) {
      if (/^data:image\/(png|jpe?g|gif|webp|bmp);base64,[a-z0-9+/=]+$/i.test(compact)) return compact;
      if (/^https:\/\//i.test(compact)) return compact;
      if (/^http:\/\//i.test(compact)) return 'https://' + compact.slice(7);
      if (/^\/\//.test(compact)) return 'https:' + compact;
      if (/^[a-z][a-z0-9+.-]*:/i.test(compact)) return null; // other schemes
      return raw; // relative path
    }
    if (/^https:\/\//i.test(compact)) return compact;
    if (/^http:\/\//i.test(compact)) return 'https://' + compact.slice(7);
    if (/^\/\//.test(compact)) return 'https:' + compact;
    if (/^(mailto:|tel:)/i.test(compact)) return compact;
    if (/^(#|\/|\.\/|\.\.\/|\?)/.test(compact)) return compact;
    if (/^[a-z][a-z0-9+.-]*:/i.test(compact)) return null; // javascript:, data:, vbscript:, file:, ...
    if (lower.indexOf('javascript:') === 0) return null;
    return raw; // plain relative reference, e.g. "pagina.html"
  }

  var ALLOWED_STYLE_PROPS = {};
  ('color background background-color font font-family font-size font-weight font-style ' +
   'font-variant text-align text-decoration text-indent text-transform letter-spacing ' +
   'word-spacing line-height vertical-align margin margin-top margin-right margin-bottom ' +
   'margin-left padding padding-top padding-right padding-bottom padding-left border ' +
   'border-top border-right border-bottom border-left border-color border-width ' +
   'border-style border-collapse border-spacing width height max-width min-width ' +
   'max-height min-height float clear display list-style list-style-type white-space ' +
   'page-break-before page-break-after page-break-inside break-before break-after ' +
   'break-inside column-count column-gap direction unicode-bidi opacity ' +
   // Objetos do editor Word (formas, caixas, SmartArt, WordArt, tabelas):
   'transform transform-origin position top right bottom left z-index box-shadow ' +
   'text-shadow border-radius gap flex flex-wrap flex-basis align-items justify-content ' +
   'column-fill hyphens -webkit-hyphens background-clip -webkit-background-clip ' +
   '-webkit-text-stroke caption-side list-style-position overflow outline ' +
   'border-bottom-width text-decoration-color text-decoration-style'
  ).split(' ').forEach(function (p) { ALLOWED_STYLE_PROPS[p] = true; });

  function sanitizeStyle(style) {
    var out = [];
    toStr(style).split(';').forEach(function (decl) {
      var idx = decl.indexOf(':');
      if (idx < 0) return;
      var prop = decl.slice(0, idx).trim().toLowerCase();
      var value = decl.slice(idx + 1).trim();
      if (!ALLOWED_STYLE_PROPS[prop] || !value) return;
      if (/url\s*\(|expression\s*\(|javascript:|vbscript:|behavior|-moz-binding|[<>\\]/i.test(value)) return;
      if (prop === 'display' && !/^(block|inline|inline-block|none|table|table-row|table-cell|flex|grid|list-item)$/i.test(value)) return;
      // Sem fixed (cobriria o app); objetos livres usam absolute na folha.
      if (prop === 'position' && !/^(static|relative|absolute|sticky)$/i.test(value)) return;
      if (prop === 'z-index' && !/^-?\d{1,3}$/.test(value)) return;
      if ((prop === 'transform' || prop === 'transform-origin') &&
          !/^[a-z0-9\s.,%()+-]+$/i.test(value)) return;
      out.push(prop + ': ' + value);
    });
    return out.join('; ');
  }

  /* ------------------------------------------------------------------ */
  /* sanitizeHtml — allowlist sanitizer (no DOM required)                */
  /* ------------------------------------------------------------------ */

  var ALLOWED_TAGS = {};
  ('p br hr div span section article main header footer nav blockquote pre code ' +
   'strong b em i u s strike del ins sub sup small mark abbr cite q time ' +
   'a img ul ol li dl dt dd table thead tbody tfoot tr th td caption colgroup col ' +
   'h1 h2 h3 h4 h5 h6 figure figcaption ' +
   // SVG seguro das formas do editor (sem use/image/script/eventos):
   'svg path rect circle ellipse line polyline polygon text g')
    .split(' ').forEach(function (t) { ALLOWED_TAGS[t] = true; });

  // Tags removed together with their content.
  var DROP_WITH_CONTENT = {};
  ('script style iframe object embed math template noscript title head ' +
   'form button select textarea input link meta base frame frameset applet ' +
   'audio video source track canvas map area dialog')
    .split(' ').forEach(function (t) { DROP_WITH_CONTENT[t] = true; });

  var VOID_TAGS = { br: true, hr: true, img: true, col: true };

  var GLOBAL_ATTRS = { 'class': true, id: true, title: true, lang: true, dir: true, style: true, align: true,
    role: true, 'aria-label': true, 'aria-checked': true, 'aria-hidden': true };
  // data-* específicos dos objetos do editor Word (valores escapados e
  // sem markup; nenhum deles é executado).
  var DATA_ATTRS = {};
  ('data-video-embed data-video-url data-page-count data-decorative data-wrap data-rotate data-flip-h data-flip-v data-crop data-drawn-over data-word-obj data-obj-id data-word-break data-comment-id data-rev-id ' +
   'data-note-kind data-note-id data-note-number data-bookmark data-source-id ' +
   'data-chart data-equation data-embedded data-checked data-word-split ' +
   'data-word-placeholder data-page')
    .split(' ').forEach(function (a) { DATA_ATTRS[a] = true; });
  var SVG_ATTRS = { fill: true, stroke: true, 'stroke-width': true, 'stroke-linecap': true,
    'stroke-linejoin': true, opacity: true, transform: true };
  var TAG_ATTRS = {
    a: { href: true, target: true, rel: true, name: true, download: true },
    svg: { viewbox: true, width: true, height: true },
    path: Object.assign({ d: true }, SVG_ATTRS),
    rect: Object.assign({ x: true, y: true, width: true, height: true, rx: true, ry: true }, SVG_ATTRS),
    circle: Object.assign({ cx: true, cy: true, r: true }, SVG_ATTRS),
    ellipse: Object.assign({ cx: true, cy: true, rx: true, ry: true }, SVG_ATTRS),
    line: Object.assign({ x1: true, y1: true, x2: true, y2: true }, SVG_ATTRS),
    polyline: Object.assign({ points: true }, SVG_ATTRS),
    polygon: Object.assign({ points: true }, SVG_ATTRS),
    text: Object.assign({ x: true, y: true, 'font-size': true, 'text-anchor': true }, SVG_ATTRS),
    g: SVG_ATTRS,
    img: { src: true, alt: true, width: true, height: true, loading: true },
    td: { colspan: true, rowspan: true, scope: true, width: true, valign: true },
    th: { colspan: true, rowspan: true, scope: true, width: true, valign: true },
    col: { span: true, width: true },
    colgroup: { span: true, width: true },
    ol: { start: true, type: true, reversed: true },
    li: { value: true },
    table: { border: true, cellpadding: true, cellspacing: true, width: true, summary: true },
    blockquote: { cite: true },
    q: { cite: true },
    time: { datetime: true },
    abbr: { title: true }
  };

  function parseAttrs(attrText) {
    var attrs = [];
    var re = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>=`]+)))?/g;
    var m;
    while ((m = re.exec(attrText)) !== null) {
      var value = m[2] != null ? m[2] : (m[3] != null ? m[3] : (m[4] != null ? m[4] : ''));
      attrs.push({ name: m[1].toLowerCase(), value: value });
    }
    return attrs;
  }

  function renderAttrs(tag, attrs) {
    var allowed = TAG_ATTRS[tag] || {};
    var seen = {};
    var out = [];
    var relValue = '';
    var blankTarget = false;
    attrs.forEach(function (attr) {
      var name = attr.name;
      if (seen[name]) return;
      seen[name] = true;
      if (name.indexOf('on') === 0) return;                    // event handlers
      if (!GLOBAL_ATTRS[name] && !allowed[name] && !DATA_ATTRS[name] && name !== 'contenteditable') return;
      var value = decodeEntities(attr.value);
      if (name === 'style') {
        value = sanitizeStyle(value);
        if (!value) return;
      } else if (name === 'href' || name === 'cite') {
        value = safeUrl(value);
        if (value == null) return;
      } else if (name === 'src') {
        value = safeUrl(value, { image: true });
        if (value == null) return;
      } else if (name === 'class') {
        value = value.split(/\s+/).filter(function (c) { return /^[A-Za-z0-9_-]+$/.test(c); }).join(' ');
        if (!value) return;
      } else if (name === 'id') {
        if (!/^[A-Za-z][A-Za-z0-9_.:-]*$/.test(value)) return;
      } else if (name === 'target') {
        if (!/^(_blank|_self|_parent|_top)$/.test(value)) return;
        blankTarget = value === '_blank';
      } else if (name === 'rel') {
        value = value.split(/\s+/).filter(function (r) { return /^[a-z-]+$/i.test(r); }).join(' ');
        if (!value) return;
        relValue = value;
      } else if (name === 'contenteditable') {
        value = /^(true|false)$/i.test(value) ? value.toLowerCase() : 'true';
      } else if (/^(colspan|rowspan|span|start|value|width|height|border|cellpadding|cellspacing)$/.test(name)) {
        if (!/^\d{1,4}%?$/.test(value.trim())) return;
        value = value.trim();
      } else if (name === 'data-video-embed') {
        if (!/^https:\/\/(www\.youtube-nocookie\.com\/embed\/[A-Za-z0-9_-]+|player\.vimeo\.com\/video\/\d+|[^\s"'<>]+\.(mp4|webm)(\?[^\s"'<>]*)?)$/i.test(value)) return;
      } else if (name === 'data-video-url') {
        value = safeUrl(value);
        if (value == null) return;
      } else if (DATA_ATTRS[name]) {
        if (value.length > 6000 || /[<>]/.test(value)) return;
      } else if (name === 'role') {
        if (!/^[a-z-]+$/i.test(value)) return;
      } else if (name === 'aria-checked' || name === 'aria-hidden') {
        if (!/^(true|false)$/i.test(value)) return;
      } else if (name === 'viewbox' || name === 'points') {
        if (!/^[0-9\s.,+-]+$/.test(value)) return;
      } else if (name === 'd') {
        if (!/^[0-9a-zA-Z\s.,+-]+$/.test(value)) return;
      } else if (name === 'fill' || name === 'stroke') {
        if (!/^(none|transparent|currentColor|#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|[a-z]+)$/i.test(value)) return;
      } else if (name === 'transform') {
        if (!/^(rotate|translate|scale|matrix)\([0-9\s.,+-]+\)(\s+(rotate|translate|scale|matrix)\([0-9\s.,+-]+\))*$/i.test(value)) return;
      } else if (/^(x|y|x1|y1|x2|y2|cx|cy|r|rx|ry|stroke-width|opacity|font-size)$/.test(name)) {
        if (!/^-?\d+(\.\d+)?(%|px|pt|em)?$/.test(value.trim())) return;
        value = value.trim();
      } else if (name === 'stroke-linecap' || name === 'stroke-linejoin' || name === 'text-anchor') {
        if (!/^[a-z]+$/i.test(value)) return;
      } else if (name === 'download') {
        if (/[<>"]/.test(value)) return;
      } else if (name === 'dir') {
        if (!/^(ltr|rtl|auto)$/i.test(value)) return;
      } else if (name === 'align' || name === 'valign') {
        if (!/^(left|right|center|justify|top|middle|bottom|baseline)$/i.test(value)) return;
      }
      out.push(' ' + name + '="' + escapeAttr(value) + '"');
    });
    if (tag === 'a' && blankTarget) {
      var relParts = relValue ? relValue.split(' ') : [];
      if (relParts.indexOf('noopener') < 0) relParts.push('noopener');
      if (relParts.indexOf('noreferrer') < 0) relParts.push('noreferrer');
      if (!relValue) out.push(' rel="' + relParts.join(' ') + '"');
      else {
        for (var ri = 0; ri < out.length; ri++) {
          if (out[ri].indexOf(' rel="') === 0) out[ri] = ' rel="' + escapeAttr(relParts.join(' ')) + '"';
        }
      }
    }
    return out.join('');
  }

  // Escape a text node while preserving already-valid entities.
  function escapeTextNode(text) {
    return toStr(text)
      .replace(/&(?!(#\d+|#x[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]+);)/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function sanitizeHtml(html) {
    var input = toStr(html);
    var out = [];
    var i = 0;
    var dropTag = null;   // tag whose content is being skipped
    var dropDepth = 0;

    while (i < input.length) {
      var lt = input.indexOf('<', i);
      if (lt === -1) {
        if (!dropTag) out.push(escapeTextNode(input.slice(i)));
        break;
      }
      if (lt > i && !dropTag) out.push(escapeTextNode(input.slice(i, lt)));

      // Comments, doctype, processing instructions, CDATA.
      if (input.startsWith('<!--', lt)) {
        var commentEnd = input.indexOf('-->', lt + 4);
        i = commentEnd === -1 ? input.length : commentEnd + 3;
        continue;
      }
      if (/^<![a-zA-Z\[]/.test(input.slice(lt, lt + 3)) || input.startsWith('<?', lt)) {
        var declEnd = input.indexOf('>', lt);
        i = declEnd === -1 ? input.length : declEnd + 1;
        continue;
      }

      var tagMatch = /^<(\/?)([a-zA-Z][a-zA-Z0-9-]*)/.exec(input.slice(lt, lt + 64));
      if (!tagMatch) { // stray "<" — literal text
        if (!dropTag) out.push('&lt;');
        i = lt + 1;
        continue;
      }
      var closing = tagMatch[1] === '/';
      var tag = tagMatch[2].toLowerCase();

      // Find the closing ">" respecting quoted attribute values.
      var j = lt + tagMatch[0].length;
      var quote = null;
      while (j < input.length) {
        var ch = input.charAt(j);
        if (quote) { if (ch === quote) quote = null; }
        else if (ch === '"' || ch === "'") quote = ch;
        else if (ch === '>') break;
        j++;
      }
      if (j >= input.length) { // unterminated tag: drop the rest
        break;
      }
      var attrText = input.slice(lt + tagMatch[0].length, j);
      var selfClosing = /\/\s*$/.test(attrText);
      i = j + 1;

      if (dropTag) {
        if (tag === dropTag) {
          if (closing) { dropDepth--; if (dropDepth === 0) dropTag = null; }
          else if (!selfClosing) dropDepth++;
        }
        continue;
      }

      if (DROP_WITH_CONTENT[tag]) {
        if (!closing && !selfClosing && !VOID_TAGS[tag] &&
            ['link', 'meta', 'base', 'input', 'source', 'track', 'area'].indexOf(tag) === -1) {
          dropTag = tag;
          dropDepth = 1;
        }
        continue;
      }
      if (!ALLOWED_TAGS[tag]) continue; // unwrap: keep inner content

      if (closing) {
        if (!VOID_TAGS[tag]) out.push('</' + tag + '>');
        continue;
      }
      out.push('<' + tag + renderAttrs(tag, parseAttrs(attrText)) + '>');
      if (selfClosing && !VOID_TAGS[tag]) out.push('</' + tag + '>');
    }
    return out.join('');
  }

  /* ------------------------------------------------------------------ */
  /* htmlToText / textToHtml                                             */
  /* ------------------------------------------------------------------ */

  function htmlToText(html) {
    var s = toStr(html);
    if (!looksLikeHtml(s)) return decodeEntities(s).trim();
    s = s.replace(/<!--[\s\S]*?-->/g, '');
    s = s.replace(/<(script|style|iframe|object|svg|math|template|noscript|head|title)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
    s = s.replace(/<br\s*\/?>/gi, '\n');
    s = s.replace(/<hr\s*\/?>/gi, '\n\n---\n\n');
    s = s.replace(/<li\b[^>]*>/gi, '\n- ');
    s = s.replace(/<\/(p|div|section|article|header|footer|main|blockquote|pre|h[1-6]|figure|figcaption|ul|ol|dl|table|caption)\s*>/gi, '\n\n');
    s = s.replace(/<\/(tr|dt|dd)\s*>/gi, '\n');
    s = s.replace(/<\/(td|th)\s*>/gi, '\t');
    s = s.replace(/<[^>]+>/g, '');
    s = decodeEntities(s);
    s = s.split('\n').map(function (line) {
      return line.replace(/ {2,}/g, ' ').replace(/ \t/g, '\t').replace(/\t /g, '\t').trim();
    }).join('\n');
    s = s.replace(/\t+\n/g, '\n').replace(/\n{3,}/g, '\n\n');
    return s.trim();
  }

  function textToHtml(text) {
    var normalized = toStr(text).replace(/\r\n?/g, '\n').trim();
    if (!normalized) return '';
    return normalized.split(/\n[ \t]*\n+/).map(function (para) {
      return '<p>' + escapeHtml(para.trim()).replace(/\n/g, '<br>') + '</p>';
    }).join('\n');
  }

  /* ------------------------------------------------------------------ */
  /* countWords                                                          */
  /* ------------------------------------------------------------------ */

  function countWords(htmlOrText) {
    var input = toStr(htmlOrText);
    var text = looksLikeHtml(input) ? htmlToText(input) : input;
    var normalized = text.replace(/\s+/g, ' ').trim();
    var words = normalized ? (normalized.match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu) || []).length : 0;
    var paragraphs = text.trim()
      ? text.trim().split(/\n[ \t]*\n+/).filter(function (p) { return p.trim(); }).length
      : 0;
    var sentenceMarks = normalized.match(/[.!?…]+(?=["'”’)\]]*(?:\s|$))/g);
    var sentences = sentenceMarks ? sentenceMarks.length : (words > 0 ? 1 : 0);
    return {
      words: words,
      chars: normalized.length,
      charsNoSpaces: normalized.replace(/\s/g, '').length,
      paragraphs: paragraphs,
      sentences: sentences,
      readingMinutes: words > 0 ? Math.max(1, Math.ceil(words / 200)) : 0
    };
  }

  /* ------------------------------------------------------------------ */
  /* markdownToHtml (basic, safe)                                        */
  /* ------------------------------------------------------------------ */

  function markdownInline(text) {
    var codeSpans = [];
    var s = escapeHtml(text);
    s = s.replace(/`([^`]+)`/g, function (m, code) {
      codeSpans.push('<code>' + code + '</code>');
      return '\u0001' + (codeSpans.length - 1) + '\u0002';
    });
    // Images, then links. URLs were HTML-escaped; validate the decoded form.
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, function (m, alt, url) {
      var safe = safeUrl(decodeEntities(url), { image: true });
      return safe == null ? alt : '<img src="' + escapeAttr(safe) + '" alt="' + escapeAttr(decodeEntities(alt)) + '">';
    });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, function (m, label, url) {
      var safe = safeUrl(decodeEntities(url));
      return safe == null ? label : '<a href="' + escapeAttr(safe) + '">' + label + '</a>';
    });
    s = s.replace(/(\*\*|__)(.+?)\1/g, '<strong>$2</strong>');
    s = s.replace(/~~(.+?)~~/g, '<del>$1</del>');
    s = s.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
    s = s.replace(/(?<![\p{L}\p{N}_])_([^_\n]+)_(?![\p{L}\p{N}_])/gu, '<em>$1</em>');
    s = s.replace(/\u0001(\d+)\u0002/g, function (m, idx) { return codeSpans[Number(idx)]; });
    return s;
  }

  function splitTableRow(line) {
    var trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
    return trimmed.split('|').map(function (c) { return c.trim(); });
  }

  function isTableSeparator(line) {
    return /^\s*\|?[\s:|-]+\|?\s*$/.test(line) && line.indexOf('-') !== -1 && line.indexOf('|') !== -1;
  }

  function renderList(items) {
    // items: [{level, ordered, text}] — simple nested rendering.
    var html = '';
    var stack = []; // {level, tag}
    items.forEach(function (item) {
      var tag = item.ordered ? 'ol' : 'ul';
      while (stack.length && stack[stack.length - 1].level > item.level) {
        html += '</li></' + stack.pop().tag + '>';
      }
      if (!stack.length || stack[stack.length - 1].level < item.level) {
        html += '<' + tag + '>';
        stack.push({ level: item.level, tag: tag });
      } else {
        html += '</li>';
        if (stack[stack.length - 1].tag !== tag) {
          html += '</' + stack.pop().tag + '><' + tag + '>';
          stack.push({ level: item.level, tag: tag });
        }
      }
      html += '<li>' + markdownInline(item.text);
    });
    while (stack.length) html += '</li></' + stack.pop().tag + '>';
    return html;
  }

  function markdownToHtml(md) {
    var lines = toStr(md).replace(/\r\n?/g, '\n').split('\n');
    var out = [];
    var i = 0;

    function isBlockStart(line) {
      return /^\s*(#{1,6}\s|>|```|~~~|[-*+]\s|\d+[.)]\s|([-*_])(\s*\2){2,}\s*$)/.test(line);
    }

    while (i < lines.length) {
      var line = lines[i];

      if (!line.trim()) { i++; continue; }

      var fence = /^\s*(```|~~~)\s*([A-Za-z0-9_-]*)\s*$/.exec(line);
      if (fence) {
        var buf = [];
        i++;
        while (i < lines.length && lines[i].trim().indexOf(fence[1]) !== 0) { buf.push(lines[i]); i++; }
        i++; // closing fence (or EOF)
        out.push('<pre><code' + (fence[2] ? ' class="language-' + escapeAttr(fence[2]) + '"' : '') +
          '>' + escapeHtml(buf.join('\n')) + '</code></pre>');
        continue;
      }

      var heading = /^\s*(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
      if (heading) {
        var level = heading[1].length;
        out.push('<h' + level + '>' + markdownInline(heading[2]) + '</h' + level + '>');
        i++;
        continue;
      }

      if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { out.push('<hr>'); i++; continue; }

      if (/^\s*>/.test(line)) {
        var quote = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) {
          quote.push(lines[i].replace(/^\s*>\s?/, ''));
          i++;
        }
        out.push('<blockquote>' + markdownToHtml(quote.join('\n')) + '</blockquote>');
        continue;
      }

      // Simple GFM table: header row + separator row + body rows.
      if (line.indexOf('|') !== -1 && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
        var head = splitTableRow(line);
        i += 2;
        var rows = [];
        while (i < lines.length && lines[i].trim() && lines[i].indexOf('|') !== -1) {
          rows.push(splitTableRow(lines[i]));
          i++;
        }
        var table = '<table><thead><tr>' + head.map(function (c) {
          return '<th>' + markdownInline(c) + '</th>';
        }).join('') + '</tr></thead><tbody>';
        rows.forEach(function (row) {
          table += '<tr>' + head.map(function (_, col) {
            return '<td>' + markdownInline(row[col] || '') + '</td>';
          }).join('') + '</tr>';
        });
        out.push(table + '</tbody></table>');
        continue;
      }

      if (/^\s*([-*+]|\d+[.)])\s+/.test(line)) {
        var items = [];
        while (i < lines.length) {
          var item = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/.exec(lines[i]);
          if (!item) break;
          items.push({
            level: Math.floor(item[1].replace(/\t/g, '  ').length / 2),
            ordered: /\d/.test(item[2]),
            text: item[3]
          });
          i++;
        }
        out.push(renderList(items));
        continue;
      }

      var para = [line.trim()];
      i++;
      while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i]) &&
             !(lines[i].indexOf('|') !== -1 && i + 1 < lines.length && isTableSeparator(lines[i + 1]))) {
        para.push(lines[i].trim());
        i++;
      }
      out.push('<p>' + markdownInline(para.join(' ')) + '</p>');
    }
    return out.join('\n');
  }

  /* ------------------------------------------------------------------ */
  /* findReplace — text nodes only                                       */
  /* ------------------------------------------------------------------ */

  function buildFindRegExp(find, opts, global) {
    var pattern = escapeRegExp(find);
    if (opts.wholeWord) {
      pattern = '(?<![\\p{L}\\p{N}_])' + pattern + '(?![\\p{L}\\p{N}_])';
    }
    var flags = (global ? 'g' : '') + 'u' + (opts.caseSensitive ? '' : 'i');
    try {
      return new RegExp(pattern, flags);
    } catch (e) { // very old engine without lookbehind/unicode classes
      var fallback = opts.wholeWord ? '\\b' + escapeRegExp(find) + '\\b' : escapeRegExp(find);
      return new RegExp(fallback, (global ? 'g' : '') + (opts.caseSensitive ? '' : 'i'));
    }
  }

  function replaceInText(text, find, replace, opts, counter) {
    var re = buildFindRegExp(find, opts, true);
    return text.replace(re, function () { counter.count++; return replace; });
  }

  function findReplaceWithDom(html, find, replace, opts) {
    var doc = new root.DOMParser().parseFromString(
      '<!doctype html><html><body>' + html + '</body></html>', 'text/html');
    var walker = doc.createTreeWalker(doc.body, root.NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var parent = node.parentNode && node.parentNode.nodeName;
        if (parent === 'SCRIPT' || parent === 'STYLE') return root.NodeFilter.FILTER_REJECT;
        return root.NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    var node;
    while ((node = walker.nextNode())) nodes.push(node);
    var counter = { count: 0 };
    nodes.forEach(function (textNode) {
      var next = replaceInText(textNode.nodeValue, find, replace, opts, counter);
      if (next !== textNode.nodeValue) textNode.nodeValue = next;
    });
    return { html: doc.body.innerHTML, count: counter.count };
  }

  function findReplaceFallback(html, find, replace, opts) {
    var isHtml = looksLikeHtml(html);
    var counter = { count: 0 };
    if (!isHtml) {
      return { html: replaceInText(html, find, replace, opts, counter), count: counter.count };
    }
    // Split into tag / text segments; only text segments are touched,
    // and script/style contents are left alone.
    var parts = html.split(/(<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>)/g);
    var skipDepth = 0;
    var safeReplace = escapeHtml(replace);
    // Also match the entity-escaped spelling of the search term in text.
    var escapedFind = escapeHtml(find);
    var result = parts.map(function (part) {
      var tagMatch = /^<\/?(script|style)\b/i.exec(part);
      if (tagMatch) {
        if (part.charAt(1) === '/') skipDepth = Math.max(0, skipDepth - 1);
        else if (!/\/>$/.test(part)) skipDepth++;
        return part;
      }
      if (skipDepth > 0 || part.charAt(0) === '<') return part;
      // Single pass matching the raw or entity-escaped spelling, so a
      // search for "&" consumes "&amp;" whole instead of its first char.
      var alternatives = escapedFind !== find
        ? [escapedFind, find].sort(function (a, b) { return b.length - a.length; })
        : [find];
      var pattern = '(?:' + alternatives.map(escapeRegExp).join('|') + ')';
      if (opts.wholeWord) {
        pattern = '(?<![\\p{L}\\p{N}_])' + pattern + '(?![\\p{L}\\p{N}_])';
      }
      var re;
      try {
        re = new RegExp(pattern, 'gu' + (opts.caseSensitive ? '' : 'i'));
      } catch (e) {
        return replaceInText(part, find, safeReplace, opts, counter);
      }
      return part.replace(re, function () { counter.count++; return safeReplace; });
    }).join('');
    return { html: result, count: counter.count };
  }

  function findReplace(html, find, replace, options) {
    var opts = options || {};
    var normalized = {
      caseSensitive: !!opts.caseSensitive,
      wholeWord: !!opts.wholeWord
    };
    var source = toStr(html);
    var needle = toStr(find);
    if (!needle) return { html: source, count: 0 };
    var replacement = toStr(replace);
    if (root && typeof root.DOMParser === 'function' && root.NodeFilter) {
      try { return findReplaceWithDom(source, needle, replacement, normalized); }
      catch (e) { /* fall through to the string implementation */ }
    }
    return findReplaceFallback(source, needle, replacement, normalized);
  }

  /* ------------------------------------------------------------------ */
  /* Style presets                                                       */
  /* ------------------------------------------------------------------ */

  var PRESET_ALIASES = {
    padrao: 'padrao', 'padrão': 'padrao', default: 'padrao',
    academico: 'academico', 'acadêmico': 'academico', abnt: 'academico', academic: 'academico',
    relatorio: 'relatorio', 'relatório': 'relatorio', report: 'relatorio',
    curriculo: 'curriculo', 'currículo': 'curriculo', resume: 'curriculo', cv: 'curriculo',
    carta: 'carta', letter: 'carta'
  };

  var STYLE_PRESETS = {
    padrao: [
      '.lunexia-doc{font-family:Georgia,"Times New Roman",serif;font-size:12pt;line-height:1.6;color:#1c1c22;}',
      '.lunexia-doc p{margin:0 0 .9em;text-align:left;}',
      '.lunexia-doc h1{font-size:22pt;line-height:1.25;margin:0 0 .6em;}',
      '.lunexia-doc h2{font-size:16pt;line-height:1.3;margin:1.2em 0 .5em;}',
      '.lunexia-doc h3{font-size:13pt;line-height:1.35;margin:1.1em 0 .4em;}',
      '.lunexia-doc blockquote{margin:1em 0 1em 1.5em;padding-left:1em;border-left:3px solid #c9c4d6;color:#444;}',
      '.lunexia-doc table{border-collapse:collapse;width:100%;margin:1em 0;}',
      '.lunexia-doc th,.lunexia-doc td{border:1px solid #b9b4c7;padding:.45em .6em;text-align:left;}',
      '.lunexia-doc th{background:#f1eef8;}'
    ].join('\n'),

    // ABNT-like academic layout (NBR 14724 spirit): A4, Times 12,
    // 1.5 spacing, 3cm top/left and 2cm bottom/right margins,
    // justified text with first-line indent, long quotes indented.
    academico: [
      '@page{size:A4 portrait;margin:3cm 2cm 2cm 3cm;}',
      '.lunexia-doc{font-family:"Times New Roman",Times,serif;font-size:12pt;line-height:1.5;color:#000;}',
      '.lunexia-doc p{margin:0;text-align:justify;text-indent:1.25cm;}',
      '.lunexia-doc p:first-of-type,.lunexia-doc h1+p,.lunexia-doc h2+p,.lunexia-doc h3+p{text-indent:0;}',
      '.lunexia-doc h1{font-size:12pt;font-weight:bold;text-transform:uppercase;text-align:left;margin:1.5em 0 1em;page-break-after:avoid;}',
      '.lunexia-doc h2{font-size:12pt;font-weight:bold;margin:1.5em 0 1em;page-break-after:avoid;}',
      '.lunexia-doc h3{font-size:12pt;font-weight:bold;font-style:italic;margin:1.5em 0 1em;page-break-after:avoid;}',
      '.lunexia-doc blockquote{margin:1em 0 1em 4cm;font-size:10pt;line-height:1.15;text-align:justify;}',
      '.lunexia-doc blockquote p{text-indent:0;}',
      '.lunexia-doc table{border-collapse:collapse;width:100%;margin:1em 0;font-size:11pt;}',
      '.lunexia-doc th,.lunexia-doc td{border:1px solid #000;padding:.3em .5em;text-align:left;}',
      '.lunexia-doc figcaption,.lunexia-doc caption{font-size:10pt;text-align:center;margin:.4em 0;}'
    ].join('\n'),

    relatorio: [
      '.lunexia-doc{font-family:"Segoe UI",Helvetica,Arial,sans-serif;font-size:11pt;line-height:1.55;color:#20242b;}',
      '.lunexia-doc p{margin:0 0 .8em;text-align:justify;}',
      '.lunexia-doc h1{font-size:20pt;line-height:1.25;margin:0 0 .5em;color:#2b2350;}',
      '.lunexia-doc h2{font-size:14pt;margin:1.4em 0 .5em;padding-bottom:.25em;border-bottom:2px solid #d9d3ee;color:#2b2350;}',
      '.lunexia-doc h3{font-size:12pt;margin:1.2em 0 .4em;color:#3c3468;}',
      '.lunexia-doc blockquote{margin:1em 0;padding:.6em 1em;background:#f4f2fb;border-left:4px solid #8b7fd4;}',
      '.lunexia-doc table{border-collapse:collapse;width:100%;margin:1em 0;font-size:10.5pt;}',
      '.lunexia-doc th,.lunexia-doc td{border:1px solid #c7c2da;padding:.45em .6em;text-align:left;}',
      '.lunexia-doc th{background:#2b2350;color:#fff;}',
      '.lunexia-doc tr:nth-child(even) td{background:#f7f5fc;}'
    ].join('\n'),

    curriculo: [
      '@page{size:A4 portrait;margin:1.6cm 1.8cm;}',
      '.lunexia-doc{font-family:"Segoe UI",Helvetica,Arial,sans-serif;font-size:10.5pt;line-height:1.45;color:#22252c;}',
      '.lunexia-doc p{margin:0 0 .5em;}',
      '.lunexia-doc h1{font-size:22pt;line-height:1.15;margin:0 0 .15em;color:#2b2350;}',
      '.lunexia-doc h2{font-size:11pt;text-transform:uppercase;letter-spacing:.08em;margin:1.3em 0 .5em;padding-bottom:.3em;border-bottom:1.5px solid #8b7fd4;color:#2b2350;}',
      '.lunexia-doc h3{font-size:11pt;margin:1em 0 .25em;}',
      '.lunexia-doc ul{margin:.3em 0 .8em;padding-left:1.2em;}',
      '.lunexia-doc li{margin-bottom:.25em;}',
      '.lunexia-doc table{border-collapse:collapse;width:100%;margin:.6em 0;}',
      '.lunexia-doc th,.lunexia-doc td{border:none;border-bottom:1px solid #e2def0;padding:.35em .5em;text-align:left;}'
    ].join('\n'),

    carta: [
      '@page{size:A4 portrait;margin:2.5cm;}',
      '.lunexia-doc{font-family:Georgia,"Times New Roman",serif;font-size:12pt;line-height:1.7;color:#1c1c22;}',
      '.lunexia-doc p{margin:0 0 1em;text-align:justify;}',
      '.lunexia-doc h1{font-size:16pt;margin:0 0 .8em;font-weight:normal;}',
      '.lunexia-doc h2{font-size:13pt;margin:1.2em 0 .5em;font-weight:normal;}',
      '.lunexia-doc h3{font-size:12pt;margin:1.1em 0 .4em;font-style:italic;font-weight:normal;}',
      '.lunexia-doc blockquote{margin:1em 2em;font-style:italic;color:#3a3a44;}',
      '.lunexia-doc table{border-collapse:collapse;width:100%;margin:1em 0;}',
      '.lunexia-doc th,.lunexia-doc td{border:1px solid #c9c4d6;padding:.45em .6em;text-align:left;}'
    ].join('\n')
  };

  function applyStylePreset(name) {
    var key = PRESET_ALIASES[toStr(name).trim().toLowerCase()] || 'padrao';
    return STYLE_PRESETS[key];
  }

  /* ------------------------------------------------------------------ */
  /* tableHtml                                                           */
  /* ------------------------------------------------------------------ */

  function clampInt(value, fallback, min, max) {
    var n = parseInt(value, 10);
    if (!isFinite(n)) n = fallback;
    return Math.min(max, Math.max(min, n));
  }

  function tableHtml(rows, cols, options) {
    var opts = options || {};
    var rowCount = clampInt(rows, 3, 1, 100);
    var colCount = clampInt(cols, 3, 1, 50);
    var header = opts.header !== false; // header row by default
    var cellStyle = 'border:1px solid #b9b4c7;padding:8px 10px;min-width:60px;vertical-align:top;';
    var html = '<table style="border-collapse:collapse;width:100%;margin:1em 0;">';
    if (opts.caption) {
      html += '<caption style="caption-side:top;text-align:left;font-weight:bold;padding:4px 0;">' +
        escapeHtml(opts.caption) + '</caption>';
    }
    for (var r = 0; r < rowCount; r++) {
      var isHeader = header && r === 0;
      if (r === 0 && header) html += '<thead>';
      if ((r === 1 && header) || (r === 0 && !header)) html += '<tbody>';
      html += '<tr>';
      for (var c = 0; c < colCount; c++) {
        var tag = isHeader ? 'th' : 'td';
        var style = cellStyle + (isHeader ? 'background:#f1eef8;font-weight:bold;text-align:left;' : '');
        html += '<' + tag + ' contenteditable="true" style="' + style + '"></' + tag + '>';
      }
      html += '</tr>';
      if (r === 0 && header) html += '</thead>';
    }
    if (!header || rowCount > 1) html += '</tbody>';
    html += '</table>';
    return html;
  }

  /* ------------------------------------------------------------------ */
  /* outline — h1..h3 list, injecting ids                                */
  /* ------------------------------------------------------------------ */

  function outline(html) {
    var source = toStr(html);
    var items = [];
    var usedIds = {};

    function uniqueId(base) {
      var id = base;
      var n = 2;
      while (usedIds[id]) { id = base + '-' + n; n++; }
      usedIds[id] = true;
      return id;
    }

    var resultHtml;
    if (root && typeof root.DOMParser === 'function') {
      try {
        var doc = new root.DOMParser().parseFromString(
          '<!doctype html><html><body>' + source + '</body></html>', 'text/html');
        doc.body.querySelectorAll('h1,h2,h3').forEach(function (el) {
          var text = el.textContent.replace(/\s+/g, ' ').trim();
          var id = el.getAttribute('id');
          if (id && !usedIds[id]) usedIds[id] = true;
          else { id = uniqueId(slugify(text)); el.setAttribute('id', id); }
          items.push({ level: Number(el.tagName.slice(1)), text: text, id: id });
        });
        resultHtml = doc.body.innerHTML;
      } catch (e) {
        items = [];
        resultHtml = null;
      }
    }
    if (resultHtml == null) {
      resultHtml = source.replace(
        /<h([1-3])\b([^>]*)>([\s\S]*?)<\/h\1\s*>/gi,
        function (match, level, attrs, inner) {
          var text = htmlToText(inner).replace(/\s+/g, ' ').trim();
          var idMatch = /\bid\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
          var existing = idMatch ? (idMatch[1] || idMatch[2]) : '';
          var id;
          if (existing && !usedIds[existing]) { id = existing; usedIds[id] = true; }
          else {
            id = uniqueId(slugify(text));
            attrs = idMatch
              ? attrs.replace(/\bid\s*=\s*(?:"[^"]*"|'[^']*')/i, 'id="' + id + '"')
              : attrs + ' id="' + id + '"';
          }
          items.push({ level: Number(level), text: text, id: id });
          return '<h' + level + attrs + '>' + inner + '</h' + level + '>';
        });
    }
    // The list itself is the return value; the id-injected markup rides
    // along as `.html` so callers can persist the anchors.
    items.html = resultHtml;
    return items;
  }

  /* ------------------------------------------------------------------ */
  /* buildExportHtml — complete printable A4 document                    */
  /* ------------------------------------------------------------------ */

  function normalizeMargin(value, fallback) {
    if (value == null || value === '') return fallback;
    if (typeof value === 'number' && isFinite(value)) return value + 'mm';
    var s = String(value).trim();
    if (/^\d+(\.\d+)?$/.test(s)) return s + 'mm';
    if (/^\d+(\.\d+)?(mm|cm|in|pt|px)$/i.test(s)) return s.toLowerCase();
    return fallback;
  }

  function marginsCss(margins) {
    if (margins == null) return '2.54cm';
    if (typeof margins === 'object') {
      var top = normalizeMargin(margins.top, '2.54cm');
      var right = normalizeMargin(margins.right, '2.54cm');
      var bottom = normalizeMargin(margins.bottom, '2.54cm');
      var left = normalizeMargin(margins.left, '2.54cm');
      return top + ' ' + right + ' ' + bottom + ' ' + left;
    }
    // String shorthand: "2.54cm" or CSS-style "2cm 1.5cm" (validated tokens).
    var parts = String(margins).trim().split(/\s+/).slice(0, 4)
      .map(function (p) { return normalizeMargin(p, '2.54cm'); });
    return parts.length ? parts.join(' ') : '2.54cm';
  }

  function cssString(s) {
    return '"' + toStr(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ') + '"';
  }

  // Header/footer accept plain text (escaped) or HTML (sanitized).
  // Placeholders: {{page}}, {{pages}}, {{title}}, {{date}}.
  function renderRunningContent(content, title, lang) {
    if (!content) return '';
    var html = looksLikeHtml(content) ? sanitizeHtml(content) : escapeHtml(content);
    var date = '';
    try { date = new Date().toLocaleDateString(lang); } catch (e) { date = ''; }
    return html
      .replace(/\{\{\s*page\s*\}\}/g, '<span class="lunexia-page-number"></span>')
      .replace(/\{\{\s*pages\s*\}\}/g, '<span class="lunexia-page-count"></span>')
      .replace(/\{\{\s*title\s*\}\}/g, escapeHtml(title))
      .replace(/\{\{\s*date\s*\}\}/g, escapeHtml(date));
  }

  function buildExportHtml(options) {
    var opts = options || {};
    var title = toStr(opts.title || 'Documento');
    var lang = currentLang(opts.lang);
    var orientation = /^(landscape|paisagem|horizontal)$/i.test(toStr(opts.orientation))
      ? 'landscape' : 'portrait';
    var pageNumbers = opts.pageNumbers !== false;
    var presetCss = applyStylePreset(opts.preset || opts.stylePreset || 'padrao');
    var bodyHtml = sanitizeHtml(opts.bodyHtml || opts.body || '');
    var headerHtml = renderRunningContent(opts.header, title, lang);
    var footerHtml = renderRunningContent(opts.footer, title, lang);

    var pageRules = [
      '@page{size:A4 ' + orientation + ';margin:' + marginsCss(opts.margins) + ';'
    ];
    if (headerHtml) pageRules.push('@top-center{content:element(lunexiaHeader);}');
    if (footerHtml) pageRules.push('@bottom-center{content:element(lunexiaFooter);}');
    if (pageNumbers) {
      pageRules.push('@bottom-right{content:counter(page) " / " counter(pages);' +
        'font-family:Helvetica,Arial,sans-serif;font-size:9pt;color:#666;}');
    }
    pageRules.push('}');

    var css = [
      pageRules.join(''),
      '*{box-sizing:border-box;}',
      'html,body{margin:0;padding:0;}',
      'body{background:#fff;}',
      '.lunexia-doc{max-width:100%;}',
      '.lunexia-doc img{max-width:100%;height:auto;}',
      '.lunexia-doc pre{white-space:pre-wrap;word-wrap:break-word;background:#f5f3fa;padding:.8em 1em;border-radius:6px;font-size:10pt;}',
      '.lunexia-doc code{font-family:"Courier New",monospace;font-size:.92em;}',
      '.lunexia-doc a{color:#4a3f8f;text-decoration:underline;}',
      '.lunexia-doc h1,.lunexia-doc h2,.lunexia-doc h3{page-break-after:avoid;break-after:avoid;}',
      '.lunexia-doc table,.lunexia-doc figure,.lunexia-doc blockquote{page-break-inside:avoid;break-inside:avoid;}',
      '.lunexia-doc thead{display:table-header-group;}',
      '.lunexia-running-header{position:running(lunexiaHeader);text-align:center;' +
        'font-family:Helvetica,Arial,sans-serif;font-size:9pt;color:#666;padding-bottom:6pt;}',
      '.lunexia-running-footer{position:running(lunexiaFooter);text-align:center;' +
        'font-family:Helvetica,Arial,sans-serif;font-size:9pt;color:#666;padding-top:6pt;}',
      (headerHtml.indexOf('lunexia-page-number') !== -1 || footerHtml.indexOf('lunexia-page-number') !== -1)
        ? '.lunexia-page-number::after{content:counter(page);}' : '',
      (headerHtml.indexOf('lunexia-page-count') !== -1 || footerHtml.indexOf('lunexia-page-count') !== -1)
        ? '.lunexia-page-count::after{content:counter(pages);}' : '',
      '@media screen{body{background:#eceaf2;padding:24px 12px;}' +
        '.lunexia-doc{background:#fff;max-width:210mm;margin:0 auto;padding:2cm;' +
        'box-shadow:0 2px 18px rgba(30,25,60,.18);}' +
        '.lunexia-running-header,.lunexia-running-footer{max-width:210mm;margin:0 auto;}}',
      '@media print{body{background:#fff;padding:0;}.lunexia-doc{box-shadow:none;padding:0;}}',
      presetCss
    ].join('\n');

    return '<!DOCTYPE html>\n' +
      '<html lang="' + escapeAttr(lang) + '">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<title>' + escapeHtml(title) + '</title>\n<style>\n' + css + '\n</style>\n</head>\n<body>\n' +
      (headerHtml ? '<div class="lunexia-running-header">' + headerHtml + '</div>\n' : '') +
      '<main class="lunexia-doc">\n' + bodyHtml + '\n</main>\n' +
      (footerHtml ? '<div class="lunexia-running-footer">' + footerHtml + '</div>\n' : '') +
      '</body>\n</html>';
  }

  /* ------------------------------------------------------------------ */

  return {
    version: '1.0.0',
    countWords: countWords,
    sanitizeHtml: sanitizeHtml,
    textToHtml: textToHtml,
    markdownToHtml: markdownToHtml,
    htmlToText: htmlToText,
    findReplace: findReplace,
    buildExportHtml: buildExportHtml,
    tableHtml: tableHtml,
    outline: outline,
    applyStylePreset: applyStylePreset,
    stylePresets: Object.keys(STYLE_PRESETS),
    // Exposed for reuse/testing by the editor layer:
    escapeHtml: escapeHtml,
    slugify: slugify
  };
});
