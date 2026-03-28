import { useMemo, useState } from 'react'
import { runEmojiProgram } from './lang'

const DEFAULT_CODE = `// Print sum of 10 and 20
📢 🔢 10 ➕ 🔢 20

📢 🔢 1 ➕ 🔢 2 ➕ 🔢 3
`

export default function App() {
  const [source, setSource] = useState(DEFAULT_CODE)
  const result = useMemo(() => runEmojiProgram(source), [source])

  return (
    <div className="app">
      <header className="header">
        <h1>Emoji Programming Language</h1>
        <p className="tagline">
          Compiler design demo — lexer, parser, and interpreter in TypeScript
        </p>
      </header>

      <div className="layout">
        <section className="panel editor-panel">
          <div className="panel-head">
            <h2>Source</h2>
            <span className="hint">🔢 number · ➕ add · 📢 print</span>
          </div>
          <textarea
            className="code-input"
            spellCheck={false}
            value={source}
            onChange={(e) => setSource(e.target.value)}
            aria-label="Emoji program source"
          />
        </section>

        <section className="panel output-panel">
          <div className="panel-head">
            <h2>Output</h2>
          </div>
          <pre className="output-box">
            {result.errors.length > 0
              ? result.errors.join('\n')
              : result.output.length > 0
                ? result.output.join('\n')
                : '(no print statements)'}
          </pre>

          {result.tokens && (
            <>
              <div className="panel-head sub">
                <h3>Tokens</h3>
              </div>
              <pre className="tokens-box">{result.tokens}</pre>
            </>
          )}
        </section>
      </div>

      <footer className="footer">
        <div className="legend">
          <span>
            <kbd>🔢</kbd> integer literal
          </span>
          <span>
            <kbd>➕</kbd> addition (left-associative)
          </span>
          <span>
            <kbd>📢</kbd> print expression
          </span>
          <span>
            <kbd>//</kbd> line comment
          </span>
        </div>
      </footer>
    </div>
  )
}
