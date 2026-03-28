import type { Expr, Program } from './types'

function evalExpr(e: Expr): number {
  if (e.kind === 'number') return e.value
  if (e.op === 'add') return evalExpr(e.left) + evalExpr(e.right)
  return 0
}

export function interpret(program: Program): string[] {
  const out: string[] = []
  for (const st of program.statements) {
    out.push(String(evalExpr(st.expr)))
  }
  return out
}
