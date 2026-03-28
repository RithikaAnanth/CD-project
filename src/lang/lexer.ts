/**
 * Lexer for Emoji Language (EL).
 * Tokens: 🔢 number literal, ➕ plus, 📢 print
 */

export type TokenKind =
  | 'NUMBER'
  | 'PLUS'
  | 'PRINT'
  | 'NEWLINE'
  | 'EOF'

export interface Token {
  kind: TokenKind
  value?: number
  line: number
  col: number
}

const EMOJI_NUMBER = '🔢'
const EMOJI_PRINT = '📢'
const EMOJI_PLUS = '➕'

function skipWhitespaceAndComments(src: string, i: number): number {
  while (i < src.length) {
    const c = src[i]
    if (c === ' ' || c === '\t' || c === '\r') {
      i++
      continue
    }
    if (c === '\n') return i
    if (c === '/' && src[i + 1] === '/') {
      i += 2
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    break
  }
  return i
}

function advancePos(
  src: string,
  from: number,
  to: number,
  line: { n: number },
  col: { n: number }
) {
  for (let j = from; j < to; j++) {
    if (src[j] === '\n') {
      line.n++
      col.n = 1
    } else if (src[j] !== '\r') {
      col.n++
    }
  }
}

function readNumberLiteral(
  src: string,
  start: number,
  line: number,
  col: number
): { token: Token; next: number } | { error: string; next: number } {
  let i = start + EMOJI_NUMBER.length
  i = skipWhitespaceAndComments(src, i)
  const numStart = i
  if (i >= src.length || !/\d/.test(src[i]!)) {
    return {
      error: `Expected digits after ${EMOJI_NUMBER} at line ${line}, col ${col}`,
      next: i,
    }
  }
  while (i < src.length && /\d/.test(src[i]!)) i++
  const raw = src.slice(numStart, i)
  const value = Number.parseInt(raw, 10)
  return {
    token: { kind: 'NUMBER', value, line, col },
    next: i,
  }
}

export function tokenize(source: string): Token[] | string {
  const tokens: Token[] = []
  let i = 0
  const line = { n: 1 }
  const col = { n: 1 }

  while (i < source.length) {
    const before = i
    i = skipWhitespaceAndComments(source, i)
    advancePos(source, before, i, line, col)

    if (i >= source.length) break

    if (source[i] === '\n') {
      tokens.push({ kind: 'NEWLINE', line: line.n, col: col.n })
      advancePos(source, i, i + 1, line, col)
      i++
      continue
    }

    const lineHere = line.n
    const colHere = col.n

    if (source.startsWith(EMOJI_NUMBER, i)) {
      const r = readNumberLiteral(source, i, lineHere, colHere)
      if ('error' in r) return r.error
      tokens.push(r.token)
      advancePos(source, i, r.next, line, col)
      i = r.next
      continue
    }

    if (source.startsWith(EMOJI_PRINT, i)) {
      tokens.push({ kind: 'PRINT', line: lineHere, col: colHere })
      const end = i + EMOJI_PRINT.length
      advancePos(source, i, end, line, col)
      i = end
      continue
    }

    if (source.startsWith(EMOJI_PLUS, i)) {
      tokens.push({ kind: 'PLUS', line: lineHere, col: colHere })
      const end = i + EMOJI_PLUS.length
      advancePos(source, i, end, line, col)
      i = end
      continue
    }

    return `Unexpected character at line ${lineHere}, col ${colHere}: ${source.slice(i, i + 8)}`
  }

  tokens.push({ kind: 'EOF', line: line.n, col: col.n })
  return tokens
}
