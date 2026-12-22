/*
 * Lunexia — motor de planilha (sheet-engine.js)
 * ---------------------------------------------------------------------------
 * Motor puro, sem dependências, para o navegador e para Node (testes/jsdom).
 * Não usa eval nem Function: fórmulas passam por tokenizer + parser recursivo.
 *
 * Modelo de workbook:
 *   { sheets: [ { name: 'Planilha1', data: { A1: 10, A2: '=SOMA(A1:A1)' } } ],
 *     active: 0 }
 * `data` guarda o valor bruto (número, texto, booleano ou fórmula com '=').
 *
 * Convenções da API:
 *   - Colunas e linhas são 1-based: colName(1) === 'A', parseRef('A1').col === 1.
 *   - evaluateCell devolve number | string | boolean | Date | null (vazia).
 *     Erros são devolvidos como a string do código ('#DIV/0!', '#VALOR!', ...).
 *   - Decimal: vírgula (pt/es) e ponto são aceitos. Como ',' também separa
 *     argumentos, o modo é inferido: presença de ';' ou de função pt/es
 *     (SOMA, MÉDIA, SE...) => vírgula decimal; função en (SUM...) ou qualquer
 *     chamada sem ';' e sem função pt/es => ',' separa argumentos.
 *     Ex.: =SOMA(1,5;2,5) => 4   |   =SUM(1.5,2.5) => 4   |   =1,5+2,5 => 4
 */
(function (global) {
  'use strict';

  var VERSION = '1.0.0';
  var MAX_COL = 16384;      // XFD
  var MAX_ROW = 1048576;

  var ERR = {
    DIV0: '#DIV/0!',
    VALUE: '#VALOR!',
    REF: '#REF!',
    NAME: '#NOME?',
    NA: '#N/D',
    CYCLE: '#CICLO!'
  };
  var ERROR_CODES = [ERR.DIV0, ERR.VALUE, ERR.REF, ERR.NAME, ERR.NA, ERR.CYCLE,
    '#NUM!', '#NÚM!', '#NULL!', '#NULO!'];

  var EMPTY = (typeof Symbol === 'function') ? Symbol('lunexia.empty') : { empty: true };

  function SheetError(code) {
    this.name = 'SheetError';
    this.code = code;
    this.message = code;
  }
  SheetError.prototype = Object.create(Error.prototype);
  SheetError.prototype.constructor = SheetError;

  function isErrorValue(v) {
    return typeof v === 'string' && ERROR_CODES.indexOf(v) !== -1;
  }
  function errVal(code) { return { __lunexiaError: true, code: code }; }
  function isErrVal(v) { return !!v && typeof v === 'object' && v.__lunexiaError === true; }

  /* ------------------------------------------------------------------ */
  /* Nomes, colunas e referências                                        */
  /* ------------------------------------------------------------------ */

  function normalizeName(s) {
    return String(s == null ? '' : s)
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toUpperCase().trim();
  }

  function colName(col) {
    col = Math.floor(Number(col));
    if (!isFinite(col) || col < 1 || col > MAX_COL) return null;
    var out = '';
    while (col > 0) {
      var rem = (col - 1) % 26;
      out = String.fromCharCode(65 + rem) + out;
      col = Math.floor((col - 1) / 26);
    }
    return out;
  }

  function colIndex(name) {
    if (typeof name !== 'string' || !/^[A-Za-z]{1,3}$/.test(name)) return null;
    var n = 0, up = name.toUpperCase();
    for (var i = 0; i < up.length; i++) n = n * 26 + (up.charCodeAt(i) - 64);
    return (n >= 1 && n <= MAX_COL) ? n : null;
  }

  function formatRef(col, row, opts) {
    opts = opts || {};
    var c = colName(col);
    if (!c || !(row >= 1) || row > MAX_ROW) return null;
    return (opts.colAbs ? '$' : '') + c + (opts.rowAbs ? '$' : '') + Math.floor(row);
  }

  // parseRef('A1') | parseRef('$A$1') | parseRef('Dados!B2') | parseRef("'Minha Aba'!B2")
  function parseRef(input) {
    if (input && typeof input === 'object' && input.col && input.row) {
      return { sheet: input.sheet || null, col: input.col, row: input.row,
        colAbs: !!input.colAbs, rowAbs: !!input.rowAbs,
        colName: colName(input.col), ref: formatRef(input.col, input.row) };
    }
    if (typeof input !== 'string') return null;
    var s = input.trim();
    var sheet = null, rest = s;
    var bang = splitSheetPrefix(s);
    if (bang) { sheet = bang.sheet; rest = bang.rest; }
    var m = /^(\$?)([A-Za-z]{1,3})(\$?)(\d+)$/.exec(rest);
    if (!m) return null;
    var col = colIndex(m[2]), row = parseInt(m[4], 10);
    if (!col || !(row >= 1) || row > MAX_ROW) return null;
    return { sheet: sheet, col: col, row: row, colAbs: m[1] === '$',
      rowAbs: m[3] === '$', colName: colName(col), ref: colName(col) + row };
  }

  // Separa "Folha!A1" / "'Minha Aba'!A1" -> {sheet, rest} ou null.
  function splitSheetPrefix(s) {
    if (s.charAt(0) === "'") {
      var i = 1, name = '';
      while (i < s.length) {
        if (s.charAt(i) === "'") {
          if (s.charAt(i + 1) === "'") { name += "'"; i += 2; continue; }
          break;
        }
        name += s.charAt(i); i++;
      }
      if (s.charAt(i) === "'" && s.charAt(i + 1) === '!') {
        return { sheet: name, rest: s.slice(i + 2) };
      }
      return null;
    }
    var m = /^([^!:'"()+\-*/^&<>=;, ]+)!(.+)$/.exec(s);
    if (m) return { sheet: m[1], rest: m[2] };
    return null;
  }

  // parseRange('A1:B5') | parseRange('Dados!A:B') | parseRange('1:5')
  function parseRange(input) {
    if (typeof input !== 'string') return null;
    var parts = splitRangeParts(input.trim());
    if (!parts) {
      var single = parseRef(input);
      return single ? { sheet: single.sheet, from: single, to: single } : null;
    }
    var a = parseRangeEnd(parts[0]), b = parseRangeEnd(parts[1]);
    if (!a || !b) return null;
    return { sheet: a.sheet || b.sheet || null, from: a, to: b };
  }

  function splitRangeParts(s) {
    // ':' fora de aspas simples (nome de aba)
    var inQ = false;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (ch === "'") inQ = !inQ;
      else if (ch === ':' && !inQ) return [s.slice(0, i), s.slice(i + 1)];
    }
    return null;
  }

  function parseRangeEnd(s) {
    var full = parseRef(s);
    if (full) return full;
    var sheet = null, rest = s, bang = splitSheetPrefix(s);
    if (bang) { sheet = bang.sheet; rest = bang.rest; }
    var mc = /^(\$?)([A-Za-z]{1,3})$/.exec(rest);
    if (mc) {
      var col = colIndex(mc[2]);
      return col ? { sheet: sheet, col: col, row: null, colAbs: mc[1] === '$', rowAbs: false } : null;
    }
    var mr = /^(\$?)(\d+)$/.exec(rest);
    if (mr) {
      var row = parseInt(mr[2], 10);
      return (row >= 1 && row <= MAX_ROW)
        ? { sheet: sheet, col: null, row: row, colAbs: false, rowAbs: mr[1] === '$' } : null;
    }
    return null;
  }

  function quoteSheetName(name) {
    return /^[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_.]*$/.test(name) && !parseRef(name)
      ? name : "'" + String(name).replace(/'/g, "''") + "'";
  }

  /* ------------------------------------------------------------------ */
  /* Conversões de valores                                               */
  /* ------------------------------------------------------------------ */

  // "10", "10,5", "1.234,56", "1,234.56", "10%", "R$ 10,00" -> número ou null
  function parseNumberString(str) {
    if (typeof str !== 'string') return null;
    var s = str.trim().replace(/^(R\$|US\$|\$|€|£)\s*/i, '').replace(/\s/g, '');
    if (!s) return null;
    var pct = false;
    if (s.charAt(s.length - 1) === '%') { pct = true; s = s.slice(0, -1); }
    var neg = false;
    if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1); }
    if (!/^[+-]?[\d.,]+([eE][+-]?\d+)?$/.test(s)) return null;
    var exp = '';
    var em = /^(.*?)([eE][+-]?\d+)$/.exec(s);
    if (em && /[.,\d]$/.test(em[1])) { s = em[1]; exp = em[2]; }
    var hasDot = s.indexOf('.') !== -1, hasComma = s.indexOf(',') !== -1;
    if (hasDot && hasComma) {
      if (s.lastIndexOf(',') > s.lastIndexOf('.')) s = s.replace(/\./g, '').replace(',', '.');
      else s = s.replace(/,/g, '');
    } else if (hasComma) {
      var parts = s.split(',');
      if (parts.length > 2) s = parts.join('');           // 1,234,567
      else s = s.replace(',', '.');                        // 10,5
    } else if (hasDot && s.split('.').length > 2) {
      s = s.replace(/\./g, '');                            // 1.234.567
    }
    var n = Number(s + exp);
    if (!isFinite(n)) return null;
    if (neg) n = -n;
    return pct ? n / 100 : n;
  }

  var BOOL_TRUE = { VERDADEIRO: true, TRUE: true, VERDADERO: true };
  var BOOL_FALSE = { FALSO: false, FALSE: false };

  function parseBoolString(str) {
    var k = normalizeName(str);
    if (Object.prototype.hasOwnProperty.call(BOOL_TRUE, k)) return true;
    if (Object.prototype.hasOwnProperty.call(BOOL_FALSE, k)) return false;
    return null;
  }

  function parseDateString(str) {
    if (typeof str !== 'string') return null;
    var s = str.trim();
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(s);
    if (m) {
      var d = new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
      return isNaN(d.getTime()) ? null : d;
    }
    m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s); // dd/mm/aaaa (pt)
    if (m) {
      var d2 = new Date(+m[3], +m[2] - 1, +m[1]);
      return (isNaN(d2.getTime()) || d2.getDate() !== +m[1]) ? null : d2;
    }
    return null;
  }

  // Valor bruto da célula -> valor (sem avaliar fórmula)
  function rawToValue(raw) {
    if (raw === undefined || raw === null || raw === '') return EMPTY;
    if (typeof raw === 'number' || typeof raw === 'boolean') return raw;
    if (raw instanceof Date) return raw;
    if (typeof raw === 'string') {
      if (raw.charAt(0) === "'") return raw.slice(1);       // texto forçado
      if (isErrorValue(raw.trim())) return errVal(raw.trim());
      var b = parseBoolString(raw);
      if (b !== null) return b;
      var n = parseNumberString(raw);
      if (n !== null) return n;
      var d = parseDateString(raw);
      // Só ISO vira Date automaticamente; dd/mm/aaaa fica texto na célula
      // (mas é reconhecido em critérios/comparações).
      if (d && /^\d{4}-/.test(raw.trim())) return d;
      return raw;
    }
    return raw;
  }

  function isRangeVal(v) { return !!v && typeof v === 'object' && v.__lunexiaRange === true; }

  function scalarize(v) {
    if (isErrVal(v)) throw new SheetError(v.code);
    if (isRangeVal(v)) {
      if (v.rows.length === 1 && v.rows[0].length === 1) return scalarize(v.rows[0][0]);
      throw new SheetError(ERR.VALUE);
    }
    return v;
  }

  function toNumber(v) {
    v = scalarize(v);
    if (v === EMPTY || v === null || v === undefined) return 0;
    if (typeof v === 'number') return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    if (v instanceof Date) return v.getTime() / 86400000;
    if (typeof v === 'string') {
      var n = parseNumberString(v);
      if (n !== null) return n;
      var b = parseBoolString(v);
      if (b !== null) return b ? 1 : 0;
      var d = parseDateString(v);
      if (d) return d.getTime() / 86400000;
      throw new SheetError(ERR.VALUE);
    }
    throw new SheetError(ERR.VALUE);
  }

  function toBool(v) {
    v = scalarize(v);
    if (v === EMPTY || v === null || v === undefined) return false;
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0;
    if (v instanceof Date) return true;
    if (typeof v === 'string') {
      var b = parseBoolString(v);
      if (b !== null) return b;
      var n = parseNumberString(v);
      if (n !== null) return n !== 0;
      throw new SheetError(ERR.VALUE);
    }
    throw new SheetError(ERR.VALUE);
  }

  function boolText(b, lang) {
    var l = normalizeLang(lang);
    if (l.indexOf('en') === 0) return b ? 'TRUE' : 'FALSE';
    if (l.indexOf('es') === 0) return b ? 'VERDADERO' : 'FALSO';
    return b ? 'VERDADEIRO' : 'FALSO';
  }

  function toText(v, lang) {
    v = scalarize(v);
    if (v === EMPTY || v === null || v === undefined) return '';
    if (typeof v === 'string') return v;
    if (typeof v === 'boolean') return boolText(v, lang);
    if (typeof v === 'number') return String(v);
    if (v instanceof Date) return formatValue(v, 'date', lang);
    return String(v);
  }

  function typeRank(v) { // ordem do Excel: número < texto < booleano
    if (typeof v === 'number' || v instanceof Date) return 0;
    if (typeof v === 'string') return 1;
    if (typeof v === 'boolean') return 2;
    return 0;
  }

  // Comparação estilo Excel. Devolve -1 | 0 | 1.
  function compareValues(a, b) {
    a = scalarize(a); b = scalarize(b);
    if (a === EMPTY && b === EMPTY) return 0;
    if (a === EMPTY) a = (typeof b === 'string') ? '' : (typeof b === 'boolean' ? false : 0);
    if (b === EMPTY) b = (typeof a === 'string') ? '' : (typeof a === 'boolean' ? false : 0);
    // Texto numérico comparado a número: "5" = 5 (útil p/ critérios/PROCV)
    if (typeof a === 'string' && (typeof b === 'number' || b instanceof Date)) {
      var na = parseNumberString(a);
      if (na !== null) a = na;
    }
    if (typeof b === 'string' && (typeof a === 'number' || a instanceof Date)) {
      var nb = parseNumberString(b);
      if (nb !== null) b = nb;
    }
    var ra = typeRank(a), rb = typeRank(b);
    if (ra !== rb) return ra < rb ? -1 : 1;
    if (a instanceof Date) a = a.getTime();
    if (b instanceof Date) b = b.getTime();
    if (typeof a === 'string') {
      var sa = a.toLowerCase(), sb = String(b).toLowerCase();
      return sa < sb ? -1 : (sa > sb ? 1 : 0);
    }
    if (typeof a === 'boolean') return a === b ? 0 : (a ? 1 : -1);
    return a < b ? -1 : (a > b ? 1 : 0);
  }

  /* ------------------------------------------------------------------ */
  /* Tokenizer                                                           */
  /* ------------------------------------------------------------------ */

  var PT_ES_FUNCTIONS = {};
  ['SOMA', 'MEDIA', 'MINIMO', 'MAXIMO', 'SE', 'NAO', 'SOMASE', 'MEDIASE',
   'PROCV', 'PROCH', 'INDICE', 'CORRESP', 'CONCATENAR', 'TEXTO', 'HOJE',
   'AGORA', 'ARRED', 'RAIZ', 'POTENCIA', 'SEERRO', 'ENUM', 'MAIUSCULA',
   'MINUSCULA', 'ESQUERDA', 'DIREITA', 'SUMA', 'PROMEDIO', 'CONTAR',
   'CONTARA', 'SI', 'BUSCARV', 'COINCIDIR', 'HOY', 'AHORA', 'REDONDEAR',
   'ESNUMERO', 'MAYUSC', 'MINUSC', 'LARGO', 'IZQUIERDA', 'DERECHA', 'EXTRAE'
  ].forEach(function (k) { PT_ES_FUNCTIONS[k] = true; });

  function stripStrings(s) {
    return s.replace(/"(?:[^"]|"")*"/g, '""').replace(/'(?:[^']|'')*'/g, "''");
  }

  var EN_FUNCTIONS = {};
  ['SUM', 'AVERAGE', 'COUNT', 'COUNTA', 'IF', 'AND', 'OR', 'NOT', 'SUMIF',
   'COUNTIF', 'AVERAGEIF', 'VLOOKUP', 'HLOOKUP', 'INDEX', 'MATCH', 'TEXT',
   'TODAY', 'NOW', 'ROUND', 'SQRT', 'POWER', 'IFERROR', 'ISNUMBER', 'UPPER',
   'LOWER', 'LEN', 'LEFT', 'RIGHT', 'MID'
  ].forEach(function (k) { EN_FUNCTIONS[k] = true; });
  // Funções de 1 argumento com mesmo nome nos idiomas: INT(-1,5) só faz
  // sentido com vírgula decimal, então elas não forçam o modo inglês.
  var SINGLE_ARG_SHARED = { INT: true, ABS: true, ENTERO: true };

  // 'comma' = vírgula decimal; 'point' = vírgula separa argumentos
  function detectDecimalMode(formula) {
    var clean = stripStrings(formula);
    if (clean.indexOf(';') !== -1) return 'comma';
    var fns = [], m, re = /([\p{L}_][\p{L}\p{N}_.]*)\s*\(/gu;
    while ((m = re.exec(clean)) !== null) fns.push(normalizeName(m[1]));
    var i;
    for (i = 0; i < fns.length; i++) if (EN_FUNCTIONS[fns[i]]) return 'point';
    for (i = 0; i < fns.length; i++) if (PT_ES_FUNCTIONS[fns[i]]) return 'comma';
    if (fns.length && fns.every(function (f) { return SINGLE_ARG_SHARED[f]; })) return 'comma';
    if (fns.length) return 'point';
    return 'comma';
  }

  var IDENT_RE = /^[\p{L}_][\p{L}\p{N}_]*(?:\.[\p{L}][\p{L}\p{N}_]*)*/u;
  var REF_RE = /^(\$?)([A-Za-z]{1,3})(\$?)(\d+)/;
  var COL_ONLY_RE = /^(\$?)([A-Za-z]{1,3})(?=:)/;

  function scanNumber(s, i, mode) {
    var rest = s.slice(i), m = null, raw, value;
    if (mode === 'comma') {
      m = /^\d{1,3}(?:\.\d{3})+,\d+/.exec(rest) || /^\d+,\d+/.exec(rest) ||
          /^\d+\.\d+/.exec(rest) || /^\d+\./.exec(rest) || /^\.\d+/.exec(rest) ||
          /^\d+/.exec(rest);
      raw = m[0];
      if (/^\d{1,3}(\.\d{3})+,\d+$/.test(raw)) value = Number(raw.replace(/\./g, '').replace(',', '.'));
      else value = Number(raw.replace(',', '.'));
    } else {
      m = /^\d{1,3}(?:,\d{3})+(?:\.\d+)?/.exec(rest) || /^\d+\.\d*/.exec(rest) ||
          /^\.\d+/.exec(rest) || /^\d+/.exec(rest);
      raw = m[0];
      value = Number(raw.replace(/,/g, ''));
    }
    var exp = /^[eE][+-]?\d+/.exec(rest.slice(raw.length));
    if (exp) { raw += exp[0]; value = Number(String(value) + exp[0]); }
    return { raw: raw, value: value, end: i + raw.length };
  }

  function tokenize(formula) {
    var s = String(formula);
    if (s.charAt(0) === '=') s = s.slice(1);
    var mode = detectDecimalMode(s);
    var tokens = [], i = 0;
    function push(tok) { tokens.push(tok); }

    while (i < s.length) {
      var ch = s.charAt(i), start = i;
      if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') { i++; continue; }

      if (ch === '"') { // string, "" escapa aspas
        var j = i + 1, out = '';
        while (j < s.length) {
          if (s.charAt(j) === '"') {
            if (s.charAt(j + 1) === '"') { out += '"'; j += 2; continue; }
            break;
          }
          out += s.charAt(j); j++;
        }
        if (j >= s.length) throw new SheetError(ERR.VALUE);
        push({ type: 'str', value: out, start: start, end: j + 1 });
        i = j + 1; continue;
      }

      if (ch === "'") { // 'Minha Aba'!A1
        var k = i + 1, name = '';
        while (k < s.length) {
          if (s.charAt(k) === "'") {
            if (s.charAt(k + 1) === "'") { name += "'"; k += 2; continue; }
            break;
          }
          name += s.charAt(k); k++;
        }
        if (s.charAt(k) !== "'" || s.charAt(k + 1) !== '!') throw new SheetError(ERR.VALUE);
        var after = s.slice(k + 2);
        var rm = REF_RE.exec(after) || COL_ONLY_RE.exec(after) || /^(\$?)(\d+)(?=:)/.exec(after);
        if (!rm) throw new SheetError(ERR.REF);
        push(refToken(rm, name, start, k + 2));
        i = k + 2 + rm[0].length; continue;
      }

      if (ch === '#') { // literal de erro, ex.: =#DIV/0!
        var em = /^#(DIV\/0!|VALOR!|REF!|NOME\?|N\/D|CICLO!|NUM!|NÚM!)/i.exec(s.slice(i));
        if (!em) throw new SheetError(ERR.VALUE);
        push({ type: 'error', value: em[0].toUpperCase(), start: start, end: i + em[0].length });
        i += em[0].length; continue;
      }

      if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(s.charAt(i + 1)))) {
        // Linha inteira "1:5" ou aba que começa com dígito "2024!A1"
        var sheetNum = /^([\p{L}\p{N}_][\p{L}\p{N}_.]*)!/u.exec(s.slice(i));
        if (sheetNum && /^\d+$/.test(sheetNum[1]) === false) { /* cai no fluxo normal */ }
        var num = scanNumber(s, i, mode);
        push({ type: 'num', value: num.value, raw: num.raw, start: start, end: num.end });
        i = num.end; continue;
      }

      if (ch === '$' || /[\p{L}_]/u.test(ch)) {
        var rest2 = s.slice(i);
        // Aba sem aspas: Nome!A1 / Nome!A:B / Nome!1:5
        var sm = /^([\p{L}_][\p{L}\p{N}_.]*)!/u.exec(rest2);
        if (sm) {
          var afterSheet = rest2.slice(sm[0].length);
          var rm2 = REF_RE.exec(afterSheet) || COL_ONLY_RE.exec(afterSheet) ||
                    /^(\$?)(\d+)(?=:)/.exec(afterSheet);
          if (!rm2) throw new SheetError(ERR.REF);
          push(refToken(rm2, sm[1], start, i + sm[0].length));
          i += sm[0].length + rm2[0].length; continue;
        }
        // Referência A1 / $A$1 (mas não função tipo LOG10( nem nome A1B)
        var rf = REF_RE.exec(rest2);
        if (rf) {
          var afterRef = rest2.charAt(rf[0].length);
          if (afterRef !== '(' && !/[\p{L}\p{N}_]/u.test(afterRef)) {
            push(refToken(rf, null, start, start));
            i += rf[0].length; continue;
          }
        }
        // Coluna/linha inteira: A:B, $A:$B, $1:$5 (a 2ª ponta vem após ':')
        var prevTok = tokens[tokens.length - 1];
        var partial = COL_ONLY_RE.exec(rest2) || /^(\$)(\d+)(?=:)/.exec(rest2) ||
          (prevTok && prevTok.type === 'colon'
            ? (/^(\$)([A-Za-z]{1,3})(?![\p{L}\p{N}_(])/u.exec(rest2) ||
               /^(\$)(\d+)(?![\p{L}\p{N}_(])/u.exec(rest2))
            : null);
        if (partial && colIndex(partial[2]) !== null || (partial && /^\d+$/.test(partial[2]))) {
          push(refToken(partial, null, start, start));
          i += partial[0].length; continue;
        }
        var im = IDENT_RE.exec(rest2);
        if (im) {
          var ident = im[0];
          var afterIdent = rest2.slice(ident.length);
          var isCall = /^\s*\(/.test(afterIdent);
          var boolVal = isCall ? null : parseBoolString(ident);
          if (boolVal !== null) {
            push({ type: 'bool', value: boolVal, start: start, end: i + ident.length });
          } else {
            push({ type: 'ident', value: ident, start: start, end: i + ident.length });
          }
          i += ident.length; continue;
        }
        throw new SheetError(ERR.VALUE);
      }

      var two = s.substr(i, 2);
      if (two === '<=' || two === '>=' || two === '<>') {
        push({ type: 'op', value: two, start: start, end: i + 2 }); i += 2; continue;
      }
      if ('=<>+-*/^&%'.indexOf(ch) !== -1) {
        push({ type: 'op', value: ch, start: start, end: i + 1 }); i++; continue;
      }
      if (ch === '(') { push({ type: 'lparen', start: start, end: i + 1 }); i++; continue; }
      if (ch === ')') { push({ type: 'rparen', start: start, end: i + 1 }); i++; continue; }
      if (ch === ';' || ch === ',') { push({ type: 'sep', value: ch, start: start, end: i + 1 }); i++; continue; }
      if (ch === ':') { push({ type: 'colon', start: start, end: i + 1 }); i++; continue; }
      throw new SheetError(ERR.VALUE);
    }
    push({ type: 'eof', start: s.length, end: s.length });
    return tokens;
  }

  // Constrói token de referência a partir do match (completa, só coluna ou só linha)
  function refToken(m, sheet, tokenStart, cellStart) {
    var raw = m[0];
    if (m.length >= 5 && m[4] !== undefined) {           // A1 / $A$1
      return { type: 'ref', sheet: sheet, col: colIndex(m[2]), row: parseInt(m[4], 10),
        colAbs: m[1] === '$', rowAbs: m[3] === '$',
        start: tokenStart, end: cellStart + raw.length, cellStart: cellStart, cellEnd: cellStart + raw.length };
    }
    if (/^[A-Za-z$]+$/.test(raw)) {                      // só coluna (A:B)
      return { type: 'ref', sheet: sheet, col: colIndex(m[2]), row: null,
        colAbs: m[1] === '$', rowAbs: false,
        start: tokenStart, end: cellStart + raw.length, cellStart: cellStart, cellEnd: cellStart + raw.length };
    }
    return { type: 'ref', sheet: sheet, col: null, row: parseInt(m[2], 10), // só linha (1:5)
      colAbs: false, rowAbs: m[1] === '$',
      start: tokenStart, end: cellStart + raw.length, cellStart: cellStart, cellEnd: cellStart + raw.length };
  }

  /* ------------------------------------------------------------------ */
  /* Parser (recursive descent)                                          */
  /* ------------------------------------------------------------------ */

  var astCache = (typeof Map === 'function') ? new Map() : null;

  function parseFormula(formula) {
    var key = String(formula);
    if (astCache && astCache.has(key)) return astCache.get(key);
    var tokens = tokenize(key);
    var pos = 0;
    function peek() { return tokens[pos]; }
    function next() { return tokens[pos++]; }
    function expect(type) {
      if (peek().type !== type) throw new SheetError(ERR.VALUE);
      return next();
    }
    function isOp(v) { return peek().type === 'op' && peek().value === v; }

    function parseExpression() { return parseComparison(); }

    function parseComparison() {
      var left = parseConcat();
      while (peek().type === 'op' &&
             ['=', '<>', '<', '<=', '>', '>='].indexOf(peek().value) !== -1) {
        var op = next().value;
        left = { t: 'binary', op: op, left: left, right: parseConcat() };
      }
      return left;
    }
    function parseConcat() {
      var left = parseAdditive();
      while (isOp('&')) { next(); left = { t: 'binary', op: '&', left: left, right: parseAdditive() }; }
      return left;
    }
    function parseAdditive() {
      var left = parseMultiplicative();
      while (isOp('+') || isOp('-')) {
        var op = next().value;
        left = { t: 'binary', op: op, left: left, right: parseMultiplicative() };
      }
      return left;
    }
    function operandStarts(tok) {
      return tok && (tok.type === 'num' || tok.type === 'str' || tok.type === 'bool' ||
        tok.type === 'ref' || tok.type === 'ident' || tok.type === 'lparen' || tok.type === 'error');
    }
    function parseMultiplicative() {
      var left = parsePower();
      for (;;) {
        if (isOp('*') || isOp('/')) {
          var op = next().value;
          left = { t: 'binary', op: op, left: left, right: parsePower() };
        } else if (isOp('%') && operandStarts(tokens[pos + 1])) {
          next(); // % binário = módulo (ex.: 10%3)
          left = { t: 'binary', op: '%', left: left, right: parsePower() };
        } else break;
      }
      return left;
    }
    function parsePower() {
      var left = parseUnary();
      while (isOp('^')) { next(); left = { t: 'binary', op: '^', left: left, right: parseUnary() }; }
      return left;
    }
    function parseUnary() {
      if (isOp('-')) { next(); return { t: 'unary', op: '-', arg: parseUnary() }; }
      if (isOp('+')) { next(); return { t: 'unary', op: '+', arg: parseUnary() }; }
      return parsePostfix();
    }
    function parsePostfix() {
      var node = parsePrimary();
      while (isOp('%') && !operandStarts(tokens[pos + 1])) {
        next();
        node = { t: 'percent', arg: node };
      }
      return node;
    }

    function refNode(tok) {
      return { t: 'ref', sheet: tok.sheet, col: tok.col, row: tok.row,
        colAbs: tok.colAbs, rowAbs: tok.rowAbs };
    }

    function parsePrimary() {
      var tok = peek();
      if (tok.type === 'num') {
        next();
        if (peek().type === 'colon') { // intervalo de linhas 1:5
          next();
          var endTok = expect('num');
          return { t: 'range', sheet: null,
            from: { col: null, row: Math.floor(tok.value) },
            to: { col: null, row: Math.floor(endTok.value) } };
        }
        return { t: 'num', value: tok.value };
      }
      if (tok.type === 'str') { next(); return { t: 'str', value: tok.value }; }
      if (tok.type === 'bool') { next(); return { t: 'bool', value: tok.value }; }
      if (tok.type === 'error') { next(); return { t: 'error', code: tok.value }; }
      if (tok.type === 'lparen') {
        next();
        var inner = parseExpression();
        expect('rparen');
        return inner;
      }
      if (tok.type === 'ref') {
        next();
        if (peek().type === 'colon') {
          next();
          var endRef = peek();
          if (endRef.type === 'ident' && colIndex(endRef.value)) {
            // ponta final de coluna inteira: A:B
            endRef = { type: 'ref', sheet: null, col: colIndex(endRef.value),
              row: null, colAbs: false, rowAbs: false };
            next();
          } else if (endRef.type === 'num' && Number.isInteger(endRef.value)) {
            endRef = { type: 'ref', sheet: null, col: null,
              row: endRef.value, colAbs: false, rowAbs: false };
            next();
          } else if (endRef.type !== 'ref') throw new SheetError(ERR.REF);
          else next();
          if (tok.sheet && endRef.sheet &&
              normalizeName(tok.sheet) !== normalizeName(endRef.sheet)) {
            throw new SheetError(ERR.REF); // referência 3D não suportada
          }
          return { t: 'range', sheet: tok.sheet || endRef.sheet,
            from: refNode(tok), to: refNode(endRef) };
        }
        if (tok.col === null || tok.row === null) throw new SheetError(ERR.VALUE);
        if (!tok.col || tok.row < 1 || tok.row > MAX_ROW) throw new SheetError(ERR.REF);
        return refNode(tok);
      }
      if (tok.type === 'ident') {
        next();
        if (peek().type === 'lparen') {
          next();
          var args = [];
          if (peek().type !== 'rparen') {
            for (;;) {
              if (peek().type === 'sep' || peek().type === 'rparen') args.push({ t: 'empty' });
              else args.push(parseExpression());
              if (peek().type === 'sep') { next(); continue; }
              break;
            }
          }
          expect('rparen');
          return { t: 'call', name: tok.value, args: args };
        }
        if (peek().type === 'colon') { // coluna inteira A:B
          var colA = colIndex(tok.value.replace(/^\$/, ''));
          if (!colA) throw new SheetError(ERR.NAME);
          next();
          var colTok = peek();
          var colB = null;
          if (colTok.type === 'ident') { colB = colIndex(colTok.value); next(); }
          else if (colTok.type === 'ref' && colTok.row === null) { colB = colTok.col; next(); }
          if (!colB) throw new SheetError(ERR.REF);
          return { t: 'range', sheet: null,
            from: { col: colA, row: null }, to: { col: colB, row: null } };
        }
        return { t: 'name', name: tok.value };
      }
      throw new SheetError(ERR.VALUE);
    }

    var ast = parseExpression();
    if (peek().type !== 'eof') throw new SheetError(ERR.VALUE);
    if (astCache) {
      if (astCache.size > 5000) astCache.clear();
      astCache.set(key, ast);
    }
    return ast;
  }

  /* ------------------------------------------------------------------ */
  /* Workbook / avaliação                                                */
  /* ------------------------------------------------------------------ */

  function sheetsOf(wb) {
    return (wb && Array.isArray(wb.sheets)) ? wb.sheets : [];
  }

  function resolveSheet(wb, sheetIdxOrName) {
    var sheets = sheetsOf(wb);
    if (typeof sheetIdxOrName === 'number') {
      return (sheetIdxOrName >= 0 && sheetIdxOrName < sheets.length) ? sheetIdxOrName : -1;
    }
    if (typeof sheetIdxOrName === 'string') {
      var target = normalizeName(sheetIdxOrName);
      for (var i = 0; i < sheets.length; i++) {
        if (normalizeName(sheets[i].name) === target) return i;
      }
      return -1;
    }
    var active = (wb && typeof wb.active === 'number') ? wb.active : 0;
    return sheets.length ? Math.min(Math.max(active, 0), sheets.length - 1) : -1;
  }

  function sheetData(sheet) {
    if (!sheet) return {};
    return sheet.data || sheet.cells || {};
  }

  function getRaw(wb, sheetIdx, col, row) {
    var sheet = sheetsOf(wb)[sheetIdx];
    if (!sheet) return undefined;
    var data = sheetData(sheet);
    if (Array.isArray(data)) {
      var r = data[row - 1];
      return Array.isArray(r) ? r[col - 1] : undefined;
    }
    var ref = colName(col) + row;
    if (Object.prototype.hasOwnProperty.call(data, ref)) return data[ref];
    // tolera chaves em minúsculas / com $
    var keys = Object.keys(data);
    for (var i = 0; i < keys.length; i++) {
      var p = parseRef(keys[i]);
      if (p && p.col === col && p.row === row && !p.sheet) return data[keys[i]];
    }
    return undefined;
  }

  function dataExtent(wb, sheetIdx) {
    var sheet = sheetsOf(wb)[sheetIdx];
    var maxCol = 1, maxRow = 1;
    if (!sheet) return { maxCol: maxCol, maxRow: maxRow };
    var data = sheetData(sheet);
    if (Array.isArray(data)) {
      maxRow = Math.max(1, data.length);
      data.forEach(function (r) { if (Array.isArray(r)) maxCol = Math.max(maxCol, r.length); });
      return { maxCol: maxCol, maxRow: maxRow };
    }
    Object.keys(data).forEach(function (k) {
      var p = parseRef(k);
      if (p && !p.sheet) {
        if (p.col > maxCol) maxCol = p.col;
        if (p.row > maxRow) maxRow = p.row;
      }
    });
    return { maxCol: maxCol, maxRow: maxRow };
  }

  function makeContext(wb, opts) {
    opts = opts || {};
    return {
      wb: wb,
      cache: new Map(),
      stack: [],
      inStack: new Set(),
      lang: opts.lang || 'pt-BR',
      now: opts.now instanceof Date ? opts.now : null
    };
  }

  function evalCellInternal(ctx, sheetIdx, col, row) {
    var key = sheetIdx + '!' + colName(col) + row;
    if (ctx.cache.has(key)) return ctx.cache.get(key);
    if (ctx.inStack.has(key)) throw new SheetError(ERR.CYCLE);
    var raw = getRaw(ctx.wb, sheetIdx, col, row);
    ctx.stack.push(key); ctx.inStack.add(key);
    var result;
    try {
      if (typeof raw === 'string' && raw.charAt(0) === '=') {
        var ast = parseFormula(raw);
        result = scalarize(evalNode(ctx, ast, sheetIdx));
        if (result === EMPTY) result = 0; // =A1 (vazia) => 0, como no Excel
      } else {
        result = rawToValue(raw);
      }
    } catch (e) {
      if (e instanceof SheetError) result = errVal(e.code);
      else throw e;
    } finally {
      ctx.stack.pop(); ctx.inStack.delete(key);
    }
    ctx.cache.set(key, result);
    return result;
  }

  function evalRange(ctx, node, sheetIdx) {
    var target = sheetIdx;
    if (node.sheet) {
      target = resolveSheet(ctx.wb, node.sheet);
      if (target < 0) throw new SheetError(ERR.REF);
    }
    var extent = null;
    function bound(v, isCol) {
      if (v !== null && v !== undefined) return v;
      if (!extent) extent = dataExtent(ctx.wb, target);
      return isCol ? extent.maxCol : extent.maxRow;
    }
    var c1 = node.from.col, c2 = node.to.col, r1 = node.from.row, r2 = node.to.row;
    if (c1 === null || c1 === undefined) c1 = 1;
    if (c2 === null || c2 === undefined) c2 = bound(null, true);
    if (r1 === null || r1 === undefined) r1 = 1;
    if (r2 === null || r2 === undefined) r2 = bound(null, false);
    var colMin = Math.min(c1, c2), colMax = Math.max(c1, c2);
    var rowMin = Math.min(r1, r2), rowMax = Math.max(r1, r2);
    if (colMin < 1 || rowMin < 1 || colMax > MAX_COL || rowMax > MAX_ROW) {
      throw new SheetError(ERR.REF);
    }
    if ((colMax - colMin + 1) * (rowMax - rowMin + 1) > 1000000) {
      throw new SheetError(ERR.VALUE);
    }
    var rows = [];
    for (var r = rowMin; r <= rowMax; r++) {
      var rowArr = [];
      for (var c = colMin; c <= colMax; c++) rowArr.push(evalCellInternal(ctx, target, c, r));
      rows.push(rowArr);
    }
    return { __lunexiaRange: true, rows: rows, sheetIdx: target,
      colMin: colMin, rowMin: rowMin, colMax: colMax, rowMax: rowMax };
  }

  function evalNode(ctx, node, sheetIdx) {
    switch (node.t) {
      case 'num': return node.value;
      case 'str': return node.value;
      case 'bool': return node.value;
      case 'empty': return EMPTY;
      case 'error': throw new SheetError(node.code);
      case 'name': {
        if (normalizeName(node.name) === 'PI') return Math.PI;
        throw new SheetError(ERR.NAME);
      }
      case 'ref': {
        var target = sheetIdx;
        if (node.sheet) {
          target = resolveSheet(ctx.wb, node.sheet);
          if (target < 0) throw new SheetError(ERR.REF);
        }
        return evalCellInternal(ctx, target, node.col, node.row);
      }
      case 'range': return evalRange(ctx, node, sheetIdx);
      case 'percent': return toNumber(evalNode(ctx, node.arg, sheetIdx)) / 100;
      case 'unary': {
        var v = evalNode(ctx, node.arg, sheetIdx);
        if (v instanceof Date && node.op === '-') throw new SheetError(ERR.VALUE);
        var n = toNumber(v);
        return node.op === '-' ? -n : n;
      }
      case 'binary': return evalBinary(ctx, node, sheetIdx);
      case 'call': return evalCall(ctx, node, sheetIdx);
      default: throw new SheetError(ERR.VALUE);
    }
  }

  function evalBinary(ctx, node, sheetIdx) {
    var op = node.op;
    var left = evalNode(ctx, node.left, sheetIdx);
    var right = evalNode(ctx, node.right, sheetIdx);
    if (op === '&') return toText(left, ctx.lang) + toText(right, ctx.lang);
    if (['=', '<>', '<', '<=', '>', '>='].indexOf(op) !== -1) {
      // Curingas só valem em critérios/PROCV exato, não em comparações.
      var cmp = compareValues(left, right);
      switch (op) {
        case '=': return cmp === 0;
        case '<>': return cmp !== 0;
        case '<': return cmp < 0;
        case '<=': return cmp <= 0;
        case '>': return cmp > 0;
        case '>=': return cmp >= 0;
      }
    }
    // Datas: data + dias, data - dias, data - data
    var l = scalarize(left), r = scalarize(right);
    if (l instanceof Date || r instanceof Date) {
      if (l instanceof Date && r instanceof Date && op === '-') {
        return (l.getTime() - r.getTime()) / 86400000;
      }
      if (l instanceof Date && (op === '+' || op === '-')) {
        return new Date(l.getTime() + (op === '+' ? 1 : -1) * toNumber(r) * 86400000);
      }
      if (r instanceof Date && op === '+') {
        return new Date(r.getTime() + toNumber(l) * 86400000);
      }
      throw new SheetError(ERR.VALUE);
    }
    var a = toNumber(l), b = toNumber(r), out;
    switch (op) {
      case '+': out = a + b; break;
      case '-': out = a - b; break;
      case '*': out = a * b; break;
      case '/':
        if (b === 0) throw new SheetError(ERR.DIV0);
        out = a / b; break;
      case '%': // módulo binário
        if (b === 0) throw new SheetError(ERR.DIV0);
        out = a - b * Math.floor(a / b); break;
      case '^':
        out = Math.pow(a, b);
        if (isNaN(out)) throw new SheetError(ERR.VALUE);
        break;
      default: throw new SheetError(ERR.VALUE);
    }
    if (typeof out === 'number' && !isFinite(out)) throw new SheetError(ERR.VALUE);
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* Funções                                                             */
  /* ------------------------------------------------------------------ */

  // Achata argumentos: intervalos expandem; escalares marcados como diretos.
  function flattenArgs(ctx, args, sheetIdx) {
    var entries = [];
    args.forEach(function (arg) {
      if (arg.t === 'empty') { entries.push({ value: EMPTY, fromRange: false, empty: true }); return; }
      var v = evalNode(ctx, arg, sheetIdx);
      if (isRangeVal(v)) {
        v.rows.forEach(function (row) {
          row.forEach(function (cell) {
            entries.push({ value: cell, fromRange: true, empty: cell === EMPTY });
          });
        });
      } else {
        entries.push({ value: v, fromRange: false, empty: v === EMPTY });
      }
    });
    return entries;
  }

  // Números p/ SOMA/MÉDIA/MÍN/MÁX: em intervalo ignora texto/booleano/vazio;
  // argumento direto converte ("5", VERDADEIRO). Erro em intervalo propaga.
  function numbersFromArgs(ctx, args, sheetIdx) {
    var nums = [];
    flattenArgs(ctx, args, sheetIdx).forEach(function (e) {
      if (isErrVal(e.value)) throw new SheetError(e.value.code);
      if (e.empty) return;
      if (typeof e.value === 'number') { nums.push(e.value); return; }
      if (e.value instanceof Date) { nums.push(e.value.getTime() / 86400000); return; }
      if (!e.fromRange) nums.push(toNumber(e.value));
    });
    return nums;
  }

  function evalScalarArg(ctx, args, idx, sheetIdx) {
    if (idx >= args.length || args[idx].t === 'empty') return EMPTY;
    return scalarize(evalNode(ctx, args[idx], sheetIdx));
  }

  function argNumber(ctx, args, idx, sheetIdx, fallback) {
    var v = evalScalarArg(ctx, args, idx, sheetIdx);
    if (v === EMPTY) {
      if (fallback !== undefined) return fallback;
      throw new SheetError(ERR.VALUE);
    }
    return toNumber(v);
  }

  function wildcardRegex(pattern) {
    var out = '^';
    for (var i = 0; i < pattern.length; i++) {
      var ch = pattern.charAt(i);
      if (ch === '~' && i + 1 < pattern.length && '*?~'.indexOf(pattern.charAt(i + 1)) !== -1) {
        out += escapeRegExp(pattern.charAt(i + 1)); i++;
      } else if (ch === '*') out += '.*';
      else if (ch === '?') out += '.';
      else out += escapeRegExp(ch);
    }
    return new RegExp(out + '$', 'i');
  }
  function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function hasWildcard(s) { return /[*?]/.test(s.replace(/~[*?~]/g, '')); }

  function criteriaOperand(rest) {
    var s = rest.trim();
    if (s === '') return { kind: 'empty', value: '' };
    var b = parseBoolString(s);
    if (b !== null) return { kind: 'bool', value: b };
    var n = parseNumberString(s);
    if (n !== null) return { kind: 'number', value: n };
    var d = parseDateString(s);
    if (d) return { kind: 'date', value: d };
    return { kind: 'text', value: s };
  }

  // entry: {value, empty}; criteria: valor escalar já avaliado
  function matchCriteria(entry, criteria) {
    if (isErrVal(criteria)) throw new SheetError(criteria.code);
    if (isErrVal(entry.value)) return false;
    var empty = entry.empty || entry.value === EMPTY;
    if (criteria === EMPTY || criteria === null || criteria === undefined) criteria = 0;
    if (typeof criteria === 'number' || typeof criteria === 'boolean' || criteria instanceof Date) {
      if (empty) return false;
      return compareValues(entry.value, criteria) === 0;
    }
    var crit = String(criteria);
    var m = /^(>=|<=|<>|>|<|=)([\s\S]*)$/.exec(crit);
    var op = m ? m[1] : null;
    var operand = criteriaOperand(m ? m[2] : crit);
    if (operand.kind === 'empty') {
      if (op === '<>') return !empty && entry.value !== '';
      // "=" ou "" casa vazio e fórmula que devolve ""
      return empty || entry.value === '';
    }
    if (empty) return op === '<>'; // "<>x" conta vazias, como no Excel
    var cell = entry.value;
    if (!op || op === '=' || op === '<>') {
      var eq;
      if (operand.kind === 'text' && hasWildcard(operand.value) && typeof cell === 'string') {
        eq = wildcardRegex(operand.value).test(cell);
      } else if (operand.kind === 'text' && hasWildcard(operand.value)) {
        eq = wildcardRegex(operand.value).test(toText(cell));
      } else {
        eq = compareValues(cell, operand.value) === 0;
      }
      return op === '<>' ? !eq : eq;
    }
    var cmp = compareValues(cell, operand.value);
    switch (op) {
      case '>': return cmp > 0;
      case '>=': return cmp >= 0;
      case '<': return cmp < 0;
      case '<=': return cmp <= 0;
    }
    return false;
  }

  function rangeEntries(ctx, arg, sheetIdx) {
    var v = evalNode(ctx, arg, sheetIdx);
    if (isRangeVal(v)) {
      var entries = [];
      v.rows.forEach(function (row) {
        row.forEach(function (cell) {
          entries.push({ value: cell, fromRange: true, empty: cell === EMPTY });
        });
      });
      return { range: v, entries: entries };
    }
    return { range: null, entries: [{ value: v, fromRange: false, empty: v === EMPTY }] };
  }

  // SOMASE/CONT.SE/MÉDIASE e versões *SES
  function conditionalAggregate(ctx, args, sheetIdx, kind, multi) {
    var pairs = [], sumArg = null;
    if (multi) {
      // SOMASES(soma; crit1; critério1; ...) | CONT.SES(crit1; critério1; ...)
      var start = (kind === 'count') ? 0 : 1;
      if (kind !== 'count') sumArg = args[0];
      for (var i = start; i + 1 < args.length; i += 2) pairs.push([args[i], args[i + 1]]);
      if (!pairs.length) throw new SheetError(ERR.VALUE);
    } else {
      pairs.push([args[0], args[1]]);
      sumArg = args[2] || null;
    }
    var critRanges = pairs.map(function (p) { return rangeEntries(ctx, p[0], sheetIdx); });
    var criteria = pairs.map(function (p) { return evalScalarArg(ctx, [p[1]], 0, sheetIdx); });
    var len = critRanges[0].entries.length;
    var values = null;
    if (kind !== 'count') {
      values = sumArg ? rangeEntries(ctx, sumArg, sheetIdx).entries : critRanges[0].entries;
      // Intervalo de soma menor é expandido a partir do canto, como no Excel;
      // aqui, se os tamanhos diferem, usa o menor comprimento comum.
      len = Math.min(len, values.length);
    }
    critRanges.forEach(function (cr) { len = Math.min(len, cr.entries.length); });
    var total = 0, count = 0;
    for (var idx = 0; idx < len; idx++) {
      var ok = true;
      for (var p2 = 0; p2 < pairs.length; p2++) {
        if (!matchCriteria(critRanges[p2].entries[idx], criteria[p2])) { ok = false; break; }
      }
      if (!ok) continue;
      if (kind === 'count') { count++; continue; }
      var e = values[idx];
      if (isErrVal(e.value)) throw new SheetError(e.value.code);
      if (typeof e.value === 'number') { total += e.value; count++; }
      else if (e.value instanceof Date) { total += e.value.getTime() / 86400000; count++; }
      // texto/booleano/vazio no intervalo de soma são ignorados
    }
    if (kind === 'count') return count;
    if (kind === 'average') {
      if (!count) throw new SheetError(ERR.DIV0);
      return total / count;
    }
    return total;
  }

  function lookupCompare(lookup, cell, exact) {
    if (isErrVal(cell)) return null;
    if (cell === EMPTY) return compareValues(EMPTY, lookup);
    if (exact && typeof lookup === 'string' && hasWildcard(lookup) && typeof cell === 'string') {
      return wildcardRegex(lookup).test(cell) ? 0 : 1;
    }
    return compareValues(cell, lookup);
  }

  function vlookup(ctx, args, sheetIdx, horizontal) {
    var lookup = evalScalarArg(ctx, args, 0, sheetIdx);
    if (lookup === EMPTY) lookup = 0;
    var table = evalNode(ctx, args[1], sheetIdx);
    if (!isRangeVal(table)) throw new SheetError(ERR.VALUE);
    var index = Math.floor(argNumber(ctx, args, 2, sheetIdx));
    var exact = false;
    if (args.length > 3 && args[3].t !== 'empty') {
      var flag = evalScalarArg(ctx, args, 3, sheetIdx);
      exact = !(toBool(flag)); // FALSO/0 = exato; VERDADEIRO/1 = aproximado
    }
    var lines = horizontal
      ? table.rows[0].map(function (_, c) { return table.rows.map(function (r) { return r[c]; }); })
      : table.rows;
    var width = lines.length ? lines[0].length : 0;
    if (index < 1) throw new SheetError(ERR.VALUE);
    if (index > width) throw new SheetError(ERR.REF);
    var found = -1;
    for (var i = 0; i < lines.length; i++) {
      var cmp = lookupCompare(lookup, lines[i][0], exact);
      if (cmp === null) continue;
      if (exact) { if (cmp === 0) { found = i; break; } }
      else {
        if (cmp <= 0) found = i;
        else break; // aproximado pressupõe ordenado crescente
      }
    }
    if (found < 0) throw new SheetError(ERR.NA);
    var result = lines[found][index - 1];
    if (isErrVal(result)) throw new SheetError(result.code);
    return result;
  }

  function roundHalfAway(n, decimals) {
    var f = Math.pow(10, decimals);
    return Math.sign(n) * Math.round(Math.abs(n) * f + 1e-9) / f;
  }

  var FUNCTIONS = {};
  function def(names, min, max, fn) {
    names.forEach(function (name) {
      FUNCTIONS[normalizeName(name)] = { min: min, max: max, fn: fn };
    });
  }

  def(['SOMA', 'SUM', 'SUMA'], 1, Infinity, function (ctx, args, si) {
    return numbersFromArgs(ctx, args, si).reduce(function (a, b) { return a + b; }, 0);
  });
  def(['MÉDIA', 'MEDIA', 'AVERAGE', 'PROMEDIO'], 1, Infinity, function (ctx, args, si) {
    var nums = numbersFromArgs(ctx, args, si);
    if (!nums.length) throw new SheetError(ERR.DIV0);
    return nums.reduce(function (a, b) { return a + b; }, 0) / nums.length;
  });
  def(['MÍN', 'MIN', 'MÍNIMO', 'MINIMO'], 1, Infinity, function (ctx, args, si) {
    var nums = numbersFromArgs(ctx, args, si);
    return nums.length ? Math.min.apply(null, nums) : 0;
  });
  def(['MÁX', 'MAX', 'MÁXIMO', 'MAXIMO'], 1, Infinity, function (ctx, args, si) {
    var nums = numbersFromArgs(ctx, args, si);
    return nums.length ? Math.max.apply(null, nums) : 0;
  });
  def(['PRODUTO', 'PRODUCT', 'PRODUCTO'], 1, Infinity, function (ctx, args, si) {
    var nums = numbersFromArgs(ctx, args, si);
    return nums.length ? nums.reduce(function (a, b) { return a * b; }, 1) : 0;
  });
  def(['MEDIANA', 'MEDIAN'], 1, Infinity, function (ctx, args, si) {
    var nums = numbersFromArgs(ctx, args, si).sort(function (a, b) { return a - b; });
    if (!nums.length) throw new SheetError(ERR.VALUE);
    var mid = Math.floor(nums.length / 2);
    return nums.length % 2 ? nums[mid] : (nums[mid - 1] + nums[mid]) / 2;
  });
  def(['CONT.NÚM', 'CONT.NUM', 'COUNT', 'CONTAR'], 1, Infinity, function (ctx, args, si) {
    var count = 0;
    flattenArgs(ctx, args, si).forEach(function (e) {
      if (isErrVal(e.value)) {
        if (!e.fromRange) throw new SheetError(e.value.code);
        return;
      }
      if (e.empty) return;
      if (typeof e.value === 'number' || e.value instanceof Date) count++;
      else if (!e.fromRange && (typeof e.value === 'boolean' ||
               parseNumberString(String(e.value)) !== null)) count++;
    });
    return count;
  });
  def(['CONT.VALORES', 'COUNTA', 'CONTARA'], 1, Infinity, function (ctx, args, si) {
    var count = 0;
    flattenArgs(ctx, args, si).forEach(function (e) { if (!e.empty) count++; });
    return count;
  });
  def(['CONTAR.VAZIO', 'COUNTBLANK', 'CONTAR.BLANCO'], 1, 1, function (ctx, args, si) {
    var count = 0;
    flattenArgs(ctx, args, si).forEach(function (e) {
      if (e.empty || e.value === '') count++;
    });
    return count;
  });

  def(['SE', 'IF', 'SI'], 2, 3, function (ctx, args, si) {
    var cond = toBool(evalScalarArg(ctx, args, 0, si));
    if (cond) return args[1].t === 'empty' ? 0 : evalNode(ctx, args[1], si);
    if (args.length > 2) return args[2].t === 'empty' ? 0 : evalNode(ctx, args[2], si);
    return false;
  });
  function logical(ctx, args, si, isAnd) {
    var seen = false, result = isAnd;
    flattenArgs(ctx, args, si).forEach(function (e) {
      if (isErrVal(e.value)) throw new SheetError(e.value.code);
      if (e.empty) return;
      if (e.fromRange && typeof e.value === 'string') return; // texto em intervalo é ignorado
      var b = toBool(e.value);
      seen = true;
      result = isAnd ? (result && b) : (result || b);
    });
    if (!seen) throw new SheetError(ERR.VALUE);
    return result;
  }
  def(['E', 'AND', 'Y'], 1, Infinity, function (ctx, args, si) { return logical(ctx, args, si, true); });
  def(['OU', 'OR', 'O'], 1, Infinity, function (ctx, args, si) { return logical(ctx, args, si, false); });
  def(['NÃO', 'NAO', 'NOT', 'NO'], 1, 1, function (ctx, args, si) {
    return !toBool(evalScalarArg(ctx, args, 0, si));
  });
  def(['SEERRO', 'IFERROR', 'SI.ERROR'], 2, 2, function (ctx, args, si) {
    try {
      var v = evalNode(ctx, args[0], si);
      return scalarize(v);
    } catch (e) {
      if (e instanceof SheetError && e.code !== ERR.CYCLE) return evalNode(ctx, args[1], si);
      throw e;
    }
  });
  def(['SE.NÃO.DISP', 'IFNA'], 2, 2, function (ctx, args, si) {
    try {
      return scalarize(evalNode(ctx, args[0], si));
    } catch (e) {
      if (e instanceof SheetError && e.code === ERR.NA) return evalNode(ctx, args[1], si);
      throw e;
    }
  });

  def(['SOMASE', 'SUMIF', 'SUMAR.SI'], 2, 3, function (ctx, args, si) {
    return conditionalAggregate(ctx, args, si, 'sum', false);
  });
  def(['CONT.SE', 'COUNTIF', 'CONTAR.SI'], 2, 2, function (ctx, args, si) {
    return conditionalAggregate(ctx, args, si, 'count', false);
  });
  def(['MÉDIASE', 'MEDIASE', 'AVERAGEIF', 'PROMEDIO.SI'], 2, 3, function (ctx, args, si) {
    return conditionalAggregate(ctx, args, si, 'average', false);
  });
  def(['SOMASES', 'SUMIFS'], 3, Infinity, function (ctx, args, si) {
    return conditionalAggregate(ctx, args, si, 'sum', true);
  });
  def(['CONT.SES', 'COUNTIFS'], 2, Infinity, function (ctx, args, si) {
    return conditionalAggregate(ctx, args, si, 'count', true);
  });
  def(['MÉDIASES', 'AVERAGEIFS'], 3, Infinity, function (ctx, args, si) {
    return conditionalAggregate(ctx, args, si, 'average', true);
  });

  def(['PROCV', 'VLOOKUP', 'BUSCARV'], 3, 4, function (ctx, args, si) {
    return vlookup(ctx, args, si, false);
  });
  def(['PROCH', 'HLOOKUP', 'BUSCARH'], 3, 4, function (ctx, args, si) {
    return vlookup(ctx, args, si, true);
  });
  def(['ÍNDICE', 'INDICE', 'INDEX'], 2, 3, function (ctx, args, si) {
    var range = evalNode(ctx, args[0], si);
    if (!isRangeVal(range)) {
      var single = scalarize(range);
      var r0 = Math.floor(argNumber(ctx, args, 1, si));
      if (r0 !== 1) throw new SheetError(ERR.REF);
      return single;
    }
    var rowCount = range.rows.length, colCount = range.rows[0].length;
    var row = Math.floor(argNumber(ctx, args, 1, si));
    var col = (args.length > 2 && args[2].t !== 'empty')
      ? Math.floor(argNumber(ctx, args, 2, si)) : null;
    if (col === null) {
      if (rowCount === 1 && colCount > 1) { col = row; row = 1; }
      else col = 1;
    }
    if (row === 0 && col >= 1 && col <= colCount) {
      return { __lunexiaRange: true,
        rows: range.rows.map(function (r) { return [r[col - 1]]; }) };
    }
    if (col === 0 && row >= 1 && row <= rowCount) {
      return { __lunexiaRange: true, rows: [range.rows[row - 1].slice()] };
    }
    if (row < 1 || row > rowCount || col < 1 || col > colCount) {
      throw new SheetError(ERR.REF);
    }
    var v = range.rows[row - 1][col - 1];
    if (isErrVal(v)) throw new SheetError(v.code);
    return v;
  });
  def(['CORRESP', 'MATCH', 'COINCIDIR'], 2, 3, function (ctx, args, si) {
    var lookup = evalScalarArg(ctx, args, 0, si);
    if (lookup === EMPTY) lookup = 0;
    var range = evalNode(ctx, args[1], si);
    var cells;
    if (isRangeVal(range)) {
      if (range.rows.length > 1 && range.rows[0].length > 1) throw new SheetError(ERR.NA);
      cells = range.rows.length === 1
        ? range.rows[0]
        : range.rows.map(function (r) { return r[0]; });
    } else cells = [range];
    var type = (args.length > 2 && args[2].t !== 'empty')
      ? Math.floor(argNumber(ctx, args, 2, si)) : 1;
    var found = -1;
    for (var i = 0; i < cells.length; i++) {
      var cmp = lookupCompare(lookup, cells[i], type === 0);
      if (cmp === null) continue;
      if (type === 0) { if (cmp === 0) { found = i; break; } }
      else if (type > 0) { if (cmp <= 0) found = i; else break; }
      else { if (cmp >= 0) found = i; else break; }
    }
    if (found < 0) throw new SheetError(ERR.NA);
    return found + 1;
  });

  def(['CONCAT', 'CONCATENAR', 'CONCATENATE'], 1, Infinity, function (ctx, args, si) {
    var out = '';
    flattenArgs(ctx, args, si).forEach(function (e) {
      if (isErrVal(e.value)) throw new SheetError(e.value.code);
      out += toText(e.value, ctx.lang);
    });
    return out;
  });
  def(['TEXTO', 'TEXT'], 2, 2, function (ctx, args, si) {
    var v = evalScalarArg(ctx, args, 0, si);
    var fmt = toText(evalScalarArg(ctx, args, 1, si), ctx.lang);
    return formatWithPattern(v === EMPTY ? 0 : v, fmt, ctx.lang);
  });
  def(['MAIÚSCULA', 'MAIUSCULA', 'UPPER', 'MAYUSC'], 1, 1, function (ctx, args, si) {
    return toText(evalScalarArg(ctx, args, 0, si), ctx.lang).toUpperCase();
  });
  def(['MINÚSCULA', 'MINUSCULA', 'LOWER', 'MINUSC'], 1, 1, function (ctx, args, si) {
    return toText(evalScalarArg(ctx, args, 0, si), ctx.lang).toLowerCase();
  });
  def(['NÚM.CARACT', 'NUM.CARACT', 'LEN', 'LARGO'], 1, 1, function (ctx, args, si) {
    return toText(evalScalarArg(ctx, args, 0, si), ctx.lang).length;
  });
  def(['ESQUERDA', 'LEFT', 'IZQUIERDA'], 1, 2, function (ctx, args, si) {
    var s = toText(evalScalarArg(ctx, args, 0, si), ctx.lang);
    var n = Math.floor(argNumber(ctx, args, 1, si, 1));
    if (n < 0) throw new SheetError(ERR.VALUE);
    return s.slice(0, n);
  });
  def(['DIREITA', 'RIGHT', 'DERECHA'], 1, 2, function (ctx, args, si) {
    var s = toText(evalScalarArg(ctx, args, 0, si), ctx.lang);
    var n = Math.floor(argNumber(ctx, args, 1, si, 1));
    if (n < 0) throw new SheetError(ERR.VALUE);
    return n === 0 ? '' : s.slice(-n);
  });
  def(['EXT.TEXTO', 'MID', 'EXTRAE'], 3, 3, function (ctx, args, si) {
    var s = toText(evalScalarArg(ctx, args, 0, si), ctx.lang);
    var start = Math.floor(argNumber(ctx, args, 1, si));
    var n = Math.floor(argNumber(ctx, args, 2, si));
    if (start < 1 || n < 0) throw new SheetError(ERR.VALUE);
    return s.slice(start - 1, start - 1 + n);
  });
  def(['ARRUMAR', 'TRIM', 'ESPACIOS'], 1, 1, function (ctx, args, si) {
    return toText(evalScalarArg(ctx, args, 0, si), ctx.lang).trim().replace(/\s+/g, ' ');
  });
  def(['SUBSTITUIR', 'SUBSTITUTE', 'SUSTITUIR'], 3, 4, function (ctx, args, si) {
    var s = toText(evalScalarArg(ctx, args, 0, si), ctx.lang);
    var oldT = toText(evalScalarArg(ctx, args, 1, si), ctx.lang);
    var newT = toText(evalScalarArg(ctx, args, 2, si), ctx.lang);
    if (oldT === '') return s;
    if (args.length > 3 && args[3].t !== 'empty') {
      var nth = Math.floor(argNumber(ctx, args, 3, si)), seen = 0, idx = -1, from = 0;
      while (seen < nth) {
        idx = s.indexOf(oldT, from);
        if (idx === -1) return s;
        seen++; from = idx + oldT.length;
      }
      return s.slice(0, idx) + newT + s.slice(idx + oldT.length);
    }
    return s.split(oldT).join(newT);
  });

  def(['HOJE', 'TODAY', 'HOY'], 0, 0, function (ctx) {
    var now = ctx.now || new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });
  def(['AGORA', 'NOW', 'AHORA'], 0, 0, function (ctx) {
    return ctx.now ? new Date(ctx.now.getTime()) : new Date();
  });
  def(['DATA', 'DATE', 'FECHA'], 3, 3, function (ctx, args, si) {
    var y = Math.floor(argNumber(ctx, args, 0, si));
    var mo = Math.floor(argNumber(ctx, args, 1, si));
    var d = Math.floor(argNumber(ctx, args, 2, si));
    if (y >= 0 && y < 1900) y += 1900;
    return new Date(y, mo - 1, d);
  });
  def(['ANO', 'YEAR', 'AÑO'], 1, 1, function (ctx, args, si) {
    return toDateValue(evalScalarArg(ctx, args, 0, si)).getFullYear();
  });
  def(['MÊS', 'MES', 'MONTH'], 1, 1, function (ctx, args, si) {
    return toDateValue(evalScalarArg(ctx, args, 0, si)).getMonth() + 1;
  });
  def(['DIA', 'DAY'], 1, 1, function (ctx, args, si) {
    return toDateValue(evalScalarArg(ctx, args, 0, si)).getDate();
  });

  def(['ARRED', 'ROUND', 'REDONDEAR'], 1, 2, function (ctx, args, si) {
    return roundHalfAway(argNumber(ctx, args, 0, si),
      Math.floor(argNumber(ctx, args, 1, si, 0)));
  });
  def(['ABS'], 1, 1, function (ctx, args, si) { return Math.abs(argNumber(ctx, args, 0, si)); });
  def(['RAIZ', 'SQRT'], 1, 1, function (ctx, args, si) {
    var n = argNumber(ctx, args, 0, si);
    if (n < 0) throw new SheetError(ERR.VALUE);
    return Math.sqrt(n);
  });
  def(['POTÊNCIA', 'POTENCIA', 'POWER'], 2, 2, function (ctx, args, si) {
    var out = Math.pow(argNumber(ctx, args, 0, si), argNumber(ctx, args, 1, si));
    if (isNaN(out) || !isFinite(out)) throw new SheetError(ERR.VALUE);
    return out;
  });
  def(['INT', 'ENTERO'], 1, 1, function (ctx, args, si) {
    return Math.floor(argNumber(ctx, args, 0, si));
  });
  def(['TRUNCAR', 'TRUNC'], 1, 2, function (ctx, args, si) {
    var n = argNumber(ctx, args, 0, si);
    var f = Math.pow(10, Math.floor(argNumber(ctx, args, 1, si, 0)));
    return Math.trunc(n * f) / f;
  });
  def(['MOD', 'RESIDUO'], 2, 2, function (ctx, args, si) {
    var a = argNumber(ctx, args, 0, si), b = argNumber(ctx, args, 1, si);
    if (b === 0) throw new SheetError(ERR.DIV0);
    return a - b * Math.floor(a / b);
  });
  def(['PI'], 0, 0, function () { return Math.PI; });
  def(['EXP'], 1, 1, function (ctx, args, si) { return Math.exp(argNumber(ctx, args, 0, si)); });
  def(['LN'], 1, 1, function (ctx, args, si) {
    var n = argNumber(ctx, args, 0, si);
    if (n <= 0) throw new SheetError(ERR.VALUE);
    return Math.log(n);
  });
  def(['LOG10'], 1, 1, function (ctx, args, si) {
    var n = argNumber(ctx, args, 0, si);
    if (n <= 0) throw new SheetError(ERR.VALUE);
    return Math.log10(n);
  });
  def(['LOG'], 1, 2, function (ctx, args, si) {
    var n = argNumber(ctx, args, 0, si);
    var base = argNumber(ctx, args, 1, si, 10);
    if (n <= 0 || base <= 0 || base === 1) throw new SheetError(ERR.VALUE);
    return Math.log(n) / Math.log(base);
  });
  def(['SEN', 'SIN', 'SENO'], 1, 1, function (ctx, args, si) { return Math.sin(argNumber(ctx, args, 0, si)); });
  def(['COS'], 1, 1, function (ctx, args, si) { return Math.cos(argNumber(ctx, args, 0, si)); });
  def(['TAN'], 1, 1, function (ctx, args, si) { return Math.tan(argNumber(ctx, args, 0, si)); });

  def(['ÉNÚM', 'ENUM', 'ISNUMBER', 'ESNUMERO'], 1, 1, function (ctx, args, si) {
    try {
      var v = scalarize(evalNode(ctx, args[0], si));
      return typeof v === 'number' || v instanceof Date;
    } catch (e) {
      if (e instanceof SheetError && e.code !== ERR.CYCLE) return false;
      throw e;
    }
  });
  def(['ÉTEXTO', 'ISTEXT', 'ESTEXTO'], 1, 1, function (ctx, args, si) {
    try { return typeof scalarize(evalNode(ctx, args[0], si)) === 'string'; }
    catch (e) { if (e instanceof SheetError && e.code !== ERR.CYCLE) return false; throw e; }
  });
  def(['ÉERRO', 'ISERROR', 'ESERROR'], 1, 1, function (ctx, args, si) {
    try { scalarize(evalNode(ctx, args[0], si)); return false; }
    catch (e) { if (e instanceof SheetError && e.code !== ERR.CYCLE) return true; throw e; }
  });
  def(['ÉCÉL.VAZIA', 'ISBLANK', 'ESBLANCO'], 1, 1, function (ctx, args, si) {
    try { return scalarize(evalNode(ctx, args[0], si)) === EMPTY; }
    catch (e) { if (e instanceof SheetError && e.code !== ERR.CYCLE) return false; throw e; }
  });

  function toDateValue(v) {
    v = scalarize(v);
    if (v instanceof Date) return v;
    if (typeof v === 'string') {
      var d = parseDateString(v);
      if (d) return d;
    }
    if (typeof v === 'number') return new Date(v * 86400000);
    throw new SheetError(ERR.VALUE);
  }

  function evalCall(ctx, node, sheetIdx) {
    var fn = FUNCTIONS[normalizeName(node.name)];
    if (!fn) throw new SheetError(ERR.NAME);
    if (node.args.length < fn.min || node.args.length > fn.max) {
      throw new SheetError(ERR.VALUE);
    }
    return fn.fn(ctx, node.args, sheetIdx);
  }

  /* ------------------------------------------------------------------ */
  /* API pública de avaliação                                            */
  /* ------------------------------------------------------------------ */

  function publicValue(v) {
    if (v === EMPTY || v === undefined) return null;
    if (isErrVal(v)) return v.code;
    return v;
  }

  // evaluateCell(wb, sheetIdx|nomeDaAba, 'A1', opts?)
  function evaluateCell(wb, sheetIdx, ref, opts) {
    var si = resolveSheet(wb, sheetIdx);
    if (si < 0) return ERR.REF;
    var parsed = parseRef(ref);
    if (!parsed) return ERR.REF;
    if (parsed.sheet) {
      var target = resolveSheet(wb, parsed.sheet);
      if (target < 0) return ERR.REF;
      si = target;
    }
    var ctx = makeContext(wb, opts);
    return publicValue(evalCellInternal(ctx, si, parsed.col, parsed.row));
  }

  // Avalia uma fórmula avulsa no contexto do workbook.
  function evaluateFormula(formula, wb, sheetIdx, opts) {
    wb = wb || { sheets: [{ name: 'Planilha1', data: {} }], active: 0 };
    var si = resolveSheet(wb, sheetIdx);
    if (si < 0) return ERR.REF;
    var ctx = makeContext(wb, opts);
    try {
      var f = String(formula);
      if (f.charAt(0) !== '=') f = '=' + f;
      var v = scalarize(evalNode(ctx, parseFormula(f), si));
      return publicValue(v === EMPTY ? 0 : v);
    } catch (e) {
      if (e instanceof SheetError) return e.code;
      throw e;
    }
  }

  /*
   * Recalcula o workbook inteiro (cache compartilhado: cada célula é
   * avaliada uma vez, cadeias de dependência resolvem em ordem).
   * Devolve { sheets: [{ name, data: {A1: valorCalculado}, values: idem }],
   *           active } — mesma forma do workbook, com valores no lugar das fórmulas.
   */
  function evaluateAll(wb, opts) {
    var ctx = makeContext(wb, opts);
    var sheets = sheetsOf(wb).map(function (sheet, si) {
      var values = {};
      var data = sheetData(sheet);
      if (Array.isArray(data)) {
        data.forEach(function (row, r) {
          if (!Array.isArray(row)) return;
          row.forEach(function (cell, c) {
            if (cell === undefined || cell === null || cell === '') return;
            values[colName(c + 1) + (r + 1)] =
              publicValue(evalCellInternal(ctx, si, c + 1, r + 1));
          });
        });
      } else {
        Object.keys(data).forEach(function (key) {
          var p = parseRef(key);
          if (!p || p.sheet) return;
          values[p.ref] = publicValue(evalCellInternal(ctx, si, p.col, p.row));
        });
      }
      return { name: sheet.name, data: values, values: values };
    });
    return { sheets: sheets, active: (wb && typeof wb.active === 'number') ? wb.active : 0 };
  }

  function createWorkbook(sheetNames) {
    var names = (sheetNames && sheetNames.length) ? sheetNames : ['Planilha1'];
    return {
      sheets: names.map(function (name) { return { name: name, data: {} }; }),
      active: 0
    };
  }

  // Referências das quais uma fórmula depende (p/ UI destacar precedentes).
  function getDependencies(formula) {
    var deps = [];
    var ast;
    try { ast = parseFormula(String(formula).charAt(0) === '=' ? formula : '=' + formula); }
    catch (e) { return deps; }
    (function walk(node) {
      if (!node || typeof node !== 'object') return;
      if (node.t === 'ref') {
        deps.push({ sheet: node.sheet || null, col: node.col, row: node.row,
          ref: formatRef(node.col, node.row) });
      } else if (node.t === 'range') {
        deps.push({ sheet: node.sheet || null, range: true,
          from: { col: node.from.col, row: node.from.row },
          to: { col: node.to.col, row: node.to.row } });
      }
      ['left', 'right', 'arg'].forEach(function (k) { if (node[k]) walk(node[k]); });
      if (node.args) node.args.forEach(walk);
    })(ast);
    return deps;
  }

  /* ------------------------------------------------------------------ */
  /* shiftFormula: ajusta referências relativas (preencher/copiar)       */
  /* ------------------------------------------------------------------ */

  function shiftFormula(formula, dCol, dRow) {
    var original = String(formula);
    var hasEq = original.charAt(0) === '=';
    var body = hasEq ? original.slice(1) : original;
    var tokens = tokenize(body); // posições relativas ao corpo (sem '=')
    var replacements = [];
    tokens.forEach(function (tok, idx) {
      // Intervalo de linhas sem $: 1:5 desloca as linhas
      if (tok.type === 'num' && /^\d+$/.test(tok.raw || '') &&
          ((tokens[idx + 1] && tokens[idx + 1].type === 'colon') ||
           (tokens[idx - 1] && tokens[idx - 1].type === 'colon'))) {
        var newRow = tok.value + dRow;
        replacements.push({ start: tok.start, end: tok.end,
          text: (newRow >= 1 && newRow <= MAX_ROW) ? String(newRow) : ERR.REF });
        return;
      }
      // Ponta final de coluna inteira: A:B (o B vem como identificador)
      if (tok.type === 'ident' && tokens[idx - 1] && tokens[idx - 1].type === 'colon' &&
          colIndex(tok.value)) {
        var newCol = colIndex(tok.value) + dCol;
        replacements.push({ start: tok.start, end: tok.end,
          text: colName(newCol) || ERR.REF });
        return;
      }
      if (tok.type !== 'ref') return;
      var col = tok.col, row = tok.row, bad = false;
      if (col !== null && !tok.colAbs) col += dCol;
      if (row !== null && !tok.rowAbs) row += dRow;
      if ((col !== null && (col < 1 || col > MAX_COL)) ||
          (row !== null && (row < 1 || row > MAX_ROW))) bad = true;
      var text;
      if (bad) text = ERR.REF;
      else if (col !== null && row !== null) {
        text = formatRef(col, row, { colAbs: tok.colAbs, rowAbs: tok.rowAbs });
      } else if (col !== null) text = (tok.colAbs ? '$' : '') + colName(col);
      else text = (tok.rowAbs ? '$' : '') + row;
      replacements.push({ start: tok.cellStart, end: tok.cellEnd, text: text });
    });
    var out = body;
    for (var i = replacements.length - 1; i >= 0; i--) {
      var r = replacements[i];
      out = out.slice(0, r.start) + r.text + out.slice(r.end);
    }
    return (hasEq ? '=' : '') + out;
  }

  /* ------------------------------------------------------------------ */
  /* CSV                                                                 */
  /* ------------------------------------------------------------------ */

  function detectDelimiter(text) {
    var firstLine = '';
    var inQ = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (ch === '"') inQ = !inQ;
      if ((ch === '\n' || ch === '\r') && !inQ) break;
      firstLine += ch;
    }
    var counts = { ';': 0, ',': 0, '\t': 0, '|': 0 };
    inQ = false;
    for (var j = 0; j < firstLine.length; j++) {
      var c = firstLine.charAt(j);
      if (c === '"') inQ = !inQ;
      else if (!inQ && counts.hasOwnProperty(c)) counts[c]++;
    }
    var best = ';', bestCount = -1;
    [';', ',', '\t', '|'].forEach(function (d) {
      if (counts[d] > bestCount) { best = d; bestCount = counts[d]; }
    });
    return best;
  }

  /*
   * parseCSV(text, opts?) -> string[][] (ou valores tipados com opts.typed)
   * Detecta delimitador ; , tab |, respeita aspas ("" escapa, quebra de
   * linha dentro de aspas) e BOM.
   */
  function parseCSV(text, opts) {
    opts = opts || {};
    var s = String(text == null ? '' : text).replace(/^﻿/, '');
    if (s.trim() === '') return [];
    var delim = opts.delimiter || detectDelimiter(s);
    var rows = [], row = [], field = '', inQuotes = false, i = 0;
    function endField() { row.push(field); field = ''; }
    function endRow() { endField(); rows.push(row); row = []; }
    while (i < s.length) {
      var ch = s.charAt(i);
      if (inQuotes) {
        if (ch === '"') {
          if (s.charAt(i + 1) === '"') { field += '"'; i += 2; continue; }
          inQuotes = false; i++; continue;
        }
        field += ch; i++; continue;
      }
      if (ch === '"' && field === '') { inQuotes = true; i++; continue; }
      if (ch === delim) { endField(); i++; continue; }
      if (ch === '\r') {
        if (s.charAt(i + 1) === '\n') i++;
        endRow(); i++; continue;
      }
      if (ch === '\n') { endRow(); i++; continue; }
      field += ch; i++;
    }
    if (field !== '' || row.length) endRow();
    // Remove linhas finais totalmente vazias
    while (rows.length && rows[rows.length - 1].every(function (c) { return c === ''; })) {
      rows.pop();
    }
    if (opts.typed) {
      rows = rows.map(function (r) {
        return r.map(function (cell) {
          if (cell === '') return null;
          var b = parseBoolString(cell);
          if (b !== null) return b;
          var n = parseNumberString(cell);
          return n !== null ? n : cell;
        });
      });
    }
    return rows;
  }

  /*
   * toCSV(rows, opts?) — padrão pt: delimitador ';' e decimal com vírgula.
   * opts: { delimiter, decimalComma, lang, lineBreak }
   */
  function toCSV(rows, opts) {
    opts = opts || {};
    var delim = opts.delimiter || ';';
    var decimalComma = opts.decimalComma !== undefined
      ? !!opts.decimalComma : delim === ';';
    var eol = opts.lineBreak || '\r\n';
    function cellText(v) {
      if (v === null || v === undefined || v === EMPTY) return '';
      if (typeof v === 'boolean') return boolText(v, opts.lang);
      if (typeof v === 'number') {
        var s = String(v);
        return decimalComma ? s.replace('.', ',') : s;
      }
      if (v instanceof Date) return v.toISOString().slice(0, 10);
      var text = String(v);
      /* Anti-injeção de fórmula: texto começando com = + - @ não vira
         fórmula ao abrir o CSV em outra planilha. */
      if (/^[\t\r ]*[=+\-@]/.test(text) && !/^-?\d+([.,]\d+)?$/.test(text.trim())) {
        text = "'" + text;
      }
      return text;
    }
    return (rows || []).map(function (row) {
      return (row || []).map(function (cell) {
        var s = cellText(cell);
        if (s.indexOf(delim) !== -1 || s.indexOf('"') !== -1 ||
            s.indexOf('\n') !== -1 || s.indexOf('\r') !== -1) {
          s = '"' + s.replace(/"/g, '""') + '"';
        }
        return s;
      }).join(delim);
    }).join(eol);
  }

  /* ------------------------------------------------------------------ */
  /* Formatação                                                          */
  /* ------------------------------------------------------------------ */

  function normalizeLang(lang) {
    if (!lang) return 'pt-BR';
    var l = String(lang).replace('_', '-');
    if (l === 'pt') return 'pt-BR';
    if (l === 'en') return 'en-US';
    if (l === 'es') return 'es-ES';
    return l;
  }

  function defaultCurrency(lang) {
    var l = normalizeLang(lang);
    if (l === 'pt-BR') return 'BRL';
    if (l.indexOf('en') === 0) return 'USD';
    if (l === 'pt-PT' || l.indexOf('es') === 0 || /-(DE|FR|IT|NL|PT|ES)$/.test(l)) return 'EUR';
    return 'BRL';
  }

  /*
   * formatValue(value, fmt, lang)
   * fmt: 'general' | 'number' (2 casas) | 'currency' | 'currency-BRL' | 'BRL'
   *      | 'percent' | 'date' | 'datetime' | 'time' | 'text'
   *      | padrão estilo Excel ('#.##0,00', '0%', 'dd/mm/yyyy', ...)
   *      | { type, currency, decimals }
   */
  function formatValue(value, fmt, lang) {
    lang = normalizeLang(lang);
    if (value === null || value === undefined || value === EMPTY) return '';
    if (isErrVal(value)) return value.code;
    if (isErrorValue(value)) return value;
    if (typeof value === 'boolean') return boolText(value, lang);

    var type = 'general', currency = null, decimals = null;
    if (fmt && typeof fmt === 'object') {
      type = fmt.type || 'general';
      currency = fmt.currency || null;
      decimals = (fmt.decimals !== undefined) ? fmt.decimals : null;
    } else if (typeof fmt === 'string' && fmt) {
      var f = fmt.trim();
      var cm = /^currency[-_ ]?([A-Z]{3})?$/i.exec(f);
      if (cm) { type = 'currency'; currency = cm[1] ? cm[1].toUpperCase() : null; }
      else if (/^[A-Z]{3}$/.test(f) && ['BRL', 'USD', 'EUR', 'GBP', 'ARS', 'MXN'].indexOf(f) !== -1) {
        type = 'currency'; currency = f;
      } else if (['general', 'number', 'percent', 'date', 'datetime', 'time', 'text']
                 .indexOf(f.toLowerCase()) !== -1) {
        type = f.toLowerCase();
      } else {
        return formatWithPattern(value, f, lang);
      }
    }

    if (type === 'text') return toText(value, lang);
    if (type === 'date' || type === 'datetime' || type === 'time') {
      var d = (value instanceof Date) ? value : parseDateString(String(value));
      if (!d && typeof value === 'number') d = new Date(value * 86400000);
      if (!d) return toText(value, lang);
      var opts = type === 'date' ? { day: '2-digit', month: '2-digit', year: 'numeric' }
        : type === 'time' ? { hour: '2-digit', minute: '2-digit' }
        : { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' };
      return new Intl.DateTimeFormat(lang, opts).format(d);
    }
    if (value instanceof Date) return formatValue(value, 'date', lang);
    var n = (typeof value === 'number') ? value : parseNumberString(String(value));
    if (n === null) return toText(value, lang);

    if (type === 'currency') {
      return new Intl.NumberFormat(lang, {
        style: 'currency', currency: currency || defaultCurrency(lang),
        minimumFractionDigits: decimals === null ? 2 : decimals,
        maximumFractionDigits: decimals === null ? 2 : decimals
      }).format(n);
    }
    if (type === 'percent') {
      var dec = decimals === null ? 0 : decimals;
      return new Intl.NumberFormat(lang, {
        style: 'percent', minimumFractionDigits: dec, maximumFractionDigits: dec
      }).format(n);
    }
    if (type === 'number') {
      var dec2 = decimals === null ? 2 : decimals;
      return new Intl.NumberFormat(lang, {
        minimumFractionDigits: dec2, maximumFractionDigits: dec2
      }).format(n);
    }
    return new Intl.NumberFormat(lang, { maximumFractionDigits: 10 }).format(n);
  }

  // Padrão estilo Excel usado por TEXTO() e formatValue com padrão.
  function formatWithPattern(value, pattern, lang) {
    lang = normalizeLang(lang);
    if (value === null || value === undefined || value === EMPTY) value = 0;
    if (isErrVal(value)) return value.code;
    if (typeof value === 'boolean') return boolText(value, lang);
    var pat = String(pattern || 'general');
    if (/^general$/i.test(pat.trim())) return formatValue(value, 'general', lang);

    // Seções positivo;negativo;zero
    var sections = splitPatternSections(pat);
    var num = (typeof value === 'number') ? value
      : (value instanceof Date ? null : parseNumberString(String(value)));
    if (sections.length > 1 && num !== null) {
      if (num < 0 && sections[1]) return formatWithPattern(Math.abs(num), sections[1], lang);
      if (num === 0 && sections[2]) return formatWithPattern(0, sections[2], lang);
      pat = sections[0];
    }

    // Literais entre aspas
    var literals = [];
    pat = pat.replace(/"([^"]*)"/g, function (_, lit) {
      literals.push(lit);
      return '\u0001' + (literals.length - 1) + '\u0001';
    });
    pat = pat.replace(/\[[^\]]*\]/g, ''); // [Red], [$-pt-BR] etc.

    var isDatePattern = /(yyyy|aaaa|yy|aa|dd|mmmm|mmm)/i.test(pat) ||
      (/(^|[^a-z])(d|m)([^a-z]|$)/i.test(pat) && /[/\-]/.test(pat) && !/[0#]/.test(pat));
    if (isDatePattern) {
      var d = (value instanceof Date) ? value
        : (num !== null ? new Date(num * 86400000) : parseDateString(String(value)));
      if (d && !isNaN(d.getTime())) return restoreLiterals(formatDatePattern(d, pat, lang), literals);
      return toText(value, lang);
    }
    if (value instanceof Date) return formatValue(value, 'date', lang);
    if (num === null) return toText(value, lang);

    var pct = pat.indexOf('%') !== -1;
    var currencyMatch = /(R\$|US\$|\$|€|£)/.exec(pat);
    var core = pat.replace(/R\$|US\$|\$|€|£|%/g, '').trim();

    // Científico 0,00E+00
    if (/[0#][.,][0#]+[eE][+-]0+/.test(core)) {
      var decSci = (core.split(/[.,]/)[1].match(/[0#]/g) || []).length;
      var sci = num.toExponential(decSci);
      if (lang.indexOf('pt') === 0 || lang.indexOf('es') === 0) sci = sci.replace('.', ',');
      return restoreLiterals(sci, literals);
    }

    // Separador decimal do padrão: o último entre '.' e ',' quando há os dois;
    // com um só, é decimal se seguido apenas de zeros (0,00 / 0.00).
    var decSep = null, groupSep = null;
    var lastDot = core.lastIndexOf('.'), lastComma = core.lastIndexOf(',');
    if (lastDot !== -1 && lastComma !== -1) {
      decSep = lastDot > lastComma ? '.' : ',';
      groupSep = decSep === '.' ? ',' : '.';
    } else if (lastDot !== -1 || lastComma !== -1) {
      var sep = lastDot !== -1 ? '.' : ',';
      var after = core.slice(core.lastIndexOf(sep) + 1);
      if (/^0+$/.test(after)) decSep = sep; else groupSep = sep;
    }
    var decimals = 0, intZeros = 1;
    if (decSep) {
      var decPart = core.slice(core.lastIndexOf(decSep) + 1);
      decimals = (decPart.match(/[0#]/g) || []).length;
    }
    var intPart = decSep ? core.slice(0, core.lastIndexOf(decSep)) : core;
    intZeros = Math.max(1, (intPart.match(/0/g) || []).length);

    var formatted = new Intl.NumberFormat(lang, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      minimumIntegerDigits: intZeros,
      useGrouping: !!groupSep
    }).format(pct ? num * 100 : num);

    var prefix = '', suffix = '';
    if (currencyMatch) {
      var beforeCore = pat.slice(0, currencyMatch.index).replace(/[\s0#.,]/g, '');
      if (currencyMatch.index <= pat.search(/[0#]/)) prefix = currencyMatch[0] + ' ';
      else suffix = ' ' + currencyMatch[0];
      if (beforeCore) prefix = beforeCore + prefix;
    }
    if (pct) suffix += '%';
    // Texto literal solto no padrão (ex.: 0" kg" já tratado; 0 kg sem aspas)
    var stray = pat.replace(/R\$|US\$|\$|€|£|%|[0#.,\s]/g, '');
    if (stray && !currencyMatch) suffix += stray;
    return restoreLiterals(prefix + formatted + suffix, literals);
  }

  function splitPatternSections(pat) {
    var parts = [], cur = '', inQ = false;
    for (var i = 0; i < pat.length; i++) {
      var ch = pat.charAt(i);
      if (ch === '"') inQ = !inQ;
      if (ch === ';' && !inQ) { parts.push(cur); cur = ''; continue; }
      cur += ch;
    }
    parts.push(cur);
    return parts;
  }

  function restoreLiterals(s, literals) {
    return s.replace(/\u0001(\d+)\u0001/g, function (_, idx) { return literals[+idx] || ''; });
  }

  function formatDatePattern(d, pat, lang) {
    var monthLong = new Intl.DateTimeFormat(lang, { month: 'long' }).format(d);
    var monthShort = new Intl.DateTimeFormat(lang, { month: 'short' }).format(d).replace(/\.$/, '');
    var weekdayLong = new Intl.DateTimeFormat(lang, { weekday: 'long' }).format(d);
    var weekdayShort = new Intl.DateTimeFormat(lang, { weekday: 'short' }).format(d).replace(/\.$/, '');
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    var tokens = [
      [/dddd/i, weekdayLong], [/ddd/i, weekdayShort],
      [/mmmm/i, monthLong], [/mmm/i, monthShort],
      [/yyyy|aaaa/i, String(d.getFullYear())],
      [/yy|aa/i, pad(d.getFullYear() % 100)],
      [/mm/i, pad(d.getMonth() + 1)],
      [/dd/i, pad(d.getDate())],
      [/hh/i, pad(d.getHours())],
      [/ss/i, pad(d.getSeconds())],
      [/m/i, String(d.getMonth() + 1)],
      [/d/i, String(d.getDate())],
      [/h/i, String(d.getHours())]
    ];
    var out = '', i = 0;
    while (i < pat.length) {
      var matched = false;
      for (var t = 0; t < tokens.length; t++) {
        var m = tokens[t][0].exec(pat.slice(i));
        if (m && m.index === 0) { out += tokens[t][1]; i += m[0].length; matched = true; break; }
      }
      if (!matched) { out += pat.charAt(i); i++; }
    }
    return out;
  }

  /* ------------------------------------------------------------------ */

  var api = {
    VERSION: VERSION,
    ERRORS: ERR,
    SheetError: SheetError,
    isError: isErrorValue,
    colName: colName,
    colIndex: colIndex,
    formatRef: formatRef,
    cellRef: formatRef,
    parseRef: parseRef,
    parseRange: parseRange,
    quoteSheetName: quoteSheetName,
    parseFormula: parseFormula,
    tokenize: tokenize,
    evaluateCell: evaluateCell,
    evaluateFormula: evaluateFormula,
    evaluateAll: evaluateAll,
    recalculate: evaluateAll,
    createWorkbook: createWorkbook,
    getDependencies: getDependencies,
    shiftFormula: shiftFormula,
    parseCSV: parseCSV,
    toCSV: toCSV,
    formatValue: formatValue,
    formatWithPattern: formatWithPattern,
    parseNumberString: parseNumberString,
    functionNames: Object.keys(FUNCTIONS).sort()
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (global) global.LunexiaSheet = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
