import type { BinaryNode, Expr, Program, Statement } from './types'
import type { Token } from './lexer'

export function parse(tokens: Token[]): Program | string {
  let pos = 0

  const peek = (): Token | undefined => tokens[pos]
  const advance = (): Token => {
    const t = tokens[pos++]
    if (!t) return { kind: 'EOF', line: 0, col: 0 }
    return t
  }

  const err = (msg: string): string => msg

  const parseExpr = (): Expr | string => {
    let left = parseTerm()
    if (typeof left === 'string') return left

    while (peek()?.kind === 'PLUS') {
      advance()
      const right = parseTerm()
      if (typeof right === 'string') return right
      const node: BinaryNode = { kind: 'binary', op: 'add', left, right }
      left = node
    }
    return left
  }

  const parseTerm = (): Expr | string => {
    const t = peek()
    if (!t || t.kind !== 'NUMBER' || t.value === undefined) {
      const p = peek()
      return err(
        `Expected 🔢 number literal at line ${p?.line ?? '?'}, col ${p?.col ?? '?'}`
      )
    }
    advance()
    return { kind: 'number', value: t.value }
  }

  const parsePrint = (): Statement | string => {
    const t = advance()
    if (t.kind !== 'PRINT') return err('Internal parse error: expected PRINT')
    const e = parseExpr()
    if (typeof e === 'string') return e
    return { kind: 'print', expr: e }
  }

  const statements: Statement[] = []

  while (peek()?.kind !== 'EOF') {
    while (peek()?.kind === 'NEWLINE') advance()

    if (peek()?.kind === 'EOF') break

    if (peek()?.kind === 'PRINT') {
      const st = parsePrint()
      if (typeof st === 'string') return st
      statements.push(st)
      continue
    }

    const p = peek()
    return err(
      `Expected 📢 print at line ${p?.line ?? '?'}, col ${p?.col ?? '?'}, got ${p?.kind ?? 'nothing'}`
    )
  }

  return { kind: 'program', statements }
}
