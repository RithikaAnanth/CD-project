/** Abstract syntax tree for the Emoji Language (EL). */

export type Expr = NumberNode | BinaryNode

export interface NumberNode {
  kind: 'number'
  value: number
}

export interface BinaryNode {
  kind: 'binary'
  op: 'add'
  left: Expr
  right: Expr
}

export interface PrintStmt {
  kind: 'print'
  expr: Expr
}

export type Statement = PrintStmt

export interface Program {
  kind: 'program'
  statements: Statement[]
}
