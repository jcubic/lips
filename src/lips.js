/**@license
 *   __ __                          __
 *  / / \ \       _    _  ___  ___  \ \
 * | |   \ \     | |  | || . \/ __>  | |
 * | |    > \    | |_ | ||  _/\__ \  | |
 * | |   / ^ \   |___||_||_|  <___/  | |
 *  \_\ /_/ \_\                     /_/
 *
 * <https://lips.js.org>
 *
 * LIPS is Pretty Simple - Scheme based powerful LISP in JavaScript
 *
 * Copyright (c) 2018-2026 Jakub T. Jankiewicz <https://jcubic.pl/me>
 * Released under the MIT license
 *
 * Includes:
 *
 * ucs2decode function from Punycode v 2.1.1 by Mathias Bynens MIT License
 *
 * Author: Diego Perini (diego.perini at gmail.com)
 * Summary: cross-browser wrapper for DOMContentLoaded
 * Updated: 20101020
 * License: MIT
 * Version: 1.2
 *
 * contentloaded.js
 *
 * URL:
 * http://javascript.nwbox.com/ContentLoaded/
 * http://javascript.nwbox.com/ContentLoaded/MIT-LICENSE
 *
 * The rationalize algorithm is by Per M.A. Bothner, Alan Bawden and Marc Feeley.
 * source: Kawa, C-Gambit
 *
 * Build time: {{DATE}}
 */
/*
 * TODO: consider using exec in env.eval or use different maybe_async code
 */
/* global jQuery, BigInt, Map, WeakMap, Set, Symbol, importScripts, Uint8Array */
"use strict";

const root = typeof global !== 'undefined' ? global : self;

import { addExtension, Encoder } from 'cbor-x';
import { pack, unpack } from 'lzjb-pack';
import unfetch from 'unfetch/dist/unfetch.mjs';

/* c8 ignore next 3 */
if (!root.fetch) {
    root.fetch = unfetch;
}

// -------------------------------------------------------------------------
// :: typechecking maps
// -------------------------------------------------------------------------
const type_mapping = {
    'pair': Pair,
    'symbol': LSymbol,
    'number': LNumber,
    'array': Array,
    'nil': Nil,
    'character': LCharacter,
    'values': Values,
    'input-port': InputPort,
    'output-port': OutputPort,
    'regex': RegExp,
    'syntax': Syntax,
    'eof': EOF,
    'macro': Macro,
    'string': LString,
    'native-symbol': Symbol
};
const type_constants = new Map([
    [NaN, 'NaN'],
    [null, 'null']
]);
// precomputed once - `type` is called on every typecheck (hot path) and
// Object.entries(type_mapping) would otherwise allocate a fresh array of
// [key, class] pairs on every single call
const type_mapping_entries = Object.entries(type_mapping);
// -------------------------------------------------------------------------

let fs, path, node_require;

const BN = root.BN;

/* c8 ignore next 32 */
function contentLoaded(win, fn) {
    var done = false, top = true,

        doc = win.document,
        root = doc.documentElement,
        modern = doc.addEventListener,

        add = modern ? 'addEventListener' : 'attachEvent',
        rem = modern ? 'removeEventListener' : 'detachEvent',
        pre = modern ? '' : 'on',

        init = function(e) {
            if (e.type == 'readystatechange' && doc.readyState != 'complete') return;
            (e.type == 'load' ? win : doc)[rem](pre + e.type, init, false);
            if (!done && (done = true)) fn.call(win, e.type || e);
        },

        poll = function() {
            try { root.doScroll('left'); } catch(e) { setTimeout(poll, 50); return; }
            init('poll');
        };

    if (doc.readyState == 'complete') fn.call(win, 'lazy');
    else {
        if (!modern && root.doScroll) {
            try { top = !win.frameElement; } catch(e) { }
            if (top) poll();
        }
        doc[add](pre + 'DOMContentLoaded', init, false);
        doc[add](pre + 'readystatechange', init, false);
        win[add](pre + 'load', init, false);
    }
}
// -------------------------------------------------------------------------
/* c8 ignore next 13 */
function log(x, ...args) {
    if (is_plain_object(x) && is_debug(args[0])) {
        console.log(map_object(x, function(value) {
            return to_string(value, true);
        }));
    } else if (is_debug()) {
        console.log(to_string(x, true), ...args.map(item => {
            return to_string(item, true);
        }));
    }
}

// ----------------------------------------------------------------------
// fast global gate: is_debug() runs in hot paths (every eval step, macros) and
// its user_env.get('DEBUG') is a full env-chain walk. Keep a module flag that
// mirrors whether DEBUG is set to a truthy value (updated by Environment.set)
// so the common (debug-off) case is a single boolean test.
// ----------------------------------------------------------------------
let _debug_enabled = false;
/* c8 ignore start */
function is_debug(n = null) {
    if (!_debug_enabled) {
        return false;
    }
    let debug = user_env?.get('DEBUG', { throwError: false });
    if (n === null) {
        return debug === true;
    }
    debug = debug?.valueOf();
    if (Array.isArray(n)) {
        return n.includes(debug);
    }
    return debug === n;
}
/* c8 ignore stop */
// functions generate regexes to match number rational, integer, complex, complex+rational
function num_mnemicic_re(mnemonic) {
    return mnemonic ? `(?:#${mnemonic}(?:#[ie])?|#[ie]#${mnemonic})` : '(?:#[ie])?';
}
function gen_rational_re(mnemonic, range) {
    return `${num_mnemicic_re(mnemonic)}[+-]?${range}+/${range}+`;
}
// TODO: float complex
function gen_complex_re(mnemonic, range) {
    // [+-]i have (?=..) so it don't match +i from +inf.0
    return `${num_mnemicic_re(mnemonic)}(?:[+-]?(?:${range}+/${range}+|nan.0|inf.0|${range}+))?(?:[+-]i|[+-]?(?:${range}+/${range}+|${range}+|nan.0|inf.0)i)(?=[()[\\]\\s]|$)`;
}
function gen_integer_re(mnemonic, range) {
    return `${num_mnemicic_re(mnemonic)}[+-]?${range}+`;
}
const float_types = '[esfdl]';
const float_sci_re = new RegExp(float_types, 'i');
const re_re = /^#\/((?:\\\/|[^/]|\[[^\]]*\/[^\]]*\])+)\/([gimyus]*)$/;
var float_stre = `(?:[-+]?(?:[0-9]+(?:${float_types}[-+]?[0-9]+)|(?:\\.[0-9]+|[0-9]+\\.[0-9]*)(?:${float_types}[-+]?[0-9]+)?)|[0-9]+\\.)`;
// TODO: extend to ([+-]1/2|float)([+-]1/2|float)
var complex_float_stre = `(?:#[ied])?(?:[+-]?(?:[0-9][0-9_]*/[0-9][0-9_]*|nan.0|inf.0|${float_stre}|[+-]?[0-9]+))?(?:${float_stre}|[+-](?:[0-9]+/[0-9]+|[0-9]+|nan.0|inf.0))i`;

var float_re = new RegExp(`^(#[ied])?${float_stre}$`, 'i');
function make_complex_match_re(mnemonic, range) {
    // complex need special treatment of 10e+1i when it's hex or decimal
    var neg = mnemonic === 'x' ? `(?!\\+|${range})` : `(?!\\.|${range})`;
    var fl = '';
    if (['', 'd'].includes(mnemonic)) {
        fl = `(?:[-+]?(?:[0-9]+(?:${float_types}[-+]?[0-9]+)|(?:\\.[0-9]+|[0-9]+\\.[0-9]*(?![0-9]))(?:${float_types}[-+]?[0-9]+)?))`;
    }
    return new RegExp(`^((?:(?:${fl}|[-+]?inf.0|[-+]?nan.0|[+-]?${range}+/${range}+(?!${range})|[+-]?${range}+)${neg})?)(${fl}|[-+]?inf.0|[-+]?nan.0|[+-]?${range}+/${range}+|[+-]?${range}+|[+-])i$`, 'i');
}
var complex_list_re = (function() {
    var result = {};
    [
        [10, 'd', '[0-9]'],
        [16, 'x', '[0-9a-fA-F]'],
        [8, 'o', '[0-7]'],
        [2, 'b', '[01]']
    ].forEach(([radix, mnemonic, range]) => {
        result[radix] = make_complex_match_re(mnemonic, range);
    });
    return result;
})();
const characters = {
    'alarm': '\x07',
    'backspace': '\x08',
    'delete': '\x7F',
    'escape': '\x1B',
    'newline': '\n',
    'null': '\x00',
    'return': '\r',
    'space': ' ',
    'tab': '\t',
    // new symbols from ASCII table in SRFI-175
    'dle': '\x10',
    'soh': '\x01',
    'dc1': '\x11',
    'stx': '\x02',
    'dc2': '\x12',
    'etx': '\x03',
    'dc3': '\x13',
    'eot': '\x04',
    'dc4': '\x14',
    'enq': '\x05',
    'nak': '\x15',
    'ack': '\x06',
    'syn': '\x16',
    'bel': '\x07',
    'etb': '\x17',
    'bs': '\x08',
    'can': '\x18',
    'ht': '\x09',
    'em': '\x19',
    'lf': '\x0a',
    'sub': '\x1a',
    'vt': '\x0b',
    'esc': '\x1b',
    'ff': '\x0c',
    'fs': '\x1c',
    'cr': '\x0d',
    'gs': '\x1d',
    'so': '\x0e',
    'rs': '\x1e',
    'si': '\x0f',
    'us': '\x1f',
    'del': '\x7f'
};
// -------------------------------------------------------------------------
// :: ref: https://github.com/bestiejs/punycode.js/blob/master/punycode.js
// -------------------------------------------------------------------------
function ucs2decode(string) {
    const output = [];
    let counter = 0;
    const length = string.length;
    while (counter < length) {
        const value = string.charCodeAt(counter++);
        if (value >= 0xD800 && value <= 0xDBFF && counter < length) {
            // It's a high surrogate, and there is a next character.
            const extra = string.charCodeAt(counter++);
            if ((extra & 0xFC00) === 0xDC00) { // Low surrogate.
                output.push(((value & 0x3FF) << 10) + (extra & 0x3FF) + 0x10000);
            } else {
                // It's an unmatched surrogate; only append this code unit, in case the
                // next code unit is the high surrogate of a surrogate pair.
                output.push(value);
                counter--;
            }
        } else {
            output.push(value);
        }
    }
    return output;
}
// -------------------------------------------------------------------------
const character_symbols = Object.keys(characters).join('|');
const char_sre_re = `#\\\\(?:x[0-9a-f]+|${character_symbols}|[\\s\\S])`;
const char_re = new RegExp(`^${char_sre_re}$`, 'i');
// Complex with (int) (float) (rational)
function make_num_stre(fn) {
    const ranges = [
        ['o', '[0-7]'],
        ['x', '[0-9a-fA-F]'],
        ['b', '[01]'],
        ['d', '[0-9]'],
        ['', '[0-9]']
    ];
    // float exception that don't accept mnemonics
    let result = ranges.map(([m, range]) => fn(m, range)).join('|');
    if (fn === gen_complex_re) {
        result = complex_float_stre + '|' + result;
    }
    return result;
}
function make_type_re(fn) {
    return new RegExp('^(?:' + make_num_stre(fn) + ')$', 'i');
}
const complex_re = make_type_re(gen_complex_re);
const rational_re = make_type_re(gen_rational_re);
const int_re = make_type_re(gen_integer_re);
const big_int_re = /^(([-+]?[0-9]*)(?:\.([0-9]+))?)e([-+]?[0-9]+)/i;

// regexes with full range but without mnemonics for string->number
const int_bare_re = new RegExp('^(?:' + gen_integer_re('', '[0-9a-f]') + ')$', 'i');
const rational_bare_re = new RegExp('^(?:' + gen_rational_re('', '[0-9a-f]') + ')$', 'i');
const complex_bare_re = new RegExp('^(?:' + gen_complex_re('', '[0-9a-f]') + ')$', 'i');

const complex_bare_match_re = make_complex_match_re('', '[0-9a-fA-F]');

const pre_num_parse_re = /((?:#[xodbie]){0,2})(.*)/i;

function num_pre_parse(arg) {
    var parts = arg.match(pre_num_parse_re);
    var options = {
        inexact: undefined,
        radix: undefined,
        number: undefined
    };
    if (parts[1]) {
        var type = parts[1].replace(/#/g, '').toLowerCase().split('');
        if (type.includes('x')) {
            options.radix = 16;
        } else if (type.includes('o')) {
            options.radix = 8;
        } else if (type.includes('b')) {
            options.radix = 2;
        } else if (type.includes('d')) {
            options.radix = 10;
        }
        if (type.includes('i')) {
            options.inexact = true;
        }
        if (type.includes('e')) {
            options.exact = true;
        }
    }
    options.number = parts[2];
    return options;
}
// ----------------------------------------------------------------------
function parse_rational(arg, radix = 10) {
    var parse = num_pre_parse(arg);
    var parts = parse.number.split('/');
    var num = LRational({
        num: LNumber([parts[0], parse.radix || radix]),
        denom: LNumber([parts[1], parse.radix || radix])
    });
    if (parse.inexact) {
        return num.valueOf();
    } else {
        return num;
    }
}
// ----------------------------------------------------------------------
function parse_integer(arg, radix = 10) {
    var parse = num_pre_parse(arg);
    if (parse.inexact) {
        return LFloat(parseInt(parse.number, parse.radix || radix), true);
    }
    return LNumber([parse.number, parse.radix || radix]);
}
// ----------------------------------------------------------------------
function parse_character(arg) {
    var m = arg.match(/#\\x([0-9a-f]+)$/i);
    var char;
    if (m) {
        var ord = parseInt(m[1], 16);
        char = String.fromCodePoint(ord);
    } else {
        m = arg.match(/#\\([\s\S]+)$/);
        if (m) {
            char = m[1];
        }
    }
    if (char) {
        return LCharacter(char);
    }
    throw new Error('Parse: invalid character');
}
// ----------------------------------------------------------------------
function parse_complex(arg, radix = 10) {
    function parse_num(n) {
        var value;
        if (n === '+') {
            value = LNumber(1);
        } else if (n === '-') {
            value = LNumber(-1);
        } else if (n.match(int_bare_re) && !n.match(big_int_re)) {
            value = LNumber([n, radix]);
        } else if (n.match(rational_bare_re)) {
            var parts = n.split('/');
            value = LRational({
                num: LNumber([parts[0], radix]),
                denom: LNumber([parts[1], radix])
            });
        } else if (n.match(float_re)) {
            var float = parse_float(n);
            if (parse.exact) {
                return float.toRational();
            }
            return float;
        } else if (n.match(/nan.0$/i)) {
            return LNumber(NaN);
        } else if (n.match(/inf.0$/i)) {
            if (n[0] === '-') {
                return inf_minus;
            }
            return inf_plus;
        } else {
            throw new Error('Internal Parser Error');
        }
        if (parse.inexact) {
            return LFloat(value.valueOf(), true);
        }
        return value;
    }
    var parse = num_pre_parse(arg);
    radix = parse.radix || radix;
    var parts;
    var bare_match = parse.number.match(complex_bare_match_re);
    if (radix !== 10 && bare_match) {
        parts = bare_match;
    } else {
        parts = parse.number.match(complex_list_re[radix]);
    }
    var re, im;
    im = parse_num(parts[2]);
    if (parts[1]) {
        re = parse_num(parts[1]);
    } else {
        // an imaginary-only literal (e.g. 0.5i, +1/10i) has an *exact* zero real
        // part; the imaginary part carries the exactness. Using an inexact 0.0
        // here would make (+ 1/10 0.01i) => 0.1+0.01i instead of 1/10+0.01i.
        re = LNumber(0);
    }
    if (im.cmp(0) === 0 && im.__type__ === 'bigint') {
        return re;
    }
    return LComplex({ im, re });
}
// ----------------------------------------------------------------------
function is_int(value) {
    return parseInt(value.toString(), 10) === value;
}
// ----------------------------------------------------------------------
function parse_big_int(str) {
    var num_match = str.match(big_int_re);
    if (num_match) {
        var exponent = parseInt(num_match[4], 10);
        var mantisa;// = parseFloat(num_match[1]);
        var digits = num_match[1].replace(/[-+]?([0-9]*)\..+$/, '$1').length;
        var decimal_points = num_match[3] && num_match[3].length;
        if (digits < Math.abs(exponent)) {
            mantisa = LNumber([num_match[1].replace(/\./, ''), 10]);
            if (decimal_points) {
                exponent -= decimal_points;
            }
        }
    }
    return { exponent, mantisa };
}

// ----------------------------------------------------------------------
function string_to_float(str) {
    if (str.match(float_sci_re)) {
        str = str.replace(float_sci_re, 'e');
        const [coefficient, exponent] = str.split('e');
        const decimal_places = Math.abs(parseInt(exponent));
        if (decimal_places < 7 && exponent < 0) {
            const zeros = '0'.repeat(decimal_places - 1);
            const sign = coefficient[0] === '-' ? '-' : '+';
            const digits = coefficient.replace(/(^[-+])|\./g, '');
            const float_str = `${sign}0.${zeros}${digits}`;
            return parseFloat(float_str);
        }
    }
    return parseFloat(str);
}

// ----------------------------------------------------------------------
function parse_float(arg) {
    const parse = num_pre_parse(arg);
    let value = string_to_float(parse.number);
    const simple_number = (parse.number.match(/\.0$/) ||
                         !parse.number.match(/\./)) && !parse.number.match(/e/i);
    if (!parse.inexact) {
        if (parse.exact && simple_number) {
            return LNumber(value);
        }
        if (parse.exact) {
            // positive big num that eval to int e.g.: 1.2e+20
            if (is_int(value) &&
                Number.isSafeInteger(value) &&
                parse.number.match(/e\+?[0-9]/i)) {
                return LNumber(value);
            }
            // calculate big int and big fraction by hand
            // it doesn't fit into JS float
            const { mantisa, exponent } = parse_big_int(parse.number);
            if (mantisa !== undefined && exponent !== undefined) {
                const factor = LNumber(10).pow(LNumber(Math.abs(exponent)));
                if (parse.exact && exponent < 0) {
                    return LRational({ num: mantisa, denom: factor });
                } else if (exponent > 0 && (parse.exact || !parse.number.match(/\./))) {
                    return LNumber(mantisa).mul(factor);
                }
            }
        }
    }
    value = LFloat(value, true);
    if (parse.exact) {
        return value.toRational();
    }
    return value;
}
// ----------------------------------------------------------------------
function parse_string(string) {
    const body = string.slice(1, -1);
    // fast path: a string without any escape (the common case) is its own value
    // - R7RS keeps every non-escape character verbatim, literal line endings
    // included - so there is nothing to decode.
    if (body.indexOf('\\') === -1) {
        const plain = LString(body);
        plain.freeze();
        return plain;
    }
    // single character escapes; \f and \/ are kept for JSON compatibility
    const simple = {
        a: '\x07',   // alarm         U+0007
        b: '\b',     // backspace     U+0008
        t: '\t',     // tab           U+0009
        n: '\n',     // linefeed      U+000A
        r: '\r',     // return        U+000D
        f: '\f',     // form feed     U+000C
        '"': '"',    // double quote  U+0022
        '\\': '\\',  // backslash     U+005C
        '|': '|',    // vertical line U+007C
        '/': '/'     // solidus
    };
    const invalid = () => {
        throw new Error(`Parse Error: Invalid string literal: ${string}`);
    };
    const is_intraline = ch => ch === ' ' || ch === '\t';
    const is_line_ending = ch => ch === '\n' || ch === '\r';
    let result = '';
    for (let i = 0; i < body.length; ++i) {
        const ch = body[i];
        if (ch !== '\\') {
            // any other character, a literal line ending included, stands for
            // itself in the string literal
            result += ch;
            continue;
        }
        const esc = body[++i];
        if (esc === undefined) {
            invalid();
        }
        if (Object.prototype.hasOwnProperty.call(simple, esc)) {
            result += simple[esc];
        } else if (esc === 'x' || esc === 'X') {
            // \x<hex scalar value>; - note the terminating semicolon
            let hex = '';
            while (++i < body.length && body[i] !== ';') {
                hex += body[i];
            }
            if (body[i] !== ';' || !/^[0-9a-fA-F]+$/.test(hex)) {
                invalid();
            }
            result += String.fromCodePoint(parseInt(hex, 16));
        } else if (esc === 'u') {
            // \uHHHH - not R7RS but supported by the old JSON based parser
            const hex = body.substr(i + 1, 4);
            if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
                invalid();
            }
            result += String.fromCharCode(parseInt(hex, 16));
            i += 4;
        } else if (is_intraline(esc) || is_line_ending(esc)) {
            // line continuation: a backslash, optional intraline whitespace, a
            // line ending and optional intraline whitespace expand to nothing
            let j = i;
            while (j < body.length && is_intraline(body[j])) {
                ++j;
            }
            if (!(j < body.length && is_line_ending(body[j]))) {
                invalid();
            }
            j += (body[j] === '\r' && body[j + 1] === '\n') ? 2 : 1;
            while (j < body.length && is_intraline(body[j])) {
                ++j;
            }
            i = j - 1;
        } else {
            invalid();
        }
    }
    const str = LString(result);
    str.freeze();
    return str;
}
// ----------------------------------------------------------------------
function parse_symbol(arg) {
    //const debug = arg.match(/llo\|/);
    const re = /(?:^|.)\|/g;
    if (arg.match(re)) {
        // handle escaped bar and escaped slash
        arg = arg.split('|').filter(Boolean).reduce((acc, str) => {
            let result = '';
            if (str.match(/^\\+$/)) {
                if (str.length > 1) {
                    const count = Math.floor(str.length / 2);
                    result = '\\'.repeat(count);
                }
                if (str.length % 2 !== 0) {
                    result += '|';
                }
            } else {
                result = str;
            }
            return acc + result;
        }, '');
        const chars = {
            t: '\t',
            r: '\r',
            n: '\n',
            '"': '"',
            '|': '|'
        };
        arg = arg.replace(/\\(x[^;]+);/g, function(_, chr) {
            return String.fromCharCode(parseInt('0' + chr, 16));
        }).replace(/\\([trn"\|])/g, function(_, chr) {
            return chars[chr];
        }).replace(/\\u([0-9]{4,6})/g, function(_, string) {
            return String.fromCharCode(parseInt(string, 16));
        });
    }
    return new LSymbol(arg);
}
// ----------------------------------------------------------------------
function is_quotable_symbol(str) {
    return !str ||
        is_special(str) ||
        is_special(str[0]) ||
        str.match(/(^;|[\s()[\]"|\\])/) ||
        is_numeric(str) ||
        str === '.';
}
// ----------------------------------------------------------------------
function is_numeric(string) {
    if (!string.match(/[0-9a-f]|[+-]i/i)) {
        return false;
    }
    return string.match(int_re) ||
        string.match(float_re) ||
        string.match(rational_re) ||
        string.match(complex_re) ||
        string.match(/[+-](nan.0|inf.0)/i)
}
// ----------------------------------------------------------------------
function parse_argument(token) {
    const lower = token.toLowerCase();
    if (constants.hasOwnProperty(lower)) {
        return constants[lower];
    }
    let result;
    if (token.match(/^"[\s\S]*"$/)) {
        result = parse_string(token);
    } else if (token[0] === '#') {
        var regex = token.match(re_re);
        if (regex) {
            result = new RegExp(regex[1], regex[2]);
        } else if (token.match(char_re)) {
            result = parse_character(token);
        }
        // characters with more than one codepoint
        var m = token.match(/#\\(.+)/);
        if (m && ucs2decode(m[1]).length === 1) {
            result = parse_character(token);
        }
    }
    if (token.match(/[0-9a-f]|[+-]i/i)) {
        if (token.match(int_re)) {
            result = parse_integer(token);
        } else if (token.match(float_re)) {
            result = parse_float(token);
        } else if (token.match(rational_re)) {
            result = parse_rational(token);
        } else if (token.match(complex_re)) {
            result = parse_complex(token);
        }
    }
    if (!result && token.match(/^#[iexobd]/)) {
        throw new Error('Syntax Error: Invalid numeric constant: ' + token);
    }
    if (!result) {
        result = parse_symbol(token);
    }
    return result;
}
// ----------------------------------------------------------------------
function augment_object(object, meta, filename) {
    if (!is_object(object)) {
        return object;
    }
    const { col, offset, line } = meta;
    read_only(object, '__col__', col);
    read_only(object, '__offset__', offset);
    read_only(object, '__line__', line);
    if (filename) {
        read_only(object, '__file__', filename);
    }
    return object;
}
// ----------------------------------------------------------------------
function is_atom_string(str) {
    return !(['(', ')', '[', ']'].includes(str) ||
             specials.names().includes(str));
}
// ----------------------------------------------------------------------
function is_symbol_string(str) {
    return is_atom_string(str) &&
        !(str.match(re_re) ||
          str.match(/^"[\s\S]*"$/) || str.match(int_re) ||
          str.match(float_re) || str.match(complex_re) ||
          str.match(rational_re) || str.match(char_re) ||
          ['#t', '#f', 'nil'].includes(str));
}
// ----------------------------------------------------------------------
var string_re = /"(?:\\[\S\s]|[^"])*"?/g;
// ----------------------------------------------------------------------
function escape_regex(str) {
    if (typeof str === 'string') {
        var special = /([-\\^$[\]()+{}?*.|])/g;
        return str.replace(special, '\\$1');
    }
    return str;
}
// ----------------------------------------------------------------------
// Stack used in balanced function
// TODO: use it in parser
// ----------------------------------------------------------------------
function Stack() {
    this.data = [];
}
Stack.prototype.push = function(item) {
    this.data.push(item);
};
Stack.prototype.top = function() {
    return this.data[this.data.length - 1];
};
Stack.prototype.pop = function() {
    return this.data.pop();
};
Stack.prototype.is_empty = function() {
    return !this.data.length;
};
// ----------------------------------------------------------------------
function tokens(str) {
    if (str instanceof LString) {
        str = str.valueOf();
    }
    var lexer = new Lexer(str, { whitespace: true });
    var result = [];
    while (true) {
        const token = lexer.peek(true);
        if (token === eof) {
            break;
        }
        result.push(token);
        lexer.skip();
    }
    return result;
}
// ----------------------------------------------------------------------
function multiline_formatter(meta) {
    var { token, ...rest } = meta;
    if (token.match(/^"[\s\S]*"$/) && token.match(/\n/)) {
        var re = new RegExp('^ {1,' + (meta.col + 1) + '}', 'mg');
        token = token.replace(re, '');
    }
    return {
        token,
        ...rest
    };
}
// ----------------------------------------------------------------------
function Thunk(fn, cont = () => {}) {
    this.fn = fn;
    this.cont = cont;
}
// ----------------------------------------------------------------------
Thunk.prototype.toString = function() {
    return '#<Thunk>';
};
// ----------------------------------------------------------------------
function trampoline(fn) {
    return function(...args) {
        return unwind(fn.apply(this, args));
    };
}
// ----------------------------------------------------------------------
function unwind(result) {
    while (result instanceof Thunk) {
        const thunk = result;
        result = result.fn();
        if (!(result instanceof Thunk)) {
            thunk.cont();
        }
    }
    return result;
}
// ----------------------------------------------------------------------
function tokenize(str, meta = false) {
    if (str instanceof LString) {
        str = str.toString();
    }
    if (meta) {
        return tokens(str);
    } else {
        var result = tokens(str).map(function(token) {
            // we don't want literal space character to be trimmed
            if (token.token === '#\\ ' || token.token == '#\\\n') {
                return token.token;
            }
            return token.token.trim();
        }).filter(function(token) {
            return token && !token.match(/^;/) && !token.match(/^#\|[\s\S]*\|#$/);
        });
        return strip_s_comments(result);
    }
}
// ----------------------------------------------------------------------
function strip_s_comments(tokens) {
    var s_count = 0;
    var s_start = null;
    var remove_list = [];
    for (let i = 0; i < tokens.length; ++i) {
        const token = tokens[i];
        if (token === '#;') {
            if (['(', '['].includes(tokens[i + 1])) {
                s_count = 1;
                s_start = i;
            } else {
                remove_list.push([i, i + 2]);
            }
            i += 1;
            continue;
        }
        if (s_start !== null) {
            if ([')', ']'].includes(token)) {
                s_count--;
            } else if (['(', '['].includes(token)) {
                s_count++;
            }
            if (s_count === 0) {
                remove_list.push([s_start, i + 1]);
                s_start = null;
            }
        }
    }
    tokens = tokens.slice();
    remove_list.reverse();
    for (const [begin, end] of remove_list) {
        tokens.splice(begin, end - begin);
    }
    return tokens;
}
// ----------------------------------------------------------------------
// Detect if object is ES6 Symbol that work with polyfills
// ----------------------------------------------------------------------
function is_symbol(x) {
    return typeof x === 'symbol' ||
        typeof x === 'object' &&
        Object.prototype.toString.call(x) === '[object Symbol]';
}
// ----------------------------------------------------------------------
// :: LSymbol constructor
// ----------------------------------------------------------------------
function LSymbol(name, interned = true) {
    if (name instanceof LString) {
        name = name.valueOf();
    }
    if (interned && LSymbol.list[name] instanceof LSymbol) {
        return LSymbol.list[name];
    }
    if (typeof this !== 'undefined' && this.constructor !== LSymbol ||
        typeof this === 'undefined') {
        return new LSymbol(name, interned);
    }
    this.__name__ = name;
    if (interned && typeof name === 'string') {
        LSymbol.list[name] = this;
    }
}
LSymbol.list = {};
LSymbol.literal = Symbol.for('__literal__');
LSymbol.object = Symbol.for('__object__');
// ----------------------------------------------------------------------
LSymbol.prototype.is_interned = function() {
    return LSymbol.list[this.__name__] == this;
};
// ----------------------------------------------------------------------
LSymbol.is = function(symbol, name) {
    return symbol instanceof LSymbol &&
        ((name instanceof LSymbol && symbol.__name__ === name.__name__) ||
         (typeof name === 'string' && symbol.__name__ === name) ||
         // a gensym has a JS Symbol as __name__ which can't be coerced to a
         // string - it can never match a textual pattern, so skip the test
         (name instanceof RegExp && typeof symbol.__name__ === 'string' &&
          name.test(symbol.__name__)));
};
// ----------------------------------------------------------------------
LSymbol.prototype.toString = function(quote) {
    //return '#<symbol \'' + this.name + '\'>';
    if (is_symbol(this.__name__)) {
        return symbol_to_string(this.__name__);
    }
    var str = this.valueOf();
    // those special characters can be normal symbol when printed
    if (quote && is_quotable_symbol(str)) {
        str = str.replace(/\|/g, '\\|');
        return `|${str}|`;
    }
    return str;
};
LSymbol.prototype.literal = function() {
    if (this.is_gensym()) {
        return this[LSymbol.literal];
    }
    return this.valueOf();
};
LSymbol.prototype.serialize = function() {
    if (LString.isString(this.__name__)) {
        return this.__name__;
    }
    return [symbol_to_string(this.__name__)];
};
LSymbol.prototype.valueOf = function() {
    return this.__name__.valueOf();
};
// -------------------------------------------------------------------------
LSymbol.prototype.is_gensym = function() {
    return is_gensym(this.__name__);
};
// -------------------------------------------------------------------------
function symbol_to_string(obj) {
    return obj.toString().replace(/^Symbol\(([^)]+)\)/, '$1');
}

// -------------------------------------------------------------------------
function normalize_name(name) {
    if (name instanceof LSymbol) {
        return name.valueOf();
    }
    if (name instanceof LString) {
        return name.valueOf();
    }
    return name;
}

// -------------------------------------------------------------------------
function is_gensym(symbol) {
    if (typeof symbol === 'symbol') {
        return !!symbol.toString().match(/^Symbol\(#:/);
    }
    return false;
}
// -------------------------------------------------------------------------
const gensym = (function() {
    var count = 0;
    function with_props(name, sym) {
        var symbol = new LSymbol(sym, false);
        hidden_prop(symbol, '__literal__', name);
        return symbol;
    }
    return function(name = null) {
        if (name instanceof LSymbol) {
            if (name.is_gensym()) {
                return name;
            }
            name = name.valueOf();
        }
        if (is_gensym(name)) {
            // don't do double gynsyms in nested syntax-rules
            return LSymbol(name, false);
        }
        // use ES6 symbol as name for lips symbol (they are unique)
        if (name !== null) {
            return with_props(name, Symbol(`#:${name}`));
        }
        count++;
        return with_props(count, Symbol(`#:g${count}`));
    };
})();

// ----------------------------------------------------------------------
// :: helper function that make symbols in names array hygienic
// ----------------------------------------------------------------------
function hygienic_begin(envs, expr) {
    return hygienic_expression(envs, 'begin', expr);
}

// ----------------------------------------------------------------------
function hygienic_expression(envs, name, expr) {
    const value = global_env.get(name);
    const g_value = gensym(name);
    envs.forEach(env => {
        env.set(g_value, value);
    });
    return new Pair(g_value, expr);
}

// ----------------------------------------------------------------------
// :: function map scope values (functions) into gensyms
// ----------------------------------------------------------------------
function hygiene(envs, names, callback) {
    const args = names.map(gensym);
    envs.forEach(env => {
        args.forEach((gensym, i) => {
            env.set(gensym, global_env.get(names[i]));
        });
    });
    return callback(...args);
}

// ----------------------------------------------------------------------
// Class used to escape promises: feature #54
// ----------------------------------------------------------------------
function QuotedPromise(promise) {
    var internal = {
        pending: true,
        rejected: false,
        fulfilled: false,
        reason: undefined,
        type: undefined
    };
    // then added to __promise__ is needed otherwise rejection
    // will give UnhandledPromiseRejectionWarning in Node.js
    promise = promise.then(v => {
        internal.type = type(v);
        internal.fulfilled = true;
        internal.pending = false;
        return v;
    });
    // promise without catch, used for valueOf - for rejecting
    // that should throw an error when used with await
    read_only(this, '_promise', promise, { hidden: true });
    if (is_function(promise.catch)) {
        // prevent exception on unhandled rejecting when using
        // '>(Promise.reject (new Error "zonk")) in REPL
        promise = promise.catch((err) => {
            internal.rejected = true;
            internal.pending = false;
            internal.reason = err;
        });
    }
    Object.keys(internal).forEach(name => {
        Object.defineProperty(this, `__${name}__`, {
            enumerable: true,
            get: () => internal[name]
        });
    });
    read_only(this, '__promise__', promise);
    // prevent resolving when returned from real promise #153
    this.then = false;
}
// ----------------------------------------------------------------------
QuotedPromise.prototype.then = function(fn) {
    return new QuotedPromise(this.valueOf().then(fn));
};
// ----------------------------------------------------------------------
QuotedPromise.prototype.catch = function(fn) {
    return new QuotedPromise(this.valueOf().catch(fn));
};
// ----------------------------------------------------------------------
QuotedPromise.prototype.valueOf = function() {
    if (!this._promise) {
        throw new Error('QuotedPromise: invalid promise created');
    }
    return this._promise;
};
// ----------------------------------------------------------------------
QuotedPromise.prototype.toString = function() {
    if (this.__pending__) {
        return QuotedPromise.pending_str;
    }
    if (this.__rejected__) {
        return QuotedPromise.rejected_str;
    }
    return `#<js-promise resolved (${this.__type__})>`;
};
QuotedPromise.pending_str = '#<js-promise (pending)>';
QuotedPromise.rejected_str = '#<js-promise (rejected)>';
// ----------------------------------------------------------------------
// wrapper over Promise.all that ignore quoted promises
// ----------------------------------------------------------------------
function promise_all(arg) {
    if (Array.isArray(arg)) {
        return Promise.all(escape_quoted_promises(arg))
            .then(unescape_quoted_promises);
    }
    return arg;
}
// ----------------------------------------------------------------------
function escape_quoted_promises(array) {
    // using loops for performance
    var escaped = new Array(array.length), i = array.length;
    while (i--) {
        const value = array[i];
        if (value instanceof QuotedPromise) {
            escaped[i] = new Value(value, 'promise');
        } else {
            escaped[i] = value;
        }
    }
    return escaped;
}
// ----------------------------------------------------------------------
function unescape_quoted_promises(array) {
    var unescaped = new Array(array.length), i = array.length;
    while (i--) {
        var value = array[i];
        if (Value.of('promise', value)) {
            unescaped[i] = value.valueOf();
        } else {
            unescaped[i] = value;
        }
    }
    return unescaped;
}
// ----------------------------------------------------------------------
// :: Parser macros transformers
// ----------------------------------------------------------------------
var specials = {
    LITERAL: Symbol.for('literal'),
    SPLICE: Symbol.for('splice'),
    SYMBOL: Symbol.for('symbol'),
    names: function() {
        return Array.from(this.__list__.keys());
    },
    regex: function() {
        return Array.from(this.__regex__.keys());
    },
    type: function(name) {
        try {
            return this.get(name).type;
        } catch(e) {
            return null;
        }
    },
    get: function(name) {
        const regex = [...this.__regex__.keys()];
        if (regex.length) {
            for (const re of regex) {
                if (name.match(re)) {
                    return this.__regex__.get(re);
                }
            }
        }
        return this.__list__.get(name);
    },
    // events are used in Lexer dynamic rules
    off: function(name, fn = null) {
        if (Array.isArray(name)) {
            name.forEach(name => this.off(name, fn));
        } else if (fn === null) {
            delete this.__events__[name];
        } else {
            this.__events__ = this.__events__.filter(test => test !== fn);
        }
    },
    on: function(name, fn) {
        if (Array.isArray(name)) {
            name.forEach(name => this.on(name, fn));
        } else if (!this.__events__[name]) {
            this.__events__[name] = [fn];
        } else {
            this.__events__[name].push(fn);
        }
    },
    trigger: function(name, ...args) {
        if (this.__events__[name]) {
            this.__events__[name].forEach(fn => fn(...args));
        }
    },
    remove: function(name) {
        const list = this.get_list(name);
        if (is_regex(name)) {
            // regex specials are keyed by RegExp objects, which Map compares by
            // identity; a freshly constructed regex never matches, so look the
            // entry up by its string representation (source + flags) instead
            for (const key of list.keys()) {
                if (String(key) === String(name)) {
                    list.delete(key);
                }
            }
        } else {
            list.delete(name);
        }
        this.trigger('remove');
    },
    append: function(name, value, type) {
        const list = this.get_list(name);
        if (is_regex(name)) {
            // regex specials are keyed by RegExp objects, which Map compares by
            // identity; re-defining a special with a freshly constructed but
            // equivalent regex would otherwise append a duplicate and the older
            // entry (matched first in get()) would keep winning. Drop any entry
            // with the same source so the redefinition overwrites it (mirrors
            // remove()).
            for (const key of list.keys()) {
                if (String(key) === String(name)) {
                    list.delete(key);
                }
            }
        }
        list.set(name, {
            seq: name,
            value,
            type
        });
        this.trigger('append');
    },
    get_list: function(prop) {
        if (is_regex(prop)) {
            return this.__regex__;
        } else {
            return this.__list__;
        }
    },
    __events__: {},
    __list__: new Map(),
    __regex__: new Map()
};
function is_special(token) {
    const names = specials.names();
    const regex = specials.regex();
    if (regex.length) {
        return regex.some(re => {
            return token.match(re);
        });
    }
    return names.includes(token);
}
function is_builtin(token) {
    return specials.__builtins__.includes(token);
}
function is_literal(special) {
    return special.type === specials.LITERAL;
}
function is_symbol_extension(special) {
    return special.type === specials.SYMBOL;
}
// ----------------------------------------------------------------------
const defined_specials = [
    ["'", new LSymbol('quote'), specials.LITERAL],
    ['`', new LSymbol('quasiquote'), specials.LITERAL],
    [',@', new LSymbol('unquote-splicing'), specials.LITERAL],
    [',', new LSymbol('unquote'), specials.LITERAL],
    ["'>", new LSymbol('quote-promise'), specials.LITERAL]
];

const builtins = defined_specials.map(arr => arr[0]);
Object.freeze(builtins);

Object.defineProperty(specials, '__builtins__', {
    writable: false,
    enumerable: true,
    value: builtins
});
defined_specials.forEach(([seq, symbol, type]) => {
    specials.append(seq, symbol, type);
});
// ----------------------------------------------------------------------
// :: Finite State Machine based incremental Lexer
// ----------------------------------------------------------------------
/* Lexer debugger
   var DEBUG = false;
   function log(...args) {
   if (DEBUG) {
   console.log(...args);
   }
   }
*/
class Lexer {
    constructor(input, { whitespace = false, filename = null } = {}) {
        read_only(this, '__input__', [...input]);
        read_only(this, '__file__', filename);
        var internals = {};
        // hide internals from introspection
        [
            '_i', '_whitespace', '_col', '_newline', '_line',
            '_state', '_next', '_token', '_prev_char', '_start'
        ].forEach(name => {
            Object.defineProperty(this, name, {
                configurable: false,
                enumerable: false,
                get() {
                    return internals[name];
                },
                set(value) {
                    internals[name] = value;
                }
            });
        });
        this._whitespace = whitespace;
        this._i = this._line = this._col = this._newline = 0;
        this._state = this._next = this._token = null;
        this._prev_char = '';
        this._start = {
            col: 0,
            line: 0,
            offset: 0
        };
    }
    get(name) {
        return this.__internal[name];
    }
    set(name, value) {
        this.__internal[name] = value;
    }
    token(meta = false) {
        if (meta) {
            let line = this._line;
            if (this._whitespace && this._token === '\n') {
                --line;
            }
            return {
                token: this._token,
                col: this._col,
                offset: this._i,
                line
            };
        }
        return this._token;
    }
    _augment_exception(e) {
        read_only(e, '__col__', this._start.col);
        read_only(e, '__offset__', this._start.offset);
        read_only(e, '__line__', this._start.line);
        read_only(e, '__file__', this.__file__);
        return unify_error_message(e);
    }
    peek(meta = false) {
        if (this._i >= this.__input__.length) {
            return eof;
        }
        if (this._token) {
            const token = this.token(true);
            read_only(this, '__token__', token);
            if (meta) {
                return token;
            }
            return token.token;
        }
        var found = this.next_token();
        if (found) {
            this._token = this.substring(this._i, this._next);
            if (!this.__token__) {
                // handle case when accessing __token__ from the syntax extension
                // (e.g. string interpolation) as the first expression in a REPL
                read_only(this, '__token__', this.token(true));
            }
            return this.token(meta);
        }
        return eof;
    }
    substring(start, end) {
        return this.__input__.slice(start, end).join('');
    }
    skip() {
        if (this._next !== null) {
            this._token = null;
            this._i = this._next;
        }
    }
    read_line() {
        var len = this.__input__.length;
        if (this._i >= len) {
            return eof;
        }
        for (let i = this._i; i < len; ++i) {
            var char = this.__input__[i];
            if (char === '\n') {
                const line = this.substring(this._i, i);
                this._i = i + 1;
                ++this._line;
                return line;
            }
        }
        return this.read_rest();
    }
    read_rest() {
        const i = this._i;
        this._i = this.__input__.length;
        return this.substring(i);
    }
    read_string(num) {
        const len = this.__input__.length;
        if (this._i >= len) {
            return eof;
        }
        if (num + this._i >= len) {
            return this.read_rest();
        }
        const end = this._i + num;
        const result = this.substring(this._i, end);
        const found = result.match(/\n/g);
        if (found) {
            this._line += found.length;
        }
        this._i = end;
        return result;
    }
    peek_char() {
        if (this._i >= this.__input__.length) {
            return eof;
        }
        return LCharacter(this.__input__[this._i]);
    }
    read_char() {
        const char = this.peek_char();
        this.skip_char();
        return char;
    }
    skip_char() {
        if (this._i < this.__input__.length) {
            ++this._i;
            this._token = null;
        }
    }
    match_rule(rule, { prev_char, char, next_char } = {}) {
        var [ re, prev_re, next_re, state ] = rule;
        if (rule.length !== 5) {
            const e = new Error(`Lexer: Invalid rule of length ${rule.length}`);
            throw this._augment_exception(e);
        }
        if (is_string(re)) {
            if (re !== char) {
                return false;
            }
        } else if (!char.match(re)) {
            return false;
        }
        if (!match_or_null(prev_re, prev_char)) {
            return false;
        }
        if (!match_or_null(next_re, next_char)) {
            return false;
        }
        if (state !== this._state) {
            return false;
        }
        return true;
    }
    _recover_token() {
        const re = /^([^\s()\[\]]*).*(\n[\s\S]+)?/;
        const offset = this._start.offset;
        return this.substring(offset).replace(re, '$1').trim();
    }
    _backtrack(stack) {
        // restore the lexer bookkeeping saved in the most recent choice point
        // and return where scanning should resume (character + rule index)
        const cp = stack.pop();
        this._state = null;
        this._line = cp.line;
        this._newline = cp.newline;
        this._col = cp.col;
        return { i: cp.i, rule_index: cp.rule_index };
    }
    _token_error() {
        let e;
        const expr = this._recover_token();
        if (expr[0] === '#') {
            e = new Error(`Syntax Error: invalid token ${expr}`);
        } else {
            e = new Unterminated(`Syntax Error: Unterminated expression ${expr}`);
        }
        throw this._augment_exception(e);
    }
    next_token() {
        if (this._i >= this.__input__.length) {
            return false;
        }
        const rules = Lexer.rules;
        const len = this.__input__.length;
        // The generic symbol rules are always last; backtracking must not fall
        // into them (see below), so we remember where they start.
        const symbol_start = rules.length - Lexer._symbol_rules.length;
        // The FSM is greedy: at every character it commits to the first matching
        // rule. When two rules can start the same token (e.g. a regex syntax
        // extension `#[0-9]+a` and a datum label `#2=` both match `#` + digit)
        // the greedy choice can walk into a dead-end while the other rule would
        // have completed the token. To support such conflicting rules we keep a
        // stack of choice points recorded whenever a specific (non-symbol) rule
        // can start a token (`state === null`) and backtrack to the next
        // alternative when the current branch fails to complete a token.
        const stack = [];
        // whether a specific (non-symbol) rule ever started a token in this
        // scan; if so, exhausting the alternatives is a token error rather than
        // an unmatchable character
        let attempted = false;
        let start = true;
        let i = this._i;
        // index of the first rule to try at the current character; only ever
        // non-zero right after a backtrack, so forward scanning stays unchanged
        let rule_index = 0;
        // true when we jumped back to `i` via backtracking and the per-character
        // preprocessing (newline/whitespace bookkeeping) must not run again
        let resume = false;
        while (true) {
            if (i >= len) {
                // reached the end of the input without completing a token: try
                // the next alternative start rule before giving up (backtracking
                // never reaches the symbol rules, so an unterminated string is
                // still reported as an error rather than becoming a symbol)
                if (![null, Lexer.comment].includes(this._state) && stack.length) {
                    ({ i, rule_index } = this._backtrack(stack));
                    resume = true;
                    continue;
                }
                break;
            }
            const char = this.__input__[i];
            const prev_char = this.__input__[i - 1] || '';
            const next_char = this.__input__[i + 1] || '';
            if (!resume) {
                if (start) {
                    this._start = {
                        col: this._i - this._newline,
                        line: this._line,
                        offset: this._i
                    };
                }
                if (char === '\n') {
                    ++this._line;
                    const newline = this._newline;
                    if (this._state === null) {
                        // keep beginning of the newline to calculate col
                        // we don't want to check inside the token (e.g. strings)
                        this._newline = i + 1;
                    }
                    this._col = this._i - newline;
                    if (this._whitespace && this._state === null) {
                        this._next = i + 1;
                        return true;
                    }
                }
                // skip leading spaces
                if (start && this._state === null && char.match(/\s/)) {
                    if (this._whitespace) {
                        if (!next_char.match(/\s/)) {
                            this._next = i + 1;
                            this._col = this._i - this._newline;
                            return true;
                        } else {
                            ++i;
                            continue;
                        }
                    } else {
                        this._i = i + 1;
                        ++i;
                        continue;
                    }
                }
                start = false;
            }
            resume = false;
            let matched = false;
            // forward scanning tries every rule; a backtrack retry (rule_index
            // non-zero) stops before the generic symbol rules so a failed
            // specific token is reported as an error rather than reinterpreted
            // as a symbol
            const retry = rule_index > 0;
            const limit = retry ? symbol_start : rules.length;
            for (let r = rule_index; r < limit; ++r) {
                const rule = rules[r];
                if (this.match_rule(rule, { prev_char, char, next_char })) {
                    // change state to null if end of the token
                    const next_state = rule[rule.length - 1];
                    if (next_state === null && retry && !next_char.match(Lexer.boundary)) {
                        // maximal munch: while backtracking don't accept a rule
                        // that completes a token before a token boundary, e.g.
                        // the single character `#` vector special completing `#`
                        // in the middle of an invalid `#4`
                        continue;
                    }
                    if (this._state === null && next_state !== null && r < symbol_start) {
                        // a specific token can start here; remember the remaining
                        // non-symbol rules so we can retry them on a dead-end
                        attempted = true;
                        stack.push({
                            i,
                            rule_index: r + 1,
                            line: this._line,
                            newline: this._newline,
                            col: this._col
                        });
                    }
                    this._state = next_state;
                    if (this._state === null) {
                        this._next = i + 1;
                        this._col = this._i - this._newline;
                        return true;
                    }
                    // token is activated
                    matched = true;
                    break;
                }
            }
            // only the first character after a backtrack starts at a non-zero
            // rule index; capture that before resetting for forward scanning
            const was_retry = rule_index > 0;
            rule_index = 0;
            if (matched) {
                ++i;
                continue;
            }
            // an open-ended state accumulates a character that no rule matched
            // (the original greedy behaviour); a state with complete rules ends
            // the token here so we can backtrack to a conflicting start rule
            const can_collect = this._state !== null &&
                Lexer.greedy_states.has(this._state);
            if (!was_retry && can_collect) {
                // collect char in token
                ++i;
                continue;
            }
            // no (more) rule matches at this character
            if (stack.length) {
                // backtrack to the next alternative start rule
                ({ i, rule_index } = this._backtrack(stack));
                resume = true;
                continue;
            }
            if (can_collect) {
                // no alternatives left, keep collecting (e.g. a long symbol)
                ++i;
                continue;
            }
            if (attempted) {
                // a specific token started here but none of the conflicting
                // rules completed it: report it as an invalid/unterminated token
                this._token_error();
            }
            // no rule for token
            const line = this.__input__.split('\n')[this._start.line];
            const e = new Error(`Invalid Syntax ${line}`);
            throw this._augment_exception(e);
        }
        // we need to ignore comments because they can be the last expression in code
        // without extra newline at the end
        if (![null, Lexer.comment].includes(this._state)) {
            this._token_error();
        }
    }
}
// ----------------------------------------------------------------------
// State rule for literal symbol
// ----------------------------------------------------------------------
Lexer.literal_rule = function literal_rule(string, symbol, p_re = null, n_re = null) {
    if (string.length === 0) {
        throw new Error('Lexer: invalid literal rule');
    }
    if (string.length === 1) {
        return [[string, p_re, n_re, null, null]];
    }
    return Lexer.make_rule(string, symbol, p_re, n_re);
};

Lexer.make_rule = function make_rule(seq, symbol, p_re = null, n_re = null) {
    const rules = [];
    for (let i = 0, len = seq.length; i < len; ++i) {
        const part = seq[i];
        // a quantified regex part (e.g. [0-9]+) matches one or more characters,
        // so the character before it may itself be part of the run: its own
        // previous-character constraint has to be relaxed to null
        const quantified = is_regex(part) && /[*+]$/.test(part.source);
        const rule = [];
        rule.push(part);
        rule.push(quantified ? null : (seq[i - 1] || p_re));
        rule.push(seq[i + 1] || n_re);
        if (i === 0) {
            rule.push(null);
            rule.push(symbol);
        } else if (i === len - 1) {
            rule.push(symbol);
            rule.push(null);
        } else {
            rule.push(symbol);
            rule.push(symbol);
        }
        rules.push(rule);
        // add a self-loop so the additional characters of the quantified part
        // keep the token active with an explicit rule instead of relying on the
        // greedy collect fallback
        if (quantified) {
            rules.push([part, null, null, symbol, symbol]);
        }
    }
    return rules;
};

Lexer.regex_rule = function regex_rule(regex, symbol, p_re = null, n_re = null) {
    if (regex.source) {
        const parts = regex.source.match(/(\[[^\]]+\][*+]?|.)/g).map(str => {
            if (str.length === 1) {
                return str;
            }
            return new RegExp(str);
        });
        return Lexer.make_rule(parts, symbol, p_re, n_re);
    }
};

// ----------------------------------------------------------------------
Lexer.string = Symbol.for('string');
Lexer.string_escape = Symbol.for('string_escape');
Lexer.symbol = Symbol.for('symbol');
Lexer.comment = Symbol.for('comment');
Lexer.regex = Symbol.for('regex');
Lexer.regex_init = Symbol.for('regex_init');
Lexer.regex_class = Symbol.for('regex_class');
Lexer.character = Symbol.for('character');
Lexer.bracket = Symbol.for('bracket');
Lexer.b_symbol = Symbol.for('b_symbol');
Lexer.b_symbol_ex = Symbol.for('b_symbol_ex');

Lexer.b_comment = Symbol.for('b_comment');
Lexer.i_comment = Symbol.for('i_comment');
Lexer.l_datum = Symbol.for('l_datum');
Lexer.dot = Symbol.for('dot');
// ----------------------------------------------------------------------
// :: States with open-ended content (strings, comments, regex literals,
// :: symbols, character names) accumulate any character that no rule matches,
// :: the original greedy behaviour. Every other state (datum labels, syntax
// :: extensions) has a complete set of rules for the characters it can
// :: contain, so a character with no matching rule ends the token and lets the
// :: lexer backtrack to a conflicting rule instead of greedily swallowing the
// :: rest of the input up to some distant spurious match (e.g. an extension or
// :: datum rule `#2...` running until a later `#0=`).
// ----------------------------------------------------------------------
Lexer.greedy_states = new Set([
    Lexer.string,
    Lexer.string_escape,
    Lexer.symbol,
    Lexer.comment,
    Lexer.b_comment,
    Lexer.i_comment,
    Lexer.regex,
    Lexer.regex_init,
    Lexer.regex_class,
    Lexer.character,
    Lexer.b_symbol,
    Lexer.b_symbol_ex
]);
// ----------------------------------------------------------------------
Lexer.boundary = /^$|[\s()[\]']/;
// ----------------------------------------------------------------------
Lexer._rules = [
    // char_re prev_re next_re from_state to_state
    // null as to_state mean that is single char token
    // string
    [/"/, null, null, Lexer.string, null],
    [/"/, null, null, null, Lexer.string],
    [/"/, null, null, Lexer.string_escape, Lexer.string],
    [/\\/, null, null, Lexer.string, Lexer.string_escape],
    [/\\/, /\\/, /\\/, Lexer.string_escape, Lexer.string],
    [/\\/, /\\/, /[abtnr"\\|]/, Lexer.string_escape, Lexer.string],
    [/[^\\]/, /\\/, null, Lexer.string_escape, Lexer.string],

    // hash special symbols, lexer don't need to distinguish those
    // we only care if it's not pick up by vectors literals
    [/#/, null, /[bdxoei]/i, null, Lexer.symbol],

    // characters
    [/#/, null, /\\/, null, Lexer.character],
    [/\\/, /#/, /\s/, Lexer.character, Lexer.character],
    [/\\/, /#/, /[()[\]]/, Lexer.character, Lexer.character],
    [/\s/, /\\/, null, Lexer.character, null],
    [/\S/, null, Lexer.boundary, Lexer.character, null],

    // regex
    [/#/, Lexer.boundary, /\//, null, Lexer.regex_init],
    [/./, /\//, null, Lexer.regex_init, Lexer.regex],
    [/[ \t]/, null, null, Lexer.regex, Lexer.regex],
    [/\[/, /[^\\]/, null, Lexer.regex, Lexer.regex_class],
    [/\]/, /[^\\]/, null, Lexer.regex_class, Lexer.regex],
    [/[()[\]]/, null, null, Lexer.regex, Lexer.regex],
    [/\//, /\\/, null, Lexer.regex, Lexer.regex],
    [/\//, null, Lexer.boundary, Lexer.regex, null],
    [/[gimyus]/, /\//, Lexer.boundary, Lexer.regex, null],
    [/[gimyus]/, /\//, /[gimyus]/, Lexer.regex, Lexer.regex],
    [/[gimyus]/, /[gimyus]/, Lexer.boundary, Lexer.regex, null],

    // comment
    [/;/, /^$|[^#]/, null, null, Lexer.comment],
    [/\n/, ';', null, Lexer.comment, null],
    [/[\s\S]/, null, /\n/, Lexer.comment, null],
    [/\s/, null, null, Lexer.comment, Lexer.comment],

    // block comment
    [/#/, null, /\|/, null, Lexer.b_comment],
    [/\s/, null, null, Lexer.b_comment, Lexer.b_comment],
    [/#/, /\|/, null, Lexer.b_comment, null],

    // inline commentss
    [/#/, null, /;/, null, Lexer.i_comment],
    [/;/, /#/, null, Lexer.i_comment, null],

    // datum label
    [/#/, null, /[0-9]/, null, Lexer.l_datum],
    // consume the digits of the label so the state has an explicit rule for
    // every character it can contain and never falls back to greedy collecting
    [/[0-9]/, null, null, Lexer.l_datum, Lexer.l_datum],
    [/=/, /[0-9]/, null, Lexer.l_datum, null],
    [/#/, /[0-9]/, null, Lexer.l_datum, null],

    // for dot comma `(a .,b)
    [/\./, Lexer.boundary, /,/, null, null],

    // block symbols
    [/\|/, null, null, null, Lexer.b_symbol],
    [/\s/, null, null, Lexer.b_symbol, Lexer.b_symbol],
    [/\|/, null, Lexer.boundary, Lexer.b_symbol, null],
    [/\|/, null, /\S/, Lexer.b_symbol, Lexer.b_symbol_ex],
    [/\S/, null, Lexer.boundary, Lexer.b_symbol_ex, null]
];
// ----------------------------------------------------------------------
Lexer._brackets = [
    [/[()[\]]/, null, null, null, null]
];
// ----------------------------------------------------------------------
// :: symbols should be matched last
// ----------------------------------------------------------------------
Lexer._symbol_rules = [
    [/\S/, Lexer.boundary, Lexer.boundary, null, null],
    [/\S/, Lexer.boundary, null, null, Lexer.symbol],
    [/\S/, null, Lexer.boundary, null, null],
    [/\S/, null, null, null, Lexer.symbol],
    [/\S/, null, Lexer.boundary, Lexer.symbol, null]
];
// ----------------------------------------------------------------------
// :: Dynamic getter or Lexer state rules, parser uses this
// :: so user code can modify Lexer using syntax extensions
// ----------------------------------------------------------------------
Lexer._cache = {
    valid: false,
    rules: null
};
// ----------------------------------------------------------------------
specials.on(['remove', 'append'], function() {
    Lexer._cache.valid = false;
    Lexer._cache.rules = null;
});
// those constants need to be add as rules to the Lexer to work with vector literals
const parsable_contants = {
    '#null': null,
    '#void': undefined
};
const directives = [
    '#!fold-case',
    '#!no-fold-case'
];
const hash_literals = ['#t', '#f', '#true', '#false'];
// ----------------------------------------------------------------------
Object.defineProperty(Lexer, 'rules', {
    get() {
        if (Lexer._cache.valid) {
            return Lexer._cache.rules;
        }
        const parsable = Object.keys(parsable_contants).concat(directives, hash_literals);
        let tokens = specials.names().concat(parsable).sort((a, b) => {
            if (is_regex(a)) {
                a = a.source;
            }
            if (is_regex(b)) {
                b = b.source;
            }
            return b.length - a.length || a.localeCompare(b);
        });
        const regex = specials.regex();

        // syntax-extensions tokens that share the same first character after hash
        // should have same symbol, but because tokens are sorted, the longer
        // tokens are always process first.
        const special_rules = tokens.reduce((acc, token) => {
            let symbol;
            let after = null;
            if (token[0] === '#') {
                if (token.length === 1) {
                    symbol = Symbol.for(token);
                } else {
                    if (hash_literals.includes(token)) {
                        after = Lexer.boundary;
                    }
                    symbol = Symbol.for(token[1]);
                }
            } else {
                symbol = Symbol.for(token);
            }
            const rules = Lexer.literal_rule(token, symbol, null, after);
            return acc.concat(rules);
        }, []);

        const regex_specials = regex.reduce((acc, token) => {
            const symbol = Symbol.for(token.source);
            const rules = Lexer.regex_rule(token, symbol, null, Lexer.boundary);
            return acc.concat(rules);
        }, []);

        // NOTE: the generic symbol rules must stay last; next_token() never
        // backtracks into them so that a token that started matching a specific
        // rule (a syntax extension, a datum label, a string, ...) but failed to
        // complete reports an error instead of being silently reinterpreted as
        // a symbol
        Lexer._cache.rules = regex_specials.concat(
            Lexer._rules,
            Lexer._brackets,
            special_rules,
            Lexer._symbol_rules
        );

        Lexer._cache.valid = true;
        return Lexer._cache.rules;
    }
});
// ----------------------------------------------------------------------
function match_or_null(re, char) {
    if (is_string(re)) {
        return re === char;
    }
    return re === null || char.match(re);
}
// -------------------------------------------------------------------------
// Lips Exception used in error function
// -------------------------------------------------------------------------
class LIPSError extends Error {
    constructor(message, args) {
        super(message);
        this.name = 'Error';
        this.args = args;
    }
}
// -------------------------------------------------------------------------
// :: Fake exception to handle try catch to break the execution
// :: of body expression #163
// -------------------------------------------------------------------------
class IgnoreException extends Error { }
// -------------------------------------------------------------------------
class ParseError extends LIPSError { }
class Unterminated extends ParseError { }
class RuntimeError extends LIPSError { }
class TypeError extends RuntimeError { }
class PromiseRejection extends RuntimeError { }

class Continuable extends Error {
    constructor(object) {
        super('Continuable');
        this.__object__ = object;
        this.__cc__ = null;
    }
}
// -------------------------------------------------------------------------
function augment_exception(e, object) {
    if (!is_object(e) || is_native(e)) {
        return e;
    }
    // set the error location from the source form (only the innermost form to
    // see the error wins). The LIPS stack trace (e.__stack__) is built
    // separately from state.stack in tco_error_handler: with a single tco loop
    // there is no per-level unwinding to push one frame at a time, and pushing
    // here would duplicate the innermost frame that state.stack already holds.
    if (object && !is_augmented(e) && is_augmented(object)) {
        read_only(e, '__col__', object.__col__);
        read_only(e, '__offset__', object.__offset__);
        read_only(e, '__line__', object.__line__);
        if (object.__file__) {
            read_only(e, '__file__', object.__file__);
        }
    }
    unify_error_message(e);
    return e;
}

// -------------------------------------------------------------------------
// :: Error is adding class of the error before the message in stack trace
// -------------------------------------------------------------------------
function unify_error_message(e) {
    if (is_augmented(e)) {
        if (!e.message?.match(/at line/)) {
            e.message += ` at line ${e.__line__ + 1} and column ${e.__col__}`;
            if (e.__file__) {
                e.message += ` in ${e.__file__}`;
            }
            if (e.stack) {
                e.stack = e.message + '\n' + e.stack.replace(/.*\n/, '');
            }
        }
    }
    return e;
}

// -------------------------------------------------------------------------
function is_augmented(object) {
    return object && Object.hasOwn(object, '__col__');
}
// ----------------------------------------------------------------------
// :: Parser inspired by BiwaScheme
// :: ref: https://github.com/biwascheme/biwascheme/blob/master/src/system/parser.js
// ----------------------------------------------------------------------
class Parser {
    constructor({ env, meta = false, filename = null, formatter = null } = {}) {
        read_only(this, '_formatter', formatter ?? multiline_formatter, {
            hidden: true
        });
        read_only(this, '__file__', filename?.valueOf());
        read_only(this, '__env__', env);
        // The `meta` option forces source-position augmentation on regardless of
        // the flag (public API, kept as an override). Otherwise augmentation
        // follows the unified __trace__ flag, snapshot per input in prepare() so
        // it is consistent for a whole parse yet still tracks a runtime (trace)
        // toggle on the next input (e.g. the REPL parser, reused across lines).
        read_only(this, '_meta_forced', meta, { hidden: true });
        // datum labels
        read_only(this, '_refs', [], { hidden: true });
        read_only(this, '_state', {
            last_token: null,
            parentheses: 0,
            line: 0,
            fold_case: false
        }, { hidden: true });
        // keep the arguments of the parser for (load ...)
        get_internal_env(env).set('__parser_args__', { meta, filename, formatter });
    }
    get _meta() {
        const env = get_internal_env(this.__env__);
        return this._meta_forced || env.get('__trace__', { throwError: false }) === true;
    }
    prepare(arg, { filename = null } = {}) {
        if (arg instanceof LString) {
            arg = arg.toString();
        }
        this._reset_state();
        if (arg instanceof Lexer) {
            read_only(this, '__lexer__', arg);
        } else {
            if (filename) {
                filename = filename?.valueOf();
                read_only(this, '__file__', filename);
                internal_env.get('__parser_args__').filename = filename;
            }
            read_only(this, '__lexer__', new Lexer(arg, {
                filename: this.__file__
            }));
        }
    }
    _with_syntax_scope(fn) {
        // expose parser and change stdin so parser extension can use current-input
        // to read data from the parser stream #150
        const internal = get_internal_env(this.__env__);
        const stdin = internal.get('stdin');
        global_env.set('lips',  { ...lips, __parser__: this });
        internal.set('stdin', new ParserInputPort(this, this.__env__));
        const cleanup = (error) => {
            global_env.set('lips', lips);
            internal.set('stdin', stdin);
            if (error) {
                // don't swallow errors from async syntax extensions #470
                throw this._augment_exception(error);
            }
        }
        try {
            return unpromise(fn(), (result) => {
                cleanup();
                return result;
            }, cleanup);
        } catch (e) {
            cleanup(e);
        }
    }
    _reset_state() {
        Object.assign(this._state, {
            parentheses: 0,
            last_token: null,
            line: 0
        });
    }
    _resolve(name) {
        return this.__env__ && this.__env__.get(name, { throwError: false });
    }
    async _peek() {
        try {
            let token;
            while (true) {
                token = this.__lexer__.peek(true);
                if (token === eof) {
                    return eof;
                }
                if (this._is_comment(token.token)) {
                    this._skip(token);
                    continue;
                }
                if (is_directive(token.token)) {
                    this._skip(token);
                    if (token.token === '#!fold-case') {
                        this._state.fold_case = true;
                    } else if (token.token === '#!no-fold-case') {
                        this._state.fold_case = false;
                    }
                    continue;
                }
                if (token.token === '#;') {
                    this._skip(token);
                    const next = this.__lexer__.peek();
                    if (next === eof) {
                        this.syntax_error('Syntax Error: eof found after comment');
                    }
                    if (next === '.') {
                        this.syntax_error('Syntax Error: dot is not s-expression');
                    }
                    await this._read_object();
                    continue;
                }
                break;
            }
            token = this._formatter(token);
            if (this._state.fold_case) {
                token.token = foldcase_string(token.token);
            }
            return token;
        } catch (e) {
            throw this._augment_exception(e);
        }
    }
    async peek() {
        const token = this._peek();
        this._state.last_token = token;
        if (this._meta) {
            return token;
        }
        return token.token;
    }
    skip() {
        this.__lexer__.skip();
    }
    _skip(token) {
        this._state.last_token = token;
        this.__lexer__.skip();
    }
    _reset() {
        this._refs.length = 0;
    }
    async _read() {
        const token = await this._peek();
        this._skip(token);
        return token;
    }
    async read() {
        const token = await this.peek();
        this.skip();
        return token;
    }
    _match_datum_label(token) {
        var m = token.token.match(/^#([0-9]+)=$/);
        return m && m[1];
    }
    _match_datum_ref(token) {
        var m = token.token.match(/^#([0-9]+)#$/);
        return m && m[1];
    }
    _is_open(token) {
        return ['(', '['].includes(token.token);
    }
    _is_close(token) {
        return [')', ']'].includes(token.token);
    }
    syntax_error(message) {
        const e = new ParseError(message);
        throw this._augment_exception(e);
    }
    async _read_list() {
        let head = nil, prev = head, dot;
        let first_token = this._state.last_token;
        while (true) {
            const token = await this._peek();
            if (token === eof) {
                break;
            }
            if (this._is_close(token)) {
                --this._state.parentheses;
                this._skip(token);
                break;
            }
            if (token.token === '.' && !is_nil(head)) {
                this._skip(token);
                const next = this.__lexer__.peek();
                prev.cdr = await this._read_object();
                if ((next === '#;' && is_undef(prev.cdr))|| next === ')') {
                    this.syntax_error('Syntax Error: no element after dot');
                }
                dot = true;
            } else if (dot) {
                this.syntax_error('Syntax Error: more than one element after dot');
            } else {
                const node = await this._read_object();
                const cur = new Pair(node, nil);
                if (is_nil(head)) {
                    head = cur;
                    if (this._meta) {
                        head = augment_object(head, first_token, this.__file__);
                    }
                } else {
                    prev.cdr = cur;
                }
                prev = cur;
            }
        }
        return head;
    }
    async _read_value() {
        try {
            let token = await this._read();
            if (token.token === eof) {
                throw new Error('Syntax Error: Expected token eof found');
            }
            let result = parse_argument(token.token);
            if (this._meta) {
                result = augment_object(result, token, this.__file__);
            }
            return result;
        } catch (e) {
            throw this._augment_exception(e);
        }
    }
    _is_comment(token) {
        return token.match(/^;/) || (token.match(/^#\|/) && token.match(/\|#$/));
    }
    evaluate(code) {
        return evaluate(code, { env: this.__env__, error: (e) => {
            throw e;
        } });
    }
    async invoke_special(special, object, is_symbol) {
        if (typeof special.value === 'function') {
            let args;
            if (is_literal(special)) {
                args = [object];
            } else if (is_pair(object) || is_nil(object)) {
                args = object.to_array(false);
            }
            if (args || is_symbol) {
                return this._with_syntax_scope(() => {
                    return call_function(special.value, is_symbol ? [] : args, {
                        env: this.__env__,
                        dynamic_env: this.__env__,
                        use_dynamic: false
                    });
                });
            }
            const msg = `Invalid syntax extension ${special.seq} expecting ` +
                  `list got ${type(object)}`;
            const e = new Error(msg);
            throw this._augment_exception(e);
        } else if (special.value instanceof Macro) {
            let code = object ?? nil;
            if (is_literal(special)) {
                code = Pair(code, nil);
            }
            // macros needs full source code with function call
            // we recreate the call with fake symbol
            code = Pair(
                LSymbol('Extension'),
                code
            );
            const eval_args = {
                env: this.__env__,
                error: (e) => {
                    const msg = `Error while executing syntax extension ${special.seq} `;
                    const wrapper = new Error(msg + e.message);
                    // carry over the Scheme stack trace collected while the
                    // extension ran (when trace/-t is on) so it isn't lost when
                    // we re-wrap the underlying error with parser location
                    if (e.__stack__ instanceof Array) {
                        wrapper.__stack__ = e.__stack__;
                    }
                    throw this._augment_exception(wrapper);
                }
            };
            const result = await this._with_syntax_scope(() => {
                // Syntax and Macro share the public invoke(), which drives the
                // macro to a value (never leaking an internal State).
                return special.value.invoke(code, eval_args);
            });
            // We need literal quotes to make that macro's return pairs works
            // because after the parser returns the value it will be evaluated
            // again by the interpreter, so we create quoted expressions.
            if (is_pair(result) || result instanceof LSymbol) {
                return Pair.from_array([LSymbol('quote'), result]);
            }
            return result;
        } else {
            const e = new Error('Syntax Error: invalid syntax extension: ' +
                                type(special.value));
            throw this._augment_exception(e);
        }
    }
    // public API that handle R7RS datum labels
    async read_object() {
        this._reset();
        var object = await this._read_object();
        if (object instanceof DatumReference) {
            object = object.valueOf();
        }
        if (this._refs.length) {
            return unpromise(this._resolve_object(object), object => {
                if (is_pair(object)) {
                    // mark cycles on parser level
                    object.mark_cycles();
                }
                return object;
            });
        }
        return object;
    }
    balanced() {
        return this._state.parentheses === 0;
    }
    _ballancing_error(expr, prev) {
        const count = this._state.parentheses;
        let e;
        if (count < 0) {
            e = new Error('Syntax Error: unexpected parenthesis');
            if (prev) {
                e.__stack__ = [prev.toString() + ')'];
            } else {
                e.__stack__ = [')'];
            }
        } else {
            e = new Error('Syntax Error: expected parenthesis but eof found');
            const re = new RegExp(`\\){${count}}$`);
            e.__stack__ = [expr.toString().replace(re, '')];
        }
        throw this._augment_exception(e);
    }
    _augment_exception(e) {
        if (!is_augmented(e)) {
            const token = this._state.last_token;
            if ('col' in token) {
                const { col, offset, line } = token;
                read_only(e, '__col__', col);
                read_only(e, '__offset__', offset);
                read_only(e, '__line__', line);
                read_only(e, '__file__' , this.__lexer__.__file__);
            }
        }
        return unify_error_message(e);
    }
    // TODO: Cover This function (array and object branch)
    async _resolve_object(object) {
        if (Array.isArray(object)) {
            return object.map(item => this._resolve_object(item));
        }
        if (is_plain_object(object)) {
            var result = {};
            Object.keys(object).forEach(key => {
                result[key] = this._resolve_object(object[key]);
            });
            return result;
        }
        if (is_pair(object)) {
            return this._resolve_pair(object);
        }
        return object;
    }
    async _resolve_pair(pair) {
        if (is_pair(pair)) {
            if (pair.car instanceof DatumReference) {
                pair.car = await pair.car.valueOf();
            } else {
                this._resolve_pair(pair.car);
            }
            if (pair.cdr instanceof DatumReference) {
                pair.cdr = await pair.cdr.valueOf();
            } else {
                this._resolve_pair(pair.cdr);
            }
        }
        return pair;
    }
    get_line() {
        return this._state.line;
    }
    async _read_object() {
        const token = await this._peek();
        if (token === eof) {
            return token;
        }
        this._state.line = this.__lexer__.__token__.line;
        const special = specials.get(token.token);
        if (special) {
            // Built-in parser extensions are mapping short symbols to longer symbols
            // that can be function or macro. Parser doesn't care
            // if it's not built-in and the extension can be macro or function.
            // FUNCTION: when it's used, it gets arguments like FEXPR and the
            // result is returned by parser as is the macro.
            // MACRO: if macro is used, then it is evaluated in place and the
            // result is returned by parser and it is quoted.
            const builtin = is_builtin(token.token);
            this._skip(token);
            let expr;
            const is_symbol = is_symbol_extension(special);
            const was_close_paren = !is_symbol && this._is_close(await this._peek());
            // expression passed to syntax extension
            const object = is_symbol ? undefined : await this._read_object();
            if (object === eof) {
                const e = new Unterminated('Expecting expression eof found');
                throw this._augment_exception(e);
            }
            if (!builtin) {
                return this.invoke_special(special, object, is_symbol);
            }
            // Built-in parser extensions just expand into lists like 'x ==> (quote x)
            if (is_literal(special)) {
                if (was_close_paren) {
                    const e = new Error('Syntax Error: expecting datum');
                    throw this._augment_exception(e);
                }
                return new Pair(
                    special.value,
                    new Pair(
                        object,
                        nil
                    )
                );
            } else {
                return new Pair(
                    special.value,
                    object
                );
            }
        }
        const ref = this._match_datum_ref(token);
        if (ref !== null) {
            this._skip(token);
            if (this._refs[ref]) {
                return new DatumReference(ref, this._refs[ref]);
            }
            const e = new Error(`Syntax Error: invalid datum label #${ref}#`);
            throw this._augment_exception(e);
        }
        const ref_label = this._match_datum_label(token);
        if (ref_label !== null) {
            this._skip(token);
            this._refs[ref_label] = this._read_object();
            return this._refs[ref_label];
        } else if (this._is_close(token)) {
            --this._state.parentheses;
            this._skip(token);
            // invalid state, we don't need to return anything
        } else if (this._is_open(token)) {
            ++this._state.parentheses;
            this._skip(token);
            return this._read_list();
        } else {
            return this._read_value();
        }
    }
}

Parser.Unterminated = Unterminated;
// ----------------------------------------------------------------------
// :: Parser helper that handles circular list structures
// :: using datum labels
// ----------------------------------------------------------------------
class DatumReference {
    constructor(name, data) {
        this.name = name;
        this.data = data;
    }
    valueOf() {
        return this.data;
    }
}
// ----------------------------------------------------------------------
// :: Tokens are the array of strings from tokenizer
// :: the return value is an array of lips code created out of Pair class.
// :: env is needed for parser extensions that will invoke the function
// :: or macro assigned to symbol, this function is async because
// :: it evaluates the code, from parser extensions, that may return a promise.
// ----------------------------------------------------------------------
async function* _parse(arg, { env, ...parser_args } = {}) {
    if (!env) {
        if (global_env) {
            env = global_env.get('**interaction-environment**', {
                throwError: false
            });
        } else {
            env = user_env;
        }
    }
    let parser;
    if (arg instanceof Parser) {
        parser = arg;
    } else {
        parser = new Parser({ env, ...parser_args });
        parser.prepare(arg);
    }
    let prev;
    while (true) {
        const expr = await parser.read_object();
        if (!parser.balanced()) {
            parser._ballancing_error(expr, prev);
        }
        if (expr === eof) {
            break;
        }
        prev = expr;
        yield expr;
    }
}
// ----------------------------------------------------------------------
function unpromise(value, fn = x => x, error = null) {
    if (is_promise(value)) {
        var ret = value.then(fn);
        if (error === null) {
            return ret;
        } else if (ret && is_function(ret.catch)) {
            return ret.catch(error);
        }
        return ret;
    }
    if (value instanceof Array) {
        return unpromise_array(value, fn, error);
    }
    if (is_plain_object(value)) {
        return unpromise_object(value, fn, error);
    }
    return fn(value);
}
// ----------------------------------------------------------------------
const action_cache = new WeakMap();

function cache_action(object, use_cache, fn) {
    if (use_cache && action_cache.has(object)) {
        return action_cache.get(object);
    }
    const flag = fn(object);
    if (use_cache) {
        action_cache.set(object, flag);
    }
    return flag;
}

// ----------------------------------------------------------------------
function array_has_promise(array, use_cache) {
    return cache_action(array, use_cache, function(array) {
        return !!array.find(is_promise);
    });
}

// ----------------------------------------------------------------------
function unpromise_array(array, fn, error) {
    const frozen = Object.isFrozen(array);
    if (array_has_promise(array, frozen)) {
        return unpromise(promise_all(array), (arr) => {
            if (frozen) {
                Object.freeze(arr);
            }
            return fn(arr);
        }, error);
    }
    return fn(array);
}

// ----------------------------------------------------------------------
function unpromise_object(object, fn, error) {
    const frozen = Object.isFrozen(object);
    const keys = Object.keys(object);
    const values = [];
    let i = keys.length, has_promise;
    while (i--) {
        const key = keys[i];
        const value = object[key];
        values[i] = value;
        if (!has_promise && is_promise(value)) {
            has_promise = true;
        }
    }
    if (has_promise) {
        return unpromise(promise_all(values), (values) => {
            const result = {};
            values.forEach((value, i) => {
                const key = keys[i];
                result[key] = value;
            });
            if (frozen) {
                Object.freeze(result);
            }
            return fn(result);
        }, error);
    }
    return fn(object);
}
// ----------------------------------------------------------------------
function read_only(object, property, value, { hidden = false } = {}) {
    Object.defineProperty(object, property, {
        value,
        writable: false,
        configurable: true,
        enumerable: !hidden
    });
    return value;
}
// ----------------------------------------------------------------------
// :: Function similar to Array.from that work on async iterators
// ----------------------------------------------------------------------
async function uniterate_async(object) {
    const result = [];
    for await (let item of object) {
        result.push(item);
    }
    return result;
}
// ----------------------------------------------------------------------
// :: Function that return matcher function that match any value
// :: the function is used in find Scheme function to find an item
// :: in the list
// ----------------------------------------------------------------------
function matcher(arg) {
    if (arg instanceof RegExp) {
        return x => String(x).match(arg);
    } else if (is_function(arg)) {
        return arg;
    } else if (arg instanceof LNumber) {
        return x => LNumber(x).cmp(arg) === 0;
    } else if (arg instanceof LString) {
        const string = arg.__string__;
        return x => LString.is(x, string);
    } else if (arg instanceof LSymbol) {
        const name = arg.__name__;
        return x => LSymbol.is(x, name);
    } else if (arg instanceof LCharacter) {
        const char = arg.__char__;
        return x => LCharacter.is(x, char);
    }
    return x => arg === x;
}
// ----------------------------------------------------------------------
// :: Documentation decorator to LIPS functions if lines starts with :
// :: they are ignored (not trimmed) otherwise it trims so
// :: so you can have indent in source code
// ----------------------------------------------------------------------
function doc(name, fn, doc, dump) {
    if (typeof name !== 'string') {
        fn = arguments[0];
        doc = arguments[1];
        dump = arguments[2];
        name = null;
    }
    if (doc) {
        if (is_function(doc)) {
            Object.defineProperty(fn, '__doc__', {
                get: () => {
                    const __doc__ = doc();
                    if (!dump) {
                        __doc__ = trim_lines(__doc__);
                    }
                    return __doc__;
                },
                set: (value) => {
                    Object.defineProperty(fn, '__doc__', {
                        value,
                        writable: true,
                        configurable: true
                    });
                },
                configurable: true,
                enumarable: true
            });
        } else {
            if (!dump) {
                doc = trim_lines(doc);
            }
            fn.__doc__ = doc;
        }
    }
    if (name) {
        fn.__name__ = name;
    } else if (fn.name && !is_lambda(fn)) {
        fn.__name__ = fn.name;
    }
    return fn;
}
// ----------------------------------------------------------------------
function trim_lines(string) {
    return string.split('\n').map(line => {
        return line.trim();
    }).join('\n');
}
// ----------------------------------------------------------------------
// return last S-Expression
// @param tokens - array of tokens (objects from tokenizer or strings)
// @param sexp - number of expression to look behind
// ----------------------------------------------------------------------
function previousSexp(tokens, sexp = 1) {
    var i = tokens.length;
    if (sexp <= 0) {
        throw Error(`previousSexp: Invalid argument sexp = ${sexp}`);
    }
    outer: while (sexp-- && i >= 0) {
        var count = 1;
        while (count > 0) {
            var token = tokens[--i];
            if (!token) {
                break outer;
            }
            if (token === '(' || token.token === '(') {
                count--;
            } else if (token === ')' || token.token === ')') {
                count++;
            }
        }
        i--;
    }
    return tokens.slice(i + 1);
}
// ----------------------------------------------------------------------
// :: Find the number of spaces in line
// ----------------------------------------------------------------------
function lineIndent(tokens) {
    if (!tokens || !tokens.length) {
        return 0;
    }
    var i = tokens.length;
    if (tokens[i - 1].token === '\n') {
        return 0;
    }
    while (--i) {
        if (tokens[i].token === '\n') {
            var token = (tokens[i + 1] || {}).token;
            if (token) {
                return token.length;
            }
        }
    }
    return 0;
}
// ----------------------------------------------------------------------
// :: Token based pattern matching (used by formatter)
// ----------------------------------------------------------------------
/*
  Function nested_pattern(pattern) {
  return pattern instanceof Array ||
  pattern instanceof Pattern;
  }
*/
// ----------------------------------------------------------------------
function match(pattern, input) {
    return inner_match(pattern, input) === input.length;
    function inner_match(pattern, input) {
        /*
          function empty_match() {
          if (p <= 0 && i <= 0) {
          return false;
          }
          var prev_pattern = pattern[p - 1];
          if (!nested_pattern(prev_pattern)) {
          prev_pattern = [prev_pattern];
          }
          var next_pattern = pattern[p + 1];
          if (next_pattern && !nested_pattern(next_pattern)) {
          next_pattern = [next_pattern];
          }
          return match(prev_pattern, [input[i - 1]]) &&
          (!next_pattern || match(next_pattern, [input[i]]));
          }
        */
        function get_first_match(patterns, input) {
            for (let p of patterns) {
                const m = inner_match(p, input);
                if (m !== -1) {
                    return m;
                }
            }
            return -1;
        }
        function not_symbol_match() {
            return pattern[p] === Symbol.for('symbol') && !is_symbol_string(input[i]);
        }
        function match_next() {
            var next_pattern = pattern[p + 1];
            var next_input = input[i + 1];
            if (next_pattern !== undefined && next_input !== undefined) {
                return inner_match([next_pattern], [next_input]);
            }
        }
        var p = 0;
        var glob = {};
        for (var i = 0; i < input.length; ++i) {
            if (typeof pattern[p] === 'undefined') {
                return i;
            }
            if (pattern[p] instanceof Pattern) {
                var m;
                if (['+', '*'].includes(pattern[p].flag)) {
                    while (i < input.length) {
                        m = get_first_match(pattern[p].patterns, input.slice(i));
                        if (m === -1) {
                            break;
                        }
                        i += m;
                    }
                    i -= 1;
                    p++;
                    continue;
                } else if (pattern[p].flag === '?') {
                    m = get_first_match(pattern[p].patterns, input.slice(i));
                    if (m === -1) {
                        i -= 2; // if not found use same test on same input again
                    } else {
                        p++;
                    }
                    continue;
                }
            } else if (pattern[p] instanceof RegExp) {
                if (!input[i].match(pattern[p])) {
                    return -1;
                }
            } else if (lips.LString.isString(pattern[p])) {
                if (pattern[p].valueOf() !== input[i]) {
                    return -1;
                }
            } else if (typeof pattern[p] === 'symbol') {
                if (pattern[p] === Symbol.for('*')) {
                    // ignore S-expressions inside for case when next pattern is )
                    glob[p] = glob[p] || 0;
                    //var zero_match = empty_match();
                    if (['(', '['].includes(input[i])) {
                        glob[p]++;
                    } else if ([')', ']'].includes(input[i])) {
                        glob[p]--;
                    }
                    if ((typeof pattern[p + 1] !== 'undefined' &&
                         glob[p] === 0 && match_next() === -1) ||
                        glob[p] > 0) {
                        continue;
                    }
                } else if (not_symbol_match()) {
                    return -1;
                }
            } else if (pattern[p] instanceof Array) {
                var inc = inner_match(pattern[p], input.slice(i));
                if (inc === -1 || inc + i > input.length) {
                    // if no more input it's not match
                    return -1;
                }
                i += inc - 1;
                p++;
                continue;
            } else {
                return -1;
            }
            p++;
        }
        if (pattern.length !== p) {
            // if there are still patterns it's not match
            return -1;
        }
        return input.length;
    }
}
// ----------------------------------------------------------------------
// :: Code formatter class
// :: based on http://community.schemewiki.org/?scheme-style
// :: and GNU Emacs scheme mode
// :: it rely on meta data from tokenizer function
// ----------------------------------------------------------------------
function Formatter(code) {
    this.__code__ = code.replace(/\r/g, '');
}
// ----------------------------------------------------------------------
Formatter.defaults = {
    offset: 0,
    indent: 2,
    exceptions: {
        specials: [
            /^(?:#:)?(?:define(?:-values|-syntax|-macro|-class|-record-type)?|(?:call-with-(?:input-file|output-file|port))|lambda|letenv|try|catch|when|unless|while|syntax-rules|(let|letrec)(-syntax|\*?-values|\*)?)$/
        ],
        shift: {
            1: ['&', '#']
        }
    }
};
Formatter.match = match;
// ----------------------------------------------------------------------
// :: Return indent for next line
// ----------------------------------------------------------------------
Formatter.prototype._options = function _options(options) {
    var defaults = Formatter.defaults;
    if (typeof options === 'undefined') {
        return Object.assign({}, defaults);
    }
    var exceptions = options && options.exceptions || {};
    var specials = exceptions.specials || [];
    var shift = exceptions.shift || { 1: [] };
    return {
        ...defaults,
        ...options,
        exceptions: {
            specials: [...defaults.exceptions.specials, ...specials],
            shift: {
                ...shift,
                1: [...defaults.exceptions.shift[1], ...shift[1]]
            }
        }
    };
};
// ----------------------------------------------------------------------
Formatter.prototype.indent = function indent(options) {
    var tokens = tokenize(this.__code__, true);
    return this._indent(tokens, options);
};
// ----------------------------------------------------------------------
Formatter.exception_shift = function(token, settings) {
    function match(list) {
        if (!list.length) {
            return false;
        }
        if (list.indexOf(token) !== -1) {
            return true;
        } else {
            var regexes = list.filter(s => s instanceof RegExp);
            if (!regexes.length) {
                return false;
            }
            for (let re of regexes) {
                if (token.match(re)) {
                    return true;
                }
            }
        }
        return false;
    }
    if (match(settings.exceptions.specials)) {
        return settings.indent;
    }
    var shift = settings.exceptions.shift;
    for (var [indent, tokens] of Object.entries(shift)) {
        if (match(tokens)) {
            return +indent;
        }
    }
    return -1;
};
// ----------------------------------------------------------------------
Formatter.prototype._indent = function _indent(tokens, options) {
    var settings = this._options(options);
    var spaces = lineIndent(tokens);
    var sexp = previousSexp(tokens);
    // one character before S-Expression
    var before_sexpr = tokens[tokens.length - sexp.length - 1];
    var last = tokens[tokens.length - 1];
    if (last.token.match(/^"[\S\s]+[^"]$/)) {
        return spaces + settings.indent;
    }
    if (sexp && sexp.length) {
        if (sexp[0].line > 0) {
            settings.offset = 0;
        }
        if (sexp.toString() === tokens.toString() && balanced(sexp)) {
            return settings.offset + sexp[0].col;
        } else if (sexp.length === 1) {
            return settings.offset + sexp[0].col + 1;
        } else {
            // search for token before S-Expression for case like #(10 or &(:x
            var exception = -1;
            if (before_sexpr) {
                var shift = Formatter.exception_shift(before_sexpr.token, settings);
                if (shift !== -1) {
                    exception = shift;
                }
            }
            if (exception === -1) {
                exception = Formatter.exception_shift(sexp[1].token, settings);
            }
            if (exception !== -1) {
                return settings.offset + sexp[0].col + exception;
            } else if (sexp[0].line < sexp[1].line) {
                return settings.offset + sexp[0].col + 1;
            } else if (sexp.length > 3 && sexp[1].line === sexp[3].line) {
                if (sexp[1].token === '(' || sexp[1].token === '[') {
                    return settings.offset + sexp[1].col;
                }
                return settings.offset + sexp[3].col;
            } else if (sexp[0].line === sexp[1].line) {
                return settings.offset + settings.indent + sexp[0].col;
            } else {
                var next_tokens = sexp.slice(2);
                for (var i = 0; i < next_tokens.length; ++i) {
                    var token = next_tokens[i];
                    if (token.token.trim()) {
                        return token.col;
                    }
                }
            }
        }
    } else {
        return 0;
    }
    return spaces + settings.indent;
};
// ----------------------------------------------------------------------
function Ahead(pattern) {
    this.pattern = pattern;
}
// TODO: make it print
Ahead.prototype.toString = function() {
    return `#<pattern(${this.pattern})>`;
};
// ----------------------------------------------------------------------
Ahead.prototype.match = function(string) {
    return string.match(this.pattern);
};
// ----------------------------------------------------------------------
// Pattern has any number of patterns that it matches using OR operator
// Pattern is in form of array with regular expressions
// ----------------------------------------------------------------------
function Pattern(...args) {
    var flag = args.pop();
    this.patterns = args;
    this.flag = flag;
}
Pattern.prototype.toString = function() {
    var patterns = this.patterns.map(x => to_string(x)).join('|');
    return `#<pattern(${patterns} ${this.flag})>`;
};
// ----------------------------------------------------------------------
Formatter.Pattern = Pattern;
Formatter.Ahead = Ahead;
var p_o = /^[[(]$/;
var p_e = /^[\])]$/;
var not_p = /[^()[\]]/;
const not_close = new Ahead(/[^)\]]/);
//const open = new Ahead(/[([]/);
const glob = Symbol.for('*');
const sexp_or_atom = new Pattern([p_o, glob, p_e], [not_p], '+');
const sexp = new Pattern([p_o, glob, p_e], '+');
const symbol = new Pattern([Symbol.for('symbol')], '?');
const symbols = new Pattern([Symbol.for('symbol')], '*');
const identifiers = [p_o, symbols, p_e];
const let_value = new Pattern([p_o, Symbol.for('symbol'), glob, p_e], '+');
const syntax_rules = keywords_re('syntax-rules');
// rules for breaking S-Expressions into lines
const def_lambda_re = keywords_re('define', 'lambda', 'define-macro', 'syntax-rules');
const non_def = /^(?!.*\b(?:[()[\]]|define(?:-macro)?|let(?:\*|rec|-env|-syntax|)?|lambda|syntax-rules)\b).*$/;
const let_re = /^(?:#:)?(let(?:\*|rec|-env|-syntax)?)$/;
// match keyword if it's normal token or gensym (prefixed with #:)
const comment_re = /^;.*/;
function keywords_re(...args) {
    return new RegExp(`^(?:#:)?(?:${args.join('|')})$`);
}
// line breaking rules
Formatter.rules = [
    [[sexp], 0, not_close],
    [[p_o, keywords_re('begin', 'cond-expand')], 1, not_close],
    [[p_o, let_re, symbol, p_o, let_value, p_e], 1, not_close],
    [[p_o, let_re, symbol, sexp_or_atom], 1, not_close],
    [[p_o, let_re, p_o, let_value], 1, not_close],
    [[p_o, keywords_re('define-syntax'), /.+/], 1],
    [[p_o, syntax_rules, not_p, identifiers], 1],
    [[p_o, syntax_rules, not_p, identifiers, sexp], 1, not_close],
    [[p_o, syntax_rules, identifiers], 1],
    [comment_re, -1],
    [[p_o, syntax_rules, identifiers, sexp], 1, not_close],
    [[p_o, non_def, new Pattern([/[^()[\]]/], '+'), sexp], 1, not_close],
    [[p_o, sexp], 1, not_close],
    [[p_o, not_p, sexp], 1, not_close],
    [[p_o, keywords_re('lambda', 'if'), not_p], 1, not_close],
    [[p_o, keywords_re('while'), not_p, sexp], 1, not_close],
    [[p_o, keywords_re('if'), not_p, glob], 1, not_close],
    [[p_o, def_lambda_re, identifiers], 0, not_close],
    [[p_o, def_lambda_re, identifiers, string_re], 0, not_close],
    [[p_o, def_lambda_re, identifiers, string_re, sexp], 0, not_close],
    [[p_o, def_lambda_re, identifiers, sexp], 0, not_close]
];
// ----------------------------------------------------------------------
Formatter.prototype.break = function() {
    var code = this.__code__.replace(/\n[ \t]*/g, '\n ').trim();
    // function that work when calling tokenize with meta data or not
    const token = t => {
        if (t.token.match(string_re) || t.token.match(re_re)) {
            return t.token;
        } else {
            return t.token.replace(/\s+/, ' ');
        }
    };
    const first_token_index = tokens => {
        for (let i = tokens.length; i--;) {
            const token = tokens[i];
            if (token.trim() && !is_special(token)) {
                return tokens.length - i - 1;
            }
        }
    };
    // Tokenize is part of the parser/lexer that split code into tokens and includes
    // meta data like number of column or line
    var tokens = tokenize(code, true).map(token).filter(t => t !== '\n');
    const { rules } = Formatter;
    outer: for (let i = 1; i < tokens.length; ++i) {
        if (!tokens[i].trim()) {
            continue;
        }
        var sub = tokens.slice(0, i);
        var sexp = {};
        rules.map(b => b[1]).forEach(count => {
            count = count.valueOf();
            // some patterns require to check what was before like
            // if inside let binding
            if (count > 0 && !sexp[count]) {
                sexp[count] = previousSexp(sub, count);
            }
        });
        for (let [pattern, count, ext] of rules) {
            const debug = pattern === comment_re;
            count = count.valueOf();
            // 0 count mean ignore the previous S-Expression
            // -1 count mean check a single token
            const test_sexp = count > 0 ? sexp[count] : sub;
            let input = test_sexp.filter(t => t.trim() && !is_special(t));
            if (!input.length) {
                continue;
            }
            if (count === -1) {
                // NOTE: match work with arrays but since we check for a single token
                //       we allow to use a single regex and wrap it with an array here
                pattern = [pattern];
                input = input.slice(-1);
            }
            const inc = first_token_index(test_sexp);
            const m = match(pattern, input);
            const next = tokens.slice(i).find(t => t.trim() && !is_special(t));
            if (m && (ext instanceof Ahead && ext.match(next) || !ext)) {
                const index = i - inc;
                if (tokens[index] !== '\n') {
                    if (!tokens[index].trim()) {
                        tokens[index] = '\n';
                    } else {
                        tokens.splice(index, 0, '\n');
                        i++;
                    }
                }
                i += inc;
                continue outer;
            }
        }
    }
    this.__code__ = tokens.join('');
    return this;
};
// ----------------------------------------------------------------------
Formatter.prototype._spaces = function(i) {
    return ' '.repeat(i);
};
// ----------------------------------------------------------------------
// :: Auto formatting of code, it requires to have newlines
// ----------------------------------------------------------------------
Formatter.prototype.format = function format(options) {
    // prepare code with single space after newline
    // so we have space token to align
    var code = this.__code__.trim().replace(/[ \t]*\n[ \t]*/g, '\n ');
    var tokens = tokenize(code, true);
    var settings = this._options(options);
    var indent = 0;
    var offset = 0;
    for (var i = 0; i < tokens.length; ++i) {
        var token = tokens[i];
        if (token.token === '\n') {
            indent = this._indent(tokens.slice(0, i), settings);
            offset += indent;
            if (tokens[i + 1]) {
                tokens[i + 1].token = this._spaces(indent);
                // because we have single space as initial indent
                indent--;
                offset--;
                for (var j = i + 2; j < tokens.length; ++j) {
                    tokens[j].offset += offset;
                    tokens[j].col += indent;
                    if (tokens[j].token === '\n') {
                        // ++i is called after the loop
                        i = j - 1;
                        break;
                    }
                }
            }
        }
    }
    return tokens.map(token => {
        if (token.token.match(string_re)) {
            if (token.token.match(/\n/)) {
                var spaces = ' '.repeat(token.col);
                var lines = token.token.split('\n');
                token.token = [lines[0]].concat(lines.slice(1).map(line => {
                    return spaces + line;
                })).join('\n');
            }
        }
        return token.token;
    }).join('');
};
// ----------------------------------------------------------------------
// :: the Unicode folding case mapping generated scripts/fold.scm to get
// :: latest version of the file use `make fold`
// ----------------------------------------------------------------------
const fold_case_mapping = {
    "65": 97, "66": 98, "67": 99, "68": 100,
    "69": 101, "70": 102, "71": 103, "72": 104,
    "73": 105, "74": 106, "75": 107, "76": 108,
    "77": 109, "78": 110, "79": 111, "80": 112,
    "81": 113, "82": 114, "83": 115, "84": 116,
    "85": 117, "86": 118, "87": 119, "88": 120,
    "89": 121, "90": 122, "181": 956, "192": 224,
    "193": 225, "194": 226, "195": 227, "196": 228,
    "197": 229, "198": 230, "199": 231, "200": 232,
    "201": 233, "202": 234, "203": 235, "204": 236,
    "205": 237, "206": 238, "207": 239, "208": 240,
    "209": 241, "210": 242, "211": 243, "212": 244,
    "213": 245, "214": 246, "216": 248, "217": 249,
    "218": 250, "219": 251, "220": 252, "221": 253,
    "222": 254, "223": [115, 115], "256": 257, "258": 259,
    "260": 261, "262": 263, "264": 265, "266": 267,
    "268": 269, "270": 271, "272": 273, "274": 275,
    "276": 277, "278": 279, "280": 281, "282": 283,
    "284": 285, "286": 287, "288": 289, "290": 291,
    "292": 293, "294": 295, "296": 297, "298": 299,
    "300": 301, "302": 303, "304": [105, 775], "306": 307,
    "308": 309, "310": 311, "313": 314, "315": 316,
    "317": 318, "319": 320, "321": 322, "323": 324,
    "325": 326, "327": 328, "329": [700, 110], "330": 331,
    "332": 333, "334": 335, "336": 337, "338": 339,
    "340": 341, "342": 343, "344": 345, "346": 347,
    "348": 349, "350": 351, "352": 353, "354": 355,
    "356": 357, "358": 359, "360": 361, "362": 363,
    "364": 365, "366": 367, "368": 369, "370": 371,
    "372": 373, "374": 375, "376": 255, "377": 378,
    "379": 380, "381": 382, "383": 115, "385": 595,
    "386": 387, "388": 389, "390": 596, "391": 392,
    "393": 598, "394": 599, "395": 396, "398": 477,
    "399": 601, "400": 603, "401": 402, "403": 608,
    "404": 611, "406": 617, "407": 616, "408": 409,
    "412": 623, "413": 626, "415": 629, "416": 417,
    "418": 419, "420": 421, "422": 640, "423": 424,
    "425": 643, "428": 429, "430": 648, "431": 432,
    "433": 650, "434": 651, "435": 436, "437": 438,
    "439": 658, "440": 441, "444": 445, "452": 454,
    "453": 454, "455": 457, "456": 457, "458": 460,
    "459": 460, "461": 462, "463": 464, "465": 466,
    "467": 468, "469": 470, "471": 472, "473": 474,
    "475": 476, "478": 479, "480": 481, "482": 483,
    "484": 485, "486": 487, "488": 489, "490": 491,
    "492": 493, "494": 495, "496": [106, 780], "497": 499,
    "498": 499, "500": 501, "502": 405, "503": 447,
    "504": 505, "506": 507, "508": 509, "510": 511,
    "512": 513, "514": 515, "516": 517, "518": 519,
    "520": 521, "522": 523, "524": 525, "526": 527,
    "528": 529, "530": 531, "532": 533, "534": 535,
    "536": 537, "538": 539, "540": 541, "542": 543,
    "544": 414, "546": 547, "548": 549, "550": 551,
    "552": 553, "554": 555, "556": 557, "558": 559,
    "560": 561, "562": 563, "570": 11365, "571": 572,
    "573": 410, "574": 11366, "577": 578, "579": 384,
    "580": 649, "581": 652, "582": 583, "584": 585,
    "586": 587, "588": 589, "590": 591, "837": 953,
    "880": 881, "882": 883, "886": 887, "895": 1011,
    "902": 940, "904": 941, "905": 942, "906": 943,
    "908": 972, "910": 973, "911": 974, "912": [953, 776, 769],
    "913": 945, "914": 946, "915": 947, "916": 948,
    "917": 949, "918": 950, "919": 951, "920": 952,
    "921": 953, "922": 954, "923": 955, "924": 956,
    "925": 957, "926": 958, "927": 959, "928": 960,
    "929": 961, "931": 963, "932": 964, "933": 965,
    "934": 966, "935": 967, "936": 968, "937": 969,
    "938": 970, "939": 971, "944": [965, 776, 769], "962": 963,
    "975": 983, "976": 946, "977": 952, "981": 966,
    "982": 960, "984": 985, "986": 987, "988": 989,
    "990": 991, "992": 993, "994": 995, "996": 997,
    "998": 999, "1000": 1001, "1002": 1003, "1004": 1005,
    "1006": 1007, "1008": 954, "1009": 961, "1012": 952,
    "1013": 949, "1015": 1016, "1017": 1010, "1018": 1019,
    "1021": 891, "1022": 892, "1023": 893, "1024": 1104,
    "1025": 1105, "1026": 1106, "1027": 1107, "1028": 1108,
    "1029": 1109, "1030": 1110, "1031": 1111, "1032": 1112,
    "1033": 1113, "1034": 1114, "1035": 1115, "1036": 1116,
    "1037": 1117, "1038": 1118, "1039": 1119, "1040": 1072,
    "1041": 1073, "1042": 1074, "1043": 1075, "1044": 1076,
    "1045": 1077, "1046": 1078, "1047": 1079, "1048": 1080,
    "1049": 1081, "1050": 1082, "1051": 1083, "1052": 1084,
    "1053": 1085, "1054": 1086, "1055": 1087, "1056": 1088,
    "1057": 1089, "1058": 1090, "1059": 1091, "1060": 1092,
    "1061": 1093, "1062": 1094, "1063": 1095, "1064": 1096,
    "1065": 1097, "1066": 1098, "1067": 1099, "1068": 1100,
    "1069": 1101, "1070": 1102, "1071": 1103, "1120": 1121,
    "1122": 1123, "1124": 1125, "1126": 1127, "1128": 1129,
    "1130": 1131, "1132": 1133, "1134": 1135, "1136": 1137,
    "1138": 1139, "1140": 1141, "1142": 1143, "1144": 1145,
    "1146": 1147, "1148": 1149, "1150": 1151, "1152": 1153,
    "1162": 1163, "1164": 1165, "1166": 1167, "1168": 1169,
    "1170": 1171, "1172": 1173, "1174": 1175, "1176": 1177,
    "1178": 1179, "1180": 1181, "1182": 1183, "1184": 1185,
    "1186": 1187, "1188": 1189, "1190": 1191, "1192": 1193,
    "1194": 1195, "1196": 1197, "1198": 1199, "1200": 1201,
    "1202": 1203, "1204": 1205, "1206": 1207, "1208": 1209,
    "1210": 1211, "1212": 1213, "1214": 1215, "1216": 1231,
    "1217": 1218, "1219": 1220, "1221": 1222, "1223": 1224,
    "1225": 1226, "1227": 1228, "1229": 1230, "1232": 1233,
    "1234": 1235, "1236": 1237, "1238": 1239, "1240": 1241,
    "1242": 1243, "1244": 1245, "1246": 1247, "1248": 1249,
    "1250": 1251, "1252": 1253, "1254": 1255, "1256": 1257,
    "1258": 1259, "1260": 1261, "1262": 1263, "1264": 1265,
    "1266": 1267, "1268": 1269, "1270": 1271, "1272": 1273,
    "1274": 1275, "1276": 1277, "1278": 1279, "1280": 1281,
    "1282": 1283, "1284": 1285, "1286": 1287, "1288": 1289,
    "1290": 1291, "1292": 1293, "1294": 1295, "1296": 1297,
    "1298": 1299, "1300": 1301, "1302": 1303, "1304": 1305,
    "1306": 1307, "1308": 1309, "1310": 1311, "1312": 1313,
    "1314": 1315, "1316": 1317, "1318": 1319, "1320": 1321,
    "1322": 1323, "1324": 1325, "1326": 1327, "1329": 1377,
    "1330": 1378, "1331": 1379, "1332": 1380, "1333": 1381,
    "1334": 1382, "1335": 1383, "1336": 1384, "1337": 1385,
    "1338": 1386, "1339": 1387, "1340": 1388, "1341": 1389,
    "1342": 1390, "1343": 1391, "1344": 1392, "1345": 1393,
    "1346": 1394, "1347": 1395, "1348": 1396, "1349": 1397,
    "1350": 1398, "1351": 1399, "1352": 1400, "1353": 1401,
    "1354": 1402, "1355": 1403, "1356": 1404, "1357": 1405,
    "1358": 1406, "1359": 1407, "1360": 1408, "1361": 1409,
    "1362": 1410, "1363": 1411, "1364": 1412, "1365": 1413,
    "1366": 1414, "1415": [1381, 1410], "4256": 11520, "4257": 11521,
    "4258": 11522, "4259": 11523, "4260": 11524, "4261": 11525,
    "4262": 11526, "4263": 11527, "4264": 11528, "4265": 11529,
    "4266": 11530, "4267": 11531, "4268": 11532, "4269": 11533,
    "4270": 11534, "4271": 11535, "4272": 11536, "4273": 11537,
    "4274": 11538, "4275": 11539, "4276": 11540, "4277": 11541,
    "4278": 11542, "4279": 11543, "4280": 11544, "4281": 11545,
    "4282": 11546, "4283": 11547, "4284": 11548, "4285": 11549,
    "4286": 11550, "4287": 11551, "4288": 11552, "4289": 11553,
    "4290": 11554, "4291": 11555, "4292": 11556, "4293": 11557,
    "4295": 11559, "4301": 11565, "5112": 5104, "5113": 5105,
    "5114": 5106, "5115": 5107, "5116": 5108, "5117": 5109,
    "7296": 1074, "7297": 1076, "7298": 1086, "7299": 1089,
    "7300": 1090, "7301": 1090, "7302": 1098, "7303": 1123,
    "7304": 42571, "7312": 4304, "7313": 4305, "7314": 4306,
    "7315": 4307, "7316": 4308, "7317": 4309, "7318": 4310,
    "7319": 4311, "7320": 4312, "7321": 4313, "7322": 4314,
    "7323": 4315, "7324": 4316, "7325": 4317, "7326": 4318,
    "7327": 4319, "7328": 4320, "7329": 4321, "7330": 4322,
    "7331": 4323, "7332": 4324, "7333": 4325, "7334": 4326,
    "7335": 4327, "7336": 4328, "7337": 4329, "7338": 4330,
    "7339": 4331, "7340": 4332, "7341": 4333, "7342": 4334,
    "7343": 4335, "7344": 4336, "7345": 4337, "7346": 4338,
    "7347": 4339, "7348": 4340, "7349": 4341, "7350": 4342,
    "7351": 4343, "7352": 4344, "7353": 4345, "7354": 4346,
    "7357": 4349, "7358": 4350, "7359": 4351, "7680": 7681,
    "7682": 7683, "7684": 7685, "7686": 7687, "7688": 7689,
    "7690": 7691, "7692": 7693, "7694": 7695, "7696": 7697,
    "7698": 7699, "7700": 7701, "7702": 7703, "7704": 7705,
    "7706": 7707, "7708": 7709, "7710": 7711, "7712": 7713,
    "7714": 7715, "7716": 7717, "7718": 7719, "7720": 7721,
    "7722": 7723, "7724": 7725, "7726": 7727, "7728": 7729,
    "7730": 7731, "7732": 7733, "7734": 7735, "7736": 7737,
    "7738": 7739, "7740": 7741, "7742": 7743, "7744": 7745,
    "7746": 7747, "7748": 7749, "7750": 7751, "7752": 7753,
    "7754": 7755, "7756": 7757, "7758": 7759, "7760": 7761,
    "7762": 7763, "7764": 7765, "7766": 7767, "7768": 7769,
    "7770": 7771, "7772": 7773, "7774": 7775, "7776": 7777,
    "7778": 7779, "7780": 7781, "7782": 7783, "7784": 7785,
    "7786": 7787, "7788": 7789, "7790": 7791, "7792": 7793,
    "7794": 7795, "7796": 7797, "7798": 7799, "7800": 7801,
    "7802": 7803, "7804": 7805, "7806": 7807, "7808": 7809,
    "7810": 7811, "7812": 7813, "7814": 7815, "7816": 7817,
    "7818": 7819, "7820": 7821, "7822": 7823, "7824": 7825,
    "7826": 7827, "7828": 7829, "7830": [104, 817], "7831": [116, 776],
    "7832": [119, 778], "7833": [121, 778], "7834": [97, 702], "7835": 7777,
    "7838": [115, 115], "7840": 7841, "7842": 7843, "7844": 7845,
    "7846": 7847, "7848": 7849, "7850": 7851, "7852": 7853,
    "7854": 7855, "7856": 7857, "7858": 7859, "7860": 7861,
    "7862": 7863, "7864": 7865, "7866": 7867, "7868": 7869,
    "7870": 7871, "7872": 7873, "7874": 7875, "7876": 7877,
    "7878": 7879, "7880": 7881, "7882": 7883, "7884": 7885,
    "7886": 7887, "7888": 7889, "7890": 7891, "7892": 7893,
    "7894": 7895, "7896": 7897, "7898": 7899, "7900": 7901,
    "7902": 7903, "7904": 7905, "7906": 7907, "7908": 7909,
    "7910": 7911, "7912": 7913, "7914": 7915, "7916": 7917,
    "7918": 7919, "7920": 7921, "7922": 7923, "7924": 7925,
    "7926": 7927, "7928": 7929, "7930": 7931, "7932": 7933,
    "7934": 7935, "7944": 7936, "7945": 7937, "7946": 7938,
    "7947": 7939, "7948": 7940, "7949": 7941, "7950": 7942,
    "7951": 7943, "7960": 7952, "7961": 7953, "7962": 7954,
    "7963": 7955, "7964": 7956, "7965": 7957, "7976": 7968,
    "7977": 7969, "7978": 7970, "7979": 7971, "7980": 7972,
    "7981": 7973, "7982": 7974, "7983": 7975, "7992": 7984,
    "7993": 7985, "7994": 7986, "7995": 7987, "7996": 7988,
    "7997": 7989, "7998": 7990, "7999": 7991, "8008": 8000,
    "8009": 8001, "8010": 8002, "8011": 8003, "8012": 8004,
    "8013": 8005, "8016": [965, 787], "8018": [965, 787, 768], "8020": [965, 787, 769],
    "8022": [965, 787, 834], "8025": 8017, "8027": 8019, "8029": 8021,
    "8031": 8023, "8040": 8032, "8041": 8033, "8042": 8034,
    "8043": 8035, "8044": 8036, "8045": 8037, "8046": 8038,
    "8047": 8039, "8064": [7936, 953], "8065": [7937, 953], "8066": [7938, 953],
    "8067": [7939, 953], "8068": [7940, 953], "8069": [7941, 953], "8070": [7942, 953],
    "8071": [7943, 953], "8072": [7936, 953], "8073": [7937, 953], "8074": [7938, 953],
    "8075": [7939, 953], "8076": [7940, 953], "8077": [7941, 953], "8078": [7942, 953],
    "8079": [7943, 953], "8080": [7968, 953], "8081": [7969, 953], "8082": [7970, 953],
    "8083": [7971, 953], "8084": [7972, 953], "8085": [7973, 953], "8086": [7974, 953],
    "8087": [7975, 953], "8088": [7968, 953], "8089": [7969, 953], "8090": [7970, 953],
    "8091": [7971, 953], "8092": [7972, 953], "8093": [7973, 953], "8094": [7974, 953],
    "8095": [7975, 953], "8096": [8032, 953], "8097": [8033, 953], "8098": [8034, 953],
    "8099": [8035, 953], "8100": [8036, 953], "8101": [8037, 953], "8102": [8038, 953],
    "8103": [8039, 953], "8104": [8032, 953], "8105": [8033, 953], "8106": [8034, 953],
    "8107": [8035, 953], "8108": [8036, 953], "8109": [8037, 953], "8110": [8038, 953],
    "8111": [8039, 953], "8114": [8048, 953], "8115": [945, 953], "8116": [940, 953],
    "8118": [945, 834], "8119": [945, 834, 953], "8120": 8112, "8121": 8113,
    "8122": 8048, "8123": 8049, "8124": [945, 953], "8126": 953,
    "8130": [8052, 953], "8131": [951, 953], "8132": [942, 953], "8134": [951, 834],
    "8135": [951, 834, 953], "8136": 8050, "8137": 8051, "8138": 8052,
    "8139": 8053, "8140": [951, 953], "8146": [953, 776, 768], "8147": [953, 776, 769],
    "8150": [953, 834], "8151": [953, 776, 834], "8152": 8144, "8153": 8145,
    "8154": 8054, "8155": 8055, "8162": [965, 776, 768], "8163": [965, 776, 769],
    "8164": [961, 787], "8166": [965, 834], "8167": [965, 776, 834], "8168": 8160,
    "8169": 8161, "8170": 8058, "8171": 8059, "8172": 8165,
    "8178": [8060, 953], "8179": [969, 953], "8180": [974, 953], "8182": [969, 834],
    "8183": [969, 834, 953], "8184": 8056, "8185": 8057, "8186": 8060,
    "8187": 8061, "8188": [969, 953], "8486": 969, "8490": 107,
    "8491": 229, "8498": 8526, "8544": 8560, "8545": 8561,
    "8546": 8562, "8547": 8563, "8548": 8564, "8549": 8565,
    "8550": 8566, "8551": 8567, "8552": 8568, "8553": 8569,
    "8554": 8570, "8555": 8571, "8556": 8572, "8557": 8573,
    "8558": 8574, "8559": 8575, "8579": 8580, "9398": 9424,
    "9399": 9425, "9400": 9426, "9401": 9427, "9402": 9428,
    "9403": 9429, "9404": 9430, "9405": 9431, "9406": 9432,
    "9407": 9433, "9408": 9434, "9409": 9435, "9410": 9436,
    "9411": 9437, "9412": 9438, "9413": 9439, "9414": 9440,
    "9415": 9441, "9416": 9442, "9417": 9443, "9418": 9444,
    "9419": 9445, "9420": 9446, "9421": 9447, "9422": 9448,
    "9423": 9449, "11264": 11312, "11265": 11313, "11266": 11314,
    "11267": 11315, "11268": 11316, "11269": 11317, "11270": 11318,
    "11271": 11319, "11272": 11320, "11273": 11321, "11274": 11322,
    "11275": 11323, "11276": 11324, "11277": 11325, "11278": 11326,
    "11279": 11327, "11280": 11328, "11281": 11329, "11282": 11330,
    "11283": 11331, "11284": 11332, "11285": 11333, "11286": 11334,
    "11287": 11335, "11288": 11336, "11289": 11337, "11290": 11338,
    "11291": 11339, "11292": 11340, "11293": 11341, "11294": 11342,
    "11295": 11343, "11296": 11344, "11297": 11345, "11298": 11346,
    "11299": 11347, "11300": 11348, "11301": 11349, "11302": 11350,
    "11303": 11351, "11304": 11352, "11305": 11353, "11306": 11354,
    "11307": 11355, "11308": 11356, "11309": 11357, "11310": 11358,
    "11311": 11359, "11360": 11361, "11362": 619, "11363": 7549,
    "11364": 637, "11367": 11368, "11369": 11370, "11371": 11372,
    "11373": 593, "11374": 625, "11375": 592, "11376": 594,
    "11378": 11379, "11381": 11382, "11390": 575, "11391": 576,
    "11392": 11393, "11394": 11395, "11396": 11397, "11398": 11399,
    "11400": 11401, "11402": 11403, "11404": 11405, "11406": 11407,
    "11408": 11409, "11410": 11411, "11412": 11413, "11414": 11415,
    "11416": 11417, "11418": 11419, "11420": 11421, "11422": 11423,
    "11424": 11425, "11426": 11427, "11428": 11429, "11430": 11431,
    "11432": 11433, "11434": 11435, "11436": 11437, "11438": 11439,
    "11440": 11441, "11442": 11443, "11444": 11445, "11446": 11447,
    "11448": 11449, "11450": 11451, "11452": 11453, "11454": 11455,
    "11456": 11457, "11458": 11459, "11460": 11461, "11462": 11463,
    "11464": 11465, "11466": 11467, "11468": 11469, "11470": 11471,
    "11472": 11473, "11474": 11475, "11476": 11477, "11478": 11479,
    "11480": 11481, "11482": 11483, "11484": 11485, "11486": 11487,
    "11488": 11489, "11490": 11491, "11499": 11500, "11501": 11502,
    "11506": 11507, "42560": 42561, "42562": 42563, "42564": 42565,
    "42566": 42567, "42568": 42569, "42570": 42571, "42572": 42573,
    "42574": 42575, "42576": 42577, "42578": 42579, "42580": 42581,
    "42582": 42583, "42584": 42585, "42586": 42587, "42588": 42589,
    "42590": 42591, "42592": 42593, "42594": 42595, "42596": 42597,
    "42598": 42599, "42600": 42601, "42602": 42603, "42604": 42605,
    "42624": 42625, "42626": 42627, "42628": 42629, "42630": 42631,
    "42632": 42633, "42634": 42635, "42636": 42637, "42638": 42639,
    "42640": 42641, "42642": 42643, "42644": 42645, "42646": 42647,
    "42648": 42649, "42650": 42651, "42786": 42787, "42788": 42789,
    "42790": 42791, "42792": 42793, "42794": 42795, "42796": 42797,
    "42798": 42799, "42802": 42803, "42804": 42805, "42806": 42807,
    "42808": 42809, "42810": 42811, "42812": 42813, "42814": 42815,
    "42816": 42817, "42818": 42819, "42820": 42821, "42822": 42823,
    "42824": 42825, "42826": 42827, "42828": 42829, "42830": 42831,
    "42832": 42833, "42834": 42835, "42836": 42837, "42838": 42839,
    "42840": 42841, "42842": 42843, "42844": 42845, "42846": 42847,
    "42848": 42849, "42850": 42851, "42852": 42853, "42854": 42855,
    "42856": 42857, "42858": 42859, "42860": 42861, "42862": 42863,
    "42873": 42874, "42875": 42876, "42877": 7545, "42878": 42879,
    "42880": 42881, "42882": 42883, "42884": 42885, "42886": 42887,
    "42891": 42892, "42893": 613, "42896": 42897, "42898": 42899,
    "42902": 42903, "42904": 42905, "42906": 42907, "42908": 42909,
    "42910": 42911, "42912": 42913, "42914": 42915, "42916": 42917,
    "42918": 42919, "42920": 42921, "42922": 614, "42923": 604,
    "42924": 609, "42925": 620, "42926": 618, "42928": 670,
    "42929": 647, "42930": 669, "42931": 43859, "42932": 42933,
    "42934": 42935, "42936": 42937, "42938": 42939, "42940": 42941,
    "42942": 42943, "42944": 42945, "42946": 42947, "42948": 42900,
    "42949": 642, "42950": 7566, "42951": 42952, "42953": 42954,
    "42960": 42961, "42966": 42967, "42968": 42969, "42997": 42998,
    "43888": 5024, "43889": 5025, "43890": 5026, "43891": 5027,
    "43892": 5028, "43893": 5029, "43894": 5030, "43895": 5031,
    "43896": 5032, "43897": 5033, "43898": 5034, "43899": 5035,
    "43900": 5036, "43901": 5037, "43902": 5038, "43903": 5039,
    "43904": 5040, "43905": 5041, "43906": 5042, "43907": 5043,
    "43908": 5044, "43909": 5045, "43910": 5046, "43911": 5047,
    "43912": 5048, "43913": 5049, "43914": 5050, "43915": 5051,
    "43916": 5052, "43917": 5053, "43918": 5054, "43919": 5055,
    "43920": 5056, "43921": 5057, "43922": 5058, "43923": 5059,
    "43924": 5060, "43925": 5061, "43926": 5062, "43927": 5063,
    "43928": 5064, "43929": 5065, "43930": 5066, "43931": 5067,
    "43932": 5068, "43933": 5069, "43934": 5070, "43935": 5071,
    "43936": 5072, "43937": 5073, "43938": 5074, "43939": 5075,
    "43940": 5076, "43941": 5077, "43942": 5078, "43943": 5079,
    "43944": 5080, "43945": 5081, "43946": 5082, "43947": 5083,
    "43948": 5084, "43949": 5085, "43950": 5086, "43951": 5087,
    "43952": 5088, "43953": 5089, "43954": 5090, "43955": 5091,
    "43956": 5092, "43957": 5093, "43958": 5094, "43959": 5095,
    "43960": 5096, "43961": 5097, "43962": 5098, "43963": 5099,
    "43964": 5100, "43965": 5101, "43966": 5102, "43967": 5103,
    "64256": [102, 102], "64257": [102, 105], "64258": [102, 108], "64259": [102, 102, 105],
    "64260": [102, 102, 108], "64261": [115, 116], "64262": [115, 116], "64275": [1396, 1398],
    "64276": [1396, 1381], "64277": [1396, 1387], "64278": [1406, 1398], "64279": [1396, 1389],
    "65313": 65345, "65314": 65346, "65315": 65347, "65316": 65348,
    "65317": 65349, "65318": 65350, "65319": 65351, "65320": 65352,
    "65321": 65353, "65322": 65354, "65323": 65355, "65324": 65356,
    "65325": 65357, "65326": 65358, "65327": 65359, "65328": 65360,
    "65329": 65361, "65330": 65362, "65331": 65363, "65332": 65364,
    "65333": 65365, "65334": 65366, "65335": 65367, "65336": 65368,
    "65337": 65369, "65338": 65370, "66560": 66600, "66561": 66601,
    "66562": 66602, "66563": 66603, "66564": 66604, "66565": 66605,
    "66566": 66606, "66567": 66607, "66568": 66608, "66569": 66609,
    "66570": 66610, "66571": 66611, "66572": 66612, "66573": 66613,
    "66574": 66614, "66575": 66615, "66576": 66616, "66577": 66617,
    "66578": 66618, "66579": 66619, "66580": 66620, "66581": 66621,
    "66582": 66622, "66583": 66623, "66584": 66624, "66585": 66625,
    "66586": 66626, "66587": 66627, "66588": 66628, "66589": 66629,
    "66590": 66630, "66591": 66631, "66592": 66632, "66593": 66633,
    "66594": 66634, "66595": 66635, "66596": 66636, "66597": 66637,
    "66598": 66638, "66599": 66639, "66736": 66776, "66737": 66777,
    "66738": 66778, "66739": 66779, "66740": 66780, "66741": 66781,
    "66742": 66782, "66743": 66783, "66744": 66784, "66745": 66785,
    "66746": 66786, "66747": 66787, "66748": 66788, "66749": 66789,
    "66750": 66790, "66751": 66791, "66752": 66792, "66753": 66793,
    "66754": 66794, "66755": 66795, "66756": 66796, "66757": 66797,
    "66758": 66798, "66759": 66799, "66760": 66800, "66761": 66801,
    "66762": 66802, "66763": 66803, "66764": 66804, "66765": 66805,
    "66766": 66806, "66767": 66807, "66768": 66808, "66769": 66809,
    "66770": 66810, "66771": 66811, "66928": 66967, "66929": 66968,
    "66930": 66969, "66931": 66970, "66932": 66971, "66933": 66972,
    "66934": 66973, "66935": 66974, "66936": 66975, "66937": 66976,
    "66938": 66977, "66940": 66979, "66941": 66980, "66942": 66981,
    "66943": 66982, "66944": 66983, "66945": 66984, "66946": 66985,
    "66947": 66986, "66948": 66987, "66949": 66988, "66950": 66989,
    "66951": 66990, "66952": 66991, "66953": 66992, "66954": 66993,
    "66956": 66995, "66957": 66996, "66958": 66997, "66959": 66998,
    "66960": 66999, "66961": 67000, "66962": 67001, "66964": 67003,
    "66965": 67004, "68736": 68800, "68737": 68801, "68738": 68802,
    "68739": 68803, "68740": 68804, "68741": 68805, "68742": 68806,
    "68743": 68807, "68744": 68808, "68745": 68809, "68746": 68810,
    "68747": 68811, "68748": 68812, "68749": 68813, "68750": 68814,
    "68751": 68815, "68752": 68816, "68753": 68817, "68754": 68818,
    "68755": 68819, "68756": 68820, "68757": 68821, "68758": 68822,
    "68759": 68823, "68760": 68824, "68761": 68825, "68762": 68826,
    "68763": 68827, "68764": 68828, "68765": 68829, "68766": 68830,
    "68767": 68831, "68768": 68832, "68769": 68833, "68770": 68834,
    "68771": 68835, "68772": 68836, "68773": 68837, "68774": 68838,
    "68775": 68839, "68776": 68840, "68777": 68841, "68778": 68842,
    "68779": 68843, "68780": 68844, "68781": 68845, "68782": 68846,
    "68783": 68847, "68784": 68848, "68785": 68849, "68786": 68850,
    "71840": 71872, "71841": 71873, "71842": 71874, "71843": 71875,
    "71844": 71876, "71845": 71877, "71846": 71878, "71847": 71879,
    "71848": 71880, "71849": 71881, "71850": 71882, "71851": 71883,
    "71852": 71884, "71853": 71885, "71854": 71886, "71855": 71887,
    "71856": 71888, "71857": 71889, "71858": 71890, "71859": 71891,
    "71860": 71892, "71861": 71893, "71862": 71894, "71863": 71895,
    "71864": 71896, "71865": 71897, "71866": 71898, "71867": 71899,
    "71868": 71900, "71869": 71901, "71870": 71902, "71871": 71903,
    "93760": 93792, "93761": 93793, "93762": 93794, "93763": 93795,
    "93764": 93796, "93765": 93797, "93766": 93798, "93767": 93799,
    "93768": 93800, "93769": 93801, "93770": 93802, "93771": 93803,
    "93772": 93804, "93773": 93805, "93774": 93806, "93775": 93807,
    "93776": 93808, "93777": 93809, "93778": 93810, "93779": 93811,
    "93780": 93812, "93781": 93813, "93782": 93814, "93783": 93815,
    "93784": 93816, "93785": 93817, "93786": 93818, "93787": 93819,
    "93788": 93820, "93789": 93821, "93790": 93822, "93791": 93823,
    "125184": 125218, "125185": 125219, "125186": 125220, "125187": 125221,
    "125188": 125222, "125189": 125223, "125190": 125224, "125191": 125225,
    "125192": 125226, "125193": 125227, "125194": 125228, "125195": 125229,
    "125196": 125230, "125197": 125231, "125198": 125232, "125199": 125233,
    "125200": 125234, "125201": 125235, "125202": 125236, "125203": 125237,
    "125204": 125238, "125205": 125239, "125206": 125240, "125207": 125241,
    "125208": 125242, "125209": 125243, "125210": 125244, "125211": 125245,
    "125212": 125246, "125213": 125247, "125214": 125248, "125215": 125249,
    "125216": 125250, "125217": 125251
};
// ----------------------------------------------------------------------
function foldcase_string(string) {
    string = string.valueOf();
    return Array.from(string).map(str => {
        const ord = str.codePointAt(0);
        const output = fold_case_mapping[ord];
        if (output === undefined) {
            return str;
        }
        // full case folding can map one code point to several (e.g. ß => "ss",
        // İ => "i" + U+0307), stored as an array in fold_case_mapping
        if (Array.isArray(output)) {
            return output.map(cp => String.fromCodePoint(cp)).join('');
        }
        return String.fromCodePoint(output);
    }).join('');
}
// ----------------------------------------------------------------------
// :: Flatten nested arrays
// :: ref: https://stackoverflow.com/a/27282907/387194
// ----------------------------------------------------------------------
function flatten(array, mutable) {
    var toString = Object.prototype.toString;
    var arrayTypeStr = '[object Array]';

    var result = [];
    var nodes = (mutable && array) || array.slice();
    var node;

    if (!array.length) {
        return result;
    }

    node = nodes.pop();

    do {
        if (toString.call(node) === arrayTypeStr) {
            nodes.push.apply(nodes, node);
        } else {
            result.push(node);
        }
    } while (nodes.length && (node = nodes.pop()) !== undefined);

    result.reverse(); // we reverse result to restore the original order
    return result;
}
// ----------------------------------------------------------------------
// :: Fisher-Yates (aka Knuth) Shuffle
// :: ref: https://stackoverflow.com/a/2450976/387194
// ----------------------------------------------------------------------
function shuffle(array, random) {
  let currentIndex = array.length,  randomIndex;

  // While there remain elements to shuffle.
  while (currentIndex > 0) {

    // Pick a remaining element.
    randomIndex = Math.floor(random() * currentIndex);
    currentIndex--;

    // And swap it with the current element.
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex], array[currentIndex]];
  }

  return array;
}
// ----------------------------------------------------------------------
// :: Nil constructor with only once instance
// ----------------------------------------------------------------------
function Nil() {}
Nil.prototype.toString = function() {
    return '()';
};
Nil.prototype.valueOf = function() {
    return undefined;
};
Nil.prototype.serialize = function() {
    return 0;
};
Nil.prototype.to_object = function() {
    return {};
};
Nil.prototype.append = function(x) {
    return new Pair(x, nil);
};
Nil.prototype.to_array = function() {
    return [];
};
var nil = new Nil();
// ----------------------------------------------------------------------
// :: Pair constructor
// ----------------------------------------------------------------------
function Pair(car, cdr) {
    if (typeof this !== 'undefined' && this.constructor !== Pair ||
        typeof this === 'undefined') {
        return new Pair(car, cdr);
    }
    this.car = car;
    this.cdr = cdr;
}
// ----------------------------------------------------------------------
function to_array(name, deep) {
    return function recur(list) {
        typecheck(name, list, ['pair', 'nil']);
        if (is_nil(list)) {
            return [];
        }
        var result = [];
        var node = list;
        while (true) {
            if (is_pair(node)) {
                if (node.have_cycles('cdr')) {
                    break;
                }
                var car = node.car;
                if (deep && is_pair(car)) {
                    car = this.get(name).call(this, car);
                }
                result.push(car);
                node = node.cdr;
            } else if (is_nil(node)) {
                break;
            } else {
                throw new Error(`${name}: can't convert improper list`);
            }
        }
        return result;
    };
}
// ----------------------------------------------------------------------
Pair.prototype.flatten = function() {
    return Pair.from_array(flatten(this.to_array()));
};
// ----------------------------------------------------------------------
Pair.prototype.length = function() {
    var len = 0;
    var node = this;
    while (true) {
        if (!node || is_nil(node) || !is_pair(node) ||
            node.have_cycles('cdr')) {
            break;
        }
        len++;
        node = node.cdr;
    }
    return len;
};
// ----------------------------------------------------------------------
Pair.prototype.freeze = function() {
    let node = this;
    while (true) {
        read_only(node, 'car', node.car);
        if (is_pair(node.car) && !node.have_cycles('car')) {
            node.car.freeze();
        }
        read_only(node, 'cdr', node.cdr);
        if (node.have_cycles('cdr')) {
            break;
        }
        node = node.cdr;
        if (!is_pair(node)) {
            break;
        }
    }
};
// ----------------------------------------------------------------------
Pair.match = function(obj, item) {
    if (obj instanceof LSymbol) {
        return LSymbol.is(obj, item);
    } else if (is_pair(obj)) {
        return Pair.match(obj.car, item) || Pair.match(obj.cdr, item);
    } else if (Array.isArray(obj)) {
        return obj.some(x => {
            return Pair.match(x, item);
        });
    } else if (is_plain_object(obj)) {
        return Object.values(obj).some(x => {
            return Pair.match(x, item);
        });
    }
    return false;
};
// ----------------------------------------------------------------------
Pair.prototype.find = function(item) {
    return Pair.match(this, item);
};

// ----------------------------------------------------------------------
Pair.prototype.clone = function(deep = true) {
    var visited = new Map();
    function clone(node) {
        if (is_pair(node)) {
            if (visited.has(node)) {
                return visited.get(node);
            }
            var pair = new Pair();
            visited.set(node, pair);
            if (deep) {
                pair.car = clone(node.car);
            } else {
                pair.car = node.car;
            }
            pair.cdr = clone(node.cdr);
            pair[__cycles__] = node[__cycles__];
            return pair;
        }
        return node;
    }
    return clone(this);
};

// ----------------------------------------------------------------------
Pair.prototype.last_pair = function() {
    let node = this;
    while (true) {
        if (!is_pair(node.cdr)) {
            return node;
        }
        if (node.have_cycles('cdr')) {
            break;
        }
        node = node.cdr;
    }
};

// ----------------------------------------------------------------------
Pair.prototype.to_array = function(deep = true) {
    var result = [];
    if (is_pair(this.car)) {
        if (deep) {
            result.push(this.car.to_array());
        } else {
            result.push(this.car);
        }
    } else {
        result.push(this.car.valueOf());
    }
    if (is_pair(this.cdr)) {
        result = result.concat(this.cdr.to_array(deep));
    }
    return result;
};

// ----------------------------------------------------------------------
// :: TODO: change to Pair.from_array
// ----------------------------------------------------------------------
Pair.from_array = function(array, deep = true, quote = false) {
    if (is_pair(array)) {
        return array;
    }
    if (deep === false) {
        var list = nil;
        for (let i = array.length; i--;) {
            list = new Pair(array[i], list);
        }
        return list;
    }
    if (array.length && !(array instanceof Array)) {
        array = [...array];
    }
    var result = nil;
    var i = array.length;
    while (i--) {
        let car = array[i];
        if (car instanceof Array) {
            car = Pair.from_array(car, deep, quote);
        } else if (typeof car === 'string') {
            car = LString(car);
        } else if (typeof car === 'number' && !Number.isNaN(car)) {
            car = LNumber(car);
        }
        result = new Pair(car, result);
    }
    return result;
};

// ----------------------------------------------------------------------
// By default to_object was created to create JavaScript objects,
// so it uses valueOf to get native values.
// Literal parameter was a hack to allow creating LComplex from LIPS code
// ----------------------------------------------------------------------
Pair.prototype.to_object = function(literal = false) {
    var node = this;
    var result = {};
    while (true) {
        if (is_pair(node) && is_pair(node.car)) {
            var pair = node.car;
            var name = pair.car;
            if (name instanceof LSymbol) {
                name = name.__name__;
            }
            if (name instanceof LString) {
                name = name.valueOf();
            }
            var cdr = pair.cdr;
            if (is_pair(cdr)) {
                cdr = cdr.to_object(literal);
            }
            if (is_native(cdr)) {
                if (!literal) {
                    cdr = cdr.valueOf();
                }
            }
            result[name] = cdr;
            node = node.cdr;
        } else {
            break;
        }
    }
    return result;
};

// ----------------------------------------------------------------------
Pair.fromPairs = function(array) {
    return array.reduce((list, pair) => {
        return new Pair(
            new Pair(
                new LSymbol(pair[0]),
                pair[1]
            ),
            list
        );
    }, nil);
};

// ----------------------------------------------------------------------
Pair.fromObject = function(obj) {
    var array = Object.keys(obj).map((key) => [key, obj[key]]);
    return Pair.fromPairs(array);
};

// ----------------------------------------------------------------------
Pair.prototype.reduce = function(fn) {
    let node = this;
    let result = nil;
    while (true) {
        if (!is_nil(node)) {
            result = fn(result, node.car);
            node = node.cdr;
        } else {
            break;
        }
    }
    return result;
};

// ----------------------------------------------------------------------
Pair.prototype.reverse = function() {
    if (this.have_cycles()) {
        throw new Error("You can't reverse list that have cycles");
    }
    let node = this;
    let prev = nil;
    while (!is_nil(node)) {
        const next = node.cdr;
        node.cdr = prev;
        prev = node;
        node = next;
    }
    pair_mutated();
    return prev;
};

// ----------------------------------------------------------------------
// :: Structural comparison of two lists, used by R7RS `equal?`.
// ::
// :: Cyclic structures are compared coinductively: a pair of nodes that is
// :: already under comparison is ASSUMED equal. Walking on can only prove them
// :: different, and if it never does they are equal - so `equal?` terminates on
// :: a cycle, a cycle compares equal to itself, and two structurally identical
// :: cycles compare equal.
// ::
// :: The walk is an explicit stack rather than recursion: a list is unbounded
// :: and its spine would otherwise be one JS frame per element.
// ----------------------------------------------------------------------
Pair.prototype.equal = function(arg) {
    // everything that is not a pair (strings, vectors, records, numbers, ...)
    // is compared by `equal?` from the standard library. It is only there once
    // the library is loaded, so until then fall back to the atom comparison.
    const scheme_equal = global_env && global_env.get('equal?', { throwError: false });
    const same = is_function(scheme_equal) ? scheme_equal : equal;
    // left node -> right nodes it is already assumed equal to
    const assumed = new Map();
    const stack = [[this, arg]];
    while (stack.length) {
        const [left, right] = stack.pop();
        if (left === right) {
            // same object - includes nil, and a cycle compared with itself
            continue;
        }
        if (is_pair(left) && is_pair(right)) {
            let seen = assumed.get(left);
            if (!seen) {
                seen = new Set();
                assumed.set(left, seen);
            } else if (seen.has(right)) {
                // this exact node pair is already being compared: a cycle that
                // has closed without finding a difference
                continue;
            }
            seen.add(right);
            // cdr first, so the car (pushed last) is compared first and a
            // difference near the head is found without walking the whole list
            stack.push([left.cdr, right.cdr], [left.car, right.car]);
        } else if (is_pair(left) || is_pair(right)) {
            return false;
        } else if (same(left, right) === false) {
            return false;
        }
    }
    return true;
};

// ----------------------------------------------------------------------
Pair.prototype.map = function(fn) {
    if (typeof this.car !== 'undefined') {
        return new Pair(fn(this.car), is_nil(this.cdr) ? nil : this.cdr.map(fn));
    } else {
        return nil;
    }
};

const repr = new Map();

// ----------------------------------------------------------------------
var props = Object.getOwnPropertyNames(Array.prototype);
var array_methods = [];
props.forEach(x => {
    array_methods.push(Array[x], Array.prototype[x]);
});
// ----------------------------------------------------------------------
function user_repr(obj) {
    const constructor = obj.constructor || Object;
    const plain_object = is_plain_object(obj);
    var iterator = is_function(obj[Symbol.asyncIterator]) ||
        is_function(obj[Symbol.iterator]);
    let fn;
    if (repr.has(constructor)) {
        fn = repr.get(constructor);
    } else {
        repr.forEach(function(value, key) {
            key = unbind(key);
            // if key is Object it should only work for plain_object
            // because otherwise it will match every object
            // we don't use instanceof so it don't work for subclasses
            if (constructor === key &&
                (key === Object && plain_object && !iterator || key !== Object)) {
                fn = value;
            }
        });
    }
    return fn;
}
// ----------------------------------------------------------------------
var str_mapping = new Map();
[
    [true, '#t'],
    [false, '#f'],
    [null, '#null'],
    [undefined, '#void']
].forEach(([key, value]) => {
    str_mapping.set(key, value);
});
// ----------------------------------------------------------------------
// :: Debug function that can be used with JSON.stringify
// :: that will show symbols
// ----------------------------------------------------------------------
/* c8 ignore start */
function symbolize(obj) {
    if (obj && typeof obj === 'object') {
        var result = {};
        const symbols = Object.getOwnPropertySymbols(obj);
        symbols.forEach((key) => {
            const name = key.toString()
                .replace(/Symbol\(([^)]+)\)/, '$1');
            result[name] = to_string(obj[key]);
        });
        const props = Object.getOwnPropertyNames(obj);
        props.forEach(key => {
            const o = obj[key];
            if (o && typeof o === 'object' && o.constructor === Object) {
                result[key] = symbolize(o);
            } else {
                result[key] = to_string(o);
            }
        });
        return result;
    }
    return obj;
}
/* c8 ignore stop */
// ----------------------------------------------------------------------
function basename(path) {
    return path.split(/[\\/]/).pop();
}
// ----------------------------------------------------------------------
function get_props(obj) {
    return Object.keys(obj).concat(Object.getOwnPropertySymbols(obj));
}
// ----------------------------------------------------------------------
function has_own_function(obj, name) {
    return obj.hasOwnProperty(name) && is_function(obj.toString);
}
// ----------------------------------------------------------------------
function function_to_string(fn) {
    if (is_native_function(fn)) {
        return '#<procedure(native)>';
    }
    const constructor = fn.prototype && fn.prototype.constructor;
    if (is_function(constructor) && is_lambda(constructor)) {
        if (fn[__class__] && constructor.hasOwnProperty('__name__')) {
            let name = constructor.__name__;
            if (LString.isString(name)) {
                name = name.toString();
                return `#<class:${name}>`;
            }
            return '#<class>';
        }
    }
    if (fn.hasOwnProperty('__name__')) {
        let name = fn.__name__;
        if (typeof name === 'symbol') {
            name = symbol_to_string(name);
        }
        if (typeof name === 'string') {
            return `#<procedure:${name}>`;
        }
    }
    if (has_own_function(fn, 'toString')) {
        return fn.toString();
    } else if (fn.name && !is_lambda(fn)) {
        return `#<procedure:${fn.name.trim()}>`;
    } else {
        return '#<procedure>';
    }
}
// ----------------------------------------------------------------------
// Instances extracted to make cyclomatic complexity of toString smaller
// ----------------------------------------------------------------------
const instances = new Map();
// ----------------------------------------------------------------------
[
    [Error, function(e) {
        return e.message;
    }],
    [Pair, function(pair, { quote, skip_cycles, pair_args }) {
        // make sure that repr directly after update set the cycle ref
        if (!skip_cycles) {
            pair.mark_cycles();
        }
        return pair.toString(quote, ...pair_args);
    }],
    [LCharacter, function(chr, { quote }) {
        if (quote) {
            return chr.toString();
        }
        return chr.valueOf();
    }],
    [LString, function(str, { quote }) {
        str = str.toString();
        if (quote) {
            return JSON.stringify(str).replace(/\\n/g, '\n');
        }
        return str;
    }],
    [RegExp, function(re) {
        return '#' + re.toString();
    }]
].forEach(([cls, fn]) => {
    instances.set(cls, fn);
});
// ----------------------------------------------------------------------
const native_types = [
    LSymbol,
    Macro,
    InputPort,
    OutputPort,
    Environment,
    QuotedPromise
];
// ----------------------------------------------------------------------
function to_string(obj, quote, skip_cycles, ...pair_args) {
    if (typeof jQuery !== 'undefined' &&
        obj instanceof jQuery.fn.init) {
        return '#<jQuery(' + obj.length + ')>';
    }
    if (str_mapping.has(obj)) {
        return str_mapping.get(obj);
    }
    if (is_prototype(obj)) {
        return '#<prototype>';
    }
    if (obj) {
        var cls = obj.constructor;
        if (instances.has(cls)) {
            return instances.get(cls)(obj, { quote, skip_cycles, pair_args });
        }
    }
    // standard objects that have toString
    for (let type of native_types) {
        if (obj instanceof type) {
            return obj.toString(quote);
        }
    }
    if (obj instanceof LNumber) {
        return obj.toString();
    }
    // constants
    if ([nil, eof].includes(obj)) {
        return obj.toString();
    }
    if (obj === root) {
        return '#<js:global>';
    }
    if (obj === null) {
        return 'null';
    }
    if (is_function(obj)) {
        if (is_function(obj.toString) && obj.hasOwnProperty('toString')) {
            // promises
            return obj.toString().valueOf();
        }
        return function_to_string(obj);
    }
    if (typeof obj === 'object') {
        var constructor = obj.constructor;
        if (!constructor) {
            // This is case of fs.constants in Node.js that is null constructor object.
            // This object can be handled like normal objects that have properties
            constructor = Object;
        }
        var name;
        if (typeof constructor.__class__ === 'string') {
            name = constructor.__class__;
        } else {
            var fn = user_repr(obj);
            if (fn) {
                if (is_function(fn)) {
                    return fn(obj, quote);
                } else {
                    throw new Error('toString: Invalid repr value');
                }
            }
            name = constructor.name;
        }
        // user defined representation
        if (is_function(obj.toString) && obj.hasOwnProperty('toString')) {
            return obj.toString().valueOf();
        }
        if (type(obj) === 'instance') {
            if (is_lambda(constructor) && constructor.__name__) {
                name = constructor.__name__.valueOf();
                if (typeof name === 'symbol') {
                    name = name.toString().replace(/^Symbol\((?:#:)?([^\)]+)\)$/, '$1');
                }
            } else if (!is_native_function(constructor)) {
                name = 'instance';
            }
        }
        if (is_iterator(obj, Symbol.iterator)) {
            if (name) {
                return `#<iterator(${name})>`;
            }
            return '#<iterator>';
        }
        if (is_iterator(obj, Symbol.asyncIterator)) {
            if (name) {
                return `#<asyncIterator(${name})>`;
            }
            return '#<asyncIterator>';
        }
        if (name !== '') {
            return '#<' + name + '>';
        }
        return '#<Object>';
    }
    if (typeof obj !== 'string') {
        return obj.toString();
    }
    return obj;
}

// ----------------------------------------------------------------------------
Pair.prototype.mark_cycles = function() {
    mark_cycles(this);
    return this;
};

// ----------------------------------------------------------------------------
Pair.prototype.have_cycles = function(name = null) {
    if (!name) {
        return this.have_cycles('car') || this.have_cycles('cdr');
    }
    return !!(this[__cycles__] && this[__cycles__][name]);
};

// ----------------------------------------------------------------------------
// The cycle labels read by have_cycles() are written by mark_cycles, which runs
// on printing and on an environment lookup - structure that went through
// neither has none, so the labels cannot answer this. has_cycle walks the
// structure itself and follows the cdr spine iteratively, so a long list and a
// cyclic one both terminate.
Pair.prototype.is_cycle = function() {
    if (!has_cycle(this)) {
        return false;
    }
    mark_cycles(this);
    return true;
};

// ----------------------------------------------------------------------------
// Counts destructive pair operations. An acyclic structure only becomes cyclic
// through one of them (a datum label makes one cyclic from the start, so the
// first check already sees it), which lets a repeated cycle check on unchanged
// structure be skipped - see the lambda macro, where the check would otherwise
// walk the whole body on every single call.
//
// The count is module-wide rather than per interpreter: Pair::set and
// Pair::append are reached as plain methods, with the pair as `this` and no
// environment to address, so an instance-scoped count could not see them at
// all. Sharing the count across instances only ever means one instance repeats
// a check another made - never a missed cycle.
//
// It does not see a raw `pair.cdr = x` from JavaScript, which has no hook. Code
// mutated that way is checked again as soon as any counted operation runs.
// ----------------------------------------------------------------------------
let pair_mutations = 0;

function pair_mutated() {
    pair_mutations++;
}

// ----------------------------------------------------------------------------
// Fast O(n) acyclicity check used to short-circuit mark_cycles. mark_cycles is
// called on essentially every pair value that flows through the interpreter
// (Environment.get, macro output, printing, ...) and its label-assigning DFS
// copies the ancestor path on every step (parents.slice()) - O(n^2) - and
// allocates a Thunk per node. The overwhelming majority of structures are
// acyclic, so we first run a cheap 3-colour DFS (gray = on the current path,
// black = fully processed); if it finds no back-edge we are done and skip the
// expensive labelling pass entirely. The cdr spine (the deep direction for
// lists) is walked iteratively so long lists don't overflow the stack - cars
// are recursed exactly like the original algorithm. It also clears any stale
// __ref__/__cycles__ marks so a structure whose cycle was later broken by
// mutation prints correctly.
function has_cycle(root) {
    const gray = new Set();
    const black = new Set();
    function visit(node) {
        const spine = [];
        let cycle = false;
        while (is_pair(node)) {
            if (gray.has(node)) { cycle = true; break; }
            if (black.has(node)) { break; }
            gray.add(node);
            spine.push(node);
            if (node[__ref__] !== undefined) { delete node[__ref__]; }
            if (node[__cycles__] !== undefined) { delete node[__cycles__]; }
            if (is_pair(node.car) && visit(node.car)) { cycle = true; break; }
            node = node.cdr;
        }
        // the spine is fully explored (or we bailed on a cycle): retire its
        // pairs from the current path so sibling branches see them as shared
        // (black), not as ancestors (gray)
        for (let i = 0; i < spine.length; i++) {
            gray.delete(spine[i]);
            black.add(spine[i]);
        }
        return cycle;
    }
    return visit(root);
}
// ----------------------------------------------------------------------------
// ----------------------------------------------------------------------
// :: A form is a QUOTATION when what follows the keyword is literal data
// :: rather than code. `literal()` is used so a hygiene-renamed `#:quote`
// :: from a macro expansion is recognised too.
// ----------------------------------------------------------------------
function is_quotation(node) {
    return node.car instanceof LSymbol &&
        ['quote', 'quasiquote'].includes(node.car.literal());
}
// ----------------------------------------------------------------------
// :: Detect a cycle in CODE. Same path-based DFS as has_cycle (iterative
// :: along the spine, so a long list does not grow the JS stack), with two
// :: differences: it leaves the print marks (__ref__/__cycles__) alone, and
// :: it does not descend into a quotation. The parser only produces data -
// :: the evaluator decides what of it is code - and a cyclic DATUM is legal
// :: R7RS (`'#0=(1 2 . #0#)`), so only what will actually be evaluated is
// :: checked. `quasiquote` is skipped for the same reason, which means a
// :: cycle reachable only through an `unquote` is not detected.
// ----------------------------------------------------------------------
function code_has_cycle(root, env, force = false, info = null) {
    const gray = new Set();
    const black = new Set();
    // How NODE's operands are to be read. GUESS means they are taken for data
    // on a classification that can change - the operator does not resolve yet,
    // so binding that name would turn them into code.
    const CODE = 0, DATA = 1, GUESS = 2;
    // Whether NODE's operands are data rather than code. They are when the
    // operator is a user macro - the macro consumes them, and only its
    // EXPANSION is code, which is checked separately when it comes back.
    // An operator that does not resolve is treated the same way: it may be a
    // macro defined by an earlier form in the same body, and rejecting valid
    // code is worse than missing a cycle somewhere exotic (the spine of the
    // form is walked either way, so the common shapes are still caught).
    // Internal macros (if/begin/set!/define/let) evaluate their operands
    // directly, so those operands are still code.
    function classify_operands(node) {
        if (!env || !(node.car instanceof LSymbol)) {
            return CODE;
        }
        // a gensym's name is a JS Symbol, which has no property path
        const name = node.car.valueOf();
        const dotted = node.car[LSymbol.object] !== undefined ||
            (typeof name === 'string' && name.includes('.'));
        // The operator is classified from its binding alone. Environment::get
        // would walk a dot-notation name as a property path and run the
        // getters on the way - and the __doc__ getter reads the code back, so
        // the check would re-enter itself until the stack was gone. A property
        // access is never a macro, so its operands are code either way.
        const ref = env.ref(name);
        if (!ref) {
            return dotted ? CODE : GUESS;
        }
        try {
            const value = ref.get(name, { throwError: false });
            if (typeof value === 'undefined') {
                return GUESS;
            }
            return is_macro(value) && !is_internal_macro(value) ? DATA : CODE;
        } catch (e) {
            // the internal-macro table is still in its temporal dead zone
            // while this module is itself being evaluated
            return GUESS;
        }
    }
    function visit(node) {
        const spine = [];
        let cycle = false;
        // Only the HEAD of a spine is an operator position: in `(f a b)` the
        // second pair's car is `a`, an operand. So the operator is classified
        // once, not once per pair - otherwise an operand that happens to name a
        // macro would wrongly mark the rest of the spine as data, and every
        // pair would cost an environment lookup.
        let head = true;
        // set when the operator is a macro: its operands are skipped, but the
        // spine of the CALL is still code and has to be walked - `(m . <cyclic>)`
        // asks the macro to match infinitely many arguments
        let operands = CODE;
        while (is_pair(node)) {
            if (gray.has(node)) { cycle = true; break; }
            if (black.has(node)) { break; }
            gray.add(node);
            spine.push(node);
            if (head) {
                if (!force && is_quotation(node)) {
                    break;
                }
                operands = classify_operands(node);
                head = false;
            }
            if (is_pair(node.car)) {
                if (operands === CODE) {
                    if (visit(node.car)) {
                        cycle = true;
                        break;
                    }
                } else if (operands === GUESS && info) {
                    // a sub-form was left unwalked on a classification that can
                    // change, so this verdict must not outlive the environment
                    info.provisional = true;
                }
            }
            node = node.cdr;
        }
        // retire the spine from the current path so sibling branches see its
        // pairs as shared (black) rather than as ancestors (gray)
        for (let i = 0; i < spine.length; i++) {
            gray.delete(spine[i]);
            black.add(spine[i]);
        }
        return cycle;
    }
    return visit(root);
}
// ----------------------------------------------------------------------
// :: Reject code that cannot be evaluated because it is cyclic - otherwise
// :: the evaluator walks the cycle forever. Called where code ENTERS the
// :: evaluator (a whole form) and where a macro or syntax extension hands
// :: back an expansion, never per evaluation step.
// ----------------------------------------------------------------------
function check_code_cycles(code, env, force = false, info = null) {
    if (is_pair(code) && code_has_cycle(code, env, force, info)) {
        const e = new Error('Syntax Error: cyclic structure in code, only quoted ' +
                            'data can contain cycles');
        // the offending form is the only frame available: the error is raised
        // before evaluation starts, so there is no continuation chain to walk.
        // to_string labels the cycle, so printing it terminates.
        augment_exception(e, code);
        e.__stack__ = [to_string(code, true)];
        throw e;
    }
    return code;
}
function mark_cycles(pair) {
    // acyclic fast path: nothing to label (has_cycle already cleared any stale
    // marks). Only real cycles need the O(n^2) labelling DFS below.
    if (!has_cycle(pair)) {
        return;
    }
    var seen_pairs = [];
    var cycles = [];
    var refs = [];
    function visit(pair) {
        if (!seen_pairs.includes(pair)) {
            seen_pairs.push(pair);
        }
    }
    function set(node, type, child, parents) {
        if (is_pair(child)) {
            if (parents.includes(child)) {
                if (!refs.includes(child)) {
                    refs.push(child);
                }
                if (!node[__cycles__]) {
                    node[__cycles__] = {};
                }
                node[__cycles__][type] = child;
                if (!cycles.includes(node)) {
                    cycles.push(node);
                }
                return true;
            }
        }
    }
    const detect = trampoline(function detect_thunk(pair, parents) {
        if (is_pair(pair)) {
            delete pair[__ref__];
            delete pair[__cycles__];
            visit(pair);
            parents.push(pair);
            var car = set(pair, 'car', pair.car, parents);
            var cdr = set(pair, 'cdr', pair.cdr, parents);
            if (!car) {
                detect(pair.car, parents.slice());
            }
            if (!cdr) {
                return new Thunk(() => {
                    return detect_thunk(pair.cdr, parents.slice());
                });
            }
        }
    });
    function mark_node(node, type) {
        if (is_pair(node[__cycles__][type])) {
            const count = ref_nodes.indexOf(node[__cycles__][type]);
            node[__cycles__][type] = `#${count}#`;
        }
    }
    detect(pair, []);
    var ref_nodes = seen_pairs.filter(node => refs.includes(node));
    ref_nodes.forEach((node, i) => {
        node[__ref__] = `#${i}=`;
    });
    cycles.forEach(node => {
        mark_node(node, 'car');
        mark_node(node, 'cdr');
    });
}

// ----------------------------------------------------------------------
// Trampoline based recursive pair to string that don't overflow the stack
// ----------------------------------------------------------------------
/* c8 ignore start */
const pair_to_string = (function() {
    const prefix = (pair, nested) => {
        var result = [];
        if (pair[__ref__]) {
            result.push(pair[__ref__] + '(');
        } else if (!nested) {
            result.push('(');
        }
        return result;
    };
    const postfix = (pair, nested) => {
        if (!nested || pair[__ref__]) {
            return [')'];
        }
        return [];
    };
    return trampoline(function pairToString(pair, quote, extra = {}) {
        const {
            nested = false,
            result = [],
            cont = () => {
                result.push(...postfix(pair, nested));
            }
        } = extra;
        result.push(...prefix(pair, nested));
        let car;
        if (pair[__cycles__] && pair[__cycles__].car) {
            car = pair[__cycles__].car;
        } else {
            car = to_string(pair.car, quote, true, { result, cont });
        }
        if (car !== undefined) {
            result.push(car);
        }
        return new Thunk(() => {
            if (is_pair(pair.cdr)) {
                if (pair[__cycles__] && pair[__cycles__].cdr) {
                    result.push(' . ');
                    result.push(pair[__cycles__].cdr);
                } else {
                    if (pair.cdr[__ref__]) {
                        result.push(' . ');
                    } else {
                        result.push(' ');
                    }
                    return pairToString(pair.cdr, quote, {
                        nested: true,
                        result,
                        cont
                    });
                }
            } else if (!is_nil(pair.cdr)) {
                result.push(' . ');
                result.push(to_string(pair.cdr, quote));
            }
        }, cont);
    });
})();
/* c8 ignore stop */

// ----------------------------------------------------------------------
// Printer for write-simple / write-shared. Unlike toString (used by write) it
// does NOT rely on the __ref__/__cycles__ marks set by mark_cycles. When
// `labels` is null no datum labels are emitted at all (write-simple - which, by
// R7RS, does not terminate on cyclic structure). When `labels` is a
// Map(pair -> number) every shared pair is printed with a `#n=` label on its
// first occurrence and `#n#` on every later one (write-shared).
// ----------------------------------------------------------------------
function print_pair(pair, quote, labels, ...extra_params) {
    const seen = labels ? new Set() : null;
    function value(x) {
        return is_pair(x) ? list(x) : to_string(x, quote, true, ...extra_params);
    }
    function list(head) {
        if (labels && labels.has(head)) {
            if (seen.has(head)) {
                return '#' + labels.get(head) + '#';
            }
            seen.add(head);
            return '#' + labels.get(head) + '=' + body(head);
        }
        return body(head);
    }
    function body(head) {
        // the cdr spine is walked iteratively so long lists don't overflow the
        // stack; only the car direction recurses.
        var out = '(';
        var node = head;
        var first = true;
        while (true) {
            out += (first ? '' : ' ') + value(node.car);
            first = false;
            const cdr = node.cdr;
            if (is_nil(cdr)) {
                break;
            }
            if (!is_pair(cdr)) {
                out += ' . ' + value(cdr);
                break;
            }
            if (labels && labels.has(cdr)) {
                // a shared/cyclic tail is emitted in dotted form so its label is
                // visible, e.g. (a . #1=(b c)) or (a . #0#) for a cycle
                out += ' . ' + list(cdr);
                break;
            }
            node = cdr;
        }
        return out + ')';
    }
    return list(pair);
}
// ----------------------------------------------------------------------
// Find every pair that occurs more than once (shared structure, cycles
// included) and number the labels in the order the printer first reaches them
// (a node before its car, car before cdr).
// ----------------------------------------------------------------------
function shared_labels(root) {
    const seen = new Set();
    const shared = new Set();
    (function detect(node) {
        while (is_pair(node)) {
            if (seen.has(node)) {
                shared.add(node);
                return;
            }
            seen.add(node);
            detect(node.car);
            node = node.cdr;
        }
    })(root);
    if (shared.size === 0) {
        return null;
    }
    const labels = new Map();
    const visited = new Set();
    var counter = 0;
    (function assign(node) {
        while (is_pair(node)) {
            if (shared.has(node) && !labels.has(node)) {
                labels.set(node, counter++);
            }
            if (visited.has(node)) {
                return;
            }
            visited.add(node);
            assign(node.car);
            node = node.cdr;
        }
    })(root);
    return labels;
}
// ----------------------------------------------------------------------
// write-simple: no datum labels, shared structure is expanded (and a cyclic
// structure makes this loop forever, as allowed by R7RS).
// ----------------------------------------------------------------------
Pair.prototype.simple = function(quote, ...extra_params) {
    return print_pair(this, quote, null, ...extra_params);
};
// ----------------------------------------------------------------------
// write-shared: label every shared pair with datum labels (#n=/#n#).
// ----------------------------------------------------------------------
Pair.prototype.shared = function(quote, ...extra_params) {
    return print_pair(this, quote, shared_labels(this), ...extra_params);
};
// ----------------------------------------------------------------------
Pair.prototype.toString = function(quote, { nested = false, shared = false, simple = false } = {}) {
    if (shared) {
        return this.shared(quote, { shared, simple });
    }
    if (simple) {
        return this.simple(quote, { shared, simple });
    }
    var arr = [];
    if (this[__ref__]) {
        arr.push(this[__ref__] + '(');
    } else if (!nested) {
        arr.push('(');
    }
    var value;
    if (this[__cycles__] && this[__cycles__].car) {
        value = this[__cycles__].car;
    } else {
        value = to_string(this.car, quote, true);
    }
    if (value !== undefined) {
        arr.push(value);
    }
    if (is_pair(this.cdr)) {
        if (this[__cycles__] && this[__cycles__].cdr) {
            arr.push(' . ');
            arr.push(this[__cycles__].cdr);
        } else {
            if (this.cdr[__ref__]) {
                arr.push(' . ');
            } else {
                arr.push(' ');
            }
            const cdr = this.cdr.toString(quote, { nested: true });
            arr.push(cdr);
        }
    } else if (!is_nil(this.cdr)) {
        arr = arr.concat([' . ', to_string(this.cdr, quote, true)]);
    }
    if (!nested || this[__ref__]) {
        arr.push(')');
    }
    return arr.join('');
};

// ----------------------------------------------------------------------
Pair.prototype.set = function(prop, value) {
    this[prop] = value;
    pair_mutated();
    if (is_pair(value)) {
        this.mark_cycles();
    }
};

// ----------------------------------------------------------------------
Pair.prototype.append = function(arg) {
    if (arg instanceof Array) {
        return this.append(Pair.from_array(arg));
    }
    pair_mutated();
    var p = this;
    // A freshly-created placeholder pair `new Pair()` has BOTH car and cdr
    // undefined;
    if (p.car === undefined && p.cdr === undefined) {
        if (is_pair(arg)) {
            this.car = arg.car;
            this.cdr = arg.cdr;
        } else {
            this.car = arg;
        }
    } else if (!is_nil(arg)) {
        while (true) {
            if (is_pair(p) && !is_nil(p.cdr)) {
                p = p.cdr;
            } else {
                break;
            }
        }
        p.cdr = arg;
    }
    return this;
};
// ----------------------------------------------------------------------
Pair.prototype.serialize = function() {
    return [
        this.car,
        this.cdr
    ];
};
// ----------------------------------------------------------------------
// :: List iterator (for do-iterator macro)
// ----------------------------------------------------------------------
Pair.prototype[Symbol.iterator] = function() {
    var node = this;
    return {
        next: function() {
            var cur = node;
            node = cur.cdr;
            if (is_nil(cur)) {
                return { value: undefined, done: true };
            } else {
                return { value: cur.car, done: false };
            }
        }
    };
};
// ----------------------------------------------------------------------
// :: abs that work on BigInt
// ----------------------------------------------------------------------
function abs(x) {
    return x < 0 ? -x : x;
}
// ----------------------------------------------------------------------
function seq_compare(fn, args) {
    var [a, ...rest] = args;
    while (rest.length > 0) {
        var [b] = rest;
        const result = fn(a, b);
        if (Number.isNaN(result) || !result) {
            return false;
        }
        [a, ...rest] = rest;
    }
    return true;
}

// ----------------------------------------------------------------------
function equal(x, y) {
    if (is_function(x)) {
        return is_function(y) && unbind(x) === unbind(y);
    } else if (x instanceof LNumber) {
        if (!(y instanceof LNumber)) {
            return false;
        }
        let type;
        if (x.__type__ === y.__type__) {
            if (x.__type__ === 'complex') {
                type = x.__im__.__type__ === y.__im__.__type__ &&
                    x.__re__.__type__ === y.__re__.__type__;
            } else {
                type = true;
            }
            if (type && x.cmp(y) === 0) {
                if (x.valueOf() === 0) {
                    return Object.is(x.valueOf(), y.valueOf());
                }
                return true;
            }
        }
        return false;
    } else if (typeof x === 'number') {
        if (typeof y !== 'number') {
            return false;
        }
        if (Number.isNaN(x)) {
            return Number.isNaN(y);
        }
        if (x === Number.NEGATIVE_INFINITY) {
            return y === Number.NEGATIVE_INFINITY;
        }
        if (x === Number.POSITIVE_INFINITY) {
            return y === Number.POSITIVE_INFINITY;
        }
        return equal(LNumber(x), LNumber(y));
    } else if (x instanceof LCharacter) {
        if (!(y instanceof LCharacter)) {
            return false;
        }
        return x.__char__ === y.__char__;
    } else {
        return x === y;
    }
}
// ----------------------------------------------------------------------
function same_atom(a, b) {
    if (type(a) !== type(b)) {
        return false;
    }
    if (!is_atom(a)) {
        return false;
    }
    if (a instanceof RegExp) {
        return a.source === b.source;
    }
    if (a instanceof LString) {
        return a.valueOf() === b.valueOf();
    }
    return equal(a, b);
}
// ----------------------------------------------------------------------
function is_atom(obj) {
    return obj instanceof LSymbol ||
        LString.isString(obj) ||
        is_nil(obj) ||
        obj === null ||
        obj instanceof LCharacter ||
        obj instanceof LNumber ||
        obj === true ||
        obj === false;
}
// ----------------------------------------------------------------------
var truncate = (function() {
    if (Math.trunc) {
        return Math.trunc;
    } else {
        return function(x) {
            if (x === 0) {
                return 0;
            } else if (x < 0) {
                return Math.ceil(x);
            } else {
                return Math.floor(x);
            }
        };
    }
})();
// ----------------------------------------------------------------------
// :: function that run through a generator that use yield as a replacement
// :: for await, if there is any async call it will return a promise
// :: but the promise is optional same as with unpromise
// ----------------------------------------------------------------------
function uniterate(object, error = (e) => { throw e; }) {
    if (!(object && is_function(object[Symbol.iterator]))) {
        return object;
    }
    const iterator = object[Symbol.iterator]();
    // drive the generator; `action` either resumes it with a value
    // (iterator.next) or injects an exception at the current yield
    // (iterator.throw) - the latter lets a rejected promise propagate through
    // try/catch inside the generator instead of escaping asynchronously.
    return (function drive(action) {
        try {
            let object = action();
            while (!object.done) {
                const value = object.value;
                if (is_promise(value)) {
                    return unpromise(
                        value,
                        (v) => drive(() => iterator.next(v)),
                        (e) => drive(() => iterator.throw(e))
                    );
                }
                object = iterator.next(value);
            }
            return object.value;
        } catch(e) {
            error(e);
        }
    })(() => iterator.next());
}
// ----------------------------------------------------------------------
// :: Macro constructor
// ----------------------------------------------------------------------
function Macro(name, fn, doc, dump) {
    if (typeof this !== 'undefined' && this.constructor !== Macro ||
        typeof this === 'undefined') {
        return new Macro(name, fn);
    }
    typecheck('Macro', name, 'string', 1);
    typecheck('Macro', fn, 'function', 2);
    if (doc) {
        if (dump) {
            read_only(this, '__doc__', doc);
        } else {
            read_only(this, '__doc__', trim_lines(doc));
        }
    }
    read_only(this, '__name__', name);
    read_only(this, '__fn__', fn);
}
// ----------------------------------------------------------------------
Macro.defmacro = function(name, fn, doc, dump) {
    var macro = new Macro(name, fn, doc, dump);
    macro.__defmacro__ = true;
    return macro;
};
// ----------------------------------------------------------------------
// in-loop primitive: run the macro function. Scheme macros mutate `state` and
// return it so their body runs in the enclosing tco loop; builtins may return
// code/value/SyntaxExpansion directly. Used by evaluate_code (which continues
// in its own loop) - it must NOT drive a nested loop.
Macro.prototype._invoke_state = function(code, state, macro_expand) {
    return this.__fn__.call(state.env, code, state, this.__name__, macro_expand);
};
// public API: fully evaluate the macro and return the resulting code/value
// (never an internal State). When called outside a tco loop (the parser's
// syntax extensions, or the legacy evaluate()) `options` is a plain
// {env, dynamic_env, error} bag - we build a fresh State delimited by top_cc and
// drive it to completion with tco_resolve.
Macro.prototype.invoke = function(code, options = {}) {
    const state = options instanceof State ? options : new State(code, top_cc, {
        env: options.env || global_env,
        dynamic_env: options.dynamic_env || options.env || global_env,
        use_dynamic: options.use_dynamic,
        error: options.error
    });
    return unpromise(this._invoke_state(code, state), function(result) {
        return unpromise(macro_result_value(result, state), function(value) {
            if (is_pair(value)) {
                value.mark_cycles();
            }
            return quote(value);
        });
    });
};
// ----------------------------------------------------------------------
Macro.prototype.toString = function() {
    return `#<macro:${this.__name__}>`;
};
Macro.internal = function(name) {
    return new Macro(name, invalid_macro);
};

// ----------------------------------------------------------------------
function invalid_macro(code, args, name) {
    throw new Error(`${name} is internal macro, you can't invoke it manually!`);
}

// ----------------------------------------------------------------------
const macro = 'define-macro';
// ----------------------------------------------------------------------
// :: define-macro macro
// ----------------------------------------------------------------------
function is_lambda_macro(macro) {
    return macro.car instanceof LSymbol &&
        is_pair(macro.cdr) &&
        is_pair(macro.cdr.car) &&
        LSymbol.is(macro.cdr.car.car, 'lambda');
}
// ----------------------------------------------------------------------
function is_named_macro(macro) {
    return is_pair(macro.car) && macro.car.car instanceof LSymbol;
}
// ----------------------------------------------------------------------
function define_macro(name, args, body, source, __doc__, state) {
    const define_env = state.env;
    const makro_instance = Macro.defmacro(name, function(source, state) {
        const code = source.cdr;
        const env = macro_args_env(args, code, define_env);
        if (is_pair(body)) {
            if (state.macro_expand) {
                // expansion-only (macroexpand): evaluate the macro body in
                // normal mode to obtain the expansion code, but do NOT evaluate
                // the expansion itself - the caller re-expands it. May be a
                // promise (macro bodies can produce code asynchronously).
                return evaluate(hygienic_begin([env], body), {
                    env,
                    error: state.error
                });
            }
            // using continuation to evaluate the result of the macro
            state.cc = new Continuation(`macro[${name}]`, null, source, state, next_defmaro);
            state.env = env;
            state.object = hygienic_begin([env], body);
            return state;
        }
    }, __doc__, true);
    makro_instance.__code__ = source;
    return makro_instance;
}
// ----------------------------------------------------------------------
function macro_args_env(params, code, scope) {
    const env = scope.inherit('defmacro');
    let arg = code;
    while (true) {
        if (is_nil(params)) {
            break;
        }
        if (params instanceof LSymbol) {
            env.__env__[params.__name__] = arg;
            break;
        } else if (!is_nil(params.car)) {
            if (is_nil(arg)) {
                env.__env__[params.car.__name__] = nil;
            } else {
                env.__env__[params.car.__name__] = arg.car;
            }
        }
        if (is_nil(params.cdr)) {
            break;
        }
        if (!is_nil(arg)) {
            arg = arg.cdr;
        }
        params = params.cdr;
    }
    return env;
}
// ----------------------------------------------------------------------
// :: Quasiquote helpers
// ----------------------------------------------------------------------
function unquoted_arr(arr) {
    return !!arr.filter(value => {
        return is_pair(value) &&
            LSymbol.is(value.car, /^(unquote|unquote-splicing)$/);
    }).length;
}
// ----------------------------------------------------------------------
function plain_quasiquote(code) {
    return (is_plain_object(code) && !unquoted_arr(Object.values(code))) ||
        (Array.isArray(code) && !unquoted_arr(code)) ||
        (is_pair(code) &&
         !code.find('unquote') &&
         !code.find('unquote-splicing') &&
         !code.find('quasiquote'));
}
// ----------------------------------------------------------------------
// TODO: Don't put Syntax as Macro they are not runtime
// ----------------------------------------------------------------------
function Syntax(fn, env) {
    this.__env__ = env;
    this.__fn__ = fn;
    // allow macroexpand
    this.__defmacro__ = true;
}
Syntax.__merge_env__ = Symbol.for('merge');
// ----------------------------------------------------------------------
Syntax.prototype = Object.create(Macro.prototype);
Syntax.prototype._invoke_state = function(code, { error, env, use_dynamic }, macro_expand) {
    var args = {
        error,
        env,
        use_dynamic,
        dynamic_env: this.__env__,
        macro_expand
    };
    return this.__fn__.call(env, code, args, this.__name__ || 'syntax');
};
Syntax.prototype.constructor = Syntax;
Syntax.prototype.toString = function() {
    if (this.__name__) {
        return `#<syntax:${this.__name__}>`;
    }
    return '#<syntax>';
};
// ----------------------------------------------------------------------
// :: The result of expanding a syntax-rules macro: the transcribed
// :: expression and the hygienic scope it must be evaluated in. The
// :: transformer returns this instead of evaluating the expansion itself,
// :: so the caller can evaluate it in the MAIN evaluate loop (same
// :: continuation chain) - otherwise a continuation captured inside, or
// :: re-entering, a macro body cannot cross the macro boundary.
// ----------------------------------------------------------------------
class SyntaxExpansion {
    constructor(expr, env) {
        this.expr = expr;
        this.env = env;
    }
    // eager evaluation, used by the legacy evaluate()/evaluate_syntax path
    eval(eval_args) {
        return evaluate(this.expr, { ...eval_args, env: this.env });
    }
}
// ----------------------------------------------------------------------
// :: SRFI-139
// ----------------------------------------------------------------------
class SyntaxParameter {
    constructor(syntax) {
        read_only(this, '_syntax', syntax, { hidden: true });
        read_only(this._syntax, '_param', true, { hidden: true });
    }
    _invoke_state(code, state, macro_expand) {
        return this._syntax._invoke_state(code, state, macro_expand);
    }
    invoke(code, options) {
        return this._syntax.invoke(code, options);
    }
}
Syntax.Parameter = SyntaxParameter;
// ----------------------------------------------------------------------
// :: for usage in syntax-rule when pattern match it will return
// :: list of bindings from code that match the pattern
// :: TODO detect cycles
// ----------------------------------------------------------------------
function extract_patterns(pattern, code, symbols, ellipsis_symbol, scope = {}) {
    // null prototypes: these maps are keyed by user identifiers and are probed
    // with `name in map` / `map[name]`, so an inherited Object.prototype member
    // would masquerade as a binding - a template identifier named `constructor`,
    // `toString`, `valueOf`, ... would be replaced by the JS builtin
    const bindings = {
        '...': {
            symbols: Object.create(null), // symbols ellipsis (x ...)
            lists: [ ]
        },
        symbols: Object.create(null)
    };
    const { expansion, define } = scope;
    // pattern_names parameter is used to distinguish
    // multiple matches of ((x ...) ...) against ((1 2 3) (1 2 3))
    // in loop we add x to the list so we know that this is not
    // duplicated ellipsis symbol
    log(symbols);

    function traverse(pattern, code, state = {}) {
        const { ellipsis = false, trailing = false, pattern_names = [] } = state;
        log({
            code,
            pattern
        });
        if (is_atom(pattern) && !(pattern instanceof LSymbol)) {
            return same_atom(pattern, code);
        }
        if (pattern instanceof LSymbol) {
            // A pattern symbol is a LITERAL when it IS one of the declared
            // literals by IDENTITY (`symbols` holds their valueOf), not merely
            // by name. This is LIPS's "mark": a nested macro renames its free
            // identifiers to distinct gensyms, so a pattern variable that
            // happens to share a literal's NAME is not mistaken for the literal
            // - their identities (gensym vs plain) differ.
            if (symbols.includes(pattern.valueOf())) {
                // R7RS 4.3.2: the input matches the literal when it denotes the
                // same identifier - compared by LITERAL name, so an auxiliary
                // keyword like `else` that another macro renamed to a gensym
                // still matches (renaming leaves the literal name unchanged).
                const literal = pattern.literal(); // TODO: literal() may be SLOW
                const code_literal = code instanceof LSymbol ? code.literal() : code;
                if (!LSymbol.is(code, literal) && code_literal !== literal &&
                    !LSymbol.is(pattern, code)) {
                    return false;
                }
                // R7RS 4.3.2: the input matches the literal iff both denote the
                // SAME binding, or both are unbound. Resolve the pattern literal
                // in the macro's DEFINITION env and the input in the USE env
                // (following hygienic Reference aliases). This is the general
                // rule that subsumes the old "unbound / global / def-env"
                // heuristic: an auxiliary keyword like `else` is unbound in both
                // (match); a literal that is a user-defined identifier - even a
                // macro bound in an interaction env, or one renamed to a gensym
                // by a nesting macro - still matches when the input refers to
                // the same binding; and a literal shadowed by a local binding at
                // the use site (input rebound elsewhere) fails.
                const pat_den = define ? define.resolve(pattern.valueOf()) : null;
                const code_den = expansion ? expansion.resolve(code.valueOf()) : null;
                if (!pat_den && !code_den) {
                    return true;
                }
                if (!pat_den || !code_den) {
                    return false;
                }
                return pat_den.env === code_den.env && pat_den.name === code_den.name;
            }
        }
        if (Array.isArray(pattern) && Array.isArray(code)) {
            log('<<< a 1');
            if (pattern.length === 0 && code.length === 0) {
                return true;
            }
            if (LSymbol.is(pattern[1], ellipsis_symbol)) {
                if (pattern[0] instanceof LSymbol) {
                    const name = pattern[0].valueOf();
                    log('<<< a 2 ' + ellipsis);
                    if (ellipsis) {
                        const count = code.length - 2;
                        const array_head = count > 0 ? code.slice(0, count) : code;
                        const as_list = Pair.from_array(array_head, false);
                        if (!bindings['...'].symbols[name]) {
                            bindings['...'].symbols[name] = new Pair(as_list, nil);
                        } else {
                            bindings['...'].symbols[name].append(new Pair(as_list, nil));
                        }
                    } else {
                        bindings['...'].symbols[name] = Pair.from_array(code, false);
                    }
                } else if (Array.isArray(pattern[0])) {
                    log('<<< a 3');
                    const names = [...pattern_names];
                    let node = code;
                    const new_state = { ...state, pattern_names: names, ellipsis: true };
                    if (!code.every(node => traverse(pattern[0], node, new_state))) {
                        return false;
                    }
                }
                if (pattern.length > 2) {
                    const pat = pattern.slice(2);
                    return traverse(pat, code.slice(-pat.length), state);
                }
                return true;
            }
            const first = traverse(pattern[0], code[0], state);
            log({first, pattern: pattern[0], code: code[0]});
            const rest = traverse(pattern.slice(1), code.slice(1), state);
            log({first, rest});
            return first && rest;
        }
        // pattern (a b (x ...)) and (x ...) match nil
        if (is_pair(pattern) &&
            is_pair(pattern.car) &&
            is_pair(pattern.car.cdr) &&
            LSymbol.is(pattern.car.cdr.car, ellipsis_symbol)) {
            log('>> 0');
            if (is_nil(code)) {
                log({ pattern });
                if (pattern.car.car instanceof LSymbol) {
                    let name = pattern.car.car.valueOf();
                    if (bindings['...'].symbols[name]) {
                        throw new Error('syntax: named ellipsis can only ' +
                                        'appear onces');
                    }
                    bindings['...'].symbols[name] = code;
                }
            }
        }
        if (is_pair(pattern) &&
            is_pair(pattern.cdr) &&
            LSymbol.is(pattern.cdr.car, ellipsis_symbol)) {
            log('>> 1 (a)');
            // pattern (... ???) - SRFI-46
            if (!is_nil(pattern.cdr.cdr)) {
                if (is_pair(pattern.cdr.cdr)) {
                    log('>> 1 (b)');
                    // if we have (x ... a b) we need to remove two from the end
                    const list_len = pattern.cdr.cdr.length();
                    const improper_list = !is_nil(pattern.last_pair().cdr);
                    if (!is_pair(code)) {
                        return false;
                    }
                    // Split off the trailing fixed items without mutating the
                    // input: `code` may share pair structure with bindings from
                    // an earlier expansion (e.g. a list built by (acc ... a)
                    // and re-matched by (x ... last) in a recursive macro), and
                    // severing it in place corrupts that shared structure.
                    code = code.clone();
                    let code_len = code.length();
                    // The ellipsis head matches the leading items; the last
                    // `list_len` items match the fixed trailing pattern.
                    const head_len = code_len - list_len;
                    let rest;
                    if (head_len <= 0) {
                        // the ellipsis matches zero items - every input item
                        // belongs to the trailing pattern. The loop below can
                        // never leave an empty head (it keeps at least the
                        // first pair), so handle it explicitly, otherwise a
                        // single trailing item (e.g. (x ... y) over (a)) is
                        // wrongly assigned to the ellipsis.
                        rest = code;
                        code = nil;
                    } else {
                        let list = code;
                        const trailing = improper_list ? 1 : 1;
                        while (code_len - trailing > list_len) {
                            list = list.cdr;
                            code_len--;
                        }
                        rest = list.cdr;
                        list.cdr = nil;
                    }
                    const new_sate = { ...state, trailing: improper_list };
                    if (!traverse(pattern.cdr.cdr, rest, new_sate)) {
                        return false;
                    }
                } else if (pattern.cdr.cdr instanceof LSymbol) {
                    // (x ... . rest): an ellipsis directly followed by a dotted
                    // rest. Bind `rest` to the input's tail (nil for a proper
                    // list, the improper cdr otherwise), then match `x ...`
                    // against the proper part with a plain ellipsis pattern -
                    // reusing the normal machinery so the binding of `x` has the
                    // shape the template transcriber expects. (The old improper
                    // paths below built an inconsistent binding that broke a
                    // nested/multi-element template, e.g. define-values'
                    // `(var0 var1 ... . warn)`.)
                    let tail, proper;
                    if (is_pair(code)) {
                        proper = code.clone();
                        const last = proper.last_pair();
                        tail = last.cdr;
                        last.cdr = nil;
                    } else {
                        proper = nil;
                        tail = code;
                    }
                    if (!is_wildcard(pattern.cdr.cdr)) {
                        bindings.symbols[pattern.cdr.cdr.valueOf()] = tail;
                    }
                    const ell = new Pair(pattern.car,
                                         new Pair(pattern.cdr.car, nil));
                    return traverse(ell, proper, { ...state, trailing: false });
                }
            }
            if (pattern.car instanceof LSymbol) {
                let name = pattern.car.__name__;
                // R7RS: `(_ ...)` matches any number of inputs and binds
                // nothing (unless `_` is a declared literal).
                if (is_wildcard(pattern.car) && !symbols.includes(name)) {
                    return true;
                }
                if (bindings['...'].symbols[name] &&
                    !pattern_names.includes(name) && !ellipsis) {
                    throw new Error('syntax: named ellipsis can only appear onces');
                }
                log('>> 1 (next)');
                if (is_nil(code)) {
                    log('>> 2');
                    if (ellipsis) {
                        log('NIL');
                        // Empty match for THIS ellipsis group. Append an empty
                        // (()) entry (i.e. `new Pair(code, nil)` with code=nil)
                        // so the per-group structure is preserved across the
                        // outer ellipsis, mirroring the non-empty branch below.
                        // Overwriting with a single nil collapses the groups:
                        // ((g0 g ...) ...) over (1)(2) must give g = (() ()),
                        // not () - otherwise later groups vanish and the inner
                        // ellipsis leaks (#546 follow-up).
                        const entry = new Pair(nil, nil);
                        if (bindings['...'].symbols[name]) {
                            let node = bindings['...'].symbols[name];
                            if (is_nil(node)) {
                                node = new Pair(nil, entry);
                            } else {
                                node = node.append(entry);
                            }
                            bindings['...'].symbols[name] = node;
                        } else {
                            bindings['...'].symbols[name] = entry;
                        }
                    } else {
                        log('NULL');
                        bindings['...'].symbols[name] = null;
                    }
                } else if (is_pair(code) && (is_pair(code.car) || is_nil(code.car))) {
                    log('>> 3 ' + ellipsis);
                    if (ellipsis) {
                        if (bindings['...'].symbols[name]) {
                            let node = bindings['...'].symbols[name];
                            if (is_nil(node)) {
                                node = new Pair(nil, new Pair(code, nil));
                            } else {
                                node = node.append(new Pair(code, nil));
                            }
                            bindings['...'].symbols[name] = node;
                        } else {
                            bindings['...'].symbols[name] = new Pair(code, nil);
                        }
                    } else {
                        log('>> 4');
                        bindings['...'].symbols[name] = new Pair(code, nil);
                    }
                } else {
                    log('>> 6');
                    if (is_pair(code)) {
                        log('>> 7 ' + ellipsis);
                        // cons (a . b) => (var ... . x)
                        if (!is_pair(code.cdr) && !is_nil(code.cdr)) {
                            log('>> 7 (b)');
                            if (is_nil(pattern.cdr.cdr)) {
                                return false;
                            } else if (!bindings['...'].symbols[name]) {
                                bindings['...'].symbols[name] = new Pair(code.car, nil);
                                return traverse(pattern.cdr.cdr, code.cdr, state);
                            }
                        }
                        // code as improper list
                        const last_pair = code.last_pair();
                        log({ last_pair });
                        if (!is_nil(last_pair.cdr)) {
                            log('>> 7 (c)')
                            if (is_nil(pattern.cdr.cdr)) {
                                // case (a ...) for (a b . x)
                                return false;
                            } else {
                                log('>> 7 (d)');
                                // case (a ... . b) for (a b . x)
                                const copy = code.clone();
                                copy.last_pair().cdr = nil;
                                bindings['...'].symbols[name] = copy;
                                return traverse(pattern.cdr.cdr, last_pair.cdr, state);
                            }
                        }
                        pattern_names.push(name);
                        if (!bindings['...'].symbols[name]) {
                            log('>> 7 (e)');
                            bindings['...'].symbols[name] = new Pair(
                                code,
                                nil
                            );
                        } else {
                            log('>> 7 (f)');
                            const node = bindings['...'].symbols[name];
                            bindings['...'].symbols[name] = node.append(
                                new Pair(
                                    code,
                                    nil
                                )
                            );
                        }
                        log({ IIIIII: bindings['...'].symbols[name] });
                    } else if (pattern.car instanceof LSymbol &&
                               is_pair(pattern.cdr) &&
                               LSymbol.is(pattern.cdr.car, ellipsis_symbol)) {
                        // empty ellipsis with rest  (a b ... . d) #290
                        log('>> 8');
                        bindings['...'].symbols[name] = null;
                        return traverse(pattern.cdr.cdr, code, state);
                    } else {
                        log('>> 9');
                        return false;
                        //bindings['...'].symbols[name] = code;
                    }
                }
                return true;
            } else if (is_pair(pattern.car)) {
                var names = [...pattern_names];
                if (is_nil(code)) {
                    log('>> 10');
                    bindings['...'].lists.push(nil);
                    return true;
                }
                log('>> 11');
                let node = code;
                const new_state = { ...state, pattern_names: names, ellipsis: true };
                while (is_pair(node)) {
                    if (!traverse(pattern.car, node.car, new_state)) {
                        return false;
                    }
                    node = node.cdr;
                }
                return true;
            } if (Array.isArray(pattern.car) ) {
                var names = [...pattern_names];
                let node = code;
                const new_state = { ...state, pattern_names: names, ellipsis: true };
                while (is_pair(node)) {
                    if (!traverse(pattern.car, node.car, new_state)) {
                        return false;
                    }
                    node = node.cdr;
                }
                return true;
            }
            return false;
        }
        if (pattern instanceof LSymbol) {
            if (LSymbol.is(pattern, ellipsis_symbol)) {
                throw new Error('syntax: invalid usage of ellipsis');
            }
            log('>> 12');
            const name = pattern.__name__;
            if (symbols.includes(name)) {
                return true;
            }
            // R7RS 4.3.2: the wildcard `_` matches any input and creates no
            // binding. (A `_` declared as a literal is handled above, so this
            // only fires for the auxiliary underscore.)
            if (is_wildcard(pattern)) {
                return true;
            }
            if (ellipsis) {
                log(bindings['...'].symbols[name]);
                bindings['...'].symbols[name] ??= [];
                bindings['...'].symbols[name].push(code);
            } else {
                bindings.symbols[name] = code;
            }
            return true;
        }
        if (is_pair(pattern) && is_pair(code)) {
            log('>> 13');
            log({
                a: 13,
                code,
                pattern
            });
            const rest_pattern = pattern.car instanceof LSymbol &&
                pattern.cdr instanceof LSymbol;
            if (trailing && rest_pattern) {
                log('>> 13 (a)');
                // handle (x ... y . z): the ellipsis split leaves the final
                // fixed element in code.car (bound to `y`) and the dotted tail
                // in code.cdr (bound to `z`). For a PROPER input code.cdr is
                // nil, so `z` binds to nil; for an IMPROPER input it is the
                // dotted tail. (Previously this rejected any non-nil cdr and
                // always bound `z` to nil, so `(x ... y . z)` never matched an
                // improper list.)
                const car = pattern.car.valueOf();
                const cdr = pattern.cdr.valueOf();
                // `_` is a wildcard - match but do not bind (see R7RS 4.3.2)
                if (!is_wildcard(pattern.car)) {
                    bindings.symbols[car] = code.car;
                }
                if (!is_wildcard(pattern.cdr)) {
                    bindings.symbols[cdr] = code.cdr;
                }
                return true;
            }
            if (is_nil(code.cdr)) {
                log('>> 13 (b)');
                // last item in in call using in recursive calls on
                // last element of the list
                // case of pattern (p . rest) and code (0)
                if (rest_pattern) {
                    // fix for SRFI-26 in recursive call of (b) ==> (<> . x)
                    // where <> is symbol
                    if (!traverse(pattern.car, code.car, state)) {
                        return false;
                    }
                    log('>> 14');
                    let name = pattern.cdr.valueOf();
                    if (!is_wildcard(pattern.cdr) && !(name in bindings.symbols)) {
                        bindings.symbols[name] = nil;
                    }
                    name = pattern.car.valueOf();
                    if (!is_wildcard(pattern.car) && !(name in bindings.symbols)) {
                        bindings.symbols[name] = code.car;
                    }
                    return true;
                }
            }
            log({
                pattern,
                code
            });
            // case (x y) ===> (var0 var1 ... warn) where var1 match nil
            // trailing: true start processing of (var ... x . y)
            if (is_pair(pattern.cdr) &&
                is_pair(pattern.cdr.cdr) &&
                pattern.cdr.car instanceof LSymbol &&
                LSymbol.is(pattern.cdr.cdr.car, ellipsis_symbol) &&
                is_pair(pattern.cdr.cdr.cdr) &&
                !LSymbol.is(pattern.cdr.cdr.cdr.car, ellipsis_symbol) &&
                traverse(pattern.car, code.car, state) &&
                traverse(pattern.cdr.cdr.cdr, code.cdr, {...state, trailing: true })) {
                const name = pattern.cdr.car.__name__;
                log({
                    pattern,
                    code,
                    name
                });
                if (symbols.includes(name)) {
                    return true;
                }
                bindings['...'].symbols[name] = null;
                return true;
            }
            log('recur');
            log({
                pattern,
                code
            });
            const car = traverse(pattern.car, code.car, state);
            const cdr = traverse(pattern.cdr, code.cdr, state);
            log({
                $car_code: code.car,
                $car_pattern: pattern.car,
                car,
                $cdr_code: code.cdr,
                $cdr_pattern: pattern.cdr,
                cdr
            });
            if (car && cdr) {
                return true;
            }
        } else if (is_nil(pattern) && (is_nil(code) || code === undefined)) {
            // undefined is case when you don't have body ...
            // and you do recursive call
            return true;
        } else if (is_pair(pattern.car) &&
                   LSymbol.is(pattern.car.car, ellipsis_symbol)) {
            // pattern (...)
            throw new Error('syntax: invalid usage of ellipsis');
        } else {
            return false;
        }
    }

    // R7RS 4.3.2: the keyword that begins the pattern is not involved in the
    // matching - it is neither a pattern variable nor a literal. Match the
    // argument lists (the pattern/code tails), ignoring the keyword position,
    // so a `_` (or any name) there never has to match or bind the invoked
    // keyword. This is also what lets SRFI-197's placeholder trick work: when
    // `placeholder` is substituted with `_` into a nested macro's literals,
    // the rules' own leading `_` keyword must still be ignored, not matched as
    // that literal.
    if (is_pair(pattern) && is_pair(code)) {
        // R7RS 4.3.2: the keyword that begins the pattern is not involved in
        // the matching - it is neither a pattern variable nor a literal. So we
        // must NOT compare it (comparing fails when the keyword happens to be a
        // declared literal, e.g. `_` becomes a literal in SRFI-197's %chain via
        // the placeholder trick). We still bind the keyword NAME to the invoked
        // keyword so templates that reference it by name keep resolving (the
        // historical `or`/self-recursion behaviour) - except the wildcard `_`,
        // which never binds.
        if (pattern.car instanceof LSymbol && !is_wildcard(pattern.car) &&
            !symbols.includes(pattern.car.__name__)) {
            bindings.symbols[pattern.car.__name__] = code.car;
        }
        if (traverse(pattern.cdr, code.cdr)) {
            return bindings;
        }
        return;
    }
    if (traverse(pattern, code)) {
        return bindings;
    }
}
// ----------------------------------------------------------------------
// R7RS 4.3.2: the wildcard `_` operator
// ----------------------------------------------------------------------
function is_wildcard(symbol) {
    return symbol.literal() === '_';
}
// ----------------------------------------------------------------------
// :: A binding is stable (safe to alias with a Reference) when its owning
// :: environment is a strict ancestor of the transient expansion `scope` -
// :: it existed before the expansion and is not rebound while it runs.
// :: Aliasing into `scope` itself (or another expansion's scope) risks a
// :: Reference cycle, so those are snapshotted by value instead.
// -------------------------------------------------------------------------
function is_stable_target(scope, target_env) {
    var env = scope.__parent__;
    while (env) {
        if (env === target_env) {
            return true;
        }
        env = env.__parent__;
    }
    return false;
}
// -------------------------------------------------------------------------
function get_identifiers(node) {
    let symbols = [];
    while (!is_nil(node)) {
        const x = node.car;
        // a pattern variable substituted into a nested literals list can be a
        // non-identifier (e.g. a number) - it cannot be a literal, skip it
        if (x instanceof LSymbol) {
            symbols.push(x.valueOf());
        }
        node = node.cdr;
    }
    return symbols;
}
// -------------------------------------------------------------------------
// #172: capture the macros the templates reference AT DEFINITION time.
// Referential transparency means a free identifier in a template
// denotes the binding visible where the macro was defined; if that
// binding is a syntactic keyword (macro), a later set!/redefinition of
// the same name must not change what this macro expands to. Variables
// stay live (they are locations - set! is visible), so only macros are
// snapshotted. Over-collecting from patterns/literals is harmless: a
// pattern variable is substituted before rename, so its capture (if
// any) is never consulted.
// -------------------------------------------------------------------------
function collect_macros(node, env, captured_macros = Object.create(null)) {
    if (node instanceof LSymbol) {
        const name = node.valueOf();
        // only plain identifiers can name a macro; a dotted symbol
        // (lips.foo.bar) is a JS property access whose lookup can throw
        if (typeof name === 'string' && !name.includes('.') &&
            !(name in captured_macros)) {
            let value;
            try {
                value = env.get(name, { throwError: false });
            } catch (e) {
                value = undefined;
            }
            if (is_macro(value)) {
                captured_macros[name] = value;
            }
        }
    } else if (is_pair(node)) {
        collect_macros(node.car, env, captured_macros);
        collect_macros(node.cdr, env, captured_macros);
    } else if (Array.isArray(node)) {
        node.forEach(node => collect_macros(node, env, captured_macros));
    }
    return captured_macros;
}
// -------------------------------------------------------------------------
function validate_identifiers(node, { lenient = false } = {}) {
    while (!is_nil(node)) {
        const x = node.car;
        // a nested literals list may receive a non-identifier by substituting a
        // pattern variable; those are ignored (see get_identifiers) so
        // validation is skipped for a transcribed macro. A directly-written
        // literals list is still validated to catch author mistakes.
        if (!lenient && !(x instanceof LSymbol)) {
            throw new Error('syntax-rules: wrong identifier');
        }
        node = node.cdr;
    }
}

// -------------------------------------------------------------------------
function transform_syntax(options = {}) {
    const {
        bindings,
        expr,
        scope,
        symbols,
        captured = null,
        ellipsis: ellipsis_symbol } = options;
    // null prototype: keyed by user identifiers and probed with `gensyms[name]`,
    // so an inherited member (`constructor`, `toString`, ...) would read as an
    // already-assigned gensym and be returned instead of the renamed symbol
    const gensyms = Object.create(null);
    function valid_symbol(symbol) {
        if (symbol instanceof LSymbol) {
            return true;
        }
        return ['string', 'symbol'].includes(typeof symbol);
    }
    function transform(symbol) {
        if (!valid_symbol(symbol)) {
            const t = type(symbol);
            throw new Error(`syntax: internal error, need symbol got ${t}`);
        }
        const name = symbol.valueOf();
        if (name === ellipsis_symbol) {
            throw new Error('syntax: internal error, ellipis not transformed');
        }
        // R7RS: `_` and `...` are auxiliary syntax, not pattern variables -
        // transcribe them verbatim (never rename to a gensym, never substitute
        // a match), unless declared a literal (handled below). `...` only
        // reaches here under a CUSTOM ellipsis (the default `...` is caught by
        // the ellipsis_symbol check above); keeping it literal is what lets a
        // macro pass `_`/`...` through as data across a hygiene boundary, e.g.
        // SRFI-197's placeholder trick where the inserted `_ ...` must stay
        // free-identifier=? to the `_`/`...` a caller writes.
        if (is_wildcard(symbol) && !symbols.includes(name)) {
            return LSymbol('_');
        }
        if (name === '...' && !symbols.includes(name)) {
            return LSymbol('...');
        }
        // symbols are gensyms from nested syntax-rules
        var n_type = typeof name;
        if (['string', 'symbol'].includes(n_type)) {
            if (name in bindings.symbols) {
                return bindings.symbols[name];
            } else if (n_type === 'string' && name.match(/\./)) {
                // calling method on pattern symbol #83
                const parts = name.split('.');
                const first = parts[0];
                if (first in bindings.symbols) {
                    return Pair.from_array([
                        LSymbol('.'),
                        bindings.symbols[first]
                    ].concat(parts.slice(1).map(x => LString(x))));
                }
            }
        }
        if (symbols.includes(name)) {
            return symbol;
        }
        return rename(name, symbol);
    }
    function rename(name, symbol) {
        if (!gensyms[name]) {
            const ref = scope.ref(name);
            // nested syntax-rules needs original symbol to get renamed again
            if (typeof name === 'symbol' && !ref) {
                name = symbol.literal();
            }
            if (gensyms[name]) {
                return gensyms[name];
            }
            const gensym_name = gensym(name);
            // #172: this identifier denoted a MACRO where the syntax was
            // defined. Normal live resolution already handles let/letrec-syntax
            // (the def-env chain gives the right binding, incl. recursion), so
            // only fall back to the captured macro when the name NO LONGER
            // denotes a macro - i.e. it was set!-overwritten with a value.
            // Referential transparency then keeps the template expanding via
            // the original macro instead of erroring on the new value.
            const restore = captured && (name in captured) &&
                !is_macro(scope.get(name, { throwError: false }));
            if (restore) {
                scope.set(gensym_name, captured[name]);
            } else if (ref) {
                // A free identifier that resolves to a STABLE, REAL binding is
                // aliased with a Reference: reads and set! then both reach the
                // original cell (fixes set! on free vars, e.g. amb's
                // *amb-stack*). "Stable" = the target env existed before this
                // expansion (a strict ancestor of `scope`); "real" = the
                // target name is not itself a gensym. Aliasing into a
                // transient nested-macro scope (or to another gensym) points
                // at a slot that gets rebound during expansion and can form a
                // cross-expansion Reference cycle, so snapshot those by value.
                const target = ref.resolve(name);
                if (target && !is_gensym(target.name) &&
                        is_stable_target(scope, target.env)) {
                    scope.set(gensym_name, new Reference(target.name, target.env));
                } else {
                    const value = scope.get(name, { throwError: false });
                    if (typeof value !== 'undefined') {
                        scope.set(gensym_name, value);
                    }
                }
            } else {
                const value = scope.get(name, { throwError: false });
                // value is not in scope, but it's JavaScript object
                if (typeof value !== 'undefined') {
                    scope.set(gensym_name, value);
                } else {
                    // free identifier with no binding yet: defer the lookup to
                    // evaluation time against the DEFINITION environment, so a
                    // binding the expansion itself creates there is found
                    scope.set(gensym_name, new LazyReference(name, scope.__parent__));
                }
            }
            gensyms[name] = gensym_name;
            // we need to check if name is a string, because it can be
            // gensym from nested syntax-rules
            if (typeof name === 'string' && name.match(/\./)) {
                const [first, ...rest] = name.split('.').filter(Boolean);
                // save JavaScript dot notation for Env::get
                if (gensyms[first]) {
                    const variable = gensyms[first].__name__;
                    hidden_prop(gensym_name, '__object__', [variable, ...rest]);
                }
            }
        }
        return gensyms[name];
    }
    // names bound in BINDINGS that occur as identifiers inside the template NODE
    function template_names(node, bindings, names = new Set()) {
        if (node instanceof LSymbol) {
            const name = node.valueOf();
            if (name in bindings) {
                names.add(name);
            }
        } else if (is_pair(node)) {
            template_names(node.car, bindings, names);
            template_names(node.cdr, bindings, names);
        } else if (Array.isArray(node)) {
            node.forEach(item => template_names(item, bindings, names));
        }
        return names;
    }
    // An identifier inside `quote`/`quasiquote` is literal DATA: a pattern
    // variable is still substituted, but anything else is emitted as its plain
    // symbol, never a hygiene gensym. R7RS quoted identifiers are plain symbols
    // regardless of the macro's scope.
    function quoted_datum(value) {
        // the substituted value can itself be a gensym - an enclosing macro
        // renamed it - and inside quote that is data too, so un-rename it
        if (value instanceof LSymbol && value.is_gensym()) {
            return LSymbol(value.literal());
        }
        return value;
    }
    function quoted_symbol(expr) {
        const pname = expr.valueOf();
        if (pname in bindings.symbols) {
            return quoted_datum(bindings.symbols[pname]);
        }
        return LSymbol(expr.literal());
    }
    function transform_ellipsis_expr(expr, bindings, state, next = () => {}) {
        const { nested, disabled, quoted } = state;
        log({ bindings, expr });
        if (Array.isArray(expr) && !expr.length) {
            return expr;
        }
        if (expr instanceof LSymbol) {
            // inside an ellipsis escape `...` is an ordinary identifier
            if (disabled && LSymbol.is(expr, ellipsis_symbol)) {
                return expr;
            }
            let name = expr.valueOf();
            if (is_gensym(expr) && !bindings[name]) {
               // name = expr.literal();
            }
            log('[t 1');
            if (bindings[name]) {
                if (is_pair(bindings[name])) {
                    const { car, cdr } = bindings[name];
                    if (nested) {
                        const { car: caar, cdr: cadr } = car;
                        if (!is_nil(cadr)) {
                            next(name, new Pair(cadr, nil));
                        }
                        return quoted ? quoted_datum(caar) : caar;
                    }
                    if (!is_nil(cdr)) {
                        next(name, cdr);
                    }
                    return quoted ? quoted_datum(car) : car;
                } else if (bindings[name] instanceof Array) {
                    next(name, bindings[name].slice(1));
                    const value = bindings[name][0];
                    return quoted ? quoted_datum(value) : value;
                }
            }
            // a free identifier under an ellipsis inside quote is data as well
            // - traverse() never sees it, so the same rule is applied here
            if (quoted) {
                return quoted_symbol(expr);
            }
            return transform(expr);
        }
        const is_array = Array.isArray(expr);
        if (is_pair(expr) || is_array) {
            const first = is_array ? expr[0] : expr.car;
            const second = is_array ? expr[1] : is_pair(expr.cdr) && expr.cdr.car;
            // R7RS ellipsis escape inside a repetition, e.g.
            // `(list (cons arg (... '...)) ...)`: transcribe <template> with
            // `...` treated as an ordinary identifier. Pattern variables are
            // still substituted, so it stays in this function rather than
            // handing off to traverse().
            if (!disabled && LSymbol.is(first, ellipsis_symbol) &&
                (is_array ? expr.length > 1 : is_pair(expr.cdr))) {
                const template = is_array ? expr[1] : expr.cdr.car;
                return transform_ellipsis_expr(template, bindings, {
                    ...state,
                    disabled: true
                }, next);
            }
            // A nested repetition whose head is a compound template, e.g. the
            // inner `((a a) ...)` of `'(((a a) ...) ...)`. The [t 2] branch
            // below only matches `(<symbol> <ellipsis>)`, so without this the
            // bare `...` would reach the symbol case and fail to transform.
            // One "row" is peeled off every binding for this repetition - the
            // remainder belongs to the enclosing one and is handed back through
            // `next` - and the sub-template is then iterated over that row.
            if (!disabled && is_pair(first) &&
                LSymbol.is(second, ellipsis_symbol)) {
                log('[t 2 nested list');
                const rest_expr = is_array ? expr.slice(2) : expr.cdr.cdr;
                // only the variables the sub-template actually uses take part:
                // the others belong to the enclosing repetition, and peeling
                // them here would both consume them twice and (since they have
                // no row left to give) stop the loop before it starts
                const used = template_names(first, bindings);
                let bind = Object.create(null);
                used.forEach(key => {
                    const value = bindings[key];
                    if (is_pair(value)) {
                        bind[key] = value.car;
                        if (!is_nil(value.cdr)) {
                            next(key, value.cdr);
                        }
                    } else if (Array.isArray(value)) {
                        bind[key] = value[0];
                        if (value.length > 1) {
                            next(key, value.slice(1));
                        }
                    } else {
                        bind[key] = value;
                    }
                });
                let result = is_array ? [] : nil;
                while (have_binding(bind)) {
                    const new_bind = Object.create(null);
                    let car = transform_ellipsis_expr(first, bind, {
                        ...state,
                        nested: false
                    }, (key, value) => {
                        new_bind[key] = value;
                    });
                    if (car !== undefined) {
                        if (Value.of('syntax', car)) {
                            car = car.valueOf();
                        }
                        if (is_array) {
                            result.push(car);
                        } else {
                            result = new Pair(car, result);
                        }
                    }
                    bind = new_bind;
                }
                if (!is_array && !is_nil(result)) {
                    result = result.reverse();
                }
                const has_rest = is_array ? rest_expr.length : !is_nil(rest_expr);
                if (!has_rest) {
                    return result;
                }
                const rest = transform_ellipsis_expr(rest_expr, bindings, state, next);
                if (is_array) {
                    return result.concat(rest);
                }
                return is_nil(result) ? rest : result.append(rest);
            }
            if (!disabled && first instanceof LSymbol &&
                LSymbol.is(second, ellipsis_symbol)) {
                let rest = is_array ? expr.slice(2) : expr.cdr.cdr;
                log('[t 2');
                const name = first.valueOf();
                const item = bindings[name];
                if (item === null) {
                    return;
                } else if (name in bindings) {
                    log({ name, binding: bindings[name] });
                    if (is_pair(item)) {
                        log('[t 2 Pair ' + nested);
                        const { car, cdr } = item;
                        const rest_expr = is_array ? expr.slice(2) : expr.cdr.cdr;
                        if (nested) {
                            if (!is_nil(cdr)) {
                                log('|| next 1');
                                next(name, cdr);
                            }
                            if ((is_array && rest_expr.length) || (!is_nil(rest_expr) && !is_array)) {
                                const rest = transform_ellipsis_expr(rest_expr, bindings, state, next);
                                if (is_array) {
                                    return car.concat(rest);
                                } else if (is_pair(car)) {
                                    return car.append(rest);
                                } else {
                                    log('UNKNOWN');
                                }
                            }
                            return car;
                        } else if (is_pair(car)) {
                            if (!is_nil(car.cdr)) {
                                log('|| next 2');
                                next(name, new Pair(car.cdr, cdr));
                            }
                            // wrap with Value to handle undefined
                            return new Value(car.car, 'syntax');
                        } else if (is_nil(cdr)) {
                            return car;
                        } else {
                            const last_pair = expr.last_pair();
                            if (last_pair.cdr instanceof LSymbol) {
                                log('|| next 3');
                                next(name, item.last_pair());
                                return car;
                            }
                        }
                    } else if (item instanceof Array) {
                        log('[t 2 Array ' + nested);
                        if (nested) {
                            next(name, item.slice(1));
                            return Pair.from_array(item);
                        } else {
                            const rest = item.slice(1);
                            if (rest.length) {
                                next(name, rest);
                            }
                            return item[0];
                        }
                    } else {
                        return item;
                    }
                }
            }
            log('[t 3 recur ', expr);
            const rest_expr = is_array ? expr.slice(1) : expr.cdr;
            const head = transform_ellipsis_expr(first, bindings, state, next);
            const rest = transform_ellipsis_expr(rest_expr, bindings, state, next);
            log( { head, rest });
            if (is_array) {
                return [head].concat(rest);
            }
            return new Pair(
                head,
                rest
            );
        }
        return expr;
    }
    function have_binding(binding, skip_nulls) {
        const values = Object.values(binding);
        const symbols = Object.getOwnPropertySymbols(binding);
        if (symbols.length) {
            values.push(...symbols.map(x => binding[x]));
        }
        return values.length && values.every(x => {
            if (x === null) {
                return !skip_nulls;
            }
            return is_pair(x) || is_nil(x) || (Array.isArray(x) && x.length);
        });
    }
    function get_names(object) {
        return Object.keys(object).concat(Object.getOwnPropertySymbols(object));
    }

    function traverse(expr, state = {}) {
        const { disabled, quoted, quasi, in_syntax } = state;
        log('traverse>> ', expr);
        const is_array = Array.isArray(expr);
        if (is_array && expr.length === 0) {
            return expr;
        }
        if (is_pair(expr) || is_array) {
            log('>> 0');
            const first = is_array ? expr[0] : expr.car;
            let second, rest_second;
            if (is_array) {
                second = expr[1];
                rest_second = expr.slice(2);
            } else if (is_pair(expr.cdr)) {
                second = expr.cdr.car;
                rest_second = expr.cdr.cdr;
            }
            log({ first, second, rest_second });
            // Inside `(quote <datum>)` the datum is literal data: transcribe it
            // in "quoted" mode so pattern variables are still substituted but
            // free identifiers are emitted verbatim (never hygiene-renamed).
            // R7RS quoted identifiers are plain symbols regardless of the
            // macro's scope. The quote keyword itself is still transcribed
            // normally so it resolves hygienically.
            // Not while transcribing a NESTED syntax-rules definition
            // (in_syntax): there a quoted identifier may be the inner macro's
            // pattern variable/ellipsis (e.g. case-lambda's `'(p :::)`), so it
            // must stay renamed consistently with the inner patterns - the
            // inner macro applies its own quote handling when it expands.
            if (!quoted && !disabled && !in_syntax && first instanceof LSymbol &&
                first.literal() === 'quote' &&
                !(first.valueOf() in bindings.symbols) && is_pair(expr.cdr)) {
                return new Pair(
                    traverse(first, { disabled }),
                    traverse(expr.cdr, { disabled, quoted: true })
                );
            }
            // (quasiquote <template>): the literal parts are data, exactly like
            // `quote`, but an unquoted part is code again - so the nesting
            // level is tracked and `unquote`/`unquote-splicing` switch back.
            if (!quoted && !disabled && !in_syntax && first instanceof LSymbol &&
                first.literal() === 'quasiquote' &&
                !(first.valueOf() in bindings.symbols) && is_pair(expr.cdr)) {
                return new Pair(
                    traverse(first, { disabled }),
                    traverse(expr.cdr, { disabled, quoted: true, quasi: 1 })
                );
            }
            // Inside a quasiquote, step the level on a nested `quasiquote` and
            // on `unquote`/`unquote-splicing`; at level 0 the operand is
            // transcribed as ordinary code. The keyword itself has to stay a
            // PLAIN symbol: the quasiquote implementation matches it by name
            // (`LSymbol.is(x, 'unquote')`), so a renamed `#:unquote` would not
            // be recognised and the form would be left in the output as data.
            if (quoted && quasi && first instanceof LSymbol && is_pair(expr.cdr) &&
                !(first.valueOf() in bindings.symbols)) {
                const keyword = first.literal();
                if (keyword === 'unquote' || keyword === 'unquote-splicing') {
                    const level = quasi - 1;
                    return new Pair(
                        LSymbol(keyword),
                        traverse(expr.cdr, level === 0
                                 ? { disabled, in_syntax }
                                 : { ...state, quasi: level })
                    );
                }
                if (keyword === 'quasiquote') {
                    return new Pair(
                        LSymbol(keyword),
                        traverse(expr.cdr, { ...state, quasi: quasi + 1 })
                    );
                }
            }
            // ellipsis escape from R7RS: `(<ellipsis> <template>)` produces
            // <template> with ellipses NOT treated specially. The template is
            // still transcribed (pattern variables substituted, free
            // identifiers renamed) - only `...` itself is left literal - so it
            // is traversed with `disabled: true`, not emitted verbatim.
            //
            // The escape can be the WHOLE template, e.g. `((_) (... '...))`.
            // There is no surrounding list to rebuild then, so the transcribed
            // template is the result. (In `'(... ...)` the escape is instead an
            // ELEMENT of the list `(quote X)` is built from, which the next
            // branch handles.)
            if (!disabled && !is_array &&
                LSymbol.is(first, ellipsis_symbol) &&
                is_pair(expr.cdr)) {
                return traverse(expr.cdr.car, { ...state, disabled: true });
            }
            if (!disabled && is_pair(first) &&
                LSymbol.is(first.car, ellipsis_symbol) &&
                is_pair(first.cdr)) {
                return new Pair(
                    traverse(first.cdr.car, { ...state, disabled: true }),
                    traverse(expr.cdr, state)
                );
            }
            if (second && LSymbol.is(second, ellipsis_symbol) && !disabled) {
                log('>> 1');
                const symbols = bindings['...'].symbols;
                // skip expand list of pattern was (x y ... z)
                // and code was (x z) so y == null
                const values = Object.values(symbols);
                if (values.length && values.every(x => x === null)) {
                    log('>>> 1 (a)');
                    return traverse(rest_second, state);
                }
                var keys = get_names(symbols);
                // case of list as first argument ((x . y) ...) or (x ... ...)
                // we need to recursively process the list
                // if we have pattern (_ (x y z ...) ...) and code (foo (1 2) (1 2))
                // x an y will be arrays of [1 1] and [2 2] and z will be array
                // of rest, x will also have it's own mapping to 1 and y to 2
                // in case of usage outside of ellipsis list e.g.: (x y)
                var is_spread = first instanceof LSymbol &&
                    LSymbol.is(rest_second.car, ellipsis_symbol);
                if (is_pair(first) || is_spread) {
                    log('>>> 1 (b)');
                    // lists is free ellipsis on pairs ((???) ...)
                    // TODO: will this work in every case? Do we need to handle
                    // nesting here?
                    if (is_nil(bindings['...'].lists[0])) {
                        if (!is_spread) {
                            return traverse(rest_second, state);
                        }
                        log(rest_second);
                        return nil;
                    }
                    var new_expr = first;
                    if (is_spread) {
                        log('>>> 1 (c)'); // TODO: array
                        new_expr = new Pair(
                            first,
                            new Pair(
                                second,
                                nil
                            )
                        );
                    }
                    log('>> 2');
                    let result;
                    if (keys.length) {
                        log('>> 2 (a)');
                        let bind = Object.assign(Object.create(null), symbols);
                        result = is_array ? [] : nil;
                        while (true) {
                            log({ bind });
                            if (!have_binding(bind)) {
                                break;
                            }
                            const new_bind = Object.create(null);
                            const next = (key, value) => {
                                // ellipsis decide if what should be the next value
                                // there are two cases ((a . b) ...) and (a ...)
                                new_bind[key] = value;
                            };
                            let car = transform_ellipsis_expr(
                                new_expr,
                                bind,
                                { nested: true, quoted },
                                next
                            );
                            // undefined can be null caused by null binding
                            // on empty ellipsis
                            if (car !== undefined) {
                                if (Value.of('syntax', car)) {
                                    car = car.valueOf();
                                }
                                if (is_spread) {
                                    if (is_array) {
                                        if (Array.isArray(car)) {
                                            result.push(...car);
                                        } else {
                                            log('ZONK {1}');
                                        }
                                    } else {
                                        if (is_nil(result)) {
                                            result = car;
                                        } else {
                                            result = result.append(car);
                                        }
                                    }
                                } else if (is_array) {
                                    result.push(car);
                                } else {
                                    result = new Pair(
                                        car,
                                        result
                                    );
                                }
                            }
                            bind = new_bind;
                        }
                        if (!is_nil(result) && !is_spread && !is_array) {
                            result = result.reverse();
                        }
                        // case of (list) ... (rest code)
                        if (is_array) {
                            if (rest_second) {
                                log({ rest_second, expr });
                                const rest = traverse(rest_second, state);
                                return result.concat(rest);
                            }
                            return result;
                        }
                        if (!is_nil(expr.cdr.cdr) &&
                            !LSymbol.is(expr.cdr.cdr.car, ellipsis_symbol)) {
                            const rest = traverse(expr.cdr.cdr, state);
                            return result.append(rest);
                        }
                        return result;
                    } else {
                        log('>> 3');
                        let car = transform_ellipsis_expr(first, symbols, {
                            nested: true, quoted
                        });
                        if (car) {
                            if (Value.of('syntax', car)) {
                                car = car.valueOf();
                            }
                            return new Pair(
                                car,
                                nil
                            );
                        }
                        return nil;
                    }
                } else if (first instanceof LSymbol) {
                    log('>> 4');
                    if (LSymbol.is(rest_second.car, ellipsis_symbol)) {
                        // case (x ... ...)
                        log('>> 4 (a)');
                    } else {
                        log('>> 4 (b)');
                    }
                    // case: (x ...)
                    let name = first.__name__;
                    let bind = { [name]: symbols[name] };
                    log({bind});
                    const is_null = symbols[name] === null;
                    let result = is_array ? [] : nil;
                    while (true) {
                        if (!have_binding(bind, true)) {
                            log({ bind });
                            break;
                        }
                        const new_bind = Object.create(null);
                        const next = (key, value) => {
                            new_bind[key] = value;
                        };
                        let value = transform_ellipsis_expr(
                            expr,
                            bind,
                            { nested: false, quoted },
                            next
                        );
                        log({ value });
                        if (typeof value !== 'undefined') {
                            if (Value.of('syntax', value)) {
                                value = value.valueOf();
                            }
                            if (is_array) {
                                result.push(value);
                            } else {
                                result = new Pair(
                                    value,
                                    result
                                );
                            }
                        }
                        bind = new_bind;
                    }
                    if (!is_nil(result) && !is_array) {
                        result = result.reverse();
                    }
                    // case if (x ... y ...) second spread is not processed
                    // and (??? . x) last symbol
                    // by ellipsis transformation
                    if (is_pair(expr.cdr)) {
                        if (is_pair(expr.cdr.cdr) ||
                            expr.cdr.cdr instanceof LSymbol) {
                            const node = traverse(expr.cdr.cdr, state);
                            log({node});
                            if (is_null) {
                                return node;
                            }
                            if (is_nil(result)) {
                                result = node;
                            } else {
                                result.append(node);
                            }
                            log({result, node});
                        }
                    }
                    log('<<<< 2');
                    log({ result });
                    return result;
                }
            }
            if (is_array) {
                // A vector literal with no `x ...` repetition at THIS position
                // (those are handled by the ellipsis branches above). Transcribe
                // the first element and recurse on the rest of the vector - so a
                // later ellipsis, e.g. #(a b ...), still expands - then rebuild a
                // vector. The Pair reconstruction below is list-only and would
                // otherwise turn #(a) into the improper list (a . #void).
                const head = traverse(first, state);
                const tail = traverse(expr.slice(1), state);
                return [head].concat(tail);
            }
            const head = traverse(first, state);
            let rest;
            let is_syntax;
            if (!quoted && (first instanceof LSymbol)) {
                const value = scope.get(first, { throwError: false });
                is_syntax = value instanceof Macro &&
                    value.__name__ === 'syntax-rules';
            }
            if (is_syntax) {
                // transcribe the literals list like the rules (same rename
                // cache) so a literal that is an enclosing macro's pattern
                // variable is substituted, and free-identifier literals (e.g.
                // `else`) get the same gensym in the literals list and in the
                // patterns - the matcher then recognizes them by identity.
                if (expr.cdr.car instanceof LSymbol) {
                    // custom ellipsis: (syntax-rules ellipsis (literals) ...)
                    rest = new Pair(
                        traverse(expr.cdr.car, { disabled, in_syntax: true }),
                        new Pair(
                            traverse(expr.cdr.cdr.car, { disabled, in_syntax: true }),
                            traverse(expr.cdr.cdr.cdr, { disabled, in_syntax: true })
                        )
                    );
                } else {
                    rest = new Pair(
                        traverse(expr.cdr.car, { disabled, in_syntax: true }),
                        traverse(expr.cdr.cdr, { disabled, in_syntax: true })
                    );
                }
                log('REST >>>> ', rest);
            } else {
                rest = traverse(expr.cdr, state);
            }
            log({
                a: true,
                car: to_string(expr.car),
                cdr: to_string(expr.cdr),
                head: to_string(head),
                rest: to_string(rest)
            });
            return new Pair(
                head,
                rest
            );
        }
        if (expr instanceof LSymbol) {
            if (disabled && LSymbol.is(expr, ellipsis_symbol)) {
                return expr;
            }
            const symbols = Object.keys(bindings['...'].symbols);
            const name = expr.literal(); // TODO: slow
            if (symbols.includes(name)) {
                const msg = `missing ellipsis symbol next to name \`${name}'`;
                throw new Error(`syntax-rules: ${msg}`);
            }
            if (quoted) {
                return quoted_symbol(expr);
            }
            const value = transform(expr);
            if (typeof value !== 'undefined') {
                return value;
            }
        }
        return expr;
    }
    return traverse(expr, {});
}

// ----------------------------------------------------------------------
// :: Check for nullish values
// ----------------------------------------------------------------------
function is_null(value) {
    return is_undef(value) || is_nil(value) || value === null;
}
// ----------------------------------------------------------------------
function is_nil(value) {
    return value === nil;
}
// ----------------------------------------------------------------------
function is_function(o) {
    return typeof o === 'function' && typeof o.bind === 'function';
}
// ----------------------------------------------------------------------------
function is_regex(x) {
    return is_object(x) && x instanceof RegExp;
}
// ----------------------------------------------------------------------------
function is_value(obj) {
    return obj instanceof Value;
}
// ----------------------------------------------------------------------------
function is_directive(token) {
    return directives.includes(token);
}
// ----------------------------------------------------------------------------
function is_false(o) {
    return o === false || o === null;
}
// ----------------------------------------------------------------------------
function is_string(o) {
    return typeof o === 'string';
}
// ----------------------------------------------------------------------
function is_lambda(obj) {
    return obj && obj[__lambda__];
}
// ----------------------------------------------------------------------
function is_method(obj) {
    return obj && obj[__method__];
}
// ----------------------------------------------------------------------
function is_raw_lambda(fn) {
    return is_lambda(fn) && !fn[__prototype__] &&
        !is_method(fn) && !is_port_method(fn);
}
// ----------------------------------------------------------------------
function is_native_function(fn) {
    var native = Symbol.for('__native__');
    return is_function(fn) &&
        fn.toString().match(/\{\s*\[native code\]\s*\}/) &&
        ((fn.name.match(/^bound /) && fn[native] === true) ||
         (!fn.name.match(/^bound /) && !fn[native]));
}
// ----------------------------------------------------------------------------
function is_prototype(obj) {
    return obj &&
        typeof obj === 'object' &&
        obj.hasOwnProperty &&
        obj.hasOwnProperty("constructor") &&
        typeof obj.constructor === "function" &&
        obj.constructor.prototype === obj;
}
// ----------------------------------------------------------------------
function is_continuation(o) {
    return o instanceof Continuation;
}
// ----------------------------------------------------------------------
function is_context(o) {
    return o instanceof LambdaContext;
}
// ----------------------------------------------------------------------
function is_parameter(o) {
    return o instanceof Parameter;
}
// ----------------------------------------------------------------------
function is_array_method(x) {
    x = unbind(x);
    return array_methods.includes(x);
}
// ----------------------------------------------------------------------
function is_lips_function(x) {
    if (!is_function(x)) {
        return false;
    }
    if (is_lambda(x) || x.__doc__) {
        return true;
    }
    x = unbind(x);
    return lips_functions.includes(x);
}
// ----------------------------------------------------------------------
function is_pair(o) {
    return o instanceof Pair;
}
// ----------------------------------------------------------------------
function is_env(o) {
    return o instanceof Environment;
}
// ----------------------------------------------------------------------
function is_callable(o) {
    return is_function(o) || is_continuation(o) || is_parameter(o) || is_macro(o);
}
// ----------------------------------------------------------------------
function is_macro(o) {
    return o instanceof Macro || o instanceof SyntaxParameter;
}
// ----------------------------------------------------------------------
function is_promise(o) {
    if (o === null || typeof o !== 'object') {
        return false;
    }
    if (o instanceof Promise) {
        return true;
    }
    if (o instanceof QuotedPromise) {
        return false;
    }
    return is_function(o.then);
}
// ----------------------------------------------------------------------
function is_object(object) {
    if (!object) {
        return false;
    }
    return typeof object === 'object';
}
// ----------------------------------------------------------------------
function is_plain_object(object) {
    return is_object(object) && object.constructor === Object;
}
// ----------------------------------------------------------------------
// Function used to check if function should not get unboxed arguments,
// so you can call Object.getPrototypeOf for lips data types
// this is case, see dir function and #73
// ----------------------------------------------------------------------
function is_object_bound(obj) {
    return is_bound(obj) && obj[Symbol.for('__context__')] === Object;
}
// ----------------------------------------------------------------------
function is_bound(obj) {
    return !!(is_function(obj) && obj[__fn__]);
}
// ----------------------------------------------------------------------
function is_port(obj) {
    return obj instanceof InputPort || obj instanceof OutputPort;
}
// ----------------------------------------------------------------------
function is_port_method(obj) {
    if (is_function(obj)) {
        if (is_port(obj[__context__])) {
            return true;
        }
    }
    return false;
}
// ----------------------------------------------------------------------
function is_undef(value) {
    return typeof value === 'undefined';
}
// -------------------------------------------------------------------------
function get_proto(obj) {
    return Object.getPrototypeOf(obj);
}
// -------------------------------------------------------------------------
function is_iterator(obj, symbol) {
    return is_object(obj) && is_function(obj[symbol]);
}
// -------------------------------------------------------------------------
function is_instance(obj) {
    if (!is_object(obj)) {
        return false;
    }
    // __instance__ is read only for instances
    if (obj.__instance__) {
        obj.__instance__ = false;
        return obj.__instance__;
    }
    return false;
}
// -------------------------------------------------------------------------
function self_evaluated(obj) {
    var type = typeof obj;
    return ['string', 'function'].includes(type) ||
        is_plain_object(obj) ||
        typeof obj === 'symbol' ||
        obj instanceof QuotedPromise ||
        obj instanceof LSymbol ||
        obj instanceof LNumber ||
        obj instanceof LCharacter ||
        obj instanceof LString ||
        obj instanceof RegExp;
}
// -------------------------------------------------------------------------
function is_native(obj) {
    return obj && (obj instanceof LNumber ||
                   obj instanceof LString ||
                   obj instanceof LCharacter);
}
// -------------------------------------------------------------------------
function has_own_symbol(obj, symbol) {
    return is_object(obj) && symbol in Object.getOwnPropertySymbols(obj);
}
// ----------------------------------------------------------------------
// :: Function utilities
// ----------------------------------------------------------------------
function box(object) {
    // We only need to box lips data and arrays. Object don't need
    // to be boxed, but values from objects will be boxed when accessed.
    switch (typeof object) {
        case 'string':
            return LString(object);
        case 'bigint':
            return LNumber(object);
        case 'number':
            if (Number.isNaN(object)) {
                return nan;
            } else {
                return LNumber(object);
            }
    }
    return object;
}
// ----------------------------------------------------------------------
function map_object(object, fn) {
    const props = Object.getOwnPropertyNames(object);
    const symbols = Object.getOwnPropertySymbols(object);
    const result = {};
    props.concat(symbols).forEach(key => {
        const value = fn(object[key]);
        result[key] = value;
    });
    return result;
}
// ----------------------------------------------------------------------
function unbox(object) {
    if (is_native(object)) {
        return object.valueOf();
    }
    if (object instanceof Array) {
        return object.map(unbox);
    }
    if (object instanceof QuotedPromise) {
        delete object.then;
    }
    if (is_plain_object(object)) {
        return map_object(object, unbox);
    }
    return object;
}
// ----------------------------------------------------------------------
function patch_value(value, context, mark_cycles = true) {
    if (is_pair(value)) {
        // mark_cycles is skipped when the caller opted out via #!no-cycle - the
        // pair is still quoted, just not scanned for cycles (unsafe if it has any)
        if (mark_cycles) {
            value.mark_cycles();
        }
        return quote(value);
    }
    if (is_function(value)) {
        // original function can be restored using unbind function
        // only real JS function require to be bound
        if (context) {
            return bind(value, context);
        }
    }
    return box(value);
}
// ----------------------------------------------------------------------
// :: Function gets original function that was binded with props
// ----------------------------------------------------------------------
function unbind(obj) {
    if (is_bound(obj)) {
        return obj[__fn__];
    }
    return obj;
}
// ----------------------------------------------------------------------
// :: Function binds with context that can be optionally unbind
// :: get original function with unbind
// ----------------------------------------------------------------------
function bind(fn, context) {
    if (fn[Symbol.for('__bound__')]) {
        return fn;
    }
    const bound = fn.bind(context);
    const props = Object.getOwnPropertyNames(fn);
    for (var prop of props) {
        if (filter_fn_names(prop)) {
            try {
                bound[prop] = fn[prop];
            } catch (e) {
                // ignore error from express.js while accessing bodyParser
            }
        }
    }
    hidden_prop(bound, '__fn__', fn);
    hidden_prop(bound, '__context__', context);
    hidden_prop(bound, '__bound__', true);
    if (is_native_function(fn)) {
        hidden_prop(bound, '__native__', true);
    }
    if (is_plain_object(context) && is_lambda(fn)) {
        hidden_prop(bound, '__method__', true);
    }
    bound.valueOf = function() {
        return fn;
    };
    return bound;
}
// ----------------------------------------------------------------------
function lips_context(obj) {
    if (is_function(obj)) {
        var context = obj[__context__];
        if (context && (context === lips ||
                        (context.constructor &&
                         context.constructor.__class__))) {
            return true;
        }
    }
    return false;
}
// ----------------------------------------------------------------------
// Hidden props
// ----------------------------------------------------------------------
const __context__ = Symbol.for('__context__');
const __fn__ = Symbol.for('__fn__');
const __ref__ = Symbol.for('__ref__');
const __cycles__ = Symbol.for('__cycles__');
const __class__ = Symbol.for('__class__');
const __method__ = Symbol.for('__method__');
const __prototype__ = Symbol.for('__prototype__');
const __lambda__ = Symbol.for('__lambda__');
// ----------------------------------------------------------------------
// :: Function bind fn with context but it also move all props
// :: mostly used for Object function
// ----------------------------------------------------------------------
var exluded_names = ['name', 'length', 'caller', 'callee', 'arguments', 'prototype'];
function filter_fn_names(name) {
    return !exluded_names.includes(name);
}
// ----------------------------------------------------------------------
function enumerable(object, name, value) {
    Object.defineProperty(object, name, {
        value,
        configurable: true,
        enumerable: true
    });
}
// ----------------------------------------------------------------------
function hidden_prop(obj, name, value) {
    Object.defineProperty(obj, Symbol.for(name), {
        get: () => value,
        set: () => {},
        configurable: false,
        enumerable: false
    });
}
// ----------------------------------------------------------------------
function set_fn_length(fn, length) {
    try {
        if (!is_function(length)) {
            length = () => length;
        }
        Object.defineProperty(fn, 'length', {
            get: function() {
                return length();
            }
        });
        return fn;
    } catch (e) {
        // hack that create function with specific length should work for browsers
        // that don't support Object.defineProperty like old IE
        var args = new Array(length).fill(0).map((_, i) => 'a' + i).join(',');
        var wrapper = new Function(`f`, `return function(${args}) {
                return f.apply(this, arguments);
            };`);
        return wrapper(fn);
    }
}
// ----------------------------------------------------------------------
// :: function that return macro for let, let* and letrec
// ----------------------------------------------------------------------
function let_macro(name) {
    return Macro.defmacro(name, function(source, state) {
        const code = source.cdr;
        if (code.car instanceof LSymbol) {
            if (!(is_pair(code.cdr.car) || is_nil(code.cdr.car))) {
                throw new Error('let require list of pairs');
            }
            let params, args;
            if (is_nil(code.cdr.car)) {
                args = nil;
                params = nil;
            } else {
                params = code.cdr.car.map(pair => pair.car);
                args = code.cdr.car.map(pair => pair.cdr.car);
            }
            const env = state.env = state.env.inherit('let');
            state.object = hygiene([env], ['letrec', 'lambda'], function(letrec, lambda) {
                return Pair(
                    Pair.from_array([
                        letrec,
                        [[code.car, Pair(
                            lambda,
                            Pair(params, code.cdr.cdr))]],
                        code.car
                    ]),
                    args
                );
            });
            return state;
        }
        let i = 0;
        const star = name.endsWith('*');
        function new_env(env) {
            return env.inherit(star ? `${name} [${i++}]` : name);
        }
        // the environment where init expressions are evaluated: `let` uses the
        // outer/enclosing env, `letrec`/`let*` use the let scope.
        const outer_env = state.env;
        let env = new_env(state.env);
        const vars = code.car;
        let value = nil;
        const body = code.cdr;
        // reject duplicate binding names statically. This must NOT be done while
        // binding in the continuation below: a re-entrant continuation re-runs
        // the bindings and the (shared) env already holds them, which would
        // false-positive as a duplicate.
        const seen = new Set();
        for (let node = vars; is_pair(node); node = node.cdr) {
            if (is_pair(node.car)) {
                const vname = node.car.car.valueOf();
                if (seen.has(vname)) {
                    throw new Error(`Duplicated let variable ${node.car.car}`);
                }
                seen.add(vname);
            }
        }
        if (is_pair(vars) && is_pair(vars.car)) {
            value = vars.car.cdr.car;
        }
        state.cc = new Continuation(name, vars, source, state, function(state) {
            if (is_nil(this.__object__)) {
                state.cc = this.__continuation__;
                state.env = env;
                // dynamic scope: the bindings must be visible to functions
                // called from the body, so keep the dynamic env in sync
                if (state.use_dynamic) {
                    state.dynamic_env = env;
                }
                state.object = hygienic_begin([state.env], code.cdr);
            } else {
                if (name === 'let*') {
                    env = new_env(env);
                }
                const scope = env;
                const variable = this.__object__.car.car;
                scope.set(variable, state.object);
                const next = this.__object__.cdr;
                if (is_nil(next)) {
                    delete state.object;
                } else {
                    state.object = next.car.cdr.car;
                    // restore the env for the next init expression - evaluating
                    // the previous one may have left state.env in a called
                    // lambda's scope.
                    state.env = (name === 'let') ? outer_env : env;
                }
                this.__object__ = next;
            }
            state.ready = false;
        });
        if (name.startsWith('letrec')) {
            state.env = env;
        }
        state.object = value;
        state.ready = false;
        return state;
    });
}
// -------------------------------------------------------------------------
function parallel(name, fn) {
    return new Macro(name, function(source, { use_dynamic, error } = {}) {
        const code = source;
        const env = this;
        const dynamic_env = this;
        const results = [];
        let node = code;
        while (is_pair(node)) {
            results.push(evaluate(node.car, { env, dynamic_env, use_dynamic, error }));
            node = node.cdr;
        }
        var havePromises = results.filter(is_promise).length;
        if (havePromises) {
            return promise_all(results).then(fn.bind(this));
        } else {
            return fn.call(this, results);
        }
    });
}
// -------------------------------------------------------------------------
function guard_math_call(fn, ...args) {
    args.forEach(arg => {
        typecheck('', arg, 'number');
    });
    return fn(...args);
}
// ----------------------------------------------------------------------
function pipe(...fns) {
    fns.forEach((fn, i) => {
        typecheck('pipe', fn, 'function', i + 1);
    });
    return (...args) => {
        return fns.reduce((args, f) => [f.apply(this, args)], args)[0];
    };
}
// -------------------------------------------------------------------------
function compose(...fns) {
    fns.forEach((fn, i) => {
        typecheck('compose', fn, 'function', i + 1);
    });
    return pipe(...fns.reverse());
}
// -------------------------------------------------------------------------
function limit_math_op(n, fn) {
    // Direct wrapper instead of limit(n+1, curry(guard_math_call, fn)): the
    // math ops are only ever applied with all n args at once (variadic ops go
    // through reduce_math_op, which feeds the reducer exactly 2 values), so the
    // currying/partial-application machinery was never exercised - it just
    // allocated two closures + several arrays on every single arithmetic call
    // (a very hot path). This keeps the same behaviour (clamp to n args,
    // typecheck each as a number) with no per-call allocation.
    return function(...args) {
        if (args.length > n) {
            args.length = n;
        }
        for (let i = 0; i < args.length; i++) {
            typecheck('', args[i], 'number');
        }
        return fn(...args);
    };
}
// -------------------------------------------------------------------------
// :: some functional magic
// -------------------------------------------------------------------------
// plain arrows instead of curry(...): these are called once per operator
// definition, but currying them added no value and made binary_math_op(fn)
// (called per arithmetic op inside reduce_math_op / - / /) go through the
// allocation-heavy curry machinery
var single_math_op = fn => limit_math_op(1, fn);
var binary_math_op = fn => limit_math_op(2, fn);
// -------------------------------------------------------------------------
function reduce_math_op(fn, init = null) {
    // build the 2-arg reducer ONCE at operator-definition time instead of on
    // every call (this function is only called to define +, *, etc.)
    const reducer = binary_math_op(fn);
    return function(...args) {
        if (init !== null) {
            args = [init, ...args];
        }
        return args.reduce(reducer);
    };
}
// -------------------------------------------------------------------------
function curry(fn, ...init_args) {
    typecheck('curry', fn, 'function');
    var len = fn.length;
    return function() {
        var args = init_args.slice();
        // HACK: we use IIFE here to get rid of the name of the function.
        // The JavaScript is smart and add name property to a function
        // if it's assigned to a variable, with IIFE we can get rid of it.
        // we need this so the curried function display as #<procedure>
        const curried = (() => {
            return (...more_args) => {
                args = args.concat(more_args);
                if (args.length >= len) {
                    return fn.apply(this, args);
                } else {
                    return curried;
                }
            };
        })()
        return curried(...arguments);
    };
}
// -------------------------------------------------------------------------
// return function with limited number of arguments
function limit(n, fn) {
    typecheck('limit', fn, 'function', 2);
    return function(...args) {
        return fn(...args.slice(0, n));
    };
}
// -------------------------------------------------------------------------
// :: Character object representation
// -------------------------------------------------------------------------
function LCharacter(char) {
    if (typeof this !== 'undefined' && !(this instanceof LCharacter) ||
        typeof this === 'undefined') {
        return new LCharacter(char);
    }
    if (char instanceof LString) {
        char = char.valueOf();
    }
    var name;
    if (Array.from(char).length > 1) {
        // this is name
        char = char.toLowerCase();
        if (LCharacter.__names__[char]) {
            name = char;
            char = LCharacter.__names__[char];
        } else {
            // this should never happen
            // parser don't allow not defined named characters
            throw new Error('Internal: Unknown named character');
        }
    } else {
        name = LCharacter.__rev_names__[char];
    }
    enumerable(this, '__char__', char);
    if (name) {
        enumerable(this, '__name__', name);
    }
}
LCharacter.is = function(character, value) {
    return character instanceof LCharacter &&
        character.__char__ === value;
};
LCharacter.__names__ = characters;
LCharacter.__rev_names__ = {};
Object.keys(LCharacter.__names__).forEach(key => {
    var value = LCharacter.__names__[key];
    LCharacter.__rev_names__[value] = key;
});
LCharacter.prototype.toUpperCase = function() {
    return LCharacter(this.__char__.toUpperCase());
};
LCharacter.prototype.toLowerCase = function() {
    return LCharacter(this.__char__.toLowerCase());
};
LCharacter.prototype.toString = function() {
    return '#\\' + (this.__name__ || this.__char__);
};
LCharacter.prototype.valueOf = LCharacter.prototype.serialize = function() {
    return this.__char__;
};
// -------------------------------------------------------------------------
// :: String wrapper that handle copy and in place change
// -------------------------------------------------------------------------
function LString(string) {
    if (typeof this !== 'undefined' && !(this instanceof LString) ||
        typeof this === 'undefined') {
        return new LString(string);
    }
    if (string instanceof Array) {
        this.__string__ = string.map((x, i) => {
            typecheck('LString', x, 'character', i + 1);
            return x.toString();
        }).join('');
    } else {
        this.__string__ = string.valueOf();
    }
}
// -------------------------------------------------------------------------
{
    const ignore = ['length', 'constructor'];
    const _keys = Object.getOwnPropertyNames(String.prototype).filter(name => {
        return !ignore.includes(name);
    });
    const wrap = (fn) => function(...args) {
        return fn.apply(this.__string__, args);
    };
    for (let key of _keys) {
        LString.prototype[key] = wrap(String.prototype[key]);
    }
}
// -------------------------------------------------------------------------
LString.prototype[Symbol.iterator] = function*() {
    const chars = Array.from(this.__string__);
    for (const char of chars) {
        yield LCharacter(char);
    }
};
// -------------------------------------------------------------------------
LString.prototype.serialize = function() {
    return this.valueOf();
};
// -------------------------------------------------------------------------
LString.is = function(string, value) {
    return string instanceof LString &&
        string.__string__ === value;
};
// -------------------------------------------------------------------------
LString.isString = function(x) {
    return x instanceof LString || typeof x === 'string';
};
// -------------------------------------------------------------------------
LString.prototype.freeze = function() {
    const string = this.__string__;
    delete this.__string__;
    read_only(this, '__string__', string);
};
// -------------------------------------------------------------------------
LString.prototype.get = function(n) {
    typecheck('LString::get', n, 'number');
    return Array.from(this.__string__)[n.valueOf()];
};
// -------------------------------------------------------------------------
LString.prototype.cmp = function(string) {
    typecheck('LString::cmp', string, 'string');
    var a = this.valueOf();
    var b = string.valueOf();
    if (a < b) {
        return -1;
    } else if (a === b) {
        return 0;
    } else {
        return 1;
    }
};
// -------------------------------------------------------------------------
LString.prototype.lower = function() {
    return LString(this.__string__.toLowerCase());
};
// -------------------------------------------------------------------------
LString.prototype.upper = function() {
    return LString(this.__string__.toUpperCase());
};
// -------------------------------------------------------------------------
LString.prototype.set = function(n, char) {
    typecheck('LString::set', n, 'number');
    typecheck('LString::set', char, ['string', 'character']);
    n = n.valueOf();
    if (char instanceof LCharacter) {
        char = char.__char__;
    }
    var string = [];
    if (n > 0) {
        string.push(this.__string__.substring(0, n));
    }
    string.push(char);
    if (n < this.__string__.length - 1) {
        string.push(this.__string__.substring(n + 1));
    }
    this.__string__ = string.join('');
};
// -------------------------------------------------------------------------
Object.defineProperty(LString.prototype, 'length', {
    get: function() {
        return this.__string__.length;
    }
});
// -------------------------------------------------------------------------
LString.prototype.clone = function() {
    return LString(this.valueOf());
};
// -------------------------------------------------------------------------
LString.prototype.fill = function(char, start, end) {
    typecheck('LString::fill', char, ['string', 'character']);
    if (char instanceof LCharacter) {
        char = char.valueOf();
    }
    const arr = [...this.__string__];
    const len = arr.length;
    start ??= 0;
    end ??= len;
    const result = [];
    for (let i = 0; i < len; ++i) {
        if (i >= start && i < end) {
            result.push(char);
        } else {
            result.push(arr[i]);
        }
    }
    this.__string__ = result.join('');
};

// -------------------------------------------------------------------------
LString.prototype.copy = function(string, at, start, end) {
    const from = [...string.__string__];
    const to = [...this.__string__];
    const len = from.length;
    start ??= 0;
    end ??= len;
    const result = [];
    const copy = from.slice(start, end);
    for (let i = 0; i < len; ++i) {
        if (i >= at && i < copy.length + at) {
            result.push(copy[i - at]);
        } else {
            result.push(to[i]);
        }
    }
    this.__string__ = result.join('');
};
// -------------------------------------------------------------------------
// :: Number wrapper that handle BigNumbers
// -------------------------------------------------------------------------
function LNumber(n, force = false) {
    if (n instanceof LNumber) {
        return n;
    }
    if (typeof this !== 'undefined' && !(this instanceof LNumber) ||
        typeof this === 'undefined') {
        return new LNumber(n, force);
    }
    if (typeof n === 'undefined') {
        throw new Error('Invalid LNumber constructor call');
    }
    var _type = LNumber.getType(n);
    if (LNumber.types[_type]) {
        return LNumber.types[_type](n, force);
    }
    var parsable = n instanceof Array && LString.isString(n[0]) &&
        LNumber.isNumber(n[1]);
    if (n instanceof LNumber) {
        return LNumber(n.value);
    }
    if (!LNumber.isNumber(n) && !parsable) {
        throw new Error(`You can't create LNumber from ${type(n)}`);
    }
    // prevent infinite loop https://github.com/indutny/bn.js/issues/186
    if (n === null) {
        n = 0;
    }
    var value;
    if (parsable) {
        var [str, radix] = n;
        if (str instanceof LString) {
            str = str.valueOf();
        }
        if (radix instanceof LNumber) {
            radix = radix.valueOf();
        }
        var sign = str.match(/^([+-])/);
        var minus = false;
        if (sign) {
            str = str.replace(/^[+-]/, '');
            if (sign[1] === '-') {
                minus = true;
            }
        }
    }
    if (Number.isNaN(n)) {
        return LFloat(n);
    } else if (parsable && Number.isNaN(parseInt(str, radix))) {
        return nan;
    } else if (typeof BigInt !== 'undefined') {
        if (typeof n !== 'bigint') {
            if (parsable) {
                let prefix;
                // default number base (radix) supported by BigInt constructor
                switch (radix) {
                    case 8:
                        prefix = '0o';
                        break;
                    case 16:
                        prefix = '0x';
                        break;
                    case 2:
                        prefix = '0b';
                        break;
                    case 10:
                        prefix = '';
                        break;
                }
                if (typeof prefix === 'undefined') {
                    // non standard radix we convert by hand
                    var n_radix = BigInt(radix);
                    value = [...str].map((x, i) => {
                        return BigInt(parseInt(x, radix)) * pow(n_radix, BigInt(i));
                    }).reduce((a, b) => a + b);
                } else {
                    value = BigInt(prefix + str);
                }
            } else {
                value = BigInt(n);
            }
            if (minus) {
                value *= BigInt(-1);
            }
        } else {
            value = n;
        }
        return LBigInteger(value);
    } else if (typeof BN !== 'undefined' && !(n instanceof BN)) {
        if (n instanceof Array) {
            return LBigInteger(new BN(...n));
        }
        return LBigInteger(new BN(n));
    } else if (parsable) {
        this.constant(parseInt(str, radix), 'integer');
    } else {
        this.constant(n, 'integer');
    }
}

// -------------------------------------------------------------------------
LNumber._registry = new FinalizationRegistry(value => {
    LNumber._cache.delete(value);
});
LNumber._cache = new Map();
// -------------------------------------------------------------------------
LNumber.get = function (value) {
    if (LNumber._cache.has(value)) {
        const ref = LNumber._cache.get(value);
        const obj = ref.deref();
        if (obj) {
            return obj;
        }
    }

    const obj = new LNumber(value);
    LNumber._cache.set(value, new WeakRef(obj));

    LNumber._registry.register(obj, value);
    return obj;
};
// -------------------------------------------------------------------------
LNumber.prototype.dec = function(n) {
    this.constant(this.__value__ - n.__value__, this.__type__);
};

// -------------------------------------------------------------------------
LNumber.prototype.constant = function(value, type) {
    // plain assignment instead of enumerable()/defineProperty: this runs on
    // EVERY number constructed (every arithmetic result), and two
    // Object.defineProperty calls per number were ~6% of the recursion
    // benchmark. Numbers are still treated as immutable by convention - nothing
    // writes these fields except constant()/dec().
    this.__value__ = value;
    this.__type__ = type;
};
// -------------------------------------------------------------------------
LNumber.types = {
    float: function(n, force = false) {
        return new LFloat(n, force);
    },
    complex: function(n, force = false) {
        if (!LNumber.isComplex(n)) {
            n = { im: 0, re: n };
        }
        return new LComplex(n, force);
    },
    rational: function(n, force = false) {
        if (!LNumber.isRational(n)) {
            n = { num: n, denom: 1 };
        }
        return new LRational(n, force);
    }
};
// -------------------------------------------------------------------------
LNumber.prototype.exact_sqrt = function() {
    return LNumber(Math.floor(Math.sqrt(this.__value__)));
};
// -------------------------------------------------------------------------
LNumber.prototype.serialize = function() {
    return this.__value__;
};
// -------------------------------------------------------------------------
LNumber.prototype.isNaN = function() {
    return Number.isNaN(this.__value__);
};
// -------------------------------------------------------------------------
LNumber.prototype.gcd = function(b) {
    // ref: https://rosettacode.org/wiki/Greatest_common_divisor#JavaScript
    var a = this.abs();
    b = b.abs();
    // gcd(NaN, ...) is undefined; guarding here turns what would otherwise be an
    // infinite loop below (NaN.rem(NaN) is NaN, whose cmp(0) is never 0) into an
    // immediate error. The finite-input paths that build rationals guard NaN
    // earlier (see LComplex.factor / approxRatio); this is a backstop.
    if (a.isNaN() || b.isNaN()) {
        throw new Error('gcd: not defined for NaN');
    }
    if (b.cmp(a) === 1) {
        var temp = a;
        a = b;
        b = temp;
    }
    // gcd(a, 0) == a. After the swap `a` holds the larger magnitude, so a zero
    // `b` here means one operand was 0; without this guard the loop's first
    // `a.rem(b)` divides by zero. Hit e.g. when the integer 0 is coerced to the
    // rational 0/1 while evaluating `(+ 1/2 1/4)` (which folds starting from 0).
    if (b.cmp(0) === 0) {
        return a;
    }
    while (true) {
        a = a.rem(b);
        if (a.cmp(0) === 0) {
            return b;
        }
        b = b.rem(a);
        if (b.cmp(0) === 0) {
            return a;
        }
    }
};
// -------------------------------------------------------------------------
LNumber.isFloat = function isFloat(n) {
    return n instanceof LFloat || (Number(n) === n && n % 1 !== 0);
};
// -------------------------------------------------------------------------
LNumber.isNumber = function(n) {
    return n instanceof LNumber ||
        (LNumber.isNative(n) || LNumber.isBN(n));
};
// -------------------------------------------------------------------------
LNumber.isComplex = function(n) {
    if (!n) {
        return false;
    }
    var ret = n instanceof LComplex ||
        ((LNumber.isNumber(n.im) || LNumber.isRational(n.im) || Number.isNaN(n.im)) &&
         (LNumber.isNumber(n.re) || LNumber.isRational(n.re) || Number.isNaN(n.re)));
    return ret;
};
// -------------------------------------------------------------------------
LNumber.isRational = function(n) {
    if (!n) {
        return false;
    }
    return n instanceof LRational ||
        (LNumber.isNumber(n.num) && LNumber.isNumber(n.denom));
};
// -------------------------------------------------------------------------
LNumber.isInteger = function(n) {
    if (!(LNumber.isNative(n) || n instanceof LNumber)) {
        return false;
    }
    if (LNumber.isFloat(n)) {
        return false;
    }
    if (LNumber.isRational(n)) {
        return false;
    }
    if (LNumber.isComplex(n)) {
        return false;
    }
    return true;
};
// -------------------------------------------------------------------------
LNumber.isNative = function(n) {
    return typeof n === 'bigint' || typeof n === 'number';
};
// -------------------------------------------------------------------------
LNumber.isBigInteger = function(n) {
    return n instanceof LBigInteger || typeof n === 'bigint' ||
        LNumber.isBN(n);
};
// -------------------------------------------------------------------------
LNumber.isBN = function(n) {
    return typeof BN !== 'undefined' && n instanceof BN;
};
// -------------------------------------------------------------------------
LNumber.getArgsType = function(a, b) {
    if (a instanceof LFloat || b instanceof LFloat) {
        return LFloat;
    }
    if (a instanceof LBigInteger || b instanceof LBigInteger) {
        return LBigInteger;
    }
    return LNumber;
};
// -------------------------------------------------------------------------
LNumber.prototype.toString = function(radix) {
    if (Number.isNaN(this.__value__)) {
        return '+nan.0';
    }
    if (radix >= 2 && radix < 36) {
        return this.__value__.toString(radix);
    }
    return this.__value__.toString();
};
// -------------------------------------------------------------------------
LNumber.prototype.asType = function(n) {
    var _type = LNumber.getType(this);
    return LNumber.types[_type] ? LNumber.types[_type](n) : LNumber(n);
};
// -------------------------------------------------------------------------
LNumber.prototype.isBigNumber = function() {
    return typeof this.__value__ === 'bigint' ||
        typeof BN !== 'undefined' && !(this.value instanceof BN);
};
// -------------------------------------------------------------------------
['floor', 'ceil', 'round'].forEach(fn => {
    LNumber.prototype[fn] = function() {
        if (this.float || LNumber.isFloat(this.__value__)) {
            return LFloat(Math[fn](this.__value__));
        }
        return LNumber(Math[fn](this.valueOf()));
    };
});
// -------------------------------------------------------------------------
LNumber.prototype.valueOf = function() {
    if (LNumber.isNative(this.__value__)) {
        return Number(this.__value__);
    } else if (LNumber.isBN(this.__value__)) {
        return this.__value__.toNumber();
    }
};

// -------------------------------------------------------------------------
// Type coercion matrix
// -------------------------------------------------------------------------
const matrix = (function() {
    var i = (a, b) => [a, b];
    return {
        bigint: {
            bigint: i,
            float: (a, b) => [LFloat(a.valueOf(), true), b],
            rational: (a, b) => [{ num: a, denom: 1 }, b],
            complex: (a, b) => [{ im: 0, re: a }, b]
        },
        integer: {
            integer: i,
            float: (a, b) => [LFloat(a.valueOf(), true), b],
            rational: (a, b) => [{ num: a, denom: 1 }, b],
            complex: (a, b) => [{ im: 0, re: a }, b]
        },
        float: {
            bigint: (a, b) => [a, b && LFloat(b.valueOf(), true)],
            integer: (a, b) => [a, b && LFloat(b.valueOf(), true)],
            float: i,
            rational: (a, b) => [a, b && LFloat(b.valueOf(), true)],
            // a real number has an *exact* zero imaginary part, so subtracting an
            // exact imaginary keeps it exact, e.g.
            // (- 0.01 +1/10i) => 0.01-1/10i (not 0.01-0.1i).
            complex: (a, b) => [{ re: a, im: LNumber(0) }, b]
        },
        complex: {
            bigint: complex('bigint'),
            integer: complex('integer'),
            float: complex('float'),
            rational: complex('rational'),
            complex: (a, b) => {
                const [a_re, b_re] = LNumber.coerce(a.__re__, b.__re__);
                const [a_im, b_im] = LNumber.coerce(a.__im__, b.__im__);
                return [
                    { im: a_im, re: a_re },
                    { im: b_im, re: b_re }
                ];
            }
        },
        rational: {
            bigint: (a, b) => [a, b && { num: b, denom: 1 }],
            integer: (a, b) => [a, b && { num: b, denom: 1 }],
            float: (a, b) => [LFloat(a.valueOf()), b],
            rational: i,
            complex: (a, b) => {
                return [
                    {
                        im: coerce(a.__type__, b.__im__.__type__, 0)[0],
                        re: coerce(a.__type__, b.__re__.__type__, a)[0]
                    },
                    {
                        im: coerce(a.__type__, b.__im__.__type__, b.__im__)[0],
                        re: coerce(a.__type__, b.__re__.__type__, b.__re__)[0]
                    }
                ];
            }
        }
    };
    function complex(type) {
        return (a, b) => {
            return [
                {
                    im: coerce(type, a.__im__.__type__, 0, a.__im__)[1],
                    re: coerce(type, a.__re__.__type__, 0, a.__re__)[1]
                },
                {
                    im: coerce(type, a.__im__.__type__, 0, 0)[1],
                    re: coerce(type, b.__type__, 0, b)[1]
                }
            ];
        };
    }
})();
// -------------------------------------------------------------------------
function coerce(type_a, type_b, a, b) {
    return matrix[type_a][type_b](a, b);
}
// -------------------------------------------------------------------------
LNumber.coerce = function(a, b) {
    const a_type = LNumber.getType(a);
    const b_type = LNumber.getType(b);
    if (!matrix[a_type]) {
        throw new Error(`LNumber::coerce unknown lhs type ${a_type}`);
    } else if (!matrix[a_type][b_type]) {
        throw new Error(`LNumber::coerce unknown rhs type ${b_type}`);
    }
    var tmp = matrix[a_type][b_type](a, b);
    return tmp.map(n => LNumber(n, true));
};
// -------------------------------------------------------------------------
LNumber.prototype.coerce = function(n) {
    if (!(typeof n === 'number' || n instanceof LNumber)) {
        throw new Error(`LNumber: you can't coerce ${type(n)}`);
    }
    if (typeof n === 'number') {
        n = LNumber(n);
    }
    return LNumber.coerce(this, n);
};
// -------------------------------------------------------------------------
LNumber.getType = function(n) {
    if (n instanceof LNumber) {
        return n.__type__;
    }
    if (LNumber.isFloat(n)) {
        return 'float';
    }
    if (LNumber.isComplex(n)) {
        return 'complex';
    }
    if (LNumber.isRational(n)) {
        return 'rational';
    }
    if (typeof n === 'number') {
        return 'integer';
    }
    if ((typeof BigInt !== 'undefined' && typeof n !== 'bigint') ||
        (typeof BN !== 'undefined' && !(n instanceof BN))) {
        return 'bigint';
    }
};

// -------------------------------------------------------------------------
LNumber.prototype.isFloat = function() {
    return !!(LNumber.isFloat(this.__value__) || this.float);
};
// -------------------------------------------------------------------------
var mapping = {
    'add': '+',
    'sub': '-',
    'mul': '*',
    'div': '/',
    'rem': '%',
    'xor': '^',
    'or': '|',
    'and': '&',
    'neg': '~',
    'shl': '>>',
    'shr': '<<'
};
var rev_mapping = {};
Object.keys(mapping).forEach((key) => {
    rev_mapping[mapping[key]] = key;
    LNumber.prototype[key] = function(n) {
        return this.op(mapping[key], n);
    };
});
// -------------------------------------------------------------------------
LNumber._ops = {
    '*': function(a, b) {
        return a * b;
    },
    '+': function(a, b) {
        return a + b;
    },
    '-': function(a, b) {
        if (typeof b === 'undefined') {
            return -a;
        }
        return a - b;
    },
    '/': function(a, b) {
        return a / b;
    },
    '%': function(a, b) {
        return a % b;
    },
    '|': function(a, b) {
        return a | b;
    },
    '&': function(a, b) {
        return a & b;
    },
    '^': function(a, b) {
        return a ^ b;
    },
    '~': function(a) {
        return ~a;
    },
    '>>': function(a, b) {
        return a >> b;
    },
    '<<': function(a, b) {
        return a << b;
    }
};
// -------------------------------------------------------------------------
LNumber.prototype.op = function(op, n) {
    if (typeof n === 'undefined') {
        return LNumber(LNumber._ops[op](this.valueOf()));
    }
    if (typeof n === 'number') {
        n = LNumber(n);
    }
    if (Number.isNaN(this.__value__) && !LNumber.isComplex(n) ||
        !LNumber.isComplex(this) && Number.isNaN(n.__value__)) {
        return LNumber.NaN;
    }
    const [a, b] = this.coerce(n);
    if (a._op) {
        return a._op(op, b);
    }
    return LNumber(LNumber._ops[op](a, b));
};
// -------------------------------------------------------------------------
LNumber.prototype.sqrt = function() {
    var value = this.valueOf();
    if (this.cmp(0) < 0) {
        var im = Math.sqrt(-value);
        return LComplex({ re: 0, im });
    }
    return LNumber(Math.sqrt(value));
};
// -------------------------------------------------------------------------
var pow = function(a, b) {
    return Math.pow(a, b);
};
// -------------------------------------------------------------------------
// use native exponential operator if possible (it's way faster)
// -------------------------------------------------------------------------
try {
    var exp_op = new Function('a,b', 'return a ** b');
    if (exp_op(2, 2) === 4) {
        pow = exp_op;
    }
} catch (e) {
    // ignore
}
// -------------------------------------------------------------------------
LNumber.prototype.pow = function(n) {
    var value;
    const [a, b] = this.coerce(n);
    if (LNumber.isNative(a.__value__) && LNumber.isNative(b.__value__)) {
        value = pow(a.__value__, b.__value__);
    } else if (LNumber.isBN(a.__value__) && LNumber.isBN(b.__value__)) {
        value = this.__value__.pow(n.__value__);
    } else if (a.pow) {
        return a.pow(b);
    }
    return LNumber(value);
};
// -------------------------------------------------------------------------
LNumber.prototype.abs = function() {
    var value = this.__value__;
    if (LNumber.isNative(this.__value__)) {
        if (value < 0) {
            value = -value;
        }
    } else if (LNumber.isBN(value)) {
        value.iabs();
    }
    return new LNumber(value);
};
// -------------------------------------------------------------------------
LNumber.prototype.isOdd = function() {
    if (LNumber.isNative(this.__value__)) {
        if (this.isBigNumber()) {
            return abs(this.__value__) % BigInt(2) === BigInt(1);
        }
        if (this.__type__ === 'float') {
            throw new Error('Invalid number float');
        }
        return Math.abs(this.__value__) % 2 === 1;
    } else if (LNumber.isBN(this.__value__)) {
        return this.__value__.isOdd();
    }
    throw new Error(`Invalid number ${this.__type__}`);
};
// -------------------------------------------------------------------------
LNumber.prototype.isEven = function() {
    return !this.isOdd();
};
// -------------------------------------------------------------------------
// Numeric comparison must be EXACT. The normal arithmetic coercion widens an
// exact number to float, which silently loses precision and makes =,<,>
// incorrect and non-transitive (R7RS 6.2.6) -- e.g.
// (= 9007199254740992.0 9007199254740993) would be #t and (< 1 1/2)/(> 1 1/2)
// would both be #f. Instead every finite real is converted to an exact rational
// (BigInt numerator/denominator) and compared by cross multiplication; a float
// is lifted to its exact dyadic value rather than the exact side being rounded.
// -------------------------------------------------------------------------
function float_to_ratio(x) {
    // x: a finite JS double -> [BigInt numerator, BigInt denominator > 0] that
    // is exactly equal to x (every double is a dyadic rational).
    if (Number.isInteger(x)) {
        return [BigInt(x), 1n];
    }
    let num = x;
    let denom = 1n;
    // |x| < 2^52 here (larger doubles are integers), so num stays a safe integer.
    while (!Number.isInteger(num)) {
        num *= 2;
        denom *= 2n;
    }
    return [BigInt(num), denom];
}
// -------------------------------------------------------------------------
function lnumber_to_ratio(x) {
    // x: an LNumber holding a finite real -> [BigInt num, BigInt denom > 0].
    if (x instanceof LFloat) {
        return float_to_ratio(x.__value__);
    }
    if (x instanceof LRational) {
        let num = BigInt(x.__num__.__value__);
        let denom = BigInt(x.__denom__.__value__);
        if (denom < 0n) {
            num = -num;
            denom = -denom;
        }
        return [num, denom];
    }
    // integer / bigint
    return [BigInt(x.__value__), 1n];
}

// -------------------------------------------------------------------------
// comparison function where arguments are the same type
// -------------------------------------------------------------------------
function same_cmp(a, b) {
    function cmp(a, b) {
        if (Number.isNaN(a.__value__) || Number.isNaN(b.__value__)) {
            return NaN;
        }
        if (a.__value__ < b.__value__) {
            return -1;
        } else if (a.__value__ === b.__value__) {
            return 0;
        } else {
            return 1;
        }
    }
    if (a.__type__ === 'bigint') {
        if (LNumber.isNative(a.__value__)) {
            return cmp(a, b);
        } else if (LNumber.isBN(a.__value__)) {
            return this.__value__.cmp(b.__value__);
        }
    } else if (a instanceof LFloat) {
        return cmp(a, b);
    }
}

// -------------------------------------------------------------------------
LNumber.prototype.legacy_cmp = function(n) {
    const [a, b] = this.coerce(n);
    return same_cmp(a, b);
};

// -------------------------------------------------------------------------
LNumber.prototype.cmp = function(n) {
    if (!(n instanceof LNumber)) {
        n = LNumber(n);
    }
    const a_type = this.__type__;
    const b_type = n.__type__;
    // Fast paths for the two hottest same-representation cases.
    if (a_type === 'float' && b_type === 'float') {
        const av = this.__value__, bv = n.__value__;
        if (Number.isNaN(av) || Number.isNaN(bv)) {
            return NaN;
        }
        return av < bv ? -1 : (av > bv ? 1 : 0);
    }
    if (a_type === 'bigint' && b_type === 'bigint' &&
        typeof this.__value__ === 'bigint' && typeof n.__value__ === 'bigint') {
        const av = this.__value__, bv = n.__value__;
        return av < bv ? -1 : (av > bv ? 1 : 0);
    }
    // Complex, BN big numbers, or environments without BigInt keep the legacy
    // coercion-based comparison (unchanged behavior).
    if (a_type === 'complex' || b_type === 'complex' ||
        typeof BigInt === 'undefined' ||
        LNumber.isBN(this.__value__) || LNumber.isBN(n.__value__)) {
        return this.legacy_cmp(n);
    }
    // Only floats can be non-finite; handle NaN and +-inf before going exact.
    const a_nan = a_type === 'float' && Number.isNaN(this.__value__);
    const b_nan = b_type === 'float' && Number.isNaN(n.__value__);
    if (a_nan || b_nan) {
        return NaN;
    }
    const a_inf = a_type === 'float' && !Number.isFinite(this.__value__);
    const b_inf = b_type === 'float' && !Number.isFinite(n.__value__);
    if (a_inf || b_inf) {
        const as = a_inf ? Math.sign(this.__value__) : 0;
        const bs = b_inf ? Math.sign(n.__value__) : 0;
        return as < bs ? -1 : (as > bs ? 1 : 0);
    }
    // Exact comparison of two finite reals via cross multiplication.
    const [an, ad] = lnumber_to_ratio(this);
    const [bn, bd] = lnumber_to_ratio(n);
    const lhs = an * bd;
    const rhs = bn * ad;
    return lhs < rhs ? -1 : (lhs > rhs ? 1 : 0);
};
// -------------------------------------------------------------------------
// :: COMPLEX TYPE
// -------------------------------------------------------------------------
function LComplex(n, force = false) {
    if (typeof this !== 'undefined' && !(this instanceof LComplex) ||
        typeof this === 'undefined') {
        return new LComplex(n, force);
    }
    if (n instanceof LComplex) {
        return LComplex({ im: n.__im__, re: n.__re__ });
    }
    if (LNumber.isNumber(n) && force) {
        if (!force) {
            return Number(n);
        }
    } else if (!LNumber.isComplex(n)) {
        const msg = `Invalid constructor call for LComplex expect &(:im <num> :re <num>) \
object but got ${toString(n)}`;
        throw new Error(msg);
    }
    var im = n.im instanceof LNumber ? n.im : LNumber(n.im);
    var re = n.re instanceof LNumber ? n.re : LNumber(n.re);
    // A complex with a zero imaginary part is a real (R7RS), so collapse it to
    // `re` - but ONLY for user-facing construction. During internal coercion
    // (`force`) a real is lifted to a complex `{re, im: 0}` on purpose;
    // collapsing it there hands arithmetic a real where it expects a complex,
    // which corrupts complex `+`/`*` (and log/atanh through them).
    if (!force && im.cmp(0) === 0) {
        return re;
    }
    this.__im__ = im;
    this.__re__ = re;
    this.__type__ = 'complex';
}
// -------------------------------------------------------------------------
LComplex.prototype = Object.create(LNumber.prototype);
LComplex.prototype.constructor = LComplex;
// -------------------------------------------------------------------------
LComplex.prototype.abs = function() {
    return LNumber(this.modulus());
};
// -------------------------------------------------------------------------
LComplex.prototype.serialize = function() {
    return {
        re: this.__re__,
        im: this.__im__
    };
};
// -------------------------------------------------------------------------
LComplex.prototype.toRational = function(n) {
    let im = this.__im__, re = this.__re__;
    if (LNumber.isFloat(this.__im__)) {
        im = LFloat(this.__im__).toRational(n);
    }
    if (LNumber.isFloat(this.__re__)) {
        re = LFloat(this.__re__).toRational(n);
    }
    return LComplex({ im, re });
};
// -------------------------------------------------------------------------
LComplex.prototype.pow = function(n) {
    const cmp = n.cmp(0);
    if (n === 0) {
        return LNumber(1);
    }
    const angle = LNumber(Math.atan2(this.__im__.valueOf(), this.__re__.valueOf()));
    const magnitude = LNumber(this.modulus());
    if (LNumber.isComplex(n) && n.__im__.cmp(0) !== 0) {
        // Complex exponent of a complex numbers
        // equation taken from https://math.stackexchange.com/a/476998/31117
        let p = n.mul(Math.log(magnitude.valueOf())).add(LComplex.i.mul(angle).mul(n));
        if (!LNumber.isComplex(p)) {
            return LFloat(Math.E).pow(p);
        }
        const e = LFloat(Math.E).pow(p.__re__.valueOf());
        return LComplex({
            re: e.mul(Math.cos(p.__im__.valueOf())),
            im: e.mul(Math.sin(p.__im__.valueOf()))
        });
    }
    const positive = n.__re__.cmp(0) > 0;
    n = n.__re__.valueOf();
    if (LNumber.isInteger(n) && positive) {
        let result = this;
        while (--n) {
            result = result.mul(this);
        }
        return result;
    }
    // equation taken from Wikipedia:
    // https://w.wiki/97V3#Integer_and_fractional_exponents
    const r = magnitude.pow(n);
    const a = angle.mul(n);
    return LComplex({ re: r.mul(Math.cos(a)), im: r.mul(Math.sin(a)) });
};
// -------------------------------------------------------------------------
LComplex.prototype.add = function(n) {
    return this.complex_op('add', n, function(a_re, b_re, a_im, b_im) {
        return {
            re: a_re.add(b_re),
            im: a_im.add(b_im)
        };
    });
};
// -------------------------------------------------------------------------
// :: factor is used in / and modulus
// -------------------------------------------------------------------------
LComplex.prototype.factor = function() {
    const { __re__: re, __im__: im } = this;
    const re_float = re instanceof LFloat;
    const im_float = im instanceof LFloat;
    // fix rounding when calculating (/ 1.0 1/10+1/10i) by working with the
    // rational value of finite floats. A non-finite float (NaN/±inf) has no
    // rational value; toRational() would build a NaN/NaN LRational whose gcd
    // reduction loops forever -- e.g. (/ +nan.0+nan.0i +nan.0+nan.0i) used to
    // hang here. For those, fall back to plain float arithmetic (yields NaN).
    const finite = x => !(x instanceof LFloat) || Number.isFinite(x.valueOf());
    if ((re_float || im_float) && finite(re) && finite(im)) {
        const x = re_float ? re.toRational().mul(re.toRational()) : re.mul(re);
        const y = im_float ? im.toRational().mul(im.toRational()) : im.mul(im);
        return x.add(y);
    }
    return re.mul(re).add(im.mul(im));
};
// -------------------------------------------------------------------------
LComplex.prototype.modulus = function() {
    return this.factor().sqrt();
};
// -------------------------------------------------------------------------
LComplex.prototype.conjugate = function() {
    return LComplex({ re: this.__re__, im: this.__im__.sub() });
};
// -------------------------------------------------------------------------
LComplex.prototype.sqrt = function() {
    const r = this.modulus();
    // code based ok Kawa Scheme source code (file DComplex.java)
    // Copyright (c) 1997  Per M.A. Bothner.
    // Released under MIT License
    let re, im;
    if (r.cmp(0) === 0) {
        re = im = r;
    } else if (this.__re__.cmp(0) === 1) {
        re = LFloat(0.5).mul(r.add(this.__re__)).sqrt();
        im = this.__im__.div(re).div(2);
    } else {
        im = LFloat(0.5).mul(r.sub(this.__re__)).sqrt();
        if (this.__im__.cmp(0) === -1) {
            im = im.sub();
        }
        re = this.__im__.div(im).div(2);
    }
    return LComplex({ im, re });
};
// -------------------------------------------------------------------------
LComplex.prototype.div = function(n) {
    if (LNumber.isNumber(n) && !LNumber.isComplex(n)) {
        if (!(n instanceof LNumber)) {
            n = LNumber(n);
        }
        const re = this.__re__.div(n);
        const im = this.__im__.div(n);
        return LComplex({ re, im });
    } else if (!LNumber.isComplex(n)) {
        throw new Error('[LComplex::div] Invalid value');
    }
    // dividing two complex numbers mixes the real/imaginary parts (via the
    // conjugate), so the result is exact only when *every* component of both
    // operands is exact; otherwise exactness is contagious and the whole result
    // is inexact, e.g. (/ 1 1/2+1.0i) => 0.4-0.8i (not the exact 2/5-0.8i).
    // factor() deliberately works with exact rationals for precision, so we
    // force the result back to inexact here when any input was inexact.
    const has_float = z => z.__re__ instanceof LFloat || z.__im__ instanceof LFloat;
    const inexact = has_float(this) || has_float(n);
    const to_inexact = x => inexact ? LFloat(x.valueOf(), true) : x;
    if (this.cmp(n) === 0) {
        const [ a, b ] = this.coerce(n);
        const ret = a.__im__.div(b.__im__);
        return to_inexact(ret.coerce(b.__re__)[0]);
    }
    const [ a, b ] = this.coerce(n);
    const denom = b.factor();
    const conj = b.conjugate();
    const num = a.mul(conj);
    if (!LNumber.isComplex(num)) {
        return to_inexact(num.div(denom));
    }
    const re = to_inexact(num.__re__.op('/', denom));
    const im = to_inexact(num.__im__.op('/', denom));
    return LComplex({ re, im });
};
// -------------------------------------------------------------------------
LComplex.prototype.sub = function(n) {
    return this.complex_op('sub', n, function(a_re, b_re, a_im, b_im) {
        return {
            re: a_re.sub(b_re),
            im: a_im.sub(b_im)
        };
    });
};
// -------------------------------------------------------------------------
LComplex.prototype.mul = function(n) {
    return this.complex_op('mul', n, function(a_re, b_re, a_im, b_im) {
        var ret = {
            re: a_re.mul(b_re).sub(a_im.mul(b_im)),
            im: a_re.mul(b_im).add(b_re.mul(a_im))
        };
        return ret;
    });
};
// -------------------------------------------------------------------------
LComplex.prototype.complex_op = function(name, n, fn) {
    const calc = (re, im) => {
        var result = fn(this.__re__, re, this.__im__, im);
        if ('im' in result && 're' in result) {
            if (result.im.cmp(0) === 0) {
                return result.re;
            }
            return LComplex(result, true);
        }
        return result;
    };
    if (typeof n === 'undefined') {
        return calc();
    }
    if (LNumber.isNumber(n) && !LNumber.isComplex(n)) {
        if (!(n instanceof LNumber)) {
            n = LNumber(n);
        }
        const im = n.asType(0);
        n = { __im__: im, __re__: n };
    } else if (!LNumber.isComplex(n)) {
        throw new Error(`[LComplex::${name}] Invalid value`);
    }
    var re = n.__re__ instanceof LNumber ? n.__re__ : this.__re__.asType(n.__re__);
    var im = n.__im__ instanceof LNumber ? n.__im__ : this.__im__.asType(n.__im__);
    return calc(re, im);
};
// -------------------------------------------------------------------------
LComplex._op = {
    '+': 'add',
    '-': 'sub',
    '*': 'mul',
    '/': 'div'
};
// -------------------------------------------------------------------------
LComplex.prototype._op = function(op, n) {
    const fn = LComplex._op[op];
    return this[fn](n);
};
// -------------------------------------------------------------------------
LComplex.prototype.cmp = function(n) {
    const [a, b] = this.coerce(n);
    const [re_a, re_b] = a.__re__.coerce(b.__re__);
    const re_cmp = re_a.cmp(re_b);
    if (re_cmp !== 0) {
        return re_cmp;
    } else {
        const [im_a, im_b] = a.__im__.coerce(b.__im__);
        return im_a.cmp(im_b);
    }
};
// -------------------------------------------------------------------------
LComplex.prototype.valueOf = function() {
    return [this.__re__, this.__im__].map(x => x.valueOf());
};
// -------------------------------------------------------------------------
LComplex.prototype.toString = function() {
    var result;
    if (this.__re__.cmp(0) !== 0) {
        result = [to_string(this.__re__)];
    } else {
        result = [];
    }
    // NaN and inf already have sign
    var im = this.__im__.valueOf();
    var inf = [Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY].includes(im);
    var im_str = to_string(this.__im__);
    if (!inf && !Number.isNaN(im)) {
        var zero_check = this.__im__.cmp(0);
        if (zero_check < 0 || (zero_check === 0 && this.__im__._minus)) {
            result.push('-');
        } else {
            result.push('+');
        }
        im_str = im_str.replace(/^-/, '');
    }
    result.push(im_str);
    result.push('i');
    return result.join('');
};
// -------------------------------------------------------------------------
// :: FLOAT TYPE
// -------------------------------------------------------------------------
function LFloat(n) {
    if (typeof this !== 'undefined' && !(this instanceof LFloat) ||
        typeof this === 'undefined') {
        return new LFloat(n);
    }
    if (!LNumber.isNumber(n)) {
        throw new Error('Invalid constructor call for LFloat');
    }
    if (n instanceof LNumber) {
        return LFloat(n.valueOf());
    }
    if (typeof n === 'number') {
        if (Object.is(n, -0)) {
            Object.defineProperty(this, '_minus', {
                value: true
            });
        }
        this.constant(n, 'float');
    }
}
// -------------------------------------------------------------------------
LFloat.prototype = Object.create(LNumber.prototype);
LFloat.prototype.constructor = LFloat;
// -------------------------------------------------------------------------
LFloat.prototype.toString = function(radix) {
    if (this.__value__ === Number.NEGATIVE_INFINITY) {
        return '-inf.0';
    }
    if (this.__value__ === Number.POSITIVE_INFINITY) {
        return '+inf.0';
    }
    if (Number.isNaN(this.__value__)) {
        return '+nan.0';
    }
    radix &&= radix.valueOf();
    var str = this.__value__.toString(radix);
    if (!str.match(/e[+-]?[0-9]+$/i)) {
        // compatibility with other scheme implementation
        // In JavaScript scientific notation starts from 6 zeros
        // in Kawa and Gauche it starts from 3 zeros
        const number = str.replace(/^-/, '');
        const sign = this.__value__ < 0 ? '-' : '';
        if (str.match(/^-?0\.0{3}/)) {
            const exponent = number.match(/^[.0]+/g)[0].length - 1;
            const value = number.replace(/^[.0]+/, '').replace(/^([0-9a-f])/i, '$1.');
            return `${sign}${value}e-${exponent.toString(radix)}`;
        }
        // big numbers need decimal point shift to have on number
        // before the decimal point
        if (str.match(/^-?[0-9a-f]{7,}\.?/i)) {
            const exponent = number.match(/^[0-9a-f]+/ig)[0].length - 1;
            const value = number
                  .replace(/\./, '')
                  .replace(/^([0-9a-f])/i, '$1.')
                  .replace(/0+$/, '')
                  .replace(/\.$/, '.0');
            return `${sign}${value}e+${exponent.toString(radix)}`;
        }
        if (!LNumber.isFloat(this.__value__)) {
            var result = str + '.0';
            return this._minus ? ('-' + result) : result;
        }
    }
    return str.replace(/^([0-9]+)e/, '$1.0e');
};
// -------------------------------------------------------------------------
LFloat.prototype._op = function(op, n) {
    if (n instanceof LNumber) {
        n = n.__value__;
    }
    const fn = LNumber._ops[op];
    if (op === '/' && this.__value__ === 0 && n === 0) {
        return NaN;
    }
    return LFloat(fn(this.__value__, n), true);
};
// -------------------------------------------------------------------------
// same approximation as in guile scheme
// -------------------------------------------------------------------------
LFloat.prototype.toRational = function(n = null) {
    if (n === null) {
        return toRational(this.__value__.valueOf());
    }
    return approxRatio(n.valueOf())(this.__value__.valueOf());
};
// -------------------------------------------------------------------------
LFloat.prototype.sqrt = function() {
    var value = this.valueOf();
    if (this.cmp(0) < 0) {
        var im = LFloat(Math.sqrt(-value));
        return LComplex({ re: 0, im });
    }
    return LFloat(Math.sqrt(value));
};
// -------------------------------------------------------------------------
LFloat.prototype.abs = function() {
    var value = this.valueOf();
    if (value < 0) {
        value = -value;
    }
    return LFloat(value);
};
// -------------------------------------------------------------------------
LFloat.prototype.serialize = LFloat.prototype.toString;
// -------------------------------------------------------------------------
// ref: https://rosettacode.org/wiki/Convert_decimal_number_to_rational
// -------------------------------------------------------------------------
var toRational = approxRatio(1e-10);
function approxRatio(eps) {
    return function(n) {
        // NaN/±inf have no exact rational value; without this guard the code
        // below builds a NaN/NaN (or infinite) LRational whose gcd reduction
        // either loops forever or overflows the stack -- e.g. (exact +nan.0)
        // and (exact +inf.0).
        if (!Number.isFinite(n)) {
            throw new Error(`Cannot convert ${n} to exact (no rational representation)`);
        }
        const gcde = (e, x, y) => {
                const _gcd = (a, b) => (b < e ? a : _gcd(b, a % b));
                if (Number.isNaN(x) || Number.isNaN(y)) {
                    return NaN;
                }
                return _gcd(Math.abs(x), Math.abs(y));
            },
            c = gcde(eps ? eps : (1 / 10000), 1, n);
        return LRational({ num: Math.floor(n / c), denom: Math.floor(1 / c) });
    };
}
// -------------------------------------------------------------------------
// :: Source: Kawa gnu.math.RatNum.java
// :: This algorithm is by Alan Bawden. It has been transcribed
// :: with permission from Kawa copyright M.A. Bothner.
// :: which was transcribed from from C-Gambit, copyright Marc Feeley.
// -------------------------------------------------------------------------
function rationalize(x, y) {
    var a = x.sub(y);
    var b = x.add(y);
    var result;
    if (a.cmp(b) > 0) {
        result = simplest_rational2(b, a);
    } else if (b.cmp(a) <= 0) {
        result = a;
    } else if (a.cmp(0) > 0) {
        result = simplest_rational2(a, b);
    } else if (y.cmp(0) < 0) {
        result = LNumber(simplest_rational2(b.sub(), a.sub())).sub();
    } else {
        result = LNumber(0);
    }
    if (LNumber.isFloat(y) || LNumber.isFloat(x)) {
        return LFloat(result);
    }
    return result;
}
// -------------------------------------------------------------------------
function simplest_rational2(x, y) {
    var fx = LNumber(x).floor();
    var fy = LNumber(y).floor();
    if (x.cmp(fx) < 1) {
        return fx;
    } else if (fx.cmp(fy) === 0) {
        var n = LNumber(1).div(y.sub(fy));
        var d = LNumber(1).div(x.sub(fx));
        return fx.add(LNumber(1).div(simplest_rational2(n, d)));
    } else {
        return fx.add(LNumber(1));
    }
}
// -------------------------------------------------------------------------
function LRational(n, force = false) {
    if (typeof this !== 'undefined' && !(this instanceof LRational) ||
        typeof this === 'undefined') {
        return new LRational(n, force);
    }
    if (!LNumber.isRational(n)) {
        throw new Error('Invalid constructor call for LRational');
    }
    var num, denom;
    if (n instanceof LRational) {
        num = LNumber(n.__num__);
        denom = LNumber(n.__denom__);
    } else {
        num = LNumber(n.num);
        denom = LNumber(n.denom);
    }
    if (!force && denom.cmp(0) !== 0) {
        var is_integer = num.op('%', denom).cmp(0) === 0;
        if (is_integer) {
            return LNumber(num.div(denom));
        }
    }
    const gcd = num.gcd(denom);
    if (gcd.cmp(1) !== 0) {
        num = num.div(gcd);
        if (num instanceof LRational) {
            num = LNumber(num.valueOf(true));
        }
        denom = denom.div(gcd);
        if (denom instanceof LRational) {
            denom = LNumber(denom.valueOf(true));
        }
    }
    this.__num__ = num;
    this.__denom__ = denom;
    this.__type__ = 'rational';
}
// -------------------------------------------------------------------------
LRational.prototype = Object.create(LNumber.prototype);
LRational.prototype.constructor = LRational;
// -------------------------------------------------------------------------
LRational.prototype.serialize = function() {
    return {
        num: this.__num__,
        denom: this.__denom__
    };
};
// -------------------------------------------------------------------------
LRational.prototype.pow = function(n) {
    if (LNumber.isRational(n)) {
        // nth root
        return LNumber(pow(this.valueOf(), n.valueOf()));
    }
    var cmp = n.cmp(0);
    if (cmp === 0) {
        return LNumber(1);
    }
    if (cmp === -1) {
        n = n.sub();
        var num = this.__denom__.pow(n);
        var denom = this.__num__.pow(n);
        return LRational({ num, denom });
    }
    var result = this;
    n = n.valueOf();
    while (n > 1) {
        result = result.mul(this);
        n--;
    }
    return result;
};
// -------------------------------------------------------------------------
LRational.prototype.sqrt = function() {
    const num = this.__num__.sqrt();
    const denom = this.__denom__.sqrt();
    if (num instanceof LFloat || denom instanceof LFloat) {
        return num.div(denom);
    }
    return LRational({ num, denom });
};
// -------------------------------------------------------------------------
LRational.prototype.abs = function() {
    var num = this.__num__;
    var denom = this.__denom__;
    if (num.cmp(0) === -1) {
        num = num.sub();
    }
    if (denom.cmp(0) !== 1) {
        denom = denom.sub();
    }
    return LRational({ num, denom });
};
// -------------------------------------------------------------------------
LRational.prototype.toString = function() {
    const minus = this.cmp(0) < 0;
    if (minus) {
        if (this.__num__.abs().cmp(this.__denom__.abs()) === 0) {
            return this.__num__.toString();
        }
    } else if (this.__num__.cmp(this.__denom__) === 0) {
        return this.__num__.toString();
    }
    return this.__num__.toString() + '/' + this.__denom__.toString();
};
// -------------------------------------------------------------------------
LRational.prototype.valueOf = function(exact) {
    if (this.__denom__.cmp(0) === 0) {
        if (this.__num__.cmp(0) < 0) {
            return Number.NEGATIVE_INFINITY;
        }
        return Number.POSITIVE_INFINITY;
    }
    if (exact) {
        const num = this.__num__.__value__;
        const denom = this.__denom__.__value__;
        return LNumber(LNumber._ops['/'](num, denom));
    }
    return LFloat(this.__num__.valueOf()).div(this.__denom__.valueOf());
};
// -------------------------------------------------------------------------
LRational.prototype._rem_quot = function() {
    const num = this.__num__.__value__;
    const denom = this.__denom__.__value__;
    const quotient = LNumber._ops['/'](num, denom);
    const remainder = LNumber._ops['%'](num, denom);
    return { remainder, quotient };
};
// -------------------------------------------------------------------------
LRational.prototype.floor = function() {
    const num = this.__num__.__value__;
    const denom = this.__denom__.__value__;
    if (LNumber.isNative(num) && LNumber.isNative(denom)) {
        const { remainder, quotient } = this._rem_quot();
        if (quotient < 0 && remainder !== 0) {
            if (LNumber.isBigInteger(quotient)) {
                return LNumber(quotient - 1n);
            }
            return LNumber(quotient - 1);
        }
        return LNumber(quotient);
    }
    return LNumber(Math.floor(this.valueOf()));
};
// -------------------------------------------------------------------------
LRational.prototype.round = function() {
    const num = this.__num__.__value__;
    const denom = this.__denom__.__value__;
    if (LNumber.isNative(num) && LNumber.isNative(denom)) {
        // R7RS: round to the nearest integer, ties to even. Work with a
        // positive denominator and a FLOOR remainder r in [0, denom), then
        // round up when 2r > denom, or - on an exact tie (2r == denom) - when
        // the floor is odd.
        const big = typeof num === 'bigint' || typeof denom === 'bigint';
        if (big) {
            let n = BigInt(num), d = BigInt(denom);
            if (d < 0n) { n = -n; d = -d; }
            let q = n / d;
            let r = n - q * d;
            if (r < 0n) { q -= 1n; r += d; }
            const twice = r * 2n;
            if (twice > d || (twice === d && (q % 2n !== 0n))) {
                q += 1n;
            }
            return LNumber(q);
        }
        let n = num, d = denom;
        if (d < 0) { n = -n; d = -d; }
        let q = Math.trunc(n / d);
        let r = n - q * d;
        if (r < 0) { q -= 1; r += d; }
        const twice = r * 2;
        if (twice > d || (twice === d && (q % 2 !== 0))) {
            q += 1;
        }
        return LNumber(q);
    }
    return LNumber(Math.round(this.valueOf()));
};
// -------------------------------------------------------------------------
LRational.prototype.ceil = function() {
    const num = this.__num__.__value__;
    const denom = this.__denom__.__value__;
    if (LNumber.isNative(num) && LNumber.isNative(denom)) {
        const { remainder, quotient } = this._rem_quot();
        if (quotient > 0 && remainder !== 0) {
            if (LNumber.isBigInteger(quotient)) {
                return LNumber(quotient + 1n);
            }
            return LNumber(quotient + 1);
        }
        return LNumber(quotient);
    }
    return LNumber(Math.ceil(this.valueOf()));
};
// -------------------------------------------------------------------------
LRational.prototype.mul = function(n) {
    if (!(n instanceof LNumber)) {
        n = LNumber(n); // handle (--> 1/2 (mul 2))
    }
    if (LNumber.isRational(n)) {
        var num = this.__num__.mul(n.__num__);
        var denom = this.__denom__.mul(n.__denom__);
        return LRational({ num, denom });
    }
    const [a, b] = LNumber.coerce(this, n);
    return a.mul(b);
};
// -------------------------------------------------------------------------
LRational.prototype.div = function(n) {
    if (!(n instanceof LNumber)) {
        n = LNumber(n); // handle (--> 1/2 (div 2))
    }
    if (LNumber.isRational(n)) {
        var num = this.__num__.mul(n.__denom__);
        var denom = this.__denom__.mul(n.__num__);
        return LRational({ num, denom });
    }
    const [a, b] = LNumber.coerce(this, n);
    const ret = a.div(b);
    return ret;
};
// -------------------------------------------------------------------------
LRational.prototype._op = function(op, n) {
    return this[rev_mapping[op]](n);
};
// -------------------------------------------------------------------------
LRational.prototype.sub = function(n) {
    if (typeof n === 'undefined') {
        return this.mul(-1);
    }
    if (!(n instanceof LNumber)) {
        n = LNumber(n); // handle (--> 1/2 (sub 1))
    }
    if (LNumber.isRational(n)) {
        var num = n.__num__.sub();
        var denom = n.__denom__;
        return this.add(LRational({ num, denom }));
    }
    if (!(n instanceof LNumber)) {
        n = LNumber(n).sub();
    } else {
        n = n.sub();
    }
    const [a, b] = LNumber.coerce(this, n);
    return a.add(b);
};
// -------------------------------------------------------------------------
LRational.prototype.add = function(n) {
    if (!(n instanceof LNumber)) {
        n = LNumber(n); // handle (--> 1/2 (add 1))
    }
    if (LNumber.isRational(n)) {
        const a_denom = this.__denom__;
        const b_denom = n.__denom__;
        const a_num = this.__num__;
        const b_num = n.__num__;
        let denom, num;
        if (a_denom !== b_denom) {
            num = b_denom.mul(a_num).add(b_num.mul(a_denom));
            denom = a_denom.mul(b_denom);
        } else {
            num = a_num.add(b_num);
            denom = a_denom;
        }
        return LRational({ num, denom });
    }
    if (LNumber.isFloat(n)) {
        return LFloat(this.valueOf()).add(n);
    }
    const [a, b] = LNumber.coerce(this, n);
    return a.add(b);
};
// -------------------------------------------------------------------------
function LBigInteger(n) {
    if (typeof this !== 'undefined' && !(this instanceof LBigInteger) ||
        typeof this === 'undefined') {
        return new LBigInteger(n);
    }
    if (n instanceof LBigInteger) {
        return LBigInteger(n.__value__);
    }
    if (!LNumber.isBigInteger(n)) {
        throw new Error('Invalid constructor call for LBigInteger');
    }
    this.constant(n, 'bigint');
}
// -------------------------------------------------------------------------
LBigInteger.prototype = Object.create(LNumber.prototype);
LBigInteger.prototype.constructor = LBigInteger;
LBigInteger.prototype._native = typeof BN !== 'undefined';
// -------------------------------------------------------------------------
LBigInteger.bn_op = {
    '+': 'iadd',
    '-': 'isub',
    '*': 'imul',
    '/': 'idiv',
    '%': 'imod',
    '|': 'ior',
    '&': 'iand',
    '^': 'ixor',
    '~': 'inot',
    '<<': 'ishrn',
    '>>': 'ishln'
};
LBigInteger.prototype.serialize = function() {
    return this.__value__.toString();
};
// -------------------------------------------------------------------------
LBigInteger.prototype._op = function(op, n) {
    if (typeof n === 'undefined') {
        if (LNumber.isBN(this.__value__)) {
            op = LBigInteger.bn_op[op];
            return LBigInteger(this.__value__.clone()[op]());
        }
        return LBigInteger(LNumber._ops[op](this.__value__));
    }
    if (LNumber.isBN(this.__value__) && LNumber.isBN(n.__value__)) {
        op = LBigInteger.bn_op[op];
        return LBigInteger(this.__value__.clone()[op](n));
    }
    const ret = LNumber._ops[op](this.__value__, n.__value__);
    if (op === '/') {
        var is_integer = this.op('%', n).cmp(0) === 0;
        if (is_integer) {
            return LNumber(ret);
        }
        return LRational({ num: this, denom: n });
    }
    // use native calculation because it's real bigint value
    return LBigInteger(ret);
};
// -------------------------------------------------------------------------
LBigInteger.sqrt = function(n) {
    // integer square root (floor), Newton's method. The classic monotone
    // descent starting from x = n: it strictly decreases while y < x and stops
    // at floor(sqrt n). The previous variant seeded x0 = 1 and used an
    // oscillation guard `x0 !== x1 - 1`; for n = 4 that fired on the very first
    // step (x0 = 1, x1 = 2) and returned 1 instead of 2.
    if (n < 2n) {
        return n;
    }
    let x = n;
    let y = (x + 1n) >> 1n;
    while (y < x) {
        x = y;
        y = (x + n / x) >> 1n;
    }
    return x;
};
// -------------------------------------------------------------------------
LBigInteger.prototype.exact_sqrt = function() {
    let value = this.__value__;
    if (LNumber.isNative(value)) {
        return LBigInteger(LBigInteger.sqrt(this.__value__));
    }
};
// -------------------------------------------------------------------------
LBigInteger.prototype.sqrt = function() {
    var value;
    var minus = this.cmp(0) < 0;
    if (LNumber.isNative(this.__value__)) {
        value = Math.sqrt(minus ? -this.valueOf() : this.valueOf());
    } else if (LNumber.isBN(this.__value__)) {
        value = minus ? this.__value__.neg().sqrt() : this.__value__.sqrt();
    }
    if (minus) {
        return LComplex({ re: 0, im: value });
    }
    return LNumber(value);
};
// -------------------------------------------------------------------------
LNumber.NaN = LNumber(NaN);
LComplex.i = LComplex({ im: 1, re: 0 });
// -------------------------------------------------------------------------
// :: Port abstraction - read should be a function that return next line
// -------------------------------------------------------------------------
function InputPort(read, env = global_env) {
    if (typeof this !== 'undefined' && !(this instanceof InputPort) ||
        typeof this === 'undefined') {
        return new InputPort(read);
    }
    typecheck('InputPort', read, 'function');
    read_only(this, '__type__', text_port);
    var parser;
    Object.defineProperty(this, '__parser__', {
        enumerable: true,
        get: function() {
            return parser;
        },
        set: function(value) {
            typecheck('InputPort::__parser__', value, 'parser');
            parser = value;
        }
    });
    this._read = read;
    this._with_parser = this._with_init_parser.bind(this, async () => {
        if (!this.char_ready()) {
            const line = await this._read();
            parser = new Parser({ env });
            parser.prepare(line);
        }
        return this.__parser__;
    });
    this.char_ready = function() {
        return !!this.__parser__ && this.__parser__.__lexer__.peek() !== eof;
    };
    this._make_defaults();
}
InputPort.prototype._make_defaults = function() {
    this.read = this._with_parser((parser) => {
        return parser.read_object();
    });
    this.read_line = this._with_parser((parser) => {
        return parser.__lexer__.read_line();
    });
    this.read_char = this._with_parser((parser) => {
        return parser.__lexer__.read_char();
    });
    this.read_string = this._with_parser((parser, number) => {
        if (!LNumber.isInteger(number)) {
            const type = LNumber.getType(number);
            typeErrorMessage('read-string', type, 'integer');
        }
        return parser.__lexer__.read_string(number.valueOf());
    });
    this.peek_char = this._with_parser((parser) => {
        return parser.__lexer__.peek_char();
    });
};
InputPort.prototype._with_init_parser = function(make_parser, fn) {
    var self = this;
    return async function(...args) {
        var parser = await make_parser.call(self);
        return fn(parser, ...args);
    };
};
InputPort.prototype.is_open = function() {
    return this._with_parser !== null;
};
InputPort.prototype.close = function() {
    this.__parser__ = null;
    // make content garbage collected, we assign null,
    // because the value is in prototype
    this._with_parser = null;
    ['read', 'close', 'read_char', 'peek-char', 'read_line'].forEach(name => {
        this[name] = function() {
            throw new Error('input-port: port is closed');
        };
    });
    this.char_ready = function() {
        return false;
    };
};
InputPort.prototype.toString = function() {
    return '#<input-port>';
};
// -------------------------------------------------------------------------
function OutputPort(write) {
    if (typeof this !== 'undefined' && !(this instanceof OutputPort) ||
        typeof this === 'undefined') {
        return new OutputPort(write);
    }
    typecheck('OutputPort', write, 'function');
    read_only(this, '__type__', text_port);
    this.write = write;
}
OutputPort.prototype.is_open = function() {
    return this._closed !== true;
};
OutputPort.prototype.close = function() {
    Object.defineProperty(this, '_closed', {
        get: () => true,
        set: () => {},
        configurable: false,
        enumerable: false
    });
    this.write = function() {
        throw new Error('output-port: port is closed');
    };
};
OutputPort.prototype.flush = function() {
    // do nothing
};
OutputPort.prototype.toString = function() {
    return '#<output-port>';
};
// -------------------------------------------------------------------------
class BufferedOutputPort extends OutputPort {
    constructor(fn) {
        super((...args) => this._write(...args));
        typecheck('BufferedOutputPort', fn, 'function');
        read_only(this, '_fn', fn, { hidden: true });
        read_only(this, '_buffer', [], { hidden: true });
    }
    flush() {
        if (this._buffer.length) {
            this._fn(this._buffer.join(''));
            this._buffer.length = 0;
        }
    }
    _write(...args) {
        if (args.length) {
            args.forEach(arg => {
                this._buffer.push(arg);
            });
            const last_value = this._buffer[this._buffer.length - 1];
            if (last_value.match(/\n$/)) {
                this._buffer[this._buffer.length - 1] = last_value.replace(/\n$/, '');
                this.flush();
            }
        }
    }
}
// -------------------------------------------------------------------------
function OutputStringPort(toString) {
    if (typeof this !== 'undefined' && !(this instanceof OutputStringPort) ||
        typeof this === 'undefined') {
        return new OutputStringPort(toString);
    }
    typecheck('OutputStringPort', toString, 'function');
    read_only(this, '__type__', text_port);
    read_only(this, '__buffer__', []);
    this.write = (x) => {
        if (!LString.isString(x)) {
            x = toString(x);
        } else {
            x = x.valueOf();
        }
        this.__buffer__.push(x);
    };
}
OutputStringPort.prototype = Object.create(OutputPort.prototype);
OutputStringPort.prototype.constructor = OutputStringPort;
OutputStringPort.prototype.toString = function() {
    return '#<output-port (string)>';
};
OutputStringPort.prototype.valueOf = function() {
    return this.__buffer__.map(x => x.valueOf()).join('');
};
// -------------------------------------------------------------------------
function OutputFilePort(filename, fd) {
    if (typeof this !== 'undefined' && !(this instanceof OutputFilePort) ||
        typeof this === 'undefined') {
        return new OutputFilePort(filename, fd);
    }
    typecheck('OutputFilePort', filename, 'string');
    read_only(this, '__filename__', filename);
    read_only(this, '_fd', fd.valueOf(), { hidden: true });
    read_only(this, '__type__', text_port);
    this.write = (x) => {
        if (!LString.isString(x)) {
            x = to_string(x);
        } else {
            x = x.valueOf();
        }
        this.fs().write(this._fd, x, function(err) {
            if (err) {
                throw err;
            }
        });
    };
}
OutputFilePort.prototype = Object.create(OutputPort.prototype);
OutputFilePort.prototype.constructor = OutputFilePort;
OutputFilePort.prototype.fs = function() {
    if (!this._fs) {
        this._fs = this.internal('fs');
    }
    return this._fs;
};
OutputFilePort.prototype.internal = function(name) {
    return internal_env.get(name);
};
OutputFilePort.prototype.close = function() {
    return new Promise((resolve, reject) => {
        this.fs().close(this._fd, (err) => {
            if (err) {
                reject(err);
            } else {
                read_only(this, '_fd', null, { hidden: true });
                OutputPort.prototype.close.call(this);
                resolve();
            }
        });
    });
};
OutputFilePort.prototype.toString = function() {
    return `#<output-port ${this.__filename__}>`;
};
// -------------------------------------------------------------------------
function InputStringPort(string, env = global_env) {
    if (typeof this !== 'undefined' && !(this instanceof InputStringPort) ||
        typeof this === 'undefined') {
        return new InputStringPort(string);
    }
    typecheck('InputStringPort', string, 'string');
    string = string.valueOf();
    this._with_parser = this._with_init_parser.bind(this, () => {
        if (!this.__parser__) {
            this.__parser__ = new Parser({ env });
            this.__parser__.prepare(string);
        }
        return this.__parser__;
    });
    read_only(this, '__type__', text_port);
    this._make_defaults();
}
InputStringPort.prototype = Object.create(InputPort.prototype);
InputStringPort.prototype.constructor = InputStringPort;
InputStringPort.prototype.char_ready = function() {
    return true;
};
InputStringPort.prototype.toString = function() {
    return `#<input-port (string)>`;
};
// -------------------------------------------------------------------------
function ParserInputPort(parser, env = global_env) {
    if (typeof this !== 'undefined' && !(this instanceof ParserInputPort) ||
        typeof this === 'undefined') {
        return new ParserInputPort(parser, env);
    }
    this._with_parser = this._with_init_parser.bind(this, () => {
        return parser;
    });
    read_only(this, '__type__', text_port);
    this._make_defaults();
}

ParserInputPort.prototype.char_ready = function() {
    return true;
};
ParserInputPort.prototype = Object.create(InputPort.prototype);
ParserInputPort.prototype.constructor = ParserInputPort;
ParserInputPort.prototype.toString = function() {
    return `#<input-port (parser)>`;
};
// -------------------------------------------------------------------------
function InputByteVectorPort(bytevectors) {
    if (typeof this !== 'undefined' && !(this instanceof InputByteVectorPort) ||
        typeof this === 'undefined') {
        return new InputByteVectorPort(bytevectors);
    }
    typecheck('InputByteVectorPort', bytevectors, 'uint8array');
    read_only(this, '__vector__', bytevectors);
    read_only(this, '__type__', binary_port);
    var index = 0;
    Object.defineProperty(this, '__index__', {
        enumerable: true,
        get: function() {
            return index;
        },
        set: function(value) {
            typecheck('InputByteVectorPort::__index__', value, 'number');
            if (value instanceof LNumber) {
                value = value.valueOf();
            }
            if (typeof value === 'bigint') {
                value = Number(value);
            }
            if (Math.floor(value) !== value) {
                throw new Error('InputByteVectorPort::__index__ value is ' +
                                'not integer');
            }
            index = value;
        }
    });
}
InputByteVectorPort.prototype = Object.create(InputPort.prototype);
InputByteVectorPort.prototype.constructor = InputByteVectorPort;
InputByteVectorPort.prototype.toString = function() {
    return `#<input-port (bytevector)>`;
};
InputByteVectorPort.prototype.close = function() {
    read_only(this, '__vector__', nil);
    const err = function() {
        throw new Error('Input-binary-port: port is closed');
    };
    ['read_u8', 'close', 'peek_u8', 'read_u8_vector'].forEach(name => {
        this[name] = err;
    });
    this.u8_ready = this.char_ready = function() {
        return false;
    };
};
InputByteVectorPort.prototype.u8_ready = function() {
    return true;
};
InputByteVectorPort.prototype.peek_u8 = function() {
    if (this.__index__ >= this.__vector__.length) {
        return eof;
    }
    return this.__vector__[this.__index__];
};
InputByteVectorPort.prototype.skip = function() {
    if (this.__index__ <= this.__vector__.length) {
        ++this.__index__;
    }
};
InputByteVectorPort.prototype.read_u8 = function() {
    const byte = this.peek_u8();
    this.skip();
    return byte;
};
InputByteVectorPort.prototype.read_u8_vector = function(len) {
    if (typeof len === 'undefined') {
        len = this.__vector__.length;
    } else if (len > this.__index__ + this.__vector__.length) {
        len = this.__index__ + this.__vector__.length;
    }
    if (this.peek_u8() === eof) {
        return eof;
    }
    return this.__vector__.slice(this.__index__, len);
};
// -------------------------------------------------------------------------
function OutputByteVectorPort() {
    if (typeof this !== 'undefined' && !(this instanceof OutputByteVectorPort) ||
        typeof this === 'undefined') {
        return new OutputByteVectorPort();
    }
    read_only(this, '__type__', binary_port);
    read_only(this, '_buffer', [], { hidden: true });
    this.write = function(x) {
        typecheck('write', x, ['number', 'uint8array']);
        if (LNumber.isNumber(x)) {
            this._buffer.push(x.valueOf());
        } else {
            this._buffer.push(...Array.from(x));
        }
    };
    Object.defineProperty(this, '__buffer__', {
        enumerable: true,
        get: function() {
            return Uint8Array.from(this._buffer);
        }
    });
}
OutputByteVectorPort.prototype = Object.create(OutputPort.prototype);
OutputByteVectorPort.prototype.constructor = OutputByteVectorPort;
OutputByteVectorPort.prototype.close = function() {
    OutputPort.prototype.close.call(this);
    read_only(this, '_buffer', null, { hidden: true });
};
OutputByteVectorPort.prototype._close_guard = function() {
    if (this._closed) {
        throw new Error('output-port: binary port is closed');
    }
};
OutputByteVectorPort.prototype.write_u8 = function(byte) {
    typecheck('OutputByteVectorPort::write_u8', byte, 'number');
    this.write(byte);
};
OutputByteVectorPort.prototype.write_u8_vector = function(vector, start, end) {
    typecheck('OutputByteVectorPort::write_u8_vector', vector, 'uint8array');
    this.write(vector.slice(start, end));
};
OutputByteVectorPort.prototype.toString = function() {
    return '#<output-port (bytevector)>';
};
OutputByteVectorPort.prototype.valueOf = function() {
    return this.__buffer__;
};
// -------------------------------------------------------------------------
function InputFilePort(content, filename) {
    if (typeof this !== 'undefined' && !(this instanceof InputFilePort) ||
        typeof this === 'undefined') {
        return new InputFilePort(content, filename);
    }
    InputStringPort.call(this, content);
    typecheck('InputFilePort', filename, 'string');
    read_only(this, '__filename__', filename);
}
InputFilePort.prototype = Object.create(InputStringPort.prototype);
InputFilePort.prototype.constructor = InputFilePort;
InputFilePort.prototype.toString = function() {
    return `#<input-port (${this.__filename__})>`;
};
// -------------------------------------------------------------------------
function InputBinaryFilePort(content, filename) {
    if (typeof this !== 'undefined' && !(this instanceof InputBinaryFilePort) ||
        typeof this === 'undefined') {
        return new InputBinaryFilePort(content, filename);
    }
    InputByteVectorPort.call(this, content);
    typecheck('InputBinaryFilePort', filename, 'string');
    read_only(this, '__filename__', filename);
}
InputBinaryFilePort.prototype = Object.create(InputByteVectorPort.prototype);
InputBinaryFilePort.prototype.constructor = InputBinaryFilePort;
InputBinaryFilePort.prototype.toString = function() {
    return `#<input-binary-port (${this.__filename__})>`;
};
// -------------------------------------------------------------------------
function OutputBinaryFilePort(filename, fd) {
    if (typeof this !== 'undefined' && !(this instanceof OutputBinaryFilePort) ||
        typeof this === 'undefined') {
        return new OutputBinaryFilePort(filename, fd);
    }
    typecheck('OutputBinaryFilePort', filename, 'string');
    read_only(this, '__filename__', filename);
    read_only(this, '_fd', fd.valueOf(), { hidden: true });
    read_only(this, '__type__', binary_port);
    let fs;
    this.write = (x) => {
        typecheck('write', x, ['number', 'uint8array']);
        let buffer;
        if (!fs) {
            fs = this.internal('fs');
        }
        if (LNumber.isNumber(x)) {
            buffer = new Uint8Array([x.valueOf()]);
        } else {
            buffer = new Uint8Array(Array.from(x));
        }
        return new Promise((resolve, reject) => {
            fs.write(this._fd, buffer, function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve();
                }
            });
        });
    };
}
OutputBinaryFilePort.prototype = Object.create(OutputFilePort.prototype);
OutputBinaryFilePort.prototype.constructor = OutputBinaryFilePort;
OutputBinaryFilePort.prototype.write_u8 = function(byte) {
    typecheck('OutputByteVectorPort::write_u8', byte, 'number');
    this.write(byte);
};
OutputBinaryFilePort.prototype.write_u8_vector = function(vector) {
    typecheck('OutputByteVectorPort::write_u8_vector', vector, 'uint8array');
    this.write(vector);
};
// -------------------------------------------------------------------------
const binary_port = Symbol.for('binary');
const text_port = Symbol.for('text');
var eof = new EOF();
function EOF() {}
EOF.prototype.toString = function() {
    return '#<eof>';
};
// -------------------------------------------------------------------------
// Simpler way to create interpreter with interaction-environment
// -------------------------------------------------------------------------
function Interpreter(name, {
    stderr,
    stdin,
    stdout,
    meta = false,
    trace = false,
    command_line = null,
    filename = null,
    ...obj
} = {}) {
    if (typeof this !== 'undefined' && !(this instanceof Interpreter) ||
        typeof this === 'undefined') {
        return new Interpreter(name, {
            stdin,
            stdout,
            stderr,
            meta,
            trace,
            command_line,
            filename,
            ...obj
        });
    }
    if (typeof name === 'undefined') {
        name = 'anonymous';
    }
    read_only(this, '__env__', user_env.inherit(name, obj));
    const parser = new Parser({ env: this.__env__, filename, meta });
    read_only(this, '__parser__', parser);
    const defaults_name = '**interaction-environment-defaults**';
    this.set(defaults_name, get_props(obj).concat(defaults_name));
    var inter = internal_env.inherit(`internal-${name}`);
    if (is_port(stdin)) {
        inter.set('stdin', stdin);
    }
    if (is_port(stderr)) {
        inter.set('stderr', stderr);
    }
    if (is_port(stdout)) {
        inter.set('stdout', stdout);
    }
    inter.set('command-line', command_line);
    inter.set('__trace__', trace);
    set_interaction_env(this.__env__, this.__env__, inter);
}
// -------------------------------------------------------------------------
Object.defineProperty(Interpreter.prototype, 'internal', {
    get: function() {
        return get_internal_env(this.__env__);
    }
});
// -------------------------------------------------------------------------
Interpreter.prototype.exec = function(arg, options = {}) {
    let {
        use_dynamic = false,
        dynamic_env,
        filename = null,
        env
    } = options;
    typecheck('Interpreter::exec', arg, ['string', 'pair', 'array'], 1);
    typecheck('Interpreter::exec', use_dynamic, 'boolean', 2);
    // simple solution to overwrite this variable in each interpreter
    // before evaluation of user code. It's set on global_env (not this.__env__)
    // so stdlib closures - which are lexically scoped to global_env, e.g.
    // command-line reading **internal-env** - resolve to THIS interpreter's
    // environment (and its per-interpreter internal env) during exec.
    global_env.set('**interaction-environment**', this.__env__);
    if (!env) {
        env = this.__env__;
    }
    if (!dynamic_env) {
        dynamic_env = env;
    }
    if (Array.isArray(arg) || is_pair(arg)) {
        return exec(arg, { env, dynamic_env, use_dynamic, filename });
    } else {
        this.__parser__.prepare(arg, { filename });
        return exec(this.__parser__, {
            env,
            dynamic_env,
            filename,
            use_dynamic
        });
    }
};
// -------------------------------------------------------------------------
Interpreter.prototype.get = function(value) {
    const result = this.__env__.get(value);
    if (is_function(result)) {
        const context = new LambdaContext({
            env: this.__env__
        });
        return result.bind(context);
    }
    return result;
};
// -------------------------------------------------------------------------
Interpreter.prototype.set = function(name, value) {
    return this.__env__.set(name, value);
};
// -------------------------------------------------------------------------
Interpreter.prototype.constant = function(name, value) {
    return this.__env__.constant(name, value);
};

// -------------------------------------------------------------------------
// :: Environment constructor (parent and name arguments are optional)
// -------------------------------------------------------------------------
function Environment(obj, parent, name) {
    if (arguments.length === 1) {
        if (is_object(arguments[0])) {
            obj = arguments[0];
            parent = null;
        } else if (typeof arguments[0] === 'string') {
            obj = {};
            parent = null;
            name = arguments[0];
        }
    }
    // __docs__ is created lazily (only when a doc string is actually set) —
    // lambda frames created on every call never carry docs, so this keeps their
    // retained size smaller during tight tail-recursive loops.
    this.__docs__ = null;
    this.__env__ = obj;
    this.__parent__ = parent;
    this.__name__ = name || 'anonymous';
}
// -------------------------------------------------------------------------
Environment.prototype.clone = function() {
    const copy = new Environment({...this.__env__}, this.__parent__, this.__name__);
    copy.__docs__ = new Map(this.__docs__);
    return copy;
};
// -------------------------------------------------------------------------
Environment.prototype.list = function() {
    return get_props(this.__env__);
};
// -------------------------------------------------------------------------
Environment.prototype.names = function() {
    let env = this;
    const result = [];
    while (env !== user_env) {
        result.push(...Object.keys(env.__env__));
        env = env.__parent__;
    }
    return result;
}
// -------------------------------------------------------------------------
Environment.prototype.fs = function() {
    return this.get('**fs**');
};
// -------------------------------------------------------------------------
Environment.prototype.unset = function(name) {
    delete this.__env__[normalize_name(name)];
};
// -------------------------------------------------------------------------
Environment.prototype.inherit = function(name, obj = {}) {
    if (typeof name === "object") {
        obj = name;
    }
    if (!name || typeof name === "object") {
        name = 'child of ' + (this.__name__ || 'unknown');
    }
    return new Environment(obj || {}, this, name);
};
// -------------------------------------------------------------------------
// :: Lookup function for variable doc strings
// -------------------------------------------------------------------------
Environment.prototype.doc = function(name, value = null, dump = false) {
    name = normalize_name(name);
    if (value) {
        if (!dump) {
            value = trim_lines(value);
        }
        if (this.__docs__ === null) {
            this.__docs__ = new Map();
        }
        this.__docs__.set(name, value);
        return this;
    }
    const ref = this.ref(name);
    if (ref) {
        if (ref.__docs__ !== null && ref.__docs__.has(name)) {
            return ref.__docs__.get(name).valueOf();
        }
        const value = ref.get(name);
        if (value?.__doc__) {
            return value?.__doc__.valueOf();
        }
    }
};
// -------------------------------------------------------------------------
// :: Function creates frame environment for usage in functions
// :: frames are used to it's easier to find environments of the functions
// :: in scope chain, they are dummy environments just for lookup
// -------------------------------------------------------------------------
Environment.prototype.new_frame = function(fn, args) {
    var frame = this.inherit('__frame__');
    args.callee = fn;
    frame.set('arguments', args);
    return frame;
};
// -------------------------------------------------------------------------
Environment.prototype._lookup = function(name) {
    if (this.__env__.hasOwnProperty(name)) {
        const value = this.__env__[name];
        if (value instanceof Reference) {
            // follow the alias to the original binding (already a Value
            // wrapper); a transparent lazy alias falls through to the parent
            if (!is_transparent_alias(value)) {
                return value.lookup();
            }
        } else {
            return Value(value, 'get');
        }
    }
    if (this.__parent__) {
        return this.__parent__._lookup(name);
    }
};
// -------------------------------------------------------------------------
Environment.prototype.toString = function() {
    return '#<environment:' + this.__name__ + '>';
};
// -------------------------------------------------------------------------
Environment.prototype.clone = function() {
    // duplicate refs
    var env = {};
    // TODO: duplicated Symbols
    Object.keys(this.__env__).forEach(key => {
        env[key] = this.__env__[key];
    });
    return new Environment(env, this.__parent__, this.__name__);
};
// -------------------------------------------------------------------------
Environment.prototype.merge = function(env, name = 'merge') {
    typecheck('Environment::merge', env, 'environment');
    return this.inherit(name, env.__env__);
};
// -------------------------------------------------------------------------
// Value returned in lookup if found value in env and in promise_all
// -------------------------------------------------------------------------
function Value(value, source) {
    if (typeof this !== 'undefined' && !(this instanceof Value) ||
        typeof this === 'undefined') {
        return new Value(value, source);
    }
    this._value = value;
    this._source = source;
}
// -------------------------------------------------------------------------
Value.of = function(type, obj) {
    return is_value(obj) && obj._source === type;
}
// -------------------------------------------------------------------------
Value.is_undefined = function(x) {
    return is_value(x) && typeof x._value === 'undefined';
};
// -------------------------------------------------------------------------
Value.prototype.valueOf = function() {
    return this._value;
};
// -------------------------------------------------------------------------
// :: Different object than value used as object for (values)
// -------------------------------------------------------------------------
function Values(values) {
    if (!values.length) {
        return;
    }
    if (values.length === 1) {
        return values[0];
    }
    if (typeof this !== 'undefined' && !(this instanceof Values) ||
        typeof this === 'undefined') {
        return new Values(values);
    }
    this.__values__ = values;
}
Values.prototype.toString = function() {
    return this.__values__.map(x => to_string(x)).join('\n');
};
Values.prototype.valueOf = function() {
    return this.__values__;
};
// -------------------------------------------------------------------------
Environment.prototype.get = function(symbol, options = {}) {
    // we keep original environment as context for bind
    // so print will get user stdout
    // fast inline type check - this is a hot path and the generic typecheck()
    // calls type(arg).toLowerCase() on every lookup
    if (!(symbol instanceof LSymbol || symbol instanceof LString ||
          typeof symbol === 'string')) {
        typecheck('Environment::get', symbol, ['symbol', 'string']);
    }
    const { throwError = true, mark_cycles = true } = options;
    let name = symbol;
    if (name instanceof LSymbol || name instanceof LString) {
        name = name.valueOf();
    }
    let value = this._lookup(name);
    if (Value.of('get', value)) {
        if (Value.is_undefined(value)) {
            return undefined;
        }
        return patch_value(value.valueOf(), undefined, mark_cycles);
    }
    let parts;
    if (symbol instanceof LSymbol && symbol[LSymbol.object]) {
        // dot notation symbols from syntax-rules that are gensyms
        parts = symbol[LSymbol.object];
    } else if (typeof name === 'string') {
        parts = name.split('.').filter(Boolean);
    }
    if (parts && parts.length > 0) {
        const [first, ...rest] = parts;
        value = this._lookup(first);
        if (rest.length) {
            try {
                if (Value.of('get', value)) {
                    value = value.valueOf();
                } else {
                    value = get(root, first);
                    if (is_function(value)) {
                        value = unbind(value);
                    }
                }
                if (typeof value !== 'undefined') {
                    // object accessor
                    return get(value, ...rest);
                }
            } catch (e) {
                throw e;
            }
        } else if (Value.of('get', value)) {
            return patch_value(value.valueOf(), undefined, mark_cycles);
        }
        value = get(root, name);
    }
    if (typeof value !== 'undefined') {
        return value;
    }
    if (throwError) {
        throw new Error("Unbound variable `" + name.toString() + "'");
    }
};
// -------------------------------------------------------------------------
Environment.prototype.set = function(name, value, doc = null) {
    typecheck('Environment::set', name, ['string', 'symbol']);
    if (LNumber.isNumber(value)) {
        value = LNumber(value);
    }
    if (name instanceof LSymbol) {
        name = name.valueOf();
    }
    if (name instanceof LString) {
        name = name.valueOf();
    }
    this.__env__[name] = value;
    if (name === 'DEBUG') {
        // keep the is_debug() fast-path gate in sync
        _debug_enabled = !(value === false || value === undefined || is_nil(value));
    }
    if (doc) {
        this.doc(name, doc, true);
    }
    return this;
};
// -------------------------------------------------------------------------
// For internal use only
// -------------------------------------------------------------------------
Environment.prototype.constant = function(name, value) {
    if (this.__env__.hasOwnProperty(name)) {
        throw new Error(`Environment::constant: ${name} already exists`);
    }
    if (arguments.length === 1 && is_plain_object(arguments[0])) {
        var obj = arguments[0];
        Object.keys(obj).forEach(key => {
            this.constant(name, obj[key]);
        });
    } else {
        enumerable(this.__env__, name, value);
    }
    return this;
};
// -------------------------------------------------------------------------
Environment.prototype.has = function(name) {
    return Value.of('get', this._lookup(name));
};
// -------------------------------------------------------------------------
Environment.prototype.has_own = function(name) {
    return this.__env__.hasOwnProperty(name);
};
// -------------------------------------------------------------------------
Environment.prototype.ref = function(name) {
    var env = this;
    while (true) {
        if (!env) {
            break;
        }
        if (env.has_own(name) && !is_transparent_alias(env.__env__[name])) {
            return env;
        }
        env = env.__parent__;
    }
};
// -------------------------------------------------------------------------
// Resolve NAME to the {env, name} of the binding it ultimately denotes,
// following hygienic Reference aliases (and chains of them). Returns null
// when NAME is unbound. Used by set! so assignment reaches the original
// cell, and its result reads back consistently with `get`.
Environment.prototype.resolve = function(name, seen) {
    seen = seen || new Set();
    var env = this;
    while (env) {
        if (env.has_own(name)) {
            const value = env.__env__[name];
            if (value instanceof Reference) {
                // a Reference that loops back on itself points into a
                // transient nested-macro scope - report it as unresolvable
                // so the caller snapshots the value instead of aliasing.
                if (seen.has(value)) {
                    return null;
                }
                seen.add(value);
                const target = value._env.resolve(value._name, seen);
                if (target || !(value instanceof LazyReference)) {
                    return target;
                }
                // transparent lazy alias: keep looking up the chain
                env = env.__parent__;
                continue;
            }
            return { env, name };
        }
        env = env.__parent__;
    }
    return null;
};
// -------------------------------------------------------------------------
Environment.prototype.parents = function() {
    var env = this;
    var result = [];
    while (env) {
        result.unshift(env);
        env = env.__parent__;
    }
    return result;
};
// -------------------------------------------------------------------------
// :: A hygienic alias: a gensym introduced by syntax-rules for a free
// :: identifier binds to a Reference that points at the ORIGINAL binding
// :: (name + owning environment). Reads (via _lookup) and writes (via
// :: next_set/resolve) both follow it, so `set!` mutates the original cell
// :: instead of a throwaway copy. References chain (nested syntax-rules).
// -------------------------------------------------------------------------
class Reference {
    constructor(name, env) {
        this._name = name;
        this._env = env;
    }
    // owning environment of the target binding (follows nested references)
    ref() {
        return this._env.ref(this._name);
    }
    // the target's Value wrapper (recurses through nested references)
    lookup() {
        return this._env._lookup(this._name);
    }
    // {env, name} of the ultimate target (follows nested references)
    resolve() {
        return this._env.resolve(this._name);
    }
}
// -------------------------------------------------------------------------
// :: A Reference for a free identifier that had NO binding anywhere when
// :: syntax-rules renamed it. R7RS 4.3 says such an identifier denotes the
// :: binding visible where the transformer was specified; that environment
// :: is still mutable, so the lookup has to be deferred to evaluation time
// :: (the expansion itself may create the binding, as in a template that
// :: expands to `(begin (define foo bar) foo)`). Distinct from Reference so
// :: transform_syntax can tell a placeholder from a real binding.
// -------------------------------------------------------------------------
class LazyReference extends Reference { }
// ----------------------------------------------------------------------
// :: A lazy alias is TRANSPARENT while it resolves to nothing: lookups look
// :: past it for a real binding of the same name further up the chain. The
// :: expansion that created the placeholder may go on to define the very same
// :: gensym in an outer environment - `(begin (define (ff x) (gg x)) (define
// :: (gg x) (* x x)))` renames both `gg` to one gensym - and the placeholder
// :: must not shadow that. Once nothing resolves it, it also stops counting as
// :: a binding for syntax-rules renaming, so a nested or recursive macro keeps
// :: re-renaming its own pattern variables.
// ----------------------------------------------------------------------
function is_transparent_alias(value) {
    return value instanceof LazyReference && !value.resolve();
}
// -------------------------------------------------------------------------
// :: Quote function used to pause evaluation from Macro
// -------------------------------------------------------------------------
function quote(value) {
    if (is_promise(value)) {
        return value.then(quote);
    }
    return value;
}
// -------------------------------------------------------------------------
// :: Unquote is used for multiple backticks and unquote
// -------------------------------------------------------------------------
function Unquote(value, count, max) {
    this.value = value;
    this.count = count;
    this.max = max;
}
Unquote.prototype.toString = function() {
    return '#<unquote[' + this.count + '] ' + this.value + '>';
};
// -------------------------------------------------------------------------------
const native_lambda = _parse(tokenize(`(lambda ()
                                        "[native code]"
                                        (throw "Invalid Invocation"))`))[0];

// -------------------------------------------------------------------------------
var get = doc('get', function get(object, ...args) {
    var value;
    var len = args.length;
    while (args.length) {
        // if arg is symbol someone probably want to get __fn__ from binded function
        if (is_function(object) && typeof args[0] !== 'symbol') {
            object = unbind(object);
        }
        var arg = args.shift();
        var name = unbox(arg);
        // the value was set to false to prevent resolving
        // by Real Promises #153
        if (name === 'then' && object instanceof QuotedPromise) {
            value = QuotedPromise.prototype.then;
        } else if (name === '__code__' && is_function(object) &&
                   typeof object.__code__ === 'undefined') {
            value = native_lambda;
        } else {
            value = object[name];
        }
        if (typeof value === 'undefined') {
            if (args.length) {
                throw new Error(`Try to get ${args[0]} from undefined`);
            }
            return value;
        } else {
            var context;
            if (args.length - 1 < len) {
                context = object;
            }
            value = patch_value(value, context);
        }
        object = value;
    }
    return value;
}, `(. obj . args)
    (get obj . args)

    This function uses an object as a base and keeps using arguments to get the
    property of JavaScript object. Arguments need to be a strings.
    e.g. \`(. console "log")\` if you use any function inside LIPS it
    will be weakly bound (can be rebound), so you can call this log function
    without problem unlike in JavaScript when you use
    \`var log = console.log\`.
    \`get\` is an alias because . doesn't work everywhere, e.g. you can't
    pass it as an argument.`);
// -------------------------------------------------------------------------
// Function gets internal protected data
// -------------------------------------------------------------------------
function set_interaction_env(env, interaction, internal) {
    interaction.constant('**internal-env**', internal);
    interaction.doc(
        '**internal-env**',
        `**internal-env**

         Constant used to hide stdin, stdout and stderr so they don't interfere
         with variables with the same name. Constants are an internal type
         of variable that can't be redefined, defining a variable with the same name
         will throw an error.`
    );
    env.set('**interaction-environment**', interaction);
    env.doc(
        '**interaction-environment**',
        `**interaction-environment**

        Internal dynamic, global variable used to find interpreter environment.
        It's used so the read and write functions can locate **internal-env**
        that contains the references to stdin, stdout and stderr.`
    );
}
// -------------------------------------------------------------------------
function get_internal_env(env) {
    return get_interaction_env(env, '**internal-env**');
}
// -------------------------------------------------------------------------
// Read the per-instance instrumentation flags (#!no-cycle / #!no-promise and
// (trace)) from the internal env of the interpreter that owns `env` and store
// the result on the eval state. Non-throwing: during early bootstrap (before the
// interaction env is linked) or when the flags were never set, the state keeps
// its defaults. cycle/promise checks default ON and turn off when the flag is
// exactly false; stack collection defaults OFF and turns on when
// __trace__ is exactly true (the (trace) helper stores the enabled flag).
function read_internal_flags(env, state) {
    if (!is_env(env)) {
        return;
    }
    const interaction = env.get('**interaction-environment**', { throwError: false });
    const internal = interaction && interaction.get('**internal-env**', { throwError: false });
    if (!internal) {
        return;
    }
    if (internal.get('__check_cycle__', { throwError: false }) === false) {
        state.check_cycle = false;
    }
    if (internal.get('__check_promise__', { throwError: false }) === false) {
        state.check_promise = false;
    }
    // stack collection defaults OFF; (trace) stores the enabled flag directly,
    // so we collect only when it is explicitly true (a plain !is_false check
    // would wrongly collect by default, since is_false(undefined) is false)
    if (internal.get('__trace__', { throwError: false }) === true) {
        state.collect_stack = true;
    }
}
// -------------------------------------------------------------------------
function get_internal_value(env, name) {
    const internal_env = get_internal_env(env);
    return internal_env.get(name);
}
// -------------------------------------------------------------------------
// Get variable from interaction environment
// -------------------------------------------------------------------------
function get_interaction_env(env, name) {
    var interaction_env = env.get('**interaction-environment**');
    return interaction_env.get(name);
}
// -------------------------------------------------------------------------
var internal_env = new Environment({
    stdout: new BufferedOutputPort(function(...args) {
        console.log(...args);
    }),
    // ------------------------------------------------------------------
    stderr: new BufferedOutputPort(function(...args) {
        console.error(...args);
    }),
    'command-line': [],
    __parser_args__: { meta: false, filename: null, formatter: null },
    // ------------------------------------------------------------------
    stdin: InputPort(function() {
        return Promise.resolve(prompt(''));
    }),
    // those will be compiled by babel regex plugin
    'letter-unicode-regex': /\p{L}/u,
    'numeral-unicode-regex': /\p{N}/u,
    'space-unicode-regex': /\s/u
}, undefined, 'internal');
// ----------------------------------------------------------------------
const nan = LNumber.NaN;
const inf_plus = LNumber(Number.POSITIVE_INFINITY);
const inf_minus = LNumber(Number.NEGATIVE_INFINITY);
const inf_nan = [
    ['+inf.0', inf_plus],
    ['-inf.0', inf_minus],
    ['+nan.0', nan],
    ['-nan.0', nan]
];

const constants = {
    '#t': true,
    '#f': false,
    '#true': true,
    '#false': false,
    ...Object.fromEntries(inf_nan),
    ...Object.fromEntries(inf_nan.map(([token, value]) => {
        return ['#i' + token, value];
    })),
    ...parsable_contants
};

// -------------------------------------------------------------------------
var global_env = new Environment({
    eof,
    undefined, // undefined as parser constant breaks most of the unit tests
    // ---------------------------------------------------------------------
    'peek-char': doc('peek-char', function(port = null) {
        if (port === null) {
            port = get_internal_value(this, 'stdin');
        }
        typecheck_text_port('peek-char', port, 'input-port');
        return port.peek_char();
    }, `(peek-char port)

        This function reads and returns a character from the string
        port, or, if there is no more data in the string port, it
        returns an EOF.`),
    // ------------------------------------------------------------------
    'read-line': doc('read-line', function(port = null) {
        if (port === null) {
            port = get_internal_value(this, 'stdin');
        }
        typecheck_text_port('read-line', port, 'input-port');
        return port.read_line();
    }, `(read-line port)

        This function reads and returns the next line from the input
        port.`),
    // ------------------------------------------------------------------
    'read-char': doc('read-char', function(port = null) {
        if (port === null) {
            port = get_internal_value(this, 'stdin');
        }
        typecheck_text_port('read-char', port, 'input-port');
        return port.read_char();
    }, `(read-char port)

        This function reads and returns the next character from the
        input port.`),
    // ------------------------------------------------------------------
    read: doc('read', async function read(arg = null) {
        const { env } = this;
        var port;
        if (arg === null) {
            port = get_internal_value(env, 'stdin');
        } else {
            port = arg;
        }
        typecheck_text_port('read', port, 'input-port');
        return port.read.call(env);
    }, `(read [port])

        This function, if called with a port, it will parse the next
        item from the port. If called without an input, it will read
        a string from standard input (using the browser's prompt or
        a user defined input method) and parse it. This function can be
        used together with \`eval\` to evaluate code from port.`),
    // ------------------------------------------------------------------
    pprint: doc('pprint', function pprint(arg) {
        if (is_pair(arg)) {
            arg = new lips.Formatter(arg.toString(true)).break().format();
            global_env.get('display').call(global_env, arg);
        } else {
            global_env.get('write').call(global_env, arg);
        }
        global_env.get('newline').call(global_env);
    }, `(pprint expression)

        This function will pretty print its input to stdout. If it is called
        with a non-list, it will just call the print function on its
        input.`),
    // ------------------------------------------------------------------
    print: doc('print', function print(...args) {
        const display = global_env.get('display');
        const newline = global_env.get('newline');
        const { env, dynamic_env, use_dynamic } = this;
        args.forEach(arg => {
            call_function(display, [arg], { env, dynamic_env, use_dynamic });
            call_function(newline, [], { env, dynamic_env, use_dynamic });
        });
    }, `(print . args)

        This function converts each input into a string and prints
        the result to the standard output (by default it's the
        console but it can be defined in user code). This function
        calls \`(newline)\` after printing each input.`),
    // ------------------------------------------------------------------
    'stack-trace': doc(function(cc) {
        typecheck('stack-trace', cc, 'continuation');
        return cc.trace((cc, i) => {
            return `[${i}]: ${to_string(cc.__code__)}`;
        }).join('\n');
    }, `(stack-trace <continuation>)

        Function return stack trace if given continuation as a string.
        You first need to enable collecting stack frames using (trace #t).`),
    // ------------------------------------------------------------------
    format: doc('format', function format(str, ...args) {
        typecheck('format', str, 'string');
        const re = /(~[as%~])/g;
        let m = str.match(/(~[as])/g);
        if (m && m.length > args.length) {
            throw new Error('Not enough arguments');
        }
        var i = 0;
        var repr = global_env.get('repr');
        str = str.replace(re, (x) => {
            const chr = x[1];
            if (chr === '~') {
                return '~';
            } else if (chr === '%') {
                return '\n';
            } else {
                const arg = args[i++];
                if (chr === 'a') {
                    return repr(arg);
                } else {
                    return repr(arg, true);
                }
            }
        });
        m = str.match(/~([\S])/);
        if (m) {
            throw new Error(`format: Unrecognized escape sequence ${m[1]}`);
        }
        return str;
    }, `(format string n1 n2 ...)

        This function accepts a string template and replaces any
        escape sequences in its inputs:

        * ~a value as if printed with \`display\`
        * ~s value as if printed with \`write\`
        * ~% newline character
        * ~~ literal tilde '~'

        If there are missing inputs or other escape characters it
        will error.`),
    // ------------------------------------------------------------------
    newline: doc('newline', function newline(port = null) {
        const display = global_env.get('display');
        const { use_dynamic, env, dynamic_env } = this;
        call_function(display, ['\n', port], { env, dynamic_env, use_dynamic });
    }, `(newline [port])

        Write newline character to standard output or given port`),
    // ------------------------------------------------------------------
    display: doc('display', function display(arg, port = null) {
        if (port === null) {
            port = get_internal_value(this, 'stdout');
        } else {
            typecheck('display', port, 'output-port');
        }
        let value = arg;
        if (!(port instanceof OutputBinaryFilePort)) {
            value = global_env.get('repr')(arg);
        }
        port.write.call(this, value);
    }, `(display string [port])

        This function outputs the string to the standard output or
        the port if given. No newline.`),
    // ------------------------------------------------------------------
    'display-error': doc('display-error', function error(...args) {
        const port = get_internal_value(this, 'stderr');
        const repr = global_env.get('repr');
        const value = args.map(repr).join(' ');
        port.write.call(global_env, value);
        global_env.get('newline').call(this, port);
    }, `(display-error . args)

        Display an error message on stderr.`),
    // ------------------------------------------------------------------
    '%foldcase-string': doc(
        '%foldcase-string',
        foldcase_string,
        `(%foldcase-string string)

         Same as string-foldcase but without typechecking`),
    // ------------------------------------------------------------------
    '%same-functions': doc('%same-functions', function(a, b) {
        if (!is_function(a)) {
            return false;
        }
        if (!is_function(b)) {
            return false;
        }
        return unbind(a) === unbind(b);
    }, `(%same-functions a b)

        A helper function that checks if the two input functions are
        the same.`),
    // ------------------------------------------------------------------
    help: doc(new Macro('help', function(source, { dynamic_env, use_dynamic, error }) {
        const code = source.cdr;
        let symbol;
        if (code.car instanceof LSymbol) {
            symbol = code.car;
        } else if (is_pair(code.car) && code.car.car instanceof LSymbol) {
            // 'name same as (quote name) according to macro
            symbol = code.car.car;
        } else {
            const env = this;
            dynamic_env = this;
            const ret = evaluate(code.car, { env, error, dynamic_env, use_dynamic });
            if (ret && ret.__doc__) {
                return ret.__doc__;
            }
            return;
        }
        return this.doc(symbol);
    }), `(help object)

         This macro returns documentation for a function, macro, or a variable.`),
    // ------------------------------------------------------------------
    cons: doc('cons', function cons(car, cdr) {
        return new Pair(car, cdr);
    }, `(cons left right)

        This function returns a new list with the first appended
        before the second. If the second is not a list cons will
        return a dotted pair.`),
    // ------------------------------------------------------------------
    car: doc('car', function car(list) {
        typecheck('car', list, 'pair');
        return list.car;
    }, `(car pair)

        This function returns the car (item 1) of the list.`),
    // ------------------------------------------------------------------
    cdr: doc('cdr', function cdr(list) {
        typecheck('cdr', list, 'pair');
        return list.cdr;
    }, `(cdr pair)

        This function returns the cdr (all but first) of the list.`),
    // ------------------------------------------------------------------
    'set!': doc(
        Macro.internal('set!'),
        `(set! name value)

         Macro that can be used to set the value of the variable or slot (mutate it).
         set! searches the scope chain until it finds first non empty slot and sets it.`),
    // ------------------------------------------------------------------
    'unset!': doc(new Macro('set!', function(source) {
        const code = source.cdr;
        if (!(code.car instanceof LSymbol)) {
            throw new Error('unset! first argument need to be a symbol or ' +
                            'dot accessor that evaluate to object.');
        }
        const symbol = code.car;
        var ref = this.ref(symbol);
        if (ref) {
            ref.unset(symbol);
        }
    }), `(unset! name)

         Function to delete the specified name from environment.
         Trying to access the name afterwards will error.`),
    // ------------------------------------------------------------------
    'set-car!': doc('set-car!', function(slot, value) {
        typecheck('set-car!', slot, 'pair');
        slot.car = value;
        pair_mutated();
    }, `(set-car! obj value)

         Function that sets the car (first item) of the list/pair to specified value.
         The old value is lost.`),
    // ------------------------------------------------------------------
    'set-cdr!': doc('set-cdr!', function(slot, value) {
        typecheck('set-cdr!', slot, 'pair');
        slot.cdr = value;
        pair_mutated();
    }, `(set-cdr! obj value)

         Function that sets the cdr (tail) of the list/pair to specified value.
         It will destroy the list. The old tail is lost.`),
    // ------------------------------------------------------------------
    'empty?': doc('empty?', function(x) {
        return typeof x === 'undefined' || is_nil(x);
    }, `(empty? object)

         Function that returns #t if value is nil (an empty list) or undefined.`),
    // ------------------------------------------------------------------
    gensym: doc(
        'gensym',
        gensym,
        `(gensym)

         Generates a unique symbol that is not bound anywhere,
         to use with macros as meta name.`),
    // ------------------------------------------------------------------
    'free-identifier=?': doc('free-identifier=?', function(a, b) {
        // R7RS/R6RS: two identifiers are free-identifier=? when they refer to
        // the SAME binding - compared by denotation, so an identifier that
        // hygiene renamed to a gensym still equals the identifier it came
        // from. Different literal names are never equal; with the same literal
        // name they are equal when both are unbound (the same free/auxiliary
        // identifier, e.g. `else`) or both resolve to the same binding. This
        // lets an unhygienic (define-macro) macro recognize auxiliary keywords
        // that a surrounding hygienic macro renamed.
        if (!(a instanceof LSymbol) || !(b instanceof LSymbol)) {
            return false;
        }
        if (a.literal() !== b.literal()) {
            return false;
        }
        const env = this instanceof Environment ? this : global_env;
        const target = id => {
            // resolve through hygienic References; a bare gensym with no
            // binding falls back to its literal name
            let t = env.resolve(id.valueOf());
            if (!t && id.is_gensym()) {
                t = env.resolve(id.literal());
            }
            return t;
        };
        const ta = target(a);
        const tb = target(b);
        if (!ta && !tb) {
            return true;
        }
        if (ta && tb) {
            return ta.env === tb.env && ta.name === tb.name;
        }
        return false;
    }, `(free-identifier=? a b)

        Returns #t if the two identifiers refer to the same binding, comparing
        by denotation rather than surface name - so an identifier that a
        hygienic macro renamed to a gensym still equals the identifier it was
        renamed from. Both unbound with the same literal name (e.g. an
        auxiliary keyword like else) counts as the same free identifier.`),
    // ------------------------------------------------------------------
    load: doc('load', function load(file, env) {
        typecheck('load', file, 'string');
        var g_env = this;
        if (g_env.__name__ === '__frame__') {
            g_env = g_env.__parent__;
        }
        if (!(env instanceof Environment)) {
            if (g_env === global_env) {
                // this is used for letenv + load
                // this may be obsolete when there is env arg
                env = g_env;
            } else {
                env = this.get('**interaction-environment**');
            }
        }
        const package_name = '@lips';
        const has_package = file.startsWith(package_name);
        // TODO: move **module-path** to internal env
        const PATH = '**module-path**';
        let module_path = global_env.get(PATH, { throwError: false });
        file = file.valueOf();
        if (!file.match(/.[^.]+$/)) {
            file += '.scm';
        }
        const filename = basename(file);
        const IS_BIN = file.match(/\.xcb$/);
        const eval_args = get_internal_value(this, '__parser_args__');
        // Capture the trace flag now - synchronously, right after any preceding
        // (trace #t) and before the async file read yields - and force it on as
        // the parse's meta. Otherwise a concurrent eval toggling __trace__ during
        // the read could flip whether this file is parsed with source positions,
        // making augmentation of a load-time error nondeterministic.
        const trace_now = get_internal_env(this)
            .get('__trace__', { throwError: false }) === true;
        function run(code) {
            if (IS_BIN) {
                code = unserialize_bin(code);
            } else {
                if (type(code) === 'buffer') {
                    code = code.toString();
                }
                code = code.replace(/^(#!.*)/, function(_, shebang) {
                    if (is_directive(shebang)) {
                        return shebang;
                    }
                    return '';
                });
                if (code.match(/^\{/)) {
                    code = unserialize(code);
                }
            }
            return exec(code, {
                env, ...eval_args, meta: eval_args.meta || trace_now, filename
            });
        }
        function fetch(file) {
            return root.fetch(file)
                .then(res => IS_BIN ? res.arrayBuffer() : res.text())
                .then((code) => {
                    if (IS_BIN) {
                        code = new Uint8Array(code);
                    }
                    return code;
                });
        }
        function get_root_dir() {
            const __dirname = global_env.get('__dirname');
            return __dirname.replace(/[^/]+$/, '');
        }
        if (is_node()) {
            return new Promise(async (resolve, reject) => {
                try {
                    await node_ready;
                    const path = node_require('path');
                    const fs = node_require('fs');
                    let cwd;
                    const root_dir = get_root_dir();
                    if (has_package) {
                        file = file.replace(package_name, root_dir);
                    }
                    if (module_path) {
                        module_path = module_path.valueOf();
                        if (!file.startsWith('/')) {
                            file = path.join(module_path, file);
                        }
                    } else if (!file.startsWith('/')) {
                        const cmd = g_env.get('command-line', { throwError: false });
                        let args;
                        if (cmd) {
                            args = await cmd();
                        }
                        if (args && !is_nil(args)) {
                            cwd = process.cwd();
                            file = path.join(path.dirname(args.car.valueOf()), file);
                        }
                    }
                    global_env.set(PATH, path.dirname(file));
                    fs.readFile(file, async function(err, data) {
                        if (err) {
                            global_env.set(PATH, module_path);
                            reject(err);
                        } else {
                            try {
                                await run(data)
                                resolve();
                            } catch (e) {
                                reject(e);
                            } finally {
                                global_env.set(PATH, module_path);
                            }
                        }
                    });
                } catch(e) {
                    console.error(e);
                }
            });
        }
        if (has_package) {
            let path = global_env.get('__dirname', { throwError: false }) ?? current_script;
            path ??= current_script;
            const root = path.replace(/dist\/?[^\/]*$/, '');
            file = file.replace(package_name, root);
        }
        if (module_path) {
            module_path = module_path.valueOf();
            if (!file.startsWith('/')) {
                file = module_path + '/' + file.replace(/^\.?\/?/, '');
            }
        }
        // worker requires a full URL
        if (is_worker() && !file.match(/^https?/)) {
            const loc = get_internal_env(g_env).get('location', { throwError: false });
            let prefix;
            if (file.startsWith('/')) {
                prefix = loc.origin;
            } else {
                prefix = loc.href.replace(/\/[^\/]+$/, '/');
            }
            file = prefix + file;
        }
        return fetch(file).then(code => {
            global_env.set(PATH, file.replace(/\/[^/]*$/, ''));
            return run(code);
        }).then(() => {}).finally(() => {
            global_env.set(PATH, module_path);
        });
    }, `(load filename)
        (load filename environment)

        Fetches the file (from disk or network) and evaluates its content as LIPS code.
        If the second argument is provided and it's an environment the evaluation
        will happen in that environment.`),
    // ------------------------------------------------------------------
    'while': doc(new Macro('while', function(source, state) {
        const code = source.cdr;
        const loop = gensym('loop');
        const env = state.env.inherit('while');
        state.env = env;
        state.object = hygiene([env], ['if', 'begin', 'let'], function(_if, _begin, _let) {
            return Pair.from_array([
                _let,
                loop,
                [],
                [
                    _if,
                    code.car,
                    Pair(
                        _begin,
                        code.cdr.clone().append(
                            Pair(
                                Pair(
                                    loop,
                                    nil
                                ),
                                nil
                            )
                        )
                    )
                ]
            ]);
        });
        state.ready = false;
        return state;
    }), `(while cond body)

         Creates a loop, it executes cond and body until cond expression is false.`),
    // ------------------------------------------------------------------
    'do': doc(new Macro('do', function(source, state) {
        const code = source.cdr;
        state.env = state.env.inherit('do');
        const loop = gensym('loop');
        const names = ['let', 'if', 'begin'];
        const result = is_nil(code.cdr.car.cdr) ? undefined : code.cdr.car.cdr.car;
        const body = Pair(
            Pair(
                loop,
                code.car.map(list => {
                    if (!is_pair(list.cdr.cdr)) {
                        return list.car;
                    }
                    return list.cdr.cdr.car;
                })
            ),
            nil
        );
        const rest = is_nil(code.cdr.cdr) ? nil : code.cdr.cdr.clone();
        state.object = hygiene([state.env], names, function(_let, _if, _begin) {
            return Pair.from_array([
                _let,
                loop,
                code.car.map(list => {
                    return Pair(
                        list.car,
                        Pair(
                            list.cdr.car,
                            nil
                        )
                    );
                }),
                [
                    _if,
                    code.cdr.car.car,
                    result,
                    Pair(
                        _begin,
                        is_nil(code.cdr.cdr)
                            ? body
                            : code.cdr.cdr.clone().append(body)
                    )
                ]
            ]);
        });
        state.ready = false;
        return state;
    }), `(do ((<var> <init> <next>)) (test return) . body)

         Iteration macro that evaluates the expression body in scope of the variables.
         On each loop it changes the variables according to the <next> expression and runs
         test to check if the loop should continue. If test is a single value, the macro
         will return undefined. If the test is a pair of expressions the macro will
         evaluate and return the second expression after the loop exits.`),
    // ------------------------------------------------------------------
    'if': doc(
        Macro.internal('if'),
        `(if cond true-expr false-expr)

         Macro that evaluates cond expression and if the value is true, it
         evaluates and returns true-expression, if not it evaluates and returns
         false-expression.`),
    // ------------------------------------------------------------------
    letenv: new Macro('letenv', function(source, options = {}) {
        const code = source.cdr;
        const { dynamic_env, use_dynamic, error } = options;
        typecheck('letenv', code, 'pair');
        const ret = evaluate(code.car, { env: this, dynamic_env, error, use_dynamic });
        return unpromise(ret, function(value) {
            typecheck('letenv', value, 'environment');
            return evaluate(Pair(LSymbol('begin'), code.cdr), {
                env: value, dynamic_env, error
            });
        });
    }, `(letenv env . body)

        Special macro that evaluates body in context of given environment
        object.`),
    // ------------------------------------------------------------------
    // kept only to report the rename: `letenv` follows `letrec`, which is also
    // two words written without a separator (#436)
    'let-env': new Macro('let-env', function() {
        throw new Error('let-env: this macro was renamed to `letenv`');
    }, `(let-env env . body)

        Removed - renamed to \`letenv\`.`),
    // ------------------------------------------------------------------
    'letrec': doc(
        let_macro('letrec'),
        `(letrec ((a value-a) (b value-b) ...) . body)

         Macro that creates a new environment, then evaluates and assigns values to
         names and then evaluates the body in context of that environment.
         Values are evaluated sequentially and the next value can access the
         previous values/names.`),
    // ---------------------------------------------------------------------
    'letrec*': doc(
        let_macro('letrec*'),
        `(letrec* ((a value-a) (b value-b) ...) . body)

         Same as letrec but the order of execution of the binding is guaranteed,
         so you can use recursive code as well as referencing the previous binding.

         In LIPS both letrec and letrec* behave the same.`),
    // ---------------------------------------------------------------------
    'let*': doc(
        let_macro('let*'),
        `(let* ((a value-a) (b value-b) ...) . body)

         Macro similar to \`let\`, but the subsequent bindings after the first
         are evaluated in the environment including the previous let variables,
         so you can define one variable, and use it in the next's definition.`),
    // ---------------------------------------------------------------------
    'let': doc(
        let_macro('let'),
        `(let ((a value-a) (b value-b) ...) . body)

         Macro that creates a new environment, then evaluates and assigns values to names,
         and then evaluates the body in context of that environment.  Values are evaluated
         sequentially but you can't access previous values/names when the next are
         evaluated. You can only get them in the body of the let expression.  (If you want
         to define multiple variables and use them in each other's definitions, use
         \`let*\`.)`),
    // ------------------------------------------------------------------
    'begin*': doc(parallel('begin*', function(values) {
        return values.pop();
    }), `(begin* . body)

         This macro is a parallel version of begin. It evaluates each expression
         in the body and if it's a promise it will await it in parallel and return
         the value of the last expression (i.e. it uses Promise.all()).`),
    // ------------------------------------------------------------------
    shuffle: doc('shuffle', function(arg) {
        typecheck('shuffle', arg, ['pair', 'nil', 'array']);
        const random = global_env.get('random')
        if (is_nil(arg)) {
            return nil;
        }
        if (Array.isArray(arg)) {
            return shuffle(arg.slice(), random);
        }
        let arr = global_env.get('list->array')(arg);
        arr = shuffle(arr, random);

        return global_env.get('array->list')(arr);
    }, `(shuffle obj)

        Order items in vector or list in random order.`),
    // ------------------------------------------------------------------
    begin: doc(
        Macro.internal('begin'),
        `(begin . args)

         Macro that runs a list of expressions in order and returns the value
         of the last one. It can be used in places where you can only have a
         single expression, like (if).`),
    // ------------------------------------------------------------------
    ignore: new Macro('ignore', function(source, state) {
        const code = source.cdr;
        const env = this.inherit('ignore');
        const eval_args = { ...state, env, dynamic_env: env, cc: top_cc };
        evaluate(hygienic_begin([env], code), eval_args);
    }, `(ignore . body)

        Macro that will evaluate the expression and swallow any promises that may
        be created. It will discard any value that may be returned by the last body
        expression. The code should have side effects and/or when it's promise
        it should resolve to undefined. Macro ignore don't capture any continuations,
        so it work like top level expression.

        You can use call/cc inside ignore, but capturing continuations and
        using it outside of ignore can give unspecified results.`),
    // ------------------------------------------------------------------
    'call/cc': doc(new Macro('call/cc', function(source, state) {
        const cc = state.cc.clone();
        // snapshot the active try handlers so invoking this continuation
        // restores the exact set that was in effect here - escaping a `try`
        // drops its handler, re-entering one re-arms it.
        cc._state.handlers = state.handlers.slice();
        // snapshot the active dynamic-wind winder stack (a Scheme list). When
        // this continuation is invoked, the guards for extents left/entered
        // between now and then are run (see the is_continuation branch in
        // next_pair). *winders* only exists once R7RS.scm has loaded.
        cc._state.winders = global_env.get('*winders*', { throwError: false });
        state.cc = new Continuation('call/cc', null, source, state, function(state) {
            state.env = this.__env__;
            state.cc = this.__continuation__;
            state.object = Pair(state.object, Pair(cc, nil));
            read_only(state.object, '_ignore', true, { hidden: true });
            state.ready = false;
        });
        state.object = source.cdr.car;
        state.ready = false;
        return state;
    }), `(call/cc proc)
         (call-with-current-continuation proc)

         Function capture current continuation and call a procedure with
          that continuation passed as the only argument. The continuation act
         like a procedure that can be called to jump back into the place where
         continuation was captured.`),
    // ------------------------------------------------------------------
    parameterize: doc(new Macro('parameterize', function(source, state) {
        const code = source.cdr;
        const outer_dynamic = state.dynamic_env;
        const env = outer_dynamic.inherit('parameterize').new_frame(null, {});
        let params = code.car;
        if (!is_pair(params)) {
            const t = type(params);
            throw new Error(`Invalid syntax for parameterize expecting pair got ${t}`);
        }
        // evaluate the binding values and install the inherited parameters into
        // a fresh dynamic frame. Values are evaluated in isolation (cc:top_cc);
        // the BODY, however, is evaluated in the SAME tco loop (below) so that a
        // continuation captured inside - or an escape out of - the body works.
        let p = params;
        while (is_pair(p)) {
            const pair = p.car;
            const name = pair.car.valueOf();
            const value = evaluate(pair.cdr.car, { ...state, cc: top_cc });
            // the parameter object is an ordinary binding - resolve it in the
            // lexical environment; only its dynamic binding lives in `env`.
            const param = state.env.get(name, { throwError: false });
            if (!is_parameter(param)) {
                throw new Error(`Unknown parameter ${name}`);
            }
            env.set(name, param.inherit(value));
            p = p.cdr;
        }
        // continue in the current loop: evaluate (begin . body) with the new
        // dynamic environment, then restore the outer one via next_parameterize.
        const body = new Pair(new LSymbol('begin'), code.cdr);
        state.cc = new Continuation('parameterize', null, source, state, next_parameterize, {
            dynamic_env: outer_dynamic
        });
        state.dynamic_env = env;
        state.object = body;
        state.ready = false;
        return state;
    }), `(parameterize ((name value) ...)

         Macro that change the dynamic variable created by make-parameter.`),
    // ------------------------------------------------------------------
    'make-parameter': doc(new Macro('make-parameter', function(source, eval_args) {
        const code = source.cdr;
        // isolate the nested evaluate from the outer continuation (cc), the
        // same way the lambda wrapper does - otherwise `eval_args.cc` leaks and
        // the evaluated value comes back as void/promise instead of the datum.
        const args = { ...eval_args, cc: top_cc };
        const init = evaluate(code.car, args);
        let fn;
        if (is_pair(code.cdr.car)) {
            fn = evaluate(code.cdr.car, args);
        }
        return new Parameter(init, fn);
    }), `(make-parameter init converter)

    Function creates new dynamic variable that can be custimized with parameterize
    macro. The value should be assigned to a variable e.g.:

    (define radix (make-parameter 10))

    The result value is a procedure that return the value of dynamic variable.`),
    // ------------------------------------------------------------------
    'define-syntax-parameter': doc(new Macro('define-syntax-parameter', function(source, eval_args) {
        const code = source.cdr;
        const name = code.car;
        const env = this;
        if (!(name instanceof LSymbol)) {
            throw new Error(`define-syntax-parameter: invalid syntax expecting symbol got ${type(name)}`);
        }
        // cc: top_cc isolates this nested eval - without it the outer
        // continuation leaks in and the result comes back as a promise
        const syntax = evaluate(code.cdr.car, { env, ...eval_args, cc: top_cc });
        typecheck('define-syntax-parameter', syntax, 'syntax', 2);
        syntax.__name__ = name.valueOf();
        if (syntax.__name__ instanceof LString) {
            syntax.__name__ = syntax.__name__.valueOf();
        }
        let __doc__;
        if (is_pair(code.cdr.cdr) &&
            LString.isString(code.cdr.cdr.car)) {
            __doc__ = code.cdr.cdr.car.valueOf();
        }
        env.set(code.car, new SyntaxParameter(syntax), __doc__, true);
    }), `(define-syntax-parameter name syntax [__doc__])

         Binds <keyword> to the transformer obtained by evaluating <transformer spec>.
         The transformer provides the default expansion for the syntax parameter,
         and in the absence of syntax-parameterize, is functionally equivalent to
         define-syntax.`),
    // ------------------------------------------------------------------
    'syntax-parameterize': doc(new Macro('syntax-parameterize', function(source, eval_args) {
        const code = source.cdr;
        const args = global_env.get('list->array')(code.car);
        const env = this.inherit('syntax-parameterize');
        while (args.length) {
            const pair = args.shift();
            if (!(is_pair(pair) || pair.car instanceof LSymbol)) {
                const msg = `invalid syntax for syntax-parameterize: ${repr(code, true)}`;
                throw new Error(`syntax-parameterize: ${msg}`);
            }
            let syntax = evaluate(pair.cdr.car, { ...eval_args, env: this, cc: top_cc });
            const name = pair.car;
            typecheck('syntax-parameterize', syntax, ['syntax']);
            typecheck('syntax-parameterize', name, 'symbol');
            syntax.__name__ = name.valueOf();
            if (syntax.__name__ instanceof LString) {
                syntax.__name__ = syntax.__name__.valueOf();
            }
            const parameter = new SyntaxParameter(syntax);
            // used inside syntax-rules
            if (name.is_gensym()) {
                const symbol = name.literal();
                const parent = this.get(symbol, { throwError: false });
                if (parent instanceof SyntaxParameter) {
                    // create anaphoric binding for literal symbol
                    env.set(symbol, parameter);
                }
            }
            env.set(name, parameter);
        }
        const expr = hygienic_begin([
            env, eval_args.dynamic_env
        ], code.cdr);
        // evaluate the body in the enclosing continuation (in `env` with the
        // parameterized syntax) instead of a nested evaluate - avoids leaking
        // the outer continuation and re-evaluating the result.
        eval_args.env = env;
        eval_args.object = expr;
        eval_args.ready = false;
        return eval_args;
    }), `(syntax-parameterize (bindings) body)

         Macro work similar to let-syntax but the the bindnds will be exposed to the user.
         With syntax-parameterize you can define anaphoric macros.`),
    // ------------------------------------------------------------------
    define: doc(
        Macro.internal('define'),
        `(define name expression)
         (define name expression "doc string")
         (define (function-name . args) . body)

         Macro for defining values. It can be used to define variables,
         or functions. If the first argument is list it will create a function
         with name being first element of the list. This form expands to
         \`(define function-name (lambda args body))\``),
    // ------------------------------------------------------------------
    'set-object!': doc('set-object!', function(obj, key, value, strict = false) {
        var obj_type = typeof obj;
        if (is_null(obj) || (obj_type !== 'object' && obj_type !== 'function')) {
            var msg = typeErrorMessage('set-object!', type(obj), ['object', 'function']);
            throw new TypeError(msg);
        }
        typecheck('set-object!', key, ['string', 'symbol', 'number']);
        obj = unbind(obj);
        key = key.valueOf();
        if (is_pair(obj)) {
            // writing car/cdr this way can make a structure cyclic just like
            // set-car!/set-cdr! do
            pair_mutated();
        }
        if (arguments.length === 2) {
            delete obj[key];
            return;
        }
        if (!Object.isExtensible(obj) && !is_undef(obj[key])) {
            throw new Error("Can't change read only property");
        }
        if (is_prototype(obj) && is_function(value)) {
            obj[key] = unbind(value);
            obj[key][__prototype__] = true;
        } else if (is_function(value) || is_native(value) || is_nil(value) || strict) {
            obj[key] = value;
        } else {
            obj[key] = value && !is_prototype(value) ? value.valueOf() : value;
        }
    }, `(set-object! obj key value)
        (set-object! obj key value strict)

        Function set a property of a JavaScript object. When the strict option
        is used the value is not unboxed.`),
    // ------------------------------------------------------------------
    'null-environment': doc('null-environment', function() {
        return global_env.inherit('null');
    }, `(null-environment)

        Returns a clean environment with only the standard library.`),
    // ------------------------------------------------------------------
    'values': doc('values', function values(...args) {
        return Values(args);
    }, `(values a1 a2 ...)

        If called with more then one element it will create a special
        Values object that can be used in the call-with-values function.`),
    // ------------------------------------------------------------------
    'call-with-values': doc('call-with-values', function(producer, consumer) {
        typecheck('call-with-values', producer, 'function', 1);
        typecheck('call-with-values', consumer, 'function', 2);
        const self = this;
        // the producer may be async (its body awaited a promise), so its result
        // can be a promise of the Values bundle - wait for it before deciding
        // whether to spread. Otherwise the promise would reach the consumer as a
        // single argument, e.g.
        // (call-with-values (lambda () (Promise.resolve 1) (values 1 2)) list)
        // returned (#<Values>) instead of (1 2).
        return unpromise(producer.apply(this), function(maybe) {
            if (maybe instanceof Values) {
                return consumer.apply(self, maybe.valueOf());
            }
            return consumer.call(self, maybe);
        });
    }, `(call-with-values producer consumer)

        Calls the producer procedure with no arguments, then calls the
        consumer procedure with the returned value as an argument -- unless
        the returned value is a special Values object created by (values), if it is
        the values are unpacked and the consumer is called with multiple arguments.`),
    // ------------------------------------------------------------------
    'current-environment': doc('current-environment', function() {
        if (this.__name__ === '__frame__') {
            return this.__parent__;
        }
        return this;
    }, `(current-environment)

        Function that returns the current environment (they're first-class objects!)`),
    // ------------------------------------------------------------------
    'eval': doc('eval', function(code, env) {
        env = env || this.get('interaction-environment').call(this);
        check_code_cycles(code, env);
        return evaluate(code, {
            env,
            dynamic_env: env,
            error: (e) => { throw e; }
        });
    }, `(eval expr)
        (eval expr environment)

        Function that evaluates LIPS Scheme code. If the second argument is provided
        it will be the environment that the code is evaluated in.`),
    'set-debug!': doc(
        function set_debug(x = null) {
            if (x === null) {
                user_env.set('DEBUG', true);
            } else {
                user_env.set('DEBUG', x);
            }
        }, `(set-debug!)
            (set-debug! value)

            Set debug internal value, used internally for debugging. You can use it
            in LIPS with is-debug function.`),
    // ------------------------------------------------------------------
    'inspect': doc(
        function(object, options = { showHidden: true, depth: null }) {
            if (inspect) {
                object = inspect(object, options);
            }
            console.log(object);
        }, `(inspect object)

            logs the arguments without unboxing.`),
    // ------------------------------------------------------------------
    'is-debug': doc(
        is_debug,
        `(is-debug)
         (is-debug value)

         Debug function, which checks if internal debug state is set to
         a given value or true.`),
    // ------------------------------------------------------------------
    lambda: new Macro('lambda', function(source, state) {
        const code = source.cdr;
        delete state.object;
        const self = this;
        function lambda(...args) {
            const { code, rest } = lambda._get_data();
            const eval_args = lambda_scope.call(this, self, lambda, code, args, state);
            const { dynamic_env, use_dynamic } = eval_args;
            // Cache the hygienic (begin . body) wrapper and bind its gensym once
            // in the definition env (`self`) instead of minting a gensym +
            // allocating a Pair on every call. `eval_args.env` inherits from
            // `self`, so the gensym resolves through the lexical chain. Mirrors
            // evaluate_lambda (shares the same _hygienic_body/_begin_gensym
            // fields) - hot when a scheme lambda is used as a JS callback, e.g.
            // array .map over a big array.
            let body = lambda._hygienic_body;
            if (is_undef(body)) {
                const g = gensym('begin');
                lambda._begin_gensym = g;
                body = lambda._hygienic_body = new Pair(g, rest);
                self.set(g, global_env.get('begin'));
            } else {
                // update body to allow mutation of __code__
                body.cdr = rest;
            }
            // dynamic-scope mode evaluates the body with dynamic_env (which does
            // not chain to `self`), so rebind the gensym there per call.
            if (use_dynamic) {
                dynamic_env.set(lambda._begin_gensym, global_env.get('begin'));
            }
            return evaluate(body, { ...eval_args, cc: top_cc });
        }
        // the code the cycle check last accepted, and the pair mutation count
        // it was accepted at
        let checked_code = null;
        let checked_mutations = -1;
        read_only(lambda, '_get_data', () => {
            const env = self;
            // user can mutate the code and add cycle
            const source = lambda.__code__;
            const code = source.cdr;
            // Checking `code` covers both the argument list and the body, and
            // keeps the `lambda` keyword out of operator position - there it
            // would be taken for a macro and its operands left unchecked. It
            // has to run before code.car.length() below, which walks a cyclic
            // argument list forever. Code that is unchanged since the last
            // accepted check cannot have become cyclic, and this runs on every
            // single call - but a verdict that rested on an operator which does
            // not resolve yet is not kept, because binding that name turns its
            // operands from data into code.
            if (checked_code !== code || checked_mutations !== pair_mutations) {
                const info = {};
                check_code_cycles(code, self, false, info);
                checked_code = info.provisional ? null : code;
                checked_mutations = pair_mutations;
            }
            let __doc__;
            if (is_pair(code.cdr) &&
                LString.isString(code.cdr.car) &&
                !is_nil(code.cdr.cdr)) {
                __doc__ = code.cdr.car.valueOf();
            }
            const rest = __doc__ ? code.cdr.cdr : code.cdr;
            const length = is_pair(code.car) ? code.car.length() : null;
            return {
                __doc__,
                length,
                rest,
                code,
                env
            };
        }, { hidden: true });
        lambda.__code__ = source;
        lambda[__lambda__] = true;
        lambda = set_fn_length(lambda, () => {
            const { length } = lambda._get_data();
            return length;
        });
        lambda = doc(lambda, () => {
            const { __doc__ } = lambda._get_data();
            return __doc__;
        }, true);
        // continuation for stack trace
        state.cc = new Continuation('lambda', null, source, state, function(state) {
            state.object = lambda;
            state.env = this.__env__;
            state.cc = this.__continuation__;
            state.ready = true;
        });
        return state;
    }, `(lambda (a b) body)
        (lambda args body)
        (lambda (a b . rest) body)

        The lambda macro creates a new anonymous function. If the first element of
        the body is a string and there is more elements the string is used as the
        documentation string, that can be read using (help fn).`),
    // ------------------------------------------------------------------
    macroexpand: doc(async function(code) {
        // macroexpand is a function (like Common Lisp), NOT a macro, so its
        // argument is already evaluated - quote the code you want expanded:
        // (macroexpand '(when test body)). The expansion is produced in the tco
        // loop in macro_expand mode (see evaluate_code and macroexpand_code).
        return evaluate(code, {
            macro_expand: true,
            env: this.env,
            error: (e) => {
                throw e;
            }
        });
    }, `(macroexpand expr)

        Function that expands all macros in the quoted expression and returns
        the expanded code. Being a function, its argument is evaluated, so pass
        quoted code: (macroexpand '(when x y)).`),
    // ------------------------------------------------------------------
    'macroexpand-1': doc(async function(code) {
        // like macroexpand but expands only the outermost macro use one step
        // (does not recurse into the result or subforms). Also a function, so
        // pass quoted code: (macroexpand-1 '(when x y)).
        if (is_pair(code) && code.car instanceof LSymbol) {
            const value = this.env.get(code.car, { throwError: false });
            if (value && is_macro(value) && !is_internal_macro(value)) {
                const { expr } = await macroexpand_once(value, code, this.env);
                return expr;
            }
        }
        return code;
    }, `(macroexpand-1 expr)

         Function similar to macroexpand but it expands the outermost macro only
         one level and returns the resulting code. Being a function, its argument
         is evaluated, so pass quoted code: (macroexpand-1 '(when x y)).`),
    // ------------------------------------------------------------------
    'define-macro': doc(new Macro(macro, function(source, state) {
        const macro = source.cdr;
        let name, __doc__, body, args;
        if (is_named_macro(macro)) {
            name = macro.car.car.__name__;
            body = macro.cdr;
            args = macro.car.cdr;
        } if (is_lambda_macro(macro)) {
            name = macro.car.__name__;
            const lambda = macro.cdr.car;
            args = lambda.cdr.car;
            body = lambda.cdr.cdr;
        }
        if (name && body && args) {
            if (LString.isString(body.car) && is_pair(body.cdr)) {
                __doc__ = body.car.valueOf();
                body = body.cdr;
            }
            const macro_instance = define_macro(name, args, body, source, __doc__, state);
            this.set(name, macro_instance);
        } else {
            throw new Error('Syntax Error: Invalid `define-macro` expression');
        }
    }), `(define-macro (name . args) body)

         The meta-macro, that creates new macros. If the return value is a list structure
         it will be evaluated where the macro is invoked from. You can use quasiquote \`
         and unquote , and unquote-splicing ,@ inside to create an expression that will be
         evaluated at runtime. Macros works like this: if you pass any expression to a
         macro the arguments will not be evaluated unless the macro's body explicitly
         calls (eval) on it. Because of this a macro can manipulate the expression
         (arguments) as lists.`),
    // ------------------------------------------------------------------
    'syntax-rules': new Macro('syntax-rules', function(source, options) {
        var { use_dynamic, error } = options;
        const macro = source.cdr;
        var env = this;
        // a macro produced by another macro's expansion (source position is a
        // gensym) may carry non-identifier literals substituted from pattern
        // variables - validate leniently there, strictly when written by
        // hand
        const lenient = source.car instanceof LSymbol && source.car.is_gensym();
        if (macro.car instanceof LSymbol) {
            validate_identifiers(macro.cdr.car, { lenient });
        } else {
            validate_identifiers(macro.car, { lenient });
        }
        const captured_macros = collect_macros(macro, env);
        const syntax = new Syntax(function(code, { macro_expand }) {
            log('>> SYNTAX');
            log(code);
            log(macro);
            const scope = env.inherit('syntax');
            const dynamic_env = scope;
            let var_scope = this;
            // for macros that define variables used in macro (2 levels nestting)
            if (var_scope.__name__ === Syntax.__merge_env__) {
                // copy refs for defined gynsyms
                const props = Object.getOwnPropertySymbols(var_scope.__env__);
                props.forEach(symbol => {
                    var_scope.__parent__.set(symbol, var_scope.__env__[symbol]);
                });
                var_scope = var_scope.__parent__;
            }
            var eval_args = { env: scope, dynamic_env, use_dynamic, error };
            let ellipsis, rules, symbols;
            if (macro.car instanceof LSymbol) {
                ellipsis = macro.car;
                symbols = get_identifiers(macro.cdr.car);
                rules = macro.cdr.cdr;
            } else {
                ellipsis = '...';
                symbols = get_identifiers(macro.car);
                rules = macro.cdr;
            }
            // R7RS 4.3.2: a literal takes priority over the ellipsis. If the
            // ellipsis identifier is ALSO declared as a literal it loses its
            // special meaning and is matched/transcribed as an ordinary literal
            // (e.g. `(syntax-rules ... (...) ((_ x) '(x ...)))` yields
            // `(x ...)`, not a repetition). Disable it with a sentinel that no
            // identifier can equal - LSymbol.is only matches strings/symbols by
            // name, an LSymbol, or a RegExp, never a bare JS Symbol.
            const ellipsis_name = ellipsis instanceof LSymbol
                ? ellipsis.valueOf() : ellipsis;
            if (symbols.includes(ellipsis_name)) {
                ellipsis = Symbol.for('lips-disabled-ellipsis');
            }
            try {
                while (!is_nil(rules)) {
                    var rule = rules.car.car;
                    var expr = rules.car.cdr.car;
                    log('[[[ RULE');
                    log(rule);
                    var bindings = extract_patterns(rule, code, symbols, ellipsis, {
                        expansion: this, define: env
                    });
                    if (bindings) {
                        /* c8 ignore next 5 */
                        if (is_debug('syntax-rules')) {
                            console.log(JSON.stringify(symbolize(bindings), true, 2));
                            console.log('PATTERN: ' + rule.toString(true));
                            console.log('MACRO: ' + code.toString(true));
                        }
                        const new_expr = transform_syntax({
                            bindings,
                            expr,
                            symbols,
                            scope,
                            lex_scope: var_scope,
                            ellipsis,
                            captured: captured_macros
                        });
                        log('OUPUT>>> ', new_expr);
                        // TODO: if expression is undefined throw an error
                        if (new_expr) {
                            expr = new_expr;
                        }
                        var new_env = var_scope.merge(scope, Syntax.__merge_env__);
                        if (macro_expand) {
                            return { expr, scope: new_env };
                        }
                        // Return the expansion instead of evaluating it here in
                        // a nested evaluate - the caller evaluates it in the main
                        // loop so continuations work across the macro boundary.
                        return new SyntaxExpansion(expr, new_env);
                    }
                    rules = rules.cdr;
                }
            } catch (e) {
                const location = `\nin macro:\n  ${macro.toString(true)}`;
                if (!e.message.includes(location)) {
                    e.message += location;
                }
                throw e;
            }
            throw new Error(`syntax-rules: no matching syntax in macro ${code.toString(true)}`);
        }, env);
        syntax.__code__ = macro;
        return syntax;
    }, `(syntax-rules () (pattern expression) ...)

        Base of hygienic macros, it will return a new syntax expander
        that works like Lisp macros.`),
    // ------------------------------------------------------------------
    'quote-promise': doc(new Macro('quote-promise', function(source, state) {
        const code = source.cdr;
        // Only the OUTERMOST result of the body is quoted - promises used
        // inside the body (let bindings, arguments, ...) are awaited normally.
        // evaluate_code detects "outermost result" as a promise reaching this
        // continuation (marked with quote_promise), and this continuation wraps
        // whatever the body produced in a QuotedPromise.
        // Defer awaiting for the whole body: while promise_quote is set, any
        // promise reaching evaluate_code is wrapped (not awaited) so it
        // propagates upward - a body that computes with promises stays a promise,
        // while a body of plain values stays a plain value. The continuation
        // clears the flag and returns the result: a promise becomes the escaped
        // QuotedPromise, a non-promise is returned unchanged (quoting a plain
        // value must NOT turn it into a promise).
        state.promise_quote = true;
        state.cc = new Continuation('quote-promise', null, source, state, function(state) {
            state.cc = this.__continuation__;
            state.env = this.__env__;
            state.promise_quote = false;
            const result = state.object;
            if (result instanceof QuotedPromise) {
                state.object = result;
            } else if (is_promise(result)) {
                state.object = new QuotedPromise(result);
            } else {
                state.object = result;
            }
            state.ready = true;
        }, { quote_promise: true });
        state.object = code.car;
        state.ready = false;
        return state;
    }), `(quote-promise expr) or '>expr

         Macro used to escape automatic awaiting of the expression. It will be wrapped
         with a JavaScript class that behaves like Promise but will not be automatically
         resolved by LIPS like normal promises are.`),
    // ------------------------------------------------------------------
    'await': doc(function(object) {
        if (object instanceof QuotedPromise) {
            return object.valueOf();
        }
        return object;
    }, `(await value)

        Unquotes a quoted promise so it can be automagically evaluated (resolved
        to its value).`),
    // ------------------------------------------------------------------
    quote: doc(
        Macro.internal('quote'),
        `(quote expression) or 'expression

         Macro that returns a single LIPS expression as data (it won't evaluate the
         argument). It will return a list if put in front of LIPS code.
         And if put in front of a symbol it will return the symbol itself, not the value
         bound to that name.`),
    // ------------------------------------------------------------------
    'unquote-splicing': doc('unquote-splicing', function() {
        throw new Error(`You can't call \`unquote-splicing\` outside of quasiquote`);
    }, `(unquote-splicing code) or ,@code

        Special form used in the quasiquote macro. It evaluates the expression inside and
        splices the list into quasiquote's result. If it is not the last element of the
        expression, the computed value must be a pair.`),
    // ------------------------------------------------------------------
    'unquote': doc('unquote', function() {
        throw new Error(`You can't call \`unquote\` outside of quasiquote`);
    }, `(unquote code) or ,code

        Special form used in the quasiquote macro. It evaluates the expression inside and
        substitutes the value into quasiquote's result.`),
    // ------------------------------------------------------------------
    quasiquote: (function() {
        // -----------------------------------------------------------------
        // :: New quasiquote based on Alan Bawden's paper
        // :: "Quasiquotation in Lisp". Instead of building the result inline
        // :: the macro expands into code (append/cons/list/quote/...) that is
        // :: then evaluated by the main evaluate loop. Because the unquoted
        // :: expressions become ordinary sub-expressions they compose with
        // :: continuations, promises and tail calls for free.
        // -----------------------------------------------------------------
        function symbol(name) {
            return new LSymbol(name);
        }
        // Resolve builtin operators to their function values so the generated
        // builder code is hygienic: a local binding that shadows an operator
        // name - e.g. `(define-macro (cond . list) ...)` shadows `list`, or a
        // rest arg named `append`/`cons` - must not break the expansion. By
        // embedding the function value (not a symbol) the call bypasses lexical
        // lookup entirely. Looked up lazily because global_env is still being
        // populated when this macro is created.
        const op_cache = {};
        function op(name) {
            if (!(name in op_cache)) {
                op_cache[name] = global_env.get(name);
            }
            return op_cache[name];
        }
        function make_list(...items) {
            return Pair.from_array(items, false);
        }
        function quote(x) {
            return make_list(symbol('quote'), x);
        }
        function make_cons(a, b) {
            return make_list(op('cons'), a, b);
        }
        // (quote ()) - an expression that evaluates to the empty list
        function is_quote_nil(x) {
            return is_pair(x) &&
                LSymbol.is(x.car, 'quote') &&
                is_pair(x.cdr) &&
                is_nil(x.cdr.car);
        }
        // build (append a b) with a couple of algebraic simplifications so
        // that the common cases produce clean code and splicing an atom in
        // tail position (e.g. `(a . ,@x)) creates a proper improper list.
        function make_append(a, b) {
            if (is_quote_nil(b)) {
                return a;
            }
            if (is_quote_nil(a)) {
                return b;
            }
            return make_list(op('append'), a, b);
        }
        function vector_to_list(vector) {
            return Pair.from_array(vector, false);
        }
        // expand code in "value" position - result is code producing the value.
        // A passive unquote/unquote-splicing (depth > 1) is rebuilt with `cons`
        // so that a nested active splice inside it (e.g. `,,@x`) can add several
        // operands to the marker: (unquote a b c).
        function qq_expand(x, depth) {
            if (is_pair(x)) {
                if (LSymbol.is(x.car, 'unquote')) {
                    if (depth === 1) {
                        return x.cdr.car;
                    }
                    return make_cons(quote(symbol('unquote')),
                                     qq_expand(x.cdr, depth - 1));
                }
                if (LSymbol.is(x.car, 'unquote-splicing')) {
                    if (depth === 1) {
                        // tail splice, e.g. `(a . ,@x)
                        return x.cdr.car;
                    }
                    return make_cons(quote(symbol('unquote-splicing')),
                                     qq_expand(x.cdr, depth - 1));
                }
                if (LSymbol.is(x.car, 'quasiquote')) {
                    return make_list(op('list'), quote(symbol('quasiquote')),
                                     qq_expand(x.cdr.car, depth + 1));
                }
                return make_append(qq_expand_list(x.car, depth),
                                   qq_expand(x.cdr, depth));
            }
            if (Array.isArray(x)) {
                return make_list(op('list->array'),
                                 qq_expand(vector_to_list(x), depth));
            }
            if (is_plain_object(x)) {
                return qq_expand_object(x, depth);
            }
            return quote(x);
        }
        // expand code in "list element" position - result is code producing a
        // list that is spliced (via append) into the surrounding list
        function qq_expand_list(x, depth) {
            if (is_pair(x)) {
                if (LSymbol.is(x.car, 'unquote')) {
                    if (depth === 1) {
                        // (unquote a b ...) with several operands splices them
                        // all: ,a -> (list a), (unquote a b) -> (list a b)
                        return new Pair(op('list'), x.cdr);
                    }
                    return make_list(op('list'),
                        make_cons(quote(symbol('unquote')),
                                  qq_expand(x.cdr, depth - 1)));
                }
                if (LSymbol.is(x.car, 'unquote-splicing')) {
                    if (depth === 1) {
                        // (unquote-splicing a b ...) -> (append a b ...)
                        return new Pair(op('append'), x.cdr);
                    }
                    return make_list(op('list'),
                        make_cons(quote(symbol('unquote-splicing')),
                                  qq_expand(x.cdr, depth - 1)));
                }
                if (LSymbol.is(x.car, 'quasiquote')) {
                    return make_list(op('list'),
                        make_list(op('list'), quote(symbol('quasiquote')),
                                  qq_expand(x.cdr.car, depth + 1)));
                }
                return make_list(op('list'),
                    make_append(qq_expand_list(x.car, depth),
                                qq_expand(x.cdr, depth)));
            }
            if (Array.isArray(x)) {
                return make_list(op('list'),
                    make_list(op('list->array'),
                              qq_expand(vector_to_list(x), depth)));
            }
            if (is_plain_object(x)) {
                return make_list(op('list'), qq_expand_object(x, depth));
            }
            return quote(make_list(x));
        }
        // objects (&(...)) have no splicing; expand into code that builds a
        // fresh object and assigns each value with set-object! (so that
        // list/pair values are stored verbatim rather than recursively
        // converted):
        //
        //   (let ((obj (Object.fromEntries (Array))))
        //     (set-object! obj "key" <value>)
        //     ...
        //     obj)
        function qq_expand_object(object, depth) {
            const obj = gensym('obj');
            const setters = Object.keys(object).map(key => {
                const value = object[key];
                if (is_pair(value) && LSymbol.is(value.car, 'unquote-splicing')) {
                    throw new Error("You can't call `unquote-splicing` inside an object");
                }
                return make_list(op('set-object!'), obj, LString(key),
                                 qq_expand(value, depth));
            });
            const bindings = make_list(
                make_list(obj, make_list(symbol('Object.fromEntries'),
                                         make_list(symbol('Array'))))
            );
            return Pair.from_array([symbol('let'), bindings, ...setters, obj], false);
        }
        return Macro.defmacro('quasiquote', function(source, state) {
            const arg = source.cdr;
            let result;
            if (plain_quasiquote(arg.car)) {
                // fully literal quasiquote behaves like quote (shared constant)
                result = quote(arg.car);
            } else {
                result = qq_expand(arg.car, 1);
            }
            // returning something other than `state` makes evaluate_code set
            // it as the object to evaluate next, so the generated builder code
            // runs through the normal evaluate loop.
            state.object = result;
            state.ready = false;
            return result;
        }, `(quasiquote list)

            Similar macro to \`quote\` but inside it you can use special expressions
            (unquote x) abbreviated to ,x that will evaluate x and insert its value
            verbatim or (unquote-splicing x) abbreviated to ,@x that will evaluate x
            and splice the value into the result. Best used with macros but it
            can be used outside.`);
    })(),
    // ------------------------------------------------------------------
    clone: doc('clone', function clone(list) {
        typecheck('clone', list, 'pair');
        return list.clone();
    }, `(clone list)

        Function that returns a clone of the list, that does not share any pairs with the
        original, so the clone can be safely mutated without affecting the original.`),
    // ------------------------------------------------------------------
    append: doc('append', function append(...items) {
        items = items.map(item => {
            if (is_pair(item)) {
                return item.clone();
            }
            return item;
        });
        return global_env.get('append!').call(this, ...items);
    }, `(append item ...)

        Function that creates a new list with each argument appended end-to-end.
        It will always return a new list and not modify its arguments.`),
    // ------------------------------------------------------------------
    'append!': doc('append!', function(...items) {
        var is_list = global_env.get('list?');
        const last = items.length - 1;
        return items.reduce((acc, item, i) => {
            typecheck('append!', acc, ['nil', 'pair']);
            // only the non-last arguments must be proper lists; the last
            // argument may be an improper list or any object (R7RS append) so
            // that e.g. `(append '(a) '(b . c)) => (a b . c) works.
            if (i < last && (is_pair(item) || is_nil(item)) && !is_list(item)) {
                throw new Error('append!: Invalid argument, value is not a list');
            }
            if (is_nil(acc)) {
                if (is_nil(item)) {
                    return nil;
                }
                return item;
            }
            if (is_null(item)) {
                return acc;
            }
            // R7RS: the last argument becomes the tail verbatim. A vector is
            // not a list, so it must not be spliced - attach it as the
            // improper tail (Pair::append would otherwise convert the array
            // into a list, e.g. `(a . ,#(2)) => (a 2) instead of (a . #(2))).
            if (i === last && item instanceof Array) {
                let p = acc;
                while (is_pair(p) && !is_nil(p.cdr)) {
                    p = p.cdr;
                }
                p.cdr = item;
                pair_mutated();
                return acc;
            }
            return acc.append(item);
        }, nil);
    }, `(append! arg1 ...)

        Destructive version of append, it can modify the lists in place. It returns
        a new list where each argument is appended to the end. It may modify
        lists added as arguments.`),
    // ------------------------------------------------------------------
    reverse: doc('reverse', function reverse(arg) {
        typecheck('reverse', arg, ['array', 'pair', 'nil']);
        if (is_nil(arg)) {
            return nil;
        }
        if (is_pair(arg)) {
            let result = nil;
            let node = arg;
            while (is_pair(node)) {
                result = new Pair(node.car, result);
                node = node.cdr;
            }
            return result;
        } else if (Array.isArray(arg)) {
            return arg.reverse();
        } else {
            throw new TypeError(typeErrorMessage('reverse', type(arg), 'array or pair'));
        }
    }, `(reverse list)

        Function that reverses the list or array. If value is not a list
        or array it will error.`),
    // ------------------------------------------------------------------
    nth: doc('nth', function nth(index, obj) {
        typecheck('nth', index, 'number');
        typecheck('nth', obj, ['array', 'pair']);
        if (is_pair(obj)) {
            var node = obj;
            var count = 0;
            while (count < index) {
                if (!node.cdr || is_nil(node.cdr) || node.have_cycles('cdr')) {
                    return nil;
                }
                node = node.cdr;
                count++;
            }
            return node.car;
        } else if (obj instanceof Array) {
            return obj[index];
        } else {
            throw new TypeError(typeErrorMessage('nth', type(obj), 'array or pair', 2));
        }
    }, `(nth index obj)

        Function that returns the nth element of the list or array.
        If used with a non-indexable value it will error.`),
    // ------------------------------------------------------------------
    list: doc('list', function list(...args) {
        return args.reverse().reduce((list, item) => new Pair(item, list), nil);
    }, `(list . args)

        Function that creates a new list out of its arguments.`),
    // ------------------------------------------------------------------
    substring: doc('substring', function substring(string, start, end) {
        typecheck('substring', string, 'string');
        typecheck('substring', start, 'number');
        typecheck('substring', end, ['number', 'void']);
        return string.substring(start.valueOf(), end && end.valueOf());
    }, `(substring string start end)

        Function that returns the slice of the string starting at start and ending
        with end.`),
    // ------------------------------------------------------------------
    concat: doc('concat', function concat(...args) {
        args.forEach((arg, i) => typecheck('concat', arg, 'string', i + 1));
        return args.join('');
    }, `(string-append string string2 ...)

        Function that creates a new string by joining its arguments.`),
    // ------------------------------------------------------------------
    join: doc('join', function join(separator, list) {
        typecheck('join', separator, 'string');
        typecheck('join', list, ['pair', 'nil']);
        return global_env.get('list->array')(list).join(separator);
    }, `(join separator list)

        Function that returns a string by joining elements of the list using separator.`),
    // ------------------------------------------------------------------
    split: doc('split', function split(separator, string) {
        typecheck('split', separator, ['regex', 'string']);
        typecheck('split', string, 'string');
        return global_env.get('array->list')(string.split(separator));
    }, `(split separator string)

        Function that creates a list by splitting string by separator which can
        be a string or regular expression.`),
    // ------------------------------------------------------------------
    replace: doc('replace', function replace(pattern, replacement, string) {
        typecheck('replace', pattern, ['regex', 'string']);
        typecheck('replace', replacement, ['string', 'function']);
        typecheck('replace', string, 'string');
        if (is_function(replacement)) {
            // ref: https://stackoverflow.com/a/48032528/387194
            const replacements = [];
            string.replace(pattern, function(...args) {
                replacements.push(replacement(...args));
            });
            return unpromise(replacements, replacements => {
                return string.replace(pattern, () => replacements.shift());
            });
        }
        return string.replace(pattern, replacement);
    }, `(replace pattern replacement string)

        Function that changes pattern to replacement inside string. Pattern can be a
        string or regex and replacement can be function or string. See Javascript
        String.replace().`),
    // ------------------------------------------------------------------
    match: doc('match', function match(pattern, string) {
        typecheck('match', pattern, ['regex', 'string']);
        typecheck('match', string, 'string');
        var m = string.match(pattern);
        return m ? global_env.get('array->list')(m) : false;
    }, `(match pattern string)

        Function that returns a match object from JavaScript as a list or #f if
        no match.`),
    // ------------------------------------------------------------------
    search: doc('search', function search(pattern, string) {
        typecheck('search', pattern, ['regex', 'string']);
        typecheck('search', string, 'string');
        return string.search(pattern);
    }, `(search pattern string)

        Function that returns the first found index of the pattern inside a string.`),
    // ------------------------------------------------------------------
    repr: doc('repr', function repr(obj, quote, ...args) {
        return to_string(obj, quote, ...args);
    }, `(repr obj)

        Function that returns a LIPS code representation of the object as a string.`),
    // ------------------------------------------------------------------
    'escape-regex': doc('escape-regex', function(string) {
        typecheck('escape-regex', string, 'string');
        return escape_regex(string.valueOf());
    }, `(escape-regex string)

        Function that returns a new string where all special operators used in regex,
        are escaped with backslashes so they can be used in the RegExp constructor
        to match a literal string.`),
    // ------------------------------------------------------------------
    env: doc('env', function env(env) {
        env = env || this.env;
        const names = Object.keys(env.__env__).map(LSymbol);
        let result;
        if (names.length) {
            result = Pair.from_array(names);
        } else {
            result = nil;
        }
        if (env.__parent__ instanceof Environment) {
            return global_env.get('env').call(this, env.__parent__).append(result);
        }
        return result;
    }, `(env)
        (env obj)

        Function that returns a list of names (functions, macros and variables)
        that are bound in the current environment or one of its parents.`),
    // ------------------------------------------------------------------
    'new': doc('new', function(obj, ...args) {
        const cls = unbind(obj);
        let instance;
        if (cls[Symbol.for("__class__")]) {
            instance = new cls(...args);
        } else {
            instance = new cls(...args.map(x => unbox(x)));
        }
        return instance;
    }, `(new obj . args)

        Function that creates new JavaScript instance of an object.`),
    // ------------------------------------------------------------------
    'typecheck': doc(
        typecheck,
        `(typecheck label value type [position])

         Checks the type of value and errors if the type is not one allowed.  Type can be
         string or list of strings. The position optional argument is used to create a
         proper error message for the nth argument of function calls.`),
    // ------------------------------------------------------------------
    'typecheck-number': doc(
        typecheck_number,
        `(typecheck-number label value type [position])

         Function similar to typecheck but checks if the argument is a number
         and specific type of number e.g. complex.`),
    // ------------------------------------------------------------------
    'unset-special!': doc('unset-special!', function(symbol) {
        typecheck('remove-special!', symbol, ['string', 'regex']);
        specials.remove(symbol.valueOf());
    }, `(unset-special! name)

        Function that removes a special symbol from parser added by \`set-special!\`,
        name must be a string.`),
    // ------------------------------------------------------------------
    'set-special!': doc('set-special!', function(seq, value, type = specials.LITERAL) {
        typecheck('set-special!', seq, ['string', 'regex'], 1);
        typecheck('set-special!', value, ['function', 'macro', 'syntax'], 2);
        specials.append(seq.valueOf(), value, type);
    }, `(set-special! seq value [type])

        Add a new syntax extension to the parser. When parser found the new seq string
        in the input stream it will invoke the function or a macro and return the output
        at parse time.

        The arguments to the function or macro depends on the type of extension:

        * lips.specials.SYMBOL will not process the next tokens only call the extension
        * lips.specials.LITERAL will read next expression and pass it as first argument
        * lips.specials.SPLICE will read next expression which needs to be a list and
          spread the list into the function arguments.`),
    // ------------------------------------------------------------------
    'get': get,
    '.': get,
    // ------------------------------------------------------------------
    'unbind': doc(
        unbind,
        `(unbind fn)

         Function that removes the weak 'this' binding from a function so you
         can get properties from the actual function object.`),
    // ------------------------------------------------------------------
    type: doc(
        type,
        `(type object)

         Function that returns the type of an object as string.`),
    // ------------------------------------------------------------------
    'debugger': doc('debugger', function() {
        debugger;
    }, `(debugger)

        Function that triggers the JavaScript debugger (e.g. the browser devtools)
        using the "debugger;" statement. If a debugger is not running this
        function does nothing.`),
    // ------------------------------------------------------------------
    'in': doc('in', function(a, b) {
        if (a instanceof LSymbol ||
            a instanceof LString ||
            a instanceof LNumber) {
            a = a.valueOf();
        }
        return a in unbox(b);
    }, `(in key value)

        Function that uses the Javascript "in" operator to check if key is
        a valid property in the value.`),
    // ------------------------------------------------------------------
    'instance?': doc('instance?', function(obj) {
        return is_instance(obj);
    }, `(instance? obj)

        Checks if object is an instance, created with a new operator`),
    // ------------------------------------------------------------------
    'worker?': doc(
        'worker?',
        is_worker,
        `(worker?)

         Function check if the script run in Web Worker`),
    // ------------------------------------------------------------------
    'instanceof': doc('instanceof', function(type, obj) {
        return typeof obj === 'object' && obj instanceof unbind(type);
    }, `(instanceof type obj)

        Predicate that tests if the obj is an instance of type.`),
    // ------------------------------------------------------------------
    'prototype?': doc(
        'prototype?',
        is_prototype,
        `(prototype? obj)

         Predicate that tests if value is a valid JavaScript prototype,
         i.e. calling (new) with it will not throw '<x> is not a constructor'.`),
    // ------------------------------------------------------------------
    'macro?': doc('macro?', function(obj) {
        return obj instanceof Macro;
    }, `(macro? expression)

        Predicate that tests if value is a macro.`),
    // ------------------------------------------------------------------
    'continuation?': doc(
        'continuation?',
        is_continuation,
        `(continuation? expression)

         Predicate that tests if value is a callable continuation.`),
    // ------------------------------------------------------------------
    'function?': doc(
        'function?',
        is_function,
        `(function? expression)

         Predicate that tests if value is a callable function.`),
    // ------------------------------------------------------------------
    'real?': doc('real?', function(value) {
        if (type(value) !== 'number') {
            return false;
        }
        if (value instanceof LNumber) {
            return value.isFloat();
        }
        return LNumber.isFloat(value);
    }, `(real? number)

        Predicate that tests if value is a real number (not complex).`),
    // ------------------------------------------------------------------
    'number?': doc('number?', function(x) {
        return Number.isNaN(x) || LNumber.isNumber(x);
    }, `(number? expression)

        Predicate that tests if value is a number or NaN value.`),
    // ------------------------------------------------------------------
    'string?': doc('string?', function(obj) {
        return LString.isString(obj);
    }, `(string? expression)

        Predicate that tests if value is a string.`),
    // ------------------------------------------------------------------
    'pair?': doc(
        'pair?',
        is_pair,
        `(pair? expression)

         Predicate that tests if value is a pair or list structure.`),
    // ------------------------------------------------------------------
    'regex?': doc('regex?', function(obj) {
        return obj instanceof RegExp;
    }, `(regex? expression)

        Predicate that tests if value is a regular expression.`),
    // ------------------------------------------------------------------
    'null?': doc('null?', function(obj) {
        return is_null(obj);
    }, `(null? expression)

        Predicate that tests if value is null-ish (i.e. undefined, nil, or
        Javascript null).`),
    // ------------------------------------------------------------------
    'boolean?': doc('boolean?', function(obj) {
        return typeof obj === 'boolean';
    }, `(boolean? expression)

        Predicate that tests if value is a boolean (#t or #f).`),
    // ------------------------------------------------------------------
    'symbol?': doc('symbol?', function(obj) {
        return obj instanceof LSymbol;
    }, `(symbol? expression)

        Predicate that tests if value is a LIPS symbol.`),
    // ------------------------------------------------------------------
    'array?': doc('array?', function(obj) {
        return obj instanceof Array;
    }, `(array? expression)

        Predicate that tests if value is an array.`),
    // ------------------------------------------------------------------
    'object?': doc('object?', function(obj) {
        return !is_nil(obj) && obj !== null &&
            !(obj instanceof LCharacter) &&
            !(obj instanceof RegExp) &&
            !(obj instanceof LString) &&
            !is_pair(obj) &&
            !(obj instanceof LNumber) &&
            typeof obj === 'object' &&
            !(obj instanceof Array);
    }, `(object? expression)

        Predicate that tests if value is an plain object (not another LIPS type).`),
    // ------------------------------------------------------------------
    flatten: doc('flatten', function flatten(list) {
        typecheck('flatten', list, 'pair');
        return list.flatten();
    }, `(flatten list)

        Returns a shallow list from tree structure (pairs).`),
    // ------------------------------------------------------------------
    'vector-append': doc('vector-append', function(...args) {
        if (!args.length) {
            return [];
        }
        typecheck_args('vector-append', args, 'array');
        const [first, ...rest] = args;
        return first.concat(...rest);
    }, `(vector-append v1 v2 ...)

         Returns new vector by combining it's arguments that should be vectors.`),
    // ------------------------------------------------------------------
    'array->list': doc('array->list', function(array) {
        typecheck('array->list', array, 'array');
        return Pair.from_array(array, false);
    }, `(array->list array)

        Function that converts a JavaScript array to a LIPS cons list.`),
    // ------------------------------------------------------------------
    'tree->array': doc(
        'tree->array',
        to_array('tree->array', true),
        `(tree->array list)

         Function that converts a LIPS cons tree structure into a JavaScript array.`),
    // ------------------------------------------------------------------
    'list->array': doc(
        'list->array',
        to_array('list->array'),
        `(list->array list)

         Function that converts a LIPS list into a JavaScript array.`),
    // ------------------------------------------------------------------
    apply: doc('apply', function apply(fn, ...args) {
        typecheck('apply', fn, 'function', 1);
        const last = args.pop();
        typecheck('apply', last, ['pair', 'nil'], args.length + 2);
        args = args.concat(global_env.get('list->array').call(this, last));
        return fn.apply(this, prepare_fn_args(fn, args));
    }, `(apply fn list)

        Function that calls fn with the list of arguments.`),
    // ------------------------------------------------------------------
    length: doc('length', function length(obj) {
        if (!obj || is_nil(obj)) {
            return 0;
        }
        if (is_pair(obj)) {
            return obj.length();
        }
        if ("length" in obj) {
            return obj.length;
        }
    }, `(length expression)

        Function that returns the length of the object. The object can be a LIPS
        list or any object that has a "length" property. Returns undefined if the
        length could not be found.`),
    // ------------------------------------------------------------------
    'string->number': doc('string->number', function(arg, radix = 10) {
        typecheck('string->number', arg, 'string', 1);
        typecheck('string->number', radix, 'number', 2);
        arg = arg.valueOf();
        radix = radix.valueOf();
        if (arg.match(rational_bare_re) || arg.match(rational_re)) {
            return parse_rational(arg, radix);
        } else if (arg.match(complex_bare_re) || arg.match(complex_re)) {
            return parse_complex(arg, radix);
        } else {
            const valid_bare = (radix === 10 && !arg.match(/e/i)) || radix === 16;
            if (arg.match(int_bare_re) && valid_bare || arg.match(int_re)) {
                return parse_integer(arg, radix);
            }
            if (arg.match(float_re)) {
                return parse_float(arg);
            }
        }
        return false;
    }, `(string->number number [radix])

        Function that parses a string into a number.`),
    // ------------------------------------------------------------------
    'try': doc(new Macro('try', function(source, state) {
        const code = source.cdr;
        let catch_clause = null, finally_clause = null;
        let rest = code.cdr;
        if (is_pair(rest) && is_pair(rest.car) &&
            LSymbol.is(rest.car.car, 'catch')) {
            catch_clause = rest.car;
            rest = rest.cdr;
        }
        if (is_pair(rest) && is_pair(rest.car) &&
            LSymbol.is(rest.car.car, 'finally')) {
            finally_clause = rest.car;
        }
        if (!catch_clause && !finally_clause) {
            throw new Error('try: invalid syntax');
        }
        let catch_var = null;
        if (catch_clause) {
            if (!is_pair(catch_clause.cdr) || !is_pair(catch_clause.cdr.car)) {
                throw new Error('try: invalid syntax: catch require variable name');
            }
            catch_var = catch_clause.cdr.car.car;
            if (!(catch_var instanceof LSymbol)) {
                throw new Error('try: invalid syntax: catch require variable name');
            }
        }
        // Register an exception handler for the dynamic extent of the body.
        // The main tco_generator loop dispatches to it (running the catch
        // and/or finally clause) when an exception is thrown while evaluating
        // the body - see the loop in tco_generator.
        const handler = {
            env: this,
            use_dynamic: state.use_dynamic,
            dynamic_env: state.dynamic_env,
            catch_var,
            catch_body: catch_clause ? catch_clause.cdr.cdr : null,
            finally_body: finally_clause ? finally_clause.cdr : null,
            return_cc: state.cc,
            source
        };
        state.handlers.push(handler);
        // normal completion of the body: unregister the handler, run finally
        // (if any) and continue with the body's value.
        state.cc = new Continuation('try', null, source, state, function(st) {
            const result = st.object;
            unregister_handler(st, handler);
            finish_try(st, handler, 'return', result);
        });
        state.object = code.car;
        state.ready = false;
        return state;
    }), `(try expr (catch (e) code))
         (try expr (catch (e) code) (finally code))
         (try expr (finally code))

         Macro that executes expr and catches any exceptions thrown. If catch is provided
         it's executed when an error is thrown. If finally is provided it's always
         executed at the end.`),
    // ------------------------------------------------------------------
    'raise-continuable': doc('raise-continuable', function(object) {
        throw new Continuable(object);
    }, `(raise-continuable message)`),
    // ------------------------------------------------------------------
    'raise': doc('raise', function(obj) {
        throw obj;
    }, `(raise obj)

        Throws the object verbatim (no wrapping an a new Error).`),
    // ------------------------------------------------------------------
    'throw': doc('throw', function(message) {
        throw new Error(message);
    }, `(throw string)

        Throws a new exception.`),
    // ------------------------------------------------------------------
    matcher: doc(
        'matcher',
        matcher,
        `(matcher object)

         Higher order function return function that compares argument to object`),
    // ------------------------------------------------------------------
    'list?': doc('list?', function(obj) {
        var node = obj;
        while (true) {
            if (is_nil(node)) {
                return true;
            }
            if (!is_pair(node)) {
                return false;
            }
            if (node.have_cycles('cdr')) {
                return false;
            }
            node = node.cdr;
        }
    }, `(list? obj)

        Predicate that tests if value is a proper linked list structure.
        The car of each pair can be any value. It returns false on cyclic lists."`),
    // ------------------------------------------------------------------
    pluck: doc('pluck', function pluck(...keys) {
        return function(obj) {
            keys = keys.map(x => x instanceof LSymbol ? x.__name__ : x);
            if (keys.length === 0) {
                return nil;
            } else if (keys.length === 1) {
                const [key] = keys;
                return obj[key];
            }
            var result = {};
            keys.forEach((key) => {
                result[key] = obj[key];
            });
            return result;
        };
    }, `(pluck . strings)

        If called with a single string it will return a function that when
        called with an object will return that key from the object.
        If called with more then one string the returned function will
        create a new object by copying all properties from the given object.`),
    // ------------------------------------------------------------------
    compose: doc(
        compose,
        `(compose . fns)

         Higher-order function that creates a new function that applies all functions
         from right to left and returns the last value. Reverse of pipe.
         e.g.:
         ((compose (curry + 2) (curry * 3)) 10) ==> (+ 2 (* 3 10)) ==> 32`),
    pipe: doc(
        pipe,
        `(pipe . fns)

         Higher-order function that creates a new function that applies all functions
         from left to right and returns the last value. Reverse of compose.
         e.g.:
         ((pipe (curry + 2) (curry * 3)) 10) ==> (* 3 (+ 2 10)) ==> 36`),
    curry: doc(
        curry,
        `(curry fn . args)

         Higher-order function that creates a curried version of the function.
         The result function will have partially applied arguments and it
         will keep returning one-argument functions until all arguments are provided,
         then it calls the original function with the accumulated arguments.

         e.g.:
         (define (add a b c d) (+ a b c d))
         (define add1 (curry add 1))
         (define add12 (add 2))
         (display (add12 3 4))`),
    // ------------------------------------------------------------------
    // Numbers
    // ------------------------------------------------------------------
    gcd: doc('gcd', function gcd(...args) {
        typecheck_args('gcd', args, 'number');
        if (!args.length) {
            return LNumber(0);
        }
        return args.reduce(function(result, item) {
            return result.gcd(item);
        });
    }, `(gcd n1 n2 ...)

        Function that returns the greatest common divisor of the arguments.`),
    // ------------------------------------------------------------------
    // ref: https://rosettacode.org/wiki/Least_common_multiple#JavaScript
    // ------------------------------------------------------------------
    lcm: doc('lcm', function lcm(...args) {
        typecheck_args('lcm', args, 'number');
        if (!args.length) {
            return LNumber(1);
        }
        let inexact = LNumber.isFloat(args[0]);
        var n = args.length, a = abs(args[0]);
        for (var i = 1; i < n; i++) {
            if (LNumber.isFloat(args[i])) {
                inexact = true;
            }
            var b = abs(args[i]), c = a;
            while (a && b) {
                a > b ? a %= b : b %= a;
            }
            a = abs(c * args[i]) / (a + b);
        }
        if (inexact) {
            return LFloat(a);
        }
        return LNumber(a);
    }, `(lcm n1 n2 ...)

        Function that returns the least common multiple of the arguments.`),
    // ------------------------------------------------------------------
    'odd?': doc('odd?', single_math_op(function(num) {
        return LNumber(num).isOdd();
    }), `(odd? number)

         Checks if number is odd.`),
    // ------------------------------------------------------------------
    'even?': doc('even?', single_math_op(function(num) {
        return LNumber(num).isEven();
    }), `(even? number)

         Checks if number is even.`),
    // ------------------------------------------------------------------
    // math functions
    '*': doc('*', reduce_math_op(function(a, b) {
        return LNumber(a).mul(b);
    }, LNumber(1)), `(* . numbers)

        Multiplies all numbers passed as arguments. If single value is passed
        it will return that value.`),
    // ------------------------------------------------------------------
    '+': doc('+', reduce_math_op(function(a, b) {
        return LNumber(a).add(b);
    }, LNumber(0)), `(+ . numbers)

        Sums all numbers passed as arguments. If single value is passed it will
        return that value.`),
    // ------------------------------------------------------------------
    '-': doc('-', function(...args) {
        if (args.length === 0) {
            throw new Error('-: procedure require at least one argument');
        }
        typecheck_args('-', args, 'number');
        if (args.length === 1) {
            return LNumber(args[0]).sub();
        }
        if (args.length) {
            return args.reduce(binary_math_op(function(a, b) {
                return LNumber(a).sub(b);
            }));
        }
    }, `(- n1 n2 ...)
        (- n)

        Subtracts n2 and subsequent numbers from n1. If only one argument is passed
        it will negate the value.`),
    // ------------------------------------------------------------------
    '/': doc('/', function(...args) {
        if (args.length === 0) {
            throw new Error('/: procedure require at least one argument');
        }
        typecheck_args('/', args, 'number');
        if (args.length === 1) {
            return LNumber(1).div(args[0]);
        }
        return args.reduce(binary_math_op(function(a, b) {
            return LNumber(a).div(b);
        }));
    }, `(/ n1 n2 ...)
        (/ n)

        Divides n1 by n2 and subsequent arguments one by one. If single argument
        is passed it will calculate (/ 1 n).`),
    // ------------------------------------------------------------------
    abs: doc('abs', single_math_op(function(n) {
        return LNumber(n).abs();
    }), `(abs number)

         Function that returns the absolute value (magnitude) of number.`),
    // ------------------------------------------------------------------
    truncate: doc('truncate', function(n) {
        typecheck('truncate', n, 'number');
        const is_float = LNumber.isFloat(n);
        if (is_float || LNumber.isRational(n)) {
            if (n instanceof LNumber) {
                n = n.valueOf();
            }
            const result = truncate(n);
            if (is_float) {
                return LFloat(result);
            }
            return LNumber(result);
        }
        return n;
    }, `(truncate n)

        Function that returns the integer part (floor) of a fraction (real or rational).`),
    // ------------------------------------------------------------------
    sqrt: doc('sqrt', single_math_op(function(n) {
        return LNumber(n).sqrt();
    }), `(sqrt number)

         Function that returns the square root of the number.`),
    // ------------------------------------------------------------------
    '**': doc('**', binary_math_op(function(a, b) {
        a = LNumber(a);
        b = LNumber(b);
        if (LNumber.isInteger(b)) {
            const neg = b.cmp(0) === -1;
            if (neg) {
                b = b.sub();
            }
            if (LNumber.isRational(a)) {
                if (neg) {
                    const denom = a.__denom__.pow(b);
                    if (a.__num__.cmp(1) === 0) {
                        return denom;
                    }
                    const num = a.__num__.pow(b);
                    return LRational({
                        num: denom,
                        denom: num
                    });
                }
                return LRational({
                    num: a.__num__.pow(b),
                    denom: a.__denom__.pow(b)
                });
            }
            if (neg) {
                return LRational({ num: 1, denom: a.pow(b) });
            }
        }
        if (LNumber.isRational(b) && a.cmp(0) === -1) {
            const denom = b.__denom__;
            const num = b.__num__;

            // square root of negative value can create exact complex without
            // real value
            if (denom.cmp(2) === 0) {
                let base = a.abs().pow(LRational({ num: 1, denom: 2 }));
                [, base] = a.coerce(base); // get 3.0 when a == -9.0
                if (b.cmp(0) === 1) {
                    return LComplex({
                        re: LNumber(0),
                        im: base
                    });
                }
                if (num.cmp(0) === -1) {
                    return LComplex({
                        re: LNumber(0),
                        im: LRational({ num: -1, denom: base })
                    });
                }
            }

            // this will create complex float, that can have rounding errors
            const exponent = b.valueOf();
            const alpha = exponent * Math.PI;
            const base = a.abs().pow(exponent);

            const re = base.mul(Math.cos(alpha));
            const im = base.mul(Math.sin(alpha));

            return LComplex({ re, im });
        }
        [a, b] = a.coerce(b);
        const result = a.pow(b);
        if (LNumber.isFloat(a) || LNumber.isFloat(b)) {
            return LFloat(result);
        }
        return result;
    }), `(** a b)

         Function that calculates number a to to the power of b.`),
    // ------------------------------------------------------------------
    '1+': doc('1+', single_math_op(function(number) {
        return LNumber(number).add(1);
    }), `(1+ number)

         Function that adds 1 to the number and return result.`),
    // ------------------------------------------------------------------
    '1-': doc(single_math_op(function(number) {
        return LNumber(number).sub(1);
    }), `(1- number)

         Function that subtracts 1 from the number and return result.`),
    // ------------------------------------------------------------------
    '%': doc('%', function(a, b) {
        typecheck_args('%', [a, b], 'number');
        return LNumber(a).rem(b);
    }, `(% n1 n2)

        Function returns the remainder of n1/n2 (modulo).`),
    // ------------------------------------------------------------------
    // Booleans
    '==': doc('==', function(...args) {
        typecheck_args('==', args, 'number');
        return seq_compare((a, b) => LNumber(a).cmp(b) === 0, args);
    }, `(== x1 x2 ...)}

        Function that compares its numerical arguments and checks if they are
        all equal.`),
    // ------------------------------------------------------------------
    '>': doc('>', function(...args) {
        typecheck_numbers('>', args, ['bigint', 'float', 'rational']);
        return seq_compare((a, b) => LNumber(a).cmp(b) === 1, args);
    }, `(> x1 x2 x3 ...)

        Function that compares its numerical arguments and checks if they are
        monotonically decreasing, i.e. x1 > x2 and x2 > x3 and so on.`),
    // ------------------------------------------------------------------
    '<': doc('<', function(...args) {
        typecheck_numbers('<', args, ['bigint', 'float', 'rational']);
        return seq_compare((a, b) => LNumber(a).cmp(b) === -1, args);
    }, `(< x1 x2 ...)

        Function that compares its numerical arguments and checks if they are
        monotonically increasing, i.e. x1 < x2 and x2 < x3 and so on.`),
    // ------------------------------------------------------------------
    '<=': doc('<=', function(...args) {
        typecheck_numbers('<=', args, ['bigint', 'float', 'rational']);
        return seq_compare((a, b) => [0, -1].includes(LNumber(a).cmp(b)), args);
    }, `(<= x1 x2 ...)

        Function that compares its numerical arguments and checks if they are
        monotonically nondecreasing, i.e. x1 <= x2 and x2 <= x3 and so on.`),
    // ------------------------------------------------------------------
    '>=': doc('>=', function(...args) {
        typecheck_numbers('>=', args, ['bigint', 'float', 'rational']);
        return seq_compare((a, b) => [0, 1].includes(LNumber(a).cmp(b)), args);
    }, `(>= x1 x2 ...)

        Function that compares its numerical arguments and checks if they are
        monotonically nonincreasing, i.e. x1 >= x2 and x2 >= x3 and so on.`),
    // ------------------------------------------------------------------
    'eq?': doc(
        'eq?',
        equal,
        `(eq? a b)

         Function that compares two values if they are identical.`),
    // ------------------------------------------------------------------
    // bit operations
    '|': doc('|', function(a, b) {
        return LNumber(a).or(b);
    }, `(| a b)

        Function that calculates the bitwise or operation.`),
    // ------------------------------------------------------------------
    '&': doc('&', function(a, b) {
        return LNumber(a).and(b);
    }, `(& a b)

        Function that calculates the bitwise and operation.`),
    // ------------------------------------------------------------------
    '~': doc('~', function(a) {
        return LNumber(a).neg();
    }, `(~ number)

        Function that calculates the bitwise inverse (flip all the bits).`),
    // ------------------------------------------------------------------
    '^': doc('^', function(a, b) {
        return LNumber(a).op('^', b);
    }, `(^ a b)

        Function that calculates the bitwise xor (exclusive or) operation.`),
    // ------------------------------------------------------------------
    '>>': doc('>>', function(a, b) {
        return LNumber(a).shr(b);
    }, `(>> a b)

        Function that right shifts the value a by value b bits.`),
    // ------------------------------------------------------------------
    '<<': doc('<<', function(a, b) {
        return LNumber(a).shl(b);
    }, `(<< a b)

        Function that left shifts the value a by value b bits.`),
    // ------------------------------------------------------------------
    not: doc(
        'not',
        is_false,
        `(not object)

         Function that returns the Boolean negation of its argument.`),
    // ------------------------------------------------------------------
    min: doc('min', function(...args) {
        if (args.length === 0) {
            throw new RuntimeError('min require at list 1 argument');
        }
        return args.reduce(binary_math_op(function(a, b) {
            ([a, b] = a.coerce(b));
            return same_cmp(a, b) === -1 ? a : b;
        }));
    }, `(min n1 n2 ...)

        Returns the minimum of its arguments.`),
    // ------------------------------------------------------------------
    max: doc('max', function(...args) {
        if (args.length === 0) {
            throw new RuntimeError('max require at list 1 argument');
        }
        return args.reduce(binary_math_op(function(a, b) {
            ([a, b] = a.coerce(b));
            return same_cmp(a, b) === 1 ? a : b;
        }));
    }, `(max n1 n2 ...)

        Returns the maximum of its arguments.`)
}, undefined, 'global');
var user_env = global_env.inherit('user-env');
// -------------------------------------------------------------------------
set_interaction_env(global_env, user_env, internal_env);

function set_fs(fs) {
    internal_env.set('fs', fs);
}

// -------------------------------------------------------------------------
(function() {
    var map = { ceil: 'ceiling' };
    ['floor', 'round', 'ceil'].forEach(fn => {
        var name = map[fn] ? map[fn] : fn;
        global_env.set(name, doc(name, function(value) {
            typecheck(name, value, 'number');
            if (value instanceof LNumber) {
                return value[fn]();
            }
        }, `(${name} number)

            Function that calculates the ${name} of a number.`));
    });
})();
// -------------------------------------------------------------------------
// ref: https://stackoverflow.com/a/4331218/387194
function allPossibleCases(arr) {
    if (arr.length === 1) {
        return arr[0];
    } else {
        var result = [];
        // recur with the rest of array
        var allCasesOfRest = allPossibleCases(arr.slice(1));
        for (var i = 0; i < allCasesOfRest.length; i++) {
            for (var j = 0; j < arr[0].length; j++) {
                result.push(arr[0][j] + allCasesOfRest[i]);
            }
        }
        return result;
    }
}

// -------------------------------------------------------------------------
function combinations(input, start, end) {
    var result = [];
    for (var i = start; i <= end; ++i) {
        var input_arr = [];
        for (var j = 0; j < i; ++j) {
            input_arr.push(input);
        }
        result = result.concat(allPossibleCases(input_arr));
    }
    return result;
}

// -------------------------------------------------------------------------
// cadr caddr cadadr etc.
combinations(['d', 'a'], 2, 5).forEach(spec => {
    const s = spec.split('');
    const chars = s.slice().reverse();
    const code = s.map(c => `(c${c}r`).join(' ') + ' arg' + ')'.repeat(s.length);
    const name = 'c' + spec + 'r';
    global_env.set(name, doc(name, function(arg) {
        return chars.reduce(function(list, type) {
            typecheck(name, list, 'pair');
            if (type === 'a') {
                return list.car;
            } else {
                return list.cdr;
            }
        }, arg);
    }, `(${name} arg)

        Function that calculates ${code}`));
});
// -----------------------------------------------------------------------------
function reversseFind(dir, fn) {
    var parts = dir.split(path.sep).filter(Boolean);
    for (var i = parts.length; i--;) {
        var p = path.join('/', ...parts.slice(0, i + 1));
        if (fn(p)) {
            return p;
        }
    }
}

// -----------------------------------------------------------------------------
function nodeModuleFind(dir) {
    return reversseFind(dir, function(dir) {
        return fs.existsSync(path.join(dir, 'node_modules'));
    });
}

// -------------------------------------------------------------------------
function is_node() {
    return typeof global !== 'undefined' && global.global === global;
}
// -------------------------------------------------------------------------
const noop = () => {};
// -------------------------------------------------------------------------
let inspect;
async function node_specific() {
    const { createRequire } = await import('mod' + 'ule');
    node_require = createRequire(import.meta.url);
    fs = await import('fs');
    path = await import('path');
    global_env.set('global', global);
    global_env.set('self', global);
    global_env.set('window', undefined);
    const moduleURL = new URL(import.meta.url);
    // using name __direname and __filename breaks after transpilation
    const __dirname__ = path.dirname(moduleURL.pathname);
    const __filename__ = path.basename(moduleURL.pathname);
    global_env.set('__dirname', __dirname__);
    global_env.set('__filename', __filename__);
    inspect = node_require('util').inspect;
    // ---------------------------------------------------------------------
    global_env.set('require.resolve', doc('require.resolve', function(path) {
        typecheck('require.resolve', path, 'string');
        var name = path.valueOf();
        return node_require.resolve(name);
    }, `(require.resolve path)

        Returns the path relative to the current module.

        Only available when LIPS is running under Node.js.`));
    // ---------------------------------------------------------------------
    global_env.set('require', doc('require', function(module) {
        typecheck('require', module, 'string');
        module = module.valueOf();
        var root = process.cwd();
        var value;
        try {
            if (module.match(/^\s*\./)) {
                value = node_require(path.join(root, module));
            } else {
                var dir = nodeModuleFind(root);
                if (dir) {
                    value = node_require(path.join(dir, 'node_modules', module));
                } else {
                    value = node_require(module);
                }
            }
        } catch (e) {
            value = node_require(module);
        }
        return patch_value(value, global);
    }, `(require module)

        Function used inside Node.js to import a module.`));

    // ignore exceptions that are caught elsewhere. This is needed to fix AVA
    // reporting unhandled rejections for try..catch
    // see: https://github.com/avajs/ava/discussions/3289
    process.on('unhandledRejection', (reason, promise) => {
        if (reason instanceof IgnoreException) {
            promise.catch(noop);
        }
    });
    const originalLog = console.log;
    console.log = function(...args) {
        originalLog.apply(console, args);
        process.stdout.write('');
    };
}
// -------------------------------------------------------------------------
/* c8 ignore next 15 */
let node_ready; // Scheme load function need to wait for node_specific
if (is_node()) {
    node_ready = node_specific();
} else {
    node_ready = Promise.resolve();
    if (typeof window !== 'undefined' && window === root) {
        global_env.set('window', window);
        global_env.set('global', undefined);
        global_env.set('self', window);
    } else if (typeof self !== 'undefined' && typeof WorkerGlobalScope !== 'undefined') {
        global_env.set('self', self);
        global_env.set('window', undefined);
        global_env.set('global', undefined);
    }
}
// -------------------------------------------------------------------------
function typeErrorMessage(fn, got, expected, position = null) {
    let postfix = fn ? ` in expression \`${fn}\`` : '';
    if (position !== null) {
        postfix += ` (argument ${position})`;
    }
    if (is_function(expected)) {
        return `Invalid type: got ${got}${postfix}`;
    }
    if (expected instanceof Array) {
        if (expected.length === 1) {
            const first = expected[0].toLowerCase();
            expected = 'a' + ('aeiou'.includes(first) ? 'n ' : ' ') + expected[0];
        } else {
            expected = new Intl.ListFormat('en', {
                style: 'long', type: 'disjunction'
            }).format(expected);
        }
    }
    return `Expecting ${expected} got ${got}${postfix}`;
}

// -------------------------------------------------------------------------
function typecheck_number(fn, arg, expected, position = null) {
    typecheck(fn, arg, 'number', position);
    const arg_type = arg.__type__;
    let match;
    if (is_pair(expected)) {
        expected = expected.to_array();
    }
    if (expected instanceof Array) {
        expected = expected.map(x => x.valueOf());
    }
    if (expected instanceof Array) {
        expected = expected.map(x => x.valueOf().toLowerCase());
        if (expected.includes(arg_type)) {
            match = true;
        }
    } else {
        expected = expected.valueOf().toLowerCase();
    }
    if (!match && arg_type !== expected) {
        throw new TypeError(typeErrorMessage(fn, arg_type, expected, position));
    }
}

// -------------------------------------------------------------------------
function typecheck_numbers(fn, args, expected) {
    args.forEach((arg, i) => {
        typecheck_number(fn, arg, expected, i + 1);
    });
}

// -------------------------------------------------------------------------
function typecheck_args(fn, args, expected) {
    args.forEach((arg, i) => {
        typecheck(fn, arg, expected, i + 1);
    });
}
// -------------------------------------------------------------------------
function typecheck_text_port(fn, arg, type) {
    typecheck(fn, arg, type);
    if (arg.__type__ === binary_port) {
        throw new TypeError(typeErrorMessage(
            fn,
            'binary-port',
            'textual-port'
        ));
    }
}
// -------------------------------------------------------------------------
function typecheck(fn, arg, expected, position = null) {
    // fast path: the numeric typecheck done by every math op is the single most
    // frequent call - short-circuit it before the (memoized-but-still-costly)
    // type() lookup + toLowerCase. LNumber is exactly type 'number'.
    if (expected === 'number' && arg instanceof LNumber) {
        return;
    }
    fn = fn.valueOf();
    const arg_type = type(arg).toLowerCase();
    if (is_function(expected)) {
        if (!expected(arg)) {
            throw new TypeError(typeErrorMessage(fn, arg_type, expected, position));
        }
        return;
    }
    var match = false;
    if (is_pair(expected)) {
        expected = expected.to_array();
    }
    if (expected instanceof Array) {
        expected = expected.map(x => x.valueOf().toLowerCase());
        if (expected.includes(arg_type)) {
            match = true;
        }
    } else {
        expected = expected.valueOf().toLowerCase();
    }
    if (!match && arg_type !== expected) {
        throw new TypeError(typeErrorMessage(fn, arg_type, expected, position));
    }
}

// -------------------------------------------------------------------------
function memoize(fn) {
    var memo = new WeakMap();
    return function(arg) {
        var result = memo.get(arg);
        if (!result) {
            result = fn(arg);
        }
        return result;
    };
}
// -------------------------------------------------------------------------
type = memoize(type);
// -------------------------------------------------------------------------
function type(obj) {
    let t = type_constants.get(obj);
    if (t) {
        return t;
    }
    if (typeof obj === 'object') {
        for (let [key, value] of type_mapping_entries) {
            if (obj instanceof value) {
                return key;
            }
        }
        if (is_instance(obj)) {
            if (is_function(obj.typeOf)) {
                return obj.typeOf();
            }
            return 'instance';
        }
        if (obj.constructor) {
            if (obj instanceof Error) {
                return 'error';
            }
            if (obj.constructor.__class__) {
                return obj.constructor.__class__;
            }
            if (obj.constructor === Object) {
                if (is_iterator(obj, Symbol.iterator)) {
                    return 'iterator';
                }
                if (is_iterator(obj, Symbol.asyncIterator)) {
                    return 'async-iterator';
                }
            }
            if (obj.constructor.name === '') {
                return 'object';
            }
            return obj.constructor.name.toLowerCase();
        }
    }
    if (obj === undefined) {
        return 'void';
    }
    return typeof obj;
}
// -------------------------------------------------------------------------
// :; wrap tree of Promises with single Promise or return argument as is
// :: if tree have no Promises
// -------------------------------------------------------------------------
function resolve_promises(arg) {
    var promises = [];
    traverse(arg);
    if (promises.length) {
        return resolve(arg);
    }
    return arg;
    function traverse(node) {
        if (is_promise(node)) {
            promises.push(node);
        } else if (is_pair(node)) {
            if (!node.have_cycles('car')) {
                traverse(node.car);
            }
            if (!node.have_cycles('cdr')) {
                traverse(node.cdr);
            }
        } else if (node instanceof Array) {
            node.forEach(traverse);
        }
    }
    async function promise(node) {
        var pair = new Pair(
            node.have_cycles('car') ? node.car : await resolve(node.car),
            node.have_cycles('cdr') ? node.cdr : await resolve(node.cdr)
        );
        return pair;
    }
    function resolve(node) {
        if (node instanceof Array) {
            return promise_all(node.map(resolve));
        }
        if (is_pair(node) && promises.length) {
            return promise(node);
        }
        return node;
    }
}

// -------------------------------------------------------------------------
function prepare_fn_args(fn, args) {
    const js_function = is_bound(fn) && !is_lips_function(fn);
    if (js_function && !is_object_bound(fn) &&
        (!lips_context(fn) || is_port_method(fn))) {
        args = args.map(unbox);
    }
    if (!is_raw_lambda(fn) &&
        args.some(is_lips_function) &&
        !is_lips_function(fn) &&
        !is_array_method(fn)) {
        // we unbox values from callback functions #76
        // calling map on array should not unbox the value
        var result = [], i = args.length;
        while (i--) {
            let arg = args[i];
            if (is_lips_function(arg)) {
                var wrapper = function(...args) {
                    return unpromise(arg.apply(this, args), unbox);
                };
                // make wrapper work like output of bind
                hidden_prop(wrapper, '__bound__', true);
                hidden_prop(wrapper, '__fn__', arg);
                // copy prototype from function to wrapper
                // so this work when calling new from JavaScript
                // case of Preact that pass LIPS class as argument
                // to h function
                wrapper.prototype = arg.prototype;
                result[i] = wrapper;
            } else {
                result[i] = arg;
            }
        }
        args = result;
    }
    return args;
}

// -------------------------------------------------------------------------
function call_function(fn, args, { env, dynamic_env, use_dynamic, check_promise = true } = {}) {
    if (!fn._context) {
        read_only(fn, '_context', new LambdaContext({}), { hidden: true });
    }
    // refresh the context each call so functions that read `this.env`
    // (env, current-environment, ...) see the CURRENT scope
    // and `arguments` reflect this call - not the first call's (perf #127).
    // Store the raw scope + args; the per-call env frames (new_frame) are built
    // LAZILY on first access to this.env / this.dynamic_env. Native builtins
    // (arithmetic, predicates, ...) never read them, so they allocate nothing -
    // this was ~2 Environments per builtin call in hot arithmetic code.
    const ctx = fn._context;
    ctx._raw_env = env;
    ctx._raw_dyn = dynamic_env;
    ctx._fn = fn;
    ctx._args = args;
    ctx._env_computed = false;
    ctx._dyn_computed = false;
    ctx.use_dynamic = use_dynamic;
    // #!no-promise: skip walking the result for promises and hand it back as-is
    const result = fn.apply(ctx, args);
    return check_promise ? resolve_promises(result) : result;
}

// -------------------------------------------------------------------------
// :: Parameters for make-parameter and parametrize
// -------------------------------------------------------------------------
class Parameter {
    __value__;
    __fn__;
    #__p_name__;
    constructor(init, fn = null, name = null) {
        this.__value__ = init;
        if (fn) {
            if (!is_function(fn)) {
                throw new Error('Section argument to Parameter need to be function ' +
                                `${type(fn)} given`);
            }
            this.__fn__ = fn;
        }
        if (name) {
            this.#__p_name__ = name;
        }
    }
    get __name__() {
        return this.#__p_name__;
    }
    set __name__(name) {
        this.#__p_name__ = name;
        if (this.__fn__) {
            this.__fn__.__name__ = `fn-${name}`;
        }
    }
    invoke() {
        if (is_function(this.__fn__)) {
            return this.__fn__(this.__value__);
        }
        return this.__value__;
    }
    inherit(value) {
        return new Parameter(value, this.__fn__, this.__name__);
    }
}
// -------------------------------------------------------------------------
class LambdaContext {
    use_dynamic;
    constructor(payload) {
        Object.assign(this, payload);
    }
    // env / dynamic_env frames are created lazily (see call_function): a native
    // builtin that never reads them pays no allocation.
    get env() {
        if (!this._env_computed) {
            this._env_frame = this._raw_env
                ? this._raw_env.new_frame(this._fn, this._args) : this._raw_env;
            this._env_computed = true;
        }
        return this._env_frame;
    }
    set env(v) {
        this._env_frame = v;
        this._env_computed = true;
    }
    get dynamic_env() {
        if (!this._dyn_computed) {
            this._dyn_frame = this._raw_dyn
                ? this._raw_dyn.new_frame(this._fn, this._args) : this._raw_dyn;
            this._dyn_computed = true;
        }
        return this._dyn_frame;
    }
    set dynamic_env(v) {
        this._dyn_frame = v;
        this._dyn_computed = true;
    }
    get __name__() {
        return this.env.__name__;
    }
    get __parent__() {
        return this.env.__parent__;
    }
    get(...args) {
        return this.env.get(...args);
    }
}
// -------------------------------------------------------------------------
function search_param(env, param) {
    // Walk the dynamic environment chain looking for a shadowing parameter
    // installed by `parameterize` (a binding of the same name whose value is a
    // different parameter object). env.get resolves through the whole chain, so
    // stepping via __parent__ finds the nearest shadow.
    const top_env = user_env.get('**interaction-environment**');
    while (is_env(env) && env !== top_env) {
        const candidate = env.get(param.__name__, { throwError: false });
        if (is_parameter(candidate) && candidate !== param) {
            return candidate;
        }
        env = env.__parent__;
    }
    return param;
}

// -------------------------------------------------------------------------
// :: Continuations object from call/cc
// -------------------------------------------------------------------------
class Continuation {
    constructor(name, object, code, state, next, data) {
        const { env = null, cc = null } = state;
        // plain assignments (not read_only/defineProperty): a Continuation is
        // allocated on nearly every evaluation step, so 6 Object.defineProperty
        // calls per instance dominated the profile. `__object__` is anyway
        // reassigned in next_pair/next_begin, so write-protection was moot.
        this.__env__ = env;
        this.__code__ = code;
        this.__object__ = object;
        this.__continuation__ = cc;
        this.__next__ = next;
        const n = state.cc ? state.cc._state.n + 1 : 0;
        // plain assignment (was read_only/defineProperty): this ran on every
        // Continuation and was the single biggest defineProperty cost left in
        // the profile. The sibling fields above are already plain, so _state
        // being enumerable too is consistent (repr of a continuation does not
        // enumerate its fields).
        this._state = {
            ...data,
            i: 0,
            n,
            args: [],
            state,
            name,
            count: 0
        };
    }
    get __name__() {
        if (this._state.count === 0) {
            return this._state.name;
        }
        let result = `clone(${this._state.name})`;
        if (this._state.count > 1) {
            result += `[${this._state.count}]`;
        }
        return result;
    }
    hidden() {
        // we ignore top continuations that have no data
        // and _ignore that is added in call/cc when invoking argument
        return this._state.name === 'top' ||
            this.__code__._ignore ||
            // machine-generated builder code: quasiquote embeds the list/append/
            // cons operators by *value* (not symbol) for hygiene - see the
            // quasiquote macro. Such a frame is a function in operator position,
            // which never happens in user source, so drop it from the stack
            // trace (the unquoted sub-expressions, which keep symbol operators,
            // are still shown).
            (is_pair(this.__code__) && is_function(this.__code__.car));
    }
    trace(callback) {
        // the state records every (non-hidden) continuation seen during
        // evaluation, outermost first - this is the call stack (the cc chain
        // alone loses tail frames to TCO).
        const state = this._state.state;
        if (!state.stack) {
            return [];
        }
        return state.stack.map(callback);
    }
    clone(mark = true) {
        let cc = this.__continuation__;
        if (cc) {
            cc = cc.clone(mark);
        }
        const env = this.__env__;
        const copy = new Continuation(
            this.__name__,
            this.__object__,
            this.__code__,
            { env, cc },
            this.__next__
        );
        let count = this._state.count;
        if (mark) {
            count++;
        }
        copy._state = { ...this._state, count, args: [...this._state.args] };
        return copy;
    }
}

// -------------------------------------------------------------------------
// :: code based on ideas from jsScheme by Alex Yakovlev
// -------------------------------------------------------------------------
class State {
    constructor(object, cc, { env, dynamic_env, use_dynamic, error, macro_expand }) {
        this.env = env;
        this.object = object;
        this.cc = cc;
        this.dynamic_env = dynamic_env;
        this.error = error;
        this.use_dynamic = use_dynamic;
        this.ready = false;
        this.macro_expand = macro_expand;
        this.promise_quote = false;
        // perf-instrumentation flags for THIS interpreter instance, read from its
        // internal env (see #!no-cycle / #!no-promise). Default to checking; a
        // flag only turns a check off when it was explicitly set to false. Read
        // dynamically (not cached in a module global) because `exec` swaps
        // **interaction-environment** per instance - a static cache would break
        // running several interpreters in one runtime.
        this.check_cycle = true;
        this.check_promise = true;
        // stack-frame collection for stack-trace / full error stacks - off by
        // default (see (trace)); turned on per-instance via read_internal_flags
        this.collect_stack = false;
        read_internal_flags(env, this);
        // exception handlers registered by `try` in THIS eval loop. Kept per
        // state (not global) so they survive async suspension at an `await`
        // and can't be clobbered by other interleaving eval loops.
        this.handlers = [];
        // ordered list of continuations seen during evaluation (outermost
        // first). Records the call stack for stack-trace/error augmentation -
        // needed because TCO drops tail frames from the continuation chain.
        // `_stack_set` gives O(1) dedup (Array.includes per step is O(n^2)).
        // Allocated lazily (only when stack collection is enabled with -t/trace)
        // - otherwise this is a bare array + Set wasted on every eval step, and
        // a scheme lambda called from JS (.map callback) builds one State each.
        this.stack = null;
        this._stack_set = null;
    }
    cont() {
        // we use uniterate because ignore need to be generator but all other
        // callbacks are normal functions, so yield* will not work
        return uniterate(this.cc.__next__(this));
    }
    *eval() {
        if (this.object === null) {
            this.ready = false;
        }
        if (this.object === undefined) {
            this.ready = true;
        }
        // record the current continuation for the stack trace (TCO removes tail
        // frames from the cc chain, so we accumulate them here as they're seen).
        // The stack/_stack_set are created lazily on first use so the common
        // (no-trace) path allocates neither.
        if (this.collect_stack) {
            if (this._stack_set === null) {
                this.stack = [];
                this._stack_set = new Set();
            }
            const cc = this.cc;
            if (!this._stack_set.has(cc) && !cc.hidden()) {
                this._stack_set.add(cc);
                this.stack.push(cc);
            }
        }
        if (!this.ready) {
            yield* evaluate_code(this);
        }
        return this.ready;
    }
}
// -------------------------------------------------------------------------
const top_cc = new Continuation('top', null, null, {}, (state) => {
    throw state;
});

// -------------------------------------------------------------------------
// :: Exception handler stack used by the `try` macro. Instead of running the
// :: body in a nested eval, `try` pushes a handler here and lets the main
// :: tco_generator loop dispatch to it when an exception is thrown. This makes
// :: try/catch/finally cooperate with the continuation machinery (call/cc can
// :: be captured inside the body or the catch clause and re-entered).
// -------------------------------------------------------------------------
function unregister_handler(state, handler) {
    const i = state.handlers.indexOf(handler);
    if (i !== -1) {
        state.handlers.splice(i, 1);
    }
}
// -------------------------------------------------------------------------
// After a try body or catch clause finishes, run the finally clause (if any)
// and then either continue with a value (kind === 'return') or re-throw the
// exception (kind === 'raise'). Everything is expressed as continuations so it
// flows through the normal loop.
function finish_try(state, handler, kind, payload) {
    function done(st) {
        if (kind === 'return') {
            st.env = handler.env;
            st.dynamic_env = handler.dynamic_env;
            st.use_dynamic = handler.use_dynamic;
            st.cc = handler.return_cc;
            st.object = payload;
            st.ready = true;
        } else {
            // re-throw after finally - caught by an outer handler or the loop
            throw payload;
        }
    }
    if (handler.finally_body) {
        state.env = handler.env;
        state.dynamic_env = handler.dynamic_env;
        state.use_dynamic = handler.use_dynamic;
        state.cc = new Continuation('finally', null, handler.source, state, done);
        state.object = new Pair(new LSymbol('begin'), handler.finally_body);
        state.ready = false;
    } else {
        done(state);
    }
}

function evaluate(...args) {
    return uniterate(tco_generator(...args));
}
// -------------------------------------------------------------------------
// :: Tail Call Optimized eval
// -------------------------------------------------------------------------
function* tco_generator(code, { env, cc, dynamic_env, use_dynamic, macro_expand = false } ) {
    if (!is_env(dynamic_env)) {
        dynamic_env = env === true ? user_env : (env || user_env);
    }
    if (use_dynamic) {
        env = dynamic_env;
    } else if (env === true) {
        env = user_env;
    } else {
        env = env || user_env;
    }
    const state = new State(code, cc || top_cc, { env, cc, dynamic_env, use_dynamic, macro_expand });
    // handlers registered by an enclosing eval don't belong to this loop - only
    // dispatch to handlers pushed while running this generator.
    while (true) {
        try {
            if (yield* state.eval()) {
                state.ready = false;
                yield state.cont();
            }
        } catch(e) {
            const ret = tco_error_handler(e, state, code);
            if (ret === __continue__) {
                continue;
            }
            return ret;
        }
    }
}

const __continue__ = Symbol.for('__continue__');

// -------------------------------------------------------------------------
function tco_error_handler(e, state, code) {
    if (e instanceof State) {
        return e.object;
    }
    if (e instanceof Continuable) {
        e.__cc__ = state.cc;
    }
    if (e instanceof IgnoreException) {
        return;
    }
    // A primitive can be thrown/rejected (e.g. (throw 10), (Promise.reject 10)).
    // It can't carry a stack or location metadata (assigning a property to a
    // number throws), so only augment object-like values and let primitives fall
    // straight through to the try redirect / propagation below.
    if (e !== null && (typeof e === 'object' || typeof e === 'function')) {
        // exception unwinds past this loop - let it propagate. Use THIS loop's own
        // stack (state.cc is now the outer `top`, whose _state.state is a different
        // loop). Recorded outermost-first, reported innermost-first. We APPEND to
        // e.__stack__ (deduped) rather than overwrite so that as the error unwinds
        // through nested loops (e.g. `load`) each loop contributes its frames,
        // innermost first.
        const frames = (state.stack || []).slice().reverse();
        // the failing (innermost) expression drives the error's location metadata
        let inner = frames.length ? frames[0].__code__ : code;
        if (!is_augmented(inner)) {
            // stack collection may be off - walk the live continuation chain for
            // the innermost node that carries source positions (nodes are tagged
            // by the parser under #!trace / meta)
            let walk = state.cc;
            while (walk && !is_augmented(walk.__code__)) {
                walk = walk.__continuation__;
            }
            if (walk && is_augmented(walk.__code__)) {
                inner = walk.__code__;
            }
        }
        if (!(e.__stack__ instanceof Array)) {
            e.__stack__ = [];
        }
        const seen = new Set(e.__stack__);
        for (const cc of frames) {
            const str = to_string(cc.__code__, true);
            if (!seen.has(str)) {
                seen.add(str);
                e.__stack__.push(str);
            }
        }
        if (!e.__stack__.length && code) {
            e.__stack__.push(to_string(code, true));
        }
        // location metadata from the innermost frame (only the first, innermost
        // loop to see the error sets it)
        augment_exception(e, inner);
    }

    // an active `try` in this loop? redirect to its catch/finally.
    // state.handlers is per-loop, so a handler survives an `await`
    // suspension and is never wiped by another eval loop.
    if (state?.handlers?.length) {
        const handler = state.handlers.pop();
        if (handler.catch_body) {
            const catch_env = handler.env.inherit('catch');
            catch_env.set(handler.catch_var, e);
            state.env = catch_env;
            state.dynamic_env = handler.dynamic_env;
            state.use_dynamic = handler.use_dynamic;
            // after the catch clause: run finally, continue with value
            const code = handler.source;
            state.cc = new Continuation('catch', null, code, state, function(st) {
                finish_try(st, handler, 'return', st.object);
            });
            state.object = new Pair(new LSymbol('begin'), handler.catch_body);
            state.ready = false;
        } else {
            // finally-only: run finally then re-throw the exception
            finish_try(state, handler, 'raise', e);
        }
        return __continue__;
    }

    state.error && state.error(e);
    if (!(e instanceof IgnoreException)) {
        throw e;
    }
}

// -------------------------------------------------------------------------
function* tco_resolve(state) {
    // handlers registered by an enclosing eval don't belong to this loop - only
    // dispatch to handlers pushed while running this generator.
    while (true) {
        try {
            if (yield* state.eval()) {
                state.ready = false;
                yield state.cont();
            }
        } catch(e) {
            const ret = tco_error_handler(e, state);
            if (ret === __continue__) {
                continue;
            }
            return ret;
        }
    }
}

// -------------------------------------------------------------------------
// extract the final value from what a macro's _invoke_state returned: a
// SyntaxExpansion is evaluated, a State (the macro set it up to run in the loop)
// is driven to completion, anything else is already a value/code.
function macro_result_value(result, state) {
    if (result instanceof SyntaxExpansion) {
        return result.eval(state);
    }
    if (result === state || result instanceof State) {
        return resolve_promises(uniterate(tco_resolve(state)));
    }
    return result;
}

// -------------------------------------------------------------------------
function lambda_scope(self, fn, code, args, { use_dynamic, error, cc, dynamic_env: call_dynamic_env }) {
    // lambda got scopes as context in apply
    let dynamic_env;
    if (is_context(this)) {
        // called as a JS function (apply/map/callback) - the LambdaContext
        // carries the caller's dynamic environment.
        ({ dynamic_env } = this);
    } else if (is_continuation(this) && call_dynamic_env) {
        // tco fast path (evaluate_lambda): inherit the dynamic environment from
        // the call site so dynamic bindings (parameterize) stay visible.
        dynamic_env = call_dynamic_env;
    } else {
        dynamic_env = self;
    }
    const env = self.inherit('lambda');
    // only extend the dynamic environment (and bind params into it, below) in
    // dynamic-scope mode. Lexical calls never read the per-lambda dynamic frame
    // (parameterize makes its own), so this saves an Environment allocation per
    // call and avoids the O(n) dynamic_env chain in tail recursion.
    if (use_dynamic) {
        dynamic_env = dynamic_env.inherit('lambda');
    }
    if (this && !is_context(this) && !is_continuation(this)) {
        if (this && !this.__instance__) {
            Object.defineProperty(this, '__instance__', {
                enumerable: false,
                get: () => true,
                set: () => {},
                configurable: false
            });
        }
        env.set('this', this);
    }
    // arguments and arguments.callee inside lambda function
    if (this instanceof LambdaContext) {
        const options = { throwError: false };
        env.set('arguments', this.env.get('arguments', options));
    } else {
        // this case is for lambda as callback function in JS; e.g. setTimeout
        var _args = args.slice();
        _args.callee = fn;
        _args.env = env;
        env.set('arguments', _args);
    }
    function set(name, value) {
        env.__env__[name.__name__] = value;
        if (use_dynamic) {
            dynamic_env.__env__[name.__name__] = value;
        }
    }
    let name = code.car;
    let i = 0;
    if (name instanceof LSymbol || !is_nil(name)) {
        while (true) {
            if (!is_nil(name.car)) {
                if (name instanceof LSymbol) {
                    // rest argument,  can also be first argument
                    const value = Pair.from_array(args.slice(i), false);
                    set(name, value);
                    break;
                } else if (is_pair(name)) {
                    const value = args[i];
                    set(name.car, value);
                }
            }
            if (is_nil(name.cdr)) {
                break;
            }
            i++;
            name = name.cdr;
        }
    }
    return {
        env,
        cc,
        dynamic_env,
        use_dynamic,
        error
    };
}

// -------------------------------------------------------------------------
const __if__ = global_env.get('if');
const __begin__ = global_env.get('begin');
const __quote__ = global_env.get('quote');
const __set__ = global_env.get('set!');
const __define__ = global_env.get('define');
const __apply__ = global_env.get('apply');
const __call_with_values__ = global_env.get('call-with-values');

const iternal_macros = [
    __if__,
    __begin__,
    __set__,
    __define__,
    global_env.get('let')
];

function is_internal_macro(macro) {
    return iternal_macros.includes(macro);
}
// -------------------------------------------------------------------------
// :: macro expansion (macroexpand). Walks code like the evaluator but never
// :: calls functions and never evaluates macro output - the fully expanded
// :: code is returned as data. Binding forms (lambda/let/letrec/define) shadow
// :: their bound names in the relevant scope, so a macro name that is rebound
// :: by the user is left untouched. Macros may return a promise of the code so
// :: this walk is async throughout.
// -------------------------------------------------------------------------
function macroexpand_special_forms() {
    // resolved lazily - let*/letrec/quasiquote come from the stdlib which is
    // loaded after this module. throwError:false so a missing form is undefined.
    const get = name => global_env.get(name, { throwError: false });
    return {
        lambda: get('lambda'),
        let: get('let'),
        let_star: get('let*'),
        letrec: get('letrec'),
        letrec_star: get('letrec*'),
        let_syntax: get('let-syntax'),
        letrec_syntax: get('letrec-syntax'),
        quasiquote: get('quasiquote')
    };
}
// -------------------------------------------------------------------------
function macroexpand_names(params) {
    // collect the bound symbols from a lambda parameter list, a dotted list, or
    // a single rest symbol
    const names = [];
    let node = params;
    while (is_pair(node)) {
        if (node.car instanceof LSymbol) {
            names.push(node.car);
        }
        node = node.cdr;
    }
    if (node instanceof LSymbol) {
        names.push(node);
    }
    return names;
}
// -------------------------------------------------------------------------
function macroexpand_binding_names(bindings) {
    // names from ((name value) ...) let bindings
    const names = [];
    let node = bindings;
    while (is_pair(node)) {
        const binding = node.car;
        if (is_pair(binding) && binding.car instanceof LSymbol) {
            names.push(binding.car);
        } else if (binding instanceof LSymbol) {
            names.push(binding);
        }
        node = node.cdr;
    }
    return names;
}
// -------------------------------------------------------------------------
function macroexpand_shadow(env, names) {
    if (!names.length) {
        return env;
    }
    const scope = env.inherit('macroexpand');
    names.forEach(name => scope.set(name, true));
    return scope;
}
// -------------------------------------------------------------------------
async function macroexpand_list(code, env) {
    // expand every element of a (possibly improper) list, preserving structure
    const items = [];
    let node = code;
    while (is_pair(node)) {
        items.push(await macroexpand_code(node.car, env));
        node = node.cdr;
    }
    let result = node; // improper tail or nil, left untouched
    for (let i = items.length - 1; i >= 0; i--) {
        result = new Pair(items[i], result);
    }
    return result;
}
// -------------------------------------------------------------------------
async function macroexpand_bindings(bindings, env) {
    // ((name value) ...) - keep names, expand values
    const items = [];
    let node = bindings;
    while (is_pair(node)) {
        const binding = node.car;
        if (is_pair(binding) && is_pair(binding.cdr)) {
            const value = await macroexpand_code(binding.cdr.car, env);
            items.push(new Pair(binding.car, new Pair(value, binding.cdr.cdr)));
        } else {
            items.push(binding);
        }
        node = node.cdr;
    }
    let result = node;
    for (let i = items.length - 1; i >= 0; i--) {
        result = new Pair(items[i], result);
    }
    return result;
}
// -------------------------------------------------------------------------
// One-step expansion of a macro use into its output code (never evaluated).
// Returns {expr, scope}: syntax-rules renames the identifiers it introduces to
// gensyms and binds them in a fresh scope, so re-expanding the output has to
// continue in THAT scope - looking `#:class` up in the use-site environment
// finds nothing and the walk would stop at the first level. `scope` inherits
// from the use site, so ordinary identifiers still resolve.
async function macroexpand_once(macro, code, env) {
    const state = { env, error: e => { throw e; }, macro_expand: true };
    let result = macro._invoke_state(code, state, true);
    if (is_promise(result)) {
        result = await result;
    }
    if (result instanceof SyntaxExpansion) {
        const scope = result.env ?? env;
        return { expr: check_code_cycles(result.expr, scope), scope };
    }
    // syntax-rules in macro_expand mode returns a plain { expr, scope } bag
    if (result && typeof result === 'object' && !is_pair(result) && 'expr' in result) {
        const scope = result.scope ?? env;
        return { expr: check_code_cycles(result.expr, scope), scope };
    }
    // define-macro produces plain code and introduces no scope of its own
    return { expr: check_code_cycles(result, env), scope: env };
}
// -------------------------------------------------------------------------
async function macroexpand_code(code, env) {
    // atoms (symbols, numbers, strings, ...) are returned unchanged - crucially
    // symbols are NOT looked up, they stay as symbols in the expanded code
    if (!is_pair(code)) {
        return code;
    }
    const { car } = code;
    if (car instanceof LSymbol) {
        const value = env.get(car, { throwError: false });
        if (value) {
            const sf = macroexpand_special_forms();
            // quote/quasiquote: keep the form, do not expand inside
            if (value === __quote__ || value === sf.quasiquote) {
                return code;
            }
            // (lambda params . body): keep params, expand body with params bound
            if (value === sf.lambda) {
                const params = code.cdr.car;
                const scope = macroexpand_shadow(env, macroexpand_names(params));
                const body = await macroexpand_list(code.cdr.cdr, scope);
                return new Pair(car, new Pair(params, body));
            }
            // (let/let* bindings . body): expand values in the outer scope,
            // expand body with the bound names shadowing macros
            if (value === sf.let || value === sf.let_star) {
                let rest = code.cdr;
                let name = null;
                if (rest.car instanceof LSymbol) { // named let
                    name = rest.car;
                    rest = rest.cdr;
                }
                const bindings = rest.car;
                const names = macroexpand_binding_names(bindings);
                const new_bindings = await macroexpand_bindings(bindings, env);
                const body_names = name ? [name, ...names] : names;
                const body = await macroexpand_list(rest.cdr, macroexpand_shadow(env, body_names));
                let tail = new Pair(new_bindings, body);
                if (name) {
                    tail = new Pair(name, tail);
                }
                return new Pair(car, tail);
            }
            // (let-syntax/letrec-syntax bindings . body): keep the transformer
            // bindings verbatim. They are `syntax-rules` FORMS, not macro uses,
            // so walking them would either expand `(syntax-rules ...)` as if it
            // were a macro call or (by expanding the whole let-syntax) leave a
            // live #<syntax> object in the output - and macroexpand is supposed
            // to return code. The body is expanded with the keywords shadowed,
            // since their uses can only be expanded by evaluating the form.
            if (value === sf.let_syntax || value === sf.letrec_syntax) {
                const bindings = code.cdr.car;
                const scope = macroexpand_shadow(env, macroexpand_binding_names(bindings));
                const body = await macroexpand_list(code.cdr.cdr, scope);
                return new Pair(car, new Pair(bindings, body));
            }
            // (letrec bindings . body): bound names are visible in values too
            if (value === sf.letrec || value === sf.letrec_star) {
                const bindings = code.cdr.car;
                const scope = macroexpand_shadow(env, macroexpand_binding_names(bindings));
                const new_bindings = await macroexpand_bindings(bindings, scope);
                const body = await macroexpand_list(code.cdr.cdr, scope);
                return new Pair(car, new Pair(new_bindings, body));
            }
            // (define name value) or (define (name . args) . body)
            if (value === __define__) {
                const target = code.cdr.car;
                if (is_pair(target)) {
                    const names = [target.car, ...macroexpand_names(target.cdr)];
                    const body = await macroexpand_list(code.cdr.cdr, macroexpand_shadow(env, names));
                    return new Pair(car, new Pair(target, body));
                }
                const scope = macroexpand_shadow(env, [target]);
                const rest = await macroexpand_list(code.cdr.cdr, scope);
                return new Pair(car, new Pair(target, rest));
            }
            // a real macro (syntax-rules or define-macro) that isn't shadowed:
            // expand one step then re-expand the result (fixpoint)
            if (is_macro(value) && !is_internal_macro(value)) {
                const { expr, scope } = await macroexpand_once(value, code, env);
                return macroexpand_code(expr, scope);
            }
        }
    }
    // application / if / begin / set! / compound operator: expand each element
    return macroexpand_list(code, env);
}
// -------------------------------------------------------------------------
function* evaluate_code(state) {
    const code = state.object;
    if (state.macro_expand) {
        // expansion mode: walk the code and expand macros without evaluating.
        // macroexpand_code is async (macros may return promises of code), so we
        // yield the promise - the tco driver resolves it before continuing.
        state.object = yield macroexpand_code(code, state.env);
        state.ready = true;
        return;
    }
    if (code instanceof State) {
        throw new Error('Internal: expecting LIPS expression got State');
    } else if (code instanceof LNumber) {
        state.ready = true;
    } else if (code instanceof LSymbol) {
        state.object = state.env.get(state.object, { mark_cycles: state.check_cycle });
        state.ready = true;
    } else if (state.check_promise && is_promise(code)) {
        // Inside a quote-promise body (state.promise_quote) promises are not
        // awaited - they pass through as-is so they propagate upward through the
        // surrounding calls (resolve_promises turns a call with a promise
        // argument into a promise of its result). The quote-promise continuation
        // escapes the final promise into a QuotedPromise. Every other promise is
        // awaited normally.
        if (state.promise_quote) {
            state.object = code;
        } else {
            state.object = box(yield code);
        }
        state.ready = true;
    } else if (is_pair(code)) {
        const { car, cdr } = code;
        if (car instanceof LSymbol) {
            const first = state.env.get(car, { mark_cycles: state.check_cycle });
            if (first === __if__) {
                state.object = cdr.car;
                state.cc = new Continuation('if', cdr.cdr, code, state, next_if);
                state.ready = false;
            } else if (first === __begin__) {
                if (is_nil(cdr)) {
                    delete state.object;
                } else {
                    state.object = cdr.car;
                    if (!is_nil(cdr.cdr)) {
                        state.cc = new Continuation('begin', cdr.cdr, code, state, next_begin);
                    }
                }
                state.ready = false;
            } else if (first === __quote__) {
                state.object = cdr.car;
                state.ready = true;
            } else if (first === __set__) {
                state.object = cdr.cdr.car;
                state.ready = false;
                state.cc = new Continuation('set!', cdr.car, code, state, next_set);
            } else if (first === __define__) {
                if (is_pair(cdr.car)) {
                    // (define (foo x) x) => (define foo (lambda (x) x))
                    state.object = new Pair(
                        new LSymbol('define'),
                        new Pair(
                            cdr.car.car,
                            new Pair(
                                new Pair(
                                    new LSymbol('lambda'),
                                    new Pair(
                                        cdr.car.cdr,
                                        cdr.cdr
                                    )
                                ),
                                nil
                            )
                        )
                    );
                    state.ready = false;
                } else {
                    typecheck('define', car, 'symbol');
                    let doc;
                    if (is_pair(cdr.cdr.cdr) && LString.isString(cdr.cdr.cdr.car)) {
                        // (define name expression "doc string"). define-syntax
                        // expands to this form too, so it is how a macro gets
                        // its documentation.
                        doc = cdr.cdr.cdr.car.valueOf();
                    }
                    const value = state.object = cdr.cdr.car;
                    // the value has not been evaluated yet, so decide whether it
                    // may need a name (lambda/syntax/parameter) from the SOURCE
                    // being a compound expression, and apply the name in
                    // next_define once the real value is known.
                    const new_expr = is_pair(value);
                    state.cc = new Continuation('define', cdr.car, code, state, next_define, {
                        doc,
                        new_expr
                    });
                    state.ready = false;
                }
            } else if (is_macro(first)) {
                let result = first._invoke_state(code, state);
                if (is_promise(result)) {
                    result = yield result;
                }
                if (result instanceof SyntaxExpansion) {
                    // A syntax-rules macro: evaluate its expansion in THIS loop
                    // (same continuation chain) so a continuation captured
                    // inside - or re-entering - the macro body works across the
                    // boundary. The expansion is evaluated in its own hygienic
                    // environment; no continuation is needed to restore the
                    // caller's, because every next_* handler restores env from
                    // its own captured value, and when there is none beneath
                    // this one the evaluation is finishing anyway. The caller's
                    // dynamic environment is kept.
                    state.env = result.env;
                    state.object = check_code_cycles(result.expr, state.env);
                    state.ready = false;
                } else if (result !== state) {
                    state.object = result;
                    // define-macro returns expansion code that still has to be
                    // evaluated; other Macro/SyntaxParameter values are final.
                    state.ready = first instanceof Syntax ||
                        first instanceof SyntaxParameter;
                }
            } else {
                state.object = first;
                state.cc = new Continuation('pair[a]', cdr, code, state, next_pair);
                state.ready = false;
            }
        } else {
            // car is a compound expression in operator position. If it is a
            // syntax-rules macro use, expand it and re-dispatch the WHOLE form,
            // so an operator that expands to a special form or another macro -
            // e.g. ((undswap 3 if) ...) -> (if ...)
            let expanded = false;
            if (is_pair(car) && car.car instanceof LSymbol) {
                const op = state.env.get(car.car, { throwError: false });
                if (op instanceof Syntax) {
                    let result = op._invoke_state(car, state);
                    if (is_promise(result)) {
                        result = yield result;
                    }
                    if (result instanceof SyntaxExpansion) {
                        state.env = result.env;
                        state.object = new Pair(check_code_cycles(result.expr, state.env), cdr);
                        state.ready = false;
                        expanded = true;
                    }
                }
            }
            if (!expanded) {
                state.object = car;
                state.cc = new Continuation('pair[b]', cdr, code, state, next_pair);
                state.ready = false;
            }
        }
    } else {
        state.ready = true;
    }
}

// -------------------------------------------------------------------------
function next_if(state) {
    if (is_false(state.object)) {
        state.object = this.__object__.cdr.car;
    } else {
        state.object = this.__object__.car;
    }
    state.cc = this.__continuation__;
    state.env = this.__env__;
    state.ready = false;
}

// -------------------------------------------------------------------------
function next_begin(state) {
    state.object = this.__object__.car;
    state.env = this.__env__;
    state.ready = false;
    if (is_nil(this.__object__.cdr)) {
        state.cc = this.__continuation__;
    } else {
        this.__object__ = this.__object__.cdr;
        state.cc = this;
    }
}

// -------------------------------------------------------------------------
// the parameterize body finished - state.object holds its value. Restore the
// dynamic environment that was active before parameterize and hand the value to
// the enclosing continuation (see the `parameterize` macro).
// -------------------------------------------------------------------------
function next_parameterize(state) {
    state.dynamic_env = this._state.dynamic_env;
    state.env = this.__env__;
    state.cc = this.__continuation__;
    state.ready = true;
}

// -------------------------------------------------------------------------
function next_defmaro(state) {
    check_code_cycles(state.object, state.env);
    state.cc = this.__continuation__;
    state.env = this.__env__;
    state.ready = false;
}

// -------------------------------------------------------------------------
function next_set(state) {
    const env = state.env = this.__env__;
    state.cc = this.__continuation__;
    const symbol = this.__object__.valueOf();
    const value = state.object;
    // resolve through hygienic Reference aliases so that assigning a renamed
    // free identifier mutates the ORIGINAL binding (name + env), not the
    // gensym's throwaway slot
    const resolved = env.resolve(symbol);
    if (!resolved) {
        // case (set! fn.toString (lambda () "xxx"))
        const parts = symbol.split('.');
        if (parts.length > 1) {
            const key = parts.pop();
            const name = parts.join('.');
            const object = env.get(name, { throwError: false });
            if (object) {
                env.get('set-object!').call(env, object, key, value);
                // set! return value is unspecified/void
                delete state.object;
                state.ready = true;
                return;
            }
        }
        throw new Error('Unbound variable `' + symbol + '\'');
    }
    resolved.env.set(resolved.name, value);
    delete state.object;
    state.ready = true;
}

// -------------------------------------------------------------------------
function next_define(state) {
    let env = this.__env__;
    if (env.__name__ === Syntax.__merge_env__) {
        env = env.__parent__;
    }
    const value = state.object;
    let target = this.__object__;
    // R7RS: a macro-introduced identifier used as a TOP-LEVEL definition binds
    // its plain (un-renamed) name, so the definition is visible to code written
    // at the use site - matching Chicken/Guile/most R7RS Schemes. Internal
    // (lexical body) definitions stay hygienically renamed and private. The
    // gensym is kept as a Reference alias to the freshly bound cell so that
    // references to it elsewhere in the same expansion still resolve (and so
    // several expansions of the same macro share the plain binding).
    let alias = null;
    if (target instanceof LSymbol && target.is_gensym() &&
        is_toplevel_env(env)) {
        alias = target;
        target = LSymbol(target.literal());
    }
    if (this._state.new_expr &&
        ((is_function(value) && is_lambda(value)) ||
         (value instanceof Syntax) || is_parameter(value))) {
        let fn_name = target.valueOf();
        if (fn_name instanceof LString) {
            fn_name = fn_name.valueOf();
        }
        value.__name__ = fn_name;
    }
    env.set(target, value, this._state.doc, true);
    if (alias) {
        env.set(alias, new Reference(target.valueOf(), env));
    }
    state.env = env;
    state.cc = this.__continuation__;
    delete state.object;
    state.ready = true;
}
// -------------------------------------------------------------------------
// A top-level environment is the global/stdlib env, the user env, or the
// current interaction environment - definitions there are program/REPL
// top-level, as opposed to a lexical body scope (let/lambda/...).
function is_toplevel_env(env) {
    if (env === global_env || env === user_env) {
        return true;
    }
    const interaction = global_env.get('**interaction-environment**', {
        throwError: false
    });
    return env === interaction;
}

// -------------------------------------------------------------------------
async function next_macro(state) {
    state.env = this.__env__;
    state.cc = this.__continuation__;
    state.object = this.__object__;
    state.ready = true;
}

// -------------------------------------------------------------------------
function evaluate_lambda(fn, args, state, cc) {
    state.cc = cc.__continuation__;
    const { code, rest, env: define_env } = fn._get_data();
    const scope = lambda_scope.call(cc, define_env, fn, code, args, {
        error: state.error,
        use_dynamic: state.use_dynamic,
        dynamic_env: state.dynamic_env
    });
    const { env, dynamic_env } = scope;
    // hygienic implicit `begin` around the body. The wrapped body is identical
    // on every call, so cache it on the lambda and bind the (stable) gensym once
    // in the definition environment. `env` inherits from `define_env`, so the
    // gensym resolves through the lexical chain — this avoids minting a gensym
    // and allocating a Pair on every single call (hot in tail-recursive loops).
    let body = fn._hygienic_body;
    if (is_undef(body)) {
        const g = gensym('begin');
        fn._begin_gensym = g;
        body = read_only(fn, '_hygienic_body', new Pair(g, rest), { hidden: true });
        define_env.set(g, global_env.get('begin'));
    } else {
        // update body to allow mutation of __code__
        body.cdr = rest;
    }
    // dynamic-scope mode evaluates the body with `dynamic_env` as its scope, and
    // that environment does not chain to `define_env`, so the gensym has to be
    // (re)bound there per call. This path is opt-in and rare.
    if (state.use_dynamic) {
        dynamic_env.set(fn._begin_gensym, global_env.get('begin'));
    }
    // in dynamic-scope mode free variables resolve through the dynamic
    // environment (the call stack), so the body evaluates with it as its scope
    state.env = state.use_dynamic ? dynamic_env : env;
    state.dynamic_env = dynamic_env;
    state.object = body;
    state.ready = false;
}

// -------------------------------------------------------------------------
function next_pair(state) {
    this._state.args[this._state.i++] = state.object;
    if (is_nil(this.__object__)) {
        state.env = this.__env__;
        const [first, ...args] = this._state.args;
        if (is_lambda(first)) {
            evaluate_lambda(first, args, state, this);
        } else if (is_continuation(first)) {
            const clone = first.clone(false);
            // run dynamic-wind guards for the extents being left/entered between
            // here and the continuation's capture point, BEFORE jumping. The
            // winder stack (a Scheme list) was snapshotted at capture in call/cc;
            // %do-wind runs the relevant after/before thunks and resets
            // *winders*. Skip when unchanged (the common case, incl. no winds).
            const save = clone._state.winders;
            if (save !== undefined) {
                const current = global_env.get('*winders*', { throwError: false });
                if (save !== current) {
                    call_function(global_env.get('%do-wind'), [save], state);
                }
            }
            state.ready = true;
            state.object = args[0];
            // restore the try handlers captured when this continuation was
            // created, so escaping/re-entering a `try` updates the active set.
            if (clone._state.handlers) {
                state.handlers = clone._state.handlers.slice();
            }
            state.cc = clone;
        } else if (first === __apply__ && is_lambda(args[0])) {
            const fn = args.shift();
            typecheck('apply', fn, 'function', 1);
            let last = args.pop();
            typecheck('apply', last, ['pair', 'nil'], args.length + 2);
            last = global_env.get('list->array').call(global_env, last);
            evaluate_lambda(fn, args.concat(last), state, this);
        } else if (first === __call_with_values__ && is_lambda(args[1])) {
            // Run the CONSUMER in this (the main) trampoline, so a continuation
            // captured outside and invoked by the consumer escapes correctly.
            // Calling it through the JS wrapper (consumer.apply) would run a
            // NESTED trampoline: the escape then re-runs the outer context
            // inside it AND lets this native frame return, double-executing -
            // which breaks call/cc, e.g. R7RS `guard`'s no-exception path. The
            // producer is a normal call that returns its value(s).
            const [producer, consumer] = args;
            typecheck('call-with-values', producer, 'function', 1);
            const self = this;
            const run_consumer = (result, st) => {
                const vals = result instanceof Values ? result.valueOf()
                    : (is_undef(result) ? [] : [result]);
                evaluate_lambda(consumer, vals, st, self);
            };
            const maybe = call_function(producer, [], state);
            if (is_promise(maybe)) {
                // the producer body was async. Await it through the trampoline
                // (state.object = promise; the loop resolves it at the
                // is_promise(code) branch) so a REJECTION is raised inside the
                // current dynamic extent - and caught by an enclosing try /
                // with-exception-handler / guard - instead of escaping as an
                // unhandled promise rejection. Then run the consumer with the
                // resolved value(s).
                state.object = maybe;
                state.ready = false;
                state.cc = new Continuation('call-with-values', null, this.__code__,
                                            state, function(st) {
                    run_consumer(st.object, st);
                });
            } else {
                run_consumer(maybe, state);
            }
        } else if (is_parameter(first)) {
            // a dynamic variable created by make-parameter. Look up the
            // effective binding in the dynamic environment (parameterize
            // installs a shadowing Parameter there) before reading/setting it.
            state.cc = this.__continuation__;
            const param = search_param(state.dynamic_env, first);
            if (args.length === 0) {
                state.object = box(param.invoke());
            } else {
                param.__value__ = args[0];
                state.object = undefined;
            }
            state.ready = !is_promise(state.object);
        } else if (is_function(first)) {
            state.cc = this.__continuation__;
            const fn_args = prepare_fn_args(first, args);
            if (state.promise_quote) {
                // inside quote-promise arguments aren't awaited; if any is a
                // promise, defer the whole call so its result is a promise that
                // keeps propagating upward (unpromise_array is a no-op when there
                // are none)
                state.object = box(unpromise_array(fn_args, resolved => {
                    return call_function(first, resolved, state);
                }));
            } else {
                state.object = box(call_function(first, fn_args, state));
            }
            state.ready = !is_promise(state.object);
        } else {
            throw new Error(`${type(first)} ${to_string(first)} is not callable while evaluating ` +
                            to_string(this.__code__));
        }
    } else {
        state.object = this.__object__.car;
        state.env = this.__env__;
        state.cc = this;
        this.__object__ = this.__object__.cdr;
        state.ready = false;
    }
}
// -------------------------------------------------------------------------
const compile = exec_collect(function(code) {
    return code;
});
// -------------------------------------------------------------------------
const exec = exec_collect(function(code, value) {
    return value;
});

// -------------------------------------------------------------------------
function exec_collect(collect_callback) {
    return async function exec_lambda(arg, options = {}) {
        let { env, dynamic_env, use_dynamic, ...parser_args } = options;
        if (!is_env(dynamic_env)) {
            dynamic_env = env === true ? user_env : env || user_env;
        }
        if (env === true) {
            env = user_env;
        } else {
            env = env || user_env;
        }
        const results = [];
        if (is_pair(arg)) {
            check_code_cycles(arg, env);
            return [await evaluate(arg, { env, dynamic_env, use_dynamic })];
        }
        const input = Array.isArray(arg) ? arg : _parse(arg, parser_args);
        for await (let code of input) {
            check_code_cycles(code, env);
            const value = await evaluate(code, { env, dynamic_env, use_dynamic });
            results.push(collect_callback(code, value));
        }
        return results;
    };
}
// -------------------------------------------------------------------------
function balanced(code) {
    var maching_pairs = {
        '[': ']',
        '(': ')'
    };
    var tokens;
    if (typeof code === 'string') {
        try {
            tokens = tokenize(code);
        } catch(e) {
            if (e instanceof Unterminated) {
                return false;
            }
            throw e;
        }
    } else {
        tokens = code.map(x => x && x.token ? x.token : x);
    }

    var open_tokens = Object.keys(maching_pairs);
    var brackets = Object.values(maching_pairs).concat(open_tokens);
    tokens = tokens.filter(token => brackets.includes(token));

    const stack = new Stack();
    for (const token of tokens) {
        if (open_tokens.includes(token)) {
            stack.push(token);
        } else if (!stack.is_empty()) { // closing token
            var last = stack.top();
            // last on stack need to match
            const closing_token = maching_pairs[last];
            if (token === closing_token) {
                stack.pop();
            } else {
                throw new Error(`Syntax error: missing closing ${closing_token}`);
            }
        } else {
            // closing bracket without opening
            throw new Error(`Syntax error: not matched closing ${token}`);
        }
    }
    return stack.is_empty();
}

// -------------------------------------------------------------------------
function fworker(fn) {
    // ref: https://stackoverflow.com/a/10372280/387194
    var str = '(' + fn.toString() + ')()';
    var URL = window.URL || window.webkitURL;
    var blob;
    try {
        blob = new Blob([str], { type: 'application/javascript' });
    } catch (e) { // Backwards-compatibility
        const BlobBuilder = window.BlobBuilder ||
              window.WebKitBlobBuilder ||
              window.MozBlobBuilder;
        blob = new BlobBuilder();
        blob.append(str);
        blob = blob.getBlob();
    }
    return new root.Worker(URL.createObjectURL(blob));
}

// -------------------------------------------------------------------------
function is_dev() {
    return lips.version.match(/^(\{\{VER\}\}|DEV)$/);
}

// -------------------------------------------------------------------------
function is_worker() {
  try {
    return self instanceof WorkerGlobalScope;
  } catch (e) {
    return false;
  }
}

// -------------------------------------------------------------------------
function get_current_script() {
    if (is_node() || is_worker()) {
        return;
    }
    let script;
    if (document.currentScript) {
        script = document.currentScript;
    } else {
        const scripts = document.querySelectorAll('script');
        if (!scripts.length) {
            return;
        }
        script = scripts[scripts.length - 1];
    }
    const url = script.getAttribute('src');
    return url;
}

// -------------------------------------------------------------------------
const current_script = get_current_script();

// -------------------------------------------------------------------------
function bootstrap(url = '') {
    const std = 'dist/std.xcb';
    if (url === '') {
        if (current_script) {
            url = current_script.replace(/[^/]*$/, 'std.xcb');
        } else if (is_dev()) {
            url = `https://cdn.jsdelivr.net/gh/jcubic/lips@devel/${std}`;
        } else {
            url = `https://cdn.jsdelivr.net/npm/lips@${lips.version}/${std}`;
        }
    }
    global_env.set('__dirname', url.replace(/[^/]+$/, ''));
    var load = global_env.get('load');
    return load.call(user_env, url, global_env);
}
// -------------------------------------------------------------------------
function Worker(url, options = {}) {
    this.url = url;
    const worker_id = (Date.now() + Math.random()).toString(36);
    const worker = this.worker = fworker(function() {
        var interpreter;
        var init;
        // string, numbers, booleans
        self.addEventListener('message', function(response) {
            var data = response.data;
            var id = data.id;
            if (data.type !== 'RPC' || id === null) {
                return;
            }
            function send_result(result) {
                self.postMessage({ id: id, type: 'RPC', result: result });
            }
            function send_error(message) {
                self.postMessage({ id: id, type: 'RPC', error: message });
            }
            if (data.method === 'eval') {
                if (!init) {
                    send_error('Worker RPC: LIPS not initialized, call init first');
                    return;
                }
                init.then(function() {
                    // we can use ES6 inside function that's converted to blob
                    const options = data.params[1] || {};
                    var code = data.params[0];
                    if (options.json) {
                        code = lips.unserialize(code);
                    }
                    interpreter.exec(code, options).then(function(result) {
                        result = result.map(function(value) {
                            return value && value.valueOf();
                        });
                        send_result(result);
                    }).catch(error => {
                        send_error(error);
                    });
                });
            } else if (data.method === 'init') {
                const url = data.params[0];
                const options = data.params[1] || {};
                if (typeof url !== 'string') {
                    send_error('Worker RPC: url is not a string');
                } else {
                    importScripts(`${url}/dist/lips.js`);
                    interpreter = new lips.Interpreter('worker', options);
                    interpreter.internal.set('location', options.location);
                    init = lips.bootstrap(`${url}/dist/std.xcb`);
                    init.then(() => {
                        send_result(true);
                    }).catch(err => {
                        console.error(err.message);
                        console.error(err.__stack__.join('\n'));
                    });
                }
            }
        });
    });
    this.rpc = (function() {
        let counter = 0;
        return function rpc(method, params) {
            var id = `${worker_id}__${++counter}`;
            return new Promise(function(resolve, reject) {
                worker.addEventListener('message', function handler(response) {
                    var data = response.data;
                    if (data && data.type === 'RPC' && data.id === id) {
                        if (data.error) {
                            reject(data.error);
                        } else {
                            resolve(data.result);
                        }
                        worker.removeEventListener('message', handler);
                    }
                });
                worker.postMessage({
                    type: 'RPC',
                    method: method,
                    id,
                    params: params
                });
            });
        };
    })();
    const { href, origin } = location;
    this.rpc('init', [url, {...options, location: { href, origin } }]).catch((error) => {
        console.error(error);
    });
    this.exec = function(code, { use_dynamic = false } = {}) {
        const is_code = is_pair(code);
        if (is_code) {
            code = serialize(code);
        }
        return this.rpc('eval', [code, { use_dynamic, json: is_code }]);
    };
}

// -------------------------------------------------------------------------
// :: Serialization
// -------------------------------------------------------------------------
var serialization_map = {
    'pair': ([car, cdr]) => Pair(car, cdr),
    'number': function(value) {
        if (LString.isString(value)) {
            if (value.match(float_re)) {
                return LFloat(parse_float(value));
            }
            return LNumber([value, 10]);
        }
        return LNumber(value);
    },
    'regex': function([pattern, flag]) {
        return new RegExp(pattern, flag);
    },
    'nil': function() {
        return nil;
    },
    'symbol': function(value) {
        if (LString.isString(value)) {
            return LSymbol(value);
        } else if (Array.isArray(value)) {
            return LSymbol(Symbol.for(value[0]));
        }
    },
    'string': LString,
    'character': LCharacter
};
// -------------------------------------------------------------------------
// class mapping to create smaller JSON
const available_class = Object.keys(serialization_map);
const class_map = {};
for (let [i, cls] of Object.entries(available_class)) {
    class_map[cls] = +i;
}
function mangle_name(name) {
    return class_map[name];
}
function resolve_name(i) {
    return available_class[i];
}
// -------------------------------------------------------------------------
function serialize(data) {
    return JSON.stringify(data, function(key, value) {
        const v0 = this[key];
        if (v0) {
            if (v0 instanceof RegExp) {
                return {
                    '@': mangle_name('regex'),
                    '#': [v0.source, v0.flags]
                };
            }
            var cls = mangle_name(v0.constructor.__class__);
            if (!is_undef(cls)) {
                return {
                    '@': cls,
                    '#': v0.serialize()
                };
            }
        }
        return value;
    });
}
// -------------------------------------------------------------------------
function unserialize(string) {
    return JSON.parse(string, (_, object) => {
        if (object && typeof object === 'object') {
            if (!is_undef(object['@'])) {
                var cls = resolve_name(object['@']);
                if (serialization_map[cls]) {
                    return serialization_map[cls](object['#']);
                }
            }
        }
        return object;
    });
}

// -------------------------------------------------------------------------
// binary serialization using CBOR binary data format
// -------------------------------------------------------------------------
const cbor = (function() {

    var types = {
        'pair': Pair,
        'symbol': LSymbol,
        'number': LNumber,
        'string': LString,
        'character': LCharacter,
        'nil': nil.constructor,
        'regex': RegExp
    };

    function serializer(Class, fn) {
        return {
            deserialize: fn,
            Class
        };
    }

    var encoder = new Encoder();

    const cbor_serialization_map = {};
    for (const [ name, fn ] of Object.entries(serialization_map)) {
        const Class = types[name];
        cbor_serialization_map[name] = serializer(Class, fn);
    }
    // add CBOR data mapping
    let tag = 43311;
    Object.keys(cbor_serialization_map).forEach(type => {
        const data = cbor_serialization_map[type];
        if (typeof data === 'function') {
            const Class = data;
            addExtension({
                Class,
                tag,
                encode(instance, encode) {
                    encode(instance.serialize());
                },
                decode(data) {
                    return new Class(data);
                }
            });
        } else {
            const { deserialize, Class } = data;
            addExtension({
                Class,
                tag,
                encode(instance, encode) {
                    if (instance instanceof RegExp) {
                        return encode([instance.source, instance.flags]);
                    }
                    encode(instance.serialize());
                },
                decode(data) {
                    return deserialize(data);
                }
            });
        }
        tag++;
    });
    return encoder;
})();

// -------------------------------------------------------------------------
function merge_uint8_array(...args) {
    if (args.length > 1) {
        const len = args.reduce((acc, arr) => acc + arr.length, 0);
        const result = new Uint8Array(len);
        let offset = 0;
        args.forEach(item => {
            result.set(item, offset);
            offset += item.length;
        });
        return result;
    } else if (args.length) {
        return args[0];
    }
}

// -------------------------------------------------------------------------
function encode_magic() {
    const VERSION = 1;
    const encoder = new TextEncoder('utf-8');
    return encoder.encode(`LIPS${VERSION.toString().padStart(3, ' ')}`);
}

// -------------------------------------------------------------------------
const MAGIC_LENGTH = 7;

// -------------------------------------------------------------------------
function decode_magic(obj) {
    const decoder = new TextDecoder('utf-8');
    const prefix = decoder.decode(obj.slice(0, MAGIC_LENGTH));
    const name = prefix.substring(0, 4);
    if (name === 'LIPS') {
        const m = prefix.match(/^(....).*([0-9]+)$/);
        if (m) {
            return {
                type: m[1],
                version: Number(m[2])
            };
        }
    }
    return {
        type: 'unknown'
    };
}

// -------------------------------------------------------------------------
function serialize_bin(obj) {
    const magic = encode_magic();
    const payload = cbor.encode(obj);
    return merge_uint8_array(magic, pack(payload, { magic: false }));
}

// -------------------------------------------------------------------------
function unserialize_bin(data) {
    const { type, version } = decode_magic(data);
    if (type === 'LIPS' && version === 1) {
        const arr = unpack(data.slice(MAGIC_LENGTH), { magic: false });
        return cbor.decode(arr);
    } else {
        throw new Error(`Invalid file format ${type}`);
    }
}

// -------------------------------------------------------------------------
function execError(e) {
    console.error(e.message || e);
    if (Array.isArray(e.code)) {
        console.error(e.code.map((line, i) => `[${i + 1}]: ${line}`));
    }
}

// -------------------------------------------------------------------------
function init() {
    var lips_mimes = ['text/x-lips', 'text/x-scheme'];
    var bootstrapped;
    function boostrap_attr(script) {
        return script.getAttribute('data-bootstrap') ?? script.getAttribute('bootstrap');
    }
    function load(script) {
        return new Promise(function(resolve) {
            var src = script.getAttribute('src');
            if (src) {
                return fetch(src).then(res => res.text())
                    .then(exec).then(resolve).catch((e) => {
                        execError(e);
                        resolve();
                    });
            } else {
                return exec(script.innerHTML).then(resolve).catch((e) => {
                    execError(e);
                    resolve();
                });
            }
        });
    }

    function loop() {
        return new Promise(function(resolve) {
            var scripts = Array.from(document.querySelectorAll('script'));
            return (function loop() {
                var script = scripts.shift();
                if (!script) {
                    resolve();
                } else {
                    var type = script.getAttribute('type');
                    if (lips_mimes.includes(type)) {
                        const attr = boostrap_attr(script);
                        if (!bootstrapped && typeof attr === 'string') {
                            return bootstrap(attr).then(function() {
                                return load(script, function(e) {
                                    console.error(e);
                                });
                            }).then(loop);
                        } else {
                            return load(script, function(e) {
                                console.error(e);
                            }).then(loop);
                        }
                    } else if (type && type.match(/lips|lisp/)) {
                        console.warn('Expecting ' + lips_mimes.join(' or ') +
                                     ' found ' + type);
                    }
                    return loop();
                }
            })();
        });
    }
    if (!window.document) {
        return Promise.resolve();
    } else if (currentScript) {
        var script = currentScript;
        const attr = boostrap_attr(script);
        if (typeof attr === 'string') {
            return bootstrap(attr).then(function() {
                bootstrapped = true;
                return loop();
            });
        }
    }
    return loop();
}
// this can't be in init function, because it need to be in script context
const currentScript = typeof window !== 'undefined' &&
      window.document && document.currentScript;
// -------------------------------------------------------------------------
if (typeof window !== 'undefined') {
    contentLoaded(window, init);
}
// -------------------------------------------------------------------------
var banner = (function() {
    // Rollup tree-shaking is removing the variable if it's normal string because
    // obviously '{{DATE}}' == '{{' + 'DATE}}'; can be removed
    // but disabling Tree-shaking is adding lot of not used code so we use this
    // hack instead
    var date = LString('{{DATE}}').valueOf();
    var _date = date === '{{' + 'DATE}}' ? new Date() : new Date(date);
    var _format = x => x.toString().padStart(2, '0');
    var _year = _date.getFullYear();
    var _build = [
        _year,
        _format(_date.getMonth() + 1),
        _format(_date.getDate())
    ].join('-');
    var banner = `
  __ __                          __
 / / \\ \\       _    _  ___  ___  \\ \\
| |   \\ \\     | |  | || . \\/ __>  | |
| |    > \\    | |_ | ||  _/\\__ \\  | |
| |   / ^ \\   |___||_||_|  <___/  | |
 \\_\\ /_/ \\_\\                     /_/

LIPS Interpreter {{VER}} (${_build}) <https://lips.js.org>
Copyright (c) 2018-${_year} Jakub T. Jankiewicz

Type (env) to see environment with functions macros and variables. You can also
use (help name) to display help for specific function or macro, (apropos name)
to display list of matched names in environment and (dir object) to list
properties of an object.
`.replace(/^.*\n/, '');
    return banner;
})();
// -------------------------------------------------------------------------
// to be used with string function when code is minified
// -------------------------------------------------------------------------
read_only(Ahead, '__class__', 'ahead');
read_only(Pair, '__class__', 'pair');
read_only(Nil, '__class__', 'nil');
read_only(Pattern, '__class__', 'pattern');
read_only(Formatter, '__class__', 'formatter');
read_only(Macro, '__class__', 'macro');
read_only(Syntax, '__class__', 'syntax');
read_only(Syntax.Parameter, '__class__', 'syntax-parameter');
read_only(Environment, '__class__', 'environment');
read_only(InputPort, '__class__', 'input-port');
read_only(OutputPort, '__class__', 'output-port');
read_only(BufferedOutputPort, '__class__', 'output-port');
read_only(OutputStringPort, '__class__', 'output-string-port');
read_only(InputStringPort, '__class__', 'input-string-port');
read_only(InputFilePort, '__class__', 'input-file-port');
read_only(OutputFilePort, '__class__', 'output-file-port');
read_only(LIPSError, '__class__', 'lips-error');
[LNumber, LComplex, LRational, LFloat, LBigInteger].forEach(cls => {
    read_only(cls, '__class__', 'number');
});
read_only(LCharacter, '__class__', 'character');
read_only(LSymbol, '__class__', 'symbol');
read_only(LString, '__class__', 'string');
read_only(QuotedPromise, '__class__', 'promise');
read_only(Continuation, '__class__', 'continuation');
read_only(Parameter, '__class__', 'parameter');
// -------------------------------------------------------------------------
const version = '{{VER}}';
const date = '{{DATE}}';

// unwrap async generator into Promise<Array>
const parse = compose(uniterate_async, _parse);

export {
    version,
    banner,
    date,
    exec,
    parse,
    tokenize,
    evaluate,
    compile,
    type,

    serialize,
    unserialize,

    box,
    unbox,

    serialize_bin,
    unserialize_bin,

    bootstrap,

    Environment,
    user_env as env,

    Worker,

    Interpreter,
    balanced as balanced_parenthesis,
    balanced as balancedParenthesis,
    balanced,

    Macro,
    Syntax,
    Pair,
    Values,
    QuotedPromise,
    LIPSError as Error,
    is_directive as _is_directive,

    quote,

    InputPort,
    OutputPort,
    BufferedOutputPort,
    InputFilePort,
    OutputFilePort,
    InputStringPort,
    OutputStringPort,
    InputByteVectorPort,
    OutputByteVectorPort,
    InputBinaryFilePort,
    OutputBinaryFilePort,
    set_fs,

    Formatter,
    Parser,
    Lexer,
    specials,
    repr,
    nil,
    eof,

    LSymbol,
    LNumber,
    LFloat,
    LComplex,
    LRational,
    LBigInteger,
    LCharacter,
    LString,
    Parameter,
    rationalize
};

const lips = {
    version,
    banner,
    date,
    exec,
    parse,
    tokenize,
    evaluate,
    compile,
    type,

    serialize,
    unserialize,

    box,
    unbox,

    serialize_bin,
    unserialize_bin,

    bootstrap,

    Environment,
    env: user_env,
    Worker,

    Interpreter,
    balanced_parenthesis: balanced,
    balancedParenthesis: balanced,
    balanced,

    Macro,
    Syntax,
    Pair,
    Values,
    QuotedPromise,
    Error: LIPSError,

    quote,

    InputPort,
    OutputPort,
    BufferedOutputPort,
    InputFilePort,
    OutputFilePort,
    InputStringPort,
    OutputStringPort,
    InputByteVectorPort,
    OutputByteVectorPort,
    InputBinaryFilePort,
    OutputBinaryFilePort,
    set_fs,

    Formatter,
    Parser,
    Lexer,
    specials,
    repr,
    nil,
    eof,

    LSymbol,
    LNumber,
    LFloat,
    LComplex,
    LRational,
    LBigInteger,
    LCharacter,
    LString,
    Parameter,
    rationalize
};
var lips_functions = Object.values(lips);
export default lips;
global_env.set('lips', lips);
