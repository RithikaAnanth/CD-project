import { interpret } from './interpreter'
import { tokenize } from './lexer'
import { parse } from './parser'

export type { Program } from './types'
export { tokenize } from './lexer'
export { parse } from './parser'
export { interpret } from './interpreter'

export interface RunResult {
  output: string[]
  errors: string[]
  /** Token list for debugging / presentation */
  tokens?: string
}

/**
 * Lex → parse → interpret. Returns printed lines or a single error message.
 */
export function runEmojiProgram(source: string): RunResult {
  const tok = tokenize(source)
  if (typeof tok === 'string') {
    return { output: [], errors: [tok] }
  }

  const tokenDebug = tok
    .filter((t) => t.kind !== 'EOF')
    .map((t) =>
      t.kind === 'NUMBER'
        ? `${t.kind}(${t.value})`
        : t.kind === 'NEWLINE'
          ? 'NEWLINE'
          : t.kind
    )
    .join(' ')

  const ast = parse(tok)
  if (typeof ast === 'string') {
    return { output: [], errors: [ast], tokens: tokenDebug }
  }

  const output = interpret(ast)
  return { output, errors: [], tokens: tokenDebug }
}
