/**
 * Compiles an Arduino sketch (the C++ a beginner writes) to code for vm.ts.
 *
 * One pass over the text: each piece of the sketch is translated as it is
 * read. What the language cannot do here is refused with the line and a hint,
 * never ignored, so a sketch that runs does what it says.
 */
import { BUILTINS, CONSTANTS, METHODS, type Builtin } from './builtins'
import type { Target } from './target'
import { T, bytes, cast, cells, common, isNum, nameOf, promote, type Num, type Type } from './types'

export class SketchError extends Error {
  constructor(readonly line: number, message: string) {
    super(`line ${line}: ${message}`)
  }
}

export type BinOp = '+' | '-' | '*' | '/' | '%' | '&' | '|' | '^' | '<<' | '>>' | '<' | '>' | '<=' | '>=' | '==' | '!='

/** One instruction. `l`/`g` name the frame or the global memory. */
export type Op =
  | { op: 'push'; v: number | string }
  | { op: 'pop' | 'dup' | 'store' | 'not' | 'ret' | 'halt' }
  /** `latch`: this value is changed and written back, so a port gives what was last written to it */
  | { op: 'load'; latch?: boolean }
  | { op: 'addr' | 'loadv'; global: boolean; at: number }
  /** takes the value off the stack into the frame */
  | { op: 'setlocal'; at: number }
  /** base address and index on the stack → address of that element */
  | { op: 'index'; size: number; len: number }
  | { op: 'bin'; f: BinOp; k: Num }
  | { op: 'neg' | 'inv' | 'cast'; k: Num }
  /** address on the stack → its old value; the memory is changed by `by` */
  | { op: 'postfix'; by: number; k: Num }
  | { op: 'cat'; a: Type; b: Type }
  | { op: 'cmps'; f: BinOp }
  | { op: 'tostr'; t: Type }
  | { op: 'charof' }
  | { op: 'jmp' | 'jz' | 'jnz'; to: number }
  | { op: 'call'; fn: number }
  | { op: 'builtin'; on: string; name: string; n: number; def: Builtin; k: Num }
  | { op: 'print'; t: Type; format: boolean; newline: boolean }
  | { op: 'attachInterrupt'; fn: number }

export interface Fn {
  name: string
  ret: Type
  params: { name: string; t: Type; ref: boolean }[]
  at: number
  /** memory cells its variables take */
  frame: number
}
export interface Program {
  code: Op[]
  /** source line of every instruction */
  lines: number[]
  fns: Fn[]
  globals: number
  setup: number
  loop: number
  /** the function that runs on an interrupt of a bare chip */
  isr?: number
}

interface Token {
  k: 'id' | 'num' | 'str' | 'chr' | 'op' | 'end'
  s: string
  line: number
  v?: number
  t?: Type
}

const OPERATORS = [
  '<<=', '>>=', '&&', '||', '==', '!=', '<=', '>=', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=',
  '<<', '>>', '->', '::', ...'+-*/%&|^!~<>=?:;,.(){}[]',
]
const ESCAPES: Record<string, string> = { n: '\n', t: '\t', r: '\r', '0': '\0', '\\': '\\', "'": "'", '"': '"' }

function lex(source: string, target?: Target): { tokens: Token[]; macros: Map<string, Token[]> } {
  const out: Token[] = []
  const macros = new Map<string, Token[]>()
  let line = 1
  let i = 0
  const text = (quote: string) => {
    let s = ''
    for (i++; source[i] !== quote; i++) {
      if (i >= source.length || source[i] === '\n') throw new SketchError(line, `this text has no closing ${quote}`)
      if (source[i] === '\\') s += ESCAPES[source[++i]] ?? source[i]
      else s += source[i]
    }
    i++
    return s
  }
  const next = (): Token | null => {
    const c = source[i]
    const rest = source.slice(i, i + 80)
    const word = /^[A-Za-z_]\w*/.exec(rest)?.[0]
    if (word) {
      i += word.length
      const bits = /^B([01]{1,8})$/.exec(word)
      if (bits) return { k: 'num', s: word, line, v: parseInt(bits[1], 2), t: T.int }
      return { k: 'id', s: word, line }
    }
    const num = /^(0[xX][\da-fA-F]+|0[bB][01]+|(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?)([uUlLfF]*)/.exec(rest)
    if (num) {
      i += num[0].length
      const [, digits, , , suffix] = num
      const plain = /^\d+$/.test(digits)
      // a leading 0 means base 8, as in C++
      const v = plain && /^0\d/.test(digits) ? parseInt(digits, 8) : Number(digits)
      const u = /u/i.test(suffix)
      const long = /l/i.test(suffix)
      let t = T.int
      if (!plain && !/^0[xXbB]/.test(digits)) t = T.float
      else if (u) t = long || v > 0xffff ? T.ulong : T.uint
      else if (long || v > 0xffff || (plain && v > 0x7fff)) t = v > 0x7fffffff ? T.ulong : T.long
      else if (v > 0x7fff) t = T.uint
      return { k: 'num', s: num[0], line, v, t }
    }
    if (c === '"') return { k: 'str', s: text('"'), line }
    if (c === "'") {
      const s = text("'")
      if (s.length !== 1) throw new SketchError(line, `'${s}' must be one character; text goes in "double quotes"`)
      return { k: 'chr', s, line, v: s.charCodeAt(0), t: T.char }
    }
    const op = OPERATORS.find((o) => rest.startsWith(o))
    if (!op) throw new SketchError(line, `unexpected character "${c}"`)
    i += op.length
    return { k: 'op', s: op, line }
  }
  const blank = (stopAtLine: boolean) => {
    for (;;) {
      const c = source[i]
      if (c === '\n') {
        if (stopAtLine) return
        line++
        i++
      } else if (c === ' ' || c === '\t' || c === '\r') i++
      else if (source.startsWith('//', i)) while (i < source.length && source[i] !== '\n') i++
      else if (source.startsWith('/*', i)) {
        const end = source.indexOf('*/', i + 2)
        if (end < 0) throw new SketchError(line, 'this comment has no closing */')
        line += source.slice(i, end).split('\n').length - 1
        i = end + 2
      } else return
    }
  }
  const push = (token: Token, depth = 0) => {
    const macro = token.k === 'id' ? macros.get(token.s) : undefined
    if (!macro || depth > 20) out.push(token)
    else for (const t of macro) push({ ...t, line: token.line }, depth + 1)
  }
  for (;;) {
    blank(false)
    if (i >= source.length) break
    if (source[i] === '#') {
      const directive = /^#\s*(\w+)[ \t]*/.exec(source.slice(i, i + 200))
      i += directive?.[0].length ?? 1
      if (directive?.[1] === 'include') {
        const header = /^[<"]([^>"\n]*)[>"]/.exec(source.slice(i, i + 200))
        const known = target?.headers ?? ['Servo.h', 'Arduino.h']
        if (!known.some((h) => h.toLowerCase() === header?.[1].toLowerCase()))
          throw new SketchError(line, `the library "${header?.[1] ?? '?'}" is not available here; only ${known[0]} is`)
        i += header![0].length
      } else if (directive?.[1] === 'define') {
        const name = /^[A-Za-z_]\w*/.exec(source.slice(i, i + 100))?.[0]
        if (!name) throw new SketchError(line, '#define needs a name')
        i += name.length
        if (source[i] === '(') throw new SketchError(line, '#define with arguments is not supported; write a function')
        const body: Token[] = []
        for (blank(true); i < source.length && source[i] !== '\n'; blank(true)) body.push(next()!)
        macros.set(name, body)
      } else if (directive?.[1] === 'pragma' && target?.bare) {
        // the fuses: the chip here is always set up to run
        while (i < source.length && source[i] !== '\n') i++
      } else throw new SketchError(line, `#${directive?.[1] ?? ''} is not supported`)
      continue
    }
    push(next()!)
  }
  out.push({ k: 'end', s: 'the end of the sketch', line })
  return { tokens: out, macros }
}

const TYPE_WORDS = new Set([
  'void', 'bool', 'boolean', 'char', 'byte', 'word', 'short', 'int', 'long', 'unsigned', 'signed', 'float', 'double',
  'String', 'Servo', 'const', 'constexpr', 'static', 'volatile', 'size_t', 'auto',
  'int8_t', 'uint8_t', 'int16_t', 'uint16_t', 'int32_t', 'uint32_t',
])
const FIXED: Record<string, Type> = {
  void: T.void, bool: T.bool, boolean: T.bool, byte: { k: 'u8' }, word: T.uint, float: T.float, double: T.float,
  String: T.str, Servo: { k: 'servo' }, size_t: T.uint,
  int8_t: { k: 'i8' }, uint8_t: { k: 'u8' }, int16_t: T.int, uint16_t: T.uint, int32_t: T.long, uint32_t: T.ulong,
}
/** Memory types and the like, which Keil C51 adds to C. */
const KEIL_WORDS = new Set(['code', 'data', 'idata', 'xdata', 'pdata', 'bdata', 'bit', 'sbit', 'sfr', 'interrupt', 'using', 'reentrant'])
const UNSUPPORTED = new Set(['struct', 'class', 'union', 'typedef', 'goto', 'new', 'delete', 'template', 'namespace', 'try', 'throw'])

interface Var {
  t: Type
  global: boolean
  at: number
  isConst: boolean
  ref: boolean
  /** value of a constant known before the sketch runs */
  c?: number
}
interface Ex {
  t: Type
  /** the stack holds its address, not its value */
  lv: boolean
  isConst?: boolean
  c?: number
}
interface Decl {
  t: Type
  isConst: boolean
  isStatic: boolean
}

const PRECEDENCE: Record<string, number> = {
  '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7,
  '<<': 8, '>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10,
}
const COMPARE = new Set(['<', '>', '<=', '>=', '==', '!='])

/** A number worked out as the chip would. */
export function compute(f: BinOp, a: number, b: number, k: Num): number {
  a = cast(a, k)
  b = cast(b, f === '<<' || f === '>>' ? 'i16' : k)
  switch (f) {
    case '+': return cast(a + b, k)
    case '-': return cast(a - b, k)
    case '*': return k === 'f' ? cast(a * b, k) : cast(Math.imul(a, b), k)
    // the chip has no divide-by-zero fault: whole numbers give all ones
    case '/': return b === 0 && k !== 'f' ? cast(-1, k) : cast(a / b, k)
    case '%': return b === 0 ? a : cast(a % b, k)
    case '&': return cast(a & b, k)
    case '|': return cast(a | b, k)
    case '^': return cast(a ^ b, k)
    case '<<': return cast(b > 31 ? 0 : a << b, k)
    case '>>': return cast(k === 'u16' || k === 'u32' ? a >>> Math.min(b, 31) : a >> Math.min(b, 31), k)
    case '<': return +(a < b)
    case '>': return +(a > b)
    case '<=': return +(a <= b)
    case '>=': return +(a >= b)
    case '==': return +(a === b)
    case '!=': return +(a !== b)
  }
}

const has = (o: object, key: string) => Object.prototype.hasOwnProperty.call(o, key)

export function compile(source: string, target?: Target): Program {
  const { tokens, macros } = lex(source, target)
  const bare = target?.bare
  const builtins = bare ? (target.builtins ?? {}) : { ...BUILTINS, ...target?.builtins }
  const constants = bare ? {} : { ...CONSTANTS, ...target?.constants }
  if (target?.int32)
    for (const t of tokens) if (t.t === T.int) t.t = T.long
      else if (t.t === T.uint) t.t = T.ulong
  const int = target?.int32 ? T.long : T.int
  const uint = target?.int32 ? T.ulong : T.uint
  const code: Op[] = []
  const lines: number[] = []
  const fns: Fn[] = []
  const scopes: Map<string, Var>[] = [new Map()]
  let p = 0
  let globals = bare?.cells ?? 0
  let fn: Fn | null = null
  let local = 0
  const loops: { breaks: number[]; continues: number[] | null }[] = []

  const at = () => tokens[p]
  const fail = (message: string, line = at().line): never => {
    throw new SketchError(line, message)
  }
  const is = (s: string, ahead = 0) => {
    const t = tokens[p + ahead]
    return !!t && t.s === s && (t.k === 'op' || t.k === 'id')
  }
  const take = (s: string) => (is(s) ? (p++, true) : false)
  const need = (s: string) => {
    if (take(s)) return
    // a missing ; or ) belongs to the line before
    const line = s === ';' || s === ')' ? (tokens[p - 1] ?? at()).line : at().line
    fail(at().k === 'end' ? `"${s}" is missing at the end` : `"${s}" expected before "${at().s}"`, line)
  }
  const name = (what: string): string => {
    const t = at()
    if (t.k !== 'id' || TYPE_WORDS.has(t.s)) fail(`${what} expected before "${t.s}"`)
    p++
    return t.s
  }
  const emit = (op: Op, line = (tokens[p - 1] ?? at()).line): number => {
    lines.push(line)
    return code.push(op) - 1
  }
  const patch = (i: number, to = code.length) => {
    ;(code[i] as { to: number }).to = to
  }
  const jump = (op: 'jmp' | 'jz' | 'jnz') => emit({ op, to: -1 })

  const find = (id: string): Var | undefined => {
    for (let i = scopes.length - 1; i >= 0; i--) {
      const v = scopes[i].get(id)
      if (v) return v
    }
    return undefined
  }
  const alloc = (t: Type, isGlobal: boolean): number => {
    const n = cells(t)
    if (isGlobal) return (globals += n) - n
    local += n
    if (fn && local > fn.frame) fn.frame = local
    return local - n
  }

  // ------------------------------------------------------------- types

  const startsType = (ahead = 0) => {
    const t = tokens[p + ahead]
    if (bare && t.k === 'id' && t.s === 'bit') return true
    return t.k === 'id' && TYPE_WORDS.has(t.s) && !(tokens[p + ahead + 1]?.s === '(' && t.s !== 'void')
  }
  const type = (): Decl => {
    const words: string[] = []
    let isConst = false
    let isStatic = false
    while (at().k === 'id' && (TYPE_WORDS.has(at().s) || (bare && at().s === 'bit'))) {
      const w = tokens[p++].s
      if (w === 'const' || w === 'constexpr') isConst = true
      else if (w === 'static') isStatic = true
      else if (w === 'auto') fail('write the type out instead of "auto"')
      else if (w !== 'volatile') words.push(w)
    }
    const has = (w: string) => words.includes(w)
    let t: Type | undefined
    if (words.length === 1 && words[0] === 'bit') t = T.bool
    else if (words.length === 1 && FIXED[words[0]]) t = FIXED[words[0]]
    else if (has('char')) t = has('unsigned') ? { k: 'u8' } : has('signed') ? { k: 'i8' } : T.char
    else if (has('long')) t = has('unsigned') ? T.ulong : T.long
    else if (has('int') || has('short') || has('unsigned') || has('signed')) t = has('short') ? (has('unsigned') ? T.uint : T.int) : has('unsigned') ? uint : int
    if (!t) return fail(`a type is expected before "${at().s}"`)
    return { t, isConst, isStatic }
  }

  // ------------------------------------------------------- expressions

  /** The value itself on the stack, where it was an address. */
  const value = (e: Ex): Ex => {
    if (!e.lv) return e
    if (e.t.k === 'arr') return { t: { k: 'ptr', of: e.t.of }, lv: false }
    const last = code[code.length - 1]
    if (last.op === 'addr') code[code.length - 1] = { ...last, op: 'loadv' }
    else emit({ op: 'load' })
    return { t: e.t, lv: false, c: e.c }
  }
  const number = (e: Ex, what = 'this'): Num => {
    if (isNum(e.t)) return e.t.k
    return fail(`${what} must be a number, not a ${nameOf(e.t)}`)
  }
  /** Turn the value on the stack into type `t`. */
  const convert = (e: Ex, t: Type, what: string) => {
    if (isNum(t)) {
      if (e.t.k === 'str') fail(`${what} is a ${nameOf(t)}, but the value is text`)
      const k = number(e, what)
      if (k !== t.k) emit({ op: 'cast', k: t.k })
    } else if (t.k === 'str') {
      if (e.t.k !== 'str') emit({ op: 'tostr', t: e.t })
    } else if (t.k === 'ptr') {
      if (t.of.k === 'char' && e.t.k === 'str') fail('text goes in a String here, not in a char pointer')
      if (e.t.k !== 'ptr') fail(`${what} must be an array`)
    } else if (t.k !== e.t.k) fail(`${what} is a ${nameOf(t)}, not a ${nameOf(e.t)}`)
  }
  const args = (): Ex[] => {
    const out: Ex[] = []
    need('(')
    if (take(')')) return out
    do out.push(value(assignment()))
    while (take(','))
    need(')')
    return out
  }
  const count = (what: string, n: number, [min, max]: [number, number], line: number) => {
    if (n < min || n > max)
      fail(`${what}() takes ${min === max ? min : `${min} or ${max}`} value${max === 1 ? '' : 's'}, not ${n}`, line)
  }
  const callBuiltin = (on: string, id: string, def: Builtin, line: number): Ex => {
    const given = args()
    count(id, given.length, def.args, line)
    let k: Num = 'i16'
    if (def.ret === 'same') k = given.map((g) => number(g, `${id}()`)).reduce(common, 'i16')
    else if (on === '' ) for (const g of given) number(g, `${id}()`)
    emit({ op: 'builtin', on, name: id, n: given.length, def, k }, line)
    return { t: def.ret === 'same' ? { k } : def.ret, lv: false }
  }
  const method = (e: Ex | null, line: number): Ex => {
    const id = name('a method name')
    if (!e) {
      if (id === 'print' || id === 'println') {
        need('(')
        let t: Type = T.str
        let format = false
        if (is(')')) emit({ op: 'push', v: '' })
        else {
          t = value(assignment()).t
          if (t.k === 'void' || t.k === 'servo') fail(`${id}() cannot print a ${nameOf(t)}`)
          if (take(',')) {
            format = true
            number(value(assignment()), 'the number format')
          }
        }
        need(')')
        emit({ op: 'print', t, format, newline: id === 'println' }, line)
        return { t: T.int, lv: false }
      }
      const def = METHODS.Serial[id]
      return def ? callBuiltin('Serial', id, def, line) : fail(`Serial has no "${id}" here`, line)
    }
    const kind = e.t.k
    if (kind !== 'servo' && kind !== 'str') return fail(`a ${nameOf(e.t)} has no ".${id}"`, line)
    if (kind === 'str') value(e)
    const def = METHODS[kind][id]
    return def ? callBuiltin(kind, id, def, line) : fail(`${nameOf(e.t)} has no "${id}" here`, line)
  }

  const callFunction = (f: Fn, line: number): Ex => {
    need('(')
    f.params.forEach((param, i) => {
      if (i) need(',')
      if (is(')')) fail(`${f.name}() needs ${f.params.length} values`, line)
      const e = assignment()
      if (param.ref) {
        if (!e.lv || e.t.k !== param.t.k) fail(`${f.name}() needs a ${nameOf(param.t)} variable for "${param.name}"`, line)
      } else convert(value(e), param.t, `"${param.name}"`)
    })
    if (!is(')')) fail(`${f.name}() takes ${f.params.length} value${f.params.length === 1 ? '' : 's'}`, line)
    need(')')
    emit({ op: 'call', fn: fns.indexOf(f) }, line)
    return { t: f.ret, lv: false }
  }

  const primary = (): Ex => {
    const t = tokens[p++]
    switch (t.k) {
      case 'num':
      case 'chr':
        emit({ op: 'push', v: t.v! })
        return { t: t.t!, lv: false, c: t.v }
      case 'str': {
        let s = t.s
        while (at().k === 'str') s += tokens[p++].s
        emit({ op: 'push', v: s })
        return { t: T.str, lv: false }
      }
      case 'op':
        if (t.s === '(') {
          if (startsType()) {
            const to = type().t
            need(')')
            const e = value(unary())
            if (!isNum(to)) return fail('only numbers can be converted like this')
            number(e, 'the converted value')
            emit({ op: 'cast', k: to.k })
            return { t: to, lv: false, c: e.c === undefined ? undefined : cast(e.c, to.k) }
          }
          const e = expression()
          need(')')
          return e
        }
        return fail(`a value is expected before "${t.s}"`, t.line)
      case 'end':
        return fail('the sketch stops in the middle of a line', t.line)
    }
    // a name
    const v = find(t.s)
    if (v) {
      emit({ op: 'addr', global: v.global, at: v.at })
      if (v.ref) emit({ op: 'load' })
      return { t: v.t, lv: true, isConst: v.isConst, c: v.c }
    }
    if (bare) {
      let id = t.s
      if (/bits$/.test(id) && is('.')) {
        p++
        id = `${id}.${name('the name of a bit')}`
      }
      const register = bare.registers[id]
      if (register) {
        emit({ op: 'addr', global: true, at: register.at }, t.line)
        return { t: register.t, lv: true }
      }
      if (id !== t.s) return fail(`the ${bare.chip} here has no ${id}`, t.line)
      if (is('(') && /^__delay_(ms|us)$/.test(id) && builtins[id]) {
        const xtal = macros.get('_XTAL_FREQ')
        if (xtal?.length !== 1 || !xtal[0].v) return fail(`${id}() needs a line "#define _XTAL_FREQ 8000000UL"`, t.line)
        need('(')
        number(value(assignment()), 'the time')
        need(')')
        emit({ op: 'push', v: xtal[0].v })
        emit({ op: 'builtin', on: '', name: id, n: 2, def: builtins[id], k: 'u32' }, t.line)
        return { t: T.void, lv: false }
      }
    }
    if (t.s === 'Serial' && !bare) {
      if (take('.')) return method(null, t.line)
      emit({ op: 'push', v: 1 }) // while (!Serial)
      return { t: T.bool, lv: false }
    }
    if (is('(')) {
      const f = fns.find((x) => x.name === t.s)
      if (f) return callFunction(f, t.line)
      if (t.s === 'F' && !bare) {
        need('(')
        const e = value(expression())
        need(')')
        return e
      }
      if (t.s === 'sizeof') {
        need('(')
        const [codeAt, linesAt] = [code.length, lines.length]
        const of = startsType() ? type().t : expression().t
        code.length = codeAt
        lines.length = linesAt
        need(')')
        emit({ op: 'push', v: bytes(of) })
        return { t: T.uint, lv: false, c: bytes(of) }
      }
      if (t.s === 'attachInterrupt' && !bare) {
        need('(')
        number(value(assignment()), 'the interrupt number')
        need(',')
        const handler = name('the name of a function')
        const f = fns.findIndex((x) => x.name === handler)
        if (f < 0) fail(`there is no function "${handler}"`)
        if (fns[f].params.length) fail(`${handler}() runs on an interrupt, so it cannot take values`)
        need(',')
        number(value(assignment()), 'the interrupt mode')
        need(')')
        emit({ op: 'attachInterrupt', fn: f }, t.line)
        return { t: T.void, lv: false }
      }
      if (!bare && (t.s === 'bitSet' || t.s === 'bitClear' || t.s === 'bitWrite')) return bitChange(t.s, t.line)
      const cast1 = TYPE_WORDS.has(t.s) ? FIXED[t.s] ?? (t.s === 'char' ? T.char : t.s === 'long' ? T.long : int) : undefined
      if (cast1) {
        const [e, ...more] = args()
        if (!e || more.length) fail(`${t.s}() converts one value`, t.line)
        if (cast1.k === 'str') emit({ op: 'tostr', t: e.t })
        else if (isNum(cast1)) {
          number(e, `${t.s}()`)
          emit({ op: 'cast', k: cast1.k })
        }
        return { t: cast1, lv: false }
      }
      const def = has(builtins, t.s) ? builtins[t.s] : undefined
      if (def) return callBuiltin('', t.s, def, t.line)
      const close = Object.keys(builtins).concat(fns.map((x) => x.name)).find((n) => n.toLowerCase() === t.s.toLowerCase())
      return fail(`there is no function "${t.s}"${close ? `; did you mean "${close}"? Capital letters matter` : ''}`, t.line)
    }
    const c = has(constants, t.s) ? constants[t.s] : undefined
    if (c) {
      emit({ op: 'push', v: c.v })
      return { t: c.t, lv: false, c: c.v }
    }
    if (UNSUPPORTED.has(t.s)) return fail(`"${t.s}" is not supported here`, t.line)
    if (bare && /^[A-Z][A-Z0-9_]+$/.test(t.s)) return fail(`the ${bare.chip} here has no register "${t.s}"`, t.line)
    const digital = /^D(\d+)$/.exec(t.s)
    if (digital && !target) return fail(`"${t.s}" is not defined on an Uno: write the pin as ${digital[1]}`, t.line)
    const close = [...Object.keys(constants), ...Object.keys(bare?.registers ?? {}), ...scopes.flatMap((s) => [...s.keys()])].find(
      (n) => n.toLowerCase() === t.s.toLowerCase(),
    )
    return fail(`"${t.s}" was not declared${close ? `; did you mean "${close}"? Capital letters matter` : ''}`, t.line)
  }

  /** bitSet(x, n), bitClear(x, n) and bitWrite(x, n, v) change their first value. */
  const bitChange = (id: string, line: number): Ex => {
    need('(')
    const e = assignment()
    if (!e.lv || !isNum(e.t)) return fail(`${id}() needs a variable`, line)
    const { k } = e.t
    emit({ op: 'dup' })
    emit({ op: 'load', latch: true })
    need(',')
    number(value(assignment()), 'the bit number')
    if (id === 'bitWrite') {
      need(',')
      number(value(assignment()), 'the bit value')
    } else emit({ op: 'push', v: id === 'bitSet' ? 1 : 0 })
    need(')')
    const def: Builtin = { args: [3, 3], ret: T.ulong }
    emit({ op: 'builtin', on: '', name: 'bitWrite', n: 3, def, k: 'u32' }, line)
    emit({ op: 'cast', k })
    emit({ op: 'store' })
    return { t: e.t, lv: false }
  }

  const postfix = (): Ex => {
    let e = primary()
    for (;;) {
      const line = at().line
      if (take('[')) {
        if (e.t.k === 'str') {
          value(e)
          number(value(expression()), 'the position')
          need(']')
          emit({ op: 'charof' })
          e = { t: T.char, lv: false }
          continue
        }
        if (e.t.k !== 'arr' && e.t.k !== 'ptr') return fail(`a ${nameOf(e.t)} has no elements`, line)
        const { of } = e.t
        const len = e.t.k === 'arr' ? e.t.len : 0
        const { isConst } = e
        if (e.t.k === 'ptr') value(e)
        number(value(expression()), 'the position')
        need(']')
        emit({ op: 'index', size: cells(of), len }, line)
        e = { t: of, lv: true, isConst }
      } else if (take('.')) e = method(e, line)
      else if (is('++') || is('--')) {
        const by = tokens[p++].s === '++' ? 1 : -1
        changeable(e, line)
        emit({ op: 'postfix', by, k: number(e, 'a counted value') }, line)
        e = { t: e.t, lv: false }
      } else return e
    }
  }
  const changeable = (e: Ex, line: number) => {
    if (!e.lv) fail('only a variable can be changed', line)
    if (e.isConst) fail('this is a const, so it cannot be changed', line)
    if (e.t.k === 'arr') fail('a whole array cannot be assigned; assign its elements', line)
  }

  const unary = (): Ex => {
    const { s, k, line } = at()
    if (k === 'op') {
      if (s === '++' || s === '--') {
        p++
        const e = unary()
        changeable(e, line)
        const kind = number(e, 'a counted value')
        emit({ op: 'dup' })
        emit({ op: 'load', latch: true })
        emit({ op: 'push', v: 1 })
        emit({ op: 'bin', f: s === '++' ? '+' : '-', k: common(kind, 'i16') })
        emit({ op: 'cast', k: kind })
        emit({ op: 'store' })
        return { t: e.t, lv: false }
      }
      if (s === '-' || s === '+' || s === '~') {
        p++
        const e = value(unary())
        const kind = promote(number(e, `the value after "${s}"`))
        if (s === '~' && kind === 'f') fail('"~" works on whole numbers only', line)
        if (s !== '+') emit({ op: s === '-' ? 'neg' : 'inv', k: kind })
        const c = e.c === undefined ? undefined : cast(s === '-' ? -e.c : s === '~' ? ~e.c : e.c, kind)
        return { t: { k: kind }, lv: false, c }
      }
      if (s === '!') {
        p++
        number(value(unary()), 'the value after "!"')
        emit({ op: 'not' })
        return { t: T.bool, lv: false }
      }
      if (s === '*' || s === '&') fail(`"${s}" (pointers) is not supported here`)
    }
    return postfix()
  }

  /** The operator `f` applied to two values that are on the stack. */
  const combine = (a: Ex, b: Ex, f: BinOp, line: number): Ex => {
    const text = (e: Ex) => e.t.k === 'str' || (e.t.k === 'ptr' && e.t.of.k === 'char')
    if (text(a) || text(b)) {
      if (f === '+') {
        emit({ op: 'cat', a: a.t, b: b.t }, line)
        return { t: T.str, lv: false }
      }
      if (COMPARE.has(f) && text(a) && text(b)) {
        if (b.t.k !== 'str') emit({ op: 'tostr', t: b.t })
        if (a.t.k !== 'str') fail('compare a String here', line)
        emit({ op: 'cmps', f }, line)
        return { t: T.bool, lv: false }
      }
      return fail(`"${f}" does not work on text`, line)
    }
    const [ka, kb] = [number(a, `the value before "${f}"`), number(b, `the value after "${f}"`)]
    const shift = f === '<<' || f === '>>'
    const k = shift ? promote(ka) : common(ka, kb)
    if (k === 'f' && '%&|^<<>>'.includes(f) && !COMPARE.has(f)) fail(`"${f}" works on whole numbers only`, line)
    emit({ op: 'bin', f, k }, line)
    const c = a.c !== undefined && b.c !== undefined ? compute(f, a.c, b.c, k) : undefined
    return { t: COMPARE.has(f) ? T.bool : { k }, lv: false, c }
  }

  const binary = (min: number): Ex => {
    let a = unary()
    for (;;) {
      const { s, k, line } = at()
      const level = k === 'op' ? PRECEDENCE[s] : undefined
      if (!level || level < min) return a
      p++
      a = value(a)
      if (s === '&&' || s === '||') {
        number(a, `the value before "${s}"`)
        emit({ op: 'cast', k: 'bool' })
        emit({ op: 'dup' })
        const skip = jump(s === '&&' ? 'jz' : 'jnz')
        emit({ op: 'pop' })
        number(value(binary(level + 1)), `the value after "${s}"`)
        emit({ op: 'cast', k: 'bool' })
        patch(skip)
        a = { t: T.bool, lv: false }
        continue
      }
      a = combine(a, value(binary(level + 1)), s as BinOp, line)
    }
  }

  const assignment = (): Ex => {
    let e = binary(1)
    const { s, line } = at()
    if (is('?')) {
      p++
      number(value(e), 'the condition')
      const other = jump('jz')
      const a = value(assignment())
      const end = jump('jmp')
      need(':')
      patch(other)
      const b = value(assignment())
      let t = a.t
      if (isNum(a.t) && isNum(b.t)) t = { k: a.t.k === b.t.k ? a.t.k : common(a.t.k, b.t.k) }
      else if (a.t.k !== b.t.k) fail('both results of "? :" must have the same type', line)
      patch(end)
      if (isNum(t)) emit({ op: 'cast', k: t.k })
      return { t, lv: false }
    }
    if (is('=')) {
      changeable(e, line)
      p++
      convert(value(assignment()), e.t, 'the variable')
      emit({ op: 'store' }, line)
      return { t: e.t, lv: false }
    }
    if (at().k === 'op' && /^(<<|>>|[-+*/%&|^])=$/.test(s)) {
      changeable(e, line)
      p++
      emit({ op: 'dup' })
      emit({ op: 'load', latch: true })
      const r = combine({ t: e.t, lv: false }, value(assignment()), s.slice(0, -1) as BinOp, line)
      convert(r, e.t, 'the variable')
      emit({ op: 'store' }, line)
      e = { t: e.t, lv: false }
    }
    return e
  }
  const expression = (): Ex => {
    let e = assignment()
    while (take(',')) {
      value(e)
      emit({ op: 'pop' })
      e = assignment()
    }
    return e
  }
  const condition = (what: string) => {
    const from = p
    number(value(expression()), what)
    // `if (x = 5)` sets x and is always true: always a slip in a beginner's sketch
    if (tokens[from].k === 'id' && tokens[from + 1]?.s === '=' && is(')'))
      fail(`"=" sets a value; to compare, write "=="`, tokens[from + 1].line)
  }

  // ------------------------------------------------------ declarations

  const constant = (what: string): number => {
    const [n, m] = [code.length, lines.length]
    const line = at().line
    const e = value(expression())
    code.length = n
    lines.length = m
    if (e.c === undefined) return fail(`${what} must be a fixed number`, line)
    return e.c
  }

  /** `= {1, 2, 3}` for the array at `v`, starting `offset` cells in. */
  const list = (v: Var, t: Type, offset: number): number => {
    if (t.k !== 'arr') {
      emit({ op: 'addr', global: v.global, at: v.at + offset })
      convert(value(assignment()), t, 'the element')
      emit({ op: 'store' })
      emit({ op: 'pop' })
      return 1
    }
    if (t.of.k === 'char' && at().k === 'str') {
      const s = tokens[p++].s + '\0'
      if (s.length > t.len) fail(`the text needs ${s.length} characters, the array has ${t.len}`)
      ;[...s].forEach((ch, i) => {
        emit({ op: 'addr', global: v.global, at: v.at + offset + i })
        emit({ op: 'push', v: ch.charCodeAt(0) })
        emit({ op: 'store' })
        emit({ op: 'pop' })
      })
      return t.len
    }
    need('{')
    let n = 0
    while (!is('}')) {
      if (n >= t.len) fail(`the array has room for ${t.len} values only`)
      list(v, t.of, offset + n * cells(t.of))
      n++
      if (!take(',')) break
    }
    need('}')
    return n
  }
  /** How many elements `= {…}` lists, without reading it for good. */
  const listed = (): number => {
    if (at().k === 'str') return at().s.length + 1
    if (!is('{')) return fail('an array without a size needs its values in { }')
    let depth = 0
    let n = 0
    let any = false
    for (let i = p; ; i++) {
      const t = tokens[i]
      if (t.k === 'end') return fail('"}" is missing')
      const s = t.k === 'op' ? t.s : ''
      if (s === '}' || s === ')' || s === ']') {
        if (--depth === 0) return n + (any ? 1 : 0)
      } else if (depth === 1 && s === ',') {
        n++
        any = false
        continue
      } else if (s === '{' || s === '(' || s === '[') {
        if (depth++ === 0) continue
      }
      any = true
    }
  }

  const declare = (decl: Decl, id: string, line: number, isGlobal: boolean) => {
    const scope = scopes[scopes.length - 1]
    if (scope.has(id)) fail(`"${id}" is declared twice`, line)
    if (bare?.registers[id]) fail(`"${id}" is a register of the ${bare.chip}; choose another name`, line)
    if (bare?.bitOf && KEIL_WORDS.has(id)) fail(`"${id}" is a word of the C51 language; choose another name`, line)
    if (decl.t.k === 'void') fail(`"${id}" cannot be void`, line)
    let t = decl.t
    const dims: number[] = []
    while (take('[')) {
      dims.push(is(']') ? 0 : constant('the size of an array'))
      need(']')
    }
    if (dims.slice(1).includes(0)) fail('only the first size of an array may be left out', line)
    if (dims[0] === 0) {
      p++ // look past "="
      dims[0] = listed()
      p--
    }
    if (dims.some((d) => !(d > 0 && d <= 2000))) fail('an array needs between 1 and 2000 elements', line)
    for (const len of dims.reverse()) t = { k: 'arr', of: t, len }
    const global = isGlobal || decl.isStatic
    const v: Var = { t, global, at: alloc(t, global), isConst: decl.isConst, ref: false }

    // a static keeps its value, so it is set the first time only
    let done = -1
    if (decl.isStatic && !isGlobal) {
      const flag = alloc(T.bool, true)
      emit({ op: 'loadv', global: true, at: flag })
      done = jump('jnz')
      emit({ op: 'addr', global: true, at: flag })
      emit({ op: 'push', v: 1 })
      emit({ op: 'store' })
      emit({ op: 'pop' })
    }
    const zero = () => {
      if (t.k === 'str' || (t.k === 'arr' && t.of.k === 'str')) {
        for (let i = 0; i < cells(t); i++) {
          emit({ op: 'addr', global, at: v.at + i })
          emit({ op: 'push', v: '' })
          emit({ op: 'store' })
          emit({ op: 'pop' })
        }
      } else if (!global) {
        for (let i = 0; i < Math.min(cells(t), 64); i++) {
          emit({ op: 'addr', global, at: v.at + i })
          emit({ op: 'push', v: 0 })
          emit({ op: 'store' })
          emit({ op: 'pop' })
        }
      }
    }
    if (take('=')) {
      if (t.k === 'arr') {
        zero()
        list(v, t, 0)
      } else {
        emit({ op: 'addr', global, at: v.at })
        const e = value(assignment())
        convert(e, t, `"${id}"`)
        emit({ op: 'store' })
        emit({ op: 'pop' })
        if (decl.isConst && e.c !== undefined && isNum(t)) v.c = cast(e.c, t.k)
      }
    } else {
      if (decl.isConst) fail(`the const "${id}" needs a value`, line)
      zero()
    }
    if (done >= 0) patch(done)
    scope.set(id, v)
  }
  const declarations = (isGlobal: boolean) => {
    const decl = type()
    do {
      let d = decl
      if (take('*')) {
        // `const char* s` is text; other pointers are not
        if (decl.t.k !== 'char') fail('pointers are not supported here')
        d = { ...decl, t: T.str, isConst: false }
      }
      const { line } = at()
      declare(d, name('a variable name'), line, isGlobal)
    } while (take(','))
    need(';')
  }
  const enumeration = () => {
    p++
    if (at().k === 'id') {
      TYPE_WORDS.has(at().s) || (enums.add(at().s), p++)
    }
    need('{')
    let v = 0
    while (!is('}')) {
      const id = name('a name')
      if (take('=')) v = constant('the value')
      scopes[scopes.length - 1].set(id, { t: T.int, global: true, at: enumCell(v), isConst: true, ref: false, c: v })
      v++
      if (!take(',')) break
    }
    need('}')
    need(';')
  }
  const enums = new Set<string>()
  const enumCell = (v: number): number => {
    const cell = alloc(T.int, true)
    emit({ op: 'addr', global: true, at: cell })
    emit({ op: 'push', v })
    emit({ op: 'store' })
    emit({ op: 'pop' })
    return cell
  }

  // -------------------------------------------------------- statements

  const block = () => {
    const before = local
    scopes.push(new Map())
    while (!is('}')) {
      if (at().k === 'end') fail('a "}" is missing: every "{" needs one')
      statement()
    }
    p++
    scopes.pop()
    local = before
  }
  const body = () => {
    loops[loops.length - 1].continues = []
    statement()
  }
  const statement = (): void => {
    const { s, k, line } = at()
    if (take(';')) return
    if (take('{')) return block()
    if (k === 'id') {
      if (s === 'enum') return enumeration()
      if (enums.has(s)) tokens[p] = { ...at(), s: 'int' }
      if (startsType()) return declarations(false)
      if (s === 'if') {
        p++
        need('(')
        condition('the condition')
        need(')')
        const other = jump('jz')
        if (is(';')) fail('this ";" ends the if, so the next line always runs: remove it')
        statement()
        if (take('else')) {
          const end = jump('jmp')
          patch(other)
          statement()
          patch(end)
        } else patch(other)
        return
      }
      if (s === 'while') {
        p++
        const top = code.length
        need('(')
        condition('the condition')
        need(')')
        const out = jump('jz')
        loops.push({ breaks: [], continues: [] })
        body()
        const l = loops.pop()!
        for (const c of l.continues!) patch(c, top)
        emit({ op: 'jmp', to: top })
        patch(out)
        for (const b of l.breaks) patch(b)
        return
      }
      if (s === 'do') {
        p++
        const top = code.length
        loops.push({ breaks: [], continues: [] })
        body()
        const l = loops.pop()!
        need('while')
        for (const c of l.continues!) patch(c)
        need('(')
        condition('the condition')
        need(')')
        need(';')
        emit({ op: 'jnz', to: top })
        for (const b of l.breaks) patch(b)
        return
      }
      if (s === 'for') return forLoop()
      if (s === 'switch') return switchCase()
      if (s === 'break' || s === 'continue') {
        p++
        const l = s === 'break' ? loops[loops.length - 1] : [...loops].reverse().find((x) => x.continues)
        if (!l) return fail(`"${s}" is only for loops`, line)
        ;(s === 'break' ? l.breaks : l.continues!).push(jump('jmp'))
        need(';')
        return
      }
      if (s === 'return') {
        p++
        if (is(';')) {
          if (fn!.ret.k !== 'void') fail(`${fn!.name}() must return a ${nameOf(fn!.ret)}`)
          emit({ op: 'push', v: 0 })
        } else {
          if (fn!.ret.k === 'void') fail(`${fn!.name}() is void, so it returns nothing`)
          convert(value(expression()), fn!.ret, 'the returned value')
        }
        emit({ op: 'ret' })
        need(';')
        return
      }
      if (UNSUPPORTED.has(s)) fail(`"${s}" is not supported here`)
    }
    const from = code.length
    const e = expression()
    if (at().s !== ';' && k === 'id' && at().k === 'id' && code.length > from)
      fail(`";" is missing at the end of the line`, tokens[p - 1].line)
    value(e)
    emit({ op: 'pop' })
    need(';')
  }
  const forLoop = () => {
    p++
    const before = local
    scopes.push(new Map())
    need('(')
    if (!take(';')) {
      if (startsType()) declarations(false)
      else {
        value(expression())
        emit({ op: 'pop' })
        need(';')
      }
    }
    const top = code.length
    let out = -1
    if (!is(';')) {
      condition('the condition')
      out = jump('jz')
    }
    need(';')
    const toBody = jump('jmp')
    const next = code.length
    if (!is(')')) {
      value(expression())
      emit({ op: 'pop' })
    }
    need(')')
    emit({ op: 'jmp', to: top })
    patch(toBody)
    loops.push({ breaks: [], continues: [] })
    body()
    const l = loops.pop()!
    for (const c of l.continues!) patch(c, next)
    emit({ op: 'jmp', to: next })
    if (out >= 0) patch(out)
    for (const b of l.breaks) patch(b)
    scopes.pop()
    local = before
  }
  const switchCase = () => {
    p++
    need('(')
    const k = promote(number(value(expression()), 'the switch value'))
    need(')')
    const before = local
    const cell = alloc({ k }, false)
    emit({ op: 'cast', k })
    emit({ op: 'setlocal', at: cell }) // the cases compare against it
    need('{')
    scopes.push(new Map())
    const dispatch = jump('jmp')
    const cases: { v: number | null; to: number }[] = []
    loops.push({ breaks: [], continues: null })
    while (!is('}')) {
      if (at().k === 'end') fail('a "}" is missing: every "{" needs one')
      if (take('case')) {
        const [n, m] = [code.length, lines.length]
        const { line } = at()
        const e = value(binary(1))
        code.length = n
        lines.length = m
        if (e.c === undefined) fail('a case needs a fixed number', line)
        need(':')
        cases.push({ v: e.c!, to: code.length })
      } else if (take('default')) {
        need(':')
        cases.push({ v: null, to: code.length })
      } else statement()
    }
    p++
    const end = jump('jmp')
    patch(dispatch)
    for (const c of cases) {
      if (c.v === null) continue
      emit({ op: 'loadv', global: false, at: cell })
      emit({ op: 'push', v: c.v })
      emit({ op: 'bin', f: '==', k })
      emit({ op: 'jnz', to: c.to })
    }
    const other = cases.find((c) => c.v === null)
    if (other) emit({ op: 'jmp', to: other.to })
    patch(end)
    for (const b of loops.pop()!.breaks) patch(b)
    scopes.pop()
    local = before
  }

  // --------------------------------------------------------- top level

  /** `sbit LED = P1^0;` gives a pin of the 8051 a name. */
  const namedBit = () => {
    p++
    const { line } = at()
    const id = name('a name')
    if (scopes[0].has(id) || bare!.registers[id]) fail(`"${id}" already is a name on this chip; choose another`, line)
    need('=')
    const port = name('a port, like P1')
    need('^')
    const bit = tokens[p++]
    const to = bit.k === 'num' ? bare!.bitOf!(port, bit.v!) : undefined
    if (!to) return fail(`"${port}^${bit.s}" is not a pin of the ${bare!.chip}`, line)
    need(';')
    scopes[0].set(id, { t: to.t, global: true, at: to.at, isConst: false, ref: false })
  }
  const isNamedBit = () => !!bare?.bitOf && is('sbit')

  const signature = (): Fn | null => {
    const start = p
    if (!startsType()) return null
    const { t } = type()
    const interrupt = !!bare && take('__interrupt')
    if (interrupt) {
      need('(')
      need(')')
    }
    if (at().k !== 'id' || !is('(', 1)) {
      p = start
      return null
    }
    const id = name('a function name')
    const f: Fn = { name: id, ret: t, params: [], at: -1, frame: 0 }
    if (interrupt) isrName = id
    need('(')
    if (is('void') && is(')', 1)) p++
    while (!is(')')) {
      if (!startsType()) fail('a parameter needs a type, like "int x"')
      let { t: pt } = type()
      const ref = take('&')
      if (take('*')) pt = pt.k === 'char' ? T.str : { k: 'ptr', of: pt }
      const param = name('a parameter name')
      if (take('[')) {
        if (!is(']')) constant('the size of an array')
        need(']')
        pt = { k: 'ptr', of: pt }
      }
      f.params.push({ name: param, t: pt, ref })
      if (!take(',')) break
    }
    need(')')
    return f
  }
  let isrName = ''
  const skipBlock = () => {
    const { line } = at()
    need('{')
    for (let depth = 1; depth > 0; p++) {
      if (at().k === 'end') fail('this "{" has no closing "}"', line)
      if (is('{')) depth++
      if (is('}')) depth--
    }
  }

  // Functions may be called before they are written, so collect them first.
  while (at().k !== 'end') {
    const f = signature()
    if (f) {
      if (!is('{') && !is(';')) fail(`"{" expected after ${f.name}()`)
      if (take(';')) continue // a prototype
      if (fns.some((x) => x.name === f.name)) fail(`the function "${f.name}" is written twice`)
      if (has(builtins, f.name)) fail(`"${f.name}" is already an Arduino function; choose another name`)
      fns.push(f)
      skipBlock()
    } else {
      // brackets are skipped whole, so a list of values is not taken for code
      if (is('{')) skipBlock()
      else p++
    }
  }
  const [first, again] = bare ? ['main', 'main'] : ['setup', 'loop']
  for (const id of [first, again])
    if (!fns.some((f) => f.name === id)) fail(`the ${bare ? 'program' : 'sketch'} has no ${id}() function`)

  // Globals are set first, in order; then the functions.
  p = 0
  const bodies: { f: Fn; at: number }[] = []
  while (at().k !== 'end') {
    if (take(';')) continue
    if (isNamedBit()) {
      namedBit()
      continue
    }
    const f = signature()
    if (f) {
      if (take(';')) continue
      bodies.push({ f: fns.find((x) => x.name === f.name)!, at: p })
      skipBlock()
    } else if (is('enum')) enumeration()
    else {
      if (enums.has(at().s)) tokens[p] = { ...at(), s: 'int' }
      if (!startsType())
        fail(
          UNSUPPORTED.has(at().s)
            ? `"${at().s}" is not supported here`
            : `"${at().s}" is outside every function; statements go in ${bare ? 'main()' : 'setup() or loop()'}`,
        )
      declarations(true)
    }
  }
  emit({ op: 'halt' })
  for (const b of bodies) {
    fn = b.f
    p = b.at
    local = 0
    fn.at = code.length
    const scope = new Map<string, Var>()
    for (const param of fn.params) {
      const cell = alloc(param.ref ? T.int : param.t, false)
      scope.set(param.name, { t: param.t, global: false, at: cell, isConst: false, ref: param.ref })
    }
    scopes.push(scope)
    need('{')
    block()
    scopes.pop()
    emit({ op: 'push', v: fn.ret.k === 'str' ? '' : 0 })
    emit({ op: 'ret' })
  }
  const index = (id: string) => fns.findIndex((f) => f.name === id)
  const isr = isrName ? index(isrName) : -1
  return { code, lines, fns, globals, setup: index(first), loop: index(again), ...(isr >= 0 && { isr }) }
}
